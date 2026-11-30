import { CallType } from "@haalchaal/contracts";
import { z } from "zod";

/** A call we asked HollrAI to place. */
export const StartedCall = z.object({
  id: z.string(),
  type: CallType,
  /** The instant the call was requested. */
  startedAt: z.iso.datetime({ offset: true }),
  /** HollrAI's conversation for this call, once it shows up in the campaign's list. */
  conversationId: z.string().nullable(),
});
export type StartedCall = z.infer<typeof StartedCall>;
