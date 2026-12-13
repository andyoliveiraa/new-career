# New Career — Claude Code Guide

Stack: FastAPI (`backend/app/`) + React/Vite/Tailwind (`frontend/src/`) + Cloud Firestore (`backend/app/firebase.py`, local fallback `storage/local_firestore.json`).
Live URL: `https://career.andydias.pt` (Docker Compose: `backend` + `web`/Caddy — see `docker-compose.yml`, `Caddyfile`).

## Repo Map
- API routers: `backend/app/api/` (`auth`, `jobs`, `applications`, `scrapers`, `ai`, `cv_templates`, `profile`, `settings`, `analytics`, `admin`)
- Firestore/store: `backend/app/firebase.py` (~1018 lines — never read whole file; use `Grep` + `Read` offset/limit)
- Scrapers & geo: `backend/app/scrapers/`, `backend/app/services/geo_filter.py`
- Frontend views: `frontend/src/components/` (`DashboardView`, `JobsView`, `ScraperView`, `CVBuilderView`, `ProfileView`, `SettingsView`, `AdminDashboard`, `LegalView`, etc.)
- Translations (all 7 required by `tsc -b`): `frontend/src/i18n/locales/{en,pt,es,de,zh,ar,ko}.ts`
- Tests: `backend/tests/`
- Docker: `backend/Dockerfile`, `frontend/Dockerfile`, `docker-compose.yml` (prod), `docker-compose.dev.yml` (dev, hot reload)
- Persistent data (host): `data/` (SQLite), `storage/`, `secrets/firebase-credentials.json`

## Token-Saving Rules
- Always `Grep` line numbers before `Read`; read only target ranges (`offset`/`limit <= 100`), never whole large files.
- Batch independent `Read`/`Edit` calls in the same turn.
- Use `Explore` subagents on `haiku` for multi-file discovery; require paths + line numbers only.
- During iteration, run targeted tests quietly (code mounted, no data volumes): `docker run --rm -v "${PWD}/backend:/app/backend" new-career-backend:latest python -m pytest backend/tests/<file>.py -q --tb=short`.
- Truncate verbose build/git output (`| tail -n 15`, `git status -s`, `git diff --stat`).

## UI & Security Rules
- Tailwind tokens: `bg-[#090d16]`, `bg-surface-100/200/300`, `border-surface-border`, `text-accent`, `text-txt-primary/secondary/muted`.
- Follow the Unslop standard (4px grid, calm neutral chrome, single blue accent, WCAG 2.2 AA >= 4.5:1 contrast, no purple gradients/glows/decorative emojis).
- Never stage or commit `.env`, `.env.local`, `firebase-credentials.json`, `secrets/`, `data/`, `storage/`, or `*.db`.

## Mandatory Delivery Workflow
Before finishing any project change:
1. `docker compose build backend && docker run --rm --env-file .env new-career-backend:latest python -m pytest backend/tests/ -v` (all tests must pass).
2. `./deploy.sh` (builds images, runs tests in a container, validates `Caddyfile`, `docker compose --profile prod up -d`, verifies HTTP 200).
3. Stage clean files, commit, and `git push origin main` (or use `/deploy`).
