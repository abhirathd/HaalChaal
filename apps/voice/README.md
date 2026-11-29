# Voice lane

Hand-coded orchestration: telephony (Holler), streaming STT and TTS (Sarvam), the LLM turn loop,
barge-in, silence timers and in-call tools. Spec sections 5 to 9.

This folder is yours to structure. TypeScript or Python both work with the rest of the repo.

## How it connects

| Need                                                                                     | Endpoint                                     | Status                   |
| ---------------------------------------------------------------------------------------- | -------------------------------------------- | ------------------------ |
| Master prompt variables at call start                                                    | `GET /api/agent/context/:parentId?callType=` | built (seed data)        |
| "Call now" from the dashboard                                                            | `POST /api/parents/:parentId/calls/start`    | owned by voice, mocked   |
| In-call tools: log_medicine, log_meal, save_story, create_order, raise_alert (spec §9.3) | to be added to the contract                  | ask with `/new-endpoint` |
| Telephony webhooks (spec §17)                                                            | to be added                                  | voice lane               |

- TypeScript: `import { endpoints, AgentContext } from "@haalchaal/contracts"`.
- Python or anything else: `pnpm contracts:openapi`, then generate a client from
  `docs/api/openapi.json`.

## Before you start

- Confirm the language (TypeScript or Python) and add the package or project files here.
- Add your lint and test commands so `pnpm check` and CI cover this folder.
- Write a handoff note with the Holler endpoints you will use.
