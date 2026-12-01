// @ts-nocheck
// Style A scene painters for the film (from the approved storyboard).
import { ART } from "./art";
// Storyboard for "स्कूल का बंद कमरा" in the approved Style A (painted horror): 38 panels drawn with art.js (window.ART),
// laid out 6 per sheet with shot number, time, camera, action and audio. Output: window.BOARD = [dataURL, ...].

const A = ART, W = A.W, H = A.H;
const { person, beam, sky, stars, moon, cloud, tree, grain, vignette, fog, school, streetlamp, corridor, ell, line } = A;
const poly = (g, pts, col) => { g.beginPath(); g.moveTo(...pts[0]); pts.slice(1).forEach((p) => g.lineTo(...p)); g.closePath(); g.fillStyle = col; g.fill(); };
const rect = (g, x, y, w, h, col, lw = 0) => { g.fillStyle = col; g.fillRect(x, y, w, h); if (lw) { g.lineWidth = lw; g.strokeStyle = "#140f18"; g.strokeRect(x, y, w, h); } };
const glow = (g, x, y, r, rgba) => { const gr = g.createRadialGradient(x, y, 2, x, y, r); gr.addColorStop(0, rgba); gr.addColorStop(1, rgba.replace(/[\d.]+\)$/, "0)")); g.save(); g.globalCompositeOperation = "lighter"; g.fillStyle = gr; g.fillRect(x - r, y - r, 2 * r, 2 * r); g.restore(); };
const night = () => { A.setSil(false); A.setNight(true); A.setLight(-1, -0.7); };
const day = () => { A.setSil(false); A.setNight(false); A.setLight(-1, -0.8); };
const zoom = (g, cx, cy, k, fn) => { g.save(); g.translate(W / 2, H / 2); g.scale(k, k); g.translate(-cx, -cy); fn(); g.restore(); };
const post = (g, k = 0.7, gr = 14) => { grain(g, gr); vignette(g, k); };
/** a close-up: the person drawn huge so the head and shoulders fill the frame (head top at y0) */
const cu = (g, cx, who, expr, pose = "stand", size = 2700, y0 = 170) => person(g, cx, y0 + size, size, who, pose, expr);
/** flashback: full colour, warm and soft like a memory - lifted blacks, a little bloom, a pale dreamy edge */
const memory = (g) => { const id = g.getImageData(0, 0, g.canvas.width, g.canvas.height), d = id.data; for (let i = 0; i < d.length; i += 4) { const L = 0.3 * d[i] + 0.59 * d[i + 1] + 0.11 * d[i + 2];
  d[i] = Math.min(255, 24 + 0.9 * (0.85 * d[i] + 0.15 * L) * 1.06); d[i + 1] = Math.min(255, 20 + 0.9 * (0.85 * d[i + 1] + 0.15 * L)); d[i + 2] = Math.min(255, 18 + 0.88 * (0.85 * d[i + 2] + 0.15 * L) * 0.92); } g.putImageData(id, 0, 0);
  const gr = g.createRadialGradient(W / 2, H / 2, H * 0.42, W / 2, H / 2, H * 1.0); gr.addColorStop(0, "rgba(255,244,224,0)"); gr.addColorStop(1, "rgba(255,244,224,0.55)"); g.fillStyle = gr; g.fillRect(0, 0, W, H); grain(g, 8); };
const sepia = (g) => { const id = g.getImageData(0, 0, W, H), d = id.data; for (let i = 0; i < d.length; i += 4) { const r = d[i], gg = d[i + 1], b = d[i + 2], L = 0.3 * r + 0.59 * gg + 0.11 * b;
  d[i] = Math.min(255, 40 + L * 0.95); d[i + 1] = Math.min(255, 28 + L * 0.78); d[i + 2] = Math.min(255, 18 + L * 0.55); } g.putImageData(id, 0, 0); vignette(g, 0.85); };

// ---------------- settings ----------------
function extNight(g, o = {}) {
  A.setSeed(11); night();
  sky(g, "#081321", "#21404e"); stars(g, 260, 0.7); moon(g, 1530, 200, 82, "#e6ecf0", "rgba(170,210,235,0.28)");
  for (let i = 0; i < 5; i++) cloud(g, 200 + i * 380 + (o.drift ?? 0), 150 + 60 * (i % 2), 520, "#0e1a26", 0.75);
  g.fillStyle = "#0c171c"; g.beginPath(); g.moveTo(0, 760); for (let x = 0; x <= W; x += 40) g.lineTo(x, 700 - 40 * Math.abs(Math.sin(x * 0.013)) - 25 * A.rnd()); g.lineTo(W, 900); g.lineTo(0, 900); g.fill();
  const lit = school(g, A.PAL.A, o.lit !== false);
  tree(g, 110, 900, 860, "#060a0d", 0.3 + (o.sway ?? 0), 8); tree(g, 1850, 920, 820, "#060a0d", -0.34 + (o.sway ?? 0), 8);
  streetlamp(g, 330, 890); fog(g, 880, 70, 0.28); fog(g, 980, 90, 0.18);
  return lit;
}
function extDay(g) {
  A.setSeed(11); day();
  sky(g, "#6fa8d8", "#d8ecf4"); moon(g, 1600, 170, 70, "#fff6d8", "rgba(255,240,190,0.5)");
  for (let i = 0; i < 4; i++) cloud(g, 250 + i * 460, 140 + 50 * (i % 2), 460, "#ffffff", 0.85);
  g.fillStyle = "#6f9a5a"; g.beginPath(); g.moveTo(0, 760); for (let x = 0; x <= W; x += 40) g.lineTo(x, 700 - 40 * Math.abs(Math.sin(x * 0.013))); g.lineTo(W, 900); g.lineTo(0, 900); g.fill();
  school(g, { skyT: "", skyB: "", wall: "#d9c48e", wallD: "#b49a64", win: "#3a4a52", ground: "#c8a878", tree: "", road: "#9a8a72" }, false);
  tree(g, 110, 900, 860, "#3f6a36", 0.3, 8); tree(g, 1850, 920, 820, "#4a7a3e", -0.34, 8);
}
function office(g, o = {}) {
  day(); A.setSeed(5);
  rect(g, 0, 0, W, H, "#c9b48e"); rect(g, 0, 640, W, 440, "#8a6a48");
  rect(g, 120, 150, 380, 330, "#bfe0f0", 6); for (let k = 1; k < 4; k++) line(g, [[120 + k * 95, 150], [120 + k * 95, 480]], 5); glow(g, 310, 315, 420, "rgba(255,250,220,0.3)");
  rect(g, 1500, 120, 340, 460, "#6b4a30", 6); for (let r = 0; r < 4; r++) for (let k = 0; k < 7; k++) rect(g, 1520 + k * 44, 140 + r * 110, 36, 90, ["#c8323a", "#3f6fb5", "#e8c45a", "#5a8a4a"][(r + k) % 4], 2);
  rect(g, 760, 170, 220, 170, "#e8dcc0", 8);
  if (o.key) { rect(g, 1080, 260, 120, 90, "#5a3a24", 4); line(g, [[1140, 275], [1140, 300]], 4, "#c9a23a"); }
  if (o.principal !== false) person(g, o.px ?? 1180, 1240, 900, "principal", "stand", o.pexpr ?? "stern", o.popt ?? {});
  rect(g, 620, 760, 1150, 330, "#5a3a24", 6); rect(g, 600, 740, 1190, 34, "#6e4a2e", 5);
  rect(g, 900, 700, 160, 44, "#f2efe6", 3); rect(g, 1400, 690, 30, 52, "#3a3d47", 3);
  if (o.amit !== false) person(g, o.ax ?? 460, 1160, 940, "amit", o.apose ?? "stand", o.aexpr ?? "calm", o.aopt ?? {});
}
function staffNight(g, o = {}) {
  night(); A.setSeed(9);
  rect(g, 0, 0, W, H, "#1f2a2e"); rect(g, 0, 660, W, 420, "#151d20");
  rect(g, 1300, 160, 360, 300, "#0d1a2a", 6); for (let k = 1; k < 3; k++) line(g, [[1300 + k * 120, 160], [1300 + k * 120, 460]], 5); ell(g, 1560, 230, 26, 26, "#c8d4dc");
  ell(g, 420, 230, 70, 70, "#e8e2d2", 6); line(g, [[420, 230], [420, 182]], 6); line(g, [[420, 230], [380, 230]], 6);   // clock at ten
  person(g, 960, 1380, 980, "amit", o.apose ?? "stand", o.expr ?? "calm", o.aopt ?? {});
  rect(g, 420, 780, 1080, 320, "#3a2a20", 6); rect(g, 400, 760, 1120, 30, "#4a3424", 5);
  for (let k = 0; k < 6; k++) rect(g, 700 + k * 22, 732 - k * 9, 220, 12, ["#f2efe6", "#9fd4ff", "#f2c94c"][k % 3], 2);
  rect(g, 1240, 640, 18, 120, "#2a2a30"); poly(g, [[1190, 640], [1310, 640], [1280, 580], [1220, 580]], "#2f5a4a"); glow(g, 1250, 700, 520, "rgba(255,210,140,0.45)");
}
function stairs(g, o = {}) {
  night(); A.setSeed(13);
  rect(g, 0, 0, W, H, "#131a1d");
  for (let k = 0; k < 12; k++) { const x = 200 + k * 120, y = 1040 - k * 72; rect(g, x, y, 1720 - x, 72, k % 2 ? "#2c3538" : "#323c40"); line(g, [[x, y], [W, y]], 3, "#0c1012"); }
  const gr = g.createLinearGradient(0, 0, 0, 600); gr.addColorStop(0, "rgba(0,0,0,0.95)"); gr.addColorStop(1, "rgba(0,0,0,0)"); g.fillStyle = gr; g.fillRect(0, 0, W, 600);
  line(g, [[160, 900], [1620, 40]], 10, "#3a2a20"); for (let k = 0; k < 12; k++) line(g, [[230 + k * 120, 860 - k * 70], [230 + k * 120, 960 - k * 72]], 5, "#3a2a20");
  const k = o.k ?? 0, t = person(g, 640 + 520 * k, 1080 - 312 * k, 760, "amit", "torch", "fear", o.aopt ?? {}); if (t) beam(g, t[0], -0.75, 1100, 0.12);
}
function corr(g, o = {}) {
  A.setSeed(23); corridor(g, "A"); night();
  danger(g, 960, 410, 22, false);
  if (o.amit) { const t = person(g, o.ax ?? 960, o.ay ?? 1060, o.ah ?? 520, "amit", "torch", o.expr ?? "fear", o.aopt ?? {}); if (t) beam(g, t[0], o.beam ?? -1.3, 900, 0.08); }
}
function door(g, o = {}) {
  night(); A.setSeed(3);
  rect(g, 0, 0, W, H, "#2a3236"); rect(g, 0, 930, W, 150, "#1a2024");
  if ((o.open ?? 0) === 0 && !o.light) glow(g, 960, 500, 700, "rgba(120,160,200,0.08)");
  const dx = typeof o.shake === "number" ? o.shake : o.shake ? 10 : 0, op = typeof o.open === "number" ? o.open : o.open ? 1 : 0;
  if (op > 0) { rect(g, 560, 60, 800, 880, "#05070a"); glow(g, 960, 520, 520 * op, "rgba(150,190,220,0.35)"); const w = 800 * (1 - 0.82 * op), sk = 60 * op; poly(g, [[560, 60], [560 + w, 60 + sk], [560 + w, 940 - sk], [560, 940]], "#4a3226"); line(g, [[560 + w, 60 + sk], [560 + w, 940 - sk]], 6); }
  else {
    if (Math.abs(dx) > 4) for (const k of [-24, 24]) { g.save(); g.globalAlpha = 0.25; rect(g, 560 + k, 60, 800, 880, "#4a3226"); g.restore(); }
    rect(g, 560 + dx, 60, 800, 880, "#4a3226", 10);
    for (const [x, y] of [[620, 120], [990, 120], [620, 520], [990, 520]]) rect(g, x + dx, y, 310, 340, "#3e2a1e", 6);
    rect(g, 1240 + dx, 470, 60, 90, "#1a1410", 4); ell(g, 1270 + dx, 590, 26, 34, "#8a7a5a", 5); rect(g, 1255 + dx, 560, 30, 12, "#6a5a40");   // latch + padlock
    for (let k = 0; k < 12; k++) line(g, [[560 + dx + A.rnd() * 800, 60 + A.rnd() * 880], [560 + dx + A.rnd() * 800, 60 + A.rnd() * 880]], 1.5, "rgba(20,12,8,0.5)");
    danger(g, 960 + dx, 330, 120, true, 800, 880, 560 + dx, 60);
    for (let k = 0; k < 8; k++) ell(g, 1270 + dx - 12 * Math.sin(k * 0.8), 610 + k * 26, 12, 9, null, 6);   // chain under the padlock
  }
  if (o.light) { rect(g, 560, 930, 800, 10, "#ffd58a"); glow(g, 960, 960, 600, "rgba(255,200,120,0.6)"); }
  if (o.knock) for (let k = 0; k < 10; k++) { const a = (k / 10) * Math.PI * 2; line(g, [[960 + Math.cos(a) * 90, 470 + Math.sin(a) * 90], [960 + Math.cos(a) * 170, 470 + Math.sin(a) * 170]], 9, "#e8e2d2"); }
  if (o.diary) { const p = typeof o.diary === "number" ? o.diary : 1; g.save(); g.translate(1000 - 260 * (1 - p), 1000); g.rotate(-0.08); rect(g, -160, -40, 320, 70, "#7a262c", 5); rect(g, -100, -30, 140, 26, "#e2d4b6", 2); g.restore(); for (let k = 0; k < 4; k++) line(g, [[820 - k * 60, 990], [760 - k * 60, 990]], 6, "rgba(230,220,200,0.6)"); }
  if (o.ghost) { const gx = 960; person(g, gx, 930, 470, "ghost", "stand", "hollow"); coverFace(g, gx, 930, 470); }
}
/** danger: a yellow warning triangle with a skull + crossbones (a symbol, no letters), crossed warning tape, a chained padlock */
function danger(g, x, y, s, tape = true, w = 800, h = 880, x0 = 560, y0 = 60) {
  if (tape) for (const [a, c] of [[[x0 - 30, y0 + 120], [x0 + w + 30, y0 + h - 160]], [[x0 + w + 30, y0 + 120], [x0 - 30, y0 + h - 160]]]) {
    g.save(); const ang = Math.atan2(c[1] - a[1], c[0] - a[0]), L = Math.hypot(c[0] - a[0], c[1] - a[1]); g.translate(a[0], a[1]); g.rotate(ang);
    g.fillStyle = "#f2c21e"; g.fillRect(0, -s * 0.16, L, s * 0.32); g.fillStyle = "#16121a"; for (let k = 0; k < L; k += s * 0.5) { g.beginPath(); g.moveTo(k, -s * 0.16); g.lineTo(k + s * 0.2, -s * 0.16); g.lineTo(k + s * 0.08, s * 0.16); g.lineTo(k - s * 0.12, s * 0.16); g.closePath(); g.fill(); }
    g.restore(); }
  g.beginPath(); g.moveTo(x, y - s); g.lineTo(x + s * 1.05, y + s * 0.8); g.lineTo(x - s * 1.05, y + s * 0.8); g.closePath(); g.fillStyle = "#f2c21e"; g.fill(); g.lineWidth = s * 0.12; g.strokeStyle = "#16121a"; g.lineJoin = "round"; g.stroke();
  ell(g, x, y + s * 0.05, s * 0.3, s * 0.28, "#16121a"); g.fillStyle = "#16121a"; g.fillRect(x - s * 0.16, y + s * 0.25, s * 0.32, s * 0.16);
  ell(g, x - s * 0.12, y + s * 0.02, s * 0.08, s * 0.09, "#f2c21e"); ell(g, x + s * 0.12, y + s * 0.02, s * 0.08, s * 0.09, "#f2c21e");
  for (const sd of [-1, 1]) { line(g, [[x - s * 0.5 * sd, y + s * 0.45], [x + s * 0.5 * sd, y + s * 0.7]], s * 0.09, "#16121a"); }
}
/** horror light on a floating figure: cold green underlight, a red back glow, dark falloff */
function horror(g, x, y, r = 700) { glow(g, x, y + r * 0.45, r * 0.8, "rgba(80,255,190,0.32)"); glow(g, x, y - r * 0.2, r, "rgba(255,30,40,0.22)"); }
const tilt = (g, a, k, fn) => { g.save(); g.translate(W / 2, H / 2); g.rotate(a); g.scale(k, k); g.translate(-W / 2, -H / 2); fn(); g.restore(); };
/** Riya seen from behind: the head becomes hair */
function coverFace(g, cx, feet, h) {
  const top = feet - h, chin = feet - (1 - 0.235) * h, hh = (chin - top) / 2, hw = 0.42 * (chin - top);
  ell(g, cx, top + hh, hw * 1.08, hh * 1.12, "#07060a", 4); ell(g, cx, chin + hh * 0.2, hw * 0.9, hh * 0.5, "#07060a");
}
function bell(g, o = {}) {
  night(); A.setSeed(17); rect(g, 0, 0, W, H, "#3a4448"); rect(g, 0, 0, W, 90, "#2a3236");
  const r = o.ring ?? 0, jx = 6 * Math.sin(r * 90);
  g.save(); g.translate(jx, 0);
  rect(g, 900, 180, 120, 60, "#2a2a30", 5); ell(g, 960, 480, 250, 250, "#b8862a", 10); ell(g, 960, 480, 180, 180, "#d9a63a", 0); ell(g, 900, 420, 50, 34, "rgba(255,255,255,0.4)");
  line(g, [[960, 240], [960, 300]], 16, "#2a2a30"); ell(g, 1250 + 10 * Math.sin(r * 120), 520, 34, 34, "#2a2a30", 5);
  g.restore();
  if (o.ring !== undefined) for (let k = 0; k < 3; k++) for (const s of [-1, 1]) { const ph = (r * 3 + k / 3) % 1; g.beginPath(); g.arc(960, 480, 290 + ph * 260, s > 0 ? -0.5 : Math.PI - 0.5, s > 0 ? 0.5 : Math.PI + 0.5); g.lineWidth = 10; g.strokeStyle = `rgba(232,226,210,${(0.75 * (1 - ph)).toFixed(3)})`; g.stroke(); }
}
function classroom(g) {
  day(); A.setSeed(31); rect(g, 0, 0, W, H, "#d8c8a0"); rect(g, 0, 700, W, 380, "#9a7a52");
  rect(g, 440, 110, 1040, 400, "#2f4a3a", 10); for (let k = 0; k < 5; k++) { g.beginPath(); g.moveTo(520, 190 + k * 60); for (let x = 520; x < 1300; x += 30) g.lineTo(x, 190 + k * 60 + 8 * Math.sin(x * 0.07 + k)); g.lineWidth = 5; g.strokeStyle = "rgba(240,240,230,0.7)"; g.stroke(); }
  const kids = [[300, 880, 0], [760, 900, 1], [1180, 890, 2], [1620, 880, 3]];
  kids.forEach(([x, y], i) => { person(g, x, y + 420, 560, i === 1 ? "riya" : i === 3 ? "riya" : "boy", "stand", "smile", { skin: ["#c98d66", "#dca07a", "#b97a52", "#e0aa80"][i] }); });
  for (const [x, y] of kids) { rect(g, x - 220, y + 40, 440, 50, "#6e4a2e", 5); rect(g, x - 200, y + 90, 30, 200, "#5a3a24"); rect(g, x + 170, y + 90, 30, 200, "#5a3a24"); }
}
function repairs(g) {
  day(); A.setSeed(37); corridor(g, "A");
  poly(g, [[300, 1000], [380, 380], [420, 380], [350, 1000]], "#a88a5a"); poly(g, [[480, 1000], [420, 380], [460, 380], [530, 1000]], "#a88a5a");
  for (let k = 0; k < 7; k++) line(g, [[330 + k * 4, 920 - k * 85], [500 - k * 6, 920 - k * 85]], 8, "#8a6a40");
  for (const x of [1400, 1480]) { rect(g, x, 900, 70, 90, "#c9ccd2", 4); rect(g, x, 900, 70, 18, "#e8673f"); }
  person(g, 1050, 760, 260, "riya", "stand", "smile");
}
function locked(g) {
  night(); A.setSeed(41); rect(g, 0, 0, W, H, "#0c1114"); rect(g, 0, 820, W, 260, "#080b0d");
  rect(g, 760, 120, 420, 720, "#2a1c14", 6); glow(g, 960, 120, 300, "rgba(120,150,170,0.25)");
  person(g, 960, 1000, 620, "riya", "stand", "fear");
}
function haunted(g, o = {}) {
  night(); A.setSeed(43); rect(g, 0, 0, W, H, "#141c20"); rect(g, 0, 760, W, 320, "#0e1417");
  rect(g, 1240, 130, 420, 420, o.white ? "#f4f8ff" : "#0e1e30", 8); for (let k = 1; k < 3; k++) line(g, [[1240 + k * 140, 130], [1240 + k * 140, 550]], 6);
  if (o.white) { glow(g, 1450, 340, 1500, "rgba(255,255,255,0.95)"); }
  else { g.save(); g.globalAlpha = 0.18; poly(g, [[1240, 140], [1660, 140], [1300, 1080], [400, 1080]], "#bcd8f0"); g.restore(); }
  for (const [x, y] of [[200, 780], [380, 760], [1500, 790]]) { rect(g, x, y, 260, 40, "#3a2a20", 4); rect(g, x + 20, y + 40, 20, 160, "#2a1e16"); rect(g, x + 220, y + 40, 20, 160, "#2a1e16"); }
  for (let k = 0; k < 40; k++) ell(g, A.rnd() * W, A.rnd() * 900, 2, 2, "rgba(220,230,240,0.35)");
  if (o.riya !== false) {
    const rx = o.rx ?? 900, rh = o.rh ?? 600, lift = o.float ?? 0, fy = 1000 - lift;
    if (lift) ell(g, rx, 1005, rh * 0.16, rh * 0.03, "rgba(0,0,0,0.6)");     // her shadow far below her feet
    if (o.horror) horror(g, rx, fy - rh * 0.5, rh * 1.3);
    g.save(); if (o.fade) g.globalAlpha = o.fade;
    person(g, rx, fy, rh, "ghost", "stand", o.rexpr ?? "hollow", { back: !!o.back, turn: !!o.turn, ...(o.ropt ?? {}) });
    g.restore();
  }
  if (o.amit) { const t = person(g, o.ax ?? 260, 1180, 900, "amit", "torch", o.aexpr ?? "fear", o.aopt ?? {}); if (t) beam(g, t[0], -0.15, 900, 0.12); }
  if (o.flicker) { g.fillStyle = `rgba(0,0,0,${typeof o.flicker === "number" ? o.flicker : 0.45})`; g.fillRect(0, 0, W, H); for (let k = 0; k < 8; k++) line(g, [[A.rnd() * W, 0], [A.rnd() * W, H]], 3, "rgba(200,220,240,0.25)"); }
}
function diary(g, o = {}) {
  night(); A.setSeed(47); rect(g, 0, 0, W, H, "#0e1316"); glow(g, 960, 540, 900, "rgba(255,230,170,0.25)");
  g.save(); g.translate(960, 560); g.rotate(-0.04);
  rect(g, -720, -380, 1440, 760, "#6a2026", 8);
  for (const s of [-1, 1]) { rect(g, s > 0 ? 10 : -690, -350, 680, 700, "#e9dcc0", 4);
    for (let k = 0; k < 12; k++) line(g, [[s > 0 ? 50 : -650, -290 + k * 52], [s > 0 ? 640 : -40, -290 + k * 52]], 2, "rgba(120,140,170,0.5)"); }
  const scrib = (x0, y0, len, col) => { g.beginPath(); g.moveTo(x0, y0); for (let x = 0; x < len; x += 8) g.lineTo(x0 + x, y0 - 6 * Math.abs(Math.sin(x * 0.21)) - 4 * Math.sin(x * 0.07)); g.lineWidth = 4; g.strokeStyle = col; g.stroke(); };
  for (let k = 0; k < 9; k++) scrib(-640, -300 + k * 52, 520 - (k % 3) * 80, "#3a3a5a");
  for (let k = 0; k < 3; k++) scrib(60, -300 + k * 52, 480 - k * 90, "#3a3a5a");
  if (o.newLine) { const p = typeof o.newLine === "number" ? o.newLine : 1; if (p > 0) { scrib(80, 30, 520 * p, "#8a1a22"); glow(g, 80 + 520 * p, 20, 260, "rgba(255,60,60,0.3)"); } }
  g.restore();
  for (const s of [-1, 1]) ell(g, 960 + s * 760, 760, 120, 150, "#c98d66", 6);
}

/** Short 1's opening: Riya sitting on a bench in the dark classroom, seen from behind; fl = flicker darkness 0..1 */
function riyaSitting(g, o = {}) {
  haunted(g, { riya: false }); night();
  horror(g, 960, 640, 900);
  const h = 640, feet = 1150;
  person(g, 960, feet, h, "ghost", "stand", "hollow", { back: true });
  const seat = feet - 0.46 * h;
  rect(g, 600, seat - 70, 720, 64, "#4a3424", 5);
  for (let k = 0; k < 3; k++) rect(g, 610, seat + k * 56, 700, 44, k % 2 ? "#3a2a20" : "#43301f", 4);
  rect(g, 600, seat + 168, 720, 30, "#2e2118", 4);
  for (const x of [620, 1270]) rect(g, x, seat - 70, 30, 360, "#2a1e16", 3);
  g.fillStyle = `rgba(0,0,0,${(0.3 + 0.5 * (o.fl ?? 0)).toFixed(3)})`; g.fillRect(0, 0, W, H);
  horror(g, 960, 560, 700);
}

export { riyaSitting, A, W, H, poly, rect, glow, night, day, zoom, post, cu, memory, extNight, extDay, office, staffNight, stairs, corr, door, danger, horror, tilt, coverFace, bell, classroom, repairs, locked, haunted, diary };
