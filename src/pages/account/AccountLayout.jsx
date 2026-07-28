import { NavLink, Outlet, Navigate } from 'react-router-dom';
import useAuthStore from '../../store/useAuthStore';

export default function AccountLayout() {
  const { user, logout } = useAuthStore();

  if (!user) return <Navigate to="/login" replace />;

  return (
    <div className="section-pad animate-fadeUp" style={{background:'var(--surface-0)', minHeight:'100vh'}}>
      <div className="container">
        <div className="d-flex justify-between items-center mb-5">
          <h1 className="section-heading mb-0" style={{marginBottom:0}}>My Account</h1>
          <button className="btn-outline-vasra" onClick={logout} style={{padding:'8px 16px', fontSize:'.75rem'}}>
            <i className="bi bi-box-arrow-right"></i> Sign Out
          </button>
        </div>

        <div className="d-flex gap-5" style={{flexWrap: 'wrap'}}>
          {/* Sidebar Nav */}
          <aside style={{flex: '0 0 240px', background:'var(--surface-1)', padding:'24px', borderRadius:'16px', border:'1px solid var(--border)', height: 'fit-content'}}>
            <div className="mb-4 text-center">
              <div style={{
                width: 60, height: 60, borderRadius: '50%', background: 'linear-gradient(135deg, var(--gold-dark), var(--gold))',
                display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '1.5rem', fontWeight: 600, color: '#080808',
                margin: '0 auto 12px'
              }}>
                {user.name?.charAt(0) || 'U'}
              </div>
              <h4 style={{color:'var(--silver)', fontSize:'.95rem', fontWeight:500}}>{user.name}</h4>
              <p style={{color:'var(--silver-dark)', fontSize:'.75rem'}}>{user.email}</p>
            </div>
            
            <nav style={{display: 'flex', flexDirection: 'column', gap: '8px'}}>
              <AccountLink to="/account" icon="bi-person" label="Profile Settings" exact />
              <AccountLink to="/account/orders" icon="bi-box-seam" label="My Orders" />
              <AccountLink to="/account/wishlist" icon="bi-heart" label="Wishlist" />
            </nav>
          </aside>

          {/* Main Content Area */}
          <main style={{flex: 1, minWidth: '300px'}}>
            <Outlet />
          </main>
        </div>
      </div>
    </div>
  );
}

function AccountLink({ to, icon, label, exact }) {
  return (
    <NavLink 
      to={to} 
      end={exact}
      className={({isActive}) => `d-flex items-center gap-3 ${isActive ? 'text-gold' : 'text-silver-mid'}`}
      style={({isActive}) => ({
        padding: '12px 16px', 
        borderRadius: '10px', 
        background: isActive ? 'var(--surface-2)' : 'transparent',
        border: isActive ? '1px solid var(--border-gold)' : '1px solid transparent',
        transition: 'all 0.2s',
        fontSize: '.85rem',
        textDecoration: 'none'
      })}
    >
      <i className={`bi ${icon}`} style={{fontSize: '1.1rem'}}></i>
      {label}
    </NavLink>
  );
}
