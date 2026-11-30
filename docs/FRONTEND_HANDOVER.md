# Frontend handover

The web dashboard and the landing page are complete against the mocks. This page is the
reference for running it, demoing it and building the backend behind it. Screenshots of every
route at 1440px and 390px are in `docs/screenshots/`.

## How to run it

```bash
pnpm install
VITE_API_MODE=mock pnpm dev:web      # everything mocked, no backend needed (use this for demos)
pnpm dev                             # web + API in auto mode: built endpoints go to the API
```

- Open http://localhost:5173. On `/sign-in`, "Use the demo account" signs in as Rohan
  (rohan@example.com / namaste-aai), who looks after Sunita (`par_sunita`).
- Modes (`VITE_API_MODE`): `mock` mocks every endpoint; `auto` (default) asks
  `GET /api/_meta/endpoints` and sends built endpoints to the API (today: `parents.list`,
  `parents.get`, `today.get`, `agent.context`), mocking the rest; `live` ships no mocks.
- Mock data lives per browser tab (sessionStorage) and resets when the tab closes. A parent
  added with the wizard starts empty, to show the empty states. Seed dates are relative to
  today, so a reload on a new India calendar date also throws away the saved database: every
  mock account, parent and setting goes back to the seed data, not only the dates.
- Mock passwords are never written to sessionStorage. After a reload only the demo account
  can sign in again; an account made with sign-up keeps its session but not its password.
- The API lane returns every Parent field for existing parents, including `maxCallMinutes`,
  `emergencyContacts`, `features` and `transcriptsVisible`; the `CreateParentBody` defaults
  apply only when a parent is created.
- Mock routes check the signed-in account: a parent or item that belongs to another account
  answers 404, the same as a missing one.

## Screens and their states

Every panel has its own loading skeleton and its own error line with "Try again"; empty states
say what will fill the space.

| Route                                   | What it shows                                                                                                                               | Empty state (new parent)                |
| --------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------- |
| `/`                                     | Landing for judges: hero, two places, a call step by step, What Rohan sees, sample call, memories, pilot targets, scale, safety, built with | n/a                                     |
| `/sign-in`, `/sign-up`                  | Forms in a spotlight card; demo account while mocks run                                                                                     | n/a                                     |
| `/onboarding`                           | Add-a-parent wizard: about, phone code, language and calls, medicines, Maya, review, start first call (then the tour)                       | n/a                                     |
| `/p/:id/today`                          | Call status island, headline, mood, stat strip, Her day, family note, today's memory, needs a look, refill, calls this month                | "Her day fills in after the first call" |
| `/p/:id/trends`                         | Metric header (cycles once), mood / recall / medicines charts with tables, calls answered as dots                                           | "Trends appear after a few calls"       |
| `/p/:id/alerts`                         | Newest open alert focal, undo on resolve, resolved list                                                                                     | "Nothing needs your attention"          |
| `/p/:id/orders`                         | Pending order with countdown and hold-to-approve, weekly spend, on the way, history                                                         | "No orders yet"                         |
| `/p/:id/memories`, `/memories/:storyId` | Story tiles with search and topic filter; story page on paper                                                                               | "No stories yet"                        |
| `/p/:id/calls`, `/calls/:callId`        | This week, call log; call detail with transcript and summary                                                                                | "No calls yet"                          |
| `/p/:id/settings`                       | 12 sections, each saving on its own; accordion on phones                                                                                    | per section                             |
| anything else                           | Not-found page                                                                                                                              | n/a                                     |

## Endpoints still mocked (the backend's to-do list)

From `pnpm contracts:status`: 4 of 32 built.

- **api (27):** `auth.signUp`, `auth.signIn`, `auth.me`, `billing.get`, `parents.create`,
  `parents.update`, `trends.get`, `alerts.list`, `alerts.resolve`, `orders.list`,
  `orders.decide`, `orderSettings.get`, `orderSettings.update`, `calls.list`, `calls.get`,
  `messages.create`, `stories.list`, `medicines.list`, `medicines.create`, `medicines.update`,
  `medicines.delete`, `topics.list`, `topics.create`, `topics.delete`, `facts.list`,
  `facts.update`, `facts.delete`.
- **voice (1):** `calls.start`.
- Shapes are in `packages/contracts/src/endpoints.ts` and `docs/api/openapi.json`; the mock
  behaviour to copy is in `apps/web/src/mocks/resolvers/`.

## Demo script (spec §20.2), click by click

1. Open `/` for the judges; scroll to "What Rohan sees"; click "Hear a call" for the sample call.
2. Click "Try the demo dashboard", then "Use the demo account". Today opens.
3. Point at the headline, mood "A little tired" and "2 things to know". Open Trends: the mood dip
   12-15 days ago. Back to Today.
4. Click "Call Aai now". The island goes Calling, then the live panel shows the transcript
   arriving. After about 30 s the call ends and Her day moves the 8 pm Metformin to Taken.
5. Read the family note "Rohan ko bolo Diwali pe ghar aana"; click "Reply through Maya" and send.
6. Open Memories, then "Her wedding". Open Orders: the Metformin refill with its countdown;
   hold "Hold to approve".
7. Open Calls, then this morning's call to show the transcript in Marathi and Hindi.
8. Close on the landing page's pilot targets and scale.
   The live phone call (steps 2, 3 and 5 of §20.2) is the voice lane's part and is not in the web app.

## What is faked for the demo

- Every endpoint except the four above answers from the mock database in the browser.
- "Call now" plays a scripted 30-second call; the audio levels are simulated; no recording exists.
- The phone code in onboarding is `123456` (no verification endpoint yet).
- The billing figures, the third landing story (walking to school, 1960) and the pilot targets are
  illustrative. Pilot targets are labelled as targets, not results.
- The order countdown resets daily (the seed order's buffer ends at 08:21 India time).

## Components: ours and from libraries

- **Ours:** everything in `src/features/**`, `components/layout`, `components/states`,
  `components/forms`, and the signature components `DayBoard`, `DotTracker`, `StoryTileGrid`,
  `PeopleShuffle` (`components/signature`).
- **shadcn/ui:** button, input, label, textarea, select, switch, checkbox, radio-group, tabs,
  dialog, sheet, dropdown-menu, separator, badge, tooltip, sonner, progress, skeleton.
- **EasyUI** (Surajmaurya1/easyui): dynamic-island (plus our status island), interactive-timeline,
  stat-card, animated-number, wallet-balance, money-card, package-box, notification-stack,
  undo-toast, story-card, peek-card, activity-heatmap, interactive-area-chart, avatar-stack,
  floating-action-dock, skeleton, schedule-planner, product-tour, stepper, otp-input,
  airport-matrix-clock, sticky-pages, stacked-cards, faq, scroll-progress-nav, not-found,
  intro-loader, smooth-accordion, spotlight-card.
- **Motion Primitives:** text-effect, text-scramble, transition-panel, animated-number, in-view,
  spotlight, infinite-slider. **Animate UI:** radix tabs and switch. **EvilCharts:** line and area
  charts. **PaceUI (free):** motion-sidebar. **React Bits:** ScrollStack, HalftoneReveal.
  **Paper Shaders** 0.0.82: GrainGradient. **soundcn:** click-soft, toggle-001.
- Every library file is restyled to our tokens and marked "Restyled to HaalChaal tokens from …".
  ElevenLabs UI could not be installed (registry answered 429); the visualizers are ours.

## Performance (production build)

Main bundle 232.7 KB gzip, CSS 20.6 KB, Today 29.5 KB, so a dashboard first load is about 283 KB
gzip. Landing (17.9 KB), its shader (28.8 KB), Trends charts (143.8 KB) and the mocks (161 KB,
mock builds only) load on demand.
