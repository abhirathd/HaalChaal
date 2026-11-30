import { Hono } from "hono";
import { cors } from "hono/cors";
import { logger } from "hono/logger";
import { createCallService, type CallService } from "./calls/call-service";
import { createDemoStore, type DemoStore } from "./data/demo-store";
import { createHandlers } from "./handlers";
import { HttpError } from "./lib/http-error";
import { implementedIds, mountContract } from "./lib/mount-contract";

interface AppOptions {
  store?: DemoStore;
  /** Placing and reading calls. Without one, calling is switched off (no HollrAI key). */
  calls?: CallService;
  webOrigin?: string;
  logRequests?: boolean;
}

export function createApp({
  store = createDemoStore(),
  calls = createCallService({ store, hollr: null }),
  webOrigin,
  logRequests = true,
}: AppOptions = {}) {
  const handlers = createHandlers(store, calls);
  const api = new Hono();

  if (logRequests) api.use(logger());
  api.use(cors({ origin: webOrigin ?? "http://localhost:5173" }));

  api.get("/health", (c) => c.json({ ok: true }));
  api.get("/_meta/endpoints", (c) => c.json({ implemented: implementedIds(handlers) }));

  mountContract(api, handlers);

  api.notFound((c) =>
    c.json(new HttpError("NOT_FOUND", `No route for ${c.req.method} ${c.req.path}`).toBody(), 404),
  );

  api.onError((error, c) => {
    if (error instanceof HttpError) return c.json(error.toBody(), error.status);
    console.error("[api] unhandled error", error);
    return c.json(new HttpError("INTERNAL", "Something went wrong on the server").toBody(), 500);
  });

  return new Hono().route("/api", api);
}
