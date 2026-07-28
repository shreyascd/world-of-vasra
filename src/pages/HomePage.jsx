import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../utils/api';
import ProductCard from '../components/common/ProductCard';
import SkeletonCard from '../components/common/SkeletonCard';
import RecentlyViewed from '../components/products/RecentlyViewed';
import './HomePage.css';

export default function HomePage() {
  const [featured, setFeatured] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.getProducts({ sort: 'rating', limit: 6 })
      .then(data => setFeatured(data.products || []))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  return (
    <div className="animate-fadeUp">
      {/* Hero */}
      <section className="hero-section" id="hero">
        <div className="hero-bg"></div>
        <div className="hero-lines"></div>
        <div className="container hero-content text-center" style={{display: 'flex', flexDirection: 'column', alignItems: 'center'}}>
          <div style={{marginBottom: '3rem', display: 'flex', flexDirection: 'column', alignItems: 'center'}}>
            <p style={{
              fontFamily: "'Cormorant Garamond', serif",
              fontSize: '1.1rem',
              color: 'var(--gold)',
              letterSpacing: '6px',
              textTransform: 'uppercase',
              margin: '0 0 -10px 0',
              display: 'flex',
              alignItems: 'center',
              gap: '15px'
            }}>
               <span style={{width: '30px', height: '1px', background: 'var(--gold)', display: 'inline-block'}}></span>
               WORLD OF
               <span style={{width: '30px', height: '1px', background: 'var(--gold)', display: 'inline-block'}}></span>
            </p>
            <h1 style={{
              fontFamily: "'Cormorant Garamond', serif",
              fontSize: '7rem',
              fontWeight: 600,
              letterSpacing: '12px',
              margin: '0 0 10px 0',
              background: 'linear-gradient(180deg, #ffffff 0%, #b3b3b3 50%, #ffffff 100%)',
              WebkitBackgroundClip: 'text',
              WebkitTextFillColor: 'transparent',
              textShadow: '0 10px 20px rgba(0,0,0,0.8)'
            }}>
              VASRA
            </h1>
            <p style={{
              fontFamily: "'Cormorant Garamond', serif",
              fontSize: '1rem',
              color: 'var(--gold)',
              letterSpacing: '4px',
              textTransform: 'uppercase',
              margin: 0
            }}>
              Where Quality Is Felt, Not Told.
            </p>
          </div>
          <div className="hero-cta-wrap justify-center">
            <Link to="/products" className="btn-vasra lg">Shop Now</Link>
            <Link to="/about" className="btn-outline-vasra">Our Story</Link>
          </div>
        </div>
        <div className="scroll-indicator">
          <div className="scroll-line"></div>
          <span>Scroll</span>
        </div>
      </section>

      {/* Featured Collection */}
      <section className="section-pad" style={{background:'var(--surface-0)'}}>
        <div className="container">
          <div className="text-center mb-6">
            <h2 className="section-heading">Featured Collection</h2>
          </div>
          {loading ? (
            <div className="grid-3">
              {[...Array(6)].map((_, i) => <SkeletonCard key={i} />)}
            </div>
          ) : (
            <div className="grid-3">
              {featured.slice(0, 6).map((product) => (
                <ProductCard key={product.id} product={product} />
              ))}
            </div>
          )}
          <div className="text-center mt-5">
            <Link to="/products" className="btn-outline-vasra">View All Products</Link>
          </div>
        </div>
      </section>

      {/* Brand Promise */}
      <section className="section-pad" style={{background:'var(--black)'}}>
        <div className="container">
          <div className="grid-2" style={{gap:'40px', maxWidth:'600px', margin:'0 auto'}}>
            <div className="text-center">
              <i className="bi bi-gem" style={{fontSize:'2rem',color:'var(--gold)',marginBottom:'16px',display:'block'}}></i>
              <h4 style={{color:'var(--silver)',fontSize:'1rem',marginBottom:'8px'}}>Premium Quality</h4>
              <p style={{color:'var(--silver-dark)',fontSize:'.85rem'}}>Every piece crafted from the finest materials sourced globally.</p>
            </div>
            <div className="text-center">
              <i className="bi bi-arrow-return-left" style={{fontSize:'2rem',color:'var(--gold)',marginBottom:'16px',display:'block'}}></i>
              <h4 style={{color:'var(--silver)',fontSize:'1rem',marginBottom:'8px'}}>Easy Returns</h4>
              <p style={{color:'var(--silver-dark)',fontSize:'.85rem'}}>7-day hassle-free return policy on all items.</p>
            </div>
          </div>
        </div>
      </section>

      <RecentlyViewed />
    </div>
  );
}
