import React, { useState, useEffect, useRef } from 'react';
import { useLocation } from 'react-router-dom';
import { apiRequest } from '../utils/api';
import { useAuth } from '../context/AuthContext';

const BREATH_STEPS = ['Inhale', 'Hold', 'Exhale', 'Rest'];

export default function FocusClock({ onNotify }) {
  const location = useLocation();
  const { reloadUser } = useAuth();

  const initialTitle = location.state?.taskTitle || 'Study Session';
  const initialMins = location.state?.minutes || 25;

  const [mode, setMode] = useState('focus');
  const [sessionTitle, setSessionTitle] = useState(initialTitle);
  const [totalMinutes, setTotalMinutes] = useState(initialMins);
  const [secondsLeft, setSecondsLeft] = useState(initialMins * 60);
  const [isRunning, setIsRunning] = useState(false);

  // Breathing break state
  const [calmActive, setCalmActive] = useState(false);
  const [stepIdx, setStepIdx] = useState(0);
  const [stepSec, setStepSec] = useState(4);

  const timerRef = useRef(null);

  useEffect(() => {
    if (!isRunning) return;
    timerRef.current = setInterval(() => {
      setSecondsLeft((prev) => {
        if (prev <= 1) {
          clearInterval(timerRef.current);
          setIsRunning(false);
          if ('Notification' in window && Notification.permission === 'granted') {
            new Notification('OrbitOS Timer Done', { body: `Finished: ${sessionTitle}` });
          }
          onNotify(`Timer finished (${totalMinutes} mins logged)`);
          apiRequest('/presets/focus-log', {
            method: 'POST',
            body: JSON.stringify({ minutes: totalMinutes })
          }).then(() => reloadUser()).catch(() => {});
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => clearInterval(timerRef.current);
  }, [isRunning, sessionTitle, totalMinutes, onNotify, reloadUser]);

  useEffect(() => {
    if (!calmActive) return;
    const interval = setInterval(() => {
      setStepSec((prev) => {
        if (prev <= 1) {
          setStepIdx((idx) => (idx + 1) % BREATH_STEPS.length);
          return 4;
        }
        return prev - 1;
      });
    }, 1000);
    return () => clearInterval(interval);
  }, [calmActive]);

  function selectPresetTime(mins) {
    setIsRunning(false);
    setTotalMinutes(mins);
    setSecondsLeft(mins * 60);
  }

  const minsDisplay = String(Math.floor(secondsLeft / 60)).padStart(2, '0');
  const secsDisplay = String(secondsLeft % 60).padStart(2, '0');
  const breathPct = ((4 - stepSec + 1) / 4) * 100;

  return (
    <div className="page-container">
      <div className="focus-header">
        <h1>Focus Timer &amp; Breathing Break</h1>
        <div className="mode-toggle">
          <button
            className={mode === 'focus' ? 'tab-btn active' : 'tab-btn'}
            onClick={() => { setMode('focus'); setCalmActive(false); }}
          >
            Focus Timer
          </button>
          <button
            className={mode === 'calm' ? 'tab-btn active' : 'tab-btn'}
            onClick={() => { setMode('calm'); setIsRunning(false); }}
          >
            Breathing Break
          </button>
        </div>
      </div>

      {mode === 'focus' ? (
        <div className="card clock-panel">
          <input
            type="text"
            className="session-title-input"
            value={sessionTitle}
            onChange={(e) => setSessionTitle(e.target.value)}
            placeholder="Session name"
          />

          <div className="timer-digits">
            {minsDisplay}:{secsDisplay}
          </div>

          <div className="preset-chips">
            {[15, 25, 45, 50, 5].map((m) => (
              <button
                key={m}
                className={totalMinutes === m ? 'chip active' : 'chip'}
                onClick={() => selectPresetTime(m)}
              >
                {m === 5 ? '5m Break' : `${m}m`}
              </button>
            ))}
          </div>

          <div className="clock-controls">
            <button className="btn-primary" onClick={() => setIsRunning((r) => !r)}>
              {isRunning ? 'Pause' : 'Start Timer'}
            </button>
            <button
              className="btn-ghost"
              onClick={() => { setIsRunning(false); setSecondsLeft(totalMinutes * 60); }}
            >
              Reset
            </button>
          </div>
        </div>
      ) : (
        <div className="card calm-panel">
          <h2>Breathing Break</h2>
          <p className="muted-text">
            Follow the 4-second inhale, hold, and exhale cycle.
          </p>

          <div className="breath-box">
            <div className="breath-phase-label">{calmActive ? BREATH_STEPS[stepIdx] : 'Ready'}</div>
            <div className="breath-sec">{calmActive ? `${stepSec}s` : '4s'}</div>
            <div className="main-progress-bar">
              <div
                className="main-progress-fill"
                style={{ width: calmActive ? `${breathPct}%` : '0%' }}
              />
            </div>
          </div>

          <div className="clock-controls">
            <button
              className="btn-primary"
              onClick={() => {
                setCalmActive((a) => !a);
                setStepIdx(0);
                setStepSec(4);
              }}
            >
              {calmActive ? 'Stop' : 'Start Breathing'}
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
