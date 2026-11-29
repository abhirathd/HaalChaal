import type { AgentContext } from "../schemas/agent";
import type { Alert } from "../schemas/alerts";
import type { Story } from "../schemas/calls";
import type { OrderList } from "../schemas/orders";
import type { Parent, ParentSummary } from "../schemas/parent";
import type { TodaySnapshot } from "../schemas/today";
import type { TrendPoint, Trends } from "../schemas/trends";
import { createSunitaCallFixtures } from "./sunita-call-details";
import { createSunitaCareFixtures } from "./sunita-care";
import { istDate, istDateTime, seededRandom } from "./time";

/**
 * Demo parent from spec §20.1: Sunita Joshi, 72, Thane. Son Rohan in San Francisco.
 * Every fixture is validated against its schema in fixtures.test.ts.
 */
export const SUNITA_ID = "par_sunita";

export function createSunitaFixtures(now: Date) {
  const today = istDate(now);
  const at = (clock: string, dayOffset = 0) => istDateTime(istDate(now, dayOffset), clock);

  const parent: Parent = {
    id: SUNITA_ID,
    name: "Sunita Joshi",
    addressAs: "Aai",
    phone: "+91 98200 00000",
    city: "Thane",
    primaryLanguage: "mr",
    otherLanguages: ["hi"],
    conditions: ["diabetes", "hypertension"],
    dementiaFlag: false,
    callTimes: ["08:00", "19:30"],
    maxCallMinutes: 10,
    persona: { name: "Maya", gender: "female", tone: "calm" },
    emergencyContacts: [
      {
        name: "Meena Kulkarni",
        relation: "Neighbour, flat 4B",
        phone: "+91 98201 11111",
        notifyOnUrgent: true,
      },
      {
        name: "Dr. Deshpande",
        relation: "Family doctor",
        phone: "+91 22 2541 2222",
        notifyOnUrgent: false,
      },
    ],
    features: { affirmations: true, moodRemedies: true, whatsapp: false },
    transcriptsVisible: true,
    admin: { name: "Rohan", relation: "son", city: "San Francisco" },
    status: "active",
  };

  const parentSummary: ParentSummary = {
    id: parent.id,
    name: parent.name,
    addressAs: parent.addressAs,
    city: parent.city,
    status: parent.status,
  };

  const todaySnapshot: TodaySnapshot = {
    parentId: SUNITA_ID,
    date: today,
    call: {
      status: "done",
      lastCallAt: at("08:05"),
      nextCallAt: at("19:30"),
      durationSeconds: 412,
    },
    headline: "Aai took her morning tablets, had poha, and sounded a little tired.",
    medicines: [
      {
        medicineId: "med_metformin",
        name: "Metformin",
        dose: "500 mg",
        dueAt: "08:00",
        status: "taken",
        unverified: false,
      },
      {
        medicineId: "med_amlodipine",
        name: "Amlodipine",
        dose: "5 mg",
        dueAt: "08:00",
        status: "taken",
        unverified: false,
      },
      {
        medicineId: "med_metformin",
        name: "Metformin",
        dose: "500 mg",
        dueAt: "20:00",
        status: "pending",
        unverified: false,
      },
    ],
    meals: [
      { meal: "breakfast", items: ["Poha", "Chai"], quantity: "One plate", dietFlag: null },
      {
        meal: "snack",
        items: ["Rasgulla"],
        quantity: "One piece",
        dietFlag: "Sweet; she has diabetes. Maya reminded her gently.",
      },
    ],
    symptoms: [{ type: "pain", detail: "Knee pain since yesterday" }],
    mood: { score: 3, label: "A little tired", confidence: "medium", source: "llm_only" },
    familyMessage: "Rohan ko bolo Diwali pe ghar aana.",
    openAlertCount: 2,
  };

  // Generate the longest window once and slice it, so 7, 30 and 90 days always agree.
  const random = seededRandom(72);
  const maxDays = 90;
  const allPoints: TrendPoint[] = Array.from({ length: maxDays }, (_unused, index) => {
    const daysAgo = maxDays - 1 - index;
    const inMoodDip = daysAgo >= 10 && daysAgo <= 15;
    const inRecallDip = daysAgo >= 18 && daysAgo <= 24;
    // Two days ago is the missed call in the call log.
    const answered = daysAgo !== 2 && random() > 0.05;
    const baseMood = inMoodDip ? 2 : 3 + Math.round(random() * 1.4);
    return {
      date: istDate(now, -daysAgo),
      mood: answered ? Math.min(5, baseMood) : null,
      recallPercent: answered ? Math.round((inRecallDip ? 55 : 78) + random() * 15) : null,
      adherencePercent: answered ? (random() > 0.12 ? 100 : 67) : null,
      callAnswered: answered,
    };
  });

  const trends = (days: 7 | 30 | 90): Trends => ({
    parentId: SUNITA_ID,
    days,
    points: allPoints.slice(-days),
  });

  const alerts: Alert[] = [
    {
      id: "alt_order_metformin",
      parentId: SUNITA_ID,
      type: "order_pending",
      severity: "normal",
      title: "Metformin refill waiting for you",
      detail:
        "Aai said her Metformin strip is almost finished. The order goes through in 10 minutes unless you cancel.",
      snippet: "Metformin khatam hone wali hai, ek patta mangwa do.",
      suggestedAction: "Approve or cancel the order on the Orders page.",
      status: "open",
      createdAt: at("08:11"),
      resolvedAt: null,
    },
    {
      id: "alt_sweets_week",
      parentId: SUNITA_ID,
      type: "diet_flag_repeated",
      severity: "normal",
      title: "Sweets three times this week",
      detail: "Aai had sweets on three days this week. She has diabetes.",
      snippet: "Aaj ek rasgulla khaya, bas ek hi.",
      suggestedAction: "Mention it kindly when you next call her.",
      status: "open",
      createdAt: at("08:09"),
      resolvedAt: null,
    },
    {
      id: "alt_low_mood",
      parentId: SUNITA_ID,
      type: "low_mood",
      severity: "high",
      title: "Low mood for three days",
      detail: "Mood was 2 or lower from three calls in a row. This is a trend, not a diagnosis.",
      snippet: "Haan, sab theek hai.",
      suggestedAction: "Call her this weekend, or ask a neighbour to visit.",
      status: "resolved",
      createdAt: at("08:07", -12),
      resolvedAt: at("21:40", -12),
    },
  ];

  const orders: OrderList = {
    orders: [
      {
        id: "ord_metformin",
        parentId: SUNITA_ID,
        items: [{ name: "Metformin 500 mg", quantity: 1, unit: "strip of 15" }],
        source: "chemist",
        amountPaise: 4_250,
        mode: "buffer",
        status: "pending",
        bufferUntil: at("08:21"),
        createdAt: at("08:11"),
      },
    ],
    weeklySpend: { spentPaise: 4_250, limitPaise: 200_000, lastWeekPaise: 31_800 },
  };

  const { calls, callDetails } = createSunitaCallFixtures(SUNITA_ID, at, todaySnapshot.headline);
  const care = createSunitaCareFixtures(SUNITA_ID, at);

  const stories: Story[] = [
    {
      id: "sto_wedding",
      topic: "Her wedding",
      text: "Married in Nashik in 1975. The baraat came by bullock cart because the bus broke down near Panchavati.",
      people: ["Vasant (husband)"],
      places: ["Nashik", "Panchavati"],
      year: 1975,
      // Told on this morning's call, so Today can show it as today's memory.
      createdAt: at("08:09"),
    },
    {
      id: "sto_ganpati",
      topic: "Cooking for Ganpati",
      text: "She made 101 modaks every year for Ganpati. Her mother taught her to pleat them with eleven folds.",
      people: ["Her mother"],
      places: ["Thane"],
      year: null,
      createdAt: at("08:10", -9),
    },
  ];

  const agentContext: AgentContext = {
    parentId: SUNITA_ID,
    callType: "daily_checkin",
    onboardingCallNumber: null,
    persona: { ...parent.persona, voiceId: "sarvam_mr_female_1" },
    parent: {
      name: parent.name,
      addressAs: parent.addressAs,
      primaryLanguage: parent.primaryLanguage,
      otherLanguages: parent.otherLanguages,
      conditions: parent.conditions,
      dementiaFlag: parent.dementiaFlag,
    },
    admin: parent.admin,
    medicinesDue: [
      { medicineId: "med_metformin", name: "Metformin 500", time: "08:00" },
      { medicineId: "med_amlodipine", name: "Amlodipine 5", time: "08:00" },
    ],
    familyFacts: ["Grandson Aarav, 8, lives in Pune"],
    routine: ["Wakes at 6", "Walk at 7", "Puja before breakfast"],
    topicsToAsk: ["Childhood in Nashik", "Cooking for Ganpati"],
    knownStories: ["Wedding in Nashik, 1975"],
    recentMood: [3, 2, 3, 3],
    recentSummary: "Knee pain yesterday after the temple visit.",
    features: { affirmations: true, moodRemedies: true, ordering: "buffer" },
    spendLimitPaise: 200_000,
    localTime: "08:05",
    date: today,
    festivalToday: null,
  };

  return {
    parent,
    parentSummary,
    todaySnapshot,
    trends,
    alerts,
    orders,
    calls,
    callDetails,
    stories,
    agentContext,
    ...care,
  };
}

export type SunitaFixtures = ReturnType<typeof createSunitaFixtures>;
