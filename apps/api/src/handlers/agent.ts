import type { DemoStore } from "../data/demo-store";
import type { HandlerMap } from "../lib/handler";
import { notFound } from "../lib/http-error";

export function agentHandlers(store: DemoStore) {
  return {
    "agent.context": ({ params, query }) => {
      if (params.parentId !== store.readParent().id) throw notFound(`Parent ${params.parentId}`);
      return { ...store.fixtures.agentContext, callType: query.callType };
    },
  } satisfies HandlerMap;
}
