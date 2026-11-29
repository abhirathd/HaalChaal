import { describe, expect, it } from "vitest";
import { countDayStatuses, summariseDays, summarisePercent } from "./dot-tracker-summary";

describe("summarisePercent", () => {
  it("says up, down or same against the previous period", () => {
    expect(summarisePercent("Medicines taken", 78, 65, "last month")).toBe(
      "Medicines taken: 78 percent, up from 65 percent last month",
    );
    expect(summarisePercent("Medicines taken", 60, 65, "last month")).toBe(
      "Medicines taken: 60 percent, down from 65 percent last month",
    );
    expect(summarisePercent("Medicines taken", 65, 65, "last month")).toBe(
      "Medicines taken: 65 percent, same as last month",
    );
  });

  it("leaves out the comparison when there is no history", () => {
    expect(summarisePercent("Calls answered", 90, null, "last month")).toBe(
      "Calls answered: 90 percent",
    );
  });
});

describe("summariseDays", () => {
  it("counts each status and skips empty ones", () => {
    const days = [
      ...Array.from({ length: 26 }, () => ({ status: "fine" as const })),
      ...Array.from({ length: 2 }, () => ({ status: "urgent" as const })),
      ...Array.from({ length: 2 }, () => ({ status: "none" as const })),
    ];
    expect(summariseDays("Medicines, last 30 days", countDayStatuses(days))).toBe(
      "Medicines, last 30 days: 26 fine, 2 missed, 2 no call",
    );
  });
});
