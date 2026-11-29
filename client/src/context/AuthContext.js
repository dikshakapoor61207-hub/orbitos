import React, { createContext, useContext, useState, useEffect } from 'react';
import { apiRequest } from '../utils/api';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  async function reloadUser() {
    const token = localStorage.getItem('orbitos_token');
    if (!token) {
      setLoading(false);
      return;
    }
    try {
      const me = await apiRequest('/auth/me');
      setUser(me);
    } catch (err) {
      localStorage.removeItem('orbitos_token');
      setUser(null);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    reloadUser();
  }, []);

  function login(token, userData) {
    localStorage.setItem('orbitos_token', token);
    setUser(userData);
  }

  function logout() {
    localStorage.removeItem('orbitos_token');
    setUser(null);
  }

  return (
    <AuthContext.Provider value={{ user, loading, login, logout, reloadUser }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  return useContext(AuthContext);
}
