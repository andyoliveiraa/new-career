import React, { useState, useEffect, useCallback, useRef } from 'react';
import type { CVTemplate, ATSAuditResult } from '../types';
import { api } from '../api';
import { useToast } from '../context/ToastContext';
import { useLanguage } from '../context/LanguageContext';
import { trackEvent } from '../firebase';
import { CVAuditPanel } from './CVAuditPanel';
import { CVCreateTemplateModal } from './CVCreateTemplateModal';
import { CVPreviewToolbar } from './CVPreviewToolbar';
import { CVPhotoSettings } from './CVPhotoSettings';
import {
  Layout, Eye, EyeOff, ArrowUp, ArrowDown, RefreshCw, Save, Trash2, Copy, Star, User, Type, CheckCircle2, Sliders
} from 'lucide-react';

const A4_WIDTH_PX = 794;
const A4_HEIGHT_PX = 1123;

export const CVBuilderView: React.FC = () => {
  const { showToast } = useToast();
  const { t } = useLanguage();
  const [templates, setTemplates] = useState<CVTemplate[]>([]);
  const [selectedTemplate, setSelectedTemplate] = useState<CVTemplate | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [previewHtml, setPreviewHtml] = useState<string>('');
  const [loadingPreview, setLoadingPreview] = useState(true);
  const [auditResult, setAuditResult] = useState<ATSAuditResult | null>(null);
  const [loadingAudit, setLoadingAudit] = useState(true);
  const [activeConfigTab, setActiveConfigTab] = useState<'layout' | 'typography' | 'blocks' | 'photo'>('layout');
  const [customFontInput, setCustomFontInput] = useState('');
  const [saveSuccessMsg, setSaveSuccessMsg] = useState('');

  // A4 Preview scaling state
  const previewStageRef = useRef<HTMLDivElement>(null);
  const iframeRef = useRef<HTMLIFrameElement>(null);
  const [stageSize, setStageSize] = useState<{ width: number; height: number }>({ width: 640, height: 740 });
  const [zoomMode, setZoomMode] = useState<'fitPage' | 'fitWidth' | 'manual'>('fitPage');
  const [manualZoom, setManualZoom] = useState<number>(0.7);
  const [docHeight, setDocHeight] = useState<number>(A4_HEIGHT_PX);

  const [showCreateModal, setShowCreateModal] = useState(false);
  const [newTemplateName, setNewTemplateName] = useState('');
  const [confirmingDelete, setConfirmingDelete] = useState(false);

  const presetColors = [
    { name: t('cvBuilder.colorSlateDark'), fullName: t('cvBuilder.colorSlateDark'), hex: '#1e293b' },
    { name: t('cvBuilder.colorMauve'), fullName: t('cvBuilder.colorMauve'), hex: '#9a4c95' },
    { name: t('cvBuilder.colorSlate'), fullName: t('cvBuilder.colorSlate'), hex: '#475569' },
    { name: t('cvBuilder.colorEmerald'), fullName: t('cvBuilder.colorEmerald'), hex: '#059669' },
    { name: t('cvBuilder.colorTeal'), fullName: t('cvBuilder.colorTeal'), hex: '#0f766e' },
    { name: t('cvBuilder.colorIndigo'), fullName: t('cvBuilder.colorIndigo'), hex: '#4f46e5' }, // unmistakable-disable UNM-42: user-selectable CV document ink presets, not the app UI accent
    { name: t('cvBuilder.colorPurple'), fullName: t('cvBuilder.colorPurple'), hex: '#7c3aed' },
    { name: t('cvBuilder.colorRuby'), fullName: t('cvBuilder.colorRuby'), hex: '#b91c1c' },
    { name: t('cvBuilder.colorAmber'), fullName: t('cvBuilder.colorAmber'), hex: '#b45309' }
  ];

  const popularGoogleFonts = [
    { name: 'Inter', category: t('cvBuilder.fontCatRecommended') },
    { name: 'Roboto', category: t('cvBuilder.fontCatStandard') },
    { name: 'DM Sans', category: t('cvBuilder.fontCatModern') },
    { name: 'Plus Jakarta Sans', category: t('cvBuilder.fontCatExecutive') },
    { name: 'Outfit', category: t('cvBuilder.fontCatMinimal') },
    { name: 'Space Grotesk', category: t('cvBuilder.fontCatTech') },
    { name: 'Montserrat', category: t('cvBuilder.fontCatBold') },
    { name: 'Poppins', category: t('cvBuilder.fontCatGeometric') },
    { name: 'Open Sans', category: t('cvBuilder.fontCatUniversal') },
    { name: 'Work Sans', category: t('cvBuilder.fontCatClean') },
    { name: 'Manrope', category: t('cvBuilder.fontCatCorporate') },
    { name: 'Merriweather', category: t('cvBuilder.fontCatTraditional') },
    { name: 'Lora', category: t('cvBuilder.fontCatElegant') },
    { name: 'Fira Sans', category: t('cvBuilder.fontCatClear') }
  ];

  const blockDefinitions: Record<string, { label: string; desc: string }> = {
    summary: { label: t('cvBuilder.blockSummary'), desc: t('cvBuilder.blockSummaryDesc') },
    skills: { label: t('cvBuilder.blockSkills'), desc: t('cvBuilder.blockSkillsDesc') },
    experiences: { label: t('cvBuilder.blockExperiences'), desc: t('cvBuilder.blockExperiencesDesc') },
    educations: { label: t('cvBuilder.blockEducations'), desc: t('cvBuilder.blockEducationsDesc') },
    projects: { label: t('cvBuilder.blockProjects'), desc: t('cvBuilder.blockProjectsDesc') },
    certifications: { label: t('cvBuilder.blockCertifications'), desc: t('cvBuilder.blockCertificationsDesc') },
    languages: { label: t('cvBuilder.blockLanguages'), desc: t('cvBuilder.blockLanguagesDesc') }
  };

  const loadTemplates = useCallback(async () => {
    setLoading(true);
    try {
      const list = await api.getCVTemplates();
      setTemplates(list);
      if (list.length > 0) {
        const def = list.find(t => t.is_default) || list[0];
        setSelectedTemplate(def);
        setCustomFontInput(def.font_family);
      }
    } catch (err) {
      console.error('Failed to load templates:', err);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadTemplates();
  }, [loadTemplates]);

  const refreshPreviewAndAudit = useCallback(async (tpl: CVTemplate) => {
    setLoadingPreview(true);
    setLoadingAudit(true);
    try {
      const [html, audit] = await Promise.all([
        api.previewCVTemplate(tpl),
        api.auditCVTemplate(tpl)
      ]);
      setPreviewHtml(html);
      setAuditResult(audit);
    } catch (err) {
      console.error('Preview/audit error:', err);
    } finally {
      setLoadingPreview(false);
      setLoadingAudit(false);
    }
  }, []);

  useEffect(() => {
    if (selectedTemplate) {
      const debounceTimer = setTimeout(() => {
        refreshPreviewAndAudit(selectedTemplate);
      }, 300);
      return () => clearTimeout(debounceTimer);
    }
  }, [selectedTemplate, refreshPreviewAndAudit]);

  useEffect(() => {
    const el = previewStageRef.current;
    if (!el || typeof ResizeObserver === 'undefined') return;
    const observer = new ResizeObserver((entries) => {
      for (const entry of entries) {
        const { width, height } = entry.contentRect;
        if (width > 0 && height > 0) {
          setStageSize({ width, height });
        }
      }
    });
    observer.observe(el);
    return () => observer.disconnect();
  }, [loading]);

  const measureIframeHeight = useCallback(() => {
    try {
      const doc = iframeRef.current?.contentDocument;
      if (!doc) return;
      const bodyHeight = doc.body?.scrollHeight || 0;
      const docElHeight = doc.documentElement?.scrollHeight || 0;
      const measured = Math.max(bodyHeight, docElHeight, A4_HEIGHT_PX);
      setDocHeight(measured);
    } catch {
      setDocHeight(A4_HEIGHT_PX);
    }
  }, []);

  const computedScale = React.useMemo(() => {
    const availW = Math.max(240, stageSize.width - 32);
    const availH = Math.max(320, stageSize.height - 32);
    if (zoomMode === 'fitPage') {
      return Math.min(availW / A4_WIDTH_PX, availH / A4_HEIGHT_PX, 1);
    }
    if (zoomMode === 'fitWidth') {
      return Math.min(availW / A4_WIDTH_PX, 1.25);
    }
    return manualZoom;
  }, [stageSize, zoomMode, manualZoom]);

  const pageCount = Math.max(1, Math.ceil((docHeight - 16) / A4_HEIGHT_PX));

  const updateTemplateField = <K extends keyof CVTemplate>(field: K, value: CVTemplate[K]) => {
    if (!selectedTemplate) return;
    setSelectedTemplate({ ...selectedTemplate, [field]: value });
  };

  const handleToggleBlock = (blockKey: string) => {
    if (!selectedTemplate) return;
    const currentVis = selectedTemplate.block_visibility || {};
    updateTemplateField('block_visibility', { ...currentVis, [blockKey]: !currentVis[blockKey] });
  };

  const processPhotoFile = useCallback((file: File) => {
    if (!selectedTemplate) return;
    const allowedTypes = ['image/png', 'image/jpeg', 'image/jpg', 'image/webp', 'image/gif'];
    if (!allowedTypes.includes(file.type.toLowerCase())) {
      showToast(t('cvBuilder.photoUploadInvalid'), 'error');
      return;
    }

    const reader = new FileReader();
    reader.onload = () => {
      const img = new Image();
      img.onload = () => {
        const maxDim = 480;
        let { width, height } = img;
        if (width > maxDim || height > maxDim) {
          const ratio = Math.min(maxDim / width, maxDim / height);
          width = Math.max(1, Math.round(width * ratio));
          height = Math.max(1, Math.round(height * ratio));
        }

        const canvas = document.createElement('canvas');
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext('2d');
        if (!ctx) return;

        ctx.fillStyle = '#ffffff';
        ctx.fillRect(0, 0, width, height);
        ctx.drawImage(img, 0, 0, width, height);

        const dataUrl = canvas.toDataURL('image/jpeg', 0.88);
        setSelectedTemplate((prev) => (prev ? { ...prev, has_photo: true, photo_url: dataUrl } : prev));
        trackEvent('cv_photo_uploaded');
        showToast(t('cvBuilder.photoUploadSuccess'), 'success');
      };
      img.onerror = () => {
        showToast(t('cvBuilder.photoUploadInvalid'), 'error');
      };
      if (typeof reader.result === 'string') {
        img.src = reader.result;
      }
    };
    reader.onerror = () => {
      showToast(t('cvBuilder.photoUploadInvalid'), 'error');
    };
    reader.readAsDataURL(file);
  }, [selectedTemplate, showToast, t]);

  const handleMoveBlock = (index: number, direction: 'up' | 'down') => {
    if (!selectedTemplate) return;
    const order = [...selectedTemplate.blocks_order];
    const targetIndex = direction === 'up' ? index - 1 : index + 1;
    if (targetIndex < 0 || targetIndex >= order.length) return;

    const temp = order[index];
    order[index] = order[targetIndex];
    order[targetIndex] = temp;
    updateTemplateField('blocks_order', order);
  };

  const handleSaveTemplate = async () => {
    if (!selectedTemplate) return;
    setSaving(true);
    try {
      const saved = await api.updateCVTemplate(selectedTemplate.id, selectedTemplate);
      setSelectedTemplate(saved);
      setTemplates(prev => prev.map(tpl => tpl.id === saved.id ? saved : tpl));
      trackEvent('cv_template_saved', { layout: saved.layout, has_photo: saved.has_photo });
      setSaveSuccessMsg(t('cvBuilder.saveSuccess'));
      showToast(t('cvBuilder.toastSaved'), 'success');
      setTimeout(() => setSaveSuccessMsg(''), 3000);
    } catch (err: any) {
      showToast(err.message || t('cvBuilder.toastSaveError'), 'error');
    } finally {
      setSaving(false);
    }
  };

  const handleCreateNewTemplate = async (e: React.FormEvent) => {
    e.preventDefault();
    const cleanName = newTemplateName.trim() || t('cvBuilder.defaultNewName');

    try {
      const created = await api.createCVTemplate({
        name: cleanName,
        layout: 'classic_ats',
        accent_color: '#9a4c95',
        font_family: 'Inter',
        font_size_scale: 'normal',
        has_photo: false,
        blocks_order: ['summary', 'skills', 'experiences', 'educations', 'certifications', 'projects', 'languages'],
        block_visibility: {
          summary: true, skills: true, experiences: true,
          educations: true, certifications: true, projects: true, languages: true
        },
        is_default: false
      });
      setTemplates(prev => [created, ...prev]);
      setSelectedTemplate(created);
      setCustomFontInput(created.font_family);
      setShowCreateModal(false);
      setNewTemplateName('');
      trackEvent('cv_template_created', { layout: created.layout });
      showToast(t('cvBuilder.toastCreated'), 'success');
    } catch (err: any) {
      showToast(err.message || t('cvBuilder.toastCreateError'), 'error');
    }
  };

  const handleDuplicateTemplate = async () => {
    if (!selectedTemplate) return;
    try {
      const duplicated = await api.createCVTemplate({
        ...selectedTemplate,
        id: undefined,
        name: `${selectedTemplate.name} ${t('cvBuilder.copySuffix')}`,
        is_default: false
      });
      setTemplates(prev => [duplicated, ...prev]);
      setSelectedTemplate(duplicated);
      trackEvent('cv_template_duplicated', { layout: duplicated.layout });
      showToast(t('cvBuilder.toastDuplicated'), 'success');
    } catch (err: any) {
      showToast(err.message || t('cvBuilder.toastDuplicateError'), 'error');
    }
  };

  const handleDeleteTemplate = async () => {
    if (!selectedTemplate) return;
    if (templates.length <= 1) {
      showToast(t('cvBuilder.toastKeepOne'), 'error');
      return;
    }

    try {
      await api.deleteCVTemplate(selectedTemplate.id);
      const remaining = templates.filter(tpl => tpl.id !== selectedTemplate.id);
      setTemplates(remaining);
      setSelectedTemplate(remaining[0] || null);
      setConfirmingDelete(false);
      trackEvent('cv_template_deleted');
      showToast(t('cvBuilder.toastDeleted'), 'info');
    } catch (err: any) {
      showToast(err.message || t('cvBuilder.toastDeleteError'), 'error');
    }
  };

  const handleSetDefault = async () => {
    if (!selectedTemplate) return;
    try {
      const updated = await api.updateCVTemplate(selectedTemplate.id, { is_default: true });
      setSelectedTemplate(updated);
      setTemplates(prev => prev.map(tpl => ({ ...tpl, is_default: tpl.id === updated.id })));
      showToast(t('cvBuilder.toastSetDefault'), 'success');
    } catch (err: any) {
      showToast(err.message || t('cvBuilder.toastSetDefaultError'), 'error');
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center py-24" aria-busy="true">
        <div className="flex flex-col items-center gap-3 text-muted text-sm">
          <RefreshCw className="w-icon-lg h-icon-lg motion-safe:animate-spin text-accent" aria-hidden="true" />
          <span>{t('cvBuilder.loading')}</span>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {/* Top Header & Toolbar */}
      <div className="flex flex-col xl:flex-row xl:items-center justify-between gap-4 bg-surface p-4 rounded-surface border border-rule">
        <div className="min-w-0">
          <div className="flex items-center gap-2">
            <h1 className="truncate text-lg">
              {t('cvBuilder.title')}
            </h1>
          </div>
          <p className="text-sm text-ink-2 mt-1 truncate">
            {t('cvBuilder.subtitle')}
          </p>
        </div>

        <div className="flex flex-wrap xl:flex-nowrap items-center gap-2 shrink-0">
          <div className="h-control flex items-center gap-2 bg-paper-2 border border-rule rounded-control px-3">
            <label htmlFor="cv-template-select" className="text-sm font-medium text-ink-2 shrink-0">{t('cvBuilder.templateLabel')}</label>
            <select
              id="cv-template-select"
              value={selectedTemplate?.id || ''}
              onChange={(e) => {
                const found = templates.find(tpl => tpl.id === e.target.value);
                if (found) {
                  setSelectedTemplate(found);
                  setCustomFontInput(found.font_family);
                  setConfirmingDelete(false);
                }
              }}
              className="min-w-0 cursor-pointer truncate rounded-control bg-transparent text-sm font-medium text-ink"
            >
              {templates.map(tpl => (
                <option key={tpl.id} value={tpl.id} className="bg-surface text-ink">
                  {tpl.name} {tpl.is_default ? t('common.defaultBadge') : ''}
                </option>
              ))}
            </select>
          </div>

          <button
            type="button"
            onClick={() => {
              setNewTemplateName(t('cvBuilder.defaultNewName'));
              setShowCreateModal(true);
            }}
            className="nc-btn whitespace-nowrap"
          >
            {t('cvBuilder.newBtn')}
          </button>

          <button
            type="button"
            onClick={handleDuplicateTemplate}
            aria-label={t('cvBuilder.duplicateTooltip')}
            title={t('cvBuilder.duplicateTooltip')}
            className="h-hit w-hit flex items-center justify-center text-ink-2 hover:text-ink bg-paper-2 hover:bg-paper-3 rounded-control border border-rule transition-colors"
          >
            <Copy className="h-icon-sm w-icon-sm" />
          </button>

          {selectedTemplate && !selectedTemplate.is_default && (
            <button
              type="button"
              onClick={handleSetDefault}
              title={t('cvBuilder.setDefaultTooltip')}
              className="nc-btn whitespace-nowrap"
            >
              <Star className="w-icon-sm h-icon-sm" />
              {t('cvBuilder.defaultBtn')}
            </button>
          )}

          {selectedTemplate && templates.length > 1 && (
            confirmingDelete ? (
              <div className="h-control flex items-center gap-2 bg-error-soft border border-error rounded-control px-3">
                <button
                  type="button"
                  onClick={handleDeleteTemplate}
                  className="text-sm font-medium text-error hover:text-ink"
                >
                  {t('common.confirm')}
                </button>
                <button
                  type="button"
                  onClick={() => setConfirmingDelete(false)}
                  className="text-sm text-muted hover:text-ink"
                >
                  {t('common.cancel')}
                </button>
              </div>
            ) : (
              <button
                type="button"
                onClick={() => setConfirmingDelete(true)}
                aria-label={t('cvBuilder.deleteTooltip')}
                title={t('cvBuilder.deleteTooltip')}
                className="h-hit w-hit flex items-center justify-center text-error hover:bg-error-soft rounded-control border border-error transition-colors"
              >
                <Trash2 className="h-icon-sm w-icon-sm" />
              </button>
            )
          )}

          <button
            type="button"
            onClick={handleSaveTemplate}
            disabled={saving}
            aria-busy={saving}
            className="nc-btn nc-btn--primary whitespace-nowrap"
          >
            <Save className="w-icon-sm h-icon-sm" />
            {saving ? t('common.saving') : t('common.save')}
          </button>
        </div>
      </div>

      {saveSuccessMsg && (
        <div role="status" className="flex items-center gap-2 rounded-surface border border-accent bg-accent-soft px-4 py-3 text-sm text-ink">
          <CheckCircle2 className="h-icon-sm w-icon-sm shrink-0" />
          <span>{saveSuccessMsg}</span>
        </div>
      )}

      {/* Main 3-Column Studio Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 xl:grid-cols-[var(--cv-rail)_minmax(0,1fr)_var(--cv-audit)] gap-4 items-start">
        <div className="lg:col-span-5 xl:col-span-1 space-y-4">
          <div className="bg-surface border border-rule rounded-surface p-4 space-y-4">
            <div>
              <label htmlFor="cv-template-name" className="block text-sm font-medium text-ink-2 mb-2">
                {t('cvBuilder.templateNameLabel')}
              </label>
              <input
                id="cv-template-name"
                type="text"
                value={selectedTemplate?.name || ''}
                onChange={(e) => updateTemplateField('name', e.target.value)}
                className="nc-control w-full"
                placeholder={t('cvBuilder.templateNamePlaceholder')}
              />
            </div>

            <div className="flex flex-wrap gap-1 p-1 bg-paper-2 border border-rule rounded-control text-sm">
              <button
                type="button"
                onClick={() => setActiveConfigTab('layout')}
                className={`flex-1 flex items-center justify-center gap-2 min-h-hit px-3 rounded-control font-medium transition-colors whitespace-nowrap ${
                  activeConfigTab === 'layout' ? 'bg-paper-3 text-ink border border-rule' : 'text-muted hover:text-ink'
                }`}
              >
                <Layout className="w-icon-sm h-icon-sm shrink-0" />
                <span>{t('cvBuilder.tabLayout')}</span>
              </button>
              <button
                type="button"
                onClick={() => setActiveConfigTab('blocks')}
                className={`flex-1 flex items-center justify-center gap-2 min-h-hit px-3 rounded-control font-medium transition-colors whitespace-nowrap ${
                  activeConfigTab === 'blocks' ? 'bg-paper-3 text-ink border border-rule' : 'text-muted hover:text-ink'
                }`}
              >
                <Sliders className="w-icon-sm h-icon-sm shrink-0" />
                <span>{t('cvBuilder.tabBlocks')}</span>
              </button>
              <button
                type="button"
                onClick={() => setActiveConfigTab('typography')}
                className={`flex-1 flex items-center justify-center gap-2 min-h-hit px-3 rounded-control font-medium transition-colors whitespace-nowrap ${
                  activeConfigTab === 'typography' ? 'bg-paper-3 text-ink border border-rule' : 'text-muted hover:text-ink'
                }`}
              >
                <Type className="w-icon-sm h-icon-sm shrink-0" />
                <span>{t('cvBuilder.tabTypography')}</span>
              </button>
              <button
                type="button"
                onClick={() => setActiveConfigTab('photo')}
                className={`flex-1 flex items-center justify-center gap-2 min-h-hit px-3 rounded-control font-medium transition-colors whitespace-nowrap ${
                  activeConfigTab === 'photo' ? 'bg-paper-3 text-ink border border-rule' : 'text-muted hover:text-ink'
                }`}
              >
                <User className="w-icon-sm h-icon-sm shrink-0" />
                <span>{t('cvBuilder.tabPhoto')}</span>
              </button>
            </div>

            {activeConfigTab === 'layout' && (
              <div className="space-y-3 pt-1">
                <label className="block text-sm font-medium text-ink-2">
                  {t('cvBuilder.structuralLayout')}
                </label>

                <div className="grid grid-cols-1 gap-2">
                  {[
                    {
                      id: 'classic_ats',
                      title: t('cvBuilder.layoutClassicTitle'),
                      badge: t('cvBuilder.layoutClassicBadge'),
                      badgeColor: 'text-accent bg-paper-2 border-accent',
                      desc: t('cvBuilder.layoutClassicDesc')
                    },
                    {
                      id: 'modern_split',
                      title: t('cvBuilder.layoutModernTitle'),
                      badge: t('cvBuilder.layoutModernBadge'),
                      badgeColor: 'text-ink-2 bg-paper-2 border-rule',
                      desc: t('cvBuilder.layoutModernDesc')
                    },
                    {
                      id: 'compact_executive',
                      title: t('cvBuilder.layoutCompactTitle'),
                      badge: t('cvBuilder.layoutCompactBadge'),
                      badgeColor: 'text-ink-2 bg-paper-2 border-rule',
                      desc: t('cvBuilder.layoutCompactDesc')
                    },
                    {
                      id: 'tech_minimal',
                      title: t('cvBuilder.layoutTechTitle'),
                      badge: t('cvBuilder.layoutTechBadge'),
                      badgeColor: 'text-ink-2 bg-paper-2 border-rule',
                      desc: t('cvBuilder.layoutTechDesc')
                    }
                  ].map(layoutOpt => (
                    <button
                      type="button"
                      key={layoutOpt.id}
                      onClick={() => updateTemplateField('layout', layoutOpt.id as any)}
                      className={`w-full p-3 rounded-control border text-start transition-colors ${
                        selectedTemplate?.layout === layoutOpt.id
                          ? 'border-accent bg-accent-soft'
                          : 'border-rule bg-paper-2 hover:bg-paper-2'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2 mb-1">
                        <span className="text-sm font-medium text-ink">{layoutOpt.title}</span>
                        <span className={`text-sm px-2 py-1 rounded-control border font-medium shrink-0 ${layoutOpt.badgeColor}`}>
                          {layoutOpt.badge}
                        </span>
                      </div>
                      <p className="text-sm text-ink-2">{layoutOpt.desc}</p>
                    </button>
                  ))}
                </div>

                <div className="pt-1">
                  <label className="block text-sm font-medium text-ink-2 mb-2">
                    {t('cvBuilder.spacingScale')}
                  </label>
                  <div className="grid grid-cols-3 gap-2">
                    {[
                      { id: 'compact', label: t('cvBuilder.scaleCompact') },
                      { id: 'normal', label: t('cvBuilder.scaleNormal') },
                      { id: 'spacious', label: t('cvBuilder.scaleSpacious') }
                    ].map(scale => (
                      <button
                        key={scale.id}
                        type="button"
                        onClick={() => updateTemplateField('font_size_scale', scale.id as any)}
                        className={`min-h-hit text-sm rounded-control border font-medium transition-colors ${
                          selectedTemplate?.font_size_scale === scale.id
                            ? 'border-accent bg-accent-soft text-ink'
                            : 'border-rule bg-paper-2 text-ink-2 hover:text-ink'
                        }`}
                      >
                        {scale.label}
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {activeConfigTab === 'blocks' && (
              <div className="space-y-3 pt-1">
                <div className="flex items-center justify-between gap-2">
                  <label className="text-sm font-medium text-ink-2">
                    {t('cvBuilder.blocksOrderTitle')}
                  </label>
                  <span className="text-sm text-muted">{t('cvBuilder.blocksOrderHint')}</span>
                </div>

                <div className="space-y-2">
                  {selectedTemplate?.blocks_order.map((blockKey, idx) => {
                    const blockDef = blockDefinitions[blockKey] || { label: blockKey, desc: '' };
                    const isVisible = selectedTemplate.block_visibility[blockKey] !== false;

                    return (
                      <div
                        key={blockKey}
                        className={`flex items-center justify-between p-3 rounded-control border transition-colors ${
                          isVisible
                            ? 'border-rule bg-paper-2 text-ink'
                            : 'border-rule bg-paper-2 text-muted'
                        }`}
                      >
                        <div className="flex items-center gap-2 min-w-0">
                          <button
                            type="button"
                            onClick={() => handleToggleBlock(blockKey)}
                            aria-label={isVisible ? t('cvBuilder.hideBlock') : t('cvBuilder.showBlock')}
                           title={isVisible ? t('cvBuilder.hideBlock') : t('cvBuilder.showBlock')}
                            className={`flex h-hit w-hit shrink-0 items-center justify-center rounded-control transition-colors ${
                              isVisible ? 'text-accent hover:bg-accent-soft' : 'text-muted hover:bg-paper-3'
                            }`}
                          >
                            {isVisible ? <Eye className="h-icon-sm w-icon-sm" /> : <EyeOff className="h-icon-sm w-icon-sm" />}
                          </button>
                          <div className="min-w-0">
                            <div className="text-sm font-medium truncate">{blockDef.label}</div>
                            <div className="text-sm text-muted truncate">{blockDef.desc}</div>
                          </div>
                        </div>

                        <div className="flex items-center gap-1 shrink-0">
                          <button
                            type="button"
                            onClick={() => handleMoveBlock(idx, 'up')}
                            disabled={idx === 0}
                            aria-label={t('cvBuilder.moveUp')}
                            className="flex h-hit w-hit items-center justify-center rounded-control text-ink-2 transition-colors hover:bg-paper-2 hover:text-ink disabled:text-muted"
                            title={t('cvBuilder.moveUp')}
                          >
                            <ArrowUp className="w-icon-sm h-icon-sm" />
                          </button>
                          <button
                            type="button"
                            onClick={() => handleMoveBlock(idx, 'down')}
                            disabled={idx === selectedTemplate.blocks_order.length - 1}
                            aria-label={t('cvBuilder.moveDown')}
                            className="flex h-hit w-hit items-center justify-center rounded-control text-ink-2 transition-colors hover:bg-paper-2 hover:text-ink disabled:text-muted"
                            title={t('cvBuilder.moveDown')}
                          >
                            <ArrowDown className="w-icon-sm h-icon-sm" />
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}

            {activeConfigTab === 'typography' && (
              <div className="space-y-4 pt-1">
                <div>
                  <div className="flex items-center justify-between mb-2">
                    <label htmlFor="cv-accent-color" className="text-sm font-medium text-ink-2">
                      {t('cvBuilder.accentColorLabel')}
                    </label>
                    <div className="flex items-center gap-2">
                      <input
                        id="cv-accent-color"
                        type="color"
                        value={selectedTemplate?.accent_color || '#9a4c95'}
                        onChange={(e) => updateTemplateField('accent_color', e.target.value)}
                        className="w-icon-lg h-icon-lg rounded-control cursor-pointer border border-rule bg-transparent"
                        title={t('cvBuilder.freeColorPicker')}
                      />
                      <input
                        id="cv-accent-hex"
                        aria-label={t('cvBuilder.accentColorLabel')}
                        type="text"
                        value={selectedTemplate?.accent_color || ''}
                        onChange={(e) => updateTemplateField('accent_color', e.target.value)}
                        className="nc-control num w-24 text-center"
                        placeholder="#9a4c95"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-3 gap-2">
                    {presetColors.map(preset => (
                      <button
                        key={preset.hex}
                        type="button"
                        onClick={() => updateTemplateField('accent_color', preset.hex)}
                        title={preset.fullName}
                        className={`flex items-center gap-2 p-2 rounded-control border text-start text-sm transition-colors ${
                          selectedTemplate?.accent_color?.toLowerCase() === preset.hex.toLowerCase()
                            ? 'border-accent bg-accent-soft font-medium text-ink'
                            : 'border-rule bg-paper-2 hover:bg-paper-3 text-ink-2'
                        }`}
                      >
                        <span className="w-3 h-3 rounded-full shrink-0 border border-rule" style={{ backgroundColor: preset.hex }} />
                        <span className="truncate">{preset.name}</span>
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <label htmlFor="cv-body-font" className="nc-label">
                    {t('cvBuilder.bodyFontLabel')}
                  </label>
                  <select
                    id="cv-body-font"
                    value={selectedTemplate?.font_family || 'Inter'}
                    onChange={(e) => {
                      updateTemplateField('font_family', e.target.value);
                      setCustomFontInput(e.target.value);
                    }}
                    className="nc-control mb-2 w-full"
                  >
                    {popularGoogleFonts.map(f => (
                      <option key={f.name} value={f.name} className="bg-surface">
                        {f.name} ({f.category})
                      </option>
                    ))}
                  </select>

                  <div className="space-y-2">
                    <label htmlFor="cv-custom-font" className="block text-sm text-muted">
                      {t('cvBuilder.customFontHint')}
                    </label>
                    <div className="flex gap-2">
                      <input
                        id="cv-custom-font"
                        type="text"
                        value={customFontInput}
                        onChange={(e) => setCustomFontInput(e.target.value)}
                        placeholder="Ex: Sora, Lexend"
                        className="nc-control min-w-0 flex-1"
                      />
                      <button
                        type="button"
                        onClick={() => {
                          if (customFontInput.trim()) {
                            updateTemplateField('font_family', customFontInput.trim());
                          }
                        }}
                        className="min-h-hit px-3 bg-paper-3 hover:bg-rule text-sm rounded-control text-ink font-medium transition-colors"
                      >
                        {t('cvBuilder.applyFont')}
                      </button>
                    </div>
                  </div>
                </div>

                <div>
                  <label htmlFor="cv-heading-font" className="nc-label">
                    {t('cvBuilder.headingFontLabel')}
                  </label>
                  <select
                    id="cv-heading-font"
                    value={selectedTemplate?.font_heading || selectedTemplate?.font_family || 'Inter'}
                    onChange={(e) => updateTemplateField('font_heading', e.target.value)}
                    className="nc-control w-full"
                  >
                    <option value="">{t('cvBuilder.sameAsBodyFont')}</option>
                    {popularGoogleFonts.map(f => (
                      <option key={f.name} value={f.name} className="bg-surface">
                        {f.name}
                      </option>
                    ))}
                  </select>
                </div>
              </div>
            )}

            {activeConfigTab === 'photo' && (
              <CVPhotoSettings template={selectedTemplate} onFieldChange={updateTemplateField} onPhotoFile={processPhotoFile} />
            )}
          </div>
        </div>

        {/* COLUMN 2: FULL A4 LIVE PREVIEW */}
        <div className="lg:col-span-7 xl:col-span-1">
          <div className="bg-surface border border-rule rounded-surface flex flex-col h-[var(--cv-preview-h)] lg:h-[calc(100dvh-var(--cv-preview-offset))] lg:min-h-[var(--cv-preview-min)] lg:max-h-[var(--cv-preview-max)]">
            <CVPreviewToolbar
              hasPreview={Boolean(previewHtml)}
              loadingPreview={loadingPreview}
              pageCount={pageCount}
              zoomMode={zoomMode}
              setZoomMode={setZoomMode}
              computedScale={computedScale}
              setManualZoom={setManualZoom}
              onReload={() => selectedTemplate && refreshPreviewAndAudit(selectedTemplate)}
            />

            <div
              ref={previewStageRef}
              className="flex-1 overflow-auto bg-paper-2 p-4 rounded-b-surface flex justify-center items-start"
            >
              {loadingPreview ? (
                <div className="flex items-center justify-center h-full text-muted text-sm gap-2">
                  <RefreshCw className="h-icon-sm w-icon-sm motion-safe:animate-spin text-accent" />
                  <span>{t('cvBuilder.compilingPreview')}</span>
                </div>
              ) : previewHtml ? (
                <div
                  style={{
                    width: `${Math.round(A4_WIDTH_PX * computedScale)}px`,
                    height: `${Math.round(docHeight * computedScale)}px`,
                  }}
                  className="relative shrink-0 mx-auto"
                >
                  <div
                    style={{
                      width: `${A4_WIDTH_PX}px`,
                      height: `${docHeight}px`,
                      transform: `scale(${computedScale})`,
                      transformOrigin: 'top left',
                    }}
                    className="relative bg-surface rounded-control border border-rule overflow-hidden"
                  >
                    <iframe
                      ref={iframeRef}
                      title="CV Preview"
                      srcDoc={previewHtml}
                      onLoad={() => {
                        measureIframeHeight();
                        setTimeout(measureIframeHeight, 350);
                      }}
                      style={{ width: `${A4_WIDTH_PX}px`, height: `${docHeight}px` }}
                      className="border-0 block"
                      sandbox="allow-same-origin"
                    />

                    {Array.from({ length: Math.max(0, pageCount - 1) }).map((_, idx) => (
                      <div
                        key={idx}
                        style={{ top: `${(idx + 1) * A4_HEIGHT_PX}px` }}
                        className="pointer-events-none absolute inset-x-0 border-t border-dashed border-rule flex justify-end pr-3"
                      >
                        <span className="-mt-3 bg-paper-3 text-ink border border-rule text-sm num px-2 py-1 rounded-control">
                          A4 {idx + 2}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              ) : (
                <div className="flex items-center justify-center h-full text-muted text-sm">
                  {t('cvBuilder.noPreviewData')}
                </div>
              )}
            </div>
          </div>
        </div>

        {/* COLUMN 3: REAL-TIME ATS AUDIT & CRAFT TIPS */}
        <CVAuditPanel auditResult={auditResult} loadingAudit={loadingAudit} />
      </div>

      {/* Create Template Modal */}
      {showCreateModal && (
        <CVCreateTemplateModal
          name={newTemplateName}
          onNameChange={setNewTemplateName}
          onClose={() => setShowCreateModal(false)}
          onSubmit={handleCreateNewTemplate}
        />
      )}
    </div>
  );
};
