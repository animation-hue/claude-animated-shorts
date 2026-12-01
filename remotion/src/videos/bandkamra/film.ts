// @ts-nocheck
// "स्कूल का बंद कमरा" - the approved storyboard (Style A), animated: 41 shots timed to the voice track (voiceEnv.ts, s).
// Every frame redraws the shot's painter (scenes.ts) with time-varying parameters, inside a camera transform
// (push-ins, tilts, Dutch angles, shakes), then grain + vignette in screen space.
import { LINES, VOICE, VOICE_TOTAL } from "./voiceEnv";
import * as S from "./scenes";
const { A, W, H } = S;
const person = A.person;
export const FPS = 24;
export const TOTAL = Math.ceil((VOICE_TOTAL + 0.4) * FPS);
const clamp01 = (x) => Math.max(0, Math.min(1, x));
const sm = (x) => { const u = clamp01(x); return u * u * (3 - 2 * u); };
const lerp = (a, b, k) => a + (b - a) * k;
const L = (id) => LINES.find((l) => l[0] === id);

/** mouth opening 0..1 while speaker `sp` has a line at t (voice envelope) */
const talk = (sp, t) => { const on = LINES.some(([, s, a, b]) => s === sp && t >= a && t < b); if (!on) return 0; const f = Math.round(t * FPS); return (VOICE[Math.min(VOICE.length - 1, f)] ?? 0) / 100; };
/** 3-frame blinks every 2.5-4.5 s, offset per character */
const blink = (t, k) => { const p = 2.6 + (k % 3) * 0.7, x = (t + k * 1.37) % p; return x < 3 / FPS; };
const opt = (sp, t, k, extra = {}) => ({ talk: talk(sp, t), blink: blink(t, k), ...extra });

/** camera: look at (x, y) with zoom k and roll r (radians) */
const cam = (g, x, y, k, r, fn) => { g.save(); g.translate(W / 2, H / 2); if (r) g.rotate(r); g.scale(k, k); g.translate(-x, -y); fn(); g.restore(); };
/** decaying camera kick after each hit time */
const kick = (t, hits, amp = 14) => { let a = 0; for (const h of hits) { const d = t - h; if (d >= 0 && d < 0.5) a += amp * (1 - d / 0.5) ** 2 * Math.sin(d * 70); } return a; };
const PH = (t) => ({ ring: t });

// voice line starts we sync to
const T = Object.fromEntries(LINES.map((l) => [l[0], l[2]]));
const KNOCK1 = [34.3, 35.25, 36.2], KNOCK2 = [118.3, 119.25, 120.2], BANGS = [222.6, 223.6, 224.6];
export const SFX_TIMES = { KNOCK1, KNOCK2, BANGS, steps: 84.4, chimes: 181.5, bell: 187.5, slide: 203.6, creak: 230.4, bones: 251.0, flicker: 275.0, gust: 285.0, sting: 327.6 };

// [start s, draw(g, t, u)] - u = progress through the shot
type Shot = [number, (g: CanvasRenderingContext2D, t: number, u: number) => void, string?];
const SHOTS: Shot[] = [
  // ==== 1 the school at midnight
  [0, (g, t, u) => cam(g, 960, 600, lerp(1.0, 1.16, sm(u)), 0, () => S.extNight(g, { lit: false, drift: t * 7, sway: 0.03 * Math.sin(t * 0.9) })), "night"],
  [11.8, (g, t, u) => cam(g, 1150, 520, lerp(1.7, 1.95, sm(u)), 0, () => S.extNight(g, { lit: t >= 14.2, drift: t * 7, sway: 0.03 * Math.sin(t * 0.9) })), "night"],
  [24.0, (g, t, u) => cam(g, 960, 470 + 6 * Math.sin(t * 1.3), lerp(1.0, 1.45, sm(u)), 0.01 * Math.sin(t * 0.7), () => S.corr(g)), "night"],
  [30.6, (g, t, u) => { const k = kick(t, KNOCK1, 10); cam(g, 960 + k, 500, lerp(1.0, 1.1, u), 0, () => S.door(g, { light: true, knock: KNOCK1.some((h) => t >= h && t < h + 0.18) })); }, "night"],
  // ==== 2 the new teacher, the principal's office
  [37.5, (g, t, u) => cam(g, 960, 640, lerp(1.0, 1.08, u), 0, () => { S.extDay(g); S.day(); const k = clamp01((t - 37.8) / 9); person(g, lerp(700, 960, k), 1060, 380, "amit", "stand", "smile", { step: k < 1 ? t * 1.6 : undefined, blink: blink(t, 1) });
    person(g, 1400, 1000, 200, "riya", "stand", "smile", { skin: "#c98d66" }); person(g, 1300, 1010, 210, "boy", "stand", "smile", { skin: "#e0aa80" }); person(g, 560, 1000, 200, "boy", "stand", "smile", { skin: "#b97a52" }); }), "day"],
  [49.0, (g, t, u) => cam(g, 1150, lerp(700, 440, sm(u)), 2.2, 0, () => S.extDay(g)), "day"],
  [58.3, (g, t, u) => cam(g, 960, 560, lerp(1.0, 1.06, u), 0, () => S.office(g, { aopt: opt("A", t, 1), popt: opt("P", t, 2) })), "day"],
  [62.8, (g, t, u) => cam(g, 960, 540, lerp(1.0, 1.05, u), 0, () => { S.office(g, { principal: false, amit: false }); S.day(); person(g, 960, 170 + 2700, 2700, "principal", "stand", "stern", opt("P", t, 2)); }), "day"],
  [68.8, (g, t, u) => cam(g, 960, 540, lerp(1.0, 1.05, u), 0, () => { S.office(g, { principal: false, amit: false }); S.day(); person(g, 960, 170 + 2700, 2700, "amit", "stand", "sad", opt("A", t, 1)); }), "day"],
  [72.0, (g, t, u) => cam(g, 960, 560, 1.0, 0, () => { const k = clamp01((t - 77.0) / 2.6); S.office(g, { px: lerp(1180, 2150, sm(k)), pexpr: "stern", aexpr: "sad", popt: opt("P", t, 2, { step: k > 0 && k < 1 ? t * 1.5 : undefined }), aopt: opt("A", t, 1) }); }), "day"],
  // ==== 3 the first night
  [80.0, (g, t, u) => cam(g, 960, 600, lerp(1.0, 1.12, u), 0, () => S.staffNight(g, { aopt: opt("A", t, 1) })), "night"],
  [84.0, (g, t, u) => cam(g, 960, 540 + kick(t, [84.4, 85.0, 85.6], 6), lerp(1.0, 1.06, u), 0, () => { S.staffNight(g, { expr: "fear" }); S.night(); person(g, 960, 170 + 2700, 2700, "amit", "stand", t < 84.5 ? "calm" : "fear", opt("A", t, 1)); }), "night"],
  [92.0, (g, t, u) => cam(g, 960, 600, lerp(1.06, 1.0, u), 0, () => S.staffNight(g, { expr: "fear", apose: t >= 96.6 ? "torch" : "stand", aopt: opt("A", t, 1) })), "night"],
  [98.0, (g, t, u) => cam(g, lerp(880, 1200, u), lerp(700, 520, u), 1.08, -0.04, () => S.stairs(g, { k: lerp(0, 0.72, u), aopt: { step: t * 1.2, blink: blink(t, 1) } })), "night"],
  [110.0, (g, t, u) => cam(g, 960, 560, 1.0, 0, () => { const k = sm(u * 1.1); S.corr(g, { amit: true, ax: 960, ay: lerp(1150, 1010, k), ah: lerp(720, 440, k), aopt: { step: k < 1 ? t * 1.3 : undefined, blink: blink(t, 1) }, beam: -1.45 }); }), "night"],
  [117.0, (g, t, u) => { const k = kick(t, KNOCK2, 12); cam(g, 960 + k, 500, lerp(1.0, 1.18, u), 0, () => S.door(g, { knock: KNOCK2.some((h) => t >= h && t < h + 0.18) })); }, "night"],
  [124.5, (g, t, u) => cam(g, 960, 540, lerp(1.16, 1.0, sm(u)), 0.02 * Math.sin(t * 3), () => { S.corr(g); S.night(); person(g, 960, 170 + 2700, 2700, "amit", "stand", "fear", opt("A", t, 1)); }), "night"],
  // ==== 4 the old story (flashback in full colour, soft memory look)
  [129.5, (g, t, u) => cam(g, 960, 560, 1.0, 0, () => S.office(g, { aexpr: "fear", pexpr: "sad", aopt: opt("A", t, 1), popt: opt("P", t, 2) })), "day"],
  [136.4, (g, t, u) => cam(g, 960, 540, lerp(1.0, 1.08, u), 0, () => { S.office(g, { principal: false, amit: false }); S.day(); person(g, 960, 170 + 2700, 2700, "principal", "stand", "sad", opt("P", t, 2)); }), "day"],
  [144.5, (g, t, u) => cam(g, lerp(900, 1020, u), 540, 1.04, 0, () => S.classroom(g)), "memory"],
  [150.5, (g, t, u) => cam(g, 960, 520, lerp(1.0, 1.25, sm(u)), 0, () => S.repairs(g)), "memory"],
  [158.5, (g, t, u) => cam(g, 960, 560, lerp(1.0, 1.2, sm(u)), 0, () => S.locked(g)), "memory"],
  [172.0, (g, t, u) => cam(g, 960, 560, lerp(1.0, 1.05, u), 0, () => S.office(g, { aexpr: "fear", pexpr: "sad", aopt: opt("A", t, 1), popt: opt("P", t, 2) })), "day"],
  // ==== 5 the second night
  [181.0, (g, t, u) => cam(g, 960, 520, lerp(1.0, 1.1, u), 0, () => S.corr(g, { amit: true, ax: 700, ay: 1080, ah: 700, aopt: { blink: blink(t, 1) }, beam: -1.2 })), "night"],
  [187.0, (g, t, u) => cam(g, 960 + 5 * Math.sin(t * 60) * (t > 187.5 ? 1 : 0), 480, lerp(1.0, 1.12, u), 0, () => S.bell(g, t > 187.5 ? PH(t - 187.5) : {})), "night"],
  [193.0, (g, t, u) => cam(g, 960, 520, lerp(1.0, 1.15, sm(u)), 0, () => S.door(g, { light: true })), "night"],
  [203.0, (g, t, u) => cam(g, 980, 760, lerp(1.3, 1.45, u), 0, () => S.door(g, { light: true, diary: clamp01((t - 203.6) / 2.2) })), "night"],
  [209.0, (g, t, u) => cam(g, 960 + 3 * Math.sin(t * 9), 540 + 2 * Math.sin(t * 7), lerp(1.0, 1.12, u), 0, () => S.diary(g)), "night"],
  [222.0, (g, t, u) => { const hit = BANGS.reduce((a, h) => a + (t >= h && t < h + 0.45 ? (1 - (t - h) / 0.45) : 0), 0); cam(g, 960 + kick(t, BANGS, 18), 520, 1.06, 0.012 * Math.sin(t * 50) * hit, () => S.door(g, { light: true, shake: 22 * hit * Math.sin(t * 80), knock: hit > 0.6 })); }, "night"],
  [230.0, (g, t, u) => cam(g, 960, 520, lerp(1.0, 1.2, sm(u)), 0, () => S.door(g, { open: sm((t - 230.4) / 3.2), light: true })), "night"],
  // the room: Riya floating with her back to the door, horror light, Dutch tilt, slow push-in
  [236.0, (g, t, u) => cam(g, 900, 640, lerp(1.0, 1.18, sm(u)), -0.1, () => S.haunted(g, { back: true, amit: true, float: 150 + 18 * Math.sin(t * 1.6), horror: true, rh: 640, aopt: { blink: blink(t, 1) } })), "night"],
  // only her head turns: hair -> squash -> her face (the body stays turned away)
  [250.0, (g, t, u) => { const a = clamp01((t - 251.0) / 0.6), b = clamp01((t - 251.6) / 0.7);
    cam(g, 960, 560, lerp(1.0, 1.06, u), 0.12, () => { S.haunted(g, { riya: false }); S.night(); S.horror(g, 960, 700, 1400);
      person(g, 960, 1960 + 10 * Math.sin(t * 1.6), 1650, "ghost", "stand", "hollow", { back: true, turn: t >= 251.6, clear: true, hsx: t < 251.6 ? 1 - a : b, talk: talk("R", t) }); }); }, "night"],
  [256.5, (g, t, u) => cam(g, 900, 600, lerp(1.0, 1.1, u), -0.06, () => S.haunted(g, { float: 170 + 18 * Math.sin(t * 1.6), horror: true, rexpr: "sad", rh: 680, ropt: { talk: talk("R", t) } })), "night"],
  [265.0, (g, t, u) => cam(g, 960, 600, lerp(1.0, 1.06, u), 0, () => S.haunted(g, { amit: true, aexpr: "sad", rexpr: "sad", rx: 1100, rh: 640, float: 120 + 15 * Math.sin(t * 1.6), horror: true, aopt: opt("A", t, 1), ropt: { talk: talk("R", t) } })), "night"],
  [275.0, (g, t, u) => { const f = Math.round(t * FPS), r = (Math.sin(f * 12.9898) * 43758.5453) % 1, fl = Math.abs(r) < 0.35 ? 0.75 : Math.abs(r) < 0.55 ? 0.35 : 0.05;
    cam(g, 900 + 4 * Math.sin(t * 30), 600, lerp(1.0, 1.1, u), 0, () => S.haunted(g, { rexpr: t > 278.5 ? "smile" : "sad", flicker: fl, float: 120 + 15 * Math.sin(t * 1.6), horror: true, ropt: { talk: talk("R", t) } })); }, "night"],
  [284.0, (g, t, u) => cam(g, 960, 560, lerp(1.0, 1.08, u), 0, () => S.haunted(g, { white: t > 284.8, fade: 1 - clamp01((t - 286.5) / 5), rexpr: "smile", float: 160 + 30 * clamp01((t - 286) / 6) })), "white"],
  // ==== 7 the key - the diary - the jump scare
  [296.0, (g, t, u) => cam(g, 960, 560, lerp(1.0, 1.05, u), 0, () => S.office(g, { aexpr: "calm", pexpr: t > T.P4 + 0.2 ? "fear" : "stern", aopt: opt("A", t, 1), popt: opt("P", t, 2) })), "day"],
  [306.5, (g, t, u) => cam(g, 960, 540, lerp(1.0, 1.1, sm(u)), 0, () => { S.office(g, { principal: false, amit: false, key: true }); S.day(); person(g, 960, 170 + 2700, 2700, "principal", "stand", "fear", opt("P", t, 2));
    S.rect(g, 1380, 760, 40, 160, "#c9a23a", 4); g.lineWidth = 14; g.strokeStyle = "#c9a23a"; g.beginPath(); g.arc(1400, 720, 48, 0, 7); g.stroke(); }), "day"],
  [316.0, (g, t, u) => cam(g, 960, 540, lerp(1.0, 1.12, sm(u)), 0, () => { S.office(g, { principal: false, amit: false }); S.night(); person(g, 960, 170 + 2700, 2700, "amit", "stand", "fear", "diary" === "diary" ? { blink: blink(t, 1) } : {});
    g.fillStyle = `rgba(20,40,60,${(0.2 + 0.25 * u).toFixed(3)})`; g.fillRect(0, 0, W, H); }), "night"],
  [323.5, (g, t, u) => cam(g, 960, 540, lerp(1.0, 1.15, sm(u)), 0, () => S.diary(g, { newLine: clamp01((t - 324.0) / 2.6) })), "night"],
  [327.6, (g, t, u) => { const pop = sm((t - 327.6) / 0.22), sh = kick(t, [327.6, 328.6], 30);
    g.fillStyle = "#020304"; g.fillRect(0, 0, W, H);
    cam(g, 960 + sh, 540, lerp(0.5, 1.0, pop) + 0.03 * (t - 327.8), 0.08 + 0.01 * Math.sin(t * 40), () => { S.night(); S.horror(g, 960, 600, 1300); person(g, 960, 3060, 2900, "ghost", "stand", "laugh", { clear: true, talk: Math.max(0.35, talk("R", t)) }); }); }, "scare"],
  [331.2, (g) => { g.fillStyle = "#000"; g.fillRect(0, 0, W, H); }, "black"],
];
export const SHOT_STARTS = SHOTS.map((s) => s[0]);
const shotIndex = (t) => { let i = 0; while (i + 1 < SHOTS.length && t >= SHOTS[i + 1][0]) i++; return i; };

export function drawFrame(g: CanvasRenderingContext2D, f: number) {
  const t = f / FPS, i = shotIndex(t), [t0, draw, kind] = SHOTS[i], t1 = i + 1 < SHOTS.length ? SHOTS[i + 1][0] : TOTAL / FPS;
  const u = clamp01((t - t0) / Math.max(0.01, t1 - t0));
  g.save(); g.setTransform(g.canvas.width / W, 0, 0, g.canvas.height / H, 0, 0);
  g.fillStyle = "#000"; g.fillRect(0, 0, W, H);
  draw(g, t, u);
  // screen-space finish: per-frame grain, vignette, the flashback memory look, flashes and fades
  A.setSeed(1000 + f);
  if (kind === "memory") S.memory(g);
  else if (kind !== "black") { A.grain(g, kind === "day" ? 9 : kind === "scare" ? 24 : 16); A.vignette(g, kind === "day" ? 0.45 : kind === "white" ? 0.3 : 0.82); }
  const flash = (a) => { g.fillStyle = `rgba(255,255,255,${a.toFixed(3)})`; g.fillRect(0, 0, W, H); };
  if (t >= 144.5 && t < 145.0) flash(1 - (t - 144.5) / 0.5);          // into the memory
  if (t >= 172.0 && t < 172.4) flash(1 - (t - 172.0) / 0.4);          // back out
  if (t >= 327.6 && t < 327.7) flash(0.9);                             // the scare
  const fadeIn = clamp01(1 - t / 1.8); if (fadeIn > 0) { g.fillStyle = `rgba(0,0,0,${fadeIn.toFixed(3)})`; g.fillRect(0, 0, W, H); }
  g.restore();
}
