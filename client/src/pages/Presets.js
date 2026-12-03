import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { apiRequest } from '../utils/api';

export default function Presets({ onNotify }) {
  const { user, updateUser } = useAuth();
  const navigate = useNavigate();

  const [starterPresets, setStarterPresets] = useState([]);
  const [customPresets, setCustomPresets] = useState([]);
  const [presetName, setPresetName] = useState('');
  const [presetTagline, setPresetTagline] = useState('');

  const loadPresets = async () => {
    try {
      const data = await apiRequest('/presets');
      setStarterPresets(data.starterPresets || []);
      setCustomPresets(data.customPresets || []);
    } catch (err) {
      onNotify(err.message);
    }
  };

  useEffect(() => {
    loadPresets();
  }, []);

  const handleApply = async (presetId) => {
    try {
      const res = await apiRequest('/presets/apply', {
        method: 'POST',
        body: { presetId },
      });
      updateUser({ active_preset: res.active_preset });
      onNotify(`Applied routine: ${res.active_preset}`);
      navigate('/dashboard');
    } catch (err) {
      onNotify(err.message);
    }
  };

  const handleSaveCurrent = async (e) => {
    e.preventDefault();
    if (!presetName.trim()) return;
    try {
      await apiRequest('/presets/save-current', {
        method: 'POST',
        body: { name: presetName.trim(), tagline: presetTagline.trim() },
      });
      setPresetName('');
      setPresetTagline('');
      loadPresets();
      onNotify('Saved current schedule as custom preset');
    } catch (err) {
      onNotify(err.message);
    }
  };

  const renderCard = (p) => {
    const isActive = user?.active_preset === p.name || user?.active_preset === p.id;
    return (
      <div key={p.id} className={`card preset-card ${isActive ? 'active-preset' : ''}`}>
        <div>
          <div className="preset-top">
            <span className="preset-badge">{p.badge}</span>
            {isActive && <span className="active-tag">Active</span>}
          </div>
          <h3>{p.name}</h3>
          <p className="sub-muted">{p.tagline}</p>
        </div>

        <div>
          <div className="preset-meta">
            <span>{p.slots.length} Weekly Slots</span>
            <span>{p.goals.length} Daily Goals</span>
          </div>
          <button className="btn btn-primary btn-full" onClick={() => handleApply(p.id)}>
            Apply Preset
          </button>
        </div>
      </div>
    );
  };

  return (
    <div className="page-container">
      <div className="page-header-row">
        <div>
          <h2>Routine Presets</h2>
          <p>Switch your timetable and daily goals in one click, or save your current setup.</p>
        </div>
      </div>

      <div className="card">
        <form onSubmit={handleSaveCurrent} className="preset-save-form">
          <input
            type="text"
            placeholder="Preset name (e.g. Sem 3 Finals)"
            value={presetName}
            onChange={(e) => setPresetName(e.target.value)}
            required
          />
          <input
            type="text"
            placeholder="Short description (optional)"
            value={presetTagline}
            onChange={(e) => setPresetTagline(e.target.value)}
          />
          <button type="submit" className="btn btn-primary">
            Save Preset
          </button>
        </form>
      </div>

      <h3 className="section-label">Starter Presets</h3>
      <div className="presets-grid">{starterPresets.map(renderCard)}</div>

      {customPresets.length > 0 && (
        <>
          <h3 className="section-label">My Saved Presets</h3>
          <div className="presets-grid">{customPresets.map(renderCard)}</div>
        </>
      )}
    </div>
  );
}
