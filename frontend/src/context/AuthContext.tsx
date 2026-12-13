import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import type { User } from '../types';
import { api } from '../api';
import { useLanguage } from './LanguageContext';
import { DEFAULT_LANGUAGE, isSupportedLanguage, type LanguageCode } from '../i18n';
import { setAnalyticsUser, trackEvent } from '../firebase';

// Chave antiga: o token passou para um cookie HttpOnly; limpamos restos de versões anteriores.
const LEGACY_TOKEN_KEY = 'new_career_token';

interface AuthContextType {
  user: User | null;
  isAuthenticated: boolean;
  loading: boolean;
  login: (email: string, password: string) => Promise<void>;
  register: (fullName: string, email: string, password: string, preferredLanguage: LanguageCode) => Promise<User>;
  logout: () => void;
  refreshUser: () => Promise<void>;
  setCompletedOnboarding: () => void;
  updatePreferredLanguage: (lang: LanguageCode) => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { setLanguage } = useLanguage();
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  const applyUserLanguage = useCallback(
    (u: User | null) => {
      if (u && isSupportedLanguage(u.preferred_language)) {
        setLanguage(u.preferred_language);
      } else {
        setLanguage(DEFAULT_LANGUAGE);
      }
    },
    [setLanguage]
  );

  const clearSession = useCallback(() => {
    setAnalyticsUser(null);
    setUser(null);
    setLanguage(DEFAULT_LANGUAGE);
  }, [setLanguage]);

  const logout = useCallback(() => {
    trackEvent('logout');
    void api.logout().catch(() => {});
    clearSession();
  }, [clearSession]);

  const initAuth = useCallback(async () => {
    try {
      localStorage.removeItem(LEGACY_TOKEN_KEY);
    } catch {
      // storage may be unavailable
    }
    try {
      const me = await api.getMe();
      setUser(me);
      applyUserLanguage(me);
      setAnalyticsUser(me.id, { preferred_language: me.preferred_language || DEFAULT_LANGUAGE });
    } catch {
      clearSession();
    } finally {
      setLoading(false);
    }
  }, [applyUserLanguage, clearSession]);

  useEffect(() => {
    initAuth();
  }, [initAuth]);

  useEffect(() => {
    const handleUnauthorized = () => logout();
    window.addEventListener('new-career:unauthorized', handleUnauthorized);
    return () => window.removeEventListener('new-career:unauthorized', handleUnauthorized);
  }, [logout]);

  const login = async (email: string, password: string) => {
    const res = await api.login(email, password);
    setUser(res.user);
    applyUserLanguage(res.user);
    setAnalyticsUser(res.user.id, { preferred_language: res.user.preferred_language || DEFAULT_LANGUAGE });
    trackEvent('login', { method: 'email' });
  };

  const register = async (
    fullName: string,
    email: string,
    password: string,
    preferredLanguage: LanguageCode
  ): Promise<User> => {
    const res = await api.register(fullName, email, password, preferredLanguage);
    setUser(res.user);
    applyUserLanguage(res.user);
    setAnalyticsUser(res.user.id, { preferred_language: preferredLanguage });
    trackEvent('sign_up', { method: 'email', language: preferredLanguage });
    return res.user;
  };

  const refreshUser = async () => {
    try {
      const me = await api.getMe();
      setUser(me);
      applyUserLanguage(me);
    } catch (err) {
      console.error('Failed to refresh user:', err);
    }
  };

  const setCompletedOnboarding = () => {
    if (user) {
      setUser({ ...user, has_completed_onboarding: true });
    }
  };

  const updatePreferredLanguage = async (lang: LanguageCode) => {
    setLanguage(lang);
    trackEvent('language_changed', { language: lang });
    if (!user) return;
    const updated = await api.updatePreferredLanguage(lang);
    setUser(updated);
    applyUserLanguage(updated);
    setAnalyticsUser(updated.id, { preferred_language: lang });
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        isAuthenticated: !!user,
        loading,
        login,
        register,
        logout,
        refreshUser,
        setCompletedOnboarding,
        updatePreferredLanguage,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth deve ser utilizado dentro de AuthProvider');
  }
  return context;
};
