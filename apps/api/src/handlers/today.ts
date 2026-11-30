import { nextCallAt } from "../calls/schedule";
import type { CallService } from "../calls/call-service";
import type { DemoStore } from "../data/demo-store";
import type { HandlerMap } from "../lib/handler";
import { notFound } from "../lib/http-error";

/**
 * Today's board. Medicines, meals and mood are still the fixtures until the post-call pipeline
 * exists; the call status comes from the real calls and the next call from the saved schedule.
 */
export function todayHandlers(store: DemoStore, calls: CallService) {
  return {
    "today.get": async ({ params }, { now }) => {
      const parent = store.readParent();
      if (params.parentId !== parent.id) throw notFound(`Parent ${params.parentId}`);

      const { todaySnapshot } = store.fixtures;
      const realCall = await calls.todayState();
      return {
        ...todaySnapshot,
        call: {
          ...(realCall ?? todaySnapshot.call),
          nextCallAt: nextCallAt(parent.callTimes, now),
        },
      };
    },
  } satisfies HandlerMap;
}
