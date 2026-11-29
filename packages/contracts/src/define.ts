import type { z } from "zod";

export type HttpMethod = "GET" | "POST" | "PUT" | "PATCH" | "DELETE";

/** The lane that builds and owns an endpoint or asks for it. See docs/TEAM.md. */
export type Lane = "web" | "api" | "voice";

/**
 * One HTTP endpoint, described once and shared by every lane.
 *
 * Rules:
 * - `path` is relative to the `/api` prefix and uses `:name` for path params.
 * - Schemas must be JSON-native: dates are ISO strings, money is integer paise.
 *   No `.transform()` in response schemas, so the web and the API see the same shape.
 */
export interface EndpointSpec {
  method: HttpMethod;
  path: `/${string}`;
  summary: string;
  /** Lane that implements the server side. */
  owner: Exclude<Lane, "web">;
  /** Lane that asked for the endpoint; the person to talk to about its shape. */
  requestedBy: Lane;
  params?: z.ZodObject;
  query?: z.ZodObject;
  body?: z.ZodType;
  response: z.ZodType;
}

/** Identity helper that keeps the literal types of an endpoint for inference. */
export function defineEndpoint<const Spec extends EndpointSpec>(spec: Spec): Spec {
  return spec;
}

/** Fills `:name` segments of a path with encoded values from `params`. */
export function buildPath(path: string, params: Record<string, string | number> = {}): string {
  return path.replace(/:([A-Za-z]\w*)/g, (_segment, name: string) => {
    const value = params[name];
    if (value === undefined) {
      throw new Error(`Missing path param "${name}" for "${path}"`);
    }
    return encodeURIComponent(String(value));
  });
}
