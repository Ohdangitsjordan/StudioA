import { useId } from "react";
import { z } from "zod";
import { AbsoluteFill, Easing, interpolate, random, useCurrentFrame, useVideoConfig } from "remotion";
import { DETAILS, HALF_PLANE } from "../../videos/avro-arrow/arrow-drawing.ts";
import { draftingTableProps } from "../lib/scenes-schema.ts";
import type { Theme } from "../themes/theme.ts";
import { useLayout } from "./useLayout.ts";

type Props = z.infer<typeof draftingTableProps> & { theme: Theme };
type Point = [number, number];

// The three eraser strokes, in feet on the plane drawing: rear of the right
// wing, front of the wing, then up the body to the nose.
const WIPES: Point[][] = [
  [[4, 77], [2, 72], [28, 68], [3, 63], [25, 60]],
  [[24, 56], [2, 55], [19, 49], [2, 47], [14, 41]],
  [[14, 41], [2, 37], [12, 32], [2, 31], [8, 26], [2, 23], [6, 18], [2, 14], [4, 6], [2, 0]],
];
const toPath = (points: Point[]) => `M${points.map((p) => p.join(",")).join("L")}`;

// The point a given share (0 to 1) of the way along a stroke.
const pointAlong = (points: Point[], share: number): Point => {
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

export const DraftingTable: React.FC<Props> = ({ drawAt, measureAt, card, closeUp, eraseAt, questions, theme }) => {
  const { fps, width, height } = useVideoConfig();
  const { isPortrait } = useLayout();
  const id = useId();
  const now = useCurrentFrame() / fps;
  const { colors, fonts, motion } = theme;

  // 0 before `from`, 1 after `from + seconds`, smooth in between.
  const progress = (from: number, seconds = motion.enterSeconds, easing = Easing.bezier(...motion.enterEasing)) =>
    interpolate(now, [from, from + seconds], [0, 1], {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
      easing,
    });
  // A line that draws itself; use with pathLength={1}.
  const drawn = (share: number) => ({
    pathLength: 1,
    strokeDasharray: "1 1",
    strokeDashoffset: 1 - share,
    opacity: share > 0 ? 1 : 0,
  });

  const plane = isPortrait ? { x: 540, y: 150, scale: 10.4 } : { x: 700, y: 118, scale: 10.6 };
  const cardAt = isPortrait ? { x: 135, y: 1060, scale: 1.5 } : { x: 1180, y: 215, scale: 1.12 };
  const questionAt = isPortrait ? { x: 100, y: 1230, size: 86 } : { x: 1060, y: 480, size: 74 };

  // Camera: a slow push in, then close on the right wing, then back out.
  const zoomedIn = progress(closeUp.from, motion.cameraSeconds) - progress(closeUp.to, motion.cameraSeconds);
  const zoom = 1 + 0.04 * progress(0, closeUp.from, Easing.linear) + 1.05 * zoomedIn;
  const focus = {
    x: width / 2 + (plane.x + 14 * plane.scale - width / 2) * zoomedIn,
    y: height / 2 + (plane.y + 58 * plane.scale - height / 2) * zoomedIn,
  };

  const outline = progress(drawAt, motion.drawSeconds, Easing.inOut(Easing.quad));
  const details = progress(drawAt + motion.drawSeconds * 0.8, motion.drawSeconds * 0.4);
  const measure = progress(measureAt, motion.enterSeconds * 1.5);
  const wipes = WIPES.map((points, i) => ({
    points,
    share: progress(eraseAt[i], motion.enterSeconds, Easing.inOut(Easing.sin)),
  }));

  // The eraser follows the current stroke and glides over to the next one.
  const current = wipes.filter((w) => w.share > 0).length - 1;
  const eraserShown =
    progress(eraseAt[0] - 0.4, 0.3) - progress(eraseAt[2] + motion.enterSeconds, 0.3);
  let eraser = WIPES[0][0];
  if (current >= 0) {
    eraser = pointAlong(wipes[current].points, wipes[current].share);
    if (wipes[current].share === 1 && current < 2) {
      const lift = eraseAt[current] + motion.enterSeconds;
      const glide = progress(lift, Math.max(0.05, eraseAt[current + 1] - lift));
      const next = WIPES[current + 1][0];
      eraser = [eraser[0] + (next[0] - eraser[0]) * glide, eraser[1] + (next[1] - eraser[1]) * glide];
    }
  }

  const cardIn = progress(card.at) - progress(closeUp.from, motion.cameraSeconds);
  const cardAway = (1 - cardIn) * (isPortrait ? height - cardAt.y : width - cardAt.x) * 1.1;

  const onPlane = `translate(${plane.x} ${plane.y}) scale(${plane.scale})`;
  const ref = (name: string) => `${id}-${name}`;
  const url = (name: string) => `url(#${ref(name)})`;

  return (
    <AbsoluteFill style={{ backgroundColor: colors.background }}>
      <svg width={width} height={height}>
        <defs>
          <pattern id={ref("grid")} width="40" height="40" patternUnits="userSpaceOnUse">
            <path d="M40,0H0V40" fill="none" stroke={colors.muted} opacity="0.3" />
          </pattern>
          <filter id={ref("pencil")} filterUnits="userSpaceOnUse" x="0" y="0" width={width} height={height}>
            <feTurbulence type="fractalNoise" baseFrequency="0.045" numOctaves="3" seed="4" />
            <feDisplacementMap in="SourceGraphic" scale="4" />
          </filter>
          <filter id={ref("paper")}>
            <feTurbulence type="fractalNoise" baseFrequency="0.7" numOctaves="3" seed="8" result="noise" />
            <feColorMatrix in="noise" values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 0.5 -0.17" result="grain" />
            <feComposite in="SourceGraphic" in2="grain" operator="in" />
          </filter>
          <filter id={ref("soft")} filterUnits="userSpaceOnUse" x="-40" y="-20" width="80" height="120">
            <feGaussianBlur stdDeviation="0.7" />
          </filter>
          <mask id={ref("kept")} maskUnits="userSpaceOnUse" x="-40" y="-20" width="80" height="120">
            <rect x="-40" y="-20" width="80" height="120" fill="white" />
            <g filter={url("soft")} fill="none" stroke="#262626" strokeWidth="8" strokeLinejoin="round">
              {wipes.map((w, i) => (
                <path key={i} d={toPath(w.points)} {...drawn(w.share)} />
              ))}
            </g>
          </mask>
          {questions.map((q, i) => (
            <clipPath key={i} id={ref(`question${i}`)}>
              <rect x={-20} y={-questionAt.size * 1.2} width={(width - questionAt.x + 20) * progress(q.at, 1.1, Easing.linear)} height={questionAt.size * 1.8} />
            </clipPath>
          ))}
        </defs>

        <g transform={`translate(${width / 2} ${height / 2}) scale(${zoom}) translate(${-focus.x} ${-focus.y})`}>
          <rect x={-width} y={-height} width={width * 3} height={height * 3} fill={url("grid")} />

          <g filter={url("pencil")}>
            <g transform={onPlane} fill="none" stroke={colors.text} strokeLinejoin="round">
              <g mask={url("kept")}>
                <path d={HALF_PLANE} strokeWidth="0.38" {...drawn(outline)} />
                <path d={HALF_PLANE} strokeWidth="0.38" transform="scale(-1 1)" {...drawn(outline)} />
                <path d={DETAILS} strokeWidth="0.2" opacity={details} />
              </g>
              <g strokeWidth="0.2">
                <path d="M-25,80H25M-25,79V81M25,79V81" {...drawn(measure)} />
                <path d="M-33,0V77M-34,0H-32M-34,77H-32" {...drawn(measure)} />
              </g>
              {/* pale smears the eraser leaves behind */}
              <g stroke={colors.card} strokeWidth="5" strokeLinecap="round" opacity="0.4">
                {wipes.map((w, i) => (
                  <path key={i} d={toPath(w.points)} {...drawn(w.share)} />
                ))}
              </g>
            </g>
          </g>

          <g transform={onPlane}>
            <g fontFamily={fonts.body} fontSize="2.2" fill={colors.text} textAnchor="middle" opacity={progress(measureAt + 0.6)}>
              <text x="0" y="83.2">50 FT</text>
              <text transform="translate(-34.2 38) rotate(-90)">77 FT 9 IN</text>
            </g>
            <g fill={colors.eraser}>
              {wipes.flatMap((w, i) =>
                Array.from({ length: 16 }, (_, n) => {
                  const spot = random(`${i}-${n}-spot`);
                  if (w.share <= spot) return null;
                  const [x, y] = pointAlong(w.points, spot);
                  const fall = progress(eraseAt[i] + spot * motion.enterSeconds, 0.5);
                  const dx = (random(`${i}-${n}-x`) - 0.3) * 9 * fall;
                  const dy = (random(`${i}-${n}-y`) - 0.2) * 7 * fall;
                  return (
                    <ellipse
                      key={`${i}-${n}`}
                      rx={0.3 + 0.35 * random(`${i}-${n}-size`)}
                      ry="0.18"
                      transform={`translate(${x + dx} ${y + dy}) rotate(${random(`${i}-${n}-turn`) * 180})`}
                    />
                  );
                }),
              )}
            </g>
            <g opacity={eraserShown} transform={`translate(${eraser[0]} ${eraser[1]}) rotate(-28)`}>
              <rect x="-1.4" y="-2.4" width="15" height="7.2" rx="1" fill={colors.shadow} opacity="0.35" />
              <rect x="-2" y="-3.4" width="15" height="7.2" rx="1" fill={colors.eraser} />
              <rect x="4" y="-3.4" width="9" height="7.2" rx="0.7" fill={colors.eraserSleeve} />
            </g>
          </g>

          <g
            transform={`translate(${cardAt.x + (isPortrait ? 0 : cardAway)} ${cardAt.y + (isPortrait ? cardAway : 0)}) scale(${cardAt.scale}) rotate(${5 - 3.8 * cardIn})`}
            fontFamily={fonts.body}
            fill={colors.text}
          >
            <rect x="8" y="12" width="540" height="520" fill={colors.shadow} opacity="0.25" />
            <rect width="540" height="520" fill={colors.card} />
            <text x="40" y="66" fontSize="30" fontWeight="700">{card.title}</text>
            <path d="M40,95H500M40,285H500" stroke={colors.text} strokeWidth="2" />
            {card.rows.map((row, i) => {
              const top = i === 0 ? 95 : 285;
              const shown = progress(row.at, 0.3);
              return (
                <g key={i}>
                  <text x="40" y={top + 45} fontSize="24" opacity={progress(row.at - 0.8, 0.4)}>{row.label}</text>
                  {"loss" in row ? (
                    <text
                      transform={`translate(500 ${top + 195}) scale(${interpolate(shown, [0, 1], [1.5, 1])})`}
                      opacity={shown}
                      textAnchor="end"
                      fontFamily={fonts.heading}
                      fontWeight="800"
                      fontSize="160"
                      fill={colors.loss}
                    >
                      {row.loss}
                    </text>
                  ) : (
                    <g opacity={shown}>
                      <text x="40" y={top + 82} fontSize="24" fontWeight="700">{row.note}</text>
                      <text x="500" y={top + 155} fontSize="62" fontWeight="700" textAnchor="end">
                        ${Math.round(row.countTo * progress(row.at, 2.2, Easing.out(Easing.cubic))).toLocaleString("en-US")}
                      </text>
                    </g>
                  )}
                </g>
              );
            })}
          </g>

          {questions.map((q, i) => (
            <g key={i} transform={`translate(${questionAt.x} ${questionAt.y + i * questionAt.size * 1.9})`} clipPath={url(`question${i}`)}>
              <text fontFamily={fonts.heading} fontWeight="800" fontSize={questionAt.size} fill={colors.text}>{q.text}</text>
            </g>
          ))}
        </g>

        <rect width={width} height={height} fill={colors.shadow} filter={url("paper")} opacity="0.4" />
      </svg>
    </AbsoluteFill>
  );
};
