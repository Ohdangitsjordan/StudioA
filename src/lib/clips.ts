import { secondsToFrames, totalFrames } from "./timing.ts";

type TimedScene = { id: string; start: number; end: number };

// One clip per section: the part of a scene id before the first "-".
// Together the clips cover every frame, so laid end to end they match the voice.
export const sectionClips = (scenes: TimedScene[], fps: number) => {
  const starts: { section: string; first: number }[] = [];
  for (const { id, start } of scenes) {
    const section = id.split("-")[0];
    if (starts.at(-1)?.section === section) continue;
    if (starts.some((s) => s.section === section)) {
      throw new Error(`Section ${section} is split up: "${id}" comes after another section`);
    }
    starts.push({ section, first: starts.length === 0 ? 0 : secondsToFrames(start, fps) });
  }
  return starts.map((clip, i) => ({
    ...clip,
    last: (starts[i + 1]?.first ?? totalFrames(scenes, fps)) - 1,
  }));
};
