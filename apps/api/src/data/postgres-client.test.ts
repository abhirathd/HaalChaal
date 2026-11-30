import { PGlite } from "@electric-sql/pglite";
import { PGLiteSocketServer } from "@electric-sql/pglite-socket";
import { afterAll, beforeAll, beforeEach, describe, expect, it } from "vitest";
import { connectPostgres, type Db } from "./db";
import { openRepository } from "./repository";
import { TABLE_NAMES } from "./schema";

/**
 * The same SQL as production, sent through the real `postgres` client (the one that talks to
 * Supabase) to an in-process server. Running SQL straight on the engine, as the other tests do,
 * hid a bug: the client stored JSON text as a JSON string, which only shows up through the client.
 */
const port = 54_000 + Math.floor(Math.random() * 900);
const engine = new PGlite();
const server = new PGLiteSocketServer({ db: engine, port, maxConnections: 5 });
let db: Db;

beforeAll(async () => {
  await server.start();
  db = connectPostgres(`postgresql://postgres:postgres@127.0.0.1:${port}/postgres`);
}, 60_000);
beforeEach(async () => {
  await db.query(`drop table if exists ${TABLE_NAMES.join(", ")} cascade`);
});
afterAll(async () => {
  await db.close();
  await server.stop();
  await engine.close();
});

const NOW = new Date("2026-11-30T02:30:00Z");

describe("repository through the postgres client", () => {
  it("stores JSON as objects, not as JSON strings", async () => {
    await openRepository(db, { now: NOW });

    const rows = await db.query(
      `select 'parents' as source, jsonb_typeof(profile) as json_type from parents
       union all select 'seed_documents', jsonb_typeof(body) from seed_documents
       union all select 'seed_calls', jsonb_typeof(detail) from seed_calls`,
    );

    // The bug stored a JSON string; a seeded document may be an object or, like the medicine
    // list, an array.
    expect(rows.length).toBeGreaterThan(3);
    expect(rows.map((row) => row.json_type)).not.toContain("string");
    expect(rows.every((row) => ["object", "array"].includes(String(row.json_type)))).toBe(true);
  });

  it("seeds the demo parent with the real number, then reads and updates her", async () => {
    const repository = await openRepository(db, { now: NOW, parentPhone: "+919876543210" });

    expect(await repository.readParent()).toMatchObject({
      name: "Sunita Joshi",
      phone: "+919876543210",
    });
    await repository.updateParent({ callTimes: ["06:00"] });
    expect((await repository.readParent()).callTimes).toEqual(["06:00"]);
    const restarted = await openRepository(db, { now: NOW });
    expect((await restarted.readParent()).callTimes).toEqual(["06:00"]);
  });

  it("reads today's board, the agent context and the seeded call log", async () => {
    const repository = await openRepository(db, { now: NOW });

    expect(await repository.readTodaySnapshot()).toMatchObject({ parentId: "par_sunita" });
    expect((await repository.readParentNotes("par_sunita")).familyFacts).toHaveLength(1);
    expect(await repository.readMedicines("par_sunita")).toHaveLength(2);
    expect((await repository.seedCalls()).length).toBeGreaterThan(0);
  });

  it("keeps a requested call, its conversation and its link", async () => {
    const repository = await openRepository(db, { now: NOW });
    const startedAt = "2026-11-30T02:30:00.000Z";

    await repository.addStartedCall(
      { id: "cal_1", type: "daily_checkin", startedAt, conversationId: null },
      new Date("2026-11-01T00:00:00Z"),
    );
    await repository.saveConversations([
      { id: "conv-1", status: "completed", createdAt: "2026-11-30T02:30:05.000Z" },
    ]);
    await repository.linkConversations(new Map([["cal_1", "conv-1"]]));

    expect(await repository.startedCalls()).toEqual([
      { id: "cal_1", type: "daily_checkin", startedAt, conversationId: "conv-1" },
    ]);
    expect((await repository.conversations()).map((c) => c.id)).toEqual(["conv-1"]);
  });
});
