import { useState, useEffect } from 'react';
import { api } from '../../utils/api';

const statusColors = {
  open: 'badge-amber',
  in_progress: 'badge-blue',
  resolved: 'badge-green'
};

export default function AdminContacts() {
  const [contacts, setContacts] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchContacts = () => {
    setLoading(true);
    api.getAdminContacts()
      .then(data => setContacts(data.contacts || []))
      .catch(err => console.error("Failed to fetch contacts", err))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    fetchContacts();
  }, []);

  const handleStatusChange = async (id, newStatus) => {
    try {
      await api.updateContactStatus(id, newStatus);
      fetchContacts();
    } catch (err) {
      console.error(err);
      alert('Failed to update status');
    }
  };

  return (
    <div className="animate-fadeUp" id="admin-contacts">
      <div className="d-flex justify-between items-center mb-5">
        <h2 className="section-heading mb-0" style={{marginBottom:0}}>Contact Messages</h2>
      </div>

      {loading ? (
        <div className="spinner my-4"></div>
      ) : contacts.length === 0 ? (
        <div className="text-center" style={{padding:'40px 0'}}>
          <p style={{color:'var(--silver-dark)'}}>No messages found.</p>
        </div>
      ) : (
        <div style={{overflowX: 'auto'}}>
          <table className="data-table">
            <thead>
              <tr>
                <th>Date</th>
                <th>Name</th>
                <th>Email</th>
                <th>Subject</th>
                <th>Message</th>
                <th>Status</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {contacts.map((c) => (
                <tr key={c.id}>
                  <td style={{color:'var(--silver-dark)', fontSize:'.8rem', whiteSpace:'nowrap'}}>
                    {new Date(c.created_at).toLocaleDateString('en-IN', {month:'short', day:'numeric', year:'numeric'})}
                  </td>
                  <td>{c.name}</td>
                  <td style={{color:'var(--silver-mid)', fontSize:'.85rem'}}>{c.email}</td>
                  <td style={{fontWeight:500}}>{c.subject}</td>
                  <td style={{color:'var(--silver-dark)', fontSize:'.85rem', maxWidth:'250px'}} title={c.message}>
                    {c.message?.length > 60 ? c.message.substring(0, 60) + '...' : c.message}
                  </td>
                  <td>
                    <span className={`badge ${statusColors[c.status] || 'badge-amber'}`} style={{textTransform:'capitalize'}}>
                      {(c.status || 'new').replace('_', ' ')}
                    </span>
                  </td>
                  <td>
                    <select 
                      className="form-select" 
                      style={{padding:'4px 8px', fontSize:'.8rem', width:'auto', background:'var(--surface-1)'}}
                      value={c.status}
                      onChange={(e) => handleStatusChange(c.id, e.target.value)}
                    >
                      <option value="open">Open</option>
                      <option value="in_progress">In Progress</option>
                      <option value="resolved">Resolved</option>
                    </select>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
