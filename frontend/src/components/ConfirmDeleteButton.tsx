import React, { useEffect, useRef, useState } from 'react';
import { Trash2 } from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';

interface ConfirmDeleteButtonProps {
  label: string;
  onConfirm: () => void;
}

// Botão de apagar em dois passos: o primeiro clique pede confirmação no próprio sítio.
export const ConfirmDeleteButton: React.FC<ConfirmDeleteButtonProps> = ({ label, onConfirm }) => {
  const { t } = useLanguage();
  const [asking, setAsking] = useState(false);
  const confirmRef = useRef<HTMLButtonElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const wasAsking = useRef(false);

  useEffect(() => {
    if (asking) confirmRef.current?.focus();
    else if (wasAsking.current) triggerRef.current?.focus();
    wasAsking.current = asking;
  }, [asking]);

  if (asking) {
    return (
      <span
        role="group"
        aria-label={label}
        className="inline-flex flex-wrap items-center gap-2 text-sm"
        onKeyDown={(e) => {
          if (e.key === 'Escape') {
            e.stopPropagation();
            setAsking(false);
          }
        }}
      >
        <span className="text-ink-2">{t('common.confirmDelete')}</span>
        <button
          ref={confirmRef}
          type="button"
          onClick={() => {
            setAsking(false);
            onConfirm();
          }}
          className="inline-flex min-h-hit items-center rounded-control px-2 font-medium text-error transition-colors hover:bg-error-soft active:bg-error-soft focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-accent"
        >
          {t('common.delete')}
        </button>
        <button type="button" onClick={() => setAsking(false)} className="nc-link min-h-hit px-2">
          {t('common.cancel')}
        </button>
      </span>
    );
  }

  return (
    <button
      ref={triggerRef}
      type="button"
      onClick={() => setAsking(true)}
      className="inline-flex h-hit w-hit items-center justify-center rounded-control text-ink-2 transition-colors hover:bg-error-soft hover:text-error active:bg-error-soft focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-accent"
      title={label}
      aria-label={label}
    >
      <Trash2 className="h-icon-sm w-icon-sm" strokeWidth={1.5} aria-hidden="true" />
    </button>
  );
};
