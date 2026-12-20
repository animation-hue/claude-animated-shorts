// @ts-nocheck
// The 6 vertical promo Shorts (1080 x 1920, 24 fps) of "स्कूल का बंद कमरा": the film's Style A painters seen through a
// 9:16 camera, timed to the approved Short audio (shorts/bandkamra/shorts/audio/timeline.json).
import * as S from "./scenes";
const { A } = S;
const person = A.person;
export const FPS = 24;
export const SHORT_DUR = { 1: 24.8, 2: 26.2, 3: 24.6, 4: 28.8, 5: 29.4, 6: 26.8 };
const clamp01 = (x) => Math.max(0, Math.min(1, x));
const sm = (x) => { const u = clamp01(x); return u * u * (3 - 2 * u); };
const lerp = (a, b, k) => a + (b - a) * k;
const kick = (t, hits, amp = 14) => { let a = 0; for (const h of hits) { const d = t - h; if (d >= 0 && d < 0.5) a += amp * (1 - d / 0.5) ** 2 * Math.sin(d * 70); } return a; };
const flick = (t) => { const f = Math.round(t * FPS), r = Math.abs((Math.sin(f * 12.9898) * 43758.5453) % 1); return r < 0.3 ? 0.7 : r < 0.5 ? 0.3 : 0.05; };
const blink = (t, k) => ((t + k * 1.37) % 2.9) < 3 / FPS;
/** speech-like mouth flap (Shorts have no voice envelope file) */
const flap = (t, a, b) => (t >= a && t < b ? clamp01(0.45 + 0.55 * Math.sin(t * 17) * Math.sin(t * 5.3 + 1)) : 0);
/** vertical camera onto the 1920 x 1080 art */
let CW = 1080, CH = 1920;
const vcam = (g, cx, cy, k, r, fn) => { const sc = (CH / 1080) * k; g.save(); g.translate(CW / 2, CH / 2); if (r) g.rotate(r); g.scale(sc, sc); g.translate(-cx, -cy); fn(); g.restore(); };
const BLACK = (g, glow = 0) => { g.fillStyle = "#020203"; g.fillRect(0, 0, CW, CH); if (glow) { const gr = g.createRadialGradient(CW / 2, CH * 0.55, 10, CW / 2, CH * 0.55, CH * 0.5); gr.addColorStop(0, `rgba(160,20,30,${(0.35 * glow).toFixed(3)})`); gr.addColorStop(1, "rgba(0,0,0,0)"); g.fillStyle = gr; g.fillRect(0, 0, CW, CH); } };
const headTurn = (g, t, t0, cx = 960, flk = 0) => { const a = clamp01((t - t0) / 0.5), b = clamp01((t - t0 - 0.5) / 0.6);
  S.haunted(g, { riya: false, flicker: flk }); S.night(); S.horror(g, 960, 700, 1400);
  person(g, cx, 1960 + 10 * Math.sin(t * 1.6), 1650, "ghost", "stand", "hollow", { back: true, turn: t >= t0 + 0.5, clear: true, hsx: t < t0 + 0.5 ? 1 - a : b }); };

type Shot = [number, (g, t, u) => void, string?];
const SHORTS: Record<number, Shot[]> = {
  1: [
    [0, (g, t, u) => vcam(g, 960, 700, lerp(1.1, 1.3, sm(u)), 0, () => S.riyaSitting(g, { fl: flick(t) })), "night"],
    [3.4, (g, t, u) => vcam(g, lerp(700, 800, u), 780, 1.35, 0, () => S.classroom(g)), "memory"],
    [6.4, (g, t, u) => vcam(g, 960, 640, lerp(1.2, 1.35, sm(u)), 0, () => S.locked(g)), "memory"],
    [9.6, (g, t, u) => vcam(g, 1240, 470, lerp(1.35, 1.65, sm(u)), 0, () => S.extNight(g, { lit: t >= 11.0, drift: t * 8, sway: 0.03 * Math.sin(t) })), "night"],
    [14.6, (g, t, u) => vcam(g, 900, 600, lerp(1.05, 1.2, sm(u)), -0.1, () => S.haunted(g, { back: true, float: 150 + 18 * Math.sin(t * 1.6), horror: true, rh: 640 })), "night"],
    [17.6, (g, t, u) => vcam(g, 960 + kick(t, [17.9], 20), 520, 1.0, 0.1, () => headTurn(g, t, 17.65)), "night"],
    [19.0, (g, t, u) => vcam(g, 960, 520, lerp(1.1, 1.5, sm(u)), 0, () => S.door(g, { light: true })), "door"],
  ],
  2: [
    [0, (g, t, u) => { const hits = [0.15, 1.15, 2.1], h = hits.reduce((a, x) => a + (t >= x && t < x + 0.45 ? 1 - (t - x) / 0.45 : 0), 0);
      vcam(g, 960 + kick(t, hits, 18), 500, 1.15, 0.03 * h * Math.sin(t * 50), () => S.door(g, { light: true, shake: 20 * h * Math.sin(t * 80), knock: h > 0.6 })); }, "night"],
    [2.4, (g, t, u) => { const k = lerp(0.1, 0.55, u); vcam(g, 640 + 520 * k + 70, 1080 - 312 * k - 400, 1.05, -0.04, () => S.stairs(g, { k, aopt: { step: t * 1.2, blink: blink(t, 1) } })); }, "night"],
    [5.6, (g, t, u) => { const hits = [6.3, 7.25, 8.2]; vcam(g, 960 + kick(t, hits, 12), 520, lerp(1.15, 1.3, u), 0, () => S.door(g, { knock: hits.some((h) => t >= h && t < h + 0.18) })); }, "night"],
    [8.6, (g, t, u) => vcam(g, 960, 560, lerp(1.0, 1.12, sm(u)), 0.02 * Math.sin(t * 2.5), () => { S.corr(g); S.night(); person(g, 960, 170 + 2700, 2700, "amit", "stand", "fear", { blink: blink(t, 1) }); }), "night"],
    [12.6, (g, t, u) => vcam(g, 1300, 560, lerp(1.1, 1.25, u), -0.04, () => S.diary(g, { newLine: clamp01((t - 12.8) / 2.6) })), "night"],
    [15.9, (g, t, u) => vcam(g, 1050, 560, lerp(1.0, 1.08, u), 0, () => { S.office(g, { principal: false, amit: false, key: true }); S.day(); person(g, 960, 170 + 2700, 2700, "principal", "stand", "fear", { talk: flap(t, 16.0, 18.9), blink: blink(t, 2) });
      S.rect(g, 1180, 760, 40, 160, "#c9a23a", 4); g.lineWidth = 14; g.strokeStyle = "#c9a23a"; g.beginPath(); g.arc(1200, 720, 48, 0, 7); g.stroke(); }), "day"],
    [19.2, (g, t, u) => { BLACK(g, 1); const a = clamp01(1 - (t - 21.5) / 2.2) * 0.55; if (a > 0) vcam(g, 960, 520, lerp(0.92, 1.0, u), 0.06, () => { g.globalAlpha = a; S.night(); S.horror(g, 960, 600, 1300); person(g, 960, 3060, 2900, "ghost", "stand", "hollow", { clear: true }); g.globalAlpha = 1; }); }, "black"],
  ],
  3: [
    [0, (g, t, u) => vcam(g, 960 + 6 * Math.sin(t * 60), 480, lerp(1.0, 1.08, u), 0.03 * Math.sin(t * 9), () => S.bell(g, { ring: t })), "night"],
    [2.2, (g, t, u) => vcam(g, 960, 470 + 6 * Math.sin(t * 1.3), lerp(1.2, 1.6, sm(u)), 0.01 * Math.sin(t * 0.7), () => S.corr(g)), "night"],
    [4.4, (g, t, u) => { const op = sm((t - 4.5) / 1.4); vcam(g, lerp(960, 1130, op), 520, lerp(1.1, 1.3, sm(u)), 0, () => S.door(g, { open: op, light: true })); }, "door"],
    [6.0, (g, t, u) => vcam(g, 900, 620, lerp(1.05, 1.2, sm(u)), -0.08, () => S.haunted(g, { back: true, float: 160 + 18 * Math.sin(t * 1.6), horror: true, rh: 640 })), "night"],
    [8.4, (g, t, u) => vcam(g, 960, 520, 1.0, 0.1, () => headTurn(g, t, 8.55, 960, t > 9.2 ? flick(t) * 0.6 : 0)), "night"],
    [11.6, (g, t, u) => vcam(g, 900 + 4 * Math.sin(t * 30), 600, lerp(1.1, 1.25, u), -0.05, () => S.haunted(g, { float: 170 + 18 * Math.sin(t * 1.6), horror: true, rexpr: "sad", rh: 680, flicker: flick(t) })), "night"],
    [14.55, (g, t, u) => { const pop = sm((t - 14.55) / 0.22); BLACK(g); vcam(g, 960 + kick(t, [14.55, 15.3], 28), 540, lerp(0.5, 1.0, pop) + 0.03 * (t - 14.8), 0.08 + 0.01 * Math.sin(t * 40), () => { S.night(); S.horror(g, 960, 600, 1300);
      person(g, 960, 3060, 2900, "ghost", "stand", "laugh", { clear: true, talk: Math.max(0.35, flap(t, 14.6, 16.9)) }); }); }, "scare"],
    [17.4, (g, t, u) => BLACK(g, clamp01(1 - (t - 22.5) / 2)), "black"],
  ],
  4: [
    [0, (g, t, u) => vcam(g, 1050, 560, lerp(1.25, 1.45, sm(u)), 0, () => { S.office(g, { principal: false, amit: false, key: true }); S.day(); person(g, 960, 170 + 2700, 2700, "principal", "stand", "fear", { talk: flap(t, 0.6, 3.4), blink: blink(t, 2) }); }), "day"],
    [3.8, (g, t, u) => vcam(g, 1240, 470, lerp(1.2, 1.5, sm(u)), 0, () => S.extNight(g, { lit: t >= 5.2, drift: t * 8, sway: 0.03 * Math.sin(t) })), "night"],
    [7.6, (g, t, u) => { const k = lerp(0.1, 0.6, u); vcam(g, 640 + 520 * k + 70, 1080 - 312 * k - 400, 1.05, -0.05, () => S.stairs(g, { k, aopt: { step: t * 1.4, blink: blink(t, 1) } })); }, "night"],
    [11.6, (g, t, u) => vcam(g, 960, 470 + 6 * Math.sin(t * 1.3), lerp(1.1, 1.6, sm(u)), 0.01 * Math.sin(t * 0.7), () => S.corr(g)), "night"],
    [15.0, (g, t, u) => vcam(g, 960, 520, lerp(1.1, 1.4, sm(u)), 0, () => S.door(g, { light: true })), "door"],
    [18.0, (g, t, u) => { const hits = [18.1, 19.0, 19.8], h = hits.reduce((a, x) => a + (t >= x && t < x + 0.4 ? 1 - (t - x) / 0.4 : 0), 0);
      vcam(g, 960 + kick(t, hits, 22), 520, lerp(1.3, 1.5, u), 0.03 * h * Math.sin(t * 50), () => S.door(g, { light: true, shake: 24 * h * Math.sin(t * 80), knock: h > 0.6 })); }, "night"],
    [21.0, (g, t, u) => { BLACK(g, 1); const a = clamp01(1 - (t - 23.5) / 2.5) * 0.5; if (a > 0) vcam(g, 960, 520, lerp(0.92, 1.0, u), 0.05, () => { g.globalAlpha = a; S.night(); S.horror(g, 960, 600, 1300); person(g, 960, 3060, 2900, "ghost", "stand", "hollow", { clear: true }); g.globalAlpha = 1; }); }, "black"],
  ],
  5: [
    [0, (g, t, u) => { const hits = [0.0, 1.2, 2.3], h = hits.reduce((a, x) => a + (t >= x && t < x + 0.4 ? 1 - (t - x) / 0.4 : 0), 0);
      vcam(g, 960 + kick(t, hits, 10), 520, 1.35, 0.02 * h * Math.sin(t * 50), () => S.door(g, { shake: 14 * h * Math.sin(t * 80), knock: h > 0.6 })); }, "night"],
    [3.2, (g, t, u) => vcam(g, lerp(700, 800, u), 780, 1.35, 0, () => S.classroom(g)), "memory"],
    [7.2, (g, t, u) => vcam(g, 1240, 470, lerp(1.2, 1.6, sm(u)), 0, () => S.extNight(g, { lit: false, drift: t * 8, sway: 0.03 * Math.sin(t) })), "night"],
    [11.2, (g, t, u) => vcam(g, 960, 640, lerp(1.2, 1.4, sm(u)), 0, () => S.locked(g)), "memory"],
    [15.6, (g, t, u) => vcam(g, 960, 470 + 6 * Math.sin(t * 1.3), lerp(1.1, 1.5, sm(u)), -0.02 * Math.sin(t), () => S.corr(g)), "night"],
    [19.4, (g, t, u) => { const op = sm((t - 19.8) / 1.4); vcam(g, lerp(960, 1130, op), 520, lerp(1.1, 1.3, sm(u)), 0, () => S.door(g, { open: op, light: true })); }, "door"],
    [22.7, (g, t, u) => { BLACK(g, 1); const a = clamp01(1 - (t - 25.5) / 2.5) * 0.45; if (a > 0) vcam(g, 960, 520, lerp(0.92, 1.0, u), -0.05, () => { g.globalAlpha = a; S.night(); S.horror(g, 960, 600, 1300); person(g, 960, 3060, 2900, "ghost", "stand", "hollow", { clear: true }); g.globalAlpha = 1; }); }, "black"],
  ],
  6: [
    [0, (g, t, u) => vcam(g, 1300, 600, lerp(1.2, 1.35, sm(u)), 0.03, () => S.diary(g, { newLine: 0 })), "night"],
    [2.6, (g, t, u) => vcam(g, 960, 560, lerp(1.0, 1.15, sm(u)), 0.02 * Math.sin(t * 2.5), () => { S.corr(g); S.night(); person(g, 960, 170 + 2700, 2700, "amit", "stand", "fear", { blink: blink(t, 1) }); }), "night"],
    [6.0, (g, t, u) => vcam(g, 1300, 560, lerp(1.1, 1.3, u), -0.03, () => S.diary(g, { newLine: 0 })), "night"],
    [10.0, (g, t, u) => vcam(g, 1300, 560, lerp(1.2, 1.45, u), -0.04, () => S.diary(g, { newLine: clamp01((t - 10.3) / 2.8) })), "night"],
    [14.2, (g, t, u) => vcam(g, 960 + kick(t, [14.2], 8), 520, 1.0, 0.1, () => headTurn(g, t, 14.4, 960, flick(t) * 0.5)), "night"],
    [17.1, (g, t, u) => { const pop = sm((t - 17.1) / 0.22); BLACK(g); vcam(g, 960 + kick(t, [17.1, 17.9], 28), 540, lerp(0.5, 1.0, pop) + 0.03 * (t - 17.4), 0.08 + 0.01 * Math.sin(t * 40), () => { S.night(); S.horror(g, 960, 600, 1300);
      person(g, 960, 3060, 2900, "ghost", "stand", "laugh", { clear: true, talk: Math.max(0.35, flap(t, 17.2, 19.4)) }); }); }, "scare"],
    [19.8, (g, t, u) => BLACK(g, clamp01(1 - (t - 25) / 1.8)), "black"],
  ],
};
export const shortFrames = (n) => Math.ceil(SHORT_DUR[n] * FPS);

export function drawShort(g: CanvasRenderingContext2D, n: number, f: number) {
  CW = g.canvas.width; CH = g.canvas.height;
  const shots = SHORTS[n], t = f / FPS; let i = 0; while (i + 1 < shots.length && t >= shots[i + 1][0]) i++;
  const [t0, draw, kind] = shots[i], t1 = i + 1 < shots.length ? shots[i + 1][0] : SHORT_DUR[n];
  const u = clamp01((t - t0) / Math.max(0.01, t1 - t0));
  g.setTransform(1, 0, 0, 1, 0, 0); g.fillStyle = "#000"; g.fillRect(0, 0, CW, CH);
  draw(g, t, u);
  g.setTransform(1, 0, 0, 1, 0, 0);
  A.setSeed(5000 + f);
  if (kind === "memory") S.memory(g);
  else if (kind !== "black") {
    A.grain(g, kind === "scare" ? 24 : 16);
    const gr = g.createRadialGradient(CW / 2, CH / 2, CH * 0.25, CW / 2, CH / 2, CH * 0.62); gr.addColorStop(0, "rgba(0,0,0,0)"); gr.addColorStop(1, `rgba(0,0,0,${kind === "day" ? 0.55 : 0.85})`); g.fillStyle = gr; g.fillRect(0, 0, CW, CH);
  }
  // Short 1 ends on the door pushing in to black
  if (n === 1 && t > 22.4) { g.fillStyle = `rgba(0,0,0,${clamp01((t - 22.4) / 1.6).toFixed(3)})`; g.fillRect(0, 0, CW, CH); }
  // flash cuts on the scares
  const flash = (a) => { g.fillStyle = `rgba(255,255,255,${a.toFixed(3)})`; g.fillRect(0, 0, CW, CH); };
  if ((n === 3 && t >= 14.55 && t < 14.65) || (n === 1 && t >= 17.9 && t < 17.98) || (n === 2 && t >= 0.15 && t < 0.22) || (n === 4 && t >= 19.8 && t < 19.88) || (n === 5 && t >= 20.35 && t < 20.43) || (n === 6 && t >= 17.1 && t < 17.18)) flash(0.85);
}
