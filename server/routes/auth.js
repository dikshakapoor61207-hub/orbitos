const express = require('express');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const db = require('../db');
const { authenticateToken, JWT_SECRET } = require('../middleware/auth');
const { STARTER_PRESETS } = require('../data/presets');

const router = express.Router();

function isValidEmail(email) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}

function applyPresetForNewUser(userId, presetId, doneCallback) {
  const preset = STARTER_PRESETS.find((p) => p.id === presetId) || STARTER_PRESETS[0];
  const today = new Date().toISOString().split('T')[0];

  db.serialize(() => {
    const slotStmt = db.prepare(
      'INSERT INTO timetable_slots (user_id, day_of_week, start_time, end_time, title, category) VALUES (?, ?, ?, ?, ?, ?)'
    );
    preset.slots.forEach((s) => {
      slotStmt.run([userId, s.day_of_week, s.start_time, s.end_time, s.title, s.category]);
    });
    slotStmt.finalize();

    const goalStmt = db.prepare(
      'INSERT INTO tasks_goals (user_id, title, target_count, completed_count, due_date, is_completed) VALUES (?, ?, ?, ?, ?, ?)'
    );
    preset.goals.forEach((g) => {
      goalStmt.run([userId, g.title, g.target_count, 0, today, 0]);
    });
    goalStmt.finalize(doneCallback);
  });
}

// register new user (case-sensitive email and unique username)
router.post('/register', (req, res) => {
  const rawName = (req.body.name || '').trim();
  const rawEmail = (req.body.email || '').trim();
  const password = req.body.password || '';
  const chosenPreset = req.body.presetId || 'engineering-dsa';

  if (!rawName || !rawEmail || !password) {
    return res.status(400).json({ error: 'All fields are required' });
  }
  if (!isValidEmail(rawEmail)) {
    return res.status(400).json({ error: 'Enter a valid email address' });
  }
  if (password.trim().length < 4) {
    return res.status(400).json({ error: 'Password must be at least 4 characters' });
  }

  // check if username or email is already taken
  db.get(
    'SELECT id, name, email FROM users WHERE name = ? OR email = ?',
    [rawName, rawEmail],
    (checkErr, existing) => {
      if (checkErr) return res.status(500).json({ error: checkErr.message });
      if (existing) {
        if (existing.name === rawName) {
          return res.status(409).json({ error: 'Username already taken' });
        }
        return res.status(409).json({ error: 'Email already registered' });
      }

      const passwordHash = bcrypt.hashSync(password, 10);
      const today = new Date().toISOString().split('T')[0];

      db.run(
        `INSERT INTO users (name, email, password_hash, active_preset, streak_count, focus_minutes_today, last_active_date)
         VALUES (?, ?, ?, ?, 1, 0, ?)`,
        [rawName, rawEmail, passwordHash, chosenPreset, today],
        function (err) {
          if (err) return res.status(500).json({ error: err.message });

          const userId = this.lastID;
          applyPresetForNewUser(userId, chosenPreset, () => {
            const token = jwt.sign({ id: userId, email: rawEmail }, JWT_SECRET, { expiresIn: '7d' });
            res.status(201).json({
              token,
              user: {
                id: userId,
                name: rawName,
                email: rawEmail,
                active_preset: chosenPreset,
                streak_count: 1,
                focus_minutes_today: 0
              }
            });
          });
        }
      );
    }
  );
});

// login user (strict case-sensitive email match)
router.post('/login', (req, res) => {
  const rawEmail = (req.body.email || '').trim();
  const password = req.body.password || '';

  if (!rawEmail || !password) {
    return res.status(400).json({ error: 'Email and password are required' });
  }

  db.get('SELECT * FROM users WHERE email = ?', [rawEmail], (err, user) => {
    if (err) return res.status(500).json({ error: err.message });
    if (!user || !bcrypt.compareSync(password, user.password_hash)) {
      return res.status(401).json({ error: 'Invalid email or password' });
    }

    const token = jwt.sign({ id: user.id, email: user.email }, JWT_SECRET, { expiresIn: '7d' });
    res.json({
      token,
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        active_preset: user.active_preset,
        streak_count: user.streak_count,
        focus_minutes_today: user.focus_minutes_today
      }
    });
  });
});

// demo quick login
router.post('/demo', (req, res) => {
  db.get('SELECT * FROM users WHERE email = ?', ['demo@orbitos.app'], (err, user) => {
    if (err) return res.status(500).json({ error: err.message });
    if (!user) return res.status(404).json({ error: 'Demo account not found' });

    const token = jwt.sign({ id: user.id, email: user.email }, JWT_SECRET, { expiresIn: '7d' });
    res.json({
      token,
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        active_preset: user.active_preset,
        streak_count: user.streak_count,
        focus_minutes_today: user.focus_minutes_today
      }
    });
  });
});

// get logged-in user details
router.get('/me', authenticateToken, (req, res) => {
  db.get(
    'SELECT id, name, email, active_preset, streak_count, focus_minutes_today, last_active_date FROM users WHERE id = ?',
    [req.user.id],
    (err, user) => {
      if (err) return res.status(500).json({ error: err.message });
      if (!user) return res.status(404).json({ error: 'User not found' });
      res.json(user);
    }
  );
});

module.exports = router;
