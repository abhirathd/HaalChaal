# Repo starter kit

- Date: 2026-11-29
- Author: web lane
- Lane: repo
- Branch: main

## What changed

- Monorepo with pnpm workspaces: `apps/web`, `apps/api`, `apps/voice` (placeholder), `packages/contracts`.
- Contract with 12 endpoints from spec §17, Zod schemas, Sunita Joshi seed data (spec §20.1).
- API (Hono): router built from the contract; `parents.list`, `parents.get`, `today.get` and
  `agent.context` built from seed data; everything else answers 501.
- Web (React 19, Vite, Tailwind 4, shadcn): typed client, MSW mocks for every endpoint,
  `auto` mode, design tokens, and the Today screen.
- Agent setup: `AGENTS.md`, `CLAUDE.md`, slash commands, sub-agents, skills, MCP servers.
- GitHub: CI, PR and issue templates, CODEOWNERS, team feed workflow, setup script.

## Contract changes

- Initial contract. See `pnpm contracts:status`.

## Not done or known issues

- No database yet; the API serves seed data from memory (`apps/api/src/data/demo-store.ts`).
- No sign-in; the app opens on the demo parent.
- Trends, Alerts, Orders, Memories, Calls and Settings screens are placeholders.

## Next steps

- [ ] (all) Run `scripts/setup-github.sh` once with everyone's GitHub usernames.
- [ ] (api) Postgres schema from spec §16 and a repository behind the demo store.
- [ ] (api) Build `alerts.list`, `alerts.resolve`, `orders.list`, `orders.decide`.
- [ ] (voice) Decide the voice stack language; read `docs/api/openapi.json`; own `calls.start`.
- [ ] (web) Alerts and Orders screens against the mocks.

## Needs from others

- (voice) Holler API endpoints and auth (spec §18) so `calls.start` can be specified fully.
- (api) Oruk output schema (spec §10) before the mood fields are final.
