import React, { useState } from 'react';
import { ArrowLeft, Mail } from 'lucide-react';
import { api } from '../api';
import { useLanguage } from '../context/LanguageContext';

export const PasswordResetView: React.FC<{ token?: string; onBack: () => void }> = ({ token, onBack }) => {
  const { t } = useLanguage();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [done, setDone] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const submit = async (event: React.FormEvent) => {
    event.preventDefault(); setError(null);
    try { if (token) { await api.confirmPasswordReset(token, password); } else { await api.requestPasswordReset(email); } setDone(true); }
    catch (err) { setError(err instanceof Error ? err.message : 'Não foi possível concluir a operação.'); }
  };
  return <main className="mx-auto flex min-h-dvh w-full max-w-container items-center px-6 py-8"><section className="w-full max-w-md rounded-card border border-rule bg-surface p-8 shadow-card">
    <button type="button" onClick={onBack} className="nc-link mb-8 inline-flex items-center gap-2"><ArrowLeft className="h-icon-sm w-icon-sm" aria-hidden="true" />{t('auth.backToLogin')}</button>
    <Mail className="mb-4 h-8 w-8 text-accent" aria-hidden="true" /><h1 className="font-display text-3xl font-bold text-ink">{token ? 'Definir nova palavra-passe' : 'Recuperar palavra-passe'}</h1>
    {done ? <p role="status" className="mt-4 text-ink-2">{token ? 'Palavra-passe alterada. Já pode iniciar sessão.' : 'Se existir uma conta com este email, receberá instruções.'}</p> : <form onSubmit={submit} className="mt-6 space-y-5">
      {!token && <div><label htmlFor="reset-email" className="nc-label">{t('auth.emailLabel')}</label><input id="reset-email" type="email" required autoComplete="email" value={email} onChange={e => setEmail(e.target.value)} className="nc-control w-full" /></div>}
      {token && <div><label htmlFor="reset-password" className="nc-label">Nova palavra-passe</label><input id="reset-password" type="password" required minLength={6} autoComplete="new-password" value={password} onChange={e => setPassword(e.target.value)} className="nc-control w-full" /></div>}
      {error && <p role="alert" className="text-sm text-danger">{error}</p>}<button type="submit" className="nc-btn nc-btn--primary nc-btn--lg w-full">{token ? 'Alterar palavra-passe' : 'Enviar instruções'}</button>
    </form>}
  </section></main>;
};
