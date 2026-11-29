---
description: API or voice lane - build the server side of an endpoint from the contract
argument-hint: <endpoint id, e.g. alerts.list>
---

Implement the server side of `$ARGUMENTS` in `apps/api`.

Load the `haalchaal-contracts` skill first.

1. Run `pnpm contracts:status` and confirm `$ARGUMENTS` is listed as "mocked only".
2. Read its definition in `packages/contracts/src/endpoints.ts` and the schemas it uses.
   Read the mock in `apps/web/src/mocks/resolvers.ts`: it shows what the web lane expects.
3. Read the related spec sections in `docs/spec/HAALCHAAL_SPEC.md` (alert rules §12,
   ordering §13, scoring §11, data model §16).
4. Add or extend a handler file in `apps/api/src/handlers/<resource>.ts` that returns
   `{ "<id>": (request, context) => ... } satisfies HandlerMap`, and spread it in
   `apps/api/src/handlers/index.ts`. Do not validate input or output by hand; the router does it.
   Throw `HttpError` / `notFound` for failures.
5. Data access goes through the store or repository layer (`apps/api/src/data/`), never inline SQL
   in a handler.
6. Add tests to `apps/api/src/app.test.ts` or a new `*.test.ts`: success, not found, bad input.
7. Run `pnpm --filter @haalchaal/api test`, `pnpm typecheck`, `pnpm contracts:status`.
   The endpoint should now say "built", and the web app in `auto` mode will use it automatically.
8. Commit as `feat(api): implement $ARGUMENTS`. If there is an issue for it, reference it
   (`Closes #n`) in the PR.
