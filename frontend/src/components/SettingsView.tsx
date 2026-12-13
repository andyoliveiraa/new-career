import React, { useState, useEffect } from 'react';
import type { UserSettings, TestKeyResult, TestWebhookResult } from '../types';
import { api } from '../api';
import { useToast } from '../context/ToastContext';
import { useAuth } from '../context/AuthContext';
import { useLanguage } from '../context/LanguageContext';
import { LANGUAGES, type LanguageCode } from '../i18n';
import { trackEvent } from '../firebase';
import {
  CheckCircle2, AlertCircle, Eye, EyeOff, Save, ExternalLink,
  ChevronDown, ChevronUp, ShieldCheck, Check, Trash2, Send
} from 'lucide-react';

interface KeyCardConfig {
  provider: 'gemini' | 'openai' | 'groq' | 'serpapi' | 'jsearch';
  titleKey: 'settings.providerGeminiTitle' | 'settings.providerGroqTitle' | 'settings.providerOpenaiTitle' | 'settings.providerSerpapiTitle' | 'settings.providerJsearchTitle';
  badgeKey: 'settings.providerGeminiBadge' | 'settings.providerGroqBadge' | 'settings.providerOpenaiBadge' | 'settings.providerSerpapiBadge' | 'settings.providerJsearchBadge';
  descKey: 'settings.providerGeminiDesc' | 'settings.providerGroqDesc' | 'settings.providerOpenaiDesc' | 'settings.providerSerpapiDesc' | 'settings.providerJsearchDesc';
  docsUrl: string;
  placeholder: string;
  field: 'gemini_api_key' | 'openai_api_key' | 'groq_api_key' | 'serpapi_api_key' | 'jsearch_api_key';
  hasField: 'has_gemini_key' | 'has_openai_key' | 'has_groq_key' | 'has_serpapi_key' | 'has_jsearch_key';
  maskedField: 'gemini_api_key_masked' | 'openai_api_key_masked' | 'groq_api_key_masked' | 'serpapi_api_key_masked' | 'jsearch_api_key_masked';
}

const PROVIDERS: KeyCardConfig[] = [
  {
    provider: 'gemini',
    titleKey: 'settings.providerGeminiTitle',
    badgeKey: 'settings.providerGeminiBadge',
    descKey: 'settings.providerGeminiDesc',
    docsUrl: 'https://aistudio.google.com/app/apikey',
    placeholder: 'AIzaSy...',
    field: 'gemini_api_key',
    hasField: 'has_gemini_key',
    maskedField: 'gemini_api_key_masked'
  },
  {
    provider: 'groq',
    titleKey: 'settings.providerGroqTitle',
    badgeKey: 'settings.providerGroqBadge',
    descKey: 'settings.providerGroqDesc',
    docsUrl: 'https://console.groq.com/keys',
    placeholder: 'gsk_...',
    field: 'groq_api_key',
    hasField: 'has_groq_key',
    maskedField: 'groq_api_key_masked'
  },
  {
    provider: 'openai',
    titleKey: 'settings.providerOpenaiTitle',
    badgeKey: 'settings.providerOpenaiBadge',
    descKey: 'settings.providerOpenaiDesc',
    docsUrl: 'https://platform.openai.com/api-keys',
    placeholder: 'sk-proj-...',
    field: 'openai_api_key',
    hasField: 'has_openai_key',
    maskedField: 'openai_api_key_masked'
  },
  {
    provider: 'serpapi',
    titleKey: 'settings.providerSerpapiTitle',
    badgeKey: 'settings.providerSerpapiBadge',
    descKey: 'settings.providerSerpapiDesc',
    docsUrl: 'https://serpapi.com/manage-api-key',
    placeholder: '64-char key...',
    field: 'serpapi_api_key',
    hasField: 'has_serpapi_key',
    maskedField: 'serpapi_api_key_masked'
  },
  {
    provider: 'jsearch',
    titleKey: 'settings.providerJsearchTitle',
    badgeKey: 'settings.providerJsearchBadge',
    descKey: 'settings.providerJsearchDesc',
    docsUrl: 'https://rapidapi.com/letscrape-6bRBa3QguO5/api/jsearch',
    placeholder: 'RapidAPI-Key...',
    field: 'jsearch_api_key',
    hasField: 'has_jsearch_key',
    maskedField: 'jsearch_api_key_masked'
  }
];

export const SettingsView: React.FC = () => {
  const { showToast } = useToast();
  const { updatePreferredLanguage } = useAuth();
  const { language, t } = useLanguage();
  const [settings, setSettings] = useState<UserSettings | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [saveSuccessMsg, setSaveSuccessMsg] = useState('');

  const [secretDrafts, setSecretDrafts] = useState<Record<string, string>>({});
  const [clearedSecrets, setClearedSecrets] = useState<Record<string, boolean>>({});

  const [showWebhookUrl, setShowWebhookUrl] = useState(false);
  const [showKeys, setShowKeys] = useState<Record<string, boolean>>({});

  const [testingWebhook, setTestingWebhook] = useState(false);
  const [webhookTestResult, setWebhookTestResult] = useState<TestWebhookResult | null>(null);

  const [testingKey, setTestingKey] = useState<Record<string, boolean>>({});
  const [keyResults, setKeyResults] = useState<Record<string, TestKeyResult>>({});

  const [showDiscordGuide, setShowDiscordGuide] = useState(false);

  useEffect(() => {
    loadSettings();
  }, []);

  const loadSettings = async () => {
    setLoading(true);
    try {
      const data = await api.getUserSettings();
      setSettings(data);
      setSecretDrafts({});
      setClearedSecrets({});
    } catch (err: any) {
      showToast(err.message || t('settings.toastLoadError'), 'error');
    } finally {
      setLoading(false);
    }
  };

  const handleLanguageSelect = async (lang: LanguageCode) => {
    try {
      await updatePreferredLanguage(lang);
      showToast(t('app.toastLanguageUpdated'), 'success');
    } catch {
      showToast(t('app.toastLanguageError'), 'error');
    }
  };

  const handleFieldChange = (field: keyof UserSettings, value: any) => {
    if (!settings) return;
    setSettings({ ...settings, [field]: value });
  };

  const handleSecretDraftChange = (field: string, value: string) => {
    setSecretDrafts(prev => ({ ...prev, [field]: value }));
    if (value.trim()) {
      setClearedSecrets(prev => ({ ...prev, [field]: false }));
    }
  };

  const handleClearSecret = (field: string) => {
    setSecretDrafts(prev => ({ ...prev, [field]: '' }));
    setClearedSecrets(prev => ({ ...prev, [field]: true }));
  };

  const toggleShowKey = (provider: string) => {
    setShowKeys(prev => ({ ...prev, [provider]: !prev[provider] }));
  };

  const handleSaveSettings = async () => {
    if (!settings) return;
    setSaving(true);
    try {
      const payload: Partial<UserSettings> = {
        discord_notify_on_new_jobs: settings.discord_notify_on_new_jobs,
        discord_notify_on_status_change: settings.discord_notify_on_status_change,
        primary_ai_provider: settings.primary_ai_provider,
      };

      const secretKeys = [
        'discord_webhook_url',
        'gemini_api_key',
        'openai_api_key',
        'groq_api_key',
        'serpapi_api_key',
        'jsearch_api_key'
      ] as const;

      for (const sk of secretKeys) {
        if (clearedSecrets[sk]) {
          payload[sk] = '';
        } else if (secretDrafts[sk] && secretDrafts[sk].trim()) {
          payload[sk] = secretDrafts[sk].trim();
        }
      }

      const updated = await api.updateUserSettings(payload);
      setSettings(updated);
      setSecretDrafts({});
      setClearedSecrets({});
      trackEvent('settings_saved', {
        primary_ai_provider: updated.primary_ai_provider,
        has_discord_webhook: updated.has_discord_webhook,
      });
      setSaveSuccessMsg(t('settings.saveSuccess'));
      showToast(t('settings.toastSaved'), 'success');
      setTimeout(() => setSaveSuccessMsg(''), 3500);
    } catch (err: any) {
      showToast(err.message || t('settings.toastSaveError'), 'error');
    } finally {
      setSaving(false);
    }
  };

  const handleTestWebhook = async () => {
    setTestingWebhook(true);
    setWebhookTestResult(null);
    try {
      const draft = secretDrafts['discord_webhook_url']?.trim();
      const res = await api.testDiscordWebhook(draft || undefined);
      setWebhookTestResult(res);
    } catch (err: any) {
      setWebhookTestResult({
        success: false,
        message: err.message || t('settings.webhookErrorFallback')
      });
    } finally {
      setTestingWebhook(false);
    }
  };

  const handleTestKey = async (provider: string, field: string) => {
    setTestingKey(prev => ({ ...prev, [provider]: true }));
    try {
      const draftVal = secretDrafts[field]?.trim();
      const res = await api.testApiKey(provider, draftVal || undefined);
      setKeyResults(prev => ({ ...prev, [provider]: res }));
    } catch (err: any) {
      setKeyResults(prev => ({
        ...prev,
        [provider]: {
          provider,
          valid: false,
          status: 'error',
          message: err.message || t('settings.testRequestError')
        }
      }));
    } finally {
      setTestingKey(prev => ({ ...prev, [provider]: false }));
    }
  };

  const handleTestAllKeys = async () => {
    if (!settings) return;
    for (const p of PROVIDERS) {
      const hasDraft = Boolean(secretDrafts[p.field]?.trim());
      const hasSaved = Boolean(settings[p.hasField]) && !clearedSecrets[p.field];
      if (hasDraft || hasSaved) {
        handleTestKey(p.provider, p.field);
      }
    }
  };

  if (loading) {
    return (
      <div role="status" className="flex min-h-96 items-center justify-center gap-3 text-sm text-muted">
        <span className="nc-spinner" aria-hidden="true" />
        <span>{t('settings.loading')}</span>
      </div>
    );
  }

  const webhookConfigured = Boolean(settings?.has_discord_webhook) && !clearedSecrets['discord_webhook_url'];

  const iconBtn = 'flex h-hit w-hit shrink-0 items-center justify-center rounded-control text-muted transition-colors hover:bg-paper-2 hover:text-ink focus-visible:text-ink active:bg-paper-3 disabled:cursor-not-allowed';
  const choiceBtn = (selected: boolean) =>
    `rounded-control border p-3 text-left transition-colors focus-visible:border-focus active:bg-paper-3 ${
      selected ? 'border-accent bg-accent-soft text-ink' : 'border-rule bg-surface text-ink-2 hover:border-rule-strong hover:text-ink'
    }`;

  const resultNote = (ok: boolean, title: string | undefined, message: string, details?: string) => (
    <div role={ok ? 'status' : 'alert'} className={`nc-alert ${ok ? '' : 'nc-alert--error'}`}>
      {ok
        ? <CheckCircle2 className="mt-px h-icon-sm w-icon-sm shrink-0 text-accent-deep" strokeWidth={2} aria-hidden="true" />
        : <AlertCircle className="mt-px h-icon-sm w-icon-sm shrink-0" strokeWidth={2} aria-hidden="true" />}
      <div className="min-w-0 space-y-1">
        {title && <p className="font-medium">{title}</p>}
        <p>{message}</p>
        {details && <p className="text-muted">{details}</p>}
      </div>
    </div>
  );

  return (
    <div className="mx-auto max-w-4xl space-y-8">
      <header className="flex flex-col justify-between gap-4 md:flex-row md:items-end">
        <div className="min-w-0">
          <h1>{t('settings.title')}</h1>
          <p className="mt-2 max-w-measure text-ink-2">{t('settings.subtitle')}</p>
        </div>
        <button type="button" onClick={handleSaveSettings} disabled={saving} aria-busy={saving || undefined} className="nc-btn nc-btn--primary">
          {saving
            ? <span className="nc-spinner" aria-hidden="true" />
            : <Save className="h-icon-sm w-icon-sm" strokeWidth={2} aria-hidden="true" />}
          <span>{saving ? t('common.saving') : t('settings.saveSettings')}</span>
        </button>
      </header>

      {saveSuccessMsg && resultNote(true, undefined, saveSuccessMsg)}

      <section aria-labelledby="settings-language-title" className="nc-surface space-y-4 p-6">
        <div>
          <h2 id="settings-language-title" className="text-lg">{t('settings.languageCardTitle')}</h2>
          <p className="mt-1 text-sm text-muted">{t('settings.languageCardDesc')}</p>
        </div>
        <div className="grid grid-cols-2 gap-2 sm:grid-cols-4 lg:grid-cols-7">
          {LANGUAGES.map((lang) => {
            const isSelected = language === lang.code;
            return (
              <button key={lang.code} type="button" onClick={() => handleLanguageSelect(lang.code)} aria-pressed={isSelected} className={`${choiceBtn(isSelected)} min-h-hit text-center`}>
                <span className="block text-sm font-medium">{lang.nativeName}</span>
                <span className="mt-1 block text-sm text-muted">{lang.code}</span>
              </button>
            );
          })}
        </div>
      </section>

      <section aria-labelledby="settings-discord-title" className="nc-surface space-y-6 p-6">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="min-w-0">
            <h2 id="settings-discord-title" className="text-lg">{t('settings.discordTitle')}</h2>
            <p className="mt-1 text-sm text-muted">{t('settings.discordDesc')}</p>
          </div>
          <span className={`inline-flex items-center gap-2 text-sm ${webhookConfigured ? 'text-accent-deep' : 'text-muted'}`}>
            {webhookConfigured && <CheckCircle2 className="h-icon-sm w-icon-sm shrink-0" strokeWidth={2} aria-hidden="true" />}
            {webhookConfigured
              ? t('settings.configured', { masked: settings?.discord_webhook_url_masked || t('common.active') })
              : t('settings.notConfigured')}
          </span>
        </div>

        <div>
          <label htmlFor="settings-discord-url" className="nc-label">{t('settings.discordUrlLabel')}</label>
          <div className="flex flex-wrap items-center gap-2">
            <div className="relative min-w-0 flex-1">
              <input
                id="settings-discord-url"
                type={showWebhookUrl ? 'text' : 'password'}
                value={secretDrafts['discord_webhook_url'] ?? ''}
                onChange={(e) => handleSecretDraftChange('discord_webhook_url', e.target.value)}
                placeholder={
                  webhookConfigured
                    ? t('settings.discordPlaceholderSaved', { masked: settings?.discord_webhook_url_masked || '' })
                    : 'https://discord.com/api/webhooks/1234567890/...'
                }
                className="nc-control w-full pr-12"
              />
              <button
                type="button"
                onClick={() => setShowWebhookUrl(!showWebhookUrl)}
                className={`${iconBtn} absolute right-0 top-1/2 -translate-y-1/2`}
                title={showWebhookUrl ? t('settings.hideUrl') : t('settings.showUrl')}
                aria-label={showWebhookUrl ? t('settings.hideUrl') : t('settings.showUrl')}
                aria-pressed={showWebhookUrl}
              >
                {showWebhookUrl
                  ? <EyeOff className="h-icon-sm w-icon-sm" strokeWidth={2} aria-hidden="true" />
                  : <Eye className="h-icon-sm w-icon-sm" strokeWidth={2} aria-hidden="true" />}
              </button>
            </div>

            {webhookConfigured && (
              <button type="button" onClick={() => handleClearSecret('discord_webhook_url')} className={`${iconBtn} hover:text-error`} title={t('settings.removeWebhook')} aria-label={t('settings.removeWebhook')}>
                <Trash2 className="h-icon-sm w-icon-sm" strokeWidth={2} aria-hidden="true" />
              </button>
            )}

            <button type="button" onClick={handleTestWebhook} disabled={testingWebhook} aria-busy={testingWebhook || undefined} className="nc-btn">
              {testingWebhook
                ? <span className="nc-spinner" aria-hidden="true" />
                : <Send className="h-icon-sm w-icon-sm" strokeWidth={2} aria-hidden="true" />}
              <span>{testingWebhook ? t('settings.testing') : t('settings.testWebhook')}</span>
            </button>
          </div>
        </div>

        {webhookTestResult && resultNote(
          webhookTestResult.success,
          webhookTestResult.success ? t('settings.webhookSuccessTitle') : t('settings.webhookFailTitle'),
          webhookTestResult.message,
        )}

        <div className="divide-y divide-rule border-y border-rule">
          <label className="flex min-h-hit cursor-pointer items-center justify-between gap-4 py-3">
            <span className="min-w-0">
              <span className="block text-sm font-medium text-ink">{t('settings.alertNewJobsTitle')}</span>
              <span className="mt-1 block text-sm text-muted">{t('settings.alertNewJobsDesc')}</span>
            </span>
            <input
              type="checkbox"
              checked={settings?.discord_notify_on_new_jobs || false}
              onChange={(e) => handleFieldChange('discord_notify_on_new_jobs', e.target.checked)}
              className="h-icon-sm w-icon-sm shrink-0 cursor-pointer accent-accent"
            />
          </label>
          <label className="flex min-h-hit cursor-pointer items-center justify-between gap-4 py-3">
            <span className="min-w-0">
              <span className="block text-sm font-medium text-ink">{t('settings.alertStatusTitle')}</span>
              <span className="mt-1 block text-sm text-muted">{t('settings.alertStatusDesc')}</span>
            </span>
            <input
              type="checkbox"
              checked={settings?.discord_notify_on_status_change || false}
              onChange={(e) => handleFieldChange('discord_notify_on_status_change', e.target.checked)}
              className="h-icon-sm w-icon-sm shrink-0 cursor-pointer accent-accent"
            />
          </label>
        </div>

        <div>
          <button
            type="button"
            onClick={() => setShowDiscordGuide(!showDiscordGuide)}
            aria-expanded={showDiscordGuide}
            aria-controls="settings-discord-guide"
            className="flex min-h-hit w-full items-center justify-between gap-4 rounded-control text-left text-sm font-medium text-ink-2 transition-colors hover:text-ink active:text-ink"
          >
            <span>{t('settings.discordGuideToggle')}</span>
            {showDiscordGuide
              ? <ChevronUp className="h-icon-sm w-icon-sm" strokeWidth={2} aria-hidden="true" />
              : <ChevronDown className="h-icon-sm w-icon-sm" strokeWidth={2} aria-hidden="true" />}
          </button>
          {showDiscordGuide && (
            <ol id="settings-discord-guide" className="mt-2 max-w-measure space-y-2 text-sm text-ink-2">
              <li>{t('settings.discordStep1')}</li>
              <li>{t('settings.discordStep2')}</li>
              <li>{t('settings.discordStep3')}</li>
            </ol>
          )}
        </div>
      </section>

      <section aria-labelledby="settings-keys-title" className="nc-surface p-6">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="min-w-0">
            <h2 id="settings-keys-title" className="text-lg">{t('settings.apiKeysTitle')}</h2>
            <p className="mt-1 text-sm text-muted">{t('settings.apiKeysDesc')}</p>
          </div>
          <button type="button" onClick={handleTestAllKeys} className="nc-btn">
            <ShieldCheck className="h-icon-sm w-icon-sm" strokeWidth={2} aria-hidden="true" />
            <span>{t('settings.testAllKeys')}</span>
          </button>
        </div>

        <ul className="mt-6 divide-y divide-rule border-t border-rule">
          {PROVIDERS.map((item) => {
            const draftVal = secretDrafts[item.field] ?? '';
            const hasSaved = Boolean(settings?.[item.hasField]) && !clearedSecrets[item.field];
            const maskedPreview = settings?.[item.maskedField];
            const isTesting = testingKey[item.provider];
            const result = keyResults[item.provider];
            const isVisible = showKeys[item.provider];
            const inputId = `settings-key-${item.provider}`;

            return (
              <li key={item.provider} className="space-y-3 py-6">
                <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
                  <div className="flex min-w-0 flex-wrap items-baseline gap-x-4 gap-y-1">
                    <h3 className="text-md">{t(item.titleKey)}</h3>
                    <span className="text-sm text-muted">{t(item.badgeKey)}</span>
                    {hasSaved && (
                      <span className="inline-flex items-center gap-2 text-sm text-accent-deep">
                        <CheckCircle2 className="h-icon-sm w-icon-sm shrink-0" strokeWidth={2} aria-hidden="true" />
                        {t('settings.keyConfigured', { masked: maskedPreview || '' })}
                      </span>
                    )}
                  </div>
                  <a href={item.docsUrl} target="_blank" rel="noreferrer" className="nc-link inline-flex min-h-hit items-center gap-2 text-sm">
                    {t('settings.getKey')}
                    <ExternalLink className="h-icon-sm w-icon-sm" strokeWidth={2} aria-hidden="true" />
                  </a>
                </div>

                <p className="max-w-measure text-sm text-ink-2">{t(item.descKey)}</p>

                <div>
                  <label htmlFor={inputId} className="visually-hidden">{t(item.titleKey)}</label>
                  <div className="flex flex-wrap items-center gap-2">
                    <div className="relative min-w-0 flex-1">
                      <input
                        id={inputId}
                        aria-label={t(item.titleKey)}
                        type={isVisible ? 'text' : 'password'}
                        value={draftVal}
                        onChange={(e) => handleSecretDraftChange(item.field, e.target.value)}
                        placeholder={
                          hasSaved
                            ? t('settings.keyPlaceholderSaved', { masked: maskedPreview || '' })
                            : item.placeholder
                        }
                        className="nc-control w-full pr-12"
                      />
                      <button
                        type="button"
                        onClick={() => toggleShowKey(item.provider)}
                        className={`${iconBtn} absolute right-0 top-1/2 -translate-y-1/2`}
                        title={isVisible ? t('settings.hide') : t('settings.show')}
                        aria-label={isVisible ? t('settings.hide') : t('settings.show')}
                        aria-pressed={isVisible}
                      >
                        {isVisible
                          ? <EyeOff className="h-icon-sm w-icon-sm" strokeWidth={2} aria-hidden="true" />
                          : <Eye className="h-icon-sm w-icon-sm" strokeWidth={2} aria-hidden="true" />}
                      </button>
                    </div>

                    {hasSaved && (
                      <button type="button" onClick={() => handleClearSecret(item.field)} className={`${iconBtn} hover:text-error`} title={t('settings.removeKey')} aria-label={t('settings.removeKey')}>
                        <Trash2 className="h-icon-sm w-icon-sm" strokeWidth={2} aria-hidden="true" />
                      </button>
                    )}

                    <button type="button" onClick={() => handleTestKey(item.provider, item.field)} disabled={isTesting} aria-busy={isTesting || undefined} className="nc-btn">
                      {isTesting && <span className="nc-spinner" aria-hidden="true" />}
                      <span>{isTesting ? t('settings.testing') : t('settings.testConnection')}</span>
                    </button>
                  </div>
                </div>

                {result && resultNote(result.valid, undefined, result.message, result.details ?? undefined)}
              </li>
            );
          })}
        </ul>
      </section>

      <section aria-labelledby="settings-ai-title" className="nc-surface space-y-4 p-6">
        <div>
          <h2 id="settings-ai-title" className="text-lg">{t('settings.primaryAiTitle')}</h2>
          <p className="mt-1 text-sm text-muted">{t('settings.primaryAiDesc')}</p>
        </div>

        <div className="grid grid-cols-1 gap-2 sm:grid-cols-3">
          {[
            { id: 'gemini', title: 'Google Gemini', desc: t('settings.optGeminiDesc') },
            { id: 'groq', title: 'Groq (Llama 3.3)', desc: t('settings.optGroqDesc') },
            { id: 'openai', title: 'OpenAI (GPT-4o)', desc: t('settings.optOpenaiDesc') }
          ].map(opt => {
            const isSelected = (settings?.primary_ai_provider || 'gemini') === opt.id;
            return (
              <button key={opt.id} type="button" onClick={() => handleFieldChange('primary_ai_provider', opt.id)} aria-pressed={isSelected} className={choiceBtn(isSelected)}>
                <span className="flex items-center justify-between gap-2">
                  <span className="text-sm font-medium text-ink">{opt.title}</span>
                  {isSelected && <Check className="h-icon-sm w-icon-sm text-accent-deep" strokeWidth={2} aria-hidden="true" />}
                </span>
                <span className="mt-1 block text-sm text-muted">{opt.desc}</span>
              </button>
            );
          })}
        </div>

        <p className="border-t border-rule pt-4 text-sm text-muted">{t('settings.fallbackNotice')}</p>
      </section>
    </div>
  );
};
