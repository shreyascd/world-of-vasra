const express = require('express');
const { authMiddleware, adminMiddleware } = require('../middleware/auth');

function contactRoutes(db) {
  const router = express.Router();

  // POST /api/contact
  router.post('/', (req, res) => {
    try {
      const { name, email, subject, message } = req.body;
      if (!name || !email || !message) {
        return res.status(400).json({ error: 'Name, email, and message are required' });
      }

      const result = db.prepare(`
        INSERT INTO contacts (name, email, subject, message)
        VALUES (?, ?, ?, ?)
      `).run(name, email, subject || '', message);

      res.status(201).json({ id: result.lastInsertRowid, message: 'Message sent successfully' });
    } catch (err) {
      console.error(err); res.status(500).json({ error: 'Internal server error' });
    }
  });

  // GET /api/contact/admin/all — admin only
  router.get('/admin/all', authMiddleware, adminMiddleware, (req, res) => {
    try {
      const contacts = db.prepare('SELECT * FROM contacts ORDER BY created_at DESC').all();
      res.json({ contacts });
    } catch (err) {
      console.error(err); res.status(500).json({ error: 'Internal server error' });
    }
  });

  // PUT /api/contact/admin/:id/status — admin only
  router.put('/admin/:id/status', authMiddleware, adminMiddleware, (req, res) => {
    try {
      const { status } = req.body; // e.g., 'read', 'resolved'
      db.prepare('UPDATE contacts SET status = ? WHERE id = ?').run(status, req.params.id);
      res.json({ message: 'Contact status updated' });
    } catch (err) {
      console.error(err); res.status(500).json({ error: 'Internal server error' });
    }
  });

  return router;
}

module.exports = contactRoutes;
