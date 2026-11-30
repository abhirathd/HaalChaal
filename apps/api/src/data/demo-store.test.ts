import { describe, expect, it, vi } from "vitest";
import { createDemoStore } from "./demo-store";
import { createMemoryPersistence, type Persistence } from "./persisted-state";

/** A database that fails every save, to see what the store does about it. */
function failingPersistence(): Persistence {
  const fail = async () => {
    throw new Error("database is down");
  };
  return {
    ...createMemoryPersistence(),
    saveParentPatch: fail,
    addStartedCall: fail,
    linkConversation: fail,
    saveConversations: fail,
    addFiredSlot: fail,
  };
}

describe("demo store", () => {
  it("applies Settings edits over the demo parent", async () => {
    const store = createDemoStore();

    await store.updateParent({ callTimes: ["09:15"] });
    await store.updateParent({ maxCallMinutes: 8 });

    expect(store.readParent()).toMatchObject({
      name: "Sunita Joshi",
      callTimes: ["09:15"],
      maxCallMinutes: 8,
    });
  });

  it("uses the real demo number instead of the placeholder", () => {
    const store = createDemoStore({ parentPhone: "+919876543210" });
    expect(store.readParent().phone).toBe("+919876543210");
  });

  it("writes each change to the database as it happens", async () => {
    const persistence = createMemoryPersistence();
    const saveParentPatch = vi.spyOn(persistence, "saveParentPatch");
    const addFiredSlot = vi.spyOn(persistence, "addFiredSlot");
    const store = createDemoStore({ persistence });

    await store.updateParent({ callTimes: ["09:15"] });
    await store.markSlotFired("2026-11-30T09:15");

    expect(saveParentPatch).toHaveBeenCalledWith("par_sunita", { callTimes: ["09:15"] });
    expect(addFiredSlot).toHaveBeenCalledWith("2026-11-30T09:15");
  });

  it("keeps working from memory when the database cannot be saved to", async () => {
    vi.spyOn(console, "error").mockImplementation(() => undefined);
    const store = createDemoStore({ persistence: failingPersistence() });

    await store.updateParent({ callTimes: ["09:15"] });
    await store.markSlotFired("2026-11-30T09:15");

    expect(store.readParent().callTimes).toEqual(["09:15"]);
    expect(store.firedSlots()).toEqual(["2026-11-30T09:15"]);
    expect(console.error).toHaveBeenCalled();
  });

  it("keeps only today's fired slots", async () => {
    const store = createDemoStore();

    await store.markSlotFired("2026-11-29T19:30");
    await store.markSlotFired("2026-11-30T08:00");

    expect(store.firedSlots()).toEqual(["2026-11-30T08:00"]);
  });

  it("merges conversations by id, newest first, so older ones are not lost", async () => {
    const store = createDemoStore();

    await store.saveConversations([
      { id: "a", createdAt: "2026-11-30T02:00:00Z", status: "completed" },
      { id: "b", createdAt: "2026-11-30T03:00:00Z", status: "completed" },
    ]);
    await store.saveConversations([
      { id: "a", createdAt: "2026-11-30T02:00:00Z", status: "ended" },
    ]);

    expect(store.conversations().map((c) => [c.id, c.status])).toEqual([
      ["b", "completed"],
      ["a", "ended"],
    ]);
  });

  it("links a requested call to its conversation", async () => {
    const store = createDemoStore();
    await store.addStartedCall(
      {
        id: "cal_1",
        type: "daily_checkin",
        startedAt: "2026-11-30T02:30:00.000Z",
        conversationId: null,
      },
      new Date("2026-11-01T00:00:00Z"),
    );

    await store.linkConversations(new Map([["cal_1", "conv-1"]]));

    expect(store.startedCalls()[0]?.conversationId).toBe("conv-1");
  });
});
