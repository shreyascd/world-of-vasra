import { NavLink, Outlet, useNavigate } from 'react-router-dom';
import './Admin.css';

export default function AdminLayout() {
  const navigate = useNavigate();

  return (
    <div className="admin-layout" id="admin-panel">
      <aside className="admin-sidebar">
        <div className="admin-sidebar-title">Admin Panel</div>
        <nav>
          <NavLink to="/admin" end className={({isActive}) => `admin-nav-link ${isActive ? 'active' : ''}`}>
            <i className="bi bi-grid-1x2-fill"></i> Dashboard
          </NavLink>
          <NavLink to="/admin/products" className={({isActive}) => `admin-nav-link ${isActive ? 'active' : ''}`}>
            <i className="bi bi-box2-fill"></i> Products
          </NavLink>
          <NavLink to="/admin/orders" className={({isActive}) => `admin-nav-link ${isActive ? 'active' : ''}`}>
            <i className="bi bi-receipt"></i> Orders
          </NavLink>
          <NavLink to="/admin/customers" className={({isActive}) => `admin-nav-link ${isActive ? 'active' : ''}`}>
            <i className="bi bi-people-fill"></i> Customers
          </NavLink>
          <NavLink to="/admin/categories" className={({isActive}) => `admin-nav-link ${isActive ? 'active' : ''}`}>
            <i className="bi bi-tags-fill"></i> Categories
          </NavLink>
          <NavLink to="/admin/coupons" className={({isActive}) => `admin-nav-link ${isActive ? 'active' : ''}`}>
            <i className="bi bi-ticket-perforated"></i> Coupons
          </NavLink>
          <NavLink to="/admin/reviews" className={({isActive}) => `admin-nav-link ${isActive ? 'active' : ''}`}>
            <i className="bi bi-chat-square-text"></i> Reviews
          </NavLink>
          <NavLink to="/admin/contacts" className={({isActive}) => `admin-nav-link ${isActive ? 'active' : ''}`}>
            <i className="bi bi-envelope"></i> Contacts
          </NavLink>
          <NavLink to="/admin/settings" className={({isActive}) => `admin-nav-link ${isActive ? 'active' : ''}`}>
            <i className="bi bi-sliders2"></i> Settings
          </NavLink>
          <div style={{borderTop:'1px solid var(--border)', margin:'12px 0'}}></div>
          <button className="admin-nav-link" onClick={() => navigate('/')} style={{color:'#ff6b6b', width:'100%', background:'none', border:'none', textAlign:'left'}}>
            <i className="bi bi-arrow-left-circle"></i> Back to Store
          </button>
        </nav>
      </aside>
      <main className="admin-main">
        <Outlet />
      </main>
    </div>
  );
}
