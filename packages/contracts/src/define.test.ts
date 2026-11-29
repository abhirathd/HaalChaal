import { describe, expect, it } from "vitest";
import { buildPath } from "./define";
import { endpoints } from "./endpoints";

describe("buildPath", () => {
  it("fills and encodes path params", () => {
    expect(buildPath("/parents/:parentId/today", { parentId: "par 1" })).toBe(
      "/parents/par%201/today",
    );
  });

  it("throws when a param is missing", () => {
    expect(() => buildPath("/alerts/:alertId", {})).toThrow(/alertId/);
  });
});

describe("endpoint registry", () => {
  it("has no two endpoints with the same method and path", () => {
    const keys = Object.values(endpoints).map((e) => `${e.method} ${e.path}`);
    expect(new Set(keys).size).toBe(keys.length);
  });

  it("declares a params schema for every path param", () => {
    for (const [id, endpoint] of Object.entries(endpoints)) {
      const names = [...endpoint.path.matchAll(/:(\w+)/g)].map((match) => match[1]);
      const declared = "params" in endpoint ? Object.keys(endpoint.params.shape) : [];
      expect(declared.sort(), id).toEqual(names.sort());
    }
  });

  it("uses <resource>.<action> ids in camelCase", () => {
    for (const id of Object.keys(endpoints)) {
      expect(id).toMatch(/^[a-z][A-Za-z]*\.[a-z][A-Za-z]*$/);
    }
  });

  it("sends no body with a DELETE", () => {
    for (const [id, endpoint] of Object.entries(endpoints)) {
      if (endpoint.method === "DELETE") expect("body" in endpoint, id).toBe(false);
    }
  });
});
