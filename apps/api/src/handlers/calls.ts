import type { CallService } from "../calls/call-service";
import type { Repository } from "../data/repository";
import type { HandlerMap } from "../lib/handler";
import { notFound } from "../lib/http-error";

/** The Call now button, the call log, and one call with its transcript. */
export function callHandlers(repository: Repository, calls: CallService) {
  const requireParent = async (parentId: string) => {
    const parent = await repository.readParent();
    if (parentId !== parent.id) throw notFound(`Parent ${parentId}`);
  };

  return {
    "calls.list": async ({ params }) => {
      await requireParent(params.parentId);
      return calls.list();
    },

    "calls.get": async ({ params }) => {
      const [call, parent] = await Promise.all([calls.get(params.callId), repository.readParent()]);
      if (!call) throw notFound(`Call ${params.callId}`);
      return parent.transcriptsVisible ? call : { ...call, transcript: null };
    },

    "calls.start": async ({ params }) => {
      await requireParent(params.parentId);
      const { callId } = await calls.startCall("daily_checkin");
      return { callId, status: "queued" as const };
    },
  } satisfies HandlerMap;
}
