import { useState, useEffect } from 'react';
import { api } from '../../utils/api';
import toast from 'react-hot-toast';

export default function AdminReviews() {
  const [reviews, setReviews] = useState([]);
  const [loading, setLoading] = useState(true);

  const load = () => {
    api.getAdminReviews().then(data => setReviews(data.reviews || [])).catch(() => {}).finally(() => setLoading(false));
  };
  useEffect(load, []);

  const handleApprove = async (id, current) => {
    await api.toggleReviewApproval(id, current ? 0 : 1);
    toast.success(current ? 'Review hidden' : 'Review approved');
    load();
  };

  const handleDelete = async (id) => {
    if (!confirm('Delete this review permanently?')) return;
    await api.deleteReview(id);
    toast.success('Review deleted');
    load();
  };

  const stars = (n) => '★'.repeat(n) + '☆'.repeat(5 - n);

  return (
    <div>
      <h2 className="mb-5" style={{fontFamily:"'Cormorant Garamond',serif", fontWeight:300, color:'var(--silver)'}}>
        Review Moderation
      </h2>

      {loading ? <div className="spinner"></div> : reviews.length === 0 ? (
        <p style={{color: 'var(--silver-dark)'}}>No reviews to moderate.</p>
      ) : (
        <table className="data-table">
          <thead>
            <tr><th>Product</th><th>User</th><th>Rating</th><th>Review</th><th>Status</th><th>Actions</th></tr>
          </thead>
          <tbody>
            {reviews.map(r => (
              <tr key={r.id}>
                <td style={{maxWidth: '120px'}}>{r.product_title || `Product #${r.product_id}`}</td>
                <td>{r.user_name || `User #${r.user_id}`}</td>
                <td style={{color: 'var(--gold)', letterSpacing: '2px', fontSize: '.85rem'}}>{stars(r.rating)}</td>
                <td style={{maxWidth: '200px', fontSize: '.82rem', color: 'var(--silver-mid)'}}>
                  {r.title && <strong>{r.title} — </strong>}
                  {r.body || <em style={{color: 'var(--silver-dark)'}}>No comment</em>}
                </td>
                <td>
                  <span className={`badge ${r.is_approved ? 'badge-green' : 'badge-amber'}`}>
                    {r.is_approved ? 'Visible' : 'Hidden'}
                  </span>
                </td>
                <td>
                  <div className="d-flex gap-2">
                    <button className="btn-outline-vasra" style={{padding:'4px 10px', fontSize:'.7rem'}} onClick={() => handleApprove(r.id, r.is_approved)}>
                      {r.is_approved ? 'Hide' : 'Approve'}
                    </button>
                    <button className="btn-danger-soft" style={{padding:'4px 10px', fontSize:'.7rem'}} onClick={() => handleDelete(r.id)}>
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
