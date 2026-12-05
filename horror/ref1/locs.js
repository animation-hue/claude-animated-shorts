// Reference project locations: 4 key paintings, 1920x1080, soft painterly 2D in our style (original compositions).
(function (G) {
  const W = 1920, H = 1080; let seed = 7; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  const mk = () => { const c = document.createElement('canvas'); c.width = W; c.height = H; return c; };
  const lg = (c, x0, y0, x1, y1, st) => { const g = c.createLinearGradient(x0, y0, x1, y1); st.forEach(([o, col]) => g.addColorStop(o, col)); return g; };
  const rg = (c, x, y, r0, r1, st) => { const g = c.createRadialGradient(x, y, r0, x, y, r1); st.forEach(([o, col]) => g.addColorStop(o, col)); return g; };
  const poly = (c, pts, fill, stroke, lw) => { c.beginPath(); c.moveTo(...pts[0]); for (let i = 1; i < pts.length; i++) c.lineTo(...pts[i]); c.closePath(); if (fill) { c.fillStyle = fill; c.fill(); } if (stroke) { c.strokeStyle = stroke; c.lineWidth = lw || 3; c.lineJoin = 'round'; c.stroke(); } };
  const rect = (c, x, y, w, h, f, s, lw) => poly(c, [[x, y], [x + w, y], [x + w, y + h], [x, y + h]], f, s, lw);
  const INK = 'rgba(26,19,48,.9)';
  function glow(c, x, y, r, col, a = 1, mode = 'lighter') { c.save(); c.globalCompositeOperation = mode; c.globalAlpha = a; c.fillStyle = rg(c, x, y, 0, r, [[0, col], [1, 'rgba(0,0,0,0)']]); c.fillRect(x - r, y - r, 2 * r, 2 * r); c.restore(); }
  function strokes(c, x, y, w, h, n, cols, len = 80, ang = 0.2, a = 0.07, lw = 5) { c.save(); c.beginPath(); c.rect(x, y, w, h); c.clip(); c.lineCap = 'round'; c.lineWidth = lw; for (let i = 0; i < n; i++) { const px = x + rnd() * w, py = y + rnd() * h, l = len * (0.4 + rnd()); c.strokeStyle = cols[Math.floor(rnd() * cols.length)]; c.globalAlpha = a * (0.5 + rnd()); c.beginPath(); c.moveTo(px, py); c.lineTo(px + Math.cos(ang) * l, py + Math.sin(ang) * l); c.stroke(); } c.restore(); }
  function grain(c, amt = .04) { for (let i = 0; i < 22000; i++) { c.fillStyle = `rgba(${rnd() < .5 ? '255,255,255' : '40,20,0'},${amt * rnd()})`; c.fillRect(rnd() * W, rnd() * H, 1 + rnd() * 3, 1 + rnd() * 2); } }
  function vig(c, a, col = '60,30,10') { c.save(); c.fillStyle = rg(c, W / 2, H / 2, H * .38, H * .98, [[0, `rgba(${col},0)`], [1, `rgba(${col},${a})`]]); c.fillRect(0, 0, W, H); c.restore(); }
  function finish(src, o = {}) { const out = mk(), c = out.getContext('2d'); c.filter = 'blur(.8px)'; c.drawImage(src, 0, 0); c.filter = 'none'; grain(c, .045); vig(c, o.vig == null ? .4 : o.vig, o.vcol); return out; }
  function rock(c, x, y, w, h, base, hi, lo, lw = 6) { c.beginPath(); c.moveTo(x, y + h); c.bezierCurveTo(x - w * .05, y + h * .3, x + w * .2, y, x + w * .5, y); c.bezierCurveTo(x + w * .85, y, x + w * 1.05, y + h * .35, x + w, y + h); c.closePath(); c.fillStyle = base; c.fill(); c.strokeStyle = INK; c.lineWidth = lw; c.stroke(); c.save(); c.clip(); c.fillStyle = hi; c.beginPath(); c.ellipse(x + w * .3, y + h * .25, w * .3, h * .22, -.4, 0, 6.3); c.fill(); c.fillStyle = lo; c.fillRect(x + w * .55, y, w, h); c.restore(); }
  function pine(c, x, y, h, col) { c.fillStyle = col; for (let k = 0; k < 4; k++) { const w = h * (.18 + k * .08), yy = y - h + k * h * .24; poly(c, [[x, yy], [x + w, yy + h * .3], [x - w, yy + h * .3]], col); } rect(c, x - 3, y - h * .12, 6, h * .12, col); }
  function acacia(c, x, y, s, col, trunk) { c.strokeStyle = trunk; c.lineWidth = 12 * s; c.lineCap = 'round'; c.beginPath(); c.moveTo(x, y); c.quadraticCurveTo(x + 6 * s, y - 60 * s, x - 6 * s, y - 120 * s); c.moveTo(x - 6 * s, y - 120 * s); c.lineTo(x - 50 * s, y - 150 * s); c.moveTo(x - 6 * s, y - 120 * s); c.lineTo(x + 56 * s, y - 156 * s); c.stroke(); c.fillStyle = col; for (const [dx, dy, rx] of [[-4, -168, 120], [-70, -150, 66], [76, -166, 74]]) { c.beginPath(); c.ellipse(x + dx * s, y + dy * s, rx * s, 24 * s, 0, 0, 6.3); c.fill(); } }
  function thornBush(c, x, y, s, flip = 1) { c.save(); c.translate(x, y); c.scale(flip * s, s); c.lineCap = 'round'; for (let i = 0; i < 26; i++) { const a = -Math.PI / 2 + (rnd() - .5) * 2.8, l = 90 + rnd() * 160; let px = (rnd() - .5) * 120, py = 0, cx = px, cy = py; c.strokeStyle = i % 3 ? '#4a3418' : '#6a4a22'; c.lineWidth = 5 - (i % 3); c.beginPath(); c.moveTo(px, py); const mx = px + Math.cos(a) * l * .5 + (rnd() - .5) * 30, my = py + Math.sin(a) * l * .5; const ex = px + Math.cos(a) * l, ey = py + Math.sin(a) * l; c.quadraticCurveTo(mx, my, ex, ey); c.stroke();
    for (let k = 1; k <= 4; k++) { const t = k / 5, tx = lerp3(px, mx, ex, t), ty = lerp3(py, my, ey, t); c.fillStyle = '#e8e2d2'; c.strokeStyle = '#2a1c0c'; c.lineWidth = 1.5; poly(c, [[tx, ty], [tx + (k % 2 ? 14 : -14), ty - 10], [tx + (k % 2 ? 4 : -4), ty + 4]], '#efe8d6', '#2a1c0c', 1.5); } } c.restore(); }
  const lerp3 = (a, b, c2, t) => (1 - t) * (1 - t) * a + 2 * (1 - t) * t * b + t * t * c2;
  const L = {};
  // ---- A: sunset mountains + cave ledge (wide establishing) ----
  L.A_SUNSET_CLIFF = () => { seed = 11; const s = mk(), c = s.getContext('2d');
    c.fillStyle = lg(c, 0, 0, 0, 620, [[0, '#e8602a'], [.35, '#f59a3a'], [.7, '#f9c860'], [1, '#fbe08a']]); c.fillRect(0, 0, W, 700);
    glow(c, 420, 330, 520, 'rgba(255,230,140,.9)'); c.fillStyle = '#fff2b0'; c.beginPath(); c.arc(420, 340, 46, 0, 6.3); c.fill();
    for (let i = 0; i < 6; i++) { c.fillStyle = `rgba(255,250,220,${.16})`; c.beginPath(); c.ellipse(900 + i * 120, 120 + (i % 3) * 60, 200, 22, 0, 0, 6.3); c.fill(); }
    // far mountains (purple, snow caps)
    const mt = [[0, 520], [160, 400], [300, 450], [520, 300], [700, 430], [860, 340], [1040, 450], [1240, 360], [1420, 470], [1500, 520]];
    poly(c, [[0, 640], ...mt, [1920, 640]], '#7a5aa8', INK, 3); poly(c, [[0, 640], [0, 520], [160, 400], [300, 450], [300, 640]], '#9a7ac4');
    for (const [px, py] of [[520, 300], [860, 340], [1240, 360], [160, 400]]) poly(c, [[px, py], [px - 60, py + 90], [px - 24, py + 70], [px, py + 100], [px + 30, py + 66], [px + 64, py + 90]], '#fdf4ee', 'rgba(26,19,48,.5)', 2);
    strokes(c, 0, 420, 1500, 220, 120, ['#5a3a88', '#c0a0e0'], 90, .35, .1);
    c.fillStyle = lg(c, 0, 520, 0, 700, [[0, 'rgba(250,180,100,0)'], [1, 'rgba(250,180,100,.7)']]); c.fillRect(0, 520, W, 180);
    // river valley + forest
    poly(c, [[0, 640], [W, 640], [W, 760], [0, 760]], '#4f6a3a'); for (let i = 0; i < 40; i++) pine(c, 40 + i * 48 + rnd() * 18, 690 + rnd() * 50, 90 + rnd() * 90, i % 2 ? '#2f4a30' : '#3a5a38');
    c.strokeStyle = '#8fc4d8'; c.lineWidth = 14; c.beginPath(); c.moveTo(0, 740); c.bezierCurveTo(300, 690, 500, 790, 820, 730); c.bezierCurveTo(1000, 700, 1100, 760, 1300, 720); c.stroke(); c.strokeStyle = 'rgba(255,230,160,.6)'; c.lineWidth = 4; c.stroke();
    // foreground ledge
    c.fillStyle = lg(c, 0, 740, 0, H, [[0, '#d98a48'], [1, '#a85a2a']]); c.beginPath(); c.moveTo(0, 800); c.bezierCurveTo(400, 760, 900, 790, 1400, 770); c.lineTo(1920, 760); c.lineTo(1920, H); c.lineTo(0, H); c.closePath(); c.fill(); c.strokeStyle = INK; c.lineWidth = 6; c.stroke();
    strokes(c, 0, 780, W, 300, 420, ['#f5b070', '#7a3a18'], 90, .05, .16, 6);
    // cliff + cave on the right
    c.beginPath(); c.moveTo(1380, 800); c.lineTo(1420, 400); c.bezierCurveTo(1480, 160, 1700, 20, 1920, 0); c.lineTo(1920, 820); c.closePath(); c.fillStyle = lg(c, 1400, 0, 1920, 0, [[0, '#d6905a'], [1, '#b8683a']]); c.fill(); c.strokeStyle = INK; c.lineWidth = 7; c.stroke();
    strokes(c, 1400, 0, 520, 820, 160, ['#f0b078', '#7a3a1a', '#e8c090'], 80, .25, .16, 6);
    for (let k = 0; k < 7; k++) { const yy = 120 + k * 100; c.strokeStyle = 'rgba(26,19,48,.45)'; c.lineWidth = 4; c.beginPath(); c.moveTo(1440 + k * 12, yy); c.quadraticCurveTo(1600, yy - 40 + (k % 2) * 80, 1900, yy + 20); c.stroke(); }
    c.beginPath(); c.ellipse(1740, 590, 180, 210, 0, 0, 6.3); c.fillStyle = '#1a0e0a'; c.fill(); c.strokeStyle = INK; c.lineWidth = 8; c.stroke(); glow(c, 1700, 640, 220, 'rgba(255,120,40,.18)');
    rock(c, 1300, 760, 220, 120, '#b86a38', '#e6a068', '#7a3a1a'); rock(c, 1650, 790, 260, 130, '#c07a44', '#eab080', '#7a3a1a');
    for (let i = 0; i < 14; i++) { const gx = 80 + rnd() * 1200, gy = 840 + rnd() * 200; c.strokeStyle = i % 2 ? '#c8a050' : '#9a7a30'; c.lineWidth = 4; for (let k = 0; k < 5; k++) { c.beginPath(); c.moveTo(gx + k * 5, gy); c.quadraticCurveTo(gx + k * 8 - 8, gy - 30, gx + k * 10 - 14, gy - 50 - rnd() * 16); c.stroke(); } }
    // pine branch top-left
    c.strokeStyle = '#2a3a22'; c.lineWidth = 8; c.beginPath(); c.moveTo(0, 60); c.quadraticCurveTo(120, 40, 260, 10); c.stroke(); for (let k = 0; k < 12; k++) { c.beginPath(); c.moveTo(20 + k * 20, 55 - k * 4); c.lineTo(10 + k * 20, 100 - k * 4); c.stroke(); }
    return finish(s, { vig: .35 }); };
  // ---- B: cave rock wall, sunset glow top-right (medium two-shot background) ----
  L.B_CAVE_WALL = () => { seed = 22; const s = mk(), c = s.getContext('2d');
    c.fillStyle = lg(c, 0, 0, W, H, [[0, '#b8703a'], [.5, '#d89452'], [1, '#e8b070']]); c.fillRect(0, 0, W, H);
    // sunset sky window top-right
    c.save(); c.beginPath(); c.moveTo(1400, 0); c.bezierCurveTo(1380, 200, 1500, 330, 1700, 360); c.bezierCurveTo(1800, 380, 1860, 330, 1920, 300); c.lineTo(1920, 0); c.closePath(); c.clip(); c.fillStyle = lg(c, 0, 0, 0, 400, [[0, '#f47a30'], [.5, '#fbb55a'], [1, '#fddc8a']]); c.fillRect(1300, 0, 700, 420); glow(c, 1800, 120, 300, 'rgba(255,240,170,.9)'); c.fillStyle = '#8a60a8'; poly(c, [[1500, 360], [1620, 240], [1720, 300], [1840, 180], [1920, 260], [1920, 420], [1500, 420]], '#8a60a8'); c.restore();
    c.beginPath(); c.moveTo(1400, 0); c.bezierCurveTo(1380, 200, 1500, 330, 1700, 360); c.bezierCurveTo(1800, 380, 1860, 330, 1920, 300); c.strokeStyle = INK; c.lineWidth = 8; c.stroke();
    // big rock slabs
    const slabs = [[0, 0, 520, 560, '#a8602e'], [300, 120, 640, 520, '#c27a42'], [820, 0, 640, 440, '#b86c38'], [0, 540, 900, 540, '#c98a4c'], [900, 440, 1020, 640, '#d29a58']];
    slabs.forEach(([x, y, w, h, col]) => { c.save(); c.beginPath(); c.moveTo(x + 60, y); c.bezierCurveTo(x + w * .5, y - 30, x + w - 80, y + 10, x + w, y + h * .3); c.bezierCurveTo(x + w + 20, y + h * .7, x + w - 40, y + h, x + w - 90, y + h); c.lineTo(x + 70, y + h); c.bezierCurveTo(x - 30, y + h * .8, x - 20, y + h * .2, x + 60, y); c.closePath(); c.fillStyle = col; c.fill(); c.strokeStyle = INK; c.lineWidth = 7; c.stroke(); c.clip(); c.fillStyle = 'rgba(255,220,160,.22)'; c.beginPath(); c.ellipse(x + w * .3, y + h * .3, w * .3, h * .3, -.3, 0, 6.3); c.fill(); c.fillStyle = 'rgba(60,20,10,.2)'; c.beginPath(); c.ellipse(x + w * .85, y + h * .8, w * .3, h * .35, .3, 0, 6.3); c.fill(); c.restore(); });
    strokes(c, 0, 0, W, H, 260, ['#f0c090', '#6a3418', '#e8a868'], 110, .3, .14, 6);
    for (let k = 0; k < 9; k++) { c.strokeStyle = 'rgba(26,19,48,.5)'; c.lineWidth = 3 + k % 3; c.beginPath(); let px = 100 + k * 190, py = 80 + (k % 4) * 200; c.moveTo(px, py); for (let j = 0; j < 4; j++) { px += (rnd() - .4) * 70; py += 40 + rnd() * 40; c.lineTo(px, py); } c.stroke(); }
    // foreground floor strip
    c.fillStyle = lg(c, 0, 900, 0, H, [[0, '#d2a068'], [1, '#a8683a']]); c.fillRect(0, 920, W, 160); c.strokeStyle = INK; c.lineWidth = 6; c.beginPath(); c.moveTo(0, 920); c.lineTo(W, 920); c.stroke();
    glow(c, 1700, 300, 800, 'rgba(255,170,80,.28)');
    return finish(s, { vig: .38 }); };
  // ---- C: laboratory with chalkboard ----
  L.C_LAB = () => { seed = 33; const s = mk(), c = s.getContext('2d');
    c.fillStyle = lg(c, 0, 0, 0, H, [[0, '#f7c98a'], [1, '#e8a25c']]); c.fillRect(0, 0, W, H); strokes(c, 0, 0, W, 800, 300, ['#fbe0b0', '#c88a48'], 120, .1, .12, 7);
    rect(c, 0, 760, W, 320, '#d89a5a'); c.strokeStyle = 'rgba(80,40,10,.4)'; c.lineWidth = 3; for (let i = 0; i < 9; i++) { c.beginPath(); c.moveTo(0, 790 + i * 34); c.lineTo(W, 790 + i * 34); c.stroke(); } rect(c, 0, 752, W, 14, '#8a5a30', INK, 3);
    // window light haze
    glow(c, 300, 120, 700, 'rgba(255,240,190,.55)');
    // shelves left with flasks
    for (const yy of [210, 440]) { rect(c, 0, yy, 360, 22, '#a8682c', INK, 5); rect(c, 0, yy + 22, 360, 10, 'rgba(60,20,0,.3)'); }
    const flask = (x, y, s2, col, kind) => { c.save(); c.translate(x, y); c.scale(s2, s2); if (kind === 'round') { c.beginPath(); c.arc(0, -40, 42, 0, 6.3); c.fillStyle = 'rgba(230,245,255,.55)'; c.fill(); c.strokeStyle = INK; c.lineWidth = 5; c.stroke(); rect(c, -12, -130, 24, 56, 'rgba(230,245,255,.55)', INK, 5); c.beginPath(); c.arc(0, -34, 36, .2, Math.PI - .2); c.closePath(); c.fillStyle = col; c.fill(); } else { poly(c, [[-12, -120], [12, -120], [12, -60], [46, 0], [-46, 0], [-12, -60]], 'rgba(230,245,255,.55)', INK, 5); poly(c, [[-26, -26], [26, -26], [46, 0], [-46, 0]], col); } c.fillStyle = 'rgba(255,255,255,.6)'; c.fillRect(-26, -50, 6, 22); c.restore(); };
    flask(60, 210, 1, '#ee8a2a', 'round'); flask(160, 210, .9, '#f4cf3a', 'cone'); flask(250, 210, .8, '#e85a3a', 'round'); flask(90, 440, .9, '#f4cf3a', 'cone'); flask(200, 440, 1, '#c8e07a', 'round'); flask(300, 440, .75, '#ee8a2a', 'cone');
    // left bench + burner
    rect(c, 0, 640, 520, 36, '#9a5a28', INK, 5); rect(c, 30, 676, 40, 190, '#7a4218', INK, 4); rect(c, 450, 676, 40, 190, '#7a4218', INK, 4); rect(c, 0, 676, 520, 18, 'rgba(0,0,0,.2)');
    flask(110, 640, 1.1, '#ee8a2a', 'cone'); rect(c, 250, 616, 20, 24, '#5a5a66', INK, 4); rect(c, 236, 604, 48, 14, '#7a7a88', INK, 4); poly(c, [[240, 640], [280, 640], [296, 650], [224, 650]], '#44444e', INK, 4);
    for (const [bx, by] of [[360, 640], [420, 640]]) flask(bx, by, .55, '#e8c040', 'round');
    // chalkboard
    rect(c, 790, 70, 1090, 520, '#8a5a2c', INK, 8); rect(c, 812, 92, 1046, 476, '#4f5a50', INK, 5); strokes(c, 812, 92, 1046, 476, 260, ['#7a867a', '#3a443c'], 120, .1, .18, 8);
    rect(c, 790, 580, 1090, 24, '#8a5a2c', INK, 5); for (const bx of [920, 1000]) rect(c, bx, 566, 54, 14, '#f4f0e0', INK, 3);
    // chalk drawings: crossed-out ape + human outline + red ?
    c.save(); c.strokeStyle = 'rgba(248,244,228,.82)'; c.lineWidth = 4; c.lineCap = 'round'; c.lineJoin = 'round';
    c.beginPath(); c.ellipse(1060, 250, 38, 40, 0, 0, 6.3); c.moveTo(1010, 300); c.bezierCurveTo(960, 340, 950, 460, 980, 520); c.moveTo(1110, 300); c.bezierCurveTo(1160, 340, 1170, 460, 1140, 520); c.moveTo(1010, 300); c.lineTo(1110, 300); c.moveTo(980, 520); c.lineTo(1020, 540); c.moveTo(1140, 520); c.lineTo(1100, 540); c.stroke();
    for (let k = 0; k < 40; k++) { c.beginPath(); const x = 975 + rnd() * 170, y = 310 + rnd() * 210; c.moveTo(x, y); c.lineTo(x + 5, y + 14); c.stroke(); }
    c.beginPath(); c.arc(1400, 230, 28, 0, 6.3); c.moveTo(1400, 258); c.lineTo(1400, 420); c.moveTo(1400, 290); c.lineTo(1340, 380); c.moveTo(1400, 290); c.lineTo(1460, 380); c.moveTo(1400, 420); c.lineTo(1370, 540); c.moveTo(1400, 420); c.lineTo(1430, 540); c.stroke();
    c.strokeStyle = '#e8483a'; c.lineWidth = 12; c.beginPath(); c.moveTo(930, 180); c.lineTo(1200, 560); c.moveTo(1200, 180); c.lineTo(930, 560); c.stroke();
    c.strokeStyle = '#e8483a'; c.lineWidth = 14; c.beginPath(); c.arc(1700, 250, 62, Math.PI * 1.1, Math.PI * 2.55); c.lineTo(1700, 410); c.stroke(); c.fillStyle = '#e8483a'; c.beginPath(); c.arc(1700, 480, 12, 0, 6.3); c.fill();
    c.restore();
    // right bench
    rect(c, 1700, 650, 220, 30, '#9a5a28', INK, 5); rect(c, 1716, 680, 34, 200, '#7a4218', INK, 4);
    return finish(s, { vig: .32 }); };
  // ---- D: golden savanna ----
  L.D_SAVANNA = () => { seed = 44; const s = mk(), c = s.getContext('2d');
    c.fillStyle = lg(c, 0, 0, 0, 560, [[0, '#f9d86a'], [.6, '#fbe9a0'], [1, '#fdf2c8']]); c.fillRect(0, 0, W, 600);
    // swirling sun
    glow(c, 600, 170, 560, 'rgba(255,250,200,.95)'); for (let r = 130; r > 20; r -= 20) { c.strokeStyle = `rgba(255,235,150,${.18})`; c.lineWidth = 8; c.beginPath(); c.arc(600, 170, r + 30, 0, 6.3); c.stroke(); }
    c.fillStyle = '#fffbe0'; c.beginPath(); c.arc(600, 170, 96, 0, 6.3); c.fill();
    for (let i = 0; i < 4; i++) { c.fillStyle = 'rgba(255,255,230,.35)'; c.beginPath(); c.ellipse(1200 + i * 150, 110 + i * 40, 220, 18, 0, 0, 6.3); c.fill(); }
    // hills + horizon haze
    poly(c, [[0, 520], [300, 470], [620, 520], [900, 480], [1300, 520], [1700, 470], [1920, 500], [1920, 600], [0, 600]], '#9fb0b8'); poly(c, [[0, 560], [500, 520], [900, 560], [1500, 520], [1920, 550], [1920, 620], [0, 620]], '#c4c8b0');
    acacia(c, 190, 590, 1.0, '#6a8a44', '#4a3418'); acacia(c, 860, 600, .6, '#7a9a4c', '#4a3418'); acacia(c, 1740, 590, 1.1, '#6a8a44', '#4a3418'); acacia(c, 1330, 604, .45, '#8aa456', '#4a3418');
    // grass field
    c.fillStyle = lg(c, 0, 590, 0, H, [[0, '#e8c050'], [.5, '#e8a830'], [1, '#c8801c']]); c.fillRect(0, 590, W, 490);
    strokes(c, 0, 590, W, 490, 500, ['#f6dc78', '#a86a14', '#f0c850'], 60, -.12, .3, 5);
    c.strokeStyle = 'rgba(160,100,30,.45)'; c.lineWidth = 3; for (let i = 0; i < 160; i++) { const x = rnd() * W, y = 620 + rnd() * 440; c.beginPath(); c.moveTo(x, y); c.quadraticCurveTo(x + 5, y - 22, x + 12, y - 40 - rnd() * 20); c.stroke(); }
    // worn path
    c.fillStyle = 'rgba(190,120,40,.35)'; c.beginPath(); c.ellipse(900, 900, 1100, 120, 0, 0, 6.3); c.fill();
    // thorn bushes fore + mid
    thornBush(c, 70, H - 10, 1.5, 1); thornBush(c, 330, H + 20, 1.1, -1); thornBush(c, 1780, H - 20, 1.6, -1); thornBush(c, 1520, H + 10, 1.0, 1); thornBush(c, 700, 700, .5, 1); thornBush(c, 1250, 690, .45, -1);
    glow(c, 600, 170, 900, 'rgba(255,230,150,.3)');
    return finish(s, { vig: .28 }); };
  G.REFLOCS = L;
})(window);
