import type { DemoStore } from "../data/demo-store";
import type { HandlerMap } from "../lib/handler";
import { agentHandlers } from "./agent";
import { parentHandlers } from "./parents";

/**
 * Every implemented endpoint. Add a handler file per resource and spread it here.
 * Endpoints not listed answer 501 until someone builds them (see `pnpm contracts:status`).
 */
export function createHandlers(store: DemoStore): HandlerMap {
  return {
    ...parentHandlers(store),
    ...agentHandlers(store),
  };
}
