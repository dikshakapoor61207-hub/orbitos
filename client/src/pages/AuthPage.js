import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { apiRequest } from '../utils/api';

const COM_EMAIL_REGEX = /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.com$/;

export default function AuthPage({ theme, onToggleTheme }) {
  const [isLogin, setIsLogin] = useState(true);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [presetId, setPresetId] = useState('engineering-dsa');
  const [error, setError] = useState('');
  const [successMsg, setSuccessMsg] = useState('');
  const [loading, setLoading] = useState(false);

  const { login } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccessMsg('');

    const trimmedEmail = email.trim();
    if (!COM_EMAIL_REGEX.test(trimmedEmail)) {
      setError('Email must be a valid address ending with .com (e.g., name@gmail.com)');
      return;
    }

    setLoading(true);
    try {
      if (isLogin) {
        const data = await apiRequest('/auth/login', {
          method: 'POST',
          body: { email: trimmedEmail, password },
        });
        login(data.token, data.user);
        navigate('/dashboard');
      } else {
        await apiRequest('/auth/register', {
          method: 'POST',
          body: { name: name.trim(), email: trimmedEmail, password, presetId },
        });
        // Switch to Login tab instead of redirecting to Dashboard
        setIsLogin(true);
        setPassword('');
        setSuccessMsg('Registration successful! Please log in with your email and password.');
      }
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleDemoLogin = async () => {
    setError('');
    setSuccessMsg('');
    setLoading(true);
    try {
      const data = await apiRequest('/auth/demo', { method: 'POST' });
      login(data.token, data.user);
      navigate('/dashboard');
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-wrapper">
      {onToggleTheme && (
        <button className="btn btn-secondary theme-corner-btn" onClick={onToggleTheme}>
          {theme === 'dark' ? 'Light Mode' : 'Dark Mode'}
        </button>
      )}

      <div className="auth-card">
        <div className="auth-header">
          <h1>
            Orbit<span>OS</span>
          </h1>
          <p>Timetable, Task &amp; Focus Manager</p>
        </div>

        <div className="auth-tabs">
          <button
            type="button"
            className={isLogin ? 'active' : ''}
            onClick={() => {
              setIsLogin(true);
              setError('');
            }}
          >
            Login
          </button>
          <button
            type="button"
            className={!isLogin ? 'active' : ''}
            onClick={() => {
              setIsLogin(false);
              setError('');
              setSuccessMsg('');
            }}
          >
            Register
          </button>
        </div>

        {error && <div className="alert-error">{error}</div>}
        {successMsg && (
          <div
            style={{
              background: 'rgba(16, 185, 129, 0.14)',
              border: '1px solid #10b981',
              color: '#10b981',
              padding: '10px 12px',
              borderRadius: '8px',
              fontSize: '0.88rem',
              marginBottom: '14px',
            }}
          >
            {successMsg}
          </div>
        )}

        <form onSubmit={handleSubmit} className="auth-form">
          {!isLogin && (
            <div className="form-group">
              <label>Username (unique)</label>
              <input
                type="text"
                placeholder="e.g. Diksha Kapoor"
                value={name}
                onChange={(e) => setName(e.target.value)}
                required
              />
            </div>
          )}

          <div className="form-group">
            <label>Email (case-sensitive, must end in .com)</label>
            <input
              type="text"
              placeholder="e.g. diksha@gmail.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />
          </div>

          <div className="form-group">
            <label>Password</label>
            <input
              type="password"
              placeholder="Minimum 4 characters"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
            />
          </div>

          {!isLogin && (
            <div className="form-group">
              <label>Starter Routine Preset</label>
              <select value={presetId} onChange={(e) => setPresetId(e.target.value)}>
                <option value="engineering-dsa">Engineering &amp; DSA (College)</option>
                <option value="exam-prep">Exam Preparation</option>
                <option value="fitness-wellness">Fitness &amp; Routine</option>
                <option value="balanced-daily">Balanced Daily</option>
              </select>
            </div>
          )}

          <button type="submit" className="btn btn-primary btn-full" disabled={loading}>
            {loading ? 'Please wait...' : isLogin ? 'Login' : 'Create Account'}
          </button>
        </form>

        <div className="auth-divider">
          <span>or</span>
        </div>

        <button
          type="button"
          className="btn btn-demo btn-full"
          onClick={handleDemoLogin}
          disabled={loading}
        >
          Demo Login
        </button>
        <p className="demo-hint">Demo credentials: demo@orbitos.com / demo123</p>
      </div>
    </div>
  );
}
