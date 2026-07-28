import { useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import useAuthStore from '../store/useAuthStore';
import useCartStore from '../store/useCartStore';
import useWishlistStore from '../store/useWishlistStore';
import toast from 'react-hot-toast';

export default function RegisterPage() {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  
  const register = useAuthStore((s) => s.register);
  const navigate = useNavigate();
  const location = useLocation();

  const from = location.state?.from?.pathname || '/';

  const handleRegister = async (e) => {
    e.preventDefault();
    if (!name || !email || !password) {
      setError('Please fill out all fields');
      return;
    }
    if (password.length < 6) {
      setError('Password must be at least 6 characters');
      return;
    }
    
    setLoading(true);
    setError('');
    
    const result = await register(name, email, password);
    if (result.success) {
      toast.success('Account created successfully!');
      useCartStore.getState().syncCart();
      useWishlistStore.getState().syncWishlist();
      navigate((['owner', 'maintainer', 'staff'].includes(result.user?.role)) ? '/admin' : from, { replace: true });
    } else {
      setError(result.error || 'Failed to create account');
      setLoading(false);
    }
  };



  return (
    <div className="section-pad animate-fadeUp" style={{background:'var(--surface-0)', minHeight:'100vh', display: 'flex', alignItems: 'center', paddingTop: '40px', paddingBottom: '40px'}}>
      <div className="container" style={{maxWidth:'400px', width: '100%'}}>
        
        <div className="text-center mb-6">
          <Link to="/" style={{textDecoration: 'none'}}>
            <h1 style={{fontFamily:"'Cormorant Garamond',serif", fontSize:'2.2rem', fontWeight:300,
              color:'var(--silver)', letterSpacing:'.06em', marginBottom: '10px'}}>
              World of <span className="vasra-accent" style={{color: 'var(--gold)', fontWeight: 600}}>VASRA</span>
            </h1>
          </Link>
        </div>

        <div className="glass-card" style={{padding: '30px', border: '1px solid var(--border)', borderRadius: '12px', background: 'var(--surface-1)'}}>
          <h2 style={{fontSize: '1.5rem', color: 'var(--silver)', marginBottom: '20px', fontWeight: 500}}>
            Create account
          </h2>

          {error && (
            <div style={{background: 'rgba(255, 60, 60, 0.1)', border: '1px solid rgba(255, 60, 60, 0.3)', color:'var(--red)', fontSize:'.85rem', padding: '12px', borderRadius: '8px', marginBottom:'20px', display: 'flex', alignItems: 'center'}}>
              <i className="bi bi-exclamation-triangle-fill" style={{marginRight: '10px', fontSize: '1.1rem'}}></i> {error}
            </div>
          )}

          <form onSubmit={handleRegister}>
            <div className="form-group mb-4">
              <label className="form-label" style={{color: 'var(--silver-dark)', fontSize: '0.85rem', fontWeight: 600, marginBottom: '8px', display: 'block'}}>Your name</label>
              <input type="text" className="form-control" 
                placeholder="First and last name"
                value={name} onChange={e => setName(e.target.value)} 
                style={{padding: '12px 14px', background: 'var(--surface-0)', border: '1px solid var(--border-gold)', color: 'var(--silver)', borderRadius: '6px', width: '100%'}}
                autoFocus required disabled={loading}
              />
            </div>
            
            <div className="form-group mb-4">
              <label className="form-label" style={{color: 'var(--silver-dark)', fontSize: '0.85rem', fontWeight: 600, marginBottom: '8px', display: 'block'}}>Email</label>
              <input type="email" className="form-control" 
                value={email} onChange={e => setEmail(e.target.value)} 
                style={{padding: '12px 14px', background: 'var(--surface-0)', border: '1px solid var(--border-gold)', color: 'var(--silver)', borderRadius: '6px', width: '100%'}}
                required disabled={loading}
              />
            </div>

            <div className="form-group mb-5">
              <label className="form-label" style={{color: 'var(--silver-dark)', fontSize: '0.85rem', fontWeight: 600, marginBottom: '8px', display: 'block'}}>Password</label>
              <input type="password" className="form-control" 
                placeholder="At least 6 characters"
                value={password} onChange={e => setPassword(e.target.value)} 
                style={{padding: '12px 14px', background: 'var(--surface-0)', border: '1px solid var(--border-gold)', color: 'var(--silver)', borderRadius: '6px', width: '100%'}}
                required minLength={6} disabled={loading}
              />
              <div style={{fontSize: '0.75rem', color: 'var(--silver-dark)', marginTop: '8px'}}>
                <i className="bi bi-info-circle"></i> Passwords must be at least 6 characters.
              </div>
            </div>

            <button type="submit" className="btn-vasra w-full" disabled={loading} style={{padding: '12px', fontSize: '0.95rem', borderRadius: '8px', letterSpacing: '1px', fontWeight: 600}}>
              {loading ? 'Creating account...' : 'Create your Vasra account'}
            </button>
            
            <div style={{marginTop: '24px', fontSize: '0.8rem', color: 'var(--silver-dark)', lineHeight: '1.5', paddingBottom: '20px', borderBottom: '1px solid var(--border)'}}>
              By creating an account, you agree to Vasra's <Link to="/terms" style={{color: 'var(--gold)'}}>Conditions of Use</Link> and <Link to="/privacy" style={{color: 'var(--gold)'}}>Privacy Notice</Link>.
            </div>

            <div style={{marginTop: '20px', fontSize: '0.9rem', color: 'var(--silver)'}}>
              Already have an account? <Link to="/login" style={{color: 'var(--gold)', fontWeight: 500, textDecoration: 'none'}}>Sign in <i className="bi bi-caret-right-fill" style={{fontSize: '0.7rem'}}></i></Link>
            </div>
          </form>


        </div>

      </div>
    </div>
  );
}
