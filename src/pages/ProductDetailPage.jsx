import { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { api } from '../utils/api';
import useCartStore from '../store/useCartStore';
import useAuthStore from '../store/useAuthStore';
import useWishlistStore from '../store/useWishlistStore';
import useBuyModalStore from '../store/useBuyModalStore';
import ProductGallery from '../components/products/ProductGallery';
import ReviewsSection from '../components/products/ReviewsSection';
import RecentlyViewed from '../components/products/RecentlyViewed';
import SizeGuide from '../components/common/SizeGuide';
import useRecentStore from '../store/useRecentStore';
import toast from 'react-hot-toast';

export default function ProductDetailPage() {
  const { slug } = useParams();
  const addItem = useCartStore((s) => s.addItem);
  const openBuyModal = useBuyModalStore((s) => s.openModal);
  const user = useAuthStore((s) => s.user);
  const addRecent = useRecentStore((s) => s.addRecent);
  const [product, setProduct] = useState(null);
  const [related, setRelated] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedSize, setSelectedSize] = useState('');
  const [selectedColor, setSelectedColor] = useState('');
  const [qty, setQty] = useState(1);
  const [added, setAdded] = useState(false);
  const { toggleWishlist, isInWishlist } = useWishlistStore();
  const inWishlist = product ? isInWishlist(product.id) : false;
  const [showSizeGuide, setShowSizeGuide] = useState(false);
  const [showStickyCart, setShowStickyCart] = useState(false);
  const [showReviews, setShowReviews] = useState(true);

  useEffect(() => {
    const handleScroll = () => setShowStickyCart(window.scrollY > 600);
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  useEffect(() => {
    setLoading(true);
    setSelectedSize('');
    setSelectedColor('');
    setQty(1);
    setAdded(false);

    api.getSettings().then(settings => {
      if (settings && settings.storeReviews !== undefined) {
        setShowReviews(settings.storeReviews);
      }
    }).catch(() => {});

    api.getProduct(slug)
      .then(data => {
        setProduct(data);
        addRecent(data); // Track in recently viewed
        if (data.category) {
          api.getProducts({ category: data.category, limit: 4 })
            .then(r => setRelated((r.products || []).filter(p => p.slug !== slug).slice(0, 3)));
        }
      })
      .catch(() => setProduct(null))
      .finally(() => setLoading(false));
  }, [slug, user]);

  const handleAddToCart = () => {
    if (!selectedSize && product?.sizes?.length > 0) {
      toast.error('Please select a size');
      return;
    }
    const size = selectedSize || product?.sizes?.[0] || 'Free Size';
    const color = selectedColor || product?.colors?.[0] || '#000';
    addItem(product, size, color, qty);
    setAdded(true);
    openBuyModal(product);
    setTimeout(() => setAdded(false), 2000);
  };

  const handleBuyNow = () => {
    openBuyModal(product);
  };

  const handleWishlistToggle = () => {
    const added = toggleWishlist(product);
    if (added) toast.success('Added to wishlist');
    else toast.success('Removed from wishlist');
  };

  if (loading) return (
    <div className="section-pad text-center" style={{minHeight:'60vh', background:'var(--surface-0)'}}>
      <div className="spinner" style={{margin:'80px auto'}}></div>
      <p style={{color:'var(--silver-dark)', letterSpacing:'2px', fontSize:'.8rem'}}>LOADING...</p>
    </div>
  );

  if (!product) return (
    <div className="section-pad text-center" style={{minHeight:'60vh', background:'var(--surface-0)'}}>
      <h2 className="section-heading">Product Not Found</h2>
      <Link to="/products" className="btn-outline-vasra mt-4">Back to Products</Link>
    </div>
  );

  const stars = Array.from({length: 5}, (_, i) => i < Math.round(product.rating));

  return (
    <div className="section-pad animate-fadeUp" style={{background:'var(--surface-0)', minHeight:'100vh'}}>
      <div className="container">
        {/* Breadcrumb */}
        <div className="d-flex gap-2 mb-5" style={{fontSize:'.75rem', color:'var(--silver-dark)', letterSpacing:'1px'}}>
          <Link to="/" style={{color:'var(--silver-dark)'}}>Home</Link>
          <span>/</span>
          <Link to="/products" style={{color:'var(--silver-dark)'}}>Products</Link>
          <span>/</span>
          <span style={{color:'var(--gold)'}}>{product.title}</span>
        </div>

        <div className="d-flex gap-6" style={{flexWrap:'wrap'}}>
          {/* Image Gallery */}
          <div style={{flex:'1', minWidth:'300px'}}>
            <ProductGallery images={product.images} />
          </div>

          {/* Details */}
          <div style={{flex:'1', minWidth:'300px'}}>
            <span className="badge badge-vasra mb-3">{product.category}</span>
            <h1 style={{
              fontFamily:"'Cormorant Garamond',serif", fontSize:'2.2rem', fontWeight:300,
              color:'var(--silver)', letterSpacing:'.04em', marginBottom:'12px'
            }} id="product-title">
              {product.title}
            </h1>

            {/* Rating */}
            <div className="d-flex items-center gap-2 mb-3">
              <div className="stars">
                {stars.map((filled, i) => (
                  <span key={i} className={`star ${filled ? '' : 'empty'}`}>
                    <i className={`bi bi-star${filled ? '-fill' : ''}`}></i>
                  </span>
                ))}
              </div>
              <span style={{color:'var(--silver-dark)', fontSize:'.8rem'}}>({product.reviewCount} reviews)</span>
            </div>

            {/* Price */}
            <div className="d-flex items-center gap-3 mb-4">
              <span style={{fontFamily:"'Cormorant Garamond',serif", fontSize:'2rem', color:'var(--gold)', fontWeight:400}}>
                ${(product.salePrice || product.price).toFixed(2)}
              </span>
              {product.salePrice && (
                <>
                  <span style={{textDecoration:'line-through', color:'var(--silver-dark)', fontSize:'1.1rem'}}>
                    ${product.price.toFixed(2)}
                  </span>
                  <span className="badge badge-green">
                    {Math.round((1 - product.salePrice / product.price) * 100)}% OFF
                  </span>
                </>
              )}
            </div>

            {/* Description */}
            <p style={{color:'var(--silver-mid)', fontSize:'.9rem', lineHeight:'1.8', marginBottom:'16px'}}>
              {product.description}
            </p>
            <div style={{background:'var(--surface-1)', padding:'12px 16px', borderRadius:'8px', border:'1px solid var(--border)', marginBottom:'24px', fontSize:'.85rem', color:'var(--silver-dark)'}}>
              <strong>Model Details:</strong> The model is 6'1" and wears a size M.
            </div>

            {/* Stock */}
            <div className="mb-4">
              {product.stock > 5 ? (
                <span style={{color:'var(--green)', fontSize:'.8rem', letterSpacing:'1px'}}>
                  <i className="bi bi-check-circle-fill"></i> In Stock
                </span>
              ) : product.stock > 0 ? (
                <span style={{color:'var(--amber)', fontSize:'.8rem', letterSpacing:'1px'}}>
                  <i className="bi bi-exclamation-circle-fill"></i> Only {product.stock} left
                </span>
              ) : (
                <span style={{color:'var(--red)', fontSize:'.8rem'}}>Out of Stock</span>
              )}
            </div>

            {/* Size Selector */}
            <div className="mb-4">
              <div className="d-flex justify-between items-center mb-2">
                <label className="form-label" style={{marginBottom:0}}>Select Size</label>
                <button type="button" onClick={() => setShowSizeGuide(true)} style={{background:'none', border:'none', color:'var(--silver)', textDecoration:'underline', fontSize:'.8rem', cursor:'pointer'}}>
                  Size Guide
                </button>
              </div>
              <div className="d-flex gap-2">
                {product.sizes.map(size => (
                  <button key={size} className={`size-btn ${selectedSize === size ? 'active' : ''}`}
                    onClick={() => setSelectedSize(size)} id={`size-${size}`}>
                    {size}
                  </button>
                ))}
              </div>
            </div>

            {/* Color Selector */}
            {product.colors.length > 1 && (
              <div className="mb-4">
                <label className="form-label">Select Color</label>
                <div className="d-flex gap-3">
                  {product.colors.map(color => (
                    <div key={color}
                      className={`color-swatch ${selectedColor === color ? 'active' : ''}`}
                      style={{background: color}}
                      onClick={() => setSelectedColor(color)}
                    />
                  ))}
                </div>
              </div>
            )}

            {/* Quantity + Buy Now & Add to Cart */}
            <div className="d-flex gap-3 items-center mb-4" style={{flexWrap:'wrap'}}>
              <div className="qty-control">
                <button type="button" onClick={() => setQty(Math.max(1, qty - 1))}>−</button>
                <input type="text" value={qty} readOnly />
                <button type="button" onClick={() => setQty(qty + 1)}>+</button>
              </div>
              <button className="btn-vasra" style={{flex:1.5, padding: '12px 18px', fontWeight: 600}} onClick={handleBuyNow}
                id="buy-now-btn">
                <i className="bi bi-bag-check-fill" style={{marginRight:'6px'}}></i> Buy Now
              </button>
              <button className="btn-outline-vasra" style={{flex:1, padding: '12px'}} onClick={handleAddToCart}
                id="add-to-cart-btn">
                {added ? (
                  <><i className="bi bi-check-lg"></i> Added!</>
                ) : (
                  <><i className="bi bi-cart-plus"></i> Add to Cart</>
                )}
              </button>
            </div>

            {/* Wishlist */}
            <button className="btn-outline-vasra w-full mb-4" onClick={handleWishlistToggle}>
              <i className={`bi bi-heart${inWishlist ? '-fill' : ''}`} style={inWishlist ? {color:'var(--red)'} : {}}></i>
              {inWishlist ? ' In Wishlist' : ' Add to Wishlist'}
            </button>

            {/* Info */}
            <div style={{borderTop:'1px solid var(--border)', paddingTop:'20px'}}>
              <div className="d-flex items-center gap-3 mb-3" style={{color:'var(--silver-dark)', fontSize:'.82rem'}}>
                <i className="bi bi-arrow-return-left" style={{color:'var(--gold)'}}></i>
                7-day return policy
              </div>
              <div className="d-flex items-center gap-3" style={{color:'var(--silver-dark)', fontSize:'.82rem'}}>
                <i className="bi bi-shield-check" style={{color:'var(--gold)'}}></i>
                Secure checkout
              </div>
            </div>
          </div>
        </div>

        {showReviews && <ReviewsSection productId={product.id} />}

        {/* Related Products */}
        {related.length > 0 && (
          <div style={{marginTop:'80px'}}>
            <h2 className="section-heading mb-5">You Might Also Like</h2>
            <div className="grid-3">
              {related.map(p => (
                <div key={p.id} className="product-card">
                  <Link to={`/products/${p.slug}`}>
                    <img src={p.images[0]} className="card-img" alt={p.title} />
                  </Link>
                  <div className="card-body">
                    <Link to={`/products/${p.slug}`}>
                      <h5 className="card-title">{p.title}</h5>
                    </Link>
                    <div className="card-price">${(p.salePrice || p.price).toFixed(2)}</div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>

      <RecentlyViewed currentProductId={product.id} />

      <SizeGuide show={showSizeGuide} onClose={() => setShowSizeGuide(false)} />

      {/* Sticky Add to Cart (Mobile/Scroll) */}
      <div style={{
        position:'fixed', bottom:0, left:0, right:0, background:'var(--surface-1)', borderTop:'1px solid var(--border)',
        padding:'12px 20px', zIndex:90, transform: showStickyCart ? 'translateY(0)' : 'translateY(100%)',
        transition:'transform 0.3s cubic-bezier(0.4, 0, 0.2, 1)', display:'flex', gap:'16px', alignItems:'center', justifyContent:'center',
        boxShadow:'0 -4px 20px rgba(0,0,0,0.5)'
      }}>
        <div style={{display:'flex', justifyContent:'space-between', width:'100%', maxWidth:'1200px'}}>
          <div className="hide-mobile" style={{display:'flex', alignItems:'center', gap:'12px'}}>
            <img src={product.images[0]} alt="" style={{width:40, height:40, borderRadius:4, objectFit:'cover'}} />
            <div>
              <div style={{fontSize:'.9rem', fontWeight:500, color:'var(--silver)'}}>{product.title}</div>
              <div style={{fontSize:'.8rem', color:'var(--gold)'}}>${(product.salePrice || product.price).toFixed(2)}</div>
            </div>
          </div>
          <div style={{display:'flex', gap:'12px', flex:1, maxWidth:'400px', margin:'0 auto'}}>
            <select className="form-select" value={selectedSize} onChange={e=>setSelectedSize(e.target.value)} style={{flex:1, minWidth:'80px', height:'44px'}}>
              <option value="">Size</option>
              {product.sizes.map(s => <option key={s} value={s}>{s}</option>)}
            </select>
            <button className="btn-vasra" style={{flex:2, padding:'0', height:'44px'}} onClick={handleAddToCart} disabled={product.stock === 0 || added}>
              {added ? 'Added!' : 'Add to Cart'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
