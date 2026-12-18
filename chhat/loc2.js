// Chhat par 6 Murtiyan: vertical 1080x1920 painted location keys (soft painterly 2D, same finish as Nani Ki Chhat)
(function (G) {
  const W = 1080, H = 1920; let seed = 7; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  const mk = () => { const c = document.createElement('canvas'); c.width = W; c.height = H; return c; };
  const lg = (c, x0, y0, x1, y1, st) => { const g = c.createLinearGradient(x0, y0, x1, y1); st.forEach(([o, col]) => g.addColorStop(o, col)); return g; };
  const rg = (c, x, y, r0, r1, st) => { const g = c.createRadialGradient(x, y, r0, x, y, r1); st.forEach(([o, col]) => g.addColorStop(o, col)); return g; };
  const INK = 'rgba(14,10,30,.85)';
  const poly = (c, pts, fill, stroke, lw) => { c.beginPath(); c.moveTo(...pts[0]); for (let i = 1; i < pts.length; i++) c.lineTo(...pts[i]); c.closePath(); if (fill) { c.fillStyle = fill; c.fill(); } if (stroke) { c.strokeStyle = stroke; c.lineWidth = lw || 4; c.lineJoin = 'round'; c.stroke(); } };
  const rect = (c, x, y, w, h, fill, stroke, lw) => poly(c, [[x, y], [x + w, y], [x + w, y + h], [x, y + h]], fill, stroke, lw);
  const glow = (c, x, y, r, col, a = 1) => { c.save(); c.globalCompositeOperation = 'lighter'; c.globalAlpha = a; c.fillStyle = rg(c, x, y, 0, r, [[0, col], [1, 'rgba(0,0,0,0)']]); c.fillRect(x - r, y - r, 2 * r, 2 * r); c.restore(); };
  function strokes(c, x, y, w, h, n, cols, len = 80, ang = 0.2, a = 0.07) { c.save(); c.beginPath(); c.rect(x, y, w, h); c.clip(); c.lineCap = 'round'; for (let i = 0; i < n; i++) { const px = x + rnd() * w, py = y + rnd() * h, l = len * (0.4 + rnd()); c.strokeStyle = cols[Math.floor(rnd() * cols.length)]; c.globalAlpha = a * (0.4 + rnd()); c.lineWidth = 3 + rnd() * 9; c.beginPath(); c.moveTo(px, py); c.lineTo(px + Math.cos(ang) * l, py + Math.sin(ang) * l); c.stroke(); } c.restore(); }
  function blotches(c, x, y, w, h, n, cols, a = .25) { c.save(); c.beginPath(); c.rect(x, y, w, h); c.clip(); for (let i = 0; i < n; i++) { const px = x + rnd() * w, py = y + rnd() * h, r = 20 + rnd() * 70; c.globalAlpha = a * (.3 + rnd()); c.fillStyle = cols[Math.floor(rnd() * cols.length)]; c.beginPath(); c.ellipse(px, py, r, r * (.5 + rnd() * .7), rnd() * 3, 0, 6.3); c.fill(); } c.restore(); }
  function peel(c, x, y, w, h, n, under, edge) { c.save(); c.beginPath(); c.rect(x, y, w, h); c.clip(); for (let i = 0; i < n; i++) { const px = x + rnd() * w, py = y + rnd() * h, r = 14 + rnd() * 46; c.fillStyle = under; c.beginPath(); c.moveTo(px, py); for (let k = 1; k < 8; k++) { const a = k / 8 * 6.28, rr = r * (.55 + rnd() * .7); c.lineTo(px + Math.cos(a) * rr, py + Math.sin(a) * rr * .8); } c.closePath(); c.fill(); c.strokeStyle = edge; c.lineWidth = 3; c.stroke(); } c.restore(); }
  function finish(src, o = {}) { const out = mk(), c = out.getContext('2d'); c.filter = 'blur(0.8px)'; c.drawImage(src, 0, 0); c.filter = 'none';
    for (let i = 0; i < 30000; i++) { c.fillStyle = `rgba(${rnd() < .5 ? '255,255,255' : '0,0,10'},${(o.grain || .05) * rnd()})`; c.fillRect(rnd() * W, rnd() * H, 1 + rnd() * 3, 1 + rnd() * 2); }
    c.fillStyle = rg(c, W / 2, H / 2, H * .3, H * .78, [[0, 'rgba(0,0,0,0)'], [1, `rgba(${o.vcol || '4,3,14'},${o.vig == null ? .6 : o.vig})`]]); c.fillRect(0, 0, W, H); return out; }
  const L = {};

  // ---- B1: the house from the street, six statues on the roof (dawn) ----
  function statue(c, x, y, k, kind) { // stone figure silhouette on the parapet
    c.save(); c.translate(x, y); c.scale(k, k);
    const stone = '#8d8f90', dark = '#5a5e64';
    c.fillStyle = dark; c.fillRect(-34, -6, 68, 26); // plinth
    const body = kind === 'child' ? [[-18, 0], [-22, -86], [-12, -104], [12, -104], [22, -86], [18, 0]] : [[-26, 0], [-34, -170], [-20, -214], [20, -214], [34, -170], [26, 0]];
    poly(c, body, stone, INK, 3);
    const hy = kind === 'child' ? -128 : -244; c.beginPath(); c.arc(0, hy, kind === 'child' ? 22 : 30, 0, 6.3); c.fillStyle = stone; c.fill(); c.strokeStyle = INK; c.lineWidth = 3; c.stroke();
    if (kind === 'woman') { c.beginPath(); c.moveTo(-30, hy - 4); c.quadraticCurveTo(0, hy - 46, 30, hy - 4); c.lineTo(34, hy + 40); c.lineTo(-34, hy + 40); c.closePath(); c.fillStyle = 'rgba(70,74,80,.75)'; c.fill(); c.stroke(); }
    c.fillStyle = 'rgba(20,20,30,.55)'; c.beginPath(); c.arc(-9, hy + 2, 3.5, 0, 6.3); c.arc(9, hy + 2, 3.5, 0, 6.3); c.fill(); // empty eyes
    c.restore();
  }
  L.B1_HOUSE_STATUES_DAWN = () => { seed = 11; const s = mk(), c = s.getContext('2d');
    c.fillStyle = lg(c, 0, 0, 0, 700, [[0, '#9aa8b8'], [1, '#d4d8d8']]); c.fillRect(0, 0, W, H);
    blotches(c, 0, 0, W, 600, 20, ['#ffffff', '#7e8ea0'], .2);
    for (let i = 0; i < 8; i++) { const bx = 100 + rnd() * 880, by = 120 + rnd() * 260; c.strokeStyle = '#1e1e28'; c.lineWidth = 3; c.beginPath(); c.moveTo(bx, by); c.quadraticCurveTo(bx + 8, by - 10, bx + 16, by); c.quadraticCurveTo(bx + 24, by - 10, bx + 32, by); c.stroke(); } // crows
    // neighbouring walls left/right
    rect(c, 0, 380, 150, 1540, '#7e7a74', INK, 4); rect(c, 930, 330, 150, 1590, '#8a8680', INK, 4);
    strokes(c, 0, 380, 150, 1540, 80, ['#5e5a56', '#9e9a92'], 90, 1.5, .1); strokes(c, 930, 330, 150, 1590, 80, ['#5e5a56', '#9e9a92'], 90, 1.5, .1);
    // main building
    rect(c, 150, 520, 780, 1400, '#a49a84', INK, 5); strokes(c, 150, 520, 780, 1400, 260, ['#7e745e', '#c4baa2', '#5a5242'], 110, 1.55, .1);
    peel(c, 150, 520, 780, 1400, 34, '#7a705c', 'rgba(40,30,20,.5)');
    for (let i = 0; i < 12; i++) { c.strokeStyle = 'rgba(40,30,20,.45)'; c.lineWidth = 3; let px = 170 + rnd() * 740, py = 540 + rnd() * 1200; c.beginPath(); c.moveTo(px, py); for (let k = 0; k < 6; k++) { px += (rnd() - .5) * 26; py += 30 + rnd() * 40; c.lineTo(px, py); } c.stroke(); }
    // parapet with the six statues
    rect(c, 130, 470, 820, 70, '#8a8070', INK, 5); for (let i = 0; i < 17; i++) rect(c, 140 + i * 48, 482, 4, 50, 'rgba(0,0,0,.25)');
    const roster = [['woman', 215], ['woman', 330], ['child', 440], ['man', 560], ['woman', 690], ['man', 810]];
    roster.forEach(([k, x]) => statue(c, x, 478, 1, k === 'man' ? 'woman' : k)); // stone figures (6)
    // windows/balcony
    for (let r = 0; r < 3; r++) for (let q = 0; q < 3; q++) { const wx = 210 + q * 240, wy = 640 + r * 340; rect(c, wx, wy, 130, 190, '#2a2420', INK, 5); rect(c, wx + 8, wy + 8, 114, 174, r === 1 && q === 1 ? '#c8a040' : '#171a22'); for (let b = 1; b < 4; b++) rect(c, wx + b * 28, wy + 8, 4, 174, '#3a3430'); rect(c, wx - 14, wy + 190, 158, 16, '#6a604e', INK, 3); }
    rect(c, 190, 1360, 700, 40, '#6a604e', INK, 4); for (let i = 0; i < 18; i++) rect(c, 200 + i * 38, 1400, 8, 90, '#4a4236'); rect(c, 190, 1490, 700, 14, '#4a4236');
    rect(c, 420, 1560, 240, 360, '#2a1c14', INK, 5); rect(c, 432, 1572, 216, 340, '#4a2f1e'); // door
    c.fillStyle = lg(c, 0, 1700, 0, H, [[0, 'rgba(120,130,140,0)'], [1, 'rgba(30,34,44,.65)']]); c.fillRect(0, 1700, W, 220);
    glow(c, 540, 420, 520, 'rgba(255,240,210,.2)');
    return finish(s, { vcol: '16,18,28', vig: .5 }); };

  // ---- B2: crossroads at night, the totka plate in the foreground ----
  L.B2_CHAURAHA_NIGHT = () => { seed = 21; const s = mk(), c = s.getContext('2d');
    c.fillStyle = lg(c, 0, 0, 0, 800, [[0, '#04061a'], [1, '#1a2244']]); c.fillRect(0, 0, W, H);
    for (let i = 0; i < 70; i++) { c.fillStyle = `rgba(220,230,255,${.2 + rnd() * .5})`; c.beginPath(); c.arc(rnd() * W, rnd() * 520, rnd() < .1 ? 2.2 : 1.1, 0, 6.3); c.fill(); }
    glow(c, 820, 190, 200, 'rgba(230,230,255,.35)'); c.fillStyle = '#dfe4f2'; c.beginPath(); c.arc(820, 190, 52, 0, 6.3); c.fill();
    // houses on both sides
    [[0, 560, 330, 760, '#241f33'], [330, 640, 180, 680, '#1b1a2c'], [650, 600, 430, 720, '#2a2438']].forEach(([x, y, w, h, col]) => { rect(c, x, y, w, h, col, INK, 4); strokes(c, x, y, w, h, 60, ['#3a3250', '#120f22'], 80, 1.5, .1); for (let r = 0; r < 3; r++) for (let q = 0; q < Math.floor(w / 110); q++) { const lit = rnd() < .25; rect(c, x + 28 + q * 100, y + 60 + r * 130, 54, 80, lit ? '#c8a050' : '#0c0a18', INK, 3); if (lit) glow(c, x + 55 + q * 100, y + 100 + r * 130, 70, 'rgba(255,190,90,.25)'); } });
    // road: crossroads converging
    c.fillStyle = lg(c, 0, 1250, 0, H, [[0, '#26263a'], [1, '#0c0c18']]); poly(c, [[0, 1280], [1080, 1280], [1080, H], [0, H]], c.fillStyle);
    poly(c, [[300, 1280], [780, 1280], [1080, 1500], [1080, 1300], [800, 1180], [280, 1180], [0, 1300], [0, 1500]], '#2c2c42');
    strokes(c, 0, 1280, W, 640, 240, ['#3a3a54', '#12121e'], 140, 0.05, .1);
    for (let i = 0; i < 6; i++) rect(c, 500, 1220 + i * 120 + i * i * 6, 80 + i * 10, 18 + i * 4, 'rgba(200,200,170,.35)');
    // street lamp with sodium glow, left
    rect(c, 130, 720, 26, 700, '#15131e', INK, 3); rect(c, 130, 716, 190, 18, '#15131e', INK, 3); poly(c, [[290, 734], [350, 734], [336, 776], [304, 776]], '#ffd88a', INK, 3);
    glow(c, 320, 780, 460, 'rgba(255,190,90,.55)'); c.save(); c.globalAlpha = .35; poly(c, [[300, 776], [340, 776], [600, 1500], [20, 1500]], 'rgba(255,200,110,1)'); c.restore();
    // the totka plate on the road (foreground)
    const px = 560, py = 1640; c.fillStyle = 'rgba(0,0,0,.45)'; c.beginPath(); c.ellipse(px, py + 30, 220, 44, 0, 0, 6.3); c.fill();
    c.fillStyle = '#b8a070'; c.beginPath(); c.ellipse(px, py, 200, 54, 0, 0, 6.3); c.fill(); c.strokeStyle = INK; c.lineWidth = 5; c.stroke();
    c.fillStyle = '#e8d8a0'; c.beginPath(); c.ellipse(px, py - 6, 164, 38, 0, 0, 6.3); c.fill();
    c.fillStyle = '#c8302a'; for (let i = 0; i < 40; i++) { c.beginPath(); c.arc(px + (rnd() - .5) * 280, py + (rnd() - .5) * 56, 5, 0, 6.3); c.fill(); } // sindoor
    [[-70, -20], [20, -26], [90, -10]].forEach(([dx, dy]) => { c.fillStyle = '#e8d048'; c.beginPath(); c.ellipse(px + dx, py + dy - 20, 34, 30, 0, 0, 6.3); c.fill(); c.strokeStyle = INK; c.lineWidth = 3; c.stroke(); }); // lemons
    c.strokeStyle = '#2a8a3a'; c.lineWidth = 6; for (let i = 0; i < 3; i++) { c.beginPath(); c.moveTo(px - 30 + i * 30, py - 4); c.quadraticCurveTo(px - 10 + i * 30, py + 16, px + 20 + i * 30, py + 6); c.stroke(); } // chillies
    rect(c, px + 24, py - 6, 70, 26, '#6a3a24', INK, 3); glow(c, px + 60, py - 24, 70, 'rgba(255,160,60,.7)'); c.fillStyle = '#ffcc55'; c.beginPath(); c.ellipse(px + 60, py - 26, 8, 14, 0, 0, 6.3); c.fill(); // diya
    c.strokeStyle = 'rgba(200,200,220,.3)'; c.lineWidth = 5; c.beginPath(); c.moveTo(px + 60, py - 44); c.quadraticCurveTo(px + 30, py - 120, px + 70, py - 200); c.stroke(); // smoke
    return finish(s, { vcol: '2,2,12', vig: .65 }); };

  // ---- B3: hospital ward, peeling green wall for shadow play ----
  L.B3_WARD_GREEN = () => { seed = 31; const s = mk(), c = s.getContext('2d');
    c.fillStyle = '#04080a'; c.fillRect(0, 0, W, H);
    rect(c, 0, 220, W, 1000, '#456a52'); strokes(c, 0, 220, W, 1000, 360, ['#5a8468', '#2c4a38', '#7aa088'], 130, 0.05, .1);
    peel(c, 0, 220, W, 1000, 46, '#7f9a86', 'rgba(20,40,30,.35)'); blotches(c, 0, 220, W, 1000, 22, ['#1e3a2a', '#86ac92'], .2);
    rect(c, 0, 1000, W, 260, '#1a2a22'); strokes(c, 0, 1000, W, 260, 90, ['#2a4034', '#0c1812'], 120, 0.05, .1); rect(c, 0, 996, W, 10, '#0c1410');
    // floor
    c.fillStyle = lg(c, 0, 1250, 0, H, [[0, '#1c2420'], [1, '#080c0a']]); c.fillRect(0, 1250, W, 670);
    for (let i = 0; i < 10; i++) { c.fillStyle = 'rgba(0,0,0,.35)'; c.fillRect(0, 1260 + i * 70, W, 3); } for (let i = 0; i < 9; i++) { c.fillStyle = 'rgba(0,0,0,.25)'; c.fillRect(i * 140, 1250, 3, 670); }
    // flickering tube light
    rect(c, 140, 170, 800, 40, '#cfd8d0', INK, 4); glow(c, 540, 200, 640, 'rgba(180,255,210,.5)'); c.save(); c.globalAlpha = .3; poly(c, [[160, 210], [920, 210], [1080, 1250], [0, 1250]], 'rgba(170,255,200,1)'); c.restore();
    // window with moon slats
    rect(c, 780, 360, 210, 330, '#0a1218', INK, 5); rect(c, 790, 370, 190, 310, '#2a4060'); for (let i = 1; i < 5; i++) rect(c, 790, 370 + i * 62, 190, 6, '#0a1218'); glow(c, 885, 520, 200, 'rgba(150,190,255,.25)');
    // beds (side view, three)
    [[60, 1100], [60, 1380], [60, 1650]].forEach(([bx, by], i) => { rect(c, bx, by, 820, 22, '#8a929a', INK, 3); rect(c, bx + 10, by + 22, 12, 96, '#6a727a'); rect(c, bx + 800, by + 22, 12, 96, '#6a727a'); rect(c, bx + 10, by - 70, 790, 72, i === 1 ? '#6a2a3a' : '#cfd4d0', INK, 4); strokes(c, bx + 10, by - 70, 790, 72, 30, ['#fff', '#000'], 70, 0.05, .1); rect(c, bx + 640, by - 100, 150, 34, '#e8e8e0', INK, 4); });
    // IV stand + monitor
    rect(c, 940, 760, 8, 480, '#aab', INK, 2); poly(c, [[920, 760], [970, 760], [960, 810], [930, 810]], 'rgba(200,230,255,.6)', INK, 3);
    rect(c, 880, 1180, 150, 110, '#0a0e12', INK, 4); c.strokeStyle = '#38ff88'; c.lineWidth = 4; c.beginPath(); c.moveTo(890, 1240); for (let i = 0; i < 12; i++) c.lineTo(890 + i * 12, 1240 + (i % 4 === 2 ? -36 : i % 4 === 3 ? 20 : 0)); c.stroke();
    return finish(s, { vcol: '2,10,6', vig: .72 }); };

  // ---- B4: hospital corridor, long and narrow, a bright door at the end ----
  L.B4_CORRIDOR = () => { seed = 41; const s = mk(), c = s.getContext('2d');
    c.fillStyle = '#02080a'; c.fillRect(0, 0, W, H);
    const vx = 540, vy = 820; // vanishing
    poly(c, [[0, 0], [W, 0], [vx + 90, vy - 120], [vx - 90, vy - 120]], '#0c1c18');
    poly(c, [[0, H], [W, H], [vx + 90, vy + 150], [vx - 90, vy + 150]], '#1a2824');
    poly(c, [[0, 0], [vx - 90, vy - 120], [vx - 90, vy + 150], [0, H]], '#2a4a3a', INK, 4); poly(c, [[W, 0], [vx + 90, vy - 120], [vx + 90, vy + 150], [W, H]], '#25423a', INK, 4);
    for (let i = 0; i < 9; i++) { const t = i / 9, y0 = 0 + t * 700, x0 = t * (vx - 90); c.strokeStyle = 'rgba(0,0,0,.35)'; c.lineWidth = 3; c.beginPath(); c.moveTo(x0 + 6, y0); c.lineTo(x0 + 6, H - y0); c.stroke(); c.beginPath(); c.moveTo(W - x0 - 6, y0); c.lineTo(W - x0 - 6, H - y0); c.stroke(); }
    peel(c, 0, 200, 420, 1300, 24, '#5c7a66', 'rgba(10,30,20,.3)'); peel(c, 660, 200, 420, 1300, 24, '#5c7a66', 'rgba(10,30,20,.3)');
    // doors on the left wall (perspective quads)
    [[0.08, 0.20], [0.30, 0.40], [0.56, 0.64]].forEach(([a, b]) => { const f = t => [t * (vx - 90), 0 + t * 700, H - t * 700]; const [xa, ya, yb] = f(a), [xb, yc, yd] = f(b); poly(c, [[xa, ya + (yb - ya) * .22], [xb, yc + (yd - yc) * .22], [xb, yd], [xa, yb]], '#1b1612', INK, 3); poly(c, [[W - xa, ya + (yb - ya) * .22], [W - xb, yc + (yd - yc) * .22], [W - xb, yd], [W - xa, yb]], '#1b1612', INK, 3); });
    // ceiling tubes diminishing
    for (let i = 0; i < 5; i++) { const t = i / 5, y = 120 + t * 520, w = 220 * (1 - t * .8); rect(c, vx - w / 2, y, w, 16 * (1 - t * .6), i === 2 ? '#445' : '#d0e8d8', INK, 2); glow(c, vx, y + 8, 300 * (1 - t * .5), 'rgba(170,255,200,.3)'); }
    // the bright end door
    rect(c, vx - 60, vy - 90, 120, 230, '#fffbe8'); glow(c, vx, vy + 20, 520, 'rgba(255,250,220,.85)'); c.save(); c.globalAlpha = .3; poly(c, [[vx - 60, vy + 140], [vx + 60, vy + 140], [W - 120, H], [120, H]], 'rgba(255,250,220,1)'); c.restore();
    for (let k = 0; k < 4; k++) { c.fillStyle = 'rgba(0,0,0,.25)'; c.fillRect(300 + k * 120, 1500 + k * 90, 80, 10); }
    return finish(s, { vcol: '0,6,4', vig: .7 }); };

  // ---- B5: pujari's room: orange mottled wall + diyas (shadow-play wall) ----
  L.B5_PUJA_ROOM = () => { seed = 51; const s = mk(), c = s.getContext('2d');
    c.fillStyle = lg(c, 0, 0, 0, H, [[0, '#1e0c06'], [0.5, '#8a3c14'], [1, '#2a1006']]); c.fillRect(0, 0, W, H);
    blotches(c, 0, 0, W, 1400, 60, ['#c8601e', '#5a2208', '#e08a3a'], .28); strokes(c, 0, 0, W, 1400, 220, ['#a04a18', '#3a1608'], 130, 1.4, .1);
    glow(c, 540, 1330, 900, 'rgba(255,150,50,.5)'); glow(c, 540, 700, 560, 'rgba(255,190,100,.18)');
    // floor with a row of diyas
    c.fillStyle = lg(c, 0, 1380, 0, H, [[0, '#2a1208'], [1, '#0e0604']]); c.fillRect(0, 1380, W, 540); rect(c, 0, 1372, W, 12, '#120804');
    for (let i = 0; i < 11; i++) { const x = 50 + i * 95, y = 1420 + (i % 2) * 16; c.fillStyle = '#a05a24'; c.beginPath(); c.ellipse(x, y, 30, 12, 0, 0, 6.3); c.fill(); c.strokeStyle = INK; c.lineWidth = 3; c.stroke(); glow(c, x, y - 10, 90, 'rgba(255,170,60,.8)'); c.fillStyle = '#ffd266'; c.beginPath(); c.ellipse(x, y - 14, 6, 14, 0, 0, 6.3); c.fill(); }
    // havan kund + thali
    rect(c, 380, 1560, 320, 150, '#4a2410', INK, 4); rect(c, 410, 1510, 260, 60, '#6a3418', INK, 4); glow(c, 540, 1490, 200, 'rgba(255,120,30,.8)'); c.fillStyle = '#ff9a2a'; poly(c, [[470, 1520], [500, 1420], [540, 1470], [580, 1400], [610, 1520]], '#ff9a2a'); poly(c, [[500, 1520], [530, 1450], [560, 1500], [590, 1520]], '#ffe27a');
    // shelf with idol + marigold garland
    rect(c, 360, 380, 360, 20, '#3a1a0a', INK, 3); poly(c, [[470, 380], [610, 380], [590, 250], [540, 210], [490, 250]], '#a8742a', INK, 3); glow(c, 540, 300, 160, 'rgba(255,200,100,.4)');
    c.strokeStyle = '#f0a020'; c.lineWidth = 14; c.beginPath(); c.moveTo(60, 120); c.quadraticCurveTo(540, 300, 1020, 120); c.stroke(); c.strokeStyle = '#e06010'; c.lineWidth = 8; c.setLineDash([6, 14]); c.stroke(); c.setLineDash([]);
    return finish(s, { vcol: '16,4,0', vig: .62 }); };

  // ---- B6: home room (pale blue wall, grilled window, wall clock) ----
  L.B6_HOME_ROOM = () => { seed = 61; const s = mk(), c = s.getContext('2d');
    c.fillStyle = lg(c, 0, 0, 0, H, [[0, '#8ab0d4'], [1, '#6a90b8']]); c.fillRect(0, 0, W, H);
    strokes(c, 0, 0, W, 1500, 300, ['#a0c4e4', '#5a80a8'], 120, 1.5, .09); blotches(c, 0, 0, W, 1500, 20, ['#d0e8fa', '#4a6a90'], .18);
    rect(c, 120, 300, 560, 640, '#c8e4f8', INK, 6); // window
    for (let i = 0; i < 5; i++) { c.beginPath(); c.arc(220 + i * 110, 470, 40, 0, 6.3); c.strokeStyle = '#3a4a68'; c.lineWidth = 9; c.stroke(); } rect(c, 120, 430, 560, 10, '#3a4a68'); rect(c, 120, 500, 560, 10, '#3a4a68'); for (let i = 0; i < 5; i++) rect(c, 150 + i * 118, 300, 8, 640, '#3a4a68');
    glow(c, 400, 620, 480, 'rgba(230,245,255,.5)');
    // wall clock
    c.fillStyle = '#f8f4e8'; c.beginPath(); c.arc(860, 230, 70, 0, 6.3); c.fill(); c.strokeStyle = INK; c.lineWidth = 7; c.stroke(); c.lineWidth = 5; c.beginPath(); c.moveTo(860, 230); c.lineTo(860, 180); c.moveTo(860, 230); c.lineTo(895, 250); c.stroke();
    rect(c, 790, 520, 130, 170, '#f1e8d4', INK, 4); rect(c, 810, 540, 90, 100, '#c8402f'); // calendar/god frame
    rect(c, 0, 1500, W, 420, '#6a5442'); for (let i = 0; i < 8; i++) rect(c, 0, 1500 + i * 56, W, 4, 'rgba(0,0,0,.3)'); rect(c, 0, 1490, W, 14, '#3a2a20');
    // bed + maroon blanket
    rect(c, 60, 1280, 960, 170, '#4a3a30', INK, 5); rect(c, 80, 1190, 920, 150, '#8a2f4a', INK, 4); for (let i = 0; i < 30; i++) { c.fillStyle = '#f0d890'; c.beginPath(); c.ellipse(120 + (i % 10) * 90, 1220 + Math.floor(i / 10) * 40, 10, 5, .5, 0, 6.3); c.fill(); }
    rect(c, 840, 1150, 150, 60, '#f0ece0', INK, 4); rect(c, 60, 1440, 22, 80, '#2a1a10'); rect(c, 940, 1440, 22, 80, '#2a1a10');
    return finish(s, { vcol: '14,22,40', vig: .45 }); };

  G.CHHAT_LOCS = L;
})(window);
