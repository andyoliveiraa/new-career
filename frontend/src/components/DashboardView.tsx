import React from 'react';
import type { AnalyticsSummary, ApplicationStats, Job } from '../types';
import { Activity, Briefcase, Send, Users, CheckCircle2, XCircle, Search, ArrowRight, ShieldCheck, Clock, Sparkles, FileText, MessageSquare } from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';
import type { TranslationKey } from '../i18n';

interface DashboardViewProps {
  stats: ApplicationStats;
  recentJobs: Job[];
  analyticsSummary?: AnalyticsSummary | null;
  onNavigateTab: (tab: string) => void;
  onOpenJobAI: (job: Job) => void;
}

export const DashboardView: React.FC<DashboardViewProps> = ({ stats, recentJobs, analyticsSummary, onNavigateTab, onOpenJobAI }) => {
  const { t } = useLanguage();
  const cards = [
    { label: t('dashboard.kpiTotal'), value: stats.total_jobs, icon: Briefcase },
    { label: t('dashboard.kpiAvailable'), value: stats.disponivel, icon: Clock },
    { label: t('dashboard.kpiApplied'), value: stats.candidatado, icon: Send },
    { label: t('dashboard.kpiInterview'), value: stats.entrevista, icon: Users },
    { label: t('dashboard.kpiPositive'), value: stats.positiva, icon: CheckCircle2 },
    { label: t('dashboard.kpiDiscarded'), value: stats.descartada, icon: XCircle },
  ];
  const applicationRate = stats.total_jobs > 0 ? ((stats.candidatado / stats.total_jobs) * 100).toFixed(1) : '0';
  const successRate = stats.candidatado > 0 ? ((stats.positiva / stats.candidatado) * 100).toFixed(1) : '0';
  const sourceCards: Array<[TranslationKey, TranslationKey]> = [
    ['dashboard.sourceNetEmpregos', 'dashboard.sourceNetEmpregosDesc'],
    ['dashboard.sourceGoogle', 'dashboard.sourceGoogleDesc'],
    ['dashboard.sourceJobSpy', 'dashboard.sourceJobSpyDesc'],
    ['dashboard.sourceAts', 'dashboard.sourceAtsDesc'],
  ];

  return (
    <div className="space-y-8">
      <section className="nc-surface relative overflow-hidden p-6 sm:p-8">
        <div className="relative z-10 max-w-2xl">
          <p className="mb-3 font-mono text-xs text-accent">Your search, in view</p>
          <h1 className="font-display text-3xl font-semibold leading-tight tracking-tight text-txt-primary sm:text-4xl">{t('dashboard.title')}</h1>
          <p className="mt-3 max-w-xl text-sm leading-6 text-txt-secondary">{t('dashboard.subtitle')}</p>
          <div className="mt-6 flex flex-wrap gap-3">
            <button onClick={() => onNavigateTab('scrapers')} className="flex min-h-10 items-center gap-2 rounded-md bg-accent-solid px-4 text-sm font-semibold text-white transition-colors hover:bg-accent-solid-hover"><Search className="h-4 w-4" aria-hidden="true" />{t('dashboard.newScan')}</button>
            <button onClick={() => onNavigateTab('jobs')} className="flex min-h-10 items-center gap-2 rounded-md border border-surface-border bg-surface-200 px-4 text-sm font-medium text-txt-primary transition-colors hover:bg-surface-300">{t('dashboard.viewJobs')}<ArrowRight className="h-4 w-4" aria-hidden="true" /></button>
          </div>
        </div>
        <div className="pointer-events-none absolute -bottom-20 -right-10 h-64 w-64 rounded-full border border-mauve/40" aria-hidden="true" />
        <div className="pointer-events-none absolute -bottom-4 right-24 h-36 w-36 rounded-full border border-rose/30" aria-hidden="true" />
      </section>

      <section aria-label="Application overview" className="grid grid-cols-2 gap-3 md:grid-cols-3 lg:grid-cols-6">
        {cards.map((card) => {
          const Icon = card.icon;
          return <article key={card.label} className="border-b border-surface-border py-3 pr-3 sm:py-4"><div className="flex items-start justify-between gap-2"><span className="text-xs leading-5 text-txt-secondary">{card.label}</span><Icon className="h-4 w-4 shrink-0 text-accent" aria-hidden="true" /></div><div className="mt-3 font-mono text-3xl font-medium tabular-nums text-txt-primary">{card.value}</div></article>;
        })}
      </section>

      <section className="grid grid-cols-1 gap-6 lg:grid-cols-[1.15fr_0.85fr]">
        <article className="nc-surface p-5 sm:p-6">
          <div className="mb-6 flex items-start justify-between gap-4"><div><p className="mb-1 font-mono text-xs text-accent">Pipeline health</p><h2 className="font-display text-lg font-semibold text-txt-primary">{t('dashboard.funnelTitle')}</h2></div><ShieldCheck className="h-5 w-5 text-blush" aria-hidden="true" /></div>
          <div className="space-y-6">
            <div><div className="mb-2 flex justify-between gap-4 text-sm"><span className="text-txt-secondary">{t('dashboard.applicationRate')}</span><span className="font-mono tabular-nums text-txt-primary">{applicationRate}%</span></div><div className="h-2 rounded-sm bg-surface-300"><div className="h-full rounded-sm bg-accent-solid" style={{ width: `${Math.min(100, Number(applicationRate))}%` }} /></div></div>
            <div><div className="mb-2 flex justify-between gap-4 text-sm"><span className="text-txt-secondary">{t('dashboard.conversionRate')}</span><span className="font-mono tabular-nums text-blush">{successRate}%</span></div><div className="h-2 rounded-sm bg-surface-300"><div className="h-full rounded-sm bg-blush" style={{ width: `${Math.min(100, Number(successRate))}%` }} /></div></div>
          </div>
        </article>
        <article className="nc-surface p-5 sm:p-6"><div className="mb-5"><p className="mb-1 font-mono text-xs text-accent">Where roles come from</p><h2 className="font-display text-lg font-semibold text-txt-primary">{t('dashboard.sourcesTitle')}</h2></div><div className="grid grid-cols-2 gap-2">{sourceCards.map(([title, desc]) => <div key={title} className="rounded-md border border-surface-border bg-surface-200 p-3"><p className="text-sm font-medium text-txt-primary">{t(title)}</p><p className="mt-1 text-xs leading-5 text-txt-muted">{t(desc)}</p></div>)}</div></article>
      </section>

      {(() => {
        const um = analyticsSummary?.user_metrics || {};
        const items = [
          { label: t('dashboard.activityScans'), value: um.scans_completed ?? um.scans_started ?? 0, icon: Search },
          { label: t('dashboard.activityFit'), value: um.ai_fit_analyses ?? 0, icon: Sparkles },
          { label: t('dashboard.activityCv'), value: um.ai_cv_tailors ?? 0, icon: FileText },
          { label: t('dashboard.activityPrep'), value: (um.ai_cover_letters ?? 0) + (um.ai_interview_preps ?? 0), icon: MessageSquare },
        ];
        return <section className="nc-surface p-5 sm:p-6"><div className="mb-5 flex flex-wrap items-center justify-between gap-3"><div className="flex items-center gap-3"><Activity className="h-5 w-5 text-accent" aria-hidden="true" /><h2 className="font-display text-lg font-semibold text-txt-primary">{t('dashboard.activityTitle')}</h2></div><span className="text-xs text-txt-muted">{t('dashboard.activityBadge')}</span></div><div className="grid grid-cols-2 gap-3 lg:grid-cols-4">{items.map((item) => { const Icon = item.icon; return <div key={item.label} className="flex items-center justify-between gap-3 rounded-md border border-surface-border bg-surface-200 p-4"><div><p className="text-xs text-txt-secondary">{item.label}</p><p className="mt-2 font-mono text-2xl tabular-nums text-txt-primary">{item.value}</p></div><Icon className="h-4 w-4 text-accent" aria-hidden="true" /></div>; })}</div></section>;
      })()}

      <section className="nc-surface p-5 sm:p-6"><div className="mb-4 flex items-center justify-between gap-4"><div><p className="mb-1 font-mono text-xs text-accent">Latest additions</p><h2 className="font-display text-lg font-semibold text-txt-primary">{t('dashboard.recentJobsTitle')}</h2></div><button onClick={() => onNavigateTab('jobs')} className="flex items-center gap-1 text-sm font-medium text-accent underline decoration-accent/40 underline-offset-4 hover:text-accent-hover">{t('dashboard.viewAll')}<ArrowRight className="h-3.5 w-3.5" aria-hidden="true" /></button></div>
        {recentJobs.length === 0 ? <div className="border-t border-surface-border py-8 text-center text-sm text-txt-muted">{t('dashboard.emptyRecent')}</div> : <div className="divide-y divide-surface-border">{recentJobs.slice(0, 5).map((job) => <div key={job.id} className="flex flex-col gap-4 py-4 sm:flex-row sm:items-center sm:justify-between"><div className="min-w-0"><div className="flex flex-wrap items-center gap-2"><span className="truncate text-sm font-medium text-txt-primary">{job.title}</span>{job.is_remote && <span className="text-xs text-blush">{t('common.remote')}</span>}<span className={`text-xs ${job.liveness_status === 'active' ? 'text-success' : job.liveness_status === 'expired' ? 'text-error' : 'text-txt-muted'}`}>• {job.liveness_status === 'active' ? t('common.active') : job.liveness_status === 'expired' ? t('common.expired') : t('common.toVerify')}</span></div><div className="mt-1 flex flex-wrap items-center gap-x-2 text-xs text-txt-secondary"><span>{job.company}</span><span aria-hidden="true">·</span><span>{job.location || '-'}</span><span aria-hidden="true">·</span><span className="font-mono text-txt-muted">{job.source}</span></div></div><div className="flex shrink-0 gap-2"><button onClick={() => onOpenJobAI(job)} className="min-h-9 rounded-md border border-surface-border bg-surface-200 px-3 text-xs font-medium text-txt-primary transition-colors hover:bg-surface-300">{t('dashboard.aiStudio')}</button><a href={job.url} target="_blank" rel="noreferrer" className="flex min-h-9 items-center rounded-md bg-accent-solid px-3 text-xs font-semibold text-white transition-colors hover:bg-accent-solid-hover">{t('dashboard.openJob')}</a></div></div>)}</div>}
      </section>
    </div>
  );
};
