import { useState, useEffect } from 'react';
import { api } from '../../utils/api';

export default function AdminDashboard() {
  const [stats, setStats] = useState({ products: 0, orders: 0, pending: 0, revenue: 0 });
  const [recentOrders, setRecentOrders] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.getDashboard()
      .then(data => {
        const s = data.stats || {};
        setStats({
          products: s.totalProducts || 0,
          orders: s.totalOrders || 0,
          pending: s.pendingOrders || 0,
          revenue: s.totalRevenue || 0
        });
        setRecentOrders(data.recentOrders || []);
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  return (
    <div className="animate-fadeUp" id="admin-dashboard">
      <h2 className="section-heading mb-5">Dashboard</h2>

      {loading ? (
        <div className="text-center" style={{padding:'60px'}}>
          <div className="spinner"></div>
          <p style={{color:'var(--silver-dark)', marginTop:'16px'}}>Loading dashboard...</p>
        </div>
      ) : (
        <>
          <div className="grid-4 mb-6">
            <div className="stat-card" style={{'--stat-accent':'var(--gold)'}}>
              <div className="stat-label">Total Products</div>
              <div className="stat-number">{stats.products}</div>
              <div className="stat-bar"></div>
            </div>
            <div className="stat-card" style={{'--stat-accent':'var(--green)'}}>
              <div className="stat-label">Total Orders</div>
              <div className="stat-number" style={{color:'var(--green)'}}>{stats.orders}</div>
              <div className="stat-bar" style={{background:'var(--green)'}}></div>
            </div>
            <div className="stat-card" style={{'--stat-accent':'var(--amber)'}}>
              <div className="stat-label">Pending Orders</div>
              <div className="stat-number" style={{color:'var(--amber)'}}>{stats.pending}</div>
              <div className="stat-bar" style={{background:'var(--amber)'}}></div>
            </div>
            <div className="stat-card" style={{'--stat-accent':'var(--silver)'}}>
              <div className="stat-label">Total Revenue</div>
              <div className="stat-number" style={{color:'var(--silver)', fontSize:'2rem'}}>${Number(stats.revenue).toFixed(2)}</div>
              <div className="stat-bar" style={{background:'var(--silver)'}}></div>
            </div>
          </div>

          <h3 className="section-heading mb-4" style={{fontSize:'1.1rem', letterSpacing:'3px'}}>Store Settings</h3>
          <div className="grid-2">
            <div>
              <ToggleRow label="Store Open" desc="Accept orders from customers" defaultChecked />
              <ToggleRow label="Free Shipping" desc="Orders above $50.00" defaultChecked />
              <ToggleRow label="Discount Codes" desc="Allow promo code redemption" />
            </div>
            <div>
              <ToggleRow label="Email Notifications" desc="Order & shipping alerts" defaultChecked />
              <ToggleRow label="Low Stock Alerts" desc="Notify below 5 units" defaultChecked />
              <ToggleRow label="Maintenance Mode" desc="Show coming-soon page" />
            </div>
          </div>

          <h3 className="section-heading mb-4 mt-6" style={{fontSize:'1.1rem', letterSpacing:'3px'}}>Recent Orders</h3>
          <table className="data-table">
            <thead>
              <tr>
                <th>Order ID</th>
                <th>Customer</th>
                <th>Total</th>
                <th>Status</th>
                <th>Date</th>
              </tr>
            </thead>
            <tbody>
              {recentOrders.map(o => (
                <tr key={o.id}>
                  <td style={{color:'var(--gold)', fontSize:'.82rem'}}>{o.id}</td>
                  <td>{o.shipping_name || '—'}</td>
                  <td className="text-gold">${Number(o.total).toFixed(2)}</td>
                  <td>
                    <span className={`badge badge-${o.status === 'delivered' ? 'green' : o.status === 'shipped' ? 'blue' : o.status === 'pending' ? 'amber' : o.status === 'confirmed' ? 'blue' : 'gray'}`}
                      style={{textTransform:'capitalize'}}>{o.status}</span>
                  </td>
                  <td style={{fontSize:'.8rem', color:'var(--silver-dark)'}}>
                    {new Date(o.created_at).toLocaleDateString('en-IN')}
                  </td>
                </tr>
              ))}
              {recentOrders.length === 0 && (
                <tr><td colSpan="5" style={{textAlign:'center', color:'var(--silver-dark)', padding:'24px'}}>No orders yet</td></tr>
              )}
            </tbody>
          </table>
        </>
      )}
    </div>
  );
}

function ToggleRow({ label, desc, defaultChecked }) {
  const [on, setOn] = useState(defaultChecked || false);
  return (
    <div className="toggle-row">
      <div className="label">{label}<small>{desc}</small></div>
      <label className="ui-toggle">
        <input type="checkbox" checked={on} onChange={() => setOn(!on)} />
        <div className="track"><div className="thumb"></div></div>
      </label>
    </div>
  );
}
