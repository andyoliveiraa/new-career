import React, { useCallback, useEffect, useState } from 'react';
import {
  LogOut, Search, RefreshCw, CheckCircle2, AlertCircle, ChevronLeft, ChevronRight,
} from 'lucide-react';

interface AdminUser {
  id: string;
  full_name: string;
  email: string;
  created_at: string | null;
  last_login_at: string | null;
  last_seen_at?: string | null;
  has_completed_onboarding: boolean;
  preferred_language: string;
}

function isUserOnline(iso?: string | null): boolean {
  if (!iso) return false;
  try {
    return Date.now() - new Date(iso).getTime() <= 5 * 60 * 1000;
  } catch {
    return false;
  }
}

interface PlatformMetrics {
  total_users: number;
  online_users: number;
  platform_totals: Record<string, number>;
  today_metrics: Record<string, number>;
  date: string;
}

interface AdminDashboardProps {
  onLogout: () => void;
}

const API_BASE = (import.meta.env.VITE_API_URL as string | undefined)?.replace(/\/+$/, '') || '/api';
const PAGE_SIZE = 20;

const ADMIN_FETCH_INIT: RequestInit = {
  credentials: 'same-origin',
  headers: { 'X-Requested-With': 'new-career' },
};

function fmtDate(iso: string | null): string {
  if (!iso) return '—';
  try {
    const d = new Date(iso);
    return d.toLocaleDateString('pt-PT', { day: '2-digit', month: '2-digit', year: 'numeric' });
  } catch { return iso; }
}

function fmtRelative(iso: string | null): string {
  if (!iso) return '—';
  try {
    const diff = Date.now() - new Date(iso).getTime();
    const mins = Math.floor(diff / 60000);
    if (mins < 2) return 'agora mesmo';
    if (mins < 60) return `há ${mins}m`;
    const hrs = Math.floor(mins / 60);
    if (hrs < 24) return `há ${hrs}h`;
    const days = Math.floor(hrs / 24);
    return `há ${days}d`;
  } catch { return iso; }
}

const LANG_LABELS: Record<string, string> = {
  en: 'EN', pt: 'PT', es: 'ES', de: 'DE', zh: 'ZH', ar: 'AR', ko: 'KO',
};

const TABLE_HEADERS = ['Nome', 'Email', 'Registo', 'Último acesso', 'Idioma', 'Onboarding'];

export const AdminDashboard: React.FC<AdminDashboardProps> = ({ onLogout }) => {
  const [users, setUsers] = useState<AdminUser[]>([]);
  const [metrics, setMetrics] = useState<PlatformMetrics | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);

  const loadData = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const [usersRes, metricsRes] = await Promise.all([
        fetch(`${API_BASE}/admin/users`, ADMIN_FETCH_INIT),
        fetch(`${API_BASE}/admin/metrics`, ADMIN_FETCH_INIT),
      ]);
      if (usersRes.status === 401 || usersRes.status === 403) {
        onLogout();
        return;
      }
      const usersData = await usersRes.json();
      const metricsData = await metricsRes.json();
      setUsers(usersData.users || []);
      setMetrics(metricsData);
    } catch {
      setError('Erro ao carregar dados. Verifique a ligação ao servidor.');
    } finally {
      setLoading(false);
    }
  }, [onLogout]);

  // Auto-refresh every 30s to keep online count live
  useEffect(() => {
    const id = setInterval(loadData, 30_000);
    return () => clearInterval(id);
  }, [loadData]);

  useEffect(() => { loadData(); }, [loadData]);

  const filtered = users.filter(u => {
    const q = search.toLowerCase();
    return !q || u.full_name.toLowerCase().includes(q) || u.email.toLowerCase().includes(q);
  });

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const paginated = filtered.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);

  // Número de registo (motivo 7): só os valores que a API devolve, sem ícone nem tendência.
  const kpis = [
    {
      label: 'Total de utilizadores',
      value: metrics?.total_users ?? users.length,
    },
    {
      label: 'Online agora',
      value: metrics?.online_users ?? 0,
    },
    {
      label: 'Onboarding concluído',
      value: users.filter(u => u.has_completed_onboarding).length,
    },
    {
      label: 'Páginas vistas hoje',
      value: Object.entries(metrics?.today_metrics ?? {})
        .filter(([k]) => k.startsWith('page_view_'))
        .reduce((s, [, v]) => s + v, 0),
    },
  ];

  return (
    <div className="flex min-h-dvh flex-col bg-paper text-ink">
      <header className="sticky top-0 z-sticky border-b border-rule bg-surface">
        <div className="mx-auto flex min-h-16 w-full max-w-container flex-wrap items-center justify-between gap-4 px-4 py-2 sm:px-6">
          <span className="flex min-w-0 items-center gap-3">
            <span className="flex h-control w-control shrink-0 items-center justify-center rounded-control bg-ink font-display text-sm font-bold text-paper" aria-hidden="true">NC</span>
            <span className="flex min-w-0 flex-col">
              <span className="text-sm font-medium text-ink">Admin</span>
              <span className="text-sm text-muted">New Career</span>
            </span>
          </span>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={loadData}
              disabled={loading}
              aria-busy={loading || undefined}
              className="nc-btn min-h-hit"
            >
              {loading
                ? <span className="nc-spinner" aria-hidden="true" />
                : <RefreshCw className="h-icon-sm w-icon-sm" strokeWidth={1.5} aria-hidden="true" />}
              <span>Atualizar</span>
            </button>
            <button
              type="button"
              onClick={onLogout}
              className="nc-btn min-h-hit"
            >
              <LogOut className="h-icon-sm w-icon-sm" strokeWidth={1.5} aria-hidden="true" />
              <span>Terminar sessão</span>
            </button>
          </div>
        </div>
      </header>

      <main id="main-content" className="mx-auto w-full max-w-container flex-1 space-y-10 px-4 py-8 sm:px-6">
        <div className="flex flex-wrap items-baseline gap-3">
          <h1 className="text-2xl">Utilizadores registados</h1>
          <span className="num text-lg text-muted">{filtered.length}</span>
        </div>

        {error && (
          <div role="alert" className="nc-alert nc-alert--error">
            <AlertCircle className="mt-px h-icon-sm w-icon-sm shrink-0" strokeWidth={1.5} aria-hidden="true" />
            <span>{error}</span>
          </div>
        )}

        <dl className="grid grid-cols-2 gap-x-6 border-y border-rule lg:grid-cols-4">
          {kpis.map(kpi => (
            <div key={kpi.label} className="min-w-0 py-4">
              <dt className="text-sm text-ink-2">{kpi.label}</dt>
              <dd className="num mt-1 text-2xl font-medium text-ink">{loading ? '-' : kpi.value}</dd>
            </div>
          ))}
        </dl>

        <section aria-label="Utilizadores registados" className="nc-surface overflow-hidden">
          <div className="flex flex-wrap items-center justify-end gap-3 border-b border-rule p-4">
            <div className="relative w-full sm:max-w-sm">
              <span className="pointer-events-none absolute inset-y-0 left-3 flex items-center text-muted" aria-hidden="true">
                <Search className="h-icon-sm w-icon-sm" strokeWidth={1.5} />
              </span>
              <label htmlFor="admin-user-search" className="sr-only">Pesquisar utilizadores</label>
              <input
                id="admin-user-search"
                type="search"
                placeholder="Nome ou email..."
                value={search}
                onChange={e => { setSearch(e.target.value); setPage(1); }}
                className="nc-control w-full pl-10"
              />
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-sm" aria-busy={loading || undefined}>
              <thead>
                <tr className="border-b border-rule bg-paper-2">
                  {TABLE_HEADERS.map(h => (
                    <th key={h} scope="col" className="whitespace-nowrap px-4 py-3 text-left text-xs font-medium text-ink-2">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-rule">
                {loading ? (
                  Array.from({ length: 5 }).map((_, i) => (
                    <tr key={i}>
                      {Array.from({ length: 6 }).map((_, j) => (
                        <td key={j} className="px-4 py-4">
                          <div className="h-3 w-24 rounded-pill bg-paper-3" aria-hidden="true" />
                        </td>
                      ))}
                    </tr>
                  ))
                ) : paginated.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="px-4 py-10 text-center text-sm text-muted">
                      {search ? 'Nenhum utilizador encontrado para a pesquisa.' : 'Nenhum utilizador registado.'}
                    </td>
                  </tr>
                ) : (
                  paginated.map(user => {
                    const online = isUserOnline(user.last_seen_at);
                    const lastActivity = user.last_seen_at || user.last_login_at;
                    return (
                    <tr key={user.id} className="transition-colors hover:bg-paper-2">
                      <td className="max-w-sm truncate whitespace-nowrap px-4 py-3 font-medium text-ink" title={user.full_name}>
                        {user.full_name || '-'}
                      </td>
                      <td className="max-w-sm truncate whitespace-nowrap px-4 py-3 text-ink-2" title={user.email}>
                        {user.email}
                      </td>
                      <td className="num whitespace-nowrap px-4 py-3 text-xs text-muted">
                        {fmtDate(user.created_at)}
                      </td>
                      <td className="num whitespace-nowrap px-4 py-3 text-xs text-muted" title={lastActivity ?? undefined}>
                        {online ? (
                          <span className="font-medium text-accent-deep">Online</span>
                        ) : (
                          fmtRelative(lastActivity)
                        )}
                      </td>
                      <td className="whitespace-nowrap px-4 py-3 text-xs text-ink-2">
                        {LANG_LABELS[user.preferred_language] ?? user.preferred_language}
                      </td>
                      <td className="whitespace-nowrap px-4 py-3 text-xs">
                        {user.has_completed_onboarding ? (
                          <span className="inline-flex items-center gap-1 font-medium text-accent-deep">
                            <CheckCircle2 className="h-icon-sm w-icon-sm" strokeWidth={1.5} aria-hidden="true" />
                            Sim
                          </span>
                        ) : (
                          <span className="text-muted">Não</span>
                        )}
                      </td>
                    </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>

          {totalPages > 1 && (
            <div className="flex flex-wrap items-center justify-between gap-4 border-t border-rule px-4 py-3">
              <span className="flex flex-wrap gap-x-4 gap-y-1 text-sm text-muted">
                <span className="num">Página {page} de {totalPages}</span>
                <span className="num">{filtered.length} utilizadores</span>
              </span>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setPage(p => Math.max(1, p - 1))}
                  disabled={page === 1}
                  aria-label="Página anterior"
                  className="nc-btn min-h-hit w-hit px-0"
                >
                  <ChevronLeft className="h-icon-sm w-icon-sm" strokeWidth={1.5} aria-hidden="true" />
                </button>
                <button
                  type="button"
                  onClick={() => setPage(p => Math.min(totalPages, p + 1))}
                  disabled={page === totalPages}
                  aria-label="Página seguinte"
                  className="nc-btn min-h-hit w-hit px-0"
                >
                  <ChevronRight className="h-icon-sm w-icon-sm" strokeWidth={1.5} aria-hidden="true" />
                </button>
              </div>
            </div>
          )}
        </section>

        {metrics && (
          <section aria-labelledby="admin-metrics-title">
            <h2 id="admin-metrics-title" className="mb-4 text-lg">Métricas acumuladas da plataforma</h2>
            {(() => {
              const LABELS: Record<string, string> = {
                registers: 'Registos', logins: 'Logins',
                scans_started: 'Varreduras iniciadas', scans_completed: 'Varreduras concluídas',
                jobs_scraped: 'Vagas encontradas', manual_jobs_created: 'Vagas manuais',
                jobs_exported: 'Exportações', ai_fit_analyses: 'Análises de fit IA',
                ai_cv_tailors: 'CVs adaptados', ai_cover_letters: 'Cartas de motivação',
                ai_interview_preps: 'Preps entrevista', ai_pdf_downloads: 'Downloads PDF',
                cv_templates_saved: 'Templates CV', profile_updates: 'Perfis atualizados',
                settings_updates: 'Config atualizadas', onboarding_completed: 'Onboardings concluídos',
                page_view_dashboard: 'Visitas: Painel',
                page_view_jobs: 'Visitas: Vagas',
                page_view_scrapers: 'Visitas: Varreduras',
                page_view_cv_builder: 'Visitas: Construtor CV',
                page_view_profile: 'Visitas: Perfil',
                page_view_settings: 'Visitas: Configurações',
                page_view_onboarding: 'Visitas: Onboarding',
                page_view_login: 'Visitas: Login',
                page_view_register: 'Visitas: Registo',
                page_view_rgpd: 'Visitas: RGPD',
                page_view_privacy: 'Visitas: Privacidade',
              };
              const entries = Object.entries(metrics.platform_totals)
                .filter(([k]) => k !== 'updated_at')
                .sort(([, a], [, b]) => b - a);

              if (entries.length === 0) {
                return (
                  <p className="max-w-measure border-t border-rule pt-4 text-sm text-muted">
                    Os contadores acumulados aparecerão aqui à medida que os utilizadores usarem a plataforma.
                    O registo de métricas está ativo desde 25/11/2026.
                  </p>
                );
              }
              return (
                <dl className="grid gap-x-8 border-b border-rule sm:grid-cols-2 lg:grid-cols-3">
                  {entries.map(([key, val]) => {
                    const todayVal = metrics.today_metrics?.[key] ?? 0;
                    return (
                      <div key={key} className="flex min-w-0 items-baseline justify-between gap-4 border-t border-rule py-3">
                        <dt className="min-w-0 truncate text-sm text-ink-2">{LABELS[key] ?? key.replace(/_/g, ' ')}</dt>
                        <dd className="flex shrink-0 items-baseline gap-3">
                          {todayVal > 0 && (
                            <span className="num text-sm text-accent-deep">+{todayVal} hoje</span>
                          )}
                          <span className="num text-lg font-medium text-ink">{val}</span>
                        </dd>
                      </div>
                    );
                  })}
                </dl>
              );
            })()}
          </section>
        )}
      </main>

      <footer className="border-t border-rule">
        <div className="mx-auto flex w-full max-w-container flex-wrap items-center gap-x-6 gap-y-1 px-4 py-4 text-sm text-muted sm:px-6">
          <span>New Career Admin</span>
          <span>Sessão válida por 8h</span>
          {metrics?.date && <span className="num">{metrics.date}</span>}
        </div>
      </footer>
    </div>
  );
};
