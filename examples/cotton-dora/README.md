# Cotton Dora - Dowleswaram Anicut (v3, 87.95 s, 32 shots)

The reference film for this skill: `Cotton_Dora_v3.mp4`.

| File | What |
|---|---|
| `script.txt` | the approved Tanglish script + fact notes |
| `segments.txt` | the hand-written timing (whisper times + real text) → `tools/align.py` |
| `script.json` | title, caption key words, accent colour |
| `shots.js` | the full film: 3 sets (HOME, VALLEY, MUSEUM), 32 shots, 17 labels, with the v3 label fitter inline |
| `contact_sheet_v3.jpg` | one frame every 2.5 s of the final MP4 |

To rebuild it: copy `template/` to `reel/`, copy `shots.js` over `reel/src/shots.js`, put `segments.txt` in `reel/work/`,
run `prep_audio.sh` on the voice, then `python tools/align.py work/segments.txt` and `node tools/capture.mjs video`.
The example's `shots.js` has the label fitter written inline (that's where it was first made). New reels should use
`src/labels.js` (`makeLabelFitter`) as the starter does.
