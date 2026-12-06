// The shape of videos/<slug>/scenes.json, checked with zod.
// To add a component: write its props schema below and add it to sceneSchema.
import { z } from "zod";
import { secondsToFrames } from "./timing.ts";
import { FPS } from "./video-config.ts";

export const titleCardProps = z.strictObject({
  title: z.string().min(1),
  subtitle: z.string().optional(),
});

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
