import { createSunitaFixtures } from "@haalchaal/contracts/fixtures";
import { describe, expect, it } from "vitest";
import { mapConversation, mapStatus, parseTurns } from "./map-conversation";

const now = new Date("2026-11-30T03:00:00Z");
const parent = createSunitaFixtures(now).parent;

describe("mapStatus", () => {
  const base = { durationSeconds: 0, ageSeconds: 30, maxLiveSeconds: 720 };

  it.each([
    ["completed", "completed"],
    ["in-progress", "in_progress"],
    ["IN_PROGRESS", "in_progress"],
    ["ringing", "ringing"],
    ["no-answer", "no_answer"],
    ["busy", "no_answer"],
    ["failed", "dropped"],
    ["initiated", "queued"],
  ])("reads %s as %s", (rawStatus, expected) => {
    expect(mapStatus({ ...base, rawStatus })).toBe(expected);
  });

  it("treats a word it does not know as unfinished while the call is young and has no length", () => {
    expect(mapStatus({ ...base, rawStatus: "wibble" })).toBe("in_progress");
    expect(mapStatus({ ...base, rawStatus: null })).toBe("in_progress");
  });

  it("treats a word it does not know as finished once HollrAI has recorded a length", () => {
    expect(mapStatus({ ...base, rawStatus: "wibble", durationSeconds: 40 })).toBe("completed");
  });

  it("ends a call that still looks live after the longest call time", () => {
    const overdue = { ...base, ageSeconds: 721, rawStatus: "in-progress" };
    expect(mapStatus({ ...overdue, durationSeconds: 95 })).toBe("completed");
    expect(mapStatus({ ...overdue, durationSeconds: 0 })).toBe("no_answer");
  });
});

describe("parseTurns", () => {
  const start = Date.parse("2026-11-30T02:30:00Z");

  it("reads roles, text and language, and drops turns with no text", () => {
    const turns = parseTurns(
      [
        { role: "assistant", content: "Namaste Aai", language: "hi" },
        { role: "user", text: "Haan, theek hoon" },
        { role: "user", text: "   " },
        "not a message",
      ],
      start,
      "mr",
    );

    expect(turns).toEqual([
      { speaker: "assistant", text: "Namaste Aai", language: "hi", offsetSeconds: 0 },
      { speaker: "parent", text: "Haan, theek hoon", language: "mr", offsetSeconds: 0 },
    ]);
  });

  it("starts with the helper and alternates when no role is given", () => {
    const turns = parseTurns([{ text: "one" }, { text: "two" }, { text: "three" }], start, "mr");
    expect(turns.map((turn) => turn.speaker)).toEqual(["assistant", "parent", "assistant"]);
  });

  it("measures an ISO timestamp from the start of the call", () => {
    const [turn] = parseTurns(
      [{ role: "user", text: "Haan", timestamp: "2026-11-30T02:30:42Z" }],
      start,
      "mr",
    );
    expect(turn?.offsetSeconds).toBe(42);
  });
});

describe("mapConversation", () => {
  const conversation = {
    id: "c1",
    status: "completed",
    duration: 95,
    aiSummary: "Aai took her tablets. She sounded tired. Maya will call again tonight.",
    recordingUrl: "not a url",
    createdAt: "2026-11-30T02:30:00Z",
    messages: [{ role: "assistant", content: "Namaste Aai" }],
  };

  it("builds the call the dashboard shows, in India time", () => {
    const call = mapConversation(conversation, {
      callId: "cal_c1",
      type: "daily_checkin",
      parent,
      now,
    });

    expect(call).toMatchObject({
      id: "cal_c1",
      parentId: parent.id,
      status: "completed",
      startedAt: "2026-11-30T08:00:00+05:30",
      endedAt: "2026-11-30T08:01:35+05:30",
      durationSeconds: 95,
      summary: "Aai took her tablets.",
      longSummary: conversation.aiSummary,
      recordingUrl: null,
      languages: ["mr"],
    });
  });

  it("marks an inbound conversation as an inbound call", () => {
    const call = mapConversation(
      { ...conversation, direction: "inbound" },
      { callId: "cal_c1", type: "daily_checkin", parent, now },
    );
    expect(call).toMatchObject({ direction: "inbound", type: "inbound" });
  });
});
