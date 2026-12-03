const express = require('express');
const db = require('../db');
const { authenticateToken } = require('../middleware/auth');

const router = express.Router();

router.get('/', authenticateToken, (req, res) => {
  db.all(
    'SELECT * FROM tasks_goals WHERE user_id = ? ORDER BY id ASC',
    [req.user.id],
    (err, rows) => {
      if (err) return res.status(500).json({ error: err.message });
      res.json(rows);
    }
  );
});

router.post('/', authenticateToken, (req, res) => {
  const { title, target_count, due_date } = req.body;
  if (!title || !title.trim()) {
    return res.status(400).json({ error: 'Goal title is required' });
  }
  const target = Math.max(1, parseInt(target_count, 10) || 1);

  db.run(
    'INSERT INTO tasks_goals (user_id, title, target_count, completed_count, due_date, is_completed) VALUES (?, ?, ?, 0, ?, 0)',
    [req.user.id, title.trim(), target, due_date || null],
    function (err) {
      if (err) return res.status(500).json({ error: err.message });
      res.status(201).json({
        id: this.lastID,
        user_id: req.user.id,
        title: title.trim(),
        target_count: target,
        completed_count: 0,
        due_date: due_date || null,
        is_completed: 0,
      });
    }
  );
});

router.put('/:id/progress', authenticateToken, (req, res) => {
  const delta = parseInt(req.body.delta, 10) || 0;
  db.get(
    'SELECT * FROM tasks_goals WHERE id = ? AND user_id = ?',
    [req.params.id, req.user.id],
    (err, task) => {
      if (err) return res.status(500).json({ error: err.message });
      if (!task) return res.status(404).json({ error: 'Goal not found' });

      const nextCount = Math.min(task.target_count, Math.max(0, task.completed_count + delta));
      const completed = nextCount >= task.target_count ? 1 : 0;

      db.run(
        'UPDATE tasks_goals SET completed_count = ?, is_completed = ? WHERE id = ? AND user_id = ?',
        [nextCount, completed, req.params.id, req.user.id],
        function (updErr) {
          if (updErr) return res.status(500).json({ error: updErr.message });
          res.json({
            ...task,
            completed_count: nextCount,
            is_completed: completed,
          });
        }
      );
    }
  );
});

router.delete('/:id', authenticateToken, (req, res) => {
  db.run(
    'DELETE FROM tasks_goals WHERE id = ? AND user_id = ?',
    [req.params.id, req.user.id],
    function (err) {
      if (err) return res.status(500).json({ error: err.message });
      res.json({ deleted: this.changes > 0 });
    }
  );
});

module.exports = router;
