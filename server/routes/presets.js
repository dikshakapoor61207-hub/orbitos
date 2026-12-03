const express = require('express');
const db = require('../db');
const { STARTER_PRESETS } = require('../data/presets');
const { authenticateToken } = require('../middleware/auth');

const router = express.Router();

router.get('/', authenticateToken, (req, res) => {
  db.all(
    'SELECT * FROM custom_presets WHERE user_id = ? ORDER BY id DESC',
    [req.user.id],
    (err, customRows) => {
      if (err) return res.status(500).json({ error: err.message });
      const customPresets = customRows.map((row) => ({
        id: `custom-${row.id}`,
        dbId: row.id,
        name: row.name,
        badge: 'Custom',
        tagline: row.tagline || 'Custom saved routine',
        slots: JSON.parse(row.slots_json || '[]'),
        goals: JSON.parse(row.goals_json || '[]'),
      }));
      res.json({ starterPresets: STARTER_PRESETS, customPresets });
    }
  );
});

router.post('/apply', authenticateToken, (req, res) => {
  const { presetId } = req.body;
  if (!presetId) return res.status(400).json({ error: 'presetId is required' });

  const applyData = (slots, goals, presetName) => {
    db.serialize(() => {
      db.run('DELETE FROM timetable_slots WHERE user_id = ?', [req.user.id]);
      db.run('DELETE FROM tasks_goals WHERE user_id = ?', [req.user.id]);

      const slotStmt = db.prepare(
        'INSERT INTO timetable_slots (user_id, day_of_week, start_time, end_time, title, category) VALUES (?, ?, ?, ?, ?, ?)'
      );
      slots.forEach((s) => {
        slotStmt.run(req.user.id, s.day_of_week, s.start_time, s.end_time, s.title, s.category || 'Study');
      });
      slotStmt.finalize();

      const goalStmt = db.prepare(
        'INSERT INTO tasks_goals (user_id, title, target_count, completed_count, is_completed) VALUES (?, ?, ?, 0, 0)'
      );
      goals.forEach((g) => {
        goalStmt.run(req.user.id, g.title, g.target_count || 1);
      });
      goalStmt.finalize();

      db.run('UPDATE users SET active_preset = ? WHERE id = ?', [presetName, req.user.id], () => {
        res.json({ applied: true, active_preset: presetName });
      });
    });
  };

  if (String(presetId).startsWith('custom-')) {
    const dbId = String(presetId).replace('custom-', '');
    db.get('SELECT * FROM custom_presets WHERE id = ? AND user_id = ?', [dbId, req.user.id], (err, row) => {
      if (err || !row) return res.status(404).json({ error: 'Custom preset not found' });
      applyData(JSON.parse(row.slots_json), JSON.parse(row.goals_json), row.name);
    });
  } else {
    const starter = STARTER_PRESETS.find((p) => p.id === presetId);
    if (!starter) return res.status(404).json({ error: 'Preset not found' });
    applyData(starter.slots, starter.goals, starter.name);
  }
});

router.post('/save-current', authenticateToken, (req, res) => {
  const { name, tagline } = req.body;
  if (!name || !name.trim()) {
    return res.status(400).json({ error: 'Preset name is required' });
  }

  db.all('SELECT day_of_week, start_time, end_time, title, category FROM timetable_slots WHERE user_id = ?', [req.user.id], (err, slots) => {
    if (err) return res.status(500).json({ error: err.message });
    db.all('SELECT title, target_count FROM tasks_goals WHERE user_id = ?', [req.user.id], (gErr, goals) => {
      if (gErr) return res.status(500).json({ error: gErr.message });

      db.run(
        'INSERT INTO custom_presets (user_id, name, tagline, slots_json, goals_json) VALUES (?, ?, ?, ?, ?)',
        [req.user.id, name.trim(), (tagline || '').trim(), JSON.stringify(slots), JSON.stringify(goals)],
        function (insErr) {
          if (insErr) return res.status(500).json({ error: insErr.message });
          res.status(201).json({ id: `custom-${this.lastID}`, name: name.trim() });
        }
      );
    });
  });
});

router.post('/focus-log', authenticateToken, (req, res) => {
  const mins = Math.max(1, parseInt(req.body.minutes, 10) || 25);
  db.run(
    'UPDATE users SET focus_minutes_today = focus_minutes_today + ? WHERE id = ?',
    [mins, req.user.id],
    function (err) {
      if (err) return res.status(500).json({ error: err.message });
      db.get('SELECT focus_minutes_today FROM users WHERE id = ?', [req.user.id], (gErr, row) => {
        res.json({ focus_minutes_today: row ? row.focus_minutes_today : mins });
      });
    }
  );
});

module.exports = router;
