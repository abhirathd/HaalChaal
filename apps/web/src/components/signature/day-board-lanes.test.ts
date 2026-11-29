import { describe, expect, it } from "vitest";
import type { Meal, MedicineDose } from "@haalchaal/contracts";
import { buildDayLanes, laneForClock } from "./day-board-lanes";

const dose = (dueAt: string, status: MedicineDose["status"]): MedicineDose => ({
  medicineId: `m-${dueAt}`,
  name: "Metformin",
  dose: "500 mg",
  dueAt,
  status,
  unverified: false,
});

const meal = (name: Meal["meal"]): Meal => ({
  meal: name,
  items: ["roti"],
  quantity: null,
  dietFlag: null,
});

describe("laneForClock", () => {
  it("splits the day at 12:00 and 17:00", () => {
    expect(laneForClock("11:59")).toBe("morning");
    expect(laneForClock("12:00")).toBe("afternoon");
    expect(laneForClock("16:59")).toBe("afternoon");
    expect(laneForClock("17:00")).toBe("evening");
  });
});

describe("buildDayLanes", () => {
  it("keeps pending doses under Due and the rest under Done", () => {
    const [morning, , evening] = buildDayLanes(
      [dose("08:00", "taken"), dose("20:00", "pending")],
      [],
    );
    expect(morning?.done).toHaveLength(1);
    expect(morning?.due).toHaveLength(0);
    expect(evening?.due).toHaveLength(1);
  });

  it("puts lunch and snack in the afternoon as Done", () => {
    const lanes = buildDayLanes([], [meal("breakfast"), meal("lunch"), meal("snack")]);
    expect(lanes.map((lane) => lane.done.length)).toEqual([1, 2, 0]);
  });
});
