import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
const INKC = new THREE.Color('#1a1330');
export const grad = new THREE.DataTexture(new Uint8Array([90,90,90,255,160,160,160,255,220,220,220,255,255,255,255,255]), 4, 1, THREE.RGBAFormat);
grad.minFilter = grad.magFilter = THREE.NearestFilter; grad.needsUpdate = true;
export const RES = new THREE.Vector2(1000, 1000);
export const toon = (color, extra) => new THREE.MeshToonMaterial(Object.assign({ color, gradientMap: grad }, extra || {}));
const mkInk = px => new THREE.ShaderMaterial({ side: THREE.BackSide, uniforms: { uPx: { value: px }, uRes: { value: RES }, uCol: { value: INKC } },
  vertexShader: `uniform float uPx; uniform vec2 uRes; void main(){ vec4 p=projectionMatrix*modelViewMatrix*vec4(position,1.); vec3 n=normalize(normalMatrix*normal);
   vec2 o=normalize((projectionMatrix*vec4(n,0.)).xy+1e-5); p.xy+=o*uPx*2./uRes*p.w; gl_Position=p; }`,
  fragmentShader: `uniform vec3 uCol; void main(){ gl_FragColor=vec4(uCol,1.); }` });
const INKS = {}; const inkM = px => INKS[px] || (INKS[px] = mkInk(px));
export function part(parent, geo, mat, x = 0, y = 0, z = 0, o = {}) {
  const m = new THREE.Mesh(geo, mat); m.position.set(x, y, z); if (o.rot) m.rotation.set(...o.rot); if (o.scale) m.scale.set(...o.scale);
  if (o.ink !== false) m.add(new THREE.Mesh(geo, inkM(o.px || 3))); parent.add(m); return m; }
const box = (w, h, d, r = .02) => new RoundedBoxGeometry(w, h, d, 3, Math.min(r, w / 2.1, h / 2.1, d / 2.1));
const cap = (r, h, rs = 14) => new THREE.CapsuleGeometry(r, h, 6, rs);
const sph = (r) => new THREE.SphereGeometry(r, 36, 24);
const cyl = (rt, rb, h, seg = 24, open = false, ts = 0, tl = Math.PI * 2) => new THREE.CylinderGeometry(rt, rb, h, seg, 1, open, ts, tl);
const lathe = pts => new THREE.LatheGeometry(pts.map(p => new THREE.Vector2(p[0], p[1])), 40);

// ---------------- faces ----------------
export function faceCanvas(o, expr = 'neutral', talk = 0) {
  const W = 760, H = 540, c = document.createElement('canvas'); c.width = W; c.height = H; const g = c.getContext('2d');
  const cx = W / 2, ey = H * .47, ex = 150, INK = '#1a1330';
  g.lineCap = g.lineJoin = 'round';
  if (o.blush) for (const s of [-1, 1]) { g.fillStyle = 'rgba(235,95,95,.35)'; g.beginPath(); g.ellipse(cx + s * 230, ey + 80, 46, 26, 0, 0, 7); g.fill(); }
  if (o.stubble) { g.fillStyle = 'rgba(30,20,25,.28)'; for (let i = 0; i < 380; i++) { const a = Math.random() * 6.28, r = Math.sqrt(Math.random()); const x = cx + Math.cos(a) * r * 250, y = H * .78 + Math.sin(a) * r * 110; if (y > H * .62) g.fillRect(x, y, 3, 3); } }
  if (o.wrinkles) { g.strokeStyle = 'rgba(60,35,25,.5)'; g.lineWidth = 5; for (const s of [-1, 1]) for (let k = 0; k < 3; k++) { g.beginPath(); g.moveTo(cx + s * (ex + 80), ey + 10 + k * 14); g.lineTo(cx + s * (ex + 118), ey + 4 + k * 16); g.stroke(); } g.beginPath(); g.moveTo(cx - 40, H * .26); g.lineTo(cx + 40, H * .26); g.stroke(); }
  if (o.sunken) { for (const s of [-1, 1]) { const gg = g.createRadialGradient(cx + s * ex, ey + 14, 10, cx + s * ex, ey + 14, 120); gg.addColorStop(0, 'rgba(20,8,16,.75)'); gg.addColorStop(.6, 'rgba(30,12,20,.4)'); gg.addColorStop(1, 'rgba(30,12,20,0)'); g.fillStyle = gg; g.beginPath(); g.ellipse(cx + s * ex, ey + 14, 120, 130, 0, 0, 7); g.fill(); } g.fillStyle = 'rgba(25,10,16,.35)'; g.beginPath(); g.ellipse(cx, H * .8, 180, 110, 0, 0, 7); g.fill(); }
  if (o.deep) { g.strokeStyle = 'rgba(30,12,10,.6)'; g.lineWidth = 7; for (const s of [-1, 1]) { g.beginPath(); g.moveTo(cx + s * 60, ey + 80); g.quadraticCurveTo(cx + s * 120, ey + 160, cx + s * 130, H * .86); g.stroke(); g.beginPath(); g.moveTo(cx + s * 40, H * .28); g.lineTo(cx + s * 120, H * .3); g.stroke(); } }
  if (o.veins) { g.strokeStyle = 'rgba(40,20,50,.55)'; g.lineWidth = 4; for (const s of [-1, 1]) for (let k = 0; k < 7; k++) { const a = -1.9 + k * .55 + (s > 0 ? 0 : .3); g.beginPath(); let px = cx + s * ex, py = ey; g.moveTo(px, py); for (let j = 0; j < 4; j++) { px += Math.cos(a + j * .3 * s) * 34 * s; py += Math.sin(a + j * .3) * 34; g.lineTo(px, py); } g.stroke(); } }
  if (o.cracks) { g.strokeStyle = 'rgba(20,12,24,.7)'; g.lineWidth = 5; for (const [x0, y0] of [[cx - 250, H * .55], [cx + 210, H * .3], [cx + 40, H * .2]]) { g.beginPath(); g.moveTo(x0, y0); let px = x0, py = y0; for (let j = 0; j < 5; j++) { px += (Math.random() - .3) * 36; py += 24 + Math.random() * 14; g.lineTo(px, py); } g.stroke(); } }
  const big = expr === 'scream' || expr === 'scared' || expr === 'surprise';
  for (const s of [-1, 1]) {
    const x = cx + s * ex;
    if (expr === 'happy' || expr === 'laugh') { g.strokeStyle = INK; g.lineWidth = 16; g.beginPath(); g.arc(x, ey + 14, 34, Math.PI * 1.12, Math.PI * 1.88); g.stroke(); continue; }
    if (o.eyes === 'black') { g.fillStyle = 'rgba(50,40,80,.45)'; g.beginPath(); g.ellipse(x, ey + 10, 78, 92, 0, 0, 7); g.fill(); g.fillStyle = '#04030a'; g.beginPath(); g.ellipse(x, ey, big ? 70 : 62, big ? 88 : 78, 0, 0, 7); g.fill(); g.fillStyle = 'rgba(170,230,255,.5)'; g.beginPath(); g.arc(x - 14, ey - 20, 8, 0, 7); g.fill();
      if (o.pin) { g.fillStyle = '#fff'; g.beginPath(); g.arc(x + (o.look || 0) * 10, ey + 4, 7, 0, 7); g.fill(); }
      if (o.blood) { g.fillStyle = 'rgba(150,6,16,.92)'; for (const dx of [-14, 12]) { g.beginPath(); g.moveTo(x + dx - 7, ey + 70); g.lineTo(x + dx + 7, ey + 70); g.lineTo(x + dx + 4, ey + 150 + Math.abs(dx) * 5); g.quadraticCurveTo(x + dx, ey + 165 + Math.abs(dx) * 5, x + dx - 4, ey + 150 + Math.abs(dx) * 5); g.closePath(); g.fill(); } }
      continue; }
    if (o.eyes === 'white') { g.fillStyle = '#f4f4ee'; g.strokeStyle = INK; g.lineWidth = 8; g.beginPath(); g.ellipse(x, ey, 60, 66, 0, 0, 7); g.fill(); g.stroke(); g.fillStyle = 'rgba(160,160,170,.5)'; g.beginPath(); g.arc(x, ey, 14, 0, 7); g.fill(); continue; }
    const k = big ? 1.28 : 1, bl = expr === 'blink';
    if (bl) { g.strokeStyle = INK; g.lineWidth = 14; g.beginPath(); g.moveTo(x - 38, ey + 6); g.lineTo(x + 38, ey + 6); g.stroke(); continue; }
    g.fillStyle = o.sclera || '#fbfaf5'; g.strokeStyle = INK; g.lineWidth = 9; g.beginPath(); g.ellipse(x, ey, 50 * k, 58 * k * (expr === 'worry' || expr === 'grim' ? .78 : 1), 0, 0, 7); g.fill(); g.stroke();
    if (o.bloodshot) { g.strokeStyle = 'rgba(190,20,30,.75)'; g.lineWidth = 3.5; for (let v = 0; v < 9; v++) { const a = v * .7 + 1; g.beginPath(); g.moveTo(x + Math.cos(a) * 48 * k, ey + Math.sin(a) * 54 * k); g.lineTo(x + Math.cos(a) * 24 * k, ey + Math.sin(a) * 28 * k); g.stroke(); } }
    const lx = (o.look || 0) * 14, ly = (expr === 'scared' ? -4 : 6); const pk = o.smallIris ? .62 : 1;
    g.fillStyle = o.iris || '#2a1b14'; g.beginPath(); g.ellipse(x + lx, ey + ly, 27 * k * .95 * pk, 34 * k * .95 * pk, 0, 0, 7); g.fill(); g.fillStyle = '#05040a'; g.beginPath(); g.arc(x + lx, ey + ly, 15 * k * pk, 0, 7); g.fill();
    g.fillStyle = '#fff'; g.beginPath(); g.arc(x + lx - 9, ey + ly - 12, 8 * k, 0, 7); g.fill();
  }
  // brows
  if (!o.noBrow) for (const s of [-1, 1]) {
    const x = cx + s * ex; let by = ey - 86 - (big ? 18 : 0), ang = 0; if (expr === 'worry' || expr === 'scared') ang = s * .4; if (expr === 'scream') ang = s * .18; if (expr === 'smirk') ang = s > 0 ? -.4 : .12; if (expr === 'angry' || expr === 'grim') ang = s * -.5;
    g.save(); g.translate(x, by); g.rotate(ang); g.strokeStyle = o.browC || '#1a1018'; g.lineWidth = (o.browW || 20); g.beginPath(); g.moveTo(-52, 4); g.quadraticCurveTo(0, -12, 52, 4); g.stroke(); g.restore(); }
  // mouth
  const my = H * .8; g.strokeStyle = INK; g.lineWidth = 11; g.fillStyle = '#7a1022';
  const mo = Math.max(talk, 0);
  if (expr === 'scream') { g.beginPath(); g.ellipse(cx, my + 8, 70, 92, 0, 0, 7); g.fill(); g.stroke(); if (o.jagged) { g.fillStyle = '#ece6d2'; for (let i = -3; i <= 3; i++) { g.beginPath(); g.moveTo(cx + i * 18 - 9, my - 70); g.lineTo(cx + i * 18 + 9, my - 70); g.lineTo(cx + i * 18, my - 30); g.fill(); g.beginPath(); g.moveTo(cx + i * 18 - 9, my + 86); g.lineTo(cx + i * 18 + 9, my + 86); g.lineTo(cx + i * 18, my + 44); g.fill(); } g.fillStyle = '#7a1022'; } g.fillStyle = '#e8606a'; g.beginPath(); g.ellipse(cx, my + 48, 40, 28, 0, 0, 7); g.fill(); if (o.teeth) { g.fillStyle = '#f6f2e6'; g.fillRect(cx - 52, my - 70, 104, 18); } }
  else if ((expr === 'scared' || expr === 'surprise') && !(talk > 0)) { g.beginPath(); g.ellipse(cx, my + 4, 34, 46, 0, 0, 7); g.fill(); g.stroke(); }
  else if (expr === 'happy' || expr === 'laugh') { g.beginPath(); g.moveTo(cx - 80, my - 18); g.quadraticCurveTo(cx, my + 70, cx + 80, my - 18); g.closePath(); g.fill(); g.stroke(); g.fillStyle = '#f6f2e6'; g.fillRect(cx - 52, my - 14, 104, 14); }
  else if (expr === 'smirk') { g.beginPath(); g.moveTo(cx - 60, my); g.quadraticCurveTo(cx + 10, my + 24, cx + 70, my - 22); g.stroke(); }
  else if (expr === 'worry' && !(talk > 0)) { g.beginPath(); g.moveTo(cx - 56, my + 14); g.quadraticCurveTo(cx, my - 26, cx + 56, my + 14); g.stroke(); }
  else if (expr === 'grim') { g.beginPath(); g.moveTo(cx - 70, my + 18); g.quadraticCurveTo(cx, my - 14, cx + 70, my + 18); g.stroke(); if (o.deep) { g.fillStyle = '#d8cfa0'; g.fillRect(cx - 22, my - 2, 16, 16); } }
  else if (expr === 'creepy' && o.jagged) { g.fillStyle = '#12040a'; g.beginPath(); g.moveTo(cx - 250, my - 40); g.quadraticCurveTo(cx, my + 190, cx + 250, my - 40); g.quadraticCurveTo(cx, my + 20, cx - 250, my - 40); g.closePath(); g.fill(); g.strokeStyle = '#12040a'; g.lineWidth = 8; g.stroke(); g.fillStyle = '#ece6d2'; for (let i = -9; i <= 9; i++) { const x0 = cx + i * 24, yt = my - 36 + Math.pow(Math.abs(i) / 9, 2) * 6 + (1 - Math.pow(i / 9.6, 2)) * 22 * 0; g.beginPath(); g.moveTo(x0 - 11, my - 40 + Math.pow(i / 9.6, 2) * 70 + 18); g.lineTo(x0 + 11, my - 40 + Math.pow(i / 9.6, 2) * 70 + 18); g.lineTo(x0, my - 40 + Math.pow(i / 9.6, 2) * 70 + 62 - Math.abs(i) * 2.2); g.closePath(); g.fill(); } }
  else if (expr === 'creepy') { g.beginPath(); g.moveTo(cx - 100, my - 14); g.quadraticCurveTo(cx, my + 56, cx + 100, my - 14); g.stroke(); g.lineWidth = 6; for (let i = -4; i <= 4; i++) { g.beginPath(); g.moveTo(cx + i * 20, my + 6 + (4 - Math.abs(i)) * 3); g.lineTo(cx + i * 20, my + 22 + (4 - Math.abs(i)) * 3); g.stroke(); } }
  else if (mo > 0 || expr === 'talk') { const h = 16 + 34 * (mo || .6); g.beginPath(); g.ellipse(cx, my + 6, 46, h, 0, 0, 7); g.fill(); g.stroke(); }
  else { g.beginPath(); g.moveTo(cx - 44, my + 4); g.quadraticCurveTo(cx, my + 22, cx + 44, my + 4); g.stroke(); }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t; }
function faceMesh(r, o, expr, talk) {
  const geo = new THREE.SphereGeometry(r * 1.004, 56, 40, Math.PI / 2 - .95, 1.9, Math.PI / 2 - .78, 1.4);
  const m = new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ map: faceCanvas(o, expr, talk), transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -4 })); m.renderOrder = 3; return m; }

// ---------------- human builder ----------------
export function human(o) {
  const G = new THREE.Group(), Hd = o.head || .3, sk = toon(o.skin), skShade = o.skin;
  const bw = o.bw || 1, topY = o.legH || .86;
  const J = {}; G.userData.J = J;
  // legs
  const legMat = toon(o.pants || '#333'); const shoeM = toon(o.shoe || '#222');
  for (const s of [-1, 1]) {
    const L = new THREE.Group(); L.position.set(s * .11 * bw, topY, 0); G.add(L); J[s < 0 ? 'legL' : 'legR'] = L;
    if (!o.noLegs) { part(L, cap(.085 * bw, topY - .2), legMat, 0, -topY / 2 + .02, 0); }
    if (o.reverseFeet) part(L, box(.15, .09, .3, .04), shoeM, 0, -topY + .06, -.07, {}); else part(L, box(.15, .09, .3, .04), shoeM, 0, -topY + .06, .07, {});
    if (o.anklet) { const a = part(L, new THREE.TorusGeometry(.09, .014, 8, 20), toon('#c9ccd4'), 0, -topY + .22, 0, { rot: [Math.PI / 2, 0, 0], ink: false }); for (let i = 0; i < 8; i++) { const an = i / 8 * 6.28; part(L, sph(.016), toon('#d8dae2'), Math.cos(an) * .09, -topY + .19, Math.sin(an) * .09, { ink: false }); } }
  }
  // torso
  const tm = toon(o.top || '#444'), th = o.torsoH || .58;
  const torso = new THREE.Group(); torso.position.y = topY; G.add(torso); J.torso = torso;
  part(torso, lathe(o.torsoProfile || [[0, 0], [.19 * bw, 0], [.235 * bw, .12], [.245 * bw, .3], [.2 * bw, th - .08], [.12, th], [0, th + .02]]), tm, 0, 0, 0, { scale: [1, 1, .72] });
  if (o.torsoExtra) o.torsoExtra(torso, th, bw);
  // neck + head
  const nx = o.neck || 0; part(torso, cyl(.07, .085, .16 + nx, 18), sk, 0, th + .02 + nx / 2, 0);
  const head = new THREE.Group(); head.position.set(0, th + .02 + nx + Hd * .95, 0); if (o.headTilt) head.rotation.z = o.headTilt; if (o.hunch) torso.rotation.x = o.hunch; torso.add(head); J.head = head;
  const headScale = o.headScale || [1.05, 1.0, .98];
  const hm = new THREE.Group(); head.add(hm); hm.scale.set(...headScale); J.hm = hm;
  part(hm, sph(Hd), sk, 0, 0, 0, { px: 3.4 });
  for (const s of [-1, 1]) part(hm, sph(Hd * .2), sk, s * Hd * .96, -Hd * .02, -Hd * .02, { scale: [.55, 1, .8] });
  part(hm, sph(Hd * .12), sk, 0, -Hd * .1, Hd * .98, { scale: [1, 1, 1.0], px: 2 }); // nose
  hm.userData.face = faceMesh(Hd, o, 'neutral', 0); hm.add(hm.userData.face);
  if (o.hair) o.hair(head, hm, Hd);
  // arms
  for (const s of [-1, 1]) {
    const A = new THREE.Group(); A.position.set(s * (.245 * bw + .06), th - .04, 0); torso.add(A); J[s < 0 ? 'armL' : 'armR'] = A;
    A.rotation.z = s * (o.armSpread == null ? .16 : o.armSpread); if (o.armK) A.position.y += 0;
    const ua = part(A, cap(.058 * (o.armW || 1), .3), toon(o.sleeve || o.top || '#444'), 0, -.2, 0);
    const E = new THREE.Group(); E.position.set(0, -.4, 0); A.add(E); J[s < 0 ? 'elbowL' : 'elbowR'] = E;
    part(E, cap(.05 * (o.armW || 1), .28), toon(o.forearm || o.sleeve || o.top || '#444'), 0, -.17, 0);
    part(E, sph(.065), sk, 0, -.38, 0, { px: 2.4 });
    if (o.claws) for (let f = 0; f < 5; f++) { const c1 = part(E, new THREE.ConeGeometry(.012, .15, 6), toon('#2a2430'), (f - 2) * .026, -.48, .0 + (f === 0 || f === 4 ? .01 : 0), { rot: [Math.PI, 0, (f - 2) * .12], px: 1.4 }); }
    if (o.armK) A.scale.set(1, o.armK, 1);
  }
  if (o.extra) o.extra(G, J);
  return G; }

export function setExpr(G, expr, talk = 0, o) { const hm = G.userData.J.hm; hm.remove(hm.userData.face); hm.userData.face.material.map.dispose(); hm.userData.face = faceMesh(G.userData.Hd, o || G.userData.o, expr, talk); hm.add(hm.userData.face); }

// hair helpers
const hairCap = (head, Hd, col, tilt = -.5, len = 1.45) => { const m = new THREE.Mesh(new THREE.SphereGeometry(Hd * 1.08, 40, 28, 0, Math.PI * 2, 0, len), toon(col)); m.rotation.x = tilt; m.add(new THREE.Mesh(m.geometry, inkM(3.2))); head.add(m); return m; };
export const CAST = {};
const SK1 = '#d9a676', SK2 = '#e0ae80';

CAST.aman = () => { const o = { head: .31, skin: SK1, top: '#2f4a6b', sleeve: '#2f4a6b', pants: '#2a3347', shoe: '#e8e4d8', bw: 1.04, stubble: true, browC: '#14101a', browW: 24, iris: '#3a2418',
  torsoExtra: (t, th, bw) => { part(t, box(.16, th - .1, .05, .02), toon('#eef2f6'), 0, th / 2 - .02, .165 * bw, { px: 2 }); part(t, box(.04, th - .14, .05, .01), toon('#1c2d45'), .0, th / 2 - .04, .185 * bw, { px: 1.5 });
    part(t, new THREE.TorusGeometry(.1, .03, 10, 24), toon('#2f4a6b'), 0, th + .0, 0, { rot: [Math.PI / 2, 0, 0], scale: [1, 1, .8] }); },
  hair: (head, hm, Hd) => { hairCap(head, Hd, '#14101a', -.55, 1.42); for (let i = 0; i < 6; i++) part(head, sph(Hd * .2), toon('#14101a'), (i - 2.5) * Hd * .26, Hd * .98, Hd * .22, { scale: [1, .8, 1], rot: [.3, 0, (i - 2.5) * .07], px: 2 }); for (const s of [-1, 1]) part(head, box(.05, .15, .14, .02), toon('#14101a'), s * Hd * 1.0, -Hd * .0, -Hd * .15, { px: 2 }); } };
  return o; };
CAST.rohit = () => { const o = { head: .31, skin: SK2, top: '#e07a2b', sleeve: '#e07a2b', pants: '#4a5570', shoe: '#2a1b12', bw: 1.0, blush: true, browC: '#1c1410', browW: 24, iris: '#2a1b14', headScale: [1.08, 1.0, 1.0],
  torsoExtra: (t, th, bw) => { part(t, new THREE.TorusGeometry(.12, .045, 10, 24), toon('#c9631f'), 0, th - .02, -.03, { rot: [Math.PI / 2.4, 0, 0], scale: [1.1, 1.0, .9] }); part(t, box(.3, .13, .06, .03), toon('#c9631f'), 0, .17, .2 * bw, { px: 2 }); for (const s of [-1, 1]) part(t, cyl(.012, .012, .2, 8), toon('#f4e8d0'), s * .04, th - .2, .2 * bw, { ink: false }); },
  hair: (head, hm, Hd) => { hairCap(head, Hd, '#1c1410', -.5, 1.4); for (let i = 0; i < 11; i++) { const a = i / 11 * 6.28; const m = part(head, new THREE.ConeGeometry(Hd * .2, Hd * .6, 8), toon('#1c1410'), Math.cos(a) * Hd * .55, Hd * (.85 + (i % 2) * .1), Math.sin(a) * Hd * .5 - Hd * .1, { px: 2 }); m.rotation.set(Math.sin(a) * .7, 0, -Math.cos(a) * .7); } part(head, new THREE.ConeGeometry(Hd * .22, Hd * .6, 8), toon('#1c1410'), 0, Hd * 1.15, 0, { px: 2 }); } };
  return o; };
CAST.bholu = () => { const o = { head: .3, skin: '#8a6a4c', top: '#d8cfb4', sleeve: '#d8cfb4', pants: '#cfc8b4', shoe: '#4b3426', bw: .94, armW: .78, wrinkles: true, deep: true, sunken: true, bloodshot: true, smallIris: true, browC: '#cfcac0', browW: 30, iris: '#1a0f0a', legH: .82, headScale: [.96, 1.1, .96], hunch: .1, headTilt: -.06,
  torsoProfile: [[0, -.3], [.22, -.3], [.25, -.05], [.245, .12], [.25, .3], [.2, .5], [.12, .58], [0, .6]], torsoH: .58,
  torsoExtra: (t, th, bw) => { part(t, box(.04, .5, .03, .01), toon('#cdbd92'), 0, th / 2 - .25, .18, { px: 1.5 }); for (let i = 0; i < 4; i++) part(t, sph(.018), toon('#8a5a2a'), .0, th - .1 - i * .12, .185, { ink: false });
    part(t, box(.5, .09, .24, .03), toon('#8a6a4a'), .06, th - .02, 0, { rot: [0, 0, -.35], px: 2.2 }); // shawl over shoulder
    part(t, box(.12, .5, .22, .03), toon('#8a6a4a'), -.2, th - .28, 0, { rot: [0, 0, .06], px: 2.2 }); },
  hair: (head, hm, Hd) => { const w = toon('#cfc9b4'); for (let i = 0; i < 4; i++) part(head, new THREE.TorusGeometry(Hd * (1.02 - i * .05), Hd * .17, 14, 36), w, 0, Hd * (.38 + i * .2), -Hd * .06, { rot: [Math.PI / 2 - .12, 0, 0], px: 2.2 });
    part(head, sph(Hd * .72), w, 0, Hd * .98, -Hd * .06, { scale: [1, .75, 1], px: 2.2 }); part(head, new THREE.ConeGeometry(Hd * .3, Hd * .5, 12), w, Hd * .28, Hd * 1.05, -Hd * .6, { rot: [-1.2, 0, 0], px: 2.2 }); // turban tail
    for (const s of [-1, 1]) part(head, new THREE.CapsuleGeometry(Hd * .04, Hd * .34, 5, 10), toon('#bdb8ac'), s * Hd * .22, -Hd * .22, Hd * .93, { rot: [0, 0, s * 1.05], px: 1.6 }); for (let i = 0; i < 5; i++) part(head, new THREE.ConeGeometry(Hd * .035, Hd * .26, 5), toon('#bdb8ac'), (i - 2) * Hd * .1, -Hd * .78 - Math.abs(i - 2) * -.01, Hd * (.74 - Math.abs(i - 2) * .06), { rot: [Math.PI, 0, 0], px: 1.4 }); // long grey beard // moustache
    for (const s of [-1, 1]) part(head, sph(Hd * .16), toon('#ece8e0'), s * Hd * .99, -Hd * .3, Hd * .18, { scale: [.6, 1, .8], px: 2 }); },
  extra: (G, J) => { const lan = lantern(); const pv = new THREE.Group(); pv.position.set(0, -.38, 0); J.elbowR.add(pv); pv.rotation.x = 1.75; lan.position.set(0, -.27, 0); pv.add(lan); G.userData.lan = lan; J.elbowR.rotation.x = -1.2; J.armR.rotation.x = -.5; J.armR.rotation.z = -.1; J.elbowL.rotation.x = -.15; } };
  return o; };

export function lantern() {
  const g = new THREE.Group(), fe = toon('#2b2a30'), br = toon('#b8862d');
  part(g, cyl(.11, .13, .05, 20), fe, 0, -.17, 0, { px: 2 }); part(g, new THREE.CylinderGeometry(.075, .1, .3, 22, 1, true), toon('#cfe8f0', { transparent: true, opacity: .45, side: THREE.DoubleSide }), 0, 0, 0, { ink: false });
  for (let i = 0; i < 4; i++) { const a = i * 1.571 + .785; part(g, cyl(.01, .012, .32, 6), fe, Math.cos(a) * .09, 0, Math.sin(a) * .09, { ink: false }); }
  part(g, cyl(.1, .075, .05, 20), fe, 0, .16, 0, { px: 2 }); part(g, cyl(.045, .1, .07, 20), fe, 0, .22, 0, { px: 2 });
  part(g, new THREE.TorusGeometry(.08, .012, 8, 24, Math.PI), fe, 0, .26, 0, { ink: false });
  part(g, cyl(.01, .02, .04, 8), br, 0, -.13, 0, { ink: false });
  const fl = new THREE.Mesh(new THREE.SphereGeometry(.05, 16, 12), new THREE.MeshBasicMaterial({ color: '#ffd05a' })); fl.scale.set(.7, 1.5, .7); fl.position.y = -.06; g.add(fl);
  const core = new THREE.Mesh(new THREE.SphereGeometry(.03, 12, 10), new THREE.MeshBasicMaterial({ color: '#fff6c8' })); core.scale.set(.6, 1.3, .6); core.position.y = -.07; g.add(core);
  const gl = new THREE.Mesh(new THREE.SphereGeometry(.28, 20, 14), new THREE.MeshBasicMaterial({ color: '#ffb23a', transparent: true, opacity: .13, depthWrite: false, blending: THREE.AdditiveBlending })); gl.position.y = -.02; g.add(gl);
  const lt = new THREE.PointLight('#ffb040', 2.2, 4); lt.position.y = -.05; g.add(lt); g.userData.light = lt; g.userData.glow = gl;
  return g; }

CAST.chudail = () => { const red = '#8a0f1b', dk = '#4a0810'; const o = { head: .3, skin: '#8f9fa0', top: '#4a0810', sleeve: '#4a0810', forearm: '#8f9fa0', pants: '#8f9fa0', shoe: '#7a8888', bw: .9, eyes: 'black', pin: true, blood: true, veins: true, cracks: true, jagged: true, noBrow: true, noLegs: false, reverseFeet: true, anklet: true, legH: .9, headScale: [.94, 1.14, .94], armSpread: .06, neck: .14, claws: true, armK: 1.22, hunch: .1, headTilt: .13,
  torsoExtra: (t, th, bw) => { // saree: skirt to just above floor, pallu diagonal, gold border
    const sk = part(t, lathe([[0, -.64], [.34, -.62], [.4, -.6], [.3, -.15], [.22, 0], [.2, .1], [0, .1]]), toon(red), 0, 0, 0, { scale: [1, 1, .9], px: 3 });
    part(t, new THREE.TorusGeometry(.4, .028, 8, 40), toon('#d9a441'), 0, -.6, 0, { rot: [Math.PI / 2, 0, 0], scale: [1, .9, 1], ink: false });
    const pa = part(t, box(.13, .72, .045, .02), toon(dk), .02, th / 2 - .06, .19, { rot: [0, 0, .62], px: 2.4 }); part(t, box(.04, .74, .05, .01), toon('#d9a441'), .02, th / 2 - .06, .2, { rot: [0, 0, .62], ink: false });
    part(t, box(.3, .5, .05, .03), toon(dk), -.2, th - .32, -.16, { rot: [.05, 0, .12], px: 2.2 });
    for (let i = 0; i < 16; i++) { const a = i / 16 * 6.283; part(t, new THREE.ConeGeometry(.045, .2 + (i % 3) * .06, 5), toon(red), Math.cos(a) * .38, -.68 - (i % 3) * .02, Math.sin(a) * .34, { rot: [Math.PI, 0, 0], px: 1.6 }); }
    for (let i = 0; i < 4; i++) part(t, sph(.07 + i * .01), toon('#4a0610'), (i - 1.5) * .16, -.3 - (i % 2) * .15, .27, { scale: [1.2, 1.7, .12], ink: false }); },
  hair: (head, hm, Hd) => { const hc = toon('#0b0912', { side: THREE.DoubleSide }); hairCap(head, Hd, '#0b0912', -.75, 1.65);
    const back = new THREE.Mesh(new THREE.CylinderGeometry(Hd * 1.0, Hd * 1.5, 1.82, 36, 1, true, Math.PI - 1.95, 3.9), hc); back.position.set(0, -.78, -.04); back.rotation.y = 0; head.add(back); back.add(new THREE.Mesh(back.geometry, inkM(2.4)));
    for (const s of [-1, 1]) { part(head, box(.1, 1.0, .08, .04), toon('#0b0912'), s * Hd * .9, -.62, Hd * .3, { rot: [0, 0, s * -.05], px: 2.2 }); part(head, box(.07, .8, .06, .03), toon('#0b0912'), s * Hd * .62, -.5, Hd * .52, { rot: [.04, 0, s * -.03], px: 2 }); }
    part(head, sph(Hd * .3), toon('#0b0912'), -Hd * .5, Hd * .08, Hd * .86, { scale: [.75, 1.45, .28], rot: [.1, .35, .22], px: 2 }); // lock of hair over the left eye
    part(head, sph(Hd * .08), toon('#c7202c'), 0, Hd * .62, Hd * .78, { scale: [1, 1.2, .3], ink: false });
    for (const [sx, tz] of [[.2, .1], [.38, -.12], [-.1, .06]]) part(head, box(Hd * .035, Hd * 1.25, Hd * .02, .005), toon('#0b0912'), sx * Hd, -Hd * .15, Hd * 1.03, { rot: [.0, 0, tz], ink: false }); },
  extra: (G, J) => { J.armL.rotation.z = .1; J.armR.rotation.z = -.1; } };
  return o; };

export function buildCast(name) { const o = CAST[name](); const G = human(o); G.userData.Hd = o.head; G.userData.o = o; return G; }

// skeleton / skull
function crackTex(Hd) { const W = 640, H = 480, c = document.createElement('canvas'); c.width = W; c.height = H; const g = c.getContext('2d'); g.lineCap = 'round';
  const crack = (x, y, a, n, w) => { g.beginPath(); g.moveTo(x, y); for (let i = 0; i < n; i++) { a += (Math.random() - .5) * .9; x += Math.cos(a) * 26; y += Math.sin(a) * 26; g.lineTo(x, y); if (i % 3 === 1 && w > 2) { crack(x, y, a + .9, 4, w - 2); g.moveTo(x, y); } } g.lineWidth = w; g.strokeStyle = 'rgba(20,12,16,.85)'; g.stroke(); };
  Math.random = (() => { let sd = 7; return () => (sd = (sd * 16807) % 2147483647) / 2147483647; })();
  crack(430, 20, 1.9, 9, 6); crack(120, 40, 1.2, 6, 4); crack(300, 240, .3, 5, 3);
  g.fillStyle = '#0c0810'; g.beginPath(); g.moveTo(470, 90); g.lineTo(560, 70); g.lineTo(590, 150); g.lineTo(530, 190); g.lineTo(480, 150); g.closePath(); g.fill(); g.strokeStyle = 'rgba(20,12,16,.9)'; g.lineWidth = 5; g.stroke();
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t; }
export function skullGeo(Hd = .3, parent) {
  const bone = toon('#d9d0b4'), dark = new THREE.MeshBasicMaterial({ color: '#0c0810' });
  const sg = new THREE.Group(); parent.add(sg);
  part(sg, sph(Hd), bone, 0, 0, 0, { scale: [1, 1.05, .98], px: 3.2 });
  const cr = new THREE.Mesh(new THREE.SphereGeometry(Hd * 1.012, 40, 30, Math.PI / 2 - .95, 1.9, .25, 1.3), new THREE.MeshBasicMaterial({ map: crackTex(Hd), transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -4 })); cr.scale.set(1, 1.05, .98); sg.add(cr);
  for (const s of [-1, 1]) { const e = new THREE.Mesh(new THREE.SphereGeometry(Hd * .28, 20, 14), dark); e.scale.set(1, 1.2, .5); e.position.set(s * Hd * .38, -Hd * .02, Hd * .88); sg.add(e);
    const em = new THREE.Mesh(new THREE.SphereGeometry(Hd * .07, 12, 10), new THREE.MeshBasicMaterial({ color: '#ff3a1c' })); em.position.set(s * Hd * .38, -Hd * .05, Hd * .94); sg.add(em);
    const gl = new THREE.Mesh(new THREE.SphereGeometry(Hd * .2, 14, 10), new THREE.MeshBasicMaterial({ color: '#ff2a10', transparent: true, opacity: .28, depthWrite: false, blending: THREE.AdditiveBlending })); gl.position.copy(em.position); sg.add(gl); }
  const n = new THREE.Mesh(new THREE.ConeGeometry(Hd * .11, Hd * .26, 3), dark); n.position.set(0, -Hd * .3, Hd * .95); n.rotation.x = Math.PI; n.scale.z = .4; sg.add(n);
  for (let i = -3; i <= 3; i++) if (i !== 1) part(sg, box(Hd * .12, Hd * .22, Hd * .08, .01), bone, i * Hd * .14, -Hd * .55, Hd * .88, { px: 1.6 });
  // hanging jaw
  const jaw = new THREE.Group(); jaw.position.set(0, -Hd * .5, Hd * .35); jaw.rotation.x = .55; sg.add(jaw);
  part(jaw, box(Hd * 1.0, Hd * .3, Hd * .7, .05), bone, 0, -Hd * .17, Hd * .0, { px: 2.6 });
  for (let i = -3; i <= 3; i++) if (i !== -2) part(jaw, box(Hd * .11, Hd * .2, Hd * .08, .01), bone, i * Hd * .14, Hd * .0, Hd * .34, { px: 1.4 });
  const tg = new THREE.Mesh(new THREE.CylinderGeometry(Hd * .05, Hd * .05, Hd * .5, 6), dark); tg.position.set(0, -Hd * .22, Hd * .1); jaw.add(tg);
  // hair remnants
  for (let i = 0; i < 9; i++) part(sg, box(Hd * .05, Hd * (1.0 + (i % 3) * .5), Hd * .02, .005), toon('#15101a'), (i - 4) * Hd * .22, Hd * (.1 - Math.abs(i - 4) * .08) - Hd * .8, -Hd * .85, { rot: [0, 0, (i - 4) * .05], ink: false });
  return sg; }
function chain(parent, x, y, z, n, along = 'y') { const m = toon('#3b3c48'); for (let i = 0; i < n; i++) { const t = new THREE.Mesh(new THREE.TorusGeometry(.028, .009, 6, 12), m); t.scale.set(1, 1.5, 1); t.position.set(x, y - i * .05, z); if (i % 2) t.rotation.y = Math.PI / 2; parent.add(t); const o = new THREE.Mesh(new THREE.TorusGeometry(.028, .009 + .004, 6, 12), inkM(1.4)); o.scale.copy(t.scale); } }
export function skeleton() {
  const G = new THREE.Group(), bone = toon('#e9e2cc'), red = toon('#a3131f', { side: THREE.DoubleSide }), J = {}; G.userData.J = J;
  const hd = new THREE.Group(); hd.position.set(0, 1.52, 0.02); hd.rotation.x = .28; hd.rotation.z = -.1; G.add(hd); skullGeo(.27, hd); J.head = hd;
  for (let i = 0; i < 6; i++) part(G, cyl(.034, .034, .04, 10), bone, 0, 1.28 - i * .0, -.04, { px: 2, ink: true }); part(G, cyl(.034, .034, .26, 10), bone, 0, 1.3, -.04, { px: 2 });
  part(G, cyl(.03, .03, .46, 10), bone, 0, 1.03, -.04, { px: 2 });
  for (let i = 0; i < 5; i++) { const y = 1.24 - i * .075, r = .2 - i * .018; part(G, new THREE.TorusGeometry(r, .016, 8, 24, Math.PI * 1.35), bone, 0, y, 0, { rot: [Math.PI / 2, 0, Math.PI * .83], scale: [1, .75, 1], px: 1.8 }); }
  part(G, box(.07, .4, .04, .015), bone, 0, 1.12, .16, { px: 1.8 });
  part(G, new THREE.TorusGeometry(.15, .042, 8, 20), bone, 0, .8, 0, { rot: [Math.PI / 2, 0, 0], scale: [1, .8, 1], px: 2.2 });
  for (const s of [-1, 1]) {
    part(G, cap(.022, .24), bone, s * .24, 1.32, 0, { rot: [0, 0, s * -1.45], px: 1.8 });
    const A = new THREE.Group(); A.position.set(s * .36, 1.3, 0); G.add(A); J[s < 0 ? 'armL' : 'armR'] = A; A.rotation.z = s * .08;
    part(A, cap(.026, .3), bone, 0, -.2, 0, { px: 2 }); part(A, sph(.04), bone, 0, -.38, 0, { px: 2 }); part(A, cap(.022, .28), bone, 0, -.56, 0, { px: 2 });
    for (let f = 0; f < 4; f++) part(A, cap(.008, .1), bone, (f - 1.5) * .02, -.8, .03 * Math.abs(f - 1.5), { rot: [.5, 0, (f - 1.5) * .12], ink: false });
    part(A, new THREE.TorusGeometry(.05, .016, 8, 18), toon('#3b3c48'), 0, -.66, 0, { rot: [Math.PI / 2, 0, 0], px: 1.6 }); chain(A, 0, -.7, 0, 9);
    part(G, sph(.045), bone, s * .11, .76, 0, { px: 2 }); part(G, cap(.032, .26), bone, s * .11, .58, 0, { px: 2 }); part(G, sph(.042), bone, s * .11, .4, 0, { px: 2 });
    part(G, cap(.028, .26), bone, s * .11, .22, 0, { px: 2 });
    part(G, box(.12, .06, .26, .02), bone, s * .11, .035, .05, { px: 2 });
    part(G, new THREE.TorusGeometry(.06, .014, 8, 18), toon('#3b3c48'), s * .11, .12, 0, { rot: [Math.PI / 2, 0, 0], px: 1.6 }); chain(G, s * .11, .1, .0, 2); for (let i = 0; i < 6; i++) { const t = new THREE.Mesh(new THREE.TorusGeometry(.028, .009, 6, 12), toon('#3b3c48')); t.scale.set(1, 1.5, 1); t.rotation.x = Math.PI / 2; t.position.set(s * (.11 + i * .05), .02, .08 + i * .06); if (i % 2) t.rotation.z = Math.PI / 2; G.add(t); }
  }
  // saree scraps
  part(G, box(.26, .5, .015, .0), red, -.2, .55, .13, { rot: [.1, 0, .12], ink: false }); part(G, box(.22, .4, .015, .0), red, .22, .6, -.18, { rot: [-.1, 0, -.15], ink: false }); part(G, box(.12, .5, .015, .0), toon('#6e0b14', { side: THREE.DoubleSide }), -.12, .98, .2, { rot: [.1, 0, -.5], ink: false });
  G.userData.Hd = .27; G.userData.skeleton = true; return G; }
