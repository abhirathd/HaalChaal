import { SUNITA_ID } from "@haalchaal/contracts/fixtures";
import { beforeEach, describe, expect, it } from "vitest";
import { apiRequest } from "@/lib/api/client";
import { setupMockServer, signInAsDemo } from "./test-server";

setupMockServer();
beforeEach(signInAsDemo);

const parent = { params: { parentId: SUNITA_ID } };

describe("mock writes change the next read", () => {
  it("approving an order places it, and a second decision conflicts", async () => {
    const { orders } = await apiRequest("orders.list", parent);
    const pending = orders.find((order) => order.status === "pending");
    if (!pending) throw new Error("Seed data should include a pending order");

    const decide = { params: { orderId: pending.id }, body: { decision: "approve" as const } };
    expect((await apiRequest("orders.decide", decide)).status).toBe("placed");
    await expect(apiRequest("orders.decide", decide)).rejects.toMatchObject({ code: "CONFLICT" });
  });

  it("resolving an alert lowers Today's open alert count", async () => {
    const before = await apiRequest("today.get", parent);
    const [open] = await apiRequest("alerts.list", { ...parent, query: { status: "open" } });
    if (!open) throw new Error("Seed data should include an open alert");

    await apiRequest("alerts.resolve", {
      params: { alertId: open.id },
      body: { status: "resolved" },
    });
    const after = await apiRequest("today.get", parent);
    expect(after.openAlertCount).toBe(before.openAlertCount - 1);
  });

  it("adds, edits and removes a medicine, and Today follows", async () => {
    const body = {
      name: "Vitamin D3",
      dose: "1 sachet",
      times: ["10:00"],
      stockUnits: 4,
      critical: false,
      chemist: null,
    };
    const created = await apiRequest("medicines.create", { ...parent, body });
    const updated = await apiRequest("medicines.update", {
      params: { medicineId: created.id },
      body: { stockUnits: 8 },
    });
    expect(updated.stockUnits).toBe(8);
    expect((await apiRequest("today.get", parent)).medicines).toHaveLength(4);

    await apiRequest("medicines.delete", { params: { medicineId: created.id } });
    const remaining = await apiRequest("medicines.list", parent);
    expect(remaining.map((medicine) => medicine.id)).not.toContain(created.id);
  });

  it("adds and removes a topic", async () => {
    const topic = await apiRequest("topics.create", { ...parent, body: { text: "Her school" } });
    expect((await apiRequest("topics.list", parent)).map((t) => t.text)).toContain("Her school");

    await apiRequest("topics.delete", { params: { topicId: topic.id } });
    expect((await apiRequest("topics.list", parent)).map((t) => t.id)).not.toContain(topic.id);
  });

  it("confirms, corrects and deletes a learned fact", async () => {
    const facts = await apiRequest("facts.list", parent);
    const unconfirmed = facts.find((fact) => !fact.confirmed);
    if (!unconfirmed) throw new Error("Seed data should include an unconfirmed fact");

    const params = { factId: unconfirmed.id };
    const fixed = await apiRequest("facts.update", {
      params,
      body: { confirmed: true, value: "Right knee, not left" },
    });
    expect(fixed).toMatchObject({ confirmed: true, value: "Right knee, not left" });

    await apiRequest("facts.delete", { params });
    expect(await apiRequest("facts.list", parent)).toHaveLength(facts.length - 1);
  });

  it("uses the new weekly limit on the Orders page", async () => {
    const settings = await apiRequest("orderSettings.get", parent);
    const { parentId: _parentId, ...body } = settings;
    await apiRequest("orderSettings.update", {
      ...parent,
      body: { ...body, weeklyLimitPaise: 350_000 },
    });
    const { weeklySpend } = await apiRequest("orders.list", parent);
    expect(weeklySpend.limitPaise).toBe(350_000);
  });

  it("hides transcripts and alert snippets when the admin turns them off", async () => {
    await apiRequest("parents.update", { ...parent, body: { transcriptsVisible: false } });
    expect((await apiRequest("parents.get", parent)).transcriptsVisible).toBe(false);

    const [call] = await apiRequest("calls.list", parent);
    if (!call) throw new Error("Seed data should include a call");
    expect((await apiRequest("calls.get", { params: { callId: call.id } })).transcript).toBeNull();

    const alerts = await apiRequest("alerts.list", { ...parent, query: { status: "all" } });
    expect(alerts.every((alert) => alert.snippet === null)).toBe(true);
  });

  it("logs a queued call when Call now is pressed", async () => {
    const { callId } = await apiRequest("calls.start", parent);
    const [newest] = await apiRequest("calls.list", parent);
    expect(newest).toMatchObject({ id: callId, status: "queued" });
  });
});
