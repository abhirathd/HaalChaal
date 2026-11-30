import { endpointIds, endpoints } from "@haalchaal/contracts";
import { DEMO_ADMIN, SUNITA_ID } from "@haalchaal/contracts/fixtures";
import { describe, expect, it } from "vitest";
import { apiRequest, ApiRequestError } from "@/lib/api/client";
import { saveSessionToken } from "@/lib/session";
import { seedDatabase } from "./db/seed";
import { createMockResolvers } from "./resolvers";
import { signInAsDemo, setupMockServer } from "./test-server";

setupMockServer();

const parent = { params: { parentId: SUNITA_ID } };

const wizardBody = {
  name: "Vasant Joshi",
  addressAs: "Baba",
  phone: "+91 98200 22222",
  city: "Thane",
  primaryLanguage: "mr" as const,
  dementiaFlag: false,
  callTimes: ["09:00"],
  persona: { name: "Maya", gender: "female" as const, tone: "calm" as const },
  admin: { relation: "son", city: "San Francisco" },
  medicines: [
    {
      name: "Telmisartan",
      dose: "40 mg",
      times: ["09:00"],
      stockUnits: 30,
      critical: true,
      chemist: null,
    },
  ],
};

describe("mock API through the typed client", () => {
  it("has a mock for every endpoint", () => {
    const resolvers = createMockResolvers(seedDatabase(new Date()));
    expect(Object.keys(resolvers).sort()).toEqual([...endpointIds].sort());
  });

  it("returns data that matches the contract", async () => {
    await signInAsDemo();
    const today = await apiRequest("today.get", parent);
    expect(endpoints["today.get"].response.safeParse(today).success).toBe(true);
    expect(today.medicines).toHaveLength(3);
  });

  it("applies query defaults like the server", async () => {
    await signInAsDemo();
    const trends = await apiRequest("trends.get", { ...parent, query: {} });
    expect(trends.points).toHaveLength(30);
  });

  it("raises a typed error for an unknown parent", async () => {
    await signInAsDemo();
    const failure = apiRequest("today.get", { params: { parentId: "nobody" } });
    await expect(failure).rejects.toBeInstanceOf(ApiRequestError);
    await expect(failure).rejects.toMatchObject({ code: "NOT_FOUND", status: 404 });
  });
});

describe("mock auth", () => {
  it("signs in the demo account and lists Sunita", async () => {
    const session = await signInAsDemo();
    expect(session.admin).toEqual(DEMO_ADMIN);
    expect(await apiRequest("auth.me")).toEqual(DEMO_ADMIN);
    expect((await apiRequest("parents.list")).map((p) => p.id)).toEqual([SUNITA_ID]);
  });

  it("signs up a new admin who has no parents yet", async () => {
    const body = { name: "Priya", email: "priya@example.com", password: "long-enough" };
    const session = await apiRequest("auth.signUp", { body });
    saveSessionToken(session.token);
    expect((await apiRequest("auth.me")).email).toBe("priya@example.com");
    expect(await apiRequest("parents.list")).toEqual([]);
  });

  it("refuses a second account with the same email", async () => {
    const body = { name: "Rohan", email: DEMO_ADMIN.email, password: "long-enough" };
    await expect(apiRequest("auth.signUp", { body })).rejects.toMatchObject({ code: "CONFLICT" });
  });

  it("refuses a wrong password", async () => {
    const body = { email: DEMO_ADMIN.email, password: "wrong-password" };
    await expect(apiRequest("auth.signIn", { body })).rejects.toMatchObject({
      code: "UNAUTHORIZED",
    });
  });

  it("answers 401 when nobody is signed in", async () => {
    await expect(apiRequest("auth.me")).rejects.toMatchObject({ status: 401 });
    await expect(apiRequest("parents.list")).rejects.toMatchObject({ status: 401 });
  });
});

describe("a parent added by the wizard", () => {
  it("starts with empty data so empty states can be shown", async () => {
    await signInAsDemo();
    const created = await apiRequest("parents.create", { body: wizardBody });
    const request = { params: { parentId: created.id } };

    expect(created).toMatchObject({ status: "onboarding", admin: { name: DEMO_ADMIN.name } });
    expect((await apiRequest("parents.list")).map((p) => p.id)).toContain(created.id);

    const today = await apiRequest("today.get", request);
    expect(today.call.status).toBe("scheduled");
    expect(today.mood.score).toBeNull();
    expect(today.meals).toEqual([]);
    expect(today.medicines.map((dose) => dose.name)).toEqual(["Telmisartan"]);

    expect((await apiRequest("trends.get", { ...request, query: {} })).points).toEqual([]);
    expect(await apiRequest("alerts.list", { ...request, query: {} })).toEqual([]);
    expect(await apiRequest("calls.list", request)).toEqual([]);
    expect(await apiRequest("stories.list", request)).toEqual([]);
    expect(await apiRequest("topics.list", request)).toEqual([]);
    expect(await apiRequest("facts.list", request)).toEqual([]);
    expect((await apiRequest("orders.list", request)).orders).toEqual([]);
    expect(await apiRequest("medicines.list", request)).toHaveLength(1);
  });
});

describe("mock ownership", () => {
  it("answers 401 for a parent route when nobody is signed in", async () => {
    await expect(apiRequest("today.get", parent)).rejects.toMatchObject({ status: 401 });
  });

  it("hides another account's parent and its items behind 404", async () => {
    await signInAsDemo();
    const { id: medicineId } = (await apiRequest("medicines.list", parent))[0] ?? { id: "" };

    const body = { name: "Priya", email: "priya@example.com", password: "long-enough" };
    saveSessionToken((await apiRequest("auth.signUp", { body })).token);

    await expect(apiRequest("today.get", parent)).rejects.toMatchObject({ status: 404 });
    await expect(apiRequest("parents.get", parent)).rejects.toMatchObject({ status: 404 });
    await expect(apiRequest("medicines.delete", { params: { medicineId } })).rejects.toMatchObject({
      code: "NOT_FOUND",
      status: 404,
    });
  });
});
