import React, { useState } from 'react';
import { Plus, Trash2, Pencil, Check, Clock } from 'lucide-react';
import type { ProfileEducation } from '../types';
import { useLanguage } from '../context/LanguageContext';

interface EducationsEditorProps {
  educations: ProfileEducation[];
  onChange: (nextEducations: ProfileEducation[]) => void;
  compact?: boolean;
}

const ONGOING_PERIOD_RE =
  /\b(?:present(?:e)?|atual(?:mente)?|actual(?:mente|idad)?|current(?:ly)?|ongoing|heute|now|em\s+curso|a\s+decorrer|en\s+curso|in\s+progress|laufend|expected|desde|since|seit)\b|至今|현재|الحاضر/i;

function extractStartYear(period?: string): string {
  const match = (period || '').match(/\b(?:19|20)\d{2}\b/);
  return match ? match[0] : '';
}

function isEducationInProgress(edu: ProfileEducation): boolean {
  if (typeof edu.in_progress === 'boolean') return edu.in_progress;
  const period = (edu.period || '').trim();
  if (!period) return false;
  if (ONGOING_PERIOD_RE.test(period)) return true;
  const years = period.match(/\b(?:19|20)\d{2}\b/g);
  if (years && years.length >= 2) {
    const endYear = Number(years[years.length - 1]);
    if (endYear > new Date().getFullYear()) return true;
  }
  return false;
}

function resolveStartYear(edu: ProfileEducation): string {
  return (edu.start_year || '').trim() || extractStartYear(edu.period);
}

const fieldId = (base: string, idx: number) => `${base}-${idx}`;

const toggleClass = (active: boolean) =>
  `inline-flex min-h-hit items-center gap-2 px-3 rounded-control border text-sm font-medium transition-colors ${
    active ? 'bg-accent-soft border-accent text-ink' : 'bg-surface border-rule text-ink-2 hover:bg-paper-2'
  }`;

export const EducationsEditor: React.FC<EducationsEditorProps> = ({
  educations,
  onChange,
  compact = false,
}) => {
  const { t } = useLanguage();
  const [showAddEdu, setShowAddEdu] = useState(false);
  const [newDegree, setNewDegree] = useState('');
  const [newInstitution, setNewInstitution] = useState('');
  const [newPeriod, setNewPeriod] = useState('');
  const [newInProgress, setNewInProgress] = useState(false);
  const [newStartYear, setNewStartYear] = useState('');

  const [editingIndex, setEditingIndex] = useState<number | null>(null);
  const [editDraft, setEditDraft] = useState<ProfileEducation | null>(null);
  const [editInProgress, setEditInProgress] = useState(false);
  const [editStartYear, setEditStartYear] = useState('');

  const toggleNewInProgress = () => {
    setNewInProgress((prev) => {
      const next = !prev;
      if (next) {
        if (!newStartYear.trim()) {
          const detected = extractStartYear(newPeriod);
          if (detected) setNewStartYear(detected);
        }
      } else if (!newPeriod.trim() && newStartYear.trim()) {
        setNewPeriod(newStartYear.trim());
      }
      return next;
    });
  };

  const toggleEditInProgress = () => {
    setEditInProgress((prev) => {
      const next = !prev;
      if (next && editDraft) {
        if (!editStartYear.trim()) {
          const detected = extractStartYear(editDraft.period);
          if (detected) setEditStartYear(detected);
        }
      } else if (!next && editDraft && !editDraft.period.trim() && editStartYear.trim()) {
        setEditDraft({ ...editDraft, period: editStartYear.trim() });
      }
      return next;
    });
  };

  const addEducation = () => {
    if (!newDegree.trim() || !newInstitution.trim()) return;
    const cleanYear = extractStartYear(newStartYear) || newStartYear.trim();
    const resolvedPeriod = newInProgress
      ? cleanYear
        ? `${cleanYear} - ${t('profile.presentDefault')}`
        : t('profile.presentDefault')
      : newPeriod.trim() || t('profile.completedDefault');

    onChange([
      ...educations,
      {
        degree: newDegree.trim(),
        institution: newInstitution.trim(),
        period: resolvedPeriod,
        in_progress: newInProgress,
        start_year: newInProgress ? cleanYear : extractStartYear(resolvedPeriod) || undefined,
      },
    ]);
    setNewDegree('');
    setNewInstitution('');
    setNewPeriod('');
    setNewInProgress(false);
    setNewStartYear('');
    setShowAddEdu(false);
  };

  const removeEducation = (index: number) => {
    if (editingIndex === index) {
      setEditingIndex(null);
      setEditDraft(null);
    }
    onChange(educations.filter((_, idx) => idx !== index));
  };

  const startEdit = (index: number) => {
    const target = educations[index];
    const detectedInProgress = isEducationInProgress(target);
    const detectedStartYear = resolveStartYear(target);
    setEditingIndex(index);
    setEditDraft({ ...target });
    setEditInProgress(detectedInProgress);
    setEditStartYear(detectedStartYear);
  };

  const saveEdit = () => {
    if (editingIndex === null || !editDraft) return;
    const cleanYear = extractStartYear(editStartYear) || editStartYear.trim();
    const resolvedPeriod = editInProgress
      ? cleanYear
        ? `${cleanYear} - ${t('profile.presentDefault')}`
        : t('profile.presentDefault')
      : editDraft.period.trim();

    const next = [...educations];
    next[editingIndex] = {
      degree: editDraft.degree.trim() || next[editingIndex].degree,
      institution: editDraft.institution.trim(),
      period: resolvedPeriod,
      in_progress: editInProgress,
      start_year: editInProgress ? cleanYear : extractStartYear(resolvedPeriod) || undefined,
    };
    onChange(next);
    setEditingIndex(null);
    setEditDraft(null);
  };


  return (
    <section
      aria-labelledby="educations-editor-title"
      className={`nc-surface space-y-4 min-w-0 w-full ${compact ? 'p-3' : 'p-4'}`}
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h2 id="educations-editor-title" className="text-lg text-ink">
          {t('profile.educationsTitle', { count: educations.length })}
        </h2>
        <button
          type="button"
          aria-expanded={showAddEdu}
          onClick={() => setShowAddEdu(!showAddEdu)}
          className="nc-btn min-h-hit"
        >
          <Plus className="h-icon-sm w-icon-sm" strokeWidth={2} aria-hidden="true" />
          {t('profile.addEducation')}
        </button>
      </div>

      {showAddEdu && (
        <div className="border-t border-rule pt-4 space-y-3">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div className="min-w-0">
              <label htmlFor="edu-new-degree" className="nc-label">{t('profile.eduDegreePlaceholder')}</label>
              <input
                id="edu-new-degree"
                type="text"
                value={newDegree}
                onChange={(e) => setNewDegree(e.target.value)}
                className="nc-control w-full"
              />
            </div>
            <div className="min-w-0">
              <label htmlFor="edu-new-institution" className="nc-label">{t('profile.eduInstitutionPlaceholder')}</label>
              <input
                id="edu-new-institution"
                type="text"
                value={newInstitution}
                onChange={(e) => setNewInstitution(e.target.value)}
                className="nc-control w-full"
              />
            </div>
            {newInProgress ? (
              <div className="min-w-0">
                <label htmlFor="edu-new-start-year" className="nc-label">{t('profile.eduStartYearPlaceholder')}</label>
                <input
                  id="edu-new-start-year"
                  type="text"
                  inputMode="numeric"
                  maxLength={4}
                  value={newStartYear}
                  onChange={(e) => setNewStartYear(e.target.value)}
                  className="nc-control num w-full"
                />
              </div>
            ) : (
              <div className="min-w-0">
                <label htmlFor="edu-new-period" className="nc-label">{t('profile.eduPeriodPlaceholder')}</label>
                <input
                  id="edu-new-period"
                  type="text"
                  value={newPeriod}
                  onChange={(e) => {
                    const val = e.target.value;
                    setNewPeriod(val);
                    if (ONGOING_PERIOD_RE.test(val)) {
                      const yr = extractStartYear(val);
                      if (yr) setNewStartYear(yr);
                      setNewInProgress(true);
                    }
                  }}
                  className="nc-control w-full"
                />
              </div>
            )}
          </div>
          <div className="flex flex-wrap items-center justify-between gap-2">
            <button
              type="button"
              aria-pressed={newInProgress}
              onClick={toggleNewInProgress}
              className={toggleClass(newInProgress)}
            >
              <Clock className="h-icon-sm w-icon-sm" strokeWidth={2} aria-hidden="true" />
              <span>{t('profile.eduInProgress')}</span>
            </button>
            <div className="flex justify-end gap-2">
              <button type="button" onClick={() => setShowAddEdu(false)} className="nc-link min-h-hit px-2">
                {t('common.cancel')}
              </button>
              <button type="button" onClick={addEducation} className="nc-btn min-h-hit">
                {t('profile.saveEducation')}
              </button>
            </div>
          </div>
        </div>
      )}

      {educations.length === 0 ? (
        <p className="text-sm text-muted">{t('profile.noEducations')}</p>
      ) : (
        <ul className="divide-y divide-rule border-t border-rule">
          {educations.map((edu, idx) => {
            const inProgress = isEducationInProgress(edu);
            const startYear = resolveStartYear(edu);

            return editingIndex === idx && editDraft ? (
              <li key={idx} className="py-3 space-y-3">
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <label htmlFor={fieldId('edu-edit-degree', idx)} className="block min-w-0">
                    <span className="nc-label">{t('profile.eduDegreePlaceholder')}</span>
                    <input
                      id={fieldId('edu-edit-degree', idx)}
                      type="text"
                      value={editDraft.degree}
                      onChange={(e) => setEditDraft({ ...editDraft, degree: e.target.value })}
                      className="nc-control w-full"
                    />
                  </label>
                  <label htmlFor={fieldId('edu-edit-institution', idx)} className="block min-w-0">
                    <span className="nc-label">{t('profile.eduInstitutionPlaceholder')}</span>
                    <input
                      id={fieldId('edu-edit-institution', idx)}
                      type="text"
                      value={editDraft.institution}
                      onChange={(e) => setEditDraft({ ...editDraft, institution: e.target.value })}
                      className="nc-control w-full"
                    />
                  </label>
                  {editInProgress ? (
                    <label htmlFor={fieldId('edu-edit-start-year', idx)} className="block min-w-0">
                      <span className="nc-label">{t('profile.eduStartYearPlaceholder')}</span>
                      <input
                        id={fieldId('edu-edit-start-year', idx)}
                        type="text"
                        inputMode="numeric"
                        maxLength={4}
                        value={editStartYear}
                        onChange={(e) => setEditStartYear(e.target.value)}
                        className="nc-control num w-full"
                      />
                    </label>
                  ) : (
                    <label htmlFor={fieldId('edu-edit-period', idx)} className="block min-w-0">
                      <span className="nc-label">{t('profile.eduPeriodPlaceholder')}</span>
                      <input
                        id={fieldId('edu-edit-period', idx)}
                        type="text"
                        value={editDraft.period}
                        onChange={(e) => {
                          const val = e.target.value;
                          setEditDraft({ ...editDraft, period: val });
                          if (ONGOING_PERIOD_RE.test(val)) {
                            const yr = extractStartYear(val);
                            if (yr) setEditStartYear(yr);
                            setEditInProgress(true);
                          }
                        }}
                        className="nc-control w-full"
                      />
                    </label>
                  )}
                </div>
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <button
                    type="button"
                    aria-pressed={editInProgress}
                    onClick={toggleEditInProgress}
                    className={toggleClass(editInProgress)}
                  >
                    <Clock className="h-icon-sm w-icon-sm" strokeWidth={2} aria-hidden="true" />
                    <span>{t('profile.eduInProgress')}</span>
                  </button>
                  <div className="flex justify-end gap-2">
                    <button
                      type="button"
                      onClick={() => {
                        setEditingIndex(null);
                        setEditDraft(null);
                      }}
                      className="nc-link min-h-hit px-2"
                    >
                      {t('common.cancel')}
                    </button>
                    <button type="button" onClick={saveEdit} className="nc-btn min-h-hit">
                      <Check className="h-icon-sm w-icon-sm" strokeWidth={2} aria-hidden="true" />
                      {t('common.save')}
                    </button>
                  </div>
                </div>
              </li>
            ) : (
              <li key={idx} className="py-3 flex items-start justify-between gap-2 min-w-0">
                <div className="min-w-0 flex-1 space-y-1">
                  <p className="font-medium text-ink break-words">{edu.degree}</p>
                  {edu.institution ? <p className="text-sm text-ink-2 break-words">{edu.institution}</p> : null}
                  {(inProgress || edu.period) && (
                    <div className="flex flex-wrap items-center gap-2 text-sm text-muted break-words">
                      {inProgress ? (
                        <>
                          <span className="num">
                            {startYear ? t('profile.eduSinceYear', { year: startYear }) : edu.period}
                          </span>
                          <span className="inline-flex items-center gap-1 px-2 py-px rounded-pill border border-accent bg-accent-soft text-sm font-medium text-ink">
                            <Clock className="h-icon-sm w-icon-sm" strokeWidth={2} aria-hidden="true" />
                            <span>{t('profile.eduInProgressBadge')}</span>
                          </span>
                        </>
                      ) : (
                        <span className="num">{edu.period}</span>
                      )}
                    </div>
                  )}
                </div>
                <div className="flex items-center gap-1 shrink-0">
                  <button
                    type="button"
                    onClick={() => startEdit(idx)}
                    className="h-hit w-hit inline-flex items-center justify-center rounded-control text-ink-2 hover:bg-paper-2 transition-colors"
                    aria-label={t('common.save')}
                  >
                    <Pencil className="h-icon-sm w-icon-sm" strokeWidth={2} aria-hidden="true" />
                  </button>
                  <button
                    type="button"
                    onClick={() => removeEducation(idx)}
                    className="h-hit w-hit inline-flex items-center justify-center rounded-control text-ink-2 hover:bg-error-soft hover:text-error transition-colors"
                    title={t('profile.removeEducation')}
                    aria-label={t('profile.removeEducation')}
                  >
                    <Trash2 className="h-icon-sm w-icon-sm" strokeWidth={2} aria-hidden="true" />
                  </button>
                </div>
              </li>
            );
          })}
        </ul>
      )}
    </section>
  );
};
