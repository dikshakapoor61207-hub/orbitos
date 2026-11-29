const express = require('express');
const db = require('../db');
const { authenticateToken } = require('../middleware/auth');

const router = express.Router();
router.use(authenticateToken);

// get user reminders
router.get('/', (req, res) => {
  db.all(
    'SELECT * FROM reminders WHERE user_id = ? ORDER BY remind_at ASC',
    [req.user.id],
    (err, rows) => {
      if (err) return res.status(500).json({ error: err.message });
      res.json(rows);
    }
  );
});

// add new reminder
router.post('/', (req, res) => {
  const title = (req.body.title || '').trim();
  const remind_at = (req.body.remind_at || '').trim();

  if (!title || !remind_at) {
    return res.status(400).json({ error: 'Reminder text and time are required' });
  }

  db.run(
    'INSERT INTO reminders (user_id, title, remind_at, is_triggered) VALUES (?, ?, ?, 0)',
    [req.user.id, title, remind_at],
    function (err) {
      if (err) return res.status(500).json({ error: err.message });
      res.status(201).json({
        id: this.lastID,
        user_id: req.user.id,
        title,
        remind_at,
        is_triggered: 0
      });
    }
  );
});

// mark reminder as triggered
router.put('/:id/trigger', (req, res) => {
  db.run(
    'UPDATE reminders SET is_triggered = 1 WHERE id = ? AND user_id = ?',
    [req.params.id, req.user.id],
    function (err) {
      if (err) return res.status(500).json({ error: err.message });
      if (this.changes === 0) return res.status(404).json({ error: 'Reminder not found' });
      res.json({ success: true });
    }
  );
});

// delete reminder
router.delete('/:id', (req, res) => {
  db.run(
    'DELETE FROM reminders WHERE id = ? AND user_id = ?',
    [req.params.id, req.user.id],
    function (err) {
      if (err) return res.status(500).json({ error: err.message });
      if (this.changes === 0) return res.status(404).json({ error: 'Reminder not found' });
      res.json({ success: true });
    }
  );
});

module.exports = router;
