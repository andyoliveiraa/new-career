import React, { useState } from 'react';
import { UserPlus, AlertCircle, Scale, Lock, FileText } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useLanguage } from '../context/LanguageContext';
import { LANGUAGES, type LanguageCode } from '../i18n';
import { LanguageSelector } from './LanguageSelector';

interface RegisterViewProps {
  onSwitchToLogin: () => void;
  onOpenRgpd?: () => void;
  onOpenPrivacy?: () => void;
  onOpenTerms?: () => void;
}

export const RegisterView: React.FC<RegisterViewProps> = ({ onSwitchToLogin, onOpenRgpd, onOpenPrivacy, onOpenTerms }) => {
  const { register } = useAuth();
  const { language, setLanguage, t } = useLanguage();
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [preferredLanguage, setPreferredLanguage] = useState<LanguageCode>(language);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const handleLanguagePick = (lang: LanguageCode) => {
    setPreferredLanguage(lang);
    setLanguage(lang);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    if (!fullName || !email || !password || !confirmPassword) {
      setError(t('auth.fillAllFields'));
      return;
    }
    if (password !== confirmPassword) {
      setError(t('auth.passwordsMismatch'));
      return;
    }
    if (password.length < 6) {
      setError(t('auth.passwordTooShort'));
      return;
    }
    setLoading(true);
    try {
      await register(fullName, email, password, preferredLanguage);
    } catch (err: any) {
      setError(err.message || t('auth.registerError'));
    } finally {
      setLoading(false);
    }
  };

  const invalid = error ? true : undefined;

  return (
    <div className="flex min-h-dvh flex-col bg-paper text-ink">
      <header className="mx-auto flex w-full max-w-container items-center justify-between gap-4 px-6 py-4">
        <span className="flex items-center gap-3">
          <span className="flex h-control w-control items-center justify-center rounded-control bg-ink font-display text-sm font-bold text-paper" aria-hidden="true">NC</span>
          <span className="font-display text-lg font-bold">{t('auth.brandName')}</span>
        </span>
        <LanguageSelector value={preferredLanguage} onChange={handleLanguagePick} ariaLabel={t('app.languageLabel')} />
      </header>

      <main id="main-content" className="mx-auto grid w-full max-w-container flex-1 content-center items-center gap-10 px-6 pb-12 pt-4 lg:grid-cols-[minmax(0,1fr)_minmax(0,28rem)] lg:gap-16">
        <section aria-labelledby="register-hero-title" className="min-w-0">
          <h1 id="register-hero-title" className="max-w-xl font-display text-2xl sm:text-hero">{t('auth.registerPageTitle')}</h1>
          <p className="mt-4 max-w-md text-lg text-ink-2">{t('auth.registerPageSubtitle')}</p>
        </section>

        <section aria-labelledby="register-title" className="nc-surface min-w-0 p-6 sm:p-8">
          <h2 id="register-title" className="text-xl">{t('auth.registerCardTitle')}</h2>
          <p className="mt-2 text-sm text-muted">{t('auth.registerLead')}</p>

          {error && (
            <div role="alert" className="nc-alert nc-alert--error mt-6">
              <AlertCircle className="mt-px h-icon-sm w-icon-sm shrink-0" strokeWidth={1.5} aria-hidden="true" />
              <span>{error}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="mt-6 space-y-4">
            <div>
              <label htmlFor="register-name" className="nc-label">{t('auth.fullNameLabel')}</label>
              <input id="register-name" type="text" required autoComplete="name" value={fullName} onChange={(e) => setFullName(e.target.value)} placeholder={t('auth.fullNamePlaceholder')} aria-invalid={invalid} className="nc-control w-full" />
            </div>
            <div>
              <label htmlFor="register-email" className="nc-label">{t('auth.emailLabel')}</label>
              <input id="register-email" type="email" required autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder={t('auth.emailPlaceholder')} aria-invalid={invalid} className="nc-control w-full" />
            </div>
            <div>
              <label htmlFor="register-language" className="nc-label">{t('auth.preferredLanguageLabel')}</label>
              <select id="register-language" value={preferredLanguage} onChange={(e) => handleLanguagePick(e.target.value as LanguageCode)} aria-describedby="register-language-hint" className="nc-control w-full">
                {LANGUAGES.map((lang) => <option key={lang.code} value={lang.code}>{lang.nativeName}</option>)}
              </select>
              <p id="register-language-hint" className="mt-2 text-sm text-muted">{t('auth.preferredLanguageHint')}</p>
            </div>
            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label htmlFor="register-password" className="nc-label">{t('auth.passwordLabel')}</label>
                <input id="register-password" type="password" required autoComplete="new-password" value={password} onChange={(e) => setPassword(e.target.value)} placeholder={t('auth.passwordMinPlaceholder')} aria-invalid={invalid} className="nc-control w-full" />
              </div>
              <div>
                <label htmlFor="register-confirm" className="nc-label">{t('auth.confirmPasswordLabel')}</label>
                <input id="register-confirm" type="password" required autoComplete="new-password" value={confirmPassword} onChange={(e) => setConfirmPassword(e.target.value)} placeholder={t('auth.confirmPasswordPlaceholder')} aria-invalid={invalid} className="nc-control w-full" />
              </div>
            </div>
            <button type="submit" disabled={loading} aria-busy={loading || undefined} className="nc-btn nc-btn--primary nc-btn--lg mt-2 w-full">
              {loading ? (
                <><span className="nc-spinner" aria-hidden="true" /><span>{t('app.loadingApp')}</span></>
              ) : (
                <><span>{t('auth.registerButton')}</span><UserPlus className="h-icon-sm w-icon-sm" strokeWidth={1.5} aria-hidden="true" /></>
              )}
            </button>
          </form>

          <p className="mt-6 border-t border-rule pt-6 text-sm text-ink-2">
            {t('auth.alreadyRegistered')}{' '}
            <button type="button" onClick={onSwitchToLogin} className="nc-link">{t('auth.backToLogin')}</button>
          </p>
        </section>
      </main>

      {(onOpenRgpd || onOpenPrivacy || onOpenTerms) && (
        <footer className="mx-auto flex w-full max-w-container flex-wrap items-center gap-x-6 gap-y-2 px-6 py-4 text-sm text-muted">
          {onOpenRgpd && (
            <button type="button" onClick={onOpenRgpd} className="inline-flex min-h-hit items-center gap-2 underline decoration-rule-strong transition-colors hover:text-ink">
              <Scale className="h-icon-sm w-icon-sm" strokeWidth={1.5} aria-hidden="true" />{t('legal.rgpdButton')}
            </button>
          )}
          {onOpenPrivacy && (
            <button type="button" onClick={onOpenPrivacy} className="inline-flex min-h-hit items-center gap-2 underline decoration-rule-strong transition-colors hover:text-ink">
              <Lock className="h-icon-sm w-icon-sm" strokeWidth={1.5} aria-hidden="true" />{t('legal.privacyButton')}
            </button>
          )}
          {onOpenTerms && (
            <button type="button" onClick={onOpenTerms} className="inline-flex min-h-hit items-center gap-2 underline decoration-rule-strong transition-colors hover:text-ink">
              <FileText className="h-icon-sm w-icon-sm" strokeWidth={1.5} aria-hidden="true" />{t('legal.termsButton')}
            </button>
          )}
        </footer>
      )}
    </div>
  );
};
