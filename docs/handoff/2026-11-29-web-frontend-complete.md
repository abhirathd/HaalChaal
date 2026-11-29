# Frontend complete

- Date: 2026-11-30
- Author: Rishi Saraf
- Lane: web
- Branch: web/screens-wave-1

## What changed

- Every screen is built and brought to the Today standard (grid, spacing, radii, per-panel states); the landing page for judges is in. 39 commits, 414 files.
- Full detail (run, screens, demo script, fakes, component sources, bundle sizes): `docs/FRONTEND_HANDOVER.md`. Screenshots: `docs/screenshots/`.
- Lazy routes, not-found page, 150 ms page cross-fades, opt-in sounds (off by default).

## Contract changes

- Added `billing.get`, `messages.create`, `EmergencyContact.notifyOnUrgent`, `TranscriptTurn.language`, `OrderList.weeklySpend.lastWeekPaise`; new `@haalchaal/contracts/routes` (plain route table, tested against the registry).

## Not done or known issues

- Dashboard first load is about 283 KB gzip (main 232.7 KB), over the 250 KB goal.
- Only Today and Calls/Alerts/Trends/Memories had a design critique; Settings, onboarding and the landing page were checked by screenshot only.
- Settings still shows the EasyUI schedule planner as an inert preview; it reads as a task planner.
- Deciding an order does not resolve its `order_pending` alert (mock and API both).
- `packages/contracts/src/endpoints.ts` is 332 lines (lint warning); split it by resource.

## Next steps

- [ ] (api) Build `auth.*` and `parents.create`, so auto mode stops mixing mocked parents with real ones.
- [ ] (api) Build the remaining 21 api endpoints; copy behaviour from `apps/web/src/mocks/resolvers/`.
- [ ] (voice) Build `calls.start` and post call results that the API turns into `calls.get` transcripts.
- [ ] (web) Replace the Settings planner preview with the read-only week used on Calls.
- [ ] (web) Split the shell bundle further (Base UI sidebar, Motion) to reach 250 KB.

## Needs from others

- (api) A phone verification endpoint (send and check a code) for the onboarding wizard.
- (api) A credit top-up endpoint for Billing.
- (api) Resolve the `order_pending` alert when its order is decided.
