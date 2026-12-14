import React from 'react';
import { X } from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';

interface CVCreateTemplateModalProps {
  name: string;
  onNameChange: (name: string) => void;
  onClose: () => void;
  onSubmit: (e: React.FormEvent) => void;
}

// Modal "Novo modelo de CV".
export const CVCreateTemplateModal: React.FC<CVCreateTemplateModalProps> = ({ name, onNameChange, onClose, onSubmit }) => {
  const { t } = useLanguage();
  return (
    <div className="fixed inset-0 z-modal flex items-center justify-center p-4 bg-scrim">
      <div role="dialog" aria-modal="true" aria-labelledby="cv-new-template-title" className="bg-surface border border-rule rounded-surface w-full max-w-sm p-6 space-y-4">
        <div className="flex items-center justify-between border-b border-rule pb-3">
          <h2 id="cv-new-template-title" className="text-lg">{t('cvBuilder.newModalTitle')}</h2>
          <button
            type="button"
            onClick={onClose}
            aria-label={t('common.close')}
            className="h-hit w-hit flex items-center justify-center text-muted hover:text-ink rounded-control transition-colors"
          >
            <X className="h-icon-sm w-icon-sm" strokeWidth={1.5} aria-hidden="true" />
          </button>
        </div>
        <form onSubmit={onSubmit} className="space-y-4">
          <div>
            <label htmlFor="cv-new-template-name" className="nc-label">{t('cvBuilder.templateNameLabel')}</label>
            <input
              id="cv-new-template-name"
              type="text"
              required
              value={name}
              onChange={(e) => onNameChange(e.target.value)}
              className="nc-control w-full"
            />
          </div>
          <div className="flex justify-end gap-2">
            <button
              type="button"
              onClick={onClose}
              className="nc-btn"
            >
              {t('common.cancel')}
            </button>
            <button
              type="submit"
              className="nc-btn nc-btn--primary"
            >
              {t('cvBuilder.createTemplateBtn')}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
