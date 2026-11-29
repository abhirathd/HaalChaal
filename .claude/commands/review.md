---
description: Review the current diff against AGENTS.md before opening a PR
---

Use the `code-reviewer` sub-agent on `git diff origin/main...HEAD` plus uncommitted changes.
Give it AGENTS.md and, for UI changes, docs/design/DESIGN_SYSTEM.md.

Report findings as a table: file:line, severity (must fix / should fix / nit), what is wrong,
the fix. Then fix every "must fix" item yourself and re-run `pnpm check`.
Do not invent problems: if the diff is clean, say so in one line.
