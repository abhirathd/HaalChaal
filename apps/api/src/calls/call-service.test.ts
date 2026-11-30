import { describe, expect, it, vi } from "vitest";
import { createDemoStore } from "../data/demo-store";
import type { HollrClient, HollrConversation } from "../hollr/client";
import { createCallService } from "./call-service";

const START = new Date("2026-11-30T02:30:00Z"); // 08:00 in India
const PARENT_NUMBER = "+919820000000"; // the fixture's "+91 98200 00000"

function setup() {
  let current = START;
  /** What HollrAI would list; tests replace `conversations` to play a call forward. */
  const hollr = { conversations: [] as HollrConversation[] };
  const makeCall = vi.fn<HollrClient["makeCall"]>(async () => undefined);
  const client: HollrClient = {
    makeCall,
    listConversations: async () => hollr.conversations,
  };
  const store = createDemoStore({ now: START });
  const service = createCallService({ store, hollr: client, now: () => current });
  const advance = (seconds: number) => {
    current = new Date(current.getTime() + seconds * 1000);
  };
  return { hollr, makeCall, service, advance };
}

describe("call service", () => {
  it("rings her number and shows the call as queued", async () => {
    const { makeCall, service } = setup();

    const { callId } = await service.startCall("daily_checkin");

    expect(makeCall).toHaveBeenCalledWith({
      to: PARENT_NUMBER,
      metadata: { parentId: "par_sunita", callType: "daily_checkin" },
    });
    expect(await service.get(callId)).toMatchObject({ status: "queued", transcript: [] });
  });

  it("follows the call into HollrAI's conversation and keeps its id", async () => {
    const { hollr, service, advance } = setup();
    const { callId } = await service.startCall("daily_checkin");

    hollr.conversations = [
      {
        id: "conv-1",
        toNumber: PARENT_NUMBER,
        status: "in-progress",
        createdAt: new Date(START.getTime() + 5000).toISOString(),
        messages: [
          { role: "assistant", content: "Namaste Aai" },
          { role: "user", content: "Haan, theek hoon" },
        ],
      },
    ];
    advance(10);

    const call = await service.get(callId);
    expect(call).toMatchObject({ id: callId, status: "in_progress" });
    expect(call?.transcript).toHaveLength(2);
    expect((await service.list()).filter((item) => item.id === callId)).toHaveLength(1);
  });

  it("refuses a second call while one is on", async () => {
    const { service } = setup();
    await service.startCall("daily_checkin");

    await expect(service.startCall("daily_checkin")).rejects.toMatchObject({ code: "CONFLICT" });
  });

  it("gives up on a call that never appears once it should be over", async () => {
    const { service, advance } = setup();
    const { callId } = await service.startCall("daily_checkin");

    advance(13 * 60);

    expect(await service.get(callId)).toMatchObject({ status: "no_answer" });
  });

  it("keeps another number's conversations out of her call log", async () => {
    const { hollr, service, advance } = setup();
    hollr.conversations = [
      { id: "other", toNumber: "+14155550123", status: "completed", duration: 60 },
    ];
    advance(10);

    const ids = (await service.list()).map((call) => call.id);

    expect(ids).not.toContain("cal_other");
  });

  it("says calling is not set up when there is no HollrAI key", async () => {
    const store = createDemoStore();
    const service = createCallService({ store, hollr: null });

    await expect(service.startCall("daily_checkin")).rejects.toMatchObject({
      code: "INTERNAL",
      message: expect.stringContaining("HOLLR_API_KEY"),
    });
  });

  it("reports today's call as on the call, then done", async () => {
    const { hollr, service, advance } = setup();
    expect(await service.todayState()).toBeNull();

    await service.startCall("daily_checkin");
    expect(await service.todayState()).toMatchObject({ status: "in_progress" });

    hollr.conversations = [
      {
        id: "conv-1",
        toNumber: PARENT_NUMBER,
        status: "completed",
        duration: 240,
        createdAt: new Date(START.getTime() + 5000).toISOString(),
      },
    ];
    advance(10);
    expect(await service.todayState()).toMatchObject({ status: "done", durationSeconds: 240 });
  });
});
