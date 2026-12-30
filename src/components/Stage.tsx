import { createContext, useContext, useId, type ReactNode } from "react";
import { AbsoluteFill, Easing, interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import type { Theme } from "../themes/theme.ts";

// Time and movement helpers shared by the scenes drawn for one shot.
export const useMotion = (theme: Theme) => {
  const { fps, width, height } = useVideoConfig();
  const now = useCurrentFrame() / fps;
  const { motion } = theme;
  return {
    now,
    width,
    height,
    isPortrait: height > width,
    // 0 before `from`, 1 after `from + seconds`, smooth in between.
    progress: (from: number, seconds = motion.enterSeconds, easing = Easing.bezier(...motion.enterEasing)) =>
      interpolate(now, [from, from + seconds], [0, 1], {
        extrapolateLeft: "clamp",
        extrapolateRight: "clamp",
        easing,
      }),
  };
};

export const steady = Easing.linear;
export const mix = (from: number, to: number, share: number) => from + (to - from) * share;

// Props for a line that draws itself, 0 to 1.
export const drawn = (share: number) => ({
  pathLength: 1,
  strokeDasharray: "1 1",
  strokeDashoffset: 1 - share,
  opacity: share > 0 ? 1 : 0,
});

// Names inside an SVG must be unique on the page, so each stage adds its own id.
const StageId = createContext("");
export const useUrl = () => {
  const id = useContext(StageId);
  return { url: (name: string) => `url(#${id}-${name})`, ref: (name: string) => `${id}-${name}` };
};

type Look = "drafting" | "print" | "radar";

const Paper: React.FC<{ look: Look; theme: Theme }> = ({ look, theme }) => {
  const { width, height } = useVideoConfig();
  const { ref } = useUrl();
  const { colors } = theme;
  return (
    <defs>
      <pattern id={ref("grid")} width="40" height="40" patternUnits="userSpaceOnUse">
        <path d="M40,0H0V40" fill="none" stroke={colors.muted} opacity="0.3" />
      </pattern>
      <pattern id={ref("dots")} width="14" height="14" patternUnits="userSpaceOnUse" patternTransform="rotate(35)">
        <circle cx="7" cy="7" r="3.4" fill={colors.text} />
      </pattern>
      <filter id={ref("pencil")} filterUnits="userSpaceOnUse" x={-width} y={-height} width={width * 3} height={height * 3}>
        <feTurbulence type="fractalNoise" baseFrequency="0.045" numOctaves="3" seed="4" />
        <feDisplacementMap in="SourceGraphic" scale="4" />
      </filter>
      <filter id={ref("glow")} filterUnits="userSpaceOnUse" x={-width} y={-height} width={width * 3} height={height * 3}>
        <feGaussianBlur stdDeviation="5" result="b" />
        <feMerge>
          <feMergeNode in="b" />
          <feMergeNode in="SourceGraphic" />
        </feMerge>
      </filter>
      <filter id={ref("grain")}>
        <feTurbulence type="fractalNoise" baseFrequency={look === "print" ? 0.9 : 0.7} numOctaves="3" seed="8" result="noise" />
        <feColorMatrix in="noise" values={`0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 ${look === "print" ? "1.6 -0.8" : "0.5 -0.17"}`} result="grain" />
        <feComposite in="SourceGraphic" in2="grain" operator="in" />
      </filter>
    </defs>
  );
};

// The background every scene of one look sits on.
export const Stage: React.FC<{ look: Look; theme: Theme; background?: string; children: ReactNode }> = ({
  look,
  theme,
  background,
  children,
}) => {
  const { width, height } = useVideoConfig();
  const id = useId();
  const { colors, fonts } = theme;
  return (
    <StageId.Provider value={id}>
      <AbsoluteFill style={{ backgroundColor: background ?? colors.background }}>
        <svg width={width} height={height} fontFamily={fonts.body} fill={colors.text}>
          <Paper look={look} theme={theme} />
          {look === "drafting" ? <rect width={width} height={height} fill={`url(#${id}-grid)`} /> : null}
          {children}
          {look === "drafting" ? (
            <rect width={width} height={height} fill={colors.shadow} filter={`url(#${id}-grain)`} opacity="0.4" />
          ) : null}
          {look === "print" ? (
            <rect width={width} height={height} fill={colors.card} filter={`url(#${id}-grain)`} opacity="0.55" />
          ) : null}
        </svg>
      </AbsoluteFill>
    </StageId.Provider>
  );
};

// Big headline lettering.
export const Headline: React.FC<React.SVGProps<SVGTextElement> & { theme: Theme }> = ({ theme, ...props }) => (
  <text fontFamily={theme.fonts.heading} fontWeight="800" {...props} />
);
