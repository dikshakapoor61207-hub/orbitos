import React, { useEffect, useState } from 'react';
import { useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { apiRequest } from '../utils/api';

const PRESET_DURATIONS = [
  { label: '15m', mins: 15 },
  { label: '25m', mins: 25 },
  { label: '45m', mins: 45 },
  { label: '50m', mins: 50 },
  { label: '5m Break', mins: 5 },
];

const BREATH_PHASES = ['Inhale', 'Hold', 'Exhale', 'Rest'];

export default function FocusClock({ onNotify }) {
  const location = useLocation();
  const { updateUser } = useAuth();

  const [mode, setMode] = useState('timer');
  const [sessionTitle, setSessionTitle] = useState(
    location.state?.taskTitle || 'Focused Study Session'
  );
  const [selectedMins, setSelectedMins] = useState(25);
  const [secondsLeft, setSecondsLeft] = useState(25 * 60);
  const [isRunning, setIsRunning] = useState(false);

  const [breathRunning, setBreathRunning] = useState(false);
  const [phaseIndex, setPhaseIndex] = useState(0);
  const [phaseSec, setPhaseSec] = useState(4);

  useEffect(() => {
    if (!isRunning) return;
    const interval = setInterval(() => {
      setSecondsLeft((prev) => {
        if (prev <= 1) {
          setIsRunning(false);
          apiRequest('/presets/focus-log', {
            method: 'POST',
            body: { minutes: selectedMins },
          })
            .then((res) => {
              updateUser({ focus_minutes_today: res.focus_minutes_today });
              onNotify(`Session complete! +${selectedMins} mins logged.`);
            })
            .catch(() => {});
          return selectedMins * 60;
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(interval);
  }, [isRunning, selectedMins]);

  useEffect(() => {
    if (!breathRunning) return;
    const bTimer = setInterval(() => {
      setPhaseSec((prev) => {
        if (prev <= 1) {
          setPhaseIndex((p) => (p + 1) % 4);
          return 4;
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(bTimer);
  }, [breathRunning]);

  const selectDuration = (mins) => {
    setIsRunning(false);
    setSelectedMins(mins);
    setSecondsLeft(mins * 60);
  };

  const mm = String(Math.floor(secondsLeft / 60)).padStart(2, '0');
  const ss = String(secondsLeft % 60).padStart(2, '0');

  return (
    <div className="page-container">
      <div className="page-header-row">
        <div>
          <h2>Focus Timer &amp; Breathing Break</h2>
          <p>Stay focused on one subject at a time and track your study minutes.</p>
        </div>

        <div className="filter-pills">
          <button
            className={`filter-pill ${mode === 'timer' ? 'active' : ''}`}
            onClick={() => setMode('timer')}
          >
            Focus Timer
          </button>
          <button
            className={`filter-pill ${mode === 'breathe' ? 'active' : ''}`}
            onClick={() => setMode('breathe')}
          >
            Breathing Break
          </button>
        </div>
      </div>

      {mode === 'timer' ? (
        <div className="card focus-card">
          <input
            type="text"
            value={sessionTitle}
            onChange={(e) => setSessionTitle(e.target.value)}
            style={{ textAlign: 'center', fontWeight: 700 }}
          />

          <div className="timer-display">
            {mm}:{ss}
          </div>

          <div className="chip-row">
            {PRESET_DURATIONS.map((item) => (
              <button
                key={item.label}
                className={`filter-pill ${selectedMins === item.mins ? 'active' : ''}`}
                onClick={() => selectDuration(item.mins)}
              >
                {item.label}
              </button>
            ))}
          </div>

          <div className="timer-controls">
            <button
              className="btn btn-primary"
              onClick={() => setIsRunning((r) => !r)}
            >
              {isRunning ? 'Pause' : 'Start Timer'}
            </button>
            <button
              className="btn btn-secondary"
              onClick={() => {
                setIsRunning(false);
                setSecondsLeft(selectedMins * 60);
              }}
            >
              Reset
            </button>
          </div>

          <p className="sub-muted">Completed sessions automatically log to your daily total.</p>
        </div>
      ) : (
        <div className="card focus-card">
          <h3>4-4-4 Breathing Break</h3>
          <p className="sub-muted">Follow the 4-second rhythm between study sessions.</p>

          <div className="breath-circle">
            <div className="breath-phase">{BREATH_PHASES[phaseIndex]}</div>
            <div className="breath-sec">{phaseSec}s</div>
          </div>

          <div className="timer-controls">
            <button
              className="btn btn-primary"
              onClick={() => setBreathRunning((r) => !r)}
            >
              {breathRunning ? 'Pause' : 'Start Breathing'}
            </button>
            <button
              className="btn btn-secondary"
              onClick={() => {
                setBreathRunning(false);
                setPhaseIndex(0);
                setPhaseSec(4);
              }}
            >
              Reset
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
