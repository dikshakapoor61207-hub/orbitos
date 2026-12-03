const express = require('express');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const db = require('../db');
const { STARTER_PRESETS } = require('../data/presets');
const { authenticateToken, JWT_SECRET } = require('../middleware/auth');

const router = express.Router();

// Strict validation: valid email format ending strictly in .com
const COM_EMAIL_REGEX = /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.com$/;

function applyStarterPresetToUser(userId, presetId, callback) {
  const preset = STARTER_PRESETS.find((p) => p.id === presetId) || STARTER_PRESETS[0];
  db.serialize(() => {
    const slotStmt = db.prepare(
      'INSERT INTO timetable_slots (user_id, day_of_week, start_time, end_time, title, category) VALUES (?, ?, ?, ?, ?, ?)'
    );
    preset.slots.forEach((s) => {
      slotStmt.run(userId, s.day_of_week, s.start_time, s.end_time, s.title, s.category);
    });
    slotStmt.finalize();

    const goalStmt = db.prepare(
      'INSERT INTO tasks_goals (user_id, title, target_count, completed_count, is_completed) VALUES (?, ?, ?, 0, 0)'
    );
    preset.goals.forEach((g) => {
      goalStmt.run(userId, g.title, g.target_count);
    });
    goalStmt.finalize(callback);
  });
}

// POST /api/auth/register — Creates account ONLY (does not auto-login)
router.post('/register', (req, res) => {
  const rawName = (req.body.name || '').trim();
  const rawEmail = (req.body.email || '').trim();
  const password = req.body.password || '';
  const chosenPreset = req.body.presetId || 'engineering-dsa';

  if (!rawName || !rawEmail || !password) {
    return res.status(400).json({ error: 'All fields are required' });
  }

  if (!COM_EMAIL_REGEX.test(rawEmail)) {
    return res.status(400).json({ error: 'Please enter a valid email address ending with .com' });
  }

  if (password.trim().length < 4) {
    return res.status(400).json({ error: 'Password must be at least 4 characters' });
  }

  // Enforce unique username and exact case-sensitive email
  db.get(
    'SELECT id, name, email FROM users WHERE name = ? OR email = ?',
    [rawName, rawEmail],
    (err, existing) => {
      if (err) return res.status(500).json({ error: err.message });
      if (existing) {
        if (existing.name === rawName) {
          return res.status(409).json({ error: 'Username already taken' });
        }
        return res.status(409).json({ error: 'Email already registered' });
      }

      const passwordHash = bcrypt.hashSync(password, 10);
      db.run(
        'INSERT INTO users (name, email, password_hash, active_preset) VALUES (?, ?, ?, ?)',
        [rawName, rawEmail, passwordHash, chosenPreset],
        function (insErr) {
          if (insErr) return res.status(500).json({ error: insErr.message });
          const newUserId = this.lastID;

          applyStarterPresetToUser(newUserId, chosenPreset, () => {
            res.status(201).json({
              message: 'Registration successful! Please log in with your credentials.',
              user: { id: newUserId, name: rawName, email: rawEmail },
            });
          });
        }
      );
    }
  );
});

// POST /api/auth/login — Strict case-sensitive email & .com check
router.post('/login', (req, res) => {
  const rawEmail = (req.body.email || '').trim();
  const password = req.body.password || '';

  if (!rawEmail || !password) {
    return res.status(400).json({ error: 'Email and password are required' });
  }

  if (!COM_EMAIL_REGEX.test(rawEmail)) {
    return res.status(400).json({ error: 'Please enter a valid email address ending with .com' });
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
        focus_minutes_today: user.focus_minutes_today,
      },
    });
  });
});

// POST /api/auth/demo — Instant demo login (demo@orbitos.com)
router.post('/demo', (req, res) => {
  db.get('SELECT * FROM users WHERE email = ?', ['demo@orbitos.com'], (err, user) => {
    if (err || !user) {
      return res.status(404).json({ error: 'Demo user not found' });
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
        focus_minutes_today: user.focus_minutes_today,
      },
    });
  });
});

// GET /api/auth/me
router.get('/me', authenticateToken, (req, res) => {
  db.get(
    'SELECT id, name, email, active_preset, streak_count, focus_minutes_today FROM users WHERE id = ?',
    [req.user.id],
    (err, user) => {
      if (err || !user) return res.status(404).json({ error: 'User not found' });
      res.json({ user });
    }
  );
});

module.exports = router;
