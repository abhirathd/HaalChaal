import { z } from "zod";
import { ClockTime, Id, LanguageCode, Paise } from "./common";
import { CallType } from "./calls";
import { OrderMode } from "./orders";
import { AiPersona } from "./parent";
import { MoodScore } from "./today";

/**
 * Everything the voice layer needs to fill the master prompt at call start
 * (spec §9.1). Read by the voice lane, served by the api lane.
 */
export const AgentContext = z.object({
  parentId: Id,
  callType: CallType,
  onboardingCallNumber: z.int().min(1).max(3).nullable(),
  persona: AiPersona.extend({ voiceId: z.string() }),
  parent: z.object({
    name: z.string(),
    addressAs: z.string(),
    primaryLanguage: LanguageCode,
    otherLanguages: z.array(LanguageCode),
    conditions: z.array(z.string()),
    dementiaFlag: z.boolean(),
  }),
  admin: z.object({ name: z.string(), relation: z.string(), city: z.string() }),
  medicinesDue: z.array(z.object({ medicineId: Id, name: z.string(), time: ClockTime })),
  familyFacts: z.array(z.string()),
  routine: z.array(z.string()),
  topicsToAsk: z.array(z.string()),
  knownStories: z.array(z.string()),
  recentMood: z.array(MoodScore),
  recentSummary: z.string().nullable(),
  features: z.object({
    affirmations: z.boolean(),
    moodRemedies: z.boolean(),
    ordering: OrderMode,
  }),
  spendLimitPaise: Paise,
  localTime: ClockTime,
  date: z.iso.date(),
  festivalToday: z.string().nullable(),
});
export type AgentContext = z.infer<typeof AgentContext>;

export const AgentContextQuery = z.object({ callType: CallType.default("daily_checkin") });
