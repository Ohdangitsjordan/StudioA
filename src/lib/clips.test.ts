import { describe, expect, it } from "vitest";
import { sectionClips } from "./clips.ts";

const scene = (id: string, start: number, end: number) => ({ id, start, end });

describe("sectionClips", () => {
  it("makes one clip per section, meeting exactly with no gap or overlap", () => {
    const scenes = [scene("1-price", 0, 2), scene("2-map", 2, 3.5), scene("2-factory", 3.5, 5), scene("3-radar", 5, 6)];
    expect(sectionClips(scenes, 30)).toEqual([
      { section: "1", first: 0, last: 59 },
      { section: "2", first: 60, last: 149 },
      { section: "3", first: 150, last: 179 },
    ]);
  });

  it("keeps any gap between sections, so the clips still line up with the voice", () => {
    expect(sectionClips([scene("1-a", 1, 2), scene("2-b", 3, 4)], 30)).toEqual([
      { section: "1", first: 0, last: 89 },
      { section: "2", first: 90, last: 119 },
    ]);
  });

  it("refuses a section that is split up", () => {
    expect(() => sectionClips([scene("1-a", 0, 1), scene("2-b", 1, 2), scene("1-c", 2, 3)], 30)).toThrow(/section 1.*1-c/i);
  });
});
