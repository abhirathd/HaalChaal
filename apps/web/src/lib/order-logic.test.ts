import type { Order } from "@haalchaal/contracts";
import { describe, expect, it } from "vitest";
import {
  describeCountdown,
  describeOrderMode,
  secondsUntil,
  shipmentStageOf,
  sortOrders,
} from "./order-logic";

const orderWith = (id: string, status: Order["status"], createdAt: string): Order => ({
  id,
  parentId: "p1",
  items: [{ name: "Metformin", quantity: 2, unit: "strips" }],
  source: "chemist",
  amountPaise: 4250,
  mode: "buffer",
  status,
  bufferUntil: null,
  createdAt,
});

describe("secondsUntil", () => {
  it("rounds up so the last second still shows", () => {
    const now = Date.parse("2026-11-30T10:00:00.000Z");
    expect(secondsUntil("2026-11-30T10:00:05.200Z", now)).toBe(6);
  });

  it("stops at zero once the time has passed", () => {
    const now = Date.parse("2026-11-30T10:00:10Z");
    expect(secondsUntil("2026-11-30T10:00:00Z", now)).toBe(0);
  });
});

describe("describeCountdown", () => {
  it("tells the reader how long they have to cancel", () => {
    expect(describeCountdown(372)).toBe("Goes through in 6 min 12 s unless you cancel");
  });

  it("says the order is being placed at zero", () => {
    expect(describeCountdown(0)).toBe("Placing the order now");
  });
});

describe("describeOrderMode", () => {
  it("names the buffer length", () => {
    expect(describeOrderMode("buffer", 10)).toBe(
      "Orders go through after 10 minutes unless you cancel",
    );
  });

  it("covers the other two modes", () => {
    expect(describeOrderMode("approve_each", 10)).toBe("Orders wait for your approval");
    expect(describeOrderMode("auto", 10)).toBe("Orders within your limit go through straight away");
  });
});

describe("shipmentStageOf", () => {
  it("maps approved, placed and delivered to packed, on the way and delivered", () => {
    expect(shipmentStageOf("approved")).toBe("packed");
    expect(shipmentStageOf("placed")).toBe("on_the_way");
    expect(shipmentStageOf("delivered")).toBe("delivered");
    expect(shipmentStageOf("cancelled")).toBeNull();
  });
});

describe("sortOrders", () => {
  it("separates the pending order, shipments and history", () => {
    const sorted = sortOrders([
      orderWith("a", "delivered", "2026-11-01T00:00:00Z"),
      orderWith("b", "pending", "2026-11-29T00:00:00Z"),
      orderWith("c", "placed", "2026-11-28T00:00:00Z"),
      orderWith("d", "cancelled", "2026-11-20T00:00:00Z"),
    ]);
    expect(sorted.pending?.id).toBe("b");
    expect(sorted.onTheirWay.map((o) => o.id)).toEqual(["c"]);
    expect(sorted.history.map((o) => o.id)).toEqual(["d", "a"]);
  });
});
