import { DEMO_CREDENTIALS } from "@haalchaal/contracts/fixtures";
import { setupServer } from "msw/node";
import { afterAll, afterEach, beforeAll, beforeEach } from "vitest";
import { apiRequest } from "@/lib/api/client";
import { apiConfig } from "@/lib/api/config";
import { clearSessionToken, saveSessionToken } from "@/lib/session";
import { seedDatabase } from "./db/seed";
import { createMockHandlers } from "./handlers";
import { createMockResolvers } from "./resolvers";

/** Test helper: an MSW server with a fresh mock database before every test. */
export function setupMockServer() {
  const server = setupServer();
  beforeAll(() => server.listen({ onUnhandledFrame: "error" }));
  beforeEach(() => {
    const db = seedDatabase(new Date());
    server.use(...createMockHandlers(apiConfig.baseUrl, createMockResolvers(db)));
  });
  afterEach(() => {
    server.resetHandlers();
    clearSessionToken();
  });
  afterAll(() => server.close());
}

/** Signs in as Rohan and keeps the token, like the demo button does. */
export async function signInAsDemo() {
  const session = await apiRequest("auth.signIn", { body: DEMO_CREDENTIALS });
  saveSessionToken(session.token);
  return session;
}
