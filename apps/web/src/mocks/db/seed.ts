import {
  createSunitaFixtures,
  DEMO_ADMIN,
  DEMO_CREDENTIALS,
  istDate,
} from "@haalchaal/contracts/fixtures";
import { doseKey, type MockDatabase, type ParentRecord } from "./database";

/** A fresh database: the demo account (Rohan) looking after Sunita, from the shared fixtures. */
export function seedDatabase(now: Date): MockDatabase {
  const fixtures = createSunitaFixtures(now);
  const { medicines, openAlertCount: _derived, ...today } = fixtures.todaySnapshot;
  const { agentContext } = fixtures;

  const sunita: ParentRecord = {
    adminId: DEMO_ADMIN.id,
    parent: fixtures.parent,
    medicines: fixtures.medicines,
    doseStatuses: Object.fromEntries(
      medicines.map((dose) => [doseKey(dose.medicineId, dose.dueAt), dose.status]),
    ),
    today,
    trendPoints: fixtures.trends(90).points,
    alerts: fixtures.alerts,
    orders: fixtures.orders.orders,
    weeklySpentPaise: fixtures.orders.weeklySpend.spentPaise,
    lastWeekSpentPaise: fixtures.orders.weeklySpend.lastWeekPaise ?? 0,
    orderSettings: fixtures.orderSettings,
    calls: fixtures.calls,
    callDetails: fixtures.callDetails,
    stories: fixtures.stories,
    topics: fixtures.topics,
    facts: fixtures.facts,
    agentMemory: {
      familyFacts: agentContext.familyFacts,
      routine: agentContext.routine,
      knownStories: agentContext.knownStories,
      recentMood: agentContext.recentMood,
      recentSummary: agentContext.recentSummary,
      festivalToday: agentContext.festivalToday,
      voiceId: agentContext.persona.voiceId,
    },
    messages: [],
    liveCallId: null,
  };

  return {
    version: 2,
    seededOn: istDate(now),
    admins: [DEMO_ADMIN],
    passwords: { [DEMO_CREDENTIALS.email]: DEMO_CREDENTIALS.password },
    parents: { [sunita.parent.id]: sunita },
  };
}
