import { describe, expect, it } from "vitest";
import { currentFrame, frameDamage, framesSaved } from "@/lib/frames";

describe("film frames", () => {
  it("starts fully damaged and ends fully restored", () => {
    expect(frameDamage(0)).toEqual(Array(8).fill(1));
    expect(frameDamage(1)).toEqual(Array(8).fill(0));
    expect(framesSaved(1)).toBe(8);
    expect(currentFrame(1)).toBeNull();
  });
  it("clears frames from left to right", () => {
    expect(framesSaved(0.3125)).toBe(2);
    expect(currentFrame(0.3125)).toBe(2);
    expect(frameDamage(0.3125)[2]).toBe(0.5);
  });
  it("handles values outside the range", () => {
    expect(framesSaved(4)).toBe(8);
    expect(framesSaved(-1)).toBe(0);
    expect(framesSaved(Number.NaN)).toBe(0);
  });
});
