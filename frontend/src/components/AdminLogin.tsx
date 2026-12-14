import React, { useState } from 'react';
import { Eye, EyeOff, AlertCircle, LogIn } from 'lucide-react';

interface AdminLoginProps {
  onLogin: () => void;
}

const API_BASE = (import.meta.env.VITE_API_URL as string | undefined)?.replace(/\/+$/, '') || '/api';

export const AdminLogin: React.FC<AdminLoginProps> = ({ onLogin }) => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPwd, setShowPwd] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    if (!email || !password) {
      setError('Preencha todos os campos.');
      return;
    }
    setLoading(true);
    try {
      const res = await fetch(`${API_BASE}/admin/login`, {
        method: 'POST',
        credentials: 'same-origin',
        headers: { 'Content-Type': 'application/json', 'X-Requested-With': 'new-career' },
        body: JSON.stringify({ email, password }),
      });
      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        setError(data?.detail || 'Credenciais inválidas.');
        return;
      }
      onLogin();
    } catch {
      setError('Erro de ligação ao servidor. Tente novamente.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <main id="main-content" className="flex min-h-dvh items-center justify-center bg-paper px-4 py-12 text-ink">
      <div className="w-full max-w-sm min-w-0">
        <section aria-labelledby="admin-login-title" className="nc-surface p-6 sm:p-8">
          <h1 id="admin-login-title" className="text-xl">Painel de administração</h1>
          <p className="mt-2 text-sm text-muted">New Career: acesso restrito</p>

          <form onSubmit={handleSubmit} className="mt-6 space-y-5">
            <div>
              <label htmlFor="admin-email" className="nc-label">Email</label>
              <input
                id="admin-email"
                type="email"
                value={email}
                onChange={e => setEmail(e.target.value)}
                autoComplete="username"
                aria-invalid={error ? true : undefined}
                className="nc-control w-full"
                placeholder="admin@exemplo.com"
              />
            </div>
            <div>
              <label htmlFor="admin-password" className="nc-label">Palavra-passe</label>
              <div className="relative">
                <input
                  id="admin-password"
                  type={showPwd ? 'text' : 'password'}
                  value={password}
                  onChange={e => setPassword(e.target.value)}
                  autoComplete="current-password"
                  aria-invalid={error ? true : undefined}
                  className="nc-control min-h-hit w-full pr-12"
                  placeholder="••••••••"
                />
                <button
                  type="button"
                  onClick={() => setShowPwd(v => !v)}
                  aria-label={showPwd ? 'Ocultar palavra-passe' : 'Mostrar palavra-passe'}
                  className="absolute inset-y-0 right-0 flex w-hit items-center justify-center rounded-control text-muted transition-colors hover:text-ink focus-visible:outline-2 focus-visible:outline-focus active:text-ink-2"
                >
                  {showPwd
                    ? <EyeOff className="h-icon-sm w-icon-sm" strokeWidth={1.5} aria-hidden="true" />
                    : <Eye className="h-icon-sm w-icon-sm" strokeWidth={1.5} aria-hidden="true" />}
                </button>
              </div>
            </div>

            {error && (
              <div role="alert" className="nc-alert nc-alert--error">
                <AlertCircle className="mt-px h-icon-sm w-icon-sm shrink-0" strokeWidth={1.5} aria-hidden="true" />
                <span>{error}</span>
              </div>
            )}

            <button
              type="submit"
              disabled={loading}
              aria-busy={loading || undefined}
              className="nc-btn nc-btn--primary nc-btn--lg w-full disabled:cursor-not-allowed"
            >
              {loading ? (
                <><span className="nc-spinner" aria-hidden="true" /><span>Entrar</span></>
              ) : (
                <><span>Entrar</span><LogIn className="h-icon-sm w-icon-sm" strokeWidth={1.5} aria-hidden="true" /></>
              )}
            </button>
          </form>
        </section>

        <p className="mt-4 text-center text-sm text-muted">
          Sessão válida por 8 horas
        </p>
      </div>
    </main>
  );
};
