import type { AgentContext, CallType } from "@haalchaal/contracts";
import { istClock, istDate } from "@haalchaal/contracts/fixtures";
import type { Repository } from "../data/repository";
import { notFound } from "../lib/http-error";
import { medicinesDueAt } from "./medicines-due";

/**
 * What the voice layer needs for one call to one parent. Everything comes from what is stored
 * for her: her profile (who she is, who calls her and how), her notes (family, routine, topics,
 * stories, recent mood) and her medicines. What is not stored yet is empty, so a parent is never
 * told about anyone else's family. Her medicines due are worked out from her dose times and the
 * time of the call.
 */
export async function buildAgentContext(
  repository: Repository,
  parentId: string,
  callType: CallType,
  now: Date,
): Promise<AgentContext> {
  const [parent, notes, medicines] = await Promise.all([
    repository.readParent(),
    repository.readParentNotes(parentId),
    repository.readMedicines(parentId),
  ]);
  if (parent.id !== parentId) throw notFound(`Parent ${parentId}`);
  const localTime = istClock(now);

  return {
    parentId,
    callType,
    onboardingCallNumber: null,
    // The voice is picked in HollrAI's dashboard, so there is no id to carry.
    persona: { ...parent.persona, voiceId: "default" },
    parent: {
      name: parent.name,
      addressAs: parent.addressAs,
      primaryLanguage: parent.primaryLanguage,
      otherLanguages: parent.otherLanguages,
      conditions: parent.conditions,
      dementiaFlag: parent.dementiaFlag,
    },
    admin: parent.admin,
    medicinesDue: medicinesDueAt(medicines, localTime),
    familyFacts: notes.familyFacts,
    routine: notes.routine,
    topicsToAsk: notes.topicsToAsk,
    knownStories: notes.knownStories,
    recentMood: notes.recentMood,
    recentSummary: notes.recentSummary,
    features: {
      affirmations: parent.features.affirmations,
      moodRemedies: parent.features.moodRemedies,
      ordering: notes.ordering,
    },
    spendLimitPaise: notes.spendLimitPaise,
    localTime,
    date: istDate(now),
    festivalToday: null,
  };
}
