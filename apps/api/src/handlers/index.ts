import type { CallService } from "../calls/call-service";
import type { Repository } from "../data/repository";
import type { HandlerMap } from "../lib/handler";
import { agentHandlers } from "./agent";
import { callHandlers } from "./calls";
import { parentHandlers } from "./parents";
import { todayHandlers } from "./today";

/**
 * Every implemented endpoint. Add a handler file per resource and spread it here.
 * Endpoints not listed answer 501 until someone builds them (see `pnpm contracts:status`).
 */
export function createHandlers(repository: Repository, calls: CallService): HandlerMap {
  return {
    ...parentHandlers(repository),
    ...agentHandlers(repository),
    ...callHandlers(repository, calls),
    ...todayHandlers(repository, calls),
  };
}
