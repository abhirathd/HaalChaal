import type { LanguageCode } from "@haalchaal/contracts";

/**
 * Phone verification has no endpoint yet, so the wizard accepts this code and sends nothing.
 * Replace with a real call once the contract has one.
 */
export const DEMO_VERIFICATION_CODE = "123456";

export const CODE_LENGTH = 6;

export const DEFAULT_CALL_TIMES = ["08:00", "19:30"];

export const LANGUAGE_NAMES: Record<LanguageCode, string> = {
  hi: "Hindi",
  en: "English",
  mr: "Marathi",
  gu: "Gujarati",
  ta: "Tamil",
  kn: "Kannada",
  te: "Telugu",
  ml: "Malayalam",
  bn: "Bengali",
};

export const LANGUAGE_CODES = Object.keys(LANGUAGE_NAMES) as LanguageCode[];

export const WIZARD_STEPS = [
  { title: "About them" },
  { title: "Phone" },
  { title: "Calls" },
  { title: "Medicines" },
  { title: "Maya" },
  { title: "Review" },
];

export const STEP_ABOUT = 0;
export const STEP_PHONE = 1;
export const STEP_CALLS = 2;
export const STEP_MEDICINES = 3;
export const STEP_PERSONA = 4;
export const STEP_REVIEW = 5;
export const STEP_DONE = 6;

export const MEDICINE_TIME_CHOICES = [
  { time: "08:00", label: "Morning" },
  { time: "13:00", label: "Afternoon" },
  { time: "19:00", label: "Evening" },
  { time: "21:30", label: "Night" },
];
