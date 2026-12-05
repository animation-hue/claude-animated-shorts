// SAMPLE B: long-form look. Flat 2D vector "stage": painted parallax layers + 2D character cards + slow camera + cuts. 1920x1080.
(function () {
  const W = 1920, H = 1080, SW = 4200, R = 1.5, CX0 = 2100;
  const out = document.getElementById('out'), octx = out.getContext('2d');
  const buf = mk(W, H), bctx = buf.getContext('2d'), buf2 = mk(W, H), b2ctx = buf2.getContext('2d');
  const { SPECS, draw, geometry, armPts, shade, INK } = CHARS;
  const { state, clamp, sstep } = CHOREO;
  function mk(w, h) { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; }
  let seed = 7; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  const lerp = (a, b, u) => a + (b - a) * u;
  const scaleZ = z => 0.45 + 0.45 * (z + 2.5) / 4.3;
  const floorY = z => 700 + (scaleZ(z) - 0.45) / 0.45 * 330;
  const pxm = z => 354 * scaleZ(z) / 0.71;
  const sx = (x, z) => CX0 + x * pxm(z);
  function rr(c, x, y, w, h, r) { c.beginPath(); c.roundRect(x, y, w, h, r); }
  function ink(c, w) { c.strokeStyle = INK; c.lineWidth = w || 5; c.lineJoin = 'round'; c.stroke(); }
  function lg(c, x0, y0, x1, y1, stops) { const g = c.createLinearGradient(x0, y0, x1, y1); stops.forEach(([o, col]) => g.addColorStop(o, col)); return g; }
  function rg(c, x, y, r0, r1, stops) { const g = c.createRadialGradient(x, y, r0, x, y, r1); stops.forEach(([o, col]) => g.addColorStop(o, col)); return g; }

  // ================= WALL LAYER =================
  const WALL_H = 820, TOP = 400;
  function paintWall() {
    const cv = mk(SW * R, (WALL_H + TOP) * R), c = cv.getContext('2d'); c.scale(R, R); c.translate(0, TOP);
    // ceiling
    c.fillStyle = lg(c, 0, -TOP, 0, 0, [[0, '#cbbfae'], [1, '#efe6d4']]); c.fillRect(0, -TOP, SW, TOP);
    c.fillStyle = lg(c, 0, 0, 0, 720, [[0, '#86afb9'], [1, '#6a96a3']]); c.fillRect(0, 0, SW, WALL_H);
    // damask-ish pattern
    c.globalAlpha = 0.07; c.fillStyle = '#ffffff';
    for (let x = 0; x < SW; x += 70) for (let y = 40; y < 520; y += 70) { const ox = (Math.floor(y / 70) % 2) * 35; c.beginPath(); c.moveTo(x + ox, y - 14); c.lineTo(x + ox + 10, y); c.lineTo(x + ox, y + 14); c.lineTo(x + ox - 10, y); c.closePath(); c.fill(); }
    c.globalAlpha = 0.05; c.fillStyle = '#0b2530'; for (let x = 0; x < SW; x += 70) c.fillRect(x, 0, 3, 520);
    c.globalAlpha = 1;
    for (let i = 0; i < 9000; i++) { c.fillStyle = `rgba(${rnd() < .5 ? '255,255,255' : '10,30,40'},${0.025 + rnd() * .03})`; c.fillRect(rnd() * SW, rnd() * 700, 2 + rnd() * 5, 1 + rnd() * 3); }
    // crown moulding
    c.fillStyle = lg(c, 0, 0, 0, 48, [[0, '#f4ead6'], [1, '#d9c9a8']]); c.fillRect(0, 0, SW, 46);
    c.fillStyle = 'rgba(0,0,0,.3)'; c.fillRect(0, 46, SW, 10); c.fillStyle = 'rgba(0,0,0,.12)'; c.fillRect(0, 56, SW, 22);
    // wainscot
    c.fillStyle = lg(c, 0, 510, 0, 700, [[0, '#4b7886'], [1, '#3f6876']]); c.fillRect(0, 520, SW, 180);
    c.fillStyle = '#f0e4cb'; c.fillRect(0, 506, SW, 16); c.fillStyle = 'rgba(0,0,0,.25)'; c.fillRect(0, 522, SW, 8);
    for (let x = 60; x < SW; x += 230) { rr(c, x, 548, 190, 120, 6); c.strokeStyle = 'rgba(255,255,255,.28)'; c.lineWidth = 4; c.stroke(); rr(c, x + 5, 553, 190, 120, 6); c.strokeStyle = 'rgba(0,0,0,.25)'; c.lineWidth = 3; c.stroke(); }
    c.fillStyle = '#efe3ca'; c.fillRect(0, 690, SW, 30); c.fillStyle = 'rgba(0,0,0,.28)'; c.fillRect(0, 716, SW, 6); c.fillStyle = 'rgba(255,255,255,.4)'; c.fillRect(0, 690, SW, 3);

    // ---- window ----
    const wx = 420, wy = 110, ww = 640, wh = 450;
    rr(c, wx - 26, wy - 26, ww + 52, wh + 52, 10); c.fillStyle = '#f2e9d6'; c.fill(); ink(c, 5);
    c.save(); c.beginPath(); c.rect(wx, wy, ww, wh); c.clip();
    c.fillStyle = lg(c, 0, wy, 0, wy + wh, [[0, '#4f4a9a'], [0.35, '#b2639a'], [0.62, '#ef8a72'], [0.85, '#ffc27d'], [1, '#ffe2a8']]); c.fillRect(wx, wy, ww, wh);
    c.fillStyle = rg(c, wx + 420, wy + 330, 6, 130, [[0, '#fff6d0'], [0.3, 'rgba(255,230,160,.7)'], [1, 'rgba(255,200,120,0)']]); c.fillRect(wx, wy, ww, wh);
    c.beginPath(); c.arc(wx + 420, wy + 330, 40, 0, 6.3); c.fillStyle = '#fff3c2'; c.fill();
    for (let i = 0; i < 6; i++) { c.fillStyle = `rgba(255,235,220,${0.25 + i * .02})`; c.beginPath(); c.ellipse(wx + 80 + i * 110 + rnd() * 40, wy + 120 + (i % 3) * 40, 70 + rnd() * 50, 14 + rnd() * 6, 0, 0, 6.3); c.fill(); }
    // skyline silhouettes
    for (let layer = 0; layer < 2; layer++) {
      let x = wx - 10; c.fillStyle = layer ? '#3a2a5c' : '#5b3f70';
      while (x < wx + ww) { const bw = 40 + rnd() * 60, bh = (layer ? 90 : 60) + rnd() * 140; c.fillRect(x, wy + wh - bh - (layer ? 0 : 40), bw, bh + 40); if (layer) for (let k = 0; k < 6; k++) if (rnd() < .5) { c.fillStyle = '#ffd36a'; c.fillRect(x + 6 + rnd() * (bw - 16), wy + wh - bh + 8 + rnd() * (bh - 20), 6, 8); c.fillStyle = '#3a2a5c'; } x += bw + 4; }
    }
    c.restore();
    c.strokeStyle = '#f2e9d6'; c.lineWidth = 14; c.beginPath(); c.moveTo(wx + ww / 2, wy); c.lineTo(wx + ww / 2, wy + wh); c.moveTo(wx, wy + wh * 0.42); c.lineTo(wx + ww, wy + wh * 0.42); c.stroke();
    c.strokeStyle = INK; c.lineWidth = 3; c.strokeRect(wx, wy, ww, wh);
    rr(c, wx - 40, wy + wh + 18, ww + 80, 24, 6); c.fillStyle = '#e9dcc0'; c.fill(); ink(c, 5);
    // curtains
    for (const s of [-1, 1]) {
      const bx = s < 0 ? wx - 100 : wx + ww + 100, ex2 = s < 0 ? wx + 70 : wx + ww - 70;
      c.beginPath(); c.moveTo(bx, wy - 36); c.lineTo(ex2, wy - 36); c.quadraticCurveTo(ex2 + s * -30, wy + wh * 0.55, ex2 + s * -4 + s * 14, wy + wh * 0.7); c.quadraticCurveTo(bx + s * 30, wy + wh + 60, bx + s * 10, wy + wh + 90); c.closePath();
      c.fillStyle = lg(c, bx, 0, ex2, 0, [[0, '#7c2a3b'], [0.5, '#a63d50'], [1, '#6e2434']]); c.fill(); ink(c, 5);
      for (let k = 1; k < 6; k++) { c.beginPath(); c.moveTo(lerp(bx, ex2, k / 6), wy - 30); c.quadraticCurveTo(lerp(bx, ex2, k / 6) + s * -6, wy + 200, lerp(bx + s * 10, ex2 - s * 4, k / 6), wy + wh + 40); c.strokeStyle = 'rgba(255,200,200,.18)'; c.lineWidth = 6; c.stroke(); }
    }
    c.fillStyle = '#d6aa3a'; c.fillRect(wx - 130, wy - 52, ww + 260, 14); for (const s of [-130, ww + 130]) { c.beginPath(); c.arc(wx + s, wy - 45, 14, 0, 6.3); c.fill(); ink(c, 4); }

    // ---- picture wall above sofa ----
    function frame(x, y, w, h, paint, col) {
      c.fillStyle = 'rgba(0,0,0,.22)'; c.fillRect(x + 10, y + 12, w, h);
      rr(c, x, y, w, h, 6); c.fillStyle = col || '#5a3a22'; c.fill(); ink(c, 5);
      c.save(); c.beginPath(); c.rect(x + 12, y + 12, w - 24, h - 24); c.clip(); c.translate(x + 12, y + 12); paint(w - 24, h - 24); c.restore();
      c.strokeStyle = 'rgba(0,0,0,.4)'; c.lineWidth = 3; c.strokeRect(x + 12, y + 12, w - 24, h - 24);
    }
    frame(1560, 190, 300, 210, (w, h) => { c.fillStyle = lg(c, 0, 0, 0, h, [[0, '#8fd0e8'], [1, '#fbe4b5']]); c.fillRect(0, 0, w, h); c.fillStyle = '#6aa85a'; c.beginPath(); c.moveTo(0, h); c.quadraticCurveTo(w * .3, h * .45, w * .6, h * .7); c.quadraticCurveTo(w * .85, h * .5, w, h * .75); c.lineTo(w, h); c.fill(); c.fillStyle = '#ffd24a'; c.beginPath(); c.arc(w * .75, h * .28, 22, 0, 6.3); c.fill(); }, '#d1a24b');
    frame(1890, 210, 130, 170, (w, h) => { c.fillStyle = '#f0d9c0'; c.fillRect(0, 0, w, h); c.fillStyle = '#3d5a80'; c.beginPath(); c.arc(w / 2, h * .42, 30, 0, 6.3); c.fill(); c.fillStyle = '#e07a5f'; c.fillRect(w / 2 - 40, h * .62, 80, h * .4); }, '#3a2a22');
    frame(1480, 250, 56, 76, (w, h) => { c.fillStyle = '#fff1d6'; c.fillRect(0, 0, w, h); c.fillStyle = '#c8302f'; c.fillRect(8, 10, w - 16, h - 20); }, '#e7d7b4');
    frame(1560, 420, 110, 70, (w, h) => { c.fillStyle = '#2b4a6b'; c.fillRect(0, 0, w, h); c.fillStyle = '#ffd24a'; c.fillRect(w * .3, 6, 8, h - 12); c.fillRect(w * .6, 6, 8, h - 12); }, '#e7d7b4');
    frame(1700, 420, 160, 70, (w, h) => { c.fillStyle = '#e9efe0'; c.fillRect(0, 0, w, h); c.fillStyle = '#4f8a5c'; for (let i = 0; i < 6; i++) { c.beginPath(); c.ellipse(20 + i * 22, h / 2 + (i % 2) * 8 - 4, 9, 18, .5, 0, 6.3); c.fill(); } }, '#6e4a2e');
    // clock
    c.beginPath(); c.arc(2400, 230, 78, 0, 6.3); c.fillStyle = '#fff7e6'; c.fill(); ink(c, 7); c.beginPath(); c.arc(2400, 230, 64, 0, 6.3); c.strokeStyle = '#d6aa3a'; c.lineWidth = 6; c.stroke();
    for (let i = 0; i < 12; i++) { const a = i / 12 * 6.283; c.beginPath(); c.moveTo(2400 + Math.sin(a) * 52, 230 - Math.cos(a) * 52); c.lineTo(2400 + Math.sin(a) * 60, 230 - Math.cos(a) * 60); c.strokeStyle = INK; c.lineWidth = 4; c.stroke(); }
    c.beginPath(); c.moveTo(2400, 230); c.lineTo(2400 - 18, 230 - 36); c.moveTo(2400, 230); c.lineTo(2400 + 40, 230 - 12); c.lineWidth = 6; c.stroke();
    // door
    const dx = 3450, dy = 90;
    rr(c, dx - 20, dy - 20, 400, 640, 10); c.fillStyle = '#f0e4cb'; c.fill(); ink(c, 5);
    rr(c, dx, dy, 360, 620, 6); c.fillStyle = lg(c, dx, 0, dx + 360, 0, [[0, '#8a5a34'], [1, '#6f4526']]); c.fill(); ink(c, 6);
    for (const [px, py, pw, ph] of [[dx + 36, dy + 40, 130, 240], [dx + 194, dy + 40, 130, 240], [dx + 36, dy + 320, 130, 240], [dx + 194, dy + 320, 130, 240]]) { rr(c, px, py, pw, ph, 6); c.fillStyle = 'rgba(0,0,0,.12)'; c.fill(); c.strokeStyle = 'rgba(255,220,180,.3)'; c.lineWidth = 4; c.stroke(); }
    c.beginPath(); c.arc(dx + 320, dy + 330, 14, 0, 6.3); c.fillStyle = '#e3b83c'; c.fill(); ink(c, 4);
    // coat hooks + hat
    c.fillStyle = '#d6aa3a'; c.fillRect(3180, 220, 200, 12); for (let i = 0; i < 3; i++) { c.beginPath(); c.arc(3210 + i * 70, 236, 9, 0, 6.3); c.fill(); }
    c.beginPath(); c.ellipse(3280, 262, 44, 30, 0, 3.14, 6.28); c.fillStyle = '#9a3340'; c.fill(); ink(c, 5); c.beginPath(); c.ellipse(3280, 262, 62, 8, 0, 0, 6.3); c.fillStyle = '#7a2430'; c.fill(); ink(c, 5);
    // sconce
    c.beginPath(); c.moveTo(3040, 300); c.lineTo(3100, 300); c.lineTo(3118, 380); c.lineTo(3022, 380); c.closePath(); c.fillStyle = '#ffe29a'; c.fill(); ink(c, 5);
    c.fillStyle = '#d6aa3a'; c.fillRect(3060, 380, 20, 30);
    // soft top-down wall shading
    c.fillStyle = lg(c, 0, 0, 0, 330, [[0, 'rgba(10,20,50,.35)'], [1, 'rgba(10,20,50,0)']]); c.fillRect(0, 0, SW, 330);
    return cv;
  }

  // ================= FLOOR LAYER =================
  function paintFloor() {
    const FH = 1000, cv = mk(SW * R, FH * R), c = cv.getContext('2d'); c.scale(R, R); c.translate(0, -700);
    const bands = []; let y = 700; for (let i = 0; y < 1700; i++) { const h = 22 + i * 4.6; bands.push([y, h]); y += h; }
    bands.forEach(([by, bh], i) => {
      const k = (by - 700) / 330 + 0.35; let x = -rnd() * 300 * k;
      while (x < SW) {
        const pw = (260 + rnd() * 160) * (0.6 + k * 0.5); const tone = rnd();
        c.fillStyle = lg(c, 0, by, 0, by + bh, [[0, shade('#c9915a', (tone - .5) * .25)], [1, shade('#b57a45', (tone - .5) * .25)]]); c.fillRect(x, by, pw, bh);
        c.globalAlpha = .12; for (let g = 0; g < 4; g++) { c.fillStyle = rnd() < .5 ? '#5a3010' : '#fff1d6'; c.fillRect(x + rnd() * pw, by + rnd() * bh, 40 + rnd() * pw * .5, 1.5 + rnd() * 2); } c.globalAlpha = 1;
        c.fillStyle = 'rgba(60,28,8,.55)'; c.fillRect(x, by, 3, bh); x += pw;
      }
      c.fillStyle = 'rgba(50,22,6,.5)'; c.fillRect(0, by, SW, 3); c.fillStyle = 'rgba(255,230,190,.14)'; c.fillRect(0, by + 3, SW, 3);
    });
    // gloss reflections (window light, lamp)
    c.fillStyle = rg(c, 760, 840, 20, 520, [[0, 'rgba(255,200,140,.34)'], [1, 'rgba(255,200,140,0)']]); c.fillRect(0, 700, SW, 1000);
    c.fillStyle = lg(c, 0, 700, 0, 790, [[0, 'rgba(30,15,40,.5)'], [1, 'rgba(30,15,40,0)']]); c.fillRect(0, 700, SW, 90);
    // rug
    const rt = 752, rb = 1040, rw0 = 1500, rw1 = 2400, rc = 1800;
    c.beginPath(); c.moveTo(rc - rw0 / 2, rt); c.lineTo(rc + rw0 / 2, rt); c.lineTo(rc + rw1 / 2, rb); c.lineTo(rc - rw1 / 2, rb); c.closePath();
    c.fillStyle = 'rgba(0,0,0,.28)'; c.save(); c.translate(0, 14); c.fill(); c.restore();
    c.fillStyle = '#9d3646'; c.fill(); ink(c, 5);
    c.save(); c.clip();
    const P = (u, v) => [rc + (u - .5) * lerp(rw0, rw1, v), lerp(rt, rb, v)];
    for (const [ins, col] of [[0.045, '#f0dfb8'], [0.09, '#27506b'], [0.14, '#d9a441']]) { const a = P(ins, ins * .9), b = P(1 - ins, ins * .9), d = P(1 - ins, 1 - ins * .9), e = P(ins, 1 - ins * .9); c.beginPath(); c.moveTo(...a); c.lineTo(...b); c.lineTo(...d); c.lineTo(...e); c.closePath(); c.strokeStyle = col; c.lineWidth = 14 - ins * 40; c.stroke(); }
    for (let i = 0; i < 6; i++) for (let j = 0; j < 3; j++) { const [x0, y0] = P(.2 + i * .12, .25 + j * .24); const s = lerp(.7, 1.3, (j + 1) / 3) * 26; c.beginPath(); c.moveTo(x0, y0 - s * .6); c.lineTo(x0 + s, y0); c.lineTo(x0, y0 + s * .6); c.lineTo(x0 - s, y0); c.closePath(); c.fillStyle = (i + j) % 2 ? '#f0dfb8' : '#d9a441'; c.fill(); ink(c, 3); }
    c.restore();
    for (let i = 0; i < 90; i++) { const [x0, y0] = P(i / 89, 0); c.beginPath(); c.moveTo(x0, y0); c.lineTo(x0 + (i - 45) * .1, y0 - 12); c.strokeStyle = '#f0dfb8'; c.lineWidth = 3; c.stroke(); }
    return cv;
  }

  // ================= MID (behind characters) =================
  const SOFA_Z = -1.75;
  function paintMid() {
    const MH = 900, cv = mk(SW * R, MH * R), c = cv.getContext('2d'); c.scale(R, R);
    const fy = floorY(SOFA_Z), s = scaleZ(SOFA_Z), seat = fy - 215 * 0.95 * s;
    const sxl = sx(-2.62, SOFA_Z), sxr = sx(0.0, SOFA_Z);
    const cy = 790; // all in stage coords (y down)
    const gnd = (x, w, y) => { c.fillStyle = rg(c, x, y, 5, w, [[0, 'rgba(10,5,30,.42)'], [1, 'rgba(10,5,30,0)']]); c.save(); c.translate(0, y); c.scale(1, .16); c.translate(0, -y); c.fillRect(x - w, y - w, 2 * w, 2 * w); c.restore(); };
    // ---- bookshelf ----
    const bx = 2300, bw = 520, bt = 150, bb = fy - 16;
    gnd(bx + bw / 2, bw * .62, bb + 14);
    rr(c, bx, bt, bw, bb - bt, 8); c.fillStyle = '#7b4f2c'; c.fill(); ink(c, 6);
    const rows = 5, rh = (bb - bt - 30) / rows;
    for (let r = 0; r < rows; r++) {
      const ry = bt + 15 + r * rh; c.fillStyle = '#3c2512'; c.fillRect(bx + 16, ry, bw - 32, rh - 6);
      c.fillStyle = 'rgba(0,0,0,.35)'; c.fillRect(bx + 16, ry, bw - 32, 14);
      let x = bx + 24; const cols = ['#d6483f', '#2a6f97', '#e8b53a', '#4f8a5c', '#7b4aa3', '#f3e9d2', '#e07a5f', '#264653'];
      while (x < bx + bw - 60) {
        if (rnd() < .14) { // knick-knack
          const kx = x + 20; if (r % 2) { c.beginPath(); c.arc(kx, ry + rh - 28, 18, 0, 6.3); c.fillStyle = '#4fb0c6'; c.fill(); ink(c, 4); } else { rr(c, kx - 14, ry + rh - 58, 28, 46, 6); c.fillStyle = '#e8b53a'; c.fill(); ink(c, 4); c.beginPath(); c.arc(kx, ry + rh - 64, 12, 0, 6.3); c.fillStyle = '#4f8a5c'; c.fill(); ink(c, 4); }
          x += 52; continue;
        }
        const w = 18 + rnd() * 20, h = rh - 24 - rnd() * 40, col = cols[Math.floor(rnd() * cols.length)];
        c.save(); const lean = rnd() < .08 ? .12 : 0; c.translate(x, ry + rh - 8); c.rotate(lean);
        c.fillStyle = col; c.fillRect(0, -h, w, h); c.strokeStyle = INK; c.lineWidth = 3.5; c.strokeRect(0, -h, w, h); c.fillStyle = 'rgba(255,255,255,.3)'; c.fillRect(3, -h + 8, w - 6, 4); c.fillRect(3, -h + 18, w - 6, 3); c.restore(); x += w + 2;
      }
    }
    // globe on top
    c.beginPath(); c.arc(bx + 400, bt - 38, 38, 0, 6.3); c.fillStyle = '#3d8bbd'; c.fill(); ink(c, 5); c.fillStyle = '#6ab06a'; c.beginPath(); c.ellipse(bx + 392, bt - 44, 14, 20, .5, 0, 6.3); c.fill(); c.beginPath(); c.ellipse(bx + 414, bt - 28, 10, 8, 0, 0, 6.3); c.fill();
    c.fillStyle = '#d6aa3a'; c.fillRect(bx + 396, bt - 2, 8, 16); c.fillRect(bx + 376, bt + 10, 48, 8);
    // ---- plant left of sofa ----
    plant(c, sxl - 150, fy - 6, 1.1);
    // ---- floor lamp ----
    const lx = sxr + 130; gnd(lx, 80, fy - 10);
    c.fillStyle = '#2a2230'; c.beginPath(); c.ellipse(lx, fy - 14, 42, 12, 0, 0, 6.3); c.fill(); ink(c, 4);
    c.fillStyle = '#c99a2e'; c.fillRect(lx - 6, fy - 430, 12, 420); c.strokeStyle = INK; c.lineWidth = 4; c.strokeRect(lx - 6, fy - 430, 12, 420);
    c.beginPath(); c.moveTo(lx - 70, fy - 400); c.lineTo(lx + 70, fy - 400); c.lineTo(lx + 44, fy - 520); c.lineTo(lx - 44, fy - 520); c.closePath();
    c.fillStyle = lg(c, lx - 70, 0, lx + 70, 0, [[0, '#ffe7a6'], [0.5, '#fff6d4'], [1, '#f2c872']]); c.fill(); ink(c, 5);
    // ---- cabinet + plant far right ----
    const cbx = 2980, cbw = 360, cbz = -2.2, cfy = floorY(cbz) - 6; gnd(cbx + cbw / 2, cbw * .6, cfy + 6);
    rr(c, cbx, cfy - 240, cbw, 240, 8); c.fillStyle = '#8a5a34'; c.fill(); ink(c, 6); c.fillStyle = '#6f4526'; c.fillRect(cbx + 14, cfy - 224, cbw - 28, 100); c.fillRect(cbx + 14, cfy - 110, cbw - 28, 90);
    for (const yy of [cfy - 180, cfy - 66]) { c.beginPath(); c.arc(cbx + cbw / 2, yy, 10, 0, 6.3); c.fillStyle = '#e3b83c'; c.fill(); ink(c, 3); }
    plant(c, cbx + 60, cfy - 240, 0.62);
    // photo + lamp on cabinet
    c.fillStyle = '#4b3a2a'; c.fillRect(cbx + 190, cfy - 300, 56, 60); c.fillStyle = '#9fd3e6'; c.fillRect(cbx + 198, cfy - 292, 40, 44); ink(c, 4);
    c.beginPath(); c.moveTo(cbx + 290, cfy - 300); c.lineTo(cbx + 330, cfy - 300); c.lineTo(cbx + 322, cfy - 350); c.lineTo(cbx + 298, cfy - 350); c.closePath(); c.fillStyle = '#ffe29a'; c.fill(); ink(c, 4); c.fillStyle = '#d6aa3a'; c.fillRect(cbx + 305, cfy - 300, 10, 62);

    // ---- sofa ----
    const sofaW = sxr - sxl, armW = 78, backT = seat - 190, front = fy - 10;
    gnd((sxl + sxr) / 2, sofaW * .62, fy + 4);
    const sc = '#dd8d2e', scd = '#c0721a', scl = '#f2ad52';
    // back
    rr(c, sxl + 20, backT, sofaW - 40, seat - backT + 30, 36); c.fillStyle = lg(c, 0, backT, 0, seat, [[0, scl], [1, sc]]); c.fill(); ink(c, 6);
    // back cushions
    for (let i = 0; i < 3; i++) { const cw = (sofaW - 2 * armW - 20) / 3; rr(c, sxl + armW + 6 + i * (cw + 4), backT + 22, cw, seat - backT - 20, 30); c.fillStyle = lg(c, 0, backT, 0, seat, [[0, '#f5b960'], [1, '#d98a2c']]); c.fill(); ink(c, 5); c.strokeStyle = 'rgba(120,50,0,.3)'; c.lineWidth = 3; c.beginPath(); c.arc(sxl + armW + 6 + i * (cw + 4) + cw / 2, backT + 74, 6, 0, 6.3); c.stroke(); }
    // seat base
    rr(c, sxl + 6, seat - 6, sofaW - 12, front - seat + 16, 18); c.fillStyle = lg(c, 0, seat, 0, front, [[0, sc], [1, scd]]); c.fill(); ink(c, 6);
    // seat cushions
    for (let i = 0; i < 2; i++) { const cw = (sofaW - 2 * armW) / 2; rr(c, sxl + armW + i * cw + 2, seat - 22, cw - 4, 44, 16); c.fillStyle = lg(c, 0, seat - 22, 0, seat + 22, [[0, '#f5b45a'], [1, '#e19a3a']]); c.fill(); ink(c, 5); }
    c.fillStyle = 'rgba(100,40,0,.22)'; c.fillRect(sxl + 10, seat + 22, sofaW - 20, 22);
    // arms
    for (const s of [-1, 1]) { const ax = s < 0 ? sxl - 10 : sxr - armW + 10; rr(c, ax, seat - 70, armW, front - seat + 78, 28); c.fillStyle = lg(c, ax, 0, ax + armW, 0, s < 0 ? [[0, scl], [1, sc]] : [[0, sc], [1, scd]]); c.fill(); ink(c, 6); c.fillStyle = 'rgba(255,255,255,.16)'; c.fillRect(ax + 10, seat - 60, armW - 20, 10); }
    // feet
    for (const xx of [sxl + 30, sxr - 30]) { c.fillStyle = '#5a3a1e'; c.fillRect(xx - 12, front + 4, 24, 14); }
    // teddy between couple
    const tx = sx(-1.3, SOFA_Z), ty = seat - 24;
    c.fillStyle = '#b57a4a'; for (const [dx, dy, r] of [[-34, -78, 20], [34, -78, 20]]) { c.beginPath(); c.arc(tx + dx * .7, ty + dy * .85, r * .8, 0, 6.3); c.fill(); ink(c, 4); }
    c.beginPath(); c.ellipse(tx, ty - 40, 36, 42, 0, 0, 6.3); c.fillStyle = '#c4884e'; c.fill(); ink(c, 5);
    c.beginPath(); c.ellipse(tx, ty - 82, 30, 28, 0, 0, 6.3); c.fill(); ink(c, 5); c.fillStyle = '#e9c79a'; c.beginPath(); c.ellipse(tx, ty - 74, 14, 11, 0, 0, 6.3); c.fill(); ink(c, 3);
    c.fillStyle = INK; for (const d of [-10, 10]) { c.beginPath(); c.arc(tx + d, ty - 88, 3.4, 0, 6.3); c.fill(); } c.beginPath(); c.ellipse(tx, ty - 76, 4, 3, 0, 0, 6.3); c.fill();
    c.fillStyle = '#d6483f'; c.beginPath(); c.moveTo(tx - 20, ty - 60); c.lineTo(tx + 20, ty - 60); c.lineTo(tx + 12, ty - 48); c.lineTo(tx - 12, ty - 48); c.closePath(); c.fill(); ink(c, 3);
    return cv;
  }
  function plant(c, x, y, k) {
    c.save(); c.translate(x, y); c.scale(k, k);
    c.fillStyle = 'rgba(10,5,30,.3)'; c.beginPath(); c.ellipse(0, 0, 90, 18, 0, 0, 6.3); c.fill();
    const leaves = 11; for (let i = 0; i < leaves; i++) {
      const a = -Math.PI / 2 + (i - (leaves - 1) / 2) * 0.27, len = 250 + (i % 3) * 50; c.save(); c.translate(0, -120); c.rotate(a);
      c.beginPath(); c.moveTo(0, 0); c.quadraticCurveTo(52, -len * .5, 6, -len); c.quadraticCurveTo(-52, -len * .5, 0, 0); c.fillStyle = i % 2 ? '#3f8f56' : '#56a868'; c.fill(); ink(c, 5);
      c.beginPath(); c.moveTo(0, -6); c.lineTo(3, -len + 10); c.strokeStyle = 'rgba(0,40,10,.45)'; c.lineWidth = 3; c.stroke(); c.restore();
    }
    c.beginPath(); c.moveTo(-74, -130); c.lineTo(74, -130); c.lineTo(56, 0); c.lineTo(-56, 0); c.closePath(); c.fillStyle = lg(c, -74, 0, 74, 0, [[0, '#d9684a'], [1, '#b04a30']]); c.fill(); ink(c, 6);
    c.fillStyle = '#f0b07a'; c.fillRect(-82, -146, 164, 22); c.strokeStyle = INK; c.lineWidth = 5; c.strokeRect(-82, -146, 164, 22);
    c.restore();
  }

  // ================= COFFEE TABLE (sorted object) =================
  function paintTable() {
    const cv = mk(700, 360), c = cv.getContext('2d'); c.translate(350, 330); // origin = floor centre
    const tw = 440, th = 150, tdp = 36;
    // legs
    for (const x of [-tw / 2 + 22, tw / 2 - 22]) { c.fillStyle = '#6b4526'; c.fillRect(x - 10, -th, 20, th); c.strokeStyle = INK; c.lineWidth = 4; c.strokeRect(x - 10, -th, 20, th); }
    c.fillStyle = '#7b4f2c'; c.fillRect(-tw / 2 + 30, -52, tw - 60, 14); c.strokeStyle = INK; c.strokeRect(-tw / 2 + 30, -52, tw - 60, 14);
    // top
    c.beginPath(); c.moveTo(-tw / 2 + 24, -th - tdp); c.lineTo(tw / 2 - 24, -th - tdp); c.lineTo(tw / 2 + 12, -th); c.lineTo(-tw / 2 - 12, -th); c.closePath();
    c.fillStyle = lg(c, 0, -th - tdp, 0, -th, [[0, '#e0a870'], [1, '#c98a52']]); c.fill(); ink(c, 5);
    rr(c, -tw / 2 - 12, -th, tw + 24, 18, 4); c.fillStyle = '#8a5a34'; c.fill(); ink(c, 5);
    // items: vase + flowers, book stack, cup
    const ty = -th - tdp * .55;
    c.beginPath(); c.moveTo(-120, ty); c.lineTo(-84, ty); c.lineTo(-90, ty - 52); c.lineTo(-114, ty - 52); c.closePath(); c.fillStyle = '#4fb0c6'; c.fill(); ink(c, 4);
    for (let i = 0; i < 5; i++) { const a = -0.9 + i * .45; c.beginPath(); c.moveTo(-102, ty - 50); c.lineTo(-102 + Math.sin(a) * 44, ty - 50 - Math.cos(a) * 44); c.strokeStyle = '#2f7a46'; c.lineWidth = 4; c.stroke(); c.beginPath(); c.arc(-102 + Math.sin(a) * 48, ty - 52 - Math.cos(a) * 48, 11, 0, 6.3); c.fillStyle = ['#e0485a', '#f2c230', '#f48fb1', '#fff'][i % 4]; c.fill(); ink(c, 3.5); }
    for (let i = 0; i < 3; i++) { rr(c, 30 - i * 3, ty - 14 - i * 14, 100 + i * 8, 14, 3); c.fillStyle = ['#2a6f97', '#d6483f', '#e8b53a'][i]; c.fill(); ink(c, 3.5); }
    c.beginPath(); c.moveTo(60, ty - 56); c.lineTo(94, ty - 56); c.lineTo(90, ty - 76); c.lineTo(64, ty - 76); c.closePath(); c.fillStyle = '#fff'; c.fill(); ink(c, 3.5);
    c.fillStyle = 'rgba(255,255,255,.2)'; c.fillRect(-tw / 2 + 40, -th - tdp + 6, tw - 90, 5);
    return cv;
  }

  // ================= FOREGROUND (blurred) =================
  function paintFg() {
    const cv = mk(SW * R, 1200 * R), c = cv.getContext('2d'); c.scale(R, R);
    c.filter = 'blur(7px)'; plant(c, 1000, 1270, 1.3); plant(c, 3700, 1290, 1.4);
    c.filter = 'none'; c.fillStyle = 'rgba(8,4,20,.0)';
    return cv;
  }

  const LAY = { wall: paintWall(), floor: paintFloor(), mid: paintMid(), table: paintTable(), fg: paintFg() };

  // ================= CHARACTER CARDS =================
  const CARD_S = 1.5, cards = {};
  for (const n of ['man', 'woman', 'kid', 'oldman', 'oldwoman']) { const cv = mk(600 * CARD_S, 1000 * CARD_S); cards[n] = { cv, c: cv.getContext('2d') }; }
  function plane2d(c, flip) {
    c.save(); c.scale(flip ? -1 : 1, 1);
    c.beginPath(); c.ellipse(0, 0, 54, 14, 0, 0, 6.3); c.fillStyle = '#e5382f'; c.fill(); ink(c, 5);
    c.beginPath(); c.moveTo(-6, -2); c.lineTo(30, -2); c.strokeStyle = '#fff'; c.lineWidth = 5; c.stroke();
    c.beginPath(); c.moveTo(-50, -4); c.lineTo(-74, -34); c.lineTo(-62, -34); c.lineTo(-38, -4); c.closePath(); c.fillStyle = '#2d62d6'; c.fill(); ink(c, 4);
    c.beginPath(); c.ellipse(-4, 8, 14, 44, 0.12, 0, 6.3); c.fillStyle = '#f5c11c'; c.fill(); ink(c, 5);
    c.beginPath(); c.ellipse(-4, -12, 12, 38, -0.1, 0, 6.3); c.fillStyle = '#ffd84a'; c.fill(); ink(c, 5);
    c.beginPath(); c.ellipse(50, 0, 5, 30, 0, 0, 6.3); c.fillStyle = 'rgba(255,255,255,.55)'; c.fill(); // prop blur
    c.beginPath(); c.arc(54, 0, 5, 0, 6.3); c.fillStyle = INK; c.fill();
    c.restore();
  }
  function renderCard(name, ch, t) {
    const { c } = cards[name]; c.setTransform(1, 0, 0, 1, 0, 0); c.clearRect(0, 0, 600 * CARD_S, 1000 * CARD_S); c.setTransform(CARD_S, 0, 0, CARD_S, 0, 0);
    const pose = Object.assign({}, ch.pose, { flip: ch.flip });
    const g = draw(c, name, pose, t);
    if (name === 'kid') {
      const sp = SPECS.kid, P = armPts(sp, pose, 1, g);
      let hx = P.hx, hy = P.hy; // card coords before sp.scale/flip
      const tx = 300 + (hx - 300) * sp.scale * (ch.flip ? -1 : 1), ty = 975 + (hy - 975) * sp.scale;
      c.save(); c.translate(tx, ty - 6); c.rotate((ch.flip ? -1 : 1) * -0.12 + ch.pitch * 0.5 * (ch.flip ? -1 : 1) + ch.bank * 0.4); c.scale(1.35, 1.35); plane2d(c, ch.flip); c.restore();
      ch.hand = [tx, ty];
    }
  }

  // ================= CAMERA / SHOTS =================
  const kidPx = t => { let a = 0; for (let i = 0; i < 6; i++) { const k = state(t - i * 0.1).kid; a += sx(k.x, k.z); } return a / 6; };
  const eo = u => 1 - Math.pow(1 - clamp(u, 0, 1), 2.2), eio = u => { u = clamp(u, 0, 1); return u * u * (3 - 2 * u); };
  const SHOTS = [
    { a: 0, b: 6.6, cam: t => { const u = eio((t - 0) / 6.6); return { cx: lerp(1980, 2060, u), cy: lerp(575, 545, u), z: lerp(0.74, 0.86, u) }; } },
    { a: 6.6, b: 12.0, cam: t => { const u = eio((t - 6.6) / 5.4); return { cx: lerp(1760, 1500, u) * .35 + kidPx(t) * .65 * 0.8 + 0.2 * 1700 * 0, cy: 560, z: lerp(0.98, 1.1, u) }; } },
    { a: 12.0, b: 17.0, cam: t => { const u = eio((t - 12) / 5); return { cx: lerp(1790, 1690, u), cy: lerp(505, 470, u), z: lerp(1.32, 1.52, u) }; } },
    { a: 17.0, b: 22.4, cam: t => { const u = eio((t - 17) / 5.4); return { cx: lerp(2870, 2700, u), cy: 520, z: lerp(1.0, 1.1, u) }; } },
    { a: 22.4, b: 27.2, cam: t => { const u = eio((t - 22.4) / 4.8); return { cx: kidPx(t) * .72 + 2000 * .28, cy: 560, z: lerp(0.8, 0.86, u) }; } },
    { a: 27.2, b: 30.01, cam: t => { const u = eio((t - 27.2) / 2.8); return { cx: lerp(1870, 1840, u), cy: lerp(555, 520, u), z: lerp(0.98, 1.1, u) }; } },
  ];
  const XF = 0.12;

  // ================= RENDER =================
  function world(cam, X, Y, p) { return [W / 2 + (X - (CX0 + (cam.cx - CX0) * (p || 1))) * cam.z, H / 2 + (Y - cam.cy) * cam.z]; }
  function drawLayer(c, cv, cam, p, y0, blur) {
    c.save(); const ox = CX0 + (cam.cx - CX0) * p; c.translate(W / 2 - ox * cam.z, H / 2 + (y0 - cam.cy) * cam.z); c.scale(cam.z / R, cam.z / R);
    if (blur > 0.3) c.filter = `blur(${blur.toFixed(1)}px)`;
    c.drawImage(cv, 0, 0); c.restore();
  }

  function renderShot(c, t, cam) {
    const S = state(t);
    c.setTransform(1, 0, 0, 1, 0, 0); c.fillStyle = '#222'; c.fillRect(0, 0, W, H);
    const dof = clamp((cam.z - 1.05) * 7, 0, 5);
    drawLayer(c, LAY.wall, cam, 0.94, -400, dof);
    drawLayer(c, LAY.floor, cam, 1.0, 700, 0);
    // window light shaft on floor + across room (screen blend)
    c.save(); c.globalCompositeOperation = 'lighter';
    const w0 = world(cam, 420, 110, .94), w1 = world(cam, 1060, 560, .94);
    for (let k = 0; k < 3; k++) {
      const a0 = world(cam, 430 + k * 220, 130, .94), a1 = world(cam, 430 + k * 220 + 170, 130, .94), b1 = world(cam, 1700 + k * 330, 1020, 1), b0 = world(cam, 1330 + k * 330, 1020, 1);
      const g = c.createLinearGradient(a0[0], a0[1], b0[0], b0[1]); g.addColorStop(0, 'rgba(255,190,120,.16)'); g.addColorStop(1, 'rgba(255,170,100,.03)');
      c.fillStyle = g; c.beginPath(); c.moveTo(...a0); c.lineTo(...a1); c.lineTo(...b1); c.lineTo(...b0); c.closePath(); c.fill();
    }
    c.restore();
    drawLayer(c, LAY.mid, cam, 1.0, 0, 0);

    // sorted dynamic list
    const items = [];
    const chars = [['oldman', S.oldman], ['oldwoman', S.oldwoman], ['man', S.man], ['woman', S.woman], ['kid', S.kid]];
    for (const [n, ch] of chars) items.push({ z: ch.z, n, ch });
    items.push({ z: -0.55, table: true });
    items.sort((a, b) => a.z - b.z);
    for (const it of items) {
      if (it.table) { const fy = floorY(-0.55), s = scaleZ(-0.55) / 0.71 * 0.95; const [X, Y] = world(cam, sx(-1.3, -0.55), fy, 1); const ss = s * cam.z; c.save();
        c.fillStyle = 'rgba(10,5,30,.35)'; c.beginPath(); c.ellipse(X, Y + 4 * ss, 260 * ss, 34 * ss, 0, 0, 6.3); c.fill();
        c.translate(X, Y); c.scale(ss, ss); c.drawImage(LAY.table, -350, -330); c.restore(); continue; }
      const { ch, n } = it; renderCard(n, ch, t);
      const fy = floorY(ch.z), s = scaleZ(ch.z) * cam.z; const [X, Y] = world(cam, sx(ch.x, ch.z), fy, 1);
      c.save();
      c.fillStyle = 'rgba(10,5,30,.33)'; c.beginPath(); c.ellipse(X, Y + 3 * s, 120 * s * (n === 'kid' ? .8 : 1), 22 * s, 0, 0, 6.3); c.fill();
      // slight light tint: lamp/window warm side
      c.translate(X, Y); c.scale(s / CARD_S, s / CARD_S); c.drawImage(cards[n].cv, -300 * CARD_S, -975 * CARD_S);
      c.restore();
    }
    // plane trail
    { c.save(); c.globalCompositeOperation = 'lighter'; c.lineCap = 'round'; let prev = null;
      for (let k = 0; k <= 14; k++) { const st = state(t - k / 30).kid; const fy = floorY(st.z), s = scaleZ(st.z) * cam.z; const [X, Y] = world(cam, sx(st.x, st.z), fy, 1);
        const hp = [X + (st.vx >= 0 ? 1 : -1) * 70 * s * .6, Y - 700 * s * .85]; if (prev) { c.strokeStyle = `rgba(255,255,255,${.5 * (1 - k / 15)})`; c.lineWidth = 7 * s * (1 - k / 15); c.beginPath(); c.moveTo(...prev); c.lineTo(...hp); c.stroke(); } prev = hp; }
      c.restore(); }
    drawLayer(c, LAY.fg, cam, 1.18, 0, 0);

    // ---- light: lamp glow + warm key + vignette + motes ----
    const lamp = world(cam, sx(0.0, SOFA_Z) + 130, floorY(SOFA_Z) - 450, 1);
    c.save(); c.globalCompositeOperation = 'lighter';
    let g = c.createRadialGradient(lamp[0], lamp[1], 4, lamp[0], lamp[1], 520 * cam.z); g.addColorStop(0, 'rgba(255,214,130,.55)'); g.addColorStop(0.3, 'rgba(255,190,100,.18)'); g.addColorStop(1, 'rgba(255,170,90,0)'); c.fillStyle = g; c.fillRect(0, 0, W, H);
    const sc2 = world(cam, 3080, 330, .94); g = c.createRadialGradient(sc2[0], sc2[1], 4, sc2[0], sc2[1], 300 * cam.z); g.addColorStop(0, 'rgba(255,214,130,.35)'); g.addColorStop(1, 'rgba(255,170,90,0)'); c.fillStyle = g; c.fillRect(0, 0, W, H);
    const wl = world(cam, 740, 330, .94); g = c.createRadialGradient(wl[0], wl[1], 10, wl[0], wl[1], 800 * cam.z); g.addColorStop(0, 'rgba(255,170,110,.22)'); g.addColorStop(1, 'rgba(255,150,100,0)'); c.fillStyle = g; c.fillRect(0, 0, W, H);
    // dust motes
    for (let i = 0; i < 46; i++) { const px = (i * 977 + t * (8 + (i % 5) * 3) * 1.0) % 1800, py = ((i * 613) % 700) + Math.sin(t * .8 + i) * 18 - t * (4 + i % 4);
      const X = ((px + 500) ), Y = ((py % 700) + 700) % 700 + 120; const [mx, my] = world(cam, X + 400, Y + 100, .97); c.fillStyle = `rgba(255,235,200,${.2 + .25 * Math.abs(Math.sin(t + i))})`; c.beginPath(); c.arc(mx, my, 1.6 + (i % 3), 0, 6.3); c.fill(); }
    c.restore();
    c.save(); c.globalCompositeOperation = 'multiply'; g = c.createRadialGradient(W / 2, H / 2, H * .38, W / 2, H / 2, H * .95); g.addColorStop(0, 'rgba(255,255,255,1)'); g.addColorStop(1, 'rgba(120,100,150,1)'); c.fillStyle = g; c.fillRect(0, 0, W, H);
    g = c.createLinearGradient(0, H * .55, 0, H); g.addColorStop(0, 'rgba(255,255,255,1)'); g.addColorStop(1, 'rgba(190,175,215,1)'); c.fillStyle = g; c.fillRect(0, 0, W, H); c.restore();
  }

  window.renderFrame = function (f) {
    const t = f / 30;
    let si = SHOTS.findIndex(s => t >= s.a && t < s.b); if (si < 0) si = SHOTS.length - 1;
    const sh = SHOTS[si]; renderShot(bctx, t, sh.cam(t));
    // crossfade at cuts
    let alpha = 0, other = null;
    if (si + 1 < SHOTS.length && t > sh.b - XF) { other = SHOTS[si + 1]; alpha = (t - (sh.b - XF)) / (2 * XF); }
    else if (si > 0 && t < sh.a + XF) { other = SHOTS[si - 1]; alpha = 1 - (t - (sh.a - XF)) / (2 * XF); }
    octx.setTransform(1, 0, 0, 1, 0, 0); octx.filter = 'none';
    octx.filter = 'contrast(1.1) saturate(1.12)'; octx.globalAlpha = 1; octx.drawImage(buf, 0, 0);
    if (other) { renderShot(b2ctx, t, other.cam(clamp(t, other.a, other.b))); octx.globalAlpha = clamp(alpha, 0, 1); octx.drawImage(buf2, 0, 0); octx.globalAlpha = 1; }
    octx.filter = 'none';
    return true;
  };
  window.__ready = true;
})();
