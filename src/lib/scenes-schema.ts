// The shape of videos/<slug>/scenes.json, checked with zod.
// To add a component: write its props schema below and add it to sceneSchema.
import { z } from "zod";
import { secondsToFrames } from "./timing.ts";
import { FPS } from "./video-config.ts";

export const titleCardProps = z.strictObject({
  title: z.string().min(1),
  subtitle: z.string().optional(),
});

// The desk with the Arrow drawing. Every "at" is in seconds from the scene's start.
const at = z.number().min(0);
export const draftingTableProps = z.strictObject({
  drawAt: at, // the pencil starts drawing the plane
  measureAt: at, // the size lines appear
  card: z.strictObject({
    at,
    title: z.string().min(1),
    // Each row shows a dollar amount that rolls up, or a loss stamped in red.
    rows: z
      .array(
        z.union([
          z.strictObject({
            at,
            label: z.string().min(1),
            note: z.string().optional(),
            countTo: z.number().positive(),
          }),
          z.strictObject({ at, label: z.string().min(1), loss: z.string().min(1) }),
        ]),
      )
      .length(2),
  }),
  closeUp: z
    .strictObject({ from: at.positive(), to: at }) // the card leaves when this starts
    .refine((c) => c.to > c.from, { path: ["to"], message: "must be after from" }),
  eraseAt: z
    .array(at)
    .length(3)
    .refine((times) => times.every((t, i) => i === 0 || t > times[i - 1]), {
      message: "times must be in order",
    }),
  questions: z.array(z.strictObject({ at, text: z.string().min(1) })).max(2),
});

// Every time used in a DraftingTable, with where it sits in the props.
const draftingTableTimes = (
  p: z.infer<typeof draftingTableProps>,
): [number, (string | number)[]][] => [
  [p.drawAt, ["drawAt"]],
  [p.measureAt, ["measureAt"]],
  [p.card.at, ["card", "at"]],
  ...p.card.rows.map((r, i): [number, (string | number)[]] => [r.at, ["card", "rows", i, "at"]]),
  [p.closeUp.to, ["closeUp", "to"]],
  ...p.eraseAt.map((t, i): [number, (string | number)[]] => [t, ["eraseAt", i]]),
  ...p.questions.map((q, i): [number, (string | number)[]] => [q.at, ["questions", i, "at"]]),
];

const timing = {
  id: z.string().min(1),
  start: z.number().min(0), // seconds
  end: z.number().min(0), // seconds
};

const sceneSchema = z
  .discriminatedUnion(
    "component",
    [
      z.strictObject({
        ...timing,
        component: z.literal("TitleCard"),
        props: titleCardProps,
      }),
      z.strictObject({
        ...timing,
        component: z.literal("DraftingTable"),
        props: draftingTableProps,
      }),
    ],
    {
      error: (issue) =>
        issue.code === "invalid_union"
          ? `unknown component ${JSON.stringify(
              (issue.input as { component?: unknown })?.component,
            )}`
          : undefined,
    },
  )
  .superRefine((scene, ctx) => {
    if (scene.end <= scene.start) {
      ctx.addIssue({
        code: "custom",
        path: ["end"],
        message: `end (${scene.end}s) must be after start (${scene.start}s)`,
      });
    } else if (secondsToFrames(scene.end, FPS) - secondsToFrames(scene.start, FPS) < 1) {
      ctx.addIssue({
        code: "custom",
        path: ["end"],
        message: `scene is shorter than one frame at ${FPS}fps`,
      });
    }
    if (scene.component === "DraftingTable") {
      const length = scene.end - scene.start;
      for (const [time, path] of draftingTableTimes(scene.props)) {
        if (time < length) continue;
        ctx.addIssue({
          code: "custom",
          path: ["props", ...path],
          message: `${time}s is after the scene ends (it lasts ${length}s). Times count from the scene's start.`,
        });
      }
    }
  });

const scenesFileSchema = z
  .object({ scenes: z.array(sceneSchema).min(1) })
  .superRefine((file, ctx) => {
    const seen = new Set<string>();
    file.scenes.forEach((scene, i) => {
      if (seen.has(scene.id)) {
        ctx.addIssue({
          code: "custom",
          path: ["scenes", i, "id"],
          message: `id "${scene.id}" is used twice`,
        });
      }
      seen.add(scene.id);

      const prev = file.scenes[i - 1];
      if (prev && scene.start < prev.end) {
        ctx.addIssue({
          code: "custom",
          path: ["scenes", i, "start"],
          message: `starts at ${scene.start}s, which overlaps scene "${prev.id}" (ends at ${prev.end}s). Scenes must be in time order and not overlap.`,
        });
      }
    });
  });

export type Scene = z.infer<typeof sceneSchema>;
export type ScenesFile = z.infer<typeof scenesFileSchema>;

const formatPath = (path: PropertyKey[]) =>
  path
    .map((p, i) =>
      typeof p === "number" ? `[${p}]` : `${i === 0 ? "" : "."}${String(p)}`,
    )
    .join("");

// Returns the checked data, or throws one error listing every problem.
export const validateScenes = (data: unknown): ScenesFile => {
  const result = scenesFileSchema.safeParse(data);
  if (result.success) return result.data;
  const lines = result.error.issues.map(
    (issue) => `- ${formatPath(issue.path) || "(file)"}: ${issue.message}`,
  );
  // Scene order and duplicate ids are only checked once every scene is valid.
  const orderChecked = result.error.issues.every(
    (issue) =>
      issue.code === "custom" && ["start", "id"].includes(String(issue.path[2])),
  );
  if (!orderChecked) {
    lines.push("(Scene order and ids get checked once these are fixed.)");
  }
  throw new Error(`scenes.json has problems:\n${lines.join("\n")}`);
};
