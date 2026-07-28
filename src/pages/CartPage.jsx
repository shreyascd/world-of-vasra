import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import useCartStore from '../store/useCartStore';
import { api } from '../utils/api';

import useBuyModalStore from '../store/useBuyModalStore';

export default function CartPage() {
  const { items, coupon, applyCoupon, removeCoupon, removeItem, updateQty, getSubtotal, getDiscount, getShipping, getTotal, storeTaxDisplay, setTaxDisplay } = useCartStore();
  const openBuyModal = useBuyModalStore((s) => s.openModal);
  const [promo, setPromo] = useState('');
  const [promoError, setPromoError] = useState('');

  useEffect(() => {
    api.getSettings().then(settings => {
      if (settings) {
        setTaxDisplay(!!settings.storeTaxDisplay);
      }
    }).catch(() => {});
  }, []);
  
  const handleApplyPromo = async () => {
    if (!promo) return;
    try {
      const c = await api.validateCoupon(promo);
      applyCoupon(c);
      setPromoError('');
      setPromo('');
    } catch(e) {
      setPromoError(e.message || 'Invalid promo code');
    }
  };

  if (items.length === 0) {
    return (
      <div className="section-pad text-center animate-fadeUp" style={{background:'var(--surface-0)', minHeight:'80vh'}}>
        <div className="container">
          <i className="bi bi-bag-x" style={{fontSize:'4rem', color:'var(--border-gold)', display:'block', marginBottom:'20px'}}></i>
          <h2 className="section-heading">Your Cart is Empty</h2>
          <p style={{color:'var(--silver-dark)', marginBottom:'24px'}}>Looks like you haven't added anything yet.</p>
          <Link to="/products" className="btn-vasra">Continue Shopping</Link>
        </div>
      </div>
    );
  }

  return (
    <div className="section-pad animate-fadeUp" style={{background:'var(--surface-0)', minHeight:'100vh'}}>
      <div className="container">
        <h1 className="section-heading mb-6" id="cart-heading">Your Cart</h1>

        <div className="d-flex gap-6" style={{flexWrap:'wrap'}}>
          {/* Cart Items */}
          <div style={{flex:'2', minWidth:'300px'}}>
            {items.map((item, i) => (
              <div key={`${item.productId}-${item.size}-${item.color}`} className="cart-item-card" id={`cart-item-${i}`}>
                <div className="p-4">
                  <div className="d-flex gap-4 items-center" style={{flexWrap:'wrap'}}>
                    <Link to={`/products/${item.slug}`}>
                      <img src={item.image} alt={item.title}
                        style={{width:'90px', height:'110px', objectFit:'cover', borderRadius:'10px'}} />
                    </Link>
                    <div style={{flex:1, minWidth:'150px'}}>
                      <Link to={`/products/${item.slug}`}>
                        <h5 style={{fontFamily:"'Cormorant Garamond',serif", fontWeight:300, color:'var(--silver)', fontSize:'1.1rem'}}>
                          {item.title}
                        </h5>
                      </Link>
                      <p style={{color:'var(--silver-dark)', fontSize:'.8rem', letterSpacing:'1px', margin:'4px 0'}}>
                        Size: {item.size}
                      </p>
                      {item.color && (
                        <div className="d-flex items-center gap-2">
                          <span style={{color:'var(--silver-dark)', fontSize:'.8rem'}}>Color:</span>
                          <div style={{width:14, height:14, borderRadius:'50%', background:item.color, border:'1px solid var(--border)'}}></div>
                        </div>
                      )}
                    </div>
                    <div className="d-flex flex-col items-end gap-2">
                      <div className="qty-control">
                        <button onClick={() => updateQty(item.productId, item.size, item.color, item.qty - 1)}>−</button>
                        <input type="text" value={item.qty} readOnly />
                        <button onClick={() => updateQty(item.productId, item.size, item.color, item.qty + 1)}>+</button>
                      </div>
                      <div style={{color:'var(--gold)', fontWeight:500, fontSize:'.95rem'}}>
                        ${(item.price * item.qty).toFixed(2)}
                      </div>
                      <button className="btn-danger-soft"
                        onClick={() => removeItem(item.productId, item.size, item.color)}>
                        Remove
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>

          {/* Order Summary */}
          <div style={{flex:'1', minWidth:'280px'}}>
            <div className="order-summary-card" id="order-summary">
              <h5 style={{
                color:'var(--gold)', fontFamily:"'Cormorant Garamond',serif",
                fontWeight:300, fontSize:'1.3rem', letterSpacing:'.08em', marginBottom:'20px'
              }}>Order Summary</h5>

              <div className="d-flex justify-between mb-2">
                <span style={{color:'var(--silver-mid)', fontSize:'.85rem'}}>Subtotal</span>
                <span>${getSubtotal().toFixed(2)}</span>
              </div>
              {coupon && (
                <div className="d-flex justify-between mb-2" style={{color:'var(--gold)'}}>
                  <span style={{fontSize:'.85rem'}}>
                    Discount ({coupon.code}) 
                    <button style={{background:'none', border:'none', color:'var(--red)', fontSize:'.7rem', marginLeft:'6px', cursor:'pointer'}} onClick={removeCoupon}>✕</button>
                  </span>
                  <span>-${getDiscount().toFixed(2)}</span>
                </div>
              )}
              {storeTaxDisplay && (
                <div className="d-flex justify-between mb-2">
                  <span style={{color:'var(--silver-mid)', fontSize:'.85rem'}}>Tax (18%)</span>
                  <span>${(Math.round((getSubtotal() - getDiscount()) * 0.18 * 100) / 100).toFixed(2)}</span>
                </div>
              )}
              <hr style={{borderColor:'var(--border)', margin:'12px 0'}} />
              <div className="d-flex justify-between mb-4">
                <strong style={{color:'var(--silver)'}}>Total</strong>
                <strong style={{color:'var(--gold)', fontSize:'1.2rem'}}>${getTotal().toFixed(2)}</strong>
              </div>

              {!coupon && (
                <div className="mb-4">
                  <div className="d-flex gap-2">
                    <input type="text" className="form-control" placeholder="Promo Code" value={promo} onChange={e => setPromo(e.target.value)} style={{flex:1, marginBottom: 0}} />
                    <button className="btn-outline-vasra" onClick={handleApplyPromo} style={{padding: '0 16px'}}>Apply</button>
                  </div>
                  {promoError && <p style={{color:'var(--red)', fontSize:'.75rem', marginTop:'4px'}}>{promoError}</p>}
                </div>
              )}

              <button className="btn-vasra w-full mb-3" onClick={() => openBuyModal()} style={{fontWeight: 600}}>
                <i className="bi bi-person-lines-fill" style={{marginRight:'8px'}}></i> Contact to Buy
              </button>
              <Link to="/checkout" className="btn-outline-vasra w-full" id="checkout-btn">
                Proceed to Online Order
              </Link>
              <Link to="/products" className="btn-outline-vasra w-full" style={{marginTop:'12px'}}>
                Continue Shopping
              </Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
