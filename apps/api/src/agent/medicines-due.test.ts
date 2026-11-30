import { createSunitaFixtures } from "@haalchaal/contracts/fixtures";
import { describe, expect, it } from "vitest";
import { medicinesDueAt } from "./medicines-due";

const { medicines } = createSunitaFixtures(new Date("2026-11-30T02:30:00Z"));
const namesAndTimes = (localTime: string) =>
  medicinesDueAt(medicines, localTime).map(({ name, time }) => `${name} ${time}`);

describe("medicinesDueAt", () => {
  it("asks about the 8 am doses on the morning call", () => {
    expect(namesAndTimes("08:05")).toEqual(["Metformin 500 mg 08:00", "Amlodipine 5 mg 08:00"]);
  });

  it("asks only about the 8 pm Metformin on the evening call", () => {
    expect(namesAndTimes("19:30")).toEqual(["Metformin 500 mg 20:00"]);
  });

  it("still asks about a morning dose on a late-morning call", () => {
    expect(namesAndTimes("11:30")).toHaveLength(2);
  });

  it("has nothing due in the early afternoon", () => {
    expect(namesAndTimes("14:30")).toEqual([]);
  });

  it("carries the medicine id the brief needs", () => {
    expect(medicinesDueAt(medicines, "19:30")).toEqual([
      { medicineId: "med_metformin", name: "Metformin 500 mg", time: "20:00" },
    ]);
  });
});
