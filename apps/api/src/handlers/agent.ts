import { buildAgentContext } from "../agent/agent-context";
import type { Repository } from "../data/repository";
import type { HandlerMap } from "../lib/handler";

export function agentHandlers(repository: Repository) {
  return {
    "agent.context": ({ params, query }, { now }) =>
      buildAgentContext(repository, params.parentId, query.callType, now),
  } satisfies HandlerMap;
}
