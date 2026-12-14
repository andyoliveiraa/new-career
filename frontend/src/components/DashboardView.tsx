import React from 'react';
import type { AnalyticsSummary, ApplicationStats, Job } from '../types';
import { Search } from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';
import type { TranslationKey } from '../i18n';
import { StatusGlyph } from './StatusGlyph';

interface DashboardViewProps {
  stats: ApplicationStats;
  recentJobs: Job[];
  analyticsSummary?: AnalyticsSummary | null;
  onNavigateTab: (tab: string) => void;
  onOpenJobAI: (job: Job) => void;
}

export const DashboardView: React.FC<DashboardViewProps> = ({ stats, recentJobs, analyticsSummary, onNavigateTab, onOpenJobAI }) => {
  const { t } = useLanguage();
  // Assinatura: o funil em compartimentos (motivo 1), com os números reais da API.
  const compartments = [
    { label: t('dashboard.kpiAvailable'), value: stats.disponivel, tint: 'bg-tint-5' },
    { label: t('dashboard.kpiApplied'), value: stats.candidatado, tint: 'bg-tint-3' },
    { label: t('dashboard.kpiInterview'), value: stats.entrevista, tint: 'bg-tint-2' },
    { label: t('dashboard.kpiPositive'), value: stats.positiva, tint: 'bg-tint-4' },
    { label: t('dashboard.kpiDiscarded'), value: stats.descartada, tint: 'bg-paper-3' },
  ];
  const applicationRate = stats.total_jobs > 0 ? ((stats.candidatado / stats.total_jobs) * 100).toFixed(1) : '0';
  const successRate = stats.candidatado > 0 ? ((stats.positiva / stats.candidatado) * 100).toFixed(1) : '0';
  const sourceCards: Array<[TranslationKey, TranslationKey]> = [
    ['dashboard.sourceNetEmpregos', 'dashboard.sourceNetEmpregosDesc'],
    ['dashboard.sourceGoogle', 'dashboard.sourceGoogleDesc'],
    ['dashboard.sourceJobSpy', 'dashboard.sourceJobSpyDesc'],
    ['dashboard.sourceAts', 'dashboard.sourceAtsDesc'],
  ];
  const um = analyticsSummary?.user_metrics || {};
  const activity = [
    { label: t('dashboard.activityScans'), value: um.scans_completed ?? um.scans_started ?? 0 },
    { label: t('dashboard.activityFit'), value: um.ai_fit_analyses ?? 0 },
    { label: t('dashboard.activityCv'), value: um.ai_cv_tailors ?? 0 },
    { label: t('dashboard.activityPrep'), value: (um.ai_cover_letters ?? 0) + (um.ai_interview_preps ?? 0) },
  ];
  const rates = [
    { label: t('dashboard.applicationRate'), value: applicationRate },
    { label: t('dashboard.conversionRate'), value: successRate },
  ];

  return (
    <div className="space-y-10">
      <header className="flex flex-wrap items-end justify-between gap-6">
        <div className="min-w-0">
          <h1>{t('dashboard.title')}</h1>
          <p className="mt-2 max-w-measure text-ink-2">{t('dashboard.subtitle')}</p>
        </div>
        <div className="flex flex-wrap gap-3">
          <button type="button" onClick={() => onNavigateTab('jobs')} className="nc-btn">{t('dashboard.viewJobs')}</button>
          <button type="button" onClick={() => onNavigateTab('scrapers')} className="nc-btn nc-btn--primary">
            <Search className="h-icon-sm w-icon-sm" strokeWidth={1.5} aria-hidden="true" />{t('dashboard.newScan')}
          </button>
        </div>
      </header>

      <section aria-labelledby="funnel-title">
        <div className="mb-4 flex flex-wrap items-baseline justify-between gap-3">
          <h2 id="funnel-title" className="text-lg">{t('dashboard.funnelTitle')}</h2>
          <p className="text-sm text-muted">{t('dashboard.kpiTotal')} <span className="num font-medium text-ink">{stats.total_jobs}</span></p>
        </div>
        {stats.total_jobs === 0 ? (
          <div className="nc-surface px-6 py-12 text-center">
            <p className="mx-auto max-w-measure text-ink-2">{t('dashboard.emptyFunnel')}</p>
            <button type="button" onClick={() => onNavigateTab('scrapers')} className="nc-btn nc-btn--primary mt-4">
              <Search className="h-icon-sm w-icon-sm" strokeWidth={1.5} aria-hidden="true" />{t('dashboard.newScan')}
            </button>
          </div>
        ) : (
        <>
        <ol className="grid grid-cols-2 gap-2 sm:grid-cols-3 lg:grid-cols-5">
          {compartments.map((c) => (
            <li key={c.label} className={`flex min-w-0 flex-col justify-between gap-6 rounded-surface border border-rule p-4 ${c.tint}`}>
              <span className="text-sm font-medium text-ink">{c.label}</span>
              <span className="num text-2xl font-medium text-ink">{c.value}</span>
            </li>
          ))}
        </ol>
        <dl className="mt-6 grid gap-6 sm:grid-cols-2">
          {rates.map((r) => (
            <div key={r.label}>
              <div className="mb-2 flex justify-between gap-4 text-sm">
                <dt className="text-ink-2">{r.label}</dt>
                <dd className="num font-medium text-ink">{r.value}%</dd>
              </div>
              <div className="h-2 rounded-pill bg-paper-3" aria-hidden="true">
                <div className="h-full rounded-pill bg-accent" style={{ width: `${Math.min(100, Number(r.value))}%` }} />
              </div>
            </div>
          ))}
        </dl>
        </>
        )}
      </section>

      {stats.total_jobs > 0 && (
      <section aria-labelledby="recent-title" className="nc-surface p-6">
        <div className="mb-2 flex flex-wrap items-center justify-between gap-4">
          <h2 id="recent-title" className="text-lg">{t('dashboard.recentJobsTitle')}</h2>
          <button type="button" onClick={() => onNavigateTab('jobs')} className="nc-link text-sm">{t('dashboard.viewAll')}</button>
        </div>
        {recentJobs.length === 0 ? (
          <div className="border-t border-rule py-8">
            <p className="text-ink-2">{t('dashboard.emptyRecent')}</p>
            <button type="button" onClick={() => onNavigateTab('scrapers')} className="nc-btn mt-4">
              <Search className="h-icon-sm w-icon-sm" strokeWidth={1.5} aria-hidden="true" />{t('dashboard.newScan')}
            </button>
          </div>
        ) : (
          <ul className="divide-y divide-rule">
            {recentJobs.slice(0, 5).map((job) => (
              <li key={job.id} className="flex flex-col gap-4 py-4 sm:flex-row sm:items-center sm:justify-between">
                <div className="min-w-0">
                  <p className="truncate font-medium text-ink">{job.title}</p>
                  <div className="mt-1 flex flex-wrap items-center gap-x-4 gap-y-1 text-sm text-ink-2">
                    <span>{job.company}</span>
                    <span>{job.location || '-'}</span>
                    <span className="text-muted">{job.source}</span>
                    {job.is_remote && <span>{t('common.remote')}</span>}
                    <StatusGlyph status={job.liveness_status} />
                  </div>
                </div>
                <div className="flex shrink-0 gap-2">
                  <button type="button" onClick={() => onOpenJobAI(job)} className="nc-btn">{t('dashboard.aiStudio')}</button>
                  <a href={job.url} target="_blank" rel="noreferrer" className="nc-btn">{t('dashboard.openJob')}</a>
                </div>
              </li>
            ))}
          </ul>
        )}
      </section>
      )}

      <div className="grid gap-10 lg:grid-cols-2">
        <section aria-labelledby="activity-title">
          <div className="mb-4 flex flex-wrap items-baseline justify-between gap-3">
            <h2 id="activity-title" className="text-lg">{t('dashboard.activityTitle')}</h2>
            <span className="text-sm text-muted">{t('dashboard.activityBadge')}</span>
          </div>
          <dl className="divide-y divide-rule border-y border-rule">
            {activity.map((item) => (
              <div key={item.label} className="flex items-baseline justify-between gap-4 py-3">
                <dt className="text-sm text-ink-2">{item.label}</dt>
                <dd className="num text-lg font-medium text-ink">{item.value}</dd>
              </div>
            ))}
          </dl>
        </section>

        <section aria-labelledby="sources-title">
          <h2 id="sources-title" className="mb-4 text-lg">{t('dashboard.sourcesTitle')}</h2>
          <dl className="divide-y divide-rule border-y border-rule">
            {sourceCards.map(([title, desc]) => (
              <div key={title} className="py-3">
                <dt className="text-sm font-medium text-ink">{t(title)}</dt>
                <dd className="mt-1 text-sm text-muted">{t(desc)}</dd>
              </div>
            ))}
          </dl>
        </section>
      </div>
    </div>
  );
};
