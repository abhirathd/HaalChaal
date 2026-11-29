import { createSunitaFixtures } from "@haalchaal/contracts/fixtures";
import { describe, expect, it } from "vitest";
import { buildHerDay } from "./her-day";

const fixtures = createSunitaFixtures(new Date("2026-11-29T03:00:00Z"));
const morningCall = fixtures.calls[0];

describe("buildHerDay", () => {
  it("tells Sunita's day in time order", () => {
    const entries = buildHerDay(fixtures.todaySnapshot, morningCall, "Maya");
    expect(entries.map((entry) => [entry.time, entry.title, entry.chip])).toEqual([
      ["8:00 am", "Metformin + Amlodipine", "Taken"],
      ["8:05 am", "Maya's call", "Answered"],
      ["Breakfast", "Poha, Chai", "Eaten"],
      ["Snack", "Rasgulla", "Diet note"],
      ["On the call", "Knee pain since yesterday", "Mentioned"],
      ["7:30 pm", "Next call with Maya", "Scheduled"],
      ["8:00 pm", "Metformin", "Due"],
    ]);
  });

  it("links the call entry to its transcript", () => {
    const call = buildHerDay(fixtures.todaySnapshot, morningCall, "Maya").find(
      (entry) => entry.callId,
    );
    expect(call?.callId).toBe("cal_today_morning");
  });

  it("puts tomorrow's call last and says so", () => {
    const snapshot = {
      ...fixtures.todaySnapshot,
      call: { ...fixtures.todaySnapshot.call, nextCallAt: "2026-11-30T08:00:00+05:30" },
    };
    const entries = buildHerDay(snapshot, morningCall, "Maya");
    expect(entries.at(-1)?.time).toBe("Tomorrow, 8:00 am");
  });

  it("marks a missed dose as urgent", () => {
    const snapshot = {
      ...fixtures.todaySnapshot,
      medicines: fixtures.todaySnapshot.medicines.map((dose) => ({
        ...dose,
        status: "not_taken" as const,
      })),
    };
    const [first] = buildHerDay(snapshot, undefined, "Maya");
    expect(first).toMatchObject({ chip: "Missed", tone: "urgent" });
  });
});
