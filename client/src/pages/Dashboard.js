import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { apiRequest } from '../utils/api';

const DAYS = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];

function timeToMinutes(hhmm) {
  const [h, m] = hhmm.split(':').map(Number);
  return h * 60 + m;
}

export default function Dashboard({ onNotify }) {
  const { user } = useAuth();
  const navigate = useNavigate();

  const [slots, setSlots] = useState([]);
  const [tasks, setTasks] = useState([]);
  const [reminders, setReminders] = useState([]);
  const [now, setNow] = useState(new Date());

  const [newGoalTitle, setNewGoalTitle] = useState('');
  const [newGoalTarget, setNewGoalTarget] = useState(1);
  const [remTitle, setRemTitle] = useState('');
  const [remTime, setRemTime] = useState('');

  const loadAll = async () => {
    try {
      const [sData, tData, rData] = await Promise.all([
        apiRequest('/timetable'),
        apiRequest('/tasks'),
        apiRequest('/reminders'),
      ]);
      setSlots(sData);
      setTasks(tData);
      setReminders(rData);
    } catch (err) {
      onNotify(err.message);
    }
  };

  useEffect(() => {
    loadAll();
    const timer = setInterval(() => setNow(new Date()), 30000);
    return () => clearInterval(timer);
  }, []);

  const todayName = DAYS[now.getDay()];
  const currentMins = now.getHours() * 60 + now.getMinutes();
  const todaySlots = slots
    .filter((s) => s.day_of_week === todayName)
    .sort((a, b) => a.start_time.localeCompare(b.start_time));

  const currentSlot = todaySlots.find(
    (s) => currentMins >= timeToMinutes(s.start_time) && currentMins < timeToMinutes(s.end_time)
  );
  const nextSlot = todaySlots.find((s) => timeToMinutes(s.start_time) > currentMins);

  const totalUnits = tasks.reduce((sum, t) => sum + t.target_count, 0);
  const completedUnits = tasks.reduce((sum, t) => sum + t.completed_count, 0);
  const progressPercent = totalUnits > 0 ? Math.round((completedUnits / totalUnits) * 100) : 0;
  const doneGoalsCount = tasks.filter((t) => t.is_completed).length;

  const handleAddGoal = async (e) => {
    e.preventDefault();
    if (!newGoalTitle.trim()) return;
    try {
      await apiRequest('/tasks', {
        method: 'POST',
        body: { title: newGoalTitle.trim(), target_count: newGoalTarget },
      });
      setNewGoalTitle('');
      setNewGoalTarget(1);
      loadAll();
      onNotify('Goal added');
    } catch (err) {
      onNotify(err.message);
    }
  };

  const handleProgress = async (id, delta) => {
    try {
      await apiRequest(`/tasks/${id}/progress`, {
        method: 'PUT',
        body: { delta },
      });
      loadAll();
    } catch (err) {
      onNotify(err.message);
    }
  };

  const handleDeleteGoal = async (id) => {
    try {
      await apiRequest(`/tasks/${id}`, { method: 'DELETE' });
      loadAll();
    } catch (err) {
      onNotify(err.message);
    }
  };

  const handleAddReminder = async (e) => {
    e.preventDefault();
    if (!remTitle.trim() || !remTime) return;
    try {
      await apiRequest('/reminders', {
        method: 'POST',
        body: { title: remTitle.trim(), remind_at: remTime },
      });
      setRemTitle('');
      setRemTime('');
      loadAll();
      onNotify('Reminder set');
    } catch (err) {
      onNotify(err.message);
    }
  };

  const handleDeleteReminder = async (id) => {
    try {
      await apiRequest(`/reminders/${id}`, { method: 'DELETE' });
      loadAll();
    } catch (err) {
      onNotify(err.message);
    }
  };

  const requestAlerts = () => {
    if ('Notification' in window) {
      Notification.requestPermission().then((perm) => {
        onNotify(perm === 'granted' ? 'Browser notifications enabled' : 'Permission denied');
      });
    }
  };

  return (
    <div className="page-container">
      <div className="card dashboard-banner">
        <div>
          <span className="date-chip">
            {todayName} | {now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
          </span>
          <h2>Welcome, {user?.name}</h2>
          <p className="sub-muted">
            Routine: {user?.active_preset || 'Engineering & DSA'} &nbsp;|&nbsp; Focus Today:{' '}
            {user?.focus_minutes_today || 0} mins
          </p>
        </div>

        {currentSlot ? (
          <div className="live-slot-box">
            <div className="live-label">CURRENT SLOT</div>
            <div className="live-title">{currentSlot.title}</div>
            <div className="live-time">
              {currentSlot.start_time} - {currentSlot.end_time} ({currentSlot.category})
            </div>
            <button
              className="btn btn-primary btn-sm"
              onClick={() => navigate('/focus', { state: { taskTitle: currentSlot.title } })}
            >
              Start Timer
            </button>
          </div>
        ) : nextSlot ? (
          <div className="live-slot-box upcoming">
            <div className="live-label">
              NEXT UP (IN {timeToMinutes(nextSlot.start_time) - currentMins} MINS)
            </div>
            <div className="live-title">{nextSlot.title}</div>
            <div className="live-time">
              {nextSlot.start_time} - {nextSlot.end_time} ({nextSlot.category})
            </div>
            <button
              className="btn btn-primary btn-sm"
              onClick={() => navigate('/focus', { state: { taskTitle: nextSlot.title } })}
            >
              Start Timer
            </button>
          </div>
        ) : (
          <div className="live-slot-box upcoming">
            <div className="live-label">SCHEDULE STATUS</div>
            <div className="live-title">No remaining slots today</div>
            <div className="live-time">Use Focus Timer for extra study</div>
          </div>
        )}
      </div>

      <div className="dashboard-grid">
        <div className="card progress-card">
          <h3>Daily Progress</h3>
          <div className="big-percent">{progressPercent}%</div>
          <p className="sub-muted">
            {completedUnits} / {totalUnits} completed
          </p>
          <div className="progress-bar-bg">
            <div className="progress-bar-fill" style={{ width: `${progressPercent}%` }} />
          </div>
          <div className="stack-btns">
            <button className="btn btn-primary" onClick={() => navigate('/focus')}>
              Open Focus Timer
            </button>
            <button className="btn btn-secondary" onClick={() => navigate('/presets')}>
              Change Routine Preset
            </button>
          </div>
        </div>

        <div className="card">
          <div className="card-title-row">
            <h3>Tasks &amp; Goals</h3>
            <span className="pill-count">
              {doneGoalsCount} / {tasks.length} Done
            </span>
          </div>

          <form onSubmit={handleAddGoal} className="inline-form">
            <input
              type="text"
              placeholder="Add a goal (e.g. Solve DSA problems)"
              value={newGoalTitle}
              onChange={(e) => setNewGoalTitle(e.target.value)}
            />
            <input
              type="number"
              min="1"
              max="50"
              value={newGoalTarget}
              onChange={(e) => setNewGoalTarget(e.target.value)}
            />
            <button type="submit" className="btn btn-primary">
              Add
            </button>
          </form>

          <div className="goal-list">
            {tasks.map((t) => {
              const pct = Math.round((t.completed_count / t.target_count) * 100);
              return (
                <div key={t.id} className={`goal-item ${t.is_completed ? 'done' : ''}`}>
                  <div className="goal-top">
                    <span>{t.title}</span>
                    <span>
                      {t.completed_count} / {t.target_count}
                    </span>
                  </div>
                  <div className="mini-bar-bg">
                    <div className="mini-bar-fill" style={{ width: `${pct}%` }} />
                  </div>
                  <div className="goal-actions">
                    <button
                      className="btn btn-secondary btn-sm"
                      onClick={() => handleProgress(t.id, -1)}
                    >
                      -1
                    </button>
                    <button
                      className="btn btn-primary btn-sm"
                      onClick={() => handleProgress(t.id, 1)}
                    >
                      +1
                    </button>
                    <button
                      className="btn btn-danger btn-sm"
                      onClick={() => handleDeleteGoal(t.id)}
                    >
                      Delete
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        <div className="card">
          <div className="card-title-row">
            <h3>Reminders</h3>
            <button className="btn btn-secondary btn-sm" onClick={requestAlerts}>
              Enable Alerts
            </button>
          </div>

          <form onSubmit={handleAddReminder} className="inline-form">
            <input
              type="text"
              placeholder="Reminder text..."
              value={remTitle}
              onChange={(e) => setRemTitle(e.target.value)}
            />
            <input
              type="time"
              value={remTime}
              onChange={(e) => setRemTime(e.target.value)}
              style={{ width: '125px' }}
            />
            <button type="submit" className="btn btn-primary">
              Set
            </button>
          </form>

          <div className="reminder-list">
            {reminders.map((r) => (
              <div key={r.id} className="reminder-item">
                <div>
                  <div className="rem-time">{r.remind_at}</div>
                  <div className="rem-title">{r.title}</div>
                </div>
                <button
                  className="btn btn-danger btn-sm"
                  onClick={() => handleDeleteReminder(r.id)}
                >
                  Delete
                </button>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
