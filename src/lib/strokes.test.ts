import { describe, expect, it } from "vitest";
import { curve, pointAlong, toPath, type Point } from "./strokes.ts";

const corner: Point[] = [[0, 0], [10, 0], [10, 30]];

describe("strokes", () => {
  it("follows a stroke by distance, not by number of points", () => {
    expect(pointAlong(corner, 0)).toEqual([0, 0]);
    expect(pointAlong(corner, 0.5)).toEqual([10, 10]);
    expect(pointAlong(corner, 1)).toEqual([10, 30]);
  });
  it("writes an SVG path", () => {
    expect(toPath(corner)).toBe("M0,0L10,0L10,30");
  });
  it("starts and ends a curve on its end points", () => {
    const points = curve([0, 0], [50, 100], [100, 0]);
    expect(points[0]).toEqual([0, 0]);
    expect(points[20]).toEqual([50, 50]);
    expect(points[40]).toEqual([100, 0]);
  });
});
