import { endpoints, TodaySnapshot } from "@haalchaal/contracts";
import { SUNITA_ID } from "@haalchaal/contracts/fixtures";
import { describe, expect, it } from "vitest";
import { createApp } from "./app";

const app = createApp({ logRequests: false });

describe("API", () => {
  it("serves an implemented endpoint that matches the contract", async () => {
    const response = await app.request(`/api/parents/${SUNITA_ID}/today`);
    expect(response.status).toBe(200);
    expect(TodaySnapshot.safeParse(await response.json()).success).toBe(true);
  });

  it("answers 501 with the owner for an endpoint nobody has built", async () => {
    const response = await app.request(`/api/parents/${SUNITA_ID}/stories`);
    expect(response.status).toBe(501);
    expect(await response.json()).toMatchObject({
      error: { code: "NOT_IMPLEMENTED", details: { endpoint: "stories.list", owner: "api" } },
    });
  });

  it("rejects input that breaks the contract", async () => {
    const response = await app.request(`/api/agent/context/${SUNITA_ID}?callType=party`);
    expect(response.status).toBe(400);
  });

  it("returns 404 for an unknown parent", async () => {
    const response = await app.request("/api/parents/nobody/today");
    expect(response.status).toBe(404);
  });

  it("lists implemented endpoints for the web app", async () => {
    const response = await app.request("/api/_meta/endpoints");
    const { implemented } = (await response.json()) as { implemented: string[] };
    expect(implemented).toContain("today.get");
    expect(implemented.every((id) => id in endpoints)).toBe(true);
  });
});
