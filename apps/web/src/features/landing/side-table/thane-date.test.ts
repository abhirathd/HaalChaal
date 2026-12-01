import { describe, expect, it } from "vitest";
import { thaneDateParts, thaneWeekdayIndex } from "./thane-date";

describe("thaneWeekdayIndex", () => {
  it("counts the week from Monday", () => {
    expect(thaneWeekdayIndex(new Date("2026-11-30T06:00:00Z"))).toBe(0);
    expect(thaneWeekdayIndex(new Date("2026-12-06T06:00:00Z"))).toBe(6);
  });

  it("uses Thane's date, not the reader's", () => {
    // 8 pm Sunday in San Francisco is already Monday morning in Thane.
    expect(thaneWeekdayIndex(new Date("2026-12-07T04:00:00Z"))).toBe(0);
  });
});

describe("thaneDateParts", () => {
  it("names the day the way the wall calendar prints it", () => {
    expect(thaneDateParts(new Date("2026-12-01T03:00:00Z"))).toEqual({
      day: "1",
      month: "December",
      weekday: "Tuesday",
    });
  });
});
