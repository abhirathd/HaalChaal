import { createSunitaFixtures } from "@haalchaal/contracts/fixtures";
import { describe, expect, it } from "vitest";
import { weekOfCalls } from "./call-week";

const now = new Date("2026-11-29T09:00:00Z");
const { calls } = createSunitaFixtures(now);

describe("weekOfCalls", () => {
  it("gives seven days ending today with what happened each day", () => {
    const days = weekOfCalls(calls, now);
    expect(days).toHaveLength(7);
    expect(days.at(-1)).toMatchObject({ label: "Today", outcome: "answered" });
    expect(days.at(-2)).toMatchObject({ label: "Yesterday", outcome: "answered" });
    expect(days.at(-3)?.outcome).toBe("missed");
    expect(days[0]?.outcome).toBe("none");
  });
});
