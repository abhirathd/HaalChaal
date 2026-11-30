import { endpoints } from "@haalchaal/contracts";
import { DEMO_ADMIN, SUNITA_ID } from "@haalchaal/contracts/fixtures";
import { describe, expect, it } from "vitest";
import { createMockResolvers } from "../resolvers";
import { tokenFor } from "./database";
import { seedDatabase } from "./seed";

const start = new Date("2026-11-29T09:00:00Z");
const at = (seconds: number) => ({
  token: tokenFor(DEMO_ADMIN),
  now: new Date(start.getTime() + seconds * 1000),
});
const parent = { params: { parentId: SUNITA_ID } };

describe("a call started with Call now", () => {
  it("rings, grows its transcript, completes and updates Today", () => {
    const resolvers = createMockResolvers(seedDatabase(start));
    const { callId } = resolvers["calls.start"](parent, at(0));
    const call = { params: { callId } };

    expect(resolvers["calls.get"](call, at(1)).status).toBe("queued");
    expect(resolvers["calls.get"](call, at(4)).status).toBe("ringing");
    expect(resolvers["calls.get"](call, at(4)).transcript).toEqual([]);

    const talking = resolvers["calls.get"](call, at(15));
    expect(talking.status).toBe("in_progress");
    expect(talking.transcript?.length).toBe(3);
    expect(resolvers["today.get"](parent, at(15)).call.status).toBe("in_progress");

    const finished = resolvers["calls.get"](call, at(40));
    expect(finished.status).toBe("completed");
    expect(endpoints["calls.get"].response.safeParse(finished).success).toBe(true);

    const today = resolvers["today.get"](parent, at(40));
    expect(today.call.status).toBe("done");
    expect(today.medicines.every((dose) => dose.status !== "pending")).toBe(true);
    expect(endpoints["today.get"].response.safeParse(today).success).toBe(true);
  });

  it("refuses a second call while one is going", () => {
    const resolvers = createMockResolvers(seedDatabase(start));
    resolvers["calls.start"](parent, at(0));
    expect(() => resolvers["calls.start"](parent, at(10))).toThrow(/already in progress/);
    expect(() => resolvers["calls.start"](parent, at(60))).not.toThrow();
  });
});
