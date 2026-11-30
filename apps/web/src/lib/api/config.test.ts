import { describe, expect, it } from "vitest";
import { resolveApiBaseUrl } from "./config";

const vercelOrigin = () => "https://haalchaal.example.app";

describe("resolveApiBaseUrl", () => {
  it("uses the local API when nothing is set", () => {
    expect(resolveApiBaseUrl(undefined, vercelOrigin)).toBe("http://localhost:8787/api");
    expect(resolveApiBaseUrl("", vercelOrigin)).toBe("http://localhost:8787/api");
  });

  it("reads a path as the API on the dashboard's own domain", () => {
    expect(resolveApiBaseUrl("/api", vercelOrigin)).toBe("https://haalchaal.example.app/api");
    expect(resolveApiBaseUrl("/api/", vercelOrigin)).toBe("https://haalchaal.example.app/api");
  });

  it("only looks up the page's domain for a path", () => {
    const pageOrigin = () => {
      throw new Error("the page's domain is not needed for a full URL");
    };
    expect(resolveApiBaseUrl("https://api.example.app/api", pageOrigin)).toBe(
      "https://api.example.app/api",
    );
  });

  it("allows plain http only for this computer", () => {
    expect(resolveApiBaseUrl("http://localhost:3000/api/", vercelOrigin)).toBe(
      "http://localhost:3000/api",
    );
    expect(() => resolveApiBaseUrl("http://api.example.app/api", vercelOrigin)).toThrow("https");
  });

  it("rejects a protocol-relative address and text that is not an address", () => {
    expect(() => resolveApiBaseUrl("//api.example.app/api", vercelOrigin)).toThrow("/api");
    expect(() => resolveApiBaseUrl("api", vercelOrigin)).toThrow("/api");
  });
});
