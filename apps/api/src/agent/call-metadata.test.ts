import { afterAll, beforeAll, beforeEach, describe, expect, it } from "vitest";
import { openRepository, type Repository } from "../data/repository";
import { createTestDatabase } from "../data/test-database";
import { buildCallMetadata } from "./call-metadata";

const MORNING = new Date("2026-11-30T02:35:00Z"); // 08:05 in India
const EVENING = new Date("2026-11-30T14:00:00Z"); // 19:30 in India
const PARENT_ID = "par_sunita";

const database = createTestDatabase();
let repository: Repository;
beforeAll(() => database.ready, 60_000);
beforeEach(async () => {
  await database.reset();
  repository = await openRepository(database.db, { now: MORNING });
});
afterAll(() => database.db.close());

describe("buildCallMetadata", () => {
  it("carries the brief, which parent it is, what kind of call, and what to call her", async () => {
    const metadata = await buildCallMetadata(repository, PARENT_ID, "daily_checkin", MORNING);

    expect(Object.keys(metadata).sort()).toEqual(["brief", "callType", "name", "parentId"]);
    expect(metadata).toMatchObject({
      parentId: PARENT_ID,
      callType: "daily_checkin",
      name: "Aai",
    });
    expect(metadata.brief).toContain("# CALL BRIEF");
  });

  it("always sends name, and it is the same value the brief says to address her as", async () => {
    await repository.updateParent({ addressAs: "Maa" });

    const metadata = await buildCallMetadata(repository, PARENT_ID, "callback", MORNING);

    expect(metadata.name).toBe("Maa");
    expect(metadata.brief).toContain('Address them as "Maa"');
  });

  it("sends only text, since HollrAI forwards it as is", async () => {
    const metadata = await buildCallMetadata(repository, PARENT_ID, "daily_checkin", MORNING);

    expect(Object.values(metadata).every((value) => typeof value === "string")).toBe(true);
  });

  it("writes a brief with no tools, because HollrAI has none", async () => {
    const { brief } = await buildCallMetadata(repository, PARENT_ID, "daily_checkin", MORNING);

    expect(brief).toContain("Medicine orders: you cannot place orders.");
    expect(brief).not.toMatch(/medicine_id|save_fact|create the order/);
  });

  it("differs between the morning and the evening call", async () => {
    const morning = await buildCallMetadata(repository, PARENT_ID, "daily_checkin", MORNING);
    const evening = await buildCallMetadata(repository, PARENT_ID, "daily_checkin", EVENING);

    expect(morning.brief).toContain("local time 08:05");
    expect(morning.brief).toContain(
      "Medicines due: Metformin 500 mg at 08:00; Amlodipine 5 mg at 08:00.",
    );
    expect(morning.brief).toContain("Next call: 19:30.");
    expect(evening.brief).toContain("local time 19:30");
    expect(evening.brief).toContain("Medicines due: Metformin 500 mg at 20:00.");
    expect(evening.brief).toContain("for dinner");
    expect(evening.brief).toContain("Next call: 08:00.");
  });

  it("follows what the family changed in Settings", async () => {
    await repository.updateParent({
      persona: { name: "Mira", gender: "male", tone: "firm" },
      addressAs: "Papa",
    });

    const { brief } = await buildCallMetadata(repository, PARENT_ID, "daily_checkin", MORNING);

    expect(brief).toContain("You are Mira, speaking as a male. Tone: firm.");
    expect(brief).toContain('Address them as "Papa"');
  });
});
