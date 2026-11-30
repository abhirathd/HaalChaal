import { createSunitaFixtures } from "@haalchaal/contracts/fixtures";
import { describe, expect, it } from "vitest";
import { callsStat, medicinesStat, spendStat } from "./today-stats";

const fixtures = createSunitaFixtures(new Date("2026-11-29T03:00:00Z"));
const points = fixtures.trends(90).points;

describe("today's stat strip", () => {
  it("says doses taken out of today's doses and when the next one is due", () => {
    const stat = medicinesStat(fixtures.todaySnapshot, points);
    expect(stat.format(stat.value)).toBe("2 of 3 taken");
    expect(stat.detail).toBe("Next dose 8:00 pm");
    expect(stat).toMatchObject({ tone: "tulsi", domain: [0, 3] });
    expect(stat.trend.at(-1)).toBe(2);
  });

  it("turns sindoor only when a dose was missed today", () => {
    const snapshot = {
      ...fixtures.todaySnapshot,
      medicines: fixtures.todaySnapshot.medicines.map((dose, index) =>
        index === 0 ? { ...dose, status: "not_taken" as const } : dose,
      ),
    };
    expect(medicinesStat(snapshot, points).tone).toBe("sindoor");
  });

  it("counts answered calls over 30 days in the same unit as its trend", () => {
    const stat = callsStat(points);
    expect(stat.format(stat.value)).toMatch(/^\d+ of 30 answered$/);
    expect(stat.detail).toMatch(/^\d+ missed this week, \d+ the week before$/);
    expect(stat.trend.at(-1)).toBe(stat.value);
    expect(stat.domain).toEqual([0, 30]);
  });

  it("shows spend in whole rupees against the limit, with last week", () => {
    const stat = spendStat(fixtures.orders);
    expect(stat.format(stat.value)).toBe("₹43 of ₹2,000");
    expect(stat.detail).toBe("₹318 last week");
    expect(stat.tone).toBe("ink");
  });

  it("copes with a parent who has no history yet", () => {
    const stat = callsStat([]);
    expect(stat).toMatchObject({ value: 0, detail: "No calls yet", trend: [] });
  });

  it("does not call the day done when a dose was not taken", () => {
    const snapshot = {
      ...fixtures.todaySnapshot,
      medicines: fixtures.todaySnapshot.medicines.map((dose, index) => ({
        ...dose,
        status: index === 0 ? ("not_taken" as const) : ("taken" as const),
      })),
    };
    expect(medicinesStat(snapshot, points).detail).not.toMatch(/all of today/i);
  });

  it("leaves out the comparison when last week's spend is not known", () => {
    const { lastWeekPaise: _unknown, ...weeklySpend } = fixtures.orders.weeklySpend;
    const stat = spendStat({ ...fixtures.orders, weeklySpend });
    expect(stat.detail).toBe("No spend recorded for last week");
    expect(stat.trend).toEqual([weeklySpend.spentPaise]);
  });
});
