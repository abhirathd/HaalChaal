import { istDate } from "@haalchaal/contracts/fixtures";
import type { CallService } from "../calls/call-service";
import { nextCallAt } from "../calls/schedule";
import type { Repository } from "../data/repository";
import type { HandlerMap } from "../lib/handler";
import { notFound } from "../lib/http-error";

/**
 * Today's board. Medicines, meals and mood are seeded demo data until the post-call pipeline
 * exists; the call status comes from the real calls and the next call from the saved schedule.
 */
export function todayHandlers(repository: Repository, calls: CallService) {
  return {
    "today.get": async ({ params }, { now }) => {
      const [parent, snapshot, realCall] = await Promise.all([
        repository.readParent(),
        repository.readTodaySnapshot(),
        calls.todayState(),
      ]);
      if (params.parentId !== parent.id) throw notFound(`Parent ${params.parentId}`);

      return {
        ...snapshot,
        date: istDate(now),
        call: { ...(realCall ?? snapshot.call), nextCallAt: nextCallAt(parent.callTimes, now) },
      };
    },
  } satisfies HandlerMap;
}
