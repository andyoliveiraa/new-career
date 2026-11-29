---
name: i18n-sync
description: Update translation keys cleanly across all 7 locale files (en, pt, es, de, zh, ar, ko) in minimal turns.
disable-model-invocation: true
---

# i18n Sync (7 Locales)

`TranslationDict` is inferred from `frontend/src/i18n/locales/en.ts`. Missing keys fail `tsc -b`.

1. Locate target section across all 7 files in one command:
   ```bash
   grep -n "<sectionKey>:" frontend/src/i18n/locales/*.ts
   ```
2. Read only the exact ~30-line section in parallel across all 7 files (`en`, `pt`, `es`, `de`, `zh`, `ar`, `ko`).
3. Edit all 7 files in parallel in a single turn.
4. Typecheck cleanly with minimal output:
   ```bash
   cd frontend && npx tsc --noEmit 2>&1 | tail -n 15
   ```
