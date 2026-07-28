import { categories } from '../../data/categories';

export default function SidebarFilter({
  searchTerm: search,
  setSearchTerm: setSearch,
  category,
  setCategory,
  sort,
  setSort,
  maxPrice,
  setMaxPrice,
  colorFilter,
  setColorFilter,
  sizeFilter,
  setSizeFilter,
  categories
}) {
  return (
    <div className="sidebar-filter" style={{
      background:'var(--surface-1)', padding:'24px', borderRadius:'16px', border:'1px solid var(--border)'
    }}>
      <h3 style={{fontFamily:"'Cormorant Garamond',serif", fontSize:'1.5rem', color:'var(--silver)', marginBottom:'20px'}}>
        Filters
      </h3>

      <div style={{marginBottom:'24px'}}>
        <label style={{display:'block', color:'var(--silver)', fontSize:'.9rem', marginBottom:'10px', textTransform:'uppercase', letterSpacing:'1px'}}>
          Search
        </label>
        <div style={{position:'relative'}}>
          <input type="text" className="form-control" placeholder="Search products…"
            value={search} onChange={(e) => setSearch(e.target.value)} id="sidebar-search" 
            style={{paddingLeft:'36px'}}/>
          <i className="bi bi-search" style={{position:'absolute', left:'12px', top:'50%', transform:'translateY(-50%)', color:'var(--silver-dark)'}}></i>
        </div>
      </div>

      <div style={{marginBottom:'24px'}}>
        <label style={{display:'block', color:'var(--silver)', fontSize:'.9rem', marginBottom:'10px', textTransform:'uppercase', letterSpacing:'1px'}}>
          Category
        </label>
        <ul style={{listStyle:'none', padding:0, margin:0}}>
          <li style={{marginBottom:'8px'}}>
            <label style={{display:'flex', alignItems:'center', gap:'8px', cursor:'pointer', color: category === '' ? 'var(--gold)' : 'var(--silver-mid)'}}>
              <input type="radio" name="category" checked={category === ''} onChange={() => setCategory('')} style={{display:'none'}} />
              <span style={{flex:1}}>All Categories</span>
            </label>
          </li>
          {categories.map(c => (
            <li key={c.id} style={{marginBottom:'8px'}}>
              <label style={{display:'flex', alignItems:'center', gap:'8px', cursor:'pointer', color: category === c.name ? 'var(--gold)' : 'var(--silver-mid)'}}>
                <input type="radio" name="category" checked={category === c.name} onChange={() => setCategory(c.name)} style={{display:'none'}} />
                <span style={{flex:1}}>{c.name}</span>
              </label>
            </li>
          ))}
        </ul>
      </div>

      <div style={{marginBottom:'24px'}}>
        <label style={{display:'block', color:'var(--silver)', fontSize:'.9rem', marginBottom:'10px', textTransform:'uppercase', letterSpacing:'1px'}}>
          Sort By
        </label>
        <select className="form-select" value={sort} onChange={(e) => setSort(e.target.value)} id="sidebar-sort">
          <option value="">Recommended</option>
          <option value="price-asc">Price: Low to High</option>
          <option value="price-desc">Price: High to Low</option>
          <option value="newest">Newest Arrivals</option>
          <option value="rating">Top Rated</option>
        </select>
      </div>
      
      <button className="btn-outline-vasra w-full" onClick={() => {
        setSearch(''); setCategory(''); setSort('');
      }}>
        Clear All Filters
      </button>
    </div>
  );
}
