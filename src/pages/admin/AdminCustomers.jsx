import { useState, useEffect } from 'react';
import { api } from '../../utils/api';

export default function AdminCustomers() {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.getCustomers().then(data => setUsers(data.customers || [])).finally(() => setLoading(false));
  }, []);
  return (
    <div className="animate-fadeUp" id="admin-customers">
      <h2 className="section-heading mb-5">Customers</h2>

      <table className="data-table">
        <thead>
          <tr>
            <th>Name</th>
            <th>Email</th>
            <th>Phone</th>
            <th>Orders</th>
            <th>Total Spent</th>
            <th>Joined</th>
            <th>Role</th>
          </tr>
        </thead>
        <tbody>
          {users.map(u => (
            <tr key={u.id}>
              <td>
                <div className="d-flex items-center gap-3">
                  <div style={{
                    width:36, height:36, borderRadius:'50%',
                    background:'linear-gradient(135deg, var(--gold-dark), var(--gold))',
                    display:'flex', alignItems:'center', justifyContent:'center',
                    color:'#080808', fontWeight:600, fontSize:'.8rem'
                  }}>
                    {(u.name || 'U').charAt(0)}
                  </div>
                  {u.name || 'User'}
                </div>
              </td>
              <td style={{fontSize:'.82rem', color:'var(--silver-mid)'}}>{u.email}</td>
              <td style={{fontSize:'.82rem', color:'var(--silver-dark)'}}>{u.phone}</td>
              <td>{u.order_count}</td>
              <td className="text-gold">${Number(u.total_spent).toFixed(2)}</td>
              <td style={{fontSize:'.8rem', color:'var(--silver-dark)'}}>
                {new Date(u.created_at).toLocaleDateString('en-IN')}
              </td>
              <td>
                <span className={`badge ${u.role === 'owner' ? 'badge-vasra' : 'badge-blue'}`}
                  style={{textTransform:'capitalize'}}>{u.role}</span>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
