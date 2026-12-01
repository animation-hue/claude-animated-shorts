// Storyboard for "स्कूल का बंद कमरा" in the approved Style A (painted horror): 38 panels drawn with art.js (window.ART),
// laid out 6 per sheet with shot number, time, camera, action and audio. Output: window.BOARD = [dataURL, ...].
(() => {
const A = window.ART, W = A.W, H = A.H;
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
const memory = (g) => { const id = g.getImageData(0, 0, W, H), d = id.data; for (let i = 0; i < d.length; i += 4) { const L = 0.3 * d[i] + 0.59 * d[i + 1] + 0.11 * d[i + 2];
  d[i] = Math.min(255, 24 + 0.9 * (0.85 * d[i] + 0.15 * L) * 1.06); d[i + 1] = Math.min(255, 20 + 0.9 * (0.85 * d[i + 1] + 0.15 * L)); d[i + 2] = Math.min(255, 18 + 0.88 * (0.85 * d[i + 2] + 0.15 * L) * 0.92); } g.putImageData(id, 0, 0);
  const gr = g.createRadialGradient(W / 2, H / 2, H * 0.42, W / 2, H / 2, H * 1.0); gr.addColorStop(0, "rgba(255,244,224,0)"); gr.addColorStop(1, "rgba(255,244,224,0.55)"); g.fillStyle = gr; g.fillRect(0, 0, W, H); grain(g, 8); };
const sepia = (g) => { const id = g.getImageData(0, 0, W, H), d = id.data; for (let i = 0; i < d.length; i += 4) { const r = d[i], gg = d[i + 1], b = d[i + 2], L = 0.3 * r + 0.59 * gg + 0.11 * b;
  d[i] = Math.min(255, 40 + L * 0.95); d[i + 1] = Math.min(255, 28 + L * 0.78); d[i + 2] = Math.min(255, 18 + L * 0.55); } g.putImageData(id, 0, 0); vignette(g, 0.85); };

// ---------------- settings ----------------
function extNight(g, o = {}) {
  A.setSeed(11); night();
  sky(g, "#081321", "#21404e"); stars(g, 260, 0.7); moon(g, 1530, 200, 82, "#e6ecf0", "rgba(170,210,235,0.28)");
  for (let i = 0; i < 5; i++) cloud(g, 200 + i * 380, 150 + 60 * (i % 2), 520, "#0e1a26", 0.75);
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
  if (o.principal !== false) person(g, o.px ?? 1180, 1240, 900, "principal", "stand", o.pexpr ?? "stern");
  rect(g, 620, 760, 1150, 330, "#5a3a24", 6); rect(g, 600, 740, 1190, 34, "#6e4a2e", 5);
  rect(g, 900, 700, 160, 44, "#f2efe6", 3); rect(g, 1400, 690, 30, 52, "#3a3d47", 3);
  if (o.amit !== false) person(g, o.ax ?? 460, 1160, 940, "amit", o.apose ?? "stand", o.aexpr ?? "calm");
}
function staffNight(g, o = {}) {
  night(); A.setSeed(9);
  rect(g, 0, 0, W, H, "#1f2a2e"); rect(g, 0, 660, W, 420, "#151d20");
  rect(g, 1300, 160, 360, 300, "#0d1a2a", 6); for (let k = 1; k < 3; k++) line(g, [[1300 + k * 120, 160], [1300 + k * 120, 460]], 5); ell(g, 1560, 230, 26, 26, "#c8d4dc");
  ell(g, 420, 230, 70, 70, "#e8e2d2", 6); line(g, [[420, 230], [420, 182]], 6); line(g, [[420, 230], [380, 230]], 6);   // clock at ten
  person(g, 960, 1380, 980, "amit", "stand", o.expr ?? "calm");
  rect(g, 420, 780, 1080, 320, "#3a2a20", 6); rect(g, 400, 760, 1120, 30, "#4a3424", 5);
  for (let k = 0; k < 6; k++) rect(g, 700 + k * 22, 732 - k * 9, 220, 12, ["#f2efe6", "#9fd4ff", "#f2c94c"][k % 3], 2);
  rect(g, 1240, 640, 18, 120, "#2a2a30"); poly(g, [[1190, 640], [1310, 640], [1280, 580], [1220, 580]], "#2f5a4a"); glow(g, 1250, 700, 520, "rgba(255,210,140,0.45)");
}
function stairs(g) {
  night(); A.setSeed(13);
  rect(g, 0, 0, W, H, "#131a1d");
  for (let k = 0; k < 12; k++) { const x = 200 + k * 120, y = 1040 - k * 72; rect(g, x, y, 1720 - x, 72, k % 2 ? "#2c3538" : "#323c40"); line(g, [[x, y], [W, y]], 3, "#0c1012"); }
  const gr = g.createLinearGradient(0, 0, 0, 600); gr.addColorStop(0, "rgba(0,0,0,0.95)"); gr.addColorStop(1, "rgba(0,0,0,0)"); g.fillStyle = gr; g.fillRect(0, 0, W, 600);
  line(g, [[160, 900], [1620, 40]], 10, "#3a2a20"); for (let k = 0; k < 12; k++) line(g, [[230 + k * 120, 860 - k * 70], [230 + k * 120, 960 - k * 72]], 5, "#3a2a20");
  const t = person(g, 640, 1080, 760, "amit", "torch", "fear"); if (t) beam(g, t[0], -0.75, 1100, 0.12);
}
function corr(g, o = {}) {
  A.setSeed(23); corridor(g, "A"); night();
  danger(g, 960, 410, 22, false);
  if (o.amit) { const t = person(g, o.ax ?? 960, 1060, o.ah ?? 520, "amit", "torch", o.expr ?? "fear"); if (t) beam(g, t[0], -1.6 + 0.3, 900, 0.08); }
}
function door(g, o = {}) {
  night(); A.setSeed(3);
  rect(g, 0, 0, W, H, "#2a3236"); rect(g, 0, 930, W, 150, "#1a2024");
  const dx = o.shake ? 10 : 0;
  if (o.open) { rect(g, 560, 60, 800, 880, "#05070a"); glow(g, 960, 520, 520, "rgba(150,190,220,0.35)"); poly(g, [[560, 60], [700, 120], [700, 900], [560, 940]], "#4a3226"); }
  else {
    if (o.shake) for (const k of [-24, 24]) { g.save(); g.globalAlpha = 0.25; rect(g, 560 + k, 60, 800, 880, "#4a3226"); g.restore(); }
    rect(g, 560 + dx, 60, 800, 880, "#4a3226", 10);
    for (const [x, y] of [[620, 120], [990, 120], [620, 520], [990, 520]]) rect(g, x + dx, y, 310, 340, "#3e2a1e", 6);
    rect(g, 1240 + dx, 470, 60, 90, "#1a1410", 4); ell(g, 1270 + dx, 590, 26, 34, "#8a7a5a", 5); rect(g, 1255 + dx, 560, 30, 12, "#6a5a40");   // latch + padlock
    for (let k = 0; k < 12; k++) line(g, [[560 + dx + A.rnd() * 800, 60 + A.rnd() * 880], [560 + dx + A.rnd() * 800, 60 + A.rnd() * 880]], 1.5, "rgba(20,12,8,0.5)");
    danger(g, 960 + dx, 330, 120, true, 800, 880, 560 + dx, 60);
    for (let k = 0; k < 8; k++) ell(g, 1270 + dx - 12 * Math.sin(k * 0.8), 610 + k * 26, 12, 9, null, 6);   // chain under the padlock
  }
  if (o.light) { rect(g, 560, 930, 800, 10, "#ffd58a"); glow(g, 960, 960, 600, "rgba(255,200,120,0.6)"); }
  if (o.knock) for (let k = 0; k < 10; k++) { const a = (k / 10) * Math.PI * 2; line(g, [[960 + Math.cos(a) * 90, 470 + Math.sin(a) * 90], [960 + Math.cos(a) * 170, 470 + Math.sin(a) * 170]], 9, "#e8e2d2"); }
  if (o.diary) { g.save(); g.translate(1000, 1000); g.rotate(-0.08); rect(g, -160, -40, 320, 70, "#7a262c", 5); rect(g, -100, -30, 140, 26, "#e2d4b6", 2); g.restore(); for (let k = 0; k < 4; k++) line(g, [[820 - k * 60, 990], [760 - k * 60, 990]], 6, "rgba(230,220,200,0.6)"); }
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
function bell(g) {
  night(); A.setSeed(17); rect(g, 0, 0, W, H, "#3a4448"); rect(g, 0, 0, W, 90, "#2a3236");
  rect(g, 900, 180, 120, 60, "#2a2a30", 5); ell(g, 960, 480, 250, 250, "#b8862a", 10); ell(g, 960, 480, 180, 180, "#d9a63a", 0); ell(g, 900, 420, 50, 34, "rgba(255,255,255,0.4)");
  line(g, [[960, 240], [960, 300]], 16, "#2a2a30"); ell(g, 1250, 520, 34, 34, "#2a2a30", 5);
  for (let k = 0; k < 3; k++) for (const s of [-1, 1]) { g.beginPath(); g.arc(960, 480, 300 + k * 70, s > 0 ? -0.5 : Math.PI - 0.5, s > 0 ? 0.5 : Math.PI + 0.5); g.lineWidth = 10; g.strokeStyle = "rgba(232,226,210,0.7)"; g.stroke(); }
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
    person(g, rx, fy, rh, "ghost", "stand", o.rexpr ?? "hollow", { back: !!o.back, turn: !!o.turn });
    g.restore();
  }
  if (o.amit) { const t = person(g, 260, 1180, 900, "amit", "torch", o.aexpr ?? "fear"); if (t) beam(g, t[0], -0.15, 900, 0.12); }
  if (o.flicker) { g.fillStyle = "rgba(0,0,0,0.45)"; g.fillRect(0, 0, W, H); for (let k = 0; k < 8; k++) line(g, [[A.rnd() * W, 0], [A.rnd() * W, H]], 3, "rgba(200,220,240,0.25)"); }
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
  if (o.newLine) { scrib(80, 30, 520, "#8a1a22"); glow(g, 340, 20, 340, "rgba(255,60,60,0.25)"); }
  g.restore();
  for (const s of [-1, 1]) ell(g, 960 + s * 760, 760, 120, 150, "#c98d66", 6);
}

// ---------------- the shots ----------------
const S = [
  ["1", "00:00", "Wide, slow push-in", "आधी रात। सुनसान सड़क, पुराना दो मंजिला स्कूल, हवा में हिलते पेड़, बंद खिड़कियां।", "VO: इस स्कूल में दिन के समय सैकड़ों बच्चे… | SFX हवा, झींगुर", (g) => { extNight(g, { lit: false }); post(g, 0.8); }],
  ["1", "00:10", "Medium, upper floor", "ऊपर की मंजिल के एक कमरे में अचानक रोशनी जलती है – खिड़की में एक छोटी परछाईं।", "VO: क्योंकि स्कूल की दूसरी मंजिल पर एक ऐसा कमरा था…", (g) => { zoom(g, 1150, 520, 1.9, () => extNight(g)); post(g, 0.8); }],
  ["1", "00:22", "POV dolly down the corridor", "खाली गलियारा, आखिरी कमरे का बंद दरवाजा, नीचे से पीली रोशनी।", "SFX बच्चों की धीमी हंसी… ठक… ठक… ठक…", (g) => { corr(g); post(g, 0.75); }],
  ["1", "00:30", "Close-up: the door", "बंद दरवाजे पर तीन दस्तक – लकड़ी हिलती है।", "VO: लेकिन उस कमरे के अंदर आखिर था कौन? | SFX ठक ×3", (g) => { door(g, { knock: true, light: true }); post(g, 0.8); }],
  ["2", "00:35", "Wide, day", "सुबह। स्कूल में चहल-पहल; नया शिक्षक अमित गेट से अंदर आता है।", "VO: कुछ दिनों पहले ही अमित नाम का एक नया शिक्षक… | SFX बच्चों का शोर, घंटी", (g) => { extDay(g); day(); person(g, 960, 1060, 380, "amit", "stand", "smile"); person(g, 1400, 1000, 200, "riya", "stand", "smile"); person(g, 1300, 1010, 210, "riya", "stand", "smile"); grain(g, 8); }],
  ["2", "00:48", "Tilt up to the second floor", "ऊपर की मंजिल: एक कमरा जिस पर पुराना ताला और धूल।", "VO: नीचे सभी कक्षाएं लगती थीं और ऊपर…", (g) => { zoom(g, 1150, 440, 2.2, () => extDay(g)); grain(g, 8); }],
  ["2", "00:58", "Two-shot, principal's office", "अमित प्रधानाचार्य से पूछता है।", "AMIT: सर, ऊपर की मंजिल पर एक कमरा हमेशा बंद क्यों रहता है?", (g) => { office(g); grain(g, 8); vignette(g, 0.4); }],
  ["2", "01:05", "Close-up: Principal", "प्रधानाचार्य गंभीर, आवाज़ धीमी।", "PRINCIPAL: उस कमरे के बारे में ज्यादा मत पूछिए…", (g) => { office(g, { principal: false, amit: false }); day(); cu(g, 960, "principal", "stern"); grain(g, 8); vignette(g, 0.4); }],
  ["2", "01:10", "Close-up: Amit", "अमित हैरान।", "AMIT: लेकिन सर, आखिर ऐसा क्या है उस कमरे में?", (g) => { office(g, { principal: false, amit: false }); day(); cu(g, 960, "amit", "sad"); grain(g, 8); vignette(g, 0.4); }],
  ["2", "01:14", "Two-shot", "प्रधानाचार्य बिना कुछ बताए चले जाते हैं; अमित अकेला।", "PRINCIPAL: बस इतना समझ लीजिए… शाम होने के बाद उस तरफ बिल्कुल मत जाना।", (g) => { office(g, { px: 1650, pexpr: "stern", aexpr: "sad" }); grain(g, 8); vignette(g, 0.45); }],
  ["3", "01:20", "Medium, staff room, night", "रात 10 बजे। अमित टेबल लैंप में कॉपियां चेक कर रहा है।", "SFX घड़ी की टिक-टिक, झींगुर", (g) => { staffNight(g); post(g, 0.75); }],
  ["3", "01:30", "Close-up: Amit looks up", "ऊपर से बच्चों के दौड़ने की आवाज।", "SFX धप… धप… धप… | CHILD (दूर से): मैडम… मैडम… दरवाजा खोलिए!", (g) => { staffNight(g, { expr: "fear" }); night(); cu(g, 960, "amit", "fear"); post(g, 0.8); }],
  ["3", "01:38", "Medium", "अमित टॉर्च उठाता है।", "AMIT: इस समय स्कूल में कौन है?", (g) => { staffNight(g, { expr: "fear" }); post(g, 0.8); }],
  ["3", "01:42", "Low angle, follow cam on the stairs", "अमित टॉर्च लेकर सीढ़ियां चढ़ता है; ऊपर अंधेरा।", "SFX एक छोटी बच्ची की हंसी (ऊपर से)", (g) => { stairs(g); post(g, 0.85); }],
  ["3", "01:52", "Wide: the corridor", "लंबा सुनसान गलियारा, सबसे आखिरी दरवाजा बंद।", "SFX सन्नाटा, हवा", (g) => { corr(g, { amit: true, ah: 620 }); post(g, 0.8); }],
  ["3", "02:00", "Amit's POV: the door", "दरवाजे के अंदर से तीन बार दस्तक।", "SFX ठक… ठक… ठक… | CHILD: सर… हमें बाहर निकालिए!", (g) => { door(g, { knock: true }); post(g, 0.85); }],
  ["3", "02:05", "Close-up: Amit", "अमित डरकर पीछे हटता है।", "SFX तेज़ धड़कन", (g) => { corr(g); night(); cu(g, 960, "amit", "fear"); post(g, 0.85); }],
  ["4", "02:10", "Two-shot, office, morning", "अमित घबराया हुआ; प्रधानाचार्य का चेहरा उतर जाता है।", "AMIT: सर! कल रात ऊपर वाले कमरे से बच्चों की आवाजें…", (g) => { office(g, { aexpr: "fear", pexpr: "sad" }); grain(g, 8); vignette(g, 0.45); }],
  ["4", "02:20", "Close-up: Principal", "धीमी, भारी आवाज़।", "PRINCIPAL: 15 साल पहले… उसका नाम था रिया।", (g) => { office(g, { principal: false, amit: false }); day(); cu(g, 960, "principal", "sad"); grain(g, 8); vignette(g, 0.5); }],
  ["4", "02:28", "FLASHBACK (colour, soft memory look): classroom", "पुरानी कक्षा; छोटी रिया बेंच पर, मुस्कुराती हुई।", "VO / म्यूज़िक बॉक्स धुन", (g) => { classroom(g); memory(g); }],
  ["4", "02:38", "FLASHBACK: repairs, upstairs", "छुट्टी के बाद मरम्मत का काम; रिया अकेली ऊपर वाले कमरे की ओर।", "VO: एक दिन स्कूल की छुट्टी के बाद रिया गलती से…", (g) => { repairs(g); memory(g); }],
  ["4", "02:48", "FLASHBACK: locked in", "अंधेरे कमरे में रिया दरवाजे के पास, डरी हुई।", "VO: अगले दिन जब कमरा खोला गया, तब तक बहुत देर हो चुकी थी।", (g) => { locked(g); memory(g); }],
  ["4", "02:55", "Two-shot, office", "अमित हैरान; प्रधानाचार्य चुप।", "AMIT: तो फिर रात में आवाजें किसकी आती हैं? (silence)", (g) => { office(g, { aexpr: "fear", pexpr: "sad" }); grain(g, 8); vignette(g, 0.5); }],
  ["5", "03:00", "Wide: corridor, midnight", "अमित टॉर्च और मोबाइल लेकर रुकता है; ठीक 12 बजते हैं।", "SFX घड़ी 12 बजाती है", (g) => { corr(g, { amit: true, ah: 700, ax: 700 }); post(g, 0.85); }],
  ["5", "03:08", "Insert: the school bell", "स्कूल की घंटी अपने आप बजने लगती है।", "SFX ट्रिंनन्न्न… (घंटी)", (g) => { bell(g); post(g, 0.8); }],
  ["5", "03:15", "Medium: the door", "दरवाजे के नीचे से रोशनी; अमित धीरे-धीरे पास जाता है।", "RIYA: सर… आज तो दरवाजा खोल दीजिए… | AMIT: क… कौन है अंदर?", (g) => { door(g, { light: true }); post(g, 0.85); }],
  ["5", "03:30", "Insert: under the door", "दरवाजे के नीचे से एक पुरानी कॉपी बाहर सरकती है।", "SFX कागज़ की सरसराहट", (g) => { door(g, { light: true, diary: true }); post(g, 0.85); }],
  ["5", "03:40", "Close-up: the diary", "अमित डायरी खोलता है – आखिरी पन्ना।", "VO: डायरी के आखिरी पन्ने पर… | AMIT: मुझे अंधेरे से डर लगता है… कोई मुझे घर पहुंचा दो…", (g) => { diary(g); post(g, 0.7); }],
  ["5", "03:55", "Medium: the door shakes", "दरवाजा जोर-जोर से हिलता है।", "SFX धड़ाम! धड़ाम! धड़ाम!", (g) => { door(g, { shake: true, light: true, knock: true }); post(g, 0.9); }],
  ["5", "04:05", "Low angle, Dutch tilt: the door opens", "दरवाजा अपने आप खुलता है। अंदर रिया हवा में तैर रही है, पीठ कैमरे की ओर; नीचे हरी, पीछे लाल डरावनी रोशनी।", "RIYA: सर… आप भी मुझे छोड़कर चले जाएंगे? | SFX दरवाजे की चरमराहट, धीमी गूंज", (g) => { tilt(g, -0.1, 1.12, () => haunted(g, { back: true, amit: true, float: 150, horror: true, rh: 640 })); post(g, 0.9); }],
  ["6", "04:12", "Close, low angle: only her head turns", "शरीर अब भी पीठ किए; सिर्फ सिर धीरे-धीरे पूरा पीछे घूमकर कैमरे की ओर – खाली आंखें।", "SFX हड्डियों की चटक, सन्नाटा | AMIT: त… तुम रिया हो?", (g) => { tilt(g, 0.12, 1.0, () => { haunted(g, { riya: false }); night(); horror(g, 960, 700, 1400); person(g, 960, 1960, 1650, "ghost", "stand", "hollow", { back: true, turn: true, clear: true }); }); post(g, 0.95); }],
  ["6", "04:18", "Wide, low angle: then the body turns", "अब पूरा शरीर घूमता है; रिया हवा में, हाथ ढीले, कमरे में टिमटिमाती हरी-लाल रोशनी।", "RIYA: मैं 15 साल से यहीं इंतजार कर रही हूं… सब चले गए…", (g) => { tilt(g, -0.06, 1.1, () => haunted(g, { float: 170, horror: true, rexpr: "sad", rh: 680 })); post(g, 0.9); }],
  ["6", "04:25", "Two-shot", "रिया हवा में उदास; अमित की आंखों में आंसू।", "AMIT: अब तुम्हें अकेले नहीं रहना पड़ेगा।", (g) => { haunted(g, { amit: true, aexpr: "sad", rexpr: "sad", rx: 1100, rh: 640, float: 120, horror: true }); post(g, 0.85); }],
  ["6", "04:40", "Medium: lights flicker", "लाइटें जल-बुझती हैं, तेज़ हवा; रिया मुस्कुराती है।", "RIYA: धन्यवाद सर… अब मैं घर जा सकती हूं। | SFX हवा, बल्ब की चटक", (g) => { haunted(g, { rexpr: "smile", flicker: true, float: 120, horror: true }); post(g, 0.85); }],
  ["6", "04:50", "Wide: white light", "खिड़की खुलती है, सफेद रोशनी भर जाती है, रिया गायब।", "SFX हवा का झोंका, शांत स्वर", (g) => { haunted(g, { white: true, fade: 0.35, rexpr: "smile", float: 160 }); grain(g, 8); }],
  ["7", "05:00", "Two-shot, office, morning", "अमित पूरी घटना बताता है; प्रधानाचार्य हैरान।", "PRINCIPAL: क्या? तुमने उस कमरे का दरवाजा खोल दिया? | AMIT: जी सर… रिया चली गई है।", (g) => { office(g, { aexpr: "calm", pexpr: "fear" }); grain(g, 8); vignette(g, 0.45); }],
  ["7", "05:08", "Close-up: Principal + key", "प्रधानाचार्य चाबी दिखाते हैं।", "PRINCIPAL: …उस कमरे की चाबी मेरे पास ही है… दरवाजा तो कल रात भी बाहर से बंद था!", (g) => { office(g, { principal: false, amit: false, key: true }); day(); cu(g, 960, "principal", "fear"); rect(g, 1380, 760, 40, 160, "#c9a23a", 4); g.lineWidth = 14; g.strokeStyle = "#c9a23a"; g.beginPath(); g.arc(1400, 720, 48, 0, 7); g.stroke(); grain(g, 8); vignette(g, 0.5); }],
  ["7", "05:16", "Close-up: Amit", "अमित का रंग उड़ जाता है; जेब में हाथ – रिया की डायरी।", "VO: अमित ने धीरे से अपनी जेब में हाथ डाला…", (g) => { office(g, { principal: false, amit: false }); night(); cu(g, 960, "amit", "fear", "diary"); g.fillStyle = "rgba(20,40,60,0.35)"; g.fillRect(0, 0, W, H); post(g, 0.7); }],
  ["7", "05:21", "Insert: the last page", "आखिरी पन्ने पर एक नई लाइन लिखती जाती है (हस्तलिखित, लाल स्याही)।", "\"सर… आज रात फिर मिलेंगे।\" | SFX स्कूल की घंटी", (g) => { diary(g, { newLine: true }); post(g, 0.8); }],
  ["7", "05:26", "JUMP SCARE: Riya's face pops up at the lens", "अचानक रिया का डरावना चेहरा कैमरे के बिल्कुल पास उछलकर आता है – हरी-लाल रोशनी, कैमरा झटका खाता है; वह डरावनी हंसी हंसती है। फिर काला पर्दा – THE END।", "SFX तेज़ स्टिंग + रिया की डरावनी हंसी (हा… हा… हा…) → सन्नाटा", (g) => { g.fillStyle = "#020304"; g.fillRect(0, 0, W, H); night(); horror(g, 960, 600, 1300); tilt(g, 0.08, 1.0, () => person(g, 960, 3060, 2900, "ghost", "stand", "laugh", { clear: true })); for (let k = 0; k < 6; k++) line(g, [[0, 120 + k * 170], [W, 100 + k * 170 + 30 * A.rnd()]], 3, "rgba(255,255,255,0.08)"); post(g, 0.95, 22); }],
];

// ---------------- layout: 6 panels per sheet ----------------
const PW = 880, PH = 495, TXT = 190, GAP = 30, COLS = 2, ROWS = 3, M = 40;
const SW = M * 2 + COLS * PW + (COLS - 1) * GAP, SH = 110 + ROWS * (PH + TXT + GAP);
const wrap = (g, t, x, y, w, lh, max = 3) => { const words = t.split(" "); let l = "", n = 0; for (const wd of words) { const tt = l ? l + " " + wd : wd; if (g.measureText(tt).width > w && l) { g.fillText(l, x, y + n * lh); n++; l = wd; if (n >= max) return; } else l = tt; } g.fillText(l, x, y + n * lh); };
const sheets = [];
for (let s0 = 0; s0 < S.length; s0 += 6) {
  const cv = document.createElement("canvas"); cv.width = SW; cv.height = SH; const g = cv.getContext("2d");
  g.fillStyle = "#0e0f14"; g.fillRect(0, 0, SW, SH);
  g.fillStyle = "#e8e4f0"; g.font = "bold 42px sans-serif"; g.fillText("स्कूल का बंद कमरा — Storyboard (Style A)", M, 64);
  g.fillStyle = "#8a90a8"; g.font = "26px sans-serif"; g.fillText(`sheet ${s0 / 6 + 1} / ${Math.ceil(S.length / 6)}`, SW - M - 180, 64);
  S.slice(s0, s0 + 6).forEach((sh, i) => {
    const [scene, time, camera, action, audio, draw] = sh, n = s0 + i + 1, x = M + (i % COLS) * (PW + GAP), y = 110 + Math.floor(i / COLS) * (PH + TXT + GAP);
    const c = A.mk(), cg = c.getContext("2d"); draw(cg);
    g.drawImage(c, x, y, PW, PH); g.strokeStyle = "#3a3f52"; g.lineWidth = 3; g.strokeRect(x, y, PW, PH);
    g.fillStyle = "#c8323a"; g.fillRect(x, y, 128, 44); g.fillStyle = "#fff"; g.font = "bold 26px sans-serif"; g.fillText(`SHOT ${n}`, x + 10, y + 31);
    g.fillStyle = "rgba(0,0,0,0.6)"; g.fillRect(x + PW - 210, y, 210, 44); g.fillStyle = "#e8e4f0"; g.font = "24px sans-serif"; g.fillText(`Sc ${scene} · ${time}`, x + PW - 198, y + 30);
    g.fillStyle = "#9fc8e8"; g.font = "bold 24px sans-serif"; g.fillText(camera, x, y + PH + 32);
    g.fillStyle = "#e8e4f0"; g.font = "24px sans-serif"; wrap(g, action, x, y + PH + 66, PW, 30, 2);
    g.fillStyle = "#f2c94c"; g.font = "22px sans-serif"; wrap(g, audio, x, y + PH + 132, PW, 28, 2);
  });
  sheets.push(cv.toDataURL("image/jpeg", 0.86));
}
window.BOARD = sheets;
})();
