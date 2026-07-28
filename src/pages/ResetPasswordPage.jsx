import { useState } from 'react';
import { api } from '../utils/api';
import { useNavigate, useLocation } from 'react-router-dom';

export default function ResetPasswordPage() {
  const [password, setPassword] = useState('');
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const navigate = useNavigate();
  const location = useLocation();

  const query = new URLSearchParams(location.search);
  const token = query.get('token');

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const res = await api.resetPassword(token, password);
      setMessage(res.message);
      setError('');
      setTimeout(() => navigate('/login'), 3000);
    } catch (err) {
      setError(err.message || 'Failed to reset password');
      setMessage('');
    }
  };

  if (!token) return <div className="section-pad text-center">Invalid or missing token.</div>;

  return (
    <div className="section-pad animate-fadeUp" style={{background:'var(--surface-0)', minHeight:'100vh'}}>
      <div className="container" style={{maxWidth:'440px'}}>
        <div className="text-center mb-6">
          <h1 style={{fontFamily:"'Cormorant Garamond',serif", fontSize:'2rem'}}>Reset Password</h1>
          <p style={{color:'var(--silver-dark)', fontSize:'.85rem', marginTop:'8px'}}>Enter your new password below</p>
        </div>

        <div className="glass-card">
          {error && <p style={{color:'var(--red)', fontSize:'.8rem', marginBottom:'16px', textAlign:'center'}}>{error}</p>}
          {message && <p style={{color:'var(--green)', fontSize:'.8rem', marginBottom:'16px', textAlign:'center'}}>{message}</p>}

          <form onSubmit={handleSubmit}>
            <div className="form-group">
              <label className="form-label">New Password</label>
              <input type="password" className="form-control" value={password} onChange={e => setPassword(e.target.value)} required minLength={6} />
            </div>
            <button type="submit" className="btn-vasra w-full">Update Password</button>
          </form>
        </div>
      </div>
    </div>
  );
}
