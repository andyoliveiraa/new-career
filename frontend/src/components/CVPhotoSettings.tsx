import React, { useRef, useState } from 'react';
import type { CVTemplate } from '../types';
import { Upload, AlertTriangle } from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';
import { ConfirmDeleteButton } from './ConfirmDeleteButton';

interface CVPhotoSettingsProps {
  template: CVTemplate | null;
  onFieldChange: <K extends 'has_photo' | 'photo_url'>(field: K, value: CVTemplate[K]) => void;
  onPhotoFile: (file: File) => void;
}

// Separador Foto do construtor de CV: ativar a foto, carregar, trocar ou remover.
export const CVPhotoSettings: React.FC<CVPhotoSettingsProps> = ({ template, onFieldChange, onPhotoFile }) => {
  const { t } = useLanguage();
  const photoInputRef = useRef<HTMLInputElement>(null);
  const [isDraggingPhoto, setIsDraggingPhoto] = useState(false);

  return (
    <div className="space-y-4 pt-1">
      <div className="flex items-center justify-between p-3 rounded-control bg-paper-2 border border-rule">
        <div>
          <label htmlFor="cv-include-photo" className="block text-sm font-medium text-ink">{t('cvBuilder.includePhotoTitle')}</label>
          <span className="text-sm text-muted">
            {template?.has_photo ? t('cvBuilder.photoEnabledDesc') : t('cvBuilder.photoDisabledDesc')}
          </span>
        </div>
        <input
          id="cv-include-photo"
          type="checkbox"
          checked={template?.has_photo || false}
          onChange={(e) => onFieldChange('has_photo', e.target.checked)}
          className="h-icon-sm w-icon-sm rounded-control text-accent cursor-pointer"
        />
      </div>

      {template?.has_photo && (
        <div className="space-y-3">
          <div>
            <p id="cv-photo-upload-title" className="nc-label">
              {t('cvBuilder.photoUploadTitle')}
            </p>

            <input
              ref={photoInputRef}
              aria-labelledby="cv-photo-upload-title"
              type="file"
              accept="image/png,image/jpeg,image/webp,image/gif"
              className="hidden"
              onChange={(e) => {
                const file = e.target.files?.[0];
                if (file) onPhotoFile(file);
                e.target.value = '';
              }}
            />

            {template.photo_url ? (
              <div className="flex items-center gap-3 p-3 rounded-control bg-paper-2 border border-rule">
                <img
                  src={template.photo_url}
                  alt={template.name}
                  width={56}
                  height={56}
                  className="w-16 h-16 rounded-full object-cover border border-rule shrink-0 bg-surface"
                />
                <div className="flex-1 min-w-0 flex flex-wrap gap-2">
                  <button
                    type="button"
                    onClick={() => photoInputRef.current?.click()}
                    className="nc-btn"
                  >
                    <Upload className="w-icon-sm h-icon-sm" />
                    {t('cvBuilder.photoChangeBtn')}
                  </button>
                  <ConfirmDeleteButton label={t('cvBuilder.photoRemoveBtn')} onConfirm={() => onFieldChange('photo_url', '')} />
                </div>
              </div>
            ) : (
              <button
                type="button"
                onClick={() => photoInputRef.current?.click()}
                onDragOver={(e) => {
                  e.preventDefault();
                  setIsDraggingPhoto(true);
                }}
                onDragLeave={() => setIsDraggingPhoto(false)}
                onDrop={(e) => {
                  e.preventDefault();
                  setIsDraggingPhoto(false);
                  const file = e.dataTransfer.files?.[0];
                  if (file) onPhotoFile(file);
                }}
                className={`w-full p-5 rounded-control border border-dashed text-center transition-colors flex flex-col items-center gap-2 ${
                  isDraggingPhoto
                    ? 'border-accent bg-accent-soft text-ink'
                    : 'border-rule bg-paper-2 hover:bg-paper-2 text-ink-2 hover:text-ink'
                }`}
              >
                <div className="w-control h-control rounded-control bg-paper-3 border border-rule flex items-center justify-center text-accent">
                  <Upload className="h-icon-sm w-icon-sm" />
                </div>
                <span className="text-sm font-medium text-ink">
                  {t('cvBuilder.photoUploadCta')}
                </span>
                <span className="text-sm text-muted">
                  {t('cvBuilder.photoDropHint')}
                </span>
              </button>
            )}
          </div>

          <div role="note" className="p-3 rounded-control bg-paper-2 border border-rule text-ink text-sm space-y-1">
            <div className="flex items-center gap-2 font-medium">
              <AlertTriangle className="w-icon-sm h-icon-sm shrink-0" />
              {t('cvBuilder.photoWarningTitle')}
            </div>
            <p className="text-sm text-ink-2">
              {t('cvBuilder.photoWarningDesc')}
            </p>
          </div>
        </div>
      )}
    </div>
  );
};
