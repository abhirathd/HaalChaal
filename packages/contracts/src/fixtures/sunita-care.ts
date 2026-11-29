import type { Medicine, ParentFact, Topic } from "../schemas/care";
import type { OrderSettings } from "../schemas/orders";

type At = (clock: string, dayOffset?: number) => string;

const SHREE_MEDICAL = { name: "Shree Medical, Naupada", phone: "+91 22 2540 0000" };

/** Sunita's medicines, topics, learned facts and ordering rules (Settings screen data). */
export function createSunitaCareFixtures(parentId: string, at: At) {
  const medicines: Medicine[] = [
    {
      id: "med_metformin",
      parentId,
      name: "Metformin",
      dose: "500 mg",
      times: ["08:00", "20:00"],
      // Three days left: matches the pending refill order.
      stockUnits: 6,
      critical: true,
      chemist: SHREE_MEDICAL,
    },
    {
      id: "med_amlodipine",
      parentId,
      name: "Amlodipine",
      dose: "5 mg",
      times: ["08:00"],
      stockUnits: 21,
      critical: true,
      chemist: SHREE_MEDICAL,
    },
  ];

  const topics: Topic[] = [
    {
      id: "top_nashik",
      parentId,
      text: "Childhood in Nashik",
      askedCount: 2,
      lastAskedAt: at("08:09", -3),
    },
    {
      id: "top_ganpati",
      parentId,
      text: "Cooking for Ganpati",
      askedCount: 1,
      lastAskedAt: at("08:10", -9),
    },
    { id: "top_garden", parentId, text: "Her balcony garden", askedCount: 0, lastAskedAt: null },
  ];

  const facts: ParentFact[] = [
    {
      id: "fct_grandson",
      parentId,
      category: "family",
      key: "Grandson",
      value: "Aarav, 8, lives in Pune",
      sourceCallId: null,
      confirmed: true,
    },
    {
      id: "fct_wakes",
      parentId,
      category: "routine",
      key: "Wakes up",
      value: "Around 6 am, puja before breakfast",
      sourceCallId: null,
      confirmed: true,
    },
    {
      id: "fct_walk",
      parentId,
      category: "routine",
      key: "Morning walk",
      value: "7 am, to the Ganesh temple and back",
      sourceCallId: "cal_yesterday_evening",
      confirmed: false,
    },
    {
      id: "fct_knee",
      parentId,
      category: "health",
      key: "Knee",
      value: "Left knee hurts after long walks",
      sourceCallId: "cal_yesterday_evening",
      confirmed: false,
    },
    {
      id: "fct_singer",
      parentId,
      category: "likes",
      key: "Favourite singer",
      value: "Lata Mangeshkar",
      sourceCallId: null,
      confirmed: true,
    },
  ];

  const orderSettings: OrderSettings = {
    parentId,
    mode: "buffer",
    bufferMinutes: 10,
    weeklyLimitPaise: 200_000,
    categories: ["medicines"],
    restrictions: ["No sugary items (diabetes)"],
  };

  return { medicines, topics, facts, orderSettings };
}
