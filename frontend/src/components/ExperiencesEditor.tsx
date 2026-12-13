import React, { useState } from 'react';
import { Plus, Trash2, Pencil, Check } from 'lucide-react';
import type { ProfileExperience } from '../types';
import { useLanguage } from '../context/LanguageContext';

interface ExperiencesEditorProps {
  experiences: ProfileExperience[];
  onChange: (nextExperiences: ProfileExperience[]) => void;
  compact?: boolean;
}

export const ExperiencesEditor: React.FC<ExperiencesEditorProps> = ({ experiences, onChange, compact = false }) => {
  const { t } = useLanguage();
  const [showAddExp, setShowAddExp] = useState(false);
  const [expRole, setExpRole] = useState('');
  const [expCompany, setExpCompany] = useState('');
  const [expPeriod, setExpPeriod] = useState('');
  const [expLocation, setExpLocation] = useState('');
  const [expBullets, setExpBullets] = useState('');
  const [editingIndex, setEditingIndex] = useState<number | null>(null);
  const [editDraft, setEditDraft] = useState<ProfileExperience | null>(null);
  const [editBulletsText, setEditBulletsText] = useState('');

  const addExperience = () => {
    if (!expRole.trim() || !expCompany.trim()) return;
    const bullets = expBullets.split('\n').map((b) => b.trim()).filter(Boolean);
    onChange([{ role: expRole.trim(), company: expCompany.trim(), period: expPeriod.trim() || t('profile.presentDefault'), location: expLocation.trim() || undefined, bullets }, ...experiences]);
    setExpRole(''); setExpCompany(''); setExpPeriod(''); setExpLocation(''); setExpBullets(''); setShowAddExp(false);
  };
  const removeExperience = (index: number) => {
    if (editingIndex === index) { setEditingIndex(null); setEditDraft(null); }
    onChange(experiences.filter((_, idx) => idx !== index));
  };
  const startEdit = (index: number) => {
    const target = experiences[index]; setEditingIndex(index); setEditDraft({ ...target }); setEditBulletsText((target.bullets || []).join('\n'));
  };
  const saveEdit = () => {
    if (editingIndex === null || !editDraft) return;
    const bullets = editBulletsText.split('\n').map((b) => b.trim()).filter(Boolean);
    const next = [...experiences];
    next[editingIndex] = { ...editDraft, role: editDraft.role.trim() || next[editingIndex].role, company: editDraft.company.trim() || next[editingIndex].company, period: editDraft.period.trim(), location: editDraft.location?.trim() || undefined, bullets };
    onChange(next); setEditingIndex(null); setEditDraft(null);
  };
  const field = (id: string, label: string, value: string, onChange: (value: string) => void) => (
    <div className="min-w-0"><label htmlFor={id} className="nc-label">{label}</label><input id={id} type="text" value={value} onChange={(e) => onChange(e.target.value)} className="nc-control w-full" /></div>
  );

  return (
    <section aria-labelledby="experiences-editor-title" className={`nc-surface space-y-4 min-w-0 w-full ${compact ? 'p-3' : 'p-4'}`}>
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h2 id="experiences-editor-title" className="text-lg text-ink">{t('profile.experiencesTitle', { count: experiences.length })}</h2>
        <button type="button" aria-expanded={showAddExp} onClick={() => setShowAddExp(!showAddExp)} className="nc-btn min-h-hit"><Plus className="h-icon-sm w-icon-sm" strokeWidth={2} aria-hidden="true" />{t('profile.addExperience')}</button>
      </div>
      {showAddExp && <div className="border-t border-rule pt-4 space-y-3">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          {field('exp-new-role', t('profile.expRolePlaceholder'), expRole, setExpRole)}
          {field('exp-new-company', t('profile.expCompanyPlaceholder'), expCompany, setExpCompany)}
          {field('exp-new-period', t('profile.expPeriodPlaceholder'), expPeriod, setExpPeriod)}
          {field('exp-new-location', t('profile.expLocationPlaceholder'), expLocation, setExpLocation)}
        </div>
        <div><label htmlFor="exp-new-bullets" className="nc-label">{t('profile.expBulletsPlaceholder')}</label><textarea id="exp-new-bullets" rows={3} value={expBullets} onChange={(e) => setExpBullets(e.target.value)} className="nc-control py-2 w-full" /></div>
        <div className="flex justify-end gap-2"><button type="button" onClick={() => setShowAddExp(false)} className="nc-link min-h-hit px-2">{t('common.cancel')}</button><button type="button" onClick={addExperience} className="nc-btn min-h-hit">{t('profile.addExperience')}</button></div>
      </div>}
      {experiences.length === 0 ? <p className="text-sm text-muted">{t('profile.noExperiences')}</p> : <ul className="divide-y divide-rule border-t border-rule">
        {experiences.map((exp, idx) => editingIndex === idx && editDraft ? <li key={idx} className="py-3 space-y-3">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {field(`exp-edit-role-${idx}`, t('profile.expRolePlaceholder'), editDraft.role, (value) => setEditDraft({ ...editDraft, role: value }))}
            {field(`exp-edit-company-${idx}`, t('profile.expCompanyPlaceholder'), editDraft.company, (value) => setEditDraft({ ...editDraft, company: value }))}
            {field(`exp-edit-period-${idx}`, t('profile.expPeriodPlaceholder'), editDraft.period, (value) => setEditDraft({ ...editDraft, period: value }))}
            {field(`exp-edit-location-${idx}`, t('profile.expLocationPlaceholder'), editDraft.location || '', (value) => setEditDraft({ ...editDraft, location: value }))}
          </div>
          <div><label htmlFor={`exp-edit-bullets-${idx}`} className="nc-label">{t('profile.expBulletsPlaceholder')}</label><textarea id={`exp-edit-bullets-${idx}`} rows={3} value={editBulletsText} onChange={(e) => setEditBulletsText(e.target.value)} className="nc-control py-2 w-full" /></div>
          <div className="flex justify-end gap-2"><button type="button" onClick={() => { setEditingIndex(null); setEditDraft(null); }} className="nc-link min-h-hit px-2">{t('common.cancel')}</button><button type="button" onClick={saveEdit} className="nc-btn min-h-hit"><Check className="h-icon-sm w-icon-sm" strokeWidth={2} aria-hidden="true" />{t('common.save')}</button></div>
        </li> : <li key={idx} className="py-3 flex items-start justify-between gap-2 min-w-0">
          <div className="min-w-0 flex-1 space-y-1"><p className="font-medium text-ink break-words">{exp.role}</p><p className="text-sm text-ink-2 break-words">{exp.company}</p><p className="flex flex-wrap gap-x-4 text-sm text-muted break-words"><span className="num">{exp.period}</span>{exp.location ? <span>{exp.location}</span> : null}</p>{exp.bullets && exp.bullets.length > 0 && <ul className="text-sm text-ink-2 list-disc ps-5 space-y-1 pt-1">{exp.bullets.map((b, bIdx) => <li key={bIdx}>{b}</li>)}</ul>}</div>
          <div className="flex items-center gap-1 shrink-0"><button type="button" onClick={() => startEdit(idx)} className="h-hit w-hit inline-flex items-center justify-center rounded-control text-ink-2 hover:bg-paper-2 transition-colors" aria-label={t('common.save')}><Pencil className="h-icon-sm w-icon-sm" strokeWidth={2} aria-hidden="true" /></button><button type="button" onClick={() => removeExperience(idx)} className="h-hit w-hit inline-flex items-center justify-center rounded-control text-ink-2 hover:bg-error-soft hover:text-error transition-colors" title={t('profile.removeExperience')} aria-label={t('profile.removeExperience')}><Trash2 className="h-icon-sm w-icon-sm" strokeWidth={2} aria-hidden="true" /></button></div>
        </li>)}
      </ul>}
    </section>
  );
};
