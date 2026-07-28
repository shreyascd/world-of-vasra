import { useState, useEffect } from 'react';
import { api } from '../../utils/api';

export default function AdminProducts() {
  const [productList, setProductList] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchProducts = () => {
    setLoading(true);
    api.getAdminProducts({ limit: 100 }).then(d => setProductList(d.products || [])).finally(() => setLoading(false));
  };

  useEffect(() => {
    fetchProducts();
  }, []);

  const [showModal, setShowModal] = useState(false);
  const [newProduct, setNewProduct] = useState({ id: null, title: '', price: '', salePrice: '', category: 'Men', description: '', sizes: [], colors: '', stock: '', images: [] });
  const [uploading, setUploading] = useState(false);

  const handleAddClick = () => {
    setNewProduct({ id: null, title: '', price: '', salePrice: '', category: 'Men', description: '', sizes: [], colors: '', stock: '', images: [] });
    setShowModal(true);
  };

  const toggleActive = async (id, currentStatus) => {
    try {
      await api.updateProduct(id, { is_published: !currentStatus ? 1 : 0 });
      fetchProducts();
    } catch (e) {
      console.error(e);
    }
  };

  const deleteProduct = async (id) => {
    if (window.confirm("Are you sure you want to delete this product?")) {
      try {
        await api.deleteProduct(id);
        fetchProducts();
      } catch (e) {
        console.error(e);
      }
    }
  };

  const handleEdit = (p) => {
    const parseJSON = (val) => {
      if (Array.isArray(val)) return val;
      if (typeof val === 'string') {
        try { return JSON.parse(val); } catch(e) { return []; }
      }
      return [];
    };
    
    const sizesArr = parseJSON(p.sizes);
    const colorsArr = parseJSON(p.colors);

    setNewProduct({
      id: p.id,
      title: p.title || '',
      price: p.price || '',
      salePrice: p.salePrice || '',
      category: p.category || 'Men',
      description: p.description || '',
      sizes: sizesArr,
      colors: colorsArr.join(', '),
      stock: p.stock || 0,
      images: p.images ? parseJSON(p.images) : []
    });
    setShowModal(true);
  };

  const handleImageUpload = async (e) => {
    const files = Array.from(e.target.files);
    if (!files.length) return;

    setUploading(true);
    try {
      const uploadedUrls = [];
      for (const file of files) {
        const url = await api.uploadImage(file);
        if (url) uploadedUrls.push(url);
      }
      setNewProduct(prev => ({
        ...prev,
        images: [...prev.images, ...uploadedUrls]
      }));
    } catch (err) {
      console.error("Upload failed", err);
      alert("Failed to upload images");
    } finally {
      setUploading(false);
      e.target.value = null;
    }
  };

  const handleSave = async () => {
    if (!newProduct.title || !newProduct.price) return alert("Title and Price are required.");
    
    const slug = newProduct.title.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)+/g, '');
    const data = {
      title: newProduct.title,
      slug: slug,
      price: parseFloat(newProduct.price),
      salePrice: newProduct.salePrice ? parseFloat(newProduct.salePrice) : null,
      category: newProduct.category,
      description: newProduct.description,
      stock: parseInt(newProduct.stock) || 0,
      sizes: newProduct.sizes,
      colors: newProduct.colors.split(',').map(c => c.trim()).filter(Boolean),
      images: newProduct.images.length ? newProduct.images : ['https://placehold.co/400x400/1c1c1c/C9A441?text=New']
    };

    try {
      if (newProduct.id) {
        await api.updateProduct(newProduct.id, data);
      } else {
        await api.createProduct(data);
      }
      setShowModal(false);
      fetchProducts();
    } catch(e) {
      console.error(e);
      alert('Error saving product');
    }
  };

  return (
    <div className="animate-fadeUp" id="admin-products">
      <div className="d-flex justify-between items-center mb-5">
        <h2 className="section-heading mb-0" style={{marginBottom:0}}>Product Management</h2>
        <button className="btn-vasra" onClick={handleAddClick} id="add-product-btn">
          <i className="bi bi-plus-lg"></i> Add Product
        </button>
      </div>

      <table className="data-table">
        <thead>
          <tr>
            <th>ID</th>
            <th>Image</th>
            <th>Name</th>
            <th>Price</th>
            <th>Category</th>
            <th>Stock</th>
            <th>Active</th>
            <th>Actions</th>
          </tr>
        </thead>
        <tbody>
          {productList.map((p, i) => {
            const isPublished = p.is_published !== undefined ? p.is_published === 1 : (p.active !== false);
            return (
              <tr key={p.id}>
                <td style={{color:'var(--silver-dark)', fontSize:'.8rem'}}>#{String(p.id).padStart(3, '0')}</td>
                <td>
                  <img src={Array.isArray(p.images) ? p.images[0] : (typeof p.images === 'string' ? JSON.parse(p.images)[0] : p.image_url || p.images)} alt="" style={{width:44, height:44, borderRadius:8, objectFit:'cover'}} />
                </td>
                <td>{p.title}</td>
                <td className="text-gold">${(p.salePrice || p.price || 0).toFixed(2)}</td>
                <td style={{color:'var(--silver-mid)', fontSize:'.82rem'}}>{p.category}</td>
                <td>
                  <span style={{color: p.stock <= 5 ? 'var(--red)' : p.stock <= 15 ? 'var(--amber)' : 'var(--green)'}}>
                    {p.stock}
                  </span>
                </td>
                <td>
                  <label className="ui-toggle sm">
                    <input type="checkbox" checked={isPublished} onChange={() => toggleActive(p.id, isPublished)} />
                    <div className="track"><div className="thumb"></div></div>
                  </label>
                </td>
                <td>
                  <div className="d-flex gap-2">
                    <button className="btn-outline-vasra" style={{padding:'5px 12px', fontSize:'.72rem', borderRadius:'8px'}} onClick={() => handleEdit(p)}>Edit</button>
                    <button className="btn-danger-soft" style={{padding:'5px 12px', fontSize:'.72rem'}} onClick={() => deleteProduct(p.id)}>Delete</button>
                  </div>
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>

      {/* Add Product Modal */}
      {showModal && (
        <div className="modal-overlay" onClick={() => setShowModal(false)}>
          <div className="modal-content" onClick={e => e.stopPropagation()}>
            <div className="modal-header">
              <h5 className="modal-title">{newProduct.id ? 'Edit Product' : 'Add New Product'}</h5>
              <button className="btn-close" onClick={() => setShowModal(false)}>×</button>
            </div>
            <div className="modal-body">
              <div className="grid-2">
                <div className="form-group" style={{gridColumn:'1/-1'}}>
                  <label className="form-label">Product Name</label>
                  <input className="form-control" placeholder="e.g. Classic White Tee"
                    value={newProduct.title} onChange={e => setNewProduct({...newProduct, title: e.target.value})} />
                </div>
                <div className="form-group" style={{gridColumn:'1/-1'}}>
                  <label className="form-label">Description</label>
                  <textarea className="form-control" rows="3" placeholder="Product details…"
                    value={newProduct.description} onChange={e => setNewProduct({...newProduct, description: e.target.value})}></textarea>
                </div>
                <div className="form-group">
                  <label className="form-label">Price</label>
                  <input type="number" step="0.01" className="form-control" placeholder="0.00"
                    value={newProduct.price} onChange={e => setNewProduct({...newProduct, price: e.target.value})} />
                </div>
                <div className="form-group">
                  <label className="form-label">Sale Price</label>
                  <input type="number" step="0.01" className="form-control" placeholder="0.00"
                    value={newProduct.salePrice || ''} onChange={e => setNewProduct({...newProduct, salePrice: e.target.value})} />
                </div>
                <div className="form-group">
                  <label className="form-label">Category</label>
                  <select className="form-select" value={newProduct.category}
                    onChange={e => setNewProduct({...newProduct, category: e.target.value})}>
                    <option>Men</option>
                    <option>Women</option>
                    <option>Accessories</option>
                  </select>
                </div>
                <div className="form-group" style={{gridColumn:'1/-1'}}>
                  <label className="form-label">Sizes Available</label>
                  <div className="d-flex gap-4" style={{flexWrap:'wrap', marginTop:'4px'}}>
                    {['S','M','L','XL','XXL','2XL'].map(s => (
                      <label key={s} style={{display:'flex', alignItems:'center', gap:'8px', cursor:'pointer'}}>
                        <input type="checkbox" style={{accentColor:'var(--gold)', width:16, height:16}} 
                          checked={newProduct.sizes.includes(s)}
                          onChange={e => {
                            if (e.target.checked) setNewProduct({...newProduct, sizes: [...newProduct.sizes, s]});
                            else setNewProduct({...newProduct, sizes: newProduct.sizes.filter(size => size !== s)});
                          }}
                        />
                        <span style={{fontSize:'.82rem', letterSpacing:'1px'}}>{s}</span>
                      </label>
                    ))}
                  </div>
                </div>
                <div className="form-group" style={{gridColumn:'1/-1'}}>
                  <label className="form-label">Colors (comma separated)</label>
                  <input className="form-control" placeholder="e.g. Red, Blue, #000000"
                    value={newProduct.colors} onChange={e => setNewProduct({...newProduct, colors: e.target.value})} />
                </div>
                <div className="form-group" style={{gridColumn:'1/-1'}}>
                  <label className="form-label">Product Images {uploading && <span style={{fontSize:'0.8rem', color:'var(--gold)', marginLeft:'8px'}}>Uploading...</span>}</label>
                  <input type="file" className="form-control" multiple onChange={handleImageUpload} disabled={uploading} />
                  {newProduct.images && newProduct.images.length > 0 && (
                    <div className="d-flex gap-2" style={{marginTop:'8px', flexWrap:'wrap'}}>
                      {newProduct.images.map((img, idx) => (
                        <div key={idx} style={{position:'relative'}}>
                          <img src={img} alt="" style={{width:60, height:60, objectFit:'cover', borderRadius:6, border:'1px solid var(--border)'}} />
                          <button 
                            type="button"
                            onClick={() => setNewProduct(prev => ({...prev, images: prev.images.filter((_, i) => i !== idx)}))}
                            style={{position:'absolute', top:-6, right:-6, background:'var(--red)', color:'white', border:'none', borderRadius:'50%', width:20, height:20, fontSize:'12px', cursor:'pointer', display:'flex', alignItems:'center', justifyContent:'center'}}>
                            ×
                          </button>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
                <div className="form-group">
                  <label className="form-label">Inventory</label>
                  <input type="number" className="form-control" placeholder="0" 
                    value={newProduct.stock} onChange={e => setNewProduct({...newProduct, stock: e.target.value})} />
                </div>
              </div>
            </div>
            <div className="modal-footer">
              <button className="btn-outline-vasra" onClick={() => setShowModal(false)}>Cancel</button>
              <button className="btn-vasra" onClick={handleSave}>
                {newProduct.id ? 'Save Changes' : 'Add Product'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
