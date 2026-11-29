---
description: Web lane - add an endpoint to the contract with a mock, then ask the API lane to build it
argument-hint: <what the screen needs, e.g. "list of past orders with weekly spend">
---

You are adding a new endpoint to the HaalChaal API contract on behalf of the web lane.
Need: $ARGUMENTS

Load the `haalchaal-contracts` skill first and follow it.

1. **Check it does not exist.** Read `packages/contracts/src/endpoints.ts`. If an existing
   endpoint already returns this data, or can with one optional field, propose that instead and stop.
2. **Read the spec.** Find the matching section in `docs/spec/HAALCHAAL_SPEC.md` (data model §16,
   API §17, screens §15) so field names follow the spec.
3. **Design the shape.** Write it out in the chat in plain words: id (`<resource>.<action>`),
   method, path, params, query, body, response fields. Ask the user to confirm if anything is unclear.
4. **Add schemas** in the right file under `packages/contracts/src/schemas/` (or a new file,
   exported from `src/index.ts`). JSON-native types only.
5. **Register** the endpoint in `packages/contracts/src/endpoints.ts` with `owner`,
   `requestedBy: "web"` and a one-line `summary`.
6. **Seed data**: extend `packages/contracts/src/fixtures/sunita.ts` and add the new id to
   `fixtures.test.ts`.
7. **Mock**: add a resolver in `apps/web/src/mocks/resolvers.ts`. Typecheck will fail until you do.
8. **Verify**: `pnpm --filter @haalchaal/contracts test`, `pnpm typecheck`,
   `pnpm --filter @haalchaal/web test`, then `pnpm contracts:openapi`.
9. **Ask the backend**: if `gh` is available, open an issue with the API request template:
   `gh issue create --label api-request --label lane:<owner> --title "API: <id>" --body "<method path, summary, link to schema, which screen needs it, by when>"`.
   If `gh` is missing, print the issue text for the user to paste.
10. Commit as `feat(contracts): add <id>` and tell the user the screen can now be built
    against the mock with `useApiQuery("<id>", ...)`.
