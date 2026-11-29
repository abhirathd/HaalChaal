import type { ApiError, EndpointId, RequestOf, ResponseOf } from "@haalchaal/contracts";
// The route table, not the registry: it keeps Zod and the schemas out of the first load.
import { buildPath, routes } from "@haalchaal/contracts/routes";
import { getSessionToken } from "../session";
import { apiConfig } from "./config";

type ErrorCode = ApiError["error"]["code"];
const ERROR_CODES: readonly ErrorCode[] = [
  "BAD_REQUEST",
  "NOT_FOUND",
  "NOT_IMPLEMENTED",
  "UNAUTHORIZED",
  "CONFLICT",
  "INTERNAL",
];

/** The contract's error body, checked by hand so the client needs no schema library. */
function readApiError(body: unknown): ApiError["error"] | null {
  if (typeof body !== "object" || body === null || !("error" in body)) return null;
  const { error } = body;
  if (typeof error !== "object" || error === null) return null;
  const code = "code" in error ? error.code : undefined;
  const message = "message" in error ? error.message : undefined;
  const knownCode = ERROR_CODES.find((candidate) => candidate === code);
  return knownCode && typeof message === "string" ? { code: knownCode, message } : null;
}

/** Thrown for any non-2xx response, carrying the contract's error code. */
export class ApiRequestError extends Error {
  readonly status: number;
  readonly code: ErrorCode | "NETWORK";
  readonly endpoint: EndpointId;

  constructor(endpoint: EndpointId, status: number, body: unknown) {
    const parsed = readApiError(body);
    super(parsed ? parsed.message : `Request failed with status ${status}`);
    this.name = "ApiRequestError";
    this.endpoint = endpoint;
    this.status = status;
    this.code = parsed ? parsed.code : status === 0 ? "NETWORK" : "INTERNAL";
  }
}

interface RequestParts {
  params?: object;
  query?: object;
  body?: unknown;
}

function toSearch(query: object | undefined): string {
  if (!query) return "";
  const search = new URLSearchParams();
  for (const [key, value] of Object.entries(query)) {
    if (value !== undefined && value !== null) search.set(key, String(value));
  }
  const text = search.toString();
  return text ? `?${text}` : "";
}

function requestHeaders(hasBody: boolean): Record<string, string> {
  const headers: Record<string, string> = {};
  if (hasBody) headers["Content-Type"] = "application/json";
  const token = getSessionToken();
  if (token) headers.Authorization = `Bearer ${token}`;
  return headers;
}

/**
 * Calls one endpoint from the contract. Inputs and outputs are typed from the registry,
 * so a wrong param or a misspelt field fails at compile time, not in the demo.
 */
export async function apiRequest<Id extends EndpointId>(
  id: Id,
  ...[request]: keyof RequestOf<Id> extends never ? [request?: RequestOf<Id>] : [RequestOf<Id>]
): Promise<ResponseOf<Id>> {
  const endpoint = routes[id];
  const { params, query, body } = (request ?? {}) as RequestParts;
  const url = `${apiConfig.baseUrl}${buildPath(endpoint.path, params as Record<string, string>)}${toSearch(query)}`;

  let response: Response;
  try {
    response = await fetch(url, {
      method: endpoint.method,
      headers: requestHeaders(body !== undefined),
      body: body === undefined ? undefined : JSON.stringify(body),
    });
  } catch {
    throw new ApiRequestError(id, 0, null);
  }

  const payload: unknown = await response.json().catch(() => null);
  if (!response.ok) throw new ApiRequestError(id, response.status, payload);

  return payload as ResponseOf<Id>;
}
