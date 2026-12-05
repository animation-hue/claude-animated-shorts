// @ts-nocheck
// Art-style plates for "मेरे घर में कोई और रहता है": the same 4 key moments in 3 style directions.
import { ART } from "../../src/videos/bandkamra/art";
const A = ART, person = A.person;
const W = 1920, H = 1080;
const mk = (w = W, h = H) => { const c = document.createElement("canvas"); c.width = w; c.height = h; return c; };
const rect = (g, x, y, w, h, c) => { g.fillStyle = c; g.fillRect(x, y, w, h); };
const ell = (g, x, y, rx, ry, c) => { g.beginPath(); g.ellipse(x, y, rx, ry, 0, 0, 7); g.fillStyle = c; g.fill(); };
const poly = (g, pts, c) => { g.beginPath(); g.moveTo(...pts[0]); pts.slice(1).forEach((p) => g.lineTo(...p)); g.closePath(); g.fillStyle = c; g.fill(); };
const glow = (g, x, y, r, rgba) => { const gr = g.createRadialGradient(x, y, 2, x, y, r); gr.addColorStop(0, rgba); gr.addColorStop(1, rgba.replace(/[\d.]+\)$/, "0)")); g.save(); g.globalCompositeOperation = "lighter"; g.fillStyle = gr; g.fillRect(x - r, y - r, 2 * r, 2 * r); g.restore(); };
const grad = (g, x0, y0, x1, y1, a, b) => { const gr = g.createLinearGradient(x0, y0, x1, y1); gr.addColorStop(0, a); gr.addColorStop(1, b); return gr; };
/** a person's silhouette cast on the wall: tall, leaning */
const shadow = (g, cx, feet, h, who, a = 0.85, lean = 0) => { g.save(); g.globalAlpha = a; g.translate(cx, feet); g.transform(1, 0, lean, 1, 0, 0); g.translate(-cx, -feet); A.setSil(true); person(g, cx, feet, h, who, "stand", "fear"); A.setSil(false); g.restore(); };
const window_ = (g, x, y, w, h, sky) => { rect(g, x - 14, y - 14, w + 28, h + 28, "#10141c"); g.fillStyle = sky; g.fillRect(x, y, w, h); A.setSeed(4); for (let i = 0; i < 40; i++) rect(g, x + A.rnd() * w, y + A.rnd() * h * 0.7, 2, 2, "rgba(230,240,255,0.7)"); ell(g, x + w * 0.7, y + h * 0.28, 52, 52, "#e8eef4"); rect(g, x + w / 2 - 5, y, 10, h, "#10141c"); rect(g, x, y + h / 2 - 5, w, 10, "#10141c"); };

// ---- the four moments (drawn in colour on a 1920 x 1080 canvas) ----
function bedroom(g) { // Scene 2: the tall shadow over the sleeping Amit
  A.setLight(1, -0.6); A.setNight(true);
  rect(g, 0, 0, W, 760, grad(g, 0, 0, 0, 760, "#162235", "#243248")); rect(g, 0, 760, W, 320, "#141a24");
  window_(g, 1330, 130, 420, 500, "#10243e");
  glow(g, 1540, 330, 900, "rgba(150,190,255,0.22)");
  g.save(); g.globalAlpha = 0.22; poly(g, [[1330, 630], [1750, 630], [1100, 1080], [300, 1080]], "#9fc0ff"); g.restore();
  shadow(g, 700, 820, 700, "amit", 0.8, -0.45);               // the shadow leaning over the bed
  rect(g, 180, 560, 40, 420, "#2a1e16"); rect(g, 180, 540, 780, 60, "#3a2a20");   // headboard + frame
  rect(g, 200, 660, 760, 190, "#e6e9f2"); rect(g, 200, 760, 760, 110, "#3a4668");  // sheet + blanket
  ell(g, 300, 650, 120, 54, "#d8dcea"); ell(g, 320, 630, 52, 58, "#c98d66"); ell(g, 305, 600, 56, 34, "#16121a");   // pillow, head, hair
  rect(g, 200, 850, 760, 40, "#10141c");
  glow(g, 320, 640, 380, "rgba(150,190,255,0.18)");
}
function chair(g) { // Scene 1: the empty chair, a human-shaped shadow behind it
  A.setLight(-1, -0.7); A.setNight(true);
  rect(g, 0, 0, W, 800, grad(g, 0, 0, 0, 800, "#3a2f24", "#2a2118")); rect(g, 0, 800, W, 280, "#1a140f");
  glow(g, 300, 380, 800, "rgba(255,196,110,0.4)");
  rect(g, 120, 360, 60, 440, "#2a1e16"); poly(g, [[60, 340], [240, 340], [220, 260], [80, 260]], "#e8b860");     // lamp
  ell(g, 1580, 260, 90, 90, "#e8e2d2"); g.strokeStyle = "#241726"; g.lineWidth = 8; g.beginPath(); g.moveTo(1580, 260); g.lineTo(1580, 205); g.moveTo(1580, 260); g.lineTo(1625, 280); g.stroke();   // the wall clock
  shadow(g, 1060, 790, 620, "amit", 0.75, 0.2);                   // person-shaped shadow
  rect(g, 840, 560, 320, 40, "#4a3424"); rect(g, 860, 600, 20, 230, "#3a2a1c"); rect(g, 1120, 600, 20, 230, "#3a2a1c"); rect(g, 840, 360, 30, 220, "#4a3424"); rect(g, 840, 360, 320, 28, "#4a3424");   // empty wooden chair
  rect(g, 1280, 640, 380, 40, "#3a2a1c"); rect(g, 1300, 680, 24, 160, "#2a1e16"); rect(g, 1620, 680, 24, 160, "#2a1e16");  // table
  rect(g, 20, 640, 560, 190, "#5a3a3a"); rect(g, 20, 560, 560, 90, "#6a4646");                                            // sofa
}
function underbed(g) { // Scene 4: the monster hand out of the dark, Amit's phone torch
  A.setLight(-1, -0.7); A.setNight(true);
  rect(g, 0, 0, W, 560, "#0e1320"); rect(g, 0, 560, W, 520, grad(g, 0, 560, 0, 1080, "#1c2230", "#0c1018"));
  rect(g, 0, 520, 1150, 150, "#2c3650"); rect(g, 0, 660, 1150, 120, "#05070a");        // bed side + the black gap under it
  const tipx = 1620, tipy = 360;
  g.save(); g.globalCompositeOperation = "lighter"; const bg = g.createRadialGradient(tipx, tipy, 6, tipx, tipy, 1100); bg.addColorStop(0, "rgba(255,244,200,0.5)"); bg.addColorStop(1, "rgba(255,244,200,0)");
  g.beginPath(); g.moveTo(tipx, tipy); g.lineTo(0, 560); g.lineTo(0, 1080); g.lineTo(1200, 1080); g.closePath(); g.fillStyle = bg; g.fill(); g.restore();
  person(g, 1700, 1180, 780, "amit", "stand", "fear");                                   // Amit's legs at the right edge
  // the hand: long, thin, rotten; knuckled fingers crawl along the floor towards Amit's feet
  const skin = "#6c7a5c", dark = "#232b1e";
  const chain = (x, y, ang, lens, bends, w) => { let px = x, py = y, a = ang; const pts = [[px, py]]; lens.forEach((l, i) => { a += bends[i]; px += Math.cos(a) * l; py += Math.sin(a) * l; pts.push([px, py]); });
    for (const [c, ww] of [[dark, w + 8], [skin, w]]) { g.beginPath(); pts.forEach(([a1, b1], i) => (i ? g.lineTo(a1, b1) : g.moveTo(a1, b1))); g.lineWidth = ww; g.strokeStyle = c; g.lineCap = "round"; g.lineJoin = "round"; g.stroke(); }
    pts.slice(1).forEach(([a1, b1]) => ell(g, a1, b1, w * 0.62, w * 0.62, skin));
    const [ex, ey] = pts[pts.length - 1]; poly(g, [[ex, ey - w * 0.4], [ex + Math.cos(a) * 60 + 6, ey + Math.sin(a) * 60 + 10], [ex, ey + w * 0.4]], "#07070a"); };
  poly(g, [[60, 735], [470, 700], [640, 680], [660, 790], [470, 800], [60, 790]], dark); poly(g, [[70, 742], [470, 712], [640, 690], [650, 780], [470, 790], [70, 780]], skin);   // wrist and arm
  poly(g, [[560, 690], [700, 700], [720, 800], [570, 820]], skin);                          // the back of the hand
  chain(700, 705, 0.05, [150, 120, 100], [0, 0.35, 0.5], 18); chain(710, 735, 0.22, [170, 130, 110], [0, 0.25, 0.55], 17); chain(705, 765, 0.45, [150, 120, 100], [0, 0.3, 0.5], 16);
  chain(690, 795, 0.75, [120, 100, 80], [0, 0.3, 0.4], 15); chain(600, 680, -0.35, [110, 90, 70], [0, 0.3, 0.6], 16);                     // fingers + thumb
  for (let k = 0; k < 18; k++) { g.beginPath(); const x = 100 + A.rnd() * 540, y = 715 + A.rnd() * 70; g.moveTo(x, y); g.lineTo(x + 26, y + 6 + A.rnd() * 10); g.lineWidth = 2; g.strokeStyle = "rgba(20,24,16,0.7)"; g.stroke(); }
}
function cctv(g) { // Scene 5/6: security-camera view, a second Amit standing behind the sitting Amit
  A.setLight(-1, -0.6); A.setNight(true);
  rect(g, 0, 0, W, 760, "#1c2530"); rect(g, 0, 760, W, 320, "#10161d");
  window_(g, 1400, 150, 360, 420, "#0c1a2c");
  person(g, 930, 990, 800, "amit", "stand", "calm");                                      // the second Amit, standing behind
  ell(g, 909, 266, 13, 17, "#020203"); ell(g, 951, 266, 13, 17, "#020203");   // black eyes
  g.beginPath(); g.arc(930, 282, 34, 0.1 * Math.PI, 0.9 * Math.PI); g.lineWidth = 6; g.strokeStyle = "#16080a"; g.stroke();   // the wrong smile
  person(g, 600, 990, 560, "amit", "stand", "sad");                                       // the real Amit, sitting up, head low
  rect(g, 180, 740, 960, 260, "#3a4668"); rect(g, 180, 700, 960, 60, "#46557a"); rect(g, 150, 560, 40, 440, "#2a1e16");   // bed in front hides both bodies
}
const MOMENTS = [bedroom, chair, underbed, cctv];

// ---- style finishes ----
const toCanvas = (fn) => { const c = mk(), g = c.getContext("2d", { willReadFrequently: true }); fn(g); return c; };
/** A: cinematic painted - volumetric light, depth blur toward the edges, grain, deep vignette */
function styleA(c, i) {
  const g = c.getContext("2d", { willReadFrequently: true });
  if (i === 0) { g.save(); g.globalCompositeOperation = "lighter"; for (let k = 0; k < 4; k++) { const x = 1350 + k * 90; g.fillStyle = grad(g, x, 130, x - 700, 1000, "rgba(140,180,255,0.08)", "rgba(140,180,255,0)"); g.beginPath(); g.moveTo(x, 130); g.lineTo(x + 70, 130); g.lineTo(x - 560, 1000); g.lineTo(x - 700, 1000); g.fill(); } g.restore(); }
  const b = mk(); const bg = b.getContext("2d"); bg.filter = "blur(10px)"; bg.drawImage(c, 0, 0); bg.filter = "none";
  const m = mk(); const mg = m.getContext("2d"); const rg = mg.createRadialGradient(W / 2, H / 2, H * 0.3, W / 2, H / 2, H * 0.85); rg.addColorStop(0, "rgba(0,0,0,0)"); rg.addColorStop(1, "rgba(0,0,0,1)"); mg.fillStyle = rg; mg.fillRect(0, 0, W, H);
  bg.globalCompositeOperation = "destination-in"; bg.drawImage(m, 0, 0);
  g.drawImage(b, 0, 0); A.setSeed(9 + i); A.grain(g, 16); A.vignette(g, 0.8);
}
/** B: ink graphic-novel - thick black ink, 5-tone teal-to-amber palette, halftone shadows */
function styleB(c, i) {
  const g = c.getContext("2d", { willReadFrequently: true }), id = g.getImageData(0, 0, W, H), d = id.data;
  const pal = [[8, 10, 16], [22, 52, 64], [44, 98, 112], [226, 168, 88], [250, 232, 190]];
  for (let k = 0; k < d.length; k += 4) {
    const px = (k / 4) % W, py = Math.floor(k / 4 / W), L = Math.min(1, 1.9 * Math.pow((0.3 * d[k] + 0.59 * d[k + 1] + 0.11 * d[k + 2]) / 255, 0.8)), warm = d[k] - d[k + 2] > 40;
    const dot = ((px % 8) - 4) ** 2 + ((py % 8) - 4) ** 2 < 5 + 10 * L;
    let t = L < 0.1 ? 0 : L < 0.28 ? (dot ? 1 : 0) : L < 0.45 ? 1 : L < 0.62 ? (dot ? 2 : 1) : L < 0.8 ? (warm ? 3 : 2) : (warm ? 4 : 3);
    const p = pal[t]; d[k] = p[0]; d[k + 1] = p[1]; d[k + 2] = p[2];
  }
  g.putImageData(id, 0, 0); A.setSeed(3 + i); A.grain(g, 8); A.vignette(g, 0.6);
}
/** C: found-footage - desaturated green-grey, scanlines, chromatic aberration, REC dot, noise, rolling band */
function styleC(c, i) {
  const g = c.getContext("2d", { willReadFrequently: true }), id = g.getImageData(0, 0, W, H), d = id.data, o = new Uint8ClampedArray(d);
  for (let k = 0; k < d.length; k += 4) {
    const x = (k / 4) % W, sh = 6, kr = k - sh * 4 >= 0 ? k - sh * 4 : k, kb = k + sh * 4 < d.length ? k + sh * 4 : k;
    const r = o[kr], gg = o[k + 1], b = o[kb + 2], L = 0.3 * r + 0.59 * gg + 0.11 * b;
    d[k] = L * 0.62 + r * 0.2; d[k + 1] = L * 0.95 + gg * 0.05; d[k + 2] = L * 0.7 + b * 0.18;
  }
  g.putImageData(id, 0, 0);
  g.fillStyle = "rgba(0,0,0,0.28)"; for (let y = 0; y < H; y += 4) g.fillRect(0, y, W, 2);
  g.fillStyle = "rgba(255,255,255,0.05)"; g.fillRect(0, 300 + i * 90, W, 120);
  A.setSeed(7 + i); A.grain(g, 34); A.vignette(g, 0.75);
  ell(g, 120, 100, 20, 20, "#e0282c"); g.strokeStyle = "rgba(220,230,220,0.8)"; g.lineWidth = 4; for (const [x, y, dx, dy] of [[60, 60, 1, 1], [W - 60, 60, -1, 1], [60, H - 60, 1, -1], [W - 60, H - 60, -1, -1]]) { g.beginPath(); g.moveTo(x, y + 50 * dy); g.lineTo(x, y); g.lineTo(x + 50 * dx, y); g.stroke(); }
}
const STYLES = [
  ["A — Cinematic painted (soft light, depth blur, film grain)", styleA],
  ["B — Ink graphic-novel (thick ink, teal + amber, halftone)", styleB],
  ["C — Found-footage (CCTV green, scanlines, glitch)", styleC],
];
const out = [];
for (const [title, fx] of STYLES) {
  const S = mk(2560, 1500), sg = S.getContext("2d"); sg.fillStyle = "#0b0c11"; sg.fillRect(0, 0, 2560, 1500);
  sg.fillStyle = "#e8e4f0"; sg.font = "bold 44px sans-serif"; sg.fillText(`मेरे घर में कोई और रहता है  ·  Style ${title}`, 30, 64);
  MOMENTS.forEach((m, i) => { const c = toCanvas((g) => { A.setSeed(11 + i); m(g); }); fx(c, i); sg.drawImage(c, 30 + (i % 2) * 1250, 90 + Math.floor(i / 2) * 700, 1230, 692); });
  out.push(S.toDataURL("image/jpeg", 0.9));
}
(window as any).STYLES2 = out;
