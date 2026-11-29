---
name: handoff
description: Resume context from the previous Antigravity conversation cleanly using the compact handoff summary.
disable-model-invocation: true
---

# Resume Previous Chat (Minimal Tokens)

1. Read ONLY `.claude/handoff/chat-summary.md` (~50 lines).
2. **DO NOT** read `.claude/handoff/chat-archive.md` completely. Only `Grep` it with `-n` and read <= 30 matching lines if the user explicitly asks about an older message detail.
3. Confirm briefly in Portuguese that you have the context and ask what the user wants to work on next.
