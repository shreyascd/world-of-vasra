import { Link } from 'react-router-dom';
import useWishlistStore from '../store/useWishlistStore';
import useCartStore from '../store/useCartStore';
import toast from 'react-hot-toast';

export default function WishlistPage() {
  const { wishlistItems, removeFromWishlist } = useWishlistStore();
  const addItem = useCartStore((s) => s.addItem);

  const handleRemove = (productId) => {
    removeFromWishlist(productId);
    toast.success('Removed from wishlist');
  };

  const handleAddToCart = (item) => {
    // Add to cart with default first size and color
    const sizes = item.sizes || [];
    const colors = item.colors || [];
    addItem(item, sizes[1] || sizes[0] || 'Free Size', colors[0] || '#000', 1);
    toast.success('Added to cart!');
  };

  if (wishlistItems.length === 0) {
    return (
      <div className="section-pad text-center animate-fadeUp" style={{background:'var(--surface-0)', minHeight:'80vh'}}>
        <div className="container">
          <i className="bi bi-heart" style={{fontSize:'4rem', color:'var(--border-gold)', display:'block', marginBottom:'20px'}}></i>
          <h2 className="section-heading">Your wishlist is empty</h2>
          <p style={{color:'var(--silver-dark)', marginBottom:'24px'}}>Looks like you haven't saved any favorites yet.</p>
          <Link to="/products" className="btn-vasra">Discover Products</Link>
        </div>
      </div>
    );
  }

  return (
    <div className="section-pad animate-fadeUp" style={{background:'var(--surface-0)', minHeight:'100vh'}}>
      <div className="container">
        <div className="d-flex justify-between items-center mb-6">
          <h1 className="section-heading m-0" id="wishlist-heading">My Wishlist</h1>
          <span style={{color:'var(--silver-dark)'}}>{wishlistItems.length} {wishlistItems.length === 1 ? 'item' : 'items'}</span>
        </div>

        <div className="grid-3">
          {wishlistItems.map((item) => {
            const displayPrice = item.salePrice ?? item.sale_price ?? item.price ?? item.base_price ?? 0;
            const originalPrice = (item.salePrice || item.sale_price) ? (item.price || item.base_price || 0) : null;
            const imageSrc = item.images?.[0] || item.image_url || '';
            const sizesList = item.sizes || [];

            return (
              <div key={item.id} className="product-card">
                <Link to={`/products/${item.slug}`} style={{position:'relative', display:'block'}}>
                  <img src={imageSrc} className="card-img" alt={item.title} />
                  <button onClick={(e) => { e.preventDefault(); handleRemove(item.id); }} style={{
                    position: 'absolute', top: '10px', right: '10px', background: 'rgba(20,20,20,0.7)',
                    border: 'none', borderRadius: '50%', width: '32px', height: '32px',
                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                    color: 'var(--red)', cursor: 'pointer',
                    backdropFilter: 'blur(4px)', transition: 'all 0.2s', zIndex: 10
                  }}>
                    <i className="bi bi-trash-fill"></i>
                  </button>
                </Link>
                <div className="card-body">
                  <Link to={`/products/${item.slug}`}>
                    <h5 className="card-title">{item.title}</h5>
                  </Link>
                  <div className="d-flex items-center gap-2 mb-1">
                    <div className="card-price">
                      ${displayPrice.toFixed(2)}
                      {originalPrice !== null && <span className="original">${originalPrice.toFixed(2)}</span>}
                    </div>
                  </div>
                  <div className="card-sizes mb-3" style={{fontSize: '0.8rem', color: 'var(--silver-dark)'}}>
                    Available: {sizesList.length > 0 ? sizesList.join(' · ') : 'Standard'}
                  </div>
                  <button className="btn-vasra w-full" onClick={() => handleAddToCart(item)}>
                    Add to Cart
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
