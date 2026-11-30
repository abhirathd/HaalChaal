/** The number's digits only, so "+91 98200 00000" and "09820000000" compare equal. */
const digitsOf = (phone: string): string => phone.replace(/\D/g, "");

/** The last ten digits: enough to tell two Indian mobile numbers apart whatever the prefix. */
export const lastTenDigits = (phone: string): string => digitsOf(phone).slice(-10);

/** E.164 for HollrAI ("+919820000000"). A bare ten-digit number is taken to be Indian. */
export function toE164(phone: string): string {
  const digits = digitsOf(phone);
  if (phone.trim().startsWith("+")) return `+${digits}`;
  if (digits.length === 10) return `+91${digits}`;
  return `+${digits}`;
}
