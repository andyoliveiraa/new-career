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
    <Globe className="h-icon-sm w-icon-sm shrink-0 text-muted" strokeWidth={1.5} aria-hidden="true" />
    <select
      aria-label={ariaLabel}
      value={value}
      onChange={(e) => onChange(e.target.value as LanguageCode)}
      className={`nc-control text-sm ${compact ? 'px-2' : 'px-3'}`}
    >
      {LANGUAGES.map((lang) => <option key={lang.code} value={lang.code}>{lang.nativeName}</option>)}
    </select>
  </div>
);
