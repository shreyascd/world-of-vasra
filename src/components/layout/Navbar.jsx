import { useState, useEffect, useRef } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import useCartStore from '../../store/useCartStore';
import useAuthStore from '../../store/useAuthStore';
import { api } from '../../utils/api';
import useSearchStore from '../../store/useSearchStore';
import useWishlistStore from '../../store/useWishlistStore';
import './Navbar.css';

export default function Navbar() {
  const location = useLocation();
  const navigate = useNavigate();
  const cartCount = useCartStore((s) => s.items.reduce((sum, i) => sum + i.qty, 0));
  const { wishlistItems } = useWishlistStore();
  const { user, isAuthenticated, logout } = useAuthStore();
  const { searchTerm, setSearchTerm, clearSearch } = useSearchStore();
  const [showMegaMenu, setShowMegaMenu] = useState(false);
  const [showUserMenu, setShowUserMenu] = useState(false);
  const [categories, setCategories] = useState([]);
  const userMenuRef = useRef(null);
  const [mobileOpen, setMobileOpen] = useState(false);
  
  // Auto-suggestions state
  const [suggestions, setSuggestions] = useState([]);
  const [showSuggestions, setShowSuggestions] = useState(false);
  const [selectedIndex, setSelectedIndex] = useState(-1);
  const [allProducts, setAllProducts] = useState([]);
  const searchContainerRef = useRef(null);

  useEffect(() => {
    api.getCategories().then(data => setCategories(data.categories || [])).catch(() => {});
    api.getProducts({ limit: 100 }).then(data => setAllProducts(data.products || [])).catch(() => {});

    const handleClickOutside = (event) => {
      if (userMenuRef.current && !userMenuRef.current.contains(event.target)) {
        setShowUserMenu(false);
      }
      if (searchContainerRef.current && !searchContainerRef.current.contains(event.target)) {
        setShowSuggestions(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  // Close mobile drawer on route change
  useEffect(() => { setMobileOpen(false); }, [location.pathname]);

  // Debounced Auto-suggestions Logic
  useEffect(() => {
    const timer = setTimeout(() => {
      if (searchTerm.trim().length > 1) {
        const lower = searchTerm.toLowerCase();
        const filtered = allProducts.filter(p => 
          (p.title && p.title.toLowerCase().includes(lower)) ||
          (p.category && p.category.toLowerCase().includes(lower))
        ).slice(0, 5);
        setSuggestions(filtered);
        setShowSuggestions(true);
        setSelectedIndex(-1);
      } else {
        setSuggestions([]);
        setShowSuggestions(false);
      }
    }, 250);
    return () => clearTimeout(timer);
  }, [searchTerm, allProducts]);

  const handleKeyDown = (e) => {
    if (!showSuggestions || suggestions.length === 0) return;

    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setSelectedIndex(prev => (prev < suggestions.length - 1 ? prev + 1 : prev));
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setSelectedIndex(prev => (prev > 0 ? prev - 1 : -1));
    } else if (e.key === 'Enter') {
      if (selectedIndex >= 0) {
        e.preventDefault();
        const selected = suggestions[selectedIndex];
        setSearchTerm(selected.title);
        setShowSuggestions(false);
        navigate(`/products/${selected.slug}`);
      }
    } else if (e.key === 'Escape') {
      setShowSuggestions(false);
    }
  };

  const highlightMatch = (text, query) => {
    if (!query) return text;
    const parts = text.split(new RegExp(`(${query})`, 'gi'));
    return parts.map((part, i) => 
      part.toLowerCase() === query.toLowerCase() 
        ? <span key={i} style={{color: 'var(--gold)', fontWeight: 600}}>{part}</span> 
        : part
    );
  };

  const handleSearch = (e) => {
    e.preventDefault();
    if (searchTerm.trim() && location.pathname !== '/products') {
      navigate('/products');
    }
  };

  return (
    <>
      <nav className="navbar" id="main-navbar">
        <div className="container d-flex items-center justify-between" style={{gap: '20px'}}>
          <Link to="/" className="navbar-brand" style={{flexShrink:0}}>
            World of <span className="vasra-accent">VASRA</span>
          </Link>

          {/* Global Premium Search Bar */}
          <div ref={searchContainerRef} className="hide-mobile" style={{flexGrow: 1, maxWidth: '700px', minWidth: '350px', margin: '0 2rem', position: 'relative', display: 'flex', alignItems: 'center'}}>
            <form onSubmit={handleSearch} style={{width: '100%', position: 'relative', display: 'flex', alignItems: 'center'}}>
              <input type="text" className="form-control" placeholder="Search for premium products, collections..."
                value={searchTerm} 
                onChange={(e) => setSearchTerm(e.target.value)} 
                onKeyDown={handleKeyDown}
                onFocus={() => { if (suggestions.length > 0) setShowSuggestions(true); }}
                style={{
                  width: '100%', 
                  height: '54px',
                  padding: '14px 24px 14px 56px', 
                  borderRadius: '30px', 
                  fontSize: '1.05rem', 
                  color: 'var(--silver)',
                  background: 'rgba(20,20,20,0.8)',
                  border: '1px solid rgba(201,164,65,0.3)',
                  boxShadow: '0 4px 20px rgba(0,0,0,0.3), inset 0 2px 10px rgba(0,0,0,0.2)',
                  backdropFilter: 'blur(10px)',
                  outline: 'none',
                  transition: 'all 0.3s ease'
                }}
              />
              <i className="bi bi-search" style={{position:'absolute', left:'22px', color:'var(--gold)', fontSize: '1.25rem', pointerEvents: 'none'}}></i>
              {searchTerm && (
                <i className="bi bi-x-circle-fill" onClick={() => { clearSearch(); setShowSuggestions(false); navigate('/products'); }} style={{position:'absolute', right:'22px', color:'var(--silver-dark)', fontSize: '1.1rem', cursor: 'pointer', transition: 'color 0.2s'}} onMouseEnter={(e) => e.target.style.color = 'var(--silver)'} onMouseLeave={(e) => e.target.style.color = 'var(--silver-dark)'}></i>
              )}
            </form>

            {/* Typeahead Dropdown */}
            {showSuggestions && (
              <div style={{
                position: 'absolute', top: 'calc(100% + 8px)', left: 0, right: 0,
                background: 'rgba(20,20,20,0.65)', border: '1px solid var(--glass-border)',
                backdropFilter: 'blur(24px) saturate(180%)', WebkitBackdropFilter: 'blur(24px) saturate(180%)',
                borderRadius: '12px', padding: '10px 0', zIndex: 200,
                boxShadow: '0 10px 30px rgba(0,0,0,0.5)', overflow: 'hidden'
              }}>
                {suggestions.length > 0 ? (
                  suggestions.map((item, index) => (
                    <div 
                      key={item.id}
                      onClick={() => {
                        setSearchTerm(item.title);
                        setShowSuggestions(false);
                        navigate(`/products/${item.slug}`);
                      }}
                      onMouseEnter={() => setSelectedIndex(index)}
                      style={{
                        padding: '12px 24px', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '15px',
                        background: selectedIndex === index ? 'var(--surface-2)' : 'transparent',
                        transition: 'background 0.2s'
                      }}
                    >
                      <img src={item.images[0]} alt={item.title} style={{width: '40px', height: '40px', objectFit: 'cover', borderRadius: '4px'}} />
                      <div>
                        <div style={{color: 'var(--silver)', fontSize: '0.95rem'}}>{highlightMatch(item.title, searchTerm)}</div>
                        <div style={{color: 'var(--silver-dark)', fontSize: '0.75rem', textTransform: 'uppercase', letterSpacing: '1px', marginTop: '4px'}}>{item.category}</div>
                      </div>
                    </div>
                  ))
                ) : (
                  <div style={{padding: '16px 24px', color: 'var(--silver-dark)', fontSize: '0.9rem'}}>
                    No matching products found.
                  </div>
                )}
              </div>
            )}
          </div>

          <div className="d-flex gap-4 items-center hide-mobile" style={{flexShrink:0}}>
            <Link to="/" className={`nav-link ${location.pathname === '/' ? 'active' : ''}`}>Home</Link>
            
            <div 
              onMouseEnter={() => setShowMegaMenu(true)}
              onMouseLeave={() => setShowMegaMenu(false)}
              style={{position: 'relative', display: 'flex', alignItems: 'center'}}
            >
              <Link to="/products" className={`nav-link ${location.pathname.startsWith('/products') ? 'active' : ''}`}>
                Products <i className="bi bi-chevron-down" style={{fontSize: '.7rem', marginLeft:'4px'}}></i>
              </Link>
              {showMegaMenu && (
                <div style={{
                  position: 'absolute', top: '100%', left: '50%', transform: 'translateX(-50%)',
                  background: 'rgba(20,20,20,0.65)', border: '1px solid var(--glass-border)',
                  backdropFilter: 'blur(24px) saturate(180%)', WebkitBackdropFilter: 'blur(24px) saturate(180%)',
                  borderRadius: '12px', padding: '20px', width: '300px', zIndex: 100,
                  display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px',
                  boxShadow: '0 10px 30px rgba(0,0,0,0.5)'
                }}>
                  {categories.map(c => (
                    <Link key={c.id} to="/products" 
                      className="mega-menu-link"
                      style={{color: 'var(--silver)', textDecoration: 'none', fontSize: '.9rem', padding: '5px 0'}}>
                      {c.name}
                    </Link>
                  ))}
                </div>
              )}
            </div>

            <Link to="/wishlist" className={`nav-link ${location.pathname === '/wishlist' ? 'active' : ''}`} style={{position: 'relative', display: 'flex', alignItems: 'center', fontSize: '1.2rem', padding: '4px', border: 'none'}}>
              <i className="bi bi-heart"></i>
              {wishlistItems.length > 0 && (
                <span className="badge badge-vasra cart-badge" style={{
                  position: 'absolute', top: '-2px', right: '-8px',
                  padding: '2px 5px', fontSize: '0.6rem', background: 'var(--red)', color: '#fff', borderRadius: '50%'
                }}>
                  {wishlistItems.length}
                </span>
              )}
            </Link>

            <Link to="/cart" className={`nav-link ${location.pathname === '/cart' ? 'active' : ''}`} style={{position: 'relative', display: 'flex', alignItems: 'center', fontSize: '1.2rem', padding: '4px', border: 'none'}}>
              <i className="bi bi-bag"></i>
              {cartCount > 0 && (
                <span className="badge badge-vasra cart-badge" style={{
                  position: 'absolute', top: '-2px', right: '-8px',
                  padding: '2px 5px', fontSize: '0.6rem', background: 'var(--gold)', color: '#000', borderRadius: '50%'
                }}>
                  {cartCount}
                </span>
              )}
            </Link>

            {/* User Menu Dropdown */}
            {isAuthenticated ? (
              <div ref={userMenuRef} style={{position: 'relative', display: 'flex', alignItems: 'center'}}>
                <button 
                  className="nav-link" 
                  onClick={() => setShowUserMenu(!showUserMenu)}
                  style={{background: 'transparent', border: 'none', cursor: 'pointer', fontSize: '1.4rem', padding: '4px', color: showUserMenu ? 'var(--gold)' : 'var(--silver)'}}
                >
                  <i className="bi bi-person-circle"></i>
                </button>
                
                <div style={{
                  position: 'absolute', top: 'calc(100% + 15px)', right: '0',
                  background: 'rgba(20,20,20,0.65)', border: '1px solid var(--glass-border)',
                  backdropFilter: 'blur(24px) saturate(180%)', WebkitBackdropFilter: 'blur(24px) saturate(180%)',
                  borderRadius: '12px', padding: '10px 0', width: '220px', zIndex: 100,
                  display: 'flex', flexDirection: 'column',
                  boxShadow: '0 10px 30px rgba(0,0,0,0.5)',
                  opacity: showUserMenu ? 1 : 0,
                  visibility: showUserMenu ? 'visible' : 'hidden',
                  transform: showUserMenu ? 'translateY(0)' : 'translateY(-10px)',
                  transition: 'all 0.2s ease',
                  pointerEvents: showUserMenu ? 'auto' : 'none'
                }}>
                  <div style={{padding: '10px 20px', color: 'var(--silver-dark)', fontSize: '.85rem'}}>
                    Welcome, <br/><span style={{color: 'var(--gold)', fontSize: '1rem', fontWeight: '500'}}>{user?.name || 'User'}</span>
                  </div>
                  <hr style={{borderColor: 'var(--border)', margin: '8px 0'}} />
                  
                  {(user?.role === 'owner' || user?.role === 'maintainer' || user?.role === 'staff') && (
                    <Link to="/admin" onClick={() => setShowUserMenu(false)} className="mega-menu-link" style={{padding: '10px 20px', color: 'var(--gold)', textDecoration: 'none', display: 'flex', alignItems: 'center'}}>
                      <i className="bi bi-speedometer2" style={{marginRight: '12px', fontSize: '1.1rem'}}></i> Admin Panel
                    </Link>
                  )}
                  
                  <Link to="/account" onClick={() => setShowUserMenu(false)} className="mega-menu-link" style={{padding: '10px 20px', color: 'var(--silver)', textDecoration: 'none', display: 'flex', alignItems: 'center'}}>
                    <i className="bi bi-person-fill" style={{marginRight: '12px', fontSize: '1.1rem'}}></i> My Profile
                  </Link>
                  <Link to="/account/orders" onClick={() => setShowUserMenu(false)} className="mega-menu-link" style={{padding: '10px 20px', color: 'var(--silver)', textDecoration: 'none', display: 'flex', alignItems: 'center'}}>
                    <i className="bi bi-box-seam" style={{marginRight: '12px', fontSize: '1.1rem'}}></i> My Orders
                  </Link>
                  <Link to="/wishlist" onClick={() => setShowUserMenu(false)} className="mega-menu-link" style={{padding: '10px 20px', color: 'var(--silver)', textDecoration: 'none', display: 'flex', alignItems: 'center'}}>
                    <i className="bi bi-heart" style={{marginRight: '12px', fontSize: '1.1rem'}}></i> Wishlist
                  </Link>
                  
                  <hr style={{borderColor: 'var(--border)', margin: '8px 0'}} />
                  <button onClick={() => { logout(); setShowUserMenu(false); }} className="mega-menu-link" style={{padding: '10px 20px', color: 'var(--red)', background: 'transparent', border: 'none', width: '100%', textAlign: 'left', cursor: 'pointer', display: 'flex', alignItems: 'center', fontSize:'1rem'}}>
                    <i className="bi bi-box-arrow-right" style={{marginRight: '12px', fontSize: '1.1rem'}}></i> Logout
                  </button>
                </div>
              </div>
            ) : (
              <Link to="/login" className="nav-link" style={{display: 'flex', alignItems: 'center', gap: '8px', color: 'var(--silver)', fontWeight: 500, padding: '8px 16px', border: '1px solid var(--border-gold)', borderRadius: '20px'}}>
                Login / Signup
              </Link>
            )}
          </div>

          {/* Mobile Hamburger Button */}
          <button className="hamburger-btn" onClick={() => setMobileOpen(true)} aria-label="Open menu">
            <i className="bi bi-list"></i>
          </button>
        </div>
      </nav>

      {/* Mobile Drawer */}
      <div className={`drawer-overlay ${mobileOpen ? 'open' : ''}`} onClick={() => setMobileOpen(false)} />
      <div className={`mobile-drawer ${mobileOpen ? 'open' : ''}`}>
        <div className="drawer-header">
          <span className="navbar-brand" style={{fontSize: '1.1rem'}}>World of <span className="vasra-accent">VASRA</span></span>
          <button className="btn-close" onClick={() => setMobileOpen(false)} style={{fontSize: '1.4rem'}}>×</button>
        </div>

        {/* Mobile Search */}
        <form onSubmit={(e) => { e.preventDefault(); if (searchTerm.trim()) { navigate('/products'); setMobileOpen(false); } }} style={{padding: '0 24px 16px'}}>
          <div style={{position: 'relative'}}>
            <input type="text" className="form-control" placeholder="Search products..."
              value={searchTerm} onChange={(e) => setSearchTerm(e.target.value)}
              style={{paddingLeft: '40px', height: '44px', borderRadius: '22px'}} />
            <i className="bi bi-search" style={{position:'absolute', left:'14px', top:'50%', transform:'translateY(-50%)', color:'var(--gold)'}}></i>
          </div>
        </form>

        <div className="drawer-links">
          <Link to="/" className={`drawer-link ${location.pathname === '/' ? 'active' : ''}`}>
            <i className="bi bi-house"></i> Home
          </Link>
          <Link to="/products" className={`drawer-link ${location.pathname.startsWith('/products') ? 'active' : ''}`}>
            <i className="bi bi-grid"></i> Shop All
          </Link>
          <Link to="/wishlist" className={`drawer-link ${location.pathname === '/wishlist' ? 'active' : ''}`}>
            <i className="bi bi-heart"></i> Wishlist
            {wishlistItems.length > 0 && <span className="drawer-badge">{wishlistItems.length}</span>}
          </Link>
          <Link to="/cart" className={`drawer-link ${location.pathname === '/cart' ? 'active' : ''}`}>
            <i className="bi bi-bag"></i> Cart
            {cartCount > 0 && <span className="drawer-badge">{cartCount}</span>}
          </Link>

          <hr style={{borderColor: 'var(--border)', margin: '12px 0'}} />

          {isAuthenticated ? (
            <>
              <div style={{padding: '8px 0', color: 'var(--silver-dark)', fontSize: '.8rem', letterSpacing: '1px', textTransform: 'uppercase'}}>
                Hi, <span style={{color: 'var(--gold)'}}>{user?.name}</span>
              </div>
              {(user?.role === 'owner' || user?.role === 'maintainer' || user?.role === 'staff') && (
                <Link to="/admin" className="drawer-link" style={{color: 'var(--gold)'}}>
                  <i className="bi bi-speedometer2"></i> Admin Panel
                </Link>
              )}
              <Link to="/account" className="drawer-link">
                <i className="bi bi-person"></i> My Profile
              </Link>
              <Link to="/account/orders" className="drawer-link">
                <i className="bi bi-box-seam"></i> My Orders
              </Link>
              <button className="drawer-link" onClick={() => { logout(); setMobileOpen(false); }} style={{color: 'var(--red)', background: 'none', border: 'none', width: '100%', textAlign: 'left', cursor: 'pointer', fontFamily: 'inherit'}}>
                <i className="bi bi-box-arrow-right"></i> Logout
              </button>
            </>
          ) : (
            <Link to="/login" className="drawer-link" style={{color: 'var(--gold)'}}>
              <i className="bi bi-person"></i> Login / Signup
            </Link>
          )}

          <hr style={{borderColor: 'var(--border)', margin: '12px 0'}} />
          <Link to="/about" className="drawer-link"><i className="bi bi-info-circle"></i> About Us</Link>
          <Link to="/contact" className="drawer-link"><i className="bi bi-envelope"></i> Contact</Link>
        </div>
      </div>
    </>
  );
}
