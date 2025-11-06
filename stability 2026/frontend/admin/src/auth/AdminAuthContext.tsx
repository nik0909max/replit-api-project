import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import type { AdminUser, LoginResponse } from '../types';

interface AdminAuthContextValue {
  user: AdminUser | null;
  loading: boolean;
  error: string | null;
  login: (email: string, password: string) => Promise<boolean>;
  logout: () => Promise<void>;
  refresh: () => Promise<void>;
}

const AdminAuthContext = createContext<AdminAuthContextValue | undefined>(undefined);

const STORAGE_KEY = 'stability2026_admin_user';

export const AdminAuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<AdminUser | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const refresh = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch('/api/auth/me', {
        credentials: 'include',
      });

      if (!res.ok) {
        setUser(null);
        return;
      }

      const data = (await res.json()) as AdminUser | { error?: string };

      // Basic shape check
      if ('error' in data) {
        setUser(null);
        return;
      }

      if (data.role !== 'admin') {
        setUser(null);
        setError('Access denied: admin role required.');
        return;
      }

      setUser(data as AdminUser);
      // Cache for UX only; session itself is cookie-based
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
    } catch (e) {
      console.error('[AdminAuth] Failed to refresh session', e);
      setUser(null);
    } finally {
      setLoading(false);
    }
  }, []);

  const login = useCallback(async (email: string, password: string) => {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({ email, password }),
      });

      let data: LoginResponse | null = null;
      try {
        data = (await res.json()) as LoginResponse;
      } catch (parseErr) {
        console.error('[AdminAuth] Failed to parse login response', parseErr);
      }

      if (!res.ok) {
        const msg = data?.error ||
          (res.status === 401
            ? 'Invalid credentials'
            : `Login failed with status ${res.status}`);
        setError(msg);
        return false;
      }

      if (data?.requires2FA) {
        setError('This account requires 2FA. Please use the main portal for 2FA login for now.');
        return false;
      }

      if (!data?.user || data.user.role !== 'admin') {
        setError('Access denied: admin role required.');
        return false;
      }

      setUser(data.user);
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(data.user));
      return true;
    } catch (e) {
      console.error('[AdminAuth] Login error', e);
      setError('Could not reach the server. Please ensure the backend is running and try again.');
      return false;
    } finally {
      setLoading(false);
    }
  }, []);

  const logout = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      await fetch('/api/auth/logout', { credentials: 'include' });
    } catch (e) {
      console.error('[AdminAuth] Logout error', e);
    } finally {
      setUser(null);
      window.localStorage.removeItem(STORAGE_KEY);
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    // Try to hydrate from localStorage for instant UI, then verify with backend
    try {
      const cached = window.localStorage.getItem(STORAGE_KEY);
      if (cached) {
        const parsed = JSON.parse(cached) as AdminUser;
        if (parsed.role === 'admin') {
          setUser(parsed);
        }
      }
    } catch {
      // ignore cache errors
    }

    void refresh();
  }, [refresh]);

  const value: AdminAuthContextValue = {
    user,
    loading,
    error,
    login,
    logout,
    refresh,
  };

  return <AdminAuthContext.Provider value={value}>{children}</AdminAuthContext.Provider>;
};

export const useAdminAuth = (): AdminAuthContextValue => {
  const ctx = useContext(AdminAuthContext);
  if (!ctx) {
    throw new Error('useAdminAuth must be used within AdminAuthProvider');
  }
  return ctx;
};
