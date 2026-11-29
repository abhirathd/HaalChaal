import { endpointIds, endpoints, type EndpointId, type EndpointSpec } from "@haalchaal/contracts";
import { http, HttpResponse } from "msw";
import type { z } from "zod";
import { MockError } from "./mock-error";
import type { MockResolvers } from "./resolvers";

const METHOD = {
  GET: http.get,
  POST: http.post,
  PUT: http.put,
  PATCH: http.patch,
  DELETE: http.delete,
} as const;

type AnyResolver = (request: unknown) => unknown;

function parse(id: EndpointId, part: string, schema: z.ZodType, value: unknown) {
  const result = schema.safeParse(value);
  if (!result.success) {
    throw new MockError("BAD_REQUEST", `Invalid ${part} for ${id}: ${result.error.message}`);
  }
  return result.data;
}

/**
 * MSW handlers for the contract. They validate requests with the same schemas as the API,
 * so a request that the mock accepts is one the real server will accept too.
 */
export function createMockHandlers(
  baseUrl: string,
  resolvers: MockResolvers,
  skip: ReadonlySet<EndpointId> = new Set(),
) {
  return endpointIds
    .filter((id) => !skip.has(id))
    .map((id) => {
      const endpoint: EndpointSpec = endpoints[id];
      const resolve = resolvers[id] as AnyResolver;

      return METHOD[endpoint.method](`${baseUrl}${endpoint.path}`, async ({ request, params }) => {
        try {
          const input: Record<string, unknown> = {};
          if (endpoint.params) input.params = parse(id, "params", endpoint.params, params);
          if (endpoint.query) {
            const query = Object.fromEntries(new URL(request.url).searchParams);
            input.query = parse(id, "query", endpoint.query, query);
          }
          if (endpoint.body) {
            input.body = parse(id, "body", endpoint.body, await request.json().catch(() => null));
          }
          return HttpResponse.json(endpoint.response.parse(resolve(input)) as object);
        } catch (error) {
          if (error instanceof MockError) {
            return HttpResponse.json(error.toBody(), { status: error.status });
          }
          throw error;
        }
      });
    });
}
