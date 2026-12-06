import { describe, expect, it } from "vitest";
import { sceneFrames, secondsToFrames, totalFrames } from "./timing.ts";

describe("secondsToFrames", () => {
  it("converts seconds to the nearest frame", () => {
    expect(secondsToFrames(0, 30)).toBe(0);
    expect(secondsToFrames(4.5, 30)).toBe(135);
    expect(secondsToFrames(1.016, 30)).toBe(30); // 30.48 rounds down
    expect(secondsToFrames(1.02, 30)).toBe(31); // 30.6 rounds up
  });

  it("is not thrown off by floating point noise", () => {
    expect(secondsToFrames(0.1, 30)).toBe(3); // 0.1 * 30 = 3.0000000000000004
  });

  it("rejects negative or non-number times", () => {
    expect(() => secondsToFrames(-1, 30)).toThrow(/negative/);
    expect(() => secondsToFrames(Number.NaN, 30)).toThrow();
  });
});

describe("sceneFrames", () => {
  it("gives the start frame and length of a scene", () => {
    expect(sceneFrames({ start: 2, end: 6.5 }, 30)).toEqual({
      from: 60,
      durationInFrames: 135,
    });
  });

  it("leaves no gap or overlap between back-to-back scenes", () => {
    const a = sceneFrames({ start: 0, end: 1.234 }, 30);
    const b = sceneFrames({ start: 1.234, end: 2.5 }, 30);
    expect(a.from + a.durationInFrames).toBe(b.from);
  });

  it("rejects a scene shorter than one frame", () => {
    expect(() => sceneFrames({ start: 1, end: 1.01 }, 30)).toThrow(
      /shorter than one frame/,
    );
  });
});

describe("totalFrames", () => {
  it("ends the video when the last scene ends", () => {
    const scenes = [
      { start: 0, end: 4 },
      { start: 4, end: 10.5 },
    ];
    expect(totalFrames(scenes, 30)).toBe(315);
  });
});
