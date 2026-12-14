import React from 'react';
import { ArrowLeft, Scale, ShieldCheck, FileText } from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';
import { LanguageSelector } from './LanguageSelector';
import { trackEvent } from '../firebase';

export type LegalPage = 'rgpd' | 'privacy' | 'terms';

interface LegalViewProps {
  page: LegalPage;
  onChangePage: (page: LegalPage) => void;
  onBack: () => void;
  backLabel?: string;
  showLanguageSelector?: boolean;
}

// Read: texto legal numa só coluna na medida de leitura, separado por filetes.
const PAGES = {
  rgpd: {
    title: 'legal.rgpdTitle',
    subtitle: 'legal.rgpdSubtitle',
    sections: [
      ['legal.rgpdSec1Title', 'legal.rgpdSec1Body'],
      ['legal.rgpdSec2Title', 'legal.rgpdSec2Body'],
      ['legal.rgpdSec3Title', 'legal.rgpdSec3Body'],
      ['legal.rgpdSec4Title', 'legal.rgpdSec4Body'],
      ['legal.rgpdSec5Title', 'legal.rgpdSec5Body'],
    ],
  },
  privacy: {
    title: 'legal.privacyTitle',
    subtitle: 'legal.privacySubtitle',
    sections: [
      ['legal.privSec1Title', 'legal.privSec1Body'],
      ['legal.privSec2Title', 'legal.privSec2Body'],
      ['legal.privSec3Title', 'legal.privSec3Body'],
      ['legal.privSec4Title', 'legal.privSec4Body'],
      ['legal.privSec5Title', 'legal.privSec5Body'],
    ],
  },
  terms: {
    title: 'legal.termsTitle',
    subtitle: 'legal.termsSubtitle',
    sections: [
      ['legal.termsSec1Title', 'legal.termsSec1Body'],
      ['legal.termsSec2Title', 'legal.termsSec2Body'],
      ['legal.termsSec3Title', 'legal.termsSec3Body'],
      ['legal.termsSec4Title', 'legal.termsSec4Body'],
      ['legal.termsSec5Title', 'legal.termsSec5Body'],
    ],
  },
} as const;

const TABS = [
  { page: 'rgpd', label: 'legal.rgpdTab', Icon: Scale },
  { page: 'privacy', label: 'legal.privacyTab', Icon: ShieldCheck },
  { page: 'terms', label: 'legal.termsTab', Icon: FileText },
] as const;

export const LegalView: React.FC<LegalViewProps> = ({
  page,
  onChangePage,
  onBack,
  backLabel,
  showLanguageSelector = true,
}) => {
  const { language, setLanguage, t } = useLanguage();

  const handleSwitchPage = (target: LegalPage) => {
    trackEvent('legal_page_switched', { page: target });
    onChangePage(target);
  };

  const tabClass = (active: boolean) =>
    `inline-flex min-h-hit items-center gap-2 rounded-control px-3 text-sm font-medium transition-colors ${
      active ? 'bg-paper-3 text-ink' : 'text-ink-2 hover:bg-paper-2 hover:text-ink'
    }`;

  const current = PAGES[page];

  return (
    <div className="min-h-dvh bg-paper text-ink">
      <header className="mx-auto flex w-full max-w-container flex-wrap items-center justify-between gap-3 px-4 py-4 sm:px-6">
        <button type="button" onClick={onBack} className="nc-btn min-h-hit">
          <ArrowLeft className="h-icon-sm w-icon-sm" strokeWidth={1.5} aria-hidden="true" />
          <span>{backLabel || t('legal.backToLogin')}</span>
        </button>

        <div className="flex flex-wrap items-center gap-3">
          <div className="inline-flex flex-wrap gap-1 rounded-surface border border-rule bg-surface p-1">
            {TABS.map(({ page: tab, label, Icon }) => (
              <button
                key={tab}
                type="button"
                onClick={() => handleSwitchPage(tab)}
                aria-pressed={page === tab}
                className={tabClass(page === tab)}
              >
                <Icon className="h-icon-sm w-icon-sm" strokeWidth={1.5} aria-hidden="true" />
                <span>{t(label)}</span>
              </button>
            ))}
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
          <h1 id="legal-title">{t(current.title)}</h1>
          <p className="mt-4 text-lg text-ink-2">{t(current.subtitle)}</p>

          <div className="mt-10 divide-y divide-rule border-y border-rule">
            {current.sections.map(([titleKey, bodyKey]) => (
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
