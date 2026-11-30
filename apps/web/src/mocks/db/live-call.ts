import type { CallDetail, CallSummary, Parent, TranscriptTurn } from "@haalchaal/contracts";
import { istDateTimeAfter } from "@haalchaal/contracts/fixtures";
import { doseKey, replaceById, type ParentRecord } from "./database";
import { nextCallAt } from "./empty-parent";

/** Seconds after "Call now" at which each stage starts. Short, so a demo can watch a whole call. */
const RINGING_AT = 3;
const ANSWERED_AT = 6;
const ENDED_AT = 32;

/** What she and the helper say, by seconds after she picks up. */
function script(parent: Parent): TranscriptTurn[] {
  const { addressAs, persona } = parent;
  const speaking = persona.gender === "female" ? "rahi" : "raha";
  const turns: [TranscriptTurn["speaker"], string][] = [
    ["assistant", `Namaste ${addressAs}, ${persona.name} bol ${speaking} hoon. Kaise hain aap?`],
    ["parent", "Main theek hoon. Aaj dhoop achhi hai."],
    ["assistant", "Dawai le li aapne?"],
    ["parent", "Haan, abhi le li."],
    ["assistant", "Khana kya khaya?"],
    ["parent", "Dal chawal aur thodi sabzi."],
    ["assistant", "Bahut achha. Kal phir baat karenge."],
  ];
  return turns.map(([speaker, text], index) => ({
    speaker,
    text,
    language: "hi",
    offsetSeconds: index * 4,
  }));
}

const toSummary = (call: CallDetail): CallSummary => ({
  id: call.id,
  type: call.type,
  direction: call.direction,
  status: call.status,
  startedAt: call.startedAt,
  durationSeconds: call.durationSeconds,
  languages: call.languages,
  summary: call.summary,
});

function stageAt(elapsedSeconds: number): CallSummary["status"] {
  if (elapsedSeconds < RINGING_AT) return "queued";
  if (elapsedSeconds < ANSWERED_AT) return "ringing";
  if (elapsedSeconds < ENDED_AT) return "in_progress";
  return "completed";
}

/** What a finished call changes on Today: doses taken, a meal, mood and the call line. */
function applyFinishedCall(record: ParentRecord, call: CallDetail, now: Date): void {
  const { parent } = record;
  for (const medicine of record.medicines) {
    for (const time of medicine.times) {
      const key = doseKey(medicine.id, time);
      if ((record.doseStatuses[key] ?? "pending") === "pending") record.doseStatuses[key] = "taken";
    }
  }
  const hadLunch = record.today.meals.some((meal) => meal.meal === "lunch");
  record.today = {
    ...record.today,
    headline: `${parent.addressAs} took her tablets and had dal chawal. She sounded cheerful.`,
    call: {
      status: "done",
      lastCallAt: call.startedAt,
      nextCallAt: nextCallAt(parent.callTimes, now),
      durationSeconds: call.durationSeconds,
    },
    meals: hadLunch
      ? record.today.meals
      : [
          ...record.today.meals,
          { meal: "lunch", items: ["Dal", "Chawal", "Sabzi"], quantity: null, dietFlag: null },
        ],
    mood: { score: 4, label: "Cheerful", confidence: "medium", source: "llm_only" },
  };
}

/**
 * Moves the call started with "Call now" along by the clock: queued, ringing, on the call
 * (the transcript grows turn by turn), then completed. Called before every read that shows it.
 */
export function advanceLiveCall(record: ParentRecord, now: Date): void {
  const callId = record.liveCallId;
  if (!callId) return;
  const detail = record.callDetails.find((call) => call.id === callId);
  if (!detail) {
    record.liveCallId = null;
    return;
  }

  const elapsed = (now.getTime() - Date.parse(detail.startedAt)) / 1000;
  const status = stageAt(elapsed);
  const talkSeconds = Math.max(0, Math.min(elapsed, ENDED_AT) - ANSWERED_AT);
  const finished = status === "completed";
  const summary = finished ? `${record.parent.addressAs} took her tablets and had lunch.` : null;

  const updated: CallDetail = {
    ...detail,
    status,
    durationSeconds: Math.round(talkSeconds),
    languages: talkSeconds > 0 ? ["hi"] : [],
    summary,
    // Nobody has spoken until she picks up; the first turn then shows at the moment of answering.
    transcript:
      elapsed < ANSWERED_AT
        ? []
        : script(record.parent).filter((turn) => turn.offsetSeconds <= talkSeconds),
    endedAt: finished ? istDateTimeAfter(detail.startedAt, ENDED_AT) : null,
    longSummary: finished
      ? `${record.parent.addressAs} said she is well, has taken her tablets and ate dal chawal with sabzi.`
      : null,
  };
  record.callDetails = replaceById(record.callDetails, updated);
  record.calls = replaceById(record.calls, toSummary(updated));
  if (!finished) {
    if (status === "in_progress") {
      record.today = { ...record.today, call: { ...record.today.call, status: "in_progress" } };
    }
    return;
  }
  record.liveCallId = null;
  applyFinishedCall(record, updated, now);
}
