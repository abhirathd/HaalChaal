import type { EndpointId } from "@haalchaal/contracts";
import { setupWorker } from "msw/browser";
import { apiConfig } from "@/lib/api/config";
import { browserSessionStorage, loadDatabase, saveDatabase } from "./db/persistence";
import { createMockHandlers } from "./handlers";
import { createMockResolvers } from "./resolvers";

const META_TIMEOUT_MS = 1_500;
/** The API and the web app start together, so the API may need a moment before it answers. */
const META_ATTEMPTS = 3;
const META_RETRY_DELAY_MS = 700;

/** Endpoints that ring a real phone: in auto mode they are never given a pretend answer. */
const REAL_WORLD_ENDPOINTS: readonly EndpointId[] = ["calls.start"];

/** Asks the API which endpoints are built. Returns null if the API never answers. */
async function fetchImplemented(baseUrl: string): Promise<EndpointId[] | null> {
  for (let attempt = 1; attempt <= META_ATTEMPTS; attempt++) {
    try {
      const response = await fetch(`${baseUrl}/_meta/endpoints`, {
        signal: AbortSignal.timeout(META_TIMEOUT_MS),
      });
      if (response.ok) {
        const { implemented } = (await response.json()) as { implemented: EndpointId[] };
        return implemented;
      }
    } catch {
      // The API is not up yet: try again below.
    }
    if (attempt < META_ATTEMPTS) await new Promise((r) => setTimeout(r, META_RETRY_DELAY_MS));
  }
  return null;
}

/**
 * Starts mocks for the current API mode.
 * - mock: every endpoint is mocked.
 * - auto: endpoints the API has built go to the API; the rest are mocked. "Call now" always goes
 *   to the API, so a call is never pretended when the API is down.
 * - live: nothing is mocked.
 */
export async function startMocks(): Promise<void> {
  if (apiConfig.mode === "live") return;

  const isAuto = apiConfig.mode === "auto";
  const implemented = isAuto ? await fetchImplemented(apiConfig.baseUrl) : null;
  if (isAuto && implemented === null) {
    console.warn(
      `[api] The API at ${apiConfig.baseUrl} did not answer, so screens show sample data and Call now will fail. Start the API, then reload the page.`,
    );
  }
  const real = isAuto ? [...(implemented ?? []), ...REAL_WORLD_ENDPOINTS] : [];

  // Saved per tab, so a reload mid-demo keeps sign-ups and wizard-made parents.
  const storage = browserSessionStorage();
  const db = loadDatabase(storage, new Date());
  const handlers = createMockHandlers(apiConfig.baseUrl, createMockResolvers(db), {
    skip: new Set(real),
    afterWrite: () => saveDatabase(storage, db),
  });

  await setupWorker(...handlers).start({ onUnhandledFrame: "bypass", quiet: true });

  console.info(
    `[api] mode=${apiConfig.mode}. Live: ${real.join(", ") || "none"}. Everything else is mocked.`,
  );
}
