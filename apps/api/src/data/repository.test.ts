import { SUNITA_ID } from "@haalchaal/contracts/fixtures";
import { afterAll, beforeAll, beforeEach, describe, expect, it } from "vitest";
import { openRepository } from "./repository";
import { TABLE_NAMES } from "./schema";
import type { StartedCall } from "./started-call";
import { createTestDatabase } from "./test-database";

const database = createTestDatabase();
beforeAll(() => database.ready, 60_000);
beforeEach(() => database.reset());
afterAll(() => database.db.close());

const NOW = new Date("2026-11-30T02:30:00Z");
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

describe("repository: setup", () => {
  it("creates the tables twice without complaint", async () => {
    await openRepository(database.db);
    await expect(openRepository(database.db)).resolves.toBeDefined();
  });

  it("turns row level security on for every table, so Supabase's public API reads none of it", async () => {
    await openRepository(database.db);

    const rows = await database.db.query(
      "select relname, relrowsecurity from pg_class where relname = any($1::text[])",
      [`{${TABLE_NAMES.join(",")}}`],
    );

    expect(rows).toHaveLength(TABLE_NAMES.length);
    expect(rows.every((row) => row.relrowsecurity === true)).toBe(true);
  });

  it("puts the demo data in the database on first start", async () => {
    const repository = await openRepository(database.db, { now: NOW });

    expect(await repository.readParent()).toMatchObject({ id: SUNITA_ID, name: "Sunita Joshi" });
    expect(await repository.readTodaySnapshot()).toMatchObject({ parentId: SUNITA_ID });
    expect(await repository.readParentNotes(SUNITA_ID)).toMatchObject({
      familyFacts: ["Grandson Aarav, 8, lives in Pune"],
    });
    expect(await repository.readMedicines(SUNITA_ID)).toHaveLength(2);
    expect((await repository.seedCalls()).length).toBeGreaterThan(0);
  });

  it("keeps edits across a restart instead of seeding over them", async () => {
    const first = await openRepository(database.db, { now: NOW });
    await first.updateParent({ callTimes: ["06:00"] });

    const second = await openRepository(database.db, { now: NOW });

    expect((await second.readParent()).callTimes).toEqual(["06:00"]);
  });

  it("applies the real demo number at every start, not just the first", async () => {
    await openRepository(database.db, { now: NOW });

    const restarted = await openRepository(database.db, { parentPhone: "+919876543210" });

    expect((await restarted.readParent()).phone).toBe("+919876543210");
  });
});

describe("repository: what is known per parent", () => {
  it("gives a parent with nothing stored nothing, never the demo parent's family or medicines", async () => {
    const repository = await openRepository(database.db, { now: NOW });

    expect(await repository.readParentNotes("par_somebody_else")).toEqual({
      familyFacts: [],
      routine: [],
      topicsToAsk: [],
      knownStories: [],
      recentMood: [],
      recentSummary: null,
      ordering: "approve_each",
      spendLimitPaise: 0,
    });
    expect(await repository.readMedicines("par_somebody_else")).toEqual([]);
  });
});

describe("repository: the parent", () => {
  it("merges a Settings edit into her profile", async () => {
    const repository = await openRepository(database.db, { now: NOW });

    await repository.updateParent({ callTimes: ["09:15"] });
    const updated = await repository.updateParent({ maxCallMinutes: 8 });

    expect(updated).toMatchObject({
      name: "Sunita Joshi",
      callTimes: ["09:15"],
      maxCallMinutes: 8,
    });
    expect(await repository.readParent()).toEqual(updated);
  });
});

describe("repository: calls", () => {
  it("keeps a requested call and the conversation it was linked to", async () => {
    const repository = await openRepository(database.db, { now: NOW });
    await repository.addStartedCall(startedCall, new Date("2026-11-01T00:00:00Z"));

    await repository.linkConversations(new Map([["cal_1", "conv-1"]]));

    expect(await repository.startedCalls()).toEqual([{ ...startedCall, conversationId: "conv-1" }]);
  });

  it("forgets requested calls older than the cut-off", async () => {
    const repository = await openRepository(database.db, { now: NOW });
    await repository.addStartedCall(startedCall, new Date("2026-11-01T00:00:00Z"));
    const newer = { ...startedCall, id: "cal_2", startedAt: "2026-12-05T02:30:00.000Z" };

    await repository.addStartedCall(newer, new Date("2026-12-01T00:00:00Z"));

    expect((await repository.startedCalls()).map((call) => call.id)).toEqual(["cal_2"]);
  });

  it("keeps whole conversations, including fields it does not know yet, and updates them", async () => {
    const repository = await openRepository(database.db, { now: NOW });

    await repository.saveConversations([conversation]);
    await repository.saveConversations([{ ...conversation, status: "ended", duration: 120 }]);

    expect(await repository.conversations()).toEqual([
      { ...conversation, status: "ended", duration: 120 },
    ]);
  });

  it("lists conversations newest first", async () => {
    const repository = await openRepository(database.db, { now: NOW });

    await repository.saveConversations([
      { id: "old", createdAt: "2026-11-29T02:00:00.000Z" },
      { id: "new", createdAt: "2026-11-30T02:00:00.000Z" },
    ]);

    expect((await repository.conversations()).map((c) => c.id)).toEqual(["new", "old"]);
  });

  it("remembers fired schedule slots and ignores the same slot twice", async () => {
    const repository = await openRepository(database.db, { now: NOW });

    await repository.markSlotFired("2026-11-30T08:00");
    await repository.markSlotFired("2026-11-30T08:00");

    expect(await repository.firedSlots()).toEqual(["2026-11-30T08:00"]);
  });
});
