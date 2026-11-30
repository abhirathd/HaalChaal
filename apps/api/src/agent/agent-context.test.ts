import { AgentContext } from "@haalchaal/contracts";
import { afterAll, beforeAll, beforeEach, describe, expect, it } from "vitest";
import { openRepository, type Repository } from "../data/repository";
import { createTestDatabase } from "../data/test-database";
import { buildAgentContext } from "./agent-context";

// 08:05 in India
const NOW = new Date("2026-11-30T02:35:00Z");
const PARENT_ID = "par_sunita";

const database = createTestDatabase();
let repository: Repository;
beforeAll(() => database.ready, 60_000);
beforeEach(async () => {
  await database.reset();
  repository = await openRepository(database.db, { now: NOW });
});
afterAll(() => database.db.close());

describe("buildAgentContext", () => {
  it("matches the contract and stamps the call with the time in India", async () => {
    const context = await buildAgentContext(repository, PARENT_ID, "daily_checkin", NOW);

    expect(AgentContext.safeParse(context).success).toBe(true);
    expect(context).toMatchObject({
      parentId: PARENT_ID,
      callType: "daily_checkin",
      localTime: "08:05",
      date: "2026-11-30",
    });
  });

  it("takes her family, routine, topics, stories and mood from what is stored for her", async () => {
    const context = await buildAgentContext(repository, PARENT_ID, "daily_checkin", NOW);

    expect(context.familyFacts).toEqual(["Grandson Aarav, 8, lives in Pune"]);
    expect(context.topicsToAsk).toContain("Cooking for Ganpati");
    expect(context.knownStories).toEqual(["Wedding in Nashik, 1975"]);
    expect(context.recentMood).toEqual([3, 2, 3, 3]);
  });

  it("follows the persona and tone saved in Settings", async () => {
    await repository.updateParent({ persona: { name: "Mira", gender: "male", tone: "playful" } });

    const context = await buildAgentContext(repository, PARENT_ID, "daily_checkin", NOW);

    expect(context.persona).toMatchObject({ name: "Mira", gender: "male", tone: "playful" });
  });

  it("follows how she is addressed, her language, conditions and memory flag", async () => {
    await repository.updateParent({
      addressAs: "Maa",
      primaryLanguage: "hi",
      conditions: ["diabetes"],
      dementiaFlag: true,
    });

    const { parent } = await buildAgentContext(repository, PARENT_ID, "daily_checkin", NOW);

    expect(parent).toMatchObject({
      addressAs: "Maa",
      primaryLanguage: "hi",
      conditions: ["diabetes"],
      dementiaFlag: true,
    });
  });

  it("follows the optional parts of the call the family switched off", async () => {
    await repository.updateParent({
      features: { affirmations: false, moodRemedies: false, whatsapp: false },
    });

    const { features } = await buildAgentContext(repository, PARENT_ID, "daily_checkin", NOW);

    expect(features).toMatchObject({ affirmations: false, moodRemedies: false });
  });

  it("carries the call type it was asked for", async () => {
    const context = await buildAgentContext(repository, PARENT_ID, "callback", NOW);

    expect(context.callType).toBe("callback");
  });

  it("refuses a parent it has no profile for", async () => {
    await expect(
      buildAgentContext(repository, "par_somebody_else", "daily_checkin", NOW),
    ).rejects.toMatchObject({ code: "NOT_FOUND" });
  });
});
