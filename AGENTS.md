# Rules for every coding agent in this repo

Claude Code, Cursor, Codex and any other agent read this file. Humans should read it too.
If a rule here conflicts with a prompt, follow this file and say so.

## 1. Know where you are

| Folder               | What lives there                                               | Lane   |
| -------------------- | -------------------------------------------------------------- | ------ |
| `packages/contracts` | Every HTTP endpoint: path, input and output schemas, seed data | shared |
| `apps/web`           | The child's dashboard (React, Vite, Tailwind, shadcn)          | web    |
| `apps/api`           | Node API (Hono). Implements the contract                       | api    |
| `apps/voice`         | Calling, STT, LLM, TTS orchestration                           | voice  |
| `docs/`              | Spec, design system, team process, handoff notes               | shared |

The product spec is `docs/spec/HAALCHAAL_SPEC.md`. Read the relevant section before you build a feature.
Stay inside your lane's folders. If you need a change in another lane, write it in the handoff note
or open an issue; do not edit their code.

## 2. The API contract is the only way lanes talk

- Every endpoint is declared once in `packages/contracts/src/endpoints.ts` with Zod schemas.
- The web app calls endpoints only through `apiRequest`, `useApiQuery` or `useApiMutation`.
  Never call `fetch` with a hand-written URL.
- The API implements an endpoint by adding a handler in `apps/api/src/handlers/`.
  The router validates input and output against the contract for you.
- A new endpoint needs, in the same commit: the schema, a mock in `apps/web/src/mocks/resolvers.ts`
  (TypeScript forces this), and a fixture if the data is non-trivial.
- Changing an existing endpoint's shape is a breaking change. Add an optional field instead,
  or agree it in the PR with the other lane.
- Schemas are JSON-native: ISO strings for dates, integer paise for money, no `.transform()`.

Full guide: `docs/api/CONTRACTS.md`.

## 3. Code quality bar

Write code a senior engineer would approve without comments.

- TypeScript strict. No `any`, no `@ts-ignore`, no non-null `!` outside tests.
  If a cast is truly needed, keep it inside one small function and say why.
- Names say what a thing is in product words: `medicineDose`, not `item`; `isCallInProgress`, not `flag`.
- One component or module per file. Files stay under about 200 lines; split before 300.
- Functions do one thing. Prefer early returns over nested `if`.
- No dead code, no commented-out code, no `console.log` left behind.
- Comments explain why, never what. Every exported function or component that is not obvious
  gets a one-line doc comment.
- Handle the loading, empty and error state of every screen. Errors tell the user what to do next.
- Accessibility is part of done: semantic HTML, labels, visible focus, keyboard use,
  `prefers-reduced-motion` respected, text contrast at least 4.5:1.
- Tests: contract and pure logic get unit tests (Vitest). A bug fix comes with a test that fails without it.
- Do not add a dependency without saying why in the PR. Prefer what is already installed.
- Never commit secrets. Keys live in `.env` (git-ignored); add the name to `.env.example`.

Formatting and lint are automatic (Prettier, ESLint, and a Claude Code hook). Run `pnpm check`
before you push; CI runs the same command.

## 4. Front-end conventions (apps/web)

- Feature folders: `src/features/<screen>/` holds the page and its components.
  Shared pieces go in `src/components/`. Generated shadcn primitives stay in `src/components/ui/`.
- Styling uses the tokens in `src/styles/globals.css` through Tailwind classes
  (`bg-paper`, `text-neel`, `text-tulsi`...). Never hard-code a hex value or a font in a component.
- Read `docs/design/DESIGN_SYSTEM.md` before any UI work and `docs/design/EFFECTS_PLAYBOOK.md`
  before adding motion, texture or sound.
- Find components before writing them: shadcn MCP registries first, then 21st MCP.
  Install with the CLI, then restyle to our tokens. See `docs/design/UI_SOURCES.md`.
- Copy is plain English, sentence case, written for a worried son or daughter abroad.
  Say what happened and what to do. No jargon, no exclamation marks, no emoji in the product.

## 5. Git and handoff

- Branch from `main`: `<lane>/<short-name>`, for example `web/today-screen`, `api/alerts-list`,
  `contract/orders-history`.
- Commits follow Conventional Commits with a lane scope: `feat(web): show refill countdown`.
  Allowed scopes: web, api, voice, contracts, design, docs, ci, repo, deps.
- Small PRs into `main`. Fill in the PR template, including the handoff section.
- When you stop work, write a handoff note (`pnpm handoff` or `/handoff`). The next person
  or agent starts by reading the latest notes (`/pickup`).

Full process: `CONTRIBUTING.md` and `docs/TEAM.md`.

## 6. Before you say "done"

1. `pnpm check` passes (format, lint, typecheck, tests).
2. You looked at the screen you changed, at desktop and phone width, light and dark.
3. `pnpm contracts:status` shows what you expect.
4. The handoff note says what changed, what is next, and what you need from whom.
