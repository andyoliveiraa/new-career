import React, { useState } from 'react';
import { LogIn, AlertCircle, Scale, Lock, FileText } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useLanguage } from '../context/LanguageContext';
import { LanguageSelector } from './LanguageSelector';

interface LoginViewProps {
  onSwitchToRegister: () => void;
  onOpenRgpd: () => void;
  onOpenPrivacy: () => void;
  onOpenTerms: () => void;
  onForgotPassword: () => void;
}
// As etapas reais do registo de candidaturas, cada uma no seu compartimento (motivo 1 do DESIGN.md).
const STAGES = [
  { key: 'jobs.statusDisponivel', tint: 'bg-tint-5' },
  { key: 'jobs.statusCandidatado', tint: 'bg-tint-3' },
  { key: 'jobs.statusEntrevista', tint: 'bg-tint-2' },
  { key: 'jobs.statusPositiva', tint: 'bg-tint-4' },
] as const;

export const LoginView: React.FC<LoginViewProps> = ({ onSwitchToRegister, onOpenRgpd, onOpenPrivacy, onOpenTerms, onForgotPassword }) => {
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
    <div className="flex min-h-dvh flex-col bg-paper text-ink">
      <header className="mx-auto flex w-full max-w-container items-center justify-between gap-4 px-6 py-4">
        <span className="flex items-center gap-3">
          <span className="flex h-control w-control items-center justify-center rounded-control bg-ink font-display text-sm font-bold text-paper" aria-hidden="true">NC</span>
          <span className="font-display text-lg font-bold">{t('auth.brandName')}</span>
        </span>
        <LanguageSelector value={language} onChange={setLanguage} ariaLabel={t('app.languageLabel')} />
      </header>

      <main id="main-content" className="mx-auto grid w-full max-w-container flex-1 content-center items-center gap-10 px-6 pb-12 pt-4 lg:grid-cols-[minmax(0,1fr)_minmax(0,25rem)] lg:gap-16">
        <section aria-labelledby="login-hero-title" className="min-w-0">
          <h1 id="login-hero-title" className="max-w-xl font-display text-2xl sm:text-hero">{t('auth.brandSubtitle')}</h1>
          <p className="mt-4 max-w-md text-lg text-ink-2">{t('auth.brandLead')}</p>
          <ol aria-label={t('auth.stagesLabel')} className="mt-10 hidden max-w-xl grid-cols-4 gap-2 sm:grid">
            {STAGES.map((stage) => (
              <li key={stage.key} className={`min-w-0 rounded-surface border border-rule px-3 pb-3 pt-10 text-sm font-medium text-ink ${stage.tint}`}>
                {t(stage.key)}
              </li>
            ))}
          </ol>
        </section>

        <section aria-labelledby="login-title" className="nc-surface min-w-0 p-6 sm:p-8">
          <h2 id="login-title" className="text-xl">{t('auth.loginTitle')}</h2>
          <p className="mt-2 text-sm text-muted">{t('auth.loginLead')}</p>

          {error && (
            <div role="alert" className="nc-alert nc-alert--error mt-6">
              <AlertCircle className="mt-px h-icon-sm w-icon-sm shrink-0" strokeWidth={1.5} aria-hidden="true" />
              <span>{error}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="mt-6 space-y-5" noValidate={false}>
            <div>
              <label htmlFor="login-email" className="nc-label">{t('auth.emailLabel')}</label>
              <input id="login-email" type="email" required autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder={t('auth.emailPlaceholder')} aria-invalid={error ? true : undefined} className="nc-control w-full" />
            </div>
            <div>
              <label htmlFor="login-password" className="nc-label">{t('auth.passwordLabel')}</label>
              <input id="login-password" type="password" required autoComplete="current-password" value={password} onChange={(e) => setPassword(e.target.value)} placeholder={t('auth.passwordPlaceholder')} aria-invalid={error ? true : undefined} className="nc-control w-full" />
            </div>
            <button type="button" onClick={onForgotPassword} className="nc-link text-sm">Esqueci-me da palavra-passe</button>
            <button type="submit" disabled={loading} aria-busy={loading || undefined} className="nc-btn nc-btn--primary nc-btn--lg w-full">
              {loading ? (
                <><span className="nc-spinner" aria-hidden="true" /><span>{t('app.loadingApp')}</span></>
              ) : (
                <><span>{t('auth.loginButton')}</span><LogIn className="h-icon-sm w-icon-sm" strokeWidth={1.5} aria-hidden="true" /></>
              )}
            </button>
          </form>

          <p className="mt-6 border-t border-rule pt-6 text-sm text-ink-2">
            {t('auth.noAccount')}{' '}
            <button type="button" onClick={onSwitchToRegister} className="nc-link">{t('auth.createAccountLink')}</button>
          </p>
        </section>
      </main>

      <footer className="mx-auto flex w-full max-w-container flex-wrap items-center gap-x-6 gap-y-2 px-6 py-4 text-sm text-muted">
        <span>{t('auth.privateNote')}</span>
        <button type="button" onClick={onOpenRgpd} className="inline-flex min-h-hit items-center gap-2 underline decoration-rule-strong transition-colors hover:text-ink">
          <Scale className="h-icon-sm w-icon-sm" strokeWidth={1.5} aria-hidden="true" />{t('legal.rgpdButton')}
        </button>
        <button type="button" onClick={onOpenPrivacy} className="inline-flex min-h-hit items-center gap-2 underline decoration-rule-strong transition-colors hover:text-ink">
          <Lock className="h-icon-sm w-icon-sm" strokeWidth={1.5} aria-hidden="true" />{t('legal.privacyButton')}
        </button>
        <button type="button" onClick={onOpenTerms} className="inline-flex min-h-hit items-center gap-2 underline decoration-rule-strong transition-colors hover:text-ink">
          <FileText className="h-icon-sm w-icon-sm" strokeWidth={1.5} aria-hidden="true" />{t('legal.termsButton')}
        </button>
      </footer>
    </div>
  );
};
