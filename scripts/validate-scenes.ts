// Checks a video's scenes.json. Usage: npm.cmd run validate -- <slug>
import { readFileSync } from "node:fs";
import { validateScenes } from "../src/lib/scenes-schema.ts";

const slug = process.argv[2];
if (!slug) {
  console.error("Usage: npm.cmd run validate -- <video-slug>");
  process.exit(1);
}

const path = `videos/${slug}/scenes.json`;
try {
  const file = validateScenes(JSON.parse(readFileSync(path, "utf8")));
  console.log(`OK: ${path} (${file.scenes.length} scenes)`);
} catch (error) {
  console.error(`FAILED: ${path}\n${(error as Error).message}`);
  process.exit(1);
}
