import { useState, useEffect } from 'react';
import { api } from '../../utils/api';
import useAuthStore from '../../store/useAuthStore';
import toast from 'react-hot-toast';

export default function ReviewsSection({ productId }) {
  const [reviews, setReviews] = useState([]);
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [rating, setRating] = useState(5);
  const [title, setTitle] = useState('');
  const [body, setBody] = useState('');
  const [submitting, setSubmitting] = useState(false);
  
  const { isAuthenticated } = useAuthStore();

  const fetchReviews = async () => {
    try {
      const data = await api.getReviews(productId);
      setReviews(data.reviews || []);
      setStats(data.stats || null);
    } catch (err) {
      console.error('Failed to load reviews', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (productId) {
      fetchReviews();
    }
  }, [productId]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!isAuthenticated) {
      toast.error('You must be logged in to leave a review.');
      return;
    }
    setSubmitting(true);
    try {
      await api.createReview({ productId, rating, title, body });
      toast.success('Review submitted successfully!');
      setTitle('');
      setBody('');
      setRating(5);
      setShowForm(false);
      fetchReviews();
    } catch (err) {
      toast.error(err.message || 'Failed to submit review');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="reviews-section" style={{marginTop: '60px', borderTop: '1px solid var(--border)', paddingTop: '40px'}}>
      <div className="d-flex justify-between items-center mb-5">
        <h3 style={{fontFamily:"'Cormorant Garamond',serif", fontSize:'2rem', color:'var(--silver)'}}>
          Customer Reviews ({reviews.length})
        </h3>
        {isAuthenticated ? (
          <button className="btn-outline-vasra" onClick={() => setShowForm(!showForm)}>
            {showForm ? 'Cancel' : 'Write a Review'}
          </button>
        ) : (
          <span style={{color:'var(--silver-dark)', fontSize:'.85rem'}}>Please login to write a review.</span>
        )}
      </div>

      {showForm && (
        <div style={{background:'var(--surface-1)', padding:'24px', borderRadius:'16px', marginBottom:'40px'}}>
          <h4 style={{color:'var(--gold)', marginBottom:'16px', fontFamily:"'Cormorant Garamond',serif"}}>Write your review</h4>
          <form onSubmit={handleSubmit}>
            <div style={{marginBottom:'16px'}}>
              <label className="form-label" style={{display:'block', marginBottom:'8px'}}>Rating</label>
              <div className="d-flex gap-2" style={{fontSize:'1.5rem', cursor:'pointer'}}>
                {[1, 2, 3, 4, 5].map((star) => (
                  <i key={star} className={`bi bi-star${star <= rating ? '-fill' : ''}`}
                     style={{color: 'var(--gold)'}}
                     onClick={() => setRating(star)}></i>
                ))}
              </div>
            </div>
            <div className="form-group">
              <label className="form-label">Review Title</label>
              <input type="text" className="form-control" placeholder="Summarize your review" required
                value={title} onChange={e => setTitle(e.target.value)} disabled={submitting} />
            </div>
            <div className="form-group">
              <label className="form-label">Review Details</label>
              <textarea className="form-control" rows="4" placeholder="What did you like or dislike?" required
                value={body} onChange={e => setBody(e.target.value)} disabled={submitting}></textarea>
            </div>
            <button type="submit" className="btn-vasra" disabled={submitting}>
              {submitting ? 'Submitting...' : 'Submit Review'}
            </button>
          </form>
        </div>
      )}

      {loading ? (
        <div className="spinner my-4" style={{margin:'auto'}}></div>
      ) : reviews.length === 0 ? (
        <p style={{color:'var(--silver-dark)'}}>No reviews yet. Be the first to review this product!</p>
      ) : (
        <div style={{display:'flex', flexDirection:'column', gap:'24px'}}>
          {reviews.map(r => (
            <div key={r.id} style={{paddingBottom:'24px', borderBottom:'1px solid var(--border)'}}>
              <div className="d-flex items-center gap-3 mb-2">
                <div style={{width:'40px', height:'40px', borderRadius:'50%', background:'var(--surface-2)', display:'flex', alignItems:'center', justifyContent:'center', color:'var(--gold)', fontWeight:'bold'}}>
                  {(r.user_name || 'Guest').charAt(0)}
                </div>
                <div>
                  <div style={{color:'var(--silver)', fontWeight:500}}>{r.user_name || 'Guest'}</div>
                  <div className="stars" style={{fontSize:'.8rem'}}>
                    {Array.from({length:5}).map((_, i) => (
                      <span key={i} className={`star ${i < r.rating ? '' : 'empty'}`}>
                        <i className={`bi bi-star${i < r.rating ? '-fill' : ''}`}></i>
                      </span>
                    ))}
                    <span style={{color:'var(--silver-dark)', marginLeft:'8px'}}>
                      {new Date(r.created_at || Date.now()).toLocaleDateString('en-IN')}
                    </span>
                  </div>
                </div>
              </div>
              <h5 style={{color:'var(--silver-light)', margin:'8px 0 4px', fontSize:'.95rem', fontWeight:600}}>{r.title}</h5>
              <p style={{color:'var(--silver-mid)', fontSize:'.95rem', lineHeight:1.6, margin:0}}>
                {r.body}
              </p>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
