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
