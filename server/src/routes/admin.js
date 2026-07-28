const express = require('express');
const { authMiddleware, adminMiddleware } = require('../middleware/auth');

function adminRoutes(db) {
  const router = express.Router();

  // GET /api/admin/dashboard
  router.get('/dashboard', authMiddleware, adminMiddleware, (req, res) => {
    try {
      const totalProducts = db.prepare('SELECT COUNT(*) as c FROM products').get().c;
      const totalOrders = db.prepare('SELECT COUNT(*) as c FROM orders').get().c;
      const pendingOrders = db.prepare("SELECT COUNT(*) as c FROM orders WHERE status = 'pending'").get().c;
      const totalRevenue = db.prepare("SELECT COALESCE(SUM(total), 0) as r FROM orders WHERE status != 'cancelled'").get().r;
      const totalCustomers = db.prepare("SELECT COUNT(*) as c FROM users WHERE role = 'customer'").get().c;
      const lowStockProducts = db.prepare('SELECT COUNT(*) as c FROM products WHERE stock <= 5 AND is_published = 1').get().c;

      // Recent orders
      const recentOrders = db.prepare('SELECT * FROM orders ORDER BY created_at DESC LIMIT 5').all();

      // Top products (by stock sold - approximation)
      const topProducts = db.prepare(`
        SELECT p.id, p.title, p.stock, p.base_price, p.sale_price, p.image_url,
          COALESCE(SUM(oi.quantity), 0) as units_sold
        FROM products p
        LEFT JOIN order_items oi ON oi.product_id = p.id
        GROUP BY p.id
        ORDER BY units_sold DESC
        LIMIT 5
      `).all();

      res.json({
        stats: { totalProducts, totalOrders, pendingOrders, totalRevenue, totalCustomers, lowStockProducts },
        recentOrders,
        topProducts
      });
    } catch (err) {
      console.error(err); res.status(500).json({ error: 'Internal server error' });
    }
  });

  // GET /api/admin/customers
  router.get('/customers', authMiddleware, adminMiddleware, (req, res) => {
    try {
      const customers = db.prepare(`
        SELECT u.id, u.name, u.email, u.phone, u.role, u.created_at,
          COUNT(o.id) as order_count,
          COALESCE(SUM(CASE WHEN o.status != 'cancelled' THEN o.total ELSE 0 END), 0) as total_spent
        FROM users u
        LEFT JOIN orders o ON o.user_id = u.id
        GROUP BY u.id
        ORDER BY u.created_at DESC
      `).all();
      res.json({ customers });
    } catch (err) {
      console.error(err); res.status(500).json({ error: 'Internal server error' });
    }
  });

  return router;
}

module.exports = adminRoutes;
