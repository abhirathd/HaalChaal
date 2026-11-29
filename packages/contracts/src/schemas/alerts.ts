import { z } from "zod";
import { Id, IsoDateTime, Severity } from "./common";

export const AlertType = z.enum([
  "emergency",
  "self_harm_language",
  "missed_medicine",
  "low_mood",
  "falling_recall",
  "unanswered_calls",
  "diet_flag_repeated",
  "order_pending",
  "refill_running_out",
  "onboarding_fact_mismatch",
  "asked_to_stop_calls",
]);
export type AlertType = z.infer<typeof AlertType>;

export const AlertStatus = z.enum(["open", "resolved"]);

export const Alert = z.object({
  id: Id,
  parentId: Id,
  type: AlertType,
  severity: Severity,
  title: z.string(),
  detail: z.string(),
  /** Transcript snippet; null when the admin has hidden transcripts. */
  snippet: z.string().nullable(),
  suggestedAction: z.string(),
  status: AlertStatus,
  createdAt: IsoDateTime,
  resolvedAt: IsoDateTime.nullable(),
});
export type Alert = z.infer<typeof Alert>;

export const AlertListQuery = z.object({
  status: z.enum(["open", "resolved", "all"]).default("open"),
});

export const AlertParams = z.object({ alertId: Id });

export const ResolveAlertBody = z.object({ status: z.literal("resolved") });
