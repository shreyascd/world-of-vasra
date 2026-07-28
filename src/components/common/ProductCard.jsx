import { Link } from 'react-router-dom';
import useCartStore from '../../store/useCartStore';
import useWishlistStore from '../../store/useWishlistStore';
import useBuyModalStore from '../../store/useBuyModalStore';
import toast from 'react-hot-toast';

export default function ProductCard({ product, onQuickView }) {
  const addItem = useCartStore((s) => s.addItem);
  const openBuyModal = useBuyModalStore((s) => s.openModal);
  const { toggleWishlist, isInWishlist } = useWishlistStore();
  const isWished = isInWishlist(product.id);

  const handleAdd = () => {
    const sizes = product.sizes || [];
    const colors = product.colors || [];
    addItem(product, sizes[1] || sizes[0] || 'Free Size', colors[0] || '#000', 1);
    openBuyModal(product);
  };

  const handleBuyNow = (e) => {
    e.preventDefault();
    openBuyModal(product);
  };

  const handleWishlist = (e) => {
    e.preventDefault();
    e.stopPropagation();
    const added = toggleWishlist(product);
    if (added) toast.success('Added to wishlist');
    else toast.success('Removed from wishlist');
  };

  const displayPrice = product.salePrice ?? product.price ?? 0;
  const originalPrice = product.salePrice ? (product.price ?? 0) : null;
  const imageSrc = product.images?.[0] || product.image_url || '';

  return (
    <div className="product-card" id={`product-card-${product.id}`}>
      <Link to={`/products/${product.slug}`} style={{position:'relative', display:'block'}}>
        <img src={imageSrc} className="card-img" alt={product.title} />
        <button onClick={handleWishlist} style={{
          position: 'absolute', top: '10px', right: '10px', background: 'rgba(20,20,20,0.7)',
          border: 'none', borderRadius: '50%', width: '32px', height: '32px',
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          color: isWished ? 'var(--red)' : 'var(--silver)', cursor: 'pointer',
          backdropFilter: 'blur(4px)', transition: 'all 0.2s', zIndex: 10
        }}>
          <i className={`bi bi-heart${isWished ? '-fill' : ''}`}></i>
        </button>
      </Link>
      <div className="card-body">
        <Link to={`/products/${product.slug}`}>
          <h5 className="card-title">{product.title}</h5>
        </Link>
        <div className="d-flex items-center gap-2 mb-1">
          <div className="card-price">
            ${displayPrice.toFixed(2)}
            {originalPrice !== null && <span className="original">${originalPrice.toFixed(2)}</span>}
          </div>
          {product.stock <= 5 && product.stock > 0 && (
            <span className="badge badge-amber" style={{fontSize:'.6rem'}}>Only {product.stock} left</span>
          )}
        </div>
        <div className="card-sizes">{(product.sizes || []).join(' · ')}</div>
        <div className="d-flex gap-2 mt-3">
          <button className="btn-vasra w-full" onClick={handleBuyNow} style={{fontWeight: 600}}>
            <i className="bi bi-bag-check-fill" style={{marginRight: '6px'}}></i> Buy Now
          </button>
          <button className="btn-outline-vasra" style={{padding:'8px 12px'}} onClick={handleAdd} title="Add to Cart">
            <i className="bi bi-cart-plus"></i>
          </button>
        </div>
      </div>
    </div>
  );
}
