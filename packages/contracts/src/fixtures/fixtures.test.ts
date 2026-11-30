import { describe, expect, it } from "vitest";
import { endpoints } from "../endpoints";
import type { EndpointId } from "../types";
import { CallDetail } from "../schemas/calls";
import { UpdateFactBody } from "../schemas/care";
import { OrderList } from "../schemas/orders";
import { CreateParentBody } from "../schemas/parent";
import { createDemoBilling, DEMO_ADMIN } from "./demo-admin";
import { createSunitaFixtures } from "./sunita";

const fixtures = createSunitaFixtures(new Date("2026-11-29T03:00:00Z"));
const session = { token: "tok_adm_rohan", admin: DEMO_ADMIN };
const [firstAlert] = fixtures.alerts;
const [firstOrder] = fixtures.orders.orders;
const [firstMedicine] = fixtures.medicines;
const [firstTopic] = fixtures.topics;
const [firstFact] = fixtures.facts;
const [firstCallDetail] = fixtures.callDetails;

/**
 * A fixture for EVERY endpoint response; TypeScript fails if one is missing.
 * Mocks drift from the contract if this test fails.
 */
const responses: Record<EndpointId, unknown> = {
  "auth.signUp": session,
  "auth.signIn": session,
  "auth.me": DEMO_ADMIN,
  "billing.get": createDemoBilling(new Date("2026-11-29T03:00:00Z")),
  "parents.list": [fixtures.parentSummary],
  "parents.get": fixtures.parent,
  "parents.create": { ...fixtures.parent, status: "onboarding" },
  "parents.update": fixtures.parent,
  "today.get": fixtures.todaySnapshot,
  "trends.get": fixtures.trends(90),
  "alerts.list": fixtures.alerts,
  "alerts.resolve": firstAlert,
  "orders.list": fixtures.orders,
  "orders.decide": firstOrder,
  "orderSettings.get": fixtures.orderSettings,
  "orderSettings.update": fixtures.orderSettings,
  "calls.list": fixtures.calls,
  "calls.get": firstCallDetail,
  "calls.start": { callId: "cal_new", status: "queued" },
  "messages.create": {
    id: "msg_diwali",
    parentId: fixtures.parent.id,
    text: "Tell Aai I am booking tickets for Diwali.",
    createdAt: "2026-11-29T08:30:00+05:30",
    status: "waiting",
  },
  "stories.list": fixtures.stories,
  "medicines.list": fixtures.medicines,
  "medicines.create": firstMedicine,
  "medicines.update": firstMedicine,
  "medicines.delete": { id: "med_metformin" },
  "topics.list": fixtures.topics,
  "topics.create": firstTopic,
  "topics.delete": { id: "top_garden" },
  "facts.list": fixtures.facts,
  "facts.update": firstFact,
  "facts.delete": { id: "fct_knee" },
  "agent.context": fixtures.agentContext,
};

describe("Sunita fixtures", () => {
  it.each(Object.entries(responses))("%s matches its response schema", (id, value) => {
    const schema = endpoints[id as EndpointId].response;
    const result = schema.safeParse(value);
    expect(result.error?.issues ?? []).toEqual([]);
    // Parsing must not strip or fill in anything, or the fixture and the contract have drifted.
    expect(result.data).toEqual(value);
  });

  it("has a call detail for every call in the log", () => {
    const detailIds = fixtures.callDetails.map((detail) => detail.id);
    expect(detailIds).toEqual(fixtures.calls.map((call) => call.id));
  });

  it("uses the same medicine ids on Today and in Settings", () => {
    const settingsIds = new Set(fixtures.medicines.map((medicine) => medicine.id));
    for (const dose of fixtures.todaySnapshot.medicines) {
      expect(settingsIds).toContain(dose.medicineId);
    }
  });

  it("produces the same trend data on every run", () => {
    const again = createSunitaFixtures(new Date("2026-11-29T03:00:00Z"));
    expect(again.trends(30)).toEqual(fixtures.trends(30));
  });

  it("uses the India calendar date", () => {
    expect(fixtures.todaySnapshot.date).toBe("2026-11-29");
  });
});

describe("contract details screens rely on", () => {
  it("accepts a call whose transcript is hidden", () => {
    const hidden = { ...firstCallDetail, transcript: null };
    expect(CallDetail.safeParse(hidden).success).toBe(true);
  });

  it("fills wizard defaults for fields the wizard does not ask about", () => {
    const wizard = CreateParentBody.parse({
      name: "Vasant Joshi",
      addressAs: "Baba",
      phone: "+91 98200 22222",
      city: "Thane",
      primaryLanguage: "mr",
      dementiaFlag: false,
      callTimes: ["09:00"],
      persona: { name: "Maya", gender: "female", tone: "calm" },
      admin: { relation: "son", city: "San Francisco" },
    });
    expect(wizard).toMatchObject({
      medicines: [],
      conditions: [],
      emergencyContacts: [],
      maxCallMinutes: 10,
      transcriptsVisible: true,
    });
  });

  it("rejects a wizard without a call time", () => {
    const result = CreateParentBody.safeParse({ callTimes: [] });
    expect(result.error?.issues.some((issue) => issue.path[0] === "callTimes")).toBe(true);
  });

  it("rejects a fact update that carries no recognised field", () => {
    expect(UpdateFactBody.safeParse({}).success).toBe(false);
    expect(UpdateFactBody.safeParse({ unknown: true }).success).toBe(false);
    expect(UpdateFactBody.safeParse({ confirmed: false }).success).toBe(true);
    expect(UpdateFactBody.safeParse({ value: "Right knee" }).success).toBe(true);
  });

  it("treats last week's spend as optional but keeps zero", () => {
    const { lastWeekPaise: _lastWeek, ...withoutLastWeek } = fixtures.orders.weeklySpend;
    const list = (weeklySpend: object) => ({ ...fixtures.orders, weeklySpend });
    expect(OrderList.safeParse(list(withoutLastWeek)).success).toBe(true);
    const zero = OrderList.safeParse(list({ ...withoutLastWeek, lastWeekPaise: 0 }));
    expect(zero.data?.weeklySpend.lastWeekPaise).toBe(0);
  });
});
