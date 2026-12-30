import { CalculateMetadataFunction, Composition } from "remotion";
import { SceneVideo, SceneVideoProps } from "./components/SceneVideo.tsx";
import { validateScenes, type ScenesFile } from "./lib/scenes-schema.ts";
import { totalFrames } from "./lib/timing.ts";
import { FPS, LANDSCAPE, PORTRAIT } from "./lib/video-config.ts";
// The video being worked on. Change these two imports to switch videos.
import scenes from "../videos/avro-arrow/scenes.json";
import { controlRoom, draftingTable, fiftiesPrint } from "../videos/avro-arrow/theme.ts";

const defaultProps: SceneVideoProps = {
  scenesFile: scenes as ScenesFile,
  themes: { draftingTable, fiftiesPrint, controlRoom },
};

// Runs before every preview/render: a bad scenes.json stops here with a
// clear list of problems, and the video length comes from the last scene.
const calculateMetadata: CalculateMetadataFunction<SceneVideoProps> = ({
  props,
}) => {
  const scenesFile = validateScenes(props.scenesFile);
  return {
    durationInFrames: totalFrames(scenesFile.scenes, FPS),
    props: { ...props, scenesFile },
  };
};

export const RemotionRoot: React.FC = () => {
  return (
    <>
      <Composition
        id="Main"
        component={SceneVideo}
        fps={FPS}
        {...LANDSCAPE}
        durationInFrames={1}
        defaultProps={defaultProps}
        calculateMetadata={calculateMetadata}
      />
      <Composition
        id="Short"
        component={SceneVideo}
        fps={FPS}
        {...PORTRAIT}
        durationInFrames={1}
        defaultProps={defaultProps}
        calculateMetadata={calculateMetadata}
      />
    </>
  );
};
