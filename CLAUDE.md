# Studio-A

Animated, narrated history/finance YouTube documentaries made with Remotion.
Master plan and decisions: `CLAUDE-CODE-BRIEF.md` (re-read after /clear).

## How it works
- Each video is data: `videos/<slug>/scenes.json` picks components, props and start/end
  times in seconds. Write scenes.json, not new React code.
- Components: `src/components/`. New ones only when a video truly needs one.
- Every color, font and motion value comes from a theme (`src/themes/`, later
  `videos/<slug>/theme.ts`). Nothing hard-coded. No scenes before style-brief.md is approved.
- Components must work in both `Main` (1920x1080) and `Short` (1080x1920). Use `useLayout()`.
- Adding a component: props schema + entry in `src/lib/scenes-schema.ts`, a case in
  `src/components/SceneVideo.tsx`, then a still-frame check of both layouts.
- `src/Root.tsx` imports the scenes.json of the video being worked on.

## Commands (Windows: use npm.cmd / npx.cmd in PowerShell)
- `npm.cmd run dev`: Remotion Studio preview
- `npm.cmd test`: schema + timing tests (Vitest)
- `npm.cmd run validate -- <slug>`: check a video's scenes.json
- `npm.cmd run voice -- <slug>`: read script.md aloud (free AI voice); only redoes changed lines
- `npm.cmd run clips -- <slug> [section]`: export silent clips for Resolve to `out/<slug>-clips/` (full render: only when asked)
- `npm.cmd run lint`: ESLint + type check
- `npx.cmd remotion still Main out/<name>.png --frame=<n>`: render one frame (use `Short` for vertical)
- `npm.cmd run backup`: copy videos/ and out/ to OneDrive\Studio-A-media

## Rules
- Jordan is not an expert: explain simply, plan first, get approval, show evidence.
- Tests first for logic (schema, timing, script-to-scenes). No tests for pure visuals.
- Check visuals with still frames. Never render a full video unless asked.
- Simple code, no "just in case" abstractions. Run /code-review before commits.
- Facts need source links in research.md; only public-domain/licensed assets, logged in sources.md.
- Big media (audio, renders) is git-ignored; never commit it.
- Our project skills go in `.claude/skills/` (a link to `.agents/skills/`, where git tracks them).
- New errors and fixes go in `docs/TROUBLESHOOTING.md`.
