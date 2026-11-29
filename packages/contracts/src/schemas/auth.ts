import { z } from "zod";
import { Id } from "./common";

/** The son or daughter who signs in and looks after one or more parents. */
export const Admin = z.object({
  id: Id,
  name: z.string().min(1),
  email: z.email(),
});
export type Admin = z.infer<typeof Admin>;

/**
 * Returned by sign-up and sign-in. The web app keeps the token and sends it as
 * `Authorization: Bearer <token>` on every request.
 */
export const Session = z.object({
  token: z.string().min(1),
  admin: Admin,
});
export type Session = z.infer<typeof Session>;

export const SignUpBody = z.object({
  name: z.string().min(1),
  email: z.email(),
  password: z.string().min(8, "Use at least 8 characters"),
});
export type SignUpBody = z.infer<typeof SignUpBody>;

export const SignInBody = z.object({
  email: z.email(),
  password: z.string().min(1),
});
export type SignInBody = z.infer<typeof SignInBody>;
