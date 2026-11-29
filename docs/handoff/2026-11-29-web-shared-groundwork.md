# Shared groundwork for the remaining screens

- Date: 2026-11-29
- Author: web lane
- Lane: web, contracts
- Branch: web/shared-groundwork

## What changed

- Contract: 18 new endpoints. `auth.signUp`, `auth.signIn`, `auth.me`, `parents.create`
  (the whole onboarding wizard in one request), `parents.update`, `calls.get`, CRUD for
  `medicines`, `topics` and `facts`, and `orderSettings.get` / `orderSettings.update`.
  `Parent` gains `maxCallMinutes`, `emergencyContacts`, `features` and `transcriptsVisible`.
- Mocks: a stateful per-parent mock database (`apps/web/src/mocks/db`), with one resolver file per
  resource group. It is saved to sessionStorage per tab. A parent made by the wizard starts empty.
- Session: `lib/session.ts` keeps the token. The client sends `Authorization: Bearer`.
  `RequireSession` guards everything behind sign-in, and any 401 signs the reader out.
- UI: shadcn primitives installed (input, label, textarea, select, switch, checkbox, radio-group,
  tabs, dialog, sheet, dropdown-menu, separator, badge with `fine`, `attention` and `urgent`
  variants, tooltip, sonner, progress).
- Shared components: `PageHeader`, `EmptyState`, `LoadError`, `PageSkeleton`, `ThemeToggle`,
  `ParentSwitcher`, and `describeApiError`.
- Router: every route exists, with a placeholder page in each feature folder. `/` is a
  placeholder landing page.

## Contract changes

- New Parent fields are **required**. The API's `parents.get` serves the shared fixture, so it
  still passes. When the api lane moves to Postgres, it must return these fields (spec §16 has them).
- The endpoint id test now allows camelCase parts (`orderSettings.get`).
- Every endpoint now needs a fixture in `fixtures.test.ts`; TypeScript enforces it.

## Not done or known issues

- In `auto` mode, the auth and wizard endpoints are mocked, but `parents.list` and `parents.get`
  go to the real API, which only knows Sunita. Demo sign-up and empty states with
  `VITE_API_MODE=mock` until the API builds `parents.create`.
- `packages/contracts/src/endpoints.ts` is 312 lines (lint warning at 300). Splitting the
  registry by resource is a small follow-up.
- The new routes have not had a manual pass at 390px and 1360px in light and dark yet. The checks
  so far are types and tests.
- `tw-animate-css` is not installed, so the dialog, sheet and dropdown open without animation.

## Next steps: screen agents

Each agent may edit only `apps/web/src/features/<folder>/**` and add its own handoff note.
The folders are landing, auth, onboarding, today, trends, alerts, orders, memories, calls
(list and detail) and settings.
Everything else (`app`, `components`, `lib`, `hooks`, `mocks`, `styles`, `packages/contracts`,
`package.json`, `index.html`) is read-only for them. Ask for changes in the handoff note
instead. No package installs.

## Needs from others

- (api) Auth: read the bearer token in `HandlerContext`, and seed `DEMO_CREDENTIALS` from
  `@haalchaal/contracts/fixtures` so the demo button also works against the real API.
- (api) Build `parents.create` so auto mode stays consistent with the mocks.
