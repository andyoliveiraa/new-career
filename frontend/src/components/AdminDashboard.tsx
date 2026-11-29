import React, { useCallback, useEffect, useState } from 'react';
import {
  Users, ShieldCheck, LogOut, Search, RefreshCw,
  CheckCircle2, Clock, Globe, AlertCircle, ChevronLeft, ChevronRight, Wifi,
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
  token: string;
  onLogout: () => void;
}

const API_BASE = (import.meta.env.VITE_API_URL as string | undefined)?.replace(/\/+$/, '') || '/api';
const PAGE_SIZE = 20;

function adminHeaders(token: string) {
  return { Authorization: `Bearer ${token}` };
}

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

export const AdminDashboard: React.FC<AdminDashboardProps> = ({ token, onLogout }) => {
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
        fetch(`${API_BASE}/admin/users`, { headers: adminHeaders(token) }),
        fetch(`${API_BASE}/admin/metrics`, { headers: adminHeaders(token) }),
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
  }, [token, onLogout]);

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

  const kpis = [
    {
      label: 'Total de Utilizadores',
      value: metrics?.total_users ?? users.length,
      icon: Users,
      color: 'text-accent',
    },
    {
      label: 'Online Agora',
      value: metrics?.online_users ?? 0,
      icon: Wifi,
      color: 'text-emerald-400',
      badge: true,
    },
    {
      label: 'Onboarding Concluído',
      value: users.filter(u => u.has_completed_onboarding).length,
      icon: CheckCircle2,
      color: 'text-sky-400',
    },
    {
      label: 'Page Views Hoje',
      value: Object.entries(metrics?.today_metrics ?? {})
        .filter(([k]) => k.startsWith('page_view_'))
        .reduce((s, [, v]) => s + v, 0),
      icon: Clock,
      color: 'text-amber-400',
    },
  ];

  return (
    <div className="min-h-screen bg-background flex flex-col">
      {/* Top bar */}
      <header className="border-b border-surface-border bg-surface-100/80 backdrop-blur-sm sticky top-0 z-10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-14 flex items-center justify-between gap-4">
          <div className="flex items-center gap-2.5">
            <div aria-hidden="true"><ShieldCheck className="w-5 h-5 text-accent" /></div>
            <span className="font-semibold text-txt-primary text-sm">Admin</span>
            <span className="text-surface-border text-sm">·</span>
            <span className="text-txt-secondary text-sm">New Career</span>
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={loadData}
              disabled={loading}
              className="inline-flex items-center gap-1.5 text-xs text-txt-secondary hover:text-txt-primary border border-surface-border rounded-lg px-2.5 py-1.5 transition-colors disabled:opacity-50"
            >
              <RefreshCw aria-hidden="true" className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
              Atualizar
            </button>
            <button
              onClick={onLogout}
              className="inline-flex items-center gap-1.5 text-xs text-txt-secondary hover:text-red-400 border border-surface-border rounded-lg px-2.5 py-1.5 transition-colors"
            >
              <LogOut aria-hidden="true" className="w-3.5 h-3.5" />
              Terminar Sessão
            </button>
          </div>
        </div>
      </header>

      <main id="main-content" className="flex-1 max-w-7xl mx-auto w-full px-4 sm:px-6 lg:px-8 py-6 space-y-5">
        {/* Error banner */}
        {error && (
          <div className="flex items-center gap-2 bg-red-500/10 border border-red-500/20 rounded-xl px-4 py-3 text-sm text-red-400">
            <AlertCircle aria-hidden="true" className="w-4 h-4 shrink-0" />
            {error}
          </div>
        )}

        {/* KPI Cards */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
          {kpis.map(kpi => {
            const Icon = kpi.icon;
            return (
              <div key={kpi.label} className="bg-surface-100 border border-surface-border rounded-xl p-4 flex items-center justify-between gap-3">
                <div>
                  <p className="text-xs text-txt-secondary">{kpi.label}</p>
                  <p className="text-2xl font-bold text-txt-primary tabular-nums mt-1">{loading ? '—' : kpi.value}</p>
                </div>
                <div className="w-9 h-9 rounded-lg bg-surface-200 border border-surface-border flex items-center justify-center shrink-0">
                  <Icon aria-hidden="true" className={`w-4 h-4 ${kpi.color}`} />
                </div>
              </div>
            );
          })}
        </div>

        {/* Users table */}
        <div className="bg-surface-100 border border-surface-border rounded-xl overflow-hidden">
          {/* Table header */}
          <div className="px-4 py-3 border-b border-surface-border flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2">
              <Users aria-hidden="true" className="w-4 h-4 text-accent" />
              <h1 className="text-sm font-semibold text-txt-primary">Utilizadores Registados</h1>
              <span className="text-xs text-txt-muted bg-surface-200 border border-surface-border rounded-md px-2 py-0.5 tabular-nums">
                {filtered.length}
              </span>
            </div>
            <div className="relative">
              <Search aria-hidden="true" className="absolute left-2.5 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-txt-muted" />
              <label htmlFor="admin-user-search" className="sr-only">Pesquisar utilizadores</label>
              <input
                id="admin-user-search"
                type="search"
                placeholder="Nome ou email..."
                value={search}
                onChange={e => { setSearch(e.target.value); setPage(1); }}
                className="pl-8 pr-3 py-1.5 text-xs bg-surface-200 border border-surface-border rounded-lg text-txt-primary placeholder-txt-muted focus:outline-none focus:ring-2 focus:ring-accent/40 focus:border-accent transition-colors w-52"
              />
            </div>
          </div>

          {/* Table */}
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-surface-border">
                  {['Nome', 'Email', 'Registo', 'Último Acesso', 'Idioma', 'Onboarding'].map(h => (
                    <th key={h} className="text-left text-xs font-medium text-txt-muted px-4 py-2.5 whitespace-nowrap">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {loading ? (
                  Array.from({ length: 5 }).map((_, i) => (
                    <tr key={i} className="border-b border-surface-border/50">
                      {Array.from({ length: 6 }).map((_, j) => (
                        <td key={j} className="px-4 py-3">
                          <div className="h-3.5 bg-surface-200 rounded animate-pulse w-24" />
                        </td>
                      ))}
                    </tr>
                  ))
                ) : paginated.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="text-center text-txt-muted text-xs py-10">
                      {search ? 'Nenhum utilizador encontrado para a pesquisa.' : 'Nenhum utilizador registado.'}
                    </td>
                  </tr>
                ) : (
                  paginated.map(user => {
                    const online = isUserOnline(user.last_seen_at);
                    const lastActivity = user.last_seen_at || user.last_login_at;
                    return (
                    <tr key={user.id} className="border-b border-surface-border/50 hover:bg-surface-200/40 transition-colors">
                      <td className="px-4 py-3 text-txt-primary font-medium whitespace-nowrap max-w-[180px] truncate" title={user.full_name}>
                        {user.full_name || '—'}
                      </td>
                      <td className="px-4 py-3 text-txt-secondary whitespace-nowrap max-w-[220px] truncate" title={user.email}>
                        {user.email}
                      </td>
                      <td className="px-4 py-3 text-txt-muted text-xs whitespace-nowrap tabular-nums">
                        {fmtDate(user.created_at)}
                      </td>
                      <td className="px-4 py-3 text-txt-muted text-xs whitespace-nowrap tabular-nums" title={lastActivity ?? undefined}>
                        {online ? (
                          <span className="inline-flex items-center gap-1.5 text-xs text-emerald-400 bg-emerald-500/10 border border-emerald-500/20 rounded px-1.5 py-0.5">
                            <span className="w-1.5 h-1.5 rounded-full bg-emerald-400" />
                            Online
                          </span>
                        ) : (
                          fmtRelative(lastActivity)
                        )}
                      </td>
                      <td className="px-4 py-3">
                        <span className="inline-flex items-center gap-1 text-xs text-txt-secondary bg-surface-200 border border-surface-border rounded px-1.5 py-0.5">
                          <Globe aria-hidden="true" className="w-3 h-3" />
                          {LANG_LABELS[user.preferred_language] ?? user.preferred_language}
                        </span>
                      </td>
                      <td className="px-4 py-3">
                        {user.has_completed_onboarding ? (
                          <span className="inline-flex items-center gap-1 text-xs text-emerald-400 bg-emerald-500/10 border border-emerald-500/20 rounded px-1.5 py-0.5">
                            <CheckCircle2 aria-hidden="true" className="w-3 h-3" />
                            Sim
                          </span>
                        ) : (
                          <span className="text-xs text-txt-muted">Não</span>
                        )}
                      </td>
                    </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>

          {/* Pagination */}
          {totalPages > 1 && (
            <div className="px-4 py-3 border-t border-surface-border flex items-center justify-between gap-4">
              <span className="text-xs text-txt-muted tabular-nums">
                Página {page} de {totalPages} · {filtered.length} utilizadores
              </span>
              <div className="flex items-center gap-1">
                <button
                  onClick={() => setPage(p => Math.max(1, p - 1))}
                  disabled={page === 1}
                  className="p-1.5 rounded-lg border border-surface-border text-txt-secondary hover:text-txt-primary disabled:opacity-40 transition-colors"
                >
                  <ChevronLeft aria-hidden="true" className="w-3.5 h-3.5" />
                </button>
                <button
                  onClick={() => setPage(p => Math.min(totalPages, p + 1))}
                  disabled={page === totalPages}
                  className="p-1.5 rounded-lg border border-surface-border text-txt-secondary hover:text-txt-primary disabled:opacity-40 transition-colors"
                >
                  <ChevronRight aria-hidden="true" className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          )}
        </div>

        {/* Platform metrics strip */}
        {metrics && (
          <div className="bg-surface-100 border border-surface-border rounded-xl p-4">
            <div className="flex items-center gap-2 mb-3">
              <ShieldCheck aria-hidden="true" className="w-4 h-4 text-accent" />
              <h2 className="text-sm font-semibold text-txt-primary">Métricas da Plataforma (acumulado)</h2>
            </div>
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
                  <p className="text-xs text-txt-muted py-2">
                    Os contadores acumulados aparecerão aqui à medida que os utilizadores usarem a plataforma.
                    O registo de métricas está ativo desde 25/11/2026.
                  </p>
                );
              }
              return (
                <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3">
                  {entries.map(([key, val]) => {
                    const todayVal = metrics.today_metrics?.[key] ?? 0;
                    return (
                      <div key={key} className="bg-surface-200/50 border border-surface-border rounded-lg px-3 py-2.5">
                        <p className="text-xs text-txt-muted truncate">{LABELS[key] ?? key.replace(/_/g, ' ')}</p>
                        <div className="flex items-baseline justify-between gap-2 mt-0.5">
                          <p className="text-lg font-bold text-txt-primary tabular-nums">{val}</p>
                          {todayVal > 0 && (
                            <span className="text-[11px] text-emerald-400 tabular-nums">+{todayVal} hoje</span>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              );
            })()}
          </div>
        )}
      </main>

      <footer className="border-t border-surface-border py-3 text-center text-xs text-txt-muted">
        New Career Admin · Sessão válida por 8h · {metrics?.date ?? ''}
      </footer>
    </div>
  );
};
