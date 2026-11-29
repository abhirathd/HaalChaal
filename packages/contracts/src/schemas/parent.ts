import { z } from "zod";
import { MedicineInput } from "./care";
import { ClockTime, Id, LanguageCode } from "./common";

export const AiPersona = z.object({
  name: z.string().min(1),
  gender: z.enum(["female", "male"]),
  tone: z.enum(["calm", "playful", "firm"]),
});

export const EmergencyContact = z.object({
  name: z.string().min(1),
  /** How they know the parent: "Neighbour", "Daughter-in-law". */
  relation: z.string().min(1),
  phone: z.string().min(8),
  /** Gets a call or message when an urgent alert is raised (Settings: who gets urgent alerts). */
  notifyOnUrgent: z.boolean(),
});
export type EmergencyContact = z.infer<typeof EmergencyContact>;

/** Optional parts of the call the admin can switch on or off (spec §15.2 Settings). */
export const ParentFeatures = z.object({
  affirmations: z.boolean(),
  moodRemedies: z.boolean(),
  whatsapp: z.boolean(),
});
export type ParentFeatures = z.infer<typeof ParentFeatures>;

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
  /** The helper ends a call politely once it reaches this length. */
  maxCallMinutes: z.int().min(3).max(30),
  persona: AiPersona,
  emergencyContacts: z.array(EmergencyContact),
  features: ParentFeatures,
  /** When false, transcripts and alert snippets are hidden from the dashboard. */
  transcriptsVisible: z.boolean(),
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

/** Fields the admin can edit on Settings. */
const EditableParent = Parent.omit({ id: true, admin: true, status: true });

/**
 * The onboarding wizard in one request, so a half-finished setup never exists.
 * The admin's name comes from the session; the wizard asks how they are related.
 * Fields the wizard does not ask about have defaults and are changed later on Settings.
 */
export const CreateParentBody = EditableParent.extend({
  otherLanguages: z.array(LanguageCode).default([]),
  conditions: z.array(z.string()).default([]),
  callTimes: z.array(ClockTime).min(1),
  maxCallMinutes: z.int().min(3).max(30).default(10),
  emergencyContacts: z.array(EmergencyContact).default([]),
  features: ParentFeatures.default({ affirmations: true, moodRemedies: true, whatsapp: false }),
  transcriptsVisible: z.boolean().default(true),
  admin: z.object({ relation: z.string().min(1), city: z.string() }),
  medicines: z.array(MedicineInput).default([]),
});
export type CreateParentBody = z.input<typeof CreateParentBody>;

export const UpdateParentBody = EditableParent.partial();
export type UpdateParentBody = z.infer<typeof UpdateParentBody>;
