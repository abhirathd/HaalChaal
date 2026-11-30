import {
  LanguageCode,
  type CallDetail,
  type CallType,
  type Parent,
  type TranscriptTurn,
} from "@haalchaal/contracts";
import { istDateTimeAfter } from "@haalchaal/contracts/fixtures";
import type { HollrConversation } from "../hollr/client";

type CallStatus = CallDetail["status"];
type UnknownRecord = Record<string, unknown>;

const ASSISTANT_ROLES = ["assistant", "ai", "agent", "bot", "model", "system"];
const PARENT_ROLES = ["user", "human", "customer", "caller", "parent", "client"];

const isRecord = (value: unknown): value is UnknownRecord =>
  typeof value === "object" && value !== null && !Array.isArray(value);

function firstString(record: UnknownRecord, keys: readonly string[]): string | undefined {
  for (const key of keys) {
    const value = record[key];
    if (typeof value === "string" && value.trim()) return value.trim();
  }
  return undefined;
}

/** True once a call can no longer change. */
export const isFinished = (status: CallStatus): boolean =>
  status === "completed" || status === "no_answer" || status === "dropped";

/** HollrAI does not list its status words, so match on meaning and ignore case and separators. */
function readHollrStatus(raw: string | null | undefined): CallStatus | undefined {
  const word = raw?.toLowerCase().replace(/[\s_-]/g, "");
  if (!word) return undefined;
  if (/noanswer|unanswered|busy|missed|timeout/.test(word)) return "no_answer";
  if (/fail|drop|disconnect|error/.test(word)) return "dropped";
  if (/complete|ended|finish|done|hungup/.test(word)) return "completed";
  if (/ring/.test(word)) return "ringing";
  if (/queue|initiat|pending|schedul|dial|calling|created/.test(word)) return "queued";
  if (/progress|active|ongoing|answered|connected|live/.test(word)) return "in_progress";
  return undefined;
}

interface StatusInput {
  rawStatus: string | null | undefined;
  durationSeconds: number;
  ageSeconds: number;
  /** Longest a call can last; past it a call that still looks live has really ended. */
  maxLiveSeconds: number;
}

export function mapStatus({
  rawStatus,
  durationSeconds,
  ageSeconds,
  maxLiveSeconds,
}: StatusInput): CallStatus {
  const known = readHollrStatus(rawStatus);
  if (known && isFinished(known)) return known;
  // Whatever HollrAI still says, a call must not stay hidden as unfinished forever.
  if (ageSeconds > maxLiveSeconds) return durationSeconds > 0 ? "completed" : "no_answer";
  if (known) return known;
  // A word we do not know: a recorded length means it has ended; none means it may still be on.
  return durationSeconds > 0 ? "completed" : "in_progress";
}

function readSpeaker(role: string | undefined, previous: TranscriptTurn | undefined) {
  if (role && ASSISTANT_ROLES.includes(role)) return "assistant";
  if (role && PARENT_ROLES.includes(role)) return "parent";
  // No usable role: the helper speaks first, then they take turns.
  return previous?.speaker === "assistant" ? "parent" : "assistant";
}

function readOffsetSeconds(message: UnknownRecord, startedAtMs: number): number {
  for (const key of ["offsetSeconds", "offset", "start", "startTime", "time", "timestamp"]) {
    const value = message[key];
    if (typeof value === "number" && value >= 0 && value < 100_000) return Math.floor(value);
    if (typeof value === "number" && value >= 1e9) {
      const valueMs = value >= 1e12 ? value : value * 1000;
      return Math.max(0, Math.floor((valueMs - startedAtMs) / 1000));
    }
    if (typeof value === "string" && !Number.isNaN(Date.parse(value))) {
      return Math.max(0, Math.floor((Date.parse(value) - startedAtMs) / 1000));
    }
  }
  return 0;
}

/** Turns HollrAI's free-form `messages` into transcript turns. Turns with no text are dropped. */
export function parseTurns(
  messages: readonly unknown[],
  startedAtMs: number,
  fallbackLanguage: LanguageCode,
): TranscriptTurn[] {
  const turns: TranscriptTurn[] = [];

  for (const message of messages) {
    if (!isRecord(message)) continue;
    const text = firstString(message, ["text", "content", "message", "transcript"]);
    if (!text) continue;

    const role = firstString(message, ["role", "speaker", "sender", "from"])?.toLowerCase();
    const language = LanguageCode.safeParse(
      firstString(message, ["language", "lang"])?.slice(0, 2).toLowerCase(),
    );

    turns.push({
      speaker: readSpeaker(role, turns.at(-1)),
      text,
      language: language.success ? language.data : fallbackLanguage,
      offsetSeconds: readOffsetSeconds(message, startedAtMs),
    });
  }
  return turns;
}

const firstSentence = (text: string): string => {
  const sentence = text.match(/^.*?[.!?।](\s|$)/)?.[0] ?? text;
  return sentence.trim().slice(0, 200);
};

interface MapOptions {
  callId: string;
  type: CallType;
  parent: Parent;
  now: Date;
}

/** One HollrAI conversation as the dashboard's call, with its transcript. */
export function mapConversation(
  conversation: HollrConversation,
  { callId, type, parent, now }: MapOptions,
): CallDetail {
  const startedAtMs = Date.parse(conversation.createdAt ?? "") || now.getTime();
  const startedAt = istDateTimeAfter(new Date(startedAtMs).toISOString(), 0);
  const durationSeconds = Math.max(0, Math.floor(conversation.duration ?? 0));

  const status = mapStatus({
    rawStatus: conversation.status,
    durationSeconds,
    ageSeconds: (now.getTime() - startedAtMs) / 1000,
    maxLiveSeconds: (parent.maxCallMinutes + 2) * 60,
  });

  const transcript = parseTurns(conversation.messages ?? [], startedAtMs, parent.primaryLanguage);
  const summary = conversation.aiSummary?.trim() || null;
  const recordingUrl = URL.canParse(conversation.recordingUrl ?? "")
    ? conversation.recordingUrl
    : null;

  return {
    id: callId,
    parentId: parent.id,
    type: conversation.direction === "inbound" ? "inbound" : type,
    direction: conversation.direction === "inbound" ? "inbound" : "outbound",
    status,
    startedAt,
    endedAt: isFinished(status) ? istDateTimeAfter(startedAt, durationSeconds) : null,
    durationSeconds,
    languages: [...new Set(transcript.map((turn) => turn.language))],
    summary: summary ? firstSentence(summary) : null,
    longSummary: summary,
    familyMessage: null,
    recordingUrl: recordingUrl ?? null,
    transcript,
  };
}
