// Our cast as lit flat sprites in the 3D world. Each frame every character asks for a drawing (a key + a draw call);
// the pool keeps one canvas per distinct drawing, so soldiers marching in step share canvases (7 head shapes x 4
// outfits). Characters are yaw-only billboards shaded by cardShade() (scene tint, bright floor, side gradient toward
// the sun, painted crescent in the drawing); standing ones get a soft multiply contact blob. Effects are unlit cards.
// Cards, effects and blobs live on the NOINK layer so the world ink pass never outlines their quads.
import * as THREE from "three";
import { Pen, bodyFront, bodySide, fxShadow, fxContact, CHHEDI, KAMLA, MUNNA, SARPANCH, villager, Outfit, Expr, FrontOpts, SideOpts, MouthK, Prop,
  fxBreak, fxPhuss, fxFly, fxSteam, fxCoin, fxWhisper, fxFire, drawSamosa } from "./toon";
import { FPS, SHOTS, V3, clamp01, chhediAt, kamlaAt, munnaAt, sarpanchAt, chhediAct, kamlaAct, munnaAct, sarpanchAct, exprAt, villagersAt, Act,
  LINES, KADHAI, inRoom, atMela, MELA_BREAKS, BALLOON, balloonAt, THELA } from "./story";
import { VOICE } from "./voiceEnv";
import { NOINK } from "./ink";
import { cardShade, blobMaterial, CARD_K } from "./cardshade";

// ---------------- canvas pool ----------------
type Entry = { cv: HTMLCanvasElement; tex: THREE.CanvasTexture; w: number; h: number };
export type Req = { key: string; w: number; h: number; k: number; draw: (p: Pen) => void; tex?: THREE.CanvasTexture };
const makeEntry = (w: number, h: number): Entry => {
  const cv = document.createElement("canvas");
  cv.width = w; cv.height = h;
  const tex = new THREE.CanvasTexture(cv);
  tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 8;
  return { cv, tex, w, h };
};
export class Pool {
  private live = new Map<string, Entry>();
  private free: Entry[] = [];
  private reqs: Req[] = [];
  req(key: string, w: number, h: number, k: number, draw: (p: Pen) => void) {
    const r: Req = { key: `${w}x${h}|${key}`, w, h, k, draw };
    this.reqs.push(r);
    return r;
  }
  flush() {
    const want = new Map<string, Req[]>();
    for (const r of this.reqs) { const l = want.get(r.key); if (l) l.push(r); else want.set(r.key, [r]); }
    for (const [key, e] of this.live) if (!want.has(key)) { this.live.delete(key); this.free.push(e); }
    for (const [key, rs] of want) {
      let e = this.live.get(key);
      if (!e) {
        const r = rs[0], i = this.free.findIndex((x) => x.w === r.w && x.h === r.h);
        e = i >= 0 ? this.free.splice(i, 1)[0] : makeEntry(r.w, r.h);
        const g = e.cv.getContext("2d")!;
        g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, e.w, e.h); g.setTransform(r.k, 0, 0, r.k, 0, 0);
        r.draw(new Pen(g));
        e.tex.needsUpdate = true;
        this.live.set(key, e);
      }
      for (const r of rs) r.tex = e.tex;
    }
    this.reqs = [];
  }
}

// ---------------- sprite meshes ----------------
const blank = (() => { const c = document.createElement("canvas"); c.width = c.height = 2; return new THREE.CanvasTexture(c); })();
export const SU = 0.00216; // metres per design unit: 1000 units = 2.16 m
const BODY = (() => { const g = new THREE.PlaneGeometry(600 * SU, 1000 * SU); g.translate(0, (975 - 500) * SU, 0); return g; })();
const CARD = new THREE.PlaneGeometry(1, 1);
/** world roots that hold actors (to find the scene's sun when world.ts does not pass it) */
const ROOTS = new Set<THREE.Object3D>();

/** lit flat character: cardShade() material, receives shadows (dims to the bright floor only), casts its silhouette
 *  when world.ts says so (golden). Drawn after the contact blobs (renderOrder 1). */
export class Actor {
  mesh: THREE.Mesh; mat: THREE.MeshLambertMaterial; dmat: THREE.MeshDepthMaterial; r: Req | null = null;
  constructor(parent: THREE.Object3D, geo: THREE.BufferGeometry = BODY) {
    this.mat = cardShade(new THREE.MeshLambertMaterial({ map: blank, alphaTest: 0.5, side: THREE.DoubleSide }));
    this.mat.alphaToCoverage = false; // A2C + MSAA left 1 px sky-depth seams on blurred far cards (POST)
    this.dmat = new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking, map: blank, alphaTest: 0.5, side: THREE.DoubleSide });
    this.mesh = new THREE.Mesh(geo, this.mat);
    this.mesh.customDepthMaterial = this.dmat;
    // rim width is in output pixels: tell the card shader the render height (1920 = 1080 x 1920 frame)
    this.mesh.onBeforeRender = (r) => { const rt = r.getRenderTarget(); CARD_K.uPx.value = Math.min(rt ? rt.width : r.domElement.width, rt ? rt.height : r.domElement.height) / 1080; };
    this.mesh.castShadow = false; this.mesh.receiveShadow = true; this.mesh.visible = false;
    this.mesh.rotation.order = "YXZ"; this.mesh.renderOrder = 1; this.mesh.layers.set(NOINK);
    parent.add(this.mesh);
    ROOTS.add(parent);
  }
  bind() { const t = this.r?.tex; if (t) { this.mat.map = t; this.dmat.map = t; } }
}
/** unlit effect card: hard cut-out (ink drawings), soft see-through (dust, mist) or a multiply ground blob */
export class Fx {
  mesh: THREE.Mesh; mat: THREE.MeshBasicMaterial; soft: THREE.MeshBasicMaterial; blob: THREE.MeshBasicMaterial; r: Req | null = null; glow = 0;
  constructor(parent: THREE.Object3D) {
    this.mat = new THREE.MeshBasicMaterial({ map: blank, alphaTest: 0.5, side: THREE.DoubleSide });
    this.mat.alphaToCoverage = false; // A2C + MSAA left 1 px sky-depth seams on blurred far cards (POST)
    this.soft = new THREE.MeshBasicMaterial({ map: blank, transparent: true, depthWrite: false, side: THREE.DoubleSide });
    this.blob = blobMaterial(blank);
    this.mesh = new THREE.Mesh(CARD, this.mat);
    this.mesh.visible = false; this.mesh.layers.set(NOINK);
    parent.add(this.mesh);
  }
  use(soft: boolean) { this.mesh.material = soft ? this.soft : this.mat; }
  bind() {
    const t = this.r?.tex;
    if (!t) return;
    if (this.r!.key.includes("|blob|")) {
      // no mipmaps: at grazing views the mip chain averages the blob with its white surround and it fades out
      if (t.generateMipmaps) { t.generateMipmaps = false; t.minFilter = THREE.LinearFilter; t.needsUpdate = true; }
      this.blob.map = t; this.mesh.material = this.blob; this.mesh.renderOrder = 0.5;
    }
    else { this.mat.map = t; this.soft.map = t; this.mesh.renderOrder = this.glow ? 2 : 0; this.mat.color.setScalar(1 + this.glow); this.soft.color.setScalar(1 + this.glow); }
  }
}

// ---------------- placements ----------------
export type Place = {
  key: string; draw: (p: Pen) => void; x: number; y: number; z: number;
  scale?: number; mirror?: boolean; yaw?: number; geo?: "body"; roll?: number; size?: [number, number, number];
  /** full billboard (faces the lens in pitch too) rolled by `roll`: the lying patient */
  bill?: boolean;
};
export type FxPlace = { key: string; cw: number; ch: number; draw: (p: Pen) => void; x: number; y: number; z: number; w: number; h: number; flat?: boolean; rot?: number; soft?: boolean; glow?: number };
/** sun = world direction TOWARD the sun (optional: when absent the scene's shadow-casting light is used) */
export type CamInfo = { pos: THREE.Vector3; right: THREE.Vector3; fwd?: THREE.Vector3; sun?: THREE.Vector3 };

const hh = (i: number, s = 0) => { const v = Math.sin(i * 127.1 + s * 311.7) * 43758.5453; return v - Math.floor(v); };
const q = (v: number, n = 120) => Math.round(v * n) / n;
/** head-shape seed: 7 shapes, so marching soldiers in step still share canvases */
const seedOf = (i: number) => ((i * 5 + 3) % 7) + 1;
/** drawing resolution by distance: [canvas w, h, scale from the 600 x 1000 design]; sized for the 1440 x 2560 final */
const tier = (d: number): [number, number, number] =>
  d < 3.2 ? [1800, 3000, 3.0] : d < 6.5 ? [1080, 1800, 1.8] : d < 16 ? [480, 800, 0.8] : [240, 400, 0.4];

// ---------------- light ----------------
const SUN = new THREE.Vector3(0.5, 0.75, -0.4).normalize();
const tmp = new THREE.Vector3();
let LNAME: "day" | "golden" = "day";
const sunOf = (root: THREE.Object3D) => {
  let s: THREE.DirectionalLight | null = null;
  root.traverse((o) => { if (!s && o instanceof THREE.DirectionalLight && o.castShadow) s = o; });
  return s as THREE.DirectionalLight | null;
};
/** the sun of the world that is calling: the attached root whose sun target sits on this camera's view axis */
const findSun = (cam: CamInfo, out: THREE.Vector3) => {
  if (cam.sun) return out.copy(cam.sun).normalize();
  let best: THREE.DirectionalLight | null = null, err = Infinity;
  for (const r of ROOTS) {
    if (!r.parent) continue;
    const s = sunOf(r);
    if (!s) continue;
    const d = tmp.copy(s.target.position).sub(cam.pos), e = Math.abs(d.dot(cam.right)) / (d.length() || 1);
    if (e < err) { err = e; best = s; }
  }
  return best ? out.copy(best.position).sub(best.target.position).normalize() : out;
};
/** canvas angle the sun comes FROM on an upright card facing the camera, in 45-degree steps (small texture cache) */
const light2D = (cam: CamInfo, mirror: boolean) => {
  const sx = SUN.dot(cam.right) * (mirror ? -1 : 1), sy = -SUN.y;
  return Math.round(Math.atan2(sy, sx) / (Math.PI / 4)) * (Math.PI / 4);
};

/** front / side view and mirroring for someone at (x, z) walking along (dx, dz); fs = foreshortening of the walk */
const viewOf = (cam: CamInfo, x: number, z: number, dx: number, dz: number) => {
  const tx = cam.pos.x - x, tz = cam.pos.z - z, tl = Math.hypot(tx, tz) || 1;
  const c = (tx * dx + tz * dz) / tl;
  return { side: c < 0.57, mirror: dx * cam.right.x + dz * cam.right.z < 0, fs: Math.round(Math.sqrt(Math.max(0, 1 - c * c)) * 20) / 20 };
};

// ---------------- life: blinks and reaction timing ----------------
/** reference expression and action changes land 0-3 f before the word onset */
const LEAD = 2 / FPS;
/** eyelid 0 open .. 1 shut. Reference: gaps 0.5-2.3 s, 4-frame blink half / shut / shut / half, plus a blink across
 *  every expression swap (the shut frames hide the swap) */
const LID = [0.5, 1, 1, 0.5];
const SWAPS: Record<number, number[]> = {};
const lidAt = (t: number, i: number, swaps: number[] = []) => {
  const f = Math.round(t * FPS);
  for (const ts of swaps) { const k = f - Math.round((ts - LEAD) * FPS) + 1; if (k >= 0 && k < 4) return LID[k]; }
  let s = Math.round(-60 * hh(i, 9));
  for (let n = 0; s <= f && n < 400; n++) {
    const k = f - s;
    if (k >= 0 && k < 4) return LID[k];
    s += Math.round(15 + 54 * hh(i * 31 + n, 13)); // next blink 0.5-2.3 s later
  }
  return 0;
};
const fkey = (o: object) => JSON.stringify(o, (_k, v) => (typeof v === "number" ? q(v) : v));

type Who = { i: number; o: Outfit; okey: string };
/** one character drawing in the 600 x 1000 design space, sized by distance, lit from the scene's sun */
const person = (cam: CamInfo, who: Who, x: number, y: number, z: number, view: { side: boolean; mirror: boolean }, fo: FrontOpts, so: SideOpts, scale = 1): Place & { tierKey: string } => {
  const d = cam.pos.distanceTo(tmp.set(x, y + 1.2, z)) / scale;
  const [w, h, k] = tier(d);
  const mirror = view.side && view.mirror, light = light2D(cam, mirror), seed = seedOf(who.i);
  const f2: FrontOpts = { ...fo, light, seed }, s2: SideOpts = { ...so, light, seed };
  const key = view.side ? `S|${who.okey}|${fkey(s2)}` : `F|${who.okey}|${fkey(f2)}`;
  return {
    key, x, y, z, scale, mirror, tierKey: `${w}`,
    draw: (p) => (view.side ? bodySide(p, who.o, s2) : bodyFront(p, who.o, f2)),
    size: [w, h, k],
  };
};

/** ground shadow under a standing / sitting card (review rounds 2-4), multiply, blue-violet: a TIGHT contact pool right under
 *  the feet (~.5 on screen at the core) so nobody floats, plus by day (cards cast no real shadow) a lighter soft tail
 *  stretched AWAY from the sun, length ~1.6 m / tan(sun elevation), capped. Golden: world.ts casts real card shadows. */
const CONTACT: Record<"day" | "golden", [number, number, number]> = { day: [0.2, 0.21, 0.33], golden: [0.24, 0.2, 0.33] };
const TAIL: [number, number, number] = [0.42, 0.44, 0.62];
const toSrgb = (v: number) => { const c = clamp01(v); return c <= 0.0031308 ? 12.92 * c : 1.055 * c ** (1 / 2.4) - 0.055; };
const hexOf = (c: [number, number, number], k: number) => "#" + c.map((v) => Math.round(255 * toSrgb(1 - (1 - v) * k)).toString(16).padStart(2, "0")).join("");
const blob = (out: Stage, x: number, y: number, z: number, sc = 1, k = 1) => {
  const hl = Math.hypot(SUN.x, SUN.z) || 1, ox = -SUN.x / hl, oz = -SUN.z / hl, rot = Math.atan2(-ox, -oz);
  if (LNAME === "day") {
    const el = Math.asin(Math.min(0.99, Math.max(0.1, SUN.y)));
    const len = Math.min(2.4, Math.max(0.5, 1.6 / Math.tan(el))) * sc, h = len + 0.55 * sc, c = 0.3 * h; // feet at v = .2 of the card
    const tc = hexOf(TAIL, k);
    out.fx.push({ key: `blob|shadow|${tc}`, cw: 128, ch: 256, draw: (p) => fxShadow(p, tc), x: x + ox * c, y: y + 0.018, z: z + oz * c,
      w: 0.72 * sc, h, flat: true, rot });
  }
  const cc = hexOf(CONTACT[LNAME], k);
  out.fx.push({ key: `blob|contact|${cc}`, cw: 128, ch: 128, draw: (p) => fxContact(p, cc), x: x + ox * 0.03 * sc, y: y + 0.022, z: z + oz * 0.03 * sc,
    w: 0.52 * sc, h: 0.4 * sc, flat: true, rot });
};

// ---------------- Samosa: Chhedilal, Kamla, Munna, Sarpanch ji, the villagers ----------------
export type Stage = { places: Place[]; fx: FxPlace[] };
const tv = new THREE.Vector3();
const CAST = { C: { i: 1, o: CHHEDI, okey: "chhedi" }, K: { i: 2, o: KAMLA, okey: "kamla" }, M: { i: 3, o: MUNNA, okey: "munna" }, S: { i: 4, o: SARPANCH, okey: "sarpanch" } };
type WhoId = keyof typeof CAST;
const TRACK: Record<WhoId, (t: number) => V3> = { C: chhediAt, K: kamlaAt, M: munnaAt, S: sarpanchAt };
const ACT: Record<WhoId, (t: number) => Act> = { C: chhediAct, K: kamlaAct, M: munnaAct, S: sarpanchAct };

/** the speaking character's mouth follows the voice envelope on their own lines only */
const talkAt = (who: string, t: number): MouthK | null => {
  if (!LINES.some(([, sp, a, b]) => sp === who && t >= a && t < b)) return null;
  const f = Math.round(t * FPS), v = (k: number) => VOICE[Math.max(0, Math.min(VOICE.length - 1, k))] ?? 0;
  const e = Math.max(v(f), v(f - (f % 2)));
  return e >= 70 ? (who === "K" || who === "M" ? "o" : "O") : e >= 40 ? "o" : null;
};
const speaking = (who: string, t: number) => LINES.some(([, sp, a, b]) => sp === who && t >= a - 0.2 && t < b + 0.3);
const vel = (tr: (t: number) => V3, t: number) => { const a = tr(t - 0.05), b = tr(t + 0.05); return [(b[0] - a[0]) / 0.1, (b[2] - a[2]) / 0.1]; };
const contact = (out: Stage, x: number, y: number, z: number, w = 0.52, h = 0.4) => {
  const cc = hexOf(CONTACT.day, 0.9);
  out.fx.push({ key: `blob|contact|${cc}`, cw: 128, ch: 128, draw: (p) => fxContact(p, cc), x, y: y + 0.022, z, w, h, flat: true });
};
const faceTo = (cam: CamInfo, from: V3, to: V3) => {
  const d = (to[0] - from[0]) * cam.right.x + (to[2] - from[2]) * cam.right.z;
  return (Math.abs(d) < 0.15 ? 0 : d > 0 ? 1 : -1) as -1 | 0 | 1;
};

/** one character card: walking (side / front by the view), standing, sitting, holding a prop */
const figure = (out: Stage, cam: CamInfo, w: Who, p: V3, t: number, tr: ((t: number) => V3) | null, act: Act, expr: string, talk: MouthK | null, look: V3 | null, spk: boolean) => {
  if (Math.hypot(cam.pos.x - p[0], cam.pos.z - p[2]) < 0.45 && Math.abs(cam.pos.y - 1.2) < 0.9) return;
  const [vx, vz] = tr ? vel(tr, t) : [0, 0], sp = Math.hypot(vx, vz);
  const blink = lidAt(t, w.i);
  const walking = sp > 0.25 && act.mode !== "sit";
  const v = walking ? viewOf(cam, p[0], p[2], vx, vz) : { side: false, mirror: false, fs: 1 };
  const phase = (t * (sp / 1.4) + w.i * 0.37) % 1;
  const facing = look ? faceTo(cam, p, look) : 0, tilt = (act.headTilt ?? 0) + (spk ? 0.04 * Math.sin(t * 2.3 + w.i) : 0.02 * Math.sin(t * 0.9 + w.i));
  if (walking && v.side && !act.prop && !act.armsUp) {
    const so: SideOpts = { mode: "march", phase, expr: expr as Expr, blink, stride: 0.7 * v.fs * Math.min(1.6, sp / 1.1), talk };
    out.places.push(person(cam, w, p[0], p[1], p[2], v, {}, so));
  } else {
    const fo: FrontOpts = { mode: act.mode === "sit" ? "sit" : walking ? "stroll" : "stand", phase, expr: expr as Expr, blink, talk, facing, headTilt: tilt,
      prop: (act.prop as Prop) ?? null, armsUp: act.armsUp, pray: act.pray, chin: act.chin };
    out.places.push(person(cam, w, p[0], p[1], p[2], { side: false, mirror: false }, fo, {}));
  }
  contact(out, p[0], 0, p[2]);
};

/** who each of the four looks at (the one speaking, else a default partner) */
const lookOf = (who: WhoId, t: number): V3 | null => {
  const sp = LINES.find(([, , a, b]) => t >= a - 0.3 && t < b + 0.5)?.[1];
  const other = sp && sp !== who && sp !== "VO" && sp in TRACK ? TRACK[sp as WhoId](t) : null;
  if (other) return other;
  if (who === "M" || who === "S") return chhediAt(t);
  if (who === "K") return chhediAt(t);
  return atMela(t) ? sarpanchAt(t) : munnaAt(t);
};

const steam = (out: Stage, x: number, y: number, z: number, t: number, k = 1, n = 2) => {
  for (let i = 0; i < n; i++) { const ph = (t * 0.35 + i / n) % 1; out.fx.push({ key: `steam${Math.round(((t * 0.8 + i * 0.37) % 1) * 12)}`, cw: 200, ch: 400, draw: (p) => fxSteam(p, ph), x: x + 0.18 * (i - (n - 1) / 2), y: y + 0.5 * k + 0.3 * ph * k, z, w: 0.45 * k, h: 0.9 * k, soft: true }); }
};

/** everything with a face in shot `id` at frame f */
export const stage = (id: number, t: number, f: number, cam: CamInfo): Stage => {
  const out: Stage = { places: [], fx: [] };
  const s = SHOTS[id - 1];
  LNAME = "day";
  findSun(cam, SUN);
  // the extreme close-up of a samosa breaking: one big card in front of the lens
  if (s.crowd.startsWith("break:")) {
    const [, kind, a, b] = s.crowd.split(":"), u = clamp01((t - Number(a)) / (Number(b) - Number(a)));
    const fw = cam.fwd ?? tv.set(0, 0, 1), d = 0.62, x = cam.pos.x + fw.x * d, y = cam.pos.y + fw.y * d, z = cam.pos.z + fw.z * d;
    const k = Math.round(u * 40) / 40;
    out.fx.push({ key: `break|${kind}|${k}`, cw: 800, ch: 600, draw: (p) => fxBreak(p, k, kind === "full"), x, y, z, w: 0.62, h: 0.465 });
    return out;
  }
  const solo = s.crowd.startsWith("solo:") ? s.crowd.slice(5) : "";
  for (const who of ["C", "K", "M", "S"] as WhoId[]) {
    if (solo && solo !== who) continue;
    const p = TRACK[who](t);
    if (p[0] === 14 && p[2] === -9) continue; // Sarpanch ji off stage
    if (who === "M" && p[0] === -14) continue;
    if (who === "K" && t >= 225 && t < 264) continue; // frying all night at home
    const act = ACT[who](t), expr = exprAt(who, t);
    figure(out, cam, CAST[who], p, t, TRACK[who], act, expr, talkAt(who, t), lookOf(who, t), speaking(who, t));
  }
  if (!solo && s.crowd !== "timelapse" && s.crowd !== "kadhai") villagersAt(t).forEach((vg, i) => {
    const o = villager(vg.v), w: Who = { i: 10 + vg.v, o, okey: `vil${vg.v}` };
    figure(out, cam, w, vg.p, t, null, vg.act ?? {}, vg.expr ?? "smile", null, atMela(t) ? sarpanchAt(t) : chhediAt(t), false);
  });
  // ---- effects: steam + fire at the kadhai, coins, the fly, whispers, the mela puffs and the balloon samosa
  if (!inRoom(t) && !atMela(t)) {
    steam(out, KADHAI[0], 0.9, KADHAI[2], t, 1, 3);
    out.fx.push({ key: `fire${Math.round((t * 8) % 6)}`, cw: 200, ch: 160, draw: (p) => fxFire(p, Math.round(t * 8) / 8), x: KADHAI[0], y: 0.2, z: KADHAI[2] - 0.74, w: 0.5, h: 0.4, glow: 1.2 });
    if (t >= 161.5) steam(out, THELA[0] - 0.6, 1.3, THELA[2], t + 3, 0.7, 2);
  }
  if (t >= 38 && t < 41.5) for (let k = 0; k < 4; k++) { const u = ((t - 38) * 1.6 + k * 0.25) % 1, c = chhediAt(t); out.fx.push({ key: "coin", cw: 64, ch: 64, draw: (p) => fxCoin(p), x: -6.6 + 0.05 * k, y: 1.6 - 0.5 * u, z: 4.15, w: 0.07, h: 0.07, glow: 0.3 }); void c; }
  if (t >= 172.6 && t < 191) { // the fly buzzing round Chhedi's head
    const c = chhediAt(t), a = t * 3.1;
    out.fx.push({ key: `fly${Math.round((t * 30) % 2)}`, cw: 160, ch: 120, draw: (p) => fxFly(p, Math.round(t * 30) % 2 ? 0.25 : 0.75), x: c[0] + 0.45 * Math.sin(a), y: 1.62 + 0.18 * Math.sin(a * 2.3), z: c[2] - 0.35 + 0.15 * Math.cos(a), w: 0.09, h: 0.07 });
  }
  if (t >= 119 && t < 132) for (const i of [0, 2]) { // customers whispering
    const vs = villagersAt(t); const g = vs[i]; if (!g) continue;
    out.fx.push({ key: `wh${Math.round((t * 4) % 4)}`, cw: 200, ch: 120, draw: (p) => fxWhisper(p, Math.round(t * 4) / 4), x: g.p[0] + 0.35, y: 1.75, z: g.p[2], w: 0.3, h: 0.18 });
  }
  if (atMela(t)) {
    const vs = villagersAt(t);
    MELA_BREAKS.forEach((tb, i) => { const u = (t - tb) / 0.9, g = vs[i]; if (!g || u < 0 || u >= 1) return;
      const k = Math.round(u * 12) / 12; out.fx.push({ key: `phuss${k}`, cw: 300, ch: 300, draw: (p) => fxPhuss(p, k), x: g.p[0] + 0.2, y: 1.05, z: g.p[2] - 0.1, w: 0.7, h: 0.7, soft: true }); });
    if (t >= BALLOON.t0 && t < BALLOON.t1) { const b = balloonAt(t); out.fx.push({ key: "balloon", cw: 300, ch: 400, draw: (p) => drawSamosa(p, 150, 150, 80, 3), x: b[0], y: b[1], z: b[2], w: 0.8, h: 1.07, rot: 0.15 * Math.sin(t * 2.4) }); }
    if (t >= 277.5) steam(out, 69.4, 0.9, 42.4, t, 0.8, 2);
    if (t >= 264 && t < 290) steam(out, kamlaAt(t)[0] + 0.3, 0.8, kamlaAt(t)[2] - 0.1, t, 0.7, 2);
  }
  return out;
};
