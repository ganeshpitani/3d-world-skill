---
name: 3d-world-reel
description: >-
  Makes a 9:16 Telugu Tanglish (or any language) voiceover history / explainer reel in the user's "3D World" style:
  a fully procedural three.js natural world (heightmapped terrain with a river, sandbars, banks, canal, paddy plots,
  instanced trees / grass / reeds / rocks, clouds, birds, sea, plus interiors like a pooja room or a museum) with
  painted 2D paper cut-out Indian and British characters standing in it, floating 3D labels that auto-fit inside the
  frame, word-synced small captions with keyword highlight, spring/softBack camera moves and a beat every < 2 s.
  Built from the Cotton Dora - Dowleswaram Anicut reel (v3, 87.95 s, 32 shots). Pure code (no AI images),
  headless-Chrome capture to MP4 with the user's voice. Use this skill when the user wants a new reel "like the
  Cotton Dora video", "same 3D world style", a history reel with a river / valley / village world and cut-out people,
  or gives a topic / script / voice.wav for their daily reel in this style.
---

# 3D World Reel (procedural three.js world + 2D paper cut-out people)

The user's own style. Everything is code: [template/](./template) is a working project (boots with any script),
[examples/cotton-dora/](./examples/cotton-dora) is the finished reference film (`shots.js` = 32 real shots across 3 sets,
`contact_sheet_v3.jpg` shows the look). `<skill>` below = the folder this SKILL.md is in.

| File | Read it when |
|---|---|
| [references/WORKFLOW.md](./references/WORKFLOW.md) | Always - the step-by-step from topic to MP4, with every command |
| [references/API.md](./references/API.md) | Building sets and shots (engine, world kit, nature kit, interiors, people, labels, timing, shot pattern) |
| [references/LESSONS.md](./references/LESSONS.md) | Before writing shots and before EVERY render - the errors already made (labels cut off, tiny, overlapping...) and their fixes |

## Non-negotiables (user's rules for every reel)
- **No linear motion** for entrances, props or camera. Use `spring`, `easeOutBack`, `softBack`, `popIn`, `popInOut` from `src/core/lib.js` (already in the template - do not re-add).
- **2-second rule**: nothing static for more than 2.0 s. Every shot calls `beat(...)` on its visual changes; `node tools/capture.mjs beats` must print `BEATS OK` before any render.
- Every cut, pop and camera key is placed on a spoken word: `Wd('word', line)` - never hard-coded seconds.
- **Every floating label goes through the label fitter** ([template/src/labels.js](./template/src/labels.js)) and `pop()` records `userData.popK`. Then run the **label gate** (`node tools/label_gate.mjs`) - text cut off at the frame edge is the #1 error of this style.

## The flow (details in WORKFLOW.md)
1. **Script first.** Tanglish script (hook → "Enduku?" → crisis → hero → problem → answer → build → payoff → callback), `[N]` shot tags, fact notes with sources. Show it and **wait for the user's OK**.
2. **Wait for the user's voice.wav.** Optionally build shots early on `tools/estimate.py` draft timing, but never render a final from it.
3. `node <skill>/scripts/new_reel.mjs "<project>/reel"` - copies the template (never work inside the skill folder).
4. Audio → `tools/prep_audio.mjs` → `tools/transcribe.py` → hand-write `work/segments.txt` with the REAL script text on whisper's times → `tools/align.py`.
5. Design the topic's world: reshape `nature.js` (river course, banks, fields, landmarks) and `interiors.js` (indoor sets); new looks in `LOOKS`; write `src/shots.js` (replace the starter, copy patterns from the example).
6. Loop: `check` → `beats` → `sheet` → **label gate** → look → fix → repeat. Then `video` → `renders/<Title>_v1.mp4`, copy to the project root. Each feedback round = v2, v3... (keep old versions).

## Quick commands (run inside the project's `reel/` folder; work the same in PowerShell, cmd and bash)
```bash
node tools/prep_audio.mjs "../voice.wav"                     # prints DUR
python tools/transcribe.py work/v16.raw en work/words_en.json
python tools/align.py work/segments.txt
node tools/capture.mjs check            # boot, shot list, captions, errors -> CHECK OK
node tools/capture.mjs beats            # 2-second rule -> BEATS OK
node tools/capture.mjs sheet review/sheet_v1.jpg 0.5 9
node tools/label_gate.mjs "11.2,15.1,28.3"                  # one frame ~0.5-1 s after each label pops -> review/label_gate.jpg
node tools/capture.mjs video renders/Title_v1.mp4 [--draft]  # add start end to render a slice
node tools/capture.mjs preview          # http://127.0.0.1:8765 to watch with sound
node tools/probe.mjs "1,30,60"          # boot time, GPU, ms per frame
```
**Validate each step:** `prep_audio` prints a duration; `align.py` writes `data/words.json`; `check` ends `CHECK OK`; `beats` ends `BEATS OK`;
open every sheet / label grid image and look at it; after `video`, `ffprobe` the MP4 duration (= `DUR`) and pull one frame from it.

Needs Node 22+, ffmpeg + ffprobe on PATH, Chrome or Edge, Python with `faster_whisper`. An 88 s reel = 2639 frames ≈ 19 min to capture.

## Running in Google Antigravity
- Install: `node <skill>/scripts/install.mjs` (global, `~/.gemini/config/skills/`) or `--workspace <project>` (`<project>/.agents/skills/`). Open the **project folder** as the workspace so the reel files are inside it.
- The terminal is PowerShell: use the `node …` / `python …` commands above (no `bash`, `cp -r`, globs). `tools/prep_audio.sh` is only for bash.
- Terminal sandbox: `capture.mjs` launches headless Chrome / Edge and a local `127.0.0.1` server. If it fails with "Chrome did not start" or "boot timeout", allow the command to run outside the sandbox (or set `CHROME=` to the browser path) and retry.
- Reading the skill's `references/` and `examples/` from the global folder may ask for file-access approval - approve it, or install with `--workspace`.
- Run `capture.mjs video` as a long-running / background terminal command and wait for it; do not start a second render meanwhile.
- To look at sheets and frames, open the `.jpg` files (image view) - never skip the visual check.

## Running in Claude Code
Install with `node <skill>/scripts/install.mjs --claude` (`~/.claude/skills/3d-world-reel`). Run long renders with `run_in_background`, read sheets with the Read tool.
