# Workflow: topic → finished MP4

Project layout (one folder per reel, e.g. `D:\downloads\daily vedios\<month>\<date>\<topic> reel\`):
```
<topic> reel/
  script.txt                 the approved Tanglish script + fact notes
  voice.wav                  the user's recording (any name)
  <Title>_v1.mp4, _v2.mp4    deliverables, copied up from reel/renders
  reel/                      copy of the skill's template/
    index.html  script.json  src/  tools/  vendor/  fonts/
    data/  lines.json words.json mix.wav (cues.json)
    work/  voice48.wav v16.raw words_en.json segments.txt
    review/ sheets, label grids, frames      renders/ mp4s
```

## 1. Script (wait for OK)
- Tanglish = Telugu in Latin letters + common English words. Simple spoken words.
- Shape that worked for Cotton Dora (15 lines, ~175 words → 88 s at the user's pace):
  hook image (a British engineer's photo in the pooja room) → "Enduku?" → crisis with a date and a name (1833, Dokkala Karuvu) →
  the waste (water runs to the sea) → the hero arrives → the problem (sand riverbed) → the answer from history (Kallanai) →
  the build (1847, thousands of coolies) → the doubters ("idi dabbu waste") → done (1852) → the payoff (10 lakh acres, Rice Bowl) →
  proof today (museum) → the people's name for him (Cotton Dora) → callback to the viewer's own plate.
- Tag shots `[1] … [15]`. Add FACT NOTES (dates, numbers, sources) and check them before showing. Warn if it will run past ~60 s.
- Save as `script.txt` in the project root. Show it, wait for approval and the voice.

## 2. Set up the project
```bash
node "<skill>/scripts/new_reel.mjs" "<project>/reel"     # <skill> = this skill's folder (~/.gemini/config/skills/3d-world-reel, .agents/skills/3d-world-reel or ~/.claude/skills/3d-world-reel)
```
Before the voice exists: `work/script.txt` = optional `TITLE` / `KEYS` / `ACCENT` rows + one script line per row, then
`python tools/estimate.py work/script.txt` → draft timing so the world and shots can be built and previewed.

## 3. Voice → timing
```bash
cd "<project>/reel"
node tools/prep_audio.mjs "../<voice>.wav"           # prints the duration, writes data/mix.wav + work/v16.raw (bash alt: tools/prep_audio.sh)
python tools/transcribe.py work/v16.raw en work/words_en.json
```
Write `work/segments.txt` by hand (format: header of `tools/align.py`; the real one is `examples/cotton-dora/segments.txt`):
`TITLE`, `DUR`, `KEYS` (caption highlight words: names, places, dates, numbers), `ACCENT #RRGGBB`, then `line | start | end | real text` per phrase.
```bash
python tools/align.py work/segments.txt              # -> data/lines.json, data/words.json, script.json
```
Captions must match what the user SAID, not the script, if they differ.

## 4. Build the world + film
- Shot table first: id, start word, set, what we see, camera move, what pops on which word, which label. ~1 shot per 2.7 s.
- World: adapt `src/nature.js` to the topic's place (river course `zc`, `height()`, field / village masks, landmarks like the anicut,
  Kallanai, gopuram) and `src/interiors.js` for indoor sets (home, museum, office...). Keep the recipe: PBR materials, canvas textures,
  instancing for anything repeated, everything a pure function of `t`.
- Cast: add looks to `LOOKS` in shots.js; new costume parts go in `people.js` `drawPerson` (overlap garment parts ≥ 8 px at the waist).
- Labels: `lbl(lines, opts)` creates lit boards, adds them to the `labels` list → faced to camera + fitted every frame.
- Shot pattern in API.md. One `show…()` per set that resets everything (props, labels, people, sky, water, growth).

## 5. Check loop (every version)
```bash
node tools/capture.mjs check     # CHECK OK; also lists shot lengths: flag any shot > 4 s
node tools/capture.mjs beats     # BEATS OK (longest gap <= 2.0 s)
node tools/capture.mjs sheet review/sheet_v1.jpg 0.5 9
```
Then the **label gate** (LESSONS.md §1): `node tools/label_gate.mjs "<pop time + 0.5..1 s for every label>"` → open `review/label_gate.jpg` and read every label.
Also look for: heads / feet cut in mids, caption over a face, people floating or sunk, people standing in water, black or empty
frames, two same-looking shots in a row, flat colour. Fix, re-sheet, keep every sheet.

## 6. Render and deliver
```bash
node tools/capture.mjs video renders/<Title>_v1.mp4 --draft   # quick look (optional)
node tools/capture.mjs video renders/<Title>_v1.mp4           # final, crf 18, with data/mix.wav
node -e "require('fs').copyFileSync('renders/<Title>_v1.mp4', '../<Title>_v1.mp4')"   # or cp / Copy-Item
```
Run the final as a background / long-running terminal command (~19 min for 88 s). Then spot-check the MP4 (`ffmpeg -ss <t> -i out.mp4 -frames:v 1 check.jpg` on a frame that was
broken before) and `ffprobe` the duration (must equal `DUR`). Report the path, length and what changed.

## 7. Feedback rounds
Each round → next version (`_v2`, `_v3`), keep the previous MP4, change only what was asked, say what stayed the same.
