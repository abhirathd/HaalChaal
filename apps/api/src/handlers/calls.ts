import type { CallService } from "../calls/call-service";
import type { DemoStore } from "../data/demo-store";
import type { HandlerMap } from "../lib/handler";
import { notFound } from "../lib/http-error";

/** The Call now button, the call log, and one call with its transcript. */
export function callHandlers(store: DemoStore, calls: CallService) {
  const requireParent = (parentId: string) => {
    const parent = store.readParent();
    if (parentId !== parent.id) throw notFound(`Parent ${parentId}`);
  };

  return {
    "calls.list": async ({ params }) => {
      requireParent(params.parentId);
      return calls.list();
    },

    "calls.get": async ({ params }) => {
      const call = await calls.get(params.callId);
      if (!call) throw notFound(`Call ${params.callId}`);
      return store.readParent().transcriptsVisible ? call : { ...call, transcript: null };
    },

    "calls.start": async ({ params }) => {
      requireParent(params.parentId);
      const { callId } = await calls.startCall("daily_checkin");
      return { callId, status: "queued" as const };
    },
  } satisfies HandlerMap;
}
