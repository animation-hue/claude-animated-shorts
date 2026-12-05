// Nani Ki Chhat: location key paintings (1920x1080, soft painterly 2D). Each fn returns a canvas.
(function (G) {
  const W = 1920, H = 1080; let seed = 5; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  const mk = (w = W, h = H) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; };
  const lg = (c, x0, y0, x1, y1, st) => { const g = c.createLinearGradient(x0, y0, x1, y1); st.forEach(([o, col]) => g.addColorStop(o, col)); return g; };
  const rg = (c, x, y, r0, r1, st) => { const g = c.createRadialGradient(x, y, r0, x, y, r1); st.forEach(([o, col]) => g.addColorStop(o, col)); return g; };
  const poly = (c, pts, fill, stroke, lw) => { c.beginPath(); c.moveTo(...pts[0]); for (let i = 1; i < pts.length; i++) c.lineTo(...pts[i]); c.closePath(); if (fill) { c.fillStyle = fill; c.fill(); } if (stroke) { c.strokeStyle = stroke; c.lineWidth = lw || 3; c.lineJoin = 'round'; c.stroke(); } };
  const rect = (c, x, y, w, h, fill, stroke, lw) => poly(c, [[x, y], [x + w, y], [x + w, y + h], [x, y + h]], fill, stroke, lw);
  const INK = 'rgba(14,10,30,.85)';
  function glow(c, x, y, r, col, a = 1, mode = 'lighter') { c.save(); c.globalCompositeOperation = mode; c.globalAlpha = a; c.fillStyle = rg(c, x, y, 0, r, [[0, col], [1, 'rgba(0,0,0,0)']]); c.fillRect(x - r, y - r, 2 * r, 2 * r); c.restore(); }
  function stars(c, n, ymax) { for (let i = 0; i < n; i++) { const x = rnd() * W, y = rnd() * ymax, r = rnd() < .1 ? 2.2 : 1.1; c.fillStyle = `rgba(220,230,255,${.25 + rnd() * .6})`; c.beginPath(); c.arc(x, y, r, 0, 6.3); c.fill(); } }
  // painterly texture: directional soft strokes inside a region + grain
  function strokes(c, x, y, w, h, n, cols, len = 80, ang = 0.2, a = 0.07) { c.save(); c.beginPath(); c.rect(x, y, w, h); c.clip(); c.lineCap = 'round'; for (let i = 0; i < n; i++) { const px = x + rnd() * w, py = y + rnd() * h, l = len * (0.4 + rnd()); c.strokeStyle = cols[Math.floor(rnd() * cols.length)]; c.globalAlpha = a * (0.4 + rnd()); c.lineWidth = 3 + rnd() * 9; c.beginPath(); c.moveTo(px, py); c.lineTo(px + Math.cos(ang) * l, py + Math.sin(ang) * l); c.stroke(); } c.restore(); }
  function grain(c, amt = 0.05) { for (let i = 0; i < 26000; i++) { c.fillStyle = `rgba(${rnd() < .5 ? '255,255,255' : '0,0,10'},${amt * rnd()})`; c.fillRect(rnd() * W, rnd() * H, 1 + rnd() * 3, 1 + rnd() * 2); } }
  function vignette(c, a = .6, col = '5,4,18') { c.save(); c.fillStyle = rg(c, W / 2, H / 2, H * .35, H * .95, [[0, `rgba(${col},0)`], [1, `rgba(${col},${a})`]]); c.fillRect(0, 0, W, H); c.restore(); }
  function finish(src, o = {}) { // soften vector edges, add paper grain + vignette
    const out = mk(), c = out.getContext('2d'); c.filter = 'blur(0.9px)'; c.drawImage(src, 0, 0); c.filter = 'none'; grain(c, o.grain || .05); vignette(c, o.vig == null ? .55 : o.vig, o.vcol); if (o.after) o.after(c); return out; }
  // place a character card (from CHARS) with scene tint
  function person(c, name, pose, x, floorY, scale, tint, tintA = .3, flip) {
    const cv = mk(600, 1000), cc = cv.getContext('2d'); CHARS.draw(cc, name, Object.assign({}, pose, { flip: !!flip }), 0);
    if (tint) { cc.globalCompositeOperation = 'source-atop'; cc.fillStyle = tint; cc.globalAlpha = tintA; cc.fillRect(0, 0, 600, 1000); cc.globalAlpha = 1; }
    c.save(); c.fillStyle = 'rgba(0,0,0,.35)'; c.beginPath(); c.ellipse(x, floorY + 6, 130 * scale, 22 * scale, 0, 0, 6.3); c.fill();
    c.translate(x, floorY); c.scale(scale, scale); c.drawImage(cv, -300, -975); c.restore(); }
  const L = {};

  // ---------- L01 ROOF NIGHT ----------
  function roofBase(c, o = {}) {
    c.fillStyle = lg(c, 0, 0, 0, 640, o.sky || [[0, '#05081a'], [0.55, '#111a3c'], [1, '#26355f']]); c.fillRect(0, 0, W, 700);
    if (!o.noStars) { stars(c, 170, 440); glow(c, 960, 300, 700, 'rgba(70,90,160,.18)'); }
    // distant village silhouettes
    c.fillStyle = '#0a1028'; let x = -20; while (x < W) { const bw = 70 + rnd() * 110, bh = 40 + rnd() * 90; rect(c, x, 600 - bh, bw, bh + 80, '#0a1028'); if (rnd() < .35) { glow(c, x + bw / 2, 600 - bh * .5, 40, 'rgba(255,170,80,.5)'); rect(c, x + bw / 2 - 6, 600 - bh * .5 - 8, 12, 16, '#ffb85a'); } x += bw + 4; }
    for (let i = 0; i < 7; i++) { const px = 120 + i * 270 + rnd() * 80; c.strokeStyle = '#060a1c'; c.lineWidth = 10; c.beginPath(); c.moveTo(px, 600); c.quadraticCurveTo(px + 6, 500, px - 4, 430); c.stroke(); for (let k = 0; k < 6; k++) { c.beginPath(); c.moveTo(px - 4, 430); c.quadraticCurveTo(px + Math.cos(k) * 40, 400 + k * 6, px + Math.cos(k * 1.7) * 90, 440 + k * 8); c.lineWidth = 6; c.stroke(); } }
    // parapet wall
    rect(c, 0, 600, W, 110, '#26315a'); for (let i = 0; i < 60; i++) rect(c, (i % 20) * 100 + (Math.floor(i / 20) % 2) * 50, 612 + Math.floor(i / 20) * 34, 96, 30, `rgba(${50 + rnd() * 30},${60 + rnd() * 30},${100 + rnd() * 30},.45)`, 'rgba(8,10,30,.4)', 2);
    rect(c, 0, 596, W, 18, '#3a4672'); rect(c, 0, 612, W, 8, 'rgba(0,0,0,.35)');
    // roof floor
    c.fillStyle = lg(c, 0, 710, 0, H, [[0, '#2a3354'], [1, '#141a34']]); c.fillRect(0, 710, W, H - 710);
    strokes(c, 0, 710, W, 370, 400, ['#3b4670', '#0e1430'], 120, 0.05, 0.1);
    c.strokeStyle = 'rgba(8,10,28,.6)'; c.lineWidth = 3; for (let i = 0; i < 14; i++) { let px = rnd() * W, py = 740 + rnd() * 320; c.beginPath(); c.moveTo(px, py); for (let k = 0; k < 5; k++) { px += (rnd() - .4) * 60; py += (rnd() - .3) * 26; c.lineTo(px, py); } c.stroke(); }
    for (let i = 0; i < 5; i++) { c.fillStyle = 'rgba(70,95,150,.25)'; c.beginPath(); c.ellipse(200 + i * 360, 860 + (i % 3) * 70, 110, 16, 0, 0, 6.3); c.fill(); }
  }
  function mumty(c) { // stair-head room with the door
    rect(c, 40, 330, 400, 380, '#39426a'); strokes(c, 40, 330, 400, 380, 120, ['#4a5686', '#262e50'], 90, 1.4, 0.1); rect(c, 20, 310, 440, 30, '#2a3254', INK, 3);
    rect(c, 130, 450, 190, 260, '#150e0e', INK, 4); rect(c, 140, 462, 170, 240, '#3b2417'); for (let i = 0; i < 5; i++) rect(c, 140 + i * 34, 462, 3, 240, 'rgba(0,0,0,.5)'); rect(c, 220, 470, 8, 230, '#050308');
    c.fillStyle = '#9aa0b8'; c.beginPath(); c.arc(298, 590, 8, 0, 6.3); c.fill(); rect(c, 240, 580, 36, 30, '#6a6f86', INK, 2);
    rect(c, 350, 400, 60, 80, '#0b0d1c', INK, 3);
  }
  function tank(c, x, y) { // water tank on brick stand
    rect(c, x + 40, y + 250, 40, 220, '#4a2f2f', INK, 3); rect(c, x + 300, y + 250, 40, 220, '#4a2f2f', INK, 3); rect(c, x + 20, y + 430, 330, 26, '#3a2a30', INK, 3);
    c.fillStyle = lg(c, x, 0, x + 380, 0, [[0, '#0b1020'], [0.45, '#232d4a'], [1, '#070a16']]); c.beginPath(); c.moveTo(x, y + 60); c.lineTo(x, y + 270); c.quadraticCurveTo(x + 190, y + 320, x + 380, y + 270); c.lineTo(x + 380, y + 60); c.closePath(); c.fill(); c.strokeStyle = INK; c.lineWidth = 4; c.stroke();
    for (let i = 1; i < 4; i++) { c.strokeStyle = 'rgba(0,0,0,.45)'; c.lineWidth = 6; c.beginPath(); c.moveTo(x, y + 60 + i * 52); c.quadraticCurveTo(x + 190, y + 90 + i * 52, x + 380, y + 60 + i * 52); c.stroke(); }
    c.fillStyle = '#1b2240'; c.beginPath(); c.ellipse(x + 190, y + 60, 190, 34, 0, 0, 6.3); c.fill(); c.strokeStyle = INK; c.lineWidth = 4; c.stroke(); c.fillStyle = '#2b3558'; c.beginPath(); c.ellipse(x + 190, y + 56, 176, 28, 0, 0, 6.3); c.fill();
    c.strokeStyle = '#5a4a3a'; c.lineWidth = 6; c.beginPath(); c.moveTo(x + 380, y + 100); c.lineTo(x + 440, y + 120); c.lineTo(x + 440, y + 470); c.stroke(); // pipe
    c.strokeStyle = '#3a3040'; c.lineWidth = 5; for (let i = 0; i < 7; i++) { c.beginPath(); c.moveTo(x - 60, y + 150 + i * 44); c.lineTo(x - 20, y + 150 + i * 44); c.stroke(); } c.beginPath(); c.moveTo(x - 60, y + 130); c.lineTo(x - 60, y + 470); c.moveTo(x - 20, y + 130); c.lineTo(x - 20, y + 470); c.stroke();
  }
  function washing(c, wind = 0) {
    c.strokeStyle = '#6a6a80'; c.lineWidth = 3; c.beginPath(); c.moveTo(440, 470); c.quadraticCurveTo(900, 560 + wind * 20, 1330, 440); c.stroke();
    rect(c, 1318, 420, 14, 190, '#2a2030', INK, 2);
    [[560, '#c78a96', 260], [760, '#7ea08a', 300], [960, '#d8d4c8', 280], [1130, '#8a6f5a', 250]].forEach(([px, col, len], i) => { const sw = Math.sin(i * 1.7) * 14 + wind * 26; const topY = 500 + Math.sin(px / 900 * 3.14) * 40;
      c.beginPath(); c.moveTo(px, topY); c.lineTo(px + 130, topY + 4); c.lineTo(px + 130 + sw, topY + len); for (let k = 0; k <= 6; k++) c.lineTo(px + 130 + sw - k * 22, topY + len + (k % 2 ? 14 : -4)); c.lineTo(px + sw, topY + len); c.closePath(); c.fillStyle = col; c.globalAlpha = .62; c.fill(); c.globalAlpha = 1; c.strokeStyle = INK; c.lineWidth = 2.5; c.stroke();
      strokes(c, px, topY, 130, len, 18, ['#ffffff', '#202040'], 50, 1.5, .1); });
  }
  L.L01_ROOF_NIGHT = (o = {}) => { seed = 5; const s = mk(), c = s.getContext('2d'); roofBase(c); mumty(c); tank(c, 1380, 330); washing(c, 0.2);
    if (o.ghost !== false) person(c, 'champaGhost', { back: true, legLen: 60, armR: [2.3, 0.5], armL: [0.3, 0.2] }, 1570, 388, 0.5, '#10183c', .3);
    (o.people || []).forEach(p => person(c, ...p));
    // comb glint + ghost glow
    glow(c, 1570, 300, 260, 'rgba(120,230,210,.12)'); glow(c, 1300, 800, 700, 'rgba(60,90,170,.10)');
    c.fillStyle = lg(c, 0, 640, 0, 760, [[0, 'rgba(120,140,200,0)'], [1, 'rgba(120,140,200,.16)']]); c.fillRect(0, 640, W, 120);
    return finish(s, { vig: .65 }); };

  // ---------- L05 ROOF STORM (flashback, sepia) ----------
  L.L05_ROOF_STORM_FLASHBACK = (o = {}) => { seed = 9; const s = mk(), c = s.getContext('2d');
    roofBase(c, { sky: [[0, '#1b1a22'], [0.6, '#3a3340'], [1, '#6b5a58']], noStars: true }); mumty(c); tank(c, 1380, 330);
    for (let i = 0; i < 9; i++) { c.fillStyle = `rgba(20,16,28,${.35 + rnd() * .3})`; c.beginPath(); c.ellipse(rnd() * W, 80 + rnd() * 380, 300 + rnd() * 260, 60 + rnd() * 50, 0.1, 0, 6.3); c.fill(); }
    // lightning
    if (o.lightning !== false) { c.strokeStyle = 'rgba(255,255,255,.95)'; c.lineWidth = 7; c.beginPath(); let lx = 980, ly = 0; c.moveTo(lx, ly); for (let k = 0; k < 8; k++) { lx += (rnd() - .5) * 90; ly += 60 + rnd() * 30; c.lineTo(lx, ly); } c.stroke(); glow(c, 980, 260, 520, 'rgba(255,255,255,.35)'); }
    // wind-blown sarees (horizontal)
    c.strokeStyle = '#7a6a60'; c.lineWidth = 3; c.beginPath(); c.moveTo(440, 470); c.lineTo(1330, 430); c.stroke();
    [[620, '#c78a96'], [820, '#7ea08a'], [1020, '#d8d4c8']].forEach(([px, col], i) => { poly(c, [[px, 475], [px + 70, 472], [px + 330, 520 + i * 18], [px + 340, 600 + i * 12], [px + 280, 640], [px + 60, 560]], col, INK, 2.5); strokes(c, px, 480, 330, 150, 20, ['#fff', '#201830'], 60, 0.15, .1); });
    if (o.people !== false) { person(c, 'kamla', { expr: 'scared', armR: [2.2, 0.6], armL: [1.6, 0.4], lean: .12 }, 760, 880, 0.64, '#40343a', .25);
    person(c, 'champa', { expr: 'scared', armR: [2.4, 0.3], armL: [0.3, 0.4], lean: -.1 }, 1170, 900, 0.64, '#40343a', .25, true); }
    // rain
    if (o.rain !== false) { c.strokeStyle = 'rgba(210,215,235,.45)'; c.lineWidth = 2; for (let i = 0; i < 520; i++) { const rx = rnd() * (W + 300), ry = rnd() * H; c.beginPath(); c.moveTo(rx, ry); c.lineTo(rx - 40, ry + 110); c.stroke(); } }
    return finish(s, { vig: .6, after: (cc) => { if (o.sepia === false) return; // sepia grade
        cc.globalCompositeOperation = 'color'; cc.fillStyle = 'rgba(150,105,55,.95)'; cc.fillRect(0, 0, W, H); cc.globalCompositeOperation = 'source-over'; } }); };

  // ---------- L02 HOUSE EVENING ----------
  L.L02_HOUSE_EVENING = (o = {}) => { seed = 21; const s = mk(), c = s.getContext('2d');
    c.fillStyle = lg(c, 0, 0, 0, 700, [[0, '#3b2a5c'], [0.45, '#b4577a'], [0.8, '#f08a55'], [1, '#f6bf72']]); c.fillRect(0, 0, W, 760); glow(c, 1500, 620, 520, 'rgba(255,210,130,.75)'); c.fillStyle = '#ffe9b0'; c.beginPath(); c.arc(1500, 620, 56, 0, 6.3); c.fill();
    for (let i = 0; i < 6; i++) { c.fillStyle = `rgba(255,220,220,${.2})`; c.beginPath(); c.ellipse(200 + i * 330, 160 + (i % 3) * 70, 190, 22, 0, 0, 6.3); c.fill(); }
    for (let i = 0; i < 7; i++) { const bx = 300 + i * 190, by = 130 + (i % 3) * 40; c.strokeStyle = '#2a1c33'; c.lineWidth = 3; c.beginPath(); c.moveTo(bx, by); c.quadraticCurveTo(bx + 10, by - 12, bx + 22, by); c.quadraticCurveTo(bx + 34, by - 12, bx + 44, by); c.stroke(); }
    // far trees + ground
    c.fillStyle = '#3d2a3e'; for (let i = 0; i < 14; i++) { c.beginPath(); c.ellipse(60 + i * 150, 690, 120, 70 + rnd() * 40, 0, 0, 6.3); c.fill(); }
    c.fillStyle = lg(c, 0, 740, 0, H, [[0, '#a47a52'], [1, '#6a4a36']]); c.fillRect(0, 740, W, H - 740); strokes(c, 0, 740, W, 340, 380, ['#c79a68', '#4a2f26'], 100, 0.05, .12);
    // house
    rect(c, 330, 330, 1180, 460, '#d89a58'); strokes(c, 330, 330, 1180, 460, 300, ['#eab97a', '#a8683a'], 90, 0.9, .1);
    for (let i = 0; i < 8; i++) { c.fillStyle = 'rgba(120,70,40,.28)'; c.beginPath(); c.ellipse(380 + rnd() * 1100, 380 + rnd() * 300, 30 + rnd() * 50, 18 + rnd() * 30, rnd() * 3, 0, 6.3); c.fill(); }
    rect(c, 330, 700, 1180, 90, '#8a4a34', INK, 3);
    poly(c, [[260, 336], [1580, 336], [1400, 190], [440, 190]], '#b4502e', INK, 4); for (let i = 0; i < 18; i++) { c.strokeStyle = 'rgba(70,20,10,.45)'; c.lineWidth = 3; c.beginPath(); c.moveTo(440 - (i / 17) * 180 + (i / 17) * 0 + i * 66 - 0, 190); } c.save(); c.beginPath(); c.moveTo(260,336); c.lineTo(1580,336); c.lineTo(1400,190); c.lineTo(440,190); c.closePath(); c.clip(); for (let r = 0; r < 6; r++) for (let k = 0; k < 22; k++) rect(c, 280 + k * 60 + (r % 2) * 30 - r * 12, 196 + r * 24, 56, 20, `rgba(${150 + rnd() * 50},${50 + rnd() * 20},30,.55)`, 'rgba(50,14,8,.5)', 2); c.restore();
    // verandah pillars + door
    rect(c, 330, 560, 1180, 26, '#4a2e22', INK, 3);
    for (const px of [360, 700, 1060, 1450]) rect(c, px, 560, 38, 230, '#2f4d52', INK, 3);
    rect(c, 800, 470, 190, 320, '#241210', INK, 4); rect(c, 812, 482, 166, 308, '#f1a850'); glow(c, 895, 650, 420, 'rgba(255,190,100,.55)');
    for (const wx of [500, 1170]) { rect(c, wx, 420, 130, 150, '#2c1a14', INK, 3); rect(c, wx + 10, 430, 110, 130, '#d9923e'); rect(c, wx + 62, 430, 6, 130, '#2c1a14'); rect(c, wx - 18, 420, 20, 150, '#3a5a5e', INK, 2); rect(c, wx + 128, 420, 20, 150, '#3a5a5e', INK, 2); glow(c, wx + 65, 495, 150, 'rgba(255,170,80,.35)'); }
    // lantern, tulsi, charpai, plates
    c.strokeStyle = '#2a1a14'; c.lineWidth = 3; c.beginPath(); c.moveTo(1010, 560); c.lineTo(1010, 610); c.stroke(); rect(c, 996, 610, 28, 40, '#ffd98a', INK, 3); glow(c, 1010, 630, 170, 'rgba(255,200,110,.6)');
    rect(c, 190, 640, 110, 150, '#b86a3c', INK, 3); rect(c, 180, 630, 130, 22, '#d9915a', INK, 3); for (let k = 0; k < 9; k++) { c.fillStyle = '#4f8a4a'; c.beginPath(); c.ellipse(245 + (k - 4) * 12, 600 - Math.abs(k - 4) * 6, 12, 30, (k - 4) * .22, 0, 6.3); c.fill(); }
    rect(c, 1260, 700, 200, 20, '#5a3a22', INK, 3); for (let k = 0; k < 6; k++) rect(c, 1264 + k * 33, 700, 4, 20, '#c8a060'); for (const lx of [1266, 1440]) rect(c, lx, 718, 10, 70, '#4a2e1c', INK, 2);
    for (let k = 0; k < 3; k++) { c.fillStyle = '#cfd5de'; c.beginPath(); c.ellipse(660 + k * 4, 770 - k * 8, 46, 12, 0, 0, 6.3); c.fill(); c.strokeStyle = INK; c.lineWidth = 2.5; c.stroke(); }
    // neem tree
    c.fillStyle = '#4a2f28'; c.beginPath(); c.moveTo(1660, 800); c.quadraticCurveTo(1680, 560, 1700, 420); c.lineTo(1730, 440); c.quadraticCurveTo(1730, 600, 1760, 800); c.fill(); for (let k = 0; k < 14; k++) { c.fillStyle = `rgba(${40 + rnd() * 30},${80 + rnd() * 40},${50},.95)`; c.beginPath(); c.ellipse(1700 + (rnd() - .5) * 280, 380 + (rnd() - .5) * 200, 80 + rnd() * 50, 60 + rnd() * 30, 0, 0, 6.3); c.fill(); }
    glow(c, 895, 800, 360, 'rgba(255,190,100,.3)');
    if (o.nani !== false) person(c, 'nani', { expr: 'happy', armR: [0.5, -0.6], armL: [0.2, 0.2], legLen: 40 }, 895, 790, 0.62, '#f0a050', .18);
    if (o.kids !== false) person(c, 'riya', { expr: 'happy', armL: [1.3, 0.5], walk: 1, stride: 40, lean: .1 }, 1330, 940, 0.78, '#e07a4a', .2, true);
    if (o.kids !== false) person(c, 'monu', { expr: 'laugh', armR: [1.1, 0.4], walk: 3, stride: 40, lean: .1 }, 1520, 960, 0.78, '#e07a4a', .2, true);
    return finish(s, { vig: .5, vcol: '30,10,30' }); };


  // top-down helpers: person lying on back seen from above (head on the left)
  function lying(c, name, pose, x, y, scale, tint, tintA) {
    const cv = mk(600, 1000), cc = cv.getContext('2d'); CHARS.draw(cc, name, Object.assign({ legLen: 120 }, pose), 0);
    if (tint) { cc.globalCompositeOperation = 'source-atop'; cc.fillStyle = tint; cc.globalAlpha = tintA; cc.fillRect(0, 0, 600, 1000); }
    c.save(); c.translate(x, y); c.rotate(-Math.PI / 2); c.scale(scale, scale); c.drawImage(cv, -300, -530); c.restore(); }
  function topBed(c, x, y, w, h, sheet, blanketCol, net) {
    c.fillStyle = 'rgba(0,0,0,.35)'; c.fillRect(x + 14, y + 18, w, h);
    rect(c, x, y, w, h, '#5a3a22', INK, 4); rect(c, x + 14, y + 14, w - 28, h - 28, sheet, INK, 3);
    strokes(c, x + 14, y + 14, w - 28, h - 28, 60, ['#ffffff', '#8a8a9a'], 90, 0.05, .08);
    rect(c, x + 30, y + 40, 170, h - 80, '#f2ead8', INK, 3); // pillow
    return (cc) => {}; }
  function blanket(c, x, y, w, h, col) { rect(c, x, y, w, h, col, INK, 4); strokes(c, x, y, w, h, 40, ['#ffffff', '#000000'], 70, 0.05, .12); rect(c, x, y, 26, h, 'rgba(255,255,255,.18)'); }
  function topFloor(c, c1, c2) { c.fillStyle = lg(c, 0, 0, 0, H, [[0, c1], [1, c2]]); c.fillRect(0, 0, W, H); for (let i = 0; i < 12; i++) { c.fillStyle = 'rgba(0,0,0,.18)'; c.fillRect(0, 100 + i * 82, W, 3); } strokes(c, 0, 90, W, 990, 500, ['#ffffff', '#000'], 140, 0.0, .05);
    for (let i = 0; i < 24; i++) rect(c, 100 + (i * 197) % 1800, 100 + Math.floor(i / 6) * 82, 2, 82, 'rgba(0,0,0,.15)'); }

  // ---------- L03 BEDROOM MIDNIGHT (top-down camera) ----------
  L.L03_BEDROOM_MIDNIGHT = (o = {}) => { seed = 33; const s = mk(), c = s.getContext('2d');
    topFloor(c, '#4a2a2c', '#26141a');
    // top wall strip with clock at 12 + old photo
    rect(c, 0, 0, W, 96, '#1e3446'); rect(c, 0, 90, W, 14, '#8a7a62', INK, 2);
    c.fillStyle = '#e8e0cc'; c.beginPath(); c.arc(960, 48, 38, 0, 6.3); c.fill(); c.strokeStyle = '#2a1a12'; c.lineWidth = 6; c.stroke(); c.strokeStyle = INK; c.lineWidth = 4; c.beginPath(); c.moveTo(960, 48); c.lineTo(960, 18); c.stroke(); c.lineWidth = 5; c.beginPath(); c.moveTo(960, 48); c.lineTo(960, 24); c.stroke();
    rect(c, 700, 14, 70, 70, '#3a2418', INK, 3); rect(c, 708, 22, 54, 54, '#cfc2a0');
    // window moonlight with grill shadow falling on floor (right)
    c.save(); c.globalAlpha = .5; poly(c, [[1480, 100], [1880, 100], [1960, 620], [1560, 620]], 'rgba(90,130,210,.35)'); c.fillStyle = 'rgba(10,20,50,.55)'; for (let k = 0; k < 6; k++) poly(c, [[1500 + k * 66, 100], [1510 + k * 66, 100], [1580 + k * 66, 620], [1570 + k * 66, 620]], 'rgba(10,20,50,.55)'); c.restore();
    // beds
    topBed(c, 120, 160, 1100, 400, '#c9bfa8', '#7a3a42'); topBed(c, 120, 640, 1100, 360, '#c9bfa8', '#3a5a7a');
    if (!o.layers) {
    lying(c, 'riya', { expr: 'worry', look: 0.5, lookY: -0.6, armL: [0.25, 0.2], armR: [0.25, 0.2] }, 235, 360, 0.85, '#16253a', .15);
    blanket(c, 400, 180, 800, 360, '#7a3a42');
    lying(c, 'monu', { expr: 'happy', blink: 1, armL: [0.25, 0.2], armR: [0.25, 0.2] }, 235, 820, 0.82, '#16253a', .15);
    blanket(c, 380, 660, 820, 320, '#3a5a7a');
    }
    if (o.layer === 'blanketR') { const t = mk(), tc = t.getContext('2d'); blanket(tc, 400, 180, 800, 360, '#7a3a42'); return t; }
    if (o.layer === 'blanketM') { const t = mk(), tc = t.getContext('2d'); blanket(tc, 380, 660, 820, 320, '#3a5a7a'); return t; }
    if (o.layers) { c.fillStyle = 'rgba(0,0,10,.25)'; c.fillRect(0, 0, W, H); return s; }
    // mosquito net corners (translucent) over beds
    c.save(); c.globalAlpha = .13; rect(c, 100, 140, 1140, 440, '#dfe6f0'); rect(c, 100, 620, 1140, 400, '#dfe6f0'); c.restore();
    // lantern pool on floor, trunk, slippers, almirah top
    rect(c, 1320, 700, 200, 120, '#3a3a52', INK, 3); for (let k = 0; k < 4; k++) rect(c, 1332 + k * 50, 700, 6, 120, '#b0a070'); rect(c, 1560, 680, 300, 340, '#5c3624', INK, 4); rect(c, 1572, 692, 276, 316, '#4a2a1c', INK, 2);
    rect(c, 1300, 900, 60, 28, '#c85060', INK, 2); rect(c, 1380, 900, 60, 28, '#c85060', INK, 2);
    rect(c, 1290, 440, 70, 70, '#3a2a22', INK, 3); rect(c, 1306, 456, 38, 38, '#ffcf7a', INK, 3); glow(c, 1325, 475, 420, 'rgba(255,170,70,.55)');
    c.fillStyle = 'rgba(0,0,10,.25)'; c.fillRect(0, 0, W, H);
    return finish(s, { vig: .7 }); };

  // ---------- L04 STAIRWELL + DOOR ----------
  function stairs(c, o = {}) {
    c.fillStyle = '#0a0d14'; c.fillRect(0, 0, W, H);
    // side walls in perspective (peeling lime green)
    poly(c, [[0, 0], [700, 260], [700, 780], [0, 1080]], '#3f5a4e', INK, 3); poly(c, [[W, 0], [1220, 260], [1220, 780], [W, 1080]], '#334c44', INK, 3);
    strokes(c, 0, 0, 700, 1080, 200, ['#587a68', '#1c2c28'], 90, 0.6, .12); strokes(c, 1220, 0, 700, 1080, 200, ['#587a68', '#1c2c28'], 90, -0.6, .12);
    poly(c, [[0, 0], [W, 0], [1220, 260], [700, 260]], '#1a2220', INK, 3);
    for (let i = 0; i < 9; i++) { const t = i / 9, y0 = 780 + (1080 - 780) * t * t * 1.6 - 0, y1 = 780 + (1080 - 780) * ((i + 1) / 9) * ((i + 1) / 9) * 1.6; const xl = 700 - 700 * t * t * 1.2, xr = 1220 + 700 * t * t * 1.2;
      poly(c, [[xl, y0], [xr, y0], [xr + 20, y1], [xl - 20, y1]], i % 2 ? '#8a7a68' : '#74685a', INK, 2.5); poly(c, [[xl, y0 - 40 + t * -20], [xr, y0 - 40 + t * -20], [xr, y0], [xl, y0]], '#3a3430', INK, 2); }
    // landing + door
    rect(c, 700, 560, 520, 220, '#2a2a30'); poly(c, [[700, 780], [1220, 780], [1220, 600], [700, 600]], '#46402f');
    rect(c, 780, 270, 360, 420, '#1c1008', INK, 5); rect(c, 796, 286, 328, 404, '#4a2c18'); for (let k = 0; k < 6; k++) rect(c, 796 + k * 55, 286, 3, 404, 'rgba(0,0,0,.55)'); strokes(c, 796, 286, 328, 404, 80, ['#6a4224', '#2a160a'], 80, 1.5, .12);
    rect(c, 800, 460, 320, 14, '#2a2a30', INK, 2); rect(c, 800, 520, 320, 14, '#2a2a30', INK, 2);
    // latch + padlock
    rect(c, 1060, 470, 50, 20, '#6a6a76', INK, 2); if (!o.nolock) { c.fillStyle = o.open ? 'rgba(0,0,0,0)' : '#b8a040'; c.beginPath(); c.roundRect(1070, 492, 34, 30, 5); c.fill(); c.strokeStyle = INK; c.lineWidth = 3; c.stroke(); c.beginPath(); c.arc(1087, o.open ? 484 : 492, 14, Math.PI, 0); c.stroke(); }
    // ledge + diya
    rect(c, 880, 680, 160, 18, '#6a6a60', INK, 3);
    if (o.nodiya) { /* bare ledge: diya drawn by animation */ } else if (!o.dead) { c.fillStyle = '#c4682e'; c.beginPath(); c.ellipse(960, 672, 36, 12, 0, 0, 6.3); c.fill(); c.strokeStyle = INK; c.lineWidth = 3; c.stroke(); c.fillStyle = '#ffd06a'; c.beginPath(); c.moveTo(960, 626); c.quadraticCurveTo(978, 654, 960, 666); c.quadraticCurveTo(942, 654, 960, 626); c.fill(); glow(c, 960, 660, 440, 'rgba(255,170,70,.65)'); }
    else { c.fillStyle = '#6a3a22'; c.beginPath(); c.ellipse(960, 672, 36, 12, 0, 0, 6.3); c.fill(); c.strokeStyle = INK; c.lineWidth = 3; c.stroke(); c.strokeStyle = 'rgba(180,180,200,.4)'; c.lineWidth = 4; c.beginPath(); c.moveTo(960, 660); c.quadraticCurveTo(940, 620, 965, 590); c.stroke(); }
    // cobweb + hanging dead bulb
    c.strokeStyle = 'rgba(220,220,230,.35)'; c.lineWidth = 1.5; for (let k = 0; k < 6; k++) { c.beginPath(); c.moveTo(700, 260); c.quadraticCurveTo(740 + k * 6, 300 + k * 10, 700 + k * 22, 340 + k * 18); c.stroke(); }
    c.strokeStyle = '#222'; c.lineWidth = 3; c.beginPath(); c.moveTo(960, 40); c.lineTo(960, 180); c.stroke(); c.fillStyle = '#403a30'; c.beginPath(); c.ellipse(960, 196, 16, 22, 0, 0, 6.3); c.fill();
    c.fillStyle = 'rgba(0,0,12,.5)'; c.fillRect(0, 0, W, H);
    if (!o.dead && !o.nodiya) { /* re-lighten near diya */ glow(c, 960, 640, 520, 'rgba(255,160,60,.35)', 1, 'screen'); } else { glow(c, 960, 500, 700, 'rgba(70,90,150,.18)'); }
  }
  L.L04_STAIRS_DOOR = (o = {}) => { seed = 44; const s = mk(), c = s.getContext('2d'); stairs(c, o);
    if (o.people) o.people.forEach(p => person(c, ...p)); else { person(c, 'riya', { expr: 'scared', armR: [0.4, 0.3], look: .3 }, 760, 1010, 0.62, '#1a2030', .3); person(c, 'monu', { expr: 'scared', armL: [1.4, 0.5], armR: [1.3, 0.4] }, 1010, 1040, 0.62, '#1a2030', .3); }
    return finish(s, { vig: .7 }); };

  // ---------- L07 LIGHT BEYOND THE DOOR ----------
  L.L07_DOOR_LIGHT = (o = {}) => { seed = 55; const s = mk(), c = s.getContext('2d'); stairs(c, { dead: true, open: true });
    // open door: blinding warm light
    c.fillStyle = lg(c, 0, 270, 0, 700, [[0, '#fff6d8'], [1, '#ffd48a']]); poly(c, [[790, 280], [1130, 280], [1130, 690], [790, 690]], null); c.fillRect(796, 286, 328, 404);
    c.save(); c.globalCompositeOperation = 'lighter'; for (let k = 0; k < 9; k++) { c.fillStyle = `rgba(255,214,140,${.04})`; poly(c, [[960 - 18 + (k - 4) * 8, 330], [960 + 18 + (k - 4) * 8, 330], [960 + (k - 4) * 140 + 80, 1080], [960 + (k - 4) * 140 - 80, 1080]], c.fillStyle); } c.restore();
    glow(c, 960, 480, 900, 'rgba(255,220,150,.7)'); glow(c, 960, 700, 600, 'rgba(255,200,120,.4)');
    if (o.people !== false) {
    person(c, 'champa', { expr: 'happy', armR: [0.5, 0.3], armL: [0.3, 0.3] }, 960, 690, 0.56, '#ffe6b0', .45);
    person(c, 'nani', { expr: 'happy', back: true, armR: [0.6, 0.2] }, 760, 1040, 0.7, '#1a1420', .18);
    }
    return finish(s, { vig: .5, vcol: '30,16,6' }); };

  // ---------- L08 MORNING ROOM (top-down camera) ----------
  L.L08_MORNING_ROOM = () => { seed = 66; const s = mk(), c = s.getContext('2d');
    topFloor(c, '#d9b98a', '#b58a5e');
    // top wall with window: view of roof tank and two ghost girls
    rect(c, 0, 0, W, 110, '#c9a574'); rect(c, 0, 104, W, 12, '#8a6a44', INK, 2);
    rect(c, 1180, 8, 600, 100, '#4a2e1c', INK, 5); c.save(); c.beginPath(); c.rect(1192, 18, 576, 80); c.clip(); c.fillStyle = lg(c, 0, 18, 0, 98, [[0, '#8fcdf0'], [1, '#fdecc4']]); c.fillRect(1192, 18, 576, 80);
    c.fillStyle = '#2a2f44'; c.beginPath(); c.ellipse(1480, 62, 70, 14, 0, 0, 6.3); c.fill(); c.fillRect(1410, 62, 140, 36);
    c.restore(); rect(c, 1478, 18, 8, 80, '#4a2e1c', INK, 2);
    // light shafts from the window across the floor
    c.save(); c.globalCompositeOperation = 'lighter'; for (let k = 0; k < 4; k++) poly(c, [[1200 + k * 150, 116], [1300 + k * 150, 116], [760 + k * 150, 1000], [560 + k * 150, 1000]], 'rgba(255,236,170,.12)'); c.restore();
    // Nani's bed (left, big) and Monu's cot
    topBed(c, 90, 190, 1160, 440, '#efe6d2', '#9c2f3c');
    lying(c, 'nani', { expr: 'happy', blink: 1, armL: [0.25, 0.1], armR: [0.25, 0.1] }, 230, 410, 0.9, '#e8c898', .1);
    blanket(c, 400, 215, 820, 390, '#9c2f3c');
    topBed(c, 90, 700, 900, 300, '#c9d6e6', '#3a5a7a');
    lying(c, 'monu', { expr: 'scared', look: 1, lookY: -1, armL: [0.25, 0.2], armR: [1.9, 0.1] }, 220, 855, 0.8, '#e8c898', .1);
    blanket(c, 380, 722, 590, 256, '#3a5a7a');
    // props: slippers, water glass, morning sun patch
    rect(c, 1090, 700, 50, 24, '#c85060', INK, 2); rect(c, 1150, 700, 50, 24, '#c85060', INK, 2); E2(c, 1360, 330);
    glow(c, 640, 420, 700, 'rgba(255,236,170,.18)');
    return finish(s, { vig: .4, vcol: '60,30,10' }); };
  function E2(c, x, y) { c.beginPath(); c.arc(x, y, 34, 0, 6.3); c.fillStyle = '#c8d8e8'; c.fill(); c.strokeStyle = INK; c.lineWidth = 3; c.stroke(); c.beginPath(); c.arc(x, y, 22, 0, 6.3); c.fillStyle = 'rgba(120,170,220,.7)'; c.fill(); }

  G.LOCS = L;
})(window);
