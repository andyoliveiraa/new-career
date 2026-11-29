import React, { useState } from 'react';
import { LogIn, ArrowRight, AlertCircle, Scale, Lock } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useLanguage } from '../context/LanguageContext';
import { LanguageSelector } from './LanguageSelector';

interface LoginViewProps {
  onSwitchToRegister: () => void;
  onOpenRgpd: () => void;
  onOpenPrivacy: () => void;
}

export const LoginView: React.FC<LoginViewProps> = ({ onSwitchToRegister, onOpenRgpd, onOpenPrivacy }) => {
  const { login } = useAuth();
  const { language, setLanguage, t } = useLanguage();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    if (!email || !password) {
      setError(t('auth.fillAllFields'));
      return;
    }
    setLoading(true);
    try {
      await login(email, password);
    } catch (err: any) {
      setError(err.message || t('auth.loginError'));
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="grid min-h-screen bg-background lg:grid-cols-[minmax(0,1fr)_minmax(420px,520px)]">
      <section className="relative hidden overflow-hidden border-r border-surface-border bg-surface-100 p-10 lg:flex lg:flex-col lg:justify-between xl:p-16">
        <div className="relative z-10 flex items-center gap-3">
          <span className="flex h-10 w-10 items-center justify-center rounded-md bg-accent-solid text-sm font-semibold text-white">NC</span>
          <span className="font-display text-lg font-semibold text-txt-primary">{t('auth.brandName')}</span>
        </div>
        <div className="relative z-10 max-w-xl">
          <p className="mb-4 font-mono text-xs uppercase tracking-[0.14em] text-accent">A clearer route forward</p>
          <p className="max-w-lg font-display text-5xl font-semibold leading-[1.05] tracking-tight text-txt-primary xl:text-6xl">
            {t('auth.brandSubtitle')}
          </p>
          <p className="mt-6 max-w-md text-base leading-7 text-txt-secondary">
            Keep roles, applications, your CV and the next useful action in one calm workspace
          </p>
        </div>
        <div className="relative z-10 flex items-center gap-3 text-xs text-txt-muted">
          <span className="h-2 w-2 rounded-full bg-accent-solid" aria-hidden="true" />
          <span>Private by design</span>
        </div>
        <div className="pointer-events-none absolute bottom-24 right-16 h-64 w-64 rounded-full border border-mauve/30" aria-hidden="true" />
        <div className="pointer-events-none absolute bottom-36 right-28 h-40 w-40 rounded-full border border-blush/20" aria-hidden="true" />
      </section>

      <section className="flex min-h-screen flex-col px-4 py-6 sm:px-8 lg:px-12">
        <div className="flex justify-end">
          <LanguageSelector value={language} onChange={setLanguage} ariaLabel={t('app.languageLabel')} />
        </div>
        <div className="mx-auto flex w-full max-w-md flex-1 flex-col justify-center py-12">
          <div className="mb-8 lg:hidden">
            <div className="mb-5 flex items-center gap-3">
              <span className="flex h-9 w-9 items-center justify-center rounded-md bg-accent-solid text-sm font-semibold text-white">NC</span>
              <span className="font-display text-lg font-semibold text-txt-primary">{t('auth.brandName')}</span>
            </div>
            <p className="text-sm text-txt-secondary">{t('auth.brandSubtitle')}</p>
          </div>
          <div className="mb-8">
            <p className="mb-2 font-mono text-xs text-accent">Sign in</p>
            <h1 className="font-display text-3xl font-semibold tracking-tight text-txt-primary">{t('auth.loginTitle')}</h1>
            <p className="mt-2 text-sm leading-6 text-txt-secondary">Access your applications and continue where you left off</p>
          </div>

          {error && (
            <div role="alert" className="mb-5 flex items-start gap-3 rounded-md border border-error/40 bg-error/10 p-3 text-sm text-error">
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
              <span>{error}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-5">
            <div>
              <label htmlFor="login-email" className="mb-2 block text-sm font-medium text-txt-secondary">{t('auth.emailLabel')}</label>
              <input id="login-email" type="email" required autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder={t('auth.emailPlaceholder')} className="nc-control w-full px-3.5 text-sm transition-colors focus:border-accent focus:outline-none" />
            </div>
            <div>
              <label htmlFor="login-password" className="mb-2 block text-sm font-medium text-txt-secondary">{t('auth.passwordLabel')}</label>
              <input id="login-password" type="password" required autoComplete="current-password" value={password} onChange={(e) => setPassword(e.target.value)} placeholder={t('auth.passwordPlaceholder')} className="nc-control w-full px-3.5 text-sm transition-colors focus:border-accent focus:outline-none" />
            </div>
            <button type="submit" disabled={loading} className="flex min-h-11 w-full items-center justify-center gap-2 rounded-md bg-accent-solid px-4 text-sm font-semibold text-background transition-colors hover:bg-accent-solid-hover disabled:cursor-not-allowed disabled:opacity-50">
              {loading ? <span className="h-4 w-4 animate-spin rounded-full border-2 border-background/30 border-t-background" aria-label={t('app.loadingApp')} /> : <><span>{t('auth.loginButton')}</span><LogIn className="h-4 w-4" aria-hidden="true" /></>}
            </button>
          </form>

          <div className="mt-8 border-t border-surface-border pt-6 text-center">
            <p className="text-sm text-txt-secondary">{t('auth.noAccount')}{' '}
              <button type="button" onClick={onSwitchToRegister} className="inline-flex items-center gap-1 font-medium text-accent underline decoration-accent/40 underline-offset-4 transition-colors hover:text-accent-hover">
                <span>{t('auth.createAccountLink')}</span><ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
              </button>
            </p>
          </div>
          <div className="mt-8 flex flex-wrap justify-center gap-4 text-xs text-txt-muted">
            <button type="button" onClick={onOpenRgpd} className="inline-flex items-center gap-1.5 underline decoration-surface-border underline-offset-4 hover:text-txt-primary"><Scale className="h-3.5 w-3.5" aria-hidden="true" />{t('legal.rgpdButton')}</button>
            <button type="button" onClick={onOpenPrivacy} className="inline-flex items-center gap-1.5 underline decoration-surface-border underline-offset-4 hover:text-txt-primary"><Lock className="h-3.5 w-3.5" aria-hidden="true" />{t('legal.privacyButton')}</button>
          </div>
        </div>
      </section>
    </main>
  );
};
