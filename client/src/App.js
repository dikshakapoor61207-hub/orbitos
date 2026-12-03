import React, { useEffect, useState } from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import { apiRequest } from './utils/api';
import Navbar from './components/Navbar';
import Toast from './components/Toast';
import AuthPage from './pages/AuthPage';
import Dashboard from './pages/Dashboard';
import Timetable from './pages/Timetable';
import FocusClock from './pages/FocusClock';
import Presets from './pages/Presets';

function ProtectedRoute({ children }) {
  const { user } = useAuth();
  if (!user) return <Navigate to="/login" replace />;
  return children;
}

function AppShell() {
  const { user } = useAuth();
  const [toastMsg, setToastMsg] = useState('');
  const [theme, setTheme] = useState(() => localStorage.getItem('orbitos_theme') || 'dark');

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
    localStorage.setItem('orbitos_theme', theme);
  }, [theme]);

  useEffect(() => {
    if (!user) return;
    const interval = setInterval(async () => {
      try {
        const list = await apiRequest('/reminders');
        const nowHHMM = new Date().toTimeString().slice(0, 5);
        list.forEach((r) => {
          if (!r.is_triggered && r.remind_at === nowHHMM) {
            if ('Notification' in window && Notification.permission === 'granted') {
              new Notification('OrbitOS Reminder', { body: r.title });
            }
            setToastMsg(`Reminder: ${r.title} (${r.remind_at})`);
            apiRequest(`/reminders/${r.id}/trigger`, { method: 'PUT' }).catch(() => {});
          }
        });
      } catch (e) {}
    }, 30000);

    return () => clearInterval(interval);
  }, [user]);

  const toggleTheme = () => setTheme((prev) => (prev === 'dark' ? 'light' : 'dark'));

  return (
    <div className="app-root">
      {user && <Navbar theme={theme} onToggleTheme={toggleTheme} />}
      <Routes>
        <Route
          path="/login"
          element={user ? <Navigate to="/dashboard" replace /> : <AuthPage theme={theme} onToggleTheme={toggleTheme} />}
        />
        <Route
          path="/dashboard"
          element={
            <ProtectedRoute>
              <Dashboard onNotify={setToastMsg} />
            </ProtectedRoute>
          }
        />
        <Route
          path="/timetable"
          element={
            <ProtectedRoute>
              <Timetable onNotify={setToastMsg} />
            </ProtectedRoute>
          }
        />
        <Route
          path="/focus"
          element={
            <ProtectedRoute>
              <FocusClock onNotify={setToastMsg} />
            </ProtectedRoute>
          }
        />
        <Route
          path="/presets"
          element={
            <ProtectedRoute>
              <Presets onNotify={setToastMsg} />
            </ProtectedRoute>
          }
        />
        <Route path="*" element={<Navigate to={user ? '/dashboard' : '/login'} replace />} />
      </Routes>
      <Toast message={toastMsg} onClose={() => setToastMsg('')} />
    </div>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <AppShell />
      </BrowserRouter>
    </AuthProvider>
  );
}
