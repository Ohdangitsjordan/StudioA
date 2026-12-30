import { describe, expect, it } from "vitest";
import { validateScenes } from "./scenes-schema.ts";

const titleScene = (id: string, start: number, end: number) => ({
  id,
  component: "TitleCard",
  start,
  end,
  props: { title: "Bre-X" },
});

const fileWith = (...scenes: unknown[]) => ({ scenes });

describe("validateScenes", () => {
  it("accepts a valid file", () => {
    const file = fileWith(
      titleScene("intro", 0, 4),
      {
        ...titleScene("second", 4, 8),
        props: { title: "Busang", subtitle: "1993" },
      },
    );
    expect(validateScenes(file).scenes).toHaveLength(2);
  });

  describe("DraftingTable", () => {
    const desk = (props: object) =>
      fileWith({
        id: "desk",
        component: "DraftingTable",
        start: 0,
        end: 28,
        props: {
          drawAt: 0.3,
          measureAt: 8,
          card: {
            at: 4,
            title: "CF-105 ARROW",
            rows: [
              { at: 12, label: "Spent", countTo: 300000000 },
              { at: 6, label: "Sold for", loss: "6.5¢" },
            ],
          },
          closeUp: { from: 17, to: 24 },
          eraseAt: [21, 22, 23],
          questions: [{ at: 25, text: "Who paid for it?" }],
          ...props,
        },
      });

    it("accepts a full scene", () => {
      expect(validateScenes(desk({})).scenes).toHaveLength(1);
    });

    it("needs exactly three eraser wipes, one per drawn stroke", () => {
      expect(() => validateScenes(desk({ eraseAt: [21, 22] }))).toThrow(/eraseAt/);
    });

    it("rejects a close-up at 0 seconds, which can't be drawn", () => {
      expect(() => validateScenes(desk({ closeUp: { from: 0, to: 5 } }))).toThrow(/closeUp\.from/);
    });

    it("rejects eraser wipes that are out of order", () => {
      expect(() => validateScenes(desk({ eraseAt: [22, 21, 23] }))).toThrow(/eraseAt.*order/);
    });

    it("rejects anything timed after the scene has ended", () => {
      const late = desk({ questions: [{ at: 99, text: "Who paid for it?" }] });
      expect(() => validateScenes(late)).toThrow(/questions\[0\]\.at.*28s/);
    });

    it("rejects a close-up that ends before it starts", () => {
      expect(() => validateScenes(desk({ closeUp: { from: 24, to: 17 } }))).toThrow(
        /closeUp\.to.*after/,
      );
    });
  });

  describe("scenes with cues and text", () => {
    const calendar = (props: object) =>
      fileWith({
        id: "date",
        component: "Calendar",
        start: 100,
        end: 104,
        props: { cues: { flip: 0.3, stop: 2 }, text: { month: "FEBRUARY 1959" }, ...props },
      });

    it("accepts a full scene", () => {
      expect(validateScenes(calendar({})).scenes).toHaveLength(1);
    });
    it("rejects a missing cue", () => {
      expect(() => validateScenes(calendar({ cues: { flip: 0.3 } }))).toThrow(/cues\.stop/);
    });
    it("rejects a cue the scene doesn't have (catches typos)", () => {
      expect(() => validateScenes(calendar({ cues: { flip: 0, stop: 2, stpo: 3 } }))).toThrow(/stpo/);
    });
    it("rejects cues that are out of order or at the same time", () => {
      expect(() => validateScenes(calendar({ cues: { flip: 2, stop: 2 } }))).toThrow(/cues\.stop.*after "flip"/);
    });
    it("rejects a cue after the scene has ended", () => {
      expect(() => validateScenes(calendar({ cues: { flip: 0.3, stop: 102 } }))).toThrow(/cues\.stop.*4s/);
    });
  });

  it("rejects an empty scene list", () => {
    expect(() => validateScenes(fileWith())).toThrow(/scenes/);
  });

  it("rejects an unknown component and names the scene", () => {
    const bad = { ...titleScene("intro", 0, 4), component: "FancyScene" };
    expect(() => validateScenes(fileWith(bad))).toThrow(
      /scenes\[0\]\.component.*FancyScene/s,
    );
  });

  it("rejects missing or wrong props", () => {
    const bad = { ...titleScene("intro", 0, 4), props: { title: 42 } };
    expect(() => validateScenes(fileWith(bad))).toThrow(
      /scenes\[0\]\.props\.title/,
    );
  });

  it("rejects props the component doesn't know (catches typos)", () => {
    const bad = {
      ...titleScene("intro", 0, 4),
      props: { title: "Bre-X", subtitel: "typo" },
    };
    expect(() => validateScenes(fileWith(bad))).toThrow(/subtitel/);
  });

  it("rejects end that is not after start", () => {
    expect(() => validateScenes(fileWith(titleScene("intro", 5, 5)))).toThrow(
      /scenes\[0\]\.end.*after start/s,
    );
  });

  it("rejects a scene shorter than one frame", () => {
    expect(() =>
      validateScenes(fileWith(titleScene("blink", 1, 1.01))),
    ).toThrow(/shorter than one frame/);
  });

  it("rejects repeated ids", () => {
    const file = fileWith(titleScene("intro", 0, 4), titleScene("intro", 4, 8));
    expect(() => validateScenes(file)).toThrow(/scenes\[1\]\.id.*"intro"/s);
  });

  it("rejects overlapping or out-of-order scenes", () => {
    const file = fileWith(titleScene("a", 0, 5), titleScene("b", 4, 8));
    expect(() => validateScenes(file)).toThrow(
      /scenes\[1\]\.start.*overlaps.*"a"/s,
    );
  });

  it("allows a gap between scenes", () => {
    const file = fileWith(titleScene("a", 0, 4), titleScene("b", 6, 8));
    expect(() => validateScenes(file)).not.toThrow();
  });

  it("lists every problem at once", () => {
    const file = fileWith(
      titleScene("a", 3, 1),
      { ...titleScene("b", 4, 8), component: "Nope" },
    );
    expect(() => validateScenes(file)).toThrow(/scenes\[0\][\s\S]*scenes\[1\]/);
  });
});
