import { describe, expect, it } from "vitest";
import { ApiRequestError } from "./client";
import { describeApiError } from "./error-message";

// Tests run against the default local API address, so these are the developer-machine messages.
describe("describeApiError on a developer's machine", () => {
  it("blames the local server, not the internet, when a request cannot reach it", () => {
    const error = new ApiRequestError("calls.start", 0, null, null);

    expect(describeApiError(error)).toContain("pnpm dev");
    expect(describeApiError(error)).not.toContain("internet");
  });

  it("passes on the server's own sentence for a refused call", () => {
    const error = new ApiRequestError(
      "calls.start",
      409,
      {
        error: {
          code: "CONFLICT",
          message: "HollrAI is at its call or request limit. Wait a minute and try again.",
        },
      },
      null,
    );

    expect(describeApiError(error)).toBe(
      "HollrAI is at its call or request limit. Wait a minute and try again.",
    );
  });

  it("shows what the server says went wrong, so the setting to fix is not hidden", () => {
    const error = new ApiRequestError(
      "calls.start",
      500,
      {
        error: {
          code: "INTERNAL",
          message: "HollrAI rejected the API key. Check HOLLR_API_KEY.",
        },
      },
      null,
    );

    expect(describeApiError(error)).toBe("HollrAI rejected the API key. Check HOLLR_API_KEY.");
  });
});
