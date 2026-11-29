# HaalChaal

A voice-first companion that phones elderly parents in India every day in their own language,
and gives their son or daughter abroad one calm dashboard: medicines, meals, mood, memory and alerts.

Scaler × Wispr Flow hackathon, "India Runs on Voice". Full spec: [docs/spec/HAALCHAAL_SPEC.md](docs/spec/HAALCHAAL_SPEC.md).

## Run it

```bash
corepack enable
pnpm install
cp .env.example .env
pnpm dev            # web: http://localhost:5173   api: http://localhost:8787/api
```

The web app works with no backend at all: every endpoint has a mock. When the API is running,
endpoints it has built are served live and the rest stay mocked (`VITE_API_MODE=auto`).

## Map

```
packages/contracts   every endpoint as Zod schemas + seed data (the shared language)
apps/web             child's dashboard: React 19, Vite, Tailwind 4, shadcn, TanStack Query, MSW
apps/api             Node API: Hono; routes come from the contract
apps/voice           voice agent (telephony, STT, LLM, TTS); voice lane decides the stack
docs/                spec, design system, effects playbook, team process, handoff notes
.claude/             slash commands, sub-agents, skills and hooks for Claude Code
```

## Commands

| Command                  | What it does                                              |
| ------------------------ | --------------------------------------------------------- |
| `pnpm dev`               | Web and API together                                      |
| `pnpm check`             | Format check, lint, typecheck, tests (CI runs the same)   |
| `pnpm contracts:status`  | Which endpoints are built, and what each lane still owes  |
| `pnpm contracts:openapi` | Writes `docs/api/openapi.json` for non-TypeScript clients |
| `pnpm handoff "topic"`   | Creates today's handoff note                              |

## How we work

- **Rules for code and agents:** [AGENTS.md](AGENTS.md) (Claude Code also reads [CLAUDE.md](CLAUDE.md)).
- **Lanes and milestones:** [docs/TEAM.md](docs/TEAM.md).
- **Branches, commits, PRs, handoffs:** [CONTRIBUTING.md](CONTRIBUTING.md).
- **API contract:** [docs/api/CONTRACTS.md](docs/api/CONTRACTS.md).
- **Design:** [system](docs/design/DESIGN_SYSTEM.md), [effects playbook](docs/design/EFFECTS_PLAYBOOK.md), [component sources](docs/design/UI_SOURCES.md).

First time on GitHub: run `scripts/setup-github.sh <web-user> <api-user> <voice-user>` once.
It sets code owners, labels, milestones, the Team feed issue and branch protection.
