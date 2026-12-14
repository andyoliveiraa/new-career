import React, { createContext, useCallback, useContext, useState } from 'react';
import { CheckCircle2, AlertCircle, Info, X } from 'lucide-react';

export type ToastType = 'success' | 'error' | 'info';

interface ToastItem {
  id: number;
  type: ToastType;
  message: string;
}

interface ToastContextType {
  showToast: (message: string, type?: ToastType) => void;
}

const ToastContext = createContext<ToastContextType | undefined>(undefined);

export const ToastProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [toasts, setToasts] = useState<ToastItem[]>([]);

  const dismiss = useCallback((id: number) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const showToast = useCallback((message: string, type: ToastType = 'info') => {
    const id = Date.now() + Math.floor(Math.random() * 1000);
    setToasts((prev) => [...prev.slice(-3), { id, type, message }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 4000);
  }, []);

  return (
    <ToastContext.Provider value={{ showToast }}>
      {children}
      <div aria-live="polite" className="pointer-events-none fixed bottom-4 right-4 z-toast flex w-full max-w-sm flex-col gap-2 px-4 sm:px-0">
        {toasts.map((t) => (
          <div
            key={t.id}
            role={t.type === 'error' ? 'alert' : 'status'}
            className={`pointer-events-auto flex items-start gap-3 rounded-control border bg-surface p-3 text-sm text-ink shadow-overlay ${
              t.type === 'error' ? 'border-error' : t.type === 'success' ? 'border-accent' : 'border-rule-strong'
            }`}
          >
            {t.type === 'success' && <CheckCircle2 className="mt-px h-icon-sm w-icon-sm shrink-0 text-accent-deep" strokeWidth={1.5} aria-hidden="true" />}
            {t.type === 'error' && <AlertCircle className="mt-px h-icon-sm w-icon-sm shrink-0 text-error" strokeWidth={1.5} aria-hidden="true" />}
            {t.type === 'info' && <Info className="mt-px h-icon-sm w-icon-sm shrink-0 text-muted" strokeWidth={1.5} aria-hidden="true" />}
            <span className="flex-1">{t.message}</span>
            <button type="button" onClick={() => dismiss(t.id)} className="-m-2 flex h-hit w-hit shrink-0 items-center justify-center rounded-control text-muted transition-colors hover:text-ink" aria-label="Close">
              <X className="h-icon-sm w-icon-sm" strokeWidth={1.5} aria-hidden="true" />
            </button>
          </div>
        ))}
      </div>
    </ToastContext.Provider>
  );
};

export const useToast = () => {
  const ctx = useContext(ToastContext);
  if (!ctx) {
    throw new Error('useToast deve ser utilizado dentro de ToastProvider');
  }
  return ctx;
};
