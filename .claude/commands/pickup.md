---
description: Catch up on what teammates pushed, what changed in the contract, and what is waiting on you
---

Give me a short catch-up so I can start work. Do not change any files.

1. `git fetch --all --prune`, then `git log origin/main --since="3 days ago" --pretty="%h %an %ar %s"`.
2. Read the newest 3 to 5 notes in `docs/handoff/` (sorted by file name) in full.
3. `git diff HEAD...origin/main --stat` and, if `packages/contracts` changed, show the endpoint
   ids that were added or changed.
4. `pnpm contracts:status` for which endpoints are built.
5. If `gh` works: `gh issue list --state open --label api-request` and `gh pr list`.

Then reply with:

- **What changed** since my last commit, grouped by lane (web, api, voice, contracts), 5 bullets max.
- **Waiting on me**: issues, review requests, or handoff notes that name my lane.
- **Blocked or risky**: anything that breaks my branch (contract changes, renamed files).
- **Suggested next step**: one concrete task.

If my branch is behind `origin/main`, say how to update it (`git pull --rebase origin main`).
