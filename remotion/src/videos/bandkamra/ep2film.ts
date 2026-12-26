// @ts-nocheck
// "रिया की आत्मा · Episode 2: रोल नंबर 13" - the approved Style A storyboard animated on a 2D canvas, timed to the mix (ep2VoiceEnv.ts, s).
// Same engine as film.ts: each frame redraws the shot's painter inside a camera (push-ins, Dutch tilts, kicks) + grain/vignette/flashes.
import { LINES, VOICE } from "./ep2VoiceEnv";
import * as S from "./scenes";
import * as E from "./ep2scenes";
const { A, W, H } = S;
const person = A.person;
export const FPS = 24;
export const TOTAL = 720 * FPS;
const clamp01 = (x) => Math.max(0, Math.min(1, x));
const sm = (x) => { const u = clamp01(x); return u * u * (3 - 2 * u); };
const lerp = (a, b, k) => a + (b - a) * k;
const talk = (sp, t) => { const on = LINES.some(([, s, a, b]) => s === sp && t >= a && t < b); if (!on) return 0; const f = Math.round(t * FPS); return (VOICE[Math.min(VOICE.length - 1, f)] ?? 0) / 100; };
const blink = (t, k) => { const p = 2.6 + (k % 3) * 0.7, x = (t + k * 1.37) % p; return x < 3 / FPS; };
const opt = (sp, t, k, extra = {}) => ({ talk: talk(sp, t), blink: blink(t, k), ...extra });
const cam = (g, x, y, k, r, fn) => { g.save(); g.translate(W / 2, H / 2); if (r) g.rotate(r); g.scale(k, k); g.translate(-x, -y); fn(); g.restore(); };
const kick = (t, hits, amp = 14) => { let a = 0; for (const h of hits) { const d = t - h; if (d >= 0 && d < 0.5) a += amp * (1 - d / 0.5) ** 2 * Math.sin(d * 70); } return a; };
const dark = (g, a) => { g.fillStyle = `rgba(0,0,0,${clamp01(a).toFixed(3)})`; g.fillRect(0, 0, W, H); };
const flick = (t, seed = 0) => { const x = Math.sin(t * 37 + seed) * Math.sin(t * 11.3 + seed * 2); return x > 0.82 ? 0.55 : 0; };
const AO = (t, k = 1, x = {}) => opt("A", t, k, x), PO = (t, k = 2, x = {}) => opt("P", t, k, x), RO = (t, x = {}) => opt("R", t, 3, x), KO = (t, x = {}) => opt("K", t, 4, x);
/** a head-and-shoulders close-up over a background painter */
const cu = (who, expr, sp, kk, bg, k0 = 1.0, k1 = 1.07, ex = {}) => (g, t, u) => cam(g, 960, 540, lerp(k0, k1, sm(u)), 0, () => { bg(g, t); person(g, 960, 170 + 2700, 2700, who, "stand", typeof expr === "function" ? expr(t) : expr, opt(sp, t, kk, ex)); });
const bgCorrN = (g) => { S.corr(g); S.night(); }, bgCorrD = (g) => { S.day(); S.corr(g); S.day(); }, bgOffN = (g) => { E.officeNight(g, { p: false }); }, bgClassN = (g) => { E.classNight(g, {}); };
const cat = (g, x, y, s) => { A.ell(g, x, y, 90 * s, 50 * s, "#1a1a1e"); A.ell(g, x + 95 * s, y - 40 * s, 42 * s, 38 * s, "#1a1a1e"); for (const d of [-1, 1]) S.poly(g, [[x + (95 + d * 22) * s, y - 62 * s], [x + (95 + d * 38) * s, y - 100 * s], [x + (95 + d * 4) * s, y - 72 * s]], "#1a1a1e"); for (const d of [-1, 1]) A.ell(g, x + (95 + d * 16) * s, y - 42 * s, 8 * s, 11 * s, "#c8e86a"); A.line(g, [[x - 85 * s, y - 10 * s], [x - 150 * s, y - 70 * s]], 14 * s, "#1a1a1e"); };
const ghostCU = (expr, k0 = 1.0, k1 = 1.1, shake = 0) => (g, t, u) => cam(g, 960 + shake * Math.sin(t * 50), 540, lerp(k0, k1, sm(u)), 0.02 * Math.sin(t * 2), () => { S.haunted(g, { riya: false }); S.night(); S.horror(g, 960, 700, 1400); person(g, 960, 1960, 1650, "ghost", "stand", expr, { clear: true, talk: talk("R", t), blink: false }); });
const doorOpen = (t, t0, t1, mx) => sm((t - t0) / (t1 - t0)) * mx;
const KN1 = [186, 187, 188], KN2 = [516, 517, 518];

type Shot = [number, (g: CanvasRenderingContext2D, t: number, u: number) => void, string?];
const SHOTS: Shot[] = [
  // ===== 1 cold open (kids seated, one empty seat; light reveals Riya)
  [0, (g, t, u) => cam(g, 960, lerp(660, 620, u), lerp(1.0, 1.12, sm(u)), 0, () => E.classNight(g, { kids: true, t })), "night"],
  [8, (g, t, u) => cam(g, lerp(700, 760, u), 640, lerp(1.1, 1.18, u), 0, () => E.classNight(g, { kids: true, t, amit: true, aopt: AO(t) })), "night"],
  [13.3, (g, t, u) => cam(g, 1100, lerp(860, 800, u), lerp(1.5, 1.75, sm(u)), 0, () => { const lit = t >= 13.3; E.classNight(g, { kids: true, t, spot: lit, riya: t >= 13.7, rx: 1100, rexpr: "smile", ropt: RO(t), fl: t < 13.7 ? 0.0 : flick(t, 3) * 0.5 }); }), "night"],
  [16, cu("amit", "fear", "A", 1, bgCorrN, 1.0, 1.08), "night"],
  [22, (g, t, u) => cam(g, 1240, 470, lerp(1.25, 1.5, sm(u)), 0, () => S.extNight(g, { lit: t >= 24, drift: t * 7 })), "night"],
  [30, (g, t, u) => cam(g, 960, 640, lerp(1.15, 1.3, sm(u)), 0, () => S.locked(g)), "memory"],
  // ===== 2 the morning: Riya is not on the roll
  [40, (g, t, u) => cam(g, 960, 560, lerp(1.0, 1.08, u), 0, () => { S.extDay(g); S.day(); }), "day"],
  [46, (g, t, u) => cam(g, lerp(900, 1080, sm(u)), 700, lerp(1.05, 1.3, sm(u)), 0, () => E.classDay(g, { amit: true, t, spot: t > 50, aopt: AO(t) })), "day"],
  [53, (g, t, u) => cam(g, 960, 640, lerp(1.0, 1.1, u), 0, () => E.classDay(g, { amit: true, t, kexpr: "fear", aexpr: "fear", aopt: AO(t) })), "day"],
  [62, (g, t, u) => cam(g, lerp(800, 1000, u), 640, lerp(1.0, 1.12, sm(u)), 0, () => E.corrDay(g, { amit: true, rx: 1250, aopt: AO(t), ropt: KO(t) })), "day"],
  [73, cu("ramu", "sad", "K", 4, bgCorrD, 1.0, 1.06), "day"],
  [80, (g, t, u) => cam(g, lerp(1080, 960, u), 760, lerp(1.4, 1.0, sm(u)), 0, () => E.classDay(g, { t, spot: true })), "day"],
  [92, (g, t, u) => cam(g, 960, 560, lerp(1.0, 1.18, sm(u)), 0, () => { S.corr(g, { amit: true, ax: lerp(700, 1100, u), ay: 1060, ah: 560, aopt: { step: t * 1.3, blink: blink(t, 1) }, beam: -1.5 }); }), "night"],
  [100, (g, t, u) => cam(g, 960, 600, lerp(1.0, 1.1, u), 0, () => E.almirah(g, {})), "night"],
  [118, (g, t, u) => cam(g, lerp(960, 1400, sm(u)), lerp(600, 560, u), lerp(1.0, 1.5, sm(u)), 0, () => E.almirah(g, { open: sm((t - 121) / 6) })), "night"],
  // ===== 3 Scare 1 (fake): register
  [132, (g, t, u) => cam(g, 1420, 540, lerp(1.5, 1.9, sm(u)), 0, () => E.almirah(g, { open: 1 })), "night"],
  [140, (g, t, u) => cam(g, 960, 560, lerp(1.0, 1.15, sm(u)), 0, () => E.register(g, { rows: 4, hands: true, riya: 0 })), "night"],
  [148, (g, t, u) => cam(g, 960, 560, lerp(1.1, 1.2, sm(u)), 0.01 * Math.sin(t), () => E.register(g, { rows: 5, hands: true, riya: sm((t - 148.5) / 1.2) })), "night"],
  [160, (g, t, u) => cam(g, lerp(500, 1100, sm(u)), 600, 1.5, 0.02, () => E.register(g, { rows: 5, riya: 1, red: clamp01((t - 161) / 5) })), "night"],
  [172, (g, t, u) => cam(g, 960, 560, 1.1, 0.03 * Math.sin(t * 1.7), () => E.register(g, { rows: 5, riya: 1, red: 1, rot: -0.03 + 0.05 * Math.sin(t * 3) })), "night"],
  [182, (g, t, u) => { const k = kick(t, KN1, 12); cam(g, 960 + k, 520, lerp(1.0, 1.14, u), 0.02 * Math.sin(t * 40) * (kick(t, KN1, 1) ? 1 : 0), () => S.door(g, { knock: KN1.some((h) => t >= h && t < h + 0.2), shake: kick(t, KN1, 10) })); }, "night"],
  [190, (g, t, u) => cam(g, 960, 560, lerp(1.0, 1.1, u), 0, () => { S.door(g, { open: doorOpen(t, 190.5, 195, 0.55) }); if (t > 194) for (const d of [-1, 1]) { A.ell(g, 1000 + d * 46, 600, 16, 11, "#d8f08a"); A.ell(g, 1000 + d * 46, 600, 6, 8, "#101010"); } }), "night"],
  [198, (g, t, u) => cam(g, 960, 700, 1.1, 0, () => { S.door(g, { open: 0.7 }); cat(g, lerp(900, 1000, u), 920, 1.4); }), "night"],
  // ===== 4 Scare 2: the name is called
  [210, (g, t, u) => cam(g, lerp(700, 800, u), 640, lerp(1.1, 1.0, sm(u)), 0, () => E.classNight(g, { amit: true, aexpr: "fear", aopt: AO(t) })), "night"],
  [224, (g, t, u) => cam(g, lerp(760, 700, u), 660, lerp(1.3, 1.5, sm(u)), 0, () => E.classNight(g, { amit: true, aexpr: "fear", aopt: AO(t), fl: flick(t, 1) * 0.6 })), "night"],
  [238, cu("amit", "fear", "A", 1, bgClassN, 1.0, 1.1), "night"],
  [244, (g, t, u) => cam(g, 960, 700, lerp(1.0, 1.15, sm(u)), 0, () => E.classNight(g, { chalk: clamp01((t - 244.3) / 5), fl: 0.15 })), "night"],
  [250, (g, t, u) => cam(g, 960, lerp(430, 380, u), lerp(1.1, 1.35, sm(u)), 0, () => E.classNight(g, { chalk: 1, write: clamp01((t - 250.5) / 3.5), fl: flick(t, 5) * 0.4 })), "night"],
  [262, (g, t, u) => { const sh = kick(t, [263, 265, 267], 18); cam(g, 1270 + sh, 560, lerp(1.4, 1.7, u), 0.03 * Math.sin(t * 30), () => S.door(g, { shake: sh })); }, "night"],
  [270, (g, t, u) => cam(g, 960, 600, lerp(1.0, 1.06, u), -0.04 * sm(u), () => E.classNight(g, { chalk: 1, write: 1, amit: true, aexpr: "fear", aopt: AO(t), riya: t > 276, rx: 1550, rexpr: "hollow", ropt: RO(t), fl: flick(t, 7) * 0.5 })), "night"],
  [283, (g, t, u) => { const pop = sm((t - 283) / 0.2), sh = kick(t, [283.2, 284.2], 26); g.fillStyle = "#020304"; g.fillRect(0, 0, W, H); cam(g, 960 + sh, 540, lerp(0.6, 1.0, pop), 0.06, () => { S.night(); S.horror(g, 960, 600, 1300); person(g, 960, 3060, 2900, "ghost", "stand", "hollow", { clear: true }); }); }, "scare"],
  [288, (g, t, u) => cam(g, 960, 620, 1.05, 0, () => E.classNight(g, { chalk: 1, write: 1, fl: 0.45 + 0.2 * Math.sin(t) })), "night"],
  // ===== 5 Ramu kaka tells the old story
  [300, (g, t, u) => cam(g, lerp(800, 1000, u), 620, lerp(1.0, 1.1, sm(u)), 0, () => E.corrDay(g, { amit: true, aexpr: "sad", rx: 1250, aopt: AO(t), ropt: KO(t, { }) })), "day"],
  [312, cu("ramu", "sad", "K", 4, bgCorrD, 1.0, 1.05), "day"],
  [314.5, (g, t, u) => cam(g, lerp(700, 860, u), 780, lerp(1.15, 1.3, sm(u)), 0, () => S.classroom(g)), "memory"],
  [320, (g, t, u) => cam(g, 960, 700, lerp(1.0, 1.1, u), 0, () => { S.office(g, { amit: false, principal: false }); person(g, 600, 1240, 900, "principal", "stand", "stern", { blink: blink(t, 2) }); person(g, 1300, 1160, 560, "riya", "stand", "sad", { blink: blink(t, 3) }); }), "memory"],
  [323.5, (g, t, u) => cam(g, 960, 640, lerp(1.15, 1.3, sm(u)), 0, () => S.locked(g)), "memory"],
  [325, (g, t, u) => cam(g, 1240, 480, 1.1, 0, () => { S.extNight(g, { lit: false, drift: t * 12 }); const f = [326.2, 327.0, 328.3].some((h) => t >= h && t < h + 0.14) ? 0.7 : 0; if (f) { g.fillStyle = `rgba(235,240,255,${f})`; g.fillRect(0, 0, W, H); } }), "night"],
  [329.5, (g, t, u) => cam(g, 1080, lerp(820, 780, u), lerp(1.4, 1.25, sm(u)), 0, () => E.classDay(g, { t, spot: true })), "memory"],
  [332, cu("ramu", "sad", "K", 4, bgCorrD, 1.0, 1.04), "day"],
  [334.5, cu("principal", "stern", "P", 2, (g) => { E.officeNight(g, { p: false }); }, 1.0, 1.1), "night"],
  // ===== 6 the twist: the diary was Riya's
  [342, (g, t, u) => cam(g, 960, 560, lerp(1.0, 1.25, sm(u)), 0.01 * Math.sin(t * 0.8), () => S.diary(g, {})), "night"],
  [372, (g, t, u) => cam(g, lerp(1000, 800, u), 620, lerp(1.2, 1.0, sm(u)), 0, () => E.corrDay(g, { amit: true, aexpr: "fear", ax: 500, rx: 1350, aopt: AO(t), ropt: KO(t) })), "day"],
  [384, (g, t, u) => cam(g, 960, 600, lerp(1.0, 1.1, u), 0, () => S.staffNight(g, { expr: "sad", aopt: AO(t) })), "night"],
  [404, (g, t, u) => cam(g, 1240, 470, lerp(1.0, 1.3, sm(u)), 0, () => S.extNight(g, { lit: false, drift: t * 9 })), "night"],
  // ===== 7 Scare 3: the midnight phone
  [424, (g, t, u) => cam(g, 960, 560, lerp(1.0, 1.25, sm(u)), 0, () => E.landline(g, { ring: [432, 436].some((h) => t >= h && t < h + 1.6) ? (t % 0.25) * 4 + 0.2 : 0 })), "night"],
  [446, (g, t, u) => cam(g, 1000, 600, lerp(1.0, 1.08, u), 0, () => E.officeNight(g, { popt: PO(t), pexpr: t > 448 ? "fear" : "calm" })), "night"],
  [452, (g, t, u) => cam(g, 1000, 600, lerp(1.0, 1.06, u), 0, () => { E.officeNight(g, { popt: PO(t), pexpr: "fear", fear: true }); person(g, 310, 470, 260, "ghost", "stand", "hollow"); dark(g, flick(t, 2) * 0.4); }), "night"],
  [460, cu("principal", "fear", "P", 2, (g) => { E.officeNight(g, { p: false }); }, 1.0, 1.1), "night"],
  [470, (g, t, u) => cam(g, 960, 600, lerp(1.0, 1.15, sm(u)), 0, () => { S.corr(g); person(g, lerp(500, 920, sm(u)), 1080, 640 - 60 * sm(u), "principal", "torch", "fear", { step: t * 1.3, blink: blink(t, 2) }); }), "night"],
  [500, (g, t, u) => cam(g, 960, 540, lerp(1.0, 1.12, u), 0, () => S.door(g, { open: doorOpen(t, 505, 512, 0.6) })), "night"],
  [512, (g, t, u) => cam(g, lerp(900, 1000, u), 640, lerp(1.0, 1.08, u), 0, () => { S.haunted(g, { riya: false, flicker: flick(t, 4) * 0.5 }); person(g, 520, 1150, 720, "principal", "stand", "fear", PO(t)); }), "night"],
  [526, (g, t, u) => cam(g, 1000, 640, lerp(1.0, 1.1, u), -0.02 * sm(u), () => { S.haunted(g, { riya: false, flicker: flick(t, 6) * 0.6 }); person(g, lerp(520, 700, u), 1150, 720, "principal", "stand", "fear", PO(t)); }), "night"],
  [546, (g, t, u) => { const sh = kick(t, [547.6, 548.6], 30); cam(g, 960 + sh, 520, lerp(1.0, 1.15, u), 0.03, () => S.door(g, { shake: sh, knock: t > 547.5 && t < 547.9 })); }, "night"],
  [550, (g, t, u) => cam(g, 960, 640, lerp(1.0, 1.06, u), -0.05, () => { S.haunted(g, { riya: false }); S.night(); S.horror(g, 1180, 650, 1000); person(g, 560, 1180, 760, "principal", "stand", "fear", PO(t)); person(g, 1180, 1060, 620, "ghost", "stand", "hollow", RO(t)); }), "night"],
  [552.5, ghostCU("hollow", 1.0, 1.12), "night"],
  [560, (g, t, u) => cam(g, 960, 540, lerp(1.0, 1.1, u), 0, () => { bgOffN(g); S.night(); person(g, 960, 170 + 2700, 2700, "principal", "stand", "sad", PO(t)); }), "night"],
  [575, (g, t, u) => cam(g, 960, 640, lerp(1.1, 1.0, u), 0.04 * Math.sin(t), () => { S.haunted(g, { riya: false, flicker: flick(t, 8) * 0.6 }); S.night(); S.horror(g, 1200, 650, 1100); person(g, 560, 1180, 760, "principal", "stand", "sad", PO(t)); person(g, 1260, 1050 - 50 * Math.sin(t * 2), 640, "ghost", "stand", "hollow", RO(t)); }), "night"],
  [584, (g, t, u) => { const sh = kick(t, [585, 586], 14); ghostCU("laugh", 1.0, 1.18, 6 + sh)(g, t, u); }, "scare"],
  [588, (g) => { g.fillStyle = "#000"; g.fillRect(0, 0, W, H); }, "black"],
  // ===== 8 release, and the new red line
  [594, (g, t, u) => cam(g, 960, 560, lerp(1.0, 1.06, u), 0, () => { S.extDay(g); S.day(); }), "day"],
  [606, (g, t, u) => cam(g, 960, 600, lerp(1.0, 1.1, u), 0, () => { S.staffNight(g, { expr: "calm", aopt: AO(t) }); g.fillStyle = "rgba(255,236,190,0.16)"; g.fillRect(0, 0, W, H); }), "day"],
  [628, (g, t, u) => cam(g, 960, 560, lerp(1.1, 1.2, sm(u)), 0, () => E.register(g, { rows: 5, hands: true, riya: 1, red: 1, P: t >= 637.5, glow: "rgba(255,244,214,0.35)" })), "night"],
  [642, (g, t, u) => cam(g, 960, 560, lerp(1.0, 1.06, u), 0, () => { E.classNight(g, { riya: true, rx: 960, rexpr: "smile", horror: false, ropt: RO(t), fl: 0 }); g.fillStyle = `rgba(255,244,214,${(0.1 + 0.08 * u).toFixed(3)})`; g.fillRect(0, 0, W, H); }), "night"],
  [648, (g, t, u) => cam(g, 1150, 760, lerp(1.2, 1.35, sm(u)), 0, () => { S.door(g, { open: 0.3 }); for (let k = 0; k < 7; k++) A.ell(g, 1100 + k * 40, Math.min(985, 400 + (t - 648) * 500 - k * 30) + (k % 2) * 8, 30, 17, null, 6); }), "night"],
  [660, (g, t, u) => cam(g, 1000, 600, lerp(1.0, 1.05, u), 0, () => E.officeNight(g, { p: false })), "night"],
  [672, (g, t, u) => cam(g, 960, 560, lerp(1.05, 1.15, sm(u)), 0, () => E.register(g, { rows: 5, riya: 1, P: true, new: clamp01((t - 674) / 12) })), "night"],
  [684, cu("amit", "fear", "A", 1, (g) => { bgCorrN(g); }, 1.0, 1.1), "night"],
  [687, (g, t, u) => cam(g, lerp(960, 700, sm(u)), 600, lerp(1.0, 1.45, sm(u)), -0.03, () => E.register(g, { rows: 5, riya: 1, P: true, new: 1 })), "scare"],
  [700, (g, t, u) => { g.fillStyle = "#020203"; g.fillRect(0, 0, W, H); const gr = g.createRadialGradient(W / 2, H * 0.55, 20, W / 2, H * 0.55, H * 0.7); gr.addColorStop(0, `rgba(170,20,30,${(0.28 + 0.1 * Math.sin(t * 1.5)).toFixed(3)})`); gr.addColorStop(1, "rgba(0,0,0,0)"); g.fillStyle = gr; g.fillRect(0, 0, W, H); }, "black"],
  [712, (g, t, u) => { g.fillStyle = "#020203"; g.fillRect(0, 0, W, H); cam(g, 960, 540, 0.95, 0.05, () => { g.globalAlpha = 0.5 * (1 - u); S.night(); S.horror(g, 960, 600, 1300); person(g, 960, 3060, 2900, "ghost", "stand", "smile", { clear: true }); g.globalAlpha = 1; }); }, "black"],
];
export const SHOT_STARTS = SHOTS.map((s) => s[0]);
const shotIndex = (t) => { let i = 0; while (i + 1 < SHOTS.length && t >= SHOTS[i + 1][0]) i++; return i; };
const STINGS = [14.4, 283.2, 372.0, 547.6, 687.2];
export function drawFrame(g: CanvasRenderingContext2D, f: number) {
  const t = f / FPS, i = shotIndex(t), [t0, draw, kind] = SHOTS[i], t1 = i + 1 < SHOTS.length ? SHOTS[i + 1][0] : TOTAL / FPS;
  const u = clamp01((t - t0) / Math.max(0.01, t1 - t0));
  g.save(); g.setTransform(g.canvas.width / W, 0, 0, g.canvas.height / H, 0, 0);
  g.fillStyle = "#000"; g.fillRect(0, 0, W, H);
  draw(g, t, u);
  A.setSeed(1000 + f);
  if (kind === "memory") S.memory(g);
  else if (kind !== "black") { A.grain(g, kind === "day" ? 9 : kind === "scare" ? 24 : 16); A.vignette(g, kind === "day" ? 0.45 : 0.82); }
  for (const h of STINGS) if (t >= h && t < h + 0.18) { g.fillStyle = `rgba(255,255,255,${(0.8 * (1 - (t - h) / 0.18)).toFixed(3)})`; g.fillRect(0, 0, W, H); }
  // blink-to-black between big sections
  for (const h of [40, 100, 210, 300, 424, 594]) if (t >= h - 0.5 && t < h) dark(g, (t - (h - 0.5)) / 0.5); else if (t >= h && t < h + 0.6) dark(g, 1 - (t - h) / 0.6);
  if (t < 1.5) dark(g, 1 - t / 1.5);
  if (t > 717) dark(g, (t - 717) / 3);
  g.restore();
}
