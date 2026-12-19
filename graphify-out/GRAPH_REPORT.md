# Graph Report - new-career  (2026-12-19)

## Corpus Check
- 149 files · ~140,640 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 18 file(s) not represented in the graph (top: (none) 12, .example 2, .bat 2)

## Summary
- 1400 nodes · 3272 edges · 63 communities (51 shown, 12 thin omitted)
- Extraction: 98% EXTRACTED · 2% INFERRED · 0% AMBIGUOUS · INFERRED: 77 edges (avg confidence: 0.92)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `a192eb52`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- api/auth.py
- test_improvements.py
- test_security_hardening.py
- ref_lucide_react
- FirebaseManager
- trackEvent
- Scene3FeatureShowcase.tsx
- AITailorService
- CVParserService
- cv_templates.py
- test_improvements.py
- story.mjs
- typing
- .check_liveness
- src/types.ts
- test_cookie_session.py
- NetEmpregosScraper
- os
- migrate_to_firebase.py
- CVBuilderView.tsx
- useLanguage
- with
- netempregos.py
- promo-video/package.json
- scrapers.py
- i18n/index.ts
- compilerOptions
- frontend
- compilerOptions
- applications.py
- frontend/package.json
- devDependencies
- EducationsEditor
- AdminDashboard.tsx
- geo_filter.py
- args
- SettingsView
- compilerOptions
- record_first_party_event
- json
- devDependencies
- JobsView.tsx
- web
- backend
- healthcheck
- main.tsx
- scripts
- GoogleJobsScraper
- services
- .oxlintrc.json
- interface
- environment
- scripts
- Settings
- csrf_guard
- EmailService
- frontend/tsconfig.json
- deploy.sh

## God Nodes (most connected - your core abstractions)
1. `useLanguage()` - 53 edges
2. `trackEvent()` - 42 edges
3. `FirebaseManager` - 40 edges
4. `AppContent()` - 31 edges
5. `CVParserService` - 25 edges
6. `NetEmpregosScraper` - 21 edges
7. `AITailorService` - 21 edges
8. `EducationsEditor()` - 18 edges
9. `compilerOptions` - 18 edges
10. `SettingsView()` - 17 edges

## Surprising Connections (you probably didn't know these)
- `test_zip_slip_commonpath_protection()` --uses--> `CareerOpsImporter`  [INFERRED]
  backend/tests/test_improvements.py → backend/app/services/career_ops_importer.py
- `LivenessService` --uses--> `UnsafeURLError`  [INFERRED]
  backend/app/services/liveness.py → backend/app/url_safety.py
- `CVPhotoSettingsProps` --references--> `CVTemplate`  [EXTRACTED]
  frontend/src/components/CVPhotoSettings.tsx → frontend/src/types.ts
- `test_api_key()` --uses--> `KeyTesterService`  [INFERRED]
  backend/app/api/settings.py → backend/app/services/key_tester.py
- `test_discord_webhook()` --uses--> `DiscordNotificationService`  [INFERRED]
  backend/app/api/settings.py → backend/app/services/discord_notifier.py

## Import Cycles
- None detected.

## Communities (63 total, 12 thin omitted)

### Community 0 - "api/auth.py"
Cohesion: 0.06
Nodes (44): admin_list_users(), admin_login(), admin_logout(), admin_metrics(), admin_session(), AdminLoginRequest, AdminLoginResponse, _require_admin() (+36 more)

### Community 1 - "test_improvements.py"
Cohesion: 0.10
Nodes (29): init_db(), encrypt_secret(), test_auth_protection(), test_health_check(), _build_minimal_pdf(), clean_test_env(), _pdf_text_cmd(), test_auth_and_multi_tenant_isolation() (+21 more)

### Community 2 - "test_security_hardening.py"
Cohesion: 0.06
Nodes (22): KeyTesterService, _guard_route(), _render_url_allowed(), host_matches(), _ip_is_public(), _resolve(), safe_get(), UnsafeURLError (+14 more)

### Community 3 - "ref_lucide_react"
Cohesion: 0.13
Nodes (15): LanguageSelector(), LanguageSelectorProps, LoginView(), LoginViewProps, STAGES, Navbar(), NavbarProps, RegisterView() (+7 more)

### Community 5 - "trackEvent"
Cohesion: 0.06
Nodes (46): AIStudioModal, App(), AppContent(), handleCheckLiveness(), handleCheckLivenessBatch(), handleCreateManualJob(), handleDeleteJob(), handleExportJobs() (+38 more)

### Community 6 - "Scene3FeatureShowcase.tsx"
Cohesion: 0.12
Nodes (33): AnimatedCursor(), AnimatedCursorProps, BrowserFrame(), BrowserFrameProps, LangCode, NAV_TRANSLATIONS, NavTabId, VIDEO_COPY (+25 more)

### Community 7 - "AITailorService"
Cohesion: 0.09
Nodes (27): analyze_job(), _ensure_job_description(), generate_cover_letter(), generate_interview_prep(), tailor_cv(), get_profile(), _to_profile_response(), update_profile() (+19 more)

### Community 8 - "CVParserService"
Cohesion: 0.09
Nodes (6): _clean_pdf_text(), _collapse_spaced_letters(), CVParserService, _flush_word(), _make_edu(), _dehyphenate_lines()

### Community 9 - "cv_templates.py"
Cohesion: 0.12
Nodes (21): audit_cv_template(), create_template(), delete_template(), get_template(), list_templates(), preview_cv_template(), update_template(), ATSAuditCheckItem (+13 more)

### Community 10 - "test_improvements.py"
Cohesion: 0.20
Nodes (14): get_settings(), test_api_key(), test_discord_webhook(), _to_settings_response(), update_settings(), TestKeyRequest, TestKeyResponse, TestWebhookRequest (+6 more)

### Community 11 - "story.mjs"
Cohesion: 0.05
Nodes (26): args, chrome, positionals, args, chrome, file, frame, frames (+18 more)

### Community 12 - "typing"
Cohesion: 0.13
Nodes (4): download_pdf(), health_check(), lifespan(), safe_join_within()

### Community 13 - ".check_liveness"
Cohesion: 0.09
Nodes (20): check_job_liveness(), check_liveness_batch(), _check_one(), create_manual_job(), delete_job(), export_jobs(), get_job(), list_jobs() (+12 more)

### Community 14 - "src/types.ts"
Cohesion: 0.11
Nodes (30): api, apiFetch(), authHeaders(), ScraperView(), handleStartScan(), loadHistory(), ScraperViewProps, KeyCardConfig (+22 more)

### Community 15 - "test_cookie_session.py"
Cohesion: 0.12
Nodes (13): _get_client(), SlidingWindowLimiter, _warn_fallback(), clean_store(), _client(), _register(), test_admin_cookie_session_flow(), test_cookie_only_session_reads_me() (+5 more)

### Community 16 - "NetEmpregosScraper"
Cohesion: 0.14
Nodes (10): ATSPortalsScraper, NetEmpregosScraper, _normalize_text(), _slugify_location(), get_nearby_cities(), test_ats_portals_scraper(), test_get_nearby_cities_within_km_radius(), test_netempregos_html_pagination_respects_max_pages() (+2 more)

### Community 17 - "os"
Cohesion: 0.09
Nodes (14): decode_access_token(), extract_token(), get_current_user(), hash_password(), clean_store_admin(), test_admin_login_valid_credentials(), test_admin_login_wrong_email(), test_admin_login_wrong_password() (+6 more)

### Community 18 - "migrate_to_firebase.py"
Cohesion: 0.10
Nodes (8): Application, Job, Profile, ScanHistory, main(), run_import(), migrate_data(), CareerOpsImporter

### Community 19 - "CVBuilderView.tsx"
Cohesion: 0.13
Nodes (17): CVBuilderView, CVAuditPanel(), CVAuditPanelProps, CVBuilderView(), handleCreateNewTemplate(), handleDeleteTemplate(), handleDuplicateTemplate(), handleMoveBlock() (+9 more)

### Community 20 - "useLanguage"
Cohesion: 0.07
Nodes (28): OnboardingWizard, ConfirmDeleteButton(), ConfirmDeleteButtonProps, CVPhotoSettings(), CVPhotoSettingsProps, ExperiencesEditor(), ExperiencesEditorProps, fieldId() (+20 more)

### Community 21 - "with"
Cohesion: 0.09
Nodes (25): runs-on, steps, run, APP_ENV, JWT_SECRET, defaults, runs-on, steps (+17 more)

### Community 22 - "netempregos.py"
Cohesion: 0.13
Nodes (3): BaseScraper, JobSpyScraper, _title_from_slug()

### Community 23 - "promo-video/package.json"
Cohesion: 0.12
Nodes (20): lucide-react@^1.77.0, react-dom@^19.3.1, lucide-react, react-dom, dependencies, lucide-react@^0.475.0, react@^19.0.0, react-dom@^19.0.0 (+12 more)

### Community 24 - "scrapers.py"
Cohesion: 0.15
Nodes (8): _append_scan_log(), get_scan_history(), get_scan_status(), run_scan_task(), ScanRequest, trigger_scan(), DiscordNotificationService, test_discord_url_validation()

### Community 25 - "i18n/index.ts"
Cohesion: 0.11
Nodes (23): LanguageContext, LanguageContextType, LanguageProvider(), isLanguageLoaded(), LOADED, LOADERS, loadLanguage(), NestedKeys (+15 more)

### Community 26 - "compilerOptions"
Cohesion: 0.10
Nodes (19): compilerOptions, allowArbitraryExtensions, allowImportingTsExtensions, erasableSyntaxOnly, jsx, lib, module, moduleDetection (+11 more)

### Community 27 - "frontend"
Cohesion: 0.12
Nodes (16): command, environment, volumes, VITE_PROXY_TARGET, VITE_USE_POLLING, WATCHFILES_FORCE_POLLING, command, depends_on (+8 more)

### Community 28 - "compilerOptions"
Cohesion: 0.12
Nodes (16): compilerOptions, allowImportingTsExtensions, erasableSyntaxOnly, lib, module, moduleDetection, noEmit, noFallthroughCasesInSwitch (+8 more)

### Community 29 - "applications.py"
Cohesion: 0.14
Nodes (8): get_application_stats(), mark_applied(), _to_application_response(), update_application(), ApplicationResponse, ApplicationUpdate, decrypt_secret(), _get_fernet()

### Community 30 - "frontend/package.json"
Cohesion: 0.17
Nodes (15): dependencies, clsx@^2.1.1, firebase@^13.4.0, postcss@^8.5.33, react@^19.3.1, tailwind-merge@^3.7.1, postcss, react (+7 more)

### Community 31 - "devDependencies"
Cohesion: 0.13
Nodes (15): devDependencies, oxlint@^1.90.0, @types/node@^24.19.2, @types/react-dom@^19.3.0, typescript@~7.0.2, vite@^8.3.6, @vitejs/plugin-react@^6.1.2, @types/react-dom (+7 more)

### Community 32 - "EducationsEditor"
Cohesion: 0.26
Nodes (13): EducationsEditor(), addEducation(), saveEdit(), startEdit(), toggleEditInProgress(), toggleNewInProgress(), EducationsEditorProps, extractStartYear() (+5 more)

### Community 34 - "AdminDashboard.tsx"
Cohesion: 0.18
Nodes (11): AdminApp(), ADMIN_FETCH_INIT, AdminDashboard(), AdminDashboardProps, AdminUser, fmtDate(), fmtRelative(), isUserOnline() (+3 more)

### Community 35 - "geo_filter.py"
Cohesion: 0.31
Nodes (4): calculate_job_distance(), get_city_coordinates(), haversine_distance(), _strip_accents()

### Community 36 - "args"
Cohesion: 0.15
Nodes (13): VITE_API_URL, VITE_FIREBASE_API_KEY, VITE_FIREBASE_APP_ID, VITE_FIREBASE_AUTH_DOMAIN, VITE_FIREBASE_MEASUREMENT_ID, VITE_FIREBASE_MESSAGING_SENDER_ID, VITE_FIREBASE_PROJECT_ID, VITE_FIREBASE_STORAGE_BUCKET (+5 more)

### Community 37 - "SettingsView"
Cohesion: 0.17
Nodes (4): SettingsView(), handleSaveSettings(), handleTestAllKeys(), handleTestKey()

### Community 38 - "compilerOptions"
Cohesion: 0.15
Nodes (12): compilerOptions, esModuleInterop, forceConsistentCasingInFileNames, jsx, module, moduleResolution, noEmit, skipLibCheck (+4 more)

### Community 39 - "record_first_party_event"
Cohesion: 0.18
Nodes (4): ClientAnalyticsEvent, get_first_party_summary(), record_first_party_event(), user_heartbeat()

### Community 40 - "json"
Cohesion: 0.22
Nodes (6): reset_all(), reset_all_data(), _commit_batches(), sync_to_cloud(), _cleanup_test_dir(), _reset_rate_limits()

### Community 41 - "devDependencies"
Cohesion: 0.17
Nodes (12): autoprefixer@^10.7.0, tailwindcss@^3.4.17, @types/react@^19.3.0, autoprefixer, tailwindcss, @types/react, devDependencies, autoprefixer@^10.4.20 (+4 more)

### Community 42 - "JobsView.tsx"
Cohesion: 0.15
Nodes (12): JobsView, AIStudioModalProps, DashboardView(), DashboardViewProps, JobsView(), JobsViewProps, StatusGlyph(), StatusGlyphProps (+4 more)

### Community 43 - "web"
Cohesion: 0.18
Nodes (11): condition, backend, SITE_ADDRESS, web, depends_on, environment, image, ports (+3 more)

### Community 44 - "backend"
Cohesion: 0.18
Nodes (11): depends_on, env_file, image, ports, restart, volumes, redis, path (+3 more)

### Community 45 - "healthcheck"
Cohesion: 0.22
Nodes (9): interval, retries, test, timeout, command, healthcheck, image, restart (+1 more)

### Community 46 - "main.tsx"
Cohesion: 0.19
Nodes (6): SessionState, AdminLogin(), AdminLoginProps, isAdmin, isApp, Root

### Community 47 - "scripts"
Cohesion: 0.25
Nodes (8): scripts, build, render:horizontal, render:horizontal:pt, render:vertical, render:vertical:pt, start, typecheck

### Community 49 - "services"
Cohesion: 0.33
Nodes (5): name, services, volumes, caddy_config, caddy_data

### Community 50 - ".oxlintrc.json"
Cohesion: 0.33
Nodes (5): plugins, rules, react/only-export-components, react/rules-of-hooks, $schema

### Community 51 - "interface"
Cohesion: 0.40
Nodes (4): interface, default_prompt, display_name, short_description

### Community 52 - "environment"
Cohesion: 0.40
Nodes (5): environment, DATABASE_URL, FIREBASE_CREDENTIALS_PATH, REDIS_URL, STORAGE_DIR

### Community 53 - "scripts"
Cohesion: 0.40
Nodes (5): scripts, build, dev, lint, preview

## Knowledge Gaps
- **12 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `FirebaseManager` connect `FirebaseManager` to `typing`?**
  _High betweenness centrality (0.046) - this node is a cross-community bridge._
- **Should `api/auth.py` be split into smaller, more focused modules?**
  _Cohesion score 0.06493506493506493 - nodes in this community are weakly interconnected._
- **Why does `CVParserService` connect `CVParserService` to `api/auth.py`, `test_improvements.py`, `AITailorService`, `cv_parser.py`?**
  _High betweenness centrality (0.031) - this node is a cross-community bridge._
- **Should `test_improvements.py` be split into smaller, more focused modules?**
  _Cohesion score 0.10077519379844961 - nodes in this community are weakly interconnected._
- **Why does `NetEmpregosScraper` connect `NetEmpregosScraper` to `test_security_hardening.py`, `AITailorService`, `typing`, `.check_liveness`, `netempregos.py`, `scrapers.py`?**
  _High betweenness centrality (0.022) - this node is a cross-community bridge._
- **Should `test_security_hardening.py` be split into smaller, more focused modules?**
  _Cohesion score 0.05536723163841808 - nodes in this community are weakly interconnected._
- **Should `ref_lucide_react` be split into smaller, more focused modules?**
  _Cohesion score 0.13105413105413105 - nodes in this community are weakly interconnected._