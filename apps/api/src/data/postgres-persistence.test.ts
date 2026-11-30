import { PGlite } from "@electric-sql/pglite";
import { afterAll, beforeAll, beforeEach, describe, expect, it } from "vitest";
import type { Db, Row } from "./db";
import { loadDemoStore } from "./demo-store";
import { openPostgresPersistence } from "./postgres-persistence";
import type { Persistence, StartedCall } from "./persisted-state";

// A real Postgres engine running in this process, so the SQL is checked without Supabase.
const engine = new PGlite();
const db: Db = {
  query: async (text, params = []) => (await engine.query<Row>(text, [...params])).rows,
  close: () => engine.close(),
};

const PARENT_ID = "par_sunita";
const startedCall: StartedCall = {
  id: "cal_1",
  type: "daily_checkin",
  startedAt: "2026-11-30T02:30:00.000Z",
  conversationId: null,
};
const conversation = {
  id: "conv-1",
  toNumber: "+919820000000",
  status: "completed",
  duration: 95,
  createdAt: "2026-11-30T02:30:05.000Z",
  messages: [{ role: "assistant", content: "Namaste Aai" }],
  somethingHollrAddsLater: { kept: true },
};

let persistence: Persistence;
beforeAll(async () => {
  persistence = await openPostgresPersistence(db);
});
beforeEach(async () => {
  await db.query("truncate started_calls, hollr_conversations, fired_call_slots, parent_settings");
});
afterAll(() => db.close());

describe("Postgres persistence", () => {
  it("creates the tables twice without complaint", async () => {
    await expect(openPostgresPersistence(db)).resolves.toBeDefined();
  });

  it("turns row level security on for every table, so Supabase's public API reads none of it", async () => {
    const rows = await db.query(
      `select relname, relrowsecurity from pg_class
       where relname in ('started_calls', 'hollr_conversations', 'fired_call_slots', 'parent_settings')`,
    );
    expect(rows).toHaveLength(4);
    expect(rows.every((row) => row.relrowsecurity === true)).toBe(true);
  });

  it("starts empty", async () => {
    expect(await persistence.load(PARENT_ID)).toEqual({
      parentPatch: {},
      startedCalls: [],
      firedSlots: [],
      conversations: [],
    });
  });

  it("keeps a requested call and the conversation it was linked to", async () => {
    await persistence.addStartedCall(startedCall, new Date("2026-11-01T00:00:00Z"));
    await persistence.linkConversation("cal_1", "conv-1");

    const { startedCalls } = await persistence.load(PARENT_ID);

    expect(startedCalls).toEqual([{ ...startedCall, conversationId: "conv-1" }]);
  });

  it("forgets requested calls older than the cut-off", async () => {
    await persistence.addStartedCall(startedCall, new Date("2026-11-01T00:00:00Z"));
    const newer = { ...startedCall, id: "cal_2", startedAt: "2026-12-05T02:30:00.000Z" };

    await persistence.addStartedCall(newer, new Date("2026-12-01T00:00:00Z"));

    expect((await persistence.load(PARENT_ID)).startedCalls.map((call) => call.id)).toEqual([
      "cal_2",
    ]);
  });

  it("keeps whole conversations, including fields it does not know yet, and updates them", async () => {
    await persistence.saveConversations([conversation]);
    await persistence.saveConversations([{ ...conversation, status: "ended", duration: 120 }]);

    const { conversations } = await persistence.load(PARENT_ID);

    expect(conversations).toEqual([{ ...conversation, status: "ended", duration: 120 }]);
  });

  it("remembers fired schedule slots and ignores the same slot twice", async () => {
    await persistence.addFiredSlot("2026-11-30T08:00");
    await persistence.addFiredSlot("2026-11-30T08:00");

    expect((await persistence.load(PARENT_ID)).firedSlots).toEqual(["2026-11-30T08:00"]);
  });

  it("keeps Settings edits for the parent", async () => {
    await persistence.saveParentPatch(PARENT_ID, { callTimes: ["09:15"] });
    await persistence.saveParentPatch(PARENT_ID, {
      callTimes: ["09:15", "18:00"],
      maxCallMinutes: 8,
    });

    expect((await persistence.load(PARENT_ID)).parentPatch).toEqual({
      callTimes: ["09:15", "18:00"],
      maxCallMinutes: 8,
    });
  });

  it("lets a restarted store carry on where the last one stopped", async () => {
    const first = await loadDemoStore({ persistence });
    await first.updateParent({ callTimes: ["06:00"] });
    await first.addStartedCall(startedCall, new Date("2026-11-01T00:00:00Z"));
    await first.saveConversations([conversation]);
    await first.markSlotFired("2026-11-30T06:00");

    const second = await loadDemoStore({ persistence });

    expect(second.readParent().callTimes).toEqual(["06:00"]);
    expect(second.startedCalls().map((call) => call.id)).toEqual(["cal_1"]);
    expect(second.conversations().map((c) => c.id)).toEqual(["conv-1"]);
    expect(second.firedSlots()).toEqual(["2026-11-30T06:00"]);
  });
});
