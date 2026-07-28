const express = require('express');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const { authMiddleware } = require('../middleware/auth');

function authRoutes(db) {
  const router = express.Router();

  // POST /api/auth/register
  router.post('/register', (req, res) => {
    try {
      const { name, email, password } = req.body;
      if (!name || !email || !password) {
        return res.status(400).json({ error: 'Name, email, and password are required' });
      }
      if (password.length < 6) {
        return res.status(400).json({ error: 'Password must be at least 6 characters' });
      }

      const existing = db.prepare('SELECT id FROM users WHERE email = ?').get(email);
      if (existing) {
        return res.status(409).json({ error: 'Email already registered' });
      }

      const hash = bcrypt.hashSync(password, 10);
      const result = db.prepare(
        'INSERT INTO users (name, email, password_hash, is_verified) VALUES (?, ?, ?, 1)'
      ).run(name, email, hash);

      const user = { id: result.lastInsertRowid, name, email, role: 'customer' };
      const token = jwt.sign(user, process.env.JWT_SECRET, { expiresIn: '7d' });

      res.status(201).json({ user, token });
    } catch (err) {
      console.error(err); res.status(500).json({ error: 'Internal server error' });
    }
  });

  // POST /api/auth/login
  router.post('/login', (req, res) => {
    try {
      const { email, password } = req.body;
      if (!email || !password) {
        return res.status(400).json({ error: 'Email and password are required' });
      }

      const user = db.prepare('SELECT * FROM users WHERE email = ?').get(email);
      if (!user) {
        return res.status(401).json({ error: 'Invalid credentials' });
      }

      const valid = bcrypt.compareSync(password, user.password_hash);
      if (!valid) {
        return res.status(401).json({ error: 'Invalid credentials' });
      }

      const payload = { id: user.id, name: user.name, email: user.email, role: user.role };
      const token = jwt.sign(payload, process.env.JWT_SECRET, { expiresIn: '7d' });

      res.json({ user: payload, token });
    } catch (err) {
      console.error(err); res.status(500).json({ error: 'Internal server error' });
    }
  });

  // GET /api/auth/me
  router.get('/me', authMiddleware, (req, res) => {
    try {
      const user = db.prepare('SELECT id, name, email, phone, role, created_at FROM users WHERE id = ?').get(req.user.id);
      if (!user) return res.status(404).json({ error: 'User not found' });
      res.json({ user });
    } catch (err) {
      console.error(err); res.status(500).json({ error: 'Internal server error' });
    }
  });

  // PUT /api/auth/profile
  router.put('/profile', authMiddleware, (req, res) => {
    try {
      const { name, phone, currentPassword, newPassword } = req.body;
      const user = db.prepare('SELECT * FROM users WHERE id = ?').get(req.user.id);
      if (!user) return res.status(404).json({ error: 'User not found' });

      if (currentPassword && newPassword) {
        const valid = bcrypt.compareSync(currentPassword, user.password_hash);
        if (!valid) return res.status(400).json({ error: 'Invalid current password' });
        if (newPassword.length < 6) return res.status(400).json({ error: 'Password must be at least 6 characters' });
        const hash = bcrypt.hashSync(newPassword, 10);
        db.prepare('UPDATE users SET password_hash = ? WHERE id = ?').run(hash, req.user.id);
        return res.json({ message: 'Password changed successfully' });
      }

      if (name || phone !== undefined) {
        db.prepare('UPDATE users SET name = COALESCE(?, name), phone = COALESCE(?, phone) WHERE id = ?')
          .run(name || null, phone !== undefined ? phone : null, req.user.id);
        const updatedUser = db.prepare('SELECT id, name, email, phone, role, created_at FROM users WHERE id = ?').get(req.user.id);
        return res.json({ user: updatedUser, message: 'Profile updated' });
      }

      res.status(400).json({ error: 'Nothing to update' });
    } catch (err) {
      console.error(err); res.status(500).json({ error: 'Internal server error' });
    }
  });

  // POST /api/auth/forgot-password
  router.post('/forgot-password', (req, res) => {
    try {
      const { email } = req.body;
      const user = db.prepare('SELECT id FROM users WHERE email = ?').get(email);
      if (!user) return res.status(404).json({ error: 'Email not registered' });

      const resetToken = Math.random().toString(36).substring(2, 15) + Math.random().toString(36).substring(2, 15);
      const expiry = new Date(Date.now() + 3600000).toISOString(); // 1 hour

      db.prepare('UPDATE users SET reset_token = ?, reset_token_expiry = ? WHERE id = ?')
        .run(resetToken, expiry, user.id);

      res.json({ message: 'Password reset link generated', token: resetToken });
    } catch (err) {
      console.error(err); res.status(500).json({ error: 'Internal server error' });
    }
  });

  // POST /api/auth/reset-password
  router.post('/reset-password', (req, res) => {
    try {
      const { token, password } = req.body;
      if (!password || password.length < 6) return res.status(400).json({ error: 'Password must be at least 6 characters' });

      const user = db.prepare('SELECT id, reset_token_expiry FROM users WHERE reset_token = ?').get(token);
      if (!user) return res.status(400).json({ error: 'Invalid or expired token' });

      if (new Date(user.reset_token_expiry) < new Date()) {
        return res.status(400).json({ error: 'Token has expired' });
      }

      const hash = bcrypt.hashSync(password, 10);
      db.prepare('UPDATE users SET password_hash = ?, reset_token = NULL, reset_token_expiry = NULL WHERE id = ?')
        .run(hash, user.id);

      res.json({ message: 'Password has been reset' });
    } catch (err) {
      console.error(err); res.status(500).json({ error: 'Internal server error' });
    }
  });

  // POST /api/auth/request-otp
  router.post('/request-otp', (req, res) => {
    try {
      const { email } = req.body;
      if (!email) return res.status(400).json({ error: 'Email is required' });

      const otp = Math.floor(100000 + Math.random() * 900000).toString();
      const expiresAt = new Date(Date.now() + 10 * 60 * 1000).toISOString(); // 10 mins

      db.prepare('INSERT OR REPLACE INTO otps (email, otp, expires_at) VALUES (?, ?, ?)')
        .run(email, otp, expiresAt);

      console.log(`[OTP] Sent OTP ${otp} to ${email}`);
      res.json({ message: 'OTP sent' });
    } catch (err) {
      console.error(err); res.status(500).json({ error: 'Internal server error' });
    }
  });

  // POST /api/auth/verify-otp
  router.post('/verify-otp', (req, res) => {
    try {
      const { email, otp } = req.body;
      if (!email || !otp) return res.status(400).json({ error: 'Email and OTP are required' });

      const record = db.prepare('SELECT * FROM otps WHERE email = ?').get(email);
      if (!record || record.otp !== otp) {
        return res.status(400).json({ error: 'Invalid OTP' });
      }

      if (new Date(record.expires_at) < new Date()) {
        return res.status(400).json({ error: 'OTP has expired' });
      }

      // Clear OTP
      db.prepare('DELETE FROM otps WHERE email = ?').run(email);

      // Check user
      let user = db.prepare('SELECT id, name, email, phone, role FROM users WHERE email = ?').get(email);
      if (!user) {
        const name = email.split('@')[0];
        const dummyPasswordHash = bcrypt.hashSync(Math.random().toString(36), 10);
        const result = db.prepare(
          'INSERT INTO users (name, email, password_hash, is_verified) VALUES (?, ?, ?, 1)'
        ).run(name, email, dummyPasswordHash);
        user = { id: result.lastInsertRowid, name, email, phone: '', role: 'customer' };
      }

      const token = jwt.sign(user, process.env.JWT_SECRET, { expiresIn: '7d' });
      res.json({ user, token });
    } catch (err) {
      console.error(err); res.status(500).json({ error: 'Internal server error' });
    }
  });

  return router;
}

module.exports = authRoutes;
