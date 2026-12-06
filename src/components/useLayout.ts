import { useVideoConfig } from "remotion";

// Tells a component whether it's drawing the 16:9 video or a 9:16 Short,
// and gives a size unit (1% of the short side) so text scales with the frame.
export const useLayout = () => {
  const { width, height } = useVideoConfig();
  return {
    isPortrait: height > width,
    unit: Math.min(width, height) / 100,
  };
};
