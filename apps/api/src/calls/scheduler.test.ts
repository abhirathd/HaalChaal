import { describe, expect, it, vi } from "vitest";
import { createDemoStore } from "../data/demo-store";
import { HttpError } from "../lib/http-error";
import type { CallService } from "./call-service";
import { createCallScheduler } from "./scheduler";

/** 08:00 in India is 02:30 UTC; the demo parent is called at 08:00 and 19:30. */
const at = (utc: string) => new Date(`2026-11-30T${utc}:00Z`);

function setup(startAt: Date) {
  let current = startAt;
  const store = createDemoStore({ now: startAt });
  const calls: CallService = {
    startCall: vi.fn(async () => ({ callId: "cal_1" })),
    list: vi.fn(async () => []),
    get: vi.fn(async () => null),
    todayState: vi.fn(async () => null),
  };
  const scheduler = createCallScheduler({ store, calls, now: () => current });
  const moveTo = (next: Date) => {
    current = next;
  };
  return { store, calls, scheduler, moveTo };
}

describe("call scheduler", () => {
  it("places the call when its time arrives, once", async () => {
    const { calls, scheduler } = setup(at("02:30"));

    await scheduler.tick();
    await scheduler.tick();

    expect(calls.startCall).toHaveBeenCalledTimes(1);
    expect(calls.startCall).toHaveBeenCalledWith("daily_checkin");
  });

  it("does nothing before the first call time", async () => {
    const { calls, scheduler } = setup(at("02:00"));

    await scheduler.tick();

    expect(calls.startCall).not.toHaveBeenCalled();
  });

  it("skips a slot that is more than ten minutes late, such as after a restart", async () => {
    const { calls, scheduler } = setup(at("03:00"));

    await scheduler.tick();
    await scheduler.tick();

    expect(calls.startCall).not.toHaveBeenCalled();
  });

  it("tries again on the next tick when a call is already on", async () => {
    const { calls, scheduler, moveTo } = setup(at("02:30"));
    vi.mocked(calls.startCall).mockRejectedValueOnce(
      new HttpError("CONFLICT", "A call is already in progress"),
    );

    await scheduler.tick();
    moveTo(at("02:31"));
    await scheduler.tick();

    expect(calls.startCall).toHaveBeenCalledTimes(2);
  });

  it("does not retry a call that failed for another reason", async () => {
    const { calls, scheduler, moveTo } = setup(at("02:30"));
    vi.mocked(calls.startCall).mockRejectedValueOnce(
      new HttpError("INTERNAL", "HollrAI rejected the API key"),
    );
    vi.spyOn(console, "error").mockImplementation(() => undefined);

    await scheduler.tick();
    moveTo(at("02:31"));
    await scheduler.tick();

    expect(calls.startCall).toHaveBeenCalledTimes(1);
  });

  it("follows the call times saved in Settings", async () => {
    const { store, calls, scheduler, moveTo } = setup(at("02:30"));
    await store.updateParent({ callTimes: ["09:15"] });

    await scheduler.tick();
    expect(calls.startCall).not.toHaveBeenCalled();

    moveTo(at("03:45"));
    await scheduler.tick();
    expect(calls.startCall).toHaveBeenCalledTimes(1);
  });
});
