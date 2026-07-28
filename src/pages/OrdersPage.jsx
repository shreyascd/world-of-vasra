import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../utils/api';
import useAuthStore from '../store/useAuthStore';

const statusColors = {
  pending: 'badge-amber', confirmed: 'badge-blue', packed: 'badge-purple', shipped: 'badge-teal',
  out_for_delivery: 'badge-blue', delivered: 'badge-green', cancelled: 'badge-gray', payment_failed: 'badge-red'
};



export default function OrdersPage() {
  const user = useAuthStore((s) => s.user);
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedOrderId, setSelectedOrderId] = useState(null);
  const [selectedOrderData, setSelectedOrderData] = useState(null);
  const [modalLoading, setModalLoading] = useState(false);

  const handleViewDetails = (id) => {
    setSelectedOrderId(id);
    setSelectedOrderData(null);
    setModalLoading(true);
    api.getOrder(id).then(data => {
      setSelectedOrderData(data.order || data);
    }).catch(err => {
      console.error(err);
    }).finally(() => {
      setModalLoading(false);
    });
  };

  const handleRequestReturn = async (id) => {
    if (!window.confirm("Are you sure you want to request a return for this order?")) return;
    try {
      await api.requestReturn(id);
      alert("Return requested successfully. Our team will contact you soon.");
      setSelectedOrderId(null);
      // optionally refresh orders
      api.getOrders().then(data => setOrders(data.orders || []));
    } catch (err) {
      alert(err.message || "Failed to request return");
    }
  };

  useEffect(() => {
    if (!user) return;
    api.getOrders()
      .then(data => setOrders(data.orders || []))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, [user]);

  if (!user) {
    return (
      <div className="section-pad text-center" style={{background:'var(--surface-0)', minHeight:'80vh'}}>
        <div className="container">
          <h2 className="section-heading">Please sign in to view orders</h2>
          <Link to="/login" className="btn-vasra mt-4">Sign In</Link>
        </div>
      </div>
    );
  }

  return (
    <div className="glass-card">
      <h3 style={{fontFamily:"'Cormorant Garamond',serif", fontSize:'1.6rem', color:'var(--silver)', marginBottom:'24px'}}>
        My Orders
      </h3>

      {loading ? (
        <div className="spinner my-4"></div>
      ) : orders.length === 0 ? (
        <div className="text-center" style={{padding:'40px 0'}}>
          <i className="bi bi-box-seam" style={{fontSize:'2.5rem', color:'var(--silver-dark)', marginBottom:'12px', display:'block'}}></i>
          <p style={{color:'var(--silver-dark)', fontSize:'.85rem'}}>No orders yet.</p>
          <Link to="/products" className="btn-outline-vasra mt-3">Start Shopping</Link>
        </div>
      ) : (
        orders.map(order => (
          <div key={order.id} style={{border:'1px solid var(--border)', borderRadius:'12px', padding:'16px', marginBottom:'16px'}}>
            <div className="d-flex justify-between items-center mb-2" style={{flexWrap:'wrap', gap:'12px'}}>
              <div>
                <span style={{color:'var(--gold)', fontSize:'.85rem', fontWeight:500, letterSpacing:'1px'}}>{order.id}</span>
                <span style={{color:'var(--silver-dark)', fontSize:'.75rem', marginLeft:'12px'}}>
                  {new Date(order.created_at).toLocaleDateString('en-IN', {month:'short', day:'numeric', year:'numeric'})}
                </span>
              </div>
              <span className={`badge ${statusColors[order.status] || 'badge-gray'}`} style={{textTransform:'capitalize'}}>
                {order.status.replace('_', ' ')}
              </span>
            </div>




            {(order.items || []).map((item, i) => (
              <div key={i} className="d-flex items-center gap-3 mb-3" style={{padding:'8px 0', borderBottom:'1px solid var(--border)'}}>
                <img src={item.image_url} alt={item.title} style={{width:50, height:60, borderRadius:8, objectFit:'cover'}} />
                <div style={{flex:1}}>
                  <span style={{fontSize:'.88rem'}}>{item.title}</span>
                  <div style={{color:'var(--silver-dark)', fontSize:'.75rem'}}>
                    {item.size && `Size: ${item.size} · `}Qty: {item.quantity}
                  </div>
                </div>
                <span style={{color:'var(--gold)', fontSize:'.9rem'}}>${(item.price * item.quantity).toFixed(2)}</span>
              </div>
            ))}
            <div className="d-flex justify-between items-center mt-3">
              <div>
                <strong style={{color:'var(--silver)'}}>Total: <span className="text-gold">${Number(order.total).toFixed(2)}</span></strong>
              </div>
              <button className="btn-outline-vasra" style={{padding:'5px 12px', fontSize:'.72rem'}} onClick={() => handleViewDetails(order.id)}>View Details</button>
            </div>
          </div>
        ))
      )}

      {/* Order Details Modal */}
      {selectedOrderId && (
        <div className="modal-overlay" onClick={() => setSelectedOrderId(null)}>
          <div className="modal-content" onClick={e => e.stopPropagation()} style={{maxWidth: '600px'}}>
            <div className="modal-header">
              <h5 className="modal-title">Order Details</h5>
              <button className="btn-close" onClick={() => setSelectedOrderId(null)}>×</button>
            </div>
            <div className="modal-body">
              {modalLoading || !selectedOrderData ? (
                <div className="spinner my-4" style={{margin:'auto'}}></div>
              ) : (
                <div>
                  <div className="d-flex justify-between items-center mb-4">
                    <div>
                      <div style={{color:'var(--gold)', fontSize:'1rem', fontWeight:500, letterSpacing:'1px'}}>{selectedOrderData.id}</div>
                      <div style={{color:'var(--silver-dark)', fontSize:'.8rem'}}>
                        {new Date(selectedOrderData.created_at).toLocaleDateString('en-IN', {month:'long', day:'numeric', year:'numeric', hour:'2-digit', minute:'2-digit'})}
                      </div>
                    </div>
                    <span className={`badge ${statusColors[selectedOrderData.status] || 'badge-gray'}`} style={{textTransform:'capitalize'}}>
                      {selectedOrderData.status.replace('_', ' ')}
                    </span>
                  </div>



                  <h6 style={{color:'var(--silver)', marginBottom:'12px'}}>Items</h6>
                  <div style={{marginBottom:'20px'}}>
                    {(selectedOrderData.items || []).map((item, i) => (
                      <div key={i} className="d-flex items-center gap-3 mb-2" style={{padding:'8px 0', borderBottom:'1px solid var(--border)'}}>
                        <img src={item.image_url} alt={item.title} style={{width:50, height:60, borderRadius:8, objectFit:'cover'}} />
                        <div style={{flex:1}}>
                          <span style={{fontSize:'.9rem', color:'var(--silver)'}}>{item.title}</span>
                          <div style={{color:'var(--silver-dark)', fontSize:'.8rem'}}>
                            {item.size && `Size: ${item.size} · `}{item.color && `Color: ${item.color} · `}Qty: {item.quantity}
                          </div>
                        </div>
                        <span style={{color:'var(--gold)', fontSize:'.9rem'}}>${(item.price * item.quantity).toFixed(2)}</span>
                      </div>
                    ))}
                  </div>

                  <div style={{marginBottom:'20px'}}>

                    <div style={{padding:'12px', background:'var(--surface-1)', borderRadius:'8px'}}>
                      <h6 style={{color:'var(--silver)', marginBottom:'8px', fontSize:'.85rem'}}>Order Summary</h6>
                      <div style={{color:'var(--silver-mid)', fontSize:'.8rem'}}>
                        <div>Subtotal: ${(Number(selectedOrderData.subtotal)).toFixed(2)}</div>
                        {Number(selectedOrderData.discount) > 0 && <div>Discount: -${(Number(selectedOrderData.discount)).toFixed(2)}</div>}
                        {Number(selectedOrderData.tax) > 0 && <div>Tax: ${(Number(selectedOrderData.tax)).toFixed(2)}</div>}
                        <div style={{marginTop:'8px', color:'var(--silver)'}}>
                          <strong>Total: <span className="text-gold">${Number(selectedOrderData.total).toFixed(2)}</span></strong>
                        </div>
                      </div>
                    </div>
                  </div>
                  
                  {selectedOrderData.status === 'delivered' && (
                    <div className="text-center mt-4 pt-3" style={{borderTop:'1px solid var(--border)'}}>
                      <button className="btn-outline-vasra" style={{color:'var(--red)', borderColor:'var(--red)'}} onClick={() => handleRequestReturn(selectedOrderData.id)}>
                        Request Return
                      </button>
                    </div>
                  )}
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
