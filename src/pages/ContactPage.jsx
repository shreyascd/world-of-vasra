import { useState } from 'react';
import { api } from '../utils/api';
import toast from 'react-hot-toast';

export default function ContactPage() {
  const [sent, setSent] = useState(false);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [message, setMessage] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      await api.sendContactMessage({ name, email, message, subject: 'Website Contact Form' });
      setSent(true);
      toast.success('Message sent successfully!');
      setName('');
      setEmail('');
      setMessage('');
      setTimeout(() => setSent(false), 5000);
    } catch (err) {
      toast.error(err.message || 'Failed to send message');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="section-pad animate-fadeUp" style={{background:'var(--surface-0)', minHeight:'100vh'}}>
      <div className="container">
        <div className="text-center mb-6">
          <h1 className="section-heading" id="contact-heading">Get in Touch</h1>
        </div>
        <div className="grid-2" style={{gap: '32px'}}>
          
          {/* Contact Information Side */}
          <div className="glass-card" style={{display: 'flex', flexDirection: 'column', justifyContent: 'center'}}>
            <h3 style={{color: 'var(--gold)', marginBottom: '24px', fontSize: '1.4rem', fontFamily: "'Cormorant Garamond',serif"}}>Contact Details</h3>
            <p style={{color: 'var(--silver-dark)', marginBottom: '32px', fontSize: '0.95rem', lineHeight: '1.6'}}>
              We're here to help and answer any question you might have. We look forward to hearing from you.
            </p>
            
            <div style={{display: 'flex', flexDirection: 'column', gap: '20px'}}>
              <div style={{display: 'flex', alignItems: 'center', gap: '16px'}}>
                <div style={{width: '40px', height: '40px', borderRadius: '50%', background: 'var(--surface-2)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--gold)'}}>
                  <i className="bi bi-envelope-fill"></i>
                </div>
                <div>
                  <h5 style={{color: 'var(--silver-light)', margin: 0, fontSize: '0.9rem'}}>Email</h5>
                  <a href="mailto:vasra0618@gmail.com" style={{color: 'var(--silver-dark)', fontSize: '0.85rem', textDecoration: 'none'}}>vasra0618@gmail.com</a>
                </div>
              </div>
              
              <div style={{display: 'flex', alignItems: 'center', gap: '16px'}}>
                <div style={{width: '40px', height: '40px', borderRadius: '50%', background: 'var(--surface-2)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--gold)'}}>
                  <i className="bi bi-telephone-fill"></i>
                </div>
                <div>
                  <h5 style={{color: 'var(--silver-light)', margin: 0, fontSize: '0.9rem'}}>Mobile Number</h5>
                  <a href="tel:+916360278269" style={{color: 'var(--silver-dark)', fontSize: '0.85rem', textDecoration: 'none'}}>+91 63602 78269</a>
                </div>
              </div>
 
              <div style={{display: 'flex', alignItems: 'center', gap: '16px'}}>
                <div style={{width: '40px', height: '40px', borderRadius: '50%', background: 'var(--surface-2)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--gold)'}}>
                  <i className="bi bi-people-fill"></i>
                </div>
                <div>
                  <h5 style={{color: 'var(--silver-light)', margin: 0, fontSize: '0.9rem'}}>Founders</h5>
                  <span style={{color: 'var(--silver-dark)', fontSize: '0.85rem'}}>Vinay Ambi & Ravi Jagadal</span>
                </div>
              </div>
            </div>
          </div>
 
          {/* Contact Form Side */}
          <div className="glass-card">
            <h3 style={{color: 'var(--silver)', marginBottom: '24px', fontSize: '1.2rem'}}>Send us a message</h3>
            {sent ? (
              <div className="text-center" style={{padding:'40px 0'}}>
                <i className="bi bi-check-circle-fill" style={{fontSize:'3rem', color:'var(--green)', display:'block', marginBottom:'16px'}}></i>
                <h3 style={{color:'var(--silver)', marginBottom:'8px'}}>Message Sent!</h3>
                <p style={{color:'var(--silver-dark)'}}>We'll get back to you within 24 hours.</p>
              </div>
            ) : (
              <form onSubmit={handleSubmit}>
                <div className="form-group">
                  <label className="form-label">Your Name</label>
                  <input type="text" className="form-control" placeholder="Enter your name" required id="contact-name"
                    value={name} onChange={e => setName(e.target.value)} disabled={loading} />
                </div>
                <div className="form-group">
                  <label className="form-label">Email Address</label>
                  <input type="email" className="form-control" placeholder="you@example.com" required id="contact-email"
                    value={email} onChange={e => setEmail(e.target.value)} disabled={loading} />
                </div>
                <div className="form-group">
                  <label className="form-label">Message</label>
                  <textarea className="form-control" rows="5" placeholder="Your message…" required id="contact-message"
                    value={message} onChange={e => setMessage(e.target.value)} disabled={loading}></textarea>
                </div>
                <button type="submit" className="btn-vasra w-full" id="contact-submit" disabled={loading}>
                  {loading ? 'Sending...' : 'Send Message'}
                </button>
              </form>
            )}
          </div>

        </div>
      </div>
    </div>
  );
}
