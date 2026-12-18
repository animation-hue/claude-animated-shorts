// Shared ORIGINAL character drawing (Canvas2D). Design canvas 600x1000, soles at y=975, centre x=300.
// Style DNA studied from the references (big bean head, thin ink stick limbs, painted costume details), original designs.
(function (G) {
  const INK = '#1a1330';
  const TAU = Math.PI * 2;

  const SPECS = {
    man: { name: 'man', skin: '#f2b88f', skinSh: '#d9946c', hair: 'short', hairC: '#3a2418', bodyW: 215, bodyH: 300, legLen: 365,
      headRx: 128, headRy: 120, outfit: 'blazer', c1: '#27407a', c2: '#e8f1fb', c3: '#c8302f', shoe: '#2a1b12', scale: 1, brow: 0.9, stubble: true },
    woman: { name: 'woman', skin: '#f6c4a0', skinSh: '#dc9a78', hair: 'long', hairC: '#7a3b22', bodyW: 190, bodyH: 285, legLen: 365,
      headRx: 124, headRy: 118, outfit: 'dress', c1: '#d6483f', c2: '#fff4e0', c3: '#f2b632', shoe: '#6b2a2a', scale: 1, blush: true, lash: true },
    kid: { name: 'kid', skin: '#f0b283', skinSh: '#d58f66', hair: 'kid', hairC: '#b5521f', bodyW: 185, bodyH: 175, legLen: 200,
      headRx: 150, headRy: 140, outfit: 'tee', c1: '#f5c11c', c2: '#2a9d6b', c3: '#ffffff', shoe: '#2d62d6', scale: 0.93, blush: true, freckles: true },
    oldman: { name: 'oldman', skin: '#e9ae88', skinSh: '#c98763', hair: 'oldman', hairC: '#ece8e0', bodyW: 215, bodyH: 280, legLen: 350,
      headRx: 128, headRy: 118, outfit: 'cardigan', c1: '#2f7a5b', c2: '#f3ead6', c3: '#6b4a2a', shoe: '#4b3426', scale: 0.96, glasses: true, mustache: true, wrinkles: true, lean: 0.05 },
    oldwoman: { name: 'oldwoman', skin: '#efb792', skinSh: '#cf9170', hair: 'oldwoman', hairC: '#f1eee9', bodyW: 205, bodyH: 270, legLen: 345,
      headRx: 122, headRy: 116, outfit: 'cardiganW', c1: '#7b4aa3', c2: '#fbe9f1', c3: '#e3b43a', shoe: '#5b3f66', scale: 0.94, glasses: true, blush: true, wrinkles: true, lean: 0.04 },
  };

  // ===== HORROR CAST (Nani Ki Chhat) =====
  const BR = '#d6a070', BRS = '#b57b4f';          // warm Indian brown skin + shade
  SPECS.riya = { name: 'riya', skin: BR, skinSh: BRS, hair: 'ponytail', hairC: '#1c1420', bodyW: 188, bodyH: 245, legLen: 300,
    headRx: 128, headRy: 120, outfit: 'kurta', c1: '#e9b230', c2: '#2c7f86', c3: '#c8402f', shoe: '#7a3a2a', scale: 0.86, brow: 1.15, blush: true, lash: true };
  SPECS.monu = { name: 'monu', skin: '#dba578', skinSh: '#b9804f', hair: 'tuft', hairC: '#1a1220', bodyW: 172, bodyH: 190, legLen: 235,
    headRx: 142, headRy: 132, outfit: 'tee', c1: '#e8702a', c2: '#2f5d8a', c3: '#ffffff', shoe: '#e8e0d0', scale: 0.74, brow: 1.0, blush: true };
  SPECS.nani = { name: 'nani', skin: '#cf9566', skinSh: '#aa7448', hair: 'nanibun', hairC: '#d9d6d2', bodyW: 205, bodyH: 275, legLen: 340,
    headRx: 122, headRy: 116, outfit: 'saree', c1: '#f1e8d8', c2: '#9c2f3c', c3: '#d9a441', shoe: '#6b4a3a', scale: 0.93, glasses: true, wrinkles: true, lean: 0.05, bindi: true };

  // ===== REFERENCE-PROJECT CAST (Why Humans Are Naked) =====
  SPECS.caveman = { name: 'caveman', skin: '#e4a577', skinSh: '#c08258', hair: 'wild', hairC: '#4a2a18', beard: true, beardC: '#4a2a18', bodyW: 225, bodyH: 290, legLen: 330,
    headRx: 134, headRy: 124, outfit: 'furtunic', c1: '#e8892f', c2: '#7a3a14', c3: '#5a3418', shoe: '#8a5a38', scale: 1, brow: 1.4 };
  SPECS.scientist = { name: 'scientist', skin: '#f0b890', skinSh: '#d4916a', hair: 'messy', hairC: '#7a4a28', beard: true, beardC: '#8a5a32', glasses: true, bodyW: 210, bodyH: 295, legLen: 340,
    headRx: 126, headRy: 120, outfit: 'labcoat', c1: '#f4f1ea', c2: '#f4f1ea', c3: '#6a5a46', pants: '#4a4034', shoe: '#2a1b12', scale: 1, brow: 1.0 };
  SPECS.youman = { name: 'youman', skin: '#f2b88f', skinSh: '#d9946c', hair: 'short', hairC: '#4a2e1c', bodyW: 215, bodyH: 300, legLen: 365,
    headRx: 124, headRy: 118, outfit: 'hoodie', c1: '#8a8f98', c2: '#e8e8ee', c3: '#3f6aa8', pants: '#3f6aa8', shoe: '#e8e0d0', scale: 1, brow: 0.9 };
  const GHOST = { skin: '#a9b5c2', skinSh: '#7f8ea0', hairC: '#0b0912', eyes: 'black', ghost: true };
  SPECS.champa = { name: 'champa', skin: BR, skinSh: BRS, hair: 'longwet', hairC: '#17111c', bodyW: 176, bodyH: 255, legLen: 300,
    headRx: 124, headRy: 118, outfit: 'frock', c1: '#9fc2d8', c2: '#fff4e0', c3: '#c8402f', shoe: '#5b4a52', scale: 0.88, blush: true, skirt: 120 };
  SPECS.champaGhost = Object.assign({}, SPECS.champa, GHOST, { blush: false, skirt: 150, tattered: true, c1: '#8fa9b8', c3: '#6b4a52' });
  SPECS.kamla = { name: 'kamla', skin: '#dba070', skinSh: '#b87d4c', hair: 'twobraid', hairC: '#201622', bodyW: 176, bodyH: 255, legLen: 300,
    headRx: 124, headRy: 118, outfit: 'frock', c1: '#e8b53a', c2: '#fff4e0', c3: '#9c2f3c', shoe: '#6b3a2a', scale: 0.88, blush: true, skirt: 120, brow: 1.1 };
  SPECS.kamlaGhost = Object.assign({}, SPECS.kamla, GHOST, { blush: false, skirt: 150, tattered: true, c1: '#b09a58' });

  function shade(hex, f) { // f<0 darker, >0 lighter
    const n = parseInt(hex.slice(1), 16); let r = n >> 16, g = (n >> 8) & 255, b = n & 255;
    const m = f < 0 ? 0 : 255, a = Math.abs(f);
    r = Math.round(r + (m - r) * a); g = Math.round(g + (m - g) * a); b = Math.round(b + (m - b) * a);
    return `rgb(${r},${g},${b})`;
  }

  function line(ctx, pts, w, col) {
    ctx.strokeStyle = col; ctx.lineWidth = w; ctx.lineCap = 'round'; ctx.lineJoin = 'round';
    ctx.beginPath(); ctx.moveTo(pts[0][0], pts[0][1]);
    for (let i = 1; i < pts.length; i++) ctx.lineTo(pts[i][0], pts[i][1]);
    ctx.stroke();
  }
  function ell(ctx, x, y, rx, ry, fill, stroke, lw, rot) {
    ctx.beginPath(); ctx.ellipse(x, y, rx, ry, rot || 0, 0, TAU);
    if (fill) { ctx.fillStyle = fill; ctx.fill(); }
    if (stroke) { ctx.strokeStyle = stroke; ctx.lineWidth = lw || 6; ctx.stroke(); }
  }
  function fillStroke(ctx, fill, lw) {
    ctx.fillStyle = fill; ctx.fill(); ctx.strokeStyle = INK; ctx.lineWidth = lw || 6; ctx.lineJoin = 'round'; ctx.stroke();
  }

  // hand position (design coords) of an arm, for props
  function armPts(sp, pose, side, geo) {
    const a = side < 0 ? pose.armL : pose.armR;
    const U = 100 * (sp.armK || 1), F = 92 * (sp.armK || 1);
    const sx = geo.cx + side * geo.bodyW * 0.46, sy = geo.shoulderY + 22;
    const a1 = a[0], a2 = a[0] + a[1];
    const ex = sx + side * Math.sin(a1) * U, ey = sy + Math.cos(a1) * U;
    const hx = ex + side * Math.sin(a2) * F, hy = ey + Math.cos(a2) * F;
    return { sx, sy, ex, ey, hx, hy };
  }

  function geometry(sp, pose) {
    const legLen = pose.legLen != null ? pose.legLen : sp.legLen;
    const bob = pose.bob || 0;
    const hipY = 975 - legLen - bob;
    const shoulderY = hipY - sp.bodyH;
    const lean = (pose.lean || 0) + (sp.lean || 0);
    return { cx: 300 + (pose.dx || 0), legLen, hipY, shoulderY, bodyW: sp.bodyW, lean, headCy: shoulderY - sp.headRy * 0.78 + (pose.headDy || 0) };
  }

  function draw(ctx, spec, pose, t) {
    const sp = typeof spec === 'string' ? SPECS[spec] : spec;
    pose = Object.assign({ armL: [0.12, 0.1], armR: [0.12, 0.1], expr: 'neutral', talk: 0, look: 0, lookY: 0, walk: 0, stride: 0, headTilt: 0, flip: false }, pose || {});
    const g = geometry(sp, pose);
    ctx.save();
    if (pose.float) ctx.translate(0, -pose.float);
    // scale about the soles
    ctx.translate(300, 975); ctx.scale(sp.scale * (pose.flip ? -1 : 1), sp.scale); ctx.translate(-300, -975);
    ctx.lineJoin = 'round'; ctx.lineCap = 'round';

    // ---- back hair (behind everything) ----
    // ---- legs ----
    const hipW = sp.bodyW * 0.22;
    const ph = pose.walk;
    for (const s of [-1, 1]) {
      const swing = Math.sin(ph + (s > 0 ? 0 : Math.PI)) * pose.stride;
      const lift = Math.max(0, Math.cos(ph + (s > 0 ? 0 : Math.PI))) * pose.stride * 0.35;
      const hx = g.cx + s * hipW, hy = g.hipY - 8;
      const ax = hx + s * 6 + swing, ay = 975 - lift - 10;
      const kx = (hx + ax) / 2 + s * 4 + swing * 0.2, ky = (hy + ay) / 2 - Math.abs(swing) * 0.1;
      if (sp.pants) { line(ctx, [[hx, hy], [kx, ky], [ax, ay - 14]], 40, INK); line(ctx, [[hx, hy], [kx, ky], [ax, ay - 14]], 30, sp.pants); } else line(ctx, [[hx, hy], [kx, ky], [ax, ay]], 14, INK);
      // shoe
      if (sp.ghost) { ctx.save(); ctx.globalAlpha = 0.0; ctx.restore(); }
      ctx.save(); ctx.translate(ax, ay + 6);
      ctx.beginPath(); ctx.ellipse(s * 10 + swing * 0.1, 4, 36, 17, 0, 0, TAU);
      ctx.fillStyle = sp.shoe; ctx.fill(); ctx.strokeStyle = INK; ctx.lineWidth = 6; ctx.stroke();
      ctx.beginPath(); ctx.ellipse(s * 10 - 6, -2, 18, 6, 0, 0, TAU); ctx.fillStyle = 'rgba(255,255,255,.28)'; ctx.fill();
      ctx.restore();
    }

    // back-hair for long styles
    if (sp.hair === 'long' || sp.hair === 'longwet') {
      const drop = sp.hair === 'longwet' ? 250 : 90;
      ctx.beginPath();
      ctx.moveTo(g.cx - sp.headRx * 1.02, g.headCy - 10);
      ctx.bezierCurveTo(g.cx - sp.headRx * 1.25, g.headCy + 120, g.cx - sp.headRx * 1.15, g.shoulderY + 70, g.cx - sp.headRx * 0.7, g.shoulderY + drop);
      ctx.lineTo(g.cx + sp.headRx * 0.7, g.shoulderY + drop);
      ctx.bezierCurveTo(g.cx + sp.headRx * 1.15, g.shoulderY + 70, g.cx + sp.headRx * 1.25, g.headCy + 120, g.cx + sp.headRx * 1.02, g.headCy - 10);
      ctx.closePath(); fillStroke(ctx, shade(sp.hairC, -0.18), 7);
      if (sp.hair === 'longwet') { ctx.save(); ctx.clip(); ctx.strokeStyle = 'rgba(160,190,230,.18)'; ctx.lineWidth = 4; for (let k = -6; k <= 6; k++) { ctx.beginPath(); ctx.moveTo(g.cx + k * 18, g.headCy); ctx.quadraticCurveTo(g.cx + k * 24 + 8, g.shoulderY, g.cx + k * 20, g.shoulderY + drop); ctx.stroke(); } ctx.restore(); }
    }

    // ---- torso ----
    ctx.save();
    ctx.translate(g.cx, g.hipY); ctx.rotate(g.lean); ctx.translate(-g.cx, -g.hipY);
    drawTorso(ctx, sp, g, pose);
    // ---- arms (drawn over torso) ----
    for (const s of [-1, 1]) {
      const P = armPts(sp, pose, s, g);
      line(ctx, [[P.sx, P.sy], [P.ex, P.ey], [P.hx, P.hy]], 13, INK);
      // sleeve cuff colour hint
      line(ctx, [[P.sx, P.sy], [P.sx + (P.ex - P.sx) * 0.42, P.sy + (P.ey - P.sy) * 0.42]], 17, INK);
      line(ctx, [[P.sx, P.sy], [P.sx + (P.ex - P.sx) * 0.4, P.sy + (P.ey - P.sy) * 0.4]], 9, sp.c1);
      ell(ctx, P.hx, P.hy, 15, 15, sp.skin, INK, 5);
    }
    ctx.restore();

    // ---- head ----
    const hcx = g.cx + (pose.headDx || 0) + Math.sin(g.lean) * -(g.hipY - g.headCy) * 0.0;
    ctx.save();
    ctx.translate(hcx, g.headCy + sp.headRy * 0.7); ctx.rotate(pose.headTilt + g.lean * 0.6); ctx.translate(-hcx, -(g.headCy + sp.headRy * 0.7));
    drawHead(ctx, sp, hcx, g.headCy, pose, t);
    ctx.restore();

    ctx.restore();
    return g;
  }

  function ink2(ctx, w) { ctx.strokeStyle = INK; ctx.lineWidth = w || 5; ctx.lineJoin = 'round'; ctx.stroke(); }
  function drawTorso(ctx, sp, g, pose) {
    const { cx, hipY, shoulderY } = g; const w = sp.bodyW, h = sp.bodyH;
    const top = w * 0.82, bot = w * 1.04;
    const bodyPath = () => {
    ctx.beginPath();
    ctx.moveTo(cx - top / 2, shoulderY + 28);
    ctx.bezierCurveTo(cx - top / 2, shoulderY - 14, cx + top / 2, shoulderY - 14, cx + top / 2, shoulderY + 28);
    ctx.bezierCurveTo(cx + bot / 2 + 8, shoulderY + h * 0.4, cx + bot / 2 + 4, hipY - 40, cx + bot / 2 - 14, hipY - 4);
    ctx.quadraticCurveTo(cx, hipY + 20, cx - bot / 2 + 14, hipY - 4);
    ctx.bezierCurveTo(cx - bot / 2 - 4, hipY - 40, cx - bot / 2 - 8, shoulderY + h * 0.4, cx - top / 2, shoulderY + 28);
    ctx.closePath(); };
    const body = sp.c1;
    // skirt for dress (behind body edge)
    if (sp.outfit === 'dress' || sp.outfit === 'frock') {
      const sk = sp.skirt || 108; ctx.save();
      ctx.beginPath(); ctx.moveTo(cx - bot / 2 + 6, hipY - 70);
      ctx.quadraticCurveTo(cx - bot / 2 - 50, hipY + 40, cx - bot / 2 - 62, hipY + sk);
      if (sp.tattered) { const n = 9, x0 = cx - bot / 2 - 62, x1 = cx + bot / 2 + 62; for (let i = 1; i <= n; i++) ctx.lineTo(x0 + (x1 - x0) * i / n, hipY + sk + (i % 2 ? 26 : -4) + (i % 3) * 8); }
      else ctx.quadraticCurveTo(cx, hipY + sk + 26, cx + bot / 2 + 62, hipY + sk);
      ctx.quadraticCurveTo(cx + bot / 2 + 50, hipY + 40, cx + bot / 2 - 6, hipY - 70); ctx.closePath();
      fillStroke(ctx, shade(sp.c1, 0.04), 6);
      if (!sp.tattered) { ctx.beginPath(); ctx.moveTo(cx - bot / 2 - 62, hipY + sk); ctx.quadraticCurveTo(cx, hipY + sk + 26, cx + bot / 2 + 62, hipY + sk); ctx.strokeStyle = sp.c3; ctx.lineWidth = 9; ctx.stroke(); }
      ctx.restore();
    }
    ctx.save();
    bodyPath(); fillStroke(ctx, body, 6);
    ctx.clip();
    // shadow side + highlight
    ctx.fillStyle = 'rgba(20,10,50,.22)'; ctx.fillRect(cx + w * 0.18, shoulderY - 10, w, h + 60);
    ctx.fillStyle = 'rgba(255,255,255,.14)'; ctx.fillRect(cx - w * 0.5, shoulderY - 10, w * 0.14, h + 60);
    if (pose.back) { ctx.fillStyle = 'rgba(0,0,0,.08)'; ctx.fillRect(cx - w, shoulderY, w * 2, h); if (sp.outfit === 'frock') { ctx.beginPath(); ctx.moveTo(cx, hipY - 82); ctx.lineTo(cx - 60, hipY - 50); ctx.lineTo(cx - 52, hipY - 108); ctx.closePath(); ctx.moveTo(cx, hipY - 82); ctx.lineTo(cx + 60, hipY - 50); ctx.lineTo(cx + 52, hipY - 108); ctx.closePath(); ctx.fillStyle = sp.c3; ctx.fill(); ink2(ctx, 4); } } else
    switch (sp.outfit) {
      case 'blazer':
        ctx.beginPath(); ctx.moveTo(cx - 36, shoulderY - 6); ctx.lineTo(cx + 36, shoulderY - 6); ctx.lineTo(cx, shoulderY + 150); ctx.closePath();
        ctx.fillStyle = sp.c2; ctx.fill(); ctx.strokeStyle = INK; ctx.lineWidth = 5; ctx.stroke();
        ctx.beginPath(); ctx.moveTo(cx - 12, shoulderY + 14); ctx.lineTo(cx + 12, shoulderY + 14); ctx.lineTo(cx + 16, shoulderY + 100); ctx.lineTo(cx, shoulderY + 128); ctx.lineTo(cx - 16, shoulderY + 100); ctx.closePath();
        fillStroke(ctx, sp.c3, 4);
        // lapels
        line(ctx, [[cx - 36, shoulderY - 6], [cx - 6, shoulderY + 150]], 6, INK); line(ctx, [[cx + 36, shoulderY - 6], [cx + 6, shoulderY + 150]], 6, INK);
        for (const yy of [shoulderY + 190, shoulderY + 240]) ell(ctx, cx + 4, yy, 8, 8, '#e9c76a', INK, 4);
        ctx.fillStyle = sp.c1; line(ctx, [[cx - w * 0.5, hipY - 34], [cx + w * 0.5, hipY - 34]], 14, '#14102a');
        break;
      case 'dress':
        ctx.beginPath(); ctx.moveTo(cx - 54, shoulderY - 4); ctx.quadraticCurveTo(cx, shoulderY + 64, cx + 54, shoulderY - 4); ctx.closePath();
        ctx.fillStyle = sp.c2; ctx.fill(); ctx.strokeStyle = INK; ctx.lineWidth = 5; ctx.stroke();
        line(ctx, [[cx - w * 0.52, shoulderY + h * 0.62], [cx + w * 0.52, shoulderY + h * 0.62]], 16, sp.c3);
        ell(ctx, cx, shoulderY + h * 0.62, 12, 11, '#fff1b8', INK, 4);
        break;
      case 'tee':
        for (let i = 0; i < 4; i++) line(ctx, [[cx - w * 0.6, shoulderY + 46 + i * 34], [cx + w * 0.6, shoulderY + 46 + i * 34]], 12, shade(sp.c1, -0.1));
        ell(ctx, cx, shoulderY + 70, 26, 26, sp.c3, INK, 4); // star badge
        // shorts
        ctx.fillStyle = sp.c2; ctx.fillRect(cx - w, hipY - 46, w * 2, 80);
        line(ctx, [[cx - w, hipY - 46], [cx + w, hipY - 46]], 6, INK);
        line(ctx, [[cx, hipY - 46], [cx, hipY + 10]], 5, INK);
        break;
      case 'cardigan':
        ctx.beginPath(); ctx.moveTo(cx - 40, shoulderY - 6); ctx.lineTo(cx + 40, shoulderY - 6); ctx.lineTo(cx + 30, hipY); ctx.lineTo(cx - 30, hipY); ctx.closePath();
        ctx.fillStyle = sp.c2; ctx.fill(); ctx.strokeStyle = INK; ctx.lineWidth = 5; ctx.stroke();
        line(ctx, [[cx - 34, shoulderY - 6], [cx - 30, hipY]], 6, INK); line(ctx, [[cx + 34, shoulderY - 6], [cx + 30, hipY]], 6, INK);
        for (let i = 0; i < 4; i++) ell(ctx, cx + 0, shoulderY + 60 + i * 52, 8, 8, sp.c3, INK, 4);
        ctx.beginPath(); ctx.roundRect(cx + 48, hipY - 100, 62, 56, 10); fillStroke(ctx, shade(sp.c1, -0.12), 5);
        break;
      case 'kurta': {
        // mustard kurta, neckline embroidery, teal dupatta sash across the chest, side slits
        ctx.beginPath(); ctx.moveTo(cx - 40, shoulderY - 4); ctx.quadraticCurveTo(cx, shoulderY + 50, cx + 40, shoulderY - 4); ctx.closePath(); ctx.fillStyle = shade(sp.skin, -0.05); ctx.fill(); ink2(ctx, 4);
        ctx.beginPath(); ctx.moveTo(cx - 44, shoulderY - 2); ctx.quadraticCurveTo(cx, shoulderY + 58, cx + 44, shoulderY - 2); ctx.strokeStyle = sp.c3; ctx.lineWidth = 8; ctx.stroke();
        for (let i = -3; i <= 3; i++) ell(ctx, cx + i * 11, shoulderY + 30 + Math.abs(i) * -3 + 12, 3.4, 3.4, '#fff2c0');
        ctx.beginPath(); ctx.moveTo(cx - w * 0.5, shoulderY + 20); ctx.lineTo(cx - w * 0.3, shoulderY + 6); ctx.lineTo(cx + w * 0.5, hipY - 40); ctx.lineTo(cx + w * 0.5, hipY - 8); ctx.lineTo(cx + w * 0.2, hipY - 8); ctx.lineTo(cx - w * 0.5, shoulderY + 70); ctx.closePath();
        ctx.fillStyle = sp.c2; ctx.fill(); ink2(ctx, 5);
        line(ctx, [[cx - w * 0.5, hipY - 56], [cx + w * 0.5, hipY - 56]], 6, shade(sp.c3, -0.1));
        break; }
      case 'saree': {
        // off-white cotton saree: pallu diagonal across the chest in maroon, border at hem
        ctx.beginPath(); ctx.moveTo(cx - w * 0.5, shoulderY + 10); ctx.lineTo(cx - w * 0.15, shoulderY - 8); ctx.lineTo(cx + w * 0.55, hipY - 90); ctx.lineTo(cx + w * 0.55, hipY - 10); ctx.lineTo(cx + w * 0.1, hipY - 10); ctx.lineTo(cx - w * 0.5, shoulderY + 120); ctx.closePath();
        ctx.fillStyle = sp.c2; ctx.fill(); ink2(ctx, 5);
        ctx.strokeStyle = sp.c3; ctx.lineWidth = 7; ctx.beginPath(); ctx.moveTo(cx - w * 0.5, shoulderY + 118); ctx.lineTo(cx + w * 0.12, hipY - 14); ctx.stroke();
        ctx.fillStyle = sp.c2; ctx.fillRect(cx - w, hipY - 54, w * 2, 64); line(ctx, [[cx - w, hipY - 54], [cx + w, hipY - 54]], 6, sp.c3);
        for (let i = 0; i < 6; i++) ell(ctx, cx - w * 0.4 + i * 34, hipY - 24, 6, 6, sp.c3);
        for (let i = 0; i < 4; i++) line(ctx, [[cx - w * 0.5, shoulderY + 140 + i * 36], [cx - w * 0.25 + i * 8, shoulderY + 160 + i * 36]], 3, 'rgba(0,0,0,.12)');
        break; }
      case 'frock': {
        ctx.beginPath(); ctx.moveTo(cx - 56, shoulderY - 4); ctx.quadraticCurveTo(cx, shoulderY + 62, cx + 56, shoulderY - 4); ctx.closePath();
        ctx.fillStyle = sp.c2; ctx.fill(); ink2(ctx, 5);
        for (let i = 0; i < 3; i++) ell(ctx, cx, shoulderY + 70 + i * 40, 6, 6, sp.c3, INK, 3);
        line(ctx, [[cx - w * 0.52, hipY - 82], [cx + w * 0.52, hipY - 82]], 14, sp.c3);
        ctx.beginPath(); ctx.moveTo(cx - 14, hipY - 82); ctx.lineTo(cx - 54, hipY - 56); ctx.lineTo(cx - 50, hipY - 104); ctx.closePath(); ctx.moveTo(cx + 14, hipY - 82); ctx.lineTo(cx + 54, hipY - 56); ctx.lineTo(cx + 50, hipY - 104); ctx.closePath(); ctx.fillStyle = sp.c3; ctx.fill(); ink2(ctx, 3);
        if (sp.tattered) { ctx.strokeStyle = 'rgba(20,20,40,.25)'; ctx.lineWidth = 3; for (let i = 0; i < 5; i++) { ctx.beginPath(); ctx.moveTo(cx - 60 + i * 30, shoulderY + 140); ctx.lineTo(cx - 40 + i * 30, shoulderY + 200); ctx.stroke(); } }
        break; }
      case 'hoodie': {
        ctx.beginPath(); ctx.moveTo(cx - 62, shoulderY - 6); ctx.quadraticCurveTo(cx, shoulderY + 58, cx + 62, shoulderY - 6); ctx.closePath(); ctx.fillStyle = shade(sp.c1, -0.18); ctx.fill(); ink2(ctx, 5);
        line(ctx, [[cx - 18, shoulderY + 30], [cx - 22, shoulderY + 120]], 5, sp.c2); line(ctx, [[cx + 18, shoulderY + 30], [cx + 22, shoulderY + 120]], 5, sp.c2);
        ctx.beginPath(); ctx.roundRect(cx - w * 0.42, hipY - 130, w * 0.84, 62, 14); fillStroke(ctx, shade(sp.c1, -0.1), 5);
        ctx.fillStyle = sp.c3; ctx.fillRect(cx - w, hipY - 36, w * 2, 60); line(ctx, [[cx - w, hipY - 36], [cx + w, hipY - 36]], 6, INK);
        break; }
      case 'furtunic': {
        ctx.beginPath(); ctx.moveTo(cx - w * 0.5, shoulderY + 30); ctx.lineTo(cx - w * 0.05, shoulderY - 10); ctx.lineTo(cx + w * 0.5, shoulderY + 4);
        for (let i = 0; i <= 7; i++) ctx.lineTo(cx + w * 0.55 - i * (w * 1.1 / 7), hipY - 20 + (i % 2 ? 26 : 0));
        ctx.closePath(); ctx.fillStyle = sp.c1; ctx.fill(); ink2(ctx, 5);
        ctx.fillStyle = sp.c2; for (let i = 0; i < 9; i++) { ctx.beginPath(); ctx.ellipse(cx - w * 0.4 + (i % 3) * w * 0.38, shoulderY + 70 + Math.floor(i / 3) * 70, 16, 8, 0.6 + i, 0, TAU); ctx.fill(); }
        line(ctx, [[cx - w * 0.5, shoulderY + 30], [cx - w * 0.05, shoulderY - 10]], 7, sp.c3);
        line(ctx, [[cx - w * 0.5, hipY - 40], [cx + w * 0.5, hipY - 56]], 10, sp.c3);
        break; }
      case 'labcoat': {
        ctx.beginPath(); ctx.moveTo(cx - 40, shoulderY - 6); ctx.lineTo(cx + 40, shoulderY - 6); ctx.lineTo(cx + 26, hipY - 20); ctx.lineTo(cx - 26, hipY - 20); ctx.closePath(); ctx.fillStyle = sp.c2; ctx.fill(); ink2(ctx, 5);
        ctx.fillStyle = sp.c3; ctx.fillRect(cx - 24, shoulderY + 40, 48, hipY - shoulderY - 70);
        line(ctx, [[cx - 40, shoulderY - 6], [cx - 14, shoulderY + 110]], 6, INK); line(ctx, [[cx + 40, shoulderY - 6], [cx + 14, shoulderY + 110]], 6, INK);
        ctx.beginPath(); ctx.moveTo(cx - 40, shoulderY - 6); ctx.lineTo(cx - 14, shoulderY + 110); ctx.lineTo(cx - 52, shoulderY + 70); ctx.closePath(); ctx.fillStyle = sp.c2; ctx.fill(); ink2(ctx, 4);
        ctx.beginPath(); ctx.moveTo(cx + 40, shoulderY - 6); ctx.lineTo(cx + 14, shoulderY + 110); ctx.lineTo(cx + 52, shoulderY + 70); ctx.closePath(); ctx.fillStyle = sp.c2; ctx.fill(); ink2(ctx, 4);
        ctx.beginPath(); ctx.roundRect(cx + w * 0.18, hipY - 150, 56, 50, 8); ctx.fillStyle = shade(sp.c2, -0.06); ctx.fill(); ink2(ctx, 4);
        ctx.fillStyle = sp.c2; ctx.fillRect(cx - w, hipY - 70, w * 2, 66); line(ctx, [[cx - w, hipY - 70], [cx + w, hipY - 70]], 5, INK);
        break; }
      case 'uniform': { // school: white shirt, navy tunic/pinafore, red tie, bag straps
        ctx.beginPath(); ctx.moveTo(cx - 44, shoulderY - 4); ctx.lineTo(cx, shoulderY + 60); ctx.lineTo(cx + 44, shoulderY - 4); ctx.closePath(); ctx.fillStyle = '#f6f3ea'; ctx.fill(); ink2(ctx, 4);
        ctx.beginPath(); ctx.moveTo(cx - w * 0.5, shoulderY + 14); ctx.lineTo(cx - 24, shoulderY + 80); ctx.lineTo(cx + 24, shoulderY + 80); ctx.lineTo(cx + w * 0.5, shoulderY + 14); ctx.lineTo(cx + w * 0.55, hipY - 6); ctx.lineTo(cx - w * 0.55, hipY - 6); ctx.closePath(); ctx.fillStyle = sp.c1; ctx.fill(); ink2(ctx, 5);
        ctx.beginPath(); ctx.moveTo(cx - 8, shoulderY + 24); ctx.lineTo(cx + 8, shoulderY + 24); ctx.lineTo(cx + 12, shoulderY + 110); ctx.lineTo(cx, shoulderY + 124); ctx.lineTo(cx - 12, shoulderY + 110); ctx.closePath(); fillStroke(ctx, sp.c3, 4);
        line(ctx, [[cx - w * 0.38, shoulderY + 8], [cx - w * 0.44, hipY - 30]], 9, sp.c2); line(ctx, [[cx + w * 0.38, shoulderY + 8], [cx + w * 0.44, hipY - 30]], 9, sp.c2);
        line(ctx, [[cx - w * 0.55, hipY - 60], [cx + w * 0.55, hipY - 60]], 5, 'rgba(255,255,255,.5)');
        break; }
      case 'pyjama': { // kid night-suit: sky blue top with stars/moon, long pyjama
        ctx.fillStyle = sp.c2; ctx.fillRect(cx - w, hipY - 56, w * 2, 90); line(ctx, [[cx - w, hipY - 56], [cx + w, hipY - 56]], 6, INK);
        ctx.beginPath(); ctx.arc(cx - 20, shoulderY + 80, 30, 0.7, 5.6); ctx.arc(cx - 8, shoulderY + 80, 24, 5.4, 0.9, true); ctx.fillStyle = sp.c3; ctx.fill();
        for (const [dx, dy] of [[34, 56], [48, 108], [-44, 130]]) ell(ctx, cx + dx, shoulderY + dy, 7, 7, '#fff4b0');
        line(ctx, [[cx - 20, shoulderY + 2], [cx, shoulderY + 24], [cx + 20, shoulderY + 2]], 6, sp.c3);
        break; }
      case 'salwar': { // long kurti with chunky dupatta draped over both shoulders
        ctx.beginPath(); ctx.moveTo(cx - 46, shoulderY - 4); ctx.quadraticCurveTo(cx, shoulderY + 54, cx + 46, shoulderY - 4); ctx.closePath(); ctx.fillStyle = shade(sp.skin, -0.04); ctx.fill(); ink2(ctx, 4);
        ctx.strokeStyle = sp.c3; ctx.lineWidth = 7; ctx.beginPath(); ctx.moveTo(cx - 50, shoulderY - 2); ctx.quadraticCurveTo(cx, shoulderY + 62, cx + 50, shoulderY - 2); ctx.stroke();
        for (const s of [-1, 1]) { ctx.beginPath(); ctx.moveTo(cx + s * 34, shoulderY - 10); ctx.quadraticCurveTo(cx + s * w * 0.46, shoulderY + 80, cx + s * (w * 0.4 + 6), hipY + 10); ctx.lineTo(cx + s * (w * 0.4 - 28), hipY + 10); ctx.quadraticCurveTo(cx + s * w * 0.2, shoulderY + 80, cx + s * 10, shoulderY + 20); ctx.closePath(); ctx.fillStyle = sp.c2; ctx.fill(); ink2(ctx, 5); }
        for (let i = 0; i < 5; i++) ell(ctx, cx + (i - 2) * 18, shoulderY + 120 + (i % 2) * 18, 5, 5, sp.c3);
        line(ctx, [[cx - w * 0.5, hipY - 60], [cx + w * 0.5, hipY - 60]], 6, sp.c3);
        break; }
      case 'shirt': { // half-sleeve checked shirt, collar, chest pocket, pen
        ctx.beginPath(); ctx.moveTo(cx - 36, shoulderY - 6); ctx.lineTo(cx, shoulderY + 46); ctx.lineTo(cx + 36, shoulderY - 6); ctx.lineTo(cx + 26, shoulderY - 20); ctx.lineTo(cx, shoulderY + 12); ctx.lineTo(cx - 26, shoulderY - 20); ctx.closePath(); ctx.fillStyle = sp.c2; ctx.fill(); ink2(ctx, 4);
        line(ctx, [[cx, shoulderY + 46], [cx, hipY]], 5, INK);
        ctx.strokeStyle = 'rgba(255,255,255,.22)'; ctx.lineWidth = 7; for (let i = -5; i <= 5; i++) { ctx.beginPath(); ctx.moveTo(cx + i * 30, shoulderY); ctx.lineTo(cx + i * 30, hipY); ctx.stroke(); }
        ctx.strokeStyle = 'rgba(20,10,10,.2)'; for (let j = 0; j < 7; j++) { ctx.beginPath(); ctx.moveTo(cx - w, shoulderY + 30 + j * 40); ctx.lineTo(cx + w, shoulderY + 30 + j * 40); ctx.stroke(); }
        ctx.beginPath(); ctx.roundRect(cx + 20, shoulderY + 60, 44, 48, 6); fillStroke(ctx, shade(sp.c1, -0.12), 4); line(ctx, [[cx + 38, shoulderY + 54], [cx + 38, shoulderY + 82]], 5, '#2a63c8');
        ctx.fillStyle = sp.c3; ctx.fillRect(cx - w, hipY - 40, w * 2, 56); line(ctx, [[cx - w, hipY - 40], [cx + w, hipY - 40]], 6, INK);
        break; }
      case 'pandit': { // bare-chested pujari: saffron angvastra, janeu thread, rudraksha mala, white dhoti
        ctx.fillStyle = sp.skin; ctx.fillRect(cx - w, shoulderY - 20, w * 2, h + 40);
        ctx.fillStyle = 'rgba(20,10,50,.18)'; ctx.fillRect(cx + w * 0.18, shoulderY - 10, w, h + 60);
        line(ctx, [[cx - w * 0.42, shoulderY + 4], [cx + w * 0.38, hipY - 70]], 6, '#f4efe2');
        ctx.beginPath(); ctx.moveTo(cx - w * 0.5, shoulderY + 20); ctx.lineTo(cx - w * 0.1, shoulderY - 8); ctx.lineTo(cx + w * 0.55, shoulderY + 30); ctx.lineTo(cx + w * 0.4, shoulderY + 150); ctx.lineTo(cx - w * 0.2, shoulderY + 90); ctx.closePath(); ctx.fillStyle = sp.c2; ctx.fill(); ink2(ctx, 5);
        line(ctx, [[cx - w * 0.5, shoulderY + 26], [cx - w * 0.2, shoulderY + 96]], 7, sp.c3);
        for (let i = 0; i < 9; i++) { const a = i / 8; ell(ctx, cx - 32 + a * 64, shoulderY + 12 + Math.sin(a * Math.PI) * 54, 7, 7, '#6b3a1c', INK, 3); }
        ctx.fillStyle = '#f4efe2'; ctx.fillRect(cx - w, hipY - 100, w * 2, 130); line(ctx, [[cx - w, hipY - 100], [cx + w, hipY - 100]], 6, INK);
        for (let i = -2; i <= 2; i++) line(ctx, [[cx + i * 40, hipY - 96], [cx + i * 46, hipY + 20]], 3, 'rgba(120,100,70,.35)');
        break; }
      case 'chunri': { // red bridal-style saree, torn, with gold border and head chunri
        ctx.beginPath(); ctx.moveTo(cx - w * 0.5, shoulderY + 10); ctx.lineTo(cx - w * 0.1, shoulderY - 8); ctx.lineTo(cx + w * 0.55, hipY - 90); ctx.lineTo(cx + w * 0.55, hipY - 10); ctx.lineTo(cx + w * 0.1, hipY - 10); ctx.lineTo(cx - w * 0.5, shoulderY + 120); ctx.closePath(); ctx.fillStyle = sp.c2; ctx.fill(); ink2(ctx, 5);
        ctx.strokeStyle = sp.c3; ctx.lineWidth = 9; ctx.beginPath(); ctx.moveTo(cx - w * 0.5, shoulderY + 118); ctx.lineTo(cx + w * 0.12, hipY - 14); ctx.stroke();
        ctx.fillStyle = sp.c1; ctx.fillRect(cx - w, hipY - 54, w * 2, 64); line(ctx, [[cx - w, hipY - 54], [cx + w, hipY - 54]], 8, sp.c3);
        for (let i = 0; i < 3; i++) { ctx.beginPath(); ctx.arc(cx - 8, shoulderY + 6, 38 + i * 8, 0.3, 2.8); ctx.strokeStyle = '#d9c46a'; ctx.lineWidth = 4; ctx.stroke(); }
        ctx.strokeStyle = 'rgba(10,10,30,.3)'; ctx.lineWidth = 3; for (let i = 0; i < 6; i++) { ctx.beginPath(); ctx.moveTo(cx - w * 0.4 + i * 30, shoulderY + 130); ctx.lineTo(cx - w * 0.3 + i * 30, shoulderY + 200); ctx.stroke(); }
        break; }
      case 'cardiganW':
        ctx.beginPath(); ctx.moveTo(cx - 44, shoulderY - 6); ctx.quadraticCurveTo(cx, shoulderY + 70, cx + 44, shoulderY - 6); ctx.closePath();
        ctx.fillStyle = sp.c2; ctx.fill(); ctx.strokeStyle = INK; ctx.lineWidth = 5; ctx.stroke();
        line(ctx, [[cx, shoulderY + 40], [cx, hipY]], 6, INK);
        for (let i = 0; i < 4; i++) ell(ctx, cx - 14, shoulderY + 80 + i * 46, 7, 7, sp.c3, INK, 4);
        ell(ctx, cx + 56, shoulderY + 66, 14, 14, sp.c3, INK, 4); // brooch
        break;
    }
    ctx.restore();
    // re-stroke outline on top
    bodyPath(); ctx.strokeStyle = INK; ctx.lineWidth = 6; ctx.stroke();
  }

  function drawHead(ctx, sp, cx, cy, pose, t) {
    const rx = sp.headRx, ry = sp.headRy;
    // ears
    for (const s of [-1, 1]) {
      ell(ctx, cx + s * (rx - 4), cy + 14, 24, 28, sp.skin, INK, 6);
      ell(ctx, cx + s * (rx - 6), cy + 14, 10, 14, sp.skinSh, null);
    }
    // head bean (slightly wider at the cheeks)
    ctx.beginPath();
    ctx.moveTo(cx, cy - ry);
    ctx.bezierCurveTo(cx + rx * 0.98, cy - ry, cx + rx * 1.08, cy + ry * 0.35, cx + rx * 0.62, cy + ry * 0.9);
    ctx.bezierCurveTo(cx + rx * 0.3, cy + ry * 1.08, cx - rx * 0.3, cy + ry * 1.08, cx - rx * 0.62, cy + ry * 0.9);
    ctx.bezierCurveTo(cx - rx * 1.08, cy + ry * 0.35, cx - rx * 0.98, cy - ry, cx, cy - ry);
    ctx.closePath(); fillStroke(ctx, sp.skin, 7);
    // jaw shade
    ctx.save(); ctx.clip();
    ctx.fillStyle = 'rgba(120,50,30,.16)'; ctx.beginPath(); ctx.ellipse(cx + rx * 0.4, cy + ry * 0.2, rx * 0.8, ry * 1.1, 0, 0, TAU); ctx.fill();
    ctx.fillStyle = sp.skin; ctx.beginPath(); ctx.ellipse(cx - rx * 0.12, cy - ry * 0.05, rx * 0.98, ry * 1.0, 0, 0, TAU); ctx.fill();
    ctx.restore();
    ctx.beginPath();
    ctx.moveTo(cx, cy - ry);
    ctx.bezierCurveTo(cx + rx * 0.98, cy - ry, cx + rx * 1.08, cy + ry * 0.35, cx + rx * 0.62, cy + ry * 0.9);
    ctx.bezierCurveTo(cx + rx * 0.3, cy + ry * 1.08, cx - rx * 0.3, cy + ry * 1.08, cx - rx * 0.62, cy + ry * 0.9);
    ctx.bezierCurveTo(cx - rx * 1.08, cy + ry * 0.35, cx - rx * 0.98, cy - ry, cx, cy - ry);
    ctx.closePath(); ctx.strokeStyle = INK; ctx.lineWidth = 7; ctx.stroke();

    if (pose.back) { ctx.beginPath(); ctx.ellipse(cx, cy + 6, rx * 1.12, ry * 1.1, 0, 0, TAU); fillStroke(ctx, sp.hairC, 7); ctx.strokeStyle = 'rgba(150,180,220,.2)'; ctx.lineWidth = 4; for (let k = -5; k <= 5; k++) { ctx.beginPath(); ctx.moveTo(cx + k * 6, cy - ry); ctx.quadraticCurveTo(cx + k * 22, cy, cx + k * 14, cy + ry * 0.9); ctx.stroke(); } return; }
    if (sp.beard && !pose.back) {
      const bc = sp.beardC || sp.hairC; ctx.beginPath(); ctx.moveTo(cx - rx * 1.0, cy + ry * 0.1);
      ctx.bezierCurveTo(cx - rx * 1.12, cy + ry * 1.0, cx - rx * 0.5, cy + ry * 1.5, cx, cy + ry * 1.46);
      ctx.bezierCurveTo(cx + rx * 0.5, cy + ry * 1.5, cx + rx * 1.12, cy + ry * 1.0, cx + rx * 1.0, cy + ry * 0.1);
      ctx.bezierCurveTo(cx + rx * 0.8, cy + ry * 0.5, cx + rx * 0.4, cy + ry * 0.3, cx, cy + ry * 0.36); ctx.bezierCurveTo(cx - rx * 0.4, cy + ry * 0.3, cx - rx * 0.8, cy + ry * 0.5, cx - rx * 1.0, cy + ry * 0.1); ctx.closePath(); fillStroke(ctx, bc, 7);
      ctx.strokeStyle = 'rgba(255,230,190,.16)'; ctx.lineWidth = 5; for (let k = -4; k <= 4; k++) { ctx.beginPath(); ctx.moveTo(cx + k * 22, cy + ry * 0.45); ctx.quadraticCurveTo(cx + k * 26, cy + ry * 1.0, cx + k * 20, cy + ry * 1.3); ctx.stroke(); }
      ell(ctx, cx, cy + ry * 0.55, rx * 0.42, ry * 0.2, sp.skin, null);
    }
    drawHair(ctx, sp, cx, cy);

    // ---- face ----
    const ex = rx * 0.36, ey = cy + ry * 0.02;
    const lk = pose.look * 9, lkY = pose.lookY * 6;
    const expr = pose.expr; const blink = pose.blink || 0;
    const happyEyes = expr === 'laugh' || expr === 'happy2';
    if (sp.blush) { ell(ctx, cx - rx * 0.62, cy + ry * 0.36, 22, 13, 'rgba(240,90,90,.35)'); ell(ctx, cx + rx * 0.62, cy + ry * 0.36, 22, 13, 'rgba(240,90,90,.35)'); }
    if (sp.freckles) for (const s of [-1, 1]) for (let i = 0; i < 3; i++) ell(ctx, cx + s * (rx * 0.5 + i * 11), cy + ry * 0.26 + (i % 2) * 8, 3, 3, '#a85a2a');
    for (const s of [-1, 1]) {
      const x = cx + s * ex;
      if (happyEyes) { // ^ ^ eyes
        ctx.beginPath(); ctx.arc(x, ey + 8, 15, Math.PI * 1.1, Math.PI * 1.9); ctx.strokeStyle = INK; ctx.lineWidth = 7; ctx.stroke();
      } else if (sp.eyes === 'white') {
        ell(ctx, x, ey + 4, 28, 33, '#eef2f4', INK, 5); ell(ctx, x + lk, ey + 4, 6, 6, 'rgba(60,30,40,.7)');
        ctx.strokeStyle = 'rgba(170,30,40,.6)'; ctx.lineWidth = 2.5; for (let k = 0; k < 5; k++) { const a = -2.2 + k * 0.7; ctx.beginPath(); ctx.moveTo(x + Math.cos(a) * 28, ey + 4 + Math.sin(a) * 33); ctx.lineTo(x + Math.cos(a) * 14, ey + 4 + Math.sin(a) * 16); ctx.stroke(); }
      } else if (sp.eyes === 'black') {
        ell(ctx, x, ey + 12, 30, 40, 'rgba(40,30,70,.30)'); ell(ctx, x + lk, ey + 4, expr === 'scream' ? 25 : 21, expr === 'scream' ? 32 : 29, '#05040a'); ell(ctx, x + lk, ey + 40, 22, 8, 'rgba(60,40,90,.4)'); ell(ctx, x + lk - 4, ey - 6, 3, 3, 'rgba(170,230,255,.55)');
      } else if (blink > 0.5) {
        line(ctx, [[x - 13, ey + 4], [x + 13, ey + 4]], 6, INK);
      } else {
        const sc = (expr === 'surprise' || expr === 'scream' || expr === 'scared') ? 1.3 : 1;
        ell(ctx, x + lk, ey + lkY, 11 * sc, (13 - blink * 8) * sc, INK);
        ell(ctx, x + lk - 3, ey + lkY - 4, 3.6 * sc, 3.6 * sc, '#fff');
      }
      // brows
      let by = ey - 34 - (expr === 'surprise' || expr === 'scream' || expr === 'scared' ? 12 : 0), ang = 0;
      if (expr === 'worry' || expr === 'scared') ang = s * -0.35; if (expr === 'scream') ang = s * 0.25; if (expr === 'smug') ang = s > 0 ? -0.35 : 0.1; if (expr === 'happy' || expr === 'laugh') by -= 4;
      if (sp.ghost && expr !== 'scream' && expr !== 'scared') { /* no brows on the ghost */ } else {
      ctx.save(); ctx.translate(x, by); ctx.rotate(ang);
      const bw = (sp.brow || 1) * 8;
      line(ctx, [[-18, 2], [-2, -5], [18, 1]], bw, sp.name === 'oldman' || sp.name === 'oldwoman' ? '#bdb7ad' : shade(sp.hairC, -0.15));
      ctx.restore(); }
      if (sp.glasses) { ell(ctx, x, ey + 2, 30, 28, 'rgba(210,235,255,.22)', '#3a2c20', 5); }
    }
    if (sp.glasses) { line(ctx, [[cx - ex + 28, ey - 2], [cx + ex - 28, ey - 2]], 5, '#3a2c20'); line(ctx, [[cx - ex - 30, ey], [cx - rx + 4, ey - 6]], 5, '#3a2c20'); line(ctx, [[cx + ex + 30, ey], [cx + rx - 4, ey - 6]], 5, '#3a2c20'); }
    if (sp.lash) for (const s of [-1, 1]) { const x = cx + s * ex; line(ctx, [[x + s * 12, ey - 4], [x + s * 22, ey - 8]], 4, INK); }
    if (sp.ghost && sp.hair === 'longwet') { ctx.fillStyle = sp.hairC; for (let k = 0; k < 4; k++) { ctx.beginPath(); ctx.moveTo(cx - ex - 28 + k * 14, cy - ry * 0.5); ctx.quadraticCurveTo(cx - ex - 40 + k * 18, cy, cx - ex - 20 + k * 14 + (k % 2) * 8, cy + ry * 0.55); ctx.lineTo(cx - ex - 14 + k * 14, cy - ry * 0.45); ctx.fill(); } }
    if (sp.ghost) { ctx.strokeStyle = 'rgba(40,40,80,.28)'; ctx.lineWidth = 2.5; for (const [a, b, c2, d] of [[0.55, 0.05, 0.62, 0.35], [-0.5, 0.15, -0.58, 0.5]]) { ctx.beginPath(); ctx.moveTo(cx + a * rx, cy + b * ry); ctx.lineTo(cx + (a + c2) / 2 * rx, cy + (b + d) / 2 * ry + 6); ctx.lineTo(cx + c2 * rx, cy + d * ry); ctx.stroke(); } }
    if (sp.bindi) ell(ctx, cx, cy - ry * 0.28, 8, 10, '#b8202c');
    if (sp.tilak) { for (let i = 0; i < 3; i++) line(ctx, [[cx - 36, cy - ry * 0.62 + i * 11], [cx + 36, cy - ry * 0.62 + i * 11]], 6, '#f1ebdc'); ell(ctx, cx, cy - ry * 0.3, 6, 7, '#c8202c'); }
    if (sp.nosering) ell(ctx, cx - 20, cy + ry * 0.36, 8, 8, null, '#e3b43a', 3);
    if (sp.smudge) { ctx.strokeStyle = 'rgba(160,20,30,.7)'; ctx.lineWidth = 9; ctx.beginPath(); ctx.moveTo(cx + 6, cy - ry * 0.3); ctx.quadraticCurveTo(cx + 40, cy - ry * 0.05, cx + 36, cy + ry * 0.36); ctx.stroke(); }
    if (sp.redtears) { ctx.strokeStyle = 'rgba(150,15,25,.85)'; ctx.lineWidth = 6; for (const s of [-1, 1]) { ctx.beginPath(); ctx.moveTo(cx + s * ex, ey + 30); ctx.quadraticCurveTo(cx + s * (ex + 4), ey + 80, cx + s * (ex - 6), ey + 130); ctx.stroke(); } }
    // nose
    ctx.beginPath(); ctx.arc(cx + 6, cy + ry * 0.3, 11, 0.2, Math.PI * 0.95); ctx.strokeStyle = shade(sp.skinSh, -0.35); ctx.lineWidth = 5; ctx.stroke();
    // wrinkles
    if (sp.wrinkles) for (const s of [-1, 1]) { line(ctx, [[cx + s * (ex + 34), ey + 2], [cx + s * (ex + 48), ey - 4]], 3.5, shade(sp.skinSh, -0.3)); line(ctx, [[cx + s * (ex + 34), ey + 12], [cx + s * (ex + 48), ey + 12]], 3.5, shade(sp.skinSh, -0.3)); }
    // mouth
    const my = cy + ry * 0.58, tk = pose.talk;
    ctx.strokeStyle = INK; ctx.lineWidth = 6; ctx.lineCap = 'round';
    if (expr === 'laugh') {
      ctx.beginPath(); ctx.moveTo(cx - 44, my - 8); ctx.quadraticCurveTo(cx, my + 12, cx + 44, my - 8); ctx.quadraticCurveTo(cx + 40, my + 58 + tk * 8, cx, my + 58 + tk * 8); ctx.quadraticCurveTo(cx - 40, my + 58 + tk * 8, cx - 44, my - 8); ctx.closePath();
      ctx.fillStyle = '#8c1f2a'; ctx.fill(); ctx.stroke(); ell(ctx, cx, my + 44 + tk * 4, 20, 11, '#ee6b78');
      ctx.fillStyle = '#fff'; ctx.fillRect(cx - 28, my - 3, 56, 10);
    } else if (expr === 'scream') {
      ctx.beginPath(); ctx.ellipse(cx, my + 22, 44, 62, 0, 0, TAU); ctx.fillStyle = sp.ghost ? '#05040a' : '#6e1220'; ctx.fill(); ctx.stroke(); if (!sp.ghost) { ell(ctx, cx, my + 58, 26, 16, '#ee6b78'); ctx.fillStyle = '#fff'; ctx.fillRect(cx - 34, my - 36, 68, 12); }
    } else if (expr === 'scared') {
      ctx.beginPath(); ctx.moveTo(cx - 24, my + 14); for (let i = 0; i <= 6; i++) ctx.lineTo(cx - 24 + i * 8, my + (i % 2 ? 6 : 16)); ctx.stroke();
    } else if (expr === 'surprise') {
      ell(ctx, cx, my + 6, 20, 26 + tk * 6, '#8c1f2a', INK, 6);
    } else if (tk > 0.08) {
      ctx.beginPath(); ctx.ellipse(cx + (expr === 'smug' ? 6 : 0), my + 6, 26 - tk * 4, 6 + tk * 22, 0, 0, TAU);
      ctx.fillStyle = '#8c1f2a'; ctx.fill(); ctx.stroke();
      if (tk > 0.4) ell(ctx, cx, my + 6 + tk * 14, 12, 5 + tk * 3, '#ee6b78');
    } else if (expr === 'happy') {
      ctx.beginPath(); ctx.arc(cx, my - 16, 40, 0.25, Math.PI - 0.25); ctx.stroke();
    } else if (expr === 'smug') {
      ctx.beginPath(); ctx.moveTo(cx - 28, my + 10); ctx.quadraticCurveTo(cx + 8, my + 22, cx + 38, my - 6); ctx.stroke();
    } else if (expr === 'worry') {
      ctx.beginPath(); ctx.moveTo(cx - 28, my + 16); ctx.quadraticCurveTo(cx, my - 2, cx + 28, my + 16); ctx.stroke();
    } else {
      ctx.beginPath(); ctx.moveTo(cx - 22, my + 6); ctx.quadraticCurveTo(cx, my + 14, cx + 22, my + 6); ctx.stroke();
    }
    if (sp.mustache) {
      ctx.beginPath(); ctx.moveTo(cx, my - 14); ctx.bezierCurveTo(cx - 20, my - 34, cx - 64, my - 14, cx - 70, my + 8); ctx.bezierCurveTo(cx - 46, my - 2, cx - 20, my - 2, cx, my - 6);
      ctx.bezierCurveTo(cx + 20, my - 2, cx + 46, my - 2, cx + 70, my + 8); ctx.bezierCurveTo(cx + 64, my - 14, cx + 20, my - 34, cx, my - 14); ctx.closePath();
      fillStroke(ctx, sp.hairC, 5);
    }
    if (sp.stubble) { ctx.fillStyle = 'rgba(40,25,20,.18)'; ctx.beginPath(); ctx.ellipse(cx, cy + ry * 0.62, rx * 0.56, ry * 0.34, 0, 0, Math.PI); ctx.fill(); }
  }

  function drawHair(ctx, sp, cx, cy) {
    const rx = sp.headRx, ry = sp.headRy, c = sp.hairC;
    ctx.lineJoin = 'round';
    switch (sp.hair) {
      case 'short': {
        ctx.beginPath(); ctx.moveTo(cx - rx * 1.02, cy - 4);
        ctx.bezierCurveTo(cx - rx * 1.12, cy - ry * 1.18, cx + rx * 0.9, cy - ry * 1.3, cx + rx * 1.04, cy - 6);
        ctx.bezierCurveTo(cx + rx * 0.9, cy - ry * 0.55, cx + rx * 0.5, cy - ry * 0.62, cx + rx * 0.12, cy - ry * 0.62);
        ctx.bezierCurveTo(cx - rx * 0.25, cy - ry * 0.4, cx - rx * 0.7, cy - ry * 0.55, cx - rx * 1.02, cy - 4); ctx.closePath(); fillStroke(ctx, c, 7);
        ctx.beginPath(); ctx.moveTo(cx - rx * 0.4, cy - ry * 0.8); ctx.quadraticCurveTo(cx, cy - ry * 1.0, cx + rx * 0.5, cy - ry * 0.78);
        ctx.strokeStyle = 'rgba(255,255,255,.22)'; ctx.lineWidth = 9; ctx.stroke();
        break; }
      case 'long': {
        ctx.beginPath(); ctx.moveTo(cx - rx * 1.04, cy + 8);
        ctx.bezierCurveTo(cx - rx * 1.2, cy - ry * 1.3, cx + rx * 1.2, cy - ry * 1.3, cx + rx * 1.04, cy + 8);
        ctx.bezierCurveTo(cx + rx * 0.95, cy - ry * 0.4, cx + rx * 0.35, cy - ry * 0.52, cx - rx * 0.05, cy - ry * 0.7);
        ctx.bezierCurveTo(cx - rx * 0.35, cy - ry * 0.45, cx - rx * 0.88, cy - ry * 0.42, cx - rx * 1.04, cy + 8); ctx.closePath(); fillStroke(ctx, c, 7);
        ctx.beginPath(); ctx.moveTo(cx - rx * 0.5, cy - ry * 0.82); ctx.quadraticCurveTo(cx, cy - ry * 1.0, cx + rx * 0.55, cy - ry * 0.8);
        ctx.strokeStyle = 'rgba(255,220,180,.28)'; ctx.lineWidth = 10; ctx.stroke();
        break; }
      case 'kid': {
        // messy curly tuft
        const pts = [[-0.95, -0.1], [-1.05, -0.62], [-0.72, -1.05], [-0.3, -1.3], [0.05, -1.46], [0.4, -1.3], [0.8, -1.08], [1.05, -0.55], [0.96, -0.1]];
        ctx.beginPath(); ctx.moveTo(cx + pts[0][0] * rx, cy + pts[0][1] * ry);
        for (let i = 1; i < pts.length; i++) { const p = pts[i], q = pts[i - 1]; ctx.quadraticCurveTo(cx + (q[0] + p[0]) / 2 * rx * 1.12, cy + (q[1] + p[1]) / 2 * ry * 1.12, cx + p[0] * rx, cy + p[1] * ry); }
        ctx.bezierCurveTo(cx + rx * 0.7, cy - ry * 0.5, cx + rx * 0.1, cy - ry * 0.46, cx - rx * 0.2, cy - ry * 0.58);
        ctx.bezierCurveTo(cx - rx * 0.5, cy - ry * 0.4, cx - rx * 0.8, cy - ry * 0.5, cx + pts[0][0] * rx, cy + pts[0][1] * ry);
        ctx.closePath(); fillStroke(ctx, c, 7);
        ctx.beginPath(); ctx.moveTo(cx + 6, cy - ry * 1.4); ctx.quadraticCurveTo(cx + 30, cy - ry * 1.85, cx + 56, cy - ry * 1.5); ctx.strokeStyle = INK; ctx.lineWidth = 7; ctx.stroke();
        ctx.strokeStyle = c; ctx.lineWidth = 3; ctx.stroke();
        break; }
      case 'oldman': {
        for (const s of [-1, 1]) {
          ctx.beginPath(); ctx.moveTo(cx + s * rx * 1.0, cy - ry * 0.45);
          ctx.bezierCurveTo(cx + s * rx * 1.18, cy - ry * 0.5, cx + s * rx * 1.14, cy + ry * 0.1, cx + s * rx * 1.0, cy + ry * 0.1);
          ctx.bezierCurveTo(cx + s * rx * 0.92, cy - ry * 0.1, cx + s * rx * 0.88, cy - ry * 0.3, cx + s * rx * 0.74, cy - ry * 0.52); ctx.closePath(); fillStroke(ctx, c, 6);
        }
        break; }
      case 'ponytail': {
        ctx.beginPath(); ctx.moveTo(cx - rx * 1.03, cy + 6); ctx.bezierCurveTo(cx - rx * 1.18, cy - ry * 1.28, cx + rx * 1.18, cy - ry * 1.28, cx + rx * 1.03, cy + 6);
        ctx.bezierCurveTo(cx + rx * 0.9, cy - ry * 0.42, cx + rx * 0.3, cy - ry * 0.6, cx - rx * 0.1, cy - ry * 0.72); ctx.bezierCurveTo(cx - rx * 0.5, cy - ry * 0.5, cx - rx * 0.9, cy - ry * 0.4, cx - rx * 1.03, cy + 6); ctx.closePath(); fillStroke(ctx, c, 7);
        // high ponytail with red band, swinging to the side
        ctx.beginPath(); ctx.moveTo(cx + rx * 0.55, cy - ry * 0.98); ctx.bezierCurveTo(cx + rx * 1.5, cy - ry * 1.5, cx + rx * 1.7, cy - ry * 0.3, cx + rx * 1.35, cy + ry * 0.55); ctx.bezierCurveTo(cx + rx * 1.35, cy - ry * 0.2, cx + rx * 1.0, cy - ry * 0.7, cx + rx * 0.5, cy - ry * 0.8); ctx.closePath(); fillStroke(ctx, c, 7);
        ell(ctx, cx + rx * 0.6, cy - ry * 0.92, 14, 20, '#c8402f', INK, 5, 0.6);
        break; }
      case 'tuft': {
        ctx.beginPath(); ctx.moveTo(cx - rx * 1.0, cy - 2); ctx.bezierCurveTo(cx - rx * 1.14, cy - ry * 1.2, cx + rx * 1.14, cy - ry * 1.2, cx + rx * 1.0, cy - 2);
        ctx.bezierCurveTo(cx + rx * 0.9, cy - ry * 0.5, cx + rx * 0.4, cy - ry * 0.55, cx + rx * 0.1, cy - ry * 0.52); ctx.bezierCurveTo(cx - rx * 0.3, cy - ry * 0.7, cx - rx * 0.8, cy - ry * 0.5, cx - rx * 1.0, cy - 2); ctx.closePath(); fillStroke(ctx, c, 7);
        for (const [dx, dy, ang] of [[-0.3, -1.05, -0.5], [0.05, -1.12, 0.1], [0.38, -1.02, 0.55]]) { ctx.save(); ctx.translate(cx + dx * rx, cy + dy * ry); ctx.rotate(ang); ctx.beginPath(); ctx.moveTo(-18, 8); ctx.quadraticCurveTo(0, -48, 18, 8); ctx.closePath(); fillStroke(ctx, c, 6); ctx.restore(); }
        break; }
      case 'nanibun': {
        ell(ctx, cx - rx * 0.15, cy - ry * 1.12, rx * 0.4, rx * 0.34, c, INK, 7);
        ctx.beginPath(); ctx.moveTo(cx - rx * 1.02, cy + 4); ctx.bezierCurveTo(cx - rx * 1.16, cy - ry * 1.12, cx + rx * 1.16, cy - ry * 1.12, cx + rx * 1.02, cy + 4);
        ctx.bezierCurveTo(cx + rx * 0.9, cy - ry * 0.5, cx + rx * 0.2, cy - ry * 0.66, cx - rx * 0.1, cy - ry * 0.7); ctx.bezierCurveTo(cx - rx * 0.4, cy - ry * 0.56, cx - rx * 0.9, cy - ry * 0.46, cx - rx * 1.02, cy + 4); ctx.closePath(); fillStroke(ctx, c, 7);
        ctx.strokeStyle = 'rgba(90,86,96,.5)'; ctx.lineWidth = 4; for (let k = -4; k <= 4; k++) { ctx.beginPath(); ctx.moveTo(cx - rx * 0.1, cy - ry * 0.72); ctx.quadraticCurveTo(cx + k * rx * 0.2, cy - ry * 0.9, cx + k * rx * 0.24, cy - ry * 0.35); ctx.stroke(); }
        break; }
      case 'longwet': {
        // heavy centre-parted wet hair framing the face, strands over the forehead
        ctx.beginPath(); ctx.moveTo(cx - rx * 1.06, cy + ry * 0.7); ctx.bezierCurveTo(cx - rx * 1.2, cy - ry * 1.6, cx + rx * 1.2, cy - ry * 1.6, cx + rx * 1.06, cy + ry * 0.7);
        ctx.bezierCurveTo(cx + rx * 0.92, cy, cx + rx * 0.5, cy - ry * 0.52, cx + 6, cy - ry * 0.58); ctx.bezierCurveTo(cx - rx * 0.5, cy - ry * 0.52, cx - rx * 0.92, cy, cx - rx * 1.06, cy + ry * 0.7); ctx.closePath(); fillStroke(ctx, c, 7);
        ctx.strokeStyle = 'rgba(150,180,220,.22)'; ctx.lineWidth = 4; for (let k = -5; k <= 5; k++) { ctx.beginPath(); ctx.moveTo(cx + 4, cy - ry * 0.6); ctx.quadraticCurveTo(cx + k * rx * 0.2, cy - ry * 0.9, cx + k * rx * 0.2, cy + ry * 0.4); ctx.stroke(); }
        if (sp.ghost) { ctx.fillStyle = c; for (let k = 0; k < 7; k++) { ctx.beginPath(); ctx.moveTo(cx - 30 + k * 10, cy - ry * 0.5); ctx.quadraticCurveTo(cx - 40 + k * 14, cy - ry * 0.1, cx - 20 + k * 9 + (k % 2 ? 6 : -6), cy + ry * 0.2); ctx.lineTo(cx - 26 + k * 10, cy - ry * 0.4); ctx.fill(); } }
        break; }
      case 'twobraid': {
        ctx.beginPath(); ctx.moveTo(cx - rx * 1.03, cy + 6); ctx.bezierCurveTo(cx - rx * 1.18, cy - ry * 1.28, cx + rx * 1.18, cy - ry * 1.28, cx + rx * 1.03, cy + 6);
        ctx.bezierCurveTo(cx + rx * 0.9, cy - ry * 0.4, cx + rx * 0.3, cy - ry * 0.6, cx, cy - ry * 0.7); ctx.bezierCurveTo(cx - rx * 0.3, cy - ry * 0.6, cx - rx * 0.9, cy - ry * 0.4, cx - rx * 1.03, cy + 6); ctx.closePath(); fillStroke(ctx, c, 7);
        for (const s of [-1, 1]) { let x = cx + s * rx * 1.0, y = cy + ry * 0.2; for (let k = 0; k < 7; k++) { ell(ctx, x + s * k * 3, y + k * 30, 20 - k * 1.2, 17, c, INK, 5); } ell(ctx, x + s * 21, y + 7 * 30 + 2, 13, 11, '#9c2f3c', INK, 4); }
        break; }
      case 'wild': {
        // big shaggy caveman mane
        ctx.beginPath(); ctx.moveTo(cx - rx * 1.15, cy + ry * 0.35);
        const n = 14; for (let i = 0; i <= n; i++) { const a = Math.PI + (i / n) * Math.PI; const rr = 1.28 + (i % 2 ? 0.34 : 0.0) + Math.sin(i * 2.3) * 0.08; ctx.lineTo(cx + Math.cos(a) * rx * rr, cy - ry * 0.1 + Math.sin(a) * ry * rr * 1.05); }
        ctx.lineTo(cx + rx * 1.15, cy + ry * 0.35); ctx.lineTo(cx + rx * 0.95, cy - ry * 0.1);
        ctx.bezierCurveTo(cx + rx * 0.9, cy - ry * 0.6, cx + rx * 0.3, cy - ry * 0.55, cx + rx * 0.05, cy - ry * 0.7); ctx.bezierCurveTo(cx - rx * 0.4, cy - ry * 0.5, cx - rx * 0.9, cy - ry * 0.5, cx - rx * 0.95, cy - ry * 0.1); ctx.closePath(); fillStroke(ctx, c, 7);
        ctx.strokeStyle = 'rgba(255,220,170,.18)'; ctx.lineWidth = 6; for (let k = -4; k <= 4; k++) { ctx.beginPath(); ctx.moveTo(cx + k * 18, cy - ry * 1.05); ctx.quadraticCurveTo(cx + k * 26, cy - ry * 0.8, cx + k * 14, cy - ry * 0.6); ctx.stroke(); }
        break; }
      case 'messy': {
        ctx.beginPath(); ctx.moveTo(cx - rx * 1.04, cy + 4);
        const n = 11; for (let i = 0; i <= n; i++) { const a = Math.PI + (i / n) * Math.PI; const rr = 1.12 + (i % 2 ? 0.22 : 0.02); ctx.lineTo(cx + Math.cos(a) * rx * rr, cy - ry * 0.05 + Math.sin(a) * ry * rr * 1.04); }
        ctx.lineTo(cx + rx * 1.04, cy + 4); ctx.bezierCurveTo(cx + rx * 0.9, cy - ry * 0.45, cx + rx * 0.2, cy - ry * 0.6, cx - rx * 0.1, cy - ry * 0.7); ctx.bezierCurveTo(cx - rx * 0.4, cy - ry * 0.5, cx - rx * 0.9, cy - ry * 0.45, cx - rx * 1.04, cy + 4); ctx.closePath(); fillStroke(ctx, c, 7);
        break; }
      case 'sidebraid': { // centre-parted, thick braid over one shoulder, red hair clip
        ctx.beginPath(); ctx.moveTo(cx - rx * 1.03, cy + 6); ctx.bezierCurveTo(cx - rx * 1.16, cy - ry * 1.26, cx + rx * 1.16, cy - ry * 1.26, cx + rx * 1.03, cy + 6);
        ctx.bezierCurveTo(cx + rx * 0.9, cy - ry * 0.38, cx + rx * 0.3, cy - ry * 0.56, cx + 4, cy - ry * 0.72); ctx.bezierCurveTo(cx - rx * 0.3, cy - ry * 0.56, cx - rx * 0.9, cy - ry * 0.38, cx - rx * 1.03, cy + 6); ctx.closePath(); fillStroke(ctx, c, 7);
        for (let k = 0; k < 8; k++) ell(ctx, cx - rx * 1.0 - k * 2, cy + ry * 0.3 + k * 34, 22 - k * 1.6, 19, c, INK, 5);
        ell(ctx, cx - rx * 1.04 - 16, cy + ry * 0.3 + 8 * 34, 12, 10, '#d9533f', INK, 4);
        ctx.beginPath(); ctx.roundRect(cx + rx * 0.42, cy - ry * 0.72, 44, 14, 6); fillStroke(ctx, '#d9533f', 4);
        break; }
      case 'bowl': { // kid bowl-cut with straight fringe
        ctx.beginPath(); ctx.moveTo(cx - rx * 1.06, cy + ry * 0.16); ctx.bezierCurveTo(cx - rx * 1.2, cy - ry * 1.35, cx + rx * 1.2, cy - ry * 1.35, cx + rx * 1.06, cy + ry * 0.16);
        ctx.lineTo(cx + rx * 0.94, cy - ry * 0.22); ctx.lineTo(cx + rx * 0.5, cy - ry * 0.34); ctx.lineTo(cx, cy - ry * 0.3); ctx.lineTo(cx - rx * 0.5, cy - ry * 0.36); ctx.lineTo(cx - rx * 0.94, cy - ry * 0.22); ctx.closePath(); fillStroke(ctx, c, 7);
        ctx.beginPath(); ctx.moveTo(cx - rx * 0.4, cy - ry * 0.95); ctx.quadraticCurveTo(cx, cy - ry * 1.08, cx + rx * 0.4, cy - ry * 0.94); ctx.strokeStyle = 'rgba(255,255,255,.18)'; ctx.lineWidth = 8; ctx.stroke();
        break; }
      case 'sidepart': { // neat oiled side-parting
        ctx.beginPath(); ctx.moveTo(cx - rx * 1.02, cy - 2); ctx.bezierCurveTo(cx - rx * 1.1, cy - ry * 1.2, cx + rx * 1.1, cy - ry * 1.2, cx + rx * 1.02, cy - 2);
        ctx.bezierCurveTo(cx + rx * 0.9, cy - ry * 0.55, cx + rx * 0.3, cy - ry * 0.66, cx - rx * 0.3, cy - ry * 0.7); ctx.bezierCurveTo(cx - rx * 0.6, cy - ry * 0.62, cx - rx * 0.9, cy - ry * 0.5, cx - rx * 1.02, cy - 2); ctx.closePath(); fillStroke(ctx, c, 7);
        ctx.beginPath(); ctx.moveTo(cx - rx * 0.3, cy - ry * 1.05); ctx.quadraticCurveTo(cx - rx * 0.28, cy - ry * 0.8, cx - rx * 0.32, cy - ry * 0.68); ctx.strokeStyle = INK; ctx.lineWidth = 5; ctx.stroke();
        break; }
      case 'gajra': { // centre parting, hair pulled back, jasmine garland on one side
        ctx.beginPath(); ctx.moveTo(cx - rx * 1.04, cy + 20); ctx.bezierCurveTo(cx - rx * 1.2, cy - ry * 1.28, cx + rx * 1.2, cy - ry * 1.28, cx + rx * 1.04, cy + 20);
        ctx.bezierCurveTo(cx + rx * 0.96, cy - ry * 0.3, cx + rx * 0.3, cy - ry * 0.6, cx + 3, cy - ry * 0.7); ctx.bezierCurveTo(cx - rx * 0.3, cy - ry * 0.6, cx - rx * 0.96, cy - ry * 0.3, cx - rx * 1.04, cy + 20); ctx.closePath(); fillStroke(ctx, c, 7);
        ell(ctx, cx + rx * 0.5, cy - ry * 1.02, rx * 0.36, rx * 0.3, c, INK, 6);
        for (let k = 0; k < 7; k++) ell(ctx, cx + rx * 0.2 + k * 14, cy - ry * 1.02 + Math.sin(k) * 6, 9, 9, '#fffbe8', INK, 3);
        break; }
      case 'shikha': { // bald head with a single tuft (shikha) at the back-top
        ctx.beginPath(); ctx.moveTo(cx - 14, cy - ry * 0.98); ctx.quadraticCurveTo(cx - 6, cy - ry * 1.55, cx + 8, cy - ry * 1.62); ctx.quadraticCurveTo(cx + 26, cy - ry * 1.4, cx + 16, cy - ry * 0.98); ctx.closePath(); fillStroke(ctx, c, 6);
        for (const s of [-1, 1]) { ctx.beginPath(); ctx.moveTo(cx + s * rx * 0.95, cy - ry * 0.35); ctx.quadraticCurveTo(cx + s * rx * 1.12, cy - ry * 0.2, cx + s * rx * 0.98, cy + ry * 0.04); ctx.strokeStyle = c; ctx.lineWidth = 7; ctx.stroke(); }
        break; }
      case 'greybob': { // chin-length grey-black bob with a white streak
        ctx.beginPath(); ctx.moveTo(cx - rx * 1.08, cy + ry * 0.55); ctx.bezierCurveTo(cx - rx * 1.2, cy - ry * 1.3, cx + rx * 1.2, cy - ry * 1.3, cx + rx * 1.08, cy + ry * 0.55);
        ctx.bezierCurveTo(cx + rx * 0.94, cy + ry * 0.1, cx + rx * 0.9, cy - ry * 0.3, cx + rx * 0.3, cy - ry * 0.55); ctx.bezierCurveTo(cx - rx * 0.1, cy - ry * 0.7, cx - rx * 0.7, cy - ry * 0.5, cx - rx * 0.92, cy - ry * 0.2); ctx.bezierCurveTo(cx - rx * 0.96, cy + ry * 0.1, cx - rx * 0.98, cy + ry * 0.3, cx - rx * 1.08, cy + ry * 0.55); ctx.closePath(); fillStroke(ctx, c, 7);
        ctx.beginPath(); ctx.moveTo(cx - rx * 0.1, cy - ry * 0.9); ctx.quadraticCurveTo(cx - rx * 0.5, cy - ry * 0.6, cx - rx * 0.95, cy + ry * 0.3); ctx.strokeStyle = '#e8e4ea'; ctx.lineWidth = 9; ctx.stroke();
        break; }
      case 'oldwoman': {
        ell(ctx, cx, cy - ry * 1.12, rx * 0.46, rx * 0.4, c, INK, 7); // bun
        ctx.beginPath(); ctx.arc(cx, cy - ry * 1.12, rx * 0.2, 0.3, 4.6); ctx.strokeStyle = 'rgba(120,110,130,.55)'; ctx.lineWidth = 5; ctx.stroke();
        ctx.beginPath(); ctx.moveTo(cx - rx * 1.02, cy + 4);
        ctx.bezierCurveTo(cx - rx * 1.16, cy - ry * 1.14, cx + rx * 1.16, cy - ry * 1.14, cx + rx * 1.02, cy + 4);
        ctx.bezierCurveTo(cx + rx * 0.9, cy - ry * 0.46, cx + rx * 0.4, cy - ry * 0.56, cx, cy - ry * 0.6);
        ctx.bezierCurveTo(cx - rx * 0.4, cy - ry * 0.56, cx - rx * 0.9, cy - ry * 0.46, cx - rx * 1.02, cy + 4); ctx.closePath(); fillStroke(ctx, c, 7);
        break; }
    }
  }

  G.CHARS = { SPECS, draw, geometry, armPts, INK, shade, line, ell };
})(typeof window !== 'undefined' ? window : globalThis);
