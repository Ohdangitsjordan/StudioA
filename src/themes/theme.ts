// Every color, font and motion setting a component uses comes from a theme.
// Each video gets its own theme (videos/<slug>/theme.ts) after /style.
export type Theme = {
  colors: {
    background: string;
    text: string;
    muted: string;
    accent: string;
    card: string;
    loss: string; // red, only ever for something lost
    shadow: string;
    eraser: string;
    eraserSleeve: string;
  };
  fonts: { heading: string; body: string };
  // enterSeconds: how long things take to animate in.
  // enterEasing: cubic-bezier curve for that animation.
  // drawSeconds: how long a pencil drawing takes. cameraSeconds: one camera move.
  motion: {
    enterSeconds: number;
    enterEasing: [number, number, number, number];
    drawSeconds: number;
    cameraSeconds: number;
  };
};

// Neutral placeholder, used until a video has its own style brief.
export const placeholderTheme: Theme = {
  colors: {
    background: "#1c1c1c",
    text: "#f2f2f2",
    muted: "#a0a0a0",
    accent: "#c9a227",
    card: "#2a2a2a",
    loss: "#d0453b",
    shadow: "#000000",
    eraser: "#d98a80",
    eraserSleeve: "#44617a",
  },
  fonts: {
    heading: "Georgia, 'Times New Roman', serif",
    body: "Arial, Helvetica, sans-serif",
  },
  motion: {
    enterSeconds: 0.8,
    enterEasing: [0.16, 1, 0.3, 1],
    drawSeconds: 3,
    cameraSeconds: 1.4,
  },
};
