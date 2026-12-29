FIRST: save this entire message, word for word, as CLAUDE-CODE-BRIEF.md in this project folder. It's the master plan and you'll re-read it after every /clear. Then follow section 0.

# Project Brief: Animated History & Finance YouTube Studio

## 0. Your first instructions (read before doing anything)
1. Do not write any code yet. Work in plan mode (or act as if you are: read, ask, plan, no edits) until I approve the plan.
2. Interview me first with short multiple-choice questions (use the AskUserQuestion tool if available). Cover anything this brief leaves open. Max 4 questions at a time.
3. Then give me a short phased plan (phases in section 9). I approve it phase by phase. After each phase, stop, show me evidence it works, and tell me in plain words what I need to do next.
4. Check the official docs before installing or configuring anything. Tools change. Don't trust memory for commands or versions.

## 1. Who I am and how to work with me
- I'm Jordan, a student in BC, Canada. I build React Native/Expo apps with AI help, but I'm not an expert. Explain things simply, one step at a time, no jargon without a one-line explanation.
- I want a simple setup that automates as much as possible. I'd rather run one command or skill than do 10 manual steps.
- Be honest and direct. If I'm off track or something is a bad idea, say so right away and tell me the better way.
- I'm on Windows. I edit video in DaVinci Resolve (Windows) and CapCut (phone). I use Notion (YouTube Content Hub with a Video Tracker database).
- I run Claude Code from the Claude desktop app (Code tab).

## 2. The mission
Build a repeatable pipeline to make animated, narrated YouTube documentaries about history + finance (sometimes science), in the spirit of investigation-style channels like Fern, made by one person.
- Format: long videos 16:9, 1920x1080, 30fps. First video 8-10 min, later 12-20 min. Plus 2-3 vertical Shorts (1080x1920) cut from each long video.
- Voice: my own voice. No AI voices.
- Animation: Remotion (React) for animated scenes, plus public-domain archival photos and documents. Final edit, music, and sound in DaVinci Resolve.
- Content angle: financial history told as crime or investigation stories (frauds, heists, market corners, collapses), plus big "what's happening to the world" topics with a history and money angle. Crime-style hook for clicks, money themes that advertisers are comfortable with.
- First video: Bre-X (1990s Calgary gold-mining fraud, Busang deposit in Indonesia, geologist who fell from a helicopter, billions vanished). Verify everything in research. Don't treat my summary as fact.
- Second video (later): "The Countries That Already Ran Out of Babies": collapsed birth rates (South Korea, Japan, Italy, Canada), why, government plans, what these nations will look like, historical parallels (Augustus' marriage laws, Romania's Decree 770, post-Soviet collapse). Already outlined in my Notion Video Tracker. Politically sensitive, so present every side fairly.

## 3. Architecture (most important decisions)
Data-driven scenes = quality + low tokens:
- Build a small library of reusable, configurable scene components once (e.g. MapScene, ChartScene, CounterScene, HeadlineScene, PhotoPanScene, QuoteScene, TimelineScene, TitleCardScene). Pick the final list with me.
- Each video is data, not new code: a scenes.json listing which component, what props, and start/end times.
- New components only when a video truly needs one, then added to the library for reuse.

Style is a per-video decision, never assumed:
- Visual style changes with the topic. All colors, fonts, textures and motion settings live in a theme file per video. Components read from the theme. Nothing hard-coded.
- Every video, before building scenes, we hold a style discussion and you write style-brief.md (mood, palette, fonts, textures, motion pace, reference channels, what to avoid). No scenes until I approve it. No gaps, no slop.

Suggested structure (adjust if Remotion's current template suggests better):
- CLAUDE.md: short rules + commands, under ~40 lines
- .claude/skills/: our workflow skills (section 6)
- src/components/: reusable scene library
- src/themes/: shared theme helpers
- videos/<slug>/: research.md (source link for every claim), sources.md (every asset + license), style-brief.md, theme file, script.md, titles.md, audio/voiceover.wav, timing.json, scenes.json, assets/, package.md
- docs/: MY guides (section 7)

Timing from my voice: use Whisper (local, free) to create word-level timestamps from my voiceover so scenes sync automatically. Use Remotion's recommended Whisper/captions packages. Check the current docs.

## 4. Rules for you
Low tokens:
- Keep CLAUDE.md short. Long knowledge goes in skills and reference files that load only when needed.
- Reuse components. Write scenes.json instead of new React code.
- I'll run /clear between stages. Each stage reads its input files. Tell me when it's a good time to clear.
- Render still frames to check visuals. Never render the full video unless I ask.

Verification:
- Every component gets a still-frame check (render, look, fix).
- Tests first for the logic that matters: scenes.json schema/validator, timing-to-frames conversion, script-to-scenes mapping. No tests for pure visuals.
- A validator (e.g. zod) so a bad scenes.json fails with a clear error.
- Show me evidence (command output, still images), don't just say "done".
- Run /code-review before commits. Commit with git after each phase/stage.

Anti-slop:
- Simple, readable code. No abstraction "just in case".
- When reviewing, flag only real bugs or broken requirements. Don't over-engineer.
- No generic template look. Every visual choice traces back to the style brief.

Facts & rights:
- Every claim in research.md has a source link. Mark uncertain claims. I fact-check key claims before recording.
- Only public-domain or properly licensed assets (Wikimedia Commons, Library of Congress, Internet Archive with license checked, Pexels/Unsplash). Log each in sources.md. No news clips or movie footage.
- Music: YouTube Audio Library only.

## 5. Video strategy guidelines (save as a reference file used by /script and /package)
- Title and thumbnail come first, before the script. If no title is exciting, the angle is weak. Change it.
- The first 30 seconds deliver what the title promised. Start with the most shocking fact. No slow intro or channel plug.
- Something new every 20-40 seconds: reveal, question, twist, new character, a number that raises the stakes.
- Hint at what's coming ("but that wasn't the strangest part...") to keep people watching.
- Cut anything that doesn't move the story.
- About 150 words per minute of narration.
- Thumbnail: one clear subject, readable at phone size, at most ~3 words, high contrast, creates a question the title answers.
- Titles: curiosity + clear subject, usually under ~60 characters. Crime or mystery framing first, money angle second.
- Shorts: 2-3 per long video, each a self-contained hook ending with a reason to watch the full video. Post over the days after the long video.
- After 48 hours: check click-through rate, retention at 30 seconds, and drop-off points. Add one lesson to this file each video.
- Earnings: 8+ min videos can carry mid-roll ads, but only minutes actually watched earn. Retention beats length. Advertiser-friendly framing (fraud over gore) earns more per view.

## 6. Skills to set up
1. Install Remotion's official Agent Skills (see remotion.dev/docs/ai/skills, check the current command).
2. Create our project skills in .claude/skills/ (manual-trigger ones use disable-model-invocation: true):
- /new-video <slug>: creates videos/<slug>/ with empty templates
- /research <topic>: facts, timeline, people, numbers into research.md with sources. Flags uncertain claims. Suggests 3 story angles.
- /style: interviews me about this video's look, writes style-brief.md + theme. Required before scenes.
- /script: 10 title options + 3 thumbnail concepts first (I pick), then the narration script with hook, beats every 20-40 seconds, open loops. Uses the section 5 file.
- /timing: runs Whisper on my voiceover to create timing.json
- /scenes: script + timing + theme into scenes.json using existing components, validates, renders stills of key moments for me to check
- /package: description, chapters, tags, pinned comment, 2-3 Shorts cut points with on-screen hook text
- /review-video: I paste stats. It writes one lesson into the section 5 file.
3. Built-ins: plan mode for building or changing components, /code-review before commits, /simplify if code gets messy.

## 7. Files to create FOR ME (in docs/, plain language)
- docs/START-HERE.md: what every program is, what to download, and key ideas (Claude Code, plan mode, skills, CLAUDE.md, scenes.json, themes, /clear) in one line each
- docs/MY-VIDEO-STEPS.md: the repeatable checklist for every video: each step, who does it (me or Claude), which skill or program, what "done" looks like, rough time. Include recording tips (closet or blanket, phone 15-20 cm away, Audacity noise reduction + normalize, export WAV).
- docs/PROGRAMS.md: every program/tool, what it's for, where it fits, 2-3 plain sentences each
- docs/HOW-THIS-PROJECT-WORKS.md: one page on folders, scenes.json, themes and skills
- docs/TROUBLESHOOTING.md: errors and fixes, added as we hit them
Keep them short and update them whenever the workflow changes.

## 8. What's on me vs. on you
- Me: choose topics, approve titles and style, fact-check key claims, record my voice, approve scenes, final edit in Resolve, thumbnail sign-off, post, paste stats.
- You: research drafts, script drafts, scene data, components, timing, packaging, keeping docs updated, catching mistakes and telling me plainly.

## 9. Phases (stop and check with me after each)
1. Setup check: confirm Node, Git, ffmpeg (if needed). Create the Remotion project with the current official command. Install Remotion Agent Skills. git init. Show me Remotion Studio running.
2. Foundation: CLAUDE.md, folder structure, scenes.json schema + validator (tests first), one simple component rendered as a still to prove the pipeline.
3. My docs: create the docs/ files from section 7.
4. Skills: create the workflow skills from section 6, including the strategy reference file from section 5.
5. Component library: agree on the list with me, build each one, still-frame check each, using a neutral placeholder theme.
6. Timing: Whisper setup + test on a short sample recording of me.
7. Video 1, Bre-X, full pipeline: /new-video, /research, (I fact-check), /script, /style, (I record), /timing, /scenes, render, (I edit in Resolve), /package, I post, /review-video.

Start now with section 0: interview me, then propose the phase 1 plan.

## 10. Decisions from the first interview (2026-12-05)
- Project lives at C:\Users\jorda\Studio-A (outside OneDrive, so node_modules doesn't sync).
- Backup: private GitHub repo for code, scripts, research, scenes.json.
- Big files (voiceovers, renders) stay out of GitHub; a one-command backup copies them to a OneDrive folder.
- No Notion link. Jordan updates the Notion Video Tracker by hand.
- Shorts: Remotion renders proper vertical (1080x1920) versions; components must support both 16:9 and 9:16 layouts.
- GPU unknown: check in phase 1 (affects Whisper speed only).
- Installs: Claude runs the commands, Jordan approves each one.

## 11. Decisions before production (2026-12-09)
- Voice first: the script (narration + separate [VISUAL: ...] notes) is locked, then Jordan records, then /timing, then /scenes. Changing a line after recording = re-record that line and re-run /timing.
- Each video folder gets a status.md checklist; skills tick their step and refuse to skip an unapproved gate (build in phase 4).
- Mic: a standalone mic if Jordan finds it (USB plugs straight in; an XLR mic needs an audio interface), phone as backup. Recording tips in docs cover both.
- Remotion -> Resolve: render in chunks of about 3 scenes per clip, so Jordan can still cut and rearrange in Resolve. Test chunked renders (and Remotion's OpenTimelineIO export) on a short sample in phase 6.
- Channel kit (fixed logo/end card/signature font): decide after video 1.
- Phase 5 components: Claude proposes the starter set based on what Bre-X needs (likely map, photo pan, counter, chart, headline, quote, timeline, title card) and shows a still of each.

## 12. Change of plan (2026-12-29) - overrides earlier sections where they differ
- First video is the Avro Arrow, not Bre-X. Aim for 3-5 minutes. Whether the channel stays on aviation is decided after it.
- Voice: free AI voice, Kokoro "am_michael" (Apache 2.0). Jordan's own voice can replace it later. This replaces "No AI voices" in section 2.
- Every video asks "who paid for it?": costs, who gained, who lost. Can weave several stories together.
- Order: research -> fact-check -> script -> detailed shot list (approved) -> voice -> timing -> scenes -> Resolve.
- Output: one long horizontal video plus 2-3 vertical shorts (30-60s). Sources go in the description and on a short end card.
- Phases 3 and 4 (guides, skills) wait until after this video. Build only the components it needs.
- Style must be our own: mix at least three references, mostly from outside YouTube, and never copy a shot.
