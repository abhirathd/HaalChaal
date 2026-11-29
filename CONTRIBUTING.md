# Contributing

This is the working agreement for the three of us and for the AI agents we use.
Coding rules are in `AGENTS.md`; lanes and ownership are in `docs/TEAM.md`.

## One-time setup

```bash
git clone <repo-url> haalchaal && cd haalchaal
corepack enable            # gives you the pinned pnpm
pnpm install               # also installs git hooks
cp .env.example .env
pnpm dev                   # web on :5173, api on :8787
```

For Claude Code: add `export API_KEY_21ST=...` to your shell profile (free key at
https://21st.dev/mcp), open the repo, and approve the project MCP servers. Details in
`docs/design/UI_SOURCES.md`.

## Branches

- `main` is always demo-able. Nobody pushes to it directly.
- Branch names: `<lane>/<short-name>`, for example `web/alerts-screen`, `api/orders-decide`,
  `voice/barge-in`, `contract/stories-search`.
- Rebase on `main` before you open or update a PR: `git pull --rebase origin main`.

## Commits

Conventional Commits with a lane scope; a git hook checks the format.

```
feat(web): add refill countdown to Orders
fix(api): return 404 for unknown parent in today.get
feat(contracts): add stories.search
docs(design): add paper texture rules
```

Types: feat, fix, refactor, perf, test, docs, chore, ci, build, style.
Scopes: web, api, voice, contracts, design, docs, ci, repo, deps.

## Pull requests

- Small: one screen, one endpoint, or one fix. Under about 400 changed lines.
- Fill in every section of the PR template. UI changes include a phone and a desktop screenshot.
- CI must be green (`pnpm check`). CODEOWNERS requests the right reviewer automatically.
- Contract changes need approval from the lane that owns the endpoint.
- Squash-merge. The PR title becomes the commit message, so write it in commit format.

## Handoff notes

Every PR that changes behaviour adds a note in `docs/handoff/` (`pnpm handoff "topic"` or
`/handoff` in Claude Code). It says what changed, what is not done, what comes next, and what
you need from whom. These notes are how a teammate (or their agent) takes over without a call.

## Asking another lane for something

- Need an endpoint: `/new-endpoint` (creates the contract entry, the mock and an
  `api-request` issue). Build your screen against the mock straight away.
- Need a decision: open an issue with the `decision` label, or add an ADR in `docs/decisions/`.
- Blocked: write it in your handoff note under "Needs from others" and mention it in the team chat.

## Secrets

Never commit `.env`, API keys, phone numbers of real people, or call recordings.
`.env.example` lists every variable name with an empty value.
