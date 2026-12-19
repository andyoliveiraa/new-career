# Graph Report - new-career  (2026-12-19)

## Corpus Check
- cluster-only mode — file stats not available

## Summary
- 1378 nodes · 3211 edges · 63 communities (51 shown, 12 thin omitted)
- Extraction: 98% EXTRACTED · 2% INFERRED · 0% AMBIGUOUS · INFERRED: 80 edges (avg confidence: 0.92)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `61c35bc9`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- Community 0
- Community 1
- Community 2
- Community 3
- Community 4
- Community 5
- Community 6
- Community 7
- Community 8
- Community 9
- Community 10
- Community 11
- Community 12
- Community 13
- Community 14
- Community 15
- Community 16
- Community 17
- Community 18
- Community 19
- Community 20
- Community 21
- Community 22
- Community 23
- Community 24
- Community 25
- Community 26
- Community 27
- Community 28
- Community 29
- Community 30
- Community 31
- Community 32
- Community 34
- Community 35
- Community 36
- Community 37
- Community 38
- Community 39
- Community 40
- Community 41
- Community 42
- Community 43
- Community 44
- Community 45
- Community 46
- Community 47
- Community 48
- Community 49
- Community 50
- Community 51
- Community 52
- Community 53
- Community 54
- Community 55
- Community 56
- Community 58
- Community 59

## God Nodes (most connected - your core abstractions)
1. `useLanguage()` - 51 edges
2. `trackEvent()` - 42 edges
3. `FirebaseManager` - 38 edges
4. `AppContent()` - 29 edges
5. `CVParserService` - 26 edges
6. `NetEmpregosScraper` - 21 edges
7. `AITailorService` - 21 edges
8. `EducationsEditor()` - 18 edges
9. `compilerOptions` - 18 edges
10. `SettingsView()` - 17 edges

## Surprising Connections (you probably didn't know these)
- `run_import()` --uses--> `CareerOpsImporter`  [INFERRED]
  backend/app/scripts/import_career_ops.py → backend/app/services/career_ops_importer.py
- `test_zip_slip_commonpath_protection()` --uses--> `CareerOpsImporter`  [INFERRED]
  backend/tests/test_improvements.py → backend/app/services/career_ops_importer.py
- `LivenessService` --uses--> `UnsafeURLError`  [INFERRED]
  backend/app/services/liveness.py → backend/app/url_safety.py
- `test_api_key()` --uses--> `KeyTesterService`  [INFERRED]
  backend/app/api/settings.py → backend/app/services/key_tester.py
- `update_application()` --uses--> `DiscordNotificationService`  [INFERRED]
  backend/app/api/applications.py → backend/app/services/discord_notifier.py

## Import Cycles
- None detected.

## Communities (63 total, 12 thin omitted)

### Community 0 - "Community 0"
Cohesion: 0.05
Nodes (37): admin_list_users(), admin_login(), admin_logout(), admin_metrics(), admin_session(), AdminLoginRequest, AdminLoginResponse, _require_admin() (+29 more)

### Community 1 - "Community 1"
Cohesion: 0.07
Nodes (28): init_db(), Application, Job, Profile, ScanHistory, reset_all(), main(), run_import() (+20 more)

### Community 2 - "Community 2"
Cohesion: 0.06
Nodes (22): KeyTesterService, _guard_route(), _render_url_allowed(), host_matches(), _ip_is_public(), _resolve(), safe_get(), UnsafeURLError (+14 more)

### Community 3 - "Community 3"
Cohesion: 0.07
Nodes (36): SessionState, AdminLogin(), AdminLoginProps, LanguageSelector(), LanguageSelectorProps, LegalPage, LegalView(), handleSwitchPage() (+28 more)

### Community 5 - "Community 5"
Cohesion: 0.06
Nodes (38): handleCheckLiveness(), handleCheckLivenessBatch(), handleCreateManualJob(), handleDeleteJob(), handleExportJobs(), handleMarkApplied(), handleUpdateStatus(), AIStudioModal() (+30 more)

### Community 6 - "Community 6"
Cohesion: 0.12
Nodes (33): AnimatedCursor(), AnimatedCursorProps, BrowserFrame(), BrowserFrameProps, LangCode, NAV_TRANSLATIONS, NavTabId, VIDEO_COPY (+25 more)

### Community 7 - "Community 7"
Cohesion: 0.11
Nodes (23): analyze_job(), download_pdf(), _ensure_job_description(), generate_cover_letter(), generate_interview_prep(), tailor_cv(), CoverLetterRequest, CoverLetterResponse (+15 more)

### Community 8 - "Community 8"
Cohesion: 0.09
Nodes (6): _clean_pdf_text(), _collapse_spaced_letters(), CVParserService, _flush_word(), _make_edu(), _dehyphenate_lines()

### Community 9 - "Community 9"
Cohesion: 0.11
Nodes (21): audit_cv_template(), create_template(), delete_template(), get_template(), list_templates(), preview_cv_template(), update_template(), ATSAuditCheckItem (+13 more)

### Community 10 - "Community 10"
Cohesion: 0.10
Nodes (27): get_settings(), test_api_key(), test_discord_webhook(), _to_settings_response(), update_settings(), TestKeyRequest, TestKeyResponse, TestWebhookRequest (+19 more)

### Community 11 - "Community 11"
Cohesion: 0.05
Nodes (26): args, chrome, positionals, args, chrome, file, frame, frames (+18 more)

### Community 12 - "Community 12"
Cohesion: 0.11
Nodes (6): decode_access_token(), extract_token(), get_current_user(), verify_password(), health_check(), lifespan()

### Community 13 - "Community 13"
Cohesion: 0.09
Nodes (20): check_job_liveness(), check_liveness_batch(), _check_one(), create_manual_job(), delete_job(), export_jobs(), get_job(), list_jobs() (+12 more)

### Community 14 - "Community 14"
Cohesion: 0.13
Nodes (26): api, apiFetch(), authHeaders(), AIStudioModalProps, CVPhotoSettingsProps, DashboardViewProps, ScraperViewProps, KeyCardConfig (+18 more)

### Community 15 - "Community 15"
Cohesion: 0.12
Nodes (13): _get_client(), SlidingWindowLimiter, _warn_fallback(), clean_store(), _client(), _register(), test_admin_cookie_session_flow(), test_cookie_only_session_reads_me() (+5 more)

### Community 16 - "Community 16"
Cohesion: 0.14
Nodes (10): ATSPortalsScraper, NetEmpregosScraper, _normalize_text(), _slugify_location(), _title_from_slug(), test_ats_portals_scraper(), test_get_nearby_cities_within_km_radius(), test_netempregos_html_pagination_respects_max_pages() (+2 more)

### Community 17 - "Community 17"
Cohesion: 0.10
Nodes (14): hash_password(), reset_all_data(), _commit_batches(), sync_to_cloud(), clean_store_admin(), test_admin_login_valid_credentials(), test_admin_login_wrong_email(), test_admin_login_wrong_password() (+6 more)

### Community 18 - "Community 18"
Cohesion: 0.12
Nodes (23): AIStudioModal, App(), AppContent(), CVBuilderView, JobsView, legalFromPath(), LegalPage, LegalView (+15 more)

### Community 19 - "Community 19"
Cohesion: 0.13
Nodes (17): ConfirmDeleteButton(), ConfirmDeleteButtonProps, CVAuditPanel(), CVAuditPanelProps, CVCreateTemplateModal(), CVCreateTemplateModalProps, CVPhotoSettings(), CVPreviewToolbar() (+9 more)

### Community 20 - "Community 20"
Cohesion: 0.09
Nodes (11): ExperiencesEditor(), ExperiencesEditorProps, ProfileView(), handleSave(), ProfileViewProps, SkillsTagEditor(), OnboardingResult, ProfileCertification (+3 more)

### Community 21 - "Community 21"
Cohesion: 0.09
Nodes (25): runs-on, steps, run, APP_ENV, JWT_SECRET, defaults, runs-on, steps (+17 more)

### Community 23 - "Community 23"
Cohesion: 0.12
Nodes (20): lucide-react@^1.77.0, react-dom@^19.3.1, lucide-react, react-dom, dependencies, lucide-react@^0.475.0, react@^19.0.0, react-dom@^19.0.0 (+12 more)

### Community 24 - "Community 24"
Cohesion: 0.17
Nodes (8): _append_scan_log(), get_scan_history(), get_scan_status(), run_scan_task(), ScanRequest, trigger_scan(), DiscordNotificationService, test_discord_url_validation()

### Community 25 - "Community 25"
Cohesion: 0.17
Nodes (12): LOADED, LOADERS, NestedKeys, PENDING, ar, de, en, TranslationDict (+4 more)

### Community 26 - "Community 26"
Cohesion: 0.10
Nodes (19): compilerOptions, allowArbitraryExtensions, allowImportingTsExtensions, erasableSyntaxOnly, jsx, lib, module, moduleDetection (+11 more)

### Community 27 - "Community 27"
Cohesion: 0.12
Nodes (16): command, environment, volumes, VITE_PROXY_TARGET, VITE_USE_POLLING, WATCHFILES_FORCE_POLLING, command, depends_on (+8 more)

### Community 28 - "Community 28"
Cohesion: 0.12
Nodes (16): compilerOptions, allowImportingTsExtensions, erasableSyntaxOnly, lib, module, moduleDetection, noEmit, noFallthroughCasesInSwitch (+8 more)

### Community 29 - "Community 29"
Cohesion: 0.21
Nodes (6): get_application_stats(), mark_applied(), _to_application_response(), update_application(), ApplicationResponse, ApplicationUpdate

### Community 30 - "Community 30"
Cohesion: 0.17
Nodes (15): dependencies, clsx@^2.1.1, firebase@^13.4.0, postcss@^8.5.33, react@^19.3.1, tailwind-merge@^3.7.1, postcss, react (+7 more)

### Community 31 - "Community 31"
Cohesion: 0.13
Nodes (15): devDependencies, oxlint@^1.90.0, @types/node@^24.19.2, @types/react-dom@^19.3.0, typescript@~7.0.2, vite@^8.3.6, @vitejs/plugin-react@^6.1.2, @types/react-dom (+7 more)

### Community 32 - "Community 32"
Cohesion: 0.26
Nodes (13): EducationsEditor(), addEducation(), saveEdit(), startEdit(), toggleEditInProgress(), toggleNewInProgress(), EducationsEditorProps, extractStartYear() (+5 more)

### Community 34 - "Community 34"
Cohesion: 0.18
Nodes (11): AdminApp(), ADMIN_FETCH_INIT, AdminDashboard(), AdminDashboardProps, AdminUser, fmtDate(), fmtRelative(), isUserOnline() (+3 more)

### Community 35 - "Community 35"
Cohesion: 0.27
Nodes (5): calculate_job_distance(), get_city_coordinates(), get_nearby_cities(), haversine_distance(), _strip_accents()

### Community 36 - "Community 36"
Cohesion: 0.15
Nodes (13): VITE_API_URL, VITE_FIREBASE_API_KEY, VITE_FIREBASE_APP_ID, VITE_FIREBASE_AUTH_DOMAIN, VITE_FIREBASE_MEASUREMENT_ID, VITE_FIREBASE_MESSAGING_SENDER_ID, VITE_FIREBASE_PROJECT_ID, VITE_FIREBASE_STORAGE_BUCKET (+5 more)

### Community 37 - "Community 37"
Cohesion: 0.17
Nodes (4): SettingsView(), handleSaveSettings(), handleTestAllKeys(), handleTestKey()

### Community 38 - "Community 38"
Cohesion: 0.15
Nodes (12): compilerOptions, esModuleInterop, forceConsistentCasingInFileNames, jsx, module, moduleResolution, noEmit, skipLibCheck (+4 more)

### Community 39 - "Community 39"
Cohesion: 0.18
Nodes (4): ClientAnalyticsEvent, get_first_party_summary(), record_first_party_event(), user_heartbeat()

### Community 40 - "Community 40"
Cohesion: 0.32
Nodes (6): get_profile(), _to_profile_response(), update_profile(), ProfileBase, ProfileResponse, ProfileUpdate

### Community 41 - "Community 41"
Cohesion: 0.17
Nodes (12): autoprefixer@^10.7.0, tailwindcss@^3.4.17, @types/react@^19.3.0, autoprefixer, tailwindcss, @types/react, devDependencies, autoprefixer@^10.4.20 (+4 more)

### Community 42 - "Community 42"
Cohesion: 0.21
Nodes (5): JobsView(), JobsViewProps, StatusGlyph(), StatusGlyphProps, ManualJobPayload

### Community 43 - "Community 43"
Cohesion: 0.18
Nodes (11): condition, backend, SITE_ADDRESS, web, depends_on, environment, image, ports (+3 more)

### Community 44 - "Community 44"
Cohesion: 0.18
Nodes (11): depends_on, env_file, image, ports, restart, volumes, redis, path (+3 more)

### Community 45 - "Community 45"
Cohesion: 0.22
Nodes (9): interval, retries, test, timeout, command, healthcheck, image, restart (+1 more)

### Community 46 - "Community 46"
Cohesion: 0.29
Nodes (3): isAdmin, isApp, Root

### Community 47 - "Community 47"
Cohesion: 0.25
Nodes (8): scripts, build, render:horizontal, render:horizontal:pt, render:vertical, render:vertical:pt, start, typecheck

### Community 49 - "Community 49"
Cohesion: 0.33
Nodes (5): name, services, volumes, caddy_config, caddy_data

### Community 50 - "Community 50"
Cohesion: 0.33
Nodes (5): plugins, rules, react/only-export-components, react/rules-of-hooks, $schema

### Community 51 - "Community 51"
Cohesion: 0.40
Nodes (4): interface, default_prompt, display_name, short_description

### Community 52 - "Community 52"
Cohesion: 0.40
Nodes (5): environment, DATABASE_URL, FIREBASE_CREDENTIALS_PATH, REDIS_URL, STORAGE_DIR

### Community 53 - "Community 53"
Cohesion: 0.40
Nodes (5): scripts, build, dev, lint, preview

### Community 56 - "Community 56"
Cohesion: 0.67
Nodes (3): ScraperView(), handleStartScan(), loadHistory()

## Knowledge Gaps
- **12 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `FirebaseManager` connect `Community 4` to `Community 12`?**
  _High betweenness centrality (0.028) - this node is a cross-community bridge._
- **Should `Community 0` be split into smaller, more focused modules?**
  _Cohesion score 0.053069420539300055 - nodes in this community are weakly interconnected._
- **Why does `CVParserService` connect `Community 8` to `Community 0`, `Community 1`, `Community 7`, `Community 33`?**
  _High betweenness centrality (0.025) - this node is a cross-community bridge._
- **Should `Community 1` be split into smaller, more focused modules?**
  _Cohesion score 0.0711864406779661 - nodes in this community are weakly interconnected._
- **Why does `remotion` connect `Community 6` to `Community 23`?**
  _High betweenness centrality (0.016) - this node is a cross-community bridge._
- **Should `Community 2` be split into smaller, more focused modules?**
  _Cohesion score 0.05819209039548023 - nodes in this community are weakly interconnected._
- **Should `Community 3` be split into smaller, more focused modules?**
  _Cohesion score 0.07205387205387205 - nodes in this community are weakly interconnected._