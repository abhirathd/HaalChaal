import { z } from "zod";
import { Id, IsoDateTime } from "./common";

/** "Reply through Maya": a short message the helper passes on at the start of the next call. */
export const CreateMessageBody = z.object({
  text: z.string().min(1).max(500),
});

export const ParentMessage = z.object({
  id: Id,
  parentId: Id,
  text: z.string(),
  createdAt: IsoDateTime,
  /** waiting until the next call, delivered once Maya has said it. */
  status: z.enum(["waiting", "delivered"]),
});
export type ParentMessage = z.infer<typeof ParentMessage>;
