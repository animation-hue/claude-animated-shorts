// Chhat par 6 Murtiyan: HORIZONTAL 1920x1080 painted locations, several camera angles each. Statues are solid stone.
(function (G) {
  const W = 1920, H = 1080; let seed = 7; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  const mk = (w = W, h = H) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; };
  const lg = (c, x0, y0, x1, y1, st) => { const g = c.createLinearGradient(x0, y0, x1, y1); st.forEach(([o, col]) => g.addColorStop(o, col)); return g; };
  const rg = (c, x, y, r0, r1, st) => { const g = c.createRadialGradient(x, y, r0, x, y, r1); st.forEach(([o, col]) => g.addColorStop(o, col)); return g; };
  const INK = 'rgba(14,10,30,.9)';
  const poly = (c, pts, fill, stroke, lw) => { c.beginPath(); c.moveTo(...pts[0]); for (let i = 1; i < pts.length; i++) c.lineTo(...pts[i]); c.closePath(); if (fill) { c.fillStyle = fill; c.fill(); } if (stroke) { c.strokeStyle = stroke; c.lineWidth = lw || 4; c.lineJoin = 'round'; c.stroke(); } };
  const rect = (c, x, y, w, h, fill, stroke, lw) => poly(c, [[x, y], [x + w, y], [x + w, y + h], [x, y + h]], fill, stroke, lw);
  const ell = (c, x, y, rx, ry, fill, stroke, lw) => { c.beginPath(); c.ellipse(x, y, rx, ry, 0, 0, 6.3); if (fill) { c.fillStyle = fill; c.fill(); } if (stroke) { c.strokeStyle = stroke; c.lineWidth = lw || 4; c.stroke(); } };
  const glow = (c, x, y, r, col, a = 1) => { c.save(); c.globalCompositeOperation = 'lighter'; c.globalAlpha = a; c.fillStyle = rg(c, x, y, 0, r, [[0, col], [1, 'rgba(0,0,0,0)']]); c.fillRect(x - r, y - r, 2 * r, 2 * r); c.restore(); };
  function strokes(c, x, y, w, h, n, cols, len = 80, ang = 0.2, a = 0.07) { c.save(); c.beginPath(); c.rect(x, y, w, h); c.clip(); c.lineCap = 'round'; for (let i = 0; i < n; i++) { const px = x + rnd() * w, py = y + rnd() * h, l = len * (0.4 + rnd()); c.strokeStyle = cols[Math.floor(rnd() * cols.length)]; c.globalAlpha = a * (0.4 + rnd()); c.lineWidth = 3 + rnd() * 9; c.beginPath(); c.moveTo(px, py); c.lineTo(px + Math.cos(ang) * l, py + Math.sin(ang) * l); c.stroke(); } c.restore(); }
  function blotches(c, x, y, w, h, n, cols, a = .25) { c.save(); c.beginPath(); c.rect(x, y, w, h); c.clip(); for (let i = 0; i < n; i++) { const px = x + rnd() * w, py = y + rnd() * h, r = 20 + rnd() * 70; c.globalAlpha = a * (.3 + rnd()); c.fillStyle = cols[Math.floor(rnd() * cols.length)]; c.beginPath(); c.ellipse(px, py, r, r * (.5 + rnd() * .7), rnd() * 3, 0, 6.3); c.fill(); } c.restore(); }
  function peel(c, x, y, w, h, n, under, edge) { c.save(); c.beginPath(); c.rect(x, y, w, h); c.clip(); for (let i = 0; i < n; i++) { const px = x + rnd() * w, py = y + rnd() * h, r = 14 + rnd() * 46; c.fillStyle = under; c.beginPath(); c.moveTo(px, py); for (let k = 1; k < 8; k++) { const a = k / 8 * 6.28, rr = r * (.55 + rnd() * .7); c.lineTo(px + Math.cos(a) * rr, py + Math.sin(a) * rr * .8); } c.closePath(); c.fill(); c.strokeStyle = edge; c.lineWidth = 3; c.stroke(); } c.restore(); }
  function cracks(c, x, y, w, h, n) { c.save(); c.beginPath(); c.rect(x, y, w, h); c.clip(); c.strokeStyle = 'rgba(30,25,20,.5)'; c.lineWidth = 3; for (let i = 0; i < n; i++) { let px = x + rnd() * w, py = y + rnd() * h * .6; c.beginPath(); c.moveTo(px, py); for (let k = 0; k < 6; k++) { px += (rnd() - .5) * 30; py += 22 + rnd() * 40; c.lineTo(px, py); } c.stroke(); } c.restore(); }
  function stars(c, n, ymax) { for (let i = 0; i < n; i++) { c.fillStyle = `rgba(220,230,255,${.25 + rnd() * .6})`; c.beginPath(); c.arc(rnd() * W, rnd() * ymax, rnd() < .1 ? 2.2 : 1.1, 0, 6.3); c.fill(); } }
  function finish(src, o = {}) { const out = mk(), c = out.getContext('2d'); c.filter = 'blur(0.8px)'; c.drawImage(src, 0, 0); c.filter = 'none';
    for (let i = 0; i < 40000; i++) { c.fillStyle = `rgba(${rnd() < .5 ? '255,255,255' : '0,0,10'},${(o.grain || .05) * rnd()})`; c.fillRect(rnd() * W, rnd() * H, 1 + rnd() * 3, 1 + rnd() * 2); }
    c.fillStyle = rg(c, W / 2, H / 2, H * .35, H * .98, [[0, 'rgba(0,0,0,0)'], [1, `rgba(${o.vcol || '4,3,14'},${o.vig == null ? .6 : o.vig})`]]); c.fillRect(0, 0, W, H); return out; }
  const L = {}, P = {};

  // ================= SOLID STONE STATUES =================
  // o.type: mother | father | child | sister | elder | uncle ; o.back: seen from behind ; fully opaque painted stone
  function statue(c, x, y, k, o = {}) {
    const T = o.type || 'mother', back = !!o.back, child = T === 'child';
    const h = child ? 190 : T === 'elder' ? 300 : T === 'father' || T === 'uncle' ? 380 : 350, w = child ? 58 : T === 'father' || T === 'uncle' ? 100 : 84;
    c.save(); c.translate(x, y); c.scale(k, k);
    const g = lg(c, -w, 0, w, 0, [[0, '#c9c6bc'], [.5, '#9d9a92'], [1, '#5b5a60']]), gd = lg(c, -w, 0, w, 0, [[0, '#a9a69c'], [.5, '#7d7a74'], [1, '#46454c']]);
    // plinth (two solid steps)
    rect(c, -w * 1.5, -30, w * 3, 30, lg(c, -w, 0, w, 0, [[0, '#8e8b84'], [1, '#4a4a52']]), INK, 5);
    rect(c, -w * 1.2, -62, w * 2.4, 34, lg(c, -w, 0, w, 0, [[0, '#a09d95'], [1, '#55555c']]), INK, 5);
    const fy = -62, shY = fy - h * .74, hy = fy - h * .88, hr = child ? 34 : h * .1;
    c.save();
    // body
    c.beginPath(); c.moveTo(-w * .55, fy); c.lineTo(-w * .62, shY + 40); c.quadraticCurveTo(-w * .9, shY + 4, -w * .5, shY - 6); c.lineTo(w * .5, shY - 6); c.quadraticCurveTo(w * .9, shY + 4, w * .62, shY + 40); c.lineTo(w * .55, fy); c.closePath();
    c.fillStyle = g; c.fill(); c.strokeStyle = INK; c.lineWidth = 5; c.stroke();
    c.save(); c.clip();
    // clothing folds
    c.strokeStyle = 'rgba(30,28,34,.38)'; c.lineWidth = 4;
    const fl = T === 'mother' || T === 'elder' || T === 'sister' ? 7 : 5; for (let i = 0; i < fl; i++) { const fx = -w * .45 + i * (w * .9 / (fl - 1)); c.beginPath(); c.moveTo(fx * .6, shY + 30); c.quadraticCurveTo(fx * 1.1 + (i % 2 ? 6 : -6), (shY + fy) / 2, fx, fy); c.stroke(); }
    if (T === 'mother' || T === 'elder' || T === 'sister') { c.fillStyle = gd; poly(c, [[-w * .6, shY + 20], [w * .25, shY - 2], [w * .6, fy - 60], [w * .1, fy - 40]], gd); c.strokeStyle = INK; c.lineWidth = 3; c.stroke(); }
    if (T === 'father' || T === 'uncle') { c.fillStyle = gd; rect(c, -w * .8, fy - h * .3, w * 1.6, h * .3, gd); c.strokeStyle = INK; c.lineWidth = 3; c.strokeRect(-w * .8, fy - h * .3, w * 1.6, h * .3); }
    // moss at the base
    for (let i = 0; i < 9; i++) { c.fillStyle = `rgba(70,100,60,${.35 + rnd() * .25})`; c.beginPath(); c.ellipse(-w * .5 + rnd() * w, fy - rnd() * 40, 12 + rnd() * 20, 8 + rnd() * 10, 0, 0, 6.3); c.fill(); }
    c.fillStyle = 'rgba(0,0,0,.18)'; c.fillRect(w * .1, shY - 10, w, h); c.fillStyle = 'rgba(255,255,255,.12)'; c.fillRect(-w, shY - 10, w * .3, h);
    c.restore();
    // arms: folded hands (front) / back of the shoulders
    if (!back) { for (const s of [-1, 1]) { c.beginPath(); c.moveTo(s * w * .58, shY + 30); c.quadraticCurveTo(s * w * .7, shY + 110, s * w * .18, shY + 96); c.lineWidth = 17; c.strokeStyle = INK; c.lineCap = 'round'; c.stroke(); c.lineWidth = 11; c.strokeStyle = s < 0 ? '#bdbab0' : '#85837e'; c.stroke(); } rect(c, -w * .2, shY + 80, w * .4, 32, '#a9a69c', INK, 4); }
    // neck + head
    rect(c, -hr * .35, hy + hr * .8, hr * .7, hr * .8, '#a09d95', INK, 4);
    c.beginPath(); c.ellipse(0, hy, hr * .95, hr * 1.12, 0, 0, 6.3); c.fillStyle = lg(c, -hr, 0, hr, 0, [[0, '#cfccc2'], [.55, '#a6a39a'], [1, '#64636a']]); c.fill(); c.strokeStyle = INK; c.lineWidth = 5; c.stroke();
    // hair / coverings
    const hairC = '#6c6a66';
    if (T === 'mother' || T === 'elder' || T === 'sister') { // pallu over head
      c.beginPath(); c.moveTo(-hr * 1.05, hy + hr * .5); c.quadraticCurveTo(-hr * 1.25, hy - hr * 1.5, 0, hy - hr * 1.32); c.quadraticCurveTo(hr * 1.25, hy - hr * 1.5, hr * 1.05, hy + hr * .5); c.lineTo(hr * .78, hy + hr * 1.5); c.lineTo(hr * .62, hy - hr * .35); c.quadraticCurveTo(0, hy - hr * .78, -hr * .62, hy - hr * .35); c.lineTo(-hr * .78, hy + hr * 1.5); c.closePath(); c.fillStyle = back ? gd : '#8d8a84'; c.fill(); c.strokeStyle = INK; c.lineWidth = 5; c.stroke();
      if (back) { c.fillStyle = gd; c.beginPath(); c.ellipse(0, hy, hr * 1.02, hr * 1.14, 0, 0, 6.3); c.fill(); c.stroke(); }
    } else if (T === 'child') { c.beginPath(); c.ellipse(0, hy - hr * .35, hr * 1.0, hr * .72, 0, Math.PI, 6.3); c.fillStyle = hairC; c.fill(); c.strokeStyle = INK; c.lineWidth = 4; c.stroke(); ell(c, 0, hy - hr * 1.12, hr * .26, hr * .26, hairC, INK, 3); }
    else { c.beginPath(); c.ellipse(0, hy - hr * .42, hr * 1.02, hr * .78, 0, Math.PI, 6.3); c.fillStyle = hairC; c.fill(); c.strokeStyle = INK; c.lineWidth = 4; c.stroke(); if (back) { c.beginPath(); c.ellipse(0, hy, hr * 1.0, hr * 1.1, 0, 0, 6.3); c.fillStyle = hairC; c.fill(); c.stroke(); } }
    if (T === 'sister') { c.beginPath(); c.moveTo(hr * .9, hy + hr * .3); c.bezierCurveTo(hr * 1.9, hy + hr * 1.5, hr * 1.2, shY + 80, hr * 1.5, fy - 80); c.lineWidth = 20; c.strokeStyle = INK; c.stroke(); c.lineWidth = 13; c.strokeStyle = '#8a8780'; c.stroke(); }
    if (T === 'elder') { ell(c, 0, hy - hr * 1.3, hr * .5, hr * .42, '#8a8780', INK, 4); }
    // carved face (front)
    if (!back) {
      for (const s of [-1, 1]) { ell(c, s * hr * .42, hy - hr * .02, hr * .2, hr * .15, '#1f1e26'); ell(c, s * hr * .42, hy - hr * .06, hr * .07, hr * .07, 'rgba(255,255,255,.35)'); c.strokeStyle = 'rgba(30,28,34,.7)'; c.lineWidth = 4; c.beginPath(); c.moveTo(s * hr * .72, hy - hr * .32); c.lineTo(s * hr * .18, hy - hr * .26); c.stroke(); }
      c.strokeStyle = 'rgba(30,28,34,.6)'; c.lineWidth = 4; c.beginPath(); c.moveTo(0, hy - hr * .1); c.lineTo(-hr * .1, hy + hr * .32); c.lineTo(hr * .1, hy + hr * .34); c.stroke();
      c.lineWidth = 5; c.beginPath(); c.moveTo(-hr * .3, hy + hr * .62); c.quadraticCurveTo(0, hy + hr * (T === 'child' ? .82 : .66), hr * .3, hy + hr * .62); c.stroke();
      if (T === 'father' || T === 'uncle') { c.fillStyle = '#5a5855'; c.beginPath(); c.moveTo(0, hy + hr * .4); c.bezierCurveTo(-hr * .5, hy + hr * .2, -hr * .85, hy + hr * .5, -hr * .8, hy + hr * .72); c.bezierCurveTo(-hr * .4, hy + hr * .56, hr * .4, hy + hr * .56, hr * .8, hy + hr * .72); c.bezierCurveTo(hr * .85, hy + hr * .5, hr * .5, hy + hr * .2, 0, hy + hr * .4); c.fill(); c.strokeStyle = INK; c.lineWidth = 3; c.stroke(); }
      if (T === 'elder') for (const s of [-1, 1]) ell(c, s * hr * .42, hy - hr * .02, hr * .32, hr * .3, 'rgba(0,0,0,0)', '#3a3a42', 4);
    }
    // cracks + weathering on head/body
    c.strokeStyle = 'rgba(25,22,28,.55)'; c.lineWidth = 3; c.beginPath(); c.moveTo(-hr * .1, hy - hr * 1.0); c.lineTo(hr * .15, hy - hr * .5); c.lineTo(hr * .05, hy - hr * .2); c.stroke(); c.beginPath(); c.moveTo(w * .2, shY + 10); c.lineTo(w * .05, shY + 80); c.lineTo(w * .22, shY + 150); c.stroke();
    c.restore(); c.restore();
  }
  const ROSTER = [['mother', 0], ['father', 0], ['child', 0], ['sister', 0], ['elder', 0], ['uncle', 0]];
  function parapet(c, y, h, col1 = '#8f8570', col2 = '#5a5242') { rect(c, 0, y, W, h, lg(c, 0, y, 0, y + h, [[0, col1], [1, col2]]), INK, 5); for (let i = 0; i < 40; i++) rect(c, 12 + i * 50, y + 14, 4, h - 28, 'rgba(0,0,0,.22)'); rect(c, 0, y - 14, W, 22, '#a89e88', INK, 4); }
  function dawnSky(c, y1) { c.fillStyle = lg(c, 0, 0, 0, y1, [[0, '#8fa2b6'], [1, '#d6d9d4']]); c.fillRect(0, 0, W, y1); blotches(c, 0, 0, W, y1, 26, ['#ffffff', '#7e8ea0'], .2); for (let i = 0; i < 9; i++) { const bx = 100 + rnd() * 1700, by = 80 + rnd() * 220; c.strokeStyle = '#1e1e28'; c.lineWidth = 3; c.beginPath(); c.moveTo(bx, by); c.quadraticCurveTo(bx + 8, by - 10, bx + 16, by); c.quadraticCurveTo(bx + 24, by - 10, bx + 32, by); c.stroke(); } }
  function waterTank(c, x, y, s = 1) { c.save(); c.translate(x, y); c.scale(s, s); rect(c, 20, 150, 26, 120, '#6a5a4a', INK, 4); rect(c, 214, 150, 26, 120, '#6a5a4a', INK, 4); rect(c, 0, 90, 260, 70, lg(c, 0, 0, 260, 0, [[0, '#2a3a48'], [.5, '#4a5e70'], [1, '#1a2430']]), INK, 5); ell(c, 130, 90, 130, 22, '#34485a', INK, 4); c.restore(); }

  // ---------------- B1 ROOF / HOUSE ----------------
  L.B1a_HOUSE_FACADE_WIDE = () => { seed = 11; const s = mk(), c = s.getContext('2d'); dawnSky(c, 700); c.save(); c.translate(960, 1080); c.scale(.82, .82); c.translate(-960, -1080);
    rect(c, -300, 230, 720, 850, '#7e7a74', INK, 5); rect(c, 1500, 180, 720, 900, '#8a8680', INK, 5); strokes(c, -300, 230, 720, 850, 120, ['#5e5a56', '#9e9a92'], 90, 1.5, .1); strokes(c, 1500, 180, 720, 900, 120, ['#5e5a56', '#9e9a92'], 90, 1.5, .1);
    rect(c, 420, 300, 1080, 780, '#a49a84', INK, 6); strokes(c, 420, 300, 1080, 780, 300, ['#7e745e', '#c4baa2', '#5a5242'], 110, 1.55, .1); peel(c, 420, 300, 1080, 780, 36, '#867b66', 'rgba(40,30,20,.35)'); cracks(c, 420, 300, 1080, 780, 12);
    parapet(c, 262, 60); ROSTER.forEach(([t], i) => statue(c, 520 + i * 176, 262, 0.62, { type: t }));
    for (let r = 0; r < 2; r++) for (let q = 0; q < 4; q++) { const wx = 480 + q * 250, wy = 410 + r * 300; rect(c, wx, wy, 150, 210, '#2a2420', INK, 5); rect(c, wx + 8, wy + 8, 134, 194, r === 1 && q === 2 ? '#c8a040' : '#171a22'); for (let b = 1; b < 5; b++) rect(c, wx + b * 27, wy + 8, 4, 194, '#3a3430'); rect(c, wx - 14, wy + 210, 178, 16, '#6a604e', INK, 3); }
    rect(c, 880, 800, 160, 280, '#2a1c14', INK, 5); rect(c, 890, 812, 140, 268, '#4a2f1e'); c.restore();
    c.fillStyle = lg(c, 0, 900, 0, H, [[0, 'rgba(90,100,110,0)'], [1, 'rgba(30,34,44,.7)']]); c.fillRect(0, 900, W, 180);
    return finish(s, { vcol: '16,18,28', vig: .5 }); };
  L.B1b_TERRACE_STATUES_FRONT = () => { seed = 12; const s = mk(), c = s.getContext('2d'); dawnSky(c, 760);
    for (let i = 0; i < 9; i++) { const bx = i * 240 + rnd() * 60, bh = 80 + rnd() * 150; rect(c, bx, 640 - bh, 150 + rnd() * 80, bh + 200, '#8e949a'); } waterTank(c, 1480, 330, 1.1);
    rect(c, 0, 790, W, 290, lg(c, 0, 790, 0, H, [[0, '#9a907a'], [1, '#4a4030']]), INK, 5); strokes(c, 0, 790, W, 290, 200, ['#b4aa92', '#3a3226'], 130, 0.05, .1); cracks(c, 0, 800, W, 280, 10);
    parapet(c, 700, 100);
    ROSTER.forEach(([t], i) => statue(c, 190 + i * 308, 790, 1.12, { type: t }));
    return finish(s, { vcol: '16,18,28', vig: .5 }); };
  L.B1c_TERRACE_FROM_BEHIND = () => { seed = 13; const s = mk(), c = s.getContext('2d'); dawnSky(c, 620);
    for (let i = 0; i < 12; i++) { const bx = i * 170 + rnd() * 40, bh = 60 + rnd() * 160; rect(c, bx, 560 - bh, 120 + rnd() * 70, bh + 140, `rgb(${120 + rnd() * 30},${124 + rnd() * 24},${130 + rnd() * 22})`, INK, 3); for (let k = 0; k < 3; k++) rect(c, bx + 20 + k * 36, 560 - bh + 24, 20, 28, 'rgba(30,30,40,.6)'); }
    rect(c, 0, 640, W, 440, lg(c, 0, 640, 0, H, [[0, '#a09680'], [1, '#463c2e']]), INK, 5); strokes(c, 0, 640, W, 440, 240, ['#b8ae96', '#3a3226'], 130, 0.05, .1);
    rect(c, 0, 600, W, 70, '#8f8570', INK, 5); rect(c, 0, 590, W, 18, '#a89e88', INK, 4);
    ROSTER.forEach(([t], i) => statue(c, 220 + i * 296, 960, 1.35, { type: t, back: true }));
    return finish(s, { vcol: '16,18,28', vig: .5 }); };
  L.B1d_STATUE_FACES_CLOSE = () => { seed = 14; const s = mk(), c = s.getContext('2d'); c.fillStyle = lg(c, 0, 0, 0, H, [[0, '#9aa8b6'], [1, '#d4d6d0']]); c.fillRect(0, 0, W, H); blotches(c, 0, 0, W, H, 24, ['#ffffff', '#7e8ea0'], .2);
    [['mother', 360, 1330, 2.5], ['child', 960, 1330, 3.6], ['elder', 1560, 1330, 2.7]].forEach(([t, x, y, k]) => statue(c, x, y, k, { type: t })); return finish(s, { vcol: '16,18,28', vig: .5 }); };
  L.B1e_TERRACE_NIGHT_LOW = () => { seed = 15; const s = mk(), c = s.getContext('2d'); c.fillStyle = lg(c, 0, 0, 0, H, [[0, '#04061a'], [1, '#26355f']]); c.fillRect(0, 0, W, H); stars(c, 160, 560); glow(c, 1500, 220, 340, 'rgba(210,225,255,.4)'); ell(c, 1500, 220, 70, 70, '#e6ecfa');
    c.fillStyle = 'rgba(0,0,0,.28)'; rect(c, 0, 900, W, 180, '#1e2542', INK, 5); rect(c, 0, 880, W, 26, '#2e3858', INK, 4);
    ROSTER.forEach(([t], i) => statue(c, 190 + i * 308, 940, 1.5, { type: t }));
    c.save(); c.globalAlpha = .22; c.fillStyle = '#0a1030'; c.fillRect(0, 0, W, H); c.restore(); glow(c, 960, 620, 900, 'rgba(110,130,200,.14)');
    return finish(s, { vcol: '2,3,12', vig: .65 }); };

  // ---------------- B2 CHAURAHA ----------------
  function nightSky(c, y1) { c.fillStyle = lg(c, 0, 0, 0, y1, [[0, '#04061a'], [1, '#1a2244']]); c.fillRect(0, 0, W, y1); stars(c, 130, y1 * .8); glow(c, 1560, 170, 260, 'rgba(230,230,255,.35)'); ell(c, 1560, 170, 54, 54, '#dfe4f2'); }
  function houseRow(c, y, hmin, hmax, litP) { let x = -30; while (x < W) { const w = 230 + rnd() * 160, h = hmin + rnd() * (hmax - hmin), col = ['#241f33', '#1b1a2c', '#2a2438'][Math.floor(rnd() * 3)]; rect(c, x, y - h, w, h + 400, col, INK, 4); strokes(c, x, y - h, w, h, 50, ['#3a3250', '#120f22'], 80, 1.5, .1); for (let r = 0; r < 3; r++) for (let q = 0; q < Math.floor(w / 90); q++) { const lit = rnd() < litP; rect(c, x + 22 + q * 80, y - h + 34 + r * 100, 46, 64, lit ? '#c8a050' : '#0c0a18', INK, 3); if (lit) glow(c, x + 45 + q * 80, y - h + 66 + r * 100, 60, 'rgba(255,190,90,.25)'); } x += w + 10; } }
  function lamp(c, x, y, s = 1, lit = true) { c.save(); c.translate(x, y); c.scale(s, s); rect(c, -12, 0, 24, 560, '#15131e', INK, 3); rect(c, -12, -6, 170, 16, '#15131e', INK, 3); poly(c, [[130, 8], [182, 8], [170, 44], [142, 44]], lit ? '#ffd88a' : '#444', INK, 3); c.restore(); if (lit) { glow(c, x + 156 * s, y + 50 * s, 420 * s, 'rgba(255,190,90,.55)'); c.save(); c.globalAlpha = .3; poly(c, [[x + 140 * s, y + 44 * s], [x + 172 * s, y + 44 * s], [x + 400 * s, y + 620 * s], [x - 80 * s, y + 620 * s]], 'rgba(255,200,110,1)'); c.restore(); } }
  function thaali(c, px, py, s = 1, lit = true) { c.save(); c.translate(px, py); c.scale(s, s);
    ell(c, 0, 30, 230, 48, 'rgba(0,0,0,.45)'); ell(c, 0, 0, 210, 58, '#b8a070', INK, 5); ell(c, 0, -6, 172, 40, '#e8d8a0');
    c.fillStyle = '#c8302a'; for (let i = 0; i < 44; i++) { c.beginPath(); c.arc((rnd() - .5) * 300, (rnd() - .5) * 56 - 6, 5, 0, 6.3); c.fill(); }
    [[-90, -26], [0, -32], [88, -18]].forEach(([dx, dy]) => { ell(c, dx, dy - 20, 36, 32, '#e8d048', INK, 4); c.strokeStyle = 'rgba(160,130,10,.6)'; c.lineWidth = 3; c.beginPath(); c.arc(dx - 8, dy - 26, 14, 3.4, 5.6); c.stroke(); });
    c.strokeStyle = '#2a8a3a'; c.lineWidth = 7; for (let i = 0; i < 4; i++) { c.beginPath(); c.moveTo(-60 + i * 30, 0); c.quadraticCurveTo(-40 + i * 30, 20, 0 + i * 30, 8); c.stroke(); }
    rect(c, 60, -4, 78, 28, '#6a3a24', INK, 4); if (lit) { glow(c, 98, -26, 80, 'rgba(255,160,60,.8)'); ell(c, 98, -28, 9, 15, '#ffcc55'); }
    c.restore(); }
  L.B2a_CHAURAHA_WIDE = () => { seed = 21; const s = mk(), c = s.getContext('2d'); nightSky(c, 700); houseRow(c, 640, 120, 300, .25);
    c.fillStyle = lg(c, 0, 640, 0, H, [[0, '#26263a'], [1, '#0a0a16']]); c.fillRect(0, 640, W, 440); poly(c, [[560, 640], [1360, 640], [W, 760], [W, 1080], [0, 1080], [0, 760]], '#2c2c42'); strokes(c, 0, 640, W, 440, 260, ['#3a3a54', '#12121e'], 140, 0.05, .1);
    poly(c, [[860, 640], [1060, 640], [1360, 1080], [560, 1080]], '#34344c'); for (let i = 0; i < 6; i++) rect(c, 950 + i * 2, 670 + i * 70 + i * i * 6, 22 + i * 6, 16 + i * 6, 'rgba(210,210,170,.4)');
    lamp(c, 360, 300, 1); thaali(c, 1000, 900, .38); return finish(s, { vcol: '2,2,12', vig: .65 }); };
  L.B2b_TOTKA_THAALI_CLOSE = () => { seed = 22; const s = mk(), c = s.getContext('2d'); c.fillStyle = lg(c, 0, 0, 0, H, [[0, '#14142a'], [1, '#05050c']]); c.fillRect(0, 0, W, H); strokes(c, 0, 0, W, H, 400, ['#2a2a44', '#0a0a14'], 150, 0.05, .1);
    glow(c, 1100, 500, 900, 'rgba(255,170,70,.35)'); thaali(c, 960, 560, 3.4); return finish(s, { vcol: '2,2,10', vig: .7 }); };
  L.B2c_CHAURAHA_REVERSE_LAMP = () => { seed = 23; const s = mk(), c = s.getContext('2d'); nightSky(c, 560); houseRow(c, 560, 160, 360, .3);
    c.fillStyle = lg(c, 0, 560, 0, H, [[0, '#1e1e32'], [1, '#08080f']]); c.fillRect(0, 560, W, 520); poly(c, [[780, 560], [1140, 560], [1700, 1080], [220, 1080]], '#2c2c42'); strokes(c, 0, 560, W, 520, 220, ['#3a3a54', '#12121e'], 140, 0.05, .1);
    lamp(c, 1560, 160, 1.3); rect(c, 120, 500, 34, 600, '#0a0a14', INK, 3); thaali(c, 900, 880, .3, false); return finish(s, { vcol: '2,2,12', vig: .65 }); };

  // ---------------- B3 WARD ----------------
  function greenWall(c, y0, y1) { rect(c, 0, y0, W, y1 - y0, '#456a52'); strokes(c, 0, y0, W, y1 - y0, 460, ['#5a8468', '#2c4a38', '#7aa088'], 130, 0.05, .1); peel(c, 0, y0, W, y1 - y0, 50, '#6f8f78', 'rgba(20,40,30,.3)'); blotches(c, 0, y0, W, y1 - y0, 26, ['#1e3a2a', '#86ac92'], .2); }
  function tube(c, x, y, w) { rect(c, x, y, w, 30, '#cfd8d0', INK, 4); glow(c, x + w / 2, y + 16, w * .9, 'rgba(180,255,210,.5)'); }
  function bed(c, bx, by, w = 700, sheet = '#cfd4d0', pillow = true) { rect(c, bx, by, w, 20, '#8a929a', INK, 3); rect(c, bx + 8, by + 20, 12, 90, '#6a727a'); rect(c, bx + w - 20, by + 20, 12, 90, '#6a727a'); rect(c, bx + 8, by - 64, w - 16, 66, sheet, INK, 4); strokes(c, bx + 8, by - 64, w - 16, 66, 30, ['#fff', '#000'], 70, 0.05, .1); if (pillow) rect(c, bx + w - 160, by - 92, 140, 32, '#e8e8e0', INK, 4); }
  L.B3a_WARD_WALL_WIDE = () => { seed = 31; const s = mk(), c = s.getContext('2d'); c.fillStyle = '#04080a'; c.fillRect(0, 0, W, H); greenWall(c, 120, 780); rect(c, 0, 640, W, 160, '#1a2a22'); rect(c, 0, 636, W, 8, '#0c1410');
    c.fillStyle = lg(c, 0, 800, 0, H, [[0, '#1c2420'], [1, '#080c0a']]); c.fillRect(0, 800, W, 280); for (let i = 0; i < 8; i++) { c.fillStyle = 'rgba(0,0,0,.3)'; c.fillRect(0, 810 + i * 38, W, 2); }
    tube(c, 360, 80, 540); tube(c, 1180, 80, 440); c.save(); c.globalAlpha = .22; poly(c, [[380, 110], [880, 110], [1100, 800], [200, 800]], 'rgba(170,255,200,1)'); c.restore();
    rect(c, 1500, 190, 230, 300, '#0a1218', INK, 5); rect(c, 1510, 200, 210, 280, '#2a4060'); for (let i = 1; i < 5; i++) rect(c, 1510, 200 + i * 56, 210, 6, '#0a1218'); glow(c, 1615, 340, 240, 'rgba(150,190,255,.25)');
    bed(c, 100, 720, 640); bed(c, 800, 720, 640, '#6a2a3a'); bed(c, 1500, 720, 380); rect(c, 1420, 520, 8, 280, '#aab', INK, 2); poly(c, [[1402, 520], [1446, 520], [1436, 566], [1412, 566]], 'rgba(200,230,255,.6)', INK, 3);
    return finish(s, { vcol: '2,10,6', vig: .72 }); };
  L.B3b_BED_CLOSE_HIGH = () => { seed = 32; const s = mk(), c = s.getContext('2d'); c.fillStyle = lg(c, 0, 0, 0, H, [[0, '#1c2a24'], [1, '#080c0a']]); c.fillRect(0, 0, W, H); for (let i = 0; i < 12; i++) { c.fillStyle = 'rgba(0,0,0,.25)'; c.fillRect(0, 60 + i * 90, W, 3); } for (let i = 0; i < 12; i++) { c.fillStyle = 'rgba(0,0,0,.2)'; c.fillRect(i * 170, 0, 3, H); }
    rect(c, 380, 160, 1160, 780, '#cfd4d0', INK, 6); strokes(c, 380, 160, 1160, 780, 80, ['#fff', '#000'], 110, 0.1, .12); for (let i = 0; i < 8; i++) { c.strokeStyle = 'rgba(0,0,0,.14)'; c.lineWidth = 6; c.beginPath(); c.moveTo(400, 210 + i * 90); c.quadraticCurveTo(900, 240 + i * 90, 1520, 200 + i * 90); c.stroke(); }
    rect(c, 1290, 200, 240, 160, '#e8e8e0', INK, 5); rect(c, 340, 140, 1240, 30, '#8a929a', INK, 4); rect(c, 340, 930, 1240, 30, '#8a929a', INK, 4); glow(c, 960, 100, 900, 'rgba(180,255,210,.3)');
    rect(c, 1620, 300, 120, 380, '#0a0e12', INK, 4); c.strokeStyle = '#38ff88'; c.lineWidth = 4; c.beginPath(); c.moveTo(1630, 480); for (let i = 0; i < 8; i++) c.lineTo(1630 + i * 14, 480 + (i % 4 === 2 ? -50 : i % 4 === 3 ? 26 : 0)); c.stroke();
    return finish(s, { vcol: '2,10,6', vig: .7 }); };
  L.B3c_WARD_DOOR_END = () => { seed = 33; const s = mk(), c = s.getContext('2d'); c.fillStyle = '#04080a'; c.fillRect(0, 0, W, H); greenWall(c, 0, 820); rect(c, 0, 700, W, 120, '#1a2a22');
    rect(c, 700, 240, 520, 740, '#12100e', INK, 6); rect(c, 720, 260, 480, 700, '#3a2a1c'); rect(c, 940, 260, 6, 700, 'rgba(0,0,0,.5)'); rect(c, 790, 400, 120, 160, 'rgba(180,220,200,.35)', INK, 3); rect(c, 980, 400, 120, 160, 'rgba(180,220,200,.35)', INK, 3); ell(c, 920, 620, 12, 12, '#bbb', INK, 3);
    glow(c, 960, 600, 700, 'rgba(255,255,220,.18)'); rect(c, 80, 120, 280, 560, '#bcd0c0', INK, 5); for (let i = 0; i < 9; i++) rect(c, 80 + i * 32, 120, 4, 560, 'rgba(0,0,0,.2)');  // curtain
    tube(c, 700, 60, 520); c.fillStyle = lg(c, 0, 820, 0, H, [[0, '#1c2420'], [1, '#080c0a']]); c.fillRect(0, 820, W, 260);
    return finish(s, { vcol: '2,10,6', vig: .72 }); };

  // ---------------- B4 CORRIDOR ----------------
  function corridor(c, o = {}) { const vx = 960, vy = 480; c.fillStyle = '#02080a'; c.fillRect(0, 0, W, H);
    poly(c, [[0, 0], [W, 0], [vx + 150, vy - 90], [vx - 150, vy - 90]], '#0c1c18'); poly(c, [[0, H], [W, H], [vx + 150, vy + 90], [vx - 150, vy + 90]], '#1a2824');
    poly(c, [[0, 0], [vx - 150, vy - 90], [vx - 150, vy + 90], [0, H]], '#2a4a3a', INK, 4); poly(c, [[W, 0], [vx + 150, vy - 90], [vx + 150, vy + 90], [W, H]], '#25423a', INK, 4);
    for (let i = 0; i < 8; i++) { const t = i / 8; c.strokeStyle = 'rgba(0,0,0,.3)'; c.lineWidth = 3; c.beginPath(); c.moveTo(0, t * H * .5 + 10); c.lineTo(vx - 150, vy - 90 + t * 20); c.stroke(); }
    [[0.1, 0.24], [0.34, 0.46], [0.58, 0.68]].forEach(([a, b]) => { const f = t => [t * (vx - 150), t * (vy - 90) * 1.0, H - t * (H - vy - 90)]; const [xa, ya, yb] = f(a), [xb, yc, yd] = f(b); for (const m of [0, 1]) { const X = x => m ? W - x : x; poly(c, [[X(xa), ya + (yb - ya) * .2], [X(xb), yc + (yd - yc) * .2], [X(xb), yd], [X(xa), yb]], '#1b1612', INK, 3); } });
    for (let i = 0; i < 5; i++) { const t = i / 5, y = 60 + t * 330, w = 300 * (1 - t * .75); rect(c, vx - w / 2, y, w, 18 * (1 - t * .6), i === 2 && !o.noflick ? '#445' : '#d0e8d8', INK, 2); glow(c, vx, y + 8, 340 * (1 - t * .5), 'rgba(170,255,200,.3)'); }
    if (!o.dark) { rect(c, vx - 70, vy - 80, 140, 160, '#fffbe8'); glow(c, vx, vy, 520, 'rgba(255,250,220,.85)'); c.save(); c.globalAlpha = .28; poly(c, [[vx - 70, vy + 80], [vx + 70, vy + 80], [W - 300, H], [300, H]], 'rgba(255,250,220,1)'); c.restore(); } }
  L.B4a_CORRIDOR_TO_LIGHT = () => { seed = 41; const s = mk(), c = s.getContext('2d'); corridor(c); peel(c, 0, 100, 600, 800, 22, '#5c7a66', 'rgba(10,30,20,.3)'); peel(c, 1320, 100, 600, 800, 22, '#5c7a66', 'rgba(10,30,20,.3)'); return finish(s, { vcol: '0,6,4', vig: .7 }); };
  L.B4b_CORRIDOR_REVERSE_DARK = () => { seed = 42; const s = mk(), c = s.getContext('2d'); corridor(c, { dark: true }); c.fillStyle = 'rgba(0,0,0,.55)'; c.fillRect(0, 0, W, H); rect(c, 900, 420, 120, 140, '#0a1210'); glow(c, 960, 490, 260, 'rgba(120,200,160,.18)'); return finish(s, { vcol: '0,4,2', vig: .8 }); };
  L.B4c_CORRIDOR_SIDE_DOORS = () => { seed = 43; const s = mk(), c = s.getContext('2d'); c.fillStyle = '#02080a'; c.fillRect(0, 0, W, H); rect(c, 0, 0, W, 760, '#2a4a3a'); strokes(c, 0, 0, W, 760, 300, ['#3a5e4a', '#1c3428'], 120, 0.05, .1); peel(c, 0, 0, W, 760, 40, '#5c7a66', 'rgba(10,30,20,.3)'); rect(c, 0, 760, W, 320, '#1a2824');
    for (let i = 0; i < 3; i++) { const x = 160 + i * 620; rect(c, x, 150, 340, 610, '#1b1612', INK, 6); rect(c, x + 14, 164, 312, 582, '#3a2a1c'); rect(c, x + 100, 250, 140, 120, 'rgba(180,220,200,.3)', INK, 3); ell(c, x + 290, 470, 14, 14, '#bbb', INK, 3); rect(c, x + 120, 90, 100, 40, '#d8d4c8', INK, 3); }
    tube(c, 200, 60, 600); tube(c, 1100, 60, 600); return finish(s, { vcol: '0,6,4', vig: .7 }); };

  // ---------------- B5 PUJA ROOM ----------------
  function orangeWall(c, y0, y1) { c.fillStyle = lg(c, 0, y0, 0, y1, [[0, '#1e0c06'], [0.5, '#8a3c14'], [1, '#2a1006']]); c.fillRect(0, y0, W, y1 - y0); blotches(c, 0, y0, W, y1 - y0, 70, ['#c8601e', '#5a2208', '#e08a3a'], .28); strokes(c, 0, y0, W, y1 - y0, 260, ['#a04a18', '#3a1608'], 130, 1.4, .1); }
  function diya(c, x, y, s = 1, g = 90) { ell(c, x, y, 30 * s, 12 * s, '#a05a24', INK, 3); glow(c, x, y - 10 * s, g * s, 'rgba(255,170,60,.8)'); ell(c, x, y - 14 * s, 6 * s, 14 * s, '#ffd266'); }
  function havan(c, x, y, s = 1) { c.save(); c.translate(x, y); c.scale(s, s); rect(c, -160, 40, 320, 150, '#4a2410', INK, 4); rect(c, -130, -10, 260, 60, '#6a3418', INK, 4); glow(c, 0, -30, 220, 'rgba(255,120,30,.8)'); poly(c, [[-70, 0], [-40, -100], [0, -50], [40, -120], [70, 0]], '#ff9a2a'); poly(c, [[-40, 0], [-10, -70], [20, -20], [50, 0]], '#ffe27a'); c.restore(); }
  L.B5a_PUJA_WALL_WIDE = () => { seed = 51; const s = mk(), c = s.getContext('2d'); orangeWall(c, 0, 820); glow(c, 960, 800, 1100, 'rgba(255,150,50,.5)');
    c.fillStyle = lg(c, 0, 820, 0, H, [[0, '#2a1208'], [1, '#0e0604']]); c.fillRect(0, 820, W, 260); rect(c, 0, 812, W, 12, '#120804');
    for (let i = 0; i < 17; i++) diya(c, 60 + i * 112, 880 + (i % 2) * 14); havan(c, 960, 930, .8);
    rect(c, 760, 220, 400, 20, '#3a1a0a', INK, 3); poly(c, [[900, 220], [1020, 220], [1000, 110], [960, 80], [920, 110]], '#a8742a', INK, 3); glow(c, 960, 150, 160, 'rgba(255,200,100,.4)');
    c.strokeStyle = '#f0a020'; c.lineWidth = 14; c.beginPath(); c.moveTo(100, 60); c.quadraticCurveTo(960, 200, 1820, 60); c.stroke(); c.strokeStyle = '#e06010'; c.lineWidth = 8; c.setLineDash([6, 14]); c.stroke(); c.setLineDash([]);
    return finish(s, { vcol: '16,4,0', vig: .62 }); };
  L.B5b_HAVAN_CLOSE_LOW = () => { seed = 52; const s = mk(), c = s.getContext('2d'); c.fillStyle = lg(c, 0, 0, 0, H, [[0, '#1a0a05'], [1, '#2a1208']]); c.fillRect(0, 0, W, H); blotches(c, 0, 0, W, H, 40, ['#6a2a10', '#2a1006'], .25); glow(c, 960, 640, 1000, 'rgba(255,140,40,.55)'); havan(c, 960, 700, 2.5); for (let i = 0; i < 7; i++) diya(c, 160 + i * 270, 1000, 1.3, 130); return finish(s, { vcol: '16,4,0', vig: .65 }); };
  L.B5c_PUJA_DOORWAY_LOW = () => { seed = 53; const s = mk(), c = s.getContext('2d'); c.fillStyle = '#0c0603'; c.fillRect(0, 0, W, H); rect(c, 0, 0, 420, H, '#2a1208', INK, 4); rect(c, 1500, 0, 420, H, '#2a1208', INK, 4); strokes(c, 0, 0, 420, H, 100, ['#4a2210', '#120804'], 100, 1.5, .1); strokes(c, 1500, 0, 420, H, 100, ['#4a2210', '#120804'], 100, 1.5, .1);
    orangeWall(c, 120, 720); rect(c, 420, 90, 1080, 40, '#1a0c06', INK, 4); c.fillStyle = lg(c, 0, 720, 0, H, [[0, '#2a1208'], [1, '#0a0402']]); c.fillRect(420, 720, 1080, 360); for (let i = 0; i < 9; i++) diya(c, 520 + i * 110, 790 + i * 20, 1 + i * .08); glow(c, 960, 700, 800, 'rgba(255,150,50,.4)'); havan(c, 960, 640, .6); return finish(s, { vcol: '16,4,0', vig: .7 }); };

  // ---------------- B6 HOME ROOM ----------------
  function blueWall(c, y1) { c.fillStyle = lg(c, 0, 0, 0, y1, [[0, '#8ab0d4'], [1, '#6a90b8']]); c.fillRect(0, 0, W, y1); strokes(c, 0, 0, W, y1, 340, ['#a0c4e4', '#5a80a8'], 120, 1.5, .09); blotches(c, 0, 0, W, y1, 24, ['#d0e8fa', '#4a6a90'], .18); }
  function windowGrill(c, x, y, w, h) { rect(c, x, y, w, h, '#c8e4f8', INK, 6); for (let i = 0; i < 5; i++) { c.beginPath(); c.arc(x + w * (.14 + i * .18), y + h * .36, 38, 0, 6.3); c.strokeStyle = '#3a4a68'; c.lineWidth = 9; c.stroke(); } rect(c, x, y + h * .28, w, 10, '#3a4a68'); rect(c, x, y + h * .5, w, 10, '#3a4a68'); for (let i = 0; i < 5; i++) rect(c, x + w * (.08 + i * .2), y, 8, h, '#3a4a68'); glow(c, x + w / 2, y + h / 2, w * .9, 'rgba(230,245,255,.5)'); }
  function wallClock(c, x, y, r) { ell(c, x, y, r, r, '#f8f4e8', INK, 7); c.lineWidth = 6; c.strokeStyle = INK; c.beginPath(); c.moveTo(x, y); c.lineTo(x, y - r * .65); c.moveTo(x, y); c.lineTo(x + r * .5, y + r * .3); c.stroke(); for (let i = 0; i < 12; i++) { const a = i * Math.PI / 6; c.beginPath(); c.moveTo(x + Math.cos(a) * r * .86, y + Math.sin(a) * r * .86); c.lineTo(x + Math.cos(a) * r * .95, y + Math.sin(a) * r * .95); c.stroke(); } }
  function homeBed(c, x, y, w) { rect(c, x, y + 90, w, 170, '#4a3a30', INK, 5); rect(c, x + 20, y, w - 40, 120, '#8a2f4a', INK, 4); for (let i = 0; i < 36; i++) { c.fillStyle = '#f0d890'; c.beginPath(); c.ellipse(x + 60 + (i % 12) * (w / 13), y + 24 + Math.floor(i / 12) * 34, 10, 5, .5, 0, 6.3); c.fill(); } rect(c, x + w - 190, y - 30, 150, 60, '#f0ece0', INK, 4); rect(c, x + 6, y + 250, 22, 70, '#2a1a10'); rect(c, x + w - 28, y + 250, 22, 70, '#2a1a10'); }
  L.B6a_HOME_ROOM_WIDE = () => { seed = 61; const s = mk(), c = s.getContext('2d'); blueWall(c, 800); windowGrill(c, 220, 150, 620, 520); wallClock(c, 1180, 200, 72); rect(c, 1330, 160, 140, 190, '#f1e8d4', INK, 4); rect(c, 1350, 180, 100, 110, '#c8402f');
    rect(c, 0, 800, W, 280, '#6a5442'); for (let i = 0; i < 6; i++) rect(c, 0, 800 + i * 50, W, 4, 'rgba(0,0,0,.3)'); rect(c, 0, 792, W, 14, '#3a2a20'); homeBed(c, 980, 520, 840); return finish(s, { vcol: '14,22,40', vig: .45 }); };
  L.B6b_WINDOW_CLOCK_CLOSE = () => { seed = 62; const s = mk(), c = s.getContext('2d'); blueWall(c, H); windowGrill(c, 260, 90, 900, 800); wallClock(c, 1560, 300, 150); rect(c, 100, 930, 1200, 150, '#5a4636', INK, 4); return finish(s, { vcol: '14,22,40', vig: .5 }); };
  L.B6c_ROOM_DOOR_SIDE = () => { seed = 63; const s = mk(), c = s.getContext('2d'); blueWall(c, 800); rect(c, 700, 130, 500, 670, '#3a2418', INK, 6); rect(c, 725, 155, 450, 645, '#5a3a24'); rect(c, 725, 155, 6, 645, 'rgba(0,0,0,.4)'); for (let i = 0; i < 4; i++) rect(c, 760 + (i % 2) * 210, 200 + Math.floor(i / 2) * 270, 160, 220, 'rgba(0,0,0,.2)', INK, 3); ell(c, 1130, 490, 14, 14, '#d8c070', INK, 3); glow(c, 960, 800, 300, 'rgba(255,230,160,.18)');
    rect(c, 0, 800, W, 280, '#6a5442'); for (let i = 0; i < 6; i++) rect(c, 0, 800 + i * 50, W, 4, 'rgba(0,0,0,.3)'); rect(c, 0, 792, W, 14, '#3a2a20'); homeBed(c, 60, 560, 560); wallClock(c, 1560, 220, 70); return finish(s, { vcol: '14,22,40', vig: .45 }); };

  G.CHHAT_LOCS = L; G.CHHAT_STATUE = statue; G.CHHAT_HELPERS = { mk, W, H, lg, rg, rect, poly, ell, glow, INK, finish, rnd: () => rnd(), thaali, diya, havan, wallClock, bed, tube };
})(window);
