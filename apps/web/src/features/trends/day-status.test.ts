import type { TrendPoint } from "@haalchaal/contracts";
import { describe, expect, it } from "vitest";
import { toDotDay } from "./day-status";

const point = (overrides: Partial<TrendPoint>): TrendPoint => ({
  date: "2026-01-05",
  mood: 4,
  recallPercent: 80,
  adherencePercent: 100,
  callAnswered: true,
  ...overrides,
});

describe("toDotDay", () => {
  it("grades medicines taken", () => {
    expect(toDotDay(point({ adherencePercent: 100 }), "adherence").status).toBe("fine");
    expect(toDotDay(point({ adherencePercent: 50 }), "adherence").status).toBe("attention");
    expect(toDotDay(point({ adherencePercent: 0 }), "adherence").status).toBe("urgent");
  });

  it("grades mood", () => {
    expect(toDotDay(point({ mood: 3 }), "mood").status).toBe("fine");
    expect(toDotDay(point({ mood: 2 }), "mood").status).toBe("attention");
    expect(toDotDay(point({ mood: 1 }), "mood").status).toBe("urgent");
  });

  it("grades memory recall", () => {
    expect(toDotDay(point({ recallPercent: 70 }), "recall").status).toBe("fine");
    expect(toDotDay(point({ recallPercent: 69 }), "recall").status).toBe("attention");
    expect(toDotDay(point({ recallPercent: 50 }), "recall").status).toBe("attention");
    expect(toDotDay(point({ recallPercent: 49 }), "recall").status).toBe("urgent");
  });

  it("marks a missed call as no data", () => {
    const day = toDotDay(point({ callAnswered: false, mood: 1 }), "mood");
    expect(day).toEqual({ date: "2026-01-05", status: "none", note: "No call that day" });
  });
});

describe("toDotDay without a value", () => {
  it("says a call was answered when only the metric is missing", () => {
    expect(toDotDay(point({ mood: null }), "mood")).toMatchObject({
      status: "none",
      note: "Not recorded that day",
    });
    expect(toDotDay(point({ callAnswered: false }), "mood").note).toBe("No call that day");
  });
});
