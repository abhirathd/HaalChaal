import { describe, expect, it } from "vitest";
import { buildCallTasks, minutesSinceMidnight, validateSchedule } from "./scheduleForm";

describe("schedule form", () => {
  it("builds one planner entry per call time per day", () => {
    const tasks = buildCallTasks(
      ["08:30", "19:00"],
      new Date(2026, 10, 29),
      3,
      10,
      "Call with Aai",
    );
    expect(tasks).toHaveLength(6);
    expect(tasks[0]).toMatchObject({ date: "2026-11-29", start: 510, duration: 10 });
    expect(tasks[5]).toMatchObject({ date: "2026-12-01", start: 1140 });
  });

  it("counts minutes from midnight", () => {
    expect(minutesSinceMidnight("00:05")).toBe(5);
  });

  it("keeps the call length between 3 and 30 minutes", () => {
    const form = { callTimes: ["08:30"], maxCallMinutes: "10" };
    expect(validateSchedule(form)).toEqual({});
    expect(validateSchedule({ ...form, maxCallMinutes: "2" }).maxCallMinutes).toBeDefined();
    expect(validateSchedule({ ...form, maxCallMinutes: "31" }).maxCallMinutes).toBeDefined();
  });

  it("needs at least one call time", () => {
    expect(validateSchedule({ callTimes: [], maxCallMinutes: "10" }).callTimes).toBeDefined();
  });
});
