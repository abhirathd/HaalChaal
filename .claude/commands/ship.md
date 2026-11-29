---
description: Check, commit, push and open a PR with the handoff filled in
argument-hint: <optional PR title>
---

Ship the current work. Stop and report at the first failure.

1. Make sure I am not on `main`. If I am, propose a branch name `<lane>/<short-name>` and switch.
2. `pnpm check`. Fix formatting or lint issues that are clearly mechanical; for anything else, stop.
3. Run the `/review` checklist on `git diff origin/main`. Fix issues that are clearly mistakes;
   list the rest for me.
4. If there is no handoff note for this branch in `docs/handoff/`, write one (see `/handoff`).
5. Show me the commit plan (Conventional Commits, lane scope) and wait for my OK.
6. Commit, `git pull --rebase origin main`, re-run `pnpm check` if anything came in, then push.
7. `gh pr create --fill-first` with title "$ARGUMENTS" (or a good one), and fill the PR template:
   summary, screenshots for UI changes, contract changes, handoff. Link any issue it closes.
8. Reply with the PR link and the one-line handoff.
