const express = require('express');
const { authMiddleware, adminMiddleware } = require('../middleware/auth');

function reviewRoutes(db) {
  const router = express.Router();

  // GET /api/reviews/admin/all — all reviews with product and user info (Admin only)
  router.get('/admin/all', authMiddleware, adminMiddleware, (req, res) => {
    try {
      const reviews = db.prepare(`
        SELECT r.*, p.title as product_title, u.name as user_name
        FROM reviews r
        LEFT JOIN products p ON p.id = r.product_id
        LEFT JOIN users u ON u.id = r.user_id
        ORDER BY r.created_at DESC
      `).all();
      res.json({ reviews });
    } catch (err) { console.error(err); res.status(500).json({ error: 'Internal server error' }); }
  });

  // GET /api/reviews/:productId — get reviews for a product
  router.get('/:productId', (req, res) => {
    try {
      const reviews = db.prepare(`
        SELECT r.id, r.rating, r.title, r.body, r.created_at,
          u.name as user_name
        FROM reviews r
        JOIN users u ON u.id = r.user_id
        WHERE r.product_id = ? AND r.is_approved = 1
        ORDER BY r.created_at DESC
      `).all(req.params.productId);

      const stats = db.prepare(`
        SELECT 
          COUNT(*) as total,
          ROUND(AVG(rating), 1) as average,
          SUM(CASE WHEN rating = 5 THEN 1 ELSE 0 END) as five,
          SUM(CASE WHEN rating = 4 THEN 1 ELSE 0 END) as four,
          SUM(CASE WHEN rating = 3 THEN 1 ELSE 0 END) as three,
          SUM(CASE WHEN rating = 2 THEN 1 ELSE 0 END) as two,
          SUM(CASE WHEN rating = 1 THEN 1 ELSE 0 END) as one
        FROM reviews WHERE product_id = ? AND is_approved = 1
      `).get(req.params.productId);

      res.json({ reviews, stats });
    } catch (err) {
      console.error(err); res.status(500).json({ error: 'Internal server error' });
    }
  });

  // POST /api/reviews — submit a review (auth required)
  router.post('/', authMiddleware, (req, res) => {
    try {
      const { productId, rating, title, body } = req.body;
      if (!productId || !rating) return res.status(400).json({ error: 'productId and rating are required' });
      if (rating < 1 || rating > 5) return res.status(400).json({ error: 'Rating must be 1-5' });

      // Check if user already reviewed this product
      const existing = db.prepare('SELECT id FROM reviews WHERE product_id = ? AND user_id = ?')
        .get(productId, req.user.id);
      if (existing) return res.status(409).json({ error: 'You have already reviewed this product' });

      db.prepare('INSERT INTO reviews (product_id, user_id, rating, title, body) VALUES (?, ?, ?, ?, ?)')
        .run(productId, req.user.id, rating, title || '', body || '');

      // Update product rating and review count
      const stats = db.prepare('SELECT COUNT(*) as c, AVG(rating) as avg FROM reviews WHERE product_id = ? AND is_approved = 1')
        .get(productId);
      db.prepare('UPDATE products SET rating = ?, review_count = ? WHERE id = ?')
        .run(Math.round(stats.avg * 10) / 10, stats.c, productId);

      res.status(201).json({ message: 'Review submitted' });
    } catch (err) {
      console.error(err); res.status(500).json({ error: 'Internal server error' });
    }
  });

  // ─── Admin Routes ───

  // PUT /api/reviews/:id/approve — toggle approval
  router.put('/:id/approve', authMiddleware, adminMiddleware, (req, res) => {
    try {
      const { is_approved } = req.body;
      db.prepare('UPDATE reviews SET is_approved = ? WHERE id = ?').run(is_approved, req.params.id);
      
      // Recalculate product rating
      const review = db.prepare('SELECT product_id FROM reviews WHERE id = ?').get(req.params.id);
      if (review) {
        const stats = db.prepare('SELECT COUNT(*) as c, AVG(rating) as avg FROM reviews WHERE product_id = ? AND is_approved = 1')
          .get(review.product_id);
        db.prepare('UPDATE products SET rating = ?, review_count = ? WHERE id = ?')
          .run(stats.avg ? Math.round(stats.avg * 10) / 10 : 0, stats.c, review.product_id);
      }
      
      res.json({ message: 'Review updated' });
    } catch (err) { console.error(err); res.status(500).json({ error: 'Internal server error' }); }
  });

  // DELETE /api/reviews/:id
  router.delete('/:id', authMiddleware, adminMiddleware, (req, res) => {
    try {
      const review = db.prepare('SELECT product_id FROM reviews WHERE id = ?').get(req.params.id);
      db.prepare('DELETE FROM reviews WHERE id = ?').run(req.params.id);
      
      // Recalculate product rating
      if (review) {
        const stats = db.prepare('SELECT COUNT(*) as c, AVG(rating) as avg FROM reviews WHERE product_id = ? AND is_approved = 1')
          .get(review.product_id);
        db.prepare('UPDATE products SET rating = ?, review_count = ? WHERE id = ?')
          .run(stats.avg ? Math.round(stats.avg * 10) / 10 : 0, stats.c, review.product_id);
      }
      
      res.json({ message: 'Review deleted' });
    } catch (err) { console.error(err); res.status(500).json({ error: 'Internal server error' }); }
  });

  return router;
}

module.exports = reviewRoutes;
