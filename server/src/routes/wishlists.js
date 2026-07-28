const express = require('express');
const { authMiddleware } = require('../middleware/auth');

function wishlistRoutes(db) {
  const router = express.Router();

  // GET /api/wishlists — get user's wishlist
  router.get('/', authMiddleware, (req, res) => {
    try {
      const items = db.prepare(`
        SELECT w.id, w.product_id, w.created_at,
          p.title, p.slug, p.base_price, p.sale_price, p.image_url, p.sizes, p.colors, p.stock,
          c.name as category
        FROM wishlists w
        JOIN products p ON p.id = w.product_id
        LEFT JOIN categories c ON c.id = p.category_id
        WHERE w.user_id = ?
        ORDER BY w.created_at DESC
      `).all(req.user.id);

      const parsed = items.map(i => ({
        ...i,
        sizes: JSON.parse(i.sizes || '[]'),
        colors: JSON.parse(i.colors || '[]')
      }));

      res.json({ items: parsed });
    } catch (err) {
      console.error(err); res.status(500).json({ error: 'Internal server error' });
    }
  });

  // POST /api/wishlists — add to wishlist
  router.post('/', authMiddleware, (req, res) => {
    try {
      const { productId } = req.body;
      if (!productId) return res.status(400).json({ error: 'productId is required' });

      db.prepare('INSERT OR IGNORE INTO wishlists (user_id, product_id) VALUES (?, ?)')
        .run(req.user.id, productId);

      res.status(201).json({ message: 'Added to wishlist' });
    } catch (err) {
      console.error(err); res.status(500).json({ error: 'Internal server error' });
    }
  });

  // DELETE /api/wishlists/:productId — remove from wishlist
  router.delete('/:productId', authMiddleware, (req, res) => {
    try {
      db.prepare('DELETE FROM wishlists WHERE user_id = ? AND product_id = ?')
        .run(req.user.id, req.params.productId);
      res.json({ message: 'Removed from wishlist' });
    } catch (err) {
      console.error(err); res.status(500).json({ error: 'Internal server error' });
    }
  });

  // GET /api/wishlists/check/:productId — check if in wishlist
  router.get('/check/:productId', authMiddleware, (req, res) => {
    try {
      const item = db.prepare('SELECT id FROM wishlists WHERE user_id = ? AND product_id = ?')
        .get(req.user.id, req.params.productId);
      res.json({ inWishlist: !!item });
    } catch (err) {
      console.error(err); res.status(500).json({ error: 'Internal server error' });
    }
  });

  return router;
}

module.exports = wishlistRoutes;
