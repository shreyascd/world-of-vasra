import { useState } from 'react';
import useAuthStore from '../../store/useAuthStore';
import { api } from '../../utils/api';

export default function ProfilePage() {
  const { user, setUser } = useAuthStore();
  const [name, setName] = useState(user?.name || '');
  const [phone, setPhone] = useState(user?.phone || '');
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState({ type: '', text: '' });
  
  const [showPasswordSection, setShowPasswordSection] = useState(false);
  const [passwords, setPasswords] = useState({ current: '', new: '', confirm: '' });
  const [pwdLoading, setPwdLoading] = useState(false);
  const [pwdMessage, setPwdMessage] = useState({ type: '', text: '' });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setMessage({ type: '', text: '' });
    try {
      const res = await api.updateProfile({ name, phone });
      setUser({ ...user, ...res.user });
      setMessage({ type: 'success', text: 'Profile updated successfully' });
    } catch (err) {
      setMessage({ type: 'error', text: err.message });
    }
    setLoading(false);
  };

  const handlePasswordSubmit = async (e) => {
    e.preventDefault();
    if (passwords.new !== passwords.confirm) {
      setPwdMessage({ type: 'error', text: 'New passwords do not match' });
      return;
    }
    setPwdLoading(true);
    setPwdMessage({ type: '', text: '' });
    try {
      await api.updateProfile({ currentPassword: passwords.current, newPassword: passwords.new });
      setPwdMessage({ type: 'success', text: 'Password changed successfully' });
      setPasswords({ current: '', new: '', confirm: '' });
      setTimeout(() => {
        setShowPasswordSection(false);
        setPwdMessage({ type: '', text: '' });
      }, 2500);
    } catch (err) {
      setPwdMessage({ type: 'error', text: err.message || 'Failed to change password' });
    }
    setPwdLoading(false);
  };

  return (
    <div className="glass-card">
      <h3 style={{fontFamily:"'Cormorant Garamond',serif", fontSize:'1.6rem', color:'var(--silver)', marginBottom:'24px'}}>
        Profile Settings
      </h3>

      {message.text && (
        <div className={`mb-4 p-3 rounded`} style={{
          background: message.type === 'success' ? 'rgba(76,175,80,.1)' : 'rgba(255,107,107,.1)',
          border: `1px solid ${message.type === 'success' ? 'var(--green)' : 'var(--red)'}`,
          color: message.type === 'success' ? 'var(--green)' : 'var(--red)',
          fontSize: '.85rem', borderRadius: '8px'
        }}>
          {message.text}
        </div>
      )}

      <form onSubmit={handleSubmit}>
        <div className="grid-2 mb-4">
          <div className="form-group mb-0">
            <label className="form-label">Full Name</label>
            <input type="text" className="form-control" value={name} onChange={e => setName(e.target.value)} required />
          </div>
          <div className="form-group mb-0">
            <label className="form-label">Phone Number</label>
            <input type="tel" className="form-control" value={phone} onChange={e => setPhone(e.target.value)} placeholder="+91" />
          </div>
        </div>

        <div className="form-group mb-4">
          <label className="form-label">Email Address</label>
          <input type="email" className="form-control" value={user?.email} disabled style={{opacity: 0.6, cursor: 'not-allowed'}} />
          <small style={{color:'var(--silver-dark)', fontSize:'.7rem', marginTop:'4px', display:'block'}}>Email cannot be changed.</small>
        </div>

        <button type="submit" className="btn-vasra" disabled={loading}>
          {loading ? 'Saving...' : 'Save Changes'}
        </button>
      </form>

      <div style={{marginTop:'40px', paddingTop:'24px', borderTop:'1px solid var(--border)'}}>
        <button 
          type="button" 
          style={{background:'none', border:'none', color:'var(--gold)', fontSize:'.9rem', cursor:'pointer', padding:0, display:'flex', alignItems:'center', gap:'8px'}}
          onClick={() => setShowPasswordSection(!showPasswordSection)}>
          Change Password
          <i className={`bi bi-chevron-${showPasswordSection ? 'up' : 'down'}`} style={{fontSize:'.75rem'}}></i>
        </button>

        {showPasswordSection && (
          <form onSubmit={handlePasswordSubmit} style={{marginTop:'20px'}} className="animate-fadeUp">
            {pwdMessage.text && (
              <div className="mb-4 p-3 rounded" style={{
                background: pwdMessage.type === 'success' ? 'rgba(76,175,80,.1)' : 'rgba(255,107,107,.1)',
                border: `1px solid ${pwdMessage.type === 'success' ? 'var(--green)' : 'var(--red)'}`,
                color: pwdMessage.type === 'success' ? 'var(--green)' : 'var(--red)',
                fontSize: '.85rem', borderRadius: '8px'
              }}>
                {pwdMessage.text}
              </div>
            )}
            <div className="form-group mb-3">
              <label className="form-label">Current Password</label>
              <input type="password" className="form-control" value={passwords.current} onChange={e => setPasswords({...passwords, current: e.target.value})} required />
            </div>
            <div className="grid-2 mb-4">
              <div className="form-group mb-0">
                <label className="form-label">New Password</label>
                <input type="password" className="form-control" value={passwords.new} onChange={e => setPasswords({...passwords, new: e.target.value})} required minLength={6} />
              </div>
              <div className="form-group mb-0">
                <label className="form-label">Confirm New Password</label>
                <input type="password" className="form-control" value={passwords.confirm} onChange={e => setPasswords({...passwords, confirm: e.target.value})} required minLength={6} />
              </div>
            </div>
            <button type="submit" className="btn-outline-vasra" disabled={pwdLoading}>
              {pwdLoading ? 'Updating...' : 'Update Password'}
            </button>
          </form>
        )}
      </div>
    </div>
  );
}
