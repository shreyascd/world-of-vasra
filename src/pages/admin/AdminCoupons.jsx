import { useState, useEffect } from 'react';
import { api } from '../../utils/api';
import toast from 'react-hot-toast';

export default function AdminCoupons() {
  const [coupons, setCoupons] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({ code: '', discount_type: 'percentage', value: '', min_order: '', max_discount: '', usage_limit: '', expires_at: '' });

  const load = () => {
    api.getAdminCoupons().then(data => setCoupons(data.coupons || [])).catch(() => {}).finally(() => setLoading(false));
  };
  useEffect(load, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      await api.createCoupon(form);
      toast.success('Coupon created!');
      setShowForm(false);
      setForm({ code: '', discount_type: 'percentage', value: '', min_order: '', max_discount: '', usage_limit: '', expires_at: '' });
      load();
    } catch (err) { toast.error(err.message); }
  };

  const handleToggle = async (id, isActive) => {
    await api.updateCoupon(id, { is_active: isActive ? 0 : 1 });
    load();
  };

  const handleDelete = async (id) => {
    if (!confirm('Delete this coupon?')) return;
    await api.deleteCoupon(id);
    toast.success('Deleted');
    load();
  };

  return (
    <div>
      <div className="d-flex justify-between items-center mb-5">
        <h2 style={{fontFamily:"'Cormorant Garamond',serif", fontWeight:300, color:'var(--silver)'}}>Coupon Management</h2>
        <button className="btn-vasra" onClick={() => setShowForm(!showForm)}>
          <i className="bi bi-plus-lg"></i> {showForm ? 'Cancel' : 'New Coupon'}
        </button>
      </div>

      {showForm && (
        <form onSubmit={handleSubmit} className="glass-card mb-5">
          <div className="grid-3 mb-3">
            <div className="form-group">
              <label className="form-label">Code</label>
              <input className="form-control" placeholder="VASRA10" value={form.code} onChange={e => setForm({...form, code: e.target.value.toUpperCase()})} required />
            </div>
            <div className="form-group">
              <label className="form-label">Type</label>
              <select className="form-select" value={form.discount_type} onChange={e => setForm({...form, discount_type: e.target.value})}>
                <option value="percentage">Percentage</option>
                <option value="flat">Flat Amount</option>
              </select>
            </div>
            <div className="form-group">
              <label className="form-label">Value</label>
              <input type="number" className="form-control" placeholder={form.discount_type === 'percentage' ? '10' : '500'} value={form.value} onChange={e => setForm({...form, value: e.target.value})} required />
            </div>
          </div>
          <div className="grid-3 mb-3">
            <div className="form-group">
              <label className="form-label">Min Order ($)</label>
              <input type="number" className="form-control" placeholder="0" value={form.min_order} onChange={e => setForm({...form, min_order: e.target.value})} />
            </div>
            <div className="form-group">
              <label className="form-label">Usage Limit</label>
              <input type="number" className="form-control" placeholder="Unlimited" value={form.usage_limit} onChange={e => setForm({...form, usage_limit: e.target.value})} />
            </div>
            <div className="form-group">
              <label className="form-label">Expiry Date</label>
              <input type="date" className="form-control" value={form.expires_at} onChange={e => setForm({...form, expires_at: e.target.value})} />
            </div>
          </div>
          <button type="submit" className="btn-vasra">Create Coupon</button>
        </form>
      )}

      {loading ? <div className="spinner"></div> : (
        <table className="data-table">
          <thead>
            <tr><th>Code</th><th>Type</th><th>Value</th><th>Min Order</th><th>Used</th><th>Status</th><th>Actions</th></tr>
          </thead>
          <tbody>
            {coupons.map(c => (
              <tr key={c.id}>
                <td><strong style={{color: 'var(--gold)', letterSpacing: '1px'}}>{c.code}</strong></td>
                <td style={{textTransform: 'capitalize'}}>{c.discount_type}</td>
                <td>{c.discount_type === 'percentage' ? `${c.value}%` : `$${c.value}`}</td>
                <td>${c.min_order || 0}</td>
                <td>{c.used_count}{c.usage_limit ? `/${c.usage_limit}` : ''}</td>
                <td>
                  <span className={`badge ${c.is_active ? 'badge-green' : 'badge-gray'}`}>
                    {c.is_active ? 'Active' : 'Inactive'}
                  </span>
                </td>
                <td>
                  <div className="d-flex gap-2">
                    <button className="btn-outline-vasra" style={{padding:'4px 10px', fontSize:'.7rem'}} onClick={() => handleToggle(c.id, c.is_active)}>
                      {c.is_active ? 'Disable' : 'Enable'}
                    </button>
                    <button className="btn-danger-soft" style={{padding:'4px 10px', fontSize:'.7rem'}} onClick={() => handleDelete(c.id)}>
                      Delete
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </div>
  );
}
