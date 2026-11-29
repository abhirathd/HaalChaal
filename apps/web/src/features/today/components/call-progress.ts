import type { CallDetail } from "@haalchaal/contracts";
import { formatDuration } from "@/lib/format";

type CallStatus = CallDetail["status"];

/** Minutes after an unanswered call before the helper dials again. */
export const RETRY_AFTER_MINUTES = 30;

/** True once a call can no longer change, so polling can stop. */
export const isCallFinished = (status: CallStatus): boolean =>
  status === "completed" || status === "no_answer" || status === "dropped";

/** The stage shown above the live transcript. */
export function stageLabel(status: CallStatus): string {
  switch (status) {
    case "queued":
      return "Dialling";
    case "ringing":
      return "Ringing";
    case "in_progress":
      return "On the call";
    case "completed":
    case "no_answer":
    case "dropped":
      return "Call ended";
  }
}

/** What happened and what happens next, once a call is over. */
export function endedMessage(
  status: CallStatus,
  aiName: string,
  addressAs: string,
  durationSeconds: number,
): string {
  switch (status) {
    case "completed":
      return `Call ended after ${formatDuration(durationSeconds)}. Today's board is updated.`;
    case "no_answer":
      return `${addressAs} did not pick up. ${aiName} will try again in ${RETRY_AFTER_MINUTES} minutes.`;
    case "dropped":
      return `The call dropped before it finished. ${aiName} will try again in ${RETRY_AFTER_MINUTES} minutes.`;
    default:
      return "";
  }
}

/** A small deterministic random source, so the same call always draws the same bars. */
export function seededRandom(seed: string): () => number {
  let state = 2166136261;
  for (const char of seed) state = Math.imul(state ^ char.charCodeAt(0), 16777619);
  return () => {
    state = (state + 0x6d2b79f5) | 0;
    let mixed = Math.imul(state ^ (state >>> 15), 1 | state);
    mixed = (mixed + Math.imul(mixed ^ (mixed >>> 7), 61 | mixed)) ^ mixed;
    return ((mixed ^ (mixed >>> 14)) >>> 0) / 4294967296;
  };
}

/** One step of a random walk between 0 and 1, pulled toward a louder or quieter target. */
export function nextLevel(previous: number, random: () => number, isSpeaking: boolean): number {
  const target = isSpeaking ? 0.7 : 0.12;
  const swing = isSpeaking ? 0.6 : 0.1;
  const stepped = previous + (target - previous) * 0.25 + (random() - 0.5) * swing;
  return Math.min(1, Math.max(0.04, stepped));
}
