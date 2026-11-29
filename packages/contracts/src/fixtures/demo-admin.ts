import type { Admin, SignInBody } from "../schemas/auth";
import type { Billing } from "../schemas/billing";
import { istDate } from "./time";

/**
 * The demo account from spec §20.1: Rohan, Sunita's son in San Francisco.
 * Plain constants with no seed data, so the web app can import them cheaply
 * for the "Use the demo account" button. The api lane can seed the same account.
 */
export const DEMO_ADMIN: Admin = {
  id: "adm_rohan",
  name: "Rohan Joshi",
  email: "rohan@example.com",
};

export const DEMO_CREDENTIALS: SignInBody = {
  email: DEMO_ADMIN.email,
  password: "namaste-aai",
};

/** A plan for one parent with two calls a day, part-way through the month. */
export function createDemoBilling(now: Date): Billing {
  const today = istDate(now);
  const month = today.slice(0, 7);
  const [year = 2026, monthNumber = 1] = month.split("-").map(Number);
  const lastDay = new Date(Date.UTC(year, monthNumber, 0)).getUTCDate();
  return {
    planName: "Family, one parent",
    monthlyPricePaise: 99_900,
    periodStart: `${month}-01`,
    periodEnd: `${month}-${String(lastDay).padStart(2, "0")}`,
    minutesUsed: 312,
    minutesIncluded: 600,
    creditsPaise: 45_000,
  };
}
