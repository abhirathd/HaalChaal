# The API contract

All HTTP traffic between the web app, the API and the voice layer is declared in one place:
`packages/contracts/src/endpoints.ts`. Each entry has a method, a path, Zod schemas for params,
query, body and response, an owner lane and the lane that asked for it.

## Why contract-first

The web lane can build every screen today, against realistic mocks, without waiting for the
backend. The API lane gets a precise, typed spec instead of a chat message. The voice lane gets
an OpenAPI file. If any side drifts from the contract, TypeScript or a test fails before the demo.

## What enforces it

| Check             | Where                                                     | Fails when                                                                    |
| ----------------- | --------------------------------------------------------- | ----------------------------------------------------------------------------- |
| Typed client      | `apps/web/src/lib/api/client.ts`                          | The web app passes a wrong param or reads a field that does not exist         |
| Mock coverage     | `MockResolvers` type in `apps/web/src/mocks/resolvers.ts` | An endpoint has no mock                                                       |
| Mock validation   | `apps/web/src/mocks/handlers.ts`                          | A mock returns data that breaks the schema, or the web app sends bad input    |
| Fixture test      | `packages/contracts/src/fixtures/fixtures.test.ts`        | Seed data does not match a schema                                             |
| Registry test     | `packages/contracts/src/define.test.ts`                   | Duplicate routes, undeclared path params, badly named ids                     |
| Router validation | `apps/api/src/lib/mount-contract.ts`                      | A request is invalid (400) or a handler returns the wrong shape (500, logged) |
| API tests         | `apps/api/src/app.test.ts`                                | A built endpoint stops matching the contract                                  |

## Modes in the web app

Set `VITE_API_MODE` in `.env`:

- `auto` (default): on start, the web app calls `GET /api/_meta/endpoints`. Built endpoints go to
  the real API; the rest are served by MSW mocks. If the API is not running, everything is mocked.
- `mock`: everything is mocked. Use it for UI work and for the demo fallback.
- `live`: no mocks; production builds use this, and MSW is not bundled.

## Status at a glance

```bash
pnpm contracts:status
```

prints every endpoint, its route, owner, who asked for it and whether it is built, then lists what
each lane still owes.

## For the voice lane

`pnpm contracts:openapi` writes `docs/api/openapi.json` (OpenAPI 3.1). Generate a client from it
in any language, or call the endpoints directly. The voice layer reads `agent.context` at call start
and, as the API grows, posts in-call tool results (`log_medicine`, `create_order`, `raise_alert`,
spec §9.3) to endpoints declared in this same registry.

## Changing an endpoint

- Adding an optional response field or a new endpoint: fine; say so in the PR.
- Renaming, removing or tightening a field: breaking. Get a review from the owner lane, update
  the mock, fixture and handler in the same PR, and mention it in the handoff note.
