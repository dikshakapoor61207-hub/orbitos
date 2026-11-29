const express = require('express');
const db = require('../db');
const { authenticateToken } = require('../middleware/auth');

const router = express.Router();
router.use(authenticateToken);

// get user goals
router.get('/', (req, res) => {
  db.all(
    'SELECT * FROM tasks_goals WHERE user_id = ? ORDER BY is_completed ASC, id DESC',
    [req.user.id],
    (err, rows) => {
      if (err) return res.status(500).json({ error: err.message });
      res.json(rows);
    }
  );
});

// add new goal
router.post('/', (req, res) => {
  const title = (req.body.title || '').trim();
  const target = Math.max(1, parseInt(req.body.target_count, 10) || 1);
  if (!title) {
    return res.status(400).json({ error: 'Goal title is required' });
  }
  const dateStr = req.body.due_date || new Date().toISOString().split('T')[0];

  db.run(
    `INSERT INTO tasks_goals (user_id, title, target_count, completed_count, due_date, is_completed)
     VALUES (?, ?, ?, 0, ?, 0)`,
    [req.user.id, title, target, dateStr],
    function (err) {
      if (err) return res.status(500).json({ error: err.message });
      res.status(201).json({
        id: this.lastID,
        user_id: req.user.id,
        title,
        target_count: target,
        completed_count: 0,
        due_date: dateStr,
        is_completed: 0
      });
    }
  );
});

// update goal progress
router.put('/:id/progress', (req, res) => {
  const step = parseInt(req.body.delta, 10) || 1;

  db.get(
    'SELECT * FROM tasks_goals WHERE id = ? AND user_id = ?',
    [req.params.id, req.user.id],
    (err, task) => {
      if (err) return res.status(500).json({ error: err.message });
      if (!task) return res.status(404).json({ error: 'Goal not found' });

      const nextCount = Math.max(0, Math.min(task.target_count, task.completed_count + step));
      const isCompleted = nextCount >= task.target_count ? 1 : 0;

      db.run(
        'UPDATE tasks_goals SET completed_count = ?, is_completed = ? WHERE id = ? AND user_id = ?',
        [nextCount, isCompleted, req.params.id, req.user.id],
        function (updateErr) {
          if (updateErr) return res.status(500).json({ error: updateErr.message });
          res.json({ ...task, completed_count: nextCount, is_completed: isCompleted });
        }
      );
    }
  );
});

// delete goal
router.delete('/:id', (req, res) => {
  db.run(
    'DELETE FROM tasks_goals WHERE id = ? AND user_id = ?',
    [req.params.id, req.user.id],
    function (err) {
      if (err) return res.status(500).json({ error: err.message });
      if (this.changes === 0) return res.status(404).json({ error: 'Goal not found' });
      res.json({ success: true });
    }
  );
});

module.exports = router;
