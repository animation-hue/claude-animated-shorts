// "लालची समोसे वाला – छेदीलाल की हवा वाली दुकान" (shorts/samosa/SCRIPT.md), 16:9, 24 fps, Hindi: narrator, Chhedilal,
// Kamla, Munna and Sarpanch ji - the user's ElevenLabs voices, assembled in shorts/samosa/voice (voiceEnv.ts, seconds).
// One world: the village chowk of Rampur (Chhedilal's shop + kadhai on the north side, Kamla's green thela across the
// square from scene 4, the peepal tree between), the village around it, a lantern-lit back room (ROOM) and the mela
// ground (MELA) with its giant wheel, stalls, bunting and the big table of five hundred samosas.
import { LINES, VOICE_TOTAL } from "./voiceEnv";
export const FPS = 24;
export const TOTAL = Math.ceil((VOICE_TOTAL + 0.3) * FPS); // 334 s
export const D0 = 0;
export type V3 = [number, number, number];
export const clamp01 = (x: number) => Math.max(0, Math.min(1, x));
export const smooth = (x: number) => { const u = clamp01(x); return u * u * (3 - 2 * u); };
const lerp = (a: number, b: number, k: number) => a + (b - a) * k;
const F = (t: number) => Math.round(t * FPS);
export const lineT = (id: string) => LINES.find((l) => l[0] === id)!;
const ramp = (t: number, a: number, b: number) => smooth((t - a) / (b - a));

// ---------------- places ----------------
export const SHOP: V3 = [-5.4, 0, 6.4];            // shop box x -7.6..-3.2, z 4.4..8.4, open to -z
export const KADHAI: V3 = [-2.4, 0, 3.6];          // the big black kadhai on its chulha, outside the shop's right corner
export const THELA: V3 = [6.0, 0, 4.8];            // Kamla's green cart (from scene 4)
export const TREE: V3 = [0.8, 0, 13];
export const ROOM: V3 = [-60, 0, -40];
export const MELA: V3 = [70, 0, 40];
export const TABLE: V3 = [70, 0, 45.2];            // the big table of samosas, top at 0.85
export const WHEEL: V3 = [83, 0, 60];

// ---------------- tracks (global time in seconds) ----------------
type Key = [number, number, number, number?];
const track = (keys: Key[]) => (t: number): V3 => {
  if (t <= keys[0][0]) return [keys[0][1], keys[0][3] ?? 0, keys[0][2]];
  for (let i = 1; i < keys.length; i++) {
    const [t1, x1, z1, y1 = 0] = keys[i], [t0, x0, z0, y0 = 0] = keys[i - 1];
    if (t <= t1) { const k = t1 - t0 < 0.15 ? 1 : (t - t0) / (t1 - t0); return [lerp(x0, x1, k), lerp(y0, y1, k), lerp(z0, z1, k)]; }
  }
  const l = keys[keys.length - 1];
  return [l[1], l[3] ?? 0, l[2]];
};
const R0 = ROOM[0], RZ = ROOM[2];
export const chhediAt = track([
  [0, -2.4, 4.55], [23.6, -2.4, 4.55], [25.0, -4.6, 4.75], [42.0, -4.6, 4.75],
  [42.05, R0 - 0.75, RZ + 1.35], [89.4, R0 - 0.75, RZ + 1.35],
  [89.45, -2.4, 4.55], [116.5, -2.4, 4.55], [117.8, -4.6, 4.75], [139.9, -4.6, 4.75],
  [140.0, R0 - 0.85, RZ + 1.25], [161.4, R0 - 0.85, RZ + 1.25],
  [161.5, -4.6, 4.75], [220.0, -4.6, 4.75], [221.2, -2.4, 4.55], [224.9, -2.4, 4.55],
  [225.0, 70.9, 46.3], [289.9, 70.9, 46.3], [290.0, 60.6, 40.6], [308.9, 60.6, 40.6],
  [309.0, -2.4, 4.55], [340, -2.4, 4.55],
]);
export const kamlaAt = track([
  [0, -6.3, 5.6], [42.0, -6.3, 5.6], [42.05, R0 + 0.8, RZ + 1.45], [89.4, R0 + 0.8, RZ + 1.45],
  [89.45, -6.3, 5.6], [139.9, -6.3, 5.6], [140.0, R0 + 0.65, RZ + 1.25], [161.4, R0 + 0.65, RZ + 1.25],
  [161.5, 6.0, 5.7], [263.9, 6.0, 5.7], [264.0, 63.6, 37.0], [269.6, 69.4, 42.5], [289.9, 69.4, 42.5],
  [290.0, 61.8, 40.6], [308.9, 61.8, 40.6], [309.0, -3.5, 4.7], [340, -3.5, 4.7],
]);
export const munnaAt = track([
  [0, -9.5, 0.2], [20.5, -9.5, 0.2], [24.4, -4.3, 3.0], [42.0, -4.3, 3.0], [42.05, -14, -6], [106.0, -14, -6],
  [106.05, -9.0, 1.0], [109.5, -4.3, 3.0], [132.0, -4.3, 3.0], [134.8, -9.5, 0.5], [134.85, -14, -6], [169.9, -14, -6],
  [170.0, -1.5, 1.0], [173.5, 5.3, 3.7], [224.9, 5.3, 3.7], [225.0, 69.0, 43.2], [289.9, 69.0, 43.2],
  [290.0, 66.5, 43.6], [308.9, 66.5, 43.6], [309.0, -4.3, 3.0], [340, -4.3, 3.0],
]);
export const sarpanchAt = track([
  [0, 14, -9], [188.9, 14, -9], [189.0, 0.5, -2.0], [192.6, -3.7, 3.1], [205.9, -3.7, 3.1], [210.5, 2.5, -3.5],
  [210.55, 14, -9], [224.9, 14, -9], [225.0, 67.9, 43.5], [289.9, 67.9, 43.5], [290.0, 67.2, 44.2], [340, 67.2, 44.2],
]);

/** who is on stage at t (by place) */
export const inRoom = (t: number) => (t >= 42.05 && t < 89.45) || (t >= 140 && t < 161.5);
export const atMela = (t: number) => t >= 225 && t < 309;

/** the kadhai state: oil darkens over the time-lapse, the potato basket empties, the flour heap grows; fresh again at the end */
export const oilDark = (t: number) => (t < 309 ? ramp(t, 96, 104.3) : 0);
export const potatoes = (t: number) => (t < 309 ? 1 - 0.8 * ramp(t, 96.5, 104.3) : 1);
export const atta = (t: number) => (t < 309 ? 0.35 + 0.65 * ramp(t, 97, 104.3) : 0.35);
/** Chhedilal's samosas: golden and fat until the trick, small and pale-dark after */
export const samosaSize = (t: number) => (t < 96 || t >= 309 ? 1 : 0.78);

// ---------------- the villagers ----------------
export type Villager = { v: number; p: V3; act?: Act; expr?: string; kid?: boolean };
const qpos = (i: number): V3 => [-4.45 + 0.18 * Math.sin(i * 2.3), 0, 2.05 - 0.92 * i];
/** samosa held by villager i at the mela: whole until their bite, then broken + empty (Chhedi's); Kamla's are full */
const melaBreak = (i: number) => 240.2 + 0.42 * i;
export const villagersAt = (t: number): Villager[] => {
  const out: Villager[] = [];
  if (t < 42) { // scene 1: the morning queue, all smiles
    for (let i = 0; i < 5; i++) out.push({ v: i, p: qpos(i), expr: "smile" });
    out.push({ v: 7, p: [lerp(-12, 4, clamp01((t - 2) / 26)), 0, -2.4], expr: "smile_closed" });
  } else if (t >= 89.45 && t < 140) { // scene 3: the line, then people leave one by one
    for (let i = 0; i < 5; i++) {
      const go = 126.2 + 1.25 * i, p = qpos(i);
      const k = clamp01((t - go) / 3.2);
      if (k >= 1) continue;
      const e = t >= 114 && t < go ? (i % 2 ? "nervous" : "stern") : "smile";
      out.push({ v: i, p: [p[0] + lerp(0, -7 - i, k), 0, p[2] + lerp(0, -4, k)], expr: e });
    }
  } else if (t >= 161.5 && t < 225) { // scene 4-5: the crowd at Kamla's thela, nobody at the shop
    const ring: [number, number][] = [[4.2, 3.4], [6.6, 3.2], [7.6, 3.6], [3.4, 2.6], [5.8, 2.4], [7.0, 2.2], [4.6, 1.7]];
    ring.forEach(([x, z], i) => { const k = clamp01((t - 165 - 1.1 * i) / 3); if (k <= 0) return; out.push({ v: i + 2, p: [lerp(x - 6, x, k), 0, lerp(z - 5, z, k)], expr: i % 2 ? "grin" : "smile_closed", act: { prop: ["samosa", 1] } }); });
    out.push({ v: 20, p: [7.4, 0, 5.5], expr: "smile_closed" });   // the women helping Kamla
    out.push({ v: 23, p: [4.6, 0, 5.5], expr: "smile" });
  } else if (atMela(t)) { // the mela: a ring around the table, the dhol player, kids
    const spots: [number, number][] = [[65.4, 44.2], [66.2, 42.6], [74.6, 44.4], [73.8, 42.8], [65.0, 46.4], [75.2, 46.6], [72.4, 41.8], [67.0, 41.2], [64.2, 43.0], [75.8, 43.0], [71.2, 40.6]];
    spots.forEach(([x, z], i) => {
      const br = melaBreak(i), mine = t >= 277.5;
      const k = t < 236 ? -1 : mine ? 1 : t < br ? 0 : 0.5;
      const e = t < 240 ? "grin" : t < 252 ? (t < br + 0.6 ? "worried" : "shock") : t < 270 ? "stern" : t < 277.5 ? "worried" : "grin";
      out.push({ v: i + 1, p: [x, 0, z], expr: e, act: k >= 0 ? { prop: ["samosa", k] } : {} });
    });
    out.push({ v: 13, p: [61.5, 0, 46.5], expr: t >= 245 && t < 283 ? "shock" : "grin", act: { prop: ["dhol", 0] } }); // the dhol player
    if (t >= 264 && t < 290) { out.push({ v: 20, p: [lerp(62.6, 67.8, clamp01((t - 264) / 5.6)), 0, lerp(36.4, 42.0, clamp01((t - 264) / 5.6))], expr: "smile_closed", act: { prop: ["basket", 0] } });
      out.push({ v: 23, p: [lerp(64.4, 71.2, clamp01((t - 264.4) / 5.6)), 0, lerp(36.0, 42.2, clamp01((t - 264.4) / 5.6))], expr: "smile", act: { prop: ["basket", 0] } }); }
  } else if (t >= 309) { // the ending: the long line is back
    for (let i = 0; i < 7; i++) out.push({ v: i, p: qpos(i + 1), expr: i % 2 ? "grin" : "smile_closed" });
  }
  return out;
};
/** the moment villager i's samosa goes "phuss" (for the FX) */
export const MELA_BREAKS = Array.from({ length: 11 }, (_, i) => melaBreak(i));
/** the samosa that flies off like a balloon (from Munna's hands) */
export const BALLOON = { t0: 243.2, t1: 252.0 };
export const balloonAt = (t: number): V3 => {
  const u = clamp01((t - BALLOON.t0) / (BALLOON.t1 - BALLOON.t0));
  return [69.0 + 0.6 * Math.sin(u * 9) + 2.2 * u, 1.15 + 11 * u * u + 1.4 * u, 43.2 + 1.0 * u];
};

// ---------------- what each person is doing ----------------
export type Act = { mode?: "stand" | "sit" | "stroll"; prop?: [string, number] | null; armsUp?: number; headTilt?: number; pray?: boolean; chin?: boolean };
export const chhediAct = (t: number): Act => {
  if (t < 23.6 || (t >= 89.45 && t < 116.5) || (t >= 221.2 && t < 225) || t >= 309) return { prop: ["jhara", Math.sin(t * 1.3) > 0 ? 1 : 0] };
  if (t >= 37.5 && t < 41.5) return { prop: ["coin", 0] };
  if (inRoom(t) && t < 89.45) return { mode: "sit", prop: t >= 45 && t < 57 ? ["coin", 0] : null };
  if (t >= 104.4 && t < 108.5) return { prop: ["samosa", 0] };
  if (t >= 173 && t < 191) return { chin: true };
  if (t >= 191.2 && t < 194.5) return { pray: true };
  if (t >= 258.7 && t < 264) return { pray: true, headTilt: 0.12 };
  if (t >= 290 && t < 301.4) return { pray: true, headTilt: 0.08 };
  return {};
};
export const kamlaAct = (t: number): Act => {
  if (t < 42 || (t >= 89.45 && t < 140)) return { prop: ["samosa", 0] };
  if (t >= 42.05 && t < 89.45) return { mode: "sit" };
  if (t >= 140 && t < 161.5) return { prop: ["box", 0] };
  if (t >= 161.5 && t < 225) return { prop: ["jhara", Math.sin(t * 1.1) > 0 ? 1 : 0] };
  if (t >= 264 && t < 277.5) return { prop: ["basket", 0] };
  if (t >= 301.4 && t < 309) return { pray: true };
  if (t >= 309) return { prop: ["samosa", 0] };
  return {};
};
export const munnaAct = (t: number): Act => {
  if (t >= 25 && t < 42) return { prop: ["samosa", 0] };
  if (t >= 110 && t < 134) return { prop: ["samosa", t < 112.4 ? 0 : 0.5] };
  if (t >= 175 && t < 190) return { prop: ["samosa", 1] };
  if (t >= 236 && t < BALLOON.t0) return { prop: ["samosa", 0] };
  if (t >= BALLOON.t0 && t < 252) return { armsUp: 0.8 };
  if (t >= 277.5 && t < 290) return { prop: ["samosa", 1], ...(t >= 280 && t < 282.4 ? { armsUp: 1 } : {}) };
  if (t >= 309) return { prop: ["coin", 0] };
  return {};
};
export const sarpanchAct = (t: number): Act => ({ prop: ["stick", t >= 252 && t < 258 ? 0.6 : 0] });

/** faces per beat (toon Expr names) */
const lineAt = (t: number) => { const L = LINES.find((l) => l[2] - 0.3 <= t && t < l[3] + 0.6); return L ? L[0] : ""; };
export const exprAt = (who: "C" | "K" | "M" | "S", t: number): string => {
  const id = lineAt(t);
  if (who === "C") {
    const m: Record<string, string> = { M1: "grin", C1: "laugh", C2: "greedy", K1: "smile", C3: "smile", M2: "shock", C4: "nervous", K2: "shock", C5: "grin",
      M3: "bored", S1: "grin", C6: "greedy", C7: "greedy", S2: "ashamed", C8: "ashamed", K3: "ashamed", M4: "sad", C9: "sad", K4: "relief_open" };
    if (m[id]) return m[id];
    if (t >= 49.8 && t < 57) return "greedy";                 // "...lalach": the rupee eyes appear
    if (t >= 96 && t < 112.4) return "greedy";
    if (t >= 125 && t < 140) return "nervous";
    if (t >= 161.5 && t < 191) return "bored";
    if (t >= 206 && t < 225) return "greedy";
    if (t >= 225 && t < 240.2) return "grin";
    if (t >= 240.2 && t < 252) return "shock";
    if (t >= 263 && t < 290) return "sad";
    if (t >= 309) return t % 6 < 3 ? "laugh" : "grin";
    return "smile";
  }
  if (who === "K") {
    const m: Record<string, string> = { C2: "worried", K1: "worried", C3: "sad", K2: "stern", C5: "stern", N6: "smile_closed", K3: "smile", M4: "grin", C9: "smile_closed", K4: "relief" };
    if (m[id]) return m[id];
    if (inRoom(t) && t < 57) return "smile_closed";
    if (t >= 309) return "grin";
    return "smile";
  }
  if (who === "M") {
    const m: Record<string, string> = { M1: "grin", C1: "grin", M2: "shock", C4: "stern", M3: "laugh", M4: "laugh" };
    if (m[id]) return m[id];
    if (t >= 112.4 && t < 114) return "shock";
    if (t >= 240.2 && t < 252) return "shock";
    if (t >= 277.5) return "grin";
    return "smile";
  }
  const m: Record<string, string> = { S1: "stern", C6: "smile", S2: "angry", C8: "angry", K3: "smile", M4: "grin" };
  if (m[id]) return m[id];
  if (t >= 240.2 && t < 252) return "shock";
  if (t >= 277.5) return "grin";
  return "stern";
};

// ---------------- shots ----------------
export type Mood = "dawn" | "day" | "warm" | "evening" | "night" | "gloom" | "sunrise" | "lantern" | "golden" | "morning";
export type ShotDef = { id: number; a: number; b: number; light: "day" | "golden"; mood: Mood; crowd: string; tau: (t: number) => number; sunAz?: number; sunEl?: number };
type Cam = { pos: V3; look: V3; fov: number; roll: number };
type Plan = { t: number; mood: Mood; cam: (u: number, t: number) => Cam; dof?: number; focus?: (t: number) => V3; kind?: string };
const add = (a: V3, b: V3): V3 => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
const mid = (a: V3, b: V3, k = 0.5): V3 => [lerp(a[0], b[0], k), lerp(a[1], b[1], k), lerp(a[2], b[2], k)];
/** camera on a sphere around a target: yaw 0 = lens at -z looking +z (toward the shop), +yaw swings to +x */
const orbit = (tg: V3, d: number, yaw: number, pitch: number, fov: number, roll = 0): Cam => {
  const y = (yaw * Math.PI) / 180, p = (pitch * Math.PI) / 180;
  return { pos: [tg[0] + d * Math.sin(y) * Math.cos(p), tg[1] + d * Math.sin(p), tg[2] - d * Math.cos(y) * Math.cos(p)], look: tg, fov, roll };
};
const glide = (a: Cam, b: Cam, u: number): Cam => ({ pos: mid(a.pos, b.pos, smooth(u)), look: mid(a.look, b.look, smooth(u)), fov: lerp(a.fov, b.fov, smooth(u)), roll: lerp(a.roll, b.roll, smooth(u)) });
const c = (pos: V3, look: V3, fov = 38, roll = 0): Cam => ({ pos, look, fov, roll });
const H = { C: 1.5, K: 1.42, M: 1.08, S: 1.5 };
const sitH = 0.95;
const hC = (t: number, h = H.C): V3 => add(chhediAt(t), [0, inRoom(t) && t < 89.45 ? sitH : h, 0]);
const hK = (t: number, h = H.K): V3 => add(kamlaAt(t), [0, inRoom(t) && t < 89.45 ? sitH - 0.05 : h, 0]);
const hM = (t: number, h = H.M): V3 => add(munnaAt(t), [0, h, 0]);
const hS = (t: number, h = H.S): V3 => add(sarpanchAt(t), [0, h, 0]);
const CU = 28, MS = 32, TWO = 34, WIDE = 40;
const OIL: V3 = add(KADHAI, [0, 0.82, 0]);
const RM: V3 = [ROOM[0], 0.9, ROOM[2] + 1.3];

const PLANS: Plan[] = [
  // ==== 01 Rampur's famous samosa ====
  { t: 0, mood: "dawn", cam: (u) => glide(c([-44, 28, -44], [-4, 2, 6], 40), c([-30, 20, -34], [-4, 2, 5], 40), u), dof: 0, kind: "wide" },
  { t: 8.0, mood: "dawn", cam: (u) => glide(c([-16, 10, -14], [-4, 2.4, 5], 40), c([-5, 3.2, -6], [-3.6, 1.6, 4.4], 38), u), dof: 1, kind: "wide" },
  { t: 14.3, mood: "morning", cam: (u) => orbit(OIL, 2.0 - 0.3 * u, -12, 30, 36), dof: 10, focus: () => OIL, kind: "kadhai" },
  { t: 19.0, mood: "morning", cam: (u, t) => orbit(hC(t, 1.15), 3.4 - 0.4 * u, -28, 8, MS), dof: 6, focus: (t) => hC(t, 1.2) },
  { t: 22.6, mood: "morning", cam: (u) => glide(c([-11, 2.6, -3.5], [-4.4, 1.1, 2.0], 40), c([-10, 2.4, -2.0], [-4.4, 1.1, 2.6], 38), u), dof: 2, kind: "wide" },
  { t: 25.0, mood: "morning", cam: (u, t) => orbit(hM(t), 1.75 - 0.15 * u, 32, -4, CU), dof: 11, focus: (t) => hM(t), kind: "solo:M" },
  { t: 30.3, mood: "morning", cam: (u, t) => orbit(hC(t), 2.0 - 0.2 * u, -22, 0, CU), dof: 11, focus: (t) => hC(t) },
  { t: 37.4, mood: "morning", cam: (u, t) => orbit(mid(hC(t, 1.2), hM(t, 1.0)), 4.2 - 0.3 * u, -35, 6, TWO), dof: 5, focus: (t) => hC(t, 1.2) },
  // ==== 02 greed begins: night, the back room, lantern ====
  { t: 41.0, mood: "evening", cam: (u) => glide(c([-12, 5, -10], [-4.5, 1.8, 5], 40), c([-10, 4, -8], [-5, 1.8, 6], 38), u), dof: 0, kind: "wide" },
  { t: 45.0, mood: "lantern", cam: (u) => orbit(RM, 3.6 - 0.4 * u, -6, 14, 40), dof: 4, focus: () => RM, kind: "room" },
  { t: 52.3, mood: "lantern", cam: (u, t) => orbit(hC(t), 1.6 - 0.25 * smooth(u), -18, 4, CU), dof: 12, focus: (t) => hC(t), kind: "room" },
  { t: 57.0, mood: "lantern", cam: (u, t) => orbit(hC(t), 1.55 - 0.1 * u, -26, 2, CU), dof: 12, focus: (t) => hC(t), kind: "room" },
  { t: 68.6, mood: "lantern", cam: (u, t) => orbit(hK(t, 0.7), 2.4 - 0.3 * u, 24, 12, MS), dof: 8, focus: (t) => hK(t), kind: "room" },
  // over Chhedi's shoulder onto Kamla (K1), then the reverse (C3)
  { t: 73.6, mood: "lantern", cam: (u, t) => c(add(chhediAt(t), [-0.55, 1.25, -0.75]), hK(t), 30, 0.02), dof: 9, focus: (t) => hK(t), kind: "room" },
  { t: 82.2, mood: "lantern", cam: (u, t) => c(add(kamlaAt(t), [0.6, 1.2, -0.75]), hC(t), 30, -0.02), dof: 9, focus: (t) => hC(t), kind: "room" },
  // ==== 03 the air samosas ====
  { t: 89.5, mood: "dawn", cam: (u) => glide(c([-14, 7, -12], [-4, 2, 5], 40), c([-9, 3.6, -6], [-3.5, 1.4, 4], 38), u), dof: 1, kind: "wide" },
  { t: 94.2, mood: "day", cam: (u) => orbit(add(KADHAI, [-0.9, 0.85, 0.25]), 3.0 - 0.2 * u, -30, 24, 38), dof: 7, focus: () => add(KADHAI, [-0.6, 0.85, 0.3]), kind: "timelapse" },
  { t: 104.4, mood: "day", cam: (u, t) => orbit(hC(t, 1.1), 2.6 - 0.2 * u, -20, 6, MS), dof: 7, focus: (t) => hC(t, 1.1) },
  { t: 108.3, mood: "day", cam: (u, t) => orbit(mid(hC(t, 1.2), hM(t, 1.0)), 4.6 - 0.4 * u, -38, 6, TWO), dof: 5 },
  { t: 111.6, mood: "day", cam: () => c(add(munnaAt(111.6), [0.2, 1.0, -1.5]), add(munnaAt(111.6), [0.2, 0.95, 0]), 34), dof: 14, focus: () => add(munnaAt(111.6), [0.2, 0.95, -0.6]), kind: "break:empty:111.6:113.6" },
  { t: 113.6, mood: "day", cam: (u, t) => orbit(hM(t), 1.6 - 0.1 * u, 28, -6, CU), dof: 12, focus: (t) => hM(t), kind: "solo:M" },
  { t: 119.0, mood: "day", cam: (u, t) => orbit(hC(t, 1.35), 3.0 - 0.3 * u, -20, 4, MS), dof: 6, focus: (t) => hC(t, 1.35) },
  { t: 125.6, mood: "evening", cam: (u) => glide(c([-13, 3.2, -6], [-4.6, 1.2, 1.6], 40), c([-12, 3.6, -5], [-4.6, 1.2, 2.6], 40), u), dof: 1, kind: "wide" },
  { t: 133.0, mood: "evening", cam: (u, t) => orbit(hC(t, 1.3), 5.2 - 1.0 * smooth(u), -8, 6, MS), dof: 5, focus: (t) => hC(t, 1.3) },
  // ==== 04 Kamla's own stall ====
  { t: 140.0, mood: "lantern", cam: (u) => orbit(RM, 3.4 - 0.3 * u, 8, 8, TWO), dof: 5, focus: () => RM, kind: "room" },
  { t: 146.0, mood: "lantern", cam: (u, t) => orbit(hK(t), 1.7 - 0.15 * u, 24, 0, CU), dof: 12, focus: (t) => hK(t), kind: "room" },
  { t: 156.2, mood: "lantern", cam: (u, t) => orbit(hC(t), 1.8 - 0.1 * u, -26, 0, CU), dof: 12, focus: (t) => hC(t), kind: "room" },
  { t: 161.5, mood: "sunrise", cam: (u) => glide(c([1, 14, -22], [1, 1.5, 5], 40), c([1, 5, -12], [1.5, 1.4, 5], 40), u), dof: 0, kind: "wide" },
  { t: 167.8, mood: "morning", cam: (u, t) => orbit(add(THELA, [0, 1.3, 0.6]), 4.2 - 0.6 * u, 22, 10, MS), dof: 5, focus: (t) => hK(t, 1.2) },
  { t: 172.6, mood: "day", cam: (u) => glide(c([0.6, 2.4, -9.5], [0.6, 1.3, 5], 40), c([0.6, 2.2, -8.8], [0.6, 1.3, 5], 40), u), dof: 1, kind: "wide" },
  { t: 177.2, mood: "day", cam: (u, t) => orbit(hC(t, 1.4), 2.2 - 0.1 * u, -16, 2, CU), dof: 11, focus: (t) => hC(t, 1.35) },
  { t: 181.0, mood: "day", cam: (u, t) => orbit(hM(t), 1.7 - 0.1 * u, 30, -4, CU), dof: 11, focus: (t) => hM(t), kind: "solo:M" },
  { t: 186.0, mood: "day", cam: (u, t) => orbit(hC(t, 1.4), 2.4, -10, 3, CU), dof: 10, focus: (t) => hC(t, 1.35) },
  // ==== 05 Sarpanch ji's big order ====
  { t: 189.0, mood: "day", cam: (u, t) => c([-0.6, 0.45, -3.6], add(mid(sarpanchAt(t), chhediAt(t), 0.4), [0, 1.35, 0]), 38), dof: 3, focus: (t) => hS(t, 1.3) },
  { t: 193.0, mood: "day", cam: (u, t) => orbit(hS(t), 1.9 - 0.15 * u, 24, -14, CU), dof: 11, focus: (t) => hS(t), kind: "solo:S" },
  { t: 201.5, mood: "day", cam: (u, t) => orbit(hC(t), 1.8 - 0.15 * u, -22, 0, CU), dof: 11, focus: (t) => hC(t) },
  { t: 206.0, mood: "day", cam: (u, t) => orbit(add(SHOP, [0.6, 1.2, -1.2]), 4.6 - 0.5 * u, -40, 8, MS), dof: 5, focus: (t) => hC(t, 1.2) },
  { t: 210.8, mood: "day", cam: (u, t) => orbit(hC(t), 1.7 - 0.15 * u, -14, 2, CU), dof: 12, focus: (t) => hC(t) },
  { t: 220.6, mood: "evening", cam: (u) => orbit(OIL, 1.9 - 0.25 * u, 15, 30, 36), dof: 10, focus: () => OIL, kind: "kadhai" },
  // ==== 06 the mela: all the air goes out ====
  { t: 225.0, mood: "golden", cam: (u) => glide(c([40, 34, 6], [72, 3, 46], 40), c([56, 12, 22], [70, 2, 45], 40), u), dof: 0, kind: "wide" },
  { t: 231.0, mood: "golden", cam: (u) => orbit(add(TABLE, [0, 1.0, 0]), 4.4 - 0.8 * u, -6, 14, TWO), dof: 4, focus: () => add(TABLE, [0, 1.0, 0]) },
  { t: 236.0, mood: "golden", cam: (u) => orbit([70, 1.3, 43.2], 7.0 - 0.6 * u, 6, 8, WIDE), dof: 3, focus: () => [70, 1.2, 43.2] },
  { t: 240.0, mood: "golden", cam: (u) => orbit([66.0, 1.1, 43.4], 2.6 - 0.3 * u, -10, 6, MS), dof: 7, focus: () => [66.0, 1.1, 43.4] },
  { t: 243.0, mood: "golden", cam: (u, t) => { const b = balloonAt(Math.max(t, 243.4)); return c([67.6, 0.8 + 0.3 * u, 39.6], [b[0], b[1], b[2]], 40); }, dof: 3, focus: (t) => balloonAt(Math.max(t, 243.4)) },
  { t: 248.0, mood: "golden", cam: (u) => orbit([70, 1.4, 43.6], 6.2 - 0.6 * u, -4, 6, WIDE), dof: 3 },
  { t: 251.8, mood: "golden", cam: (u, t) => orbit(hS(t), 1.75 - 0.15 * u, 26, -8, CU), dof: 12, focus: (t) => hS(t), kind: "solo:S" },
  { t: 258.5, mood: "golden", cam: (u, t) => orbit(hC(t, 1.42), 1.8 - 0.15 * u, -22, 8, CU), dof: 12, focus: (t) => hC(t, 1.42), kind: "solo:C" },
  // ==== 07 Kamla saves the day ====
  { t: 264.0, mood: "golden", cam: (u) => orbit([67.4, 1.3, 40.2], 7.4 - 0.8 * u, -24, 6, WIDE), dof: 3, focus: (t) => hK(t, 1.2) },
  { t: 270.0, mood: "golden", cam: (u, t) => orbit(hK(t, 1.3), 2.6 - 0.2 * u, 20, 2, MS), dof: 8, focus: (t) => hK(t) },
  { t: 277.4, mood: "golden", cam: () => c(add(munnaAt(277.4), [0.2, 1.0, -1.5]), add(munnaAt(277.4), [0.2, 0.95, 0]), 34), dof: 14, focus: () => add(munnaAt(277.4), [0.2, 0.95, -0.6]), kind: "break:full:277.4:279.9" },
  { t: 279.9, mood: "golden", cam: (u, t) => orbit(hM(t, 1.1), 2.1 - 0.15 * u, 18, -4, MS), dof: 9, focus: (t) => hM(t), kind: "solo:M" },
  { t: 282.6, mood: "golden", cam: (u) => glide(c([60, 5, 30], [70, 1.6, 44], 40), c([62, 3.6, 33], [70, 1.6, 44], 40), u), dof: 1, kind: "wide" },
  // ==== 08 Chhedilal's lesson ====
  { t: 290.0, mood: "golden", cam: (u, t) => orbit(mid(hC(t, 1.35), hK(t, 1.3)), 3.4 - 0.4 * u, 10, 2, TWO), dof: 7 },
  { t: 296.0, mood: "golden", cam: (u, t) => orbit(hC(t), 1.75 - 0.15 * u, -24, 0, CU), dof: 12, focus: (t) => hC(t) },
  { t: 301.3, mood: "golden", cam: (u, t) => orbit(hK(t), 1.7 - 0.12 * u, 24, 0, CU), dof: 12, focus: (t) => hK(t) },
  { t: 306.0, mood: "golden", cam: (u, t) => orbit(mid(hC(t, 1.35), hK(t, 1.3)), 2.8 - 0.3 * u, -6, 2, TWO), dof: 8 },
  { t: 309.0, mood: "sunrise", cam: (u) => glide(c([-12, 3, -7], [-3.6, 1.3, 2.6], 40), c([-10.5, 2.6, -5.4], [-3.4, 1.3, 3.2], 38), u), dof: 2, kind: "wide" },
  { t: 315.4, mood: "sunrise", cam: (u, t) => orbit(mid(hC(t, 1.4), hK(t, 1.35)), 2.9 - 0.3 * u, -12, 6, TWO), dof: 7 },
  { t: 320.6, mood: "sunrise", cam: (u) => ({ pos: [lerp(-3.2, -2, u), lerp(1.8, 34, smooth(u)), lerp(-3.5, -36, smooth(u))], look: [lerp(-3.2, -1, u), lerp(1.3, 0, u), lerp(3.6, 10, smooth(u))], fov: 40, roll: 0 }), dof: 1, kind: "wide" },
];
export const SHOTS: ShotDef[] = PLANS.map((p, i) => ({
  id: i + 1, a: F(p.t), b: i + 1 < PLANS.length ? F(PLANS[i + 1].t) : TOTAL, light: "day", mood: p.mood,
  crowd: p.kind ?? "", tau: (t: number) => t,
}));
export const XFADE: Record<number, number> = {};
export const FLASH_AT = -100;
export const FADE_AT = F(330.2);
export const shotAt = (f: number) => SHOTS.find((s) => f >= s.a && f < s.b) ?? SHOTS[SHOTS.length - 1];
export const layersAt = (f: number): { id: number; alpha: number }[] => [{ id: shotAt(f).id, alpha: 1 }];
/** camera kicks: the empty samosa (Munna), the mela gasp, Sarpanch's shout */
const KICKS: number[] = [F(112.45), F(244.0), F(252.2)];
export const kickAt = (f: number) => { let a = 0; for (const k of KICKS) { const n = f - k; if (n >= 0 && n < 6) a += (n % 2 ? -1 : 1) * (1 - n / 6) ** 1.5; } return a; };
export const camAt = (id: number, f: number): Cam => {
  const s = SHOTS[id - 1], p = PLANS[id - 1], u = clamp01((f - s.a) / Math.max(1, s.b - s.a)), t = f / FPS;
  const cm = p.cam(u, t), a = kickAt(f);
  return a ? { ...cm, look: [cm.look[0] + 0.02 * a, cm.look[1] + 0.015 * a, cm.look[2]], roll: cm.roll + a * 0.01 } : cm;
};
export const segmentOf = (id: number, _f: number): [number, number] => [SHOTS[id - 1].a, SHOTS[id - 1].b];
export const SUN_SEG: Record<string, { az: number; el: number }> = {};
export const dofAt = (f: number) => {
  const s = shotAt(f), p = PLANS[s.id - 1];
  return { cInf: p.dof ?? 6, focus: (ff?: number) => (p.focus ? p.focus((ff ?? f) / FPS) : camAt(s.id, ff ?? f).look) };
};
export type Fg = { a: number; b: number; kit: string; pos: V3; s?: number; yaw?: number };
export const FOREGROUND: Fg[] = [];
export { LINES };
