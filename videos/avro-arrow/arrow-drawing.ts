// Arrow seen from above, in feet: nose at 0,0, tail at y=77, wingtips at x=+-25.
const HALF: [number, number][] = [
  [0, 0], [1, 5], [2.1, 11], [2.7, 18], [4.9, 21], [5.3, 27], [13, 41.5],
  [12.6, 43], [25, 64], [25, 68], [5.2, 64.5], [5, 71], [3.8, 73.5], [0.7, 73.5], [0, 77],
];
// One side only, nose to tail, so both sides can draw themselves at once.
export const HALF_PLANE = `M${HALF.map((p) => p.join(",")).join("L")}`;
const outline = [...HALF, ...HALF.slice(1, -1).reverse().map(([x, y]) => [-x, y])];
export const PLANE = `M${outline.map((p) => p.join(",")).join("L")}Z`;
export const DETAILS = [
  "M-1.3,11L0,8L1.3,11L1.2,18L-1.2,18Z", // cockpit
  "M0,36L0.6,60L0.5,77L-0.5,77L-0.6,60Z", // tail fin
  "M5.3,27L5.2,64.5M-5.3,27L-5.2,64.5", // wing roots
  "M7,62L23.5,65.2M-7,62L-23.5,65.2", // control surfaces
  "M13,41.5L15,66.2M-13,41.5L-15,66.2",
  "M0.7,73.5L0.7,68L4.4,68L4.4,72M-0.7,73.5L-0.7,68L-4.4,68L-4.4,72", // engines
].join("");

// Arrow from the side, in feet: nose at 0,0 pointing left, tail at x=77.
export const SIDE =
  "M0,0L11,-2.4L15,-4.8L20,-5.6L26,-4.6L46,-4.6L62,-17L70,-17L72,-3.8L77,-2L74,1.6L34,3.4L12,2L0,0ZM30,-0.6H70M13,-2.6L24,-3.4M24,1.4L30,-1.6V2.6";
export const GEAR: [number, number][] = [[14, 2], [44, 3]];
