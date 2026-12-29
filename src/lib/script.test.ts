import { describe, expect, it } from "vitest";
import { parseScript, timeLines } from "./script.ts";

const script = `# Title
> not in a section, ignored

## Titles
1. Something

## 1. The price tag (Drafting table)
[VISUAL: Pencil draws.]

> First line.
> Still the first line.

[VISUAL: Eraser.]

> Second line.

Sources: S1

## 2. The threat (1950s print)
[VISUAL: Map.]

> Third line.
`;

describe("parseScript", () => {
  it("finds sections, looks, spoken lines and their visuals", () => {
    expect(parseScript(script)).toEqual([
      { id: "1-1", section: 1, look: "Drafting table", visual: "Pencil draws.", text: "First line. Still the first line." },
      { id: "1-2", section: 1, look: "Drafting table", visual: "Eraser.", text: "Second line." },
      { id: "2-1", section: 2, look: "1950s print", visual: "Map.", text: "Third line." },
    ]);
  });

  it("works with Windows line endings", () => {
    expect(parseScript(script.replace(/\n/g, "\r\n"))).toEqual(parseScript(script));
  });

  it("fails clearly when there is nothing to say", () => {
    expect(() => parseScript("# Empty")).toThrow(/no spoken lines/i);
  });

  it("keeps a spoken line written right under its visual", () => {
    const [line] = parseScript("## 1. A (Control room)\n[VISUAL: Radar.]\n> Hello.\nSources: S1");
    expect(line).toMatchObject({ visual: "Radar.", text: "Hello." });
  });

  it("fails clearly when a numbered section has no look", () => {
    expect(() => parseScript("## 4. Bad timing\n[VISUAL: X.]\n\n> Hello.")).toThrow(/Bad timing.*look/);
  });

  it("fails clearly when a line is too long for the voice tool", () => {
    const long = "word ".repeat(100);
    expect(() => parseScript(`## 1. A (Control room)\n[VISUAL: X.]\n\n> ${long}`)).toThrow(/1-1.*too long/);
  });

  it("fails clearly when a spoken line has no visual", () => {
    expect(() => parseScript("## 1. A (Drafting table)\n\n> Hello.")).toThrow(/1-1.*VISUAL/);
  });
});

describe("timeLines", () => {
  const line = (id: string, section: number) => ({ id, section });

  it("adds a short pause between lines and a longer one between sections", () => {
    const timed = timeLines(
      [line("1-1", 1), line("1-2", 1), line("2-1", 2)],
      [2, 3, 1],
      { line: 0.5, section: 1 },
    );
    expect(timed).toEqual([
      { id: "1-1", start: 0, end: 2 },
      { id: "1-2", start: 2.5, end: 5.5 },
      { id: "2-1", start: 6.5, end: 7.5 },
    ]);
  });

  it("refuses a different number of lines and clips", () => {
    expect(() => timeLines([line("1-1", 1)], [], { line: 0, section: 0 })).toThrow(/1 lines but 0 clips/);
  });
});
