// Helpers for lines made of points: drawing them, and following along them.
export type Point = [number, number];

export const toPath = (points: Point[]) => `M${points.map((p) => p.join(",")).join("L")}`;

// The point a given share (0 to 1) of the way along a stroke.
export const pointAlong = (points: Point[], share: number): Point => {
  const lengths = points.slice(1).map(([x, y], i) => Math.hypot(x - points[i][0], y - points[i][1]));
  let left = share * lengths.reduce((a, b) => a + b, 0);
  for (let i = 0; i < lengths.length; i++) {
    if (left <= lengths[i]) {
      const t = left / lengths[i];
      const [[x1, y1], [x2, y2]] = [points[i], points[i + 1]];
      return [x1 + (x2 - x1) * t, y1 + (y2 - y1) * t];
    }
    left -= lengths[i];
  }
  return points[points.length - 1];
};

// A smooth curve from a to c, bending towards b, as a list of points.
export const curve = (a: Point, b: Point, c: Point): Point[] =>
  Array.from({ length: 41 }, (_, i) => {
    const t = i / 40;
    const mix = (n: 0 | 1) => (1 - t) ** 2 * a[n] + 2 * (1 - t) * t * b[n] + t ** 2 * c[n];
    return [mix(0), mix(1)];
  });
