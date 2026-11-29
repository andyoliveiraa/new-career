import React, { useState } from 'react';
import { UserPlus, ArrowLeft, AlertCircle, Globe, Scale, Lock } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useLanguage } from '../context/LanguageContext';
import { LANGUAGES, type LanguageCode } from '../i18n';
import { LanguageSelector } from './LanguageSelector';

interface RegisterViewProps {
  onSwitchToLogin: () => void;
  onOpenRgpd?: () => void;
  onOpenPrivacy?: () => void;
}

export const RegisterView: React.FC<RegisterViewProps> = ({ onSwitchToLogin, onOpenRgpd, onOpenPrivacy }) => {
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

  return (
    <main className="grid min-h-screen bg-background lg:grid-cols-[minmax(0,1fr)_minmax(460px,560px)]">
      <section className="relative hidden overflow-hidden border-r border-surface-border bg-surface-100 p-10 lg:flex lg:flex-col lg:justify-between xl:p-16">
        <div className="relative z-10 flex items-center gap-3">
          <span className="flex h-10 w-10 items-center justify-center rounded-md bg-accent-solid text-sm font-semibold text-white">NC</span>
          <span className="font-display text-lg font-semibold text-txt-primary">{t('auth.brandName')}</span>
        </div>
        <div className="relative z-10 max-w-xl">
          <p className="mb-4 font-mono text-xs uppercase tracking-[0.14em] text-accent">Build your next move</p>
          <p className="max-w-lg font-display text-5xl font-semibold leading-[1.05] tracking-tight text-txt-primary xl:text-6xl">
            {t('auth.registerPageTitle')}
          </p>
          <p className="mt-6 max-w-md text-base leading-7 text-txt-secondary">{t('auth.registerPageSubtitle')}</p>
        </div>
        <p className="relative z-10 max-w-sm text-xs leading-5 text-txt-muted">Your workspace stays focused on the decisions that move a search forward</p>
        <div className="pointer-events-none absolute right-14 top-1/2 h-72 w-72 -translate-y-1/2 rounded-full border border-mauve/30" aria-hidden="true" />
        <div className="pointer-events-none absolute right-28 top-1/2 h-44 w-44 -translate-y-1/2 rounded-full border border-blush/20" aria-hidden="true" />
      </section>

      <section className="flex min-h-screen flex-col px-4 py-6 sm:px-8 lg:px-12">
        <div className="flex justify-end">
          <LanguageSelector value={preferredLanguage} onChange={handleLanguagePick} ariaLabel={t('app.languageLabel')} />
        </div>
        <div className="mx-auto flex w-full max-w-md flex-1 flex-col justify-center py-10">
          <div className="mb-8 lg:hidden">
            <div className="mb-5 flex items-center gap-3">
              <span className="flex h-9 w-9 items-center justify-center rounded-md bg-accent-solid text-sm font-semibold text-white">NC</span>
              <span className="font-display text-lg font-semibold text-txt-primary">{t('auth.brandName')}</span>
            </div>
            <p className="text-sm text-txt-secondary">{t('auth.registerPageSubtitle')}</p>
          </div>
          <div className="mb-8">
            <p className="mb-2 font-mono text-xs text-accent">Create account</p>
            <h1 className="font-display text-3xl font-semibold tracking-tight text-txt-primary">{t('auth.registerCardTitle')}</h1>
            <p className="mt-2 text-sm leading-6 text-txt-secondary">Start with the details you want to use in your career workspace</p>
          </div>

          {error && (
            <div role="alert" className="mb-5 flex items-start gap-3 rounded-md border border-error/40 bg-error/10 p-3 text-sm text-error">
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
              <span>{error}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label htmlFor="register-name" className="mb-2 block text-sm font-medium text-txt-secondary">{t('auth.fullNameLabel')}</label>
              <input id="register-name" type="text" required autoComplete="name" value={fullName} onChange={(e) => setFullName(e.target.value)} placeholder={t('auth.fullNamePlaceholder')} className="nc-control w-full px-3.5 text-sm focus:border-accent focus:outline-none" />
            </div>
            <div>
              <label htmlFor="register-email" className="mb-2 block text-sm font-medium text-txt-secondary">{t('auth.emailLabel')}</label>
              <input id="register-email" type="email" required autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder={t('auth.emailPlaceholder')} className="nc-control w-full px-3.5 text-sm focus:border-accent focus:outline-none" />
            </div>
            <div>
              <label htmlFor="register-language" className="mb-2 flex items-center gap-2 text-sm font-medium text-txt-secondary"><Globe className="h-4 w-4 text-accent" aria-hidden="true" />{t('auth.preferredLanguageLabel')}</label>
              <select id="register-language" value={preferredLanguage} onChange={(e) => handleLanguagePick(e.target.value as LanguageCode)} className="nc-control w-full px-3.5 text-sm focus:border-accent focus:outline-none">
                {LANGUAGES.map((lang) => <option key={lang.code} value={lang.code}>{lang.nativeName}</option>)}
              </select>
              <p className="mt-1.5 text-xs text-txt-muted">{t('auth.preferredLanguageHint')}</p>
            </div>
            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label htmlFor="register-password" className="mb-2 block text-sm font-medium text-txt-secondary">{t('auth.passwordLabel')}</label>
                <input id="register-password" type="password" required autoComplete="new-password" value={password} onChange={(e) => setPassword(e.target.value)} placeholder={t('auth.passwordMinPlaceholder')} className="nc-control w-full px-3.5 text-sm focus:border-accent focus:outline-none" />
              </div>
              <div>
                <label htmlFor="register-confirm" className="mb-2 block text-sm font-medium text-txt-secondary">{t('auth.confirmPasswordLabel')}</label>
                <input id="register-confirm" type="password" required autoComplete="new-password" value={confirmPassword} onChange={(e) => setConfirmPassword(e.target.value)} placeholder={t('auth.confirmPasswordPlaceholder')} className="nc-control w-full px-3.5 text-sm focus:border-accent focus:outline-none" />
              </div>
            </div>
            <button type="submit" disabled={loading} className="mt-2 flex min-h-11 w-full items-center justify-center gap-2 rounded-md bg-accent-solid px-4 text-sm font-semibold text-white transition-colors hover:bg-accent-solid-hover disabled:cursor-not-allowed disabled:opacity-50">
              {loading ? <span className="h-4 w-4 animate-spin rounded-full border-2 border-white/30 border-t-white" aria-label={t('app.loadingApp')} /> : <><span>{t('auth.registerButton')}</span><UserPlus className="h-4 w-4" aria-hidden="true" /></>}
            </button>
          </form>

          <div className="mt-8 border-t border-surface-border pt-6 text-center">
            <p className="text-sm text-txt-secondary">{t('auth.alreadyRegistered')}{' '}
              <button type="button" onClick={onSwitchToLogin} className="inline-flex items-center gap-1 font-medium text-accent underline decoration-accent/40 underline-offset-4 hover:text-accent-hover"><ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />{t('auth.backToLogin')}</button>
            </p>
          </div>
          {(onOpenRgpd || onOpenPrivacy) && (
            <div className="mt-8 flex flex-wrap justify-center gap-4 text-xs text-txt-muted">
              {onOpenRgpd && <button type="button" onClick={onOpenRgpd} className="inline-flex items-center gap-1.5 underline decoration-surface-border underline-offset-4 hover:text-txt-primary"><Scale className="h-3.5 w-3.5" aria-hidden="true" />{t('legal.rgpdButton')}</button>}
              {onOpenPrivacy && <button type="button" onClick={onOpenPrivacy} className="inline-flex items-center gap-1.5 underline decoration-surface-border underline-offset-4 hover:text-txt-primary"><Lock className="h-3.5 w-3.5" aria-hidden="true" />{t('legal.privacyButton')}</button>}
            </div>
          )}
        </div>
      </section>
    </main>
  );
};
