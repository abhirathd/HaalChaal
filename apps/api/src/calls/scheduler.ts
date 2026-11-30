import { istDate } from "@haalchaal/contracts/fixtures";
import type { DemoStore } from "../data/demo-store";
import { HttpError } from "../lib/http-error";
import type { CallService } from "./call-service";
import { dueSlots } from "./schedule";

const TICK_MS = 30_000;
/** A slot this late is skipped, so a restart at noon never dials the 8:00 call. */
const GRACE_MINUTES = 10;

interface SchedulerOptions {
  store: DemoStore;
  calls: CallService;
  now?: () => Date;
}

export interface CallScheduler {
  /** Dials any call time that has arrived. Runs by itself every 30 seconds after `start`. */
  tick(): Promise<void>;
  start(): void;
  stop(): void;
}

/** Places the daily calls at the times set in Settings. */
export function createCallScheduler({
  store,
  calls,
  now = () => new Date(),
}: SchedulerOptions): CallScheduler {
  let timer: ReturnType<typeof setInterval> | null = null;
  let isTicking = false;

  async function tick() {
    if (isTicking) return;
    isTicking = true;

    try {
      const parent = store.readParent();
      if (parent.status !== "active") return;

      const instant = now();
      for (const slot of dueSlots(parent.callTimes, instant, store.firedSlots())) {
        if (slot.minutesLate > GRACE_MINUTES) {
          await store.markSlotFired(slot.key);
          continue;
        }
        try {
          await calls.startCall("daily_checkin");
          await store.markSlotFired(slot.key);
          console.info(`[scheduler] placed the ${slot.key} call for ${parent.name}`);
        } catch (error) {
          // A call already running: try again next tick, within the grace window.
          if (error instanceof HttpError && error.code === "CONFLICT") continue;
          await store.markSlotFired(slot.key);
          console.error(`[scheduler] the ${slot.key} call could not be placed`, error);
        }
      }
    } finally {
      isTicking = false;
    }
  }

  return {
    tick,
    start() {
      if (timer) return;
      console.info(
        `[scheduler] checking call times every ${TICK_MS / 1000}s (today is ${istDate(now())})`,
      );
      void tick();
      timer = setInterval(() => void tick(), TICK_MS);
    },
    stop() {
      if (timer) clearInterval(timer);
      timer = null;
    },
  };
}
