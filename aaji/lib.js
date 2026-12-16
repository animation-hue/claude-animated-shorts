import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { toon, part, RES } from '/horror/chabi/c3d.js';
export { toon, part, RES };
export const B = (w, h, d, r = .025) => new RoundedBoxGeometry(w, h, d, 3, Math.min(r, w / 2.1, h / 2.1, d / 2.1));
export const bx = (p, w, h, d, col, x = 0, y = 0, z = 0, o = {}) => part(p, B(w, h, d, o.r == null ? .02 : o.r), o.mat || toon(col, o.ex), x, y, z, o);

// ---------- faces (cute, on a flat box head) ----------
export function faceTex(o, expr = 'neutral', talk = 0) {
  const S = 512, c = document.createElement('canvas'); c.width = c.height = S; const g = c.getContext('2d'); const INK = '#2a1a1c';
  g.lineCap = g.lineJoin = 'round'; const ex = 112, ey = 232;
  if (o.blush || /shy|happy|proud|cheer/.test(expr)) for (const s of [-1, 1]) { g.fillStyle = 'rgba(232,96,96,' + (expr === 'shy' ? .5 : .32) + ')'; g.beginPath(); g.ellipse(S / 2 + s * 160, ey + 78, 40, 24, 0, 0, 7); g.fill(); }
  if (o.bindi) { g.fillStyle = '#c4202c'; g.beginPath(); g.arc(S / 2, 112, 11, 0, 7); g.fill(); }
  const arcEye = ['happy', 'cheer', 'proud', 'sneeze'].includes(expr);
  for (const s of [-1, 1]) {
    const x = S / 2 + s * ex;
    if (expr === 'sneeze') { g.strokeStyle = INK; g.lineWidth = 14; g.beginPath(); g.moveTo(x - s * 26, ey - 22); g.lineTo(x + s * 22, ey); g.lineTo(x - s * 26, ey + 22); g.stroke(); continue; }
    if (arcEye) { g.strokeStyle = INK; g.lineWidth = 15; g.beginPath(); g.arc(x, ey + 10, 30, Math.PI * 1.1, Math.PI * 1.9); g.stroke(); continue; }
    if (expr === 'blink') { g.strokeStyle = INK; g.lineWidth = 13; g.beginPath(); g.moveTo(x - 28, ey + 6); g.lineTo(x + 28, ey + 6); g.stroke(); continue; }
    const k = expr === 'curious' ? 1.12 : 1, look = expr === 'shy' ? [s * 0 - 8, 12] : expr === 'curious' ? [6, -4] : [0, 0];
    g.fillStyle = INK; g.beginPath(); g.ellipse(x + look[0], ey + look[1], 29 * k, 38 * k, 0, 0, 7); g.fill();
    g.fillStyle = '#fff'; g.beginPath(); g.arc(x + look[0] - 9, ey + look[1] - 13, 10 * k, 0, 7); g.fill(); g.beginPath(); g.arc(x + look[0] + 10, ey + look[1] + 12, 5, 0, 7); g.fill();
    if (expr === 'tear' && s > 0) { g.fillStyle = 'rgba(160,215,245,.9)'; g.beginPath(); g.moveTo(x + 8, ey + 44); g.quadraticCurveTo(x + 26, ey + 78, x + 8, ey + 92); g.quadraticCurveTo(x - 10, ey + 78, x + 8, ey + 44); g.fill(); }
    if (expr === 'tear') { g.fillStyle = 'rgba(190,230,255,.7)'; g.beginPath(); g.ellipse(x, ey + 28, 26, 10, 0, 0, 7); g.fill(); }
  }
  // brows
  if (!o.noBrow) for (const s of [-1, 1]) { const x = S / 2 + s * ex; let by = ey - 74, a = 0; if (expr === 'curious') { by -= s > 0 ? 18 : 0; a = s > 0 ? -.2 : .08; } if (expr === 'tear') a = s * .22; if (expr === 'shy') a = s * .12; g.save(); g.translate(x, by); g.rotate(a); g.strokeStyle = o.brow || INK; g.lineWidth = 13; g.beginPath(); g.moveTo(-34, 3); g.quadraticCurveTo(0, -9, 34, 3); g.stroke(); g.restore(); }
  // mouth
  const my = 372; g.strokeStyle = INK; g.fillStyle = '#8c2431'; g.lineWidth = 12;
  if (expr === 'cheer' || expr === 'sneeze') { g.beginPath(); g.ellipse(S / 2, my + 4, 46, expr === 'sneeze' ? 50 : 42, 0, 0, 7); g.fill(); g.stroke(); g.fillStyle = '#ec7b86'; g.beginPath(); g.ellipse(S / 2, my + 26, 24, 14, 0, 0, 7); g.fill(); }
  else if (talk > 0 || expr === 'talk') { const h = 12 + 32 * (talk || .6); g.beginPath(); g.ellipse(S / 2, my + 2, 36, h, 0, 0, 7); g.fill(); g.stroke(); }
  else if (expr === 'happy') { g.beginPath(); g.moveTo(S / 2 - 52, my - 14); g.quadraticCurveTo(S / 2, my + 52, S / 2 + 52, my - 14); g.closePath(); g.fill(); g.stroke(); }
  else if (expr === 'curious') { g.beginPath(); g.ellipse(S / 2 + 8, my + 4, 18, 24, 0, 0, 7); g.fill(); g.stroke(); }
  else if (expr === 'shy' || expr === 'proud' || expr === 'tear') { g.beginPath(); g.moveTo(S / 2 - 38, my); g.quadraticCurveTo(S / 2, my + 30, S / 2 + 38, my); g.stroke(); }
  else { g.beginPath(); g.moveTo(S / 2 - 34, my); g.quadraticCurveTo(S / 2, my + 20, S / 2 + 34, my); g.stroke(); }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t; }
function faceMesh(hw, hh, hd, o, expr, talk) { const m = new THREE.Mesh(new THREE.PlaneGeometry(hw * .98, hh * .98), new THREE.MeshBasicMaterial({ map: faceTex(o, expr, talk), transparent: true, polygonOffset: true, polygonOffsetFactor: -4 })); m.position.z = hd / 2 + .004; m.renderOrder = 3; return m; }
export function setExpr(G, expr, talk = 0) { const u = G.userData, hd = u.head; hd.remove(u.face); u.face.material.map.dispose(); u.face = faceMesh(u.hw, u.hh, u.hd, u.o, expr, talk); hd.add(u.face); }

// ---------- box-person builder ----------
export function boxPerson(o) {
  const G = new THREE.Group(), J = {}, sk = toon(o.skin);
  const lh = o.legH || .42, th = o.torsoH || .5, tw = o.tw || .46, td = o.td || .28, hw = o.hw || .5, hh = o.hh || .44, hdp = o.hd || .42, sc = o.s || 1;
  const top = toon(o.top), pants = toon(o.pants || o.top), shoe = toon(o.shoe || '#5a3a24');
  for (const s of [-1, 1]) { const L = new THREE.Group(); L.position.set(s * tw * .27, lh, 0); G.add(L); J[s < 0 ? 'legL' : 'legR'] = L;
    if (!o.skirt) part(L, B(tw * .4, lh - .06, td * .72, .03), pants, 0, -(lh - .06) / 2, 0); else part(L, B(tw * .3, lh - .06, td * .6, .03), toon(o.legSkin || o.skin), 0, -(lh - .06) / 2, 0);
    part(L, B(tw * .44, .08, td * 1.1, .03), shoe, 0, -lh + .04, .04); }
  const T = new THREE.Group(); T.position.y = lh; G.add(T); J.torso = T;
  part(T, B(tw, th, td, .04), top, 0, th / 2, 0);
  if (o.skirt) part(T, B(o.skirt[0], o.skirt[1], o.skirt[2], .05), toon(o.skirtCol || o.top), 0, -o.skirt[1] / 2 + .08, 0);
  part(T, B(.12, .08, .12, .02), sk, 0, th + .02, 0);
  const H = new THREE.Group(); H.position.y = th + .05 + hh / 2; T.add(H); J.head = H;
  part(H, B(hw, hh, hdp, .08), sk, 0, 0, 0, { px: 3.2 });
  for (const s of [-1, 1]) part(H, B(.05, .13, .08, .02), sk, s * (hw / 2 + .02), -.02, 0);
  part(H, B(.07, .07, .06, .02), sk, 0, -.04, hdp / 2 + .02, { px: 2 });
  const face = faceMesh(hw, hh, hdp, o, 'neutral', 0); H.add(face);
  if (o.hair) o.hair(H, hw, hh, hdp);
  for (const s of [-1, 1]) { const A = new THREE.Group(); A.position.set(s * (tw / 2 + .075), th - .09, 0); T.add(A); J[s < 0 ? 'armL' : 'armR'] = A; A.rotation.z = s * .1;
    part(A, B(.14, .34, .14, .035), toon(o.sleeve || o.top), 0, -.16, 0);
    const E = new THREE.Group(); E.position.y = -.33; A.add(E); J[s < 0 ? 'elbowL' : 'elbowR'] = E;
    part(E, B(.12, .26, .12, .03), toon(o.fore || o.sleeve || o.top), 0, -.12, 0); part(E, B(.13, .12, .13, .035), sk, 0, -.29, 0);
    if (o.bangles) for (let i = 0; i < 3; i++) part(E, B(.15, .022, .15, .008), toon(i % 2 ? '#d9a63a' : '#c4202c'), 0, -.2 - i * .03, 0, { ink: false }); }
  if (o.torsoX) o.torsoX(T, th, tw, td);
  if (o.extra) o.extra(G, J);
  G.scale.setScalar(sc);
  G.userData = { J, head: H, face, hw, hh, hd: hdp, o, height: (lh + th + hh + .1) * sc, face0: face };
  return G; }

const hairBox = (H, col, hw, hh, hd) => { bx(H, hw * 1.06, hh * .34, hd * 1.08, col, 0, hh * .4, -.0, { r: .05 }); bx(H, hw * 1.06, hh * .95, hd * .4, col, 0, -.02, -hd * .34, { r: .05 }); bx(H, hw * 1.0, hh * .17, hd * .3, col, 0, hh * .27, hd * .36, { r: .03 }); for (const s of [-1, 1]) bx(H, hw * .1, hh * .7, hd * .8, col, s * hw * .52, .0, -hd * .08, { r: .03 }); };
export const CAST = {};
CAST.madhvi = () => ({ skin: '#dba26c', top: '#e7a93a', sleeve: '#e7a93a', pants: '#f2e4c8', shoe: '#8a5a33', bindi: true, blush: true, hw: .5, hh: .44, hd: .42, legH: .42, torsoH: .5, tw: .46, bangles: true,
  hair: (H, hw, hh, hd) => hairBox(H, '#1a1216', hw, hh, hd),
  torsoX: (T, th, tw, td) => { bx(T, tw * 1.02, .06, td * 1.04, '#c5602a', 0, .03, 0, { ink: false }); bx(T, tw * .28, .08, .02, '#fff4d6', 0, th - .04, td / 2 + .01, { ink: false });
    bx(T, .15, th * 1.1, td * 1.5, '#d9567a', -tw * .35, th * .48, 0, { r: .03, rot: [0, 0, .5], px: 2.2 }); bx(T, tw * 1.05, .1, td * 1.45, '#d9567a', 0, th - .02, 0, { r: .03, px: 2.2 }); bx(T, .12, th * .95, .05, '#d9567a', tw * .33, th * .38, -td / 2 - .03, { r: .02, px: 2 });
    for (let i = 0; i < 4; i++) bx(T, .1 - i * .008, .14, .1 - i * .008, i % 2 ? '#1a1216' : '#241a20', tw * .36, th * .62 - i * .13, td / 2 + .08, { r: .03, px: 2 }); bx(T, .1, .05, .1, '#c4202c', tw * .36, th * .62 - 4 * .13, td / 2 + .08, { ink: false }); } });
CAST.maa = () => ({ skin: '#cf9462', top: '#3e8c5c', sleeve: '#3e8c5c', pants: '#3e8c5c', shoe: '#6b4a2a', bindi: true, hw: .52, hh: .44, hd: .43, legH: .38, torsoH: .52, tw: .5, td: .3, skirt: [.62, .38, .4], skirtCol: '#3e8c5c', bangles: true,
  hair: (H, hw, hh, hd) => { bx(H, hw * 1.06, hh * .3, hd * 1.06, '#2a2224', 0, hh * .42, 0, { r: .05 }); bx(H, hw * 1.06, hh * .9, hd * .36, '#2a2224', 0, 0, -hd * .34, { r: .05 }); bx(H, hw * .4, hw * .3, hd * .4, '#2a2224', 0, hh * .66, -hd * .2, { r: .06 }); for (const s of [-1, 1]) bx(H, hw * .1, hh * .55, hd * .7, '#2a2224', s * hw * .53, 0, -hd * .1); bx(H, hw * .5, .035, .02, '#d8d4cf', -hw * .1, hh * .5, hd / 2 + .0, { ink: false }); },
  torsoX: (T, th, tw, td) => { bx(T, .26, th * 1.08, td * 1.4, '#2d6a45', -tw * .28, th * .46, 0, { rot: [0, 0, .55], px: 2.2 }); bx(T, .08, th * 1.1, td * 1.42, '#d9a63a', -tw * .1, th * .48, 0, { rot: [0, 0, .55], ink: false }); bx(T, tw * 1.08, .11, td * 1.45, '#2d6a45', 0, th - .02, 0, { px: 2.2 }); bx(T, .63, .07, .41, '#d9a63a', 0, -.24, 0, { ink: false, r: .01 }); bx(T, .26, .5, .06, '#2d6a45', tw * .3, th * .2, td / 2 + .05, { px: 2 }); } });
CAST.aaji = () => ({ skin: '#e2ac7a', top: '#c4604a', sleeve: '#c4604a', pants: '#c4604a', shoe: '#6b4a2a', bindi: true, blush: true, hw: .5, hh: .43, hd: .42, legH: .38, torsoH: .5, tw: .46, skirt: [.58, .38, .38], skirtCol: '#c4604a', s: .98,
  hair: (H, hw, hh, hd) => { bx(H, hw * 1.06, hh * .32, hd * 1.06, '#241a1c', 0, hh * .4, 0, { r: .05 }); bx(H, hw * 1.06, hh * .9, hd * .36, '#241a1c', 0, 0, -hd * .34, { r: .05 }); bx(H, hw * .36, hw * .36, hd * .36, '#241a1c', hw * .34, hh * .22, -hd * .4, { r: .06 }); for (let i = 0; i < 4; i++) bx(H, .06, .06, .06, '#fffdf4', hw * .42 + i * .035 - .05, hh * .1 - i * .05, -hd * .52, { ink: false }); for (const s of [-1, 1]) bx(H, hw * .1, hh * .55, hd * .7, '#241a1c', s * hw * .53, 0, -hd * .1); },
  torsoX: (T, th, tw, td) => { bx(T, .24, th * 1.05, td * 1.4, '#a8452f', -tw * .28, th * .46, 0, { rot: [0, 0, .55], px: 2.2 }); bx(T, .07, th * 1.08, td * 1.42, '#fff4d6', -tw * .1, th * .48, 0, { rot: [0, 0, .55], ink: false }); bx(T, tw * 1.08, .1, td * 1.45, '#a8452f', 0, th - .02, 0, { px: 2.2 }); bx(T, .59, .07, .39, '#fff4d6', 0, -.24, 0, { ink: false, r: .01 }); } });
CAST.customer = () => ({ skin: '#b98050', top: '#3a8fb0', sleeve: '#3a8fb0', pants: '#efe6d2', shoe: '#6b4a2a', hw: .5, hh: .43, hd: .42, legH: .42, torsoH: .5, tw: .5, td: .3, browW: 1,
  hair: (H, hw, hh, hd) => { bx(H, hw * 1.08, hh * .3, hd * 1.08, '#fff6e0', 0, hh * .42, 0, { r: .05 }); bx(H, hw * .5, .06, .05, '#1a1216', 0, -hh * .28, hd / 2 + .02, { ink: false }); },
  torsoX: (T, th, tw, td) => { bx(T, .06, th * .8, .03, '#2a6f8c', 0, th * .45, td / 2 + .01, { ink: false }); } });
CAST.helper = () => ({ skin: '#c88d58', top: '#6bb04a', sleeve: '#6bb04a', pants: '#3b5a8c', shoe: '#2a2a30', hw: .5, hh: .46, hd: .44, legH: .34, torsoH: .38, tw: .42, td: .26, s: .9,
  hair: (H, hw, hh, hd) => { bx(H, hw * 1.1, hh * .26, hd * 1.1, '#e0452a', 0, hh * .42, 0, { r: .04 }); bx(H, hw * .86, .05, hd * .55, '#e0452a', 0, hh * .3, hd * .68, { r: .02 }); } });
export function build(name) { const G = boxPerson(CAST[name]()); G.userData.name = name; return G; }
