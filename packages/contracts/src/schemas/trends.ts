import { z } from "zod";
import { Id, IsoDate } from "./common";
import { MoodScore } from "./today";

const Percent = z.number().min(0).max(100);

export const TrendPoint = z.object({
  date: IsoDate,
  mood: MoodScore.nullable(),
  recallPercent: Percent.nullable(),
  adherencePercent: Percent.nullable(),
  callAnswered: z.boolean(),
});
export type TrendPoint = z.infer<typeof TrendPoint>;

/** Query values arrive as strings, so the window is a string enum. */
export const TrendsQuery = z.object({
  days: z.enum(["7", "30", "90"]).default("30"),
});

export const Trends = z.object({
  parentId: Id,
  days: z.int(),
  points: z.array(TrendPoint),
});
export type Trends = z.infer<typeof Trends>;
