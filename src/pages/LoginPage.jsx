import { useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import useAuthStore from '../store/useAuthStore';
import useCartStore from '../store/useCartStore';
import useWishlistStore from '../store/useWishlistStore';
import { api } from '../utils/api';
import toast from 'react-hot-toast';

export default function LoginPage() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [otp, setOtp] = useState('');
  const [step, setStep] = useState(1); // 1: Email/Phone, 2: Password, 3: OTP
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  
  const login = useAuthStore((s) => s.login);
  const verifyOtp = useAuthStore((s) => s.verifyOtp);
  const navigate = useNavigate();
  const location = useLocation();

  const from = location.state?.from?.pathname || '/';

  const handleStep1 = (e) => {
    e.preventDefault();
    const val = email.trim();
    
    if (!val) {
      setError('Enter your email or mobile phone number');
      return;
    }

    if (val.includes('@')) {
      const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
      if (!emailRegex.test(val)) {
        setError('Enter a valid email address');
        return;
      }
    } else {
      const phoneRegex = /^\d{10}$/;
      if (!phoneRegex.test(val)) {
        setError('Enter a valid phone number');
        return;
      }
    }

    setError('');
    setStep(2);
  };

  const handleLoginWithPassword = async (e) => {
    e.preventDefault();
    if (!password) { setError('Please enter your password'); return; }
    setLoading(true);
    setError('');
    const result = await login(email.trim(), password);
    if (result.success) {
      toast.success('Successfully logged in!');
      useCartStore.getState().syncCart();
      useWishlistStore.getState().syncWishlist();
      const role = result.user?.role;
      navigate((['owner', 'maintainer', 'staff', 'admin'].includes(role)) ? '/admin' : from, { replace: true });
    } else {
      setError(result.error || 'Invalid credentials');
      setLoading(false);
    }
  };

  const handleRequestOtp = async () => {
    setLoading(true);
    setError('');
    try {
      await api.requestOtp(email.trim());
      toast.success('OTP sent to your email');
      setStep(3);
    } catch (err) {
      setError(err.message || 'Failed to send OTP');
    } finally {
      setLoading(false);
    }
  };

  const handleVerifyOtp = async (e) => {
    e.preventDefault();
    if (!otp || otp.trim().length !== 6) {
      setError('Enter a valid 6-digit OTP');
      return;
    }
    setLoading(true);
    setError('');
    const result = await verifyOtp(email.trim(), otp.trim());
    if (result.success) {
      toast.success('Successfully logged in!');
      useCartStore.getState().syncCart();
      useWishlistStore.getState().syncWishlist();
      const role = result.user?.role;
      navigate((['owner', 'maintainer', 'staff', 'admin'].includes(role)) ? '/admin' : from, { replace: true });
    } else {
      setError(result.error || 'Invalid OTP');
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
            {step === 1 ? 'Sign in' : step === 2 ? 'Enter password' : 'Enter OTP'}
          </h2>

          {error && step !== 1 && (
            <div style={{background: 'rgba(255, 60, 60, 0.1)', border: '1px solid rgba(255, 60, 60, 0.3)', color:'var(--red)', fontSize:'.85rem', padding: '12px', borderRadius: '8px', marginBottom:'20px', display: 'flex', alignItems: 'center'}}>
              <i className="bi bi-exclamation-triangle-fill" style={{marginRight: '10px', fontSize: '1.1rem'}}></i> {error}
            </div>
          )}

          {step === 1 && (
            <form onSubmit={handleStep1} noValidate>
              <div className="form-group mb-4">
                <label className="form-label" style={{color: 'var(--silver-dark)', fontSize: '0.85rem', fontWeight: 600, marginBottom: '8px', display: 'block'}}>Email or mobile phone number</label>
                <input type="text" className="form-control" placeholder="Email or mobile number"
                  value={email} onChange={e => {setEmail(e.target.value); setError('');}} 
                  style={{padding: '12px 14px', background: 'var(--surface-0)', border: `1px solid ${error ? '#ff4d4f' : 'var(--border-gold)'}`, color: 'var(--silver)', borderRadius: '6px', width: '100%'}}
                  autoFocus
                />
                {error && (
                  <div style={{color: '#ff4d4f', fontSize: '0.85rem', marginTop: '8px', display: 'flex', alignItems: 'center'}}>
                    <i className="bi bi-exclamation-circle" style={{marginRight: '6px'}}></i> {error}
                  </div>
                )}
              </div>
              <button type="submit" className="btn-vasra w-full" style={{padding: '12px', fontSize: '0.95rem', borderRadius: '8px', letterSpacing: '1px', fontWeight: 600}}>
                Continue
              </button>
              
              <div style={{marginTop: '24px', fontSize: '0.8rem', color: 'var(--silver-dark)', lineHeight: '1.5'}}>
                By continuing, you agree to Vasra's <Link to="/terms" style={{color: 'var(--gold)'}}>Conditions of Use</Link> and <Link to="/privacy" style={{color: 'var(--gold)'}}>Privacy Notice</Link>.
              </div>

              <div style={{marginTop: '30px', paddingTop: '20px', borderTop: '1px solid var(--border)', textAlign: 'center'}}>
                <p style={{color: 'var(--silver-dark)', fontSize: '.85rem', marginBottom: '12px'}}>New to Vasra?</p>
                <Link to="/register" className="btn-outline-vasra w-full" style={{display: 'block', padding: '10px', fontSize: '0.88rem'}}>
                  Create your Vasra account
                </Link>
              </div>
            </form>
          )}

          {step === 2 && (
            <form onSubmit={handleLoginWithPassword}>
              <div style={{fontSize: '0.9rem', color: 'var(--silver)', marginBottom: '20px', display: 'flex', alignItems: 'center', justifyContent: 'space-between'}}>
                <span style={{color: 'var(--silver-dark)'}}>{email}</span>
                <button type="button" onClick={() => {setStep(1); setError(''); setPassword('');}} style={{background: 'none', border: 'none', color: 'var(--gold)', cursor: 'pointer', padding: 0, textDecoration: 'underline'}}>
                  Change
                </button>
              </div>

              <div className="form-group mb-5">
                <div style={{display: 'flex', justifyContent: 'space-between', marginBottom: '8px'}}>
                  <label className="form-label" style={{color: 'var(--silver-dark)', fontSize: '0.85rem', fontWeight: 600}}>Password</label>
                  <Link to="/forgot-password" style={{fontSize: '0.85rem', color: 'var(--gold)', textDecoration: 'none'}}>Forgot Password?</Link>
                </div>
                <input type="password" className="form-control" 
                  value={password} onChange={e => setPassword(e.target.value)} 
                  style={{padding: '12px 14px', background: 'var(--surface-0)', border: '1px solid var(--border-gold)', color: 'var(--silver)', borderRadius: '6px', width: '100%'}}
                  autoFocus required disabled={loading}
                />
              </div>
              <button type="submit" className="btn-vasra w-full mb-3" disabled={loading} style={{padding: '12px', fontSize: '0.95rem', borderRadius: '8px', letterSpacing: '1px', fontWeight: 600}}>
                {loading ? 'Signing in...' : 'Sign In'}
              </button>

              <button type="button" className="btn-outline-vasra w-full" onClick={handleRequestOtp} disabled={loading} style={{padding: '10px', fontSize: '0.85rem'}}>
                Sign in with OTP
              </button>
            </form>
          )}

          {step === 3 && (
            <form onSubmit={handleVerifyOtp}>
              <div style={{fontSize: '0.9rem', color: 'var(--silver)', marginBottom: '20px', display: 'flex', alignItems: 'center', justifyContent: 'space-between'}}>
                <span style={{color: 'var(--silver-dark)'}}>{email}</span>
                <button type="button" onClick={() => {setStep(1); setError(''); setOtp('');}} style={{background: 'none', border: 'none', color: 'var(--gold)', cursor: 'pointer', padding: 0, textDecoration: 'underline'}}>
                  Change
                </button>
              </div>

              <div className="form-group mb-5">
                <label className="form-label" style={{color: 'var(--silver-dark)', fontSize: '0.85rem', fontWeight: 600, marginBottom: '8px', display: 'block'}}>Enter 6-Digit OTP</label>
                <input type="text" className="form-control" placeholder="123456" maxLength={6}
                  value={otp} onChange={e => setOtp(e.target.value)} 
                  style={{padding: '12px 14px', background: 'var(--surface-0)', border: '1px solid var(--border-gold)', color: 'var(--silver)', borderRadius: '6px', width: '100%', letterSpacing: '4px', textAlign: 'center', fontSize: '1.2rem'}}
                  autoFocus required disabled={loading}
                />
              </div>
              <button type="submit" className="btn-vasra w-full mb-3" disabled={loading} style={{padding: '12px', fontSize: '0.95rem', borderRadius: '8px', letterSpacing: '1px', fontWeight: 600}}>
                {loading ? 'Verifying...' : 'Verify & Sign In'}
              </button>

              <button type="button" className="btn-outline-vasra w-full" onClick={handleRequestOtp} disabled={loading} style={{padding: '10px', fontSize: '0.85rem'}}>
                Resend OTP
              </button>
            </form>
          )}

        </div>

      </div>
    </div>
  );
}
