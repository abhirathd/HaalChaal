import { http, HttpResponse } from "msw";
import { setupServer } from "msw/node";
import { afterAll, afterEach, beforeAll, describe, expect, it } from "vitest";
import { clearSessionToken, saveSessionToken } from "../session";
import { apiRequest } from "./client";
import { apiConfig } from "./config";

let seenAuthorization: string | null = null;

const server = setupServer(
  http.get(`${apiConfig.baseUrl}/parents`, ({ request }) => {
    seenAuthorization = request.headers.get("Authorization");
    return HttpResponse.json([]);
  }),
);

beforeAll(() => server.listen({ onUnhandledFrame: "error" }));
afterEach(() => clearSessionToken());
afterAll(() => server.close());

describe("apiRequest", () => {
  it("sends the session token as a bearer token", async () => {
    saveSessionToken("tok_rohan");
    await apiRequest("parents.list");
    expect(seenAuthorization).toBe("Bearer tok_rohan");
  });

  it("sends no Authorization header when nobody is signed in", async () => {
    await apiRequest("parents.list");
    expect(seenAuthorization).toBeNull();
  });
});
