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
