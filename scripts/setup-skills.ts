// Claude Code looks for skills in .claude/skills. The real files live in
// .agents/skills (where the Remotion skills installer puts them, and where git
// tracks them). This links the two. Runs automatically after npm install.
import { existsSync, mkdirSync, symlinkSync } from "node:fs";
import { resolve } from "node:path";

const target = resolve(".agents/skills");
const link = resolve(".claude/skills");

if (existsSync(link)) {
  console.log("Skills link OK: .claude/skills -> .agents/skills");
} else if (!existsSync(target)) {
  console.warn("No .agents/skills folder found, skipping skills link.");
} else {
  try {
    mkdirSync(resolve(".claude"), { recursive: true });
    symlinkSync(target, link, "junction");
    console.log("Created skills link: .claude/skills -> .agents/skills");
  } catch (error) {
    console.warn(`Could not create skills link: ${(error as Error).message}`);
  }
}
