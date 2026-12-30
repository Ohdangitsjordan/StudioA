// The three Avro Arrow looks from style-brief.md.
import { loadWebFont } from "../../src/lib/fonts.ts";
import type { Theme } from "../../src/themes/theme.ts";

const GOOGLE = "https://fonts.gstatic.com/s";
loadWebFont("IBM Plex Mono", "400", `${GOOGLE}/ibmplexmono/v23/-F63fjptAgt5VM-kVkqdyU8n1i8q1w.woff2`);
loadWebFont("IBM Plex Mono", "700", `${GOOGLE}/ibmplexmono/v23/-F6qfjptAgt5VM-kVkqdyU8n3pQPwlBFgg.woff2`);
loadWebFont("Libre Franklin", "800", `${GOOGLE}/librefranklin/v20/jizOREVItHgc8qDIbSTKq4XkRg8T88bjFuXOnduhrsKkANDJ.woff2`);

export const draftingTable: Theme = {
  colors: {
    background: "#e9dfc8",
    text: "#33404a",
    muted: "#8fa3a3",
    accent: "#33404a",
    card: "#f8f2e3",
    loss: "#b3261e",
    shadow: "#6d5c3d",
    eraser: "#d98a80",
    eraserSleeve: "#2f4d63",
  },
  fonts: {
    heading: "'Libre Franklin', sans-serif",
    body: "'IBM Plex Mono', monospace",
  },
  motion: {
    enterSeconds: 0.8,
    enterEasing: [0.3, 0, 0.2, 1],
    drawSeconds: 3,
    cameraSeconds: 1.4,
  },
};

// muted is the teal, accent is the mustard.
export const fiftiesPrint: Theme = {
  ...draftingTable,
  colors: {
    ...draftingTable.colors,
    background: "#f1e6cc",
    text: "#17394a",
    muted: "#2f7f86",
    accent: "#d9a441",
    card: "#f8f1de",
    loss: "#b3261e",
    shadow: "#6d5c3d",
  },
  // Overshoots slightly, so paper shapes snap into place.
  motion: { ...draftingTable.motion, enterSeconds: 0.6, enterEasing: [0.3, 1.3, 0.5, 1] },
};

// muted is the dark green, loss a brighter red that shows on black.
export const controlRoom: Theme = {
  ...draftingTable,
  colors: {
    ...draftingTable.colors,
    background: "#07110f",
    text: "#7be0b0",
    muted: "#12382d",
    accent: "#7be0b0",
    card: "#0c2019",
    loss: "#ff6a4d",
    shadow: "#000000",
  },
  motion: { ...draftingTable.motion, enterSeconds: 0.7 },
};
