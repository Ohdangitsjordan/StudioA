import { z } from "zod";
import {
  AbsoluteFill,
  Easing,
  interpolate,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import { titleCardProps } from "../lib/scenes-schema.ts";
import type { Theme } from "../themes/theme.ts";
import { useLayout } from "./useLayout.ts";

type Props = z.infer<typeof titleCardProps> & { theme: Theme };

export const TitleCard: React.FC<Props> = ({ title, subtitle, theme }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const { isPortrait, unit } = useLayout();
  const enter = interpolate(frame, [0, theme.motion.enterSeconds * fps], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.bezier(...theme.motion.enterEasing),
  });

  return (
    <AbsoluteFill
      style={{
        backgroundColor: theme.colors.background,
        justifyContent: "center",
        alignItems: "center",
        padding: unit * 8,
        textAlign: "center",
      }}
    >
      <div
        style={{
          fontFamily: theme.fonts.heading,
          color: theme.colors.text,
          fontSize: unit * (isPortrait ? 11 : 9),
          lineHeight: 1.1,
          opacity: enter,
          translate: `0 ${(1 - enter) * unit * 3}px`,
        }}
      >
        {title}
      </div>
      <div
        style={{
          width: unit * 12 * enter,
          height: unit * 0.6,
          margin: `${unit * 3}px 0`,
          backgroundColor: theme.colors.accent,
        }}
      />
      {subtitle ? (
        <div
          style={{
            fontFamily: theme.fonts.body,
            color: theme.colors.muted,
            fontSize: unit * (isPortrait ? 5 : 4),
            letterSpacing: "0.08em",
            textTransform: "uppercase",
            opacity: enter,
          }}
        >
          {subtitle}
        </div>
      ) : null}
    </AbsoluteFill>
  );
};
