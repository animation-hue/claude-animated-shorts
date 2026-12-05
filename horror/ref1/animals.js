// Reference project (Why Humans Are Naked): ORIGINAL animal characters in our ink-outline bean style.
// Design canvas 600x1000, soles at y=975 (standing apes); lion uses 1000x700 with feet at y=650.
(function (G) {
  const INK = '#1a1330', TAU = Math.PI * 2;
  const E = (c, x, y, rx, ry, fill, lw = 6, rot = 0) => { c.beginPath(); c.ellipse(x, y, rx, ry, rot, 0, TAU); if (fill) { c.fillStyle = fill; c.fill(); } if (lw) { c.strokeStyle = INK; c.lineWidth = lw; c.stroke(); } };
  const L = (c, pts, w, col) => { c.strokeStyle = col; c.lineWidth = w; c.lineCap = 'round'; c.lineJoin = 'round'; c.beginPath(); c.moveTo(...pts[0]); for (let i = 1; i < pts.length; i++) c.lineTo(...pts[i]); c.stroke(); };
  const limb = (c, pts, w, col) => { L(c, pts, w + 12, INK); L(c, pts, w, col); };
  const sh = (c, x, y, rx, ry, a = .22, rot = 0) => { c.save(); c.fillStyle = `rgba(20,10,50,${a})`; c.beginPath(); c.ellipse(x, y, rx, ry, rot, 0, TAU); c.fill(); c.restore(); };
  const hi = (c, x, y, rx, ry, a = .16, rot = 0) => { c.save(); c.fillStyle = `rgba(255,255,255,${a})`; c.beginPath(); c.ellipse(x, y, rx, ry, rot, 0, TAU); c.fill(); c.restore(); };
  function fur(c, x, y, w, h, col, n = 14, len = 26) { c.save(); c.strokeStyle = col; c.lineWidth = 5; c.lineCap = 'round'; for (let i = 0; i < n; i++) { const px = x + ((i * 53) % 97) / 97 * w, py = y + ((i * 31) % 89) / 89 * h; c.beginPath(); c.moveTo(px, py); c.lineTo(px + 6, py + len); c.stroke(); } c.restore(); }
  const SP = {
    chimp: { body: '#4b3426', dark: '#2e2018', face: '#dcae90', face2: '#c98f72', hand: '#b98366', torsoRx: 108, torsoRy: 150, torsoY: 690, headY: 470, headRx: 104, headRy: 96, armLen: 330, armW: 40, legW: 46, hunch: 10 },
    gorilla: { body: '#6f747d', dark: '#464a52', face: '#34363c', face2: '#25272c', hand: '#34363c', torsoRx: 175, torsoRy: 205, torsoY: 650, headY: 405, headRx: 100, headRy: 92, armLen: 410, armW: 66, legW: 62, hunch: 0, chest: '#8e939c' },
    orang: { body: '#e0601f', dark: '#a8400f', face: '#c9a98e', face2: '#a98870', hand: '#a8400f', torsoRx: 150, torsoRy: 190, torsoY: 660, headY: 430, headRx: 102, headRy: 94, armLen: 370, armW: 56, legW: 54, hunch: 0 },
  };
  function ape(ctx, kind, pose) {
    pose = Object.assign({ expr: 'neutral', talk: 0, blink: 0, look: 0, lookY: 0, headTilt: 0, bob: 0, flip: false, armL: 0, armR: 0 }, pose || {});
    const s = SP[kind], c = ctx; c.save(); c.translate(300, 975); c.scale(pose.flip ? -1 : 1, 1); c.translate(-300, -975); c.lineJoin = 'round'; c.lineCap = 'round';
    const bob = pose.bob, ty = s.torsoY - bob;
    // back arm group is drawn first (far arm), then legs, torso, near arm, head
    const armPts = (side, ang) => { const sx = 300 + side * (s.torsoRx * 0.82), sy = ty - s.torsoRy * 0.52; const ex = sx + side * (22 + ang * 70), ey = sy + s.armLen * 0.55; const hx = ex + side * (10 + ang * 90), hy = sy + s.armLen + (kind === 'orang' ? 30 : 0); return [[sx, sy], [ex, ey], [hx, hy]]; };
    // legs
    for (const side of [-1, 1]) { const hx = 300 + side * s.torsoRx * .42; limb(c, [[hx, ty + s.torsoRy * .7], [hx + side * 6, 930]], s.legW, s.dark); E(c, hx + side * 16, 960, s.legW * .85, 22, s.dark, 6); }
    // far arm
    const aL = armPts(-1, pose.armL), aR = armPts(1, pose.armR);
    limb(c, aL, s.armW, s.body); E(c, aL[2][0], aL[2][1] + 14, s.armW * .66, s.armW * .72, s.hand, 6);
    // torso
    E(c, 300, ty, s.torsoRx, s.torsoRy, s.body, 7); sh(c, 300 + s.torsoRx * .35, ty, s.torsoRx * .7, s.torsoRy * .95); hi(c, 300 - s.torsoRx * .5, ty - 30, 14, s.torsoRy * .6, .14);
    if (kind === 'chimp') { E(c, 300, ty + 8, s.torsoRx * .55, s.torsoRy * .6, '#5b4232', 0); fur(c, 200, ty - 100, 200, 220, 'rgba(20,10,5,.35)', 22); }
    if (kind === 'gorilla') { E(c, 300, ty - 20, s.torsoRx * .62, s.torsoRy * .66, s.chest, 5); fur(c, 170, ty - 160, 260, 320, 'rgba(20,20,30,.3)', 26, 30); L(c, [[300, ty - 120], [300, ty - 40]], 4, 'rgba(20,20,30,.5)'); E(c, 300 - 56, ty - 78, 24, 14, s.face2, 0); E(c, 300 + 56, ty - 78, 24, 14, s.face2, 0); }
    if (kind === 'orang') { fur(c, 170, ty - 170, 260, 340, s.dark, 34, 40); c.save(); c.fillStyle = s.body; c.beginPath(); c.moveTo(300 - s.torsoRx * .8, ty + s.torsoRy * .55); for (let i = 0; i <= 10; i++) c.lineTo(300 - s.torsoRx * .8 + i * (s.torsoRx * 1.6 / 10), ty + s.torsoRy * .8 + (i % 2 ? 30 : 0)); c.lineTo(300 + s.torsoRx * .8, ty + s.torsoRy * .55); c.closePath(); c.fill(); c.strokeStyle = INK; c.lineWidth = 5; c.stroke(); c.restore(); }
    // near arm
    limb(c, aR, s.armW, s.body); E(c, aR[2][0], aR[2][1] + 14, s.armW * .66, s.armW * .72, s.hand, 6);
    // head
    const hx = 300 + (pose.look * 6), hy = s.headY - bob * .6 + s.hunch;
    c.save(); c.translate(hx, hy); c.rotate(pose.headTilt);
    const rx = s.headRx, ry = s.headRy;
    if (kind === 'chimp') {
      for (const sd of [-1, 1]) { E(c, sd * (rx + 6), 4, 38, 42, s.face, 6); E(c, sd * (rx + 6), 4, 20, 24, s.face2, 0); }
      E(c, 0, 0, rx, ry, s.body, 7); hi(c, -40, -60, 30, 12, .15);
      c.beginPath(); c.moveTo(-rx * .8, -ry * .28); c.bezierCurveTo(-rx * .55, -ry * .92, rx * .55, -ry * .92, rx * .8, -ry * .28); c.bezierCurveTo(rx * .6, ry * .6, -rx * .6, ry * .6, -rx * .8, -ry * .28); c.fillStyle = s.face; c.fill(); c.strokeStyle = INK; c.lineWidth = 5; c.stroke();
      E(c, 0, ry * .38, rx * .52, ry * .42, '#e8c4a8', 5); // muzzle
      c.fillStyle = INK; E(c, -14, ry * .26, 5, 7, INK, 0); E(c, 14, ry * .26, 5, 7, INK, 0);
    } else if (kind === 'gorilla') {
      // dome crest
      c.beginPath(); c.ellipse(0, -ry * .68, rx * .66, ry * .58, 0, 0, TAU); c.fillStyle = s.body; c.fill(); c.strokeStyle = INK; c.lineWidth = 7; c.stroke();
      for (const sd of [-1, 1]) E(c, sd * (rx - 8), 12, 16, 22, s.face, 5);
      E(c, 0, 8, rx * .98, ry * .98, s.face, 7); hi(c, -44, -40, 24, 10, .1);
      c.beginPath(); c.ellipse(0, -ry * .34, rx * .94, ry * .24, 0, Math.PI, TAU); c.fillStyle = s.dark; c.fill(); c.strokeStyle = INK; c.lineWidth = 6; c.stroke(); // brow ridge
      E(c, 0, ry * .46, rx * .62, ry * .44, '#3f4248', 5);
      E(c, -16, ry * .3, 7, 6, INK, 0); E(c, 16, ry * .3, 7, 6, INK, 0);
    } else {
      // orangutan: big flanges
      for (const sd of [-1, 1]) { E(c, sd * (rx * .92), 14, rx * .36, ry * .8, s.face, 7); }
      E(c, 0, -6, rx, ry, s.dark, 7);
      c.beginPath(); c.ellipse(0, 6, rx * .84, ry * .88, 0, 0, TAU); c.fillStyle = s.face; c.fill(); c.strokeStyle = INK; c.lineWidth = 6; c.stroke();
      c.beginPath(); c.ellipse(0, -ry * .62, rx * 1.02, ry * .52, 0, Math.PI, TAU); c.fillStyle = s.body; c.fill(); c.strokeStyle = INK; c.lineWidth = 7; c.stroke(); // hair cap
      c.save(); c.fillStyle = s.body; c.beginPath(); c.moveTo(-rx * .5, ry * .78); for (let i = 0; i <= 8; i++) c.lineTo(-rx * .5 + i * (rx / 8), ry * 1.08 + (i % 2 ? 26 : 0)); c.lineTo(rx * .5, ry * .78); c.closePath(); c.fill(); c.strokeStyle = INK; c.lineWidth = 5; c.stroke(); c.restore(); // beard
      E(c, 0, ry * .38, rx * .5, ry * .34, s.face2, 4);
      E(c, -14, ry * .22, 5, 7, INK, 0); E(c, 14, ry * .22, 5, 7, INK, 0);
    }
    // eyes (shared, placed per kind)
    const ey = kind === 'chimp' ? -ry * .12 : kind === 'gorilla' ? -ry * .12 : -ry * .18, ex = kind === 'gorilla' ? rx * .34 : rx * .32, lk = pose.look * 4, lkY = pose.lookY * 3;
    for (const sd of [-1, 1]) {
      if (pose.blink) { L(c, [[sd * ex - 14, ey], [sd * ex + 14, ey]], 6, INK); continue; }
      E(c, sd * ex, ey, 17, 19, '#fff6e0', 5); E(c, sd * ex + lk, ey + lkY + 2, 9, 11, INK, 0); E(c, sd * ex + lk - 3, ey - 3, 3, 3, '#fff', 0);
      const worry = pose.expr === 'worry' || pose.expr === 'sad', ang = worry ? -sd * .35 : sd * .08; c.save(); c.translate(sd * ex, ey - 28); c.rotate(ang); L(c, [[-18, 0], [18, 0]], 8, kind === 'chimp' ? s.dark : INK); c.restore();
    }
    // nostrils + mouth
    const my = kind === 'chimp' ? ry * .52 : kind === 'gorilla' ? ry * .62 : ry * .52;
    E(c, -8, my - 14, 3.5, 3, INK, 0); E(c, 8, my - 14, 3.5, 3, INK, 0);
    const tk = pose.talk;
    if (tk > 0.05) { E(c, 0, my + 10, 22 - tk * 3, 6 + tk * 18, '#4a1420', 5); } else if (pose.expr === 'worry') { c.strokeStyle = INK; c.lineWidth = 5; c.beginPath(); c.moveTo(-18, my + 14); c.quadraticCurveTo(0, my + 2, 18, my + 14); c.stroke(); } else { c.strokeStyle = INK; c.lineWidth = 5; c.beginPath(); c.moveTo(-16, my + 6); c.quadraticCurveTo(0, my + 12, 16, my + 6); c.stroke(); }
    c.restore(); c.restore();
  }
  // LION: side view facing right, 1000x700 canvas, feet at y=650
  function lion(ctx, pose) {
    pose = Object.assign({ walk: 0, stride: 46, bob: 0, blink: 0, talk: 0, tail: 0, flip: false, headDown: 0 }, pose || {});
    const c = ctx; c.save(); c.translate(500, 650); c.scale(pose.flip ? -1 : 1, 1); c.translate(-500, -650); c.lineJoin = 'round'; c.lineCap = 'round';
    const B = '#e9b04c', Bd = '#c8862c', Mn = '#b5611c', Mn2 = '#8a4210', Bel = '#f6d98a', ph = pose.walk, bob = Math.abs(Math.sin(ph)) * 6 + pose.bob;
    const leg = (x, y0, sw, near) => { const swing = Math.sin(ph + sw) * pose.stride, lift = Math.max(0, Math.cos(ph + sw)) * 26; const kx = x + swing * .5, ky = y0 + 100 - lift * .5, ax = x + swing, ay = 640 - lift; limb(c, [[x, y0], [kx, ky], [ax, ay - 10]], 40, near ? B : Bd); E(c, ax + 14, ay + 4, 36, 18, near ? B : Bd, 6); for (const dx of [6, 22, 38]) L(c, [[ax + dx - 4, ay + 10], [ax + dx - 4, ay + 18]], 3, INK); };
    // tail
    const tw = Math.sin(ph * .5) * 16 + pose.tail; c.beginPath(); c.moveTo(220, 360 - bob); c.bezierCurveTo(120, 340, 90, 280 + tw, 110, 190 + tw); c.strokeStyle = INK; c.lineWidth = 22; c.stroke(); c.strokeStyle = Bd; c.lineWidth = 12; c.stroke(); E(c, 108, 176 + tw, 28, 42, Mn, 6, .3);
    leg(300, 420, Math.PI, false); leg(660, 430, 0, false);
    // body
    c.beginPath(); c.moveTo(210, 380 - bob); c.bezierCurveTo(230, 300 - bob, 520, 290 - bob, 700, 340 - bob); c.bezierCurveTo(780, 380 - bob, 760, 470 - bob, 690, 500 - bob); c.bezierCurveTo(560, 530 - bob, 330, 520 - bob, 250, 480 - bob); c.bezierCurveTo(190, 450 - bob, 190, 410 - bob, 210, 380 - bob); c.closePath(); c.fillStyle = B; c.fill(); c.strokeStyle = INK; c.lineWidth = 7; c.stroke();
    c.save(); c.clip(); c.fillStyle = Bel; c.beginPath(); c.ellipse(480, 520 - bob, 270, 52, 0, 0, TAU); c.fill(); sh(c, 520, 470 - bob, 300, 70, .16); c.restore();
    fur(c, 260, 330 - bob, 420, 160, 'rgba(160,100,30,.45)', 26, 24);
    leg(250, 440, 0, true); leg(630, 450, Math.PI, true);
    // mane + head
    const hx = 760, hy = 330 - bob + pose.headDown;
    c.save(); c.translate(hx, hy);
    c.beginPath(); const n = 18; for (let i = 0; i <= n; i++) { const a = (i / n) * TAU, r = 150 + (i % 2 ? 26 : 0); c.lineTo(Math.cos(a) * r * 1.02, Math.sin(a) * r * .98); } c.closePath(); c.fillStyle = Mn; c.fill(); c.strokeStyle = INK; c.lineWidth = 7; c.stroke();
    c.beginPath(); for (let i = 0; i <= n; i++) { const a = (i / n) * TAU + .2, r = 112 + (i % 2 ? 18 : 0); c.lineTo(Math.cos(a) * r, Math.sin(a) * r * .96); } c.closePath(); c.fillStyle = '#c97a26'; c.fill(); c.strokeStyle = 'rgba(30,10,0,.5)'; c.lineWidth = 4; c.stroke();
    fur(c, -120, -120, 240, 240, Mn2, 22, 30);
    E(c, -62, -88, 28, 30, B, 6); E(c, -62, -88, 14, 16, '#d98a8a', 0);
    E(c, 40, 6, 100, 92, B, 7); hi(c, 20, -40, 40, 12, .16); // face
    c.beginPath(); c.ellipse(112, 44, 62, 44, .15, 0, TAU); c.fillStyle = Bel; c.fill(); c.strokeStyle = INK; c.lineWidth = 6; c.stroke(); // muzzle
    c.beginPath(); c.moveTo(150, 18); c.lineTo(182, 22); c.lineTo(168, 44); c.closePath(); c.fillStyle = '#6a2a2a'; c.fill(); c.strokeStyle = INK; c.lineWidth = 5; c.stroke(); // nose
    if (pose.talk > .05) { c.beginPath(); c.moveTo(110, 66); c.quadraticCurveTo(140, 66 + pose.talk * 26, 168, 62); c.strokeStyle = INK; c.lineWidth = 5; c.stroke(); c.beginPath(); c.moveTo(112, 68); c.quadraticCurveTo(140, 70 + pose.talk * 30, 164, 64); c.fillStyle = '#5a1620'; c.fill(); } else { c.beginPath(); c.moveTo(168, 44); c.quadraticCurveTo(150, 74, 104, 64); c.strokeStyle = INK; c.lineWidth = 5; c.stroke(); }
    for (const [dx, dy] of [[120, 52], [138, 54], [128, 40]]) E(c, dx, dy, 2.5, 2.5, 'rgba(60,20,10,.7)', 0);
    if (pose.blink) L(c, [[50, -14], [86, -14]], 6, INK); else { E(c, 70, -14, 15, 14, '#fff3d0', 5); E(c, 76, -12, 8, 9, INK, 0); E(c, 73, -16, 2.5, 2.5, '#fff', 0); }
    L(c, [[44, -42], [96, -30]], 8, Mn2); // stern brow
    c.restore(); c.restore();
  }
  G.ANIMALS = { ape, lion, SP };
})(window);
