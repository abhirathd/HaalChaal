import { MockError } from "../mock-error";
import { newId, requireAdmin, tokenFor, type MockDatabase } from "../db/database";
import type { MockResolvers } from "./types";

export function authResolvers(db: MockDatabase) {
  return {
    "auth.signUp": ({ body }) => {
      const email = body.email.toLowerCase();
      if (db.admins.some((admin) => admin.email === email)) {
        throw new MockError(
          "CONFLICT",
          "An account with this email already exists. Sign in instead.",
        );
      }
      const admin = { id: newId("adm"), name: body.name, email };
      db.admins.push(admin);
      db.passwords[email] = body.password;
      return { token: tokenFor(admin), admin };
    },
    "auth.signIn": ({ body }) => {
      const email = body.email.toLowerCase();
      const admin = db.admins.find((candidate) => candidate.email === email);
      if (!admin || db.passwords[email] !== body.password) {
        throw new MockError("UNAUTHORIZED", "That email and password do not match. Try again.");
      }
      return { token: tokenFor(admin), admin };
    },
    "auth.me": (_request, context) => requireAdmin(db, context),
  } satisfies Partial<MockResolvers>;
}
