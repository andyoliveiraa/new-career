import React from 'react';
import { Globe } from 'lucide-react';
import { LANGUAGES, type LanguageCode } from '../i18n';

interface LanguageSelectorProps {
  value: LanguageCode;
  onChange: (lang: LanguageCode) => void;
  ariaLabel?: string;
  compact?: boolean;
  className?: string;
}

export const LanguageSelector: React.FC<LanguageSelectorProps> = ({ value, onChange, ariaLabel = 'Language', compact = false, className = '' }) => (
  <div className={`inline-flex items-center gap-2 ${className}`}>
    <Globe className="h-4 w-4 shrink-0 text-txt-muted" aria-hidden="true" />
    <select
      aria-label={ariaLabel}
      value={value}
      onChange={(e) => onChange(e.target.value as LanguageCode)}
      className={`rounded-md border border-surface-border bg-surface-100 text-txt-secondary transition-colors hover:border-accent focus:border-accent focus:outline-none ${compact ? 'px-2 py-1 text-xs' : 'min-h-9 px-3 py-1.5 text-xs'}`}
    >
      {LANGUAGES.map((lang) => <option key={lang.code} value={lang.code}>{lang.nativeName}</option>)}
    </select>
  </div>
);
