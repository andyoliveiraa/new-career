import React, { useState } from 'react';
import { Plus, Trash2, Pencil, Check } from 'lucide-react';
import type { ProfileLanguage } from '../types';
import { useLanguage } from '../context/LanguageContext';

interface LanguagesEditorProps {
  languages: ProfileLanguage[];
  onChange: (nextLanguages: ProfileLanguage[]) => void;
  compact?: boolean;
}

const LEVEL_PRESETS = ['C2', 'C1', 'B2', 'B1', 'A2', 'A1'] as const;
const fieldId = (base: string, idx: number) => `${base}-${idx}`;

export const LanguagesEditor: React.FC<LanguagesEditorProps> = ({
  languages,
  onChange,
  compact = false,
}) => {
  const { t } = useLanguage();
  const [showAddLang, setShowAddLang] = useState(false);
  const [newName, setNewName] = useState('');
  const [newLevel, setNewLevel] = useState('');

  const [editingIndex, setEditingIndex] = useState<number | null>(null);
  const [editDraft, setEditDraft] = useState<ProfileLanguage | null>(null);

  const addLanguage = () => {
    if (!newName.trim()) return;
    onChange([
      ...languages,
      {
        name: newName.trim(),
        level: newLevel.trim() || t('profile.profLevelDefault'),
      },
    ]);
    setNewName('');
    setNewLevel('');
    setShowAddLang(false);
  };

  const removeLanguage = (index: number) => {
    if (editingIndex === index) {
      setEditingIndex(null);
      setEditDraft(null);
    }
    onChange(languages.filter((_, idx) => idx !== index));
  };

  const startEdit = (index: number) => {
    setEditingIndex(index);
    setEditDraft({ ...languages[index] });
  };

  const saveEdit = () => {
    if (editingIndex === null || !editDraft) return;
    const next = [...languages];
    next[editingIndex] = {
      name: editDraft.name.trim() || next[editingIndex].name,
      level: (editDraft.level || '').trim() || t('profile.profLevelDefault'),
    };
    onChange(next);
    setEditingIndex(null);
    setEditDraft(null);
  };


  return (
    <section
      aria-labelledby="languages-editor-title"
      className={`nc-surface space-y-4 min-w-0 w-full ${compact ? 'p-3' : 'p-4'}`}
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h2 id="languages-editor-title" className="text-lg text-ink">
          {t('profile.languagesTitle')} <span className="num text-muted font-normal">({languages.length})</span>
        </h2>
        <button
          type="button"
          aria-expanded={showAddLang}
          onClick={() => setShowAddLang(!showAddLang)}
          className="nc-btn min-h-hit"
        >
          <Plus className="h-icon-sm w-icon-sm" strokeWidth={2} aria-hidden="true" />
          {t('profile.addLanguage')}
        </button>
      </div>

      {showAddLang && (
        <div className="border-t border-rule pt-4 space-y-3">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div className="min-w-0">
              <label htmlFor="lang-new-name" className="nc-label">
                {t('profile.langNamePlaceholder')}
              </label>
              <input
                id="lang-new-name"
                type="text"
                value={newName}
                onChange={(e) => setNewName(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && (e.preventDefault(), addLanguage())}
                className="nc-control w-full"
              />
            </div>
            <div className="min-w-0">
              <label htmlFor="lang-new-level" className="nc-label">
                {t('profile.langLevelPlaceholder')}
              </label>
              <input
                id="lang-new-level"
                type="text"
                value={newLevel}
                onChange={(e) => setNewLevel(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && (e.preventDefault(), addLanguage())}
                className="nc-control w-full"
              />
            </div>
          </div>
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div role="group" aria-label={t('profile.langLevelPlaceholder')} className="flex flex-wrap gap-1">
              {LEVEL_PRESETS.map((lvl) => (
                <button
                  key={lvl}
                  type="button"
                  aria-pressed={newLevel === lvl}
                  onClick={() => setNewLevel(lvl)}
                  className={`min-h-hit w-hit rounded-control border text-sm font-medium transition-colors ${
                    newLevel === lvl
                      ? 'bg-accent-soft border-accent text-ink'
                      : 'bg-surface border-rule text-ink-2 hover:bg-paper-2'
                  }`}
                >
                  {lvl}
                </button>
              ))}
            </div>
            <div className="flex justify-end gap-2">
              <button type="button" onClick={() => setShowAddLang(false)} className="nc-link min-h-hit px-2">
                {t('common.cancel')}
              </button>
              <button type="button" onClick={addLanguage} className="nc-btn min-h-hit">
                {t('profile.addLanguage')}
              </button>
            </div>
          </div>
        </div>
      )}

      {languages.length === 0 ? (
        <p className="text-sm text-muted">{t('profile.noLanguages')}</p>
      ) : (
        <ul className="divide-y divide-rule border-t border-rule">
          {languages.map((lang, idx) =>
            editingIndex === idx && editDraft ? (
              <li key={idx} className="py-3 space-y-3">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <label htmlFor={fieldId('lang-edit-name', idx)} className="block min-w-0">
                    <span className="nc-label">{t('profile.langNamePlaceholder')}</span>
                    <input
                      id={fieldId('lang-edit-name', idx)}
                      type="text"
                      value={editDraft.name}
                      onChange={(e) => setEditDraft({ ...editDraft, name: e.target.value })}
                      className="nc-control w-full"
                    />
                  </label>
                  <label htmlFor={fieldId('lang-edit-level', idx)} className="block min-w-0">
                    <span className="nc-label">{t('profile.langLevelPlaceholder')}</span>
                    <input
                      id={fieldId('lang-edit-level', idx)}
                      type="text"
                      value={editDraft.level || ''}
                      onChange={(e) => setEditDraft({ ...editDraft, level: e.target.value })}
                      className="nc-control w-full"
                    />
                  </label>
                </div>
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div role="group" aria-label={t('profile.langLevelPlaceholder')} className="flex flex-wrap gap-1">
                    {LEVEL_PRESETS.map((lvl) => (
                      <button
                        key={lvl}
                        type="button"
                        aria-pressed={editDraft.level === lvl}
                        onClick={() => setEditDraft({ ...editDraft, level: lvl })}
                        className={`min-h-hit w-hit rounded-control border text-sm font-medium transition-colors ${
                          editDraft.level === lvl
                            ? 'bg-accent-soft border-accent text-ink'
                            : 'bg-surface border-rule text-ink-2 hover:bg-paper-2'
                        }`}
                      >
                        {lvl}
                      </button>
                    ))}
                  </div>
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
              <li key={idx} className="py-2 flex items-center justify-between gap-2 min-w-0">
                <div className="min-w-0 flex-1 flex flex-wrap items-center gap-2 text-sm">
                  <span className="font-medium text-ink break-words">{lang.name}</span>
                  {lang.level && (
                    <span className="px-2 py-px rounded-pill border border-rule bg-paper-2 text-sm text-ink-2">
                      {lang.level}
                    </span>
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
                    onClick={() => removeLanguage(idx)}
                    className="h-hit w-hit inline-flex items-center justify-center rounded-control text-ink-2 hover:bg-error-soft hover:text-error transition-colors"
                    title={t('profile.removeLanguage')}
                    aria-label={t('profile.removeLanguage')}
                  >
                    <Trash2 className="h-icon-sm w-icon-sm" strokeWidth={2} aria-hidden="true" />
                  </button>
                </div>
              </li>
            )
          )}
        </ul>
      )}
    </section>
  );
};
