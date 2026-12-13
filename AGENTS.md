# New Career — Project Guidelines & Agent Rules

## Design & UI Principles (Unslop Standard)

All frontend and user interface development in this project must adhere to high-craft design principles and avoid generic "AI/vibecoded slop":

1. **No AI Slop Tells:**
   - No purple/violet-to-blue gradient backgrounds, glowing borders, or neon glow effects.
   - No floating glossy blobs, mesh gradients behind content, or radial color washes.
   - No decorative emoji in headers, badges (e.g. "New ✨"), or button labels.
   - No uppercase over-tracked microcopy or vague shouty marketing copy.

2. **Craft & Visual Restraint:**
   - **4px Spacing Grid:** All paddings, margins, gaps, and component heights adhere to multiples of 4px.
   - **Calm Chrome & Neutral Ramp:** Surfaces, navigation, cards, and borders use a clean, tinted neutral ramp. Backgrounds remain quiet.
   - **One Clear Accent:** Use a single intentional accent color for key actions, selections, or critical metrics.
   - **High Contrast & Accessibility:** Minimum 4.5:1 contrast for regular text (WCAG 2.2 AA).
   - **Rich Moments:** Richness belongs in content (real product charts, rendered assets, clear data), not smeared across chrome or borders.

3. **Workspace Skills Reference:**
   - UI audits and refactoring follow the workflow in [`.agents/skills/unslop/SKILL.md`](.agents/skills/unslop/SKILL.md).
   - Component tokens follow [`.agents/skills/ui-design-tokens/SKILL.md`](.agents/skills/ui-design-tokens/SKILL.md).

## Runtime (Docker)

The app runs with Docker Compose (`docker-compose.yml`):

- `backend` — FastAPI + Playwright/Chromium (`backend/Dockerfile`), published only on `127.0.0.1:8000`.
- `web` (profile `prod`) — Caddy serving the Vite build from `/srv` and proxying `/api/*` to `backend:8000` (`frontend/Dockerfile`, `Caddyfile`).
- Persistent host data: `data/` (SQLite), `storage/`, `secrets/firebase-credentials.json`. Never bake these into images.
- Local development: `.\start.ps1` (or `docker compose -f docker-compose.yml -f docker-compose.dev.yml up --build`) — backend with hot reload on `:8000`, Vite on `:5173`.

## Mandatory GitHub Sync & Auto-Deploy Workflow

Whenever **any** change or update is made to this project (code, configuration, assets, `Caddyfile`, Docker files, or documentation), you **MUST** complete all of the following steps before finishing:

1. **Test & Verify:**
   - Run the backend test suite inside the backend image (`docker compose build backend && docker run --rm --env-file .env new-career-backend:latest python -m pytest backend/tests/ -v`) and ensure all tests pass.
2. **Rebuild & Relaunch the Website (`https://career.andydias.pt`):**
   - Run `./deploy.sh` from the repository root (`/home/ubuntu/new-career`), which:
     - Prepares `data/`, `storage/`, `secrets/` (copying `new_career.db` and `firebase-credentials.json` on first run).
     - Builds both images (`docker compose --profile prod build`) and runs the backend tests in a throwaway container.
     - Validates the `Caddyfile`, disables the legacy systemd units (`new-career-backend`, `caddy`) if still active, and starts the stack (`docker compose --profile prod up -d`).
     - Verifies both `http://127.0.0.1:8000/api/health` and `https://career.andydias.pt/` respond with HTTP 200.
3. **Push All Updates to GitHub (`origin main`):**
   - Never stage or commit secrets or local runtime data (`.env`, `firebase-credentials.json`, `secrets/`, `data/`, `storage/`, `*.db`).
   - Stage all project changes (`git add`), create a clear commit (`git commit -m "..."`), and push to GitHub (`git push origin main`).
   - If `git push` cannot authenticate (missing token/SSH key or git identity), stop and report the exact blocker to the user instead of skipping the push silently.
