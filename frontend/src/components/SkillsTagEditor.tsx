import React, { useId, useState } from 'react';
import { Plus, X } from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';

interface SkillsTagEditorProps {
  skills: string[];
  onChange: (nextSkills: string[]) => void;
  title?: string;
  compact?: boolean;
}

export const SkillsTagEditor: React.FC<SkillsTagEditorProps> = ({
  skills,
  onChange,
  title,
  compact = false,
}) => {
  const { t } = useLanguage();
  const [newSkill, setNewSkill] = useState('');
  const inputId = useId();

  const addSkills = () => {
    const raw = newSkill.trim();
    if (!raw) return;
    const candidates = raw
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean);
    if (candidates.length === 0) return;

    const existingLower = new Set(skills.map((s) => s.toLowerCase()));
    const toAdd = candidates.filter((c) => !existingLower.has(c.toLowerCase()));
    if (toAdd.length > 0) {
      onChange([...skills, ...toAdd]);
    }
    setNewSkill('');
  };

  const removeSkill = (skillToRemove: string) => {
    onChange(skills.filter((s) => s !== skillToRemove));
  };

  return (
    <div className={compact ? 'border-t border-rule pt-4 space-y-3' : 'nc-surface p-5 space-y-3'}>
      <div className="flex items-baseline justify-between gap-2">
        <label htmlFor={inputId} className="nc-label">
          {title || t('profile.skillsTitle')}
        </label>
        <span className="num text-sm text-muted">{skills.length}</span>
      </div>

      <div className="flex gap-2">
        <input
          id={inputId}
          aria-label={title || t('profile.skillsTitle')}
          type="text"
          placeholder={t('profile.skillPlaceholder')}
          value={newSkill}
          onChange={(e) => setNewSkill(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === 'Enter') {
              e.preventDefault();
              addSkills();
            }
          }}
          className="nc-control flex-1 min-w-0"
        />
        <button
          type="button"
          onClick={addSkills}
          disabled={!newSkill.trim()}
          className="nc-btn shrink-0 disabled:cursor-not-allowed disabled:opacity-60"
        >
          <Plus className="h-icon-sm w-icon-sm" strokeWidth={1.5} aria-hidden="true" />
          {t('common.add')}
        </button>
      </div>

      {skills.length > 0 && (
        <ul className="flex flex-wrap gap-2">
          {skills.map((s, idx) => (
            <li
              key={`${s}-${idx}`}
              className="inline-flex items-center pl-3 rounded-control border border-rule bg-paper-2 text-sm text-ink"
            >
              <span>{s}</span>
              <button
                type="button"
                onClick={() => removeSkill(s)}
                className="inline-flex h-hit w-hit items-center justify-center rounded-control text-muted hover:text-ink active:text-ink focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-accent"
                aria-label={`${t('common.delete')} ${s}`}
              >
                <X className="h-icon-sm w-icon-sm" strokeWidth={1.5} aria-hidden="true" />
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
};
