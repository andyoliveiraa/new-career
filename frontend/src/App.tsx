import React, { Suspense, lazy, useState, useEffect, useCallback } from 'react';
import type { Job, ApplicationStats, ManualJobPayload } from './types';
import { api } from './api';
import { AuthProvider, useAuth } from './context/AuthContext';
import { ToastProvider, useToast } from './context/ToastContext';
import { LanguageProvider, useLanguage } from './context/LanguageContext';
import { LoginView } from './components/LoginView';
import { Navbar } from './components/Navbar';
import { DashboardView } from './components/DashboardView';
import { trackEvent, trackPageView } from './firebase';

// Vistas carregadas a pedido: cada uma vira um ficheiro JS separado.
const RegisterView = lazy(() => import('./components/RegisterView').then((m) => ({ default: m.RegisterView })));
const PasswordResetView = lazy(() => import('./components/PasswordResetView').then((m) => ({ default: m.PasswordResetView })));
const OnboardingWizard = lazy(() => import('./components/OnboardingWizard').then((m) => ({ default: m.OnboardingWizard })));
const JobsView = lazy(() => import('./components/JobsView').then((m) => ({ default: m.JobsView })));
const ScraperView = lazy(() => import('./components/ScraperView').then((m) => ({ default: m.ScraperView })));
const ProfileView = lazy(() => import('./components/ProfileView').then((m) => ({ default: m.ProfileView })));
const CVBuilderView = lazy(() => import('./components/CVBuilderView').then((m) => ({ default: m.CVBuilderView })));
const SettingsView = lazy(() => import('./components/SettingsView').then((m) => ({ default: m.SettingsView })));
const AIStudioModal = lazy(() => import('./components/AIStudioModal').then((m) => ({ default: m.AIStudioModal })));
const LegalView = lazy(() => import('./components/LegalView').then((m) => ({ default: m.LegalView })));

const ViewFallback: React.FC<{ label: string; fullScreen?: boolean }> = ({ label, fullScreen = false }) => (
  <div role="status" className={`flex items-center justify-center gap-3 text-sm text-muted ${fullScreen ? 'min-h-dvh bg-paper' : 'min-h-96'}`}>
    <span className="nc-spinner" aria-hidden="true" />
    <span>{label}</span>
  </div>
);

// Páginas legais com endereço próprio: /privacy e /rgpd.
type LegalPage = 'rgpd' | 'privacy' | 'terms';
const legalFromPath = (): LegalPage | null => {
  const path = window.location.pathname.replace(/\/+$/, '');
  return path === '/privacy' ? 'privacy' : path === '/rgpd' ? 'rgpd' : path === '/terms' ? 'terms' : null;
};

const resetTokenFromPath = () => new URLSearchParams(window.location.search).get('token');

const AppContent: React.FC = () => {
  const { user, isAuthenticated, loading: authLoading } = useAuth();
  const { showToast } = useToast();
  const { t } = useLanguage();
  const [authView, setAuthView] = useState<'login' | 'register' | 'reset' | LegalPage>(() => window.location.pathname === '/reset-password' ? 'reset' : (legalFromPath() ?? 'login'));
  const [legalOverlay, setLegalOverlay] = useState<LegalPage | null>(() => legalFromPath());

  // O endereço acompanha a página legal aberta; o botão Voltar do browser fecha-a.
  const currentLegal: LegalPage | null = isAuthenticated
    ? legalOverlay
    : authView === 'rgpd' || authView === 'privacy' || authView === 'terms' ? authView : null;
  useEffect(() => {
    if (authLoading) return;
    const target = currentLegal ? `/${currentLegal}` : '/';
    if (window.location.pathname !== target) window.history.pushState(null, '', target);
  }, [currentLegal, authLoading]);
  useEffect(() => {
    const onPop = () => {
      const page = legalFromPath();
      setLegalOverlay(page);
      setAuthView(page ?? 'login');
    };
    window.addEventListener('popstate', onPop);
    return () => window.removeEventListener('popstate', onPop);
  }, []);

  const [activeTab, setActiveTab] = useState<'dashboard' | 'jobs' | 'cv-builder' | 'scrapers' | 'profile' | 'settings'>('dashboard');
  const [jobs, setJobs] = useState<Job[]>([]);
  const [stats, setStats] = useState<ApplicationStats>({
    total_jobs: 0,
    disponivel: 0,
    avaliada: 0,
    em_preparacao: 0,
    candidatado: 0,
    entrevista: 0,
    positiva: 0,
    negativa: 0,
    descartada: 0
  });
  const [analyticsSummary, setAnalyticsSummary] = useState<import('./types').AnalyticsSummary | null>(null);
  const [loading, setLoading] = useState(false);
  const [selectedJobForAI, setSelectedJobForAI] = useState<Job | null>(null);

  // Filters
  const [filterQuery, setFilterQuery] = useState('');
  const [filterLocation, setFilterLocation] = useState('');
  const [filterSource, setFilterSource] = useState('');
  const [filterStatus, setFilterStatus] = useState('');
  const [filterLiveness, setFilterLiveness] = useState('');
  const [filterRemoteOnly, setFilterRemoteOnly] = useState(false);
  const [sortBy, setSortBy] = useState<'created_at' | 'match_score' | 'distance_km'>('created_at');

  const loadData = useCallback(async () => {
    setLoading(true);
    try {
      const [jobsData, statsData, summaryData] = await Promise.all([
        api.getJobs({
          query: filterQuery || undefined,
          location: filterLocation || undefined,
          source: filterSource || undefined,
          status: filterStatus || undefined,
          liveness: filterLiveness || undefined,
          is_remote: filterRemoteOnly ? true : undefined,
          sort_by: sortBy,
          limit: 150
        }),
        api.getStats(),
        api.getAnalyticsSummary().catch(() => null),
      ]);
      setJobs(jobsData);
      setStats(statsData);
      if (summaryData) setAnalyticsSummary(summaryData);
    } catch (err) {
      console.error('Erro ao carregar dados:', err);
    } finally {
      setLoading(false);
    }
  }, [filterQuery, filterLocation, filterSource, filterStatus, filterLiveness, filterRemoteOnly, sortBy]);

  // Heartbeat: update last_seen_at every 30s when authenticated
  useEffect(() => {
    if (!isAuthenticated) return;
    const API_BASE = (import.meta.env.VITE_API_URL as string | undefined)?.replace(/\/+$/, '') || '/api';
    const send = () => {
      void fetch(`${API_BASE}/analytics/heartbeat`, {
        method: 'POST',
        credentials: 'same-origin',
        headers: { 'X-Requested-With': 'new-career' },
        keepalive: true,
      }).catch(() => {});
    };
    send(); // immediate on auth
    const id = setInterval(send, 30_000);
    return () => clearInterval(id);
  }, [isAuthenticated]);

  useEffect(() => {
    if (isAuthenticated && user?.has_completed_onboarding) {
      loadData();
    }
  }, [isAuthenticated, user?.has_completed_onboarding, loadData]);

  useEffect(() => {
    if (authLoading) return;
    if (legalOverlay) {
      trackPageView(legalOverlay, `New Career - ${legalOverlay}`);
    } else if (!isAuthenticated) {
      trackPageView(authView, `New Career - ${authView}`);
    } else if (user && !user.has_completed_onboarding) {
      trackPageView('onboarding', 'New Career - Onboarding');
    } else {
      trackPageView(activeTab, `New Career - ${activeTab}`);
    }
  }, [authLoading, isAuthenticated, authView, legalOverlay, user, activeTab]);

  const handleMarkApplied = async (jobId: number) => {
    try {
      await api.markApplied(jobId);
      trackEvent('job_applied', { job_id: jobId });
      showToast(t('app.toastApplied'), 'success');
      await loadData();
    } catch (err: any) {
      showToast(err.message || t('app.toastApplyError'), 'error');
    }
  };

  const handleCheckLiveness = async (jobId: number) => {
    try {
      const res = await api.checkLiveness(jobId);
      trackEvent('job_liveness_checked', { status: res.liveness_status });
      setJobs((prev) =>
        prev.map((j) =>
          j.id === jobId
            ? { ...j, liveness_status: res.liveness_status as any, liveness_reason: res.liveness_reason }
            : j
        )
      );
      showToast(t('app.toastLivenessUpdated', { status: res.liveness_status }), 'info');
    } catch (err: any) {
      showToast(err.message || t('app.toastLivenessError'), 'error');
    }
  };

  const handleCheckLivenessBatch = async () => {
    try {
      const ids = jobs.slice(0, 20).map((j) => j.id);
      const res = await api.checkLivenessBatch(ids);
      trackEvent('jobs_liveness_batch_checked', { checked: res.checked, active: res.active, expired: res.expired });
      showToast(
        t('app.toastLivenessBatch', { checked: res.checked, active: res.active, expired: res.expired }),
        'success'
      );
      await loadData();
    } catch (err: any) {
      showToast(err.message || t('app.toastLivenessBatchError'), 'error');
    }
  };

  const handleCreateManualJob = async (payload: ManualJobPayload) => {
    try {
      await api.createManualJob(payload);
      trackEvent('manual_job_created', { is_remote: !!payload.is_remote });
      showToast(t('app.toastJobAdded'), 'success');
      await loadData();
    } catch (err: any) {
      showToast(err.message || t('app.toastJobAddError'), 'error');
      throw err;
    }
  };

  const handleExportJobs = async (format: 'csv' | 'json') => {
    try {
      await api.exportJobs(format, filterStatus || undefined);
      trackEvent('jobs_exported', { format });
      showToast(t('app.toastExported', { format: format.toUpperCase() }), 'success');
    } catch (err: any) {
      showToast(err.message || t('app.toastExportError'), 'error');
    }
  };

  const handleUpdateStatus = async (jobId: number, status: string) => {
    try {
      await api.updateApplication(jobId, { status });
      trackEvent('job_status_updated', { status });
      showToast(t('app.toastStatusUpdated'), 'success');
      await loadData();
    } catch (err: any) {
      showToast(err.message || t('app.toastStatusError'), 'error');
    }
  };

  const handleDeleteJob = async (jobId: number) => {
    try {
      await api.deleteJob(jobId);
      trackEvent('job_deleted');
      showToast(t('app.toastJobDeleted'), 'info');
      await loadData();
    } catch (err: any) {
      showToast(err.message || t('app.toastJobDeleteError'), 'error');
    }
  };

  const fullFallback = <ViewFallback fullScreen label={t('app.loadingApp')} />;

  if (authLoading) {
    return (
      <div role="status" className="flex min-h-dvh items-center justify-center bg-paper">
        <div className="flex items-center gap-3 text-muted">
          <span className="nc-spinner" aria-hidden="true" />
          <span className="text-sm">{t('app.loadingApp')}</span>
        </div>
      </div>
    );
  }

  if (!isAuthenticated) {
    if (authView === 'reset') return <PasswordResetView token={resetTokenFromPath() || undefined} onBack={() => setAuthView('login')} />;
    if (authView === 'rgpd' || authView === 'privacy' || authView === 'terms') {
      return (
        <Suspense fallback={fullFallback}>
          <LegalView
            page={authView}
            onChangePage={(page) => setAuthView(page)}
            onBack={() => setAuthView('login')}
          />
        </Suspense>
      );
    }
    if (authView === 'register') {
      return (
        <Suspense fallback={fullFallback}>
          <RegisterView
            onSwitchToLogin={() => setAuthView('login')}
            onOpenRgpd={() => setAuthView('rgpd')}
            onOpenPrivacy={() => setAuthView('privacy')}
            onOpenTerms={() => setAuthView('terms')}
          />
        </Suspense>
      );
    }
    return (
      <LoginView
        onSwitchToRegister={() => setAuthView('register')}
        onOpenRgpd={() => setAuthView('rgpd')}
        onOpenPrivacy={() => setAuthView('privacy')}
            onOpenTerms={() => setAuthView('terms')}
        onForgotPassword={() => { window.history.pushState(null, '', '/reset-password'); setAuthView('reset'); }}
      />
    );
  }

  if (legalOverlay) {
    return (
      <Suspense fallback={fullFallback}>
        <LegalView
          page={legalOverlay}
          onChangePage={(page) => setLegalOverlay(page)}
          onBack={() => setLegalOverlay(null)}
          backLabel={t('legal.backToApp')}
          showLanguageSelector={false}
        />
      </Suspense>
    );
  }

  if (user && !user.has_completed_onboarding) {
    return (
      <Suspense fallback={fullFallback}>
        <OnboardingWizard />
      </Suspense>
    );
  }

  return (
    <div className="flex min-h-dvh flex-col bg-paper font-sans text-ink">
      <a href="#main-content" className="nc-btn sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-tooltip focus:h-auto focus:w-auto focus:bg-surface">{t('app.skipToContent')}</a>
      <Navbar
        activeTab={activeTab}
        setActiveTab={(tab: string) => setActiveTab(tab as any)}
        statsTotal={stats.total_jobs}
      />

      <main
        id="main-content"
        className={`mx-auto w-full flex-1 px-6 py-8 ${
          activeTab === 'cv-builder' ? 'max-w-wide' : 'max-w-container'
        }`}
      >
        <Suspense fallback={<ViewFallback label={t('app.loadingApp')} />}>
        {activeTab === 'dashboard' && (
          <DashboardView
            stats={stats}
            recentJobs={jobs}
            analyticsSummary={analyticsSummary}
            onNavigateTab={(tab: string) => setActiveTab(tab as any)}
            onOpenJobAI={(job: Job) => {
              trackEvent('ai_studio_opened', { source: job.source });
              setSelectedJobForAI(job);
            }}
          />
        )}

        {activeTab === 'jobs' && (
          <JobsView
            jobs={jobs}
            totalJobs={stats.total_jobs}
            onStartScan={() => setActiveTab('scrapers' as any)}
            loading={loading}
            onRefresh={loadData}
            onMarkApplied={handleMarkApplied}
            onCheckLiveness={handleCheckLiveness}
            onCheckLivenessBatch={handleCheckLivenessBatch}
            onCreateManualJob={handleCreateManualJob}
            onExportJobs={handleExportJobs}
            onUpdateStatus={handleUpdateStatus}
            onDeleteJob={handleDeleteJob}
            onOpenJobAI={(job: Job) => {
              trackEvent('ai_studio_opened', { source: job.source });
              setSelectedJobForAI(job);
            }}
            filterQuery={filterQuery}
            setFilterQuery={setFilterQuery}
            filterLocation={filterLocation}
            setFilterLocation={setFilterLocation}
            filterSource={filterSource}
            setFilterSource={setFilterSource}
            filterStatus={filterStatus}
            setFilterStatus={setFilterStatus}
            filterLiveness={filterLiveness}
            setFilterLiveness={setFilterLiveness}
            filterRemoteOnly={filterRemoteOnly}
            setFilterRemoteOnly={setFilterRemoteOnly}
            sortBy={sortBy}
            setSortBy={setSortBy}
          />
        )}

        {activeTab === 'cv-builder' && <CVBuilderView />}
        {activeTab === 'scrapers' && <ScraperView onScanCompleted={loadData} />}
        {activeTab === 'profile' && <ProfileView onSaved={loadData} />}
        {activeTab === 'settings' && <SettingsView />}
        </Suspense>
      </main>

      {selectedJobForAI && (
        <Suspense fallback={null}>
          <AIStudioModal
            job={selectedJobForAI}
            onClose={() => setSelectedJobForAI(null)}
            onRefreshJob={loadData}
          />
        </Suspense>
      )}

      <footer className="flex flex-wrap items-center justify-center gap-x-6 gap-y-2 border-t border-rule bg-surface px-6 py-4 text-sm text-muted">
        <span>{t('app.footer')}</span>
        <button
          type="button"
          onClick={() => setLegalOverlay('rgpd')}
          className="inline-flex min-h-hit items-center underline decoration-rule-strong transition-colors hover:text-ink"
        >
          {t('legal.rgpdTab')}
        </button>
        <button
          type="button"
          onClick={() => setLegalOverlay('privacy')}
          className="inline-flex min-h-hit items-center underline decoration-rule-strong transition-colors hover:text-ink"
        >
          {t('legal.privacyTab')}
        </button>
        <button
          type="button"
          onClick={() => setLegalOverlay('terms')}
          className="inline-flex min-h-hit items-center underline decoration-rule-strong transition-colors hover:text-ink"
        >
          {t('legal.termsTab')}
        </button>
      </footer>
    </div>
  );
};

export const App: React.FC = () => {
  return (
    <ToastProvider>
      <LanguageProvider>
        <AuthProvider>
          <AppContent />
        </AuthProvider>
      </LanguageProvider>
    </ToastProvider>
  );
};

export default App;
