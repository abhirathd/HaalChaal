import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { createHollrClient } from "./client";

const config = { apiKey: "test-key", campaignId: "camp-1", baseUrl: "https://hollr.test" };

const jsonResponse = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), { status, headers: { "Content-Type": "application/json" } });

const fetchReturning = (body: unknown, status = 200) =>
  vi.fn<typeof fetch>(async () => jsonResponse(body, status));

interface ConsoleSpy {
  mock: { calls: readonly (readonly unknown[])[] };
}

/** Everything the client wrote to the terminal, as one string per line. */
const written = (spy: ConsoleSpy) => spy.mock.calls.map((args) => args.map(String).join(" "));

let info: ConsoleSpy;
let error: ConsoleSpy;
beforeEach(() => {
  info = vi.spyOn(console, "info").mockImplementation(() => undefined);
  error = vi.spyOn(console, "error").mockImplementation(() => undefined);
});
afterEach(() => vi.restoreAllMocks());

describe("HollrAI client", () => {
  it("starts a call with the campaign, the number, the metadata and the key header, ignoring calling hours", async () => {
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
      ignore_calling_hours: true,
    });
  });

  it("does not ask to ignore calling hours when only reading conversations", async () => {
    const fetchImpl = fetchReturning({ status: "success", data: [] });
    const client = createHollrClient({ ...config, fetchImpl });

    await client.listConversations();

    const [, init] = fetchImpl.mock.calls[0] ?? [];
    expect(JSON.parse(String(init?.body))).toEqual({ campaignId: "camp-1" });
  });

  it("logs the call it asks for and what HollrAI answered, without the whole number or the key", async () => {
    const client = createHollrClient({
      ...config,
      fetchImpl: fetchReturning({ callSid: "CA123" }),
    });

    await client.makeCall({ to: "+919820007658", metadata: {} });

    const lines = written(info);
    expect(lines.some((line) => line.includes("***7658"))).toBe(true);
    expect(lines.some((line) => line.includes("CA123"))).toBe(true);
    expect(lines.join(" ")).not.toContain("919820007658");
    expect(lines.join(" ")).not.toContain("test-key");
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

  it("logs what HollrAI really said when it refuses, which the dashboard does not show", async () => {
    const fetchImpl = fetchReturning({ message: "Campaign is paused" }, 403);
    const client = createHollrClient({ ...config, fetchImpl });

    await expect(client.makeCall({ to: "+919820007658", metadata: {} })).rejects.toBeDefined();

    expect(written(error).join(" ")).toContain("403");
    expect(written(error).join(" ")).toContain("Campaign is paused");
  });

  it("reports an unreachable HollrAI as a server error and logs the cause", async () => {
    const fetchImpl = vi.fn<typeof fetch>(async () => {
      throw new TypeError("fetch failed");
    });
    const client = createHollrClient({ ...config, fetchImpl });

    await expect(client.listConversations()).rejects.toMatchObject({
      code: "INTERNAL",
      message: expect.stringContaining("Could not reach HollrAI"),
    });
    expect(written(error).join(" ")).toContain("fetch failed");
  });
});
