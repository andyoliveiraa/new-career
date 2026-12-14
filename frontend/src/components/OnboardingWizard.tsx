import React, { useState, useRef } from 'react';
import {
  FolderSync, CheckCircle2, AlertCircle,
  Check, Layers, UploadCloud, Shield, FileText, Archive
} from 'lucide-react';
import { api } from '../api';
import { useAuth } from '../context/AuthContext';
import { useLanguage } from '../context/LanguageContext';
import type { OnboardingResult, ProfileExperience, ProfileEducation, ProfileLanguage, ProfileCertification, ProfileProject } from '../types';
import { SkillsTagEditor } from './SkillsTagEditor';
import { ExperiencesEditor } from './ExperiencesEditor';
import { EducationsEditor } from './EducationsEditor';
import { LanguagesEditor } from './LanguagesEditor';
import { LANGUAGES } from '../i18n';
import { trackEvent } from '../firebase';

export const OnboardingWizard: React.FC = () => {
  const { user, setCompletedOnboarding, updatePreferredLanguage } = useAuth();
  const { language, t } = useLanguage();
  const [languageChosen, setLanguageChosen] = useState(false);
  const [selectedMode, setSelectedMode] = useState<'career_ops' | 'manual' | null>(null);

  const [careerOpsSubMode, setCareerOpsSubMode] = useState<'privacy' | 'zip'>('privacy');

  const [fullZipFile, setFullZipFile] = useState<File | null>(null);
  const fullZipInputRef = useRef<HTMLInputElement>(null);

  const [cvFile, setCvFile] = useState<File | null>(null);
  const [profileFile, setProfileFile] = useState<File | null>(null);
  const [applicationsFile, setApplicationsFile] = useState<File | null>(null);
  const [outputZipFile, setOutputZipFile] = useState<File | null>(null);

  const cvInputRef = useRef<HTMLInputElement>(null);
  const profileInputRef = useRef<HTMLInputElement>(null);
  const appsInputRef = useRef<HTMLInputElement>(null);
  const outputZipInputRef = useRef<HTMLInputElement>(null);

  const [importing, setImporting] = useState(false);
  const [importError, setImportError] = useState<string | null>(null);
  const [importResult, setImportResult] = useState<OnboardingResult | null>(null);

  // Attach CV -> Markdown -> Confirm Flow
  const [manualStep, setManualStep] = useState<'upload' | 'confirm'>('upload');
  const [reviewTab, setReviewTab] = useState<'profile' | 'markdown'>('profile');
  const [attachedCvFile, setAttachedCvFile] = useState<File | null>(null);
  const attachedCvInputRef = useRef<HTMLInputElement>(null);
  const [parsingCv, setParsingCv] = useState(false);

  const [fullName, setFullName] = useState(user?.full_name || '');
  const [headline, setHeadline] = useState('');
  const [email, setEmail] = useState(user?.email || '');
  const [location, setLocation] = useState('');
  const [phone, setPhone] = useState('');
  const [linkedinUrl, setLinkedinUrl] = useState('');
  const [githubUrl, setGithubUrl] = useState('');
  const [portfolioUrl, setPortfolioUrl] = useState('');
  const [summary, setSummary] = useState('');
  const [skills, setSkills] = useState<string[]>([]);
  const [experiences, setExperiences] = useState<ProfileExperience[]>([]);
  const [educations, setEducations] = useState<ProfileEducation[]>([]);
  const [certifications, setCertifications] = useState<ProfileCertification[]>([]);
  const [projects, setProjects] = useState<ProfileProject[]>([]);
  const [languages, setLanguages] = useState<ProfileLanguage[]>([]);
  const [verifiedFacts, setVerifiedFacts] = useState<string[]>([]);
  const [initialCvText, setInitialCvText] = useState('');
  const [manualLoading, setManualLoading] = useState(false);
  const [manualError, setManualError] = useState<string | null>(null);

  const handleImportFullZip = async () => {
    if (!fullZipFile) {
      setImportError(t('onboarding.zipRequiredError'));
      return;
    }

    setImporting(true);
    setImportError(null);
    try {
      const res = await api.uploadCareerOpsZip(fullZipFile);
      trackEvent('onboarding_career_ops_imported', { mode: 'full_zip', jobs_count: res.jobs_count });
      setImportResult(res);
    } catch (err: any) {
      setImportError(err.message || t('onboarding.zipImportError'));
    } finally {
      setImporting(false);
    }
  };

  const handleImportPrivacy = async () => {
    if (!cvFile) {
      setImportError(t('onboarding.cvRequiredError'));
      return;
    }

    setImporting(true);
    setImportError(null);
    try {
      const res = await api.uploadCareerOpsPrivacy({
        cvFile,
        profileFile,
        applicationsFile,
        outputZip: outputZipFile
      });
      trackEvent('onboarding_career_ops_imported', { mode: 'privacy', jobs_count: res.jobs_count });
      setImportResult(res);
    } catch (err: any) {
      setImportError(err.message || t('onboarding.privacyImportError'));
    } finally {
      setImporting(false);
    }
  };

  const handleParseAttachedCv = async () => {
    if (!attachedCvFile) {
      setManualError(t('onboarding.cvFileMissingError'));
      return;
    }

    setParsingCv(true);
    setManualError(null);
    try {
      const res = await api.parseCVUpload(attachedCvFile);
      trackEvent('onboarding_cv_parsed', { used_ai: res.used_ai });
      const p = res.profile;
      setFullName(p.full_name || user?.full_name || '');
      setHeadline(p.headline || '');
      setEmail(p.email || user?.email || '');
      setPhone(p.phone || '');
      setLocation(p.location || '');
      setLinkedinUrl(p.linkedin_url || '');
      setGithubUrl(p.github_url || '');
      setPortfolioUrl(p.portfolio_url || '');
      setSummary(p.summary || '');
      setSkills(p.skills || []);
      setExperiences(p.experiences || []);
      setEducations(p.educations || []);
      setCertifications(p.certifications || []);
      setProjects(p.projects || []);
      setLanguages(p.languages || []);
      setVerifiedFacts(p.verified_facts || []);
      setInitialCvText(res.cv_markdown || '');
      setReviewTab('profile');
      setManualStep('confirm');
    } catch (err: any) {
      setManualError(err.message || t('onboarding.cvParseError'));
    } finally {
      setParsingCv(false);
    }
  };

  const handleManualSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setManualLoading(true);
    setManualError(null);
    try {
      await api.onboardingManual({
        full_name: fullName.trim() || undefined,
        headline: headline.trim() || undefined,
        email: email.trim() || undefined,
        location: location.trim() || undefined,
        phone: phone.trim() || undefined,
        linkedin_url: linkedinUrl.trim() || undefined,
        github_url: githubUrl.trim() || undefined,
        portfolio_url: portfolioUrl.trim() || undefined,
        summary: summary.trim() || undefined,
        initial_skills: skills,
        experiences,
        educations,
        certifications,
        projects,
        languages,
        verified_facts: verifiedFacts,
        initial_cv_text: initialCvText
      });
      trackEvent('onboarding_completed', {
        mode: 'manual',
        skills_count: skills.length,
        experiences_count: experiences.length,
        educations_count: educations.length,
      });
      setCompletedOnboarding();
    } catch (err: any) {
      setManualError(err.message || t('onboarding.manualSaveError'));
    } finally {
      setManualLoading(false);
    }
  };

  return (
    <div className="min-h-dvh bg-paper flex flex-col justify-center items-center px-4 py-12">
      <div className={`w-full ${selectedMode === 'manual' && manualStep === 'confirm' ? 'max-w-4xl' : 'max-w-2xl'}`}>

        {/* SCREEN 0: LANGUAGE PICK */}
        {!languageChosen && (
          <div className="nc-surface p-6 sm:p-8">
            <div className="text-center mb-6">
              <h1 className="text-xl sm:text-2xl font-medium text-ink">
                {t('onboarding.languageStepTitle')}
              </h1>
              <p className="text-sm text-muted mt-2 max-w-md mx-auto">
                {t('onboarding.languageStepSubtitle')}
              </p>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mb-6">
              {LANGUAGES.map((lang) => {
                const isSelected = language === lang.code;
                return (
                  <button
                    key={lang.code}
                    type="button"
                    onClick={async () => {
                      try {
                        await updatePreferredLanguage(lang.code);
                      } catch {
                        /* ignore */
                      }
                    }}
                    aria-pressed={isSelected}
                    className={`flex flex-col items-center gap-1 p-4 rounded-surface border transition-colors text-sm font-medium text-ink ${
                      isSelected
                        ? 'bg-accent-soft border-accent'
                        : 'bg-paper border-rule hover:border-rule-strong hover:bg-paper-3'
                    }`}
                  >
                    <span
                      className={`text-sm font-medium px-2 rounded-control border ${
                        isSelected
                          ? 'border-accent text-accent'
                          : 'border-rule text-muted'
                      }`}
                    >
                      {lang.code}
                    </span>
                    <span className="leading-tight mt-1">{lang.nativeName}</span>
                    <span className="text-sm text-muted font-normal">{lang.englishName}</span>
                  </button>
                );
              })}
            </div>

            <button
              type="button"
              onClick={() => setLanguageChosen(true)}
              className="nc-btn nc-btn--primary nc-btn--lg w-full"
            >
              <span>{t('onboarding.languageStepContinue')}</span>
            </button>
          </div>
        )}

        {languageChosen && (<>

        {/* Header */}
        <div className="text-center mb-8">
          <h1 className="text-2xl sm:text-3xl font-medium text-ink">
            {t('onboarding.greeting', { name: user?.full_name || t('onboarding.greetingFallback') })}
          </h1>
          <p className="text-sm text-muted mt-2 max-w-lg mx-auto">
            {t('onboarding.subtitle')}
          </p>
        </div>

        {/* Wizard Main Card */}
        <div className="nc-surface p-6 sm:p-8">
          {/* SCREEN 1: CHOICE */}
          {!selectedMode && (
            <div>
              <h2 className="text-base font-medium text-ink mb-2 text-center">
                {t('onboarding.question')}
              </h2>
              <p className="text-sm text-muted mb-6 text-center">
                {t('onboarding.questionSubtitle')}
              </p>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <button
                  type="button"
                  onClick={() => setSelectedMode('career_ops')}
                  className="p-5 rounded-surface border border-rule bg-paper hover:bg-paper-3 hover:border-accent text-start transition-colors flex flex-col justify-between"
                >
                  <div>
                    <div className="w-10 h-10 rounded-control bg-accent-soft text-accent flex items-center justify-center mb-3">
                      <FolderSync className="w-5 h-5" strokeWidth={1.5} aria-hidden="true" />
                    </div>
                    <h3 className="text-sm font-medium text-ink mb-1">
                      <span>{t('onboarding.optionCareerOpsTitle')}</span>
                    </h3>
                    <p className="text-sm text-muted leading-relaxed">
                      {t('onboarding.optionCareerOpsDesc')}
                    </p>
                  </div>
                  <div className="mt-4 pt-3 border-t border-rule flex items-center gap-1 text-sm font-medium text-accent">
                    <span>{t('onboarding.optionCareerOpsCta')}</span>
                  </div>
                </button>

                <button
                  type="button"
                  onClick={() => setSelectedMode('manual')}
                  className="p-5 rounded-surface border border-rule bg-paper hover:bg-paper-3 hover:border-rule-strong text-start transition-colors flex flex-col justify-between"
                >
                  <div>
                    <div className="w-10 h-10 rounded-control bg-paper-3 text-muted flex items-center justify-center mb-3">
                      <Layers className="w-5 h-5" strokeWidth={1.5} aria-hidden="true" />
                    </div>
                    <h3 className="text-sm font-medium text-ink mb-1">
                      {t('onboarding.optionManualTitle')}
                    </h3>
                    <p className="text-sm text-muted leading-relaxed">
                      {t('onboarding.optionManualDesc')}
                    </p>
                  </div>
                  <div className="mt-4 pt-3 border-t border-rule flex items-center gap-1 text-sm font-medium text-muted">
                    <span>{t('onboarding.optionManualCta')}</span>
                  </div>
                </button>
              </div>
            </div>
          )}

          {/* SCREEN 2: CAREER-OPS UPLOADS */}
          {selectedMode === 'career_ops' && !importResult && (
            <div>
              <div className="flex items-center justify-between mb-4">
                <button
                  type="button"
                  onClick={() => setSelectedMode(null)}
                  className="text-sm text-muted hover:text-ink transition-colors"
                >
                  {t('onboarding.chooseAnother')}
                </button>
                <div role="group" className="flex items-center gap-1 p-1 rounded-control bg-paper border border-rule text-sm">
                  <button
                    type="button"
                    onClick={() => { setCareerOpsSubMode('privacy'); setImportError(null); }}
                    aria-pressed={careerOpsSubMode === 'privacy'}
                    className={`h-8 px-3 rounded-control transition-colors flex items-center gap-2 font-medium ${
                      careerOpsSubMode === 'privacy'
                        ? 'bg-accent-soft text-accent'
                        : 'text-muted hover:text-ink'
                    }`}
                  >
                    <Shield className="h-icon-sm w-icon-sm" strokeWidth={1.5} aria-hidden="true" />
                    <span>{t('onboarding.privacyModeTab')}</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => { setCareerOpsSubMode('zip'); setImportError(null); }}
                    aria-pressed={careerOpsSubMode === 'zip'}
                    className={`h-8 px-3 rounded-control transition-colors flex items-center gap-2 font-medium ${
                      careerOpsSubMode === 'zip'
                        ? 'bg-accent-soft text-accent'
                        : 'text-muted hover:text-ink'
                    }`}
                  >
                    <Archive className="h-icon-sm w-icon-sm" strokeWidth={1.5} aria-hidden="true" />
                    <span>{t('onboarding.fullZipTab')}</span>
                  </button>
                </div>
              </div>

              {importError && (
                <div role="alert" className="nc-alert nc-alert--error mb-4 flex items-start gap-2">
                  <AlertCircle className="h-icon-sm w-icon-sm mt-0.5 shrink-0" strokeWidth={1.5} aria-hidden="true" />
                  <span>{importError}</span>
                </div>
              )}

              {careerOpsSubMode === 'privacy' && (
                <div>
                  <div className="mb-4">
                    <h2 className="text-lg font-medium text-ink flex items-center gap-2">
                      <Shield className="h-icon-sm w-icon-sm text-success" strokeWidth={1.5} aria-hidden="true" />
                      <span>{t('onboarding.privacyModeTitle')}</span>
                    </h2>
                    <p className="text-sm text-muted mt-1">
                      {t('onboarding.privacyModeDesc')}
                    </p>
                  </div>

                  <div className="space-y-3 mb-6">
                    <div className="p-4 rounded-surface bg-paper border border-rule flex items-center justify-between gap-3">
                      <div className="flex items-start gap-3">
                        <div className="w-8 h-8 rounded-control bg-accent-soft text-accent flex items-center justify-center shrink-0">
                          <FileText className="h-icon-sm w-icon-sm" strokeWidth={1.5} aria-hidden="true" />
                        </div>
                        <div>
                          <div className="text-sm font-medium text-ink flex items-center gap-2">
                            <span>{t('onboarding.cvFileTitle')}</span>
                            <span className="text-sm text-muted bg-paper-3 px-2 rounded-control border border-rule">
                              {t('common.required')}
                            </span>
                          </div>
                          <div className="text-sm text-muted mt-1">
                            {t('onboarding.cvFilePath')}
                          </div>
                        </div>
                      </div>
                      <div>
                        <input
                          type="file"
                          accept=".md"
                          ref={cvInputRef}
                          aria-label={t('onboarding.selectMd')}
                          tabIndex={-1}
                          onChange={(e) => setCvFile(e.target.files?.[0] || null)}
                          className="hidden"
                        />
                        <button
                          type="button"
                          onClick={() => cvInputRef.current?.click()}
                          className={`h-8 px-3 max-w-48 truncate rounded-control text-sm font-medium border transition-colors ${
                            cvFile
                              ? 'bg-paper-2 border-rule-strong text-success'
                              : 'bg-paper-2 border-rule-strong text-ink hover:bg-paper-3'
                          }`}
                        >
                          {cvFile ? cvFile.name : t('onboarding.selectMd')}
                        </button>
                      </div>
                    </div>

                    <div className="p-4 rounded-surface bg-paper border border-rule flex items-center justify-between gap-3">
                      <div className="flex items-start gap-3">
                        <div className="w-8 h-8 rounded-control bg-paper-3 text-muted flex items-center justify-center shrink-0">
                          <FileText className="h-icon-sm w-icon-sm" strokeWidth={1.5} aria-hidden="true" />
                        </div>
                        <div>
                          <div className="text-sm font-medium text-ink">
                            {t('onboarding.profileFileTitle')}
                          </div>
                          <div className="text-sm text-muted mt-1">
                            {t('onboarding.profileFilePath')}
                          </div>
                        </div>
                      </div>
                      <div>
                        <input
                          type="file"
                          accept=".yml,.yaml"
                          ref={profileInputRef}
                          aria-label={t('onboarding.profileFileTitle')}
                          tabIndex={-1}
                          onChange={(e) => setProfileFile(e.target.files?.[0] || null)}
                          className="hidden"
                        />
                        <button
                          type="button"
                          onClick={() => profileInputRef.current?.click()}
                          className={`h-8 px-3 max-w-48 truncate rounded-control text-sm font-medium border transition-colors ${
                            profileFile
                              ? 'bg-paper-2 border-rule-strong text-success'
                              : 'bg-paper-2 border-rule-strong text-ink hover:bg-paper-3'
                          }`}
                        >
                          {profileFile ? profileFile.name : t('onboarding.selectYml')}
                        </button>
                      </div>
                    </div>

                    <div className="p-4 rounded-surface bg-paper border border-rule flex items-center justify-between gap-3">
                      <div className="flex items-start gap-3">
                        <div className="w-8 h-8 rounded-control bg-paper-3 text-muted flex items-center justify-center shrink-0">
                          <FileText className="h-icon-sm w-icon-sm" strokeWidth={1.5} aria-hidden="true" />
                        </div>
                        <div>
                          <div className="text-sm font-medium text-ink">
                            {t('onboarding.appsFileTitle')}
                          </div>
                          <div className="text-sm text-muted mt-1">
                            {t('onboarding.appsFilePath')}
                          </div>
                        </div>
                      </div>
                      <div>
                        <input
                          type="file"
                          accept=".md"
                          ref={appsInputRef}
                          aria-label={t('onboarding.appsFileTitle')}
                          tabIndex={-1}
                          onChange={(e) => setApplicationsFile(e.target.files?.[0] || null)}
                          className="hidden"
                        />
                        <button
                          type="button"
                          onClick={() => appsInputRef.current?.click()}
                          className={`h-8 px-3 max-w-48 truncate rounded-control text-sm font-medium border transition-colors ${
                            applicationsFile
                              ? 'bg-paper-2 border-rule-strong text-success'
                              : 'bg-paper-2 border-rule-strong text-ink hover:bg-paper-3'
                          }`}
                        >
                          {applicationsFile ? applicationsFile.name : t('onboarding.selectMd')}
                        </button>
                      </div>
                    </div>

                    <div className="p-4 rounded-surface bg-paper border border-rule flex items-center justify-between gap-3">
                      <div className="flex items-start gap-3">
                        <div className="w-8 h-8 rounded-control bg-paper-3 text-muted flex items-center justify-center shrink-0">
                          <Archive className="h-icon-sm w-icon-sm" strokeWidth={1.5} aria-hidden="true" />
                        </div>
                        <div>
                          <div className="text-sm font-medium text-ink">
                            {t('onboarding.outputZipTitle')}
                          </div>
                          <div className="text-sm text-muted mt-1">
                            {t('onboarding.outputZipPath')}
                          </div>
                        </div>
                      </div>
                      <div>
                        <input
                          type="file"
                          accept=".zip"
                          ref={outputZipInputRef}
                          aria-label={t('onboarding.outputZipTitle')}
                          tabIndex={-1}
                          onChange={(e) => setOutputZipFile(e.target.files?.[0] || null)}
                          className="hidden"
                        />
                        <button
                          type="button"
                          onClick={() => outputZipInputRef.current?.click()}
                          className={`h-8 px-3 max-w-48 truncate rounded-control text-sm font-medium border transition-colors ${
                            outputZipFile
                              ? 'bg-paper-2 border-rule-strong text-success'
                              : 'bg-paper-2 border-rule-strong text-ink hover:bg-paper-3'
                          }`}
                        >
                          {outputZipFile ? outputZipFile.name : t('onboarding.selectZip')}
                        </button>
                      </div>
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={handleImportPrivacy}
                    disabled={importing || !cvFile}
                    aria-busy={importing}
                    className="nc-btn nc-btn--primary nc-btn--lg w-full"
                  >
                    {importing ? (
                      <>
                        <span className="nc-spinner" aria-hidden="true" />
                        <span>{t('onboarding.importingPrivacy')}</span>
                      </>
                    ) : (
                      <span>{t('onboarding.importPrivacyBtn')}</span>
                    )}
                  </button>
                </div>
              )}

              {careerOpsSubMode === 'zip' && (
                <div>
                  <div className="mb-4">
                    <h2 className="text-lg font-medium text-ink flex items-center gap-2">
                      <Archive className="h-icon-sm w-icon-sm text-accent" strokeWidth={1.5} aria-hidden="true" />
                      <span>{t('onboarding.fullZipTitle')}</span>
                    </h2>
                    <p className="text-sm text-muted mt-1">
                      {t('onboarding.fullZipDesc')}
                    </p>
                  </div>

                  <input
                    type="file"
                    accept=".zip"
                    ref={fullZipInputRef}
                    aria-label={t('onboarding.fullZipTitle')}
                    tabIndex={-1}
                    onChange={(e) => setFullZipFile(e.target.files?.[0] || null)}
                    className="hidden"
                  />
                  <button
                    type="button"
                    onClick={() => fullZipInputRef.current?.click()}
                    className="block w-full p-8 mb-5 rounded-surface border-2 border-dashed border-rule-strong bg-paper-2 hover:bg-paper-3 hover:border-accent text-center transition-colors"
                  >
                    <UploadCloud className="h-icon-lg w-icon-lg mx-auto mb-3 text-accent" strokeWidth={1.5} aria-hidden="true" />
                    {fullZipFile ? (
                      <span className="block">
                        <span className="flex items-center justify-center gap-2 text-sm font-medium text-success">
                          <Check className="h-icon-sm w-icon-sm shrink-0" strokeWidth={1.5} aria-hidden="true" />
                          <span className="min-w-0 break-all">{fullZipFile.name}</span>
                        </span>
                        <span className="mt-1 flex flex-wrap items-center justify-center gap-x-3 text-sm text-muted">
                          <span className="num">{(fullZipFile.size / (1024 * 1024)).toFixed(2)} MB</span>
                          <span>{t('onboarding.clickToChange')}</span>
                        </span>
                      </span>
                    ) : (
                      <span className="block">
                        <span className="block text-sm font-medium text-ink">
                          {t('onboarding.fullZipDropPrompt')}
                        </span>
                        <span className="block mt-1 text-sm text-muted">
                          {t('onboarding.fullZipDropHint')}
                        </span>
                      </span>
                    )}
                  </button>

                  <button
                    type="button"
                    onClick={handleImportFullZip}
                    disabled={importing || !fullZipFile}
                    aria-busy={importing}
                    className="nc-btn nc-btn--primary nc-btn--lg w-full"
                  >
                    {importing ? (
                      <>
                        <span className="nc-spinner" aria-hidden="true" />
                        <span>{t('onboarding.importingZip')}</span>
                      </>
                    ) : (
                      <span>{t('onboarding.importZipBtn')}</span>
                    )}
                  </button>
                </div>
              )}
            </div>
          )}

          {/* SCREEN 3: SUCCESS FEEDBACK */}
          {importResult && (
            <div className="py-4" role="status">
              <div className="flex items-center gap-3 mb-2">
                <CheckCircle2 className="h-icon-md w-icon-md shrink-0 text-success" strokeWidth={1.5} aria-hidden="true" />
                <h2 className="text-xl font-medium text-ink">
                  {t('onboarding.successTitle')}
                </h2>
              </div>
              <p className="text-sm text-muted mb-6">
                {t('onboarding.successSubtitle')}
              </p>

              <dl className="grid grid-cols-2 sm:grid-cols-4 gap-4 border-y border-rule py-4 mb-6">
                <div className="min-w-0">
                  <dt className="text-sm text-muted">{t('onboarding.jobsAndAppsCount')}</dt>
                  <dd className="num text-2xl font-medium text-ink">{importResult.jobs_count}</dd>
                </div>
                <div className="min-w-0">
                  <dt className="text-sm text-muted">{t('onboarding.experiencesCount')}</dt>
                  <dd className="num text-2xl font-medium text-ink">{importResult.experiences_count}</dd>
                </div>
                <div className="min-w-0">
                  <dt className="text-sm text-muted">{t('onboarding.skillsCount')}</dt>
                  <dd className="num text-2xl font-medium text-ink">{importResult.skills_count}</dd>
                </div>
                <div className="min-w-0">
                  <dt className="text-sm text-muted">{t('onboarding.masterCvLabel')}</dt>
                  <dd className="text-base font-medium text-success">{t('onboarding.masterCvActive')}</dd>
                </div>
              </dl>

              <button
                type="button"
                onClick={setCompletedOnboarding}
                className="nc-btn nc-btn--primary nc-btn--lg w-full"
              >
                {t('onboarding.goToDashboard')}
              </button>
            </div>
          )}

          {/* SCREEN 4: ATTACH CV -> CONVERT TO MD -> CONFIRM */}
          {selectedMode === 'manual' && (
            <div>
              <div className="flex items-center justify-between gap-3 mb-4">
                <button
                  type="button"
                  onClick={() => {
                    setSelectedMode(null);
                    setManualStep('upload');
                    setManualError(null);
                  }}
                  className="nc-link min-h-hit text-sm"
                >
                  {t('onboarding.chooseAnother')}
                </button>
                <span className="text-sm text-muted">
                  {t('onboarding.quickSetupBadge')}
                </span>
              </div>

              {manualError && (
                <div className="nc-alert nc-alert--error mb-4 flex items-start gap-2" role="alert">
                  <AlertCircle className="h-icon-sm w-icon-sm shrink-0" strokeWidth={1.5} aria-hidden="true" />
                  <span>{manualError}</span>
                </div>
              )}

              {manualStep === 'upload' ? (
                <div>
                  <h2 className="text-lg font-medium text-ink mb-1">
                    {t('onboarding.attachCvTitle')}
                  </h2>
                  <p className="text-sm text-muted mb-5">
                    {t('onboarding.attachCvSubtitle')}
                  </p>

                  <input
                    type="file"
                    accept=".pdf,.docx,.md,.markdown,.txt,.html,.htm"
                    ref={attachedCvInputRef}
                    aria-label={t('onboarding.attachCvTitle')}
                    tabIndex={-1}
                    onChange={(e) => {
                      setAttachedCvFile(e.target.files?.[0] || null);
                      setManualError(null);
                    }}
                    className="hidden"
                  />
                  <button
                    type="button"
                    onClick={() => attachedCvInputRef.current?.click()}
                    className="block w-full p-8 mb-5 rounded-surface border-2 border-dashed border-rule-strong bg-paper-2 hover:bg-paper-3 hover:border-accent text-center transition-colors"
                  >
                    <UploadCloud className="h-icon-lg w-icon-lg mx-auto mb-3 text-accent" strokeWidth={1.5} aria-hidden="true" />
                    {attachedCvFile ? (
                      <span className="block">
                        <span className="flex items-center justify-center gap-2 text-sm font-medium text-success">
                          <Check className="h-icon-sm w-icon-sm shrink-0" strokeWidth={1.5} aria-hidden="true" />
                          <span className="min-w-0 break-all">{attachedCvFile.name}</span>
                        </span>
                        <span className="mt-1 flex flex-wrap items-center justify-center gap-x-3 text-sm text-muted">
                          <span className="num">{(attachedCvFile.size / 1024).toFixed(1)} KB</span>
                          <span>{t('onboarding.clickToChange')}</span>
                        </span>
                      </span>
                    ) : (
                      <span className="block">
                        <span className="block text-sm font-medium text-ink">
                          {t('onboarding.attachCvDropPrompt')}
                        </span>
                        <span className="block mt-1 text-sm text-muted">
                          {t('onboarding.attachCvDropHint')}
                        </span>
                      </span>
                    )}
                  </button>

                  <button
                    type="button"
                    onClick={handleParseAttachedCv}
                    disabled={parsingCv || !attachedCvFile}
                    aria-busy={parsingCv}
                    className="nc-btn nc-btn--primary nc-btn--lg w-full"
                  >
                    {parsingCv ? (
                      <>
                        <span className="nc-spinner" aria-hidden="true" />
                        <span>{t('onboarding.convertingCv')}</span>
                      </>
                    ) : (
                      <span>{t('onboarding.convertCvBtn')}</span>
                    )}
                  </button>

                  <div className="mt-4 text-center">
                    <button
                      type="button"
                      onClick={() => {
                        setManualError(null);
                        setManualStep('confirm');
                      }}
                      className="nc-link min-h-hit text-sm"
                    >
                      {t('onboarding.fillManuallyLink')}
                    </button>
                  </div>
                </div>
              ) : (
                <form onSubmit={handleManualSubmit} className="space-y-4">
                  <div className="flex items-start gap-3 border-l-2 border-success pl-3">
                    <CheckCircle2 className="h-icon-sm w-icon-sm shrink-0 text-success" strokeWidth={1.5} aria-hidden="true" />
                    <div className="min-w-0">
                      <div className="text-sm font-medium text-ink">
                        {t('onboarding.reviewBannerTitle')}
                      </div>
                      <p className="mt-1 text-sm text-muted">
                        {t('onboarding.reviewBannerDesc')}
                      </p>
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center justify-between gap-2 border-b border-rule pb-2">
                    <div className="flex gap-2">
                      <button
                        type="button"
                        onClick={() => setReviewTab('profile')}
                        aria-pressed={reviewTab === 'profile'}
                        className={`min-h-hit px-3 rounded-control text-sm font-medium transition-colors ${
                          reviewTab === 'profile'
                            ? 'bg-accent-soft text-accent-deep'
                            : 'text-muted hover:text-ink hover:bg-paper-2'
                        }`}
                      >
                        {t('onboarding.reviewTabProfile')}
                      </button>
                      <button
                        type="button"
                        onClick={() => setReviewTab('markdown')}
                        aria-pressed={reviewTab === 'markdown'}
                        className={`min-h-hit px-3 rounded-control text-sm font-medium transition-colors ${
                          reviewTab === 'markdown'
                            ? 'bg-accent-soft text-accent-deep'
                            : 'text-muted hover:text-ink hover:bg-paper-2'
                        }`}
                      >
                        {t('onboarding.reviewTabMarkdown')}
                      </button>
                    </div>

                    <button
                      type="button"
                      onClick={() => {
                        setManualStep('upload');
                        setManualError(null);
                      }}
                      className="nc-link min-h-hit text-sm"
                    >
                      {t('onboarding.uploadAnotherCv')}
                    </button>
                  </div>

                  {reviewTab === 'profile' ? (
                    <div className="space-y-4 min-w-0">
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                        <div>
                          <label htmlFor="onb-full-name" className="block text-sm font-medium text-muted mb-1">
                            {t('profile.fullName')}
                          </label>
                          <input
                            id="onb-full-name"
                            type="text"
                            required
                            value={fullName}
                            onChange={(e) => setFullName(e.target.value)}
                            className="nc-control w-full"
                          />
                        </div>
                        <div>
                          <label htmlFor="onb-headline" className="block text-sm font-medium text-muted mb-1">
                            {t('onboarding.headlineLabel')}
                          </label>
                          <input
                            id="onb-headline"
                            type="text"
                            required
                            value={headline}
                            onChange={(e) => setHeadline(e.target.value)}
                            placeholder={t('onboarding.headlinePlaceholder')}
                            className="nc-control w-full"
                          />
                        </div>
                        <div>
                          <label htmlFor="onb-email" className="block text-sm font-medium text-muted mb-1">
                            {t('profile.email')}
                          </label>
                          <input
                            id="onb-email"
                            autoComplete="email"
                            type="email"
                            value={email}
                            onChange={(e) => setEmail(e.target.value)}
                            className="nc-control w-full"
                          />
                        </div>
                        <div>
                          <label htmlFor="onb-phone" className="block text-sm font-medium text-muted mb-1">
                            {t('onboarding.phoneLabel')}
                          </label>
                          <input
                            id="onb-phone"
                            type="tel"
                            autoComplete="tel"
                            value={phone}
                            onChange={(e) => setPhone(e.target.value)}
                            placeholder={t('onboarding.phonePlaceholder')}
                            className="nc-control w-full"
                          />
                        </div>
                        <div>
                          <label htmlFor="onb-location" className="block text-sm font-medium text-muted mb-1">
                            {t('onboarding.locationLabel')}
                          </label>
                          <input
                            id="onb-location"
                            type="text"
                            value={location}
                            onChange={(e) => setLocation(e.target.value)}
                            placeholder={t('onboarding.locationPlaceholder')}
                            className="nc-control w-full"
                          />
                        </div>
                        <div>
                          <label htmlFor="onb-linkedin" className="block text-sm font-medium text-muted mb-1">
                            {t('profile.linkedin')}
                          </label>
                          <input
                            id="onb-linkedin"
                            type="text"
                            value={linkedinUrl}
                            onChange={(e) => setLinkedinUrl(e.target.value)}
                            className="nc-control w-full"
                          />
                        </div>
                        <div>
                          <label htmlFor="onb-github" className="block text-sm font-medium text-muted mb-1">
                            {t('profile.github')}
                          </label>
                          <input
                            id="onb-github"
                            type="text"
                            value={githubUrl}
                            onChange={(e) => setGithubUrl(e.target.value)}
                            className="nc-control w-full"
                          />
                        </div>
                        <div>
                          <label htmlFor="onb-portfolio" className="block text-sm font-medium text-muted mb-1">
                            {t('profile.portfolio')}
                          </label>
                          <input
                            id="onb-portfolio"
                            type="text"
                            value={portfolioUrl}
                            onChange={(e) => setPortfolioUrl(e.target.value)}
                            className="nc-control w-full"
                          />
                        </div>
                      </div>

                      <div>
                        <label htmlFor="onb-summary" className="block text-sm font-medium text-muted mb-1">
                          {t('profile.summaryTitle')}
                        </label>
                        <textarea
                          id="onb-summary"
                          rows={2}
                          value={summary}
                          onChange={(e) => setSummary(e.target.value)}
                          className="nc-control w-full"
                        />
                      </div>

                      <SkillsTagEditor
                        skills={skills}
                        onChange={setSkills}
                        compact
                      />

                      <ExperiencesEditor
                        experiences={experiences}
                        onChange={setExperiences}
                        compact
                      />

                      <EducationsEditor
                        educations={educations}
                        onChange={setEducations}
                        compact
                      />

                      <LanguagesEditor
                        languages={languages}
                        onChange={setLanguages}
                        compact
                      />
                    </div>
                  ) : (
                    <div>
                      <textarea
                        rows={14}
                        value={initialCvText}
                        onChange={(e) => setInitialCvText(e.target.value)}
                        placeholder={t('onboarding.cvTextPlaceholder')}
                        aria-label={t('onboarding.reviewTabMarkdown')}
                        className="nc-control py-2 w-full"
                      />
                    </div>
                  )}

                  <button
                    type="submit"
                    disabled={manualLoading}
                    aria-busy={manualLoading}
                    className="nc-btn nc-btn--primary nc-btn--lg w-full"
                  >
                    {manualLoading ? (
                      <>
                        <span className="nc-spinner" aria-hidden="true" />
                        <span>{t('onboarding.confirmAndSave')}</span>
                      </>
                    ) : (
                      <span>{t('onboarding.confirmAndSave')}</span>
                    )}
                  </button>
                </form>
              )}
            </div>
          )}
        </div>
        </>)}
      </div>
    </div>
  );
};
