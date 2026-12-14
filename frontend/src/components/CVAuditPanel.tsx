import React, { useState } from 'react';
import type { ATSAuditResult } from '../types';
import { useLanguage } from '../context/LanguageContext';
import {
  RefreshCw, CheckCircle2, AlertCircle, Lightbulb, ChevronUp, ChevronDown, HelpCircle,
} from 'lucide-react';

interface CVAuditPanelProps {
  auditResult: ATSAuditResult | null;
  loadingAudit: boolean;
}

// Coluna 3 do construtor de CV: auditoria ATS em tempo real e dicas.
export const CVAuditPanel: React.FC<CVAuditPanelProps> = ({ auditResult, loadingAudit }) => {
  const { t } = useLanguage();
  const [showTipsAccordion, setShowTipsAccordion] = useState(false);
  const [showStrengthsAccordion, setShowStrengthsAccordion] = useState(false);

  return (
    <div className="lg:col-span-12 xl:col-span-1 space-y-4">
      <div className="bg-surface border border-rule rounded-surface p-4 space-y-4">
        <div className="flex items-center justify-between">
          <span className="text-sm font-medium text-ink-2">
            {t('cvBuilder.atsAuditTitle')}
          </span>

        </div>

        {loadingAudit ? (
          <div className="py-8 text-center text-sm text-muted">
            <RefreshCw className="h-icon-md w-icon-md motion-safe:animate-spin mx-auto mb-2 text-accent" />
            <span>{t('cvBuilder.auditingAts')}</span>
          </div>
        ) : auditResult ? (
          <div className="space-y-4">
            <div className="flex items-center gap-3 p-3 rounded-control bg-paper-2 border border-rule">
              <div
                className={`w-16 h-16 rounded-surface flex flex-col items-center justify-center font-bold text-xl num shrink-0 ${
                  auditResult.score >= 85
                    ? 'bg-paper-2 text-accent border border-accent'
                    : auditResult.score >= 70
                    ? 'bg-paper-2 text-ink-2 border border-rule-strong'
                    : 'bg-error-soft text-error border border-error'
                }`}
              >
                <span>{auditResult.score}</span>
                <span className="text-sm font-normal">/100</span>
              </div>

              <div className="min-w-0">
                <div className="text-sm font-bold text-ink">
                  {auditResult.score >= 85
                    ? t('cvBuilder.atsExcellent')
                    : auditResult.score >= 70
                    ? t('cvBuilder.atsGood')
                    : t('cvBuilder.atsNeedsWork')}
                </div>
                <div className="text-sm text-muted mt-1">
                  {auditResult.summary}
                </div>
              </div>
            </div>

            <div className="space-y-2">
              <span className="text-sm font-medium text-ink-2 block">
                {t('cvBuilder.checklistTitle')}
              </span>
              {auditResult.checklist.map(item => (
                <div key={item.id} className="text-sm p-3 rounded-control bg-paper-2 border border-rule space-y-1">
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-medium text-ink flex items-center gap-2 min-w-0">
                      {item.passed ? (
                        <CheckCircle2 className="w-icon-sm h-icon-sm text-accent shrink-0" />
                      ) : (
                        <AlertCircle className="w-icon-sm h-icon-sm text-ink-2 shrink-0" />
                      )}
                      <span className="truncate">{item.label}</span>
                    </span>
                    <span
                      className={`text-sm font-medium px-2 py-1 rounded-control shrink-0 ${
                        item.passed
                          ? 'bg-paper-2 text-accent'
                          : 'bg-paper-2 text-ink-2'
                      }`}
                    >
                      {item.passed ? t('cvBuilder.passedBadge') : t('cvBuilder.warningBadge')}
                    </span>
                  </div>
                  <p className="text-sm text-muted ps-5">{item.message}</p>
                </div>
              ))}
            </div>

            {auditResult.actionable_tips && auditResult.actionable_tips.length > 0 && (
              <div className="p-3 rounded-control bg-paper-2 border border-rule space-y-2">
                <span className="text-sm font-medium text-ink flex items-center gap-2">
                  <Lightbulb className="w-icon-sm h-icon-sm shrink-0 text-accent" />
                  {t('cvBuilder.actionableTipsTitle')}
                </span>
                <ul className="text-sm text-ink-2 space-y-1 list-disc ps-4">
                  {auditResult.actionable_tips.map((tip, idx) => (
                    <li key={idx}>{tip}</li>
                  ))}
                </ul>
              </div>
            )}

            {auditResult.warnings.length > 0 && (
              <div className="p-3 rounded-control bg-paper-2 border border-rule-strong space-y-2">
                <span className="text-sm font-medium text-ink-2 block">{t('cvBuilder.warningsTitle')}</span>
                <ul className="text-sm text-ink-2 space-y-1 list-disc ps-4">
                  {auditResult.warnings.map((w, idx) => (
                    <li key={idx}>{w}</li>
                  ))}
                </ul>
              </div>
            )}

            {auditResult.strengths.length > 0 && (
              <div className="rounded-control bg-paper-2 border border-accent p-3">
                <button
                  type="button"
                  onClick={() => setShowStrengthsAccordion(!showStrengthsAccordion)}
                  aria-expanded={showStrengthsAccordion}
                  className="w-full min-h-hit flex items-center justify-between text-start"
                >
                  <span className="text-sm font-medium text-accent">
                    {t('cvBuilder.strengthsTitle')} ({auditResult.strengths.length})
                  </span>
                  {showStrengthsAccordion ? (
                    <ChevronUp className="w-icon-sm h-icon-sm text-accent" />
                  ) : (
                    <ChevronDown className="w-icon-sm h-icon-sm text-accent" />
                  )}
                </button>
                {showStrengthsAccordion && (
                  <ul className="text-sm text-ink-2 space-y-1 list-disc ps-4 mt-2 pt-2 border-t border-accent">
                    {auditResult.strengths.map((s, idx) => (
                      <li key={idx}>{s}</li>
                    ))}
                  </ul>
                )}
              </div>
            )}
          </div>
        ) : null}
      </div>

      <div className="bg-surface border border-rule rounded-surface p-4 space-y-3">
        <button
          type="button"
          onClick={() => setShowTipsAccordion(!showTipsAccordion)}
          aria-expanded={showTipsAccordion}
          className="w-full min-h-hit flex items-center justify-between text-start rounded-control"
        >
          <div className="flex items-center gap-2">
            <HelpCircle className="h-icon-sm w-icon-sm text-accent" />
            <span className="text-sm font-medium text-ink">
              {t('cvBuilder.goldenTipsTitle')}
            </span>
          </div>
          {showTipsAccordion ? <ChevronUp className="h-icon-sm w-icon-sm text-muted" /> : <ChevronDown className="h-icon-sm w-icon-sm text-muted" />}
        </button>

        {showTipsAccordion && (
          <div className="space-y-3 pt-2 text-sm text-ink-2 border-t border-rule">
            <div className="p-3 rounded-control bg-paper-2 border border-rule space-y-1">
              <div className="font-medium text-ink">{t('cvBuilder.tipXyzTitle')}</div>
              <p className="text-sm text-muted">
                {t('cvBuilder.tipXyzDesc')}
              </p>
            </div>

            <div className="p-3 rounded-control bg-paper-2 border border-rule space-y-1">
              <div className="font-medium text-ink">{t('cvBuilder.tipSixSecTitle')}</div>
              <p className="text-sm text-muted">
                {t('cvBuilder.tipSixSecDesc')}
              </p>
            </div>

            <div className="p-3 rounded-control bg-paper-2 border border-rule space-y-1">
              <div className="font-medium text-ink">{t('cvBuilder.tipPhotoTitle')}</div>
              <p className="text-sm text-muted">
                {t('cvBuilder.tipPhotoDesc')}
              </p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
