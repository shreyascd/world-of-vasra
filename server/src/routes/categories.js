const express = require('express');
const { authMiddleware, adminMiddleware } = require('../middleware/auth');

function categoryRoutes(db) {
  const router = express.Router();

  // GET /api/categories
  router.get('/', (req, res) => {
    try {
      const categories = db.prepare('SELECT * FROM categories WHERE is_active = 1 ORDER BY position ASC').all();

      // Add product count
      const withCount = categories.map(c => {
        const count = db.prepare('SELECT COUNT(*) as c FROM products WHERE category_id = ? AND is_published = 1').get(c.id).c;
        return { ...c, productCount: count };
      });

      res.json({ categories: withCount });
    } catch (err) {
      console.error(err); res.status(500).json({ error: 'Internal server error' });
    }
  });

  // POST /api/categories — Admin only
  router.post('/', authMiddleware, adminMiddleware, (req, res) => {
    try {
      const { name, slug } = req.body;
      if (!name) return res.status(400).json({ error: 'Name is required' });
      const finalSlug = slug || name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)+/g, '');

      // Check unique
      const existing = db.prepare('SELECT id FROM categories WHERE slug = ?').get(finalSlug);
      if (existing) return res.status(400).json({ error: 'Category slug already exists' });

      const result = db.prepare('INSERT INTO categories (name, slug) VALUES (?, ?)').run(name, finalSlug);
      res.status(201).json({ id: result.lastInsertRowid, message: 'Category created' });
    } catch (err) {
      console.error(err); res.status(500).json({ error: 'Internal server error' });
    }
  });

  // PUT /api/categories/:id — Admin only
  router.put('/:id', authMiddleware, adminMiddleware, (req, res) => {
    try {
      const { name, slug } = req.body;
      if (!name) return res.status(400).json({ error: 'Name is required' });
      const finalSlug = slug || name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)+/g, '');

      db.prepare('UPDATE categories SET name = ?, slug = ? WHERE id = ?').run(name, finalSlug, req.params.id);
      res.json({ message: 'Category updated' });
    } catch (err) {
      console.error(err); res.status(500).json({ error: 'Internal server error' });
    }
  });

  // DELETE /api/categories/:id — Admin only
  router.delete('/:id', authMiddleware, adminMiddleware, (req, res) => {
    try {
      db.prepare('DELETE FROM categories WHERE id = ?').run(req.params.id);
      res.json({ message: 'Category deleted' });
    } catch (err) {
      console.error(err); res.status(500).json({ error: 'Internal server error' });
    }
  });

  return router;
}

module.exports = categoryRoutes;
