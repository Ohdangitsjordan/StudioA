// Exports one silent clip per section for DaVinci Resolve.
// Usage: npm.cmd run clips -- <slug> [section]   e.g. npm.cmd run clips -- avro-arrow 4
// Renders whatever video src/Root.tsx points at, so it checks that first.
import { execFileSync } from "node:child_process";
import { mkdirSync, readFileSync } from "node:fs";
import { sectionClips } from "../src/lib/clips.ts";
import { validateScenes } from "../src/lib/scenes-schema.ts";
import { FPS } from "../src/lib/video-config.ts";

const [slug, only] = process.argv.slice(2);
if (!slug) {
  console.error("Usage: npm.cmd run clips -- <video-slug> [section]");
  process.exit(1);
}
if (!readFileSync("src/Root.tsx", "utf8").includes(`videos/${slug}/scenes.json`)) {
  console.error(`src/Root.tsx is set to another video. Point its imports at videos/${slug} first.`);
  process.exit(1);
}

const { scenes } = validateScenes(JSON.parse(readFileSync(`videos/${slug}/scenes.json`, "utf8")));
const clips = sectionClips(scenes, FPS).filter((clip) => !only || clip.section === only);
if (clips.length === 0) {
  console.error(`There is no section ${only} in videos/${slug}/scenes.json`);
  process.exit(1);
}

const remotion = (...args: string[]) =>
  execFileSync(process.execPath, ["node_modules/@remotion/cli/remotion-cli.js", ...args, "--log=error"], { stdio: "inherit" });

const folder = `out/${slug}-clips`;
mkdirSync(folder, { recursive: true });
remotion("bundle", "--out-dir=out/bundle");
for (const { section, first, last } of clips) {
  const file = `${folder}/section-${section}.mp4`;
  // bt709 is the HD color standard Resolve expects; png frames keep colors exact.
  const quality = ["--codec=h264", "--crf=16", "--color-space=bt709", "--image-format=png"];
  remotion("render", "out/bundle", "Main", file, `--frames=${first}-${last}`, ...quality, "--muted", "--concurrency=75%");
  console.log(`${file}  ${((last - first + 1) / FPS).toFixed(1)}s, starts at ${(first / FPS).toFixed(1)}s`);
}
