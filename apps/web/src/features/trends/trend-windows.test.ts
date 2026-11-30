import type { TrendPoint } from "@haalchaal/contracts";
import { describe, expect, it } from "vitest";
import {
  averageAdherence,
  averageRecall,
  callsAnsweredPercent,
  previousWindowLabel,
  splitWindows,
} from "./trend-windows";

const point = (index: number, overrides: Partial<TrendPoint> = {}): TrendPoint => ({
  date: `2026-01-${String(index + 1).padStart(2, "0")}`,
  mood: 4,
  recallPercent: 80,
  adherencePercent: 100,
  callAnswered: true,
  ...overrides,
});

const series = (length: number) => Array.from({ length }, (_unused, index) => point(index));

describe("splitWindows", () => {
  it("takes the last N points and the N before them", () => {
    const { current, previous } = splitWindows(series(20), 7);
    expect(current).toHaveLength(7);
    expect(current[6]?.date).toBe("2026-01-20");
    expect(previous).toHaveLength(7);
    expect(previous?.[6]?.date).toBe("2026-01-13");
  });

  it("has no previous window when there is no earlier history", () => {
    expect(splitWindows(series(7), 7).previous).toBeNull();
    expect(splitWindows([], 30)).toEqual({ current: [], previous: null });
  });

  it("never compares a 90 day window", () => {
    expect(splitWindows(series(90), 90).previous).toBeNull();
  });
});

describe("window averages", () => {
  it("averages only days that have a value", () => {
    const points = [
      point(0, { adherencePercent: 100, recallPercent: 60 }),
      point(1, { adherencePercent: 50, recallPercent: null }),
      point(2, { adherencePercent: null, recallPercent: null, callAnswered: false }),
    ];
    expect(averageAdherence(points)).toBe(75);
    expect(averageRecall(points)).toBe(60);
  });

  it("returns null when there is no data", () => {
    expect(averageAdherence([])).toBeNull();
    expect(averageRecall([point(0, { recallPercent: null })])).toBeNull();
    expect(callsAnsweredPercent([])).toBeNull();
  });

  it("works out the share of calls answered", () => {
    const points = [point(0), point(1, { callAnswered: false }), point(2), point(3)];
    expect(callsAnsweredPercent(points)).toBe(75);
  });
});

describe("previousWindowLabel", () => {
  it("words the comparison for each window", () => {
    expect(previousWindowLabel(7)).toBe("last week");
    expect(previousWindowLabel(30)).toBe("last month");
    expect(previousWindowLabel(90)).toBeUndefined();
  });
});

describe("averages ignore missed calls", () => {
  it("leaves out points where the call was not answered", () => {
    const points = [
      point(0, { recallPercent: 80, adherencePercent: 100 }),
      point(1, { callAnswered: false, recallPercent: 0, adherencePercent: 0 }),
    ];
    expect(averageRecall(points)).toBe(80);
    expect(averageAdherence(points)).toBe(100);
  });
});
