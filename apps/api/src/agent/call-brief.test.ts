import type { AgentContext } from "@haalchaal/contracts";
import { createSunitaFixtures } from "@haalchaal/contracts/fixtures";
import { describe, expect, it } from "vitest";
import { buildCallBrief } from "./call-brief";

const base: AgentContext = createSunitaFixtures(new Date("2026-11-30T02:30:00Z")).agentContext;
const withContext = (change: Partial<AgentContext>): AgentContext => ({ ...base, ...change });

describe("buildCallBrief", () => {
  it("names who is calling whom, and on whose behalf", () => {
    const brief = buildCallBrief(base);

    expect(brief).toContain("You are Maya, speaking as a female. Tone: calm.");
    expect(brief).toContain('You are calling Sunita Joshi. Address them as "Aai".');
    expect(brief).toContain("their son Rohan, who lives in San Francisco");
  });

  it("starts in Hindi and says so when her language is outside the pilot", () => {
    const brief = buildCallBrief(base);

    expect(brief).toContain("start in Hindi");
    expect(brief).toContain("a language you can't speak yet (Marathi)");
    expect(brief).toContain("reply in simple Hindi");
  });

  it("starts in English for an English-speaking parent", () => {
    const brief = buildCallBrief(
      withContext({ parent: { ...base.parent, primaryLanguage: "en", otherLanguages: ["hi"] } }),
    );

    expect(brief).toContain("start in English");
    expect(brief).not.toContain("can't speak yet");
  });

  it("leaves the script to the master prompt", () => {
    expect(buildCallBrief(base)).not.toContain("Output script");
  });

  it("lists each medicine due with the id the tools need", () => {
    expect(buildCallBrief(base)).toContain(
      "Metformin 500 at 08:00 (medicine_id med_metformin); Amlodipine 5 at 08:00 (medicine_id med_amlodipine)",
    );
    expect(buildCallBrief(withContext({ medicinesDue: [] }))).toContain(
      "No medicines are due on this call; skip medicines.",
    );
  });

  it("asks about the meal that fits the time of day", () => {
    expect(buildCallBrief(withContext({ localTime: "08:05" }))).toContain("for breakfast");
    expect(buildCallBrief(withContext({ localTime: "13:00" }))).toContain("for lunch");
    expect(buildCallBrief(withContext({ localTime: "19:30" }))).toContain("for dinner");
  });

  it("suggests a walk only after three low scores in a row", () => {
    const low = buildCallBrief(withContext({ recentMood: [3, 2, 2, 2] }));
    const fine = buildCallBrief(withContext({ recentMood: [3, 2, 3, 3] }));

    expect(low).toContain("mood has been low for the last few days");
    expect(fine).not.toContain("mood has been low");
  });

  it("leaves out the walk when the family turned mood remedies off", () => {
    const brief = buildCallBrief(
      withContext({
        recentMood: [2, 2, 2],
        features: { ...base.features, moodRemedies: false },
      }),
    );

    expect(brief).not.toContain("mood has been low");
  });

  it("adds the affirmations only when they are switched on", () => {
    const on = buildCallBrief(withContext({ features: { ...base.features, affirmations: true } }));
    const off = buildCallBrief(
      withContext({ features: { ...base.features, affirmations: false } }),
    );

    expect(on).toContain("three short positive affirmations");
    expect(off).not.toContain("affirmations");
  });

  it.each([
    ["approve_each", "waits until the family approves it"],
    ["buffer", "10-minute window"],
    ["auto", "automatically within the spend limit"],
  ] as const)("explains what happens to an order in %s mode", (ordering, words) => {
    const brief = buildCallBrief(withContext({ features: { ...base.features, ordering } }));

    expect(brief).toContain(words);
  });

  it("states the weekly limit where the order goes through on its own", () => {
    const brief = buildCallBrief(
      withContext({ features: { ...base.features, ordering: "buffer" }, spendLimitPaise: 200_000 }),
    );

    expect(brief).toContain("weekly limit ₹2,000");
  });

  it("adds the tasks the family wrote", () => {
    const brief = buildCallBrief(base, { extraTasks: ["Ask if the plumber came"] });

    expect(brief).toContain("From the family: Ask if the plumber came");
  });

  it("numbers the tasks in order and ends with the recap", () => {
    const brief = buildCallBrief(base);
    const tasks = brief.split("## Today's tasks, in order\n")[1]?.split("\n") ?? [];

    expect(tasks[0]).toMatch(/^1\. Greet/);
    expect(tasks.at(-1)).toMatch(/^\d+\. Close with a one-line recap/);
  });

  it("says which onboarding call this is", () => {
    const brief = buildCallBrief(withContext({ callType: "onboarding", onboardingCallNumber: 2 }));

    expect(brief).toContain("This is onboarding call 2 of 3. Learn their daily routine");
  });

  it("keeps a reminder call short", () => {
    const brief = buildCallBrief(withContext({ callType: "reminder" }), {
      reminderFor: "evening Metformin 500",
    });

    expect(brief).toContain("a short reminder call about: evening Metformin 500");
    expect(brief).toContain("Don't start a full check-in.");
  });

  it("runs the check-in after a callback only when today's is not done", () => {
    const callback = withContext({ callType: "callback" });

    expect(buildCallBrief(callback, { checkinDoneToday: true })).toContain("let them lead");
    expect(buildCallBrief(callback, { checkinDoneToday: false })).toContain(
      "Today's check-in isn't done yet",
    );
  });

  it("carries on from where a dropped call stopped", () => {
    const brief = buildCallBrief(withContext({ callType: "retry" }), {
      resumeFrom: "the medicines",
    });

    expect(brief).toContain("The last call dropped during: the medicines.");
  });

  describe("for an agent that has no tools", () => {
    const toolWords = /save_|create the order|medicine_id|\bLog anything\b|Save any story/;

    it.each(["daily_checkin", "onboarding", "callback", "inbound", "retry", "reminder"] as const)(
      "never mentions a tool, a medicine id or an order that goes through on a %s call",
      (callType) => {
        const brief = buildCallBrief(withContext({ callType, onboardingCallNumber: 3 }), {
          hasTools: false,
          checkinDoneToday: true,
        });

        expect(brief).not.toMatch(toolWords);
        expect(brief).not.toContain("10-minute window");
      },
    );

    it("says it cannot place orders and will tell the family instead", () => {
      const brief = buildCallBrief(base, { hasTools: false });

      expect(brief).toContain("Medicine orders: you cannot place orders.");
      expect(brief).toContain("confirm the name and quantity and say you will tell Rohan.");
    });

    it("still lists the medicines due, by name and time", () => {
      expect(buildCallBrief(base, { hasTools: false })).toContain(
        "Medicines due: Metformin 500 at 08:00; Amlodipine 5 at 08:00.",
      );
    });
  });

  it("keeps the tool wording by default", () => {
    const brief = buildCallBrief(base);

    expect(brief).toContain("medicine_id med_metformin");
    expect(brief).toContain("then create the order");
  });

  it("writes no Hindi in Roman letters on any kind of call", () => {
    const romanHindi = /\b(aaj|mann|kaisa|kaisi|haan|boliye|aap|goli|dawai|theek|nahi|namaste)\b/i;

    for (const callType of [
      "daily_checkin",
      "onboarding",
      "callback",
      "inbound",
      "retry",
      "reminder",
    ] as const) {
      for (const checkinDoneToday of [true, false]) {
        const brief = buildCallBrief(withContext({ callType }), { checkinDoneToday });

        expect(brief).not.toMatch(romanHindi);
      }
    }
  });

  describe("for a parent nothing is known about yet", () => {
    const unknown = withContext({
      familyFacts: [],
      routine: [],
      topicsToAsk: [],
      knownStories: [],
      recentMood: [],
      recentSummary: null,
      medicinesDue: [],
    });

    it("says so instead of borrowing anyone else's details", () => {
      const brief = buildCallBrief(unknown);

      expect(brief).toContain("Last call: no previous call.");
      expect(brief).toContain("Family: none yet.");
      expect(brief).toContain("Routine: none yet.");
      expect(brief).toContain("Topics the family wants you to ask about: none yet.");
      expect(brief).toContain("Recent mood scores, oldest to newest (1 low, 5 high): none yet.");
      expect(brief).not.toMatch(/Aarav|Pune|Nashik|Ganpati|knee/i);
    });

    it("asks a memory question about her own past when there are no topics or stories", () => {
      expect(buildCallBrief(unknown)).toContain(
        "Ask one memory question, out of curiosity, about their childhood or a festival they love.",
      );
      expect(buildCallBrief(base)).toContain("from the topics or stories above");
    });
  });

  it("never prints an undefined or NaN value into the prompt", () => {
    const briefs = [
      buildCallBrief(base),
      buildCallBrief(withContext({ recentSummary: null, recentMood: [], familyFacts: [] })),
      buildCallBrief(withContext({ callType: "onboarding", onboardingCallNumber: null })),
      buildCallBrief(withContext({ callType: "inbound" }), { checkinDoneToday: false }),
    ];

    for (const brief of briefs) {
      expect(brief).not.toMatch(/undefined|NaN|\[object/);
    }
  });
});
