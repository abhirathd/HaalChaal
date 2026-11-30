import type { ParentSummary } from "@haalchaal/contracts";
import type { DemoStore } from "../data/demo-store";
import type { HandlerMap } from "../lib/handler";
import { notFound } from "../lib/http-error";

export function parentHandlers(store: DemoStore) {
  const findParent = (parentId: string) => {
    const parent = store.readParent();
    if (parentId !== parent.id) throw notFound(`Parent ${parentId}`);
    return parent;
  };

  return {
    "parents.list": () => {
      const { id, name, addressAs, city, status } = store.readParent();
      const summary: ParentSummary = { id, name, addressAs, city, status };
      return [summary];
    },

    "parents.get": ({ params }) => findParent(params.parentId),

    // Saved to the database, so the call scheduler dials at the times she was given in Settings.
    "parents.update": async ({ params, body }) => {
      findParent(params.parentId);
      return store.updateParent(body);
    },
  } satisfies HandlerMap;
}
