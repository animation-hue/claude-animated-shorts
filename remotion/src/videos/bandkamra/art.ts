// @ts-nocheck
// Style explorations for "स्कूल का बंद कमरा": a semi-realistic cel-shaded cast + painted night backgrounds, drawn on canvas.
// STYLE "A" = painted horror (cool moonlight, cel shadows, fog, grain), "B" = shadow-puppet silhouettes, "C" = noir comic
// (3 tones + red accent). Each makes two 1920x1080 plates: the cast in the corridor, and the school at midnight.

const W = 1920, H = 1080;
let SIL = false; // style B: everything a silhouette except lights and eyes
const SILC = "#0b0910";
let seed = 7; const rnd = () => { seed = (seed * 16807) % 2147483647; return (seed - 1) / 2147483646; };
const mk = () => { const c = document.createElement("canvas"); c.width = W; c.height = H; return c; };
const shadeC = (hex, k) => { const n = parseInt(hex.slice(1), 16); const f = (v) => Math.max(0, Math.min(255, Math.round(v * k))).toString(16).padStart(2, "0"); return "#" + f(n >> 16 & 255) + f(n >> 8 & 255) + f(n & 255); };
const mixC = (a, b, t) => { const A = parseInt(a.slice(1), 16), B = parseInt(b.slice(1), 16); const f = (s) => Math.round((A >> s & 255) * (1 - t) + (B >> s & 255) * t).toString(16).padStart(2, "0"); return "#" + f(16) + f(8) + f(0); };

// ---------------- cel-shaded part: shadow colour, base shifted toward the light, ink outline, cold rim ----------------
let INKW = 3, LX = -1, LY = -0.8, RIM = "#7fb8d8", NIGHT = true;
function part(g, path, base, opt = {}) {
  const sh = opt.shade ?? shadeC(base, 0.62), off = opt.off ?? 10;
  if (SIL) { g.beginPath(); path(); g.fillStyle = opt.glow ?? SILC; g.fill(); return; }
  g.beginPath(); path(); g.fillStyle = sh; g.fill();
  g.save(); g.beginPath(); path(); g.clip();
  g.translate(LX * off, LY * off); g.beginPath(); path(); g.fillStyle = base; g.fill();
  g.restore();
  if (NIGHT && opt.rim !== false) { g.save(); g.beginPath(); path(); g.clip(); g.translate(-LX * off * 0.35, -LY * off * 0.35); g.beginPath(); path(); g.lineWidth = off * 0.5; g.strokeStyle = opt.rimC ?? RIM; g.globalAlpha = 0.5; g.stroke(); g.restore(); }
  if (opt.ink !== false) { g.beginPath(); path(); g.lineWidth = opt.lw ?? INKW; g.strokeStyle = "#140f18"; g.lineJoin = "round"; g.stroke(); }
}
const line = (g, pts, w, c = "#140f18") => { if (SIL) return; g.beginPath(); g.moveTo(...pts[0]); for (let i = 1; i < pts.length; i++) g.lineTo(...pts[i]); g.lineWidth = w; g.strokeStyle = c; g.lineCap = "round"; g.lineJoin = "round"; g.stroke(); };
const qline = (g, a, c, b, w, col = "#140f18") => { if (SIL) return; g.beginPath(); g.moveTo(...a); g.quadraticCurveTo(...c, ...b); g.lineWidth = w; g.strokeStyle = col; g.lineCap = "round"; g.stroke(); };
const ell = (g, x, y, rx, ry, fill, lw = 0, rot = 0) => { g.beginPath(); g.ellipse(x, y, rx, ry, rot, 0, 7); if (fill) { g.fillStyle = fill; g.fill(); } if (lw) { g.lineWidth = lw; g.strokeStyle = "#140f18"; g.stroke(); } };
function limb(g, a, b, w, base, sh) {
  const st = (c, ww, dx = 0, dy = 0) => { g.beginPath(); g.moveTo(a[0] + dx, a[1] + dy); g.lineTo(b[0] + dx, b[1] + dy); g.lineWidth = ww; g.strokeStyle = c; g.lineCap = "round"; g.stroke(); };
  if (SIL) { st(SILC, w + 2 * INKW); return; }
  st("#140f18", w + 2 * INKW); st(sh ?? shadeC(base, 0.62), w); st(base, w * 0.62, LX * w * 0.14, LY * w * 0.14);
  if (NIGHT) { g.save(); g.globalAlpha = 0.35; st(RIM, w * 0.18, -LX * w * 0.36, -LY * w * 0.36); g.restore(); }
}
const taperPath = (g, a, b, wa, wb) => { const dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy) || 1, nx = -dy / l, ny = dx / l;
  g.moveTo(a[0] + nx * wa, a[1] + ny * wa); g.lineTo(b[0] + nx * wb, b[1] + ny * wb); g.arc(b[0], b[1], wb, Math.atan2(ny, nx), Math.atan2(ny, nx) + Math.PI); g.lineTo(a[0] - nx * wa, a[1] - ny * wa); g.arc(a[0], a[1], wa, Math.atan2(-ny, -nx), Math.atan2(-ny, -nx) + Math.PI); };

// ---------------- people ----------------
// who: amit | principal | riya | ghost ; pose: stand | torch | diary ; expr: calm | fear | sad | stern | hollow | smile
function person(g, cx, feet, Hh, who, pose = "stand", expr = "calm", o = {}) {
  const kid = who === "riya" || who === "ghost" || who === "boy", ghost = who === "ghost", boy = who === "boy";
  const u = Hh / 100;
  const y = (f) => feet - f * Hh;
  const skin = ghost ? "#c9d4d2" : boy ? (o.skin ?? "#c98d66") : who === "riya" ? (o.skin ?? "#dca07a") : who === "principal" ? "#b98060" : who === "ramu" ? "#9c6847" : "#c98d66";
  const skinSh = ghost ? "#7d9194" : shadeC(skin, 0.7);
  const off = 2.2 * u;
  const P = kid ? { head: 0.235, sh: 0.755, hip: 0.46, knee: 0.24, shw: 10.5, waist: 8, hw: 9 } : { head: 0.172, sh: 0.8, hip: 0.49, knee: 0.27, shw: 11.2, waist: 8.8, hw: 9.2 };
  if (who === "principal") { P.waist = 10.5; P.hw = 10.2; P.shw = 11.8; }
  const headTop = y(1), chin = y(1 - P.head), hh = (chin - headTop) / 2, hy = headTop + hh, hwid = (kid ? 0.42 : 0.38) * (chin - headTop);
  const shY = y(P.sh), hipY = y(P.hip), kneeY = y(P.knee);
  // ghost glow behind
  if (ghost && !SIL) { const gr = g.createRadialGradient(cx, y(0.55), 5, cx, y(0.55), Hh * 0.75); gr.addColorStop(0, "rgba(140,200,220,0.35)"); gr.addColorStop(1, "rgba(140,200,220,0)"); g.fillStyle = gr; g.fillRect(cx - Hh, feet - 1.4 * Hh, 2 * Hh, 1.6 * Hh); }
  // ---- legs + shoes
  const pants = who === "amit" ? "#2f3440" : who === "principal" ? "#e6dfcc" : who === "ramu" ? "#d6cfb8" : ghost ? "#8f9aa0" : "#f2f0ea";
  for (const s of [-1, 1]) {
    const lift = o.step !== undefined ? Math.max(0, Math.sin(o.step * Math.PI * 2 + (s > 0 ? Math.PI : 0))) * 3.2 * u : 0;
    const hx = cx + s * 4.6 * u, ax = cx + s * 5.4 * u, ay = y(0.035) - lift;
    if (kid) { // socks + thin legs below the pinafore / shorts
      limb(g, [hx, y(0.3)], [ax, ay], (2.6 + 2.2) * u, ghost ? "#aab4b6" : "#f4f2ec");
      limb(g, [hx, y(0.3)], [ax, y(0.12)], (2.6 + 2.4) * u, skin);
    } else limb(g, [hx, hipY + 2 * u], [ax, ay], (4.6 + 3.0) * u, pants);
    part(g, () => { g.ellipse(ax + s * 2.2 * u, feet - 1.6 * u - lift, 5 * u, 2.4 * u, 0, 0, 7); }, who === "principal" ? "#6b4a30" : "#1c1a20", { off: off * 0.5 });
  }
  // ---- arms (behind torso for hanging arms)
  const sleeve = who === "amit" ? "#9cc0de" : who === "principal" ? "#ece6d4" : who === "ramu" ? "#c9c2ab" : ghost ? "#cdd4d8" : "#f6f5f0";
  const armHang = (s) => { const S = [cx + s * P.shw * u, shY + 2.5 * u], E = [cx + s * (P.shw + 1.5) * u, y(kid ? 0.56 : 0.6)], Wr = [cx + s * (P.shw + 0.5) * u, y(kid ? 0.42 : 0.45)];
    limb(g, S, E, (3.4 + 3.0) * u, sleeve);
    if (kid) limb(g, [S[0] + s * 0.5 * u, S[1] + 8 * u], Wr, (2.4 + 2.1) * u, skin);
    else { limb(g, E, Wr, (3.0 + 2.6) * u, who === "amit" ? sleeve : sleeve); }
    part(g, () => g.ellipse(Wr[0], Wr[1] + 2.6 * u, 2.4 * u, 3.2 * u, 0, 0, 7), skin, { off: off * 0.4, shade: skinSh });
    return Wr; };
  const front = [];
  armHang(-1);
  if (pose === "stand") armHang(1); else front.push(1);
  // ---- torso / clothes
  if (who === "principal" || who === "ramu") {
    part(g, () => { g.moveTo(cx - P.shw * u, shY); g.lineTo(cx + P.shw * u, shY); g.lineTo(cx + 12 * u, y(0.27)); g.lineTo(cx - 12 * u, y(0.27)); g.closePath(); }, who === "ramu" ? "#c9c2ab" : "#ece6d4", { off }); // kurta to the knees
    if (who === "principal") part(g, () => { g.moveTo(cx - P.shw * u, shY); g.quadraticCurveTo(cx, shY - 1.5 * u, cx + P.shw * u, shY); g.lineTo(cx + P.waist * u, y(0.42)); g.lineTo(cx - P.waist * u, y(0.42)); g.closePath(); }, "#5e4430", { off }); // nehru jacket
    if (who === "ramu" && !SIL) { part(g, () => { g.moveTo(cx - P.shw * u, shY - 1 * u); g.lineTo(cx - 2 * u, shY - 1 * u); g.lineTo(cx + 9 * u, y(0.5)); g.lineTo(cx + 3 * u, y(0.5)); g.closePath(); }, "#a8323a", { off: 1, lw: 1.6 }); for (let k = 0; k < 6; k++) line(g, [[cx - P.shw * u + k * 2.2 * u, shY], [cx + 1 * u + k * 1.6 * u, y(0.5)]], 0.6 * u, "#e8dcc0"); }
    if (who === "principal" && !SIL) { for (let k = 0; k < 4; k++) ell(g, cx + 1 * u, shY + (4 + 7 * k) * u, 0.9 * u, 0.9 * u, "#d9b56a"); line(g, [[cx, shY + 1 * u], [cx, y(0.42)]], 1.2 * u, "#2a1e16"); }
  } else if (kid) {
    part(g, () => { g.moveTo(cx - P.shw * u, shY); g.lineTo(cx + P.shw * u, shY); g.lineTo(cx + P.waist * u, y(0.52)); g.lineTo(cx - P.waist * u, y(0.52)); g.closePath(); }, sleeve, { off });  // shirt
    if (boy) part(g, () => { g.moveTo(cx - P.waist * u, y(0.52)); g.lineTo(cx + P.waist * u, y(0.52)); g.lineTo(cx + 9.5 * u, y(0.33)); g.lineTo(cx + 1 * u, y(0.33)); g.lineTo(cx, y(0.4)); g.lineTo(cx - 1 * u, y(0.33)); g.lineTo(cx - 9.5 * u, y(0.33)); g.closePath(); }, "#273260", { off }); // navy shorts
    else part(g, () => { g.moveTo(cx - 6.5 * u, y(0.68)); g.lineTo(cx + 6.5 * u, y(0.68)); g.lineTo(cx + 12 * u, y(0.29)); g.quadraticCurveTo(cx, y(0.27), cx - 12 * u, y(0.29)); g.closePath(); }, ghost ? "#3a4258" : "#273260", { off }); // pinafore
    if (!SIL) { if (!boy) for (const s of [-1, 1]) line(g, [[cx + s * 5.5 * u, y(0.68)], [cx + s * 7.5 * u, shY + 1 * u]], 2.2 * u, ghost ? "#3a4258" : "#273260");
      if (!o.back) part(g, () => { g.moveTo(cx - 1.4 * u, shY + 1 * u); g.lineTo(cx + 1.4 * u, shY + 1 * u); g.lineTo(cx + 2.4 * u, y(0.62)); g.lineTo(cx, y(0.6)); g.lineTo(cx - 2.4 * u, y(0.62)); g.closePath(); }, ghost ? "#6a3d45" : "#c8202a", { off: off * 0.4, lw: 1.5 });
      if (ghost) for (let k = 0; k < 6; k++) ell(g, cx - 8 * u + rnd() * 16 * u, y(0.3 + rnd() * 0.3), (1 + rnd() * 2) * u, (2 + rnd() * 3) * u, "rgba(40,50,50,0.35)"); }
  } else {
    part(g, () => { g.moveTo(cx - P.shw * u, shY); g.quadraticCurveTo(cx, shY - 2 * u, cx + P.shw * u, shY); g.lineTo(cx + P.waist * u, hipY + 1 * u); g.lineTo(cx - P.waist * u, hipY + 1 * u); g.closePath(); }, "#9cc0de", { off });
    if (!SIL) { line(g, [[cx, shY + 2 * u], [cx, hipY]], 1.2 * u, "#5d7f9c"); for (let k = 0; k < 4; k++) ell(g, cx + 0.8 * u, shY + (5 + 7 * k) * u, 0.7 * u, 0.7 * u, "#eef4fa", 0.6);
      part(g, () => { g.rect(cx + 3 * u, shY + 6 * u, 5 * u, 5 * u); }, "#8fb4d4", { off: 1, lw: 1.2, rim: false });
      part(g, () => { g.rect(cx - P.waist * u, hipY - 1.5 * u, 2 * P.waist * u, 2.6 * u); }, "#1c1a20", { off: 1, lw: 1 }); }
  }
  // collar + neck
  part(g, () => { g.rect(cx - 2.4 * u, chin - 1 * u, 4.8 * u, shY - chin + 2 * u); }, skin, { off: off * 0.5, shade: skinSh });
  if (!SIL && !kid && who === "amit") for (const s of [-1, 1]) part(g, () => { g.moveTo(cx, shY + 3.5 * u); g.lineTo(cx + s * 5 * u, shY - 1.5 * u); g.lineTo(cx + s * 1.5 * u, shY - 2 * u); g.closePath(); }, "#b4d2ea", { off: 1, lw: 1.4, rim: false });
  if (!SIL && kid && !o.back) for (const s of [-1, 1]) part(g, () => { g.moveTo(cx, shY + 2.5 * u); g.lineTo(cx + s * 4.5 * u, shY - 1 * u); g.lineTo(cx + s * 1 * u, shY - 1.5 * u); g.closePath(); }, sleeve, { off: 1, lw: 1.2, rim: false });
  // ---- front arm with the torch / diary
  let torchTip = null;
  for (const s of front) {
    const S = [cx + s * P.shw * u, shY + 2.5 * u];
    if (pose === "torch") {
      const E = [cx + s * (P.shw + 4) * u, shY + 12 * u], Wr = [cx + s * (P.shw - 2) * u, shY + 10 * u];
      limb(g, S, E, (3.4 + 3.0) * u, sleeve); limb(g, E, Wr, (3.0 + 2.6) * u, sleeve);
      // torch body pointing up-left
      const a = -2.55, L = 9 * u, tip = [Wr[0] + Math.cos(a) * L, Wr[1] + Math.sin(a) * L];
      limb(g, [Wr[0] - Math.cos(a) * 2 * u, Wr[1] - Math.sin(a) * 2 * u], tip, (1.6 + 2.2) * u, "#3a3d47");
      part(g, () => g.ellipse(Wr[0], Wr[1], 2.6 * u, 2.6 * u, 0, 0, 7), skin, { off: 1, shade: skinSh });
      torchTip = [tip, a];
    } else if (pose === "diary") {
      const E = [cx + s * (P.shw + 2) * u, y(0.6)], Wr = [cx + s * 3 * u, y(0.6)];
      limb(g, S, E, (3.4 + 3.0) * u, sleeve); limb(g, E, Wr, (3.0 + 2.6) * u, sleeve);
      part(g, () => { g.rect(Wr[0] - 7 * u, Wr[1] - 9 * u, 11 * u, 14 * u); }, "#7a262c", { off: 2 });
      if (!SIL) part(g, () => { g.rect(Wr[0] - 5 * u, Wr[1] - 6 * u, 6 * u, 3.5 * u); }, "#e2d4b6", { off: 0.5, lw: 1, rim: false });
      part(g, () => g.ellipse(Wr[0], Wr[1] + 1 * u, 2.4 * u, 3 * u, 0, 0, 7), skin, { off: 1, shade: skinSh });
    }
  }
  // ---- head: ears, plaits behind, the face shape, hair, features
  g.save(); if (o.hsx !== undefined) { g.translate(cx, hy); g.scale(Math.max(0.02, o.hsx), 1); g.translate(-cx, -hy); }
  const hair = who === "principal" ? "#bdbac2" : who === "ramu" ? "#e8e6ea" : ghost ? "#07060a" : "#16121a";
  if (kid && !boy) for (const s of [-1, 1]) { // plaits
    const px = cx + s * hwid * 0.98;
    for (let k = 0; k < 5; k++) part(g, () => g.ellipse(px + s * 0.6 * k * u, hy + (2 + k * 3.6) * u, 2.3 * u, 2.6 * u, 0, 0, 7), hair, { off: 1, lw: 1.6, rim: !ghost });
    if (!SIL || true) part(g, () => { const by = hy + 20 * u; g.moveTo(px, by); g.lineTo(px - 3.5 * u, by - 2.4 * u); g.lineTo(px - 3.5 * u, by + 2.4 * u); g.closePath(); g.moveTo(px, by); g.lineTo(px + 3.5 * u, by - 2.4 * u); g.lineTo(px + 3.5 * u, by + 2.4 * u); g.closePath(); }, ghost ? "#6a3d45" : "#d42f3a", { off: 1, lw: 1.4, glow: SIL ? (ghost ? "#5a2a30" : "#b8202a") : undefined });
  }
  if (o.back) { // long black hair falling down her back, over the shoulders
    part(g, () => { g.moveTo(cx - hwid * 1.05, hy); g.quadraticCurveTo(cx - hwid * 1.25, y(0.62), cx - hwid * 0.9, y(0.5)); g.lineTo(cx + hwid * 0.9, y(0.5)); g.quadraticCurveTo(cx + hwid * 1.25, y(0.62), cx + hwid * 1.05, hy); g.closePath(); }, hair, { off: 2, rimC: "#3a4a58" });
    for (let k = -3; k <= 3; k++) line(g, [[cx + k * 0.25 * hwid, hy + 0.5 * hh], [cx + k * 0.3 * hwid, y(0.52)]], 0.4 * hwid / 10, "#1c2028");
    if (!o.turn) { part(g, () => g.ellipse(cx, hy, hwid * 1.06, hh * 1.08, 0, 0, 7), hair, { off: 2, rimC: "#3a4a58" }); g.restore(); return null; }
  }
  for (const s of [-1, 1]) part(g, () => g.ellipse(cx + s * hwid * 1.0, hy + 0.08 * hh, 0.16 * hwid, 0.27 * hh, 0, 0, 7), skin, { off: 1, shade: skinSh, lw: 2 });
  const headPath = () => { g.moveTo(cx, headTop); g.bezierCurveTo(cx + hwid * 0.95, headTop, cx + hwid * 1.05, hy - 0.4 * hh, cx + hwid * 0.98, hy + 0.2 * hh);
    g.bezierCurveTo(cx + hwid * 0.9, hy + 0.7 * hh, cx + hwid * 0.45, chin, cx, chin); g.bezierCurveTo(cx - hwid * 0.45, chin, cx - hwid * 0.9, hy + 0.7 * hh, cx - hwid * 0.98, hy + 0.2 * hh);
    g.bezierCurveTo(cx - hwid * 1.05, hy - 0.4 * hh, cx - hwid * 0.95, headTop, cx, headTop); };
  part(g, headPath, skin, { off: off * 0.9, shade: skinSh, lw: INKW });
  // hair
  if (who === "principal" || who === "ramu") {
    if (!SIL) { for (const s of [-1, 1]) part(g, () => { g.moveTo(cx + s * hwid * 1.02, hy - 0.1 * hh); g.quadraticCurveTo(cx + s * hwid * 1.15, hy - 0.6 * hh, cx + s * hwid * 0.7, hy - 0.75 * hh); g.quadraticCurveTo(cx + s * hwid * 0.85, hy - 0.3 * hh, cx + s * hwid * 0.92, hy + 0.15 * hh); g.closePath(); }, hair, { off: 1, lw: 1.6 });
      ell(g, cx - 0.3 * hwid, headTop + 0.25 * hh, 0.22 * hwid, 0.08 * hh, "rgba(255,255,255,0.28)", 0, -0.3);
      for (const k of [0, 1, 2]) qline(g, [cx - 0.4 * hwid, hy - (0.55 - 0.1 * k) * hh], [cx, hy - (0.6 - 0.1 * k) * hh], [cx + 0.4 * hwid, hy - (0.55 - 0.1 * k) * hh], 0.4 * hwid / 10, shadeC(skin, 0.75)); }
  } else {
    const fr = ghost ? 0.15 : boy ? -0.3 : kid ? -0.15 : -0.3; // how low the hair comes on the forehead
    part(g, () => { g.moveTo(cx - hwid * 1.0, hy + 0.15 * hh); g.bezierCurveTo(cx - hwid * 1.25, headTop - 0.42 * hh, cx + hwid * 1.25, headTop - 0.46 * hh, cx + hwid * 1.04, hy + 0.1 * hh);
      g.quadraticCurveTo(cx + hwid * 0.9, hy + fr * hh - 0.25 * hh, cx + hwid * 0.6, hy + (fr - 0.2) * hh); g.quadraticCurveTo(cx + hwid * 0.1, hy + (fr - 0.05) * hh, cx - hwid * 0.25, hy + (fr - 0.35) * hh);
      g.quadraticCurveTo(cx - hwid * 0.7, hy + (fr - 0.1) * hh, cx - hwid * 0.92, hy + 0.15 * hh); g.closePath(); }, hair, { off: 2, lw: INKW, rimC: ghost ? "#3a4a58" : RIM });
    if (!SIL && !ghost) qline(g, [cx - 0.2 * hwid, headTop + 0.2 * hh], [cx + 0.3 * hwid, headTop + 0.1 * hh], [cx + 0.7 * hwid, headTop + 0.4 * hh], 0.5 * hwid / 10, mixC(hair, "#8aa8c8", 0.35));
  }
  // ---- face
  const fu = hwid / 10, eyeY = hy + 0.08 * hh, ex = 0.4 * hwid, ew = kid ? 0.3 * hwid : 0.27 * hwid, eh = kid ? 0.19 * hh : 0.15 * hh;
  const browLift = { calm: 0, fear: -0.12, sad: -0.05, stern: 0.05, hollow: 0, smile: -0.02 }[expr] ?? 0;
  for (const s of [-1, 1]) {
    const x = cx + s * ex;
    if (ghost) { // black eyes, a cold point of light, dark rings
      if (!SIL) ell(g, x, eyeY + 0.03 * hh, ew * 1.35, eh * 1.7, "rgba(40,50,60,0.45)");
      if (expr === "laugh") { g.beginPath(); g.moveTo(x - ew * 1.1, eyeY + 0.2 * eh); g.quadraticCurveTo(x, eyeY - eh * 1.4, x + ew * 1.1, eyeY + 0.2 * eh); g.quadraticCurveTo(x, eyeY - eh * 0.3, x - ew * 1.1, eyeY + 0.2 * eh); g.fillStyle = "#050407"; g.fill(); }
      else ell(g, x, eyeY, ew * 1.05, eh * (expr === "smile" ? 0.75 : 1.15), SIL ? "#cfe8ff" : "#050407");
      ell(g, x + 0.2 * ew, eyeY - 0.1 * eh, 0.18 * ew, 0.18 * ew, "#bfe4ff");
    } else if (SIL) { ell(g, x, eyeY, ew * 0.55, eh * 0.6, "#f2e8c8"); }
    else if (o.blink) { qline(g, [x - ew, eyeY], [x, eyeY + eh * 0.55], [x + ew, eyeY], 0.7 * fu); }
    else {
      const open = expr === "fear" ? 1.6 : expr === "stern" ? 0.75 : 1;
      g.beginPath(); g.moveTo(x - ew, eyeY); g.quadraticCurveTo(x, eyeY - eh * 1.3 * open, x + ew, eyeY); g.quadraticCurveTo(x, eyeY + eh * 0.9 * open, x - ew, eyeY); g.fillStyle = "#f4f1ea"; g.fill();
      g.save(); g.clip(); ell(g, x + s * 0.05 * ew, eyeY, (expr === "fear" ? 0.3 : 0.42) * ew, (expr === "fear" ? 0.3 : 0.42) * ew * 1.1, who === "riya" ? "#3a2418" : "#2a1c14"); ell(g, x, eyeY, 0.16 * ew, 0.16 * ew, "#050405"); ell(g, x - 0.12 * ew, eyeY - 0.14 * ew, 0.08 * ew, 0.08 * ew, "#ffffff"); g.restore();
      qline(g, [x - ew * 1.05, eyeY + 0.05 * eh], [x, eyeY - eh * 1.45 * open], [x + ew * 1.05, eyeY], 0.76 * fu);
      if (expr === "sad" || expr === "fear") qline(g, [x - ew * 0.8, eyeY + eh * 1.3], [x, eyeY + eh * 1.6], [x + ew * 0.8, eyeY + eh * 1.3], 0.29 * fu, shadeC(skin, 0.7));
    }
    // brows
    if (!SIL) { const by = eyeY - (kid ? 0.32 : 0.28) * hh + browLift * hh, inner = expr === "sad" || expr === "fear" ? -0.06 * hh : expr === "stern" ? 0.07 * hh : 0;
      line(g, [[x - s * 0.55 * ew, by + inner], [x + s * 0.8 * ew, by]], (who === "principal" ? 0.3 : 0.36) * fu, who === "principal" ? "#d8d4dc" : ghost ? "#2a2a30" : "#16121a"); }
  }
  if (!SIL) {
    // nose
    qline(g, [cx + 0.04 * hwid, eyeY + 0.12 * hh], [cx + 0.14 * hwid, hy + 0.42 * hh], [cx - 0.02 * hwid, hy + 0.47 * hh], 0.55 * fu, shadeC(skin, 0.55));
    // mouth
    const my = hy + (kid ? 0.66 : 0.68) * hh, mw = (kid ? 0.22 : 0.26) * hwid;
    if ((o.talk ?? 0) > 0.3 && expr !== "laugh") { part(g, () => g.ellipse(cx, my + 0.03 * hh, mw * (0.45 + 0.35 * o.talk), (0.05 + 0.11 * o.talk) * hh, 0, 0, 7), "#3a1418", { off: 0.5, lw: 1.4, rim: false }); }
    else if (expr === "fear") { part(g, () => g.ellipse(cx, my + 0.02 * hh, mw * 0.55, 0.1 * hh, 0, 0, 7), "#3a1418", { off: 0.5, lw: 1.4, rim: false }); }
    else if (expr === "laugh") { // the creepy laugh: a wide dark crescent mouth, small grey teeth
      const mw2 = mw * 2.3; g.beginPath(); g.moveTo(cx - mw2, my - 0.1 * hh); g.quadraticCurveTo(cx, my + (0.3 + 0.35 * (o.talk ?? 1)) * hh, cx + mw2, my - 0.1 * hh); g.quadraticCurveTo(cx, my + 0.05 * hh, cx - mw2, my - 0.1 * hh); g.fillStyle = "#120608"; g.fill(); g.lineWidth = 0.5 * fu; g.strokeStyle = "#140f18"; g.stroke();
      for (let k = 0; k < 9; k++) { const t = (k + 0.5) / 9, tx = cx - mw2 * 0.85 + t * mw2 * 1.7, ty = my - 0.06 * hh + 0.12 * hh * Math.sin(Math.PI * t); g.beginPath(); g.moveTo(tx - 0.07 * mw2, ty); g.lineTo(tx + 0.07 * mw2, ty); g.lineTo(tx, ty + 0.1 * hh); g.closePath(); g.fillStyle = "#c9c4b8"; g.fill(); }
      for (const sd of [-1, 1]) qline(g, [cx + sd * mw2 * 1.05, my - 0.25 * hh], [cx + sd * mw2 * 1.15, my - 0.05 * hh], [cx + sd * mw2 * 0.95, my + 0.08 * hh], 0.3 * fu, "#5a6a6e"); }
    else if (expr === "smile") qline(g, [cx - mw, my - 0.02 * hh], [cx, my + (ghost ? 0.05 : 0.1) * hh], [cx + mw, my - 0.02 * hh], 0.63 * fu, ghost ? "#2a2028" : "#5a1e28");
    else if (expr === "sad" || expr === "stern") qline(g, [cx - mw, my + 0.04 * hh], [cx, my - 0.04 * hh], [cx + mw, my + 0.04 * hh], 0.63 * fu, "#5a1e28");
    else qline(g, [cx - mw, my], [cx, my + 0.02 * hh], [cx + mw, my], 0.59 * fu, ghost ? "#2a2028" : "#6a2a30");
    if (who === "principal" || who === "ramu") part(g, () => { g.moveTo(cx - 0.42 * hwid, my - 0.04 * hh); g.quadraticCurveTo(cx - 0.2 * hwid, my - 0.22 * hh, cx, my - 0.15 * hh); g.quadraticCurveTo(cx + 0.2 * hwid, my - 0.22 * hh, cx + 0.42 * hwid, my - 0.04 * hh); g.quadraticCurveTo(cx, my - 0.08 * hh, cx - 0.42 * hwid, my - 0.04 * hh); }, "#d8d4dc", { off: 1, lw: 1.4, rim: false });
    // glasses
    if (who === "amit" || who === "principal") { for (const s of [-1, 1]) { g.beginPath(); g.roundRect(cx + s * ex - ew * 1.45, eyeY - eh * 1.7, ew * 2.9, eh * 3.1, 1.26 * fu); g.lineWidth = 0.55 * fu; g.strokeStyle = who === "principal" ? "#5a4a3a" : "#24242c"; g.stroke();
        g.beginPath(); g.moveTo(cx + s * ex - ew, eyeY - eh * 1.2); g.lineTo(cx + s * ex - ew * 0.4, eyeY - eh * 0.4); g.lineWidth = 0.34 * fu; g.strokeStyle = "rgba(255,255,255,0.45)"; g.stroke(); }
      line(g, [[cx - ex + ew * 1.45, eyeY - eh * 0.6], [cx + ex - ew * 1.45, eyeY - eh * 0.6]], 0.50 * fu, "#24242c"); }
    if (who === "principal" || who === "ramu") for (const k of [0, 1]) qline(g, [cx + (0.55 + 0.1 * k) * hwid, eyeY + 0.05 * hh], [cx + (0.7 + 0.1 * k) * hwid, eyeY], [cx + (0.75 + 0.1 * k) * hwid, eyeY - 0.08 * hh], 0.29 * fu, shadeC(skin, 0.7));
    if (expr === "fear") for (const s of [-1, 1]) { g.beginPath(); g.moveTo(cx + s * 0.85 * hwid, hy - 0.5 * hh); g.quadraticCurveTo(cx + s * 0.92 * hwid, hy - 0.35 * hh, cx + s * 0.86 * hwid, hy - 0.28 * hh); g.quadraticCurveTo(cx + s * 0.8 * hwid, hy - 0.35 * hh, cx + s * 0.85 * hwid, hy - 0.5 * hh); g.fillStyle = "#a9d8f2"; g.fill(); }
  }
  // ghost: hair strands hanging over the face
  if (ghost) for (const [dx, len, w] of [[-0.85, 1.5, 1.6], [-0.68, 1.75, 1.8], [-0.52, 1.95, 2.0], [-0.36, 1.6, 1.6], [-0.2, 1.3, 1.4], [0.05, 0.85, 1.1], [0.32, 1.4, 1.5], [0.5, 1.7, 1.8], [0.68, 1.55, 1.6], [0.84, 1.35, 1.4]]) {
    if (o.clear && Math.abs(dx) < 0.6) continue;
    g.beginPath(); g.moveTo(cx + dx * hwid * 0.9, headTop + 0.15 * hh); g.quadraticCurveTo(cx + (dx + 0.08) * hwid, hy + len * 0.3 * hh, cx + (dx - 0.04) * hwid, headTop + len * hh * 1.1);
    g.lineWidth = w * hwid / 16; g.strokeStyle = SIL ? SILC : "#07060a"; g.lineCap = "round"; g.stroke(); }
  g.restore();
  return torchTip;
}
function beam(g, tip, a, len, spread, col = "255,236,180", alpha = 0.32) {
  const [x, y] = tip, g2 = g.createRadialGradient(x, y, 4, x, y, len);
  g2.addColorStop(0, `rgba(${col},${alpha})`); g2.addColorStop(1, `rgba(${col},0)`);
  g.save(); g.globalCompositeOperation = "lighter"; g.beginPath(); g.moveTo(x, y); g.arc(x, y, len, a - spread, a + spread); g.closePath(); g.fillStyle = g2; g.fill(); g.restore();
}

// ---------------- backgrounds ----------------
function sky(g, top, bot) { const gr = g.createLinearGradient(0, 0, 0, H * 0.75); gr.addColorStop(0, top); gr.addColorStop(1, bot); g.fillStyle = gr; g.fillRect(0, 0, W, H); }
function stars(g, n, a) { for (let i = 0; i < n; i++) { g.fillStyle = `rgba(230,240,255,${(a * (0.3 + 0.7 * rnd())).toFixed(2)})`; g.fillRect(rnd() * W, rnd() * H * 0.55, 1.6, 1.6); } }
function moon(g, x, y, r, col, halo) {
  const gr = g.createRadialGradient(x, y, r * 0.8, x, y, r * 5); gr.addColorStop(0, halo); gr.addColorStop(1, "rgba(0,0,0,0)"); g.fillStyle = gr; g.fillRect(x - r * 5, y - r * 5, r * 10, r * 10);
  ell(g, x, y, r, r, col); if (!SIL) for (const [dx, dy, rr] of [[-0.3, -0.2, 0.18], [0.25, 0.15, 0.12], [-0.05, 0.35, 0.1], [0.35, -0.3, 0.08]]) ell(g, x + dx * r, y + dy * r, rr * r, rr * r, "rgba(120,130,150,0.18)");
}
function cloud(g, x, y, w, col, a) { g.save(); g.globalAlpha = a; for (let i = 0; i < 7; i++) ell(g, x + (i - 3) * w * 0.14 + rnd() * 20, y + Math.sin(i * 1.7) * w * 0.03, w * (0.12 + 0.05 * rnd()), w * 0.06, col); g.restore(); }
function tree(g, x, y, h, col, lean = 0.15, depth = 7) {
  const br = (x0, y0, len, ang, w, d) => { const x1 = x0 + Math.cos(ang) * len, y1 = y0 + Math.sin(ang) * len;
    g.beginPath(); g.moveTo(x0, y0); g.quadraticCurveTo((x0 + x1) / 2 + 8 * Math.sin(d), (y0 + y1) / 2, x1, y1); g.lineWidth = w; g.strokeStyle = col; g.lineCap = "round"; g.stroke();
    if (d <= 0) { if (rnd() < 0.7) ell(g, x1, y1, len * 0.9, len * 0.6, col); return; }
    br(x1, y1, len * (0.68 + 0.12 * rnd()), ang - 0.35 - 0.3 * rnd() + lean * 0.3, w * 0.66, d - 1); br(x1, y1, len * (0.62 + 0.12 * rnd()), ang + 0.3 + 0.35 * rnd() + lean * 0.3, w * 0.62, d - 1);
    if (rnd() < 0.3) br(x1, y1, len * 0.5, ang + lean, w * 0.5, d - 2); };
  br(x, y, h * 0.3, -Math.PI / 2 + lean, h * 0.07, depth);
}
function grain(g, amt) { const id = g.getImageData(0, 0, g.canvas.width, g.canvas.height), d = id.data; for (let i = 0; i < d.length; i += 4) { const n = (rnd() - 0.5) * amt; d[i] += n; d[i + 1] += n; d[i + 2] += n; } g.putImageData(id, 0, 0); }
function vignette(g, k = 0.75) { const gr = g.createRadialGradient(W / 2, H / 2, H * 0.35, W / 2, H / 2, H * 1.05); gr.addColorStop(0, "rgba(0,0,0,0)"); gr.addColorStop(1, `rgba(0,0,0,${k})`); g.fillStyle = gr; g.fillRect(0, 0, W, H); }
function fog(g, y, h, a, col = "200,220,230") { const gr = g.createLinearGradient(0, y - h, 0, y + h); gr.addColorStop(0, `rgba(${col},0)`); gr.addColorStop(0.5, `rgba(${col},${a})`); gr.addColorStop(1, `rgba(${col},0)`); g.fillStyle = gr; g.fillRect(0, y - h, W, 2 * h); }

const PAL = { A: { skyT: "#081321", skyB: "#21404e", wall: "#59666a", wallD: "#3a4549", win: "#0d1418", ground: "#1a2226", tree: "#060a0d", road: "#14191c" },
  B: { skyT: "#2a0e2e", skyB: "#d8582e", wall: SILC, wallD: SILC, win: SILC, ground: SILC, tree: SILC, road: SILC } };
function school(g, P, litWin = true) {
  const x0 = 470, x1 = 1450, gy = 860, fh = 185, top = gy - 2 * fh;
  // building
  g.fillStyle = P.wall; g.fillRect(x0, top, x1 - x0, 2 * fh);
  if (!SIL) { for (let i = 0; i < 26; i++) { const x = x0 + rnd() * (x1 - x0), w = 6 + rnd() * 26; const gr = g.createLinearGradient(0, top, 0, top + 80 + rnd() * 200); gr.addColorStop(0, "rgba(20,30,30,0.45)"); gr.addColorStop(1, "rgba(20,30,30,0)"); g.fillStyle = gr; g.fillRect(x, top, w, 300); }
    g.fillStyle = P.wallD; g.fillRect(x0, top + fh - 8, x1 - x0, 14); g.fillRect(x0 - 12, top - 26, x1 - x0 + 24, 30);
    for (let k = 0; k < 5; k++) { g.beginPath(); let x = x0 + 80 + rnd() * 800, y = top + 40 + rnd() * 250; g.moveTo(x, y); for (let j = 0; j < 5; j++) { x += 6 + rnd() * 14; y += (rnd() - 0.4) * 20; g.lineTo(x, y); } g.lineWidth = 1.5; g.strokeStyle = "rgba(15,20,20,0.6)"; g.stroke(); } }
  // water tank on the roof
  g.fillStyle = P.wallD; g.fillRect(1260, top - 95, 110, 70); g.fillRect(1280, top - 30, 8, 10); g.fillRect(1342, top - 30, 8, 10);
  // porch + pediment + blank sign
  g.fillStyle = P.wallD; g.beginPath(); g.moveTo(860, top + 10); g.lineTo(960, top - 60); g.lineTo(1060, top + 10); g.closePath(); g.fill();
  g.fillRect(870, top + 10, 180, 2 * fh - 10);
  if (!SIL) { g.fillStyle = "#2a3236"; g.fillRect(900, top + 30, 120, 34); g.fillStyle = "#10161a"; g.fillRect(905, gy - 150, 110, 150); }
  // windows
  const lit = [1230, top + 35];
  for (let r = 0; r < 2; r++) for (let k = 0; k < 8; k++) {
    let x = x0 + 40 + k * 118; if (x > 820 && x < 1060) continue; const y = top + 35 + r * fh;
    const isLit = litWin && r === 0 && Math.abs(x - lit[0]) < 60;
    if (isLit) { lit[0] = x; const gr = g.createLinearGradient(0, y, 0, y + 110); gr.addColorStop(0, SIL ? "#ffd27a" : "#f7c36a"); gr.addColorStop(1, SIL ? "#ff9a3a" : "#d9822e"); g.fillStyle = gr; }
    else g.fillStyle = P.win;
    g.fillRect(x, y, 74, 110);
    if (isLit) { // a small girl's silhouette with plaits in the lit window
      g.fillStyle = "#1a0e10"; ell(g, x + 37, y + 52, 11, 12, "#1a0e10"); g.fillRect(x + 26, y + 64, 22, 46); ell(g, x + 25, y + 66, 3.5, 8, "#1a0e10"); ell(g, x + 49, y + 66, 3.5, 8, "#1a0e10");
      const gl = g.createRadialGradient(x + 37, y + 55, 10, x + 37, y + 55, 260); gl.addColorStop(0, "rgba(255,190,100,0.35)"); gl.addColorStop(1, "rgba(255,190,100,0)"); g.save(); g.globalCompositeOperation = "lighter"; g.fillStyle = gl; g.fillRect(x - 260, y - 200, 600, 520); g.restore(); }
    if (!SIL) { g.strokeStyle = "#20282c"; g.lineWidth = 4; g.strokeRect(x, y, 74, 110); for (let b = 1; b < 4; b++) { g.beginPath(); g.moveTo(x + b * 18.5, y); g.lineTo(x + b * 18.5, y + 110); g.lineWidth = 2; g.stroke(); } }
  }
  // boundary wall + iron gate
  g.fillStyle = SIL ? SILC : "#454e52"; g.fillRect(0, gy - 40, 820, 70); g.fillRect(1100, gy - 40, W - 1100, 70);
  g.strokeStyle = SIL ? SILC : "#11161a"; g.lineWidth = 5; for (let x = 830; x < 1095; x += 22) { g.beginPath(); g.moveTo(x, gy + 30); g.lineTo(x, gy - 90); g.stroke(); } g.beginPath(); g.moveTo(820, gy - 60); g.lineTo(1100, gy - 60); g.stroke();
  // ground + road
  g.fillStyle = P.ground; g.fillRect(0, gy + 30, W, H - gy);
  g.fillStyle = P.road; g.beginPath(); g.moveTo(870, gy + 30); g.lineTo(1050, gy + 30); g.lineTo(1500, H); g.lineTo(420, H); g.closePath(); g.fill();
  return lit;
}
function streetlamp(g, x, gy) {
  g.fillStyle = SIL ? SILC : "#151a1e"; g.fillRect(x, gy - 420, 10, 450); g.fillRect(x, gy - 420, 70, 8);
  ell(g, x + 70, gy - 408, 16, 8, SIL ? "#ffd27a" : "#e8d9a0");
  const gr = g.createRadialGradient(x + 70, gy - 400, 5, x + 70, gy - 200, 360); gr.addColorStop(0, "rgba(230,215,160,0.32)"); gr.addColorStop(1, "rgba(230,215,160,0)");
  g.save(); g.globalCompositeOperation = "lighter"; g.beginPath(); g.moveTo(x + 58, gy - 400); g.lineTo(x - 120, gy + 40); g.lineTo(x + 260, gy + 40); g.lineTo(x + 82, gy - 400); g.closePath(); g.fillStyle = gr; g.fill(); g.restore();
}

function sceneSchool(style) {
  const c = mk(), g = c.getContext("2d"); seed = 11; SIL = style === "B";
  const P = PAL[style === "B" ? "B" : "A"];
  sky(g, P.skyT, P.skyB); if (!SIL) stars(g, 260, 0.7);
  moon(g, 1530, 200, SIL ? 120 : 82, SIL ? "#f6e6c4" : "#e6ecf0", SIL ? "rgba(255,220,170,0.35)" : "rgba(170,210,235,0.28)");
  if (!SIL) for (let i = 0; i < 5; i++) cloud(g, 200 + i * 380, 150 + 60 * (i % 2), 520, "#0e1a26", 0.75);
  // far tree line
  g.fillStyle = SIL ? "#1a0a1c" : "#0c171c"; g.beginPath(); g.moveTo(0, 760); for (let x = 0; x <= W; x += 40) g.lineTo(x, 700 - 40 * Math.abs(Math.sin(x * 0.013)) - 25 * rnd()); g.lineTo(W, 900); g.lineTo(0, 900); g.fill();
  const lit = school(g, P);
  tree(g, 150, 900, 900, P.tree, 0.28, 8); tree(g, 1810, 920, 860, P.tree, -0.3, 8);
  streetlamp(g, 330, 890);
  fog(g, 880, 70, SIL ? 0 : 0.28); fog(g, 980, 90, SIL ? 0 : 0.18);
  // Amit in the foreground, torch up at the lit window
  NIGHT = !SIL; LX = -1; LY = -0.7;
  const tip = person(g, 1560, 1060, 420, "amit", "torch", "fear");
  if (tip) beam(g, tip[0], Math.atan2(lit[1] + 55 - tip[0][1], lit[0] + 37 - tip[0][0]), 760, 0.09, SIL ? "255,220,150" : "255,236,180", SIL ? 0.5 : 0.34);
  if (!SIL) { grain(g, 18); vignette(g, 0.8); }
  return c;
}
function corridor(g, style) {
  SIL = style === "B";
  const vx = W / 2, vy = 470;
  if (SIL) { sky(g, "#2a0e2e", "#c4502c"); }
  else { g.fillStyle = "#1a2024"; g.fillRect(0, 0, W, H); }
  // walls in perspective
  const wallL = SIL ? "#1d0b1c" : "#3a4448", wallR = SIL ? "#1d0b1c" : "#333c40", floor = SIL ? SILC : "#20272a", ceil = SIL ? "#140812" : "#161b1e";
  const poly = (pts, col) => { g.beginPath(); g.moveTo(...pts[0]); pts.slice(1).forEach((p) => g.lineTo(...p)); g.closePath(); g.fillStyle = col; g.fill(); };
  const bx0 = vx - 150, bx1 = vx + 150, by0 = vy - 170, by1 = vy + 170;
  poly([[0, 0], [bx0, by0], [bx0, by1], [0, H]], wallL); poly([[W, 0], [bx1, by0], [bx1, by1], [W, H]], wallR);
  poly([[0, H], [bx0, by1], [bx1, by1], [W, H]], floor); poly([[0, 0], [bx0, by0], [bx1, by0], [W, 0]], ceil);
  poly([[bx0, by0], [bx1, by0], [bx1, by1], [bx0, by1]], SIL ? "#2a1224" : "#262e32");
  // the closed door at the end, light under it
  poly([[vx - 60, vy - 120], [vx + 60, vy - 120], [vx + 60, by1], [vx - 60, by1]], SIL ? SILC : "#4a3226");
  if (!SIL) { g.strokeStyle = "#1a120e"; g.lineWidth = 4; g.strokeRect(vx - 60, vy - 120, 120, by1 - vy + 120); ell(g, vx + 40, vy + 40, 5, 5, "#b89a5a"); g.fillStyle = "#2a1c14"; g.fillRect(vx - 14, vy - 10, 28, 18); }
  const lg = g.createRadialGradient(vx, by1, 4, vx, by1, 260); lg.addColorStop(0, "rgba(255,200,120,0.75)"); lg.addColorStop(1, "rgba(255,200,120,0)");
  g.save(); g.globalCompositeOperation = "lighter"; g.fillStyle = lg; g.fillRect(vx - 300, by1 - 6, 600, 220); g.fillStyle = "rgba(255,214,140,0.9)"; g.fillRect(vx - 58, by1 - 4, 116, 4); g.restore();
  // side doors + floor tiles + tube light
  if (!SIL) for (let k = 0; k < 3; k++) { const t = 0.2 + 0.22 * k, x = t * bx0, yt = t * by0, yb = H + t * (by1 - H), w = 0.11 * (1 - t) * W * 0.6;
    poly([[x + 10, yt + (yb - yt) * 0.25], [x + 10 + w, yt + (yb - yt) * 0.28], [x + 10 + w, yb - 6], [x + 10, yb]], "#3a2a22");
    poly([[W - x - 10, yt + (yb - yt) * 0.25], [W - x - 10 - w, yt + (yb - yt) * 0.28], [W - x - 10 - w, yb - 6], [W - x - 10, yb]], "#3a2a22"); }
  if (!SIL) { for (let k = 1; k < 9; k++) { const t = 1 - k / 9; g.beginPath(); g.moveTo(vx + (0 - vx) * t, by1 + (H - by1) * t); g.lineTo(vx + (W - vx) * t, by1 + (H - by1) * t); g.strokeStyle = "rgba(0,0,0,0.3)"; g.lineWidth = 2; g.stroke(); }
    g.fillStyle = "#c8dce0"; g.fillRect(vx - 160, 90, 320, 10); const tl = g.createRadialGradient(vx, 95, 10, vx, 95, 520); tl.addColorStop(0, "rgba(170,220,230,0.25)"); tl.addColorStop(1, "rgba(170,220,230,0)"); g.fillStyle = tl; g.fillRect(0, 0, W, H); }
}
function sceneCast(style) {
  const c = mk(), g = c.getContext("2d"); seed = 23;
  corridor(g, style);
  NIGHT = !SIL; LX = -1; LY = -0.7;
  const F = 1035;
  person(g, 330, F, 640, "principal", "stand", "stern");
  person(g, 800, F, 660, "amit", "diary", "fear");
  person(g, 1250, F, 470, "riya", "stand", "smile");
  person(g, 1640, F, 470, "ghost", "stand", "hollow");
  if (!SIL) { grain(g, 14); vignette(g, 0.65); }
  // name tags (approval sheet only - not in the film)
  g.font = "bold 30px sans-serif"; g.fillStyle = SIL ? "#f2e2c8" : "#d8e2ea";
  [[330, "प्रधानाचार्य"], [800, "अमित"], [1250, "रिया (15 साल पहले)"], [1640, "रिया की आत्मा"]].forEach(([x, t]) => { const w = g.measureText(t).width; g.fillText(t, x - w / 2, 1072); });
  return c;
}
// style C: noir comic - posterize to ink / grey / paper, keep reds and the warm lights as one accent
function noir(c) {
  const g = c.getContext("2d"), id = g.getImageData(0, 0, W, H), d = id.data;
  for (let i = 0; i < d.length; i += 4) {
    const r = d[i], gg = d[i + 1], b = d[i + 2], L = (0.3 * r + 0.59 * gg + 0.11 * b) / 255, px = (i / 4) % W, py = Math.floor(i / 4 / W);
    let o;
    if (r > 110 && r > gg * 1.45 && r > b * 1.7) o = [200, 32, 42];
    else if (r > 170 && gg > 120 && b < 120) o = [232, 120, 50];
    else if (L < 0.16) o = [12, 11, 14];
    else if (L < 0.4) o = ((px + py) % 6 < 2 || (px - py + 6000) % 6 < 2) ? [30, 28, 32] : [118, 112, 108];
    else o = [238, 230, 212];
    d[i] = o[0]; d[i + 1] = o[1]; d[i + 2] = o[2];
  }
  g.putImageData(id, 0, 0); return c;
}
function stack(a, b, title) {
  const c = document.createElement("canvas"); c.width = W; c.height = 2 * H + 90; const g = c.getContext("2d");
  g.fillStyle = "#0c0d12"; g.fillRect(0, 0, c.width, c.height); g.fillStyle = "#e8e4f0"; g.font = "bold 44px sans-serif"; g.fillText(title, 30, 60);
  g.drawImage(a, 0, 90); g.drawImage(b, 0, 90 + H); return c.toDataURL("image/jpeg", 0.9);
}
export const ART = { person, beam, sky, stars, moon, cloud, tree, grain, vignette, fog, school, streetlamp, corridor, ell, line, qline, part, limb, PAL, mk, W, H, rnd, shadeC, mixC,
  setSil: (v) => { SIL = v; }, setSeed: (v) => { seed = v; }, setNight: (v) => { NIGHT = v; }, setRim: (c) => { RIM = c; }, setLight: (x, y) => { LX = x; LY = y; } };
