import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { apiRequest } from '../utils/api';
import { useAuth } from '../context/AuthContext';

const DAYS = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];

const PRESET_NAMES = {
  'engineering-dsa': 'Engineering & DSA',
  'exam-crunch': 'Exam Preparation',
  'fitness-discipline': 'Fitness & Routine',
  'balanced-daily': 'Balanced Daily'
};

function toMinutes(hhmm) {
  const [h, m] = hhmm.split(':').map(Number);
  return h * 60 + m;
}

export default function Dashboard({ onNotify }) {
  const { user } = useAuth();
  const navigate = useNavigate();

  const [slots, setSlots] = useState([]);
  const [tasks, setTasks] = useState([]);
  const [reminders, setReminders] = useState([]);
  const [nowTime, setNowTime] = useState(new Date());

  const [newGoalTitle, setNewGoalTitle] = useState('');
  const [newGoalTarget, setNewGoalTarget] = useState(1);
  const [newRemTitle, setNewRemTitle] = useState('');
  const [newRemTime, setNewRemTime] = useState('');

  async function loadDashboardData() {
    try {
      const slotsData = await apiRequest('/timetable');
      const tasksData = await apiRequest('/tasks');
      const remData = await apiRequest('/reminders');
      setSlots(slotsData);
      setTasks(tasksData);
      setReminders(remData);
    } catch (err) {
      console.error(err);
    }
  }

  useEffect(() => {
    loadDashboardData();
    const tick = setInterval(() => setNowTime(new Date()), 30000);
    return () => clearInterval(tick);
  }, []);

  // calculate daily task progress
  const totalTarget = tasks.reduce((sum, t) => sum + t.target_count, 0);
  const totalDone = tasks.reduce((sum, t) => sum + t.completed_count, 0);
  const progressPct = totalTarget > 0 ? Math.round((totalDone / totalTarget) * 100) : 0;

  // find current and next slot for today
  const todayName = DAYS[nowTime.getDay()];
  const currentMins = nowTime.getHours() * 60 + nowTime.getMinutes();
  const todaySlots = slots
    .filter((s) => s.day_of_week === todayName)
    .sort((a, b) => a.start_time.localeCompare(b.start_time));

  const currentSlot = todaySlots.find(
    (s) => toMinutes(s.start_time) <= currentMins && currentMins < toMinutes(s.end_time)
  );
  const nextSlot = todaySlots.find((s) => toMinutes(s.start_time) > currentMins);

  async function handleAddGoal(e) {
    e.preventDefault();
    if (!newGoalTitle.trim()) return;
    try {
      await apiRequest('/tasks', {
        method: 'POST',
        body: JSON.stringify({ title: newGoalTitle.trim(), target_count: newGoalTarget })
      });
      setNewGoalTitle('');
      setNewGoalTarget(1);
      loadDashboardData();
      onNotify('Goal added');
    } catch (err) {
      onNotify(err.message);
    }
  }

  async function handleGoalStep(id, delta) {
    try {
      await apiRequest(`/tasks/${id}/progress`, {
        method: 'PUT',
        body: JSON.stringify({ delta })
      });
      loadDashboardData();
    } catch (err) {
      onNotify(err.message);
    }
  }

  async function handleDeleteGoal(id) {
    await apiRequest(`/tasks/${id}`, { method: 'DELETE' });
    loadDashboardData();
  }

  async function handleAddReminder(e) {
    e.preventDefault();
    if (!newRemTitle.trim() || !newRemTime) return;
    try {
      await apiRequest('/reminders', {
        method: 'POST',
        body: JSON.stringify({ title: newRemTitle.trim(), remind_at: newRemTime })
      });
      setNewRemTitle('');
      setNewRemTime('');
      loadDashboardData();
      onNotify('Reminder set');
    } catch (err) {
      onNotify(err.message);
    }
  }

  async function handleDeleteReminder(id) {
    await apiRequest(`/reminders/${id}`, { method: 'DELETE' });
    loadDashboardData();
  }

  function enableBrowserNotifications() {
    if ('Notification' in window) {
      Notification.requestPermission().then((perm) => {
        onNotify(perm === 'granted' ? 'Browser notifications enabled' : 'Notifications blocked');
      });
    }
  }

  function openTimerForSlot(slot) {
    const duration = Math.max(5, toMinutes(slot.end_time) - toMinutes(slot.start_time));
    navigate('/focus', { state: { taskTitle: slot.title, minutes: Math.min(duration, 60) } });
  }

  const routineLabel = PRESET_NAMES[user?.active_preset] || user?.active_preset || 'Custom';

  return (
    <div className="page-container">
      <div className="card dash-header">
        <div>
          <span className="pill-subtle">
            {todayName} | {nowTime.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
          </span>
          <h1>Welcome, {user?.name}</h1>
          <p className="muted-text">
            Routine: <strong className="accent-text">{routineLabel}</strong> | Focus Today: <strong>{user?.focus_minutes_today || 0} mins</strong>
          </p>
        </div>

        <div className="live-sync-box">
          {currentSlot ? (
            <div className="live-slot active-now">
              <span className="live-tag">Current Slot</span>
              <h4>{currentSlot.title}</h4>
              <small>{currentSlot.start_time} - {currentSlot.end_time} ({currentSlot.category})</small>
              <button className="btn-sm-primary" onClick={() => openTimerForSlot(currentSlot)}>
                Start Timer
              </button>
            </div>
          ) : nextSlot ? (
            <div className="live-slot">
              <span className="live-tag upcoming">Next Up (in {toMinutes(nextSlot.start_time) - currentMins} mins)</span>
              <h4>{nextSlot.title}</h4>
              <small>{nextSlot.start_time} - {nextSlot.end_time} ({nextSlot.category})</small>
              <button className="btn-sm-primary" onClick={() => openTimerForSlot(nextSlot)}>
                Start Timer
              </button>
            </div>
          ) : (
            <div className="live-slot">
              <span className="live-tag calm">Schedule</span>
              <h4>No more slots today</h4>
              <button className="btn-sm-ghost" onClick={() => navigate('/timetable')}>
                Edit Timetable
              </button>
            </div>
          )}
        </div>
      </div>

      <div className="dash-grid">
        {/* Daily Progress Summary */}
        <div className="card progress-summary-card">
          <h3>Daily Progress</h3>
          <div className="progress-big-num">{progressPct}%</div>
          <p className="muted-text">{totalDone} / {totalTarget} completed</p>
          <div className="main-progress-bar">
            <div className="main-progress-fill" style={{ width: `${progressPct}%` }} />
          </div>

          <div className="quick-nav-btns">
            <button className="btn-primary" onClick={() => navigate('/focus')}>
              Open Focus Timer
            </button>
            <button className="btn-ghost-full" onClick={() => navigate('/presets')}>
              Change Routine Preset
            </button>
          </div>
        </div>

        {/* Goals & Progress Tracker */}
        <div className="card">
          <div className="panel-head">
            <h3>Tasks &amp; Goals</h3>
            <span className="pill-subtle">{tasks.filter((t) => t.is_completed).length} / {tasks.length} Done</span>
          </div>

          <form onSubmit={handleAddGoal} className="inline-form">
            <input
              type="text"
              placeholder="Add a goal (e.g. Solve DSA problems)"
              value={newGoalTitle}
              onChange={(e) => setNewGoalTitle(e.target.value)}
              required
            />
            <input
              type="number"
              min="1"
              max="50"
              className="num-input"
              title="Target count"
              value={newGoalTarget}
              onChange={(e) => setNewGoalTarget(e.target.value)}
            />
            <button type="submit" className="btn-sm-primary">Add</button>
          </form>

          <div className="goal-list">
            {tasks.length === 0 ? (
              <p className="empty-state">No goals added yet.</p>
            ) : (
              tasks.map((t) => {
                const pct = Math.round((t.completed_count / t.target_count) * 100);
                return (
                  <div key={t.id} className={`goal-item ${t.is_completed ? 'done' : ''}`}>
                    <div className="goal-top">
                      <strong>{t.title}</strong>
                      <span>{t.completed_count} / {t.target_count}</span>
                    </div>
                    <div className="mini-bar">
                      <div className="mini-bar-fill" style={{ width: `${pct}%` }} />
                    </div>
                    <div className="goal-actions">
                      <button className="btn-xs" onClick={() => handleGoalStep(t.id, -1)}>-1</button>
                      <button className="btn-xs accent" onClick={() => handleGoalStep(t.id, 1)}>+1</button>
                      <button className="btn-xs danger" onClick={() => handleDeleteGoal(t.id)}>Delete</button>
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </div>

        {/* Reminders */}
        <div className="card">
          <div className="panel-head">
            <h3>Reminders</h3>
            <button className="btn-xs" onClick={enableBrowserNotifications}>Enable Alerts</button>
          </div>

          <form onSubmit={handleAddReminder} className="inline-form">
            <input
              type="text"
              placeholder="Reminder text..."
              value={newRemTitle}
              onChange={(e) => setNewRemTitle(e.target.value)}
              required
            />
            <input
              type="time"
              className="time-input"
              value={newRemTime}
              onChange={(e) => setNewRemTime(e.target.value)}
              required
            />
            <button type="submit" className="btn-sm-primary">Set</button>
          </form>

          <div className="reminder-list">
            {reminders.length === 0 ? (
              <p className="empty-state">No reminders scheduled.</p>
            ) : (
              reminders.map((r) => (
                <div key={r.id} className={`rem-item ${r.is_triggered ? 'triggered' : ''}`}>
                  <div>
                    <div className="rem-time">{r.remind_at}</div>
                    <div className="rem-title">{r.title}</div>
                  </div>
                  <button className="btn-xs danger" onClick={() => handleDeleteReminder(r.id)}>Delete</button>
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
