# Handoff Summary — New Career Session (2026-11-25 to 2026-11-29)

Use this file to resume work in Claude Code without reading the 2.7 MB raw transcript (~99.8% fewer tokens).
Full sanitized archive (gitignored, grep-only if needed): `.claude/handoff/chat-archive.md`.

## 1. Environment & Production Stack (VPS)
- Repo: `/home/ubuntu/new-career` (`origin/main`, last commit before handoff: `e965fa2`)
- Domain: `https://career.andydias.pt` (Caddy reverse proxy `/etc/caddy/Caddyfile` -> `127.0.0.1:8000` + `frontend/dist`)
- Backend service: `systemd` (`new-career-backend`), Python venv `backend/.venv`, Cloud Firestore (`firebase-credentials.json` + `.env`)
- Local test fallback: `firebase_manager._local_data` (`storage/local_firestore.json`)
- Admin Panel: `https://career.andydias.pt/admin` (auth via `ADMIN_EMAIL` + `ADMIN_PASSWORD_HASH` in `.env`, 8h `role=admin` JWT)
- Mandatory delivery command: `PYTHONPATH=. backend/.venv/bin/pytest backend/tests/ -v && ./deploy.sh` then `git push origin main`

## 2. Implemented Features Timeline
- **Infra & Deploy:** `.env`, `Caddyfile`, `deploy.sh`, `AGENTS.md` (Unslop UI standard + auto-deploy & GitHub sync rule).
- **i18n (7 languages):** `en`, `pt`, `es`, `de`, `zh`, `ar`, `ko` in `frontend/src/i18n/locales/`. Language selection moved to onboarding start (`0266847`).
- **CV Parser & Builder:** Europass PDF spatial parsing, skills/experiences/education/languages editors, full scaled A4 preview, drag-and-drop photo upload, upgraded ATS auditor (`3214d45`, `c471d23`).
- **Net-Empregos Scraper:** Location-only RSS/Sitemap search (`6d0e81f`, `f2aea67`), `max_pages` pagination (`e4d2fe2`, `18cbf72`), regional district expansion + 10–60 km radius distance filter (`e2d5145`, `3f47352`).
- **Analytics & Legal:**
  - Firebase Analytics initialized via untracked `frontend/.env.local` (`1bc7caf`, kept out of Git after secret-scanning cleanup).
  - RGPD & Privacy pages accessible from Login and footer (`b3227d7`).
  - **First-party server-side telemetry** (ad-block resilient): `POST /api/analytics/event`, `POST /api/analytics/heartbeat` (30s interval -> `last_seen_at`), `GET /api/analytics/summary`, Dashboard activity panel (`d3403d6`, `b124bb5`).
- **Admin Panel (`/admin`):** Isolated `AdminApp` (`AdminLogin` + `AdminDashboard`), `POST /api/admin/login`, `GET /api/admin/users`, `GET /api/admin/metrics`, KPI cards incl. *Online Agora*, user table with search/pagination, all platform metrics + `+X hoje` (`152fb2e`, `b65d375`, `b124bb5`).
- **Claude Code Migration (`e965fa2`):** `CLAUDE.md`, `.claudeignore`, `.claude/skills/` (`lean-tokens`, `/deploy`, `/i18n-sync` + 5 symlinked UI/a11y skills).

## 3. User Preferences
- Language: replies in **Portuguese (PT)**.
- Visual style: strict dark mode (`#090d16`), calm surfaces (`surface-100/200`), single blue accent (`text-accent`), zero AI slop.
- Never commit secrets (`.env`, `.env.local`, `firebase-credentials.json`, `storage/`, `*.db`).
- Always verify tests (`47/47` passing), run `./deploy.sh`, and push to GitHub after changes.
