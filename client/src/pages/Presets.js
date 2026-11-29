import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { apiRequest } from '../utils/api';
import { useAuth } from '../context/AuthContext';

export default function Presets({ onNotify }) {
  const { user, reloadUser } = useAuth();
  const navigate = useNavigate();

  const [starter, setStarter] = useState([]);
  const [custom, setCustom] = useState([]);
  const [saveName, setSaveName] = useState('');
  const [saveTagline, setSaveTagline] = useState('');

  async function loadPresets() {
    try {
      const data = await apiRequest('/presets');
      setStarter(data.starter || []);
      setCustom(data.custom || []);
    } catch (err) {
      console.error(err);
    }
  }

  useEffect(() => {
    loadPresets();
  }, []);

  async function handleApply(presetId, presetName) {
    if (!window.confirm(`Apply "${presetName}"? This will replace your current timetable and goals.`)) {
      return;
    }
    try {
      await apiRequest('/presets/apply', {
        method: 'POST',
        body: JSON.stringify({ presetId })
      });
      await reloadUser();
      onNotify(`Applied preset: ${presetName}`);
      navigate('/dashboard');
    } catch (err) {
      onNotify(err.message);
    }
  }

  async function handleSaveCurrent(e) {
    e.preventDefault();
    if (!saveName.trim()) return;
    try {
      await apiRequest('/presets/save-current', {
        method: 'POST',
        body: JSON.stringify({ name: saveName.trim(), tagline: saveTagline.trim() })
      });
      setSaveName('');
      setSaveTagline('');
      loadPresets();
      onNotify('Preset saved');
    } catch (err) {
      onNotify(err.message);
    }
  }

  async function handleDeleteCustom(dbId) {
    await apiRequest(`/presets/custom/${dbId}`, { method: 'DELETE' });
    loadPresets();
  }

  return (
    <div className="page-container">
      <div className="page-top-bar">
        <div>
          <h1>Routine Presets</h1>
          <p className="muted-text">
            Switch your timetable and daily goals in one click, or save your current setup.
          </p>
        </div>
      </div>

      <form onSubmit={handleSaveCurrent} className="card save-preset-bar">
        <input
          type="text"
          placeholder="Preset name (e.g. Sem 3 Finals)"
          value={saveName}
          onChange={(e) => setSaveName(e.target.value)}
          required
        />
        <input
          type="text"
          placeholder="Short description (optional)"
          value={saveTagline}
          onChange={(e) => setSaveTagline(e.target.value)}
        />
        <button type="submit" className="btn-primary">Save Preset</button>
      </form>

      <h2 className="section-label">Starter Presets</h2>
      <div className="presets-grid">
        {starter.map((p) => {
          const isActive = user?.active_preset === p.id;
          return (
            <div key={p.id} className={`card preset-card ${isActive ? 'active-preset' : ''}`}>
              <div className="preset-top">
                <span className="preset-badge" style={{ background: p.color }}>{p.badge}</span>
                {isActive && <span className="active-tag">Active</span>}
              </div>
              <h3>{p.name}</h3>
              <p className="muted-text">{p.tagline}</p>
              <div className="preset-meta">
                <span>{p.slots.length} Weekly Slots</span>
                <span>{p.goals.length} Daily Goals</span>
              </div>
              <button className="btn-primary" onClick={() => handleApply(p.id, p.name)}>
                Apply Preset
              </button>
            </div>
          );
        })}
      </div>

      {custom.length > 0 && (
        <>
          <h2 className="section-label">Saved Custom Presets</h2>
          <div className="presets-grid">
            {custom.map((p) => (
              <div key={p.id} className="card preset-card">
                <div className="preset-top">
                  <span className="preset-badge" style={{ background: p.color }}>{p.badge}</span>
                  <button className="btn-xs danger" onClick={() => handleDeleteCustom(p.dbId)}>Delete</button>
                </div>
                <h3>{p.name}</h3>
                <p className="muted-text">{p.tagline}</p>
                <div className="preset-meta">
                  <span>{p.slots.length} Weekly Slots</span>
                  <span>{p.goals.length} Daily Goals</span>
                </div>
                <button className="btn-primary" onClick={() => handleApply(p.id, p.name)}>
                  Apply Preset
                </button>
              </div>
            ))}
          </div>
        </>
      )}
    </div>
  );
}
