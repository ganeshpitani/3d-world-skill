# API - what's in the template

Frames are a **pure function of time**: `draw(t)` must give the same picture for the same `t` (capture jumps around).
Never use `Math.random()` or `performance.now()` in shots - use `rnd(i)` and `t`.

## src/main.js (don't usually edit)
Finds the shot whose `at <= t`, calls `sh.draw(lt, d, t, blit)` (lt = time inside the shot, d = shot length, t = film time),
adds a 0.16 s warm flash into each cut, fades in/out, then draws the caption. Exposes `window.OP` for capture.
`script.json` → `title` (also `document.title`), `keys` (caption highlight words), `accent` (highlight colour).

## src/core/lib.js - math + motion
`clamp lerp seg eo eio eob rnd(i) TAU` and the weighted motion set: `spring(t)` (props, people jumping in), `easeOutBack(t)`
(labels), `softBack(t)` (**camera push-ins / crane-downs**), `popIn(lt, t0, dur=.7)`, `popInOut(t, t0, t1, dur=.6)`.
`eio` only for long camera travels between two framed positions.

## src/core/timing.js - the voice clock
`T.dur, T.lines[i] {text,start,end}, T.words[] {w,line,s,e}` · `L(i)` · `Le(i)` · `Wd('word', line)` (first word in that line
starting with that prefix - throws if missing, so script drift is caught) · `lineWords(i)`.
Cotton Dora adds `Wn('word', line, n)` (n-th match) inside shots.js.

## src/core/engine.js - the look
`makeEngine(canvas)` → `E.render(scene, camera, look)`: NeutralToneMapping, PCF soft shadows, env map, bokeh DOF, bloom, grade.
`look = { bloom, bloomThreshold, focus, focusAt, aperture (0 for aerials, .001 wide … .006 macro), maxblur, exposure, vignette, grain, sat, warm }`.
Fast drafts: `QS='&res=0.6' node tools/capture.mjs …` (also `&aa=0`, `&shadow=1024`).

## src/captions.js - "Konaseema style" captions
`CAP = { y: 1500, size: 58, maxW: 760 }`. 1-3 words, break on punctuation / pauses > 0.25 s / 15 chars, white Inter 900 with an
11 px dark edge + drop shadow, `keys` words in `ACCENT`, spring pop 0.82 → 1. Keep every label above y 1400.

## src/labels.js - floating labels that always fit (NEW, from the v3 fix)
`makeLabelFitter(cam, opts?)` → `{ begin(), fit(board) }`. `SAFE = { x0: 48, x1: 1032, y0: 110, y1: 1400, minH: 190, maxW: 940, gap: 16 }`.
Call `begin()` once per frame, then `fit(b)` for every visible label after the camera is set (see `shoot()` in the starter).
Needs `pop()` to set `obj.userData.popK`. Skip a board with `board.userData.skip = true`. See LESSONS.md §1.

## src/world.js - the base kit
| Piece | Notes |
|---|---|
| `outdoor(E, {shadowBox})` | scene + sky dome + sun + hemi + fog. `.setTOD(name, tod2, k, {stars, flash})`; `.focusAt`; `.look.exposure`. Add presets with `Object.assign(WD.TOD, { famine: {...}, golden: {...} })` (both in the Cotton example). |
| `textures()` → `TEX.*`, `canvasTex(w,h,draw,{repeat})`, `merge(geos)` | procedural textures. |
| `waterMat(col, {rough, normal, env})`, `animWater(t)` | reflective rippled water. |
| `board(lines, {w,h,bg,fg,lit,sizes,post,radius,accent})` | canvas text boards: labels, speech bubbles, title cards. `lit: true` for labels. |
| `paddy`, `palm(seed,h)` (`.userData.sway(t)`), `hut()`, `milestone()`, `pondField`, `truck`, `crane`, `ship`, … | inherited from diorama-reel. |

## src/nature.js - the procedural valley (Godavari in Cotton Dora - reshape it per topic)
- Layout constants: `RW` river half-width, `zc(x)` river centre line, `canalX(z)`, `SEA`, `WEIR_X`, `WEIR_Z0/1`, `KAL_X`, `fieldMask`, `villageMask`.
- `height(x, z)` ground height - **always stand people / props at `H(x, z)`**. `ground()`, `vnoise`, `fbm`, `ss`.
- `terrain()` heightmapped ground with shader: `TER.uGreen` (0 famine brown → 1 green), cracks.
- Vegetation (instanced, wind + growth uniforms in `VEG.uTime/uGreen/uGrow/uWind`): `grass()`, `reeds()`, `paddyPlots({...})` (`PADDY.value` growth),
  `trees(kind, pts, seed)` + `forestPoints()`, `setCanopy(green)`.
- Water: `riverRibbon(xa, xb, col)` (`.userData.level(y)`), `sea()`, `canalWater()` (`.userData.set(level, front, t)`).
- Landmarks: `anicut()` (`.userData.set(build 0..1, flow 0..1, t)`), `headSluice()` (`.userData.lift(k)`), `kallanai()`, `gopuram()`.
- Props + fx: `rocks()`, `bamboo(n)`, `stonePile(n)` (`.userData.place(fn)`), `limeKiln()`, `tent()`, `boat()`, `smoke(n)` (`.userData.update(t, rise, spread, size)`),
  `clouds()` (`.userData.tint(col, o)`), `birds(n)` (`.userData.update(t, centre, cam)`).

## src/interiors.js - indoor sets + small props
`homeSet(E)` (pooja room, lamp, cabinet, banana-leaf meal with rice heap + ghee + steam), `museumSet(E)` (`{ scene, vit, tv, model, th, banner, big, plan }`),
`portraitTex`, `devotionalTex`, `frame`, `garland`, `theodolite`, `riceHeap`, `bananaLeaf`, `steam`, `diya` (`.userData.flicker`), `statue`, `riceBowl` (`.userData.set(k)`), `COTTON_LOOK`.

## src/people.js - painted paper cut-out people
`new Person(look, {height, horse, res})` → `.at(x,y,z)` `.show(bool)` `.set(state)`; `.mat.color.set(tint)`; `.flip`; `face(cam)` is called by `shoot()`.
- look: `skin hair(short|bun|grey|cap|net|turban|topee|crown) hairCol capCol bandCol shirt shirtCheck sleeve banian bare thin coat uniform collar belt
  gloves mask towel mustache beard sideburns jewel thread lower(lungi|dhoti|pants|saree) lowerCol lowerCol2 check border sareeCol sareeBorder blouse`.
- state: `mood: neutral|happy|laugh|shock|sad|worried|proud|angry`, `look:[dx,dy]`, `blink`, `talk`, `tears`, `sweat`, `armL/armR: [shoulder°, elbow°]`,
  `walk`, `lean`, `bob`, `tilt`, `holdL/holdR: HOLD.*` (torch tray basket fork money box; Cotton adds staff book plan sand in shots.js).
- Cut-outs are unlit → tint per time of day with `TINT[tod]`.

## src/shots.js - the shot pattern
```js
add('S05', W('Dokkala', 2) - 0.08, 'what we see (shows in check)', (lt, d, t, blit) => {
  showV({ t, tod: 'famine', green: 0 });                 // reset the set: every prop, label, person, sky, water, growth
  beat(W('Karuvu', 2));                                  // the visual changes in this shot (2-second rule)
  P(farmer, x, z).set({ mood: 'sad', blink: blink(t) }); // P = show + stand on H(x, z)
  pop(Ldokkala, easeOutBack(popIn(t, W('Dokkala', 2), 0.6))).position.set(x + 0.6, H(x, z) + 1.3, z - 1.2);   // label ON the word
  const k = softBack(lt / d);
  shoot(vl, people, camFrom, camTo, target, target2, k, lookV({ aperture: 0.0026, t, fov: 36 }));   // fits labels, renders
  blit();                                                // 3D frame → 2D canvas (captions go on top)
});
```
`shoot()` also takes `fov`, `roll`, `shake` (+ `t`). Debug: `window.OP.ray = (t) => …` (in the example) + `node tools/capture.mjs ray "12.5"`.
