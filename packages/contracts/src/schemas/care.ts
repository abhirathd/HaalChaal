import { z } from "zod";
import { ClockTime, Id, IsoDateTime } from "./common";

/**
 * What the parent is looked after with between calls: medicines, the topics the helper
 * asks about, and the facts it has learned. Edited on Settings, filled by the onboarding wizard.
 */

export const Chemist = z.object({
  name: z.string().min(1),
  phone: z.string().min(8),
});

export const MedicineInput = z.object({
  name: z.string().min(1),
  /** As written on the strip: "500 mg", "1 tablet". */
  dose: z.string().min(1),
  /** One dose at each time, in the parent's local time. */
  times: z.array(ClockTime).min(1),
  /** Tablets or units left at home; drives refill reminders. */
  stockUnits: z.int().nonnegative(),
  /** A missed dose of a critical medicine raises an urgent alert. */
  critical: z.boolean(),
  /** The regular chemist for refills; null means order through the default source. */
  chemist: Chemist.nullable(),
});
export type MedicineInput = z.infer<typeof MedicineInput>;

export const Medicine = MedicineInput.extend({
  id: Id,
  parentId: Id,
});
export type Medicine = z.infer<typeof Medicine>;

export const UpdateMedicineBody = MedicineInput.partial();

export const MedicineParams = z.object({ medicineId: Id });

export const Topic = z.object({
  id: Id,
  parentId: Id,
  /** A part of her life to ask about: "Childhood in Nashik". */
  text: z.string().min(1),
  askedCount: z.int().nonnegative(),
  lastAskedAt: IsoDateTime.nullable(),
});
export type Topic = z.infer<typeof Topic>;

export const CreateTopicBody = z.object({ text: z.string().min(1) });

export const TopicParams = z.object({ topicId: Id });

export const FactCategory = z.enum(["family", "routine", "health", "likes", "other"]);
export type FactCategory = z.infer<typeof FactCategory>;

/** Something the helper learned on a call. The admin confirms, corrects or deletes it. */
export const ParentFact = z.object({
  id: Id,
  parentId: Id,
  category: FactCategory,
  /** Short label: "Grandson", "Wakes up". */
  key: z.string().min(1),
  value: z.string().min(1),
  /** The call it was learned on; null when the admin added it. */
  sourceCallId: Id.nullable(),
  confirmed: z.boolean(),
});
export type ParentFact = z.infer<typeof ParentFact>;

export const UpdateFactBody = z
  .object({
    value: z.string().min(1).optional(),
    confirmed: z.boolean().optional(),
  })
  .refine((body) => body.value !== undefined || body.confirmed !== undefined, {
    message: "Send a value or a confirmed flag to update the fact.",
  });

export const FactParams = z.object({ factId: Id });
