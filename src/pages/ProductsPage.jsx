import { useState, useEffect, useMemo } from 'react';
import { useLocation } from 'react-router-dom';
import { api } from '../utils/api';
import SidebarFilter from '../components/products/SidebarFilter';
import ProductCard from '../components/common/ProductCard';
import SkeletonCard from '../components/common/SkeletonCard';
import useCartStore from '../store/useCartStore';
import useSearchStore from '../store/useSearchStore';

export default function ProductsPage() {
  const { state } = useLocation();
  const addItem = useCartStore((s) => s.addItem);
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const { searchTerm, setSearchTerm } = useSearchStore();
  const [category, setCategory] = useState('');
  const [sort, setSort] = useState('');
  const [maxPrice, setMaxPrice] = useState(15000);
  const [colorFilter, setColorFilter] = useState('');
  const [sizeFilter, setSizeFilter] = useState('');
  const [quickViewProduct, setQuickViewProduct] = useState(null);

  useEffect(() => {
    Promise.all([
      api.getProducts({ limit: 100 }),
      api.getCategories()
    ]).then(([prodData, catData]) => {
      setProducts(prodData.products || []);
      setCategories(catData.categories || []);
    }).catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  const filteredProducts = useMemo(() => {
    let result = [...products];
    if (searchTerm) {
      const lowerSearch = searchTerm.toLowerCase();
      result = result.filter(p => 
        (p.title && p.title.toLowerCase().includes(lowerSearch)) ||
        (p.category && p.category.toLowerCase().includes(lowerSearch))
      );
    }
    if (category) result = result.filter(p => p.category === category);
    if (colorFilter) result = result.filter(p => p.colors && p.colors.includes(colorFilter));
    if (sizeFilter) result = result.filter(p => p.sizes && p.sizes.includes(sizeFilter));
    result = result.filter(p => (p.salePrice || p.price) <= maxPrice);
    if (sort === 'price-asc') result.sort((a, b) => (a.salePrice || a.price) - (b.salePrice || b.price));
    if (sort === 'price-desc') result.sort((a, b) => (b.salePrice || b.price) - (a.salePrice || a.price));
    if (sort === 'newest') result.sort((a, b) => b.id - a.id);
    if (sort === 'rating') result.sort((a, b) => b.rating - a.rating);
    return result;
  }, [products, searchTerm, category, sort, maxPrice, colorFilter, sizeFilter]);

  return (
    <div className="section-pad animate-fadeUp" style={{background:'var(--surface-0)', minHeight:'100vh'}}>
      <div className="container">
        <div className="text-center mb-6">
          <h1 className="section-heading" id="products-heading">
            {searchTerm ? `Search Results` : `All Products`}
          </h1>
          {searchTerm && (
            <p style={{color:'var(--gold)', fontSize:'1.1rem', marginTop:'10px'}}>
              Showing results for: "{searchTerm}"
            </p>
          )}
        </div>

        <div className="d-flex gap-6" style={{alignItems: 'flex-start'}}>
          {/* Sidebar */}
          <div style={{flex: '0 0 280px'}} className="hide-mobile">
            <SidebarFilter 
              searchTerm={searchTerm} setSearchTerm={setSearchTerm}
              category={category} setCategory={setCategory}
              sort={sort} setSort={setSort}
              maxPrice={maxPrice} setMaxPrice={setMaxPrice}
              colorFilter={colorFilter} setColorFilter={setColorFilter}
              sizeFilter={sizeFilter} setSizeFilter={setSizeFilter}
              categories={categories}
            />
          </div>

          {/* Main Content */}
          <div style={{flex: 1}}>
            <div className="d-flex justify-between items-center mb-4">
              <p style={{color:'var(--silver-dark)', fontSize:'.9rem', letterSpacing:'1px', margin:0}}>
                {loading ? 'Loading...' : `Showing ${filteredProducts.length} product${filteredProducts.length !== 1 ? 's' : ''}`}
              </p>
            </div>

            {loading ? (
              <div className="grid-3">
                {[...Array(6)].map((_, i) => <SkeletonCard key={i} />)}
              </div>
            ) : (
              <div className="grid-3">
                {filteredProducts.map((product) => (
                  <ProductCard key={product.id} product={product} onQuickView={setQuickViewProduct} />
                ))}
              </div>
            )}

            {!loading && filteredProducts.length === 0 && (
              <div className="text-center" style={{padding:'80px 0'}}>
                <i className="bi bi-search" style={{fontSize:'3rem', color:'var(--border-gold)', display:'block', marginBottom:'16px'}}></i>
                <p style={{color:'var(--silver-dark)', letterSpacing:'2px', textTransform:'uppercase', fontSize:'.8rem'}}>No products found</p>
              </div>
            )}
          </div>
        </div>
      </div>

      {quickViewProduct && (
        <div className="modal-overlay" onClick={() => setQuickViewProduct(null)} style={{zIndex:100}}>
          <div className="modal-content" onClick={e => e.stopPropagation()} style={{maxWidth:'800px', padding:0, overflow:'hidden'}}>
            <div className="d-flex" style={{flexWrap:'wrap'}}>
              <div style={{flex:1, minWidth:'300px'}}>
                <img src={quickViewProduct.images[0]} alt={quickViewProduct.title} style={{width:'100%', height:'100%', objectFit:'cover', minHeight:'400px'}} />
              </div>
              <div style={{flex:1, padding:'32px', minWidth:'300px', position:'relative'}}>
                <button className="btn-close" onClick={() => setQuickViewProduct(null)} style={{position:'absolute', top:'16px', right:'16px'}}>×</button>
                <span className="badge badge-vasra mb-3">{quickViewProduct.category}</span>
                <h3 style={{fontFamily:"'Cormorant Garamond',serif", fontSize:'1.8rem', color:'var(--silver)', marginBottom:'12px'}}>{quickViewProduct.title}</h3>
                <div style={{fontSize:'1.5rem', color:'var(--gold)', marginBottom:'16px'}}>
                  ${(quickViewProduct.salePrice || quickViewProduct.price).toFixed(2)}
                </div>
                <p style={{color:'var(--silver-mid)', fontSize:'.85rem', lineHeight:'1.6', marginBottom:'24px', display:'-webkit-box', WebkitLineClamp:3, WebkitBoxOrient:'vertical', overflow:'hidden'}}>
                  {quickViewProduct.description}
                </p>
                <div style={{marginBottom:'24px'}}>
                  <label className="form-label">Available Sizes</label>
                  <div className="d-flex gap-2">
                    {quickViewProduct.sizes.map(size => (
                      <span key={size} style={{border:'1px solid var(--border)', padding:'4px 12px', borderRadius:'4px', fontSize:'.8rem', color:'var(--silver-mid)'}}>{size}</span>
                    ))}
                  </div>
                </div>
                <button className="btn-vasra w-full" onClick={() => {
                  addItem(quickViewProduct, quickViewProduct.sizes[1] || quickViewProduct.sizes[0], quickViewProduct.colors[0], 1);
                  setQuickViewProduct(null);
                  alert('Added to cart!');
                }}>Add to Cart</button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
