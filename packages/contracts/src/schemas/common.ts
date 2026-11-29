import { z } from "zod";

export const Id = z.string().min(1);

/** ISO 8601 date-time with offset, e.g. "2026-11-29T08:05:00+05:30". */
export const IsoDateTime = z.iso.datetime({ offset: true });

/** ISO 8601 calendar date, e.g. "2026-11-29". */
export const IsoDate = z.iso.date();

/** 24-hour local clock time, e.g. "08:00". */
export const ClockTime = z.string().regex(/^([01]\d|2[0-3]):[0-5]\d$/, "Use HH:MM (24-hour)");

/** Money is always integer paise. ₹120.50 is 12050. */
export const Paise = z.number().int().nonnegative();

export const LanguageCode = z.enum(["hi", "en", "mr", "gu", "ta", "kn", "te", "ml", "bn"]);
export type LanguageCode = z.infer<typeof LanguageCode>;

export const Severity = z.enum(["urgent", "high", "normal"]);
export type Severity = z.infer<typeof Severity>;

export const ParentParams = z.object({ parentId: Id });

/** Response of every DELETE: the id of what was removed. */
export const Deleted = z.object({ id: Id });
export type Deleted = z.infer<typeof Deleted>;

/** Shape of every non-2xx response body. */
export const ApiError = z.object({
  error: z.object({
    code: z.enum([
      "BAD_REQUEST",
      "NOT_FOUND",
      "NOT_IMPLEMENTED",
      "UNAUTHORIZED",
      "CONFLICT",
      "INTERNAL",
    ]),
    message: z.string(),
    details: z.unknown().optional(),
  }),
});
export type ApiError = z.infer<typeof ApiError>;
