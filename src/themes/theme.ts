// Every color, font and motion setting a component uses comes from a theme.
// Each video gets its own theme (videos/<slug>/theme.ts) after /style.
export type Theme = {
  colors: { background: string; text: string; muted: string; accent: string };
  fonts: { heading: string; body: string };
  // enterSeconds: how long things take to animate in.
  // enterEasing: cubic-bezier curve for that animation.
  motion: { enterSeconds: number; enterEasing: [number, number, number, number] };
};

// Neutral placeholder, used until a video has its own style brief.
export const placeholderTheme: Theme = {
  colors: {
    background: "#1c1c1c",
    text: "#f2f2f2",
    muted: "#a0a0a0",
    accent: "#c9a227",
  },
  fonts: {
    heading: "Georgia, 'Times New Roman', serif",
    body: "Arial, Helvetica, sans-serif",
  },
  motion: { enterSeconds: 0.8, enterEasing: [0.16, 1, 0.3, 1] },
};
