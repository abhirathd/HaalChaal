import { LanguageCode } from "@haalchaal/contracts";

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

export const LANGUAGE_CODES: readonly LanguageCode[] = LanguageCode.options;
