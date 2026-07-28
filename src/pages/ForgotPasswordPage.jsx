import { useState } from 'react';
import { api } from '../utils/api';
import { Link } from 'react-router-dom';

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState('');
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const res = await api.forgotPassword(email);
      setMessage(res.message);
      setError('');
    } catch (err) {
      setError(err.message || 'Failed to send reset link');
      setMessage('');
    }
  };

  return (
    <div className="section-pad animate-fadeUp" style={{background:'var(--surface-0)', minHeight:'100vh'}}>
      <div className="container" style={{maxWidth:'440px'}}>
        <div className="text-center mb-6">
          <h1 style={{fontFamily:"'Cormorant Garamond',serif", fontSize:'2rem'}}>Forgot Password</h1>
          <p style={{color:'var(--silver-dark)', fontSize:'.85rem', marginTop:'8px'}}>Enter your email to receive a reset link</p>
        </div>

        <div className="glass-card">
          {error && <p style={{color:'var(--red)', fontSize:'.8rem', marginBottom:'16px', textAlign:'center'}}>{error}</p>}
          {message && <p style={{color:'var(--green)', fontSize:'.8rem', marginBottom:'16px', textAlign:'center'}}>{message}</p>}

          <form onSubmit={handleSubmit}>
            <div className="form-group">
              <label className="form-label">Email</label>
              <input type="email" className="form-control" value={email} onChange={e => setEmail(e.target.value)} required />
            </div>
            <button type="submit" className="btn-vasra w-full">Send Reset Link</button>
          </form>

          <p className="text-center mt-4" style={{fontSize:'.82rem', color:'var(--silver-dark)'}}>
            Remembered? <Link to="/login" style={{color:'var(--gold)'}}>Sign In</Link>
          </p>
        </div>
      </div>
    </div>
  );
}
