import { z } from "zod";
import { Id, IsoDateTime, LanguageCode } from "./common";

export const CallType = z.enum([
  "daily_checkin",
  "reminder",
  "onboarding",
  "callback",
  "inbound",
  "retry",
]);
export type CallType = z.infer<typeof CallType>;

export const CallSummary = z.object({
  id: Id,
  type: CallType,
  direction: z.enum(["outbound", "inbound"]),
  status: z.enum(["queued", "ringing", "in_progress", "completed", "no_answer", "dropped"]),
  startedAt: IsoDateTime,
  durationSeconds: z.int().nonnegative(),
  languages: z.array(LanguageCode),
  summary: z.string().nullable(),
});
export type CallSummary = z.infer<typeof CallSummary>;

export const TranscriptTurn = z.object({
  /** "assistant" is the helper; the dashboard shows the persona's name instead. */
  speaker: z.enum(["parent", "assistant"]),
  text: z.string(),
  /** The language this turn was spoken in; calls often mix two. */
  language: LanguageCode,
  /** Seconds from the start of the call. */
  offsetSeconds: z.int().nonnegative(),
});
export type TranscriptTurn = z.infer<typeof TranscriptTurn>;

export const CallDetail = CallSummary.extend({
  parentId: Id,
  endedAt: IsoDateTime.nullable(),
  /** A few sentences on the whole call; `summary` is the one-line version. */
  longSummary: z.string().nullable(),
  familyMessage: z.string().nullable(),
  recordingUrl: z.url().nullable(),
  /**
   * null when the admin has hidden transcripts (Settings). An empty array means the call
   * had nothing to transcribe, for example when she did not pick up.
   */
  transcript: z.array(TranscriptTurn).nullable(),
});
export type CallDetail = z.infer<typeof CallDetail>;

export const CallParams = z.object({ callId: Id });

export const StartCallResult = z.object({
  callId: Id,
  status: z.literal("queued"),
});

export const Story = z.object({
  id: Id,
  topic: z.string(),
  text: z.string(),
  people: z.array(z.string()),
  places: z.array(z.string()),
  year: z.int().nullable(),
  createdAt: IsoDateTime,
});
export type Story = z.infer<typeof Story>;
