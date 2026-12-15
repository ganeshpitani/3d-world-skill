---
name: 3d-world-reel
description: Make a 9:16 Telugu Tanglish (or any language) voiceover history / explainer reel in the user's "3D World" style - a fully procedural three.js natural world (heightmapped terrain with a river, sandbars, banks, canal, paddy plots, instanced trees / grass / reeds / rocks, clouds, birds, sea, plus interiors like a pooja room or a museum) with painted 2D paper cut-out Indian and British characters standing in it, floating 3D labels that auto-fit inside the frame, word-synced small captions with keyword highlight, spring/softBack camera moves and a beat every < 2 s. Built from the Cotton Dora - Dowleswaram Anicut reel (v3, 87.95 s, 32 shots). Pure code (no AI images), headless-Chrome capture to MP4 with the user's voice. Use when the user wants a new reel "like the Cotton Dora video", "same 3D world style", a history reel with a river / valley / village world and cut-out people, or gives a topic / script / voice.wav for their daily reel in this style.
---

# 3D World Reel (procedural three.js world + 2D paper cut-out people)

The user's own style, grown out of `diorama-reel`. Everything is code: `template/` is a working project (boots with any
script), `examples/cotton-dora/` is the finished reference film (`shots.js` = 32 real shots across 3 sets,
`contact_sheet_v3.jpg` shows the look).

| File | Read it when |
|---|---|
| `references/WORKFLOW.md` | Always - the step-by-step from topic to MP4, with every command |
| `references/API.md` | Building sets and shots (engine, world kit, nature kit, interiors, people, labels, timing, shot pattern) |
| `references/LESSONS.md` | Before writing shots and before EVERY render - the errors already made (labels cut off, tiny, overlapping...) and their fixes |

## Non-negotiables (user's global rules)
- **No linear motion** for entrances, props or camera. Use `spring`, `easeOutBack`, `softBack`, `popIn`, `popInOut` from `src/core/lib.js` (already in the template - do not re-add).
- **2-second rule**: nothing static for more than 2.0 s. Every shot calls `beat(...)` on its visual changes; `node tools/capture.mjs beats` must print `BEATS OK` before any render.
- Every cut, pop and camera key is placed on a spoken word: `Wd('word', line)` - never hard-coded seconds.
- **Every floating label goes through the label fitter** (`src/labels.js`) and `pop()` records `userData.popK`. Then check one frame per label pop (see LESSONS.md "Label gate") - text cut off at the frame edge is the #1 error of this style.

## The flow (details in WORKFLOW.md)
1. **Script first.** Tanglish script (simple words, hook → "Enduku?" → crisis → hero → problem → answer → build → payoff → callback), `[N]` shot tags, fact notes with sources. Show it and **wait for the user's OK**.
2. **Wait for the user's voice.wav.** Optionally build shots early on `tools/estimate.py` draft timing, but never render a final from it.
3. Copy `template/` into the new project folder as `reel/` (never work inside `~/.claude/skills`).
4. Audio → `tools/prep_audio.sh` → `tools/transcribe.py` → hand-write `work/segments.txt` with the REAL script text on whisper's times → `tools/align.py`.
5. Design the topic's world: reshape `nature.js` (river course, banks, fields, landmarks) and `interiors.js` (indoor sets) for the new place; new looks in `LOOKS`; write `src/shots.js` (replace the starter, copy patterns from `examples/cotton-dora/shots.js`).
6. Loop: `check` → `beats` → `sheet` → **label gate** → look → fix → repeat. Then `video` → `renders/<Title>_v1.mp4`, copy to the project root. Each feedback round = v2, v3... (keep old versions).

## Quick commands (run inside the project's `reel/` folder)
```bash
bash tools/prep_audio.sh "../voice.wav"
python tools/transcribe.py work/v16.raw en work/words_en.json
python tools/align.py work/segments.txt
node tools/capture.mjs check            # boot, shot list, captions, errors -> CHECK OK
node tools/capture.mjs beats            # 2-second rule -> BEATS OK
node tools/capture.mjs sheet review/sheet_v1.jpg 0.5 9
node tools/capture.mjs frames review/lbl "11.2,15.1,28.3"     # one frame ~1 s after each label pops
node tools/capture.mjs video renders/Title_v1.mp4 [--draft]   # add start end to render a slice
node tools/capture.mjs preview          # http://127.0.0.1:8765 to watch with sound
node tools/probe.mjs "1,30,60"          # boot time, GPU, ms per frame
```
Needs Node 22+, ffmpeg, Chrome or Edge, Python with `faster_whisper`. An 88 s reel = 2639 frames ≈ 19 min to capture - run it in the background.
