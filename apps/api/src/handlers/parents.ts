import type { ParentSummary } from "@haalchaal/contracts";
import type { Repository } from "../data/repository";
import type { HandlerMap } from "../lib/handler";
import { notFound } from "../lib/http-error";

export function parentHandlers(repository: Repository) {
  const findParent = async (parentId: string) => {
    const parent = await repository.readParent();
    if (parentId !== parent.id) throw notFound(`Parent ${parentId}`);
    return parent;
  };

  return {
    "parents.list": async () => {
      const { id, name, addressAs, city, status } = await repository.readParent();
      const summary: ParentSummary = { id, name, addressAs, city, status };
      return [summary];
    },

    "parents.get": ({ params }) => findParent(params.parentId),

    // Saved to the database, so the call scheduler dials at the times she was given in Settings.
    "parents.update": async ({ params, body }) => {
      await findParent(params.parentId);
      return repository.updateParent(body);
    },
  } satisfies HandlerMap;
}
