# Lessons + rules (from the Cotton Dora reel, v1 → v2 → v3, on top of the diorama-reel lessons)

Read this before writing shots and before every render. Each item is an error that actually reached a render.

## 1. Floating labels (v2 → v3 — the user: "some above line text in this video not render properly")
Labels are 3D `board()`s placed in the world, so whether they fit depends on the camera. Hand-placed positions broke in 8 of 17 labels:
| Error seen | Example in Cotton Dora v2 | Cause |
|---|---|---|
| Text cut off at the left / right / top edge | "the great famine", SIR ARTHUR COTTON, ISUKA, KALLANAI, "IDI DABBU WASTE!" | label placed beside a person, camera pushes in → board leaves the frame |
| Label never visible | 1852 ANICUT READY | aerial camera never pointed at the label's world position |
| Too small to read on a phone | TAMIL NADU, STILL STANDING | label far from the camera in a wide shot |
| Two labels on top of each other | DOWLESWARAM drawn over 1847 | two labels in one shot projected to the same place |

**Fix (built into the template):** `src/labels.js` → `makeLabelFitter(cam)`. In `shoot()`, after the camera is set:
`FIT.begin(); labels.forEach(b => { if (b.visible && b.parent === scene) { faceCamera(b); FIT.fit(b); } })`.
It measures the label's full-size screen rect and only when needed scales it up to ≥ 190 px tall, scales it down to ≤ 940 px wide,
slides it inside the safe area (x 48-1032, y 110-1400 — above the caption band) and pushes it below a label already placed.
Labels that already fit are untouched. Rules that make it work:
- `pop()` must store `obj.userData.popK = k` (the fitter divides by it, so the spring pop-in still plays and the label does not drift while popping).
- Every shot sets label position AND scale every frame (`pop(L, k).position.set(...)`) — nudges never accumulate.
- Props that are not floating labels (a plan held in a hand, a sign on a post, a portrait) must NOT be fitted: leave them out of `labels` or set `board.userData.skip = true`.
- Still design positions sensibly: place the label where the camera ENDS the move, near the subject, above heads. The fitter is a safety net, not the layout.

**Label gate (do it every version, before the full render):** list each label's pop word, grab one frame ~0.5-1 s after each pop
(`node tools/capture.mjs frames review/lbl "t1,t2,..."`), tile them (`ffmpeg -i s%02d.jpg -vf scale=270:480,tile=8x2 grid.jpg`)
and look: every word of every label fully inside the frame, readable at 270 px wide, not overlapping another label or a face,
not hidden behind terrain / trees. `capture.mjs` frame names are `t12.30.jpg` — copy to `s00.jpg…` first (this ffmpeg build has no glob).

## 2. Captions (v1 → v2)
- v1 captions were too big (92 px) and fought the picture. v2 = "Konaseema style": `CAP = { y: 1500, size: 58, maxW: 760 }`,
  white Inter Black with a dark 11 px edge and soft drop shadow, key words in the accent colour, 1-3 words, spring pop.
- Labels must stay above y 1400 so they never collide with the caption band at y ≈ 1500.

## 3. People (v1 → v2)
- No white paper border around the cut-outs any more — it read as a sticker. Keep the thin warm ink edge only.
- Waist gap: the torso and the lower garment (pants / dhoti / lungi / saree) left a see-through gap at the waist in v1. Lower garments now start
  at `waist - 8…10` and the torso ends at `waist + 8` so they overlap. When adding a new costume, overlap the parts by ≥ 8 px.
- New costume parts made for this reel: `hair: 'topee'` (sola topee), `'crown'`, `uniform`/`collar`/`belt` (Madras Engineers red coat
  with cross-belts), `bare`, `thin` (famine), `jewel`, `thread`, `sideburns`. A horse + rider (`new Person(look, { horse: true })`).

## 4. World + story
- Each reel gets its own world. Cotton Dora's valley (`nature.js`) is the Godavari: river flowing +x to the sea, the anicut at x = 0, canal north,
  paddy plots, village at (-96, -90), a "Kaveri" reach at x = -300 for Kallanai. For a new place, reshape `zc()`, `height()`, masks and landmarks — do not just reuse the Godavari.
- State changes carry the story: `green` 0 → 1 (famine brown → green delta), river level `wUp/wDn`, `build` 0 → 1 (anicut rising), `flood`, `grow` (paddy).
  Show the change literally on the word ("Endipoyina bhoomi … pachani" = green sweeps across in that shot).
- Time of day per beat: `famine` (dusty), `dawn` (beginning), `noon`, `golden` (achievement), interiors with their own tint (`home`, `museum`).
- Aerials need `aperture: 0` (no DOF) and `box: 70-80` (shadow box) or the shadows go blocky.
- Three sets were enough for 88 s: HOME (pooja room + meal — the hook and the callback), VALLEY (the whole story), MUSEUM (proof today).

## 5. Timing + beats
- Everything on `Wd('word', line)`; `Wn('word', line, n)` for the n-th repeat of a word in a line. Cuts land 0.06-0.1 s before the first word.
- ~1 shot per 2.7 s (32 shots / 88 s). Shots over ~4 s need 2+ internal beats; `beats` must print `BEATS OK`.
- Whisper on Tanglish gives good times, wrong text — always write the real script text into `work/segments.txt`.

## 6. Render + deliver
- `check`, `beats` and the label gate before every full render. Render in the background (~19 min for 88 s).
- After rendering, spot-check the MP4 itself (`ffmpeg -ss 56 -i out.mp4 -frames:v 1 check.jpg`) on a frame that was broken before, and `ffprobe` the duration.
- Deliver `<Title_With_Underscores>_vN.mp4` in the project root, keep every version, say what changed and what did not.
- When the user asks to fix one thing ("remaining don't change it"), change only that system and prove the rest is identical (labels that already fit are untouched by the fitter).
