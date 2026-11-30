import { istDate } from "@haalchaal/contracts/fixtures";
import type { Repository } from "../data/repository";
import { HttpError } from "../lib/http-error";
import type { CallService } from "./call-service";
import { dueSlots } from "./schedule";

const TICK_MS = 30_000;
/** A slot this late is skipped, so a restart at noon never dials the 8:00 call. */
const GRACE_MINUTES = 10;

interface SchedulerOptions {
  repository: Repository;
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
  repository,
  calls,
  now = () => new Date(),
}: SchedulerOptions): CallScheduler {
  let timer: ReturnType<typeof setInterval> | null = null;
  let isTicking = false;

  async function dialDueSlots() {
    const parent = await repository.readParent();
    if (parent.status !== "active") return;

    const fired = await repository.firedSlots();
    for (const slot of dueSlots(parent.callTimes, now(), fired)) {
      if (slot.minutesLate > GRACE_MINUTES) {
        await repository.markSlotFired(slot.key);
        continue;
      }
      try {
        await calls.startCall("daily_checkin");
        await repository.markSlotFired(slot.key);
        console.info(`[scheduler] placed the ${slot.key} call for ${parent.name}`);
      } catch (error) {
        // HollrAI is at its call or request limit (it answers with CONFLICT): try again next
        // tick, within the grace window.
        if (error instanceof HttpError && error.code === "CONFLICT") continue;
        await repository.markSlotFired(slot.key);
        console.error(`[scheduler] the ${slot.key} call could not be placed`, error);
      }
    }
  }

  async function tick() {
    if (isTicking) return;
    isTicking = true;
    try {
      await dialDueSlots();
    } catch (error) {
      // Runs on a timer with nobody awaiting it, so a database error must not escape.
      console.error("[scheduler] could not check the call times", error);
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
