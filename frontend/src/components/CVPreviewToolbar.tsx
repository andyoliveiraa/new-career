import React from 'react';
import { Maximize2, MoveHorizontal, ZoomOut, ZoomIn, RefreshCw } from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';

export type CVZoomMode = 'fitPage' | 'fitWidth' | 'manual';

interface CVPreviewToolbarProps {
  hasPreview: boolean;
  loadingPreview: boolean;
  pageCount: number;
  zoomMode: CVZoomMode;
  setZoomMode: (mode: CVZoomMode) => void;
  computedScale: number;
  setManualZoom: (zoom: number) => void;
  onReload: () => void;
}

// Barra da pre-visualizacao A4: numero de paginas, ajuste, zoom e recarregar.
export const CVPreviewToolbar: React.FC<CVPreviewToolbarProps> = ({
  hasPreview, loadingPreview, pageCount, zoomMode, setZoomMode, computedScale, setManualZoom, onReload,
}) => {
  const { t } = useLanguage();
  return (
    <div className="px-4 py-3 border-b border-rule flex flex-wrap items-center justify-between gap-2 shrink-0">
      <div className="flex items-center gap-2 min-w-0">
        <span className="text-sm font-medium text-ink truncate">
          {t('cvBuilder.previewTitle')}
        </span>
        {hasPreview && !loadingPreview && (
          <span className="text-sm num tabular-nums text-muted bg-paper-2 border border-rule px-2 py-1 rounded-control shrink-0">
            {pageCount === 1
              ? t('cvBuilder.pageCountSingular')
              : t('cvBuilder.pageCountPlural', { count: pageCount })}
          </span>
        )}
      </div>

      <div className="flex items-center gap-2 shrink-0">
        <div className="flex items-center bg-paper-2 border border-rule rounded-control p-1">
          <button
            type="button"
            onClick={() => setZoomMode('fitPage')}
            className={`min-h-hit px-2 rounded-control text-sm font-medium flex items-center gap-1 transition-colors ${
              zoomMode === 'fitPage'
                ? 'bg-paper-3 text-ink'
                : 'text-muted hover:text-ink'
            }`}
          >
            <Maximize2 className="h-icon-sm w-icon-sm" />
            <span className="hidden sm:inline">{t('cvBuilder.fitPage')}</span>
          </button>
          <button
            type="button"
            onClick={() => setZoomMode('fitWidth')}
            className={`min-h-hit px-2 rounded-control text-sm font-medium flex items-center gap-1 transition-colors ${
              zoomMode === 'fitWidth'
                ? 'bg-paper-3 text-ink'
                : 'text-muted hover:text-ink'
            }`}
          >
            <MoveHorizontal className="h-icon-sm w-icon-sm" />
            <span className="hidden sm:inline">{t('cvBuilder.fitWidth')}</span>
          </button>
        </div>

        <div className="hidden sm:flex items-center bg-paper-2 border border-rule rounded-control">
          <button
            type="button"
            onClick={() => {
              const next = Math.max(0.4, Number((computedScale - 0.1).toFixed(2)));
              setManualZoom(next);
              setZoomMode('manual');
            }}
            className="h-hit w-hit flex items-center justify-center text-muted hover:text-ink"
            title={t('cvBuilder.zoomOut')}
            aria-label={t('cvBuilder.zoomOut')}
          >
            <ZoomOut className="w-icon-sm h-icon-sm" />
          </button>
          <span className="text-sm num tabular-nums text-ink-2 px-2 min-w-control text-center">
            {Math.round(computedScale * 100)}%
          </span>
          <button
            type="button"
            onClick={() => {
              const next = Math.min(1.3, Number((computedScale + 0.1).toFixed(2)));
              setManualZoom(next);
              setZoomMode('manual');
            }}
            className="h-hit w-hit flex items-center justify-center text-muted hover:text-ink"
            title={t('cvBuilder.zoomIn')}
            aria-label={t('cvBuilder.zoomIn')}
          >
            <ZoomIn className="w-icon-sm h-icon-sm" />
          </button>
        </div>

        <button
          type="button"
          onClick={onReload}
          disabled={loadingPreview}
          className="h-hit w-hit flex items-center justify-center rounded-control text-ink-2 hover:text-ink bg-paper-2 hover:bg-paper-3 border border-rule transition-colors"
          title={t('cvBuilder.reloadPreview')}
          aria-label={t('cvBuilder.reloadPreview')}
        >
          <RefreshCw className={`w-icon-sm h-icon-sm ${loadingPreview ? 'motion-safe:animate-spin text-accent' : ''}`} />
        </button>
      </div>
    </div>
  );
};
