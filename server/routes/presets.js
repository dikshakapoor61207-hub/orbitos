const express = require('express');
const db = require('../db');
const { authenticateToken } = require('../middleware/auth');
const { STARTER_PRESETS } = require('../data/presets');

const router = express.Router();

// public starter presets list for signup
router.get('/public', (req, res) => {
  const list = STARTER_PRESETS.map(({ id, name, tagline, badge, color }) => ({
    id, name, tagline, badge, color
  }));
  res.json(list);
});

router.use(authenticateToken);

// get starter + custom presets
router.get('/', (req, res) => {
  db.all(
    'SELECT * FROM custom_presets WHERE user_id = ? ORDER BY id DESC',
    [req.user.id],
    (err, rows) => {
      if (err) return res.status(500).json({ error: err.message });
      const custom = rows.map((r) => ({
        id: `custom-${r.id}`,
        dbId: r.id,
        name: r.name,
        tagline: r.tagline || 'Custom routine',
        badge: 'Custom',
        color: '#0284c7',
        isCustom: true,
        slots: JSON.parse(r.slots_json || '[]'),
        goals: JSON.parse(r.goals_json || '[]')
      }));
      res.json({ starter: STARTER_PRESETS, custom });
    }
  );
});

// apply a preset to user account
router.post('/apply', (req, res) => {
  const { presetId } = req.body;
  const userId = req.user.id;
  const today = new Date().toISOString().split('T')[0];

  const applyData = (nameKey, slots, goals) => {
    db.serialize(() => {
      db.run('DELETE FROM timetable_slots WHERE user_id = ?', [userId]);
      db.run('DELETE FROM tasks_goals WHERE user_id = ?', [userId]);

      const slotStmt = db.prepare(
        'INSERT INTO timetable_slots (user_id, day_of_week, start_time, end_time, title, category) VALUES (?, ?, ?, ?, ?, ?)'
      );
      slots.forEach((s) => {
        slotStmt.run([userId, s.day_of_week, s.start_time, s.end_time, s.title, s.category]);
      });
      slotStmt.finalize();

      const goalStmt = db.prepare(
        'INSERT INTO tasks_goals (user_id, title, target_count, completed_count, due_date, is_completed) VALUES (?, ?, ?, 0, ?, 0)'
      );
      goals.forEach((g) => {
        goalStmt.run([userId, g.title, g.target_count || 1, today]);
      });
      goalStmt.finalize();

      db.run('UPDATE users SET active_preset = ? WHERE id = ?', [nameKey, userId], (err) => {
        if (err) return res.status(500).json({ error: err.message });
        res.json({ success: true, active_preset: nameKey });
      });
    });
  };

  if (presetId && presetId.startsWith('custom-')) {
    const dbId = parseInt(presetId.replace('custom-', ''), 10);
    db.get('SELECT * FROM custom_presets WHERE id = ? AND user_id = ?', [dbId, userId], (err, row) => {
      if (err || !row) return res.status(404).json({ error: 'Preset not found' });
      applyData(row.name, JSON.parse(row.slots_json || '[]'), JSON.parse(row.goals_json || '[]'));
    });
  } else {
    const starter = STARTER_PRESETS.find((p) => p.id === presetId);
    if (!starter) return res.status(404).json({ error: 'Preset not found' });
    applyData(starter.id, starter.slots, starter.goals);
  }
});

// save current timetable and goals as custom preset
router.post('/save-current', (req, res) => {
  const name = (req.body.name || '').trim();
  const tagline = (req.body.tagline || 'Custom saved routine').trim();
  if (!name) {
    return res.status(400).json({ error: 'Preset name is required' });
  }
  const userId = req.user.id;

  // check duplicate preset name for this user
  db.get('SELECT id FROM custom_presets WHERE user_id = ? AND name = ?', [userId, name], (checkErr, existing) => {
    if (checkErr) return res.status(500).json({ error: checkErr.message });
    if (existing) {
      return res.status(409).json({ error: 'You already have a preset with this name' });
    }

    db.all('SELECT day_of_week, start_time, end_time, title, category FROM timetable_slots WHERE user_id = ?', [userId], (err, slots) => {
      if (err) return res.status(500).json({ error: err.message });
      db.all('SELECT title, target_count FROM tasks_goals WHERE user_id = ?', [userId], (gErr, goals) => {
        if (gErr) return res.status(500).json({ error: gErr.message });

        db.run(
          'INSERT INTO custom_presets (user_id, name, tagline, slots_json, goals_json) VALUES (?, ?, ?, ?, ?)',
          [userId, name, tagline, JSON.stringify(slots), JSON.stringify(goals)],
          function (insErr) {
            if (insErr) return res.status(500).json({ error: insErr.message });
            res.status(201).json({ success: true, id: this.lastID });
          }
        );
      });
    });
  });
});

// delete custom preset
router.delete('/custom/:id', (req, res) => {
  db.run('DELETE FROM custom_presets WHERE id = ? AND user_id = ?', [req.params.id, req.user.id], function (err) {
    if (err) return res.status(500).json({ error: err.message });
    if (this.changes === 0) return res.status(404).json({ error: 'Preset not found' });
    res.json({ success: true });
  });
});

// log completed focus minutes
router.post('/focus-log', (req, res) => {
  const minutes = Math.max(1, parseInt(req.body.minutes, 10) || 25);
  db.run(
    'UPDATE users SET focus_minutes_today = focus_minutes_today + ? WHERE id = ?',
    [minutes, req.user.id],
    function (err) {
      if (err) return res.status(500).json({ error: err.message });
      db.get('SELECT focus_minutes_today FROM users WHERE id = ?', [req.user.id], (gErr, row) => {
        if (gErr) return res.status(500).json({ error: gErr.message });
        res.json({ success: true, focus_minutes_today: row ? row.focus_minutes_today : minutes });
      });
    }
  );
});

module.exports = router;
