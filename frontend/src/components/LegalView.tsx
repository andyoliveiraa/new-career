import React from 'react';
import { ArrowLeft, Scale, ShieldCheck } from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';
import { LanguageSelector } from './LanguageSelector';
import { trackEvent } from '../firebase';

interface LegalViewProps {
  page: 'rgpd' | 'privacy';
  onChangePage: (page: 'rgpd' | 'privacy') => void;
  onBack: () => void;
  backLabel?: string;
  showLanguageSelector?: boolean;
}

export const LegalView: React.FC<LegalViewProps> = ({
  page,
  onChangePage,
  onBack,
  backLabel,
  showLanguageSelector = true,
}) => {
  const { language, setLanguage, t } = useLanguage();

  const handleSwitchPage = (target: 'rgpd' | 'privacy') => {
    trackEvent('legal_page_switched', { page: target });
    onChangePage(target);
  };

  const tabClass = (active: boolean) =>
    `inline-flex min-h-hit items-center gap-2 rounded-control px-3 text-sm font-medium transition-colors ${
      active ? 'bg-paper-3 text-ink' : 'text-ink-2 hover:bg-paper-2 hover:text-ink'
    }`;

  // Read: texto legal intocado, numa só coluna na medida de leitura, separado por filetes.
  const sections = page === 'rgpd'
    ? [
        ['legal.rgpdSec1Title', 'legal.rgpdSec1Body'],
        ['legal.rgpdSec2Title', 'legal.rgpdSec2Body'],
        ['legal.rgpdSec3Title', 'legal.rgpdSec3Body'],
        ['legal.rgpdSec4Title', 'legal.rgpdSec4Body'],
        ['legal.rgpdSec5Title', 'legal.rgpdSec5Body'],
      ] as const
    : [
        ['legal.privSec1Title', 'legal.privSec1Body'],
        ['legal.privSec2Title', 'legal.privSec2Body'],
        ['legal.privSec3Title', 'legal.privSec3Body'],
        ['legal.privSec4Title', 'legal.privSec4Body'],
        ['legal.privSec5Title', 'legal.privSec5Body'],
      ] as const;

  return (
    <div className="min-h-dvh bg-paper text-ink">
      <header className="mx-auto flex w-full max-w-container flex-wrap items-center justify-between gap-3 px-4 py-4 sm:px-6">
        <button type="button" onClick={onBack} className="nc-btn min-h-hit">
          <ArrowLeft className="h-icon-sm w-icon-sm" strokeWidth={1.5} aria-hidden="true" />
          <span>{backLabel || t('legal.backToLogin')}</span>
        </button>

        <div className="flex flex-wrap items-center gap-3">
          <div className="inline-flex gap-1 rounded-surface border border-rule bg-surface p-1">
            <button
              type="button"
              onClick={() => handleSwitchPage('rgpd')}
              aria-pressed={page === 'rgpd'}
              className={tabClass(page === 'rgpd')}
            >
              <Scale className="h-icon-sm w-icon-sm" strokeWidth={1.5} aria-hidden="true" />
              <span>{t('legal.rgpdTab')}</span>
            </button>
            <button
              type="button"
              onClick={() => handleSwitchPage('privacy')}
              aria-pressed={page === 'privacy'}
              className={tabClass(page === 'privacy')}
            >
              <ShieldCheck className="h-icon-sm w-icon-sm" strokeWidth={1.5} aria-hidden="true" />
              <span>{t('legal.privacyTab')}</span>
            </button>
          </div>

          {showLanguageSelector && (
            <LanguageSelector
              value={language}
              onChange={setLanguage}
              ariaLabel={t('app.languageLabel')}
              compact
            />
          )}
        </div>
      </header>

      <main id="main-content" className="mx-auto w-full max-w-container px-4 pb-16 pt-6 sm:px-6 sm:pt-10">
        <article aria-labelledby="legal-title" className="max-w-measure">
          <h1 id="legal-title">
            {page === 'rgpd' ? t('legal.rgpdTitle') : t('legal.privacyTitle')}
          </h1>
          <p className="mt-4 text-lg text-ink-2">
            {page === 'rgpd' ? t('legal.rgpdSubtitle') : t('legal.privacySubtitle')}
          </p>

          <div className="mt-10 divide-y divide-rule border-y border-rule">
            {sections.map(([titleKey, bodyKey]) => (
              <section key={titleKey} className="py-8">
                <h2 className="text-lg">{t(titleKey)}</h2>
                <p className="mt-3 text-ink-2">{t(bodyKey)}</p>
              </section>
            ))}
          </div>
        </article>
      </main>
    </div>
  );
};
