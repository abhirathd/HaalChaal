import { describe, expect, it, vi } from "vitest";
import { createHollrClient } from "./client";

const config = { apiKey: "test-key", campaignId: "camp-1", baseUrl: "https://hollr.test" };

const jsonResponse = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), { status, headers: { "Content-Type": "application/json" } });

const fetchReturning = (body: unknown, status = 200) =>
  vi.fn<typeof fetch>(async () => jsonResponse(body, status));

describe("HollrAI client", () => {
  it("starts a call with the campaign, the number and the key header", async () => {
    const fetchImpl = fetchReturning({ status: "success" });
    const client = createHollrClient({ ...config, fetchImpl });

    await client.makeCall({ to: "+919820000000", metadata: { parentId: "par_sunita" } });

    const [url, init] = fetchImpl.mock.calls[0] ?? [];
    expect(url).toBe("https://hollr.test/v1/call/make-call");
    expect(init?.method).toBe("POST");
    expect(init?.headers).toMatchObject({ "hollr-api-key": "test-key" });
    expect(JSON.parse(String(init?.body))).toEqual({
      campaign_id: "camp-1",
      to: "+919820000000",
      metadata: { parentId: "par_sunita" },
    });
  });

  it("lists the campaign's conversations and skips a malformed record", async () => {
    const fetchImpl = fetchReturning({
      status: "success",
      data: [{ id: "c1", status: "completed" }, { nope: true }],
    });
    const client = createHollrClient({ ...config, fetchImpl });

    const conversations = await client.listConversations();

    expect(conversations).toEqual([{ id: "c1", status: "completed" }]);
    const [url, init] = fetchImpl.mock.calls[0] ?? [];
    expect(String(url)).toContain("/v1/conversation/conversations/campaign");
    expect(JSON.parse(String(init?.body))).toEqual({ campaignId: "camp-1" });
  });

  it.each([
    [401, "INTERNAL", "API key"],
    [404, "INTERNAL", "campaign"],
    [429, "CONFLICT", "limit"],
    [400, "BAD_REQUEST", "bad number"],
  ])("turns a %i answer into a %s error that says what to do", async (status, code, words) => {
    const fetchImpl = fetchReturning({ message: "bad number" }, status);
    const client = createHollrClient({ ...config, fetchImpl });

    await expect(client.makeCall({ to: "+91", metadata: {} })).rejects.toMatchObject({
      code,
      message: expect.stringContaining(words),
    });
  });

  it("reports an unreachable HollrAI as a server error", async () => {
    const fetchImpl = vi.fn<typeof fetch>(async () => {
      throw new TypeError("fetch failed");
    });
    const client = createHollrClient({ ...config, fetchImpl });

    await expect(client.listConversations()).rejects.toMatchObject({
      code: "INTERNAL",
      message: expect.stringContaining("Could not reach HollrAI"),
    });
  });
});
