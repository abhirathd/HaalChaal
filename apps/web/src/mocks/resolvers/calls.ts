import type { CallSummary } from "@haalchaal/contracts";
import { istDateTimeAfter } from "@haalchaal/contracts/fixtures";
import { newId, requireOwned, requireParent, type MockDatabase } from "../db/database";
import type { MockResolvers } from "./types";

export function callResolvers(db: MockDatabase) {
  return {
    "calls.list": ({ params }) => requireParent(db, params.parentId).calls,
    "calls.get": ({ params }) => {
      const { record, item } = requireOwned(db, (r) => r.callDetails, params.callId, "Call");
      return record.parent.transcriptsVisible ? item : { ...item, transcript: null };
    },
    "calls.start": ({ params }, context) => {
      const record = requireParent(db, params.parentId);
      const call: CallSummary = {
        id: newId("cal"),
        type: "daily_checkin",
        direction: "outbound",
        status: "queued",
        startedAt: istDateTimeAfter(context.now.toISOString(), 0),
        durationSeconds: 0,
        languages: [],
        summary: null,
      };
      record.calls = [call, ...record.calls];
      record.callDetails = [
        {
          ...call,
          parentId: record.parent.id,
          endedAt: null,
          longSummary: null,
          familyMessage: null,
          recordingUrl: null,
          transcript: [],
        },
        ...record.callDetails,
      ];
      return { callId: call.id, status: "queued" as const };
    },
    "stories.list": ({ params }) => requireParent(db, params.parentId).stories,
  } satisfies Partial<MockResolvers>;
}
