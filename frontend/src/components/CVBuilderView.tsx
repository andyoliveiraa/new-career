import React, { useState, useEffect, useCallback, useRef } from 'react';
import type { CVTemplate, ATSAuditResult } from '../types';
import { api } from '../api';
import { useToast } from '../context/ToastContext';
import { useLanguage } from '../context/LanguageContext';
import { trackEvent } from '../firebase';
import {
  Palette, Layout, AlertTriangle, Eye, EyeOff,
  ArrowUp, ArrowDown, RefreshCw, Save, Trash2,
  Copy, Star, HelpCircle, User, Type, CheckCircle2,
  AlertCircle, ChevronDown, ChevronUp, Sliders, X,
  ZoomIn, ZoomOut, Maximize2, MoveHorizontal, Lightbulb, Upload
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
  const [showTipsAccordion, setShowTipsAccordion] = useState(false);
  const [showStrengthsAccordion, setShowStrengthsAccordion] = useState(false);
  const [customFontInput, setCustomFontInput] = useState('');
  const [saveSuccessMsg, setSaveSuccessMsg] = useState('');

  // A4 Preview scaling state
  const previewStageRef = useRef<HTMLDivElement>(null);
  const iframeRef = useRef<HTMLIFrameElement>(null);
  const photoInputRef = useRef<HTMLInputElement>(null);
  const [isDraggingPhoto, setIsDraggingPhoto] = useState(false);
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
      <div className="flex items-center justify-center min-h-[500px]">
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
            <Palette className="h-icon-sm w-icon-sm text-accent shrink-0" aria-hidden="true" />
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
              className="bg-transparent text-sm font-medium text-ink focus:outline-none cursor-pointer max-w-[220px] truncate"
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
            className="h-control px-3 text-sm font-medium bg-paper-2 hover:bg-paper-3 text-ink border border-rule rounded-control transition-colors whitespace-nowrap"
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
              className="h-control flex items-center gap-2 px-3 text-sm font-medium text-ink-2 hover:bg-paper-2 rounded-control border border-rule-strong transition-colors whitespace-nowrap"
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
            className="h-control flex items-center gap-2 px-4 bg-accent hover:bg-accent-deep active:bg-accent-deep text-accent-ink rounded-control text-sm font-medium transition-colors disabled:opacity-50 whitespace-nowrap"
          >
            <Save className="w-icon-sm h-icon-sm" />
            {saving ? t('common.saving') : t('common.save')}
          </button>
        </div>
      </div>

      {saveSuccessMsg && (
        <div className="bg-paper-2 border border-accent text-accent text-sm px-4 py-3 rounded-surface flex items-center gap-2">
          <CheckCircle2 className="h-icon-sm w-icon-sm shrink-0" />
          <span>{saveSuccessMsg}</span>
        </div>
      )}

      {/* Main 3-Column Studio Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 xl:grid-cols-[336px_minmax(0,1fr)_344px] gap-4 items-start">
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
                className="w-full h-control bg-paper-2 border border-rule rounded-control px-3 text-sm text-ink focus:outline-none focus:border-accent"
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
                      <p className="text-sm text-ink-2 leading-relaxed">{layoutOpt.desc}</p>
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
                            ? 'border-accent bg-accent-soft text-accent'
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
                            : 'border-rule bg-paper-2 text-muted opacity-60'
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
                        className="w-24 min-h-hit text-sm num bg-paper-2 border border-rule rounded-control px-2 text-ink text-center"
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
                    className="w-full h-control bg-paper-2 border border-rule rounded-control px-3 text-sm text-ink focus:outline-none focus:border-accent mb-2"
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
                        className="flex-1 min-h-hit bg-paper-2 border border-rule rounded-control px-3 text-sm text-ink focus:outline-none focus:border-accent"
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
                    className="w-full h-control bg-paper-2 border border-rule rounded-control px-3 text-sm text-ink focus:outline-none focus:border-accent"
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
              <div className="space-y-4 pt-1">
                <div className="flex items-center justify-between p-3 rounded-control bg-paper-2 border border-rule">
                  <div>
                    <label htmlFor="cv-include-photo" className="block text-sm font-medium text-ink">{t('cvBuilder.includePhotoTitle')}</label>
                    <span className="text-sm text-muted">
                      {selectedTemplate?.has_photo ? t('cvBuilder.photoEnabledDesc') : t('cvBuilder.photoDisabledDesc')}
                    </span>
                  </div>
                  <input
                    id="cv-include-photo"
                    type="checkbox"
                    checked={selectedTemplate?.has_photo || false}
                    onChange={(e) => updateTemplateField('has_photo', e.target.checked)}
                    className="h-icon-sm w-icon-sm rounded-control text-accent cursor-pointer"
                  />
                </div>

                {selectedTemplate?.has_photo && (
                  <div className="space-y-3">
                    <div>
                      <p id="cv-photo-upload-title" className="nc-label">
                        {t('cvBuilder.photoUploadTitle')}
                      </p>

                      <input
                        ref={photoInputRef}
                        aria-labelledby="cv-photo-upload-title"
                        type="file"
                        accept="image/png,image/jpeg,image/webp,image/gif"
                        className="hidden"
                        onChange={(e) => {
                          const file = e.target.files?.[0];
                          if (file) processPhotoFile(file);
                          e.target.value = '';
                        }}
                      />

                      {selectedTemplate.photo_url ? (
                        <div className="flex items-center gap-3 p-3 rounded-control bg-paper-2 border border-rule">
                          <img
                            src={selectedTemplate.photo_url}
                            alt={selectedTemplate.name}
                            width={56}
                            height={56}
                            className="w-16 h-16 rounded-full object-cover border border-rule shrink-0 bg-surface"
                          />
                          <div className="flex-1 min-w-0 flex flex-wrap gap-2">
                            <button
                              type="button"
                              onClick={() => photoInputRef.current?.click()}
                              className="min-h-hit px-3 rounded-control bg-paper-3 hover:bg-rule text-sm font-medium text-ink transition-colors flex items-center gap-2"
                            >
                              <Upload className="w-icon-sm h-icon-sm" />
                              {t('cvBuilder.photoChangeBtn')}
                            </button>
                            <button
                              type="button"
                              onClick={() => updateTemplateField('photo_url', '')}
                              className="min-h-hit px-3 rounded-control bg-error-soft hover:bg-error-soft border border-error text-sm font-medium text-error transition-colors flex items-center gap-2"
                            >
                              <Trash2 className="w-icon-sm h-icon-sm" />
                              {t('cvBuilder.photoRemoveBtn')}
                            </button>
                          </div>
                        </div>
                      ) : (
                        <button
                          type="button"
                          onClick={() => photoInputRef.current?.click()}
                          onDragOver={(e) => {
                            e.preventDefault();
                            setIsDraggingPhoto(true);
                          }}
                          onDragLeave={() => setIsDraggingPhoto(false)}
                          onDrop={(e) => {
                            e.preventDefault();
                            setIsDraggingPhoto(false);
                            const file = e.dataTransfer.files?.[0];
                            if (file) processPhotoFile(file);
                          }}
                          className={`w-full p-5 rounded-control border border-dashed text-center transition-colors flex flex-col items-center gap-2 ${
                            isDraggingPhoto
                              ? 'border-accent bg-accent-soft text-ink'
                              : 'border-rule bg-paper-2 hover:bg-paper-2 text-ink-2 hover:text-ink'
                          }`}
                        >
                          <div className="w-control h-control rounded-control bg-paper-3 border border-rule flex items-center justify-center text-accent">
                            <Upload className="h-icon-sm w-icon-sm" />
                          </div>
                          <span className="text-sm font-medium text-ink">
                            {t('cvBuilder.photoUploadCta')}
                          </span>
                          <span className="text-sm text-muted leading-snug">
                            {t('cvBuilder.photoDropHint')}
                          </span>
                        </button>
                      )}
                    </div>

                    <div role="note" className="p-3 rounded-control bg-paper-2 border border-rule text-ink text-sm space-y-1">
                      <div className="flex items-center gap-2 font-medium">
                        <AlertTriangle className="w-icon-sm h-icon-sm shrink-0" />
                        {t('cvBuilder.photoWarningTitle')}
                      </div>
                      <p className="text-sm text-ink-2 leading-relaxed">
                        {t('cvBuilder.photoWarningDesc')}
                      </p>
                    </div>
                  </div>
                )}
              </div>
            )}
          </div>
        </div>

        {/* COLUMN 2: FULL A4 LIVE PREVIEW */}
        <div className="lg:col-span-7 xl:col-span-1">
          <div className="bg-surface border border-rule rounded-surface flex flex-col h-[700px] lg:h-[calc(100vh-12.5rem)] lg:min-h-[680px] lg:max-h-[940px]">
            <div className="px-4 py-3 border-b border-rule flex flex-wrap items-center justify-between gap-2 shrink-0">
              <div className="flex items-center gap-2 min-w-0">
                <span className="w-2 h-2 rounded-full bg-accent shrink-0" />
                <span className="text-sm font-medium text-ink truncate">
                  {t('cvBuilder.previewTitle')}
                </span>
                {previewHtml && !loadingPreview && (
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
                  <span className="text-sm num tabular-nums text-ink-2 px-2 min-w-[40px] text-center">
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
                  onClick={() => selectedTemplate && refreshPreviewAndAudit(selectedTemplate)}
                  disabled={loadingPreview}
                  className="h-hit w-hit flex items-center justify-center rounded-control text-ink-2 hover:text-ink bg-paper-2 hover:bg-paper-3 border border-rule transition-colors"
                  title={t('cvBuilder.reloadPreview')}
                  aria-label={t('cvBuilder.reloadPreview')}
                >
                  <RefreshCw className={`w-icon-sm h-icon-sm ${loadingPreview ? 'animate-spin text-accent' : ''}`} />
                </button>
              </div>
            </div>

            <div
              ref={previewStageRef}
              className="flex-1 overflow-auto bg-paper-2 p-4 rounded-b-surface flex justify-center items-start"
            >
              {loadingPreview ? (
                <div className="flex items-center justify-center h-full text-muted text-sm gap-2">
                  <RefreshCw className="h-icon-sm w-icon-sm animate-spin text-accent" />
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
        <div className="lg:col-span-12 xl:col-span-1 space-y-4">
          <div className="bg-surface border border-rule rounded-surface p-4 space-y-4">
            <div className="flex items-center justify-between">
              <span className="text-sm font-medium text-ink-2">
                {t('cvBuilder.atsAuditTitle')}
              </span>
              
            </div>

            {loadingAudit ? (
              <div className="py-8 text-center text-sm text-muted">
                <RefreshCw className="h-icon-md w-icon-md animate-spin mx-auto mb-2 text-accent" />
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
                    <span className="text-sm font-normal opacity-75">/100</span>
                  </div>

                  <div className="min-w-0">
                    <div className="text-sm font-bold text-ink">
                      {auditResult.score >= 85
                        ? t('cvBuilder.atsExcellent')
                        : auditResult.score >= 70
                        ? t('cvBuilder.atsGood')
                        : t('cvBuilder.atsNeedsWork')}
                    </div>
                    <div className="text-sm text-muted leading-snug mt-1">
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
                      <p className="text-sm text-muted ps-5 leading-relaxed">{item.message}</p>
                    </div>
                  ))}
                </div>

                {auditResult.actionable_tips && auditResult.actionable_tips.length > 0 && (
                  <div className="p-3 rounded-control bg-paper-2 border border-rule space-y-2">
                    <span className="text-sm font-medium text-ink flex items-center gap-2">
                      <Lightbulb className="w-icon-sm h-icon-sm shrink-0 text-accent" />
                      {t('cvBuilder.actionableTipsTitle')}
                    </span>
                    <ul className="text-sm text-ink-2 space-y-1 list-disc ps-4 leading-relaxed">
                      {auditResult.actionable_tips.map((tip, idx) => (
                        <li key={idx}>{tip}</li>
                      ))}
                    </ul>
                  </div>
                )}

                {auditResult.warnings.length > 0 && (
                  <div className="p-3 rounded-control bg-paper-2 border border-rule-strong space-y-2">
                    <span className="text-sm font-medium text-ink-2 block">{t('cvBuilder.warningsTitle')}</span>
                    <ul className="text-sm text-ink-2 space-y-1 list-disc ps-4 leading-relaxed">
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
                      <ul className="text-sm text-ink-2 space-y-1 list-disc ps-4 mt-2 pt-2 border-t border-accent leading-relaxed">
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
                  <p className="text-sm text-muted leading-relaxed">
                    {t('cvBuilder.tipXyzDesc')}
                  </p>
                </div>

                <div className="p-3 rounded-control bg-paper-2 border border-rule space-y-1">
                  <div className="font-medium text-ink">{t('cvBuilder.tipSixSecTitle')}</div>
                  <p className="text-sm text-muted leading-relaxed">
                    {t('cvBuilder.tipSixSecDesc')}
                  </p>
                </div>

                <div className="p-3 rounded-control bg-paper-2 border border-rule space-y-1">
                  <div className="font-medium text-ink">{t('cvBuilder.tipPhotoTitle')}</div>
                  <p className="text-sm text-muted leading-relaxed">
                    {t('cvBuilder.tipPhotoDesc')}
                  </p>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Create Template Modal */}
      {showCreateModal && (
        <div className="fixed inset-0 z-modal flex items-center justify-center p-4 bg-scrim">
          <div role="dialog" aria-modal="true" aria-labelledby="cv-new-template-title" className="bg-surface border border-rule rounded-surface w-full max-w-sm p-6 space-y-4">
            <div className="flex items-center justify-between border-b border-rule pb-3">
              <h2 id="cv-new-template-title" className="text-lg">{t('cvBuilder.newModalTitle')}</h2>
              <button
                type="button"
                onClick={() => setShowCreateModal(false)}
                aria-label={t('common.close')}
                className="h-hit w-hit flex items-center justify-center text-muted hover:text-ink rounded-control transition-colors"
              >
                <X className="h-icon-sm w-icon-sm" strokeWidth={2} aria-hidden="true" />
              </button>
            </div>
            <form onSubmit={handleCreateNewTemplate} className="space-y-4">
              <div>
                <label htmlFor="cv-new-template-name" className="nc-label">{t('cvBuilder.templateNameLabel')}</label>
                <input
                  id="cv-new-template-name"
                  type="text"
                  required
                  value={newTemplateName}
                  onChange={(e) => setNewTemplateName(e.target.value)}
                  className="nc-control w-full"
                />
              </div>
              <div className="flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setShowCreateModal(false)}
                  className="nc-btn"
                >
                  {t('common.cancel')}
                </button>
                <button
                  type="submit"
                  className="nc-btn nc-btn--primary"
                >
                  {t('cvBuilder.createTemplateBtn')}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
