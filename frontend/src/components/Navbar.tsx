import React, { useState } from 'react';
import { Briefcase, LayoutDashboard, User, Search, Palette, Sliders, LogOut, Menu, X } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useLanguage } from '../context/LanguageContext';

interface NavbarProps {
  activeTab: string;
  setActiveTab: (tab: string) => void;
  statsTotal?: number;
}

export const Navbar: React.FC<NavbarProps> = ({ activeTab, setActiveTab, statsTotal = 0 }) => {
  const { user, logout } = useAuth();
  const { t } = useLanguage();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const navItems = [
    { id: 'dashboard', label: t('nav.dashboard'), icon: LayoutDashboard },
    { id: 'jobs', label: t('nav.jobs'), icon: Briefcase, badge: statsTotal > 0 ? statsTotal : undefined },
    { id: 'cv-builder', label: t('nav.cvBuilder'), icon: Palette },
    { id: 'scrapers', label: t('nav.scrapers'), icon: Search },
    { id: 'profile', label: t('nav.profile'), icon: User },
    { id: 'settings', label: t('nav.settings'), icon: Sliders },
  ];

  const getInitials = (name: string) => name
    .split(' ')
    .filter(Boolean)
    .map((n) => n[0])
    .slice(0, 2)
    .join('')
    .toUpperCase();

  const handleSelectTab = (tabId: string) => {
    setActiveTab(tabId);
    setMobileMenuOpen(false);
  };

  return (
    <header className="sticky top-0 z-50 border-b border-surface-border bg-surface-100">
      <div className="mx-auto flex min-h-16 max-w-[1600px] items-center gap-4 px-4 sm:px-6 lg:px-8">
        <button
          type="button"
          className="flex shrink-0 items-center gap-3 text-left"
          onClick={() => handleSelectTab('dashboard')}
          aria-label={t('nav.dashboard')}
        >
          <span className="flex h-9 w-9 items-center justify-center rounded-md bg-accent-solid text-sm font-semibold text-white">
            NC
          </span>
          <span className="hidden sm:block">
            <span className="block font-display text-base font-semibold leading-tight tracking-tight text-txt-primary">
              {t('auth.brandName')}
            </span>
            <span className="mt-0.5 block font-mono text-[10px] leading-tight text-txt-muted">
              career workspace
            </span>
          </span>
        </button>

        <nav aria-label="Primary navigation" className="hidden min-w-0 flex-1 items-center justify-center gap-1 lg:flex">
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => handleSelectTab(item.id)}
                aria-current={isActive ? 'page' : undefined}
                className={`group flex min-h-9 items-center gap-2 rounded-md border px-3 text-sm font-medium transition-colors ${
                  isActive
                    ? 'border-surface-border bg-surface-200 text-txt-primary'
                    : 'border-transparent text-txt-secondary hover:border-surface-border hover:bg-surface-200/60 hover:text-txt-primary'
                }`}
              >
                <Icon className={`h-4 w-4 shrink-0 ${isActive ? 'text-accent' : 'text-txt-muted group-hover:text-txt-secondary'}`} aria-hidden="true" />
                <span>{item.label}</span>
                {item.badge !== undefined && (
                  <span className="font-mono text-[10px] tabular-nums text-txt-muted">{item.badge}</span>
                )}
              </button>
            );
          })}
        </nav>

        <div className="ml-auto flex shrink-0 items-center gap-3">
          {user && (
            <div className="flex items-center gap-2 border-l border-surface-border pl-3">
              <div
                className="flex h-8 w-8 items-center justify-center rounded-md border border-surface-border bg-surface-200 text-xs font-semibold text-accent"
                title={user.full_name || t('nav.userFallback')}
                aria-hidden="true"
              >
                {getInitials(user.full_name || 'NC')}
              </div>
              <div className="hidden max-w-[150px] sm:block">
                <div className="truncate text-xs font-medium leading-tight text-txt-primary" title={user.full_name}>
                  {user.full_name}
                </div>
                <div className="mt-0.5 truncate text-[10px] leading-tight text-txt-muted" title={user.email}>
                  {user.email}
                </div>
              </div>
              <button
                type="button"
                onClick={logout}
                title={t('nav.logout')}
                aria-label={t('nav.logout')}
                className="rounded-md p-2 text-txt-muted transition-colors hover:bg-surface-200 hover:text-accent"
              >
                <LogOut className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>
          )}
          <button
            type="button"
            onClick={() => setMobileMenuOpen((open) => !open)}
            className="rounded-md border border-surface-border p-2 text-txt-secondary transition-colors hover:bg-surface-200 hover:text-txt-primary lg:hidden"
            aria-label={t('nav.openMenu')}
            aria-controls="mobile-navigation"
            aria-expanded={mobileMenuOpen}
          >
            {mobileMenuOpen ? <X className="h-4 w-4" aria-hidden="true" /> : <Menu className="h-4 w-4" aria-hidden="true" />}
          </button>
        </div>
      </div>

      {mobileMenuOpen && (
        <nav id="mobile-navigation" aria-label="Mobile navigation" className="border-t border-surface-border bg-surface-100 px-4 py-3 lg:hidden">
          <div className="mx-auto grid max-w-[1600px] gap-1 sm:grid-cols-2">
            {navItems.map((item) => {
              const Icon = item.icon;
              const isActive = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => handleSelectTab(item.id)}
                  aria-current={isActive ? 'page' : undefined}
                  className={`flex min-h-11 items-center justify-between rounded-md border px-3 text-sm font-medium transition-colors ${
                    isActive
                      ? 'border-surface-border bg-surface-200 text-txt-primary'
                      : 'border-transparent text-txt-secondary hover:border-surface-border hover:bg-surface-200/60 hover:text-txt-primary'
                  }`}
                >
                  <span className="flex items-center gap-3">
                    <Icon className={`h-4 w-4 ${isActive ? 'text-accent' : 'text-txt-muted'}`} aria-hidden="true" />
                    <span>{item.label}</span>
                  </span>
                  {item.badge !== undefined && <span className="font-mono text-xs text-txt-muted">{item.badge}</span>}
                </button>
              );
            })}
          </div>
        </nav>
      )}
    </header>
  );
};
