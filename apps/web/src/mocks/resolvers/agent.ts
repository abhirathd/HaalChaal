import { istClock, istDate } from "@haalchaal/contracts/fixtures";
import { requireParent, type MockDatabase } from "../db/database";
import type { MockResolvers } from "./types";

/** Built from the current record, so changes made on Settings reach the next call. */
export function agentResolvers(db: MockDatabase) {
  return {
    "agent.context": ({ params, query }, context) => {
      const { parent, medicines, topics, orderSettings, agentMemory } = requireParent(
        db,
        context,
        params.parentId,
      );
      const { voiceId, ...memory } = agentMemory;
      return {
        ...memory,
        parentId: parent.id,
        callType: query.callType,
        onboardingCallNumber: query.callType === "onboarding" ? 1 : null,
        persona: { ...parent.persona, voiceId },
        parent: {
          name: parent.name,
          addressAs: parent.addressAs,
          primaryLanguage: parent.primaryLanguage,
          otherLanguages: parent.otherLanguages,
          conditions: parent.conditions,
          dementiaFlag: parent.dementiaFlag,
        },
        admin: parent.admin,
        medicinesDue: medicines.flatMap((medicine) =>
          medicine.times.map((time) => ({
            medicineId: medicine.id,
            name: `${medicine.name} ${medicine.dose}`,
            time,
          })),
        ),
        topicsToAsk: topics.map((topic) => topic.text),
        features: {
          affirmations: parent.features.affirmations,
          moodRemedies: parent.features.moodRemedies,
          ordering: orderSettings.mode,
        },
        spendLimitPaise: orderSettings.weeklyLimitPaise,
        localTime: istClock(context.now),
        date: istDate(context.now),
      };
    },
  } satisfies Partial<MockResolvers>;
}
