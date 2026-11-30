const API_MODES = ["auto", "mock", "live"] as const;
export type ApiMode = (typeof API_MODES)[number];

const DEFAULT_BASE_URL = "http://localhost:8787/api";

// Checked by hand rather than with Zod, so the first load does not carry a schema library.
function readMode(value: unknown): ApiMode {
  if (value === undefined || value === "") return "auto";
  const mode = API_MODES.find((candidate) => candidate === value);
  if (!mode) throw new Error(`VITE_API_MODE must be one of ${API_MODES.join(", ")}`);
  return mode;
}

/**
 * Turns VITE_API_BASE_URL into the full address of the API, without a trailing slash.
 * A path such as "/api" means the API is served from the same domain as the dashboard,
 * as on Vercel, so one build works on every deployment URL.
 */
export function resolveApiBaseUrl(value: unknown, pageOrigin: () => string): string {
  if (value === undefined || value === "") return DEFAULT_BASE_URL;
  if (typeof value !== "string") throw new Error("VITE_API_BASE_URL must be text");

  const isSameOriginPath = value.startsWith("/") && !value.startsWith("//");
  if (isSameOriginPath) return new URL(value, pageOrigin()).href.replace(/\/$/, "");

  if (!URL.canParse(value)) {
    throw new Error(
      "VITE_API_BASE_URL must be a path such as /api, or a full URL such as http://localhost:8787/api",
    );
  }
  const { protocol, hostname } = new URL(value);
  if (protocol !== "https:" && !isLoopbackHost(hostname)) {
    throw new Error("VITE_API_BASE_URL must use https unless it points at localhost");
  }
  return value.replace(/\/$/, "");
}

const isLoopbackHost = (hostname: string) => ["localhost", "127.0.0.1", "[::1]"].includes(hostname);

const baseUrl = resolveApiBaseUrl(import.meta.env.VITE_API_BASE_URL, () => window.location.origin);

export const apiConfig = {
  /** auto: real API for built endpoints, mocks for the rest. mock: mocks only. live: no mocks. */
  mode: readMode(import.meta.env.VITE_API_MODE),
  baseUrl,
  /** True while the API runs on this computer, as in development. */
  isLocal: isLoopbackHost(new URL(baseUrl).hostname),
} as const;
