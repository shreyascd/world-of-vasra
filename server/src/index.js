require('dotenv').config();
if (!process.env.JWT_SECRET) {
  console.error('CRITICAL ERROR: JWT_SECRET environment variable is not defined!');
  process.exit(1);
}
const express = require('express');
const path = require('path');
const cors = require('cors');
const { initDB } = require('./config/database');

const authRoutes = require('./routes/auth');
const productRoutes = require('./routes/products');
const orderRoutes = require('./routes/orders');
const categoryRoutes = require('./routes/categories');
const adminRoutes = require('./routes/admin');
const couponRoutes = require('./routes/coupons');
const wishlistRoutes = require('./routes/wishlists');
const reviewRoutes = require('./routes/reviews');
const uploadRoutes = require('./routes/upload');
const cartRoutes = require('./routes/cart');
const contactRoutes = require('./routes/contact');
const rateLimit = require('express-rate-limit');

const app = express();
const PORT = process.env.PORT || 3001;

// ─── Middleware ───
app.use(cors({
  origin: process.env.CORS_ORIGIN || 'http://localhost:5173',
  credentials: true
}));
app.use(express.json({ limit: '10mb' }));

// ─── CSRF Protection Middleware ───
app.use((req, res, next) => {
  if (['POST', 'PUT', 'DELETE', 'PATCH'].includes(req.method)) {
    const origin = req.headers.origin;
    const referer = req.headers.referer;
    const allowedOrigin = process.env.CORS_ORIGIN || 'http://localhost:5173';

    if (origin && origin !== allowedOrigin) {
      return res.status(403).json({ error: 'CSRF Protection: Request origin not allowed' });
    }
    if (!origin && referer) {
      try {
        const refUrl = new URL(referer);
        if (refUrl.origin !== allowedOrigin) {
          return res.status(403).json({ error: 'CSRF Protection: Request referer not allowed' });
        }
      } catch {
        return res.status(403).json({ error: 'CSRF Protection: Invalid referer header' });
      }
    }
  }
  next();
});

// ─── Request logging ───
app.use((req, res, next) => {
  const start = Date.now();
  res.on('finish', () => {
    const ms = Date.now() - start;
    console.log(`${req.method} ${req.path} ${res.statusCode} ${ms}ms`);
  });
  next();
});

// ─── Serve Static Frontend (Production Hoisting) ───
const distPath = path.join(__dirname, '../../dist');
app.use(express.static(distPath));

// ─── Database & Routes Initialization ───
initDB().then(db => {
  // ─── Rate Limiters ───
  const authLimiter = rateLimit({
    windowMs: 15 * 60 * 1000, // 15 minutes
    max: 20,
    message: 'Too many requests from this IP, please try again later'
  });
  const apiLimiter = rateLimit({
    windowMs: 15 * 60 * 1000, // 15 minutes
    max: 100,
    message: 'Too many API requests, please try again later'
  });

  // Apply limiters
  app.use('/api/auth', authLimiter, authRoutes(db));
  app.use('/api', apiLimiter);

  // ─── API Routes ───
  app.use('/api/products', productRoutes(db));
  app.use('/api/orders', orderRoutes(db));
  app.use('/api/categories', categoryRoutes(db));
  app.use('/api/admin', adminRoutes(db));
  app.use('/api/coupons', couponRoutes(db));
  app.use('/api/wishlists', wishlistRoutes(db));
  app.use('/api/reviews', reviewRoutes(db));
  app.use('/api/upload', uploadRoutes());
  app.use('/api/cart', cartRoutes(db));
  app.use('/api/contact', contactRoutes(db));

  // ─── Settings Routes ───
  app.get('/api/settings', (req, res) => {
    try {
      const rows = db.prepare('SELECT * FROM settings').all();
      const settings = {};
      rows.forEach(r => {
        try {
          settings[r.key] = JSON.parse(r.value);
        } catch {
          settings[r.key] = r.value;
        }
      });
      res.json(settings);
    } catch (err) {
      res.status(500).json({ error: err.message });
    }
  });

  app.put('/api/settings', (req, res) => {
    try {
      const stmt = db.prepare('INSERT OR REPLACE INTO settings (key, value) VALUES (?, ?)');
      for (const [key, val] of Object.entries(req.body)) {
        stmt.run(key, JSON.stringify(val));
      }
      res.json({ message: 'Settings updated' });
    } catch (err) {
      res.status(500).json({ error: err.message });
    }
  });

  // ─── Newsletter Route ───
  app.post('/api/newsletter/subscribe', (req, res) => {
    try {
      const { email } = req.body;
      if (!email) return res.status(400).json({ error: 'Email is required' });

      // Save email
      db.prepare('INSERT OR IGNORE INTO subscribers (email) VALUES (?)').run(email);
      res.status(201).json({ message: 'Subscribed successfully' });
    } catch (err) {
      res.status(500).json({ error: err.message });
    }
  });

  // ─── Serve static uploads ───
  app.use('/uploads', express.static(path.join(__dirname, '../uploads')));

  // ─── Health check ───
  app.get('/api/health', (req, res) => {
    res.json({
      status: 'ok',
      name: 'World of Vasra API',
      version: '1.0.0',
      timestamp: new Date().toISOString()
    });
  });

  // ─── 404 handler ───
  app.use('/api/*', (req, res) => {
    res.status(404).json({ error: 'Endpoint not found' });
  });

  // Handle SPA routing by serving index.html for all other non-API routes
  app.get('*', (req, res) => {
    res.sendFile(path.join(distPath, 'index.html'));
  });

  // ─── Start ───
  app.listen(PORT, () => {
    console.log(`
╔══════════════════════════════════════════╗
║   🏪 World of Vasra — API Server        ║
║   📡 Running on http://localhost:${PORT}    ║
║   📦 Database: SQLite (vasra.db)         ║
╚══════════════════════════════════════════╝
    `);
  });
}).catch(err => {
  console.error('❌ Failed to initialize database:', err);
  process.exit(1);
});

// ─── Error handler ───
app.use((err, req, res, next) => {
  console.error('❌ Server error:', err);
  res.status(500).json({ error: 'Internal server error' });
});
