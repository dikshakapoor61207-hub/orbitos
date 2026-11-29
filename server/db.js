const sqlite3 = require('sqlite3').verbose();
const path = require('path');
const bcrypt = require('bcryptjs');
const { STARTER_PRESETS } = require('./data/presets');

const DB_PATH = path.join(__dirname, 'orbitos.db');

const db = new sqlite3.Database(DB_PATH, (err) => {
  if (err) {
    console.error('Database connection failed:', err.message);
  } else {
    console.log('Connected to orbitos.db');
    db.run('PRAGMA foreign_keys = ON');
    setupTables();
  }
});

function setupTables() {
  db.serialize(() => {
    // users table with unique username (name) and unique email
    db.run(`
      CREATE TABLE IF NOT EXISTS users (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        name TEXT UNIQUE NOT NULL,
        email TEXT UNIQUE NOT NULL,
        password_hash TEXT NOT NULL,
        active_preset TEXT DEFAULT 'engineering-dsa',
        streak_count INTEGER DEFAULT 1,
        focus_minutes_today INTEGER DEFAULT 0,
        last_active_date TEXT,
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP
      )
    `);

    db.run(`
      CREATE TABLE IF NOT EXISTS timetable_slots (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        user_id INTEGER NOT NULL,
        day_of_week TEXT NOT NULL,
        start_time TEXT NOT NULL,
        end_time TEXT NOT NULL,
        title TEXT NOT NULL,
        category TEXT NOT NULL DEFAULT 'Study',
        FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
      )
    `);

    db.run(`
      CREATE TABLE IF NOT EXISTS tasks_goals (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        user_id INTEGER NOT NULL,
        title TEXT NOT NULL,
        target_count INTEGER NOT NULL DEFAULT 1,
        completed_count INTEGER NOT NULL DEFAULT 0,
        due_date TEXT,
        is_completed INTEGER NOT NULL DEFAULT 0,
        FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
      )
    `);

    db.run(`
      CREATE TABLE IF NOT EXISTS reminders (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        user_id INTEGER NOT NULL,
        title TEXT NOT NULL,
        remind_at TEXT NOT NULL,
        is_triggered INTEGER NOT NULL DEFAULT 0,
        FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
      )
    `);

    db.run(`
      CREATE TABLE IF NOT EXISTS custom_presets (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        user_id INTEGER NOT NULL,
        name TEXT NOT NULL,
        tagline TEXT,
        slots_json TEXT NOT NULL,
        goals_json TEXT NOT NULL,
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
      )
    `, () => {
      seedDemoUser();
    });
  });
}

function seedDemoUser() {
  const demoEmail = 'demo@orbitos.app';
  db.get('SELECT id FROM users WHERE email = ?', [demoEmail], (err, row) => {
    if (err || row) return;

    const hash = bcrypt.hashSync('demo123', 10);
    const today = new Date().toISOString().split('T')[0];

    db.run(
      `INSERT INTO users (name, email, password_hash, active_preset, streak_count, focus_minutes_today, last_active_date)
       VALUES (?, ?, ?, ?, ?, ?, ?)`,
      ['Arjun Malik', demoEmail, hash, 'engineering-dsa', 5, 50, today],
      function (insertErr) {
        if (insertErr) return;

        const userId = this.lastID;
        const preset = STARTER_PRESETS[0];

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
          const done = g.completed_count >= g.target_count ? 1 : 0;
          goalStmt.run([userId, g.title, g.target_count, g.completed_count, today, done]);
        });
        goalStmt.finalize();

        const remStmt = db.prepare(
          'INSERT INTO reminders (user_id, title, remind_at, is_triggered) VALUES (?, ?, ?, 0)'
        );
        remStmt.run([userId, 'Submit COA Assignment', '17:00']);
        remStmt.run([userId, 'Evening DSA Practice', '18:00']);
        remStmt.finalize();
      }
    );
  });
}

module.exports = db;
