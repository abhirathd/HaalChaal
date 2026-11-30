import { MoodScore, OrderMode, Paise } from "@haalchaal/contracts";
import { z } from "zod";

/**
 * What is known about one parent beyond her profile, as the call brief uses it. Stored per
 * parent. A parent with nothing stored yet gets `emptyParentNotes`, never someone else's.
 */
export const ParentNotes = z.object({
  familyFacts: z.array(z.string()),
  routine: z.array(z.string()),
  /** Parts of her life the family wants asked about. */
  topicsToAsk: z.array(z.string()),
  /** Short summaries of stories she has already told. */
  knownStories: z.array(z.string()),
  /** The last mood scores, oldest first. */
  recentMood: z.array(MoodScore),
  recentSummary: z.string().nullable(),
  ordering: OrderMode,
  spendLimitPaise: Paise,
});
export type ParentNotes = z.infer<typeof ParentNotes>;

/** The safe start: nothing known, and no order goes through without the family approving it. */
export const emptyParentNotes: ParentNotes = {
  familyFacts: [],
  routine: [],
  topicsToAsk: [],
  knownStories: [],
  recentMood: [],
  recentSummary: null,
  ordering: "approve_each",
  spendLimitPaise: 0,
};
