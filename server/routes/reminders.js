const express = require('express');
const db = require('../db');
const { authenticateToken } = require('../middleware/auth');

const router = express.Router();

router.get('/', authenticateToken, (req, res) => {
  db.all(
    'SELECT * FROM reminders WHERE user_id = ? ORDER BY remind_at ASC',
    [req.user.id],
    (err, rows) => {
      if (err) return res.status(500).json({ error: err.message });
      res.json(rows);
    }
  );
});

router.post('/', authenticateToken, (req, res) => {
  const { title, remind_at } = req.body;
  if (!title || !title.trim() || !remind_at) {
    return res.status(400).json({ error: 'Reminder title and time are required' });
  }

  db.run(
    'INSERT INTO reminders (user_id, title, remind_at, is_triggered) VALUES (?, ?, ?, 0)',
    [req.user.id, title.trim(), remind_at],
    function (err) {
      if (err) return res.status(500).json({ error: err.message });
      res.status(201).json({
        id: this.lastID,
        user_id: req.user.id,
        title: title.trim(),
        remind_at,
        is_triggered: 0,
      });
    }
  );
});

router.put('/:id/trigger', authenticateToken, (req, res) => {
  db.run(
    'UPDATE reminders SET is_triggered = 1 WHERE id = ? AND user_id = ?',
    [req.params.id, req.user.id],
    function (err) {
      if (err) return res.status(500).json({ error: err.message });
      res.json({ updated: this.changes > 0 });
    }
  );
});

router.delete('/:id', authenticateToken, (req, res) => {
  db.run(
    'DELETE FROM reminders WHERE id = ? AND user_id = ?',
    [req.params.id, req.user.id],
    function (err) {
      if (err) return res.status(500).json({ error: err.message });
      res.json({ deleted: this.changes > 0 });
    }
  );
});

module.exports = router;
