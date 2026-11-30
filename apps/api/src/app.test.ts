import { CallDetail, CallSummary, endpoints, TodaySnapshot } from "@haalchaal/contracts";
import { SUNITA_ID } from "@haalchaal/contracts/fixtures";
import { describe, expect, it } from "vitest";
import { z } from "zod";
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
    expect(implemented).toContain("calls.start");
    expect(implemented.every((id) => id in endpoints)).toBe(true);
  });

  it("serves the call log and one call with its transcript", async () => {
    const list = await app.request(`/api/parents/${SUNITA_ID}/calls`);
    expect(list.status).toBe(200);
    const calls = z.array(CallSummary).parse(await list.json());
    expect(calls.length).toBeGreaterThan(0);

    const detail = await app.request(`/api/calls/${calls[0]?.id}`);
    expect(detail.status).toBe(200);
    expect(CallDetail.safeParse(await detail.json()).success).toBe(true);
  });

  it("returns 404 for a call that does not exist", async () => {
    const response = await app.request("/api/calls/cal_nobody");
    expect(response.status).toBe(404);
  });

  it("tells the family member calling is not set up when there is no HollrAI key", async () => {
    const response = await app.request(`/api/parents/${SUNITA_ID}/calls/start`, { method: "POST" });
    expect(response.status).toBe(500);
    expect(await response.json()).toMatchObject({
      error: { code: "INTERNAL", message: expect.stringContaining("HOLLR_API_KEY") },
    });
  });

  it("saves new call times from Settings and shows them on the next call", async () => {
    const freshApp = createApp({ logRequests: false });
    const update = await freshApp.request(`/api/parents/${SUNITA_ID}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ callTimes: ["06:00"] }),
    });
    expect(update.status).toBe(200);

    const parent = await freshApp.request(`/api/parents/${SUNITA_ID}`);
    expect(await parent.json()).toMatchObject({ callTimes: ["06:00"] });
  });
});
