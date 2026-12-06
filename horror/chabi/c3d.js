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
  const big = expr === 'scream' || expr === 'scared' || expr === 'surprise';
  for (const s of [-1, 1]) {
    const x = cx + s * ex;
    if (expr === 'happy' || expr === 'laugh') { g.strokeStyle = INK; g.lineWidth = 16; g.beginPath(); g.arc(x, ey + 14, 34, Math.PI * 1.12, Math.PI * 1.88); g.stroke(); continue; }
    if (o.eyes === 'black') { g.fillStyle = 'rgba(50,40,80,.45)'; g.beginPath(); g.ellipse(x, ey + 10, 78, 92, 0, 0, 7); g.fill(); g.fillStyle = '#04030a'; g.beginPath(); g.ellipse(x, ey, big ? 62 : 54, big ? 80 : 68, 0, 0, 7); g.fill(); g.fillStyle = 'rgba(170,230,255,.5)'; g.beginPath(); g.arc(x - 14, ey - 20, 8, 0, 7); g.fill(); continue; }
    if (o.eyes === 'white') { g.fillStyle = '#f4f4ee'; g.strokeStyle = INK; g.lineWidth = 8; g.beginPath(); g.ellipse(x, ey, 60, 66, 0, 0, 7); g.fill(); g.stroke(); g.fillStyle = 'rgba(160,160,170,.5)'; g.beginPath(); g.arc(x, ey, 14, 0, 7); g.fill(); continue; }
    const k = big ? 1.28 : 1, bl = expr === 'blink';
    if (bl) { g.strokeStyle = INK; g.lineWidth = 14; g.beginPath(); g.moveTo(x - 38, ey + 6); g.lineTo(x + 38, ey + 6); g.stroke(); continue; }
    g.fillStyle = '#fbfaf5'; g.strokeStyle = INK; g.lineWidth = 9; g.beginPath(); g.ellipse(x, ey, 50 * k, 58 * k * (expr === 'worry' ? .92 : 1), 0, 0, 7); g.fill(); g.stroke();
    const lx = (o.look || 0) * 14, ly = (expr === 'scared' ? -4 : 6);
    g.fillStyle = o.iris || '#2a1b14'; g.beginPath(); g.ellipse(x + lx, ey + ly, 27 * k * .95, 34 * k * .95, 0, 0, 7); g.fill(); g.fillStyle = '#05040a'; g.beginPath(); g.arc(x + lx, ey + ly, 15 * k, 0, 7); g.fill();
    g.fillStyle = '#fff'; g.beginPath(); g.arc(x + lx - 9, ey + ly - 12, 8 * k, 0, 7); g.fill();
  }
  // brows
  if (!o.noBrow) for (const s of [-1, 1]) {
    const x = cx + s * ex; let by = ey - 86 - (big ? 18 : 0), ang = 0; if (expr === 'worry' || expr === 'scared') ang = s * .4; if (expr === 'scream') ang = s * .18; if (expr === 'smirk') ang = s > 0 ? -.4 : .12; if (expr === 'angry') ang = s * -.5;
    g.save(); g.translate(x, by); g.rotate(ang); g.strokeStyle = o.browC || '#1a1018'; g.lineWidth = (o.browW || 20); g.beginPath(); g.moveTo(-52, 4); g.quadraticCurveTo(0, -12, 52, 4); g.stroke(); g.restore(); }
  // mouth
  const my = H * .8; g.strokeStyle = INK; g.lineWidth = 11; g.fillStyle = '#7a1022';
  const mo = Math.max(talk, 0);
  if (expr === 'scream') { g.beginPath(); g.ellipse(cx, my + 8, 70, 92, 0, 0, 7); g.fill(); g.stroke(); g.fillStyle = '#e8606a'; g.beginPath(); g.ellipse(cx, my + 48, 40, 28, 0, 0, 7); g.fill(); if (o.teeth) { g.fillStyle = '#f6f2e6'; g.fillRect(cx - 52, my - 70, 104, 18); } }
  else if (expr === 'scared' || expr === 'surprise') { g.beginPath(); g.ellipse(cx, my + 4, 34, 46, 0, 0, 7); g.fill(); g.stroke(); }
  else if (expr === 'happy' || expr === 'laugh') { g.beginPath(); g.moveTo(cx - 80, my - 18); g.quadraticCurveTo(cx, my + 70, cx + 80, my - 18); g.closePath(); g.fill(); g.stroke(); g.fillStyle = '#f6f2e6'; g.fillRect(cx - 52, my - 14, 104, 14); }
  else if (expr === 'smirk') { g.beginPath(); g.moveTo(cx - 60, my); g.quadraticCurveTo(cx + 10, my + 24, cx + 70, my - 22); g.stroke(); }
  else if (expr === 'worry') { g.beginPath(); g.moveTo(cx - 56, my + 14); g.quadraticCurveTo(cx, my - 26, cx + 56, my + 14); g.stroke(); }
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
  const neckH = .07; part(torso, cyl(.075, .085, .16, 18), sk, 0, th + .02, 0);
  const head = new THREE.Group(); head.position.set(0, th + .02 + Hd * .95, 0); torso.add(head); J.head = head;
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
    A.rotation.z = s * (o.armSpread == null ? .16 : o.armSpread);
    const ua = part(A, cap(.058 * (o.armW || 1), .3), toon(o.sleeve || o.top || '#444'), 0, -.2, 0);
    const E = new THREE.Group(); E.position.set(0, -.4, 0); A.add(E); J[s < 0 ? 'elbowL' : 'elbowR'] = E;
    part(E, cap(.05 * (o.armW || 1), .28), toon(o.forearm || o.sleeve || o.top || '#444'), 0, -.17, 0);
    part(E, sph(.065), sk, 0, -.38, 0, { px: 2.4 });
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
CAST.bholu = () => { const o = { head: .3, skin: '#b98456', top: '#e8dfc6', sleeve: '#e8dfc6', pants: '#f0ece0', shoe: '#6b4a2a', bw: .98, armW: .85, wrinkles: true, browC: '#e8e4dc', browW: 28, iris: '#2a1b14', legH: .82,
  torsoProfile: [[0, -.3], [.22, -.3], [.25, -.05], [.245, .12], [.25, .3], [.2, .5], [.12, .58], [0, .6]], torsoH: .58,
  torsoExtra: (t, th, bw) => { part(t, box(.04, .5, .03, .01), toon('#cdbd92'), 0, th / 2 - .25, .18, { px: 1.5 }); for (let i = 0; i < 4; i++) part(t, sph(.018), toon('#8a5a2a'), .0, th - .1 - i * .12, .185, { ink: false });
    part(t, box(.5, .09, .24, .03), toon('#8a6a4a'), .06, th - .02, 0, { rot: [0, 0, -.35], px: 2.2 }); // shawl over shoulder
    part(t, box(.12, .5, .22, .03), toon('#8a6a4a'), -.2, th - .28, 0, { rot: [0, 0, .06], px: 2.2 }); },
  hair: (head, hm, Hd) => { const w = toon('#f2efe6'); for (let i = 0; i < 4; i++) part(head, new THREE.TorusGeometry(Hd * (1.02 - i * .05), Hd * .17, 14, 36), w, 0, Hd * (.38 + i * .2), -Hd * .06, { rot: [Math.PI / 2 - .12, 0, 0], px: 2.2 });
    part(head, sph(Hd * .72), w, 0, Hd * .98, -Hd * .06, { scale: [1, .75, 1], px: 2.2 }); part(head, new THREE.ConeGeometry(Hd * .3, Hd * .5, 12), w, Hd * .28, Hd * 1.05, -Hd * .6, { rot: [-1.2, 0, 0], px: 2.2 }); // turban tail
    for (const s of [-1, 1]) part(head, new THREE.CapsuleGeometry(Hd * .04, Hd * .34, 5, 10), toon('#ece8e0'), s * Hd * .22, -Hd * .2, Hd * .93, { rot: [0, 0, s * -1.2], px: 1.6 }); // moustache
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

CAST.chudail = () => { const red = '#a3131f', dk = '#6e0b14'; const o = { head: .3, skin: '#a9b5c2', top: '#5a0c16', sleeve: '#5a0c16', forearm: '#a9b5c2', pants: '#a9b5c2', shoe: '#8f9aa6', bw: .94, eyes: 'black', noBrow: true, noLegs: false, reverseFeet: true, anklet: true, legH: .9, headScale: [1.0, 1.04, .98], armSpread: .08,
  torsoExtra: (t, th, bw) => { // saree: skirt to just above floor, pallu diagonal, gold border
    const sk = part(t, lathe([[0, -.64], [.34, -.62], [.4, -.6], [.3, -.15], [.22, 0], [.2, .1], [0, .1]]), toon(red), 0, 0, 0, { scale: [1, 1, .9], px: 3 });
    part(t, new THREE.TorusGeometry(.4, .028, 8, 40), toon('#d9a441'), 0, -.6, 0, { rot: [Math.PI / 2, 0, 0], scale: [1, .9, 1], ink: false });
    const pa = part(t, box(.13, .72, .045, .02), toon(dk), .02, th / 2 - .06, .19, { rot: [0, 0, .62], px: 2.4 }); part(t, box(.04, .74, .05, .01), toon('#d9a441'), .02, th / 2 - .06, .2, { rot: [0, 0, .62], ink: false });
    part(t, box(.3, .5, .05, .03), toon(dk), -.2, th - .32, -.16, { rot: [.05, 0, .12], px: 2.2 }); },
  hair: (head, hm, Hd) => { const hc = toon('#0b0912', { side: THREE.DoubleSide }); hairCap(head, Hd, '#0b0912', -.75, 1.65);
    const back = new THREE.Mesh(new THREE.CylinderGeometry(Hd * 1.0, Hd * 1.5, 1.82, 36, 1, true, Math.PI - 1.95, 3.9), hc); back.position.set(0, -.78, -.04); back.rotation.y = 0; head.add(back); back.add(new THREE.Mesh(back.geometry, inkM(2.4)));
    for (const s of [-1, 1]) { part(head, box(.1, 1.0, .08, .04), toon('#0b0912'), s * Hd * .9, -.62, Hd * .3, { rot: [0, 0, s * -.05], px: 2.2 }); part(head, box(.07, .8, .06, .03), toon('#0b0912'), s * Hd * .62, -.5, Hd * .52, { rot: [.04, 0, s * -.03], px: 2 }); }
    part(head, sph(Hd * .3), toon('#0b0912'), -Hd * .5, Hd * .08, Hd * .86, { scale: [.75, 1.45, .28], rot: [.1, .35, .22], px: 2 }); // lock of hair over the left eye
    part(head, sph(Hd * .08), toon('#c7202c'), 0, Hd * .62, Hd * .78, { scale: [1, 1.2, .3], ink: false }); },
  extra: (G, J) => { J.armL.rotation.z = .1; J.armR.rotation.z = -.1; } };
  return o; };

export function buildCast(name) { const o = CAST[name](); const G = human(o); G.userData.Hd = o.head; G.userData.o = o; return G; }

// skeleton / skull
export function skullGeo(Hd = .3, parent) {
  const bone = toon('#e9e2cc'), dark = new THREE.MeshBasicMaterial({ color: '#0c0810' });
  const sg = new THREE.Group(); parent.add(sg);
  part(sg, sph(Hd), bone, 0, 0, 0, { scale: [1, 1.05, .98], px: 3.2 }); part(sg, box(Hd * 1.1, Hd * .5, Hd * .8, .06), bone, 0, -Hd * .72, Hd * .12, { px: 2.6 });
  for (const s of [-1, 1]) { const e = new THREE.Mesh(new THREE.SphereGeometry(Hd * .27, 20, 14), dark); e.scale.set(1, 1.15, .5); e.position.set(s * Hd * .38, -Hd * .02, Hd * .88); sg.add(e); }
  const n = new THREE.Mesh(new THREE.ConeGeometry(Hd * .11, Hd * .26, 3), dark); n.position.set(0, -Hd * .3, Hd * .95); n.rotation.x = Math.PI; n.scale.z = .4; sg.add(n);
  for (let i = -3; i <= 3; i++) part(sg, box(Hd * .12, Hd * .2, Hd * .08, .01), bone, i * Hd * .14, -Hd * .55, Hd * .88, { px: 1.6 });
  for (let i = -3; i <= 3; i++) part(sg, box(Hd * .12, Hd * .16, Hd * .08, .01), bone, i * Hd * .14, -Hd * .78, Hd * .86, { px: 1.6 });
  return sg; }
export function skeleton() {
  const G = new THREE.Group(), bone = toon('#e9e2cc'), red = toon('#a3131f', { side: THREE.DoubleSide }), J = {}; G.userData.J = J;
  const hd = new THREE.Group(); hd.position.set(0, 1.52, 0); G.add(hd); skullGeo(.27, hd); J.head = hd;
  for (let i = 0; i < 6; i++) part(G, cyl(.034, .034, .04, 10), bone, 0, 1.28 - i * .0, -.04, { px: 2, ink: true }); part(G, cyl(.034, .034, .26, 10), bone, 0, 1.3, -.04, { px: 2 });
  part(G, cyl(.03, .03, .46, 10), bone, 0, 1.03, -.04, { px: 2 });
  for (let i = 0; i < 5; i++) { const y = 1.24 - i * .075, r = .2 - i * .018; part(G, new THREE.TorusGeometry(r, .016, 8, 24, Math.PI * 1.35), bone, 0, y, 0, { rot: [Math.PI / 2, 0, Math.PI * .83], scale: [1, .75, 1], px: 1.8 }); }
  part(G, box(.07, .4, .04, .015), bone, 0, 1.12, .16, { px: 1.8 });
  part(G, new THREE.TorusGeometry(.15, .042, 8, 20), bone, 0, .8, 0, { rot: [Math.PI / 2, 0, 0], scale: [1, .8, 1], px: 2.2 });
  for (const s of [-1, 1]) {
    part(G, cap(.022, .24), bone, s * .24, 1.32, 0, { rot: [0, 0, s * -1.45], px: 1.8 });
    const A = new THREE.Group(); A.position.set(s * .36, 1.3, 0); G.add(A); J[s < 0 ? 'armL' : 'armR'] = A; A.rotation.z = s * .08;
    part(A, cap(.026, .3), bone, 0, -.2, 0, { px: 2 }); part(A, sph(.04), bone, 0, -.38, 0, { px: 2 }); part(A, cap(.022, .28), bone, 0, -.56, 0, { px: 2 });
    for (let f = 0; f < 4; f++) part(A, cap(.008, .08), bone, (f - 1.5) * .018, -.78, 0, { ink: false });
    part(G, sph(.045), bone, s * .11, .76, 0, { px: 2 }); part(G, cap(.032, .26), bone, s * .11, .58, 0, { px: 2 }); part(G, sph(.042), bone, s * .11, .4, 0, { px: 2 });
    part(G, cap(.028, .26), bone, s * .11, .22, 0, { px: 2 });
    part(G, box(.12, .06, .26, .02), bone, s * .11, .035, .05, { px: 2 });
    part(G, new THREE.TorusGeometry(.06, .012, 8, 18), toon('#c9ccd4'), s * .11, .12, 0, { rot: [Math.PI / 2, 0, 0], ink: false });
  }
  // saree scraps
  part(G, box(.26, .5, .015, .0), red, -.2, .55, .13, { rot: [.1, 0, .12], ink: false }); part(G, box(.22, .4, .015, .0), red, .22, .6, -.18, { rot: [-.1, 0, -.15], ink: false }); part(G, box(.12, .5, .015, .0), toon('#6e0b14', { side: THREE.DoubleSide }), -.12, .98, .2, { rot: [.1, 0, -.5], ink: false });
  G.userData.Hd = .27; G.userData.skeleton = true; return G; }
