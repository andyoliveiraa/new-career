---
name: deploy
description: Run mandatory verification, production deploy (./deploy.sh), and safe git push to origin main.
disable-model-invocation: true
---

# Mandatory Test, Deploy & Push Workflow

Run these steps once after finishing edits, keeping terminal output concise:

1. Verify full backend test suite + production deploy:
   ```bash
   cd /home/ubuntu/new-career && ./deploy.sh 2>&1 | tail -n 25
   ```
   Confirm `pytest` passes all tests, `tsc -b && vite build` succeeds, and both `http://127.0.0.1:8000/api/health` and `https://career.andydias.pt/` return HTTP 200.

2. Check working tree safely:
   ```bash
   git status -s
   ```
   **NEVER** stage `.env`, `.env.local`, `firebase-credentials.json`, `storage/`, or `*.db`.

3. Stage modified/created source files explicitly, commit, and push:
   ```bash
   git add <explicit-safe-files>
   git commit -m "<concise imperative message>"
   git push origin main
   ```
