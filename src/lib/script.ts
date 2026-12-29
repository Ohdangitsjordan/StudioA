// Reads videos/<slug>/script.md: numbered sections like "## 1. Name (Look)",
// [VISUAL: ...] notes, and spoken lines starting with ">".

export type ScriptLine = {
  id: string; // "<section>-<line>", e.g. "3-2"
  section: number;
  look: string;
  visual: string;
  text: string;
};

// The voice tool silently cuts off anything much longer than this.
const MAX_CHARACTERS = 400;

export const parseScript = (markdown: string): ScriptLine[] => {
  const lines: ScriptLine[] = [];
  for (const part of markdown.replace(/\r\n/g, "\n").split(/^(?=## )/m)) {
    const title = part.split("\n")[0].trim();
    if (!/^## \d+\./.test(title)) continue;
    const heading = title.match(/^## (\d+)\. .*\((.+)\)$/);
    if (!heading) throw new Error(`"${title}" needs a look at the end, like "(Control room)"`);
    const section = Number(heading[1]);
    let visual = "";
    let count = 0;
    // A spoken line can cover several ">" rows; anything else ends it.
    for (const [block] of part.matchAll(/^\[VISUAL: [^\]]+\]|^>.*(?:\n>.*)*/gm)) {
      if (block.startsWith("[")) {
        visual = block.slice("[VISUAL: ".length, -1);
        continue;
      }
      const id = `${section}-${++count}`;
      if (!visual) throw new Error(`Line ${id} has no [VISUAL: ...] note before it`);
      const text = block.replace(/^>\s?/gm, "").replace(/\s+/g, " ").trim();
      if (text.length > MAX_CHARACTERS) {
        throw new Error(`Line ${id} is too long (${text.length} characters, limit ${MAX_CHARACTERS}). Split it in two, each with its own [VISUAL: ...] note.`);
      }
      lines.push({ id, section, look: heading[2], visual, text });
      visual = "";
    }
  }
  if (lines.length === 0) throw new Error("The script has no spoken lines (lines starting with >)");
  return lines;
};

type Pauses = { line: number; section: number }; // seconds

// Works out when each spoken line starts and ends in the joined voiceover.
export const timeLines = (
  lines: { id: string; section: number }[],
  clipSeconds: number[],
  pauses: Pauses,
) => {
  if (lines.length !== clipSeconds.length) {
    throw new Error(`Got ${lines.length} lines but ${clipSeconds.length} clips`);
  }
  let end = 0;
  return lines.map((line, i) => {
    const previous = lines[i - 1];
    const pause = !previous ? 0 : previous.section === line.section ? pauses.line : pauses.section;
    const start = end + pause;
    end = start + clipSeconds[i];
    return { id: line.id, start, end };
  });
};
