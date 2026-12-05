// @ts-nocheck
// Character sheet for "मेरे घर में कोई और रहता है" (Vasa ink cards): Amit, the thing wearing his face, the shadow figure, the hand, two policemen.
import { Pen, bodyFront, AMIT_PJ, AMIT_COPY, SHADOWMAN, COP1, COP2 } from "../../src/videos/gharmein/toon";
const cells = [
  { o: AMIT_PJ, f: { expr: "neutral", mode: "stand" }, t: "Amit — alone in the new house" },
  { o: AMIT_PJ, f: { expr: "nervous", mode: "stand" }, t: "Amit — uneasy" },
  { o: AMIT_PJ, f: { expr: "scared", mode: "stand", armsUp: 0.5 }, t: "Amit — jump scare" },
  { o: AMIT_PJ, f: { expr: "dazed", mode: "stand" }, t: "Amit — sleepwalking (CCTV)" },
  { o: AMIT_COPY, f: { expr: "hollow_smile", mode: "stand", headTilt: 0.16 }, t: "The other Amit — black eyes" },
  { o: SHADOWMAN, f: { expr: "hollow", mode: "stand" }, t: "The shadow figure", s: 1.12 },
  { hand: true, t: "The hand under the bed" },
  { o: COP1, f: { expr: "stern", mode: "stand" }, t: "Policeman 1 (Inspector)" },
  { o: COP2, f: { expr: "shock", mode: "stand" }, t: "Policeman 2 (Constable)" },
];
const W = 330, H = 520, COLS = 5, ROWS = 2, cv = document.createElement("canvas"); cv.width = COLS * W; cv.height = 80 + ROWS * (H + 50);
const g = cv.getContext("2d");
const bg = g.createLinearGradient(0, 0, 0, cv.height); bg.addColorStop(0, "#1a2036"); bg.addColorStop(1, "#0c0f1c"); g.fillStyle = bg; g.fillRect(0, 0, cv.width, cv.height);
g.fillStyle = "#e8e4f0"; g.font = "bold 36px sans-serif"; g.fillText("मेरे घर में कोई और रहता है — characters (Vasa ink-card style)", 24, 50);
cells.forEach((c, i) => {
  const x = (i % COLS) * W, y = 80 + Math.floor(i / COLS) * (H + 50);
  const gl = g.createRadialGradient(x + W / 2, y + H / 2, 20, x + W / 2, y + H / 2, 260); gl.addColorStop(0, "rgba(120,150,230,0.22)"); gl.addColorStop(1, "rgba(120,150,230,0)"); g.fillStyle = gl; g.fillRect(x, y, W, H);
  if (c.hand) { // the hand: a long rotten hand with knuckled fingers and black claws, drawn on the same ink style
    g.save(); g.translate(x + 20, y + 120); const dark = "#232b1e", sk = "#6c7a5c";
    const chain = (px, py, ang, lens, bends, w) => { let a = ang; const pts = [[px, py]]; lens.forEach((l, k) => { a += bends[k]; px += Math.cos(a) * l; py += Math.sin(a) * l; pts.push([px, py]); });
      for (const [col, ww] of [["#241726", w + 10], [sk, w]]) { g.beginPath(); pts.forEach(([a1, b1], k) => (k ? g.lineTo(a1, b1) : g.moveTo(a1, b1))); g.lineWidth = ww; g.strokeStyle = col; g.lineCap = "round"; g.lineJoin = "round"; g.stroke(); }
      pts.slice(1, -1).forEach(([a1, b1]) => { g.beginPath(); g.arc(a1, b1, w * 0.62, 0, 7); g.fillStyle = sk; g.fill(); g.lineWidth = 3; g.strokeStyle = "#241726"; g.stroke(); });
      const [ex, ey] = pts[pts.length - 1]; g.beginPath(); g.moveTo(ex, ey - w * 0.5); g.lineTo(ex + Math.cos(a) * 46, ey + Math.sin(a) * 46); g.lineTo(ex, ey + w * 0.5); g.fillStyle = "#07070a"; g.fill(); };
    g.beginPath(); g.moveTo(0, 140); g.lineTo(120, 120); g.lineTo(150, 100); g.lineTo(160, 190); g.lineTo(120, 180); g.lineTo(0, 190); g.closePath(); g.fillStyle = sk; g.fill(); g.lineWidth = 6; g.strokeStyle = "#241726"; g.stroke();
    chain(150, 110, 0.1, [70, 58, 46], [0, 0.3, 0.45], 14); chain(155, 135, 0.28, [78, 60, 48], [0, 0.25, 0.5], 14); chain(155, 160, 0.5, [70, 56, 44], [0, 0.28, 0.45], 13); chain(150, 182, 0.8, [56, 46, 38], [0, 0.3, 0.4], 12); chain(130, 100, -0.4, [52, 42, 34], [0, 0.3, 0.5], 12);
    g.restore();
  } else { g.save(); g.translate(x, y); const s = 0.5 * (c.s ?? 1); g.translate((W - 600 * s) / 2, H - 1000 * s + 20 * s); g.scale(s, s); bodyFront(new Pen(g), c.o, { light: -2.1, seed: 3 + i, blink: 0, ...c.f }); g.restore(); }
  g.fillStyle = "#d9d4e4"; g.font = "20px sans-serif"; g.fillText(c.t, x + 12, y + H + 28);
});
window.GCHARS = cv.toDataURL("image/png");
