import React from 'react';
import { NavLink } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function Navbar({ theme, onToggleTheme }) {
  const { user, logout } = useAuth();

  return (
    <nav className="navbar">
      <NavLink to="/dashboard" className="nav-brand">
        Orbit<span>OS</span>
      </NavLink>

      <div className="nav-links">
        <NavLink to="/dashboard">Dashboard</NavLink>
        <NavLink to="/timetable">Timetable</NavLink>
        <NavLink to="/focus">Focus Timer</NavLink>
        <NavLink to="/presets">Presets</NavLink>
      </div>

      <div className="nav-right">
        <span className="streak-badge">Streak: {user?.streak_count || 1} days</span>
        <span className="user-pill">{user?.name}</span>
        <button className="btn btn-secondary btn-sm" onClick={onToggleTheme}>
          {theme === 'dark' ? 'Light Mode' : 'Dark Mode'}
        </button>
        <button className="btn btn-secondary btn-sm" onClick={logout}>
          Logout
        </button>
      </div>
    </nav>
  );
}
