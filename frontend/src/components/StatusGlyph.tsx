import React from 'react';
import { useLanguage } from '../context/LanguageContext';

// Motivo 5 do DESIGN.md: estado da vaga em forma + palavra.
// Disco cheio = ativa · anel = por verificar · anel cortado = expirada (cinzento, nunca vermelho).
interface StatusGlyphProps {
  status: string;
  className?: string;
}

export const StatusGlyph: React.FC<StatusGlyphProps> = ({ status, className = '' }) => {
  const { t } = useLanguage();
  const isActive = status === 'active';
  const isExpired = status === 'expired';
  const label = isActive ? t('common.active') : isExpired ? t('common.expired') : t('common.toVerify');
  return (
    <span className={`inline-flex items-center gap-2 text-sm ${isActive ? 'text-accent-deep' : 'text-muted'} ${className}`}>
      <svg viewBox="0 0 12 12" className="h-3 w-3 shrink-0" fill="none" stroke="currentColor" strokeWidth={1.5} aria-hidden="true">
        {isActive ? <circle cx="6" cy="6" r="4.5" fill="currentColor" /> : <circle cx="6" cy="6" r="4.5" />}
        {isExpired && <line x1="2.5" y1="9.5" x2="9.5" y2="2.5" strokeLinecap="round" />}
      </svg>
      <span>{label}</span>
    </span>
  );
};
