/** True when two form values hold the same data, so Save stays disabled until something changed. */
export const isFormEqual = <Form>(first: Form, second: Form): boolean =>
  JSON.stringify(first) === JSON.stringify(second);

/** The contract asks for at least eight characters in a phone number. */
export function phoneError(phone: string): string | undefined {
  if (phone.trim().length === 0) return "Enter a phone number.";
  if (phone.trim().length < 8) return "Enter the full phone number, at least 8 digits.";
  return undefined;
}

/** A plain "Enter ..." message for an empty required field, or undefined when it is filled. */
export const requiredError = (value: string, what: string): string | undefined =>
  value.trim().length === 0 ? `Enter ${what}.` : undefined;
