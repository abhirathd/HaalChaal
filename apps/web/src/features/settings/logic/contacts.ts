import type { EmergencyContact } from "@haalchaal/contracts";
import { phoneError, requiredError } from "./form";

export interface ContactDraft {
  name: string;
  relation: string;
  phone: string;
}

export type ContactErrors = Partial<Record<keyof ContactDraft, string>>;

export const emptyContactDraft: ContactDraft = { name: "", relation: "", phone: "" };

export const setAlerted = (
  contacts: EmergencyContact[],
  phone: string,
  notifyOnUrgent: boolean,
): EmergencyContact[] =>
  contacts.map((contact) => (contact.phone === phone ? { ...contact, notifyOnUrgent } : contact));

/** A new contact is alerted by default: people are added here to be told. */
export const withContact = (
  contacts: EmergencyContact[],
  draft: ContactDraft,
): EmergencyContact[] => [
  ...contacts,
  {
    name: draft.name.trim(),
    relation: draft.relation.trim(),
    phone: draft.phone.trim(),
    notifyOnUrgent: true,
  },
];

export const withoutContact = (contacts: EmergencyContact[], phone: string): EmergencyContact[] =>
  contacts.filter((contact) => contact.phone !== phone);

/** Phone numbers match regardless of spaces, dashes or brackets typed into them. */
const comparablePhone = (phone: string) => phone.replace(/[\s\-().]/g, "");

export function validateContact(draft: ContactDraft, contacts: EmergencyContact[]): ContactErrors {
  const errors: ContactErrors = {};
  const name = requiredError(draft.name, "a name");
  const relation = requiredError(draft.relation, "how they know her");
  const phone = phoneError(draft.phone);
  if (name) errors.name = name;
  if (relation) errors.relation = relation;
  if (phone) errors.phone = phone;
  else if (
    contacts.some((contact) => comparablePhone(contact.phone) === comparablePhone(draft.phone))
  ) {
    errors.phone = "This number is already on the list.";
  }
  return errors;
}

export const toShufflePeople = (contacts: EmergencyContact[]) =>
  contacts.map((contact) => ({
    id: contact.phone,
    name: contact.name,
    detail: contact.relation,
    alerted: contact.notifyOnUrgent,
  }));
