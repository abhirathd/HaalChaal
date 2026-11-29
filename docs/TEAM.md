# Team lanes

Three people, three lanes. Each lane owns its folders. The contract in `packages/contracts`
is shared and changes through PRs that the affected lane approves.

| Lane      | Owns                                           | Suggested owner (spec §1.2 and §21; confirm) | Builds                                                                           |
| --------- | ---------------------------------------------- | -------------------------------------------- | -------------------------------------------------------------------------------- |
| **web**   | `apps/web`, `docs/design`                      | Rishi                                        | Dashboard screens, onboarding wizard, mocks, design system                       |
| **api**   | `apps/api`, data model, post-call pipeline     | Ritwik (with Rishi on M1)                    | Handlers, Postgres, scheduler, alert rules, mood and recall scoring, Holler Eval |
| **voice** | `apps/voice`                                   | Abhirath                                     | Telephony, STT, LLM loop, TTS, barge-in, missed-call callback, in-call tools     |
| shared    | `packages/contracts`, `docs/spec`, `AGENTS.md` | everyone                                     | Endpoint shapes, seed data, rules                                                |

`.github/CODEOWNERS` turns this table into automatic review requests. Run
`scripts/setup-github.sh` once to fill in the GitHub usernames.

## How the lanes work together

```
web asks for data        ->  /new-endpoint   ->  contract + mock + "api-request" issue
web builds the screen    ->  against the mock, the same day
api builds the endpoint  ->  /implement-endpoint  ->  web picks it up automatically (auto mode)
voice needs data         ->  reads agent.context; tools post back through api endpoints
```

Nobody waits on anybody: the mock is always there, and `pnpm contracts:status` shows exactly
which endpoints are still mocked and whose turn it is.

## Milestones (from spec §21)

| #   | Milestone                                                             | Lane       |
| --- | --------------------------------------------------------------------- | ---------- |
| M0  | Confirm languages, Holler API access, Oruk docs and credits           | voice, api |
| M1  | DB schema, Node API, agent context endpoint                           | api        |
| M2  | Voice loop: outbound call, streaming STT, LLM, TTS, barge-in          | voice      |
| M3  | Master prompt v1 and tools; Holler Eval pass                          | api, voice |
| M4  | Dashboard: onboarding wizard, Today, Settings                         | web        |
| M5  | Post-call pipeline: extraction, mood, recall, alerts                  | api        |
| M6  | Missed-call callback, inbound, retries, scheduler                     | voice      |
| M7  | Trends, Alerts, Orders, Memory archive, Calls screens                 | web        |
| M8  | Onboarding mode, safety guardrails, emergency alerts                  | voice, api |
| M9  | Stretch: chemist call, Instamart, voice clone, affirmations, WhatsApp | any        |
| M10 | Seed data, latency tuning, demo rehearsal                             | all        |

Track them as GitHub milestones; `scripts/setup-github.sh` creates them.

## Daily rhythm (works across time zones and exam weeks)

1. Start: `/pickup` (or read `docs/handoff/` and `git log origin/main`).
2. Work on a branch `<lane>/<short-name>`. Push at least once a day, even as a draft PR.
3. Stop: `/handoff`, then `/ship` or push the draft.
4. Merged PRs post to the pinned "Team feed" issue automatically. Subscribe to it.
