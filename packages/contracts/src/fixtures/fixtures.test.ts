import { describe, expect, it } from "vitest";
import { endpoints } from "../endpoints";
import { createSunitaFixtures } from "./sunita";

const fixtures = createSunitaFixtures(new Date("2026-11-29T03:00:00Z"));

/** Fixture for each endpoint response. Mocks drift from the contract if this test fails. */
const responses: Partial<Record<keyof typeof endpoints, unknown>> = {
  "parents.list": [fixtures.parentSummary],
  "parents.get": fixtures.parent,
  "today.get": fixtures.todaySnapshot,
  "trends.get": fixtures.trends(90),
  "alerts.list": fixtures.alerts,
  "orders.list": fixtures.orders,
  "calls.list": fixtures.calls,
  "stories.list": fixtures.stories,
  "agent.context": fixtures.agentContext,
};

describe("Sunita fixtures", () => {
  it.each(Object.entries(responses))("%s matches its response schema", (id, value) => {
    const schema = endpoints[id as keyof typeof endpoints].response;
    const result = schema.safeParse(value);
    expect(result.error?.issues ?? []).toEqual([]);
  });

  it("produces the same trend data on every run", () => {
    const again = createSunitaFixtures(new Date("2026-11-29T03:00:00Z"));
    expect(again.trends(30)).toEqual(fixtures.trends(30));
  });

  it("uses the India calendar date", () => {
    expect(fixtures.todaySnapshot.date).toBe("2026-11-29");
  });
});
