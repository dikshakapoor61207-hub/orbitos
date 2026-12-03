const express = require('express');
const cors = require('cors');
const path = require('path');
const fs = require('fs');

require('./db');

const authRoutes = require('./routes/auth');
const timetableRoutes = require('./routes/timetable');
const taskRoutes = require('./routes/tasks');
const reminderRoutes = require('./routes/reminders');
const presetRoutes = require('./routes/presets');

const app = express();
const PORT = process.env.PORT || 5000;

app.use(cors());
app.use(express.json());

app.use('/api/auth', authRoutes);
app.use('/api/timetable', timetableRoutes);
app.use('/api/tasks', taskRoutes);
app.use('/api/reminders', reminderRoutes);
app.use('/api/presets', presetRoutes);

app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', app: 'OrbitOS' });
});

const clientBuildPath = path.join(__dirname, '..', 'client', 'build');
if (process.env.NODE_ENV === 'production' || fs.existsSync(clientBuildPath)) {
  app.use(express.static(clientBuildPath));
  app.get('*', (req, res) => {
    res.sendFile(path.join(clientBuildPath, 'index.html'));
  });
}

app.listen(PORT, () => {
  console.log(`OrbitOS server running on port ${PORT}`);
});
