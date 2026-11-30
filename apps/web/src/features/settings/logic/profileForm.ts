import type { LanguageCode, Parent, UpdateParentBody } from "@haalchaal/contracts";
import { LANGUAGE_CODES } from "./languages";
import { phoneError, requiredError } from "./form";

export interface ProfileForm {
  name: string;
  addressAs: string;
  phone: string;
  city: string;
  primaryLanguage: LanguageCode;
  otherLanguages: LanguageCode[];
  conditionsText: string;
  dementiaFlag: boolean;
}

export type ProfileErrors = Partial<Record<"name" | "addressAs" | "phone", string>>;

/**
 * Splits "diabetes, high blood pressure" into clean, unique conditions. A semicolon, when present,
 * is the separator instead, so a stored condition that contains a comma survives an edit.
 */
export function parseConditions(text: string): string[] {
  const conditions = text
    .split(text.includes(";") ? ";" : ",")
    .map((condition) => condition.trim())
    .filter((condition) => condition.length > 0);
  return [...new Set(conditions)];
}

const hasComma = (condition: string) => condition.includes(",");

export function profileToForm(parent: Parent): ProfileForm {
  return {
    name: parent.name,
    addressAs: parent.addressAs,
    phone: parent.phone,
    city: parent.city,
    primaryLanguage: parent.primaryLanguage,
    otherLanguages: LANGUAGE_CODES.filter((code) => parent.otherLanguages.includes(code)),
    conditionsText: parent.conditions.join(parent.conditions.some(hasComma) ? "; " : ", "),
    dementiaFlag: parent.dementiaFlag,
  };
}

export function profileToBody(form: ProfileForm): UpdateParentBody {
  return {
    name: form.name.trim(),
    addressAs: form.addressAs.trim(),
    phone: form.phone.trim(),
    city: form.city.trim(),
    primaryLanguage: form.primaryLanguage,
    otherLanguages: form.otherLanguages.filter((code) => code !== form.primaryLanguage),
    conditions: parseConditions(form.conditionsText),
    dementiaFlag: form.dementiaFlag,
  };
}

export function validateProfile(form: ProfileForm): ProfileErrors {
  const errors: ProfileErrors = {};
  const name = requiredError(form.name, "her name");
  const addressAs = requiredError(form.addressAs, "how Maya should address her");
  const phone = phoneError(form.phone);
  if (name) errors.name = name;
  if (addressAs) errors.addressAs = addressAs;
  if (phone) errors.phone = phone;
  return errors;
}
