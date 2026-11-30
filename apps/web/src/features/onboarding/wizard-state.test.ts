import { CreateParentBody } from "@haalchaal/contracts";
import { describe, expect, it } from "vitest";
import { STEP_ABOUT, STEP_CALLS, STEP_MEDICINES, STEP_PHONE } from "./constants";
import {
  firstInvalidStep,
  formatClock,
  initialWizardState,
  toCreateParentBody,
  validateStep,
  wizardReducer,
  type WizardState,
} from "./wizard-state";

const filledState: WizardState = {
  ...initialWizardState,
  name: "Sunita Deshmukh",
  addressAs: "Aai",
  city: "Thane",
  adminRelation: "son",
  adminCity: "San Francisco",
  phoneDigits: "9820012345",
  isCodeSent: true,
  isPhoneVerified: true,
  medicines: [
    {
      id: "m1",
      name: "Metformin",
      dose: "500 mg",
      times: ["19:00", "08:00"],
      stockUnits: "24",
      critical: true,
    },
  ],
};

describe("validateStep", () => {
  it("asks for every field on the first step", () => {
    const errors = validateStep(initialWizardState, STEP_ABOUT);
    expect(Object.keys(errors).sort()).toEqual([
      "addressAs",
      "adminCity",
      "adminRelation",
      "city",
      "name",
    ]);
  });

  it("needs a verified phone number before Continue", () => {
    const unverified = { ...filledState, isPhoneVerified: false };
    expect(validateStep(unverified, STEP_PHONE)).toHaveProperty("code");
    expect(validateStep({ ...unverified, phoneDigits: "98200" }, STEP_PHONE)).toHaveProperty(
      "phoneDigits",
    );
    expect(validateStep(filledState, STEP_PHONE)).toEqual({});
  });

  it("rejects a blank call time even when another time is filled in", () => {
    expect(validateStep({ ...filledState, callTimes: ["08:00", ""] }, STEP_CALLS)).toHaveProperty(
      "callTimes",
    );
  });

  it("needs at least one call time", () => {
    expect(validateStep({ ...filledState, callTimes: [] }, STEP_CALLS)).toHaveProperty("callTimes");
  });

  it("lets the medicines step be skipped but checks the rows that exist", () => {
    expect(validateStep(initialWizardState, STEP_MEDICINES)).toEqual({});
    const incomplete = wizardReducer(initialWizardState, { type: "addMedicine", id: "x" });
    expect(Object.keys(validateStep(incomplete, STEP_MEDICINES)).sort()).toEqual([
      "x.dose",
      "x.name",
      "x.stockUnits",
    ]);
  });
});

describe("firstInvalidStep", () => {
  it("points at the earliest step with a problem", () => {
    expect(firstInvalidStep(initialWizardState)).toBe(STEP_ABOUT);
    expect(firstInvalidStep({ ...filledState, isPhoneVerified: false })).toBe(STEP_PHONE);
    expect(firstInvalidStep(filledState)).toBeNull();
  });
});

describe("wizardReducer", () => {
  it("forgets the verified phone when the number changes", () => {
    const next = wizardReducer(filledState, { type: "changePhone", phoneDigits: "9820099999" });
    expect(next.isCodeSent).toBe(false);
    expect(next.isPhoneVerified).toBe(false);
  });

  it("adds, edits and removes medicine rows", () => {
    const added = wizardReducer(initialWizardState, { type: "addMedicine", id: "a" });
    const edited = wizardReducer(added, {
      type: "updateMedicine",
      id: "a",
      changes: { name: "Telmisartan" },
    });
    expect(edited.medicines[0]?.name).toBe("Telmisartan");
    expect(wizardReducer(edited, { type: "removeMedicine", id: "a" }).medicines).toEqual([]);
  });
});

describe("toCreateParentBody", () => {
  it("builds a request the contract accepts", () => {
    const body = toCreateParentBody(filledState);
    expect(CreateParentBody.safeParse(body).success).toBe(true);
    expect(body.phone).toBe("+919820012345");
    expect(body.callTimes).toEqual(["08:00", "19:30"]);
    expect(body.medicines?.[0]?.times).toEqual(["08:00", "19:00"]);
    expect(body.medicines?.[0]?.stockUnits).toBe(24);
  });

  it("never lists the main language twice", () => {
    const body = toCreateParentBody({ ...filledState, otherLanguages: ["hi", "en"] });
    expect(body.otherLanguages).toEqual(["en"]);
  });
});

describe("formatClock", () => {
  it("writes 24-hour times the way people say them", () => {
    expect(formatClock("08:00")).toBe("8:00 am");
    expect(formatClock("19:30")).toBe("7:30 pm");
    expect(formatClock("00:15")).toBe("12:15 am");
    expect(formatClock("12:00")).toBe("12:00 pm");
  });
});
