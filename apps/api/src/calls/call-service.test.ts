import { afterAll, beforeAll, describe, expect, it, vi } from "vitest";
import { openRepository } from "../data/repository";
import { createTestDatabase } from "../data/test-database";
import type { HollrClient, HollrConversation } from "../hollr/client";
import { createCallService } from "./call-service";

const START = new Date("2026-11-30T02:30:00Z"); // 08:00 in India
const PARENT_NUMBER = "+919820000000"; // the fixture's "+91 98200 00000"

const database = createTestDatabase();
beforeAll(() => database.ready, 60_000);
afterAll(() => database.db.close());

async function setup() {
  await database.reset();
  let current = START;
  /** What HollrAI would list; tests replace `conversations` to play a call forward. */
  const hollr = { conversations: [] as HollrConversation[] };
  const makeCall = vi.fn<HollrClient["makeCall"]>(async () => undefined);
  const client: HollrClient = {
    makeCall,
    listConversations: async () => hollr.conversations,
  };
  const repository = await openRepository(database.db, { now: START });
  const service = createCallService({ repository, hollr: client, now: () => current });
  const advance = (seconds: number) => {
    current = new Date(current.getTime() + seconds * 1000);
  };
  return { hollr, makeCall, service, advance, repository };
}

describe("call service", () => {
  it("rings her number, and shows nothing about the call until it has finished", async () => {
    const { makeCall, service } = await setup();

    const { callId } = await service.startCall("daily_checkin");

    expect(makeCall).toHaveBeenCalledWith({
      to: PARENT_NUMBER,
      metadata: expect.objectContaining({ parentId: "par_sunita", callType: "daily_checkin" }),
    });
    expect(await service.get(callId)).toBeNull();
    expect((await service.list()).map((call) => call.id)).not.toContain(callId);
  });

  it("shows no call as ringing, queued or in progress, whatever HollrAI says while it is on", async () => {
    const { hollr, service, advance } = await setup();
    await service.startCall("daily_checkin");

    for (const status of ["queued", "ringing", "in-progress", "wibble"]) {
      hollr.conversations = [
        {
          id: "conv-1",
          toNumber: PARENT_NUMBER,
          status,
          createdAt: new Date(START.getTime() + 5000).toISOString(),
        },
      ];
      advance(5);

      const statuses = (await service.list()).map((call) => call.status);
      expect(statuses).not.toContain("queued");
      expect(statuses).not.toContain("ringing");
      expect(statuses).not.toContain("in_progress");
    }
  });

  it("shows the call, with its transcript and its own id, once HollrAI says it finished", async () => {
    const { hollr, service, advance } = await setup();
    const { callId } = await service.startCall("daily_checkin");

    hollr.conversations = [
      {
        id: "conv-1",
        toNumber: PARENT_NUMBER,
        status: "completed",
        duration: 95,
        createdAt: new Date(START.getTime() + 5000).toISOString(),
        messages: [
          { role: "assistant", content: "Namaste Aai" },
          { role: "user", content: "Haan, theek hoon" },
        ],
      },
    ];
    advance(10);

    const call = await service.get(callId);
    expect(call).toMatchObject({ id: callId, status: "completed", durationSeconds: 95 });
    expect(call?.transcript).toHaveLength(2);
    expect((await service.list()).filter((item) => item.id === callId)).toHaveLength(1);
  });

  it("treats a status word it does not know as finished when HollrAI recorded a length", async () => {
    const { hollr, service, advance } = await setup();
    const { callId } = await service.startCall("daily_checkin");
    hollr.conversations = [
      {
        id: "conv-1",
        toNumber: PARENT_NUMBER,
        status: "wibble",
        duration: 60,
        createdAt: new Date(START.getTime() + 5000).toISOString(),
      },
    ];
    advance(10);

    expect(await service.get(callId)).toMatchObject({ status: "completed" });
  });

  it("keeps the call and its transcript in the database, so a restart still has them", async () => {
    const { hollr, service, advance, repository } = await setup();
    const { callId } = await service.startCall("daily_checkin");
    hollr.conversations = [
      {
        id: "conv-1",
        toNumber: PARENT_NUMBER,
        status: "completed",
        duration: 95,
        createdAt: new Date(START.getTime() + 5000).toISOString(),
        messages: [{ role: "assistant", content: "Namaste Aai" }],
      },
    ];
    advance(10);
    await service.list();

    // A new service on the same database, and HollrAI no longer listing anything.
    const restarted = createCallService({
      repository,
      hollr: { makeCall: vi.fn(), listConversations: async () => [] },
      now: () => new Date(START.getTime() + 20_000),
    });
    const call = await restarted.get(callId);

    expect(call).toMatchObject({ id: callId, status: "completed", durationSeconds: 95 });
    expect(call?.transcript).toHaveLength(1);
  });

  it("places every call it is asked for, even while an earlier one may still be on", async () => {
    const { makeCall, service } = await setup();

    const first = await service.startCall("daily_checkin");
    const second = await service.startCall("daily_checkin");
    const [third, fourth] = await Promise.all([
      service.startCall("daily_checkin"),
      service.startCall("daily_checkin"),
    ]);

    expect(makeCall).toHaveBeenCalledTimes(4);
    expect(new Set([first, second, third, fourth].map((call) => call.callId)).size).toBe(4);
  });

  it("gives up on a call that never appears once it should be over", async () => {
    const { service, advance } = await setup();
    const { callId } = await service.startCall("daily_checkin");

    advance(13 * 60);

    expect(await service.get(callId)).toMatchObject({ status: "no_answer" });
  });

  it("keeps another number's conversations out of her call log", async () => {
    const { hollr, service, advance } = await setup();
    hollr.conversations = [
      { id: "other", toNumber: "+14155550123", status: "completed", duration: 60 },
    ];
    advance(10);

    const ids = (await service.list()).map((call) => call.id);

    expect(ids).not.toContain("cal_other");
  });

  it("says calling is not set up when there is no HollrAI key", async () => {
    const { repository } = await setup();
    const service = createCallService({ repository, hollr: null });

    await expect(service.startCall("daily_checkin")).rejects.toMatchObject({
      code: "INTERNAL",
      message: expect.stringContaining("HOLLR_API_KEY"),
    });
  });

  it("reports nothing for today while the call is on, then done once it has finished", async () => {
    const { hollr, service, advance } = await setup();
    expect(await service.todayState()).toBeNull();

    await service.startCall("daily_checkin");
    expect(await service.todayState()).toBeNull();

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
