const express = require('express');
const { authMiddleware, adminMiddleware } = require('../middleware/auth');

function orderRoutes(db) {
  const router = express.Router();

  // POST /api/orders — create order (auth required)
    router.post('/', authMiddleware, (req, res) => {
    try {
      const { items, address, couponCode } = req.body;
      if (!items || !items.length) return res.status(400).json({ error: 'Cart is empty' });
      // Provide a fallback dummy address for UI‑less checkout
      const dummyAddress = { name: 'Customer', line1: 'Digital Delivery', city: 'Online', state: 'ON', pin: '000000', phone: '0000000000' };
      const finalAddress = address || dummyAddress;

      // Calculate totals server-side (never trust client amounts)
      let subtotal = 0;
      for (const item of items) {
        const product = db.prepare('SELECT * FROM products WHERE id = ?').get(item.productId);
        if (!product) return res.status(400).json({ error: `Product ${item.productId} not found` });
        if (product.stock < item.qty) return res.status(400).json({ error: `${product.title} has insufficient stock` });
        const price = product.sale_price || product.base_price;
        subtotal += price * item.qty;
      }

      // Calculate discount
      let discount = 0;
      if (couponCode) {
        const coupon = db.prepare('SELECT * FROM coupons WHERE code = ? AND is_active = 1').get(couponCode.toUpperCase());
        if (coupon) {
          if (!coupon.min_order || subtotal >= coupon.min_order) {
            if (coupon.discount_type === 'percentage') {
              discount = (subtotal * coupon.value) / 100;
            } else if (coupon.discount_type === 'flat') {
              discount = coupon.value;
            }
            if (coupon.max_discount && discount > coupon.max_discount) {
              discount = coupon.max_discount;
            }
            discount = Math.min(discount, subtotal);
            // Increment coupon usage
            db.prepare('UPDATE coupons SET used_count = used_count + 1 WHERE id = ?').run(coupon.id);
          }
        }
      }

      const discountedSubtotal = subtotal - discount;
      const shippingFee = 0;

      // Get settings for tax rate
      let taxRate = 18;
      const taxSetting = db.prepare('SELECT value FROM settings WHERE key = "taxRate"').get();
      if (taxSetting) {
        try {
          taxRate = JSON.parse(taxSetting.value);
        } catch {
          taxRate = Number(taxSetting.value) || 18;
        }
      }

      const tax = Math.round(discountedSubtotal * (taxRate / 100) * 100) / 100;
      const total = Math.round((discountedSubtotal + tax) * 100) / 100;
      const orderId = `ORD-2026-${String(Date.now()).slice(-6)}`;

      // Insert order
      db.prepare(`
        INSERT INTO orders (id, user_id, status, subtotal, discount, coupon_code, shipping_fee, tax, total,
                  shipping_name, shipping_line1, shipping_city, shipping_state, shipping_pin, shipping_phone)
        VALUES (?, ?, 'confirmed', ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
      `).run(
        orderId, req.user.id, subtotal, discount, couponCode || null, shippingFee, tax, total,
        'Customer', 'N/A', 'N/A', 'N/A', 'N/A', 'N/A'
      );

      // Insert order items + decrement stock
      const insertItem = db.prepare(`
        INSERT INTO order_items (order_id, product_id, title, size, color, quantity, price, image_url)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?)
      `);
      const decrementStock = db.prepare('UPDATE products SET stock = stock - ? WHERE id = ?');

      for (const item of items) {
        const product = db.prepare('SELECT * FROM products WHERE id = ?').get(item.productId);
        const price = product.sale_price || product.base_price;
        insertItem.run(orderId, item.productId, item.title || product.title, item.size, item.color, item.qty, price, item.image || product.image_url);
        decrementStock.run(item.qty, item.productId);
      }

      res.status(201).json({ orderId, total, message: 'Order placed successfully' });
    } catch (err) {
      console.error(err); res.status(500).json({ error: 'Internal server error' });
    }
  });

  // GET /api/orders — user's orders
  router.get('/', authMiddleware, (req, res) => {
    try {
      const orders = db.prepare('SELECT * FROM orders WHERE user_id = ? ORDER BY created_at DESC').all(req.user.id);

      const ordersWithItems = orders.map(order => {
        const items = db.prepare('SELECT * FROM order_items WHERE order_id = ?').all(order.id);
        return { ...order, items };
      });

      res.json({ orders: ordersWithItems });
    } catch (err) {
      console.error(err); res.status(500).json({ error: 'Internal server error' });
    }
  });

  // ─── Admin Routes ───

  // GET /api/orders/admin/all — all orders
  router.get('/admin/all', authMiddleware, adminMiddleware, (req, res) => {
    try {
      const { status } = req.query;
      let sql = 'SELECT * FROM orders ORDER BY created_at DESC';
      const params = [];
      if (status) {
        sql = 'SELECT * FROM orders WHERE status = ? ORDER BY created_at DESC';
        params.push(status);
      }
      const orders = db.prepare(sql).all(...params);
      const ordersWithItems = orders.map(order => {
        const items = db.prepare('SELECT * FROM order_items WHERE order_id = ?').all(order.id);
        return { ...order, items };
      });
      res.json({ orders: ordersWithItems });
    } catch (err) {
      console.error(err); res.status(500).json({ error: 'Internal server error' });
    }
  });

  // GET /api/orders/:id
  router.get('/:id', authMiddleware, (req, res) => {
    try {
      const order = db.prepare('SELECT * FROM orders WHERE id = ? AND user_id = ?').get(req.params.id, req.user.id);
      if (!order) return res.status(404).json({ error: 'Order not found' });

      const items = db.prepare('SELECT * FROM order_items WHERE order_id = ?').all(order.id);
      res.json({ ...order, items });
    } catch (err) {
      console.error(err); res.status(500).json({ error: 'Internal server error' });
    }
  });

  // PUT /api/orders/admin/:id/status — update order status
  router.put('/admin/:id/status', authMiddleware, adminMiddleware, (req, res) => {
    try {
      const { status } = req.body;
      db.prepare('UPDATE orders SET status = ? WHERE id = ?').run(status, req.params.id);
      res.json({ message: 'Order status updated' });
    } catch (err) {
      console.error(err); res.status(500).json({ error: 'Internal server error' });
    }
  });

  // POST /api/orders/:id/return — request return
  router.post('/:id/return', authMiddleware, (req, res) => {
    try {
      db.prepare("UPDATE orders SET status = 'returned' WHERE id = ? AND user_id = ?")
        .run(req.params.id, req.user.id);
      res.json({ message: 'Return request submitted successfully' });
    } catch (err) {
      console.error(err); res.status(500).json({ error: 'Internal server error' });
    }
  });

  return router;
}

module.exports = orderRoutes;
