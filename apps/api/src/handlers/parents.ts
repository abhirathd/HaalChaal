import type { DemoStore } from "../data/demo-store";
import type { HandlerMap } from "../lib/handler";
import { notFound } from "../lib/http-error";

export function parentHandlers(store: DemoStore) {
  const { fixtures } = store;

  const findParent = (parentId: string) => {
    if (parentId !== fixtures.parent.id) throw notFound(`Parent ${parentId}`);
    return fixtures.parent;
  };

  return {
    "parents.list": () => [fixtures.parentSummary],

    "parents.get": ({ params }) => findParent(params.parentId),

    "today.get": ({ params }) => {
      findParent(params.parentId);
      return fixtures.todaySnapshot;
    },
  } satisfies HandlerMap;
}
