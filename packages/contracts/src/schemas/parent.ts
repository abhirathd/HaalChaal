import { z } from "zod";
import { ClockTime, Id, LanguageCode } from "./common";

export const AiPersona = z.object({
  name: z.string().min(1),
  gender: z.enum(["female", "male"]),
  tone: z.enum(["calm", "playful", "firm"]),
});

export const Parent = z.object({
  id: Id,
  name: z.string().min(1),
  /** How the agent addresses her or him: "Aai", "Papa", "Ammi". */
  addressAs: z.string().min(1),
  phone: z.string().min(8),
  city: z.string(),
  primaryLanguage: LanguageCode,
  otherLanguages: z.array(LanguageCode),
  conditions: z.array(z.string()),
  dementiaFlag: z.boolean(),
  callTimes: z.array(ClockTime),
  persona: AiPersona,
  admin: z.object({
    name: z.string(),
    relation: z.string(),
    city: z.string(),
  }),
  status: z.enum(["onboarding", "active", "paused"]),
});
export type Parent = z.infer<typeof Parent>;

export const ParentSummary = Parent.pick({
  id: true,
  name: true,
  addressAs: true,
  city: true,
  status: true,
});
export type ParentSummary = z.infer<typeof ParentSummary>;
