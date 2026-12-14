import React, { useState, useEffect } from 'react';
import type { Job, JDAnalysis, CVTailorResult, CoverLetterResult, InterviewPrepResult, CVTemplate } from '../types';
import { api } from '../api';
import { useToast } from '../context/ToastContext';
import { useLanguage } from '../context/LanguageContext';
import { trackEvent } from '../firebase';
import { X, Target, FileText, Send, Download, Check, Copy, HelpCircle } from 'lucide-react';

interface AIStudioModalProps {
  job: Job | null;
  onClose: () => void;
  onRefreshJob: () => void;
}

export const AIStudioModal: React.FC<AIStudioModalProps> = ({ job, onClose, onRefreshJob }) => {
  const { showToast } = useToast();
  const { t } = useLanguage();
  const [activeSubTab, setActiveSubTab] = useState<'fit' | 'cv' | 'cover' | 'interview'>('fit');
  const [loading, setLoading] = useState(false);
  const [analysis, setAnalysis] = useState<JDAnalysis | null>(null);
  const [tailorResult, setTailorResult] = useState<CVTailorResult | null>(null);
  const [coverResult, setCoverResult] = useState<CoverLetterResult | null>(null);
  const [interviewPrep, setInterviewPrep] = useState<InterviewPrepResult | null>(null);
  const [copiedCover, setCopiedCover] = useState(false);
  const [copiedLinkedin, setCopiedLinkedin] = useState(false);
  const [templates, setTemplates] = useState<CVTemplate[]>([]);
  const [selectedTemplateId, setSelectedTemplateId] = useState<string>('');

  useEffect(() => {
    if (!job) return;
    setAnalysis(null);
    setTailorResult(null);
    setCoverResult(null);
    setInterviewPrep(null);
    setActiveSubTab('fit');
  }, [job?.id]);

  useEffect(() => {
    api.getCVTemplates()
      .then(tpls => {
        setTemplates(tpls);
        const def = tpls.find(tpl => tpl.is_default);
        if (def) setSelectedTemplateId(def.id);
        else if (tpls.length > 0) setSelectedTemplateId(tpls[0].id);
      })
      .catch(() => {});
  }, []);

  if (!job) return null;

  const handleRunAnalysis = async () => {
    setLoading(true);
    try {
      const res = await api.analyzeJob(job.id);
      trackEvent('ai_job_analyzed', { match_score: res.match_score });
      setAnalysis(res);
      onRefreshJob();
    } catch (err: any) {
      showToast(err.message || t('aiStudio.fitError'), 'error');
    } finally {
      setLoading(false);
    }
  };

  const handleTailorCV = async () => {
    setLoading(true);
    try {
      const res = await api.tailorCV(job.id, selectedTemplateId || undefined);
      trackEvent('ai_cv_tailored');
      setTailorResult(res);
      showToast(t('aiStudio.cvToastSuccess'), 'success');
      onRefreshJob();
    } catch (err: any) {
      showToast(err.message || t('aiStudio.cvToastError'), 'error');
    } finally {
      setLoading(false);
    }
  };

  const handleDownloadPDF = async () => {
    if (!tailorResult?.pdf_download_url) return;
    try {
      await api.downloadProtectedFile(tailorResult.pdf_download_url, `cv_job_${job.id}.pdf`);
      trackEvent('ai_cv_pdf_downloaded');
    } catch (err: any) {
      showToast(err.message || t('aiStudio.cvDownloadError'), 'error');
    }
  };

  const handleGenerateCover = async () => {
    setLoading(true);
    try {
      const res = await api.generateCoverLetter(job.id);
      trackEvent('ai_cover_letter_generated');
      setCoverResult(res);
      onRefreshJob();
    } catch (err: any) {
      showToast(err.message || t('aiStudio.coverError'), 'error');
    } finally {
      setLoading(false);
    }
  };

  const handleGenerateInterviewPrep = async () => {
    setLoading(true);
    try {
      const res = await api.generateInterviewPrep(job.id);
      trackEvent('ai_interview_prep_generated', { questions_count: res.likely_questions.length });
      setInterviewPrep(res);
    } catch (err: any) {
      showToast(err.message || t('aiStudio.interviewError'), 'error');
    } finally {
      setLoading(false);
    }
  };

  const copyToClipboard = (text: string, type: 'cover' | 'linkedin') => {
    navigator.clipboard.writeText(text);
    if (type === 'cover') {
      setCopiedCover(true);
      setTimeout(() => setCopiedCover(false), 2000);
    } else {
      setCopiedLinkedin(true);
      setTimeout(() => setCopiedLinkedin(false), 2000);
    }
  };

  // Apresentação apenas: separadores, botão de ação e bloco de introdução partilhados.
  const tabs = [
    { id: 'fit', label: t('aiStudio.tabFit'), icon: Target },
    { id: 'cv', label: t('aiStudio.tabCv'), icon: FileText },
    { id: 'cover', label: t('aiStudio.tabCover'), icon: Send },
    { id: 'interview', label: t('aiStudio.tabInterview'), icon: HelpCircle },
  ] as const;

  const runButton = (onClick: () => void, idle: string, busy: string) => (
    <button type="button" onClick={onClick} disabled={loading} aria-busy={loading || undefined} className="nc-btn nc-btn--primary mt-6">
      {loading && <span className="nc-spinner" aria-hidden="true" />}
      <span>{loading ? busy : idle}</span>
    </button>
  );

  const intro = (title: string, desc: string, action: React.ReactNode, extra?: React.ReactNode) => (
    <div className="max-w-measure py-4">
      <h3 className="text-lg">{title}</h3>
      <p className="mt-2 text-ink-2">{desc}</p>
      {extra}
      {action}
    </div>
  );

  const chips = (items: string[]) => (
    <ul className="mt-3 flex flex-wrap gap-2">
      {items.map((item, idx) => (
        <li key={idx} className="rounded-pill border border-rule px-3 py-1 text-sm text-ink">{item}</li>
      ))}
    </ul>
  );

  const ruledList = (items: string[]) => (
    <ul className="mt-3 divide-y divide-rule border-y border-rule">
      {items.map((item, idx) => (
        <li key={idx} className="py-2 text-sm text-ink">{item}</li>
      ))}
    </ul>
  );

  const copyButton = (copied: boolean, onClick: () => void, idle: string) => (
    <button type="button" onClick={onClick} className="nc-btn">
      {copied
        ? <Check className="h-icon-sm w-icon-sm text-accent-deep" strokeWidth={1.5} aria-hidden="true" />
        : <Copy className="h-icon-sm w-icon-sm" strokeWidth={1.5} aria-hidden="true" />}
      <span>{copied ? t('aiStudio.copied') : idle}</span>
    </button>
  );

  return (
    <div className="fixed inset-0 z-modal flex items-center justify-center bg-scrim p-4">
      <div role="dialog" aria-modal="true" aria-labelledby="ai-studio-title" className="flex max-h-full w-full max-w-4xl flex-col overflow-hidden rounded-surface border border-rule bg-surface shadow-overlay">
        <div className="flex items-start justify-between gap-4 border-b border-rule px-6 py-4">
          <div className="min-w-0">
            <h2 id="ai-studio-title" className="truncate text-xl">{job.title}</h2>
            <div className="mt-1 flex flex-wrap items-center gap-x-4 gap-y-1 text-sm text-ink-2">
              <span className="font-medium text-ink">{job.company}</span>
              <span>{job.location || '-'}</span>
              <a href={job.url} target="_blank" rel="noreferrer" className="nc-link">{t('aiStudio.viewOriginal')}</a>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="-mr-2 flex h-hit w-hit shrink-0 items-center justify-center rounded-control text-muted transition-colors hover:bg-paper-2 hover:text-ink active:bg-paper-3"
            aria-label={t('aiStudio.closeModal')}
          >
            <X className="h-icon-md w-icon-md" strokeWidth={1.5} aria-hidden="true" />
          </button>
        </div>

        <div className="flex gap-6 overflow-x-auto border-b border-rule px-6">
          {tabs.map((tab) => {
            const Icon = tab.icon;
            const active = activeSubTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveSubTab(tab.id)}
                aria-pressed={active}
                className={`flex min-h-hit items-center gap-2 whitespace-nowrap border-b-2 text-sm font-medium transition-colors active:text-ink ${
                  active ? 'border-accent text-ink' : 'border-transparent text-ink-2 hover:text-ink'
                }`}
              >
                <Icon className={`h-icon-sm w-icon-sm ${active ? 'text-accent-deep' : 'text-muted'}`} strokeWidth={1.5} aria-hidden="true" />
                {tab.label}
              </button>
            );
          })}
        </div>

        <div className="flex-1 overflow-y-auto p-6">
          {activeSubTab === 'fit' && (
            !analysis ? intro(
              t('aiStudio.fitTitle'),
              t('aiStudio.fitDesc'),
              runButton(handleRunAnalysis, t('aiStudio.fitRunBtn'), t('aiStudio.fitRunning')),
            ) : (
              <div className="space-y-8">
                <div className="flex flex-wrap items-end justify-between gap-4 border-b border-rule pb-6">
                  <div className="min-w-0">
                    <h3 className="text-lg">{t('aiStudio.estimatedScore')}</h3>
                    <p className="num mt-1 text-2xl font-medium text-ink">{Math.round(analysis.match_score)}%</p>
                    <p className="mt-2 max-w-measure text-sm text-ink-2">{analysis.recommendation}</p>
                  </div>
                  <button type="button" onClick={handleRunAnalysis} disabled={loading} aria-busy={loading || undefined} className="nc-btn">
                    {loading && <span className="nc-spinner" aria-hidden="true" />}
                    <span>{t('aiStudio.recalculate')}</span>
                  </button>
                </div>
                <section>
                  <h3 className="text-lg">{t('aiStudio.overallDiagnosis')}</h3>
                  <p className="mt-2 max-w-measure text-ink">{analysis.summary}</p>
                </section>
                <div className="grid gap-8 md:grid-cols-2">
                  <section className="min-w-0">
                    <h3 className="text-lg">{t('aiStudio.alignedStrengths')}</h3>
                    {ruledList(analysis.strengths)}
                  </section>
                  <section className="min-w-0">
                    <h3 className="text-lg">{t('aiStudio.gapsToAddress')}</h3>
                    {ruledList(analysis.gaps)}
                  </section>
                </div>
                <section>
                  <h3 className="text-lg">{t('aiStudio.identifiedKeywords')}</h3>
                  {chips(analysis.keywords)}
                </section>
              </div>
            )
          )}

          {activeSubTab === 'cv' && (
            !tailorResult ? intro(
              t('aiStudio.cvTitle'),
              t('aiStudio.cvDesc'),
              runButton(handleTailorCV, t('aiStudio.cvAdaptBtn'), t('aiStudio.cvAdapting')),
              templates.length > 0 && (
                <div className="mt-6 max-w-sm">
                  <label htmlFor="ai-studio-template" className="nc-label">{t('aiStudio.selectTemplateLabel')}</label>
                  <select
                    id="ai-studio-template"
                    value={selectedTemplateId}
                    onChange={(e) => setSelectedTemplateId(e.target.value)}
                    className="nc-control w-full"
                  >
                    {templates.map(tpl => (
                      <option key={tpl.id} value={tpl.id}>
                        {tpl.name} {tpl.is_default ? t('common.defaultBadge') : ''}
                      </option>
                    ))}
                  </select>
                </div>
              ),
            ) : (
              <div className="space-y-8">
                <div className="flex flex-wrap items-center justify-between gap-4 border-b border-rule pb-6">
                  <div className="min-w-0">
                    <h3 className="text-lg">{t('aiStudio.cvGeneratedTitle')}</h3>
                    <p className="mt-1 text-sm text-ink-2">{t('aiStudio.cvGeneratedDesc')}</p>
                  </div>
                  {tailorResult.pdf_download_url && (
                    <button type="button" onClick={handleDownloadPDF} className="nc-btn nc-btn--primary">
                      <Download className="h-icon-sm w-icon-sm" strokeWidth={1.5} aria-hidden="true" />
                      {t('aiStudio.downloadPdf')}
                    </button>
                  )}
                </div>
                <section>
                  <h3 className="text-lg">{t('aiStudio.tailoredSummary')}</h3>
                  <p className="mt-2 max-w-measure text-ink">{tailorResult.tailored_summary}</p>
                </section>
                <section>
                  <h3 className="text-lg">{t('aiStudio.highlightedSkills')}</h3>
                  {chips(tailorResult.highlighted_skills)}
                </section>
              </div>
            )
          )}

          {activeSubTab === 'cover' && (
            !coverResult ? intro(
              t('aiStudio.coverTitle'),
              t('aiStudio.coverDesc'),
              runButton(handleGenerateCover, t('aiStudio.coverGenerateBtn'), t('aiStudio.coverGenerating')),
            ) : (
              <div className="space-y-8">
                <section>
                  <div className="flex flex-wrap items-center justify-between gap-4">
                    <h3 className="text-lg">{t('aiStudio.coverLetterLabel')}</h3>
                    {copyButton(copiedCover, () => copyToClipboard(coverResult.cover_letter_text, 'cover'), t('aiStudio.copyText'))}
                  </div>
                  <p className="mt-3 max-w-measure whitespace-pre-wrap border-t border-rule pt-4 text-ink">{coverResult.cover_letter_text}</p>
                </section>
                <section>
                  <div className="flex flex-wrap items-center justify-between gap-4">
                    <h3 className="text-lg">{t('aiStudio.linkedinNoteLabel')}</h3>
                    {copyButton(copiedLinkedin, () => copyToClipboard(coverResult.linkedin_note, 'linkedin'), t('aiStudio.copyNote'))}
                  </div>
                  <p className="mt-3 max-w-measure border-t border-rule pt-4 text-sm text-ink">{coverResult.linkedin_note}</p>
                </section>
              </div>
            )
          )}

          {activeSubTab === 'interview' && (
            !interviewPrep ? intro(
              t('aiStudio.interviewTitle'),
              t('aiStudio.interviewDesc', { company: job.company }),
              runButton(handleGenerateInterviewPrep, t('aiStudio.interviewGenerateBtn'), t('aiStudio.interviewGenerating')),
            ) : (
              <div className="space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-4">
                  <h3 className="text-lg">{t('aiStudio.likelyQuestionsTitle')}</h3>
                  <button type="button" onClick={handleGenerateInterviewPrep} disabled={loading} aria-busy={loading || undefined} className="nc-btn">
                    {loading && <span className="nc-spinner" aria-hidden="true" />}
                    <span>{t('aiStudio.regenerateQuestions')}</span>
                  </button>
                </div>
                <ol className="divide-y divide-rule border-y border-rule">
                  {interviewPrep.likely_questions.map((item, idx) => (
                    <li key={idx} className="flex gap-4 py-4">
                      <span className="num w-6 shrink-0 text-sm font-medium text-muted">{idx + 1}</span>
                      <div className="min-w-0 space-y-2">
                        <p className="font-medium text-ink">{item.question}</p>
                        <p className="text-sm text-ink-2"><strong className="font-medium text-ink">{t('aiStudio.recruiterGoal')}</strong> {item.purpose}</p>
                        <p className="text-sm text-ink-2"><strong className="font-medium text-ink">{t('aiStudio.starSuggestion')}</strong> {item.recommended_star_angle}</p>
                      </div>
                    </li>
                  ))}
                </ol>
              </div>
            )
          )}
        </div>
      </div>
    </div>
  );
};
