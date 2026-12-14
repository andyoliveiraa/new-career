<div align="center">

[![New Career — 30s Commercial Demo (16:9)](assets/new-career-promo-16x9.gif)](https://github.com/andyoliveiraa/new-career/raw/main/assets/new-career-promo-16x9.mp4)

**[Download / Play 1080p 60fps MP4 (EN)](https://github.com/andyoliveiraa/new-career/raw/main/assets/new-career-promo-16x9.mp4)** · **[Versão em Português (PT)](https://github.com/andyoliveiraa/new-career/raw/main/assets/new-career-promo-16x9-pt.mp4)** · **[Live Platform (career.andydias.pt)](https://career.andydias.pt)**

</div>

---

# New Career: job platform and AI career ops

[![Python](https://img.shields.io/badge/Python-3.12-blue?logo=python&logoColor=white)](https://www.python.org/)
[![FastAPI](https://img.shields.io/badge/FastAPI-0.115%2B-009688?logo=fastapi&logoColor=white)](https://fastapi.tiangolo.com/)
[![Firebase](https://img.shields.io/badge/Firebase-Firestore-FFCA28?logo=firebase&logoColor=black)](https://firebase.google.com/)
[![React](https://img.shields.io/badge/React-19-61DAFB?logo=react&logoColor=black)](https://react.dev/)
[![Vite](https://img.shields.io/badge/Vite-8-646CFF?logo=vite&logoColor=white)](https://vite.dev/)
[![Docker](https://img.shields.io/badge/Docker-Compose-2496ED?logo=docker&logoColor=white)](https://docs.docker.com/compose/)
[![License](https://img.shields.io/badge/License-MIT-green)](LICENSE)

**New Career** is a multi-user platform for job aggregation, real-time availability checks (*liveness*), ATS resume tailoring based only on verified facts, and application pipeline tracking.

It combines the asynchronous monitoring of [**V2-BOT_EMPREGO**](https://github.com/andyoliveiraa/V2-BOT_EMPREGO) with the evaluation and liveness approach of [**career-ops**](https://github.com/career-ops-hq/career-ops). The interface follows a closed design system documented in [`DESIGN.md`](DESIGN.md).

It runs locally or on a Linux VPS with Docker, with per-user data isolation and **7 interface languages**: English, Portuguese, German, Spanish, Simplified Chinese, Arabic (RTL) and Korean.

---

## Features

### 1. Accounts, sessions and languages
- **Password hashing** with salted `PBKDF2-HMAC-SHA256`.
- **HttpOnly cookie sessions** with a CSRF guard (`X-Requested-With` header on every state-changing request). No tokens are kept in browser storage.
- **Per-user isolation** in Firebase Firestore (`users/{user_id}/profile`, `jobs`, `applications`, `scan_history`, `cv_templates`, `settings`).
- **7 languages**, with English as the default on Sign in and Sign up. The preferred language is saved per user and can be changed from the navbar or Settings.
- **Separate admin area** at `/admin`, with its own HttpOnly cookie session (path `/api/admin`).

### 2. Career-Ops onboarding
Import an existing Career-Ops setup, also when the app runs on a remote server:
- **Privacy mode (file by file):**
  - `cv.md` → master CV used as the base for all tailoring.
  - `config/profile.yml` → profile, skills and verified facts.
  - `data/applications.md` → submitted applications, fit scores and notes.
  - `output.zip` → only the `output/` folder of PDFs.
- **Fast mode (full folder ZIP):** the server unpacks the archive in a sandbox with *Zip Slip* protection and indexes the files.
- **Manual mode:** start from scratch.

### 3. Job sources
- **Net-Empregos (Portugal):** dedicated scraper with categories, districts/cities, sorting, pagination and full description extraction (`iso-8859-1` decoding).
- **Career-Ops ATS portals:** public job boards on Greenhouse, Lever, Ashby and Workday.
- **Google Jobs** through SerpApi or JSearch.
- **JobSpy:** LinkedIn, Indeed, Glassdoor and ZipRecruiter.
- **No duplicates:** deterministic job hashing.
- **Distance filter:** km radius via OpenStreetMap Nominatim and the Haversine formula.

### 4. Liveness checks
- **Zero-token layer:** public ATS JSON endpoints, no AI quota and no browser.
- **HTTP layer:** detection of closing markers ("job closed", "applications closed", 404).
- Status shown as **Active**, **Expired** or **Check**, with an icon and a word, never colour alone.

### 5. CV builder and ATS audit
- **Multiple saved templates** that can be created, duplicated and set as default.
- **Block editor:** reorder or hide sections (Summary, Skills, Experience, Education, Projects, Certifications, Languages).
- **Colours and fonts:** colour picker, HEX values or presets, and any Google Fonts family with dynamic loading.
- **Optional photo** with a notice about regions where recruiters reject photos.
- **ATS score from 0 to 100**, updated as you edit: contact details, skill density, quantified bullets and layout safety, with a pass/warning checklist.

### 6. AI Studio
- **Fit audit and match score (0 to 100%)** with strengths and gaps for the role.
- **CV tailoring** limited to the verified facts in the master profile.
- **A4 PDF export** via Playwright, using the selected template.
- **Cover letter and LinkedIn note.**
- **Interview prep (STAR+R).**

### 7. Application pipeline
- Stages: *Available → Evaluated → Preparing → Applied → Interview → Offer → Rejected → Discarded*.
- Manual job by URL, batch liveness check, filters (remote, liveness, sort by fit or distance) and CSV/JSON export.

### 8. Settings and integrations
- **Encryption at rest** (`Fernet`) for API keys and webhook URLs, which are only shown masked after saving.
- **Discord webhook** for new jobs and for moves to *Interview* or *Offer*, with a test button.
- **API key tests** for Google Gemini, OpenAI, Groq, SerpApi and RapidAPI JSearch, and an automatic fallback between AI providers before the offline heuristic mode.
- **Live scan progress** via `GET /api/scrapers/scan/{scan_id}`.

### 9. Security
- SSRF guards on every outbound URL (private, loopback and metadata addresses are blocked).
- Login and admin login rate limiting, backed by Redis.
- Upload size limits, no secrets or exception text in API responses.
- Hardened HTTP headers in Caddy (HSTS, `nosniff`, `X-Frame-Options`, `Referrer-Policy`, `Permissions-Policy`, COOP).

### 10. Legal pages
- Three pages, each with its own address and in all 7 languages: **GDPR** (`/rgpd`), **Privacy and security** (`/privacy`) and **Terms of use** (`/terms`).
- Linked from Sign in, Sign up and the app footer. The browser Back button closes them, and a direct link opens the right page with or without a session.
- The terms describe what the app actually does: it is an organising tool, not a recruitment agency; AI output and ATS scores are estimates to review; API keys are the user's own and subject to each provider's terms. They were drafted from the product, not by a lawyer, so have them reviewed before relying on them legally.

---

## Design system

The interface was redesigned in December 2026. The rules live in [`DESIGN.md`](DESIGN.md) and the values in [`frontend/src/styles/tokens.css`](frontend/src/styles/tokens.css).

- **Tokens only:** colours, 4px spacing, 3 radii, one neutral overlay shadow, a named z-index scale and motion durations. `tailwind.config.js` maps every utility to these variables, so off-scale classes do not exist.
- **Light and dark mode** via `prefers-color-scheme`.
- **Type:** Schibsted Grotesk 700 for headings, Instrument Sans 400/500 for everything else, tabular figures (`.num`) for numbers and dates.
- **Icons:** one family, [lucide](https://lucide.dev/), with a single 1.5px stroke (`--stroke-icon`).
- **Shared components** in `index.css`: `nc-surface`, `nc-control`, `nc-label`, `nc-btn` (`--primary`, `--lg`), `nc-link`, `nc-alert`, `nc-spinner`.
- **Empty states with a next step:** no saved jobs offers a new search or adding a job by link; filters with no results offer to clear them; an empty dashboard points to the first search instead of showing zeros.
- **Accessibility:** visible labels on every field, 44px hit targets, `:focus-visible` rings, skip link, landmarks, `aria-pressed`/`aria-expanded` on toggles, live regions for status, and an inline two-step confirmation before deleting profile items, API keys, the Discord webhook or the CV photo.
- **Copy:** sentence case labels and plain wording in every language; no claims without a source.
- **Checks:** `sloplint` (Hallmark) and `detect_slop.py` (Unmistakable) report no blocking findings on `frontend/src`.

---

## Frontend performance

- **Code splitting:** the public app and `/admin` are separate bundles. Jobs, Search, Profile, CV builder, Settings, AI Studio, Sign up, Onboarding and the legal pages load on demand.
- **Translations on demand:** English ships in the main bundle; each other language is a separate file of about 12 kB gzip, loaded when chosen.
- **Stale chunk recovery:** if a tab opened before a deploy requests a file that no longer exists, the page reloads once.
- First visit downloads about 108 kB of gzipped JavaScript, down from 204 kB before the split.
- **Smaller components:** the CV builder is split into `CVAuditPanel`, `CVPreviewToolbar`, `CVPhotoSettings` and `CVCreateTemplateModal`, and onboarding uses `OnboardingFileSlot`. No source file is over 1,000 lines.

---

## Routing, SEO and sharing

- **App routes:** `/`, `/rgpd`, `/privacy`, `/terms` and `/admin`. Caddy serves `index.html` only for these; any other address gets `404.html` with a real **404** status, and so does a missing asset after a deploy.
- **Metadata:** title, description, canonical URL, Open Graph and `twitter:card` with a 1200×630 `og-image.png`, and Schema.org JSON-LD.
- **Crawlers:** `robots.txt` (blocks `/admin` and `/api/`), `sitemap.xml` and `llms.txt` in `frontend/public/`.

---

## Repository layout

```text
new-career/
├── .github/workflows/ci.yml          # CI: frontend build and backend pytest on every push and pull request
├── .agents/skills/                   # UI/UX, design token and Unslop skills
├── AGENTS.md                         # Project rules: design, tests, deploy and GitHub sync
├── DESIGN.md                         # Design system (single source of truth for the UI)
├── Caddyfile                         # Reverse proxy and automatic HTTPS for career.andydias.pt
├── deploy.sh                         # Build, containerised tests, Caddy validation, up -d, health checks
├── docker-compose.yml                # Production stack: backend, redis, web (profile prod)
├── docker-compose.dev.yml            # Development override (backend hot reload + Vite dev server)
├── data/                             # SQLite database (host volume, git-ignored)
├── secrets/                          # firebase-credentials.json (host volume, read-only, git-ignored)
├── storage/                          # Per-user file storage (host volume, git-ignored)
├── backend/
│   ├── app/
│   │   ├── main.py                   # FastAPI entrypoint
│   │   ├── config.py                 # Environment, session and Firebase settings
│   │   ├── firebase.py               # Multi-tenant Firestore manager
│   │   ├── auth_utils.py             # Password hashing and session helpers
│   │   ├── database.py               # Async SQLite (SQLAlchemy + aiosqlite)
│   │   ├── models/                   # Entity models
│   │   ├── schemas/                  # Pydantic v2 schemas
│   │   ├── scrapers/                 # Net-Empregos, Google, JobSpy, ATS portals
│   │   ├── services/                 # ATS auditor, Discord notifier, key tester, PDF generator, AI tailor
│   │   ├── api/                      # REST routes (/auth, /jobs, /applications, /scrapers, /ai, /profile, /cv-templates, /settings, /analytics, /admin)
│   │   └── scripts/                  # Migration, reset and Firestore sync scripts
│   ├── tests/                        # pytest suite (79 tests)
│   ├── Dockerfile                    # Python 3.12 slim + Playwright Chromium
│   └── requirements.txt
├── frontend/
│   ├── Dockerfile                    # Vite build stage + Caddy runtime
│   ├── index.html                    # Meta description, canonical, Open Graph, JSON-LD, noscript
│   ├── public/                       # favicon, og-image.png, 404.html, robots.txt, sitemap.xml, llms.txt
│   ├── src/
│   │   ├── main.tsx                  # Picks the public app or /admin and loads it lazily
│   │   ├── App.tsx                   # Public app shell (lazy views)
│   │   ├── AdminApp.tsx              # Admin app
│   │   ├── components/               # Views and shared parts (Navbar, StatusGlyph, ConfirmDeleteButton, LegalView, NotFoundView, CV builder parts, editors)
│   │   ├── context/                  # AuthContext, LanguageContext, ToastContext
│   │   ├── i18n/                     # Dictionaries (en, pt, de, es, zh, ar, ko), loaded on demand
│   │   ├── styles/tokens.css         # Design tokens, light and dark
│   │   ├── index.css                 # Base layer and nc-* components
│   │   ├── api.ts                    # Same-origin cookie-session API client
│   │   └── types.ts                  # TypeScript definitions
│   ├── tailwind.config.js            # Token-only Tailwind theme
│   └── package.json                  # React 19, Vite 8, Tailwind CSS 3, lucide-react
├── firebase-credentials.example.json # Service account template
├── sync-firebase.bat                 # Firestore sync script
├── start.bat / start.ps1             # Local launchers (Docker dev stack)
└── README.md
```

---

## Getting started

### 0. Environment variables
```bash
cp .env.example .env
```
> In production (`APP_ENV=production`) set a strong `JWT_SECRET` (32+ characters) and restrict `CORS_ORIGINS`. Values that contain `$` must be single-quoted in `.env`.

### 1. Local with Docker (recommended)
Requires [Docker Desktop](https://www.docker.com/products/docker-desktop/). Double-click `start.bat` or run:
```powershell
.\start.ps1
```
The script prepares `data/`, `storage/` and `secrets/` and runs:
```bash
docker compose -f docker-compose.yml -f docker-compose.dev.yml up --build
```
Backend with hot reload on `http://localhost:8000`, Vite on `http://localhost:5173`.

To point the local frontend at another backend, set `VITE_PROXY_TARGET` (for example `https://career.andydias.pt`) before `npm run dev`.

### 2. Manual setup (without Docker)

#### Backend
```bash
cd backend
python3 -m venv .venv
source .venv/bin/activate
pip install -r requirements.txt
cd ..
PYTHONPATH=. uvicorn backend.app.main:app --reload --port 8000
```
Swagger docs: `http://localhost:8000/docs`.

#### Frontend
```bash
cd frontend
npm install
npm run dev      # development server
npm run build    # tsc -b && vite build
npm run lint     # oxlint
```
> On Windows PowerShell with script execution disabled, use `npm.cmd` and `npx.cmd`.

---

## VPS hosting (Ubuntu + Docker)

1. **Clone the repository:**
   ```bash
   git clone https://github.com/andyoliveiraa/new-career.git
   cd new-career
   ```
2. **Install Docker and configure the environment:**
   ```bash
   curl -fsSL https://get.docker.com | sh
   sudo usermod -aG docker "$USER"   # log out and back in afterwards
   cp .env.example .env              # fill in JWT_SECRET, VITE_FIREBASE_*, etc.
   mkdir -p secrets && cp /path/to/firebase-credentials.json secrets/
   ```
3. **Build and deploy:**
   ```bash
   ./deploy.sh
   ```
   `deploy.sh` prepares `data/`, `storage/` and `secrets/`, builds both images, runs the backend tests in a throwaway container, validates the `Caddyfile`, disables the legacy systemd units (`new-career-backend`, `caddy`) if still active, starts the stack with `docker compose --profile prod up -d`, and checks that `http://127.0.0.1:8000/api/health` and the public site return HTTP 200. Ports 80 and 443 must be open for Caddy to obtain TLS certificates.
4. **Updates:** on the production server a git `post-merge` hook runs `./deploy.sh` after each `git pull`, so `git pull --ff-only origin main` is enough to publish a new version.

---

## Firebase Firestore

Data is stored in **Google Cloud Firestore**:
- Collections: `users`, `users/{user_id}/jobs`, `applications`, `profile`, `cv_templates`, `settings`, `scan_history`.
- A local fallback (`storage/local_firestore.json`) keeps everything working without cloud credentials.

### Connecting your Firebase project
1. Open the [Firebase Console](https://console.firebase.google.com/) and select your project.
2. Enable Firestore under **Build > Firestore Database > Create database**.
3. Go to **Project settings > Service accounts > Generate new private key**.
4. Save the JSON file as `secrets/firebase-credentials.json` (Docker) or `firebase-credentials.json` in the repository root (manual setup).
5. Run [`sync-firebase.bat`](sync-firebase.bat) (or `PYTHONPATH=. python -m backend.app.scripts.sync_to_cloud_firestore`) to copy existing local data to Firestore.

---

## Tests

The backend has **79 pytest tests** covering authentication and cookie sessions, multi-tenant isolation, language persistence, Career-Ops onboarding, Zip Slip and path traversal, SSRF guards, rate limiting, upload limits, API key encryption and masking, AI fallback, interview prep, CSV/JSON export, liveness checks, the CV builder and ATS auditor, scrapers and first-party analytics.

Run them inside the backend image:
```bash
docker compose build backend
docker run --rm --env-file .env new-career-backend:latest python -m pytest backend/tests/ -v
```
`deploy.sh` runs the same suite before every deploy and stops if any test fails. GitHub Actions (`.github/workflows/ci.yml`) also builds the frontend and runs the suite on every push to `main` and on pull requests.

---

## License
Distributed under the MIT License. See [LICENSE](LICENSE).
