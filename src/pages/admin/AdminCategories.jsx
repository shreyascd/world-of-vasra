import { useState, useEffect } from 'react';
import { api } from '../../utils/api';

export default function AdminCategories() {
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [editCategory, setEditCategory] = useState({ id: null, name: '', slug: '' });

  const fetchCategories = () => {
    setLoading(true);
    api.getCategories()
      .then(data => setCategories(data.categories || data || []))
      .catch(err => console.error("Failed to fetch categories", err))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    fetchCategories();
  }, []);

  const handleAddClick = () => {
    setEditCategory({ id: null, name: '', slug: '' });
    setShowModal(true);
  };

  const handleEditClick = (c) => {
    setEditCategory({ id: c.id, name: c.name, slug: c.slug || '' });
    setShowModal(true);
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Are you sure you want to delete this category?")) return;
    try {
      await api.deleteCategory(id);
      fetchCategories();
    } catch (err) {
      console.error(err);
      alert('Failed to delete category');
    }
  };

  const handleSave = async () => {
    if (!editCategory.name.trim()) return alert("Name is required");

    // Auto-generate slug from name if not provided
    const slug = editCategory.slug.trim() || editCategory.name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)+/g, '');
    const payload = { name: editCategory.name, slug };

    try {
      if (editCategory.id) {
        await api.updateCategory(editCategory.id, payload);
      } else {
        await api.createCategory(payload);
      }
      setShowModal(false);
      fetchCategories();
    } catch (err) {
      console.error(err);
      alert('Failed to save category');
    }
  };

  return (
    <div className="animate-fadeUp" id="admin-categories">
      <div className="d-flex justify-between items-center mb-5">
        <h2 className="section-heading mb-0" style={{marginBottom:0}}>Category Management</h2>
        <button className="btn-vasra" onClick={handleAddClick}>
          <i className="bi bi-plus-lg"></i> Add Category
        </button>
      </div>

      {loading ? (
        <div className="spinner my-4"></div>
      ) : categories.length === 0 ? (
        <div className="text-center" style={{padding:'40px 0'}}>
          <p style={{color:'var(--silver-dark)'}}>No categories found.</p>
        </div>
      ) : (
        <table className="data-table">
          <thead>
            <tr>
              <th>ID</th>
              <th>Name</th>
              <th>Slug</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {categories.map((c) => (
              <tr key={c.id}>
                <td style={{color:'var(--silver-dark)', fontSize:'.8rem'}}>#{String(c.id).padStart(3, '0')}</td>
                <td style={{fontWeight:500}}>{c.name}</td>
                <td style={{color:'var(--silver-mid)', fontSize:'.85rem'}}>{c.slug}</td>
                <td>
                  <div className="d-flex gap-2">
                    <button className="btn-outline-vasra" style={{padding:'5px 12px', fontSize:'.72rem', borderRadius:'8px'}} onClick={() => handleEditClick(c)}>Edit</button>
                    <button className="btn-danger-soft" style={{padding:'5px 12px', fontSize:'.72rem'}} onClick={() => handleDelete(c.id)}>Delete</button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}

      {/* Add/Edit Modal */}
      {showModal && (
        <div className="modal-overlay" onClick={() => setShowModal(false)}>
          <div className="modal-content" onClick={e => e.stopPropagation()} style={{maxWidth: '400px'}}>
            <div className="modal-header">
              <h5 className="modal-title">{editCategory.id ? 'Edit Category' : 'Add Category'}</h5>
              <button className="btn-close" onClick={() => setShowModal(false)}>×</button>
            </div>
            <div className="modal-body">
              <div className="form-group mb-3">
                <label className="form-label">Category Name</label>
                <input type="text" className="form-control" placeholder="e.g. Footwear"
                  value={editCategory.name} onChange={e => setEditCategory({...editCategory, name: e.target.value})} />
              </div>
              <div className="form-group mb-0">
                <label className="form-label">Slug (Optional)</label>
                <input type="text" className="form-control" placeholder="e.g. footwear"
                  value={editCategory.slug} onChange={e => setEditCategory({...editCategory, slug: e.target.value})} />
                <small style={{color:'var(--silver-dark)', fontSize:'.7rem', display:'block', marginTop:'4px'}}>Leave blank to auto-generate from name.</small>
              </div>
            </div>
            <div className="modal-footer">
              <button className="btn-outline-vasra" onClick={() => setShowModal(false)}>Cancel</button>
              <button className="btn-vasra" onClick={handleSave}>
                {editCategory.id ? 'Save Changes' : 'Create Category'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
