import type { CreateParentBody, LanguageCode } from "@haalchaal/contracts";
import {
  DEFAULT_CALL_TIMES,
  STEP_ABOUT,
  STEP_CALLS,
  STEP_MEDICINES,
  STEP_PERSONA,
  STEP_PHONE,
} from "./constants";

export type AdminRelation = "son" | "daughter" | "other";
export type PersonaGender = "female" | "male";
export type PersonaTone = "calm" | "playful" | "firm";

export interface MedicineDraft {
  id: string;
  name: string;
  dose: string;
  times: string[];
  /** Kept as typed so the field can be empty while the person edits it. */
  stockUnits: string;
  critical: boolean;
}

export interface WizardState {
  step: number;
  name: string;
  addressAs: string;
  city: string;
  adminRelation: AdminRelation | "";
  adminCity: string;
  /** The ten digits after +91. */
  phoneDigits: string;
  isCodeSent: boolean;
  isPhoneVerified: boolean;
  primaryLanguage: LanguageCode;
  otherLanguages: LanguageCode[];
  callTimes: string[];
  conditions: string[];
  dementiaFlag: boolean;
  medicines: MedicineDraft[];
  personaName: string;
  personaGender: PersonaGender;
  personaTone: PersonaTone;
}

export const initialWizardState: WizardState = {
  step: STEP_ABOUT,
  name: "",
  addressAs: "",
  city: "",
  adminRelation: "",
  adminCity: "",
  phoneDigits: "",
  isCodeSent: false,
  isPhoneVerified: false,
  primaryLanguage: "hi",
  otherLanguages: [],
  callTimes: DEFAULT_CALL_TIMES,
  conditions: [],
  dementiaFlag: false,
  medicines: [],
  personaName: "Maya",
  personaGender: "female",
  personaTone: "calm",
};

type SetField = {
  [K in keyof WizardState]: { type: "set"; field: K; value: WizardState[K] };
}[keyof WizardState];

export type WizardAction =
  | SetField
  | { type: "goTo"; step: number }
  | { type: "changePhone"; phoneDigits: string }
  | { type: "sendCode" }
  | { type: "verifyPhone" }
  | { type: "addMedicine"; id: string }
  | { type: "updateMedicine"; id: string; changes: Partial<Omit<MedicineDraft, "id">> }
  | { type: "removeMedicine"; id: string };

/** Moves the wizard along; nothing here talks to the server. */
export function wizardReducer(state: WizardState, action: WizardAction): WizardState {
  switch (action.type) {
    case "set":
      return { ...state, [action.field]: action.value };
    case "goTo":
      return { ...state, step: action.step };
    case "changePhone":
      return {
        ...state,
        phoneDigits: action.phoneDigits,
        isCodeSent: false,
        isPhoneVerified: false,
      };
    case "sendCode":
      return { ...state, isCodeSent: true, isPhoneVerified: false };
    case "verifyPhone":
      return { ...state, isPhoneVerified: true };
    case "addMedicine":
      return {
        ...state,
        medicines: [
          ...state.medicines,
          { id: action.id, name: "", dose: "", times: ["08:00"], stockUnits: "", critical: false },
        ],
      };
    case "updateMedicine":
      return {
        ...state,
        medicines: state.medicines.map((medicine) =>
          medicine.id === action.id ? { ...medicine, ...action.changes } : medicine,
        ),
      };
    case "removeMedicine":
      return { ...state, medicines: state.medicines.filter((m) => m.id !== action.id) };
  }
}

/** Field name to the message that tells the person what to fix. */
export type StepErrors = Record<string, string>;

const PHONE_DIGITS = /^\d{10}$/;
const WHOLE_NUMBER = /^\d+$/;

/** What is missing on a step; an empty object means Continue is allowed. */
export function validateStep(state: WizardState, step: number): StepErrors {
  const errors: StepErrors = {};
  const requireText = (field: string, value: string, message: string) => {
    if (value.trim() === "") errors[field] = message;
  };

  if (step === STEP_ABOUT) {
    requireText("name", state.name, "Enter their full name.");
    requireText(
      "addressAs",
      state.addressAs,
      "Enter what Maya should call them, such as Aai or Papa.",
    );
    requireText("city", state.city, "Enter the city they live in.");
    requireText("adminCity", state.adminCity, "Enter the city you live in.");
    if (state.adminRelation === "") errors.adminRelation = "Choose how you are related.";
  }

  if (step === STEP_PHONE) {
    if (!PHONE_DIGITS.test(state.phoneDigits)) {
      errors.phoneDigits = "Enter the 10-digit mobile number, without +91.";
    } else if (!state.isPhoneVerified) {
      errors.code = "Check the number with the 6-digit code before you continue.";
    }
  }

  if (
    step === STEP_CALLS &&
    (state.callTimes.length === 0 || state.callTimes.some((time) => time.trim() === ""))
  ) {
    errors.callTimes = "Fill in every call time, or remove the empty one.";
  }

  if (step === STEP_MEDICINES) {
    for (const medicine of state.medicines) {
      requireText(`${medicine.id}.name`, medicine.name, "Enter the medicine name.");
      requireText(`${medicine.id}.dose`, medicine.dose, "Enter the dose, such as 1 tablet.");
      if (medicine.times.length === 0) errors[`${medicine.id}.times`] = "Choose when it is taken.";
      if (!WHOLE_NUMBER.test(medicine.stockUnits.trim())) {
        errors[`${medicine.id}.stockUnits`] = "Enter how many tablets are left, or 0.";
      }
    }
  }

  if (step === STEP_PERSONA)
    requireText("personaName", state.personaName, "Give the voice a name.");

  return errors;
}

/** The first step that still has something to fix, or null when the whole wizard is valid. */
export function firstInvalidStep(state: WizardState): number | null {
  const steps = [STEP_ABOUT, STEP_PHONE, STEP_CALLS, STEP_MEDICINES, STEP_PERSONA];
  return steps.find((step) => Object.keys(validateStep(state, step)).length > 0) ?? null;
}

/** The one request that creates the parent, sent only from the review step. */
export function toCreateParentBody(state: WizardState): CreateParentBody {
  return {
    name: state.name.trim(),
    addressAs: state.addressAs.trim(),
    phone: `+91${state.phoneDigits}`,
    city: state.city.trim(),
    primaryLanguage: state.primaryLanguage,
    otherLanguages: state.otherLanguages.filter((code) => code !== state.primaryLanguage),
    conditions: state.conditions,
    dementiaFlag: state.dementiaFlag,
    callTimes: [...state.callTimes].sort(),
    persona: {
      name: state.personaName.trim(),
      gender: state.personaGender,
      tone: state.personaTone,
    },
    admin: { relation: state.adminRelation || "other", city: state.adminCity.trim() },
    medicines: state.medicines.map((medicine) => ({
      name: medicine.name.trim(),
      dose: medicine.dose.trim(),
      times: [...medicine.times].sort(),
      stockUnits: Number(medicine.stockUnits),
      critical: medicine.critical,
      chemist: null,
    })),
  };
}

/** "08:00" becomes "8:00 am", "19:30" becomes "7:30 pm". */
export function formatClock(time: string): string {
  const [hoursText = "0", minutes = "00"] = time.split(":");
  const hours = Number(hoursText);
  const suffix = hours < 12 ? "am" : "pm";
  return `${hours % 12 === 0 ? 12 : hours % 12}:${minutes} ${suffix}`;
}
