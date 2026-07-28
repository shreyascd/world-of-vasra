import { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import useCartStore from '../store/useCartStore';
import useAuthStore from '../store/useAuthStore';
import useBuyModalStore from '../store/useBuyModalStore';
import { api } from '../utils/api';
import toast from 'react-hot-toast';

const STEPS = ['Review', 'Confirmation'];

export default function CheckoutPage() {
  const [step, setStep] = useState(0);
  const { items, getSubtotal, getDiscount, getShipping, getTotal, clearCart, coupon, storeTaxDisplay, setTaxDisplay } = useCartStore();
  const openBuyModal = useBuyModalStore((s) => s.openModal);
  const isAuthenticated = useAuthStore((s) => s.isAuthenticated);
  const [orderPlaced, setOrderPlaced] = useState(false);
  const [placedOrderId, setPlacedOrderId] = useState('');
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    // Load settings
    api.getSettings().then(settings => {
      if (settings) {
        setTaxDisplay(!!settings.storeTaxDisplay);
        if (settings.storeGuestCheckout === false && !isAuthenticated) {
          toast.error('Account required for checkout. Please login first.');
          navigate('/login', { state: { from: { pathname: '/checkout' } }, replace: true });
        }
      }
    }).catch(() => {});
  }, []);

  if (items.length === 0 && !orderPlaced) {
    return (
      <div className="section-pad text-center" style={{minHeight:'60vh', display:'flex', alignItems:'center', justifyContent:'center'}}>
        <div>
          <i className="bi bi-cart-x" style={{fontSize:'3rem', color:'var(--silver-dark)'}}></i>
          <h2 className="mt-3" style={{color:'var(--silver)', fontWeight:300}}>Your Cart is Empty</h2>
          <Link to="/products" className="btn-vasra mt-4">Shop Now</Link>
        </div>
      </div>
    );
  }

  const handlePlaceOrder = async () => {
    setLoading(true);
    setError('');
    try {
      // Create order directly in backend with dummy shipping
      const result = await api.createOrder({
        items: items.map(i => ({ productId: i.productId, qty: i.qty, size: i.size, color: i.color, title: i.title, price: i.price, image: i.image })),
        couponCode: coupon?.code
      });

      setPlacedOrderId(result.orderId);
      setOrderPlaced(true);
      setStep(1);
      clearCart();
    } catch(err) {
       setError(err.message || 'Failed to place order');
       setLoading(false);
    }
  };

  return (
    <div className="section-pad animate-fadeUp" style={{background:'var(--surface-0)', minHeight:'100vh'}}>
      <div className="container" style={{maxWidth:'800px'}}>
        <h1 className="section-heading mb-5" id="checkout-heading">Checkout</h1>

        {/* Steps */}
        <div className="steps mb-6">
          {STEPS.map((s, i) => (
            <div key={s} style={{display:'flex', alignItems:'center', flex:1}}>
              <div className={`step ${i === step ? 'active' : ''} ${i < step ? 'completed' : ''}`}>
                <div className="step-circle">{i + 1}</div>
                <span className="step-label">{s}</span>
              </div>
              {i < STEPS.length - 1 && <div className={`step-line ${i < step ? 'active' : ''}`}></div>}
            </div>
          ))}
        </div>

        {/* Step 0: Review & Complete */}
        {step === 0 && (
          <div className="glass-card animate-fadeUp">
            <h3 style={{color:'var(--gold)', marginBottom:'24px', fontSize:'1.2rem'}}>Order Summary</h3>

            <div style={{marginBottom:'20px'}}>
              {items.map(item => (
                <div key={`${item.productId}-${item.size}`} className="d-flex justify-between items-center mb-3"
                  style={{padding:'8px 0', borderBottom:'1px solid var(--border)'}}>
                  <div className="d-flex items-center gap-3">
                    <img src={item.image} style={{width:40, height:40, borderRadius:8, objectFit:'cover'}} alt="" />
                    <div>
                      <span style={{fontSize:'.85rem', color:'var(--silver)'}}>{item.title}</span>
                      <span style={{color:'var(--silver-dark)', fontSize:'.75rem', marginLeft:'8px'}}>x{item.qty}</span>
                    </div>
                  </div>
                  <span style={{color:'var(--gold)'}}>${(item.price * item.qty).toFixed(2)}</span>
                </div>
              ))}
            </div>

            <div style={{marginTop:'20px'}}>
              <div className="d-flex justify-between mb-2">
                <span style={{color:'var(--silver-mid)'}}>Subtotal</span>
                <span>${getSubtotal().toFixed(2)}</span>
              </div>
              {coupon && (
                <div className="d-flex justify-between mb-2" style={{color:'var(--gold)'}}>
                  <span style={{fontSize:'.85rem'}}>Discount ({coupon.code})</span>
                  <span>-${getDiscount().toFixed(2)}</span>
                </div>
              )}
              {storeTaxDisplay && (
                <div className="d-flex justify-between mb-2">
                  <span style={{color:'var(--silver-mid)'}}>Tax (18%)</span>
                  <span>${(Math.round((getSubtotal() - getDiscount()) * 0.18 * 100) / 100).toFixed(2)}</span>
                </div>
              )}
              <hr style={{borderColor:'var(--border)', margin:'12px 0'}} />
              <div className="d-flex justify-between mb-4">
                <strong>Total</strong>
                <strong style={{color:'var(--gold)', fontSize:'1.3rem'}}>${getTotal().toFixed(2)}</strong>
              </div>
            </div>

            <div className="d-flex flex-col gap-3">
              <button className="btn-vasra w-full" onClick={() => openBuyModal()} style={{fontWeight: 600}}>
                <i className="bi bi-person-lines-fill" style={{marginRight:'8px'}}></i> Contact to Buy Directly
              </button>
              <button className="btn-outline-vasra w-full" onClick={handlePlaceOrder} id="place-order-btn" disabled={loading}>
                {loading ? 'Processing...' : <><i className="bi bi-shield-check"></i> Complete Online Order</>}
              </button>
            </div>
            {error && <p style={{color:'var(--red)', fontSize:'.8rem', marginTop:'16px', textAlign:'center'}}>{error}</p>}
          </div>
        )}

        {/* Step 1: Confirmation */}
        {step === 1 && (
          <div className="glass-card animate-fadeUp text-center">
            <div style={{fontSize:'4rem', color:'var(--green)', marginBottom:'16px'}}>
              <i className="bi bi-check-circle-fill"></i>
            </div>
            <h2 style={{fontFamily:"'Cormorant Garamond',serif", fontWeight:300, color:'var(--silver)', marginBottom:'8px'}}>
              Order Placed Successfully!
            </h2>
            <p style={{color:'var(--silver-dark)', fontSize:'.85rem', marginBottom:'8px'}}>
              Order ID: <strong style={{color:'var(--gold)'}}>{placedOrderId}</strong>
            </p>
            <p style={{color:'var(--silver-dark)', fontSize:'.85rem', marginBottom:'32px'}}>
              You will receive a confirmation email shortly.
            </p>
            <div className="d-flex gap-3 justify-center">
              <Link to="/products" className="btn-vasra">Continue Shopping</Link>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
