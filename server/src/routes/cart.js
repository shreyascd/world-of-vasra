const express = require('express');
const { authMiddleware } = require('../middleware/auth');

function cartRoutes(db) {
  const router = express.Router();

  // GET /api/cart
  router.get('/', authMiddleware, (req, res) => {
    try {
      const items = db.prepare(`
        SELECT c.*, p.title, p.slug, p.base_price, p.sale_price, p.image_url 
        FROM cart_items c 
        JOIN products p ON c.product_id = p.id 
        WHERE c.user_id = ?
      `).all(req.user.id);
      
      const parsedItems = items.map(item => ({
        ...item,
        price: item.sale_price || item.base_price
      }));

      res.json({ cart: parsedItems });
    } catch (err) {
      console.error(err); res.status(500).json({ error: 'Internal server error' });
    }
  });

  // POST /api/cart — Add or update item
  router.post('/', authMiddleware, (req, res) => {
    try {
      const { product_id, size, color, quantity } = req.body;
      if (!product_id || !quantity) return res.status(400).json({ error: 'Product and quantity required' });

      // Check if product exists
      const product = db.prepare('SELECT id FROM products WHERE id = ?').get(product_id);
      if (!product) return res.status(404).json({ error: 'Product not found' });

      // Check if item already in cart
      const existing = db.prepare(`
        SELECT id, quantity FROM cart_items 
        WHERE user_id = ? AND product_id = ? AND size = ? AND color = ?
      `).get(req.user.id, product_id, size || '', color || '');

      if (existing) {
        db.prepare('UPDATE cart_items SET quantity = quantity + ? WHERE id = ?')
          .run(quantity, existing.id);
      } else {
        db.prepare(`
          INSERT INTO cart_items (user_id, product_id, size, color, quantity)
          VALUES (?, ?, ?, ?, ?)
        `).run(req.user.id, product_id, size || '', color || '', quantity);
      }

      res.status(201).json({ message: 'Cart updated' });
    } catch (err) {
      console.error(err); res.status(500).json({ error: 'Internal server error' });
    }
  });

  // PUT /api/cart/:id — Update quantity
  router.put('/:id', authMiddleware, (req, res) => {
    try {
      const { quantity } = req.body;
      if (!quantity) return res.status(400).json({ error: 'Quantity required' });
      db.prepare('UPDATE cart_items SET quantity = ? WHERE id = ? AND user_id = ?')
        .run(quantity, req.params.id, req.user.id);
      res.json({ message: 'Quantity updated' });
    } catch (err) {
      console.error(err); res.status(500).json({ error: 'Internal server error' });
    }
  });

  // DELETE /api/cart/:id — Remove item
  router.delete('/:id', authMiddleware, (req, res) => {
    try {
      db.prepare('DELETE FROM cart_items WHERE id = ? AND user_id = ?')
        .run(req.params.id, req.user.id);
      res.json({ message: 'Item removed from cart' });
    } catch (err) {
      console.error(err); res.status(500).json({ error: 'Internal server error' });
    }
  });

  // DELETE /api/cart — Clear cart
  router.delete('/', authMiddleware, (req, res) => {
    try {
      db.prepare('DELETE FROM cart_items WHERE user_id = ?').run(req.user.id);
      res.json({ message: 'Cart cleared' });
    } catch (err) {
      console.error(err); res.status(500).json({ error: 'Internal server error' });
    }
  });

  return router;
}

module.exports = cartRoutes;
