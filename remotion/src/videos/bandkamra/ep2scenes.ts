// @ts-nocheck
// "रिया की आत्मा · Episode 2: रोल नंबर 13": the new Style A scene painters (same art.ts cast, same palette as Ep 1).
// New: Ramu kaka (art.ts who="ramu"), the empty bench, chalk "13" benches, the blackboard writing, the register, the landline, the almirah.
// Only story-prop writing is drawn (chalk "13", "मुझे बाहर निकालो", the register rows, "P", "14 · अमित · Absent"); no subtitles/titles.
import * as S from "./scenes";
const { A, W, H, poly, rect, glow, night, day, person, ell, line } = { ...S, person: S.A.person, ell: S.A.ell, line: S.A.line };
const FONT = '"Nirmala UI","Mangal","Noto Sans Devanagari","FreeSans",sans-serif';
const hand = (g, t, x, y, size, col, rot = 0, a = 1, w = "400", align = "left") => { g.save(); g.translate(x, y); g.rotate(rot); g.globalAlpha = a; g.font = `${w} ${size}px ${FONT}`; g.fillStyle = col; g.textAlign = align; g.fillText(t, 0, 0); g.restore(); };
const chalk = (g, t, x, y, size, rot = 0, a = 0.9) => { g.save(); g.shadowColor = "rgba(255,255,255,0.45)"; g.shadowBlur = 8; hand(g, t, x, y, size, "#e9e6dc", rot, a, "700", "center"); g.restore(); };
const bench = (g, x, y, w, k = 1) => { // a school desk-bench seen front-on at (x = centre, y = top edge); k = scale
  rect(g, x - w / 2, y, w, 40 * k, "#5a3d28", 5); rect(g, x - w / 2 + 10, y + 40 * k, w - 20, 22 * k, "#43301f", 4);
  for (const s of [-1, 1]) rect(g, x + s * (w / 2 - 28 * k) - 9 * k, y + 62 * k, 18 * k, 160 * k, "#2f2118", 3);
};
const board = (g, o = {}) => { rect(g, 440, 110, 1040, 400, "#1f332a", 10); rect(g, 440, 500, 1040, 22, "#5a3d28", 4);
  for (let k = 0; k < 4; k++) { g.save(); g.globalAlpha = 0.07; line(g, [[470, 180 + k * 80], [1450, 150 + k * 80]], 30, "#fff"); g.restore(); }
  if (o.write) { chalk(g, "मुझे बाहर निकालो", 960, 330, 120, -0.02, Math.min(1, o.write)); if (o.write > 0.7) glow(g, 960, 320, 700, "rgba(120,255,200,0.12)"); } };

const bl = (o, k) => (o.t === undefined ? {} : { blink: ((o.t + k * 1.37) % (2.6 + (k % 3) * 0.7)) < 0.125 });
/** the night classroom: moonlit window, board, three rows of benches; o: chalk (0..1 how many benches show "13"), write (board), riya, amit, fl (darkness) */
function classNight(g, o = {}) {
  night(); A.setSeed(53); rect(g, 0, 0, W, H, "#111a1f"); rect(g, 0, 700, W, 380, "#0b1114");
  rect(g, 1560, 130, 300, 360, "#0e1e30", 8); for (let k = 1; k < 3; k++) line(g, [[1560 + k * 100, 130], [1560 + k * 100, 490]], 5);
  g.save(); g.globalAlpha = 0.16; poly(g, [[1560, 140], [1860, 140], [1500, 1080], [700, 1080]], "#bcd8f0"); g.restore();
  board(g, { write: o.write });
  const rows = o.kids ? [[690, 0.8, [260, 640, 1480, 1780]], [930, 1.15, [300, 700, 1100, 1500]]] : [[640, 0.7, [420, 760, 1100, 1440]], [790, 0.9, [300, 700, 1100, 1500]], [960, 1.15, [200, 640, 1080, 1520]]]; let n = 0;
  rows.forEach(([y, k, xs], ri) => xs.forEach((x) => { const gap = ri === 1 && x === 1100;
    if (o.kids && !gap) { const hk = 440 * k, fy = y + 0.52 * hk, sk = ["#c98d66", "#b97a52", "#d09a70", "#c08660"][(n * 3) % 4]; person(g, x, fy, hk, "boy", "stand", o.kexpr ?? "calm", { skin: sk, ...bl(o, n) }); bench(g, x, y, 330 * k, k); rect(g, x - 140 * k, y + 62 * k, 280 * k, fy - y - 62 * k + 10, "#34261b", 4); }
    else bench(g, x, y, 330 * k, k); if (o.chalk !== undefined && n / 12 < o.chalk) chalk(g, "13", x, y + 34 * k, 46 * k, -0.06 + 0.04 * ((n * 7) % 5), 0.85); n++; }));
  if (o.spot) { g.save(); g.globalAlpha = 0.5; poly(g, [[1000, 0], [1200, 0], [1330, 1000], [870, 1000]], "#e8f0ff"); g.restore(); glow(g, 1100, 880, 520, "rgba(235,245,255,0.35)"); }
  if (o.riya) { const rx = o.rx ?? 1100; if (o.kids) { if (o.horror !== false) S.horror(g, rx, 820, 560); person(g, rx, 930 + 0.52 * 506, 506, "ghost", "stand", o.rexpr ?? "smile", o.ropt ?? {}); bench(g, rx, 930, 330 * 1.15, 1.15); rect(g, rx - 161, 1001, 322, 540 * 0.52, "#34261b", 4); }
    else { if (o.horror !== false) S.horror(g, rx, 700, 520); person(g, rx, 1000, 400, "ghost", "stand", o.rexpr ?? "smile", o.ropt ?? {}); bench(g, rx, 790, 330 * 0.9, 0.9); rect(g, rx - 140, 852, 280, 170, "#34261b", 4); } }
  if (o.amit) { person(g, o.ax ?? 330, 1180, 820, "amit", o.apose ?? "diary", o.aexpr ?? "calm", o.aopt ?? {}); }
  if (o.fl) { g.fillStyle = `rgba(0,0,0,${o.fl})`; g.fillRect(0, 0, W, H); }
}
/** the day classroom, Riya's place EMPTY (a bench with the bag-less gap); o: amit */
function classDay(g, o = {}) {
  day(); A.setSeed(31); rect(g, 0, 0, W, H, "#d8c8a0"); rect(g, 0, 700, W, 380, "#9a7a52");
  rect(g, 440, 110, 1040, 400, "#2f4a3a", 10); for (let k = 0; k < 4; k++) { g.beginPath(); g.moveTo(520, 200 + k * 70); for (let x = 520; x < 1400; x += 30) g.lineTo(x, 200 + k * 70 + 7 * Math.sin(x * 0.07 + k)); g.lineWidth = 5; g.strokeStyle = "rgba(240,240,230,0.55)"; g.stroke(); }
  const xs = [[430, "boy", "#c98d66"], [860, "boy", "#b97a52"], [1290, "boy", "#d09a70"], [1700, "boy", "#c08660"]];
  xs.forEach(([x, w, sk]) => { person(g, x, 1090, 520, w, "stand", o.kexpr ?? "calm", { skin: sk, ...bl(o, xs.findIndex((q) => q[0] === x)) }); bench(g, x, 800, 380, 1); });
  if (o.empty !== false) { bench(g, 1080, 880, 360, 1.1); if (o.spot) glow(g, 1080, 860, 360, "rgba(255,250,220,0.35)"); }
  if (o.amit) person(g, o.ax ?? 160, 1210, 900, "amit", "stand", o.aexpr ?? "calm", o.aopt ?? {});
}
/** a sunny school corridor with Ramu kaka (and his cane) */
function corrDay(g, o = {}) {
  day(); A.setSeed(23); A.corridor(g, "A"); day();
  const rx = o.rx ?? 1180, fy = o.fy ?? 1050, h = o.rh ?? 640;
  person(g, rx, fy, h, "ramu", "stand", o.rexpr ?? "sad", o.ropt ?? {});
  line(g, [[rx + h * 0.16, fy - h * 0.42], [rx + h * 0.2, fy]], h * 0.018, "#5a3a24");
  if (o.amit) person(g, o.ax ?? 520, 1130, 760, "amit", "stand", o.aexpr ?? "fear", o.aopt ?? {});
}
/** staff-room almirah (steel, locked) at night; o.open 0..1; register on the shelf */
function almirah(g, o = {}) {
  S.staffNight(g, { apose: "stand", expr: "calm" }); night();
  g.save(); g.globalAlpha = 0.9; rect(g, 1340, 260, 380, 720, "#3d4a50", 6); rect(g, 1360, 280, 160, 680, "#47565c", 4); rect(g, 1530, 280, 170, 680, "#47565c", 4); g.restore();
  ell(g, 1510, 640, 12, 12, "#c9a23a", 3);
  if (o.open) { rect(g, 1360, 280, 160 + 120 * o.open, 680, "#0b0f12"); g.save(); g.translate(1520 - 4, 0); g.scale(1 - 0.9 * o.open, 1); rect(g, -160, 280, 160, 680, "#47565c", 4); g.restore();
    rect(g, 1380, 520, 300, 36, "#2a3236", 3); rect(g, 1420, 440, 120, 80, "#7a262c", 4); rect(g, 1440, 460, 80, 28, "#e2d4b6", 2); glow(g, 1480, 480, 260, "rgba(255,70,70,0.25)"); }
}
/** the register: open ledger page. o.rows 0..n of the old rows, o.riya (0..1 row visible), o.red (0..1 red line), o.P, o.new (0..1) the new red row "14 · अमित · Absent" */
function register(g, o = {}) {
  night(); A.setSeed(47); rect(g, 0, 0, W, H, "#0e1316"); glow(g, 960, 540, 900, o.glow ?? "rgba(255,230,170,0.25)");
  g.save(); g.translate(960, 560); g.rotate(o.rot ?? -0.03); rect(g, -800, -420, 1600, 840, "#4a1c20", 8);
  rect(g, -780, -400, 770, 800, "#e6d8b8", 4); rect(g, 10, -400, 770, 800, "#e9dcc0", 4);
  for (const s of [-1, 1]) for (let k = 0; k < 11; k++) line(g, [[s > 0 ? 30 : -760, -330 + k * 64], [s > 0 ? 760 : -30, -330 + k * 64]], 2, "rgba(110,130,160,0.55)");
  line(g, [[330, -400], [330, 400]], 2, "rgba(150,70,70,0.5)"); line(g, [[560, -400], [560, 400]], 2, "rgba(150,70,70,0.5)");
  const names = ["अनिल", "बबीता", "चेतन", "दीपक", "इरफ़ान", "गीता", "हरीश", "जया", "किरण", "मोहन"], nrows = Math.round(o.rows ?? 4);
  for (let k = 0; k < Math.min(nrows, 5); k++) { hand(g, `${k + 8}`, 50, -290 + k * 64, 34, "#2a2a52"); hand(g, names[k], 120, -290 + k * 64, 34, "#2a2a52"); hand(g, k % 2 ? "P" : "P", 600, -290 + k * 64, 34, "#2a2a52"); }
  if ((o.riya ?? 0) > 0) { const y = -290 + 5 * 64; g.save(); g.globalAlpha = Math.min(1, o.riya); hand(g, "13", 50, y, 36, "#1a1a44"); hand(g, "रिया शर्मा · 8-B", 120, y, 36, "#1a1a44"); g.restore();
    if ((o.red ?? 0) > 0) { g.beginPath(); g.moveTo(30, y + 12); g.lineTo(30 + 730 * o.red, y + 10); g.lineWidth = 6; g.strokeStyle = "#a01820"; g.stroke(); glow(g, 30 + 730 * o.red, y + 10, 170, "rgba(255,50,50,0.35)"); }
    if (o.P) hand(g, "P", 600, y, 56, "#1a7a3a", -0.1, 1, "700"); }
  if ((o.new ?? 0) > 0) { const y = -290 + 6 * 64 + 20; g.save(); g.globalAlpha = Math.min(1, o.new); hand(g, "14 · अमित · Absent", 50, y, 44, "#b01820", 0, 1, "700"); g.restore(); glow(g, 330, y, 520, `rgba(255,40,40,${(0.35 * o.new).toFixed(2)})`); }
  g.restore();
  for (const s of [-1, 1]) if (o.hands) ell(g, 960 + s * 860, 800, 110, 140, "#c98d66", 6);
}
/** the old black landline phone on a dark desk; o.ring 0..1 shake */
function landline(g, o = {}) {
  night(); A.setSeed(61); rect(g, 0, 0, W, H, "#0b0f12"); rect(g, 0, 700, W, 380, "#2a1c14"); glow(g, 960, 640, 800, "rgba(255,200,130,0.22)");
  const sh = (o.ring ?? 0) ? 8 * Math.sin((o.ring ?? 0) * 60) : 0; g.save(); g.translate(960 + sh, 720);
  rect(g, -240, -70, 480, 150, "#15171b", 8); ell(g, 0, -80, 150, 80, "#202228", 6);   // body + dial
  ell(g, 0, -86, 105, 52, "#d8d2c0", 4); for (let k = 0; k < 10; k++) { const a = -2.6 + k * 0.38; ell(g, Math.cos(a) * 80, -86 + Math.sin(a) * 38, 11, 11, "#15171b"); }
  g.beginPath(); g.moveTo(-250, -120); g.quadraticCurveTo(0, -240, 250, -120); g.lineWidth = 46; g.strokeStyle = "#15171b"; g.lineCap = "round"; g.stroke();   // handset
  for (const x of [-250, 250]) ell(g, x, -110, 44, 52, "#15171b", 4); g.restore();
  if ((o.ring ?? 0) > 0) for (let k = 0; k < 3; k++) { g.beginPath(); g.arc(960, 620, 230 + k * 60 + (o.ring * 80) % 60, -2.6, -0.5); g.lineWidth = 6; g.strokeStyle = `rgba(232,226,210,${0.5 - k * 0.15})`; g.stroke(); }
}
/** the Principal's office at night: lamp, desk, key ring; o: p (principal visible), px */
function officeNight(g, o = {}) {
  night(); A.setSeed(67); rect(g, 0, 0, W, H, "#10171b"); rect(g, 0, 700, W, 380, "#0b1013");
  rect(g, 1500, 120, 340, 460, "#241a14", 6); for (let r = 0; r < 4; r++) for (let k = 0; k < 7; k++) rect(g, 1520 + k * 44, 140 + r * 110, 36, 90, ["#4a1a1e", "#1c2c4a", "#4a3e1c", "#26402a"][(r + k) % 4], 2);
  rect(g, 120, 150, 380, 330, "#0d1a2a", 6); line(g, [[310, 150], [310, 480]], 5); S.horror && o.fear && S.horror(g, 960, 700, 500);
  if (o.p !== false) person(g, o.px ?? 1000, 1240, 900, "principal", o.ppose ?? "stand", o.pexpr ?? "calm", o.popt ?? {});
  rect(g, 620, 760, 1150, 330, "#3a2418", 6); rect(g, 600, 740, 1190, 34, "#4a2e1e", 5);
  rect(g, 1400, 690, 30, 52, "#202228", 3); poly(g, [[1560, 740], [1640, 740], [1620, 660], [1580, 660]], "#2f5a4a"); glow(g, 1600, 700, 460, "rgba(255,210,140,0.4)");
  if (o.key) { rect(g, 900, 730, 120, 24, "#c9a23a", 3); ell(g, 880, 742, 22, 22, null, 6); }
}
export { classNight, classDay, corrDay, almirah, register, landline, officeNight, chalk, hand, bench };
