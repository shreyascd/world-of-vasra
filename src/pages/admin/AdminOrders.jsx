import { useState, useEffect } from 'react';
import { api } from '../../utils/api';
import toast from 'react-hot-toast';

const statusOptions = ['pending', 'confirmed', 'shipped', 'delivered', 'cancelled'];
const statusColors = { pending: 'amber', confirmed: 'blue', shipped: 'blue', delivered: 'green', cancelled: 'gray' };

export default function AdminOrders() {
  const [orderList, setOrderList] = useState([]);
  const [selectedOrder, setSelectedOrder] = useState(null);
  const [filter, setFilter] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.getAllOrders().then(data => setOrderList(data.orders || [])).finally(() => setLoading(false));
  }, []);

  const filtered = filter ? orderList.filter(o => o.status === filter) : orderList;

  const updateStatus = async (orderId, newStatus) => {
    try {
      await api.updateOrderStatus(orderId, newStatus);
      setOrderList(orderList.map(o => o.id === orderId ? { ...o, status: newStatus } : o));
      if (selectedOrder?.id === orderId) {
        setSelectedOrder({ ...selectedOrder, status: newStatus });
      }
      toast.success(`Order status updated to ${newStatus}`);
    } catch (err) {
      toast.error(err.message || 'Failed to update order status');
    }
  };

  return (
    <div className="animate-fadeUp" id="admin-orders">
      <h2 className="section-heading mb-5">Orders</h2>

      {/* Filters */}
      <div className="d-flex gap-2 mb-4" style={{flexWrap:'wrap'}}>
        <button className={`btn-outline-vasra ${!filter ? 'active' : ''}`}
          style={{padding:'6px 14px', fontSize:'.7rem', background: !filter ? 'var(--gold-glass)' : ''}}
          onClick={() => setFilter('')}>All ({orderList.length})</button>
        {statusOptions.map(s => (
          <button key={s} className="btn-outline-vasra"
            style={{padding:'6px 14px', fontSize:'.7rem', textTransform:'capitalize',
              background: filter === s ? 'var(--gold-glass)' : ''}}
            onClick={() => setFilter(s)}>
            {s} ({orderList.filter(o => o.status === s).length})
          </button>
        ))}
      </div>

      <div className="d-flex gap-4" style={{flexWrap:'wrap'}}>
        {/* Table */}
        <div style={{flex:2, minWidth:'400px'}}>
          <table className="data-table">
            <thead>
              <tr><th>Order ID</th><th>Total</th><th>Status</th><th>Date</th></tr>
            </thead>
            <tbody>
              {filtered.map(o => (
                <tr key={o.id} style={{cursor:'pointer', outline: selectedOrder?.id === o.id ? '1px solid var(--border-gold)' : ''}}
                  onClick={() => setSelectedOrder(o)}>
                  <td style={{color:'var(--gold)', fontSize:'.82rem'}}>{o.id}</td>
                  <td className="text-gold">${Number(o.total).toFixed(2)}</td>
                  <td>
                    <span className={`badge badge-${statusColors[o.status]}`} style={{textTransform:'capitalize'}}>{o.status}</span>
                  </td>
                  <td style={{fontSize:'.8rem', color:'var(--silver-dark)'}}>
                    {new Date(o.created_at).toLocaleDateString('en-IN')}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Detail Panel */}
        {selectedOrder && (
          <div style={{flex:1, minWidth:'280px'}}>
            <div className="glass-card">
              <div className="d-flex justify-between items-center mb-3">
                <h4 style={{color:'var(--gold)', fontSize:'1rem', letterSpacing:'1px'}}>{selectedOrder.id}</h4>
                <button className="btn-close" onClick={() => setSelectedOrder(null)} style={{fontSize:'1rem'}}>×</button>
              </div>

              <div className="mb-3">
                <label className="form-label">Update Status</label>
                <select className="form-select" value={selectedOrder.status}
                  onChange={(e) => updateStatus(selectedOrder.id, e.target.value)}>
                  {statusOptions.map(s => <option key={s} value={s} style={{textTransform:'capitalize'}}>{s}</option>)}
                </select>
              </div>



              <div className="mb-3">
                <label className="form-label">Items</label>
                {(selectedOrder.items || []).map((item, i) => (
                  <div key={i} className="d-flex justify-between mb-2" style={{fontSize:'.85rem'}}>
                    <span>{item.title} x{item.quantity}</span>
                    <span className="text-gold">${(item.price * item.quantity).toFixed(2)}</span>
                  </div>
                ))}
              </div>

              <hr />
              <div className="d-flex justify-between">
                <strong>Total</strong>
                <strong className="text-gold">${Number(selectedOrder.total).toFixed(2)}</strong>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
