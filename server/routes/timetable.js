const express = require('express');
const db = require('../db');
const { authenticateToken } = require('../middleware/auth');

const router = express.Router();
router.use(authenticateToken);

// get user timetable
router.get('/', (req, res) => {
  db.all(
    'SELECT * FROM timetable_slots WHERE user_id = ? ORDER BY start_time ASC',
    [req.user.id],
    (err, rows) => {
      if (err) return res.status(500).json({ error: err.message });
      res.json(rows);
    }
  );
});

// add new timetable slot
router.post('/', (req, res) => {
  const { day_of_week, start_time, end_time, category } = req.body;
  const title = (req.body.title || '').trim();

  if (!day_of_week || !start_time || !end_time || !title) {
    return res.status(400).json({ error: 'All fields are required' });
  }
  if (start_time >= end_time) {
    return res.status(400).json({ error: 'End time must be after start time' });
  }

  // prevent duplicate slot at exact same day and start time
  db.get(
    'SELECT id FROM timetable_slots WHERE user_id = ? AND day_of_week = ? AND start_time = ?',
    [req.user.id, day_of_week, start_time],
    (checkErr, existing) => {
      if (checkErr) return res.status(500).json({ error: checkErr.message });
      if (existing) {
        return res.status(409).json({ error: 'A slot already exists at this day and start time' });
      }

      db.run(
        `INSERT INTO timetable_slots (user_id, day_of_week, start_time, end_time, title, category)
         VALUES (?, ?, ?, ?, ?, ?)`,
        [req.user.id, day_of_week, start_time, end_time, title, category || 'Study'],
        function (err) {
          if (err) return res.status(500).json({ error: err.message });
          res.status(201).json({
            id: this.lastID,
            user_id: req.user.id,
            day_of_week,
            start_time,
            end_time,
            title,
            category: category || 'Study'
          });
        }
      );
    }
  );
});

// delete timetable slot
router.delete('/:id', (req, res) => {
  db.run(
    'DELETE FROM timetable_slots WHERE id = ? AND user_id = ?',
    [req.params.id, req.user.id],
    function (err) {
      if (err) return res.status(500).json({ error: err.message });
      if (this.changes === 0) return res.status(404).json({ error: 'Slot not found' });
      res.json({ success: true });
    }
  );
});

module.exports = router;
