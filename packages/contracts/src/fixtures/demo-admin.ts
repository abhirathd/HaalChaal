import type { Admin, SignInBody } from "../schemas/auth";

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
