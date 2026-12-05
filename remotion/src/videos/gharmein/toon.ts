// Our own flat 2D cartoon cast (riflemen, officer, townsfolk, kid, parent) + 2D effects, drawn on a canvas.
// Construction v2 (characters.md, our own cast): superellipse heads (pointed crown 1.75 / full jaw 2.3, chin taper,
// seeded side bulge + tilt), bean torsos, single-stroke limbs with ink-dot hands, a thick-thin plum outline weighted
// away from the light, soft painted crescents, deadpan lidded eyes, no blush, no catchlights.
// Design space 600 x 1000 units (soles at y = 975); the canvas transform scales it.
export const INK = "#241726";
export const SKIN = "#ffe2c2";
const WHITE = "#ffffff";
const MOUTH = "#5a1e28";
const TONGUE = "#e86e78";
type C3 = [number, number, number];
const SH_SKIN: C3 = [0.96, 0.86, 0.84]; // measured shadow/lit ratio on skin heads
const SH_CLOTH: C3 = [0.64, 0.66, 0.74]; // torsos: lit side -> far side ~0.65
const SH_FELT: C3 = [0.62, 0.62, 0.7];

export type Build = "adult" | "stout" | "kid";
export type Outfit = {
  jacket: string; pants: string; boots: string; hat?: string | null; belt?: string | null; buttons?: string; rifle?: boolean;
  sash?: string; sword?: boolean; moustache?: string; skin?: string; head?: number; cap?: string; hair?: string; dress?: string;
  beard?: string; goggles?: "up" | "down"; toothpick?: boolean; tie?: string; stethoscope?: boolean; spiky?: string;
  build?: Build;
  /** Samosa: a bun of hair behind the crown, a bindi, an upturned curled moustache, a checked lungi (colour of the
   *  check lines), a gamcha over the left shoulder */
  bun?: string; bindi?: string; curl?: boolean; lungi?: string; gamcha?: string;
  /** Band Kamra: thin glasses, two plaits with ribbons (ribbon colour), a ghost (pale, cold, dark rings round the eyes) */
  specs?: string; plaits?: string; ghost?: boolean; tie2?: string;
};
type P2 = [number, number];

const rad = (d: number) => (d * Math.PI) / 180;
const clamp = (x: number, a: number, b: number) => Math.max(a, Math.min(b, x));
export const mul = (c: string, m: C3) => {
  const n = parseInt(c.slice(1), 16);
  const ch = (v: number, k: number) => Math.min(255, Math.round(v * k)).toString(16).padStart(2, "0");
  return `#${ch((n >> 16) & 255, m[0])}${ch((n >> 8) & 255, m[1])}${ch(n & 255, m[2])}`;
};
export const shade = (c: string, k: number) => mul(c, [k, k, k]);
export const mix = (a: string, b: string, t: number) => {
  const A = parseInt(a.slice(1), 16), B = parseInt(b.slice(1), 16);
  const ch = (s: number) => Math.round(((A >> s) & 255) * (1 - t) + ((B >> s) & 255) * t).toString(16).padStart(2, "0");
  return `#${ch(16)}${ch(8)}${ch(0)}`;
};
/** deterministic per-character random in [0, 1) */
const rnd = (seed: number, k: number) => { const x = Math.sin(seed * 127.1 + k * 311.7) * 43758.5453; return x - Math.floor(x); };
const rotPts = (pts: P2[], a: number, cx: number, cy: number): P2[] =>
  pts.map(([x, y]) => [cx + (x - cx) * Math.cos(a) - (y - cy) * Math.sin(a), cy + (x - cx) * Math.sin(a) + (y - cy) * Math.cos(a)]);
const rotAbout = (q: P2, a: number, c: P2): P2 => rotPts([q], a, c[0], c[1])[0];
const lerp2 = (a: P2, b: P2, t: number): P2 => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
/** smooth curve from a through (near) k to b, as a polyline */
const curve = (a: P2, k: P2, b: P2, n = 10): P2[] => {
  const c: P2 = [2 * k[0] - (a[0] + b[0]) / 2, 2 * k[1] - (a[1] + b[1]) / 2], out: P2[] = [];
  for (let i = 0; i <= n; i++) {
    const t = i / n, s = 1 - t;
    out.push([s * s * a[0] + 2 * s * t * c[0] + t * t * b[0], s * s * a[1] + 2 * s * t * c[1] + t * t * b[1]]);
  }
  return out;
};

export const RIFLEMAN: Outfit = { jacket: "#357650", pants: "#3d4440", boots: INK, hat: "shako", belt: "#f1efe6", buttons: "#d9dde0", rifle: true };
export const OFFICER: Outfit = { ...RIFLEMAN, hat: "shako_tall", buttons: "#e8c45a", sash: "#c0353a", sword: true, moustache: "#4a3020", rifle: false, belt: null, build: "stout" };
export const KID: Outfit = { jacket: "#f08a2c", pants: "#3b5b9a", boots: "#f4f1ea", hat: "cap", cap: "#e2453c", build: "kid" };
export const PARENT: Outfit = { jacket: "#7b5ac9", pants: "#3b3f52", boots: "#5a3b2a", hat: "hair", hair: "#5a3b2a" };
export const SKINS = [SKIN, "#f5c9a0", "#ecd0b6", "#c99067"];

export const soldier = (v = 0, extra: Partial<Outfit> = {}): Outfit => {
  const o: Outfit = { ...RIFLEMAN, skin: SKINS[v % 4] };
  if (v % 4 === 1) o.moustache = "#4a3426";
  if (v % 4 === 3) o.moustache = "#2a201a";
  return { ...o, ...extra };
};

// ---- Injection Ka Khauf cast (our own versions) ----
// Karela: Ramu (white pheta, kurta, dhoti, thick moustache, red gamcha) and Vidya (saree, blouse, braid)
export const RAMU: Outfit = { jacket: "#f6f3ea", pants: "#ece5d2", boots: "#8a5a34", hat: "turban", cap: "#fbfaf4", skin: "#c98a5e", moustache: "#17130f", sash: "#c0353a", build: "stout" };
export const VIDYA: Outfit = { jacket: "#e8a32e", pants: "#c8344f", boots: "#c98f68", hat: "hair", hair: "#17130f", dress: "#d23b58", skin: "#d6996e", buttons: "#e8a32e" };
// Samosa: Chhedilal (vest, oily red gamcha, checked lungi, big curled moustache), Kamla (green saree, bindi, bun),
// Munna (blue half-sleeve shirt, khaki shorts), Sarpanch ji (white kurta-dhoti, Gandhi topi, white moustache)
export const CHHEDI: Outfit = { jacket: "#f4f1e6", pants: "#3f7f9a", boots: "#6b4226", hat: "hair", hair: "#17130f", skin: "#c98a5e", moustache: "#17130f",
  curl: true, lungi: "#2a4f7a", gamcha: "#c8323a", build: "stout" };
export const KAMLA: Outfit = { jacket: "#2f7a3a", pants: "#2f8f45", boots: "#c98f68", hat: "hair", hair: "#17130f", dress: "#2f9a4a", skin: "#d6996e",
  buttons: "#2f7a3a", bun: "#17130f", bindi: "#d42f3a" };
export const MUNNA: Outfit = { jacket: "#3f7fd6", pants: "#b59a6a", boots: "#8a5a34", hat: "hair", hair: "#1c1a1f", skin: "#d9a07a", build: "kid" };
export const SARPANCH: Outfit = { jacket: "#fbfaf4", pants: "#f1ede2", boots: "#8a5a34", hat: "gandhi", cap: "#fbfaf4", skin: "#c99067", moustache: "#eeeae2",
  build: "stout", buttons: "#d9d4c4" };
/** villagers of Rampur: men in kurtas (pagdi / cap / bare), women in sarees */
export const villager = (v = 0): Outfit => {
  const kurtas = ["#e8673f", "#f2c94c", "#3f8fd6", "#e9e4d8", "#8c3b4a", "#5fbf7a", "#f08a2c"];
  const sarees = ["#d23b58", "#7b5ac9", "#e8a32e", "#3fb0c9", "#c25a7a", "#e75a3b"];
  const skins = ["#c98a5e", "#d6996e", "#b97a52", "#e0aa80"];
  if (v % 3 === 2) return { jacket: sarees[(v + 2) % 6], pants: "#3b3f52", boots: "#c98f68", hat: "hair", hair: "#17130f", dress: sarees[v % 6], skin: skins[v % 4], bun: "#17130f", bindi: "#d42f3a" };
  const o: Outfit = { jacket: kurtas[v % 7], pants: v % 2 ? "#ece5d2" : "#5b4a3a", boots: "#6b4226", skin: skins[(v + 1) % 4] };
  if (v % 4 === 1) o.moustache = "#17130f";
  return v % 5 === 0 ? { ...o, hat: "turban", cap: ["#f29a2e", "#e2453c", "#fbfaf4"][v % 3] } : v % 5 === 3 ? { ...o, hat: "gandhi", cap: "#fbfaf4" } : { ...o, hat: "hair", hair: "#1c1a1f" };
};
// स्कूल का बंद कमरा: Amit (the new teacher), the Principal, Riya (in the flashback and as the ghost), schoolchildren
export const AMIT: Outfit = { jacket: "#8fb4d8", pants: "#3b3f52", boots: "#2a201a", hat: "hair", hair: "#1c1a1f", skin: "#d39a72", specs: "#2a2a30", buttons: "#e9eef4" };
export const PRINCIPAL: Outfit = { jacket: "#6b4f3a", pants: "#ece5d2", boots: "#3a2a24", hat: "bald", hair: "#c9c6d0", skin: "#c48a62", moustache: "#d8d4dc",
  specs: "#5a4a3a", build: "stout", buttons: "#d9b56a" };
export const RIYA: Outfit = { jacket: "#f6f4ee", pants: "#2e3a6a", boots: "#2a201a", hat: "hair", hair: "#17130f", dress: "#2e3a6a", skin: "#e0a880", plaits: "#d42f3a",
  tie2: "#c8323a", build: "kid" };
export const RIYA_GHOST: Outfit = { ...RIYA, jacket: "#d4d9de", dress: "#283046", skin: "#d7e0df", plaits: "#6e434b", tie2: "#5e353d", hair: "#0b0a10", ghost: true };
export const STUDENT = (v = 0): Outfit => ({ jacket: "#f6f4ee", pants: "#2e3a6a", boots: "#2a201a", hat: "hair", hair: ["#17130f", "#2a201a", "#1c1a1f"][v % 3],
  skin: ["#e0a880", "#c98a5e", "#d6996e", "#b97a52"][v % 4], build: "kid", tie2: "#c8323a",
  ...(v % 2 ? { dress: "#2e3a6a", plaits: "#3f6fd6" } : {}) });
// Two Friends and the Bear
export const RAM: Outfit = { jacket: "#3f8fd6", pants: "#d23b3b", boots: "#2a201a", hat: "hair", hair: "#1c1a1f", skin: "#e4ad86" };
export const SHYAM: Outfit = { jacket: "#e8673f", pants: "#3a8a5a", boots: "#6b4a2e", hat: "hair", hair: "#26201c", skin: "#c98f68" };
export const GRANDMA: Outfit = { jacket: "#f2efe6", pants: "#e9e2cf", boots: "#c98f68", hat: "hair", hair: "#d6d4dc", dress: "#ece5d0", skin: "#c98f68", build: "stout" };
export const PATIENT: Outfit = { jacket: "#f4f2ec", pants: "#d23b3b", boots: "#e8b48f", hat: "hair", hair: "#1c1a1f", spiky: "#1c1a1f", skin: "#f1c19a" };
export const DOCTOR: Outfit = { jacket: "#fbfbf8", pants: "#5d7c8f", boots: "#2a2a30", skin: "#d8a3ad", tie: "#3fb0c9", stethoscope: true, buttons: "#c9ccd2", build: "stout" };
export const FATHER: Outfit = { jacket: "#9a9a9e", pants: "#2a2a30", boots: "#2a201a", hat: "hair", hair: "#2a201a", skin: "#d39a78", beard: "#5a3a28", moustache: "#3a261c", build: "stout" };
export const HELPER: Outfit = { jacket: "#4fb3b0", pants: "#4fb3b0", boots: "#f4f2ec", hat: "hair", hair: "#26232b", spiky: "#26232b", skin: "#b9a6b5" };

// ---- the Rikshaw Love people ----
export const NATRAJ = (g: "up" | "down" = "up"): Outfit => ({ jacket: "#e9e4d8", pants: "#3b3f52", boots: "#2a201a", hat: "hair", hair: "#1f1a1a", skin: "#d9a77e",
  moustache: "#1f1a1a", goggles: g, toothpick: true });
export const HAPPY_SINGH: Outfit = { jacket: "#3f6fb5", pants: "#3b3f52", boots: "#2a201a", hat: "turban", cap: "#f29a2e", skin: "#e8b48f",
  beard: "#2a201a", moustache: "#2a201a", build: "stout", belt: "#5a3b2a" };
export const UMBRELLA_LADY: Outfit = { jacket: "#7b5ac9", pants: "#3b3f52", boots: "#4a3426", hat: "hair", hair: "#2a201a", dress: "#5a8fc2", skin: "#c99067" };

// ---- the Vasa cast (Stockholm 1628 + the visitors of today) ----
export const SAILOR = (v = 0): Outfit => {
  const shirts = ["#ece6d6", "#3f6fb5", "#b5653f", "#d9cfb6", "#5d7a3a", "#8c3b4a"], caps = ["#c8323a", "#2f5f6a", "#6b5a48", "#3f6fb5"];
  const o: Outfit = { jacket: shirts[v % 6], pants: v % 2 ? "#5b4a3a" : "#3b3f52", boots: "#4a3426", skin: SKINS[v % 4], belt: v % 3 ? null : "#3a2a24" };
  if (v % 4 === 1) o.moustache = "#4a3426";
  return v % 5 === 3 ? { ...o, hat: "hair", hair: ["#5a3b2a", "#2a201a", "#c08a3e"][v % 3] } : { ...o, hat: "cap", cap: caps[v % 4] };
};
export const ADMIRAL: Outfit = { jacket: "#2e3550", pants: "#2e3550", boots: "#2a201a", hat: "plume", cap: "#1f1d26", sash: "#e2b443", buttons: "#e8c45a",
  sword: true, moustache: "#d8d2c8", build: "stout" };
export const KING: Outfit = { jacket: "#2a4f9a", pants: "#2a2f4a", boots: "#3a2a24", hat: "crown", hair: "#c08a3e", sash: "#e2b443", buttons: "#e8c45a",
  sword: true, moustache: "#b07a36", build: "stout" };
export const BUILDER: Outfit = { jacket: "#e3d6b8", pants: "#6b4a2e", boots: "#3a2a24", hat: "hair", hair: "#8a5a32", belt: null, skin: "#f5c9a0", moustache: "#8a5a32", build: "stout" };
export const JUDGE = (v = 0): Outfit => ({ jacket: "#1f1d26", pants: "#1f1d26", boots: "#1f1d26", hat: "plume", cap: ["#1f1d26", "#3a2f45", "#2e3550"][v % 3],
  buttons: "#d9dde0", skin: SKINS[(v + 1) % 4], moustache: v % 2 ? "#d8d2c8" : "#4a3426" });
export const TOURIST = (v = 0): Outfit => {
  const tops = ["#ef6f5a", "#3fb0c9", "#f2c94c", "#7b5ac9", "#5fbf7a", "#f08a2c", "#e75a9b"];
  const o: Outfit = { jacket: tops[v % 7], pants: ["#3b5b9a", "#3b3f52", "#c9b48f"][v % 3], boots: ["#f4f1ea", "#2a2a2a", "#c8323a"][v % 3], skin: SKINS[v % 4] };
  return v % 3 === 1 ? { ...o, hat: "cap", cap: ["#e2453c", "#2f5f6a", "#f4f1ea"][v % 3] } : { ...o, hat: "hair", hair: ["#5a3b2a", "#2a201a", "#c08a3e", "#a33a2a"][v % 4] };
};
/** Stockholm crowd, 1628: men in plumed brims, women in bonnets */
export const folk1628 = (v = 0): Outfit => {
  const coats = ["#3f6fb5", "#8c3b4a", "#5d7a3a", "#b5653f", "#2f5f6a", "#7b5ac9"];
  const o: Outfit = { jacket: coats[v % 6], pants: "#3b3f52", boots: "#4a3426", skin: SKINS[v % 4] };
  return v % 2 ? { ...o, hat: "bonnet", dress: ["#d9a441", "#c25a7a", "#5a8fc2"][v % 3] } : { ...o, hat: "plume", cap: ["#2e2a36", "#5a3b2a", "#3a4a2a"][v % 3] };
};

export const townsfolk = (v = 0): Outfit => {
  const coats = ["#3f6fb5", "#8c3b4a", "#5d7a3a", "#b5653f", "#2f5f6a", "#7b5ac9"];
  const o: Outfit = { jacket: coats[v % 6], pants: "#3b3f52", boots: "#4a3426", skin: SKINS[v % 4] };
  return v % 2 ? { ...o, hat: "bonnet", dress: ["#d9a441", "#c25a7a", "#5a8fc2"][v % 3] } : { ...o, hat: "tophat" };
};

export class Pen {
  g: CanvasRenderingContext2D;
  ol = 12;
  /** [angle, cx, cy] rotation about (cx, cy), optional post-translation [.., dx, dy] */
  rot: number[] | null = null;
  constructor(g: CanvasRenderingContext2D) { this.g = g; }
  P(x: number, y: number): P2 {
    if (!this.rot) return [x, y];
    const r = this.rot, a = r[0], cx = r[1], cy = r[2], dx = r.length > 3 ? r[3] : 0, dy = r.length > 4 ? r[4] : 0, c = Math.cos(a), s = Math.sin(a);
    return [cx + (x - cx) * c - (y - cy) * s + dx, cy + (x - cx) * s + (y - cy) * c + dy];
  }
  path(pts: P2[], close: boolean) {
    const g = this.g;
    g.beginPath();
    pts.forEach((p, i) => { const [x, y] = this.P(p[0], p[1]); if (i) g.lineTo(x, y); else g.moveTo(x, y); });
    if (close) g.closePath();
  }
  /** filled shape with an ink outline; fill=null draws the outline only */
  poly(pts: P2[], fill: string | null, ol?: number) {
    const g = this.g, w = ol ?? this.ol;
    this.path(pts, true);
    if (fill) { g.fillStyle = fill; g.fill(); }
    if (w) { g.lineWidth = w; g.strokeStyle = INK; g.lineJoin = "round"; g.stroke(); }
  }
  ell(cx: number, cy: number, rx: number, ry: number, fill: string | null, ol?: number, a0 = 0, a1 = 360, rot = 0) {
    this.poly(ellPts(cx, cy, rx, ry, a0, a1, rot), fill, ol);
  }
  /** thick round-capped limb with an ink rim (effects, rope) */
  line(pts: P2[], fill: string, w: number, ink = true) {
    const g = this.g;
    g.lineCap = "round"; g.lineJoin = "round";
    if (ink) { this.path(pts, false); g.strokeStyle = INK; g.lineWidth = w + 2 * this.ol * 0.9; g.stroke(); }
    this.path(pts, false); g.strokeStyle = fill; g.lineWidth = w; g.stroke();
  }
  stroke(pts: P2[], w: number, fill = INK) {
    const g = this.g;
    g.lineCap = "round"; g.lineJoin = "round";
    this.path(pts, false); g.strokeStyle = fill; g.lineWidth = w; g.stroke();
  }
  arc(cx: number, cy: number, rx: number, ry: number, a0: number, a1: number, w: number, fill = INK) {
    const pts: P2[] = [];
    for (let i = 0; i <= 24; i++) pts.push([cx + rx * Math.cos(rad(a0 + ((a1 - a0) * i) / 24)), cy + ry * Math.sin(rad(a0 + ((a1 - a0) * i) / 24))]);
    this.stroke(pts, w, fill);
  }
  dot(cx: number, cy: number, r: number, fill = INK) {
    const [x, y] = this.P(cx, cy);
    this.g.beginPath(); this.g.arc(x, y, r, 0, Math.PI * 2); this.g.fillStyle = fill; this.g.fill();
  }
  /** draw with a closed shape as clip */
  clip(pts: P2[], fn: () => void) { const g = this.g; g.save(); this.path(pts, true); g.clip(); fn(); g.restore(); }
  /** flat fill + soft crescent on the side away from the light (light = canvas angle the light comes FROM).
   *  Radial ramp centred `shift` R toward the light: flat out to ~0.6 R on the far side, full shadow by ~0.8 R. */
  shadedFill(pts: P2[], base: string, shadow: string, light: number, R: number, shift = 0.45, r0 = 1.05, r1 = 1.25) {
    const g = this.g, n = pts.length;
    let cx = 0, cy = 0;
    for (const [x, y] of pts) { cx += x / n; cy += y / n; }
    const [gx, gy] = this.P(cx + Math.cos(light) * shift * R, cy + Math.sin(light) * shift * R);
    const gr = g.createRadialGradient(gx, gy, 0, gx, gy, r1 * R);
    gr.addColorStop(0, base); gr.addColorStop(r0 / r1, base); gr.addColorStop(1, shadow);
    this.path(pts, true); g.fillStyle = gr; g.fill();
  }
  /** broad gradient across a shape along the light: lit edge = base, far edge = shadow (torsos, coats) */
  gradFill(pts: P2[], base: string, shadow: string, light: number, flat = 0.22) {
    const g = this.g, dx = Math.cos(light), dy = Math.sin(light), n = pts.length;
    let cx = 0, cy = 0, lo = Infinity, hi = -Infinity;
    for (const [x, y] of pts) { cx += x / n; cy += y / n; const d = x * dx + y * dy; lo = Math.min(lo, d); hi = Math.max(hi, d); }
    const dc = cx * dx + cy * dy;
    const [ax, ay] = this.P(cx + dx * (hi - dc), cy + dy * (hi - dc)), [bx, by] = this.P(cx + dx * (lo - dc), cy + dy * (lo - dc));
    const gr = g.createLinearGradient(ax, ay, bx, by);
    gr.addColorStop(0, base); gr.addColorStop(flat, base); gr.addColorStop(1, shadow);
    this.path(pts, true); g.fillStyle = gr; g.fill();
  }
  /** thick-thin ink ring: w(θ) = w0 (1 + k cos(θ − thick)), θ from the contour centroid (canvas angles) */
  inkRing(pts: P2[], w0: number, thick: number, k = 0.45, col = INK) {
    const n = pts.length;
    let cx = 0, cy = 0;
    for (const [x, y] of pts) { cx += x / n; cy += y / n; }
    const out: P2[] = [], inn: P2[] = [];
    pts.forEach((q, i) => {
      const a = pts[(i + n - 1) % n], b = pts[(i + 1) % n];
      let nx = b[1] - a[1], ny = a[0] - b[0]; // outward normal for clockwise-on-screen contours
      const l = Math.hypot(nx, ny) || 1; nx /= l; ny /= l;
      const h = 0.5 * w0 * (1 + k * Math.cos(Math.atan2(q[1] - cy, q[0] - cx) - thick));
      out.push([q[0] + nx * h, q[1] + ny * h]); inn.push([q[0] - nx * h, q[1] - ny * h]);
    });
    const g = this.g;
    const trace = (r: P2[]) => { r.forEach(([x0, y0], i) => { const [x, y] = this.P(x0, y0); if (i) g.lineTo(x, y); else g.moveTo(x, y); }); g.closePath(); };
    g.beginPath(); trace(out); trace(inn.reverse());
    g.fillStyle = col; g.fill("evenodd");
  }
  /** flat strap with a thin ink rim (cross belts, sash, rifle, handles) */
  band(pts: P2[], fill: string, w: number, rim: number, cap: CanvasLineCap = "butt") {
    const g = this.g; g.lineCap = cap; g.lineJoin = "round";
    this.path(pts, false); g.strokeStyle = INK; g.lineWidth = w + 2 * rim; g.stroke();
    this.path(pts, false); g.strokeStyle = fill; g.lineWidth = w; g.stroke();
    g.lineCap = "round";
  }
}

const ellPts = (cx: number, cy: number, rx: number, ry: number, a0 = 0, a1 = 360, rot = 0, n = 48): P2[] => {
  const r = rad(rot), pts: P2[] = [];
  for (let i = 0; i <= n; i++) {
    const a = rad(a0 + ((a1 - a0) * i) / n), x = rx * Math.cos(a), y = ry * Math.sin(a);
    pts.push([cx + x * Math.cos(r) - y * Math.sin(r), cy + x * Math.sin(r) + y * Math.cos(r)]);
  }
  return pts;
};

const rrect = (x0: number, y0: number, x1: number, y1: number, r: number, n = 8): P2[] => {
  const pts: P2[] = [];
  for (const [cx, cy, a] of [[x1 - r, y0 + r, -90], [x1 - r, y1 - r, 0], [x0 + r, y1 - r, 90], [x0 + r, y0 + r, 180]])
    for (let i = 0; i <= n; i++) pts.push([cx + r * Math.cos(rad(a + (90 * i) / n)), cy + r * Math.sin(rad(a + (90 * i) / n))]);
  return pts;
};

/** tapered stroke, thick end at a: brows, moustache halves */
const taper = (p: Pen, a: P2, b: P2, wa: number, wb: number, col = INK) => {
  const dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy) || 1, nx = -dy / l, ny = dx / l;
  p.poly([[a[0] + nx * wa / 2, a[1] + ny * wa / 2], [b[0] + nx * wb / 2, b[1] + ny * wb / 2],
    [b[0] - nx * wb / 2, b[1] - ny * wb / 2], [a[0] - nx * wa / 2, a[1] - ny * wa / 2]], col, 0);
  p.dot(a[0], a[1], wa / 2, col); p.dot(b[0], b[1], wb / 2, col);
};

// ---------------- contours ----------------
export type Blob = { a: number; b: number; nTop: number; nBot: number; egg: number; asym: number; rot: number; noise: number; seed: number };

/** superellipse "bean": separate crown / jaw exponents, egg taper (neg = narrower chin), one-side bulge, soft noise.
 *  Points run right -> down -> left -> up (clockwise on screen). */
export const blobPts = (cx: number, cy: number, B: Blob, n = 72): P2[] => {
  const ph = [rnd(B.seed, 11), rnd(B.seed, 12), rnd(B.seed, 13)].map((v) => v * Math.PI * 2);
  const pts: P2[] = [];
  for (let i = 0; i < n; i++) {
    const t = (i / n) * Math.PI * 2, c = Math.cos(t), s = Math.sin(t), e = 2 / (s < 0 ? B.nTop : B.nBot);
    let X = Math.sign(c) * Math.abs(c) ** e;
    const Y = Math.sign(s) * Math.abs(s) ** e;
    X *= (1 + B.egg * Y) * (1 + B.asym * Math.sign(X));
    const r = 1 + B.noise * (Math.cos(2 * t + ph[0]) + 0.7 * Math.cos(3 * t + ph[1]) + 0.5 * Math.cos(4 * t + ph[2]));
    const x = B.a * X * r, y = B.b * Y * r;
    pts.push([cx + x * Math.cos(B.rot) - y * Math.sin(B.rot), cy + x * Math.sin(B.rot) + y * Math.cos(B.rot)]);
  }
  return pts;
};

/** measured head: H/W 0.94, slightly pointed crown (1.75), fuller jaw (2.3), chin taper -0.12, 8 % bulge to the facing side */
export const headBlob = (seed: number, a = 118, facing = 0): Blob => ({
  a, b: a * (0.94 + 0.08 * (rnd(seed, 1) - 0.5)),
  nTop: 1.75 + 0.3 * (rnd(seed, 2) - 0.5), nBot: 2.3 + 0.3 * (rnd(seed, 3) - 0.5),
  egg: -0.12 + 0.06 * (rnd(seed, 4) - 0.5),
  asym: (0.06 + 0.04 * rnd(seed, 5)) * (facing || (rnd(seed, 6) < 0.5 ? -1 : 1)),
  rot: rad(8 * (rnd(seed, 7) - 0.5)), noise: 0.008, seed,
});

/** thickest outline direction: away from the light, pulled toward the ground (64 deg measured for upper-left light) */
export const thickAngle = (light: number) => Math.atan2(-Math.sin(light) + 0.8, -Math.cos(light));
const DEF_LIGHT = rad(-120);

// ---------------- faces ----------------
export type Expr = "neutral" | "stern" | "grin" | "laugh" | "whistle" | "nervous" | "shock" | "relief" | "relief_open" | "dazed"
  | "pained" | "smile" | "smile_closed" | "lick" | "greedy" | "ashamed" | "angry" | "sad" | "worried" | "bored"
  | "scared" | "terror" | "tearful" | "hollow" | "hollow_smile" | "hollow_sad";
type EyeK = "dot" | "small" | "lid" | "slit" | "happy" | "dash" | "squeeze" | "shock" | "shockHalf" | "spiral" | "rupee" | "down" | "hollow";
export type MouthK = "dash" | "frown" | "smirk" | "smile" | "smileWide" | "grin" | "laugh" | "o" | "O" | "wave" | "teeth" | "lick";
/** eyes [back, front], brows [inner, outer] offsets in u (+ = down), mouth kind */
const FACE: Record<Expr, { eye: [EyeK, EyeK]; brow: [number, number]; mouth: MouthK }> = {
  neutral: { eye: ["lid", "lid"], brow: [0, -1], mouth: "dash" },
  stern: { eye: ["lid", "lid"], brow: [3, -2], mouth: "frown" },
  grin: { eye: ["happy", "happy"], brow: [-3, -3], mouth: "grin" },
  laugh: { eye: ["squeeze", "squeeze"], brow: [-4, -4], mouth: "laugh" },
  whistle: { eye: ["dash", "dash"], brow: [-2, -4], mouth: "o" },
  nervous: { eye: ["small", "small"], brow: [-3, 2], mouth: "wave" },
  shock: { eye: ["shock", "shock"], brow: [-7, -6], mouth: "O" },
  relief: { eye: ["happy", "happy"], brow: [-2, 1], mouth: "smileWide" },
  relief_open: { eye: ["happy", "happy"], brow: [-2, 1], mouth: "grin" },
  dazed: { eye: ["spiral", "spiral"], brow: [-3, 2], mouth: "wave" },
  pained: { eye: ["squeeze", "lid"], brow: [-3, 2], mouth: "teeth" },
  smile: { eye: ["dot", "dot"], brow: [0, -1], mouth: "smirk" },
  smile_closed: { eye: ["happy", "happy"], brow: [0, -1], mouth: "smile" },
  lick: { eye: ["dot", "dot"], brow: [0, -1], mouth: "lick" },
  greedy: { eye: ["rupee", "rupee"], brow: [-4, -5], mouth: "grin" },
  ashamed: { eye: ["down", "down"], brow: [-4, 3], mouth: "frown" },
  angry: { eye: ["dot", "dot"], brow: [8, -3], mouth: "frown" },
  sad: { eye: ["small", "small"], brow: [-4, 3], mouth: "frown" },
  worried: { eye: ["dot", "dot"], brow: [-4, 2], mouth: "dash" },
  bored: { eye: ["slit", "slit"], brow: [1, 0], mouth: "dash" },
  scared: { eye: ["shock", "shock"], brow: [-6, 2], mouth: "wave" },
  terror: { eye: ["shock", "shock"], brow: [-8, 3], mouth: "O" },
  tearful: { eye: ["small", "small"], brow: [-5, 3], mouth: "wave" },
  hollow: { eye: ["hollow", "hollow"], brow: [0, 0], mouth: "dash" },
  hollow_smile: { eye: ["hollow", "hollow"], brow: [-1, -1], mouth: "smile" },
  hollow_sad: { eye: ["hollow", "hollow"], brow: [-4, 3], mouth: "frown" },
};
const halfLid = (k: EyeK): EyeK => (k === "dot" || k === "small" ? "lid" : k === "lid" ? "slit" : k === "shock" ? "shockHalf" : k);
const eyeKind = (k: EyeK, lid: number): EyeK =>
  k === "rupee" || k === "hollow" ? k : lid >= 1 && k !== "happy" && k !== "squeeze" && k !== "spiral" ? "dash" : lid > 0 ? halfLid(k) : k;
const lidOf = (b: boolean | number | undefined) => (b === true ? 1 : Number(b) || 0);

const eye = (p: Pen, kind: EyeK, x: number, ey: number, u: number, side: number, look: number, skin: string) => {
  const lx = x + look * 3 * u, lw = 3.8 * u;
  switch (kind) {
    case "dot": p.ell(lx, ey, 3.8 * u, 5.5 * u, INK, 0); break;
    case "small": p.ell(lx, ey, 3 * u, 4.4 * u, INK, 0); break;
    case "lid": p.ell(lx, ey - u, 7 * u, 6 * u, INK, 0, 0, 180); p.stroke([[x - 9 * u, ey - u], [x + 9 * u, ey - u]], lw); break;
    case "slit": p.ell(lx, ey, 7 * u, 2.6 * u, INK, 0, 0, 180); p.stroke([[x - 9 * u, ey], [x + 9 * u, ey]], lw); break;
    case "happy": p.arc(x, ey + 3 * u, 8 * u, 6 * u, 200, 340, lw); break;
    case "down": p.arc(x, ey - 2 * u, 8 * u, 5 * u, 20, 160, lw); break;
    case "rupee": rupee(p, x, ey, 11 * u); break;
    case "hollow": // empty eyes: dark sockets with a faint cold glint deep inside
      p.ell(x, ey + u, 13 * u, 14 * u, "#5d6470", 0);
      p.ell(x, ey + u, 9.5 * u, 11 * u, "#08070c", 0);
      p.ell(x + 1.5 * u, ey - 1.5 * u, 1.6 * u, 1.6 * u, "#9fb4c8", 0);
      break;
    case "dash": p.stroke([[x - 8.5 * u, ey], [x + 8.5 * u, ey]], lw); break;
    case "squeeze": p.stroke([[x + 6 * u * side, ey - 5 * u], [x - 6 * u * side, ey], [x + 6 * u * side, ey + 5 * u]], lw); break;
    case "shock": case "shockHalf":
      p.ell(x, ey, 11 * u, 11 * u, WHITE, 2.6 * u); p.dot(lx - side * 1.5 * u, ey + 1.5 * u, 3 * u);
      if (kind === "shockHalf") { p.ell(x, ey, 11 * u, 11 * u, skin, 0, 180, 360); p.stroke([[x - 11 * u, ey], [x + 11 * u, ey]], 2.6 * u); }
      break;
    default: {
      const s: P2[] = [];
      for (let t = 1; t < 15; t++) s.push([x + Math.cos(t * 0.9) * t * 0.55 * u, ey + Math.sin(t * 0.9) * t * 0.55 * u]);
      p.stroke(s, 2.4 * u);
    }
  }
};

/** the rupee sign as a glowing gold eye (strokes only, no text): two bars, the bowl, the diagonal leg */
export const rupee = (p: Pen, x: number, y: number, s: number) => {
  const pts: P2[][] = [
    [[x - 0.75 * s, y - s], [x + 0.75 * s, y - s]],
    [[x - 0.75 * s, y - 0.5 * s], [x + 0.75 * s, y - 0.5 * s]],
    [[x - 0.75 * s, y - s], [x - 0.1 * s, y - s], ...curve([x + 0.25 * s, y - s], [x + 0.55 * s, y - 0.55 * s], [x + 0.1 * s, y - 0.05 * s], 8).slice(1), [x - 0.7 * s, y - 0.05 * s]],
    [[x - 0.7 * s, y - 0.05 * s], [x + 0.65 * s, y + 1.05 * s]],
  ];
  p.ell(x, y, 1.35 * s, 1.45 * s, "#fff6c8", 0);
  for (const l of pts) p.stroke(l, 0.62 * s, INK);
  for (const l of pts) p.stroke(l, 0.34 * s, "#f2b51e");
};

/** open "D" mouth with a white teeth band (+ tongue) */
const dmouth = (p: Pen, mx: number, y: number, rx: number, ry: number, u: number, tongue = false) => {
  p.ell(mx, y, rx, ry, MOUTH, 0, 0, 180);
  p.clip([[mx - rx, y], [mx + rx, y], [mx + rx, y + 3 * u], [mx - rx, y + 3 * u]], () => p.ell(mx, y, rx, ry, WHITE, 0, 0, 180));
  if (tongue) p.ell(mx + 2 * u, y + 0.62 * ry, 0.4 * rx, 0.28 * ry, TONGUE, 0);
  p.ell(mx, y, rx, ry, null, 3 * u, 0, 180);
};

/** talking: when set, replaces the expression's mouth (driven by the voice envelope) */
let TALK: MouthK | null = null;
let CURL = false, BINDI: string | undefined, SPECS: string | undefined;
const mouth = (p: Pen, kind0: MouthK, mx: number, my: number, u: number, k = 1) => {
  const mw = 4 * u, kind = TALK ?? kind0;
  switch (kind) {
    case "dash": p.stroke([[mx - 5.5 * u * k, my], [mx + 5.5 * u * k, my - 0.8 * u]], mw); break;
    case "frown": p.arc(mx, my + 3 * u, 6.5 * u * k, 3.5 * u, 200, 340, mw); break;
    case "smirk": p.arc(mx + u, my - 3 * u, 7 * u * k, 4 * u, 10, 150, mw); break;
    case "smile": p.arc(mx, my - 3 * u, 8 * u * k, 4.5 * u, 20, 160, mw); break;
    case "smileWide": p.arc(mx, my - 4 * u, 11 * u * k, 6 * u, 15, 165, mw); break;
    case "grin": dmouth(p, mx, my - u, 12 * u * k, 8 * u, u); break;
    case "laugh": dmouth(p, mx, my, 16 * u * k, 11 * u, u, true); break;
    case "o": p.ell(mx + 4 * u, my, 3.5 * u, 4 * u, MOUTH, 2.8 * u); break;
    case "O": p.ell(mx, my + 2 * u, 9 * u * k, 11 * u, MOUTH, 3.2 * u); break;
    case "wave": { const s: P2[] = []; for (let i = 0; i <= 12; i++) s.push([mx - 9 * u * k + i * 1.5 * u * k, my + 1.5 * u * Math.sin(i * 1.3)]); p.stroke(s, 3 * u); break; }
    case "teeth":
      p.poly([[mx - 12 * u * k, my - 4 * u], [mx + 12 * u * k, my - 4 * u], [mx + 11 * u * k, my + 4 * u], [mx - 11 * u * k, my + 4 * u]], WHITE, 3 * u);
      for (const j of [-1, 0, 1]) p.stroke([[mx + j * 6 * u * k, my - 4 * u], [mx + j * 6 * u * k, my + 4 * u]], 1.5 * u);
      break;
    case "lick": p.arc(mx, my - 3 * u, 8 * u * k, 4.5 * u, 20, 160, mw); p.ell(mx + 6 * u * k, my + 3 * u, 3.6 * u, 4.6 * u, TONGUE, 2.4 * u); break;
  }
};

/** face v2 (front / 3-4). u = 1 % of the head path width W. Eyes 26u apart on the centre line, brows 20u up, mouth 20u
 *  down, everything slid toward the facing side. No blush, no catchlights. */
const faceFront = (p: Pen, cx: number, cy: number, W: number, expr: Expr, facing: number, look: number, lid: number, brim: boolean,
  skin: string, moustache?: string, stout = false, beardCol?: string) => {
  const u = W / 100, F = FACE[expr], fx = cx + 7 * u * facing;
  const ex = (F.eye[0] === "shock" ? 12 : 13) * u, ey = cy;
  for (const side of [-1, 1]) {
    const x = fx + side * ex;
    const kind = eyeKind(F.eye[(facing ? side === facing : side > 0) ? 1 : 0], lid);
    eye(p, kind, x, ey, u, side, look, skin);
    const [dI, dO] = F.brow, by = ey - (brim ? 17 : 20) * u;
    if (kind === "shock" || kind === "shockHalf") p.arc(x, by - 6 * u, 9 * u, 3 * u, 200, 340, 4 * u);
    else taper(p, [x - side * 8.5 * u, by + dI * u], [x + side * 8.5 * u, by + dO * u], 5 * u, 2.5 * u);
  }
  const mx = cx + 8 * u * facing, my = cy + 20 * u;
  if (beardCol) { // full beard around the jaw (drawn under the mouth)
    const bp: P2[] = [];
    for (let i = 0; i <= 16; i++) { const a = Math.PI * (0.05 + 0.9 * i / 16); bp.push([cx + 7 * u * facing + 40 * u * Math.cos(a), cy + 6 * u + 40 * u * Math.sin(a) * 1.05]); }
    bp.push([cx + 7 * u * facing - 26 * u, cy + 14 * u], [cx + 7 * u * facing + 26 * u, cy + 14 * u]);
    p.poly(bp, beardCol, 4 * u);
    p.ell(mx, my + 1 * u, 13 * u, 9 * u, mix(beardCol, "#ffffff", 0.08), 0);
  }
  mouth(p, F.mouth, mx, my, u);
  if (moustache && CURL) for (const s of [-1, 1]) {
    // big upturned moustache: thick bar out from under the nose, curling up into a loop at each end
    const a: P2 = [mx + s * 1.5 * u, cy + 12 * u], b: P2 = [mx + s * 24 * u, cy + 13 * u], c: P2 = [mx + s * 33 * u, cy + 2 * u], d: P2 = [mx + s * 27 * u, cy - 4 * u];
    p.stroke(curve(a, [mx + s * 13 * u, cy + 16 * u], b), 8.5 * u, moustache);
    p.stroke(curve(b, [mx + s * 32 * u, cy + 10 * u], c, 8), 5 * u, moustache);
    p.stroke(curve(c, [mx + s * 31 * u, cy - 3 * u], d, 6), 3 * u, moustache);
  } else if (moustache) for (const s of [-1, 1])
    taper(p, [mx + s * 1.5 * u, cy + 12.5 * u], [mx + s * (stout ? 19 : 15) * u, cy + (stout ? 10.5 : 15) * u], stout ? 5.5 * u : 4.5 * u, 1.6 * u, moustache);
  if (BINDI) p.ell(fx, cy - 27 * u, 3.6 * u, 3.6 * u, BINDI, 1.2 * u);
  if (SPECS) { for (const side of [-1, 1]) p.ell(fx + side * 13 * u, cy, 11.5 * u, 9.5 * u, null, 2.6 * u, 0, 360);
    p.stroke([[fx - 2 * u, cy - 1 * u], [fx + 2 * u, cy - 1 * u]], 2.4 * u, SPECS); }
  if (expr === "tearful") for (const side of [-1, 1]) p.poly([[fx + side * 15 * u, cy + 6 * u], [fx + side * 18 * u, cy + 15 * u], [fx + side * 15 * u, cy + 19 * u], [fx + side * 12 * u, cy + 15 * u]], "#9fd4ff", 1.6 * u);
  if (expr === "nervous") { const sx = cx + 62 * u * (facing || 1), sy = cy - 52 * u; p.poly([[sx, sy - 9 * u], [sx + 4.5 * u, sy + 2 * u], [sx, sy + 6 * u], [sx - 4.5 * u, sy + 2 * u]], "#9fd4ff", 2 * u); }
};

/** profile face (facing screen-right): one eye, brow, nose tick, mouth near the front edge; no skin bump nose, no ear */
const faceSide = (p: Pen, hx: number, hy: number, W: number, expr: Expr, lid: number, brim: boolean, skin: string, moustache?: string, stout = false) => {
  const u = W / 100, F = FACE[expr], ex = hx + 27 * u, ey = hy;
  const kind = eyeKind(F.eye[1], lid);
  eye(p, kind, ex, ey, u, 1, 0.6, skin);
  const by = ey - (brim ? 17 : 20) * u, [dI, dO] = F.brow;
  if (kind === "shock" || kind === "shockHalf") p.arc(ex, by - 6 * u, 9 * u, 3 * u, 200, 340, 4 * u);
  else taper(p, [ex + 8 * u, by + dI * u], [ex - 7 * u, by - u + dO * u], 5 * u, 2.5 * u);
  p.stroke([[hx + 44 * u, hy + 4 * u], [hx + 47.5 * u, hy + 9 * u], [hx + 43 * u, hy + 10 * u]], 3 * u);
  mouth(p, F.mouth, hx + 33 * u, hy + 21 * u, u, 0.62);
  if (moustache) taper(p, [hx + 41 * u, hy + 13.5 * u], [hx + 25 * u, hy + (stout ? 11.5 : 16) * u], stout ? 5.5 * u : 4.5 * u, 1.6 * u, moustache);
  if (expr === "nervous") { const sx = hx - 46 * u, sy = hy - 50 * u; p.poly([[sx, sy - 9 * u], [sx + 4.5 * u, sy + 2 * u], [sx, sy + 6 * u], [sx - 4.5 * u, sy + 2 * u]], "#9fd4ff", 2 * u); }
};

// ---------------- hats ----------------
const BONNET = "#e9cf8f", BONNET_BRIM = "#d6b46a";
/** parts of a hat that sit behind the head (bonnet) */
const hatBehind = (p: Pen, o: Outfit, H: Blob, cx: number, hc: number, light: number, thick: number, ow: number, side: boolean) => {
  if (o.plaits) for (const sd of [-1, 1]) { // two plaits hanging behind the ears, ribbon bows at the ends
    const px = cx + sd * 0.95 * H.a, py = hc + 0.1 * H.b;
    for (let k = 0; k < 4; k++) p.ell(px + sd * 2 * k, py + k * 0.32 * H.a, 0.17 * H.a, 0.2 * H.a, o.hair ?? "#17130f", ow * 0.6);
    const by = py + 1.3 * H.a;
    p.poly([[px, by], [px - 0.28 * H.a, by - 0.16 * H.a], [px - 0.28 * H.a, by + 0.16 * H.a]], o.plaits, ow * 0.5);
    p.poly([[px, by], [px + 0.28 * H.a, by - 0.16 * H.a], [px + 0.28 * H.a, by + 0.16 * H.a]], o.plaits, ow * 0.5);
  }
  if (o.bun) { // juda: a round bun on the back of the crown
    const bx = cx - (side ? 0.7 : 0.38) * H.a, by = hc - 0.62 * H.b;
    p.ell(bx, by, 0.36 * H.a, 0.33 * H.a, o.bun, ow * 0.85);
    p.arc(bx, by, 0.2 * H.a, 0.16 * H.a, 200, 330, ow * 0.3, shade(o.bun, 1.8));
  }
  if (o.hat !== "bonnet") return;
  const bb = blobPts(cx - (side ? 12 : 0) * (H.a / 50), hc - 0.07 * 2 * H.b, { ...H, a: H.a * 1.17, b: H.b * 1.13, asym: 0, egg: 0.04, seed: H.seed + 3 });
  p.shadedFill(bb, BONNET, mul(BONNET, SH_CLOTH), light, H.a * 1.17);
  p.inkRing(bb, ow * 0.85, thick);
};

const hatOn = (p: Pen, o: Outfit, hp: P2[], H: Blob, cx: number, hc: number, light: number, seed: number, facing: number, side: boolean) => {
  const W = 2 * H.a, HH = 2 * H.b, u = W / 100, crown = hc - H.b, ow = 0.85 * 5 * u;
  const a = H.rot + rad(4 * (rnd(seed, 20) - 0.5)); // tilt with the head, +-2 deg extra
  const R = (pts: P2[]) => rotPts(pts, a, cx, hc);
  const sag = (yb: number, wb: number): P2[] => {
    const base: P2[] = [];
    for (let i = 0; i <= 12; i++) { const t = i / 12; base.push([cx + wb * (2 * t - 1), yb + 3 * u * (1 - (2 * t - 1) ** 2)]); }
    return base;
  };
  if (o.hat === "shako" || o.hat === "shako_tall") {
    const tall = o.hat === "shako_tall", yb = crown + 0.25 * HH, ht = (tall ? 0.66 : 0.56) * HH, wb = 46 * u, wt = 52 * u;
    const body = R([...sag(yb, wb).reverse(), [cx - wt, yb - ht], [cx + wt, yb - ht]]);
    p.shadedFill(body, "#3a3d47", "#24262d", light, wt, 0.4);
    if (tall) p.clip(body, () => p.band(R([[cx - wt - 5 * u, yb - ht + 0.07 * HH], [cx + wt + 5 * u, yb - ht + 0.07 * HH]]), "#e8c45a", 0.06 * HH, 1.5 * u));
    p.poly(body, null, ow);
    const deg = (a * 180) / Math.PI;
    if (side) {
      p.poly(R([[cx + 36 * u, yb - 1 * u], [cx + 60 * u, yb + 8 * u], [cx + 34 * u, yb + 6 * u]]), "#16171b", 2.5 * u);
      const [tx, ty] = R([[cx + 24 * u, yb - ht - 6 * u]])[0];
      p.ell(tx, ty, 7 * u, 7 * u, "#2b7a4b", 2.5 * u);
    } else {
      const [px, py] = R([[cx + 3 * u * facing, yb + 3 * u]])[0];
      p.ell(px, py, 34 * u, 0.045 * HH, "#16171b", 2.5 * u, 0, 180, deg); // peak
      const [bx, by] = R([[cx, yb - 0.45 * ht]])[0];
      p.ell(bx, by, 7 * u, 6 * u, tall ? "#e8c45a" : "#c9ccd2", 2 * u, 0, 360, deg); // badge plate
      p.arc(bx, by, 3.5 * u, 2.8 * u, 200, 500, 1.6 * u);
      const [tx, ty] = R([[cx, yb - ht - 6 * u]])[0];
      p.ell(tx, ty, 7 * u, 7 * u, "#2b7a4b", 2.5 * u); // green tuft
    }
  } else if (o.hat === "cap" || o.hat === "hair") {
    const cut = crown + (o.hat === "cap" ? 0.3 : 0.42) * HH;
    const keep = (x: number, y: number) => y < cut || (side && o.hat === "hair" && x < cx - 6 * u && y < hc + 0.42 * H.b);
    // start the arc at the first kept point after a dropped one, so the kept run is contiguous and the cut closes it
    const n = hp.length, startIdx = Math.max(0, hp.findIndex(([x, y], i) => keep(x, y) && !keep(hp[(i + n - 1) % n][0], hp[(i + n - 1) % n][1])));
    const arc = [...hp.slice(startIdx), ...hp.slice(0, startIdx)].filter(([x, y]) => keep(x, y))
      .map(([x, y]) => [cx + (x - cx) * 1.03, hc + (y - hc) * 1.03] as P2);
    if (arc.length < 3) return;
    if (o.hat === "hair") { // scalloped lower edge
      const [x0, y0] = arc[arc.length - 1], [x1, y1] = arc[0];
      for (let i = 1; i < 6; i++) arc.push([x0 + ((x1 - x0) * i) / 6, y0 + ((y1 - y0) * i) / 6 + (i % 2 ? 4 * u : 0)]);
    }
    const col = o.hat === "cap" ? o.cap! : o.hair!;
    p.shadedFill(arc, col, mul(col, SH_FELT), light, H.a, 0.35);
    p.poly(arc, null, ow);
    if (o.hat === "hair" && o.spiky) {
      for (let k = -3; k <= 3; k++) { const bx = cx + k * 13 * u + (side ? -6 * u : 0), by = crown + 6 * u + Math.abs(k) * 3 * u;
        p.poly([[bx - 9 * u, by + 4 * u], [bx + (k % 2 ? 6 : -4) * u, by - 22 * u - (k % 3) * 4 * u], [bx + 9 * u, by + 4 * u]], o.spiky, 1.8 * u); }
    }
    if (o.hat === "hair") {
      const s = side ? -1 : facing || 1;
      p.stroke([[cx + s * 10 * u, cut - 30 * u], [cx + s * 2 * u, cut - 12 * u]], 1.2 * u);
    }
    if (o.hat === "cap") {
      const deg = (a * 180) / Math.PI;
      if (side) p.poly(R([[cx + 40 * u, cut - 2 * u], [cx + 74 * u, cut + 4 * u], [cx + 40 * u, cut + 6 * u]]), shade(col, 0.8), ow);
      else {
        const s = facing || (rnd(seed, 21) < 0.5 ? -1 : 1), [px, py] = R([[cx + s * 4 * u, cut + 1.5 * u]])[0];
        p.ell(px, py, 32 * u, 0.06 * HH, shade(col, 0.8), ow, 0, 180, deg);
      }
    }
  } else if (o.hat === "tophat") {
    const yb = crown + 0.22 * HH, ht = 0.8 * HH, wb = 0.31 * W, wt = 0.33 * W, col = "#2e2a36";
    const body = R([...sag(yb, wb).reverse(), [cx - wt, yb - ht], [cx + wt, yb - ht]]);
    p.shadedFill(body, col, mul(col, SH_FELT), light, wt, 0.4);
    p.clip(body, () => p.band(R([[cx - wt - 4 * u, yb - 0.13 * HH], [cx + wt + 4 * u, yb - 0.13 * HH]]), shade(o.jacket, 0.9), 0.14 * HH, 0.8 * u));
    p.poly(body, null, ow);
    const [bx, by] = R([[cx, yb + 1 * u]])[0];
    p.ell(bx, by, 0.45 * W, 0.05 * HH, "#1d1b22", ow, 0, 360, (a * 180) / Math.PI);
  } else if (o.hat === "plume") {
    // 1620s wide-brimmed felt hat with a low round crown, a band and a curling feather (colour: o.cap)
    const col = o.cap ?? "#2e2a36", yb = crown + 0.2 * HH, ht = 0.42 * HH, wb = 0.36 * W, wt = 0.3 * W;
    const body: P2[] = R([...sag(yb, wb).reverse(), [cx - wt, yb - ht * 0.8], [cx - wt * 0.7, yb - ht], [cx + wt * 0.7, yb - ht], [cx + wt, yb - ht * 0.8]]);
    p.shadedFill(body, col, mul(col, SH_FELT), light, wt, 0.4);
    p.clip(body, () => p.band(R([[cx - wt - 4 * u, yb - 0.1 * HH], [cx + wt + 4 * u, yb - 0.1 * HH]]), "#e2b443", 0.07 * HH, 0.8 * u));
    p.poly(body, null, ow);
    const [bx, by] = R([[cx + (side ? 8 * u : 0), yb + 1 * u]])[0];
    p.ell(bx, by, (side ? 0.62 : 0.68) * W, 0.07 * HH, shade(col, 0.85), ow, 0, 360, (a * 180) / Math.PI);
    const fs = side ? -1 : facing || 1, f0 = R([[cx + fs * wt * 0.6, yb - ht * 0.7]])[0];
    // feather: a filled tapered leaf swept back over the crown
    const spine = curve(f0, R([[cx + fs * wt * 0.9, yb - ht * 1.45]])[0], R([[cx - fs * wt * 0.55, yb - ht * 1.55]])[0], 14);
    const left: P2[] = [], right: P2[] = [];
    spine.forEach(([x, y], k) => {
      const n = spine[Math.min(spine.length - 1, k + 1)], pv = spine[Math.max(0, k - 1)], dx = n[0] - pv[0], dy = n[1] - pv[1], l = Math.hypot(dx, dy) || 1;
      const w = 9 * u * Math.sin(Math.PI * Math.min(1, (k + 0.6) / spine.length));
      left.push([x - (dy / l) * w, y + (dx / l) * w]); right.push([x + (dy / l) * w, y - (dx / l) * w]);
    });
    p.poly([...left, ...right.reverse()], "#f4f0e6", ow * 0.7);
  } else if (o.hat === "turban") {
    // wrapped turban (colour o.cap): a rounded dome over the crown with layered folds and a peak at the front
    const col = o.cap ?? "#e2453c", yb = crown + 0.3 * HH, w = 0.56 * W, ht = 0.52 * HH;
    const dome: P2[] = [];
    for (let i = 0; i <= 18; i++) { const t = i / 18, a = Math.PI * t; dome.push([cx - w * Math.cos(a), yb - ht * Math.sin(a) * (1 + 0.12 * Math.sin(a * 2))]); }
    const body = R(dome);
    p.shadedFill(body, col, mul(col, SH_FELT), light, w, 0.35);
    p.poly(body, null, ow);
    for (let k = 0; k < 3; k++) { const y0 = yb - (0.12 + 0.13 * k) * HH; p.stroke(R([[cx - w * (0.95 - 0.12 * k), y0 + 6 * u], [cx, y0 - 10 * u], [cx + w * (0.95 - 0.12 * k), y0 + 6 * u]]), 1.8 * u); }
    if (!side) p.stroke(R([[cx - 10 * u, yb - 0.05 * HH], [cx, yb - 0.4 * HH], [cx + 10 * u, yb - 0.05 * HH]]), 2.2 * u);
  } else if (o.hat === "bald") {
    // balding: a shiny crown, grey tufts over the ears, a thin comb-over line
    for (const sd of [-1, 1]) {
      const tx = cx + sd * 0.82 * H.a, ty = hc - 0.22 * H.b;
      p.ell(tx, ty, 0.24 * H.a, 0.32 * H.b, o.hair ?? "#c9c6d0", ow * 0.8, 0, 360, sd * 20);
    }
    p.ell(cx - 0.25 * H.a, crown + 0.22 * HH, 0.18 * H.a, 0.07 * H.b, "rgba(255,255,255,0.35)", 0, 0, 360, -15);
    p.arc(cx, crown + 0.3 * HH, 0.4 * H.a, 0.12 * H.b, 200, 330, 1.4 * u, o.hair ?? "#c9c6d0");
  } else if (o.hat === "gandhi") {
    // Gandhi topi: a white boat-shaped cap sitting low on the crown, a centre crease, a band at the brim
    const col = o.cap ?? "#fbfaf4", yb = crown + 0.27 * HH, w = 0.46 * W, ht = 0.27 * HH;
    const body = R([[cx - w, yb], [cx - w * 0.92, yb - ht * 0.55], [cx - w * 0.6, yb - ht], [cx + w * 0.7, yb - ht * 0.95], [cx + w * 1.02, yb - ht * 0.45], [cx + w, yb]]);
    p.shadedFill(body, col, mul(col, SH_FELT), light, w, 0.4);
    p.clip(body, () => p.band(R([[cx - w - 4 * u, yb - 0.05 * HH], [cx + w + 4 * u, yb - 0.05 * HH]]), shade(col, 0.88), 0.07 * HH, 0.8 * u));
    p.poly(body, null, ow);
    p.stroke(R([[cx - w * 0.5, yb - ht * 0.92], [cx + w * 0.55, yb - ht * 0.88]]), 1.6 * u);
  } else if (o.hat === "crown") {
    // gold crown with five points and three jewels sitting on short hair
    const hairCol = o.hair ?? "#c08a3e", yb = crown + 0.2 * HH;
    const hair: P2[] = R([...sag(yb + 0.05 * HH, 0.5 * W).reverse(), [cx - 0.5 * W, yb - 0.02 * HH], [cx, yb - 0.14 * HH], [cx + 0.5 * W, yb - 0.02 * HH]]);
    p.shadedFill(hair, hairCol, mul(hairCol, SH_FELT), light, 0.5 * W, 0.35); p.poly(hair, null, ow * 0.8);
    const w = 0.36 * W, ht = 0.3 * HH, pts: P2[] = [[cx - w, yb + 0.02 * HH]];
    for (let k = 0; k <= 4; k++) { const x = cx - w + (k * 2 * w) / 4; pts.push([x, yb - ht]); if (k < 4) pts.push([x + w / 4, yb - ht * 0.45]); }
    pts.push([cx + w, yb + 0.02 * HH]);
    const body = R(pts);
    p.shadedFill(body, "#f2c94c", "#c99a2a", light, w, 0.4);
    p.poly(body, null, ow);
    for (const [dx, c] of [[-0.5, "#c8323a"], [0, "#2a62ad"], [0.5, "#2f8a4f"]] as const) { const [jx, jy] = R([[cx + dx * w, yb - 0.09 * HH]])[0]; p.ell(jx, jy, 5 * u, 5 * u, c, 1.6 * u); }
  } else if (o.hat === "bonnet") {
    const [bx, by] = R([[cx + (side ? 6 * u : 0), crown + 0.16 * HH]])[0];
    p.arc(bx, by, 0.5 * W, 0.2 * HH, 200, 340, 7 * u, BONNET_BRIM);
    p.arc(bx, by, 0.5 * W + 3.5 * u, 0.2 * HH + 3.5 * u, 200, 340, 1.2 * u);
    const cy = hc + H.b * 0.98;
    p.stroke([[cx - 14 * u, cy - 4 * u], [cx, cy + 2 * u], [cx + 14 * u, cy - 4 * u]], 2 * u, BONNET_BRIM);
  }
};

/** Natraj's goggles (up on the forehead or down over the eyes) and toothpick */
const extras = (p: Pen, o: Outfit, cx: number, cy: number, W: number, side: boolean) => {
  const u = W / 100;
  if (o.goggles) {
    const gy = o.goggles === "down" ? cy - 1 * u : cy - 30 * u;
    p.stroke([[cx - 48 * u, gy], [cx + 48 * u, gy]], 4 * u, "#3a2a24");
    for (const k of side ? [1] : [-1, 1]) p.ell(cx + k * 14 * u + (side ? 6 * u : 0), gy, 12 * u, 10 * u, o.goggles === "down" ? "#34465a" : "#5d7286", 3 * u);
  }
  if (o.tie && !side) {
    const ty = cy + 0.5 * W;
    p.poly([[cx - 5 * u, ty], [cx + 5 * u, ty], [cx + 8 * u, ty + 46 * u], [cx, ty + 56 * u], [cx - 8 * u, ty + 46 * u]], o.tie, 2 * u);
  }
  if (o.stethoscope) {
    const ty = cy + 0.47 * W, sx = side ? 10 * u : 0;
    const tube: P2[] = []; for (let k = 0; k <= 16; k++) { const a = Math.PI * (k / 16); tube.push([cx + sx - 26 * u * Math.cos(a), ty + 30 * u * Math.sin(a)]); }
    p.stroke(tube, 4 * u, "#5a5f6a"); p.stroke(tube, 2.2 * u, "#8a909c");
    p.stroke([[cx + sx + 24 * u, ty + 8 * u], [cx + sx + 30 * u, ty + 44 * u]], 3.2 * u, "#5a5f6a");
    p.ell(cx + sx + 30 * u, ty + 50 * u, 7 * u, 7 * u, "#c9ccd2", 2 * u);
  }
  if (o.toothpick) p.stroke([[cx + (side ? 14 : 10) * u, cy + 21 * u], [cx + (side ? 36 : 30) * u, cy + 13 * u]], 2.6 * u, "#d9b37a");
};

// ---------------- bodies ----------------
export type Arms = [P2[], P2[]];
/** held prop; for the hammer the number is the strike 0 (raised) .. 1 (struck) */
export type Prop = null | "icecream" | "shako" | ["hammer" | "syringe" | "stick" | "bag" | "hoe" | "lota" | "seeds" | "samosa" | "jhara" | "basket" | "box" | "dhol" | "coin" | "torch" | "diary" | "key" | "copies", number];
const HELD = new Set(["samosa", "jhara", "basket", "box", "dhol", "coin", "torch", "diary", "key", "copies"]);

// ---------------- samosas ----------------
export const GOLD = "#e7a23a", GOLD_D = "#c27a22", FILL = "#f2cf5a", PEA = "#5fae3a", HOLLOW = "#6e4020";
/** a samosa seen from the front (rounded pyramid), centre (x, y), half-width s. st: 0 whole, 1 broken + empty, 2 broken + full,
 *  3 puffed up like a balloon. gap 0..1 opens the two broken halves */
export const drawSamosa = (p: Pen, x: number, y: number, s: number, st = 0, gap = 1, dark = 0) => {
  const col = mix(GOLD, "#5a3418", dark), cd = mix(GOLD_D, "#3a2010", dark), ow = Math.max(1.5, 0.12 * s);
  const tri = (cx: number, cy: number, w: number, h: number, rot = 0): P2[] => {
    const pts: P2[] = [];
    const v: P2[] = [[cx, cy - h * 0.62], [cx + w, cy + h * 0.38], [cx - w, cy + h * 0.38]];
    for (let i = 0; i < 3; i++) { const a = v[i], b = v[(i + 1) % 3], c = v[(i + 2) % 3]; pts.push(...curve(lerp2(c, a, 0.82), a, lerp2(a, b, 0.18), 5)); }
    return rotPts(pts, rot, cx, cy);
  };
  if (st === 0 || st === 3) {
    const k = st === 3 ? 1.35 : 1, pts = tri(x, y, s * k, s * 1.25 * k);
    if (st === 3) { // balloon: rounder, shinier, tied string
      const b = ellPts(x, y, s * 1.25, s * 1.3);
      p.poly(b, mix(col, "#ffe8a8", 0.25), ow);
      p.ell(x - 0.45 * s, y - 0.5 * s, 0.25 * s, 0.35 * s, "#fff4d0", 0, 0, 360, -30);
      p.stroke([[x, y + 1.3 * s], [x - 0.2 * s, y + 1.8 * s], [x + 0.15 * s, y + 2.3 * s], [x - 0.1 * s, y + 2.9 * s]], ow * 0.8);
      return;
    }
    p.poly(pts, col, ow);
    p.stroke([[x - 0.15 * s, y - 0.6 * s], [x + 0.1 * s, y + 0.3 * s], [x + 0.05 * s, y + 0.5 * s]], ow * 0.6, cd);
    for (const [dx, dy, r] of [[-0.4, 0.1, 0.09], [0.35, 0.05, 0.07], [0.1, -0.25, 0.06], [-0.1, 0.35, 0.08], [0.5, 0.32, 0.06]] as const) p.ell(x + dx * s, y + dy * s, r * s, r * 0.7 * s, cd, 0);
    for (let i = 0; i < 7; i++) { const u = i / 6; const a = lerp2([x - 0.92 * s, y + 0.44 * s], [x + 0.92 * s, y + 0.44 * s], u); p.stroke([[a[0], a[1]], [a[0] + 0.05 * s, a[1] - 0.14 * s]], ow * 0.5, cd); }
    return;
  }
  // broken in two: halves tilt apart, the inside shows
  const o = 0.55 * s * gap, r = 0.32 * gap;
  for (const sd of [-1, 1]) {
    const cx = x + sd * (0.35 * s + o), half = tri(cx, y, s * 0.7, s * 1.15, sd * r);
    p.poly(half, col, ow);
    const inner = ellPts(cx - sd * 0.38 * s, y + 0.05 * s, 0.24 * s, 0.62 * s, 0, 360, sd * 12);
    if (st === 1) { p.poly(inner, HOLLOW, ow * 0.7); p.ell(cx - sd * 0.38 * s, y + 0.3 * s, 0.12 * s, 0.2 * s, mix(HOLLOW, "#000000", 0.4), 0); }
    else {
      p.poly(inner, FILL, ow * 0.7);
      for (let i = 0; i < 4; i++) p.ell(cx - sd * 0.38 * s + 0.1 * s * Math.sin(i * 2.1), y - 0.3 * s + i * 0.2 * s, 0.07 * s, 0.07 * s, PEA, ow * 0.35);
      for (let i = 0; i < 3; i++) p.ell(cx - sd * 0.33 * s + 0.08 * s * Math.cos(i * 1.7), y - 0.15 * s + i * 0.25 * s, 0.09 * s, 0.06 * s, "#e0b23e", 0);
    }
  }
};

const BUILD: Record<Build, { a: number; torso: number; legs: number; tw: number }> = {
  adult: { a: 118, torso: 1.1, legs: 1.4, tw: 0.8 },
  stout: { a: 118, torso: 1.15, legs: 1.32, tw: 0.92 },
  kid: { a: 112, torso: 0.85, legs: 1.0, tw: 0.72 },
};

export type FrontOpts = {
  phase?: number; expr?: Expr; mode?: "march" | "stroll" | "stand" | "sit" | "fall"; look?: number; blink?: boolean | number; lift?: number;
  prop?: Prop; tilt?: number; headTilt?: number; wave?: number;
  /** both arms up (climbing / hugging a branch / hands up in fright), 0 .. 1 how high */
  armsUp?: number;
  /** canvas angle the key light comes FROM (painted crescent + thick outline side) */
  light?: number; facing?: -1 | 0 | 1; seed?: number;
  /** open-mouth shape while speaking (voice envelope above threshold) */
  talk?: MouthK | null;
  /** hands joined at the chest (namaste / pleading), chin resting on the right hand (bored) */
  pray?: boolean; chin?: boolean;
  /** seen from behind: no face, the hair covers the whole head (Riya standing with her back to the door) */
  back?: boolean;
};

const footStroke = (p: Pen, a: P2, b: P2, w: number, col: string) => {
  if (col !== INK) p.stroke([a, b], w + 3, INK);
  p.stroke([a, b], w, col);
};

export const bodyFront = (p: Pen, o: Outfit, opts: FrontOpts) => {
  const { phase = 0, expr = "neutral", mode = "march", look = 0, blink = false, lift = 60, prop = null, tilt = 0, headTilt = 0, wave,
    light = DEF_LIGHT, facing = 0, seed = 1, armsUp, pray, chin: chinHand, back } = opts;
  const Bd = BUILD[o.build ?? "adult"], skin = o.skin ?? SKIN, two = Math.PI * 2, lid = lidOf(blink);
  const H = headBlob(seed, Bd.a, facing), W = 2 * H.a, HH = 2 * H.b, u = W / 100;
  const tall = (1 + Bd.torso + Bd.legs) * HH, sole = 975;
  // body bob 5 % (march) / 3 % (stroll) of the height, lowest at contact (phase 0 and 0.5)
  const bob = mode === "march" ? 0.025 * tall * Math.cos(2 * two * phase) : mode === "stroll" ? 0.015 * tall * Math.cos(2 * two * phase) : 0;
  const torsoBot = mode === "sit" ? sole - 0.2 * HH : sole - Bd.legs * HH + bob;
  const chin = torsoBot - Bd.torso * HH, hc = chin - H.b, crown = hc - H.b, hipY = torsoBot - 0.12 * HH;
  const thick = thickAngle(light), ow = 5 * u;
  const legCol = mix(o.pants, INK, 0.55), armCol = mix(o.jacket, INK, 0.5), footCol = o.boots;
  const legW = 5.8 * u, footW = 7.5 * u;
  // ---- legs + feet (not rotated) ----
  p.rot = null;
  if (mode === "sit") {
    for (const side of [-1, 1]) {
      const h: P2 = [300 + side * 15 * u, hipY], k: P2 = [300 + side * 36 * u, hipY + 0.2 * HH], f: P2 = [300 + side * 44 * u, sole - 8 * u];
      p.stroke(curve(h, k, f), legW, legCol);
      footStroke(p, [f[0] - side * 2 * u, f[1]], [f[0] + side * 12 * u, f[1] - 5 * u], footW, footCol);
    }
  } else if (mode === "fall") {
    const legs: [P2, P2, P2][] = [
      [[300 - 15 * u, hipY], [300 - 46 * u, hipY + 0.5 * HH], [300 - 70 * u, hipY + 0.72 * HH]],
      [[300 + 15 * u, hipY], [300 + 50 * u, hipY + 0.45 * HH], [300 + 76 * u, hipY + 0.22 * HH]],
    ];
    legs.forEach(([h, k, f], i) => {
      p.stroke(curve(h, k, f), legW, legCol);
      footStroke(p, f, [f[0] + (i ? 14 : -14) * u, f[1] + (i ? -6 : 4) * u], footW, footCol);
    });
  } else if (o.dress) {
    for (const side of [-1, 1]) {
      const fx = 300 + side * 12 * u, fy = sole - 4 * u;
      p.stroke([[fx, sole - 0.4 * HH], [fx + side * u, fy]], legW, legCol);
      footStroke(p, [fx - side * 3 * u, fy], [fx + side * 12 * u, fy + u], footW, footCol);
    }
  } else {
    const L = mode === "march" ? lift * 1.25 : mode === "stroll" ? lift * 0.55 : 0;
    for (const [side, ph] of [[-1, 0], [1, 0.5]] as const) {
      const up = Math.max(0, Math.sin(two * (phase + ph))) * L;
      const hx = 300 + side * 15 * u, fx = 300 + side * 22 * u, fy = sole - 4 * u - up;
      const k: P2 = [(hx + fx) / 2 + side * (1.5 * u + up * 0.16), (hipY + fy) / 2 - up * 0.08];
      p.stroke(curve([hx, hipY], k, [fx, fy]), legW, legCol);
      footStroke(p, [fx - side * 3 * u, fy], [fx + side * 13 * u, fy + 0.5 * u], footW, footCol);
    }
  }
  if (o.lungi && mode !== "sit" && mode !== "fall") { // checked lungi: a wrap from the waist to just above the ankles
    const top = hipY - 0.16 * HH, bot = sole - 0.16 * HH, wt = Bd.tw * 0.5 * W * 0.86, wb = wt * 0.96;
    const lp: P2[] = [[300 - wt, top], [300 + wt, top], [300 + wb + 2 * u, bot], [300 + 4 * u, bot + 3 * u], [300 - wb - 2 * u, bot]];
    p.gradFill(lp, o.pants, mul(o.pants, SH_CLOTH), light);
    p.clip(lp, () => {
      for (let k = -6; k <= 6; k++) p.stroke([[300 + k * 9 * u, top], [300 + k * 9.4 * u, bot + 4 * u]], 2.2 * u, o.lungi!);
      for (let y = top + 8 * u; y < bot; y += 11 * u) p.stroke([[300 - wb - 4 * u, y], [300 + wb + 4 * u, y]], 2.2 * u, o.lungi!);
    });
    p.poly(lp, null, ow * 0.9);
    p.stroke([[300 + 6 * u, top + 4 * u], [300 + 9 * u, bot]], 1.6 * u);
  }
  // ---- upper body: rotates about the hips (tilt + a small weight-shift sway on every step) ----
  const sway = mode === "march" ? 1.6 * Math.sin(two * phase) : mode === "stroll" ? 1.0 * Math.sin(two * phase) : 0;
  const A = tilt + sway;
  p.rot = A ? [rad(A), 300, hipY] : null;
  const dress = !!o.dress && mode !== "sit" && mode !== "fall";
  const T: Blob = { a: ((Bd.tw / 2) * W) / 1.06, b: 0.5 * (torsoBot - (chin - 0.25 * HH)), nTop: 2.2, nBot: 2.6, egg: o.build === "stout" ? 0.17 : 0.12,
    asym: 0.04 * facing, rot: 0, noise: 0.006, seed: seed + 7 };
  const tcx = 300 + 3 * u * facing, tcy = torsoBot - T.b, tp = blobPts(tcx, tcy, T);
  const sh = (side: number): P2 => [tcx + side * 0.85 * T.a, chin + 0.12 * HH];
  const hang = (side: number, fwd: number): [P2, P2, P2] => {
    const S = sh(side), ex = tcx + side * (1.12 * T.a + 4 * u);
    const hx = ex + side * 3 * u - side * 6 * u * Math.max(0, fwd) + side * 4 * u * Math.max(0, -fwd);
    return [S, [ex, S[1] + 0.48 * HH], [hx, chin + 1.04 * HH - Math.abs(fwd) * 9 * u]];
  };
  const sw = mode === "march" || mode === "stroll" ? Math.sin(two * phase) : 0;
  // rifle at the order: butt by the right hip, held by the hanging right hand, muzzle past the crown
  const R0: P2 = [300 + 47 * u, torsoBot + 0.12 * HH], R1: P2 = [300 + 64 * u, crown - 0.32 * HH];
  const rifle = !!o.rifle && (mode === "march" || mode === "stand" || mode === "stroll");
  type Arm = { pts: [P2, P2, P2]; front: boolean };
  const arms: Arm[] = [];
  if (mode === "sit") for (const side of [-1, 1]) arms.push({ pts: [sh(side), [tcx + side * (1.1 * T.a + 6 * u), sh(side)[1] + 0.4 * HH], [tcx + side * (1.2 * T.a + 10 * u), torsoBot + 0.04 * HH]], front: false });
  else if (mode === "fall") for (const side of [-1, 1]) arms.push({ pts: [sh(side), [tcx + side * (1.15 * T.a + 12 * u), sh(side)[1] - 0.25 * HH], [tcx + side * (1.3 * T.a + 24 * u), sh(side)[1] - 0.68 * HH]], front: false });
  else if (pray) for (const side of [-1, 1]) {
    const S = sh(side);
    arms.push({ pts: [S, [tcx + side * (1.0 * T.a + 6 * u), S[1] + 0.42 * HH], [tcx + side * 3.5 * u, S[1] + 0.26 * HH]], front: true });
  }
  else if (armsUp !== undefined) for (const side of [-1, 1]) {
    const S = sh(side), k = clamp(armsUp, 0, 1);
    arms.push({ pts: [S, [tcx + side * (1.15 * T.a + 8 * u), S[1] - (0.1 + 0.25 * k) * HH], [tcx + side * (1.0 * T.a + 4 * u - 10 * u * k), S[1] - (0.35 + 0.45 * k) * HH]], front: false });
  }
  else {
    arms.push({ pts: prop === "shako" ? hang(-1, 0) : hang(-1, -sw), front: false });
    if (rifle) {
      const G = lerp2(R0, R1, 0.1);
      arms.push({ pts: [sh(1), [tcx + 1.12 * T.a + 5 * u, sh(1)[1] + 0.45 * HH], G], front: false });
    } else if (wave !== undefined) {
      const S = sh(1);
      arms.push({ pts: [S, [tcx + 1.1 * T.a + 10 * u + 3 * u * wave, S[1] - 0.22 * HH], [tcx + 1.18 * T.a + 16 * u + 12 * u * wave, S[1] - 0.6 * HH]], front: false });
    } else if (prop === "icecream") {
      const S = sh(1);
      arms.push({ pts: [S, [tcx + 1.05 * T.a + 4 * u, S[1] + 0.45 * HH], [tcx + 0.5 * T.a, S[1] + 0.4 * HH]], front: true });
    } else if (Array.isArray(prop) && HELD.has(prop[0])) {
      const S = sh(1), up = prop[0] === "jhara" ? 0.1 : prop[0] === "basket" || prop[0] === "dhol" ? 0.5 : prop[0] === "box" ? 0.42 : 0.2;
      arms.push({ pts: [S, [tcx + 1.12 * T.a + 6 * u, S[1] + 0.38 * HH], [tcx + 0.85 * T.a + 6 * u, S[1] + up * HH]], front: true });
    } else if (chinHand) {
      const S = sh(1);
      arms.push({ pts: [S, [tcx + 0.95 * T.a + 4 * u, S[1] + 0.5 * HH], [300 + 10 * u, chin + 4 * u]], front: true });
    } else if (Array.isArray(prop)) {
      const S = sh(1), k = clamp(prop[1], 0, 1);
      const E = lerp2([tcx + 1.1 * T.a + 10 * u, S[1] - 0.15 * HH], [tcx + 1.2 * T.a + 10 * u, S[1] + 0.3 * HH], k);
      const Hd = lerp2([tcx + 1.15 * T.a + 14 * u, S[1] - 0.55 * HH], [tcx + 1.45 * T.a + 22 * u, S[1] + 0.35 * HH], k);
      arms.push({ pts: [S, E, Hd], front: true });
    } else arms.push({ pts: hang(1, sw), front: false });
  }
  const drawArm = (a: Arm) => { p.stroke(curve(a.pts[0], a.pts[1], a.pts[2]), 5.2 * u, armCol); p.dot(a.pts[2][0], a.pts[2][1], 5.5 * u); };
  // behind the body: rifle, sword, arms
  if (rifle) {
    p.band([R0, R1], "#7a4b2a", 5 * u, 1.5 * u, "round");
    p.band([lerp2(R0, R1, 0.6), R1], "#8d949c", 2.4 * u, 1.2 * u, "round");
  }
  if (o.sword && mode !== "sit") {
    const s0: P2 = [tcx - 0.75 * T.a, torsoBot - 0.2 * HH];
    p.band([s0, [s0[0] - Math.sin(rad(25)) * 0.8 * HH, s0[1] + Math.cos(rad(25)) * 0.8 * HH]], "#c9ccd2", 3 * u, 1.2 * u, "round");
  }
  for (const a of arms) if (!a.front) drawArm(a);
  // torso / dress: shaded fill -> clothing clipped to it -> thick-thin ink ring
  if (dress) {
    const D: Blob = { a: 0.5 * W * 0.98, b: 0.5 * ((sole - 0.35 * HH) - (chin - 0.2 * HH)), nTop: 2.0, nBot: 3.0, egg: 0.35, asym: 0.03 * facing, rot: 0, noise: 0.006, seed: seed + 9 };
    const dp = blobPts(300, sole - 0.35 * HH - D.b, D);
    p.gradFill(dp, o.dress!, mul(o.dress!, SH_CLOTH), light);
    p.inkRing(dp, ow, thick);
    const Sw: Blob = { a: 0.37 * W, b: 0.3 * HH, nTop: 2.2, nBot: 2.4, egg: 0.1, asym: 0, rot: 0, noise: 0.006, seed: seed + 8 };
    const sp = blobPts(300, chin + 0.12 * HH, Sw);
    p.gradFill(sp, o.jacket, mul(o.jacket, SH_CLOTH), light);
    p.inkRing(sp, ow * 0.9, thick);
  } else {
    p.gradFill(tp, o.jacket, mul(o.jacket, SH_CLOTH), light);
    p.clip(tp, () => {
      if (o.belt) {
        for (const s of [-1, 1]) p.band([[tcx - s * 0.75 * T.a, chin - 0.05 * HH], [tcx + s * 0.8 * T.a, torsoBot - 0.1 * HH]], o.belt!, 5.5 * u, 1.8 * u);
        const xc = tcx + 0.025 * T.a, yc = chin - 0.05 * HH + (torsoBot - 0.1 * HH - (chin - 0.05 * HH)) * (0.75 / 1.55);
        p.poly([[xc - 3.5 * u, yc - 3.5 * u], [xc + 3.5 * u, yc - 3.5 * u], [xc + 3.5 * u, yc + 3.5 * u], [xc - 3.5 * u, yc + 3.5 * u]], "#d9dde0", 1.5 * u);
      }
      if (o.sash) p.band([[tcx - 1.3 * T.a, torsoBot - 0.32 * HH], [tcx + 1.3 * T.a, torsoBot - 0.32 * HH]], o.sash, 0.13 * HH, 1.8 * u);
      for (let i = 0; i < 4; i++) {
        const y = chin + 0.12 * HH + i * 0.2 * HH;
        if (o.sash && Math.abs(y - (torsoBot - 0.32 * HH)) < 0.08 * HH) continue;
        p.dot(tcx + 2 * u * facing, y, 2.2 * u + 0.8 * u, INK); p.dot(tcx + 2 * u * facing, y, 2.2 * u, o.buttons ?? shade(o.jacket, 0.7));
      }
    });
    if (o.gamcha) { // the oily red gamcha over the left shoulder, hanging down the chest
      const gs = -(facing || 1), g0: P2 = [tcx + gs * 0.62 * T.a, chin - 0.02 * HH];
      const gp: P2[] = [[g0[0] - 11 * u, g0[1] - 3 * u], [g0[0] + 11 * u, g0[1] - 3 * u], [g0[0] + 9 * u + gs * 4 * u, torsoBot - 0.28 * HH], [g0[0] - 1 * u + gs * 4 * u, torsoBot - 0.2 * HH], [g0[0] - 10 * u + gs * 4 * u, torsoBot - 0.28 * HH]];
      p.poly(gp, o.gamcha, 2 * u);
      for (const yy of [0.3, 0.55]) p.stroke([[g0[0] - 9 * u, g0[1] + yy * 0.8 * HH], [g0[0] + 10 * u, g0[1] + yy * 0.8 * HH]], 1.8 * u, "#f2d36a");
      p.ell(g0[0] + 3 * u, g0[1] + 0.25 * HH, 4 * u, 3 * u, shade(o.gamcha, 1.25), 0); // oil shine
    }
    if (o.sash) { const s = facing || 1; p.poly([[tcx + s * 0.55 * T.a, torsoBot - 0.3 * HH], [tcx + s * 0.75 * T.a, torsoBot + 0.05 * HH], [tcx + s * 0.45 * T.a, torsoBot + 0.02 * HH]], o.sash, 1.6 * u); }
    p.inkRing(tp, ow, thick);
  }
  if (o.tie2) { const ty = chin + 0.04 * HH; p.poly([[300 - 4 * u, ty], [300 + 4 * u, ty], [300 + 6 * u, ty + 0.42 * HH], [300, ty + 0.5 * HH], [300 - 6 * u, ty + 0.42 * HH]], o.tie2, 1.6 * u); }
  // in front of the body: hands holding props
  for (const a of arms) if (a.front) {
    drawArm(a);
    const [hx, hy] = a.pts[2];
    if (pray) { p.ell(hx, hy - 2 * u, 7 * u, 11 * u, skin, 2 * u); continue; }
    if (Array.isArray(prop) && HELD.has(prop[0])) {
      const k = prop[1];
      if (prop[0] === "samosa") drawSamosa(p, hx - 4 * u, hy - 16 * u, 17 * u, k < 0.33 ? 0 : k < 0.66 ? 1 : 2, 1);
      else if (prop[0] === "torch") { // a torch held forward, its warm beam fanning out (k = shake 0..1)
        const a = rad(-8 + 6 * Math.sin(k * 40));
        const tip = rotPts([[hx + 46 * u, hy - 6 * u]], a, hx, hy)[0];
        const g = p.g; g.save(); g.globalAlpha = 0.35; p.poly(rotPts([[hx + 46 * u, hy - 12 * u], [hx + 300 * u, hy - 70 * u], [hx + 300 * u, hy + 60 * u], [hx + 46 * u, hy]], a, hx, hy), "#fff2b0", 0); g.restore();
        p.band(rotPts([[hx - 10 * u, hy - 6 * u], [hx + 40 * u, hy - 6 * u]], a, hx, hy), "#3a3d47", 11 * u, 1.6 * u);
        p.ell(tip[0], tip[1], 5 * u, 9 * u, "#fff6c8", 1.6 * u);
      } else if (prop[0] === "diary") { // Riya's old diary: worn red cover, a paper label (no text)
        p.poly(rrect(hx - 30 * u, hy - 44 * u, hx + 18 * u, hy + 14 * u, 3 * u), "#8a2f34", 2.4 * u);
        p.poly(rrect(hx - 22 * u, hy - 30 * u, hx + 10 * u, hy - 14 * u, 2 * u), "#e9dcc0", 1.2 * u);
        p.stroke([[hx - 26 * u, hy - 44 * u], [hx - 26 * u, hy + 14 * u]], 2 * u, "#5a1e22");
      } else if (prop[0] === "key") { p.ell(hx + 4 * u, hy - 14 * u, 8 * u, 8 * u, null, 3 * u); p.band([[hx + 4 * u, hy - 6 * u], [hx + 4 * u, hy + 24 * u]], "#c9a23a", 3 * u, 1 * u); p.stroke([[hx + 4 * u, hy + 16 * u], [hx + 12 * u, hy + 16 * u]], 3 * u, "#c9a23a"); }
      else if (prop[0] === "copies") { for (let i = 0; i < 4; i++) p.poly(rrect(hx - 34 * u, hy - 18 * u - i * 5 * u, hx + 30 * u, hy - 12 * u - i * 5 * u, 1.5 * u), ["#f2efe6", "#9fd4ff", "#f2c94c", "#f2efe6"][i], 1.4 * u); }
      else if (prop[0] === "coin") { p.ell(hx, hy - 9 * u, 8 * u, 8 * u, "#f2c443", 2 * u); p.ell(hx, hy - 9 * u, 4.5 * u, 4.5 * u, null, 1.2 * u); }
      else if (prop[0] === "jhara") { // big skimmer: long iron handle, round perforated disc; k > .5 carries a samosa
        p.band([[hx + 4 * u, hy + 8 * u], [hx + 66 * u, hy - 20 * u]], "#5a5f6a", 3.5 * u, 1.2 * u, "round");
        p.ell(hx + 84 * u, hy - 24 * u, 22 * u, 9 * u, "#8a909c", 2.4 * u);
        for (let i = -2; i <= 2; i++) for (let j = -1; j <= 1; j++) p.dot(hx + 84 * u + i * 7 * u, hy - 24 * u + j * 3.5 * u, 1.3 * u);
        if (k > 0.5) drawSamosa(p, hx + 84 * u, hy - 40 * u, 15 * u, 0);
      } else if (prop[0] === "basket") { // wide basket of fresh samosas, steaming
        for (let i = 0; i < 5; i++) drawSamosa(p, hx - 34 * u + i * 15 * u, hy - 10 * u - (i % 2) * 6 * u, 10 * u, 0);
        p.poly([[hx - 50 * u, hy - 6 * u], [hx + 40 * u, hy - 6 * u], [hx + 32 * u, hy + 26 * u], [hx - 42 * u, hy + 26 * u]], "#c99a5a", 2.6 * u);
        for (let i = 0; i < 6; i++) p.stroke([[hx - 46 * u + i * 15 * u, hy - 4 * u], [hx - 40 * u + i * 14 * u, hy + 24 * u]], 1.4 * u, "#8a6234");
        p.stroke([[hx - 48 * u, hy + 8 * u], [hx + 37 * u, hy + 8 * u]], 1.4 * u, "#8a6234");
      } else if (prop[0] === "box") { // a small tin trunk tied with string
        p.poly(rrect(hx - 40 * u, hy - 30 * u, hx + 30 * u, hy + 16 * u, 4 * u), "#3f6fa8", 2.4 * u);
        p.stroke([[hx - 40 * u, hy - 16 * u], [hx + 30 * u, hy - 16 * u]], 1.8 * u);
        p.stroke([[hx - 5 * u, hy - 32 * u], [hx - 5 * u, hy + 18 * u]], 2.4 * u, "#e6d6ae");
      } else if (prop[0] === "dhol") { // barrel drum slung across the belly
        p.poly(rrect(hx - 70 * u, hy - 26 * u, hx + 26 * u, hy + 22 * u, 20 * u), "#c0533a", 2.6 * u);
        for (const x of [hx - 64 * u, hx + 20 * u]) p.ell(x, hy - 2 * u, 9 * u, 24 * u, "#f1ece0", 2.2 * u);
        for (let i = 0; i < 6; i++) p.stroke([[hx - 58 * u + i * 13 * u, hy - 24 * u], [hx - 52 * u + i * 13 * u, hy + 20 * u]], 1.4 * u, "#f2c94c");
      }
      p.dot(hx, hy, 5.5 * u);
      continue;
    }
    if (prop === "icecream") {
      p.poly([[hx - 8 * u, hy - 12 * u], [hx + 8 * u, hy - 12 * u], [hx, hy + 7 * u]], "#e0a35a", 1.8 * u);
      p.ell(hx, hy - 19 * u, 11 * u, 10 * u, "#f7c6d9", 2.2 * u);
      p.dot(hx, hy, 5.5 * u);
    } else if (Array.isArray(prop) && prop[0] === "syringe") {
      // a big comedy syringe held up like a trophy: barrel, plunger, a long needle pointing up
      const ang = rad(-12 + 60 * clamp(prop[1], 0, 1));
      const Rh = (pts: P2[]) => rotPts(pts, ang, hx, hy);
      p.poly(Rh([[hx - 9 * u, hy + 30 * u], [hx + 9 * u, hy + 30 * u], [hx + 9 * u, hy - 46 * u], [hx - 9 * u, hy - 46 * u]]), "#d9eef7", 2.2 * u);
      p.poly(Rh([[hx - 7 * u, hy - 2 * u], [hx + 7 * u, hy - 2 * u], [hx + 7 * u, hy - 44 * u], [hx - 7 * u, hy - 44 * u]]), "#7fd0e6", 0);
      for (let k = 0; k < 4; k++) p.stroke(Rh([[hx - 9 * u, hy - 10 * u - k * 9 * u], [hx - 2 * u, hy - 10 * u - k * 9 * u]]), 1.4 * u);
      p.band(Rh([[hx, hy + 30 * u], [hx, hy + 52 * u]]), "#c9ccd2", 4 * u, 1.2 * u);
      p.poly(Rh([[hx - 14 * u, hy + 50 * u], [hx + 14 * u, hy + 50 * u], [hx + 14 * u, hy + 57 * u], [hx - 14 * u, hy + 57 * u]]), "#c9ccd2", 1.6 * u);
      p.stroke(Rh([[hx, hy - 46 * u], [hx, hy - 96 * u]]), 1.8 * u, "#8a8f98");
      p.dot(hx, hy, 5.5 * u);
    } else if (Array.isArray(prop) && prop[0] === "stick") {
      // a walking stick held upright (k: 0 planted, 1 raised like a sword)
      const ang = rad(8 - 35 * clamp(prop[1], 0, 1));
      const Rh = (pts: P2[]) => rotPts(pts, ang, hx, hy);
      p.band(Rh([[hx, hy + 70 * u], [hx, hy - 120 * u]]), "#8a5a34", 5.5 * u, 1.8 * u, "round");
      p.stroke(Rh([[hx, hy - 60 * u], [hx + 14 * u, hy - 78 * u]]), 3.2 * u, "#8a5a34");
      p.dot(hx, hy, 5.5 * u);
    } else if (Array.isArray(prop) && prop[0] === "hoe") {
      // a farmer's hoe (fawda): long handle, flat iron blade; k = 0 raised high .. 1 struck into the ground
      const ang = rad(-80 + 115 * clamp(prop[1], 0, 1));
      const Rh = (pts: P2[]) => rotPts(pts, ang, hx, hy);
      p.band(Rh([[hx, hy + 20 * u], [hx, hy - 130 * u]]), "#8a5a34", 5.5 * u, 1.8 * u, "round");
      p.poly(Rh([[hx - 6 * u, hy - 128 * u], [hx + 40 * u, hy - 140 * u], [hx + 44 * u, hy - 112 * u], [hx - 4 * u, hy - 112 * u]]), "#7d848c", 2.4 * u);
      p.dot(hx, hy, 5.5 * u);
    } else if (Array.isArray(prop) && prop[0] === "lota") {
      // a brass water pot (lota); k = tilt 0 upright .. 1 pouring (water stream)
      const k = clamp(prop[1], 0, 1), ang = rad(-80 * k);
      const Rh = (pts: P2[]) => rotPts(pts, ang, hx, hy);
      const c = Rh([[hx + 6 * u, hy + 18 * u]])[0];
      p.ell(c[0], c[1], 24 * u, 20 * u, "#d9a63a", 2.4 * u);
      const m = Rh([[hx + 6 * u, hy - 2 * u]])[0];
      p.ell(m[0], m[1], 11 * u, 5 * u, "#b8862a", 2 * u);
      if (k > 0.5) for (let i = 0; i < 3; i++) p.stroke([[m[0] + 10 * u + i * 4 * u, m[1]], [m[0] + 18 * u + i * 4 * u, m[1] + 120 * u]], 2.2 * u, "#8fd0f2");
      p.dot(hx, hy, 5.5 * u);
    } else if (Array.isArray(prop) && prop[0] === "seeds") {
      // a small cloth seed bag; k = throw phase: seeds fly out when > 0.5
      const k = clamp(prop[1], 0, 1);
      p.poly([[hx - 18 * u, hy + 4 * u], [hx + 18 * u, hy + 4 * u], [hx + 22 * u, hy + 40 * u], [hx - 22 * u, hy + 40 * u]], "#d9c08a", 2.2 * u);
      if (k > 0.5) for (let i = 0; i < 7; i++) p.dot(hx + 30 * u + i * 9 * u, hy - 10 * u + (i % 3) * 8 * u + 30 * u * (k - 0.5), 2.6 * u, "#f2c443");
      p.dot(hx, hy, 5.5 * u);
    } else if (Array.isArray(prop) && prop[0] === "bag") {
      // a cloth bag by its strap
      p.stroke([[hx, hy], [hx - 4 * u, hy + 22 * u]], 2.4 * u, "#6b4a2e");
      p.poly([[hx - 26 * u, hy + 20 * u], [hx + 18 * u, hy + 20 * u], [hx + 22 * u, hy + 66 * u], [hx - 30 * u, hy + 66 * u]], "#c98a3a", 2.4 * u);
      p.stroke([[hx - 26 * u, hy + 34 * u], [hx + 19 * u, hy + 34 * u]], 2 * u, "#8a5a24");
      p.dot(hx, hy, 5.5 * u);
    } else if (Array.isArray(prop)) {
      const ang = rad(-70 + 105 * clamp(prop[1], 0, 1));
      const Rh = (pts: P2[]) => rotPts(pts, ang, hx, hy);
      p.band(Rh([[hx, hy + 12 * u], [hx, hy - 44 * u]]), "#8a5a34", 5 * u, 1.5 * u, "round");
      p.poly(Rh([[hx - 12 * u, hy - 58 * u], [hx + 20 * u, hy - 58 * u], [hx + 20 * u, hy - 42 * u], [hx - 12 * u, hy - 42 * u]]), "#7d848c", 2.2 * u);
      p.dot(hx, hy, 5.5 * u);
    }
  }
  if (prop === "shako") { // carried by the left hand
    const [hx, hy] = arms[0].pts[2];
    p.poly([[hx - 14 * u, hy + 3 * u], [hx + 14 * u, hy + 3 * u], [hx + 16 * u, hy + 30 * u], [hx - 16 * u, hy + 30 * u]], "#3a3d47", 2.2 * u);
    p.ell(hx, hy + 31 * u, 3.5 * u, 3.5 * u, "#2b7a4b", 1.5 * u);
    p.dot(hx, hy, 5.5 * u);
  }
  // ---- head: rotates with the body, plus its own tilt about the chin ----
  const Ah = A + headTilt, [cpx, cpy] = rotAbout([300, chin], rad(A), [300, hipY]);
  p.rot = Ah ? [rad(Ah), 300, chin, cpx - 300, cpy - chin] : null;
  hatBehind(p, o, H, 300, hc, light, thick, ow, false);
  const hp = blobPts(300, hc, H);
  p.shadedFill(hp, skin, mul(skin, SH_SKIN), light, H.a);
  p.inkRing(hp, ow, thick);
  if (back) { // the back of the head: all hair, plaits in front of it
    p.shadedFill(hp, o.hair ?? INK, mul(o.hair ?? INK, SH_FELT), light, H.a); p.inkRing(hp, ow, thick);
    p.stroke([[300, hc - H.b * 0.9], [300, hc + H.b * 0.5]], 1.6 * u, mix(o.hair ?? INK, "#ffffff", 0.2));
    if (o.plaits) for (const sd of [-1, 1]) { const px = 300 + sd * 0.55 * H.a; for (let k = 0; k < 5; k++) p.ell(px, hc + 0.5 * H.b + k * 0.3 * H.a, 0.16 * H.a, 0.2 * H.a, o.hair ?? INK, ow * 0.6);
      const by = hc + 0.5 * H.b + 1.55 * H.a; p.poly([[px, by], [px - 0.26 * H.a, by - 0.15 * H.a], [px - 0.26 * H.a, by + 0.15 * H.a]], o.plaits, ow * 0.5); p.poly([[px, by], [px + 0.26 * H.a, by - 0.15 * H.a], [px + 0.26 * H.a, by + 0.15 * H.a]], o.plaits, ow * 0.5); }
    p.rot = null; return;
  }
  hatOn(p, o, hp, H, 300, hc, light, seed, facing, false);
  const ghostHair = () => { // wet-looking strands hanging over the forehead and one eye
    if (!o.ghost) return;
    for (const [dx, len, w] of [[-26, 40, 6], [-14, 52, 7], [-4, 30, 5], [20, 46, 6], [30, 34, 5]] as const) {
      const x0 = 300 + dx * u + 7 * u * facing, y0 = hc - 0.62 * H.b;
      p.stroke(curve([x0, y0], [x0 + 3 * u, y0 + len * 0.5 * u], [x0 - 2 * u, y0 + len * u], 8), w * u, o.hair ?? INK);
    }
  };
  const brim = !!o.hat && o.hat !== "hair" && o.hat !== "bonnet" && o.hat !== "cap" && o.hat !== "crown" && o.hat !== "turban" && o.hat !== "gandhi";
  TALK = opts.talk ?? null; CURL = !!o.curl; BINDI = o.bindi; SPECS = o.specs;
  faceFront(p, 300, hc, W, expr, facing, look, lid, brim, skin, o.moustache, o.build === "stout", o.beard);
  TALK = null; CURL = false; BINDI = undefined; SPECS = undefined;
  ghostHair();
  extras(p, o, 300 + 7 * (W / 100) * facing, hc, W, false);
  p.rot = null;
};

export type SideOpts = {
  phase?: number; expr?: Expr; mode?: "march" | "stand" | "swing" | "push"; blink?: boolean | number; stomp?: number; pose?: number;
  /** step length as a multiple of 0.8 m (370 units): matches 1.6 m/s at 2 steps/s; scale by the view's foreshortening */
  stride?: number; light?: number; seed?: number; talk?: MouthK | null;
  /** push mode: where the hands land at pose 1, in final canvas units (e.g. the swing kid's back) */
  hand?: [number, number];
};

/** two-bone leg, knee bending forward (+x) */
const ik = (hip: P2, ank: P2, l1: number, l2: number): P2 => {
  const dx = ank[0] - hip[0], dy = ank[1] - hip[1], d = clamp(Math.hypot(dx, dy), 1, l1 + l2 - 0.01);
  const A = Math.acos(clamp((l1 * l1 + d * d - l2 * l2) / (2 * l1 * d), -1, 1)), k = Math.atan2(dy, dx) - A;
  return [hip[0] + l1 * Math.cos(k), hip[1] + l1 * Math.sin(k)];
};

/** hip height of the seated kid in `swing` mode (design units); swingKid seats the torso bottom on the plank */
const SWING_HIP = 733;

/** side view facing screen-right; march footfalls land at phase 0 (near foot) and 0.5 (far foot), like the front view.
 *  The stance foot is planted: it slides back at exactly the walking speed while the hip rises and falls over it. */
export const bodySide = (p: Pen, o: Outfit, opts: SideOpts) => {
  const { phase = 0, expr = "neutral", mode = "march", blink = false, stomp = 1, pose = 0, stride = 1, light = DEF_LIGHT, seed = 1 } = opts;
  const Bd = BUILD[o.build ?? "adult"], skin = o.skin ?? SKIN, two = Math.PI * 2, lid = lidOf(blink);
  const H: Blob = { ...headBlob(seed, Bd.a, 1), asym: 0.12, rot: rad(3 + 3 * (rnd(seed, 7) - 0.5)) };
  const W = 2 * H.a, HH = 2 * H.b, u = W / 100, sole = 975, ankY = sole - 4 * u;
  const thick = thickAngle(light), ow = 5 * u;
  const legLen = (Bd.legs + 0.12) * HH - 4 * u, l1 = legLen / 2, l2 = legLen / 2;
  const nearCol = mix(o.pants, INK, 0.55), farCol = mix(o.pants, INK, 0.75), footCol = o.boots;
  type LegS = { ank: P2; pitch: number; near: boolean };
  const legs: LegS[] = [];
  let hipY = ankY - legLen * 0.995, lean = 0, nearFwd = 0;
  if (mode === "march") {
    const S = 370 * stride, liftH = Math.max(22, 40 + 70 * (stomp - 1));
    const st = (ph: number) => {
      const c = (((phase + ph) % 1) + 1) % 1;
      if (c < 0.5) { const s = c / 0.5; return { x: S / 2 - S * s, h: 0, stance: true, s }; }
      const s = (c - 0.5) / 0.5; // swing: cycloid in world space, so the foot leaves and lands at zero ground speed
      return { x: -S / 2 + S * s - (S / Math.PI) * Math.sin(2 * Math.PI * s), h: liftH * Math.sin(Math.PI * s), stance: false, s };
    };
    const nL = st(0), fL = st(0.5), stance = nL.stance ? nL : fL;
    const Leff = legLen * (1 - 0.035 * Math.sin(Math.PI * stance.s));
    hipY = ankY - Math.sqrt(Math.max(1, Leff * Leff - stance.x * stance.x));
    for (const [L, near] of [[fL, false], [nL, true]] as const)
      legs.push({ ank: [300 + L.x, ankY - L.h], pitch: L.stance ? 0 : rad(35 * Math.sin(Math.PI * L.s) * (1 - 1.6 * L.s)), near });
    lean = 4 + 3 * Math.cos(2 * two * phase); // 7 deg at contact, 1 deg at passing
    nearFwd = nL.x / (S / 2);
  } else if (mode === "push") {
    hipY = ankY - 0.87 * legLen;
    legs.push({ ank: [300 - 0.5 * legLen, ankY], pitch: rad(-8), near: false }, { ank: [300 + 0.32 * legLen, ankY], pitch: 0, near: true });
    lean = 14 * pose;
  } else if (mode === "swing") {
    hipY = SWING_HIP;
    const a = rad(60 * pose);
    for (const [dx, near] of [[-6, false], [0, true]] as const) {
      const knee: P2 = [300 + l1 * 0.98 + dx * u, hipY + 6 * u];
      legs.push({ ank: [knee[0] + l2 * Math.sin(a), knee[1] + l2 * Math.cos(a)], pitch: -a * 0.5, near });
    }
  } else {
    legs.push({ ank: [300 - 4 * u, ankY], pitch: 0, near: false }, { ank: [300 + 4 * u, ankY], pitch: 0, near: true });
  }
  const torsoBot = hipY + 0.12 * HH, chin = torsoBot - Bd.torso * HH, hc = chin - H.b, crown = hc - H.b, hip: P2 = [300, hipY];
  p.rot = null;
  for (const L of legs) {
    const knee = mode === "swing" ? ([300 + l1 * 0.98 + (L.near ? 0 : -6 * u), hipY + 6 * u] as P2) : ik(hip, L.ank, l1, l2);
    const hp0: P2 = [300 + (L.near ? 0 : -5 * u), hipY];
    p.stroke([hp0, knee, L.ank], 5.8 * u, L.near ? nearCol : farCol);
    const c = Math.cos(L.pitch), s = Math.sin(L.pitch);
    footStroke(p, [L.ank[0] - 3 * u * c, L.ank[1] - 3 * u * s], [L.ank[0] + 13 * u * c, L.ank[1] + 13 * u * s + 0.5 * u],
      7.5 * u, L.near ? footCol : footCol === INK ? INK : shade(footCol, 0.82));
  }
  // ---- upper body leans about the hip ----
  p.rot = lean ? [rad(lean), 300, hipY] : null;
  const T: Blob = { a: (o.build === "stout" ? 0.36 : 0.31) * W, b: 0.5 * (torsoBot - (chin - 0.25 * HH)), nTop: 2.2, nBot: 2.5, egg: 0.1, asym: 0.06,
    rot: 0, noise: 0.006, seed: seed + 7 };
  const tcx = 300 + 2 * u, tcy = torsoBot - T.b, tp = blobPts(tcx, tcy, T);
  const armCol = mix(o.jacket, INK, 0.5), farArm = mix(o.jacket, INK, 0.68);
  const S: P2 = [tcx + 0.05 * T.a, chin + 0.14 * HH], aLen = 0.95 * HH;
  const swingArm = (ang: number): [P2, P2, P2] => {
    const e: P2 = [S[0] + Math.sin(ang) * aLen * 0.5, S[1] + Math.cos(ang) * aLen * 0.5], a2 = ang + rad(16) * Math.sign(ang || 1);
    return [S, e, [e[0] + Math.sin(a2) * aLen * 0.5, e[1] + Math.cos(a2) * aLen * 0.5]];
  };
  const rifle = !!o.rifle && (mode === "march" || mode === "stand");
  const B0: P2 = [tcx + 0.72 * T.a, chin + 0.58 * HH], B1: P2 = [tcx - 0.95 * T.a - 22 * u, crown - 0.4 * HH];
  let near: [P2, P2, P2], far: [P2, P2, P2] | null;
  if (mode === "swing") { near = [S, [S[0] + 12 * u, S[1] - 0.16 * HH], [300 + 6 * u, chin - 0.3 * HH]]; far = [S, [S[0] + 8 * u, S[1] - 0.18 * HH], [300 + 2 * u, chin - 0.36 * HH]]; }
  else if (mode === "push") {
    const reach = 0.55 * HH + 0.45 * HH * pose;
    let hN: P2 = [S[0] + reach, S[1] + 0.06 * HH];
    if (opts.hand) {
      // target is in final canvas units; the arm is drawn inside the lean rotation, so undo it
      const th = -rad(lean), dx = opts.hand[0] - 300, dy = opts.hand[1] - hipY;
      const tg: P2 = [300 + dx * Math.cos(th) - dy * Math.sin(th), hipY + dx * Math.sin(th) + dy * Math.cos(th)];
      hN = [hN[0] + (tg[0] - hN[0]) * pose, hN[1] + (tg[1] - hN[1]) * pose];
    }
    near = [S, [(S[0] + hN[0]) / 2, (S[1] + hN[1]) / 2 + 0.06 * HH], hN];
    far = [S, [(S[0] + hN[0]) / 2 - 4 * u, (S[1] + hN[1]) / 2 - 0.02 * HH], [hN[0] - 6 * u, hN[1] - 0.08 * HH]];
  } else if (rifle) { near = [S, [S[0] - 4 * u, S[1] + 0.42 * HH], B0]; far = mode === "march" ? swingArm(rad(30) * nearFwd) : swingArm(0); }
  else { near = swingArm(rad(-30) * nearFwd); far = mode === "march" ? swingArm(rad(30) * nearFwd) : null; }
  if (far) { p.stroke(curve(far[0], far[1], far[2]), 5.2 * u, farArm); p.dot(far[2][0], far[2][1], 5.5 * u); }
  p.gradFill(tp, o.jacket, mul(o.jacket, SH_CLOTH), light);
  p.clip(tp, () => {
    if (o.belt) p.band([[tcx - 0.65 * T.a, chin - 0.05 * HH], [tcx + 0.75 * T.a, torsoBot - 0.1 * HH]], o.belt!, 5.5 * u, 1.8 * u);
    if (o.sash) p.band([[tcx - 1.3 * T.a, torsoBot - 0.32 * HH], [tcx + 1.3 * T.a, torsoBot - 0.32 * HH]], o.sash, 0.13 * HH, 1.8 * u);
    if (!o.dress) for (let i = 0; i < 3; i++) { const y = chin + 0.16 * HH + i * 0.24 * HH; p.dot(tcx + 0.8 * T.a, y, 3 * u, INK); p.dot(tcx + 0.8 * T.a, y, 2.2 * u, o.buttons ?? shade(o.jacket, 0.7)); }
  });
  p.inkRing(tp, ow, thick);
  if (rifle) {
    p.band([B0, B1], "#7a4b2a", 5 * u, 1.5 * u, "round");
    p.band([lerp2(B0, B1, 0.6), B1], "#8d949c", 2.4 * u, 1.2 * u, "round");
  }
  p.stroke(curve(near[0], near[1], near[2]), 5.2 * u, armCol); p.dot(near[2][0], near[2][1], 5.5 * u);
  // ---- head ----
  const hx = 300 + 4 * u;
  hatBehind(p, o, H, hx, hc, light, thick, ow, true);
  const hp = blobPts(hx, hc, H);
  p.shadedFill(hp, skin, mul(skin, SH_SKIN), light, H.a);
  p.inkRing(hp, ow, thick);
  hatOn(p, o, hp, H, hx, hc, light, seed, 1, true);
  const brim = !!o.hat && o.hat !== "hair" && o.hat !== "bonnet" && o.hat !== "cap" && o.hat !== "crown" && o.hat !== "turban";
  TALK = opts.talk ?? null;
  faceSide(p, hx, hc, W, expr, lid, brim, skin, o.moustache, o.build === "stout");
  TALK = null;
  extras(p, o, hx + 22 * (W / 100), hc, W, true);
  p.rot = null;
};

/** rope + seat + seated kid on a 700 x 2300 canvas; the pivot is design (350, 20); kid drawn at 0.92 scale */
export const swingKid = (p: Pen, o: Outfit, kick: number, expr: Expr, light = DEF_LIGHT, blink: number = 0) => {
  const rope = 1830, k = 1.1, HH = 2 * headBlob(5, BUILD[o.build ?? "adult"].a, 1).b;
  // two ropes from the pivot to the ends of a wide plank, the kid framed between them: a single rope behind the kid
  // ended at the cap and read as a hanging. Far rope behind the kid, near rope drawn over (clear of the face).
  const seat = rope + 18, x0 = 150, x1 = 550;
  p.line([[350, 20], [x0 + 16, seat + 4]], "#a07a4c", 10);
  p.poly(rrect(x0, seat, x1, seat + 36, 10), "#b5653f", 9);
  const g = p.g;
  g.save();
  g.translate(350 - 300 * k, rope + 18 - (SWING_HIP + 0.12 * HH) * k);
  g.scale(k, k);
  bodySide(new Pen(g), o, { expr, mode: "swing", pose: kick, light, seed: 5, blink });
  g.restore();
  p.line([[350, 20], [x1 - 16, seat + 4]], "#a07a4c", 10);
};

// ---------------- effects ----------------
export const fxNote = (p: Pen, kind: number, col = "#1f2a44") => {
  p.ell(70, 200, 46, 34, col, 8, 0, 360, -20);
  p.stroke([[110, 190], [110, 40]], 14);
  if (kind === 0) p.poly([[110, 40], [170, 70], [170, 110], [110, 82]], col, 8);
  else {
    p.ell(150, 170, 40, 30, col, 8, 0, 360, -20);
    p.stroke([[186, 160], [186, 20]], 14);
    p.poly([[110, 40], [186, 20], [186, 50], [110, 70]], col, 8);
  }
};

/** spark / impact star on a 500 x 500 canvas; t in 0..1 */
export const fxBurst = (p: Pen, t: number, col = "#fff3b0", rays = 10, r0 = 40, r1 = 230) => {
  const c = 250, e = 1 - (1 - t) ** 3;
  for (let i = 0; i < rays; i++) {
    const a = rad((i * 360) / rays + 7 * (i % 2)), ra = r0 + (r1 - r0) * e * (0.75 + 0.25 * (i % 2));
    p.poly([[c + r0 * 0.5 * Math.cos(a + 0.18), c + r0 * 0.5 * Math.sin(a + 0.18)], [c + ra * Math.cos(a), c + ra * Math.sin(a)],
      [c + r0 * 0.5 * Math.cos(a - 0.18), c + r0 * 0.5 * Math.sin(a - 0.18)]], col, Math.max(3, 8 * (1 - t)));
  }
  if (t < 0.5) p.ell(c, c, r0 * (1.4 - t), r0 * (1.4 - t), WHITE, 8);
};

/** water splash crown on an 800 x 800 canvas; t in 0..1 */
export const fxSplash = (p: Pen, t: number) => {
  const c = 400, size = 800, rise = Math.sin(Math.min(1, t * 1.3) * Math.PI);
  const blue = "#bfe8ff", deep = "#6cc0f0";
  if (rise > 0.02) {
    const pts: P2[] = [];
    for (let i = 0; i < 19; i++) {
      const h = (i % 2 ? 260 : 130) * rise * (0.7 + 0.3 * Math.sin(i * 1.7));
      pts.push([c - 330 + (660 * i) / 18, size - 120 - h]);
    }
    p.poly([...pts, [c + 330, size - 90], [c - 330, size - 90]], blue, 10);
    p.ell(c, size - 100, 360, 46, deep, 10);
  }
  for (let i = 0; i < 8; i++) {
    const a = rad(200 + i * 18), d = 120 + 380 * t, y = size - 160 + d * Math.sin(a) + 520 * t * t, r = 26 * (1 - t) + 6;
    if (t > 0.08 && y < size - 40) p.ell(c + d * Math.cos(a), y, r, r * 1.25, blue, 7);
  }
};

/** dust puff on a 300 x 300 canvas; t in 0..1 */
export const fxPuff = (p: Pen, t: number) => {
  for (let i = 0; i < 5; i++) {
    const a = rad(160 + i * 55), d = 40 + 70 * t, r = (34 + 20 * (i % 2)) * (1 - 0.6 * t);
    p.ell(150 + d * Math.cos(a), 180 + d * 0.45 * Math.sin(a), r, r * 0.8, `rgba(238,225,205,${(1 - t).toFixed(3)})`, 0);
  }
};

/** circling stars on a 420 x 210 canvas */
export const fxStars = (p: Pen, t: number) => {
  for (let i = 0; i < 4; i++) {
    const a = t * Math.PI * 2 + (i * Math.PI) / 2, x = 210 + 150 * Math.cos(a), y = 110 + 40 * Math.sin(a), pts: P2[] = [];
    for (let k = 0; k < 10; k++) { const r = k % 2 ? 14 : 34, b = rad(k * 36 - 90); pts.push([x + r * Math.cos(b), y + r * Math.sin(b)]); }
    p.poly(pts, "#ffd84a", 6);
  }
};

/** three jittering strain ticks on a 300 x 300 canvas */
export const fxCreak = (p: Pen, t: number) => {
  const j = 6 * Math.sin(t * 40);
  for (const a of [-30, 0, 30]) {
    const b = rad(a - 90);
    p.stroke([[150 + 70 * Math.cos(b) + j, 230 + 70 * Math.sin(b)], [150 + 100 * Math.cos(b) + 10 + j, 230 + 100 * Math.sin(b)],
      [150 + 130 * Math.cos(b) + j, 230 + 130 * Math.sin(b)]], 10);
  }
};

/** flat water ring (drawn top-down) on a 600 x 600 canvas; t in 0..1 */
export const fxRing = (p: Pen, t: number) => {
  // thin light water rings (white crest, pale blue trailing rings), thinning as they spread
  const g = p.g;
  for (let k = 0; k < 3; k++) {
    const u = t - k * 0.22;
    if (u <= 0 || u >= 1) continue;
    g.beginPath(); g.ellipse(300, 300, 60 + 230 * u, 60 + 230 * u, 0, 0, Math.PI * 2);
    g.strokeStyle = k === 0 ? "#f6fcff" : "#cfe8fa"; g.lineWidth = 9 * (1 - u) + 3; g.stroke();
  }
};

/** text-free sign on a 700 x 520 canvas: "no marching in step on the bridge". A bridge (deck + arch + piers), four
 *  identical pairs of marching legs in the same stride (in step), a bold red X over all of it. */
export const fxSign = (p: Pen) => {
  const g = p.g, RED = "#d42f2f";
  p.poly(rrect(14, 14, 686, 506, 40), "#f6ecd2", 0);
  p.poly(rrect(14, 14, 686, 506, 40), null, 14);
  // bridge: deck, stone arch underneath, two piers
  p.poly(rrect(70, 352, 630, 384, 8), "#8a5a3a", 9);
  g.beginPath(); g.moveTo(112, 470); g.quadraticCurveTo(350, 300, 588, 470);
  g.strokeStyle = INK; g.lineWidth = 16; g.lineCap = "round"; g.stroke();
  for (const x of [88, 612]) p.poly(rrect(x - 16, 384, x + 16, 470, 4), "#8a5a3a", 9);
  // four identical soldiers' legs mid-stride: same leg forward on every one = in step
  for (const x of [150, 278, 406, 534]) {
    p.poly(rrect(x - 30, 150, x + 30, 214, 14), "#357650", 9);                  // coat hem
    p.stroke([[x - 8, 210], [x + 34, 262], [x + 46, 338]], 15, INK);           // front leg
    p.stroke([[x + 6, 210], [x - 12, 274], [x - 36, 336]], 15, INK);           // back leg
    p.poly(rrect(x + 30, 330, x + 74, 350, 9), INK, 0);                          // boots point forward
    p.poly(rrect(x - 52, 328, x - 8, 348, 9), INK, 0);
  }
  // big red X
  for (const [a, b] of [[[96, 70], [604, 452]], [[604, 70], [96, 452]]] as [[number, number], [number, number]][]) {
    p.stroke([a, b], 58, "#ffffff");
    p.stroke([a, b], 42, RED);
  }
};

/** soft cartoon cloud on a 600 x 300 canvas */
export const fxCloud = (p: Pen, seed: number) => {
  const blobs: [number, number, number][] = [[150, 190, 80], [250, 150, 105], [360, 160, 95], [450, 195, 70], [300, 210, 90]];
  for (const [x, y, r] of blobs) p.ell(x + ((seed * 37) % 20) - 10, y, r, r * 0.8, "#ffffff", 0);
  p.ell(300, 235, 230, 40, "#ffffff", 0);
};

/** cast shadow on a 128 x 256 canvas: dark soft contact pool at the feet (y 205) and a softer tail that runs up the
 *  canvas = away from the sun, fading with distance; multiply colour (sRGB-encoded linear ratio), white = no change */
export const fxShadow = (p: Pen, col: string) => {
  const g = p.g;
  g.fillStyle = WHITE; g.fillRect(0, 0, 128, 256);
  g.save(); g.filter = "blur(9px)";
  const lg = g.createLinearGradient(0, 205, 0, 22);
  lg.addColorStop(0, mix(col, WHITE, 0.08)); lg.addColorStop(0.55, mix(col, WHITE, 0.3)); lg.addColorStop(1, mix(col, WHITE, 0.85));
  g.fillStyle = lg;
  g.beginPath(); g.moveTo(40, 205); g.bezierCurveTo(36, 120, 46, 50, 64, 30); g.bezierCurveTo(82, 50, 92, 120, 88, 205); g.closePath(); g.fill();
  g.fillStyle = col; g.beginPath(); g.ellipse(64, 205, 30, 17, 0, 0, Math.PI * 2); g.fill();
  g.restore();
};

/** tight contact shadow right under the feet on a 128 x 128 canvas: dark core, short fall-off (multiply colour) */
export const fxContact = (p: Pen, col: string) => {
  const g = p.g;
  g.fillStyle = WHITE; g.fillRect(0, 0, 128, 128);
  const gr = g.createRadialGradient(64, 64, 0, 64, 64, 64);
  for (const [r, k] of [[0, 0], [0.32, 0.02], [0.5, 0.22], [0.66, 0.58], [0.82, 0.88], [1, 1]] as const) gr.addColorStop(r, mix(col, WHITE, k));
  g.fillStyle = gr; g.fillRect(0, 0, 128, 128);
};

/** floating wooden plank, side-on, on a 320 x 110 canvas */
export const fxPlank = (p: Pen) => {
  p.poly(rrect(14, 30, 306, 78, 10), "#a8744a", 9);
  p.line([[40, 46], [150, 44], [270, 50]], "#7d5234", 4);
  p.line([[60, 62], [200, 64], [284, 60]], "#7d5234", 4);
  p.dot(36, 54, 5, INK); p.dot(284, 54, 5, INK);
};

/** floating marching drum (no text) on a 260 x 240 canvas: white shell, red hoops, ink zig-zag cord */
export const fxDrum = (p: Pen) => {
  p.poly(rrect(40, 70, 220, 190, 16), "#f1ece0", 9);
  p.poly(rrect(32, 58, 228, 86, 12), "#c9373a", 8);
  p.poly(rrect(32, 176, 228, 204, 12), "#c9373a", 8);
  p.line([[52, 88], [82, 172], [112, 88], [142, 172], [172, 88], [202, 172]], INK, 6);
  p.ell(130, 58, 98, 18, "#f7f3ea", 8);
};

/** soft ground contact blob on a 128 x 128 canvas, multiply colour (sRGB-encoded linear ratio) in the centre */
export const fxBlob = (p: Pen, col: string) => {
  const g = p.g;
  g.fillStyle = WHITE; g.fillRect(0, 0, 128, 128);
  // soft contact shadow: flat core, then a long smooth (roughly gaussian) fall-off to white = no change
  const gr = g.createRadialGradient(64, 64, 0, 64, 64, 64);
  for (const [r, k] of [[0, 0], [0.5, 0.04], [0.64, 0.18], [0.76, 0.42], [0.87, 0.72], [0.95, 0.92], [1, 1]] as const) gr.addColorStop(r, mix(col, WHITE, k));
  g.fillStyle = gr; g.fillRect(0, 0, 128, 128);
};

// ---------------- Samosa effects ----------------
/** extreme close-up on an 800 x 600 canvas: two hands break a samosa open. t 0..1 (0 whole, .35 the crack, 1 apart);
 *  full = potato-pea filling + steam, else hollow + a "phuss" of air */
export const fxBreak = (p: Pen, t: number, full: boolean, skin = "#d9a07a") => {
  const g = Math.max(0, Math.min(1, (t - 0.3) / 0.4)), s = 190;
  drawSamosa(p, 400, 330, s, t < 0.3 ? 0 : full ? 2 : 1, g);
  // thumbs + fingers gripping each side
  for (const sd of [-1, 1]) {
    const x = 400 + sd * (300 + 90 * g), y = 420;
    p.ell(x, y, 70, 95, skin, 10, 0, 360, sd * 20);
    p.ell(x - sd * 62, y - 70, 26, 48, skin, 9, 0, 360, -sd * 30);
  }
  if (!full && g > 0) fxPhuss(p, g, 400, 300, 1.5);
  if (full && g > 0.2) for (let i = 0; i < 3; i++) {
    const ph = (g * 1.4 + i * 0.33) % 1, x = 380 + 30 * i - 30, pts: P2[] = [];
    for (let j = 0; j <= 10; j++) pts.push([x + 18 * Math.sin(j * 0.9 + i + g * 6), 250 - j * 18 * (0.5 + ph)]);
    p.stroke(pts, 14 * (1 - 0.5 * ph), `rgba(255,255,255,${(0.85 * (1 - ph)).toFixed(3)})`);
  }
};
/** escaping air: swirl lines + little pale puffs bursting out of (cx, cy); t 0..1, k = size */
export const fxPhuss = (p: Pen, t: number, cx = 150, cy = 150, k = 0.6) => {
  for (let i = 0; i < 6; i++) {
    const a = rad(-150 + i * 24), d = (40 + 150 * t) * k, x = cx + d * Math.cos(a), y = cy + d * Math.sin(a) * 0.8;
    p.ell(x, y, (26 + 14 * (i % 2)) * k * (1 - 0.5 * t), (20 + 10 * (i % 2)) * k * (1 - 0.5 * t), `rgba(246,240,228,${(0.95 * (1 - t * 0.8)).toFixed(3)})`, 4 * k);
  }
  for (let i = 0; i < 3; i++) {
    const a = rad(-120 + i * 30), r0 = 30 * k, r1 = (90 + 140 * t) * k, pts: P2[] = [];
    for (let j = 0; j <= 14; j++) { const u = j / 14, rr = r0 + (r1 - r0) * u; pts.push([cx + rr * Math.cos(a + 0.6 * Math.sin(u * 6 + i)), cy + rr * Math.sin(a + 0.6 * Math.sin(u * 6 + i))]); }
    p.stroke(pts, 7 * k, INK);
  }
};
/** buzzing fly on a 160 x 120 canvas; w = wing phase 0..1 */
export const fxFly = (p: Pen, w: number) => {
  const a = 25 + 30 * Math.sin(w * Math.PI * 2);
  for (const sd of [-1, 1]) p.ell(80 + sd * 22, 44, 26, 13, "rgba(220,236,255,0.85)", 4, 0, 360, -sd * a);
  p.ell(80, 64, 22, 16, "#1f1b22", 0); p.ell(98, 60, 10, 10, "#1f1b22", 0);
  p.ell(101, 57, 4, 4, "#d23b3b", 0);
};
/** soft steam wisp on a 200 x 400 canvas; t phase 0..1 */
export const fxSteam = (p: Pen, t: number) => {
  for (let i = 0; i < 3; i++) {
    const ph = (t + i / 3) % 1, pts: P2[] = [];
    for (let j = 0; j <= 12; j++) pts.push([100 + 30 * Math.sin(j * 0.7 + i * 2 + t * 6.28), 380 - j * 28 * (0.4 + 0.6 * ph)]);
    p.stroke(pts, 26 * (1 - 0.6 * ph), `rgba(255,255,255,${(0.55 * Math.sin(Math.PI * ph)).toFixed(3)})`);
  }
};
/** a gold coin on a 64 x 64 canvas */
export const fxCoin = (p: Pen) => { p.ell(32, 32, 26, 26, "#f2c443", 5); p.ell(32, 32, 15, 15, null, 3); };
/** whisper squiggles between gossiping villagers, 200 x 120 */
export const fxWhisper = (p: Pen, t: number) => {
  for (let i = 0; i < 3; i++) { const pts: P2[] = []; for (let j = 0; j <= 10; j++) pts.push([30 + j * 14, 30 + i * 30 + 8 * Math.sin(j * 1.4 + t * 8 + i)]); p.stroke(pts, 6, "#5a4a6a"); }
};
/** the shop's signboard: no letters, just a big painted samosa with a steam curl, on a 600 x 220 canvas */
export const fxSignSamosa = (p: Pen) => {
  p.poly(rrect(10, 10, 590, 210, 22), "#c8323a", 10);
  p.poly(rrect(30, 28, 570, 192, 14), "#f2c94c", 6);
  drawSamosa(p, 300, 118, 78, 0);
  for (const x of [130, 470]) { p.ell(x, 110, 34, 30, "#f6f0e0", 6); p.ell(x, 110, 22, 18, "#5fae3a", 4); }
};
/** chulha fire on a 200 x 160 canvas, flicker phase t */
export const fxFire = (p: Pen, t: number) => {
  for (let i = 0; i < 5; i++) {
    const x = 40 + i * 30, h = 70 + 40 * Math.sin(t * 9 + i * 1.7) ** 2;
    p.poly([[x - 22, 150], [x - 6 + 6 * Math.sin(t * 7 + i), 150 - h], [x + 22, 150]], i % 2 ? "#ffb02e" : "#ff6a2a", 0);
  }
  for (let i = 0; i < 4; i++) { const x = 55 + i * 30, h = 40 + 20 * Math.sin(t * 11 + i) ** 2; p.poly([[x - 12, 152], [x, 152 - h], [x + 12, 152]], "#fff0a0", 0); }
};

// ---- मेरे घर में कोई और रहता है ----
export const AMIT_PJ: Outfit = { jacket: "#5f86b8", pants: "#3a4668", boots: "#2a201a", hat: "hair", hair: "#1c1a1f", skin: "#d39a72", specs: "#2a2a30", buttons: "#e9eef4" };
/** the thing that lives in the house: black-eyed, wrong smile (same face, same clothes) */
export const AMIT_COPY: Outfit = { ...AMIT_PJ, skin: "#b98a68" };
export const SHADOWMAN: Outfit = { jacket: "#09080c", pants: "#09080c", boots: "#09080c", hat: "hair", hair: "#09080c", skin: "#0c0b10", build: "adult" };
export const COP1: Outfit = { jacket: "#9a8658", pants: "#8a7a50", boots: "#1c1a1f", hat: "cap", cap: "#8a7a50", skin: "#c98d66", moustache: "#17130f", belt: "#3a2a20", buttons: "#e8c45a", build: "stout" };
export const COP2: Outfit = { jacket: "#9a8658", pants: "#8a7a50", boots: "#1c1a1f", hat: "cap", cap: "#8a7a50", skin: "#d6a074", belt: "#3a2a20", buttons: "#e8c45a" };
