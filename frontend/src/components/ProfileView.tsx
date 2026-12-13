import React, { useState, useEffect } from 'react';
import type { ProfileData } from '../types';
import { api } from '../api';
import { useToast } from '../context/ToastContext';
import { useLanguage } from '../context/LanguageContext';
import { trackEvent } from '../firebase';
import { SkillsTagEditor } from './SkillsTagEditor';
import { ExperiencesEditor } from './ExperiencesEditor';
import { EducationsEditor } from './EducationsEditor';
import { LanguagesEditor } from './LanguagesEditor';
import { Save, Plus, Trash2, CheckCircle2 } from 'lucide-react';

interface ProfileViewProps {
  onSaved?: () => void;
}

const iconBtn =
  'h-hit w-hit inline-flex shrink-0 items-center justify-center rounded-control text-ink-2 transition-colors hover:bg-error-soft hover:text-error focus-visible:text-error active:translate-y-px disabled:cursor-not-allowed disabled:text-muted';

export const ProfileView: React.FC<ProfileViewProps> = ({ onSaved }) => {
  const { showToast } = useToast();
  const { t } = useLanguage();
  const [profile, setProfile] = useState<ProfileData | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [savedSuccess, setSavedSuccess] = useState(false);

  const [newFact, setNewFact] = useState('');

  const [showAddProj, setShowAddProj] = useState(false);
  const [projTitle, setProjTitle] = useState('');
  const [projTech, setProjTech] = useState('');
  const [projDesc, setProjDesc] = useState('');

  const [certName, setCertName] = useState('');
  const [certIssuer, setCertIssuer] = useState('');


  useEffect(() => {
    loadProfile();
  }, []);

  const loadProfile = async () => {
    setLoading(true);
    try {
      const data = await api.getProfile();
      setProfile({
        ...data,
        skills: data.skills || [],
        experiences: data.experiences || [],
        educations: data.educations || [],
        certifications: data.certifications || [],
        projects: data.projects || [],
        languages: data.languages || [],
        verified_facts: data.verified_facts || [],
      });
    } catch (err: any) {
      showToast(err.message || t('profile.toastLoadError'), 'error');
    } finally {
      setLoading(false);
    }
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!profile) return;
    setSaving(true);
    try {
      await api.updateProfile(profile);
      trackEvent('profile_saved', {
        skills_count: (profile.skills || []).length,
        experiences_count: (profile.experiences || []).length,
        educations_count: (profile.educations || []).length,
        languages_count: (profile.languages || []).length,
      });
      setSavedSuccess(true);
      showToast(t('profile.toastSaved'), 'success');
      setTimeout(() => setSavedSuccess(false), 2500);
      if (onSaved) onSaved();
    } catch (err: any) {
      showToast(err.message || t('profile.toastSaveError'), 'error');
    } finally {
      setSaving(false);
    }
  };

  const addProject = () => {
    if (!projTitle.trim() || !profile) return;
    setProfile({
      ...profile,
      projects: [
        ...(profile.projects || []),
        { title: projTitle.trim(), tech: projTech.trim(), description: projDesc.trim() }
      ]
    });
    setProjTitle('');
    setProjTech('');
    setProjDesc('');
    setShowAddProj(false);
  };

  const removeProject = (index: number) => {
    if (!profile) return;
    setProfile({
      ...profile,
      projects: (profile.projects || []).filter((_, idx) => idx !== index)
    });
  };

  const addCertification = () => {
    if (!certName.trim() || !profile) return;
    setProfile({
      ...profile,
      certifications: [...(profile.certifications || []), { name: certName.trim(), issuer: certIssuer.trim() }]
    });
    setCertName('');
    setCertIssuer('');
  };

  const removeCertification = (index: number) => {
    if (!profile) return;
    setProfile({
      ...profile,
      certifications: (profile.certifications || []).filter((_, idx) => idx !== index)
    });
  };


  const addFact = () => {
    if (!newFact.trim() || !profile) return;
    setProfile({
      ...profile,
      verified_facts: [...(profile.verified_facts || []), newFact.trim()]
    });
    setNewFact('');
  };

  const removeFact = (index: number) => {
    if (!profile) return;
    setProfile({
      ...profile,
      verified_facts: (profile.verified_facts || []).filter((_, idx) => idx !== index)
    });
  };

  if (loading || !profile) {
    return (
      <div role="status" className="flex items-center justify-center gap-3 p-12 text-sm text-muted">
        <span className="nc-spinner" aria-hidden="true" />
        <span>{t('profile.loading')}</span>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-container space-y-6">
      <header className="flex flex-wrap items-end justify-between gap-4">
        <div className="min-w-0">
          <h1 className="text-ink">{t('profile.title')}</h1>
          <p className="mt-2 max-w-measure text-ink-2">{t('profile.subtitle')}</p>
        </div>

        <button
          type="button"
          onClick={handleSave}
          disabled={saving}
          aria-busy={saving || undefined}
          className="nc-btn nc-btn--primary min-h-hit shrink-0 focus-visible:outline-focus active:translate-y-px disabled:cursor-not-allowed"
        >
          {saving ? (
            <span className="nc-spinner" aria-hidden="true" />
          ) : savedSuccess ? (
            <CheckCircle2 className="h-icon-sm w-icon-sm" strokeWidth={2} aria-hidden="true" />
          ) : (
            <Save className="h-icon-sm w-icon-sm" strokeWidth={2} aria-hidden="true" />
          )}
          {saving ? t('common.saving') : savedSuccess ? t('common.saved') : t('profile.saveChanges')}
        </button>
      </header>

      <form onSubmit={handleSave} className="space-y-6">
        {/* Dados pessoais */}
        <section aria-labelledby="profile-personal-title" className="nc-surface space-y-4 p-4 sm:p-6">
          <h2 id="profile-personal-title" className="text-lg text-ink">{t('profile.personalInfoTitle')}</h2>

          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            <div className="min-w-0">
              <label htmlFor="profile-full-name" className="nc-label">{t('profile.fullName')}</label>
              <input
                id="profile-full-name"
                type="text"
                value={profile.full_name}
                onChange={(e) => setProfile({ ...profile, full_name: e.target.value })}
                className="nc-control w-full"
                required
              />
            </div>

            <div className="min-w-0">
              <label htmlFor="profile-headline" className="nc-label">{t('profile.headline')}</label>
              <input
                id="profile-headline"
                type="text"
                value={profile.headline || ''}
                onChange={(e) => setProfile({ ...profile, headline: e.target.value })}
                className="nc-control w-full"
              />
            </div>

            <div className="min-w-0">
              <label htmlFor="profile-email" className="nc-label">{t('profile.email')}</label>
              <input
                id="profile-email"
                type="email"
                value={profile.email || ''}
                onChange={(e) => setProfile({ ...profile, email: e.target.value })}
                className="nc-control w-full"
              />
            </div>

            <div className="min-w-0">
              <label htmlFor="profile-phone" className="nc-label">{t('profile.phone')}</label>
              <input
                id="profile-phone"
                type="text"
                value={profile.phone || ''}
                onChange={(e) => setProfile({ ...profile, phone: e.target.value })}
                className="nc-control num w-full"
              />
            </div>

            <div className="min-w-0">
              <label htmlFor="profile-location" className="nc-label">{t('profile.location')}</label>
              <input
                id="profile-location"
                type="text"
                value={profile.location || ''}
                onChange={(e) => setProfile({ ...profile, location: e.target.value })}
                className="nc-control w-full"
              />
            </div>

            <div className="min-w-0">
              <label htmlFor="profile-linkedin" className="nc-label">{t('profile.linkedin')}</label>
              <input
                id="profile-linkedin"
                type="url"
                value={profile.linkedin_url || ''}
                onChange={(e) => setProfile({ ...profile, linkedin_url: e.target.value })}
                className="nc-control w-full"
              />
            </div>

            <div className="min-w-0">
              <label htmlFor="profile-github" className="nc-label">{t('profile.github')}</label>
              <input
                id="profile-github"
                type="url"
                value={profile.github_url || ''}
                onChange={(e) => setProfile({ ...profile, github_url: e.target.value })}
                placeholder="https://github.com/..."
                className="nc-control w-full"
              />
            </div>

            <div className="min-w-0">
              <label htmlFor="profile-portfolio" className="nc-label">{t('profile.portfolio')}</label>
              <input
                id="profile-portfolio"
                type="url"
                value={profile.portfolio_url || ''}
                onChange={(e) => setProfile({ ...profile, portfolio_url: e.target.value })}
                placeholder="https://..."
                className="nc-control w-full"
              />
            </div>
          </div>
        </section>

        {/* Resumo profissional */}
        <section className="nc-surface space-y-3 p-4 sm:p-6">
          <h2 className="text-lg text-ink">
            <label htmlFor="profile-summary">{t('profile.summaryTitle')}</label>
          </h2>
          <textarea
            id="profile-summary"
            rows={4}
            value={profile.summary || ''}
            onChange={(e) => setProfile({ ...profile, summary: e.target.value })}
            className="nc-control w-full py-2"
          />
        </section>

        <SkillsTagEditor
          skills={profile.skills}
          onChange={(nextSkills) => setProfile({ ...profile, skills: nextSkills })}
        />

        <ExperiencesEditor
          experiences={profile.experiences}
          onChange={(nextExperiences) => setProfile({ ...profile, experiences: nextExperiences })}
        />

        <EducationsEditor
          educations={profile.educations || []}
          onChange={(nextEducations) => setProfile({ ...profile, educations: nextEducations })}
        />

        {/* Projetos */}
        <section aria-labelledby="profile-projects-title" className="nc-surface space-y-4 p-4 sm:p-6">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 id="profile-projects-title" className="text-lg text-ink">
              {t('profile.projectsTitle', { count: (profile.projects || []).length })}
            </h2>
            <button
              type="button"
              aria-expanded={showAddProj}
              onClick={() => setShowAddProj(!showAddProj)}
              className="nc-btn min-h-hit"
            >
              <Plus className="h-icon-sm w-icon-sm" strokeWidth={2} aria-hidden="true" />
              {t('profile.addProject')}
            </button>
          </div>

          {showAddProj && (
            <div className="space-y-3 border-t border-rule pt-4">
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <div className="min-w-0">
                  <label htmlFor="proj-new-title" className="nc-label">{t('profile.projTitlePlaceholder')}</label>
                  <input
                    id="proj-new-title"
                    type="text"
                    value={projTitle}
                    onChange={(e) => setProjTitle(e.target.value)}
                    className="nc-control w-full"
                  />
                </div>
                <div className="min-w-0">
                  <label htmlFor="proj-new-tech" className="nc-label">{t('profile.projTechPlaceholder')}</label>
                  <input
                    id="proj-new-tech"
                    type="text"
                    value={projTech}
                    onChange={(e) => setProjTech(e.target.value)}
                    className="nc-control w-full"
                  />
                </div>
              </div>
              <div>
                <label htmlFor="proj-new-desc" className="nc-label">{t('profile.projDescPlaceholder')}</label>
                <textarea
                  id="proj-new-desc"
                  rows={2}
                  value={projDesc}
                  onChange={(e) => setProjDesc(e.target.value)}
                  className="nc-control w-full py-2"
                />
              </div>
              <div className="flex justify-end gap-2">
                <button type="button" onClick={() => setShowAddProj(false)} className="nc-link min-h-hit px-2">
                  {t('common.cancel')}
                </button>
                <button type="button" onClick={addProject} className="nc-btn min-h-hit">
                  {t('profile.saveProject')}
                </button>
              </div>
            </div>
          )}

          {(profile.projects || []).length > 0 && (
            <ul className="divide-y divide-rule border-t border-rule">
              {(profile.projects || []).map((proj, idx) => (
                <li key={idx} className="flex min-w-0 items-start justify-between gap-2 py-3">
                  <div className="min-w-0 flex-1 space-y-1">
                    <p className="break-words font-medium text-ink">{proj.title}</p>
                    {proj.tech && <p className="break-words text-sm text-ink-2">{proj.tech}</p>}
                    {proj.description && <p className="break-words text-sm text-muted">{proj.description}</p>}
                  </div>
                  <button
                    type="button"
                    onClick={() => removeProject(idx)}
                    className={iconBtn}
                    aria-label={t('common.delete')}
                  >
                    <Trash2 className="h-icon-sm w-icon-sm" strokeWidth={2} aria-hidden="true" />
                  </button>
                </li>
              ))}
            </ul>
          )}
        </section>

        {/* Certificações e idiomas */}
        <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
          <section aria-labelledby="profile-certs-title" className="nc-surface min-w-0 space-y-4 p-4">
            <h2 id="profile-certs-title" className="text-lg text-ink">{t('profile.certificationsTitle')}</h2>
            <div className="grid grid-cols-1 items-end gap-3 sm:grid-cols-[minmax(0,1fr)_minmax(0,1fr)_auto]">
              <div className="min-w-0">
                <label htmlFor="cert-new-name" className="nc-label">{t('profile.certNamePlaceholder')}</label>
                <input
                  id="cert-new-name"
                  type="text"
                  value={certName}
                  onChange={(e) => setCertName(e.target.value)}
                  className="nc-control w-full"
                />
              </div>
              <div className="min-w-0">
                <label htmlFor="cert-new-issuer" className="nc-label">{t('profile.certIssuerPlaceholder')}</label>
                <input
                  id="cert-new-issuer"
                  type="text"
                  value={certIssuer}
                  onChange={(e) => setCertIssuer(e.target.value)}
                  className="nc-control w-full"
                />
              </div>
              <button
                type="button"
                onClick={addCertification}
                className="nc-btn min-h-hit"
                aria-label={t('common.add')}
              >
                <Plus className="h-icon-sm w-icon-sm" strokeWidth={2} aria-hidden="true" />
              </button>
            </div>
            {(profile.certifications || []).length > 0 && (
              <ul className="divide-y divide-rule border-t border-rule">
                {(profile.certifications || []).map((c, idx) => (
                  <li key={idx} className="flex min-w-0 items-center justify-between gap-2 py-2">
                    <div className="min-w-0 flex-1">
                      <p className="break-words text-sm font-medium text-ink">{c.name}</p>
                      {c.issuer && <p className="break-words text-sm text-muted">{c.issuer}</p>}
                    </div>
                    <button
                      type="button"
                      onClick={() => removeCertification(idx)}
                      className={iconBtn}
                      aria-label={t('common.delete')}
                    >
                      <Trash2 className="h-icon-sm w-icon-sm" strokeWidth={2} aria-hidden="true" />
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </section>

          <LanguagesEditor
            languages={profile.languages || []}
            onChange={(next) => setProfile({ ...profile!, languages: next })}
          />
        </div>

        {/* Factos verificados */}
        <section aria-labelledby="profile-facts-title" className="nc-surface space-y-4 p-4 sm:p-6">
          <h2 id="profile-facts-title" className="text-lg text-ink">{t('profile.verifiedFactsTitle')}</h2>
          <div className="flex flex-col gap-3 sm:flex-row sm:items-end">
            <div className="min-w-0 flex-1">
              <label htmlFor="fact-new" className="visually-hidden">{t('profile.verifiedFactsTitle')}</label>
              <input
                id="fact-new"
                type="text"
                placeholder={t('profile.factPlaceholder')}
                value={newFact}
                onChange={(e) => setNewFact(e.target.value)}
                onKeyDown={(e) => { if (e.key === 'Enter') { e.preventDefault(); addFact(); } }}
                className="nc-control w-full"
              />
            </div>
            <button type="button" onClick={addFact} className="nc-btn min-h-hit">
              <Plus className="h-icon-sm w-icon-sm" strokeWidth={2} aria-hidden="true" />
              {t('common.add')}
            </button>
          </div>
          {(profile.verified_facts || []).length > 0 && (
            <ul className="divide-y divide-rule border-t border-rule">
              {(profile.verified_facts || []).map((fact, idx) => (
                <li key={idx} className="flex min-w-0 items-center justify-between gap-2 py-2 text-sm text-ink-2">
                  <span className="min-w-0 break-words">{fact}</span>
                  <button
                    type="button"
                    onClick={() => removeFact(idx)}
                    className={iconBtn}
                    aria-label={t('common.delete')}
                  >
                    <Trash2 className="h-icon-sm w-icon-sm" strokeWidth={2} aria-hidden="true" />
                  </button>
                </li>
              ))}
            </ul>
          )}
        </section>
      </form>
    </div>
  );
};
