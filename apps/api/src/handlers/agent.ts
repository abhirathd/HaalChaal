import type { DemoStore } from "../data/demo-store";
import type { HandlerMap } from "../lib/handler";
import { notFound } from "../lib/http-error";

export function agentHandlers(store: DemoStore) {
  const { fixtures } = store;

  return {
    "agent.context": ({ params, query }) => {
      if (params.parentId !== fixtures.parent.id) throw notFound(`Parent ${params.parentId}`);
      return { ...fixtures.agentContext, callType: query.callType };
    },
  } satisfies HandlerMap;
}
