import { createSunitaFixtures } from "@haalchaal/contracts/fixtures";
import { describe, expect, it } from "vitest";
import { isFormEqual } from "./form";
import { parseConditions, profileToBody, profileToForm, validateProfile } from "./profileForm";

const { parent } = createSunitaFixtures(new Date("2026-11-29T08:00:00+05:30"));

describe("profile form", () => {
  it("splits conditions on commas, trims them and drops repeats", () => {
    expect(parseConditions(" diabetes, ,hypertension,diabetes ")).toEqual([
      "diabetes",
      "hypertension",
    ]);
  });

  it("is not dirty straight after loading and becomes dirty after an edit", () => {
    const form = profileToForm(parent);
    expect(isFormEqual(form, profileToForm(parent))).toBe(true);
    expect(isFormEqual(form, { ...form, city: "Pune" })).toBe(false);
  });

  it("never lists the main language among the other languages", () => {
    const form = { ...profileToForm(parent), primaryLanguage: "hi" as const };
    expect(profileToBody(form).otherLanguages).not.toContain("hi");
  });

  it("asks for a name, a way to address her and a full phone number", () => {
    const errors = validateProfile({
      ...profileToForm(parent),
      name: " ",
      addressAs: "",
      phone: "123",
    });
    expect(Object.keys(errors).sort()).toEqual(["addressAs", "name", "phone"]);
  });
});

describe("conditions with commas", () => {
  it("keeps a condition that contains a comma whole after a round trip", () => {
    const commaParent = { ...parent, conditions: ["arthritis, left knee", "diabetes"] };
    const body = profileToBody(profileToForm(commaParent));
    expect(body.conditions).toEqual(["arthritis, left knee", "diabetes"]);
  });
});
