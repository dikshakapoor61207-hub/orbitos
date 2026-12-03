const express = require('express');
const db = require('../db');
const { authenticateToken } = require('../middleware/auth');

const router = express.Router();

router.get('/', authenticateToken, (req, res) => {
  db.all(
    'SELECT * FROM timetable_slots WHERE user_id = ? ORDER BY start_time ASC',
    [req.user.id],
    (err, rows) => {
      if (err) return res.status(500).json({ error: err.message });
      res.json(rows);
    }
  );
});

router.post('/', authenticateToken, (req, res) => {
  const { day_of_week, start_time, end_time, title, category } = req.body;
  if (!day_of_week || !start_time || !end_time || !title || !title.trim()) {
    return res.status(400).json({ error: 'All slot fields are required' });
  }
  if (end_time <= start_time) {
    return res.status(400).json({ error: 'End time must be after start time' });
  }

  db.get(
    'SELECT id FROM timetable_slots WHERE user_id = ? AND day_of_week = ? AND start_time = ?',
    [req.user.id, day_of_week, start_time],
    (err, existing) => {
      if (err) return res.status(500).json({ error: err.message });
      if (existing) {
        return res.status(409).json({ error: 'A slot already exists at this day and start time' });
      }

      db.run(
        'INSERT INTO timetable_slots (user_id, day_of_week, start_time, end_time, title, category) VALUES (?, ?, ?, ?, ?, ?)',
        [req.user.id, day_of_week, start_time, end_time, title.trim(), category || 'Study'],
        function (insErr) {
          if (insErr) return res.status(500).json({ error: insErr.message });
          res.status(201).json({
            id: this.lastID,
            user_id: req.user.id,
            day_of_week,
            start_time,
            end_time,
            title: title.trim(),
            category: category || 'Study',
          });
        }
      );
    }
  );
});

router.delete('/:id', authenticateToken, (req, res) => {
  db.run(
    'DELETE FROM timetable_slots WHERE id = ? AND user_id = ?',
    [req.params.id, req.user.id],
    function (err) {
      if (err) return res.status(500).json({ error: err.message });
      res.json({ deleted: this.changes > 0 });
    }
  );
});

module.exports = router;
