---
name: haalchaal-contracts
description: How to add, change or implement an HTTP endpoint in HaalChaal through the shared Zod contract in packages/contracts. Use whenever a task touches endpoints, schemas, mocks, fixtures, API handlers or the web data layer.
---

# Working with the HaalChaal API contract

## The flow

```
packages/contracts/src/endpoints.ts   <- the single source of truth
        |                     |
        v                     v
apps/web (typed client,     apps/api (router validates input/output,
MSW mocks for every id)     handlers for built ids, 501 for the rest)
```

In `auto` mode the web app asks `GET /api/_meta/endpoints` which ids are built, sends those to
the real API and mocks the rest. The web lane never waits for the backend, and the backend
sees exactly what the frontend expects.

## Adding an endpoint (web lane usually)

1. Schema in `packages/contracts/src/schemas/<resource>.ts`. Reuse `Id`, `IsoDateTime`, `IsoDate`,
   `ClockTime`, `Paise`, `LanguageCode`, `Severity`, `ParentParams` from `common.ts`.
2. Register in `endpoints.ts`:
   ```ts
   "orders.history": defineEndpoint({
     method: "GET",
     path: "/parents/:parentId/orders/history",
     summary: "Orders older than this week",
     owner: "api",
     requestedBy: "web",
     params: ParentParams,
     query: z.object({ page: z.string().default("1") }),
     response: z.array(Order),
   }),
   ```
3. Fixture in `fixtures/sunita.ts`, plus the id in `fixtures.test.ts`.
4. Resolver in `apps/web/src/mocks/resolvers.ts` (TypeScript forces it).
5. `pnpm contracts:openapi` so the voice lane's OpenAPI file stays current.

## Rules

- Ids are `<resource>.<action>`; paths are REST-ish and use `:param`.
- Query values are strings on the wire: use `z.enum(["7","30"])` or `z.string()`, not numbers.
- Dates are ISO strings, money is integer paise, enums are lower_snake_case strings.
- Never use `.transform()` in a response schema.
- Additive changes only (new optional field, new endpoint). A breaking change needs the other lane's
  OK in the PR description.

## Using it

Web:

```ts
const today = useApiQuery("today.get", { params: { parentId } });
const decide = useApiMutation("orders.decide", { invalidates: ["orders.list", "today.get"] });
decide.mutate({ params: { orderId }, body: { decision: "approve" } });
```

API (`apps/api/src/handlers/orders.ts`):

```ts
export function orderHandlers(store: DemoStore) {
  return {
    "orders.list": ({ params }) => store.orders.forParent(params.parentId),
  } satisfies HandlerMap;
}
```

Throw `notFound("Order x")` or `new HttpError("CONFLICT", "...")`; never return error objects.

## Checking

- `pnpm contracts:status` - which ids are built and who owes what.
- `pnpm test` - fixtures match schemas, mocks cover every id, API answers match the contract.
