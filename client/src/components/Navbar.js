import React from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function Navbar({ theme, onToggleTheme }) {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  function handleLogout() {
    logout();
    navigate('/login');
  }

  return (
    <nav className="navbar">
      <div className="nav-brand" onClick={() => navigate('/dashboard')}>
        Orbit<span>OS</span>
      </div>

      <div className="nav-links">
        <NavLink to="/dashboard" className={({ isActive }) => isActive ? 'nav-link active' : 'nav-link'}>
          Dashboard
        </NavLink>
        <NavLink to="/timetable" className={({ isActive }) => isActive ? 'nav-link active' : 'nav-link'}>
          Timetable
        </NavLink>
        <NavLink to="/focus" className={({ isActive }) => isActive ? 'nav-link active' : 'nav-link'}>
          Focus Timer
        </NavLink>
        <NavLink to="/presets" className={({ isActive }) => isActive ? 'nav-link active' : 'nav-link'}>
          Presets
        </NavLink>
      </div>

      <div className="nav-user">
        <span className="streak-pill">Streak: {user?.streak_count || 1} days</span>
        <span className="user-name">{user?.name}</span>
        <button type="button" className="btn-ghost" onClick={onToggleTheme}>
          {theme === 'dark' ? 'Light Mode' : 'Dark Mode'}
        </button>
        <button type="button" className="btn-ghost" onClick={handleLogout}>Logout</button>
      </div>
    </nav>
  );
}
