import { AbsoluteFill, Sequence, useVideoConfig } from "remotion";
import type { Scene, ScenesFile } from "../lib/scenes-schema.ts";
import { sceneFrames } from "../lib/timing.ts";
import type { Theme } from "../themes/theme.ts";
import { DraftingTable } from "./DraftingTable.tsx";
import { TitleCard } from "./TitleCard.tsx";

// Plays a whole scenes.json: each scene is placed at its start time.
export type SceneVideoProps = { scenesFile: ScenesFile; theme: Theme };

const renderScene = (scene: Scene, theme: Theme) => {
  switch (scene.component) {
    case "TitleCard":
      return <TitleCard {...scene.props} theme={theme} />;
    case "DraftingTable":
      return <DraftingTable {...scene.props} theme={theme} />;
  }
};

export const SceneVideo: React.FC<SceneVideoProps> = ({ scenesFile, theme }) => {
  const { fps } = useVideoConfig();
  return (
    <AbsoluteFill style={{ backgroundColor: theme.colors.background }}>
      {scenesFile.scenes.map((scene) => (
        <Sequence key={scene.id} name={scene.id} {...sceneFrames(scene, fps)}>
          {renderScene(scene, theme)}
        </Sequence>
      ))}
    </AbsoluteFill>
  );
};
