// STARTER shot list — one shot per script line on the procedural river valley (nature.js), so the template renders
// with ANY script. Replace it with the reel's real shot list (examples/cotton-dora/shots.js is the full 32-shot film).
// Rules: every cut / pop / camera key sits on a spoken word: Wd('word', line). No linear motion. A beat every < 2 s.
// Floating labels go through makeLabelFitter() (src/labels.js) so they never run off the frame, shrink to
// unreadable, or stack on each other.
import * as THREE from 'three';
import { clamp, lerp, eio, spring, softBack, easeOutBack, popIn, popInOut } from './core/lib.js';
import { T, lineWords } from './core/timing.js';
import * as WD from './world.js';
import { V3 } from './world.js';
import { Person } from './people.js';
import * as N from './nature.js';
import { makeLabelFitter } from './labels.js';

const mix = (a, b, k) => a.clone().lerp(b, k);
const talk = (t, on = 1) => (on ? 0.3 + 0.7 * Math.abs(Math.sin(t * 13)) * (0.6 + 0.4 * Math.sin(t * 5.3)) : 0);
const blink = (t, off = 0) => (((t + off) % 3.1) < 0.12 ? 1 : 0);
const H = N.height;

// cast: painted paper cut-outs (see people.js header for every look option)
export const LOOKS = {
  farmer: { skin: '#8A5A3C', hair: 'short', shirt: '#F1EEE6', lower: 'lungi', lowerCol: '#2F4E8C', lowerCol2: '#DCE3F0', check: true, towel: '#B8322E', mustache: true },
  elder: { skin: '#7A4E34', hair: 'grey', banian: true, shirt: '#F4F1EA', lower: 'dhoti', lowerCol: '#F2EEE4', border: '#C9A13B', mustache: true },
  amma: { skin: '#9A6444', hair: 'bun', lower: 'saree', sareeCol: '#2E7A4A', sareeBorder: '#E2B33C', blouse: '#C8452E' },
  officer: { skin: '#EBC8AA', hair: 'topee', hairCol: '#8A6A44', capCol: '#EFE8D6', uniform: '#A8262A', collar: '#1F2A44', lower: 'pants', lowerCol: '#EDE8DC', mustache: true, sideburns: '#8A6A44' },
};
// cut-outs are unlit (MeshBasic) — tint them to match each time of day so they sit in the light
export const TINT = { dawn: '#FFE6D0', noon: '#FFFFFF', golden: '#FFD2B4', storm: '#8D97A8', night: '#7D8CB0', sunset: '#FFD2B4' };
Object.assign(WD.TOD, {
  golden: { top: '#3A66A8', hor: '#FFC98A', bot: '#E8A870', sun: '#FFC48A', sunI: 3.0, sunDir: [-0.8, 0.2, 0.45], hemiS: '#C8D2E8', hemiG: '#6A5038', hemiI: 0.75, fog: '#F2C8A0', fogD: 0.0028, exposure: 1.0, glow: '#FFA860' },
});

export function buildShots(E) {
  const S = [], CUES = [], BEATS = new Set();
  const cam = new THREE.PerspectiveCamera(40, 1080 / 1920, 0.05, 4000);
  const FIT = makeLabelFitter(cam);
  const add = (id, at, note, draw, trans) => S.push({ id, at, note, draw, trans });
  const beat = (...ts) => ts.forEach((x) => BEATS.add(+x.toFixed(2)));
  const labels = [];                                  // every floating board — faced to camera + fitted each frame
  /** camera from→to and target at→at2 over k (0..1, already eased); look = engine look + fov/roll/shake */
  const shoot = (scene, people, from, to, at, at2, k, look = {}) => {
    if (cam.fov !== (look.fov || 40)) { cam.fov = look.fov || 40; cam.updateProjectionMatrix(); }
    cam.position.copy(mix(from, to, k)); const tg = at2 ? mix(at, at2, k) : at; cam.lookAt(tg);
    if (look.roll) cam.rotateZ(look.roll);
    if (look.shake) { cam.position.x += Math.sin(look.t * 53) * look.shake; cam.position.y += Math.sin(look.t * 71) * look.shake; }
    cam.updateMatrixWorld();
    people.forEach((p) => p.group.visible && p.face(cam));
    FIT.begin();
    labels.forEach((b) => { if (b.visible && b.parent === scene) { b.rotation.y = Math.atan2(cam.position.x - b.position.x, cam.position.z - b.position.z); FIT.fit(b); } });
    window.__last = { scene, cam };
    E.render(scene, cam, { bloom: 0.3, aperture: 0.0012, maxblur: 0.006, ...look, focus: look.focus ?? cam.position.distanceTo(look.focusAt || tg) });
  };
  // pop MUST record popK — the label fitter measures the full-size label, so the spring pop-in still plays
  const pop = (obj, k, base = 1) => { obj.visible = k > 0.001; obj.scale.setScalar(Math.max(0.001, k * base)); obj.userData.popK = Math.max(0.001, k); return obj; };

  // ═════════ SET · RIVER VALLEY (terrain, river, grass, trees, rocks, clouds, birds) ═════════
  const VL = WD.outdoor(E, { shadowBox: 30 }), vl = VL.scene; WD.textures();
  vl.add(N.terrain());
  const upR = N.riverRibbon(-1900, N.WEIR_X), dnR = N.riverRibbon(N.WEIR_X, 900); vl.add(upR, dnR, N.sea());
  vl.add(N.grass(), N.reeds(), N.rocks());
  Object.entries(N.forestPoints()).forEach(([k, pts], i) => vl.add(N.trees(k, pts, i + 1)));
  const clouds = N.clouds(); vl.add(clouds);
  const birds = N.birds(14); vl.add(birds);
  const farmer = new Person(LOOKS.farmer, { height: 1.7 }), elder = new Person(LOOKS.elder, { height: 1.62 }), officer = new Person(LOOKS.officer, { height: 1.78 });
  const people = [farmer, elder, officer]; people.forEach((p) => vl.add(p.group));
  const lbl = (lines, o) => { const b = WD.board(lines, { lit: true, ...o }); vl.add(b); labels.push(b); return b; };
  const title = lbl([document.title || 'YOUR TITLE', 'a 3D world reel'], { w: 2.6, h: 0.9, bg: 'rgba(40,20,10,0.78)', fg: '#FFE2A0', sizes: [110, 52], radius: 40 });
  const qBoard = lbl('?', { w: 0.6, h: 0.6, bg: '#FFD43B', fg: '#2A1A10', radius: 140 });

  const showV = (o = {}) => {
    const t = o.t || 0, green = o.green ?? 1, tod = o.tod || 'dawn';
    N.TER.uGreen.value = green; N.VEG.uGreen.value = green; N.VEG.uTime.value = t; N.VEG.uWind.value = 1; N.VEG.uGrow.value = lerp(0.45, 1, green); N.setCanopy(green);
    N.PADDY.value = 0; upR.userData.level(o.wUp ?? -0.9); dnR.userData.level(o.wUp ?? -0.9);
    WD.animWater(t); WD.TEX.ripple.offset.set(t * 0.05, t * 0.006);
    labels.forEach((b) => (b.visible = false)); people.forEach((p) => { p.show(false); p.mat.color.set(TINT[tod] || '#FFFFFF'); });
    VL.focusAt.copy(o.sunAt || V3(-40, 0, -58)); VL.setTOD(tod, null, 0, { stars: 0 }); vl.fog.density *= 0.55;
    clouds.userData.tint('#FFFFFF', 0.8); birds.visible = true; birds.userData.update(t, V3(-40, 22, -70), cam);
  };
  const look = (o = {}) => ({ exposure: VL.look.exposure, bloom: 0.22, bloomThreshold: 0.88, vignette: 0.22, sat: 1.1, ...o });

  // ═════════ SHOTS · one per script line (STARTER — replace with the real shot list) ═════════
  const x = -40, z = -58, y0 = H(x, z);                 // a spot on the north bank, river in front (+z)
  const CAMS = [ // [from, to, at, at2] relative to the spot — alternate wide crane / mid push / low close-up
    [V3(-14, 16, 34), V3(-4, 3, 10), V3(0, 0, -4), V3(0, 1.2, 0)],
    [V3(3.5, 1.9, 6.5), V3(2.2, 1.7, 4.8), V3(0, 1.3, 0), V3(0, 1.4, 0)],
    [V3(-4, 1.2, 6), V3(-2.4, 1.0, 4.4), V3(-0.4, 1.4, 0), V3(0, 1.5, 0)],
  ];
  const at0 = (v) => V3(x + v.x, y0 + v.y, z + v.z);
  T.lines.forEach((ln, i) => {
    const ws = lineWords(i); if (!ws.length) return;
    const at = i === 0 ? 0 : ln.start - 0.08, tod = ['dawn', 'noon', 'golden'][i % 3];
    add(`S${String(i + 1).padStart(2, '0')}`, at, `line ${i}: ${ln.text.slice(0, 40)}`, (lt, d, t, blit) => {
      showV({ t, tod });
      const hits = []; ws.forEach((w) => { if (!hits.length || w.s - hits[hits.length - 1] >= 1.4) hits.push(w.s); });
      for (let h = hits[hits.length - 1] + 1.6; h < at + d - 0.3; h += 1.6) hits.push(h);   // fill the silent tail (2-second rule)
      beat(...hits);
      const nHit = hits.filter((h) => t >= h).length, moods = ['neutral', 'worried', 'happy', 'proud', 'shock', 'laugh'];
      farmer.show(true).at(x, y0, z).set({ mood: moods[(i + nHit) % moods.length], blink: blink(t), talk: talk(t, t < ln.end), armL: [12, 10], armR: nHit % 2 ? [150, 10] : [24, 40], look: [0.2, 0] });
      elder.show(true).at(x - 1.6, H(x - 1.6, z - 1.2), z - 1.2).set({ mood: nHit > 1 ? 'laugh' : 'neutral', blink: blink(t, 1.3), armL: [8, 6], armR: [10, 10] });
      officer.show(i % 2 === 1).at(x + 1.7, H(x + 1.7, z - 0.8), z - 0.8).set({ mood: 'proud', blink: blink(t, 2.1), armL: [20, 30], armR: [70, 50] });
      if (i === 0) pop(title, easeOutBack(popIn(lt, 0.3, 0.7))).position.set(x + 0.6, y0 + 2.6, z - 0.6);
      if (/\?/.test(ln.text)) pop(qBoard, easeOutBack(popInOut(t, ws[0].s, ln.end))).position.set(x + 0.5, y0 + 2.2, z + 0.2);
      const [from, to, a, a2] = CAMS[i % CAMS.length];
      const k = i % 3 === 0 ? softBack(lt / d) : eio(clamp(lt / d)) * 0.6 + 0.4 * spring(lt / Math.max(0.5, d));
      shoot(vl, people, at0(from), at0(to), at0(a), at0(a2), k, look({ aperture: i % 3 === 0 ? 0 : 0.0016, t, fov: 42 }));
      blit();
    });
  });

  S.forEach((s) => BEATS.add(+s.at.toFixed(2)));
  window.OP._beats = () => [...BEATS].sort((a, b) => a - b);
  return { shots: S, cues: [] };
}
