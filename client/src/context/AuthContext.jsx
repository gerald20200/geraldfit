import { createContext, useContext, useEffect, useState } from 'react';
import api from '../lib/api.js';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Require a fresh sign-in whenever the app is entered or refreshed.
    localStorage.removeItem('geraldfit_token');
    localStorage.removeItem('geraldfit_refresh_token');
    setUser(null);
    setLoading(false);
  }, []);

  function saveSession(data) {
    localStorage.setItem('geraldfit_token', data.token);
    localStorage.setItem('geraldfit_refresh_token', data.refreshToken);
    setUser(data.user);
  }

  async function authenticate(endpoint, payload) {
    const { data } = await api.post(`/auth/${endpoint}`, payload);
    if (data.token) saveSession(data);
    return data.user;
  }

  async function refreshUser() {
    const { data } = await api.get('/users/profile');
    setUser(data.user);
    return data.user;
  }

  function logout() {
    localStorage.removeItem('geraldfit_token');
    localStorage.removeItem('geraldfit_refresh_token');
    setUser(null);
  }

  return <AuthContext.Provider value={{ user, loading, login: (payload) => authenticate('login', payload), register: (payload) => authenticate('register', payload), logout, refreshUser }}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) throw new Error('useAuth must be used within AuthProvider');
  return context;
}