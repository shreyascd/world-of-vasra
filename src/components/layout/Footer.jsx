import { useState } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../../utils/api';
import toast from 'react-hot-toast';

export default function Footer() {
  const [email, setEmail] = useState('');
  const [submitting, setSubmitting] = useState(false);
  return (
    <footer style={{background: 'var(--surface-1)', borderTop: '1px solid var(--border)'}}>
      {/* Main Footer */}
      <div className="container" style={{padding: '48px 24px 32px'}}>
        <div style={{display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: '32px'}}>
          
          {/* Brand */}
          <div>
            <h4 style={{fontFamily: "'Cormorant Garamond',serif", color: 'var(--gold)', fontSize: '1.4rem', margin: '0 0 8px'}}>World of Vasra</h4>
            <p style={{color: 'var(--silver-dark)', fontSize: '.85rem', lineHeight: '1.6', marginBottom: '16px'}}>
              Where Quality Is Felt, Not Told. Premium clothing crafted for the modern wardrobe.
            </p>
            {/* Social Links */}
            <div style={{display: 'flex', gap: '12px'}}>
              <a href="https://www.instagram.com/worldofvasra2026?utm_source=ig_web_button_share_sheet&igsh=ZDNlZDc0MzIxNw==" target="_blank" rel="noopener noreferrer"
                style={{width: '36px', height: '36px', borderRadius: '50%', border: '1px solid var(--border)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--silver-mid)', transition: 'all 0.2s', fontSize: '1rem'}}
                onMouseEnter={e => { e.currentTarget.style.borderColor = 'var(--gold)'; e.currentTarget.style.color = 'var(--gold)'; }}
                onMouseLeave={e => { e.currentTarget.style.borderColor = 'var(--border)'; e.currentTarget.style.color = 'var(--silver-mid)'; }}>
                <i className="bi bi-instagram"></i>
              </a>
              <a href="mailto:vasra0618@gmail.com"
                style={{width: '36px', height: '36px', borderRadius: '50%', border: '1px solid var(--border)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--silver-mid)', transition: 'all 0.2s', fontSize: '1rem'}}
                onMouseEnter={e => { e.currentTarget.style.borderColor = 'var(--gold)'; e.currentTarget.style.color = 'var(--gold)'; }}
                onMouseLeave={e => { e.currentTarget.style.borderColor = 'var(--border)'; e.currentTarget.style.color = 'var(--silver-mid)'; }}>
                <i className="bi bi-envelope"></i>
              </a>
              <a href="tel:+916360278269"
                style={{width: '36px', height: '36px', borderRadius: '50%', border: '1px solid var(--border)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--silver-mid)', transition: 'all 0.2s', fontSize: '1rem'}}
                onMouseEnter={e => { e.currentTarget.style.borderColor = 'var(--gold)'; e.currentTarget.style.color = 'var(--gold)'; }}
                onMouseLeave={e => { e.currentTarget.style.borderColor = 'var(--border)'; e.currentTarget.style.color = 'var(--silver-mid)'; }}>
                <i className="bi bi-telephone"></i>
              </a>
            </div>
          </div>

          {/* Shop */}
          <div>
            <h5 style={{color: 'var(--silver)', fontSize: '.75rem', letterSpacing: '2px', textTransform: 'uppercase', marginBottom: '16px'}}>Shop</h5>
            <div style={{display: 'flex', flexDirection: 'column', gap: '10px'}}>
              <Link to="/products" style={{color: 'var(--silver-mid)', fontSize: '.85rem', transition: 'color 0.2s'}}
                onMouseEnter={e => e.target.style.color = 'var(--gold)'}
                onMouseLeave={e => e.target.style.color = 'var(--silver-mid)'}>All Products</Link>
              <Link to="/products" style={{color: 'var(--silver-mid)', fontSize: '.85rem', transition: 'color 0.2s'}}
                onMouseEnter={e => e.target.style.color = 'var(--gold)'}
                onMouseLeave={e => e.target.style.color = 'var(--silver-mid)'}>New Arrivals</Link>
              <Link to="/products" style={{color: 'var(--silver-mid)', fontSize: '.85rem', transition: 'color 0.2s'}}
                onMouseEnter={e => e.target.style.color = 'var(--gold)'}
                onMouseLeave={e => e.target.style.color = 'var(--silver-mid)'}>Best Sellers</Link>
            </div>
          </div>

          {/* Support */}
          <div>
            <h5 style={{color: 'var(--silver)', fontSize: '.75rem', letterSpacing: '2px', textTransform: 'uppercase', marginBottom: '16px'}}>Support</h5>
            <div style={{display: 'flex', flexDirection: 'column', gap: '10px'}}>
              <Link to="/contact" style={{color: 'var(--silver-mid)', fontSize: '.85rem', transition: 'color 0.2s'}}
                onMouseEnter={e => e.target.style.color = 'var(--gold)'}
                onMouseLeave={e => e.target.style.color = 'var(--silver-mid)'}>Contact Us</Link>

              <Link to="/returns-policy" style={{color: 'var(--silver-mid)', fontSize: '.85rem', transition: 'color 0.2s'}}
                onMouseEnter={e => e.target.style.color = 'var(--gold)'}
                onMouseLeave={e => e.target.style.color = 'var(--silver-mid)'}>Returns & Exchanges</Link>
            </div>
          </div>

          {/* Newsletter */}
          <div>
            <h5 style={{color: 'var(--silver)', fontSize: '.75rem', letterSpacing: '2px', textTransform: 'uppercase', marginBottom: '16px'}}>Join the Vasra Club</h5>
            <p style={{color: 'var(--silver-dark)', fontSize: '.8rem', marginBottom: '12px'}}>Subscribe for 10% off your first order.</p>
            <form className="d-flex gap-2" onSubmit={async (e) => {
              e.preventDefault();
              if (!email) return;
              setSubmitting(true);
              try {
                await api.subscribeNewsletter(email);
                toast.success('Subscribed successfully!');
                setEmail('');
              } catch (err) {
                toast.error(err.message || 'Subscription failed');
              } finally {
                setSubmitting(false);
              }
            }}>
              <input type="email" placeholder="Your email" className="form-control" style={{flex:1, height:'40px', fontSize: '.82rem'}} required
                value={email} onChange={e => setEmail(e.target.value)} disabled={submitting} />
              <button type="submit" className="btn-vasra" style={{padding:'0 14px', height:'40px', fontSize: '.7rem'}} disabled={submitting}>
                {submitting ? '...' : 'Go'}
              </button>
            </form>
          </div>
        </div>
      </div>

      {/* Bottom Bar */}
      <div style={{borderTop: '1px solid var(--border)', padding: '16px 0', textAlign: 'center'}}>
        <div className="container d-flex justify-between items-center" style={{flexWrap: 'wrap', gap: '8px'}}>
          <p style={{color: 'var(--silver-dark)', fontSize: '.7rem', margin: 0, letterSpacing: '1px'}}>
            © 2026 World of Vasra. All rights reserved.
          </p>
          <p style={{color: 'var(--silver-dark)', fontSize: '.7rem', margin: 0}}>
            Founders: <span style={{color: 'var(--gold)'}}>Vinay Ambi</span> & <span style={{color: 'var(--gold)'}}>Ravi Jagadal</span>
          </p>
        </div>
      </div>
    </footer>
  );
}
