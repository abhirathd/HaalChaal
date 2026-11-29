import { describe, expect, it } from "vitest";
import { endpoints } from "./endpoints";
import { routes } from "./routes";

describe("routes", () => {
  it("has the same method and path as the registry for every endpoint", () => {
    const fromRegistry = Object.fromEntries(
      Object.entries(endpoints).map(([id, endpoint]) => [
        id,
        { method: endpoint.method, path: endpoint.path },
      ]),
    );
    expect(routes).toEqual(fromRegistry);
  });
});
