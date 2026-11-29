import { endpointIds, endpoints } from "@haalchaal/contracts";
import { SUNITA_ID } from "@haalchaal/contracts/fixtures";
import { setupServer } from "msw/node";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { apiRequest, ApiRequestError } from "@/lib/api/client";
import { apiConfig } from "@/lib/api/config";
import { createMockHandlers } from "./handlers";
import { createMockResolvers } from "./resolvers";

const server = setupServer(...createMockHandlers(apiConfig.baseUrl, createMockResolvers()));

beforeAll(() => server.listen({ onUnhandledFrame: "error" }));
afterAll(() => server.close());

const parent = { params: { parentId: SUNITA_ID } };

describe("mock API through the typed client", () => {
  it("has a mock for every endpoint", () => {
    expect(Object.keys(createMockResolvers()).sort()).toEqual([...endpointIds].sort());
  });

  it("returns data that matches the contract", async () => {
    const today = await apiRequest("today.get", parent);
    expect(endpoints["today.get"].response.safeParse(today).success).toBe(true);
    expect(today.medicines.length).toBeGreaterThan(0);
  });

  it("applies query defaults like the server", async () => {
    const trends = await apiRequest("trends.get", { ...parent, query: {} });
    expect(trends.points).toHaveLength(30);
  });

  it("remembers mutations within a session", async () => {
    const before = await apiRequest("orders.list", parent);
    const pending = before.orders.find((order) => order.status === "pending");
    if (!pending) throw new Error("Seed data should include a pending order");

    const decided = await apiRequest("orders.decide", {
      params: { orderId: pending.id },
      body: { decision: "approve" },
    });
    expect(decided.status).toBe("placed");
  });

  it("raises a typed error for an unknown parent", async () => {
    const failure = apiRequest("today.get", { params: { parentId: "nobody" } });
    await expect(failure).rejects.toBeInstanceOf(ApiRequestError);
    await expect(failure).rejects.toMatchObject({ code: "NOT_FOUND", status: 404 });
  });
});
