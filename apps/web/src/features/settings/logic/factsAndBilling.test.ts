import type { ParentFact } from "@haalchaal/contracts";
import { createSunitaFixtures } from "@haalchaal/contracts/fixtures";
import { describe, expect, it } from "vitest";
import { minutesUsedPercent } from "./billing";
import { featureBody, featureValue } from "./features";
import { groupFacts } from "./facts";

const fact = (id: string, category: ParentFact["category"], confirmed: boolean): ParentFact => ({
  id,
  parentId: "par_sunita",
  category,
  key: id,
  value: id,
  sourceCallId: null,
  confirmed,
});

describe("learned facts", () => {
  it("groups by category and lists unconfirmed facts first", () => {
    const groups = groupFacts([
      fact("a", "health", true),
      fact("b", "family", true),
      fact("c", "family", false),
    ]);
    expect(groups.map((group) => group.category)).toEqual(["family", "health"]);
    expect(groups[0]?.facts.map((item) => item.id)).toEqual(["c", "b"]);
  });
});

describe("billing", () => {
  it("shows percent of minutes used and stays at zero for a new account", () => {
    expect(minutesUsedPercent(150, 600)).toBe(25);
    expect(minutesUsedPercent(0, 0)).toBe(0);
    expect(minutesUsedPercent(700, 600)).toBe(100);
  });
});

describe("features", () => {
  const { parent } = createSunitaFixtures(new Date("2026-11-29T08:00:00+05:30"));

  it("changes one feature and keeps the others", () => {
    const body = featureBody(parent, "whatsapp", true);
    expect(body.features).toEqual({ ...parent.features, whatsapp: true });
  });

  it("saves transcript visibility on its own", () => {
    expect(featureBody(parent, "transcriptsVisible", false)).toEqual({ transcriptsVisible: false });
    expect(featureValue(parent, "transcriptsVisible")).toBe(parent.transcriptsVisible);
  });
});
