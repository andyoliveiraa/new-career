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

  const itemClass = (isActive: boolean) =>
    `flex min-h-control items-center gap-2 rounded-control px-3 text-sm font-medium transition-colors ${
      isActive ? 'bg-paper-3 text-ink' : 'text-ink-2 hover:bg-paper-2 hover:text-ink'
    }`;

  return (
    <header className="sticky top-0 z-sticky border-b border-rule bg-surface">
      <div className="mx-auto flex min-h-16 max-w-wide items-center gap-4 px-6">
        <button
          type="button"
          className="flex min-h-hit shrink-0 items-center gap-3 rounded-control text-left"
          onClick={() => handleSelectTab('dashboard')}
          aria-label={t('nav.dashboard')}
        >
          <span className="flex h-control w-control items-center justify-center rounded-control bg-ink font-display text-sm font-bold text-paper" aria-hidden="true">NC</span>
          <span className="hidden font-display text-lg font-bold text-ink sm:block">{t('auth.brandName')}</span>
        </button>

        <nav aria-label="Primary navigation" className="hidden min-w-0 flex-1 items-center justify-center gap-1 lg:flex">
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = activeTab === item.id;
            return (
              <button key={item.id} type="button" onClick={() => handleSelectTab(item.id)} aria-current={isActive ? 'page' : undefined} className={itemClass(isActive)}>
                <Icon className={`h-icon-sm w-icon-sm shrink-0 ${isActive ? 'text-accent-deep' : 'text-muted'}`} strokeWidth={1.5} aria-hidden="true" />
                <span>{item.label}</span>
                {item.badge !== undefined && <span className="num text-sm text-muted">{item.badge}</span>}
              </button>
            );
          })}
        </nav>

        <div className="ml-auto flex shrink-0 items-center gap-3">
          {user && (
            <div className="flex items-center gap-3 border-l border-rule pl-3">
              <span className="flex h-control w-control items-center justify-center rounded-control bg-paper-3 text-sm font-medium text-ink" title={user.full_name || t('nav.userFallback')} aria-hidden="true">
                {getInitials(user.full_name || 'NC')}
              </span>
              <span className="hidden max-w-48 sm:block">
                <span className="block truncate text-sm font-medium text-ink" title={user.full_name}>{user.full_name}</span>
                <span className="block truncate text-xs text-muted" title={user.email}>{user.email}</span>
              </span>
              <button type="button" onClick={logout} title={t('nav.logout')} aria-label={t('nav.logout')} className="flex h-hit w-hit items-center justify-center rounded-control text-muted transition-colors hover:bg-paper-2 hover:text-ink">
                <LogOut className="h-icon-sm w-icon-sm" strokeWidth={1.5} aria-hidden="true" />
              </button>
            </div>
          )}
          <button
            type="button"
            onClick={() => setMobileMenuOpen((open) => !open)}
            className="flex h-hit w-hit items-center justify-center rounded-control border border-rule-strong text-ink-2 transition-colors hover:bg-paper-2 hover:text-ink lg:hidden"
            aria-label={t('nav.openMenu')}
            aria-controls="mobile-navigation"
            aria-expanded={mobileMenuOpen}
          >
            {mobileMenuOpen ? <X className="h-icon-md w-icon-md" strokeWidth={1.5} aria-hidden="true" /> : <Menu className="h-icon-md w-icon-md" strokeWidth={1.5} aria-hidden="true" />}
          </button>
        </div>
      </div>

      {mobileMenuOpen && (
        <nav id="mobile-navigation" aria-label="Mobile navigation" className="border-t border-rule bg-surface px-6 py-3 lg:hidden">
          <div className="mx-auto grid max-w-wide gap-1 sm:grid-cols-2">
            {navItems.map((item) => {
              const Icon = item.icon;
              const isActive = activeTab === item.id;
              return (
                <button key={item.id} type="button" onClick={() => handleSelectTab(item.id)} aria-current={isActive ? 'page' : undefined} className={`${itemClass(isActive)} min-h-hit justify-between`}>
                  <span className="flex items-center gap-3">
                    <Icon className={`h-icon-sm w-icon-sm ${isActive ? 'text-accent-deep' : 'text-muted'}`} strokeWidth={1.5} aria-hidden="true" />
                    <span>{item.label}</span>
                  </span>
                  {item.badge !== undefined && <span className="num text-sm text-muted">{item.badge}</span>}
                </button>
              );
            })}
          </div>
        </nav>
      )}
    </header>
  );
};
