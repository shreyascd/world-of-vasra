import { Link } from 'react-router-dom';

export default function NotFoundPage() {
  return (
    <div className="section-pad text-center animate-fadeUp" style={{background:'var(--surface-0)', minHeight:'80vh', display:'flex', alignItems:'center', justifyContent:'center'}}>
      <div className="container" style={{maxWidth:'500px'}}>
        <div style={{fontSize:'6rem', fontFamily:"'Cormorant Garamond',serif", color:'var(--gold)', fontWeight:300, lineHeight:1}}>404</div>
        <h2 style={{fontFamily:"'Cormorant Garamond',serif", color:'var(--silver)', fontWeight:300, fontSize:'1.8rem', margin:'16px 0 8px'}}>
          Page Not Found
        </h2>
        <p style={{color:'var(--silver-dark)', fontSize:'.9rem', marginBottom:'32px'}}>
          The page you're looking for doesn't exist or has been moved.
        </p>
        <div className="d-flex gap-3 justify-center">
          <Link to="/" className="btn-vasra">Go Home</Link>
          <Link to="/products" className="btn-outline-vasra">Shop Products</Link>
        </div>
      </div>
    </div>
  );
}
