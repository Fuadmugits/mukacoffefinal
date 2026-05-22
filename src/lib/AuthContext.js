"use client";

import { createContext, useContext, useState, useEffect, useCallback, useRef } from 'react';

const AuthContext = createContext(null);

const SESSION_DURATION = 8 * 60 * 60 * 1000; // 8 hours
const ACTIVITY_TIMEOUT = 30 * 60 * 1000; // 30 minutes of inactivity → auto-logout

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const activityTimer = useRef(null);

  const logout = useCallback(() => {
    setUser(null);
    try {
      sessionStorage.removeItem('muka_user');
      sessionStorage.removeItem('muka_login_time');
    } catch (e) {
      // ignore
    }
    if (activityTimer.current) {
      clearTimeout(activityTimer.current);
    }
  }, []);

  const resetActivityTimer = useCallback(() => {
    if (activityTimer.current) {
      clearTimeout(activityTimer.current);
    }
    activityTimer.current = setTimeout(() => {
      logout();
    }, ACTIVITY_TIMEOUT);
  }, [logout]);

  useEffect(() => {
    // Check if user is already logged in (from sessionStorage)
    try {
      const saved = sessionStorage.getItem('muka_user');
      const loginTime = sessionStorage.getItem('muka_login_time');

      if (saved && loginTime) {
        const elapsed = Date.now() - parseInt(loginTime);
        if (elapsed < SESSION_DURATION) {
          setUser(JSON.parse(saved));
          resetActivityTimer();
        } else {
          // Session expired
          sessionStorage.removeItem('muka_user');
          sessionStorage.removeItem('muka_login_time');
        }
      }
    } catch (e) {
      // ignore
    }
    setLoading(false);
  }, [resetActivityTimer]);

  // Listen for user activity to reset inactivity timer
  useEffect(() => {
    if (!user) return;

    const handleActivity = () => resetActivityTimer();
    const events = ['mousedown', 'keydown', 'touchstart', 'scroll'];

    events.forEach(event => {
      window.addEventListener(event, handleActivity, { passive: true });
    });

    return () => {
      events.forEach(event => {
        window.removeEventListener(event, handleActivity);
      });
      if (activityTimer.current) {
        clearTimeout(activityTimer.current);
      }
    };
  }, [user, resetActivityTimer]);

  const login = async (pin) => {
    try {
      const res = await fetch('/api/auth', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ pin }),
      });

      const data = await res.json();

      if (data.success) {
        setUser(data.user);
        try {
          sessionStorage.setItem('muka_user', JSON.stringify(data.user));
          sessionStorage.setItem('muka_login_time', Date.now().toString());
        } catch (e) {
          // ignore
        }
        resetActivityTimer();
        return { success: true };
      }
      return { success: false, error: data.error };
    } catch (error) {
      return { success: false, error: 'Koneksi ke server gagal' };
    }
  };

  const isOwner = user?.role === 'owner';
  const isKasir = user?.role === 'kasir';

  return (
    <AuthContext.Provider value={{ user, login, logout, loading, isOwner, isKasir }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within AuthProvider');
  }
  return context;
}
