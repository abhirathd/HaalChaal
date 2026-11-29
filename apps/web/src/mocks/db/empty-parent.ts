import type { Medicine, Parent } from "@haalchaal/contracts";
import { istClock, istDate, istDateTime } from "@haalchaal/contracts/fixtures";
import type { ParentRecord } from "./database";

const DEFAULT_WEEKLY_LIMIT_PAISE = 200_000;

/** The next scheduled call in India time: later today, or the first slot tomorrow. */
export function nextCallAt(callTimes: string[], now: Date): string | null {
  const sorted = [...callTimes].sort();
  const first = sorted[0];
  if (first === undefined) return null;
  const clock = istClock(now);
  const laterToday = sorted.find((time) => time > clock);
  return laterToday ? istDateTime(istDate(now), laterToday) : istDateTime(istDate(now, 1), first);
}

interface NewParent {
  adminId: string;
  parent: Parent;
  medicines: Medicine[];
  now: Date;
}

/**
 * A parent the onboarding wizard just added: no calls, scores, alerts, orders or memories yet.
 * Every list is empty on purpose, so each screen's empty state can be shown in the demo.
 */
export function createEmptyParentRecord({
  adminId,
  parent,
  medicines,
  now,
}: NewParent): ParentRecord {
  const firstCall = nextCallAt(parent.callTimes, now);
  const firstClock = firstCall?.slice(11, 16);

  return {
    adminId,
    parent,
    medicines,
    doseStatuses: {},
    today: {
      parentId: parent.id,
      date: istDate(now),
      call: { status: "scheduled", lastCallAt: null, nextCallAt: firstCall, durationSeconds: null },
      headline: firstClock
        ? `No calls yet. ${parent.persona.name} will call ${parent.addressAs} at ${firstClock}, India time.`
        : `No calls yet. Add a call time so ${parent.persona.name} can call ${parent.addressAs}.`,
      meals: [],
      symptoms: [],
      mood: { score: null, label: "Not known yet", confidence: "low", source: "llm_only" },
      familyMessage: null,
    },
    trendPoints: [],
    alerts: [],
    orders: [],
    weeklySpentPaise: 0,
    lastWeekSpentPaise: 0,
    orderSettings: {
      parentId: parent.id,
      mode: "approve_each",
      bufferMinutes: 10,
      weeklyLimitPaise: DEFAULT_WEEKLY_LIMIT_PAISE,
      categories: ["medicines"],
      restrictions: [],
    },
    calls: [],
    callDetails: [],
    stories: [],
    topics: [],
    facts: [],
    agentMemory: {
      familyFacts: [],
      routine: [],
      knownStories: [],
      recentMood: [],
      recentSummary: null,
      festivalToday: null,
      voiceId: "default",
    },
    messages: [],
    liveCallId: null,
  };
}
