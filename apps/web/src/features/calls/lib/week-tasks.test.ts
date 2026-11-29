import type { CallSummary } from "@haalchaal/contracts";
import { describe, expect, it } from "vitest";
import { callsToWeekTasks, indiaDate } from "./week-tasks";

const call = (overrides: Partial<CallSummary>): CallSummary => ({
  id: "c1",
  type: "daily_checkin",
  direction: "outbound",
  status: "completed",
  startedAt: "2026-11-29T02:30:00.000Z",
  durationSeconds: 400,
  languages: ["mr"],
  summary: null,
  ...overrides,
});

const now = new Date("2026-11-30T06:00:00.000Z");

describe("callsToWeekTasks", () => {
  it("places a call by India date and minutes from midnight", () => {
    const [task] = callsToWeekTasks([call({ durationSeconds: 1200 })], now);
    expect(task).toMatchObject({
      date: "2026-11-29",
      start: 8 * 60,
      duration: 20,
      color: "emerald",
    });
  });

  it("colours missed calls red and calls under way blue", () => {
    const tasks = callsToWeekTasks(
      [call({ id: "a", status: "no_answer" }), call({ id: "b", status: "ringing" })],
      now,
    );
    expect(tasks.map((task) => task.color)).toEqual(["rose", "indigo"]);
  });

  it("leaves out calls older than seven days and keeps a minimum block length", () => {
    const tasks = callsToWeekTasks(
      [call({ id: "old", startedAt: "2026-11-20T02:30:00.000Z" }), call({ durationSeconds: 0 })],
      now,
    );
    expect(tasks.map((task) => task.id)).toEqual(["c1"]);
    expect(tasks[0]?.duration).toBe(15);
  });
});

describe("indiaDate", () => {
  it("rolls to the next day after 18:30 UTC", () => {
    expect(indiaDate(new Date("2026-11-29T19:00:00.000Z"))).toBe("2026-11-30");
  });
});
