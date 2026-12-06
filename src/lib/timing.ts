// Turns times in seconds (from Whisper / scenes.json) into Remotion frames.
// Both edges of a scene are rounded the same way, so back-to-back scenes
// always meet exactly: no 1-frame gaps or overlaps.

export const secondsToFrames = (seconds: number, fps: number): number => {
  if (!Number.isFinite(seconds)) {
    throw new Error(`Time must be a number, got ${seconds}`);
  }
  if (seconds < 0) {
    throw new Error(`Time can't be negative, got ${seconds}`);
  }
  return Math.round(seconds * fps);
};

type Span = { start: number; end: number };

export const sceneFrames = (scene: Span, fps: number) => {
  const from = secondsToFrames(scene.start, fps);
  const durationInFrames = secondsToFrames(scene.end, fps) - from;
  if (durationInFrames < 1) {
    throw new Error(
      `Scene ${scene.start}s-${scene.end}s is shorter than one frame at ${fps}fps`,
    );
  }
  return { from, durationInFrames };
};

export const totalFrames = (scenes: Span[], fps: number): number =>
  secondsToFrames(Math.max(...scenes.map((s) => s.end)), fps);
