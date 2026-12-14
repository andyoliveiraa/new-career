import React, { useRef } from 'react';
import type { LucideIcon } from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';

interface OnboardingFileSlotProps {
  icon: LucideIcon;
  title: string;
  hint: string;
  accept: string;
  file: File | null;
  onFile: (file: File | null) => void;
  selectLabel: string;
  inputLabel: string;
  required?: boolean;
}

// Uma linha de ficheiro do modo privacidade: ícone, título, caminho no Career-Ops e botão de escolha.
export const OnboardingFileSlot: React.FC<OnboardingFileSlotProps> = ({
  icon: Icon, title, hint, accept, file, onFile, selectLabel, inputLabel, required = false,
}) => {
  const { t } = useLanguage();
  const inputRef = useRef<HTMLInputElement>(null);

  return (
    <div className="p-4 rounded-surface bg-paper border border-rule flex items-center justify-between gap-3">
      <div className="flex items-start gap-3">
        <div className={`w-8 h-8 rounded-control flex items-center justify-center shrink-0 ${required ? 'bg-accent-soft text-accent' : 'bg-paper-3 text-muted'}`}>
          <Icon className="h-icon-sm w-icon-sm" strokeWidth={1.5} aria-hidden="true" />
        </div>
        <div>
          <div className="text-sm font-medium text-ink flex items-center gap-2">
            <span>{title}</span>
            {required && (
              <span className="text-sm text-muted bg-paper-3 px-2 rounded-control border border-rule">
                {t('common.required')}
              </span>
            )}
          </div>
          <div className="text-sm text-muted mt-1">{hint}</div>
        </div>
      </div>
      <div>
        <input
          type="file"
          accept={accept}
          ref={inputRef}
          aria-label={inputLabel}
          tabIndex={-1}
          onChange={(e) => onFile(e.target.files?.[0] || null)}
          className="hidden"
        />
        <button
          type="button"
          onClick={() => inputRef.current?.click()}
          className={`h-8 px-3 max-w-48 truncate rounded-control text-sm font-medium border transition-colors ${
            file
              ? 'bg-paper-2 border-rule-strong text-success'
              : 'bg-paper-2 border-rule-strong text-ink hover:bg-paper-3'
          }`}
        >
          {file ? file.name : selectLabel}
        </button>
      </div>
    </div>
  );
};
