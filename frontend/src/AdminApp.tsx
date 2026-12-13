import React, { useEffect, useState } from 'react';
import { AdminLogin } from './components/AdminLogin';
import { AdminDashboard } from './components/AdminDashboard';

const API_BASE = (import.meta.env.VITE_API_URL as string | undefined)?.replace(/\/+$/, '') || '/api';

type SessionState = 'checking' | 'in' | 'out';

// A sessão de admin vive num cookie HttpOnly (path /api/admin); nada é guardado em storage.
export const AdminApp: React.FC = () => {
  const [session, setSession] = useState<SessionState>('checking');

  useEffect(() => {
    try {
      sessionStorage.removeItem('nc_admin_token');
    } catch {
      // storage may be unavailable
    }
    let cancelled = false;
    fetch(`${API_BASE}/admin/session`, { credentials: 'same-origin' })
      .then((res) => { if (!cancelled) setSession(res.ok ? 'in' : 'out'); })
      .catch(() => { if (!cancelled) setSession('out'); });
    return () => { cancelled = true; };
  }, []);

  const handleLogin = () => setSession('in');

  const handleLogout = () => {
    void fetch(`${API_BASE}/admin/logout`, {
      method: 'POST',
      credentials: 'same-origin',
      headers: { 'X-Requested-With': 'new-career' },
    }).catch(() => {});
    setSession('out');
  };

  if (session === 'checking') {
    return (
      <main id="main-content" aria-busy="true" className="flex min-h-dvh items-center justify-center gap-3 bg-paper px-4 text-sm text-muted">
        <span className="nc-spinner" aria-hidden="true" />
        <span>A verificar sessão</span>
      </main>
    );
  }
  if (session === 'out') return <AdminLogin onLogin={handleLogin} />;
  return <AdminDashboard onLogout={handleLogout} />;
};

export default AdminApp;
