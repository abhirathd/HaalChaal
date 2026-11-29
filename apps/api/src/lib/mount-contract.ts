import { endpointIds, endpoints, type EndpointId, type EndpointSpec } from "@haalchaal/contracts";
import type { Context, Hono } from "hono";
import type { z } from "zod";
import type { HandlerContext, HandlerMap } from "./handler";
import { HttpError } from "./http-error";

type AnyHandler = (request: unknown, context: HandlerContext) => unknown;

/** Registers a route for every endpoint in the contract. */
export function mountContract(app: Hono, handlers: HandlerMap): void {
  for (const id of endpointIds) {
    const endpoint: EndpointSpec = endpoints[id];
    const handler = handlers[id] as AnyHandler | undefined;

    app.on(endpoint.method, endpoint.path, async (c) => {
      if (!handler) {
        throw new HttpError("NOT_IMPLEMENTED", `${id} is in the contract but not built yet`, {
          endpoint: id,
          owner: endpoint.owner,
        });
      }

      const request = await parseRequest(id, endpoint, c);
      const result = await handler(request, { now: new Date() });
      return c.json(checkResponse(id, endpoint, result), 200);
    });
  }
}

/** Ids that have a handler. The web app reads this to decide what to mock. */
export function implementedIds(handlers: HandlerMap): EndpointId[] {
  return endpointIds.filter((id) => handlers[id] !== undefined);
}

async function parseRequest(id: EndpointId, endpoint: EndpointSpec, c: Context) {
  const request: Record<string, unknown> = {};

  if (endpoint.params) {
    request.params = parsePart(id, "params", endpoint.params, c.req.param());
  }
  if (endpoint.query) {
    request.query = parsePart(id, "query", endpoint.query, c.req.query());
  }
  if (endpoint.body) {
    const raw: unknown = await c.req.json().catch(() => {
      throw new HttpError("BAD_REQUEST", "Request body must be valid JSON");
    });
    request.body = parsePart(id, "body", endpoint.body, raw);
  }

  return request;
}

function parsePart(id: EndpointId, part: string, schema: z.ZodType, value: unknown): unknown {
  const result = schema.safeParse(value);
  if (!result.success) {
    throw new HttpError("BAD_REQUEST", `Invalid ${part} for ${id}`, result.error.issues);
  }
  return result.data;
}

/** A handler that returns the wrong shape is a server bug, so it fails loudly. */
function checkResponse(id: EndpointId, endpoint: EndpointSpec, result: unknown): unknown {
  const checked = endpoint.response.safeParse(result);
  if (!checked.success) {
    console.error(`[contract] ${id} returned a response that breaks the contract`, checked.error);
    throw new HttpError("INTERNAL", `${id} returned an invalid response`);
  }
  return checked.data;
}
