# Screens wave 1

- Date: 2026-11-30
- Author: web lane
- Lane: web, contracts
- Branch: web/screens-wave-1 (stacked on web/shared-groundwork)

## What changed

- Every dashboard screen is built against the mocks: Today (DayBoard, live call panel), Trends,
  Alerts, Orders, Memories (with story page), Calls (with call detail), Settings, sign in,
  sign up and the add-a-parent wizard.
- Signature components in `components/signature`: DayBoard, DotTracker, StoryTileGrid,
  PeopleShuffle.
- Registry libraries installed and restyled to our tokens (EasyUI, PaceUI motion-sidebar,
  Motion Primitives, Animate UI, EvilCharts). Vendored folders are lint-ignored like
  `components/ui`.
- Shell on the PaceUI sidebar, with the open-alert count; product tour via `lib/tour.ts`.
- Mock: "Call now" plays a whole call in about 30 s and then marks today's doses taken.
- Contract: `billing.get`, `EmergencyContact.notifyOnUrgent`, `TranscriptTurn.language`.

## Not done or known issues

- Nothing has been looked at in a browser yet. Wave 2 starts with screenshots at 390px and
  1360px, in light and dark.
- ElevenLabs UI (waveform, bar visualizer) could not be installed: the registry answered 429.
  Today and Calls use their own SVG versions.
- Alerts and Orders do not use EasyUI notification-stack, money-card or package-box. Those
  widgets did not fit (fixed demo content, a send-money card, a 3D box). The token-styled
  versions are in the feature folders.
- `schedule-planner` has no read-only mode. Calls and Settings show it as a preview, and in
  Settings it is wrapped in `inert`.
- The phone code in the wizard is a demo constant (`123456`).
- `packages/contracts/src/endpoints.ts` is 321 lines (lint warning). Split it by resource.

## Needs from others

- (api) Phone verification (send and check a code), credit top-up for Billing, and the
  `billing.get` / `parents.create` handlers.
