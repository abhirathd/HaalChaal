import type { CallService } from "../calls/call-service";
import type { DemoStore } from "../data/demo-store";
import type { HandlerMap } from "../lib/handler";
import { agentHandlers } from "./agent";
import { callHandlers } from "./calls";
import { parentHandlers } from "./parents";
import { todayHandlers } from "./today";

/**
 * Every implemented endpoint. Add a handler file per resource and spread it here.
 * Endpoints not listed answer 501 until someone builds them (see `pnpm contracts:status`).
 */
export function createHandlers(store: DemoStore, calls: CallService): HandlerMap {
  return {
    ...parentHandlers(store),
    ...agentHandlers(store),
    ...callHandlers(store, calls),
    ...todayHandlers(store, calls),
  };
}
