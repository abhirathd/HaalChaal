import type { Alert } from "@haalchaal/contracts";
import { describe, expect, it } from "vitest";
import { newestFirst, presentSeverity } from "./alert-presentation";

const alertAt = (id: string, createdAt: string): Alert => ({
  id,
  parentId: "p1",
  type: "missed_medicine",
  severity: "high",
  title: "Missed medicine",
  detail: "",
  snippet: null,
  suggestedAction: "",
  status: "open",
  createdAt,
  resolvedAt: null,
});

describe("presentSeverity", () => {
  it("gives every severity its own word", () => {
    const words = (["urgent", "high", "normal"] as const).map((s) => presentSeverity(s).word);
    expect(new Set(words).size).toBe(3);
  });
});

describe("newestFirst", () => {
  it("puts the latest alert on top without mutating the input", () => {
    const input = [alertAt("old", "2026-11-28T08:00:00Z"), alertAt("new", "2026-11-29T08:00:00Z")];
    expect(newestFirst(input).map((a) => a.id)).toEqual(["new", "old"]);
    expect(input[0]?.id).toBe("old");
  });
});
