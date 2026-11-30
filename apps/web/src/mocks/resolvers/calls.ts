import type { CallSummary } from "@haalchaal/contracts";
import { istDateTimeAfter } from "@haalchaal/contracts/fixtures";
import { MockError } from "../mock-error";
import { newId, requireOwned, requireParent, type MockDatabase } from "../db/database";
import { advanceLiveCall } from "../db/live-call";
import type { MockResolvers } from "./types";

export function callResolvers(db: MockDatabase) {
  return {
    "calls.list": ({ params }, context) => {
      const record = requireParent(db, context, params.parentId);
      advanceLiveCall(record, context.now);
      return record.calls;
    },
    "calls.get": ({ params }, context) => {
      const { record } = requireOwned(db, context, (r) => r.callDetails, params.callId, "Call");
      advanceLiveCall(record, context.now);
      // advanceLiveCall replaces the call's detail, so read it again.
      const { item } = requireOwned(db, context, (r) => r.callDetails, params.callId, "Call");
      return record.parent.transcriptsVisible ? item : { ...item, transcript: null };
    },
    "calls.start": ({ params }, context) => {
      const record = requireParent(db, context, params.parentId);
      advanceLiveCall(record, context.now);
      if (record.liveCallId) {
        throw new MockError("CONFLICT", "A call is already in progress. Wait for it to end.");
      }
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
      record.liveCallId = call.id;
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
    "messages.create": ({ params, body }, context) => {
      const record = requireParent(db, context, params.parentId);
      const message = {
        id: newId("msg"),
        parentId: record.parent.id,
        text: body.text,
        createdAt: istDateTimeAfter(context.now.toISOString(), 0),
        status: "waiting" as const,
      };
      record.messages = [message, ...record.messages];
      return message;
    },
    "stories.list": ({ params }, context) => requireParent(db, context, params.parentId).stories,
  } satisfies Partial<MockResolvers>;
}
