import type { EndpointId } from "@haalchaal/contracts";
import { setupWorker } from "msw/browser";
import { apiConfig } from "@/lib/api/config";
import { browserSessionStorage, loadDatabase, saveDatabase } from "./db/persistence";
import { createMockHandlers } from "./handlers";
import { createMockResolvers } from "./resolvers";

const META_TIMEOUT_MS = 1_500;

/** Asks the API which endpoints are built. Returns an empty list if the API is not running. */
async function fetchImplemented(baseUrl: string): Promise<EndpointId[]> {
  try {
    const response = await fetch(`${baseUrl}/_meta/endpoints`, {
      signal: AbortSignal.timeout(META_TIMEOUT_MS),
    });
    if (!response.ok) return [];
    const { implemented } = (await response.json()) as { implemented: EndpointId[] };
    return implemented;
  } catch {
    return [];
  }
}

/**
 * Starts mocks for the current API mode.
 * - mock: every endpoint is mocked.
 * - auto: endpoints the API has built go to the API; the rest are mocked.
 * - live: nothing is mocked.
 */
export async function startMocks(): Promise<void> {
  if (apiConfig.mode === "live") return;

  const implemented = apiConfig.mode === "auto" ? await fetchImplemented(apiConfig.baseUrl) : [];
  // Saved per tab, so a reload mid-demo keeps sign-ups and wizard-made parents.
  const storage = browserSessionStorage();
  const db = loadDatabase(storage, new Date());
  const handlers = createMockHandlers(apiConfig.baseUrl, createMockResolvers(db), {
    skip: new Set(implemented),
    afterWrite: () => saveDatabase(storage, db),
  });

  await setupWorker(...handlers).start({ onUnhandledFrame: "bypass", quiet: true });

  console.info(
    `[api] mode=${apiConfig.mode}. Live: ${implemented.join(", ") || "none"}. Everything else is mocked.`,
  );
}
