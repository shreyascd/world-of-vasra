const express = require('express');
const { authMiddleware, adminMiddleware } = require('../middleware/auth');

function couponRoutes(db) {
  const router = express.Router();

  // GET /api/coupons/validate?code=XYZ
  router.get('/validate', (req, res) => {
    try {
      const { code } = req.query;
      if (!code) return res.status(400).json({ error: 'Coupon code is required' });

      const coupon = db.prepare('SELECT * FROM coupons WHERE code = ? AND is_active = 1').get(code);

      if (!coupon) {
        return res.status(404).json({ error: 'Invalid or expired coupon' });
      }

      res.json({ coupon });
    } catch (err) {
      console.error(err); res.status(500).json({ error: 'Internal server error' });
    }
  });

  // ─── Admin Routes ───

  // GET /api/coupons/admin/all — list all coupons
  router.get('/admin/all', authMiddleware, adminMiddleware, (req, res) => {
    try {
      const coupons = db.prepare('SELECT * FROM coupons ORDER BY created_at DESC').all();
      res.json({ coupons });
    } catch (err) { console.error(err); res.status(500).json({ error: 'Internal server error' }); }
  });

  // POST /api/coupons — create coupon
  router.post('/', authMiddleware, adminMiddleware, (req, res) => {
    try {
      const { code, discount_type, value, min_order, max_discount, usage_limit, expires_at } = req.body;
      if (!code || !discount_type || !value) return res.status(400).json({ error: 'Code, type, and value are required' });

      db.prepare(`INSERT INTO coupons (code, discount_type, value, min_order, max_discount, usage_limit, expires_at)
        VALUES (?, ?, ?, ?, ?, ?, ?)`).run(
        code.toUpperCase(), discount_type, value, min_order || 0, max_discount || null, usage_limit || null, expires_at || null
      );
      res.status(201).json({ message: 'Coupon created' });
    } catch (err) {
      if (err.message.includes('UNIQUE')) return res.status(409).json({ error: 'Coupon code already exists' });
      console.error(err); res.status(500).json({ error: 'Internal server error' });
    }
  });

  // PUT /api/coupons/:id — update coupon
  router.put('/:id', authMiddleware, adminMiddleware, (req, res) => {
    try {
      const { is_active, value, min_order, max_discount, usage_limit, expires_at, discount_type, code } = req.body;
      const updates = [];
      const params = [];

      if (is_active !== undefined) { updates.push('is_active = ?'); params.push(is_active); }
      if (value !== undefined) { updates.push('value = ?'); params.push(value); }
      if (min_order !== undefined) { updates.push('min_order = ?'); params.push(min_order); }
      if (max_discount !== undefined) { updates.push('max_discount = ?'); params.push(max_discount); }
      if (usage_limit !== undefined) { updates.push('usage_limit = ?'); params.push(usage_limit); }
      if (expires_at !== undefined) { updates.push('expires_at = ?'); params.push(expires_at); }
      if (discount_type !== undefined) { updates.push('discount_type = ?'); params.push(discount_type); }
      if (code !== undefined) { updates.push('code = ?'); params.push(code.toUpperCase()); }

      if (updates.length === 0) return res.status(400).json({ error: 'No fields to update' });
      params.push(req.params.id);
      db.prepare(`UPDATE coupons SET ${updates.join(', ')} WHERE id = ?`).run(...params);
      res.json({ message: 'Coupon updated' });
    } catch (err) { console.error(err); res.status(500).json({ error: 'Internal server error' }); }
  });

  // DELETE /api/coupons/:id
  router.delete('/:id', authMiddleware, adminMiddleware, (req, res) => {
    try {
      db.prepare('DELETE FROM coupons WHERE id = ?').run(req.params.id);
      res.json({ message: 'Coupon deleted' });
    } catch (err) { console.error(err); res.status(500).json({ error: 'Internal server error' }); }
  });

  return router;
}

module.exports = couponRoutes;
