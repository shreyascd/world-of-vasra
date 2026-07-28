import { useState, useEffect } from 'react';
import toast from 'react-hot-toast';
import { api } from '../../utils/api';

function ToggleRow({ label, desc, checked, onChange }) {
  return (
    <div className="toggle-row">
      <div className="label">{label}<small>{desc}</small></div>
      <label className="ui-toggle">
        <input type="checkbox" checked={checked || false} onChange={(e) => onChange(e.target.checked)} />
        <div className="track"><div className="thumb"></div></div>
      </label>
    </div>
  );
}

export default function AdminSettings() {
  const [settings, setSettings] = useState({
    notifyOrder: true, notifyShipping: true, notifyNewsletter: false,
    storeGuestCheckout: true, storeReviews: true, storeTaxDisplay: false,
    storeName: 'World of Vasra', contactEmail: 'hello@vasra.com', currency: 'INR', taxRate: 18
  });
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    api.getSettings().then(data => {
      setSettings(prev => ({ ...prev, ...data }));
    }).finally(() => setLoading(false));
  }, []);

  const handleSave = async () => {
    setSaving(true);
    try {
      await api.updateSettings(settings);
      toast.success('Settings saved successfully');
    } catch (err) {
      toast.error('Failed to save settings');
    } finally {
      setSaving(false);
    }
  };

  if (loading) return <div className="spinner my-5" style={{margin:'auto'}}></div>;

  return (
    <div className="animate-fadeUp" id="admin-settings">
      <div className="d-flex justify-between items-center mb-5">
        <h2 className="section-heading mb-0">Settings</h2>
        <button className="btn-vasra" onClick={handleSave} disabled={saving}>
          {saving ? 'Saving...' : 'Save All Settings'}
        </button>
      </div>

      <div className="grid-2">
        <div className="glass-card">
          <h5 style={{
            fontFamily:"'Cormorant Garamond',serif", fontWeight:300, fontSize:'1.15rem',
            color:'var(--gold)', letterSpacing:'.06em', marginBottom:'20px'
          }}>Notification Preferences</h5>
          <ToggleRow label="Order Placed" desc="Instant alert on new order" checked={settings.notifyOrder} onChange={v => setSettings({...settings, notifyOrder: v})} />
          <ToggleRow label="Newsletter" desc="Weekly store digest" checked={settings.notifyNewsletter} onChange={v => setSettings({...settings, notifyNewsletter: v})} />
        </div>

        <div className="glass-card">
          <h5 style={{
            fontFamily:"'Cormorant Garamond',serif", fontWeight:300, fontSize:'1.15rem',
            color:'var(--gold)', letterSpacing:'.06em', marginBottom:'20px'
          }}>Store Behaviour</h5>
          <ToggleRow label="Guest Checkout" desc="No account required" checked={settings.storeGuestCheckout} onChange={v => setSettings({...settings, storeGuestCheckout: v})} />
          <ToggleRow label="Customer Reviews" desc="Show product reviews" checked={settings.storeReviews} onChange={v => setSettings({...settings, storeReviews: v})} />
          <ToggleRow label="Tax Display" desc="Show tax in product prices" checked={settings.storeTaxDisplay} onChange={v => setSettings({...settings, storeTaxDisplay: v})} />
        </div>
      </div>

      {/* Store Info */}
      <div className="glass-card mt-5">
        <h5 style={{
          fontFamily:"'Cormorant Garamond',serif", fontWeight:300, fontSize:'1.15rem',
          color:'var(--gold)', letterSpacing:'.06em', marginBottom:'20px'
        }}>Store Information</h5>
        <div className="grid-2">
          <div className="form-group">
            <label className="form-label">Store Name</label>
            <input className="form-control" value={settings.storeName} onChange={e => setSettings({...settings, storeName: e.target.value})} />
          </div>
          <div className="form-group">
            <label className="form-label">Contact Email</label>
            <input className="form-control" value={settings.contactEmail} onChange={e => setSettings({...settings, contactEmail: e.target.value})} />
          </div>
          <div className="form-group">
            <label className="form-label">Currency</label>
            <select className="form-select" value={settings.currency} onChange={e => setSettings({...settings, currency: e.target.value})}>
              <option>USD</option>
              <option>INR</option>
              <option>EUR</option>
            </select>
          </div>
          <div className="form-group">
            <label className="form-label">Tax Rate (%)</label>
            <input type="number" className="form-control" value={settings.taxRate} onChange={e => setSettings({...settings, taxRate: e.target.value})} />
          </div>
        </div>
        <button className="btn-vasra mt-3" onClick={handleSave} disabled={saving}>{saving ? 'Saving...' : 'Save Settings'}</button>
      </div>
    </div>
  );
}
