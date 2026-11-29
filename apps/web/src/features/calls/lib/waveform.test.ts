import { describe, expect, it } from "vitest";
import { waveformBars } from "./waveform";

describe("waveformBars", () => {
  it("draws the same bars for the same call", () => {
    expect(waveformBars("call-1", 40)).toEqual(waveformBars("call-1", 40));
  });

  it("draws different bars for different calls", () => {
    expect(waveformBars("call-1", 40)).not.toEqual(waveformBars("call-2", 40));
  });

  it("returns the requested count with heights between 0.15 and 1", () => {
    const bars = waveformBars("call-1", 48);
    expect(bars).toHaveLength(48);
    expect(bars.every((height) => height >= 0.15 && height <= 1)).toBe(true);
  });
});
