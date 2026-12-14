import React, { useState } from 'react';
import type { Job, ManualJobPayload } from '../types';
import {
  Search, MapPin, ExternalLink, RefreshCw, Send,
  Trash2, Columns, List, Plus, Download, ShieldCheck, X, ChevronDown
} from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';
import { StatusGlyph } from './StatusGlyph';

interface JobsViewProps {
  jobs: Job[];
  totalJobs: number;
  onStartScan: () => void;
  loading: boolean;
  onRefresh: () => void;
  onMarkApplied: (jobId: number) => void;
  onCheckLiveness: (jobId: number) => void;
  onCheckLivenessBatch: () => Promise<void>;
  onCreateManualJob: (payload: ManualJobPayload) => Promise<void>;
  onExportJobs: (format: 'csv' | 'json') => Promise<void>;
  onUpdateStatus: (jobId: number, status: string) => void;
  onDeleteJob: (jobId: number) => void;
  onOpenJobAI: (job: Job) => void;
  filterQuery: string;
  setFilterQuery: (q: string) => void;
  filterLocation: string;
  setFilterLocation: (l: string) => void;
  filterSource: string;
  setFilterSource: (s: string) => void;
  filterStatus: string;
  setFilterStatus: (s: string) => void;
  filterLiveness: string;
  setFilterLiveness: (l: string) => void;
  filterRemoteOnly: boolean;
  setFilterRemoteOnly: (r: boolean) => void;
  sortBy: 'created_at' | 'match_score' | 'distance_km';
  setSortBy: (s: 'created_at' | 'match_score' | 'distance_km') => void;
}

export const JobsView: React.FC<JobsViewProps> = ({
  jobs,
  totalJobs,
  onStartScan,
  loading,
  onRefresh,
  onMarkApplied,
  onCheckLiveness,
  onCheckLivenessBatch,
  onCreateManualJob,
  onExportJobs,
  onUpdateStatus,
  onDeleteJob,
  onOpenJobAI,
  filterQuery,
  setFilterQuery,
  filterLocation,
  setFilterLocation,
  filterSource,
  setFilterSource,
  filterStatus,
  setFilterStatus,
  filterLiveness,
  setFilterLiveness,
  filterRemoteOnly,
  setFilterRemoteOnly,
  sortBy,
  setSortBy,
}) => {
  const { t } = useLanguage();
  const [viewMode, setViewMode] = useState<'list' | 'kanban'>('list');
  const [checkingLivenessId, setCheckingLivenessId] = useState<number | null>(null);
  const [checkingBatch, setCheckingBatch] = useState(false);
  const [confirmDeleteId, setConfirmDeleteId] = useState<number | null>(null);
  const [exportOpen, setExportOpen] = useState(false);

  const hasFilters = Boolean(filterQuery || filterLocation || filterSource || filterStatus || filterLiveness || filterRemoteOnly);
  // Sem vagas nenhumas: convida a pesquisar. Com filtros sem resultado: oferece limpar os filtros.
  const showNoJobs = totalJobs === 0 || !hasFilters;
  const clearFilters = () => {
    setFilterQuery('');
    setFilterLocation('');
    setFilterSource('');
    setFilterStatus('');
    setFilterLiveness('');
    setFilterRemoteOnly(false);
  };

  const [showAddModal, setShowAddModal] = useState(false);
  const [manualUrl, setManualUrl] = useState('');
  const [manualTitle, setManualTitle] = useState('');
  const [manualCompany, setManualCompany] = useState('');
  const [manualLocation, setManualLocation] = useState('');
  const [manualSalary, setManualSalary] = useState('');
  const [manualRemote, setManualRemote] = useState(false);
  const [manualDesc, setManualDesc] = useState('');
  const [addingJob, setAddingJob] = useState(false);

  // Etapas do funil: cada uma no seu compartimento (motivo 1 do DESIGN.md). Negativa e descartada ficam neutras.
  const statusColumns = [
    { id: 'disponivel', label: t('jobs.statusDisponivel'), color: 'bg-tint-5' },
    { id: 'avaliada', label: t('jobs.statusAvaliada'), color: 'bg-tint-6' },
    { id: 'em_preparacao', label: t('jobs.statusEmPreparacao'), color: 'bg-tint-7' },
    { id: 'candidatado', label: t('jobs.statusCandidatado'), color: 'bg-tint-3' },
    { id: 'entrevista', label: t('jobs.statusEntrevista'), color: 'bg-tint-2' },
    { id: 'positiva', label: t('jobs.statusPositiva'), color: 'bg-tint-4' },
    { id: 'negativa', label: t('jobs.statusNegativa'), color: 'bg-paper-3' },
    { id: 'descartada', label: t('jobs.statusDescartada'), color: 'bg-paper-3' }
  ];

  const handleLiveness = async (jobId: number) => {
    setCheckingLivenessId(jobId);
    try {
      await onCheckLiveness(jobId);
    } finally {
      setCheckingLivenessId(null);
    }
  };

  const handleBatchLiveness = async () => {
    setCheckingBatch(true);
    try {
      await onCheckLivenessBatch();
    } finally {
      setCheckingBatch(false);
    }
  };

  const handleAddManualSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!manualUrl.trim()) return;
    setAddingJob(true);
    try {
      await onCreateManualJob({
        url: manualUrl.trim(),
        title: manualTitle.trim() || undefined,
        company: manualCompany.trim() || undefined,
        location: manualLocation.trim() || undefined,
        salary: manualSalary.trim() || undefined,
        is_remote: manualRemote,
        description: manualDesc.trim() || undefined,
      });
      setShowAddModal(false);
      setManualUrl('');
      setManualTitle('');
      setManualCompany('');
      setManualLocation('');
      setManualSalary('');
      setManualRemote(false);
      setManualDesc('');
    } finally {
      setAddingJob(false);
    }
  };

  const iconBtn = 'flex h-hit w-hit shrink-0 items-center justify-center rounded-control text-muted transition-colors hover:bg-paper-2 hover:text-ink active:bg-paper-3 disabled:cursor-not-allowed disabled:text-rule-strong';
  const toggleBtn = (active: boolean) =>
    `flex min-h-control items-center gap-2 rounded-control px-3 text-sm font-medium transition-colors active:bg-paper-3 ${
      active ? 'bg-paper-3 text-ink' : 'text-ink-2 hover:bg-paper-2 hover:text-ink'
    }`;

  return (
    <div className="space-y-8">
      <header className="flex flex-col justify-between gap-4 lg:flex-row lg:items-end">
        <div className="min-w-0">
          <h1>{t('jobs.title')}</h1>
          <p className="num mt-2 text-sm text-muted">{t('jobs.foundCount', { count: jobs.length })}</p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button type="button" onClick={() => setShowAddModal(true)} className="nc-btn nc-btn--primary">
            <Plus className="h-icon-sm w-icon-sm" strokeWidth={1.5} aria-hidden="true" />
            {t('jobs.addJob')}
          </button>

          <button
            type="button"
            onClick={handleBatchLiveness}
            disabled={checkingBatch || jobs.length === 0}
            aria-busy={checkingBatch || undefined}
            className="nc-btn disabled:cursor-not-allowed"
            title={t('jobs.batchLivenessTooltip')}
          >
            {checkingBatch
              ? <span className="nc-spinner" aria-hidden="true" />
              : <ShieldCheck className="h-icon-sm w-icon-sm" strokeWidth={1.5} aria-hidden="true" />}
            {checkingBatch ? t('jobs.checkingLiveness') : t('jobs.batchLiveness')}
          </button>

          <div
            className="relative"
            onKeyDown={(e) => { if (e.key === 'Escape') setExportOpen(false); }}
            onBlur={(e) => { if (!e.currentTarget.contains(e.relatedTarget as Node | null)) setExportOpen(false); }}
          >
            <button
              type="button"
              onClick={() => setExportOpen((o) => !o)}
              aria-expanded={exportOpen}
              aria-haspopup="menu"
              disabled={jobs.length === 0}
              className="nc-btn disabled:cursor-not-allowed"
            >
              <Download className="h-icon-sm w-icon-sm" strokeWidth={1.5} aria-hidden="true" />
              {t('jobs.exportMenu')}
              <ChevronDown className="h-icon-sm w-icon-sm" strokeWidth={1.5} aria-hidden="true" />
            </button>
            {exportOpen && (
              <div role="menu" className="absolute end-0 z-dropdown mt-2 flex min-w-full flex-col rounded-control border border-rule bg-surface p-1">
                {(['csv', 'json'] as const).map((format) => (
                  <button
                    key={format}
                    type="button"
                    role="menuitem"
                    onClick={() => { setExportOpen(false); onExportJobs(format); }}
                    title={t(format === 'csv' ? 'jobs.exportCsvTooltip' : 'jobs.exportJsonTooltip')}
                    className="min-h-control rounded-control px-3 text-start text-sm text-ink transition-colors hover:bg-paper-2"
                  >
                    {format.toUpperCase()}
                  </button>
                ))}
              </div>
            )}
          </div>

          <div className="flex gap-1 rounded-control border border-rule p-1">
            <button type="button" onClick={() => setViewMode('list')} aria-pressed={viewMode === 'list'} className={toggleBtn(viewMode === 'list')}>
              <List className="h-icon-sm w-icon-sm" strokeWidth={1.5} aria-hidden="true" />
              {t('jobs.listMode')}
            </button>
            <button type="button" onClick={() => setViewMode('kanban')} aria-pressed={viewMode === 'kanban'} className={toggleBtn(viewMode === 'kanban')}>
              <Columns className="h-icon-sm w-icon-sm" strokeWidth={1.5} aria-hidden="true" />
              {t('jobs.kanbanMode')}
            </button>
          </div>

          <button
            type="button"
            onClick={onRefresh}
            disabled={loading}
            aria-busy={loading || undefined}
            className={iconBtn}
            title={t('jobs.refreshTooltip')}
            aria-label={t('jobs.refreshTooltip')}
          >
            <RefreshCw className={`h-icon-sm w-icon-sm ${loading ? 'motion-safe:animate-spin' : ''}`} strokeWidth={1.5} aria-hidden="true" />
          </button>
        </div>
      </header>

      <div className="nc-surface space-y-3 p-3">
        <div className="flex flex-col gap-3 sm:flex-row">
        <div className="relative min-w-0 flex-1">
          <Search className="pointer-events-none absolute start-3 top-1/2 h-icon-sm w-icon-sm -translate-y-1/2 text-muted" strokeWidth={1.5} aria-hidden="true" />
          <input
            type="text"
            aria-label={t('jobs.searchPlaceholder')}
            placeholder={t('jobs.searchPlaceholder')}
            value={filterQuery}
            onChange={(e) => setFilterQuery(e.target.value)}
            className="nc-control w-full ps-10"
          />
        </div>

        <div className="relative w-full sm:w-1/3">
          <MapPin className="pointer-events-none absolute start-3 top-1/2 h-icon-sm w-icon-sm -translate-y-1/2 text-muted" strokeWidth={1.5} aria-hidden="true" />
          <input
            type="text"
            aria-label={t('jobs.locationPlaceholder')}
            placeholder={t('jobs.locationPlaceholder')}
            value={filterLocation}
            onChange={(e) => setFilterLocation(e.target.value)}
            className="nc-control w-full ps-10"
          />
        </div>
        </div>

        <div className="flex flex-wrap items-center gap-3">

        <select value={filterSource} onChange={(e) => setFilterSource(e.target.value)} aria-label={t('jobs.allSources')} className="nc-control text-sm">
          <option value="">{t('jobs.allSources')}</option>
          <option value="netempregos">Net-Empregos</option>
          <option value="google">Google Jobs</option>
          <option value="linkedin">LinkedIn</option>
          <option value="indeed">Indeed</option>
          <option value="greenhouse">Greenhouse (ATS)</option>
          <option value="lever">Lever (ATS)</option>
          <option value="ashby">Ashby (ATS)</option>
          <option value="manual">{t('jobs.sourceManual')}</option>
        </select>

        <select value={filterStatus} onChange={(e) => setFilterStatus(e.target.value)} aria-label={t('jobs.allStatuses')} className="nc-control text-sm">
          <option value="">{t('jobs.allStatuses')}</option>
          {statusColumns.map((c) => (
            <option key={c.id} value={c.id}>{c.label}</option>
          ))}
        </select>

        <select value={filterLiveness} onChange={(e) => setFilterLiveness(e.target.value)} aria-label={t('jobs.livenessTooltip')} className="nc-control text-sm">
          <option value="">{t('jobs.anyLiveness')}</option>
          <option value="active">{t('common.active')}</option>
          <option value="expired">{t('common.expired')}</option>
          <option value="uncertain">{t('common.uncertain')}</option>
          <option value="unknown">{t('common.unknown')}</option>
        </select>

        <select value={sortBy} onChange={(e) => setSortBy(e.target.value as any)} aria-label={t('jobs.sortLabel')} className="nc-control text-sm">
          <option value="created_at">{t('jobs.sortNewest')}</option>
          <option value="match_score">{t('jobs.sortMatch')}</option>
          <option value="distance_km">{t('jobs.sortDistance')}</option>
        </select>

        <label className="inline-flex min-h-control cursor-pointer items-center gap-2 rounded-control border border-rule-strong px-3 text-sm text-ink-2 transition-colors hover:text-ink">
          <input
            type="checkbox"
            checked={filterRemoteOnly}
            onChange={(e) => setFilterRemoteOnly(e.target.checked)}
            className="accent-accent"
          />
          <span>{t('jobs.remoteOnly')}</span>
        </label>

        {hasFilters && (
          <button type="button" onClick={clearFilters} className="nc-link min-h-hit px-2 text-sm">
            {t('jobs.clearFilters')}
          </button>
        )}
        </div>
      </div>

      {jobs.length === 0 && !loading ? (
        <div className="nc-surface px-6 py-12 text-center">
          {showNoJobs ? (
            <>
              <p className="mx-auto max-w-measure text-ink-2">{t('jobs.emptyNoJobs')}</p>
              <div className="mt-4 flex flex-wrap justify-center gap-2">
                <button type="button" onClick={onStartScan} className="nc-btn nc-btn--primary">
                  <Search className="h-icon-sm w-icon-sm" strokeWidth={1.5} aria-hidden="true" />
                  {t('jobs.startScan')}
                </button>
                <button type="button" onClick={() => setShowAddModal(true)} className="nc-btn">
                  <Plus className="h-icon-sm w-icon-sm" strokeWidth={1.5} aria-hidden="true" />
                  {t('jobs.addJob')}
                </button>
              </div>
            </>
          ) : (
            <>
              <p className="mx-auto max-w-measure text-ink-2">{t('jobs.emptyFiltered')}</p>
              <button type="button" onClick={clearFilters} className="nc-btn mt-4">{t('jobs.clearFilters')}</button>
            </>
          )}
        </div>
      ) : viewMode === 'list' ? (
        <div className="nc-surface overflow-hidden">
            <ul className="divide-y divide-rule">
              {jobs.map((j) => (
                <li key={j.id} className="flex flex-col justify-between gap-4 p-4 transition-colors hover:bg-paper md:flex-row md:items-center">
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-x-4 gap-y-1">
                      <button type="button" onClick={() => onOpenJobAI(j)} className="inline-flex min-h-hit min-w-0 items-center text-left font-medium text-ink transition-colors hover:text-accent-deep">
                        {j.title}
                      </button>
                      <span title={j.liveness_reason || t('jobs.livenessTooltip')}>
                        <StatusGlyph status={j.liveness_status} />
                      </span>
                      {j.match_score !== undefined && j.match_score !== null && (
                        <span className="num text-sm font-medium text-ink-2">{t('jobs.matchSuffix', { score: Math.round(j.match_score) })}</span>
                      )}
                    </div>
                    <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-sm text-ink-2">
                      <span className="font-medium text-ink">{j.company}</span>
                      <span>{j.location || '-'}</span>
                      {j.is_remote && <span>{t('common.remote')}</span>}
                      {j.distance_km !== null && j.distance_km !== undefined && (
                        <span className="num text-muted">{j.distance_km} km</span>
                      )}
                      <span className="text-muted">{j.source}</span>
                      {j.salary && <span className="num font-medium text-ink">{j.salary}</span>}
                    </div>
                  </div>

                  <div className="flex shrink-0 flex-wrap items-center gap-2">
                    <select
                      value={j.application_status || 'disponivel'}
                      onChange={(e) => onUpdateStatus(j.id, e.target.value)}
                      aria-label={t('jobs.statusLabel')}
                      className="nc-control text-sm"
                    >
                      {statusColumns.map((c) => (
                        <option key={c.id} value={c.id}>{c.label}</option>
                      ))}
                    </select>

                    {j.application_status !== 'candidatado' && (
                      <button type="button" onClick={() => onMarkApplied(j.id)} className="nc-btn" title={t('jobs.applyTooltip')}>
                        <Send className="h-icon-sm w-icon-sm" strokeWidth={1.5} aria-hidden="true" />
                        {t('jobs.applyBtn')}
                      </button>
                    )}

                    <button type="button" onClick={() => onOpenJobAI(j)} className="nc-link min-h-hit px-2 text-sm">
                      {t('dashboard.aiStudio')}
                    </button>

                    <button
                      type="button"
                      onClick={() => handleLiveness(j.id)}
                      disabled={checkingLivenessId === j.id}
                      aria-busy={checkingLivenessId === j.id || undefined}
                      className={iconBtn}
                      title={t('jobs.checkLivenessTooltip')}
                      aria-label={t('jobs.checkLivenessTooltip')}
                    >
                      <RefreshCw className={`h-icon-sm w-icon-sm ${checkingLivenessId === j.id ? 'motion-safe:animate-spin' : ''}`} strokeWidth={1.5} aria-hidden="true" />
                    </button>

                    <a
                      href={j.url}
                      target="_blank"
                      rel="noreferrer"
                      className={iconBtn}
                      title={t('jobs.openSourceTooltip')}
                      aria-label={t('jobs.openSourceTooltip')}
                    >
                      <ExternalLink className="h-icon-sm w-icon-sm" strokeWidth={1.5} aria-hidden="true" />
                    </a>

                    {confirmDeleteId === j.id ? (
                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => {
                            onDeleteJob(j.id);
                            setConfirmDeleteId(null);
                          }}
                          className="nc-btn border-error text-error"
                        >
                          {t('common.confirm')}
                        </button>
                        <button type="button" onClick={() => setConfirmDeleteId(null)} className="nc-btn">
                          {t('common.cancel')}
                        </button>
                      </div>
                    ) : (
                      <button
                        type="button"
                        onClick={() => setConfirmDeleteId(j.id)}
                        className={`${iconBtn} hover:text-error`}
                        title={t('jobs.deleteTooltip')}
                        aria-label={t('jobs.deleteTooltip')}
                      >
                        <Trash2 className="h-icon-sm w-icon-sm" strokeWidth={1.5} aria-hidden="true" />
                      </button>
                    )}
                  </div>
                </li>
              ))}
            </ul>
        </div>
      ) : (
        <div className="flex gap-3 overflow-x-auto pb-4">
          {statusColumns.map((col) => {
            const columnJobs = jobs.filter((j) => (j.application_status || 'disponivel') === col.id);
            return (
              <section key={col.id} aria-label={col.label} className={`flex w-full max-w-xs shrink-0 flex-col rounded-surface border border-rule p-3 ${col.color}`}>
                <div className="mb-3 flex items-baseline justify-between gap-2">
                  <h2 className="text-sm font-medium">{col.label}</h2>
                  <span className="num text-sm font-medium text-ink-2">{columnJobs.length}</span>
                </div>

                {columnJobs.length === 0 ? (
                  <p className="py-8 text-center text-sm text-ink-2">{t('jobs.emptyColumn')}</p>
                ) : (
                  <ul className="space-y-2">
                    {columnJobs.map((j) => (
                      <li key={j.id}>
                        <button
                          type="button"
                          onClick={() => onOpenJobAI(j)}
                          className="w-full space-y-2 rounded-control border border-rule bg-surface p-3 text-left transition-colors hover:border-rule-strong focus-visible:border-focus active:bg-paper-2"
                        >
                          <span className="line-clamp-1 block text-sm font-medium text-ink">{j.title}</span>
                          <span className="flex min-w-0 items-center justify-between gap-2 text-sm text-ink-2">
                            <span className="truncate" title={j.company}>{j.company}</span>
                            <span className="shrink-0 text-muted">{j.location || '-'}</span>
                          </span>
                          <span className="flex items-center justify-between gap-2 border-t border-dashed border-rule pt-2 text-sm">
                            <span className="text-muted">{j.source}</span>
                            <StatusGlyph status={j.liveness_status} />
                          </span>
                        </button>
                      </li>
                    ))}
                  </ul>
                )}
              </section>
            );
          })}
        </div>
      )}

      {showAddModal && (
        <div className="fixed inset-0 z-modal flex items-center justify-center bg-scrim p-4">
          <div role="dialog" aria-modal="true" aria-labelledby="manual-job-title" className="w-full max-w-lg rounded-surface border border-rule bg-surface p-6 shadow-overlay">
            <div className="flex items-center justify-between gap-4 border-b border-rule pb-4">
              <h2 id="manual-job-title" className="text-xl">{t('jobs.modalTitle')}</h2>
              <button type="button" onClick={() => setShowAddModal(false)} className={`${iconBtn} -mr-2`} aria-label={t('aiStudio.closeModal')}>
                <X className="h-icon-md w-icon-md" strokeWidth={1.5} aria-hidden="true" />
              </button>
            </div>

            <form onSubmit={handleAddManualSubmit} className="mt-6 space-y-4">
              <div>
                <label htmlFor="manual-job-url" className="nc-label">{t('jobs.modalUrlLabel')}</label>
                <input id="manual-job-url" type="url" required value={manualUrl} onChange={(e) => setManualUrl(e.target.value)} placeholder="https://..." className="nc-control w-full" />
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div className="min-w-0">
                  <label htmlFor="manual-job-role" className="nc-label">{t('jobs.modalRoleLabel')}</label>
                  <input id="manual-job-role" type="text" value={manualTitle} onChange={(e) => setManualTitle(e.target.value)} placeholder={t('jobs.modalRolePlaceholder')} className="nc-control w-full" />
                </div>
                <div className="min-w-0">
                  <label htmlFor="manual-job-company" className="nc-label">{t('jobs.modalCompanyLabel')}</label>
                  <input id="manual-job-company" type="text" value={manualCompany} onChange={(e) => setManualCompany(e.target.value)} placeholder={t('jobs.modalCompanyPlaceholder')} className="nc-control w-full" />
                </div>
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div className="min-w-0">
                  <label htmlFor="manual-job-location" className="nc-label">{t('jobs.modalLocationLabel')}</label>
                  <input id="manual-job-location" type="text" value={manualLocation} onChange={(e) => setManualLocation(e.target.value)} placeholder={t('jobs.modalLocationPlaceholder')} className="nc-control w-full" />
                </div>
                <div className="min-w-0">
                  <label htmlFor="manual-job-salary" className="nc-label">{t('jobs.modalSalaryLabel')}</label>
                  <input id="manual-job-salary" type="text" value={manualSalary} onChange={(e) => setManualSalary(e.target.value)} placeholder={t('jobs.modalSalaryPlaceholder')} className="nc-control w-full" />
                </div>
              </div>

              <label className="inline-flex min-h-hit cursor-pointer items-center gap-2 text-sm text-ink-2">
                <input type="checkbox" checked={manualRemote} onChange={(e) => setManualRemote(e.target.checked)} className="accent-accent" />
                <span>{t('jobs.modalRemoteLabel')}</span>
              </label>

              <div>
                <label htmlFor="manual-job-desc" className="nc-label">{t('jobs.modalDescLabel')}</label>
                <textarea id="manual-job-desc" rows={3} value={manualDesc} onChange={(e) => setManualDesc(e.target.value)} placeholder={t('jobs.modalDescPlaceholder')} className="nc-control w-full py-2" />
              </div>

              <div className="flex justify-end gap-2 border-t border-rule pt-4">
                <button type="button" onClick={() => setShowAddModal(false)} className="nc-btn">
                  {t('common.cancel')}
                </button>
                <button type="submit" disabled={addingJob} aria-busy={addingJob || undefined} className="nc-btn nc-btn--primary">
                  {addingJob && <span className="nc-spinner" aria-hidden="true" />}
                  {addingJob ? t('common.saving') : t('jobs.modalSave')}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
