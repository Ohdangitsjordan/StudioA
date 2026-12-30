import { AbsoluteFill, Easing, interpolate, Sequence, useCurrentFrame, useVideoConfig } from "remotion";
import type { Scene, ScenesFile } from "../lib/scenes-schema.ts";
import { sceneFrames } from "../lib/timing.ts";
import type { Theme } from "../themes/theme.ts";
import { DraftingTable } from "./DraftingTable.tsx";
import { Balance, CutUp, FinalBill, HiddenDrawing, Memo, OrderForm, PriceRise, Saucer, Signatures, SourceCard } from "./DeskScenes.tsx";
import { Calendar, Cancelled, Factory, JobsLost, MissileArc, PolarMap, SameDay } from "./PrintScenes.tsx";
import { Engine, FirstFlight, MoonPath, RadarPlane, RadarSwap, SpeedDial } from "./RadarScenes.tsx";
import { TitleCard } from "./TitleCard.tsx";

// One theme for each look in the video's style brief.
export type Themes = { draftingTable: Theme; fiftiesPrint: Theme; controlRoom: Theme };
export type SceneVideoProps = { scenesFile: ScenesFile; themes: Themes };

const renderScene = (scene: Scene, themes: Themes) => {
  switch (scene.component) {
    case "TitleCard":
      return <TitleCard {...scene.props} theme={themes.draftingTable} />;
    case "DraftingTable":
      return <DraftingTable {...scene.props} theme={themes.draftingTable} />;
    case "PolarMap":
      return <PolarMap {...scene.props} theme={themes.fiftiesPrint} />;
    case "Factory":
      return <Factory {...scene.props} theme={themes.fiftiesPrint} />;
    case "SameDay":
      return <SameDay {...scene.props} theme={themes.fiftiesPrint} />;
    case "MissileArc":
      return <MissileArc {...scene.props} theme={themes.fiftiesPrint} />;
    case "Calendar":
      return <Calendar {...scene.props} theme={themes.fiftiesPrint} />;
    case "Cancelled":
      return <Cancelled {...scene.props} theme={themes.fiftiesPrint} />;
    case "JobsLost":
      return <JobsLost {...scene.props} theme={themes.fiftiesPrint} />;
    case "RadarPlane":
      return <RadarPlane {...scene.props} theme={themes.controlRoom} />;
    case "FirstFlight":
      return <FirstFlight {...scene.props} theme={themes.controlRoom} />;
    case "SpeedDial":
      return <SpeedDial {...scene.props} theme={themes.controlRoom} />;
    case "Engine":
      return <Engine {...scene.props} theme={themes.controlRoom} />;
    case "RadarSwap":
      return <RadarSwap {...scene.props} theme={themes.controlRoom} />;
    case "MoonPath":
      return <MoonPath {...scene.props} theme={themes.controlRoom} />;
    case "PriceRise":
      return <PriceRise {...scene.props} theme={themes.draftingTable} />;
    case "OrderForm":
      return <OrderForm {...scene.props} theme={themes.draftingTable} />;
    case "Balance":
      return <Balance {...scene.props} theme={themes.draftingTable} />;
    case "Memo":
      return <Memo {...scene.props} theme={themes.draftingTable} />;
    case "Signatures":
      return <Signatures {...scene.props} theme={themes.draftingTable} />;
    case "CutUp":
      return <CutUp {...scene.props} theme={themes.draftingTable} />;
    case "HiddenDrawing":
      return <HiddenDrawing {...scene.props} theme={themes.draftingTable} />;
    case "FinalBill":
      return <FinalBill {...scene.props} theme={themes.draftingTable} />;
    case "Saucer":
      return <Saucer {...scene.props} theme={themes.draftingTable} />;
    case "SourceCard":
      return <SourceCard {...scene.props} theme={themes.draftingTable} />;
  }
};

const PRINT: Scene["component"][] = ["PolarMap", "Factory", "SameDay", "MissileArc", "Calendar", "Cancelled", "JobsLost"];
const RADAR: Scene["component"][] = ["RadarPlane", "FirstFlight", "SpeedDial", "Engine", "RadarSwap", "MoonPath"];
const lookOf = ({ component }: Scene) => (PRINT.includes(component) ? "print" : RADAR.includes(component) ? "radar" : "drafting");

const CHANGE_SECONDS = 0.6;

// A new look spreads out from the middle, like ink, over the old one.
const Spread: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const size = interpolate(frame, [0, CHANGE_SECONDS * fps], [0, 75], { extrapolateRight: "clamp", easing: Easing.in(Easing.quad) });
  return <AbsoluteFill style={{ clipPath: size < 75 ? `circle(${size}%)` : undefined }}>{children}</AbsoluteFill>;
};

// Plays a whole scenes.json: each scene is placed at its start time.
export const SceneVideo: React.FC<SceneVideoProps> = ({ scenesFile, themes }) => {
  const { fps } = useVideoConfig();
  const { scenes } = scenesFile;
  const changesLook = (i: number) => i > 0 && i < scenes.length && lookOf(scenes[i]) !== lookOf(scenes[i - 1]);
  return (
    <AbsoluteFill style={{ backgroundColor: themes.draftingTable.colors.background }}>
      {scenes.map((scene, i) => {
        // The old look stays underneath until the new one has covered it.
        const end = changesLook(i + 1) ? scene.end + CHANGE_SECONDS : scene.end;
        const content = renderScene(scene, themes);
        return (
          <Sequence key={scene.id} name={scene.id} {...sceneFrames({ start: scene.start, end }, fps)}>
            {changesLook(i) ? <Spread>{content}</Spread> : content}
          </Sequence>
        );
      })}
    </AbsoluteFill>
  );
};
