import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { toon, part, grad } from './c3d.js';
const rb = (w, h, d, r = .03) => new RoundedBoxGeometry(w, h, d, 3, Math.min(r, w / 2.1, h / 2.1, d / 2.1));
const cylG = (rt, rb2, h, s = 24, open = false) => new THREE.CylinderGeometry(rt, rb2, h, s, 1, open);
const sphG = r => new THREE.SphereGeometry(r, 28, 20);
let sd = 9; const R = () => (sd = (sd * 16807) % 2147483647) / 2147483647;
function canv(w, h, fn) { const c = document.createElement('canvas'); c.width = w; c.height = h; fn(c.getContext('2d'), w, h); return c; }
function tx(c, rx = 1, ry = 1) { const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(rx, ry); t.anisotropy = 8; return t; }
const brickC = (base, mort, n = 8) => canv(512, 512, (g, w, h) => { g.fillStyle = mort; g.fillRect(0, 0, w, h); const bh = h / n; for (let r = 0; r < n; r++) { const bw = w / 4; for (let i = -1; i < 5; i++) { const x = i * bw + (r % 2 ? bw / 2 : 0); const v = (R() - .5) * 26; g.fillStyle = shade(base, v); g.fillRect(x + 3, r * bh + 3, bw - 6, bh - 6); } } });
function shade(hex, v) { const n = parseInt(hex.slice(1), 16); const cl = x => Math.max(0, Math.min(255, Math.round(x))); return '#' + [(n >> 16) + v, ((n >> 8) & 255) + v, (n & 255) + v].map(x => cl(x).toString(16).padStart(2, '0')).join(''); }
const plasterC = (base, stain) => canv(512, 512, (g, w, h) => { g.fillStyle = base; g.fillRect(0, 0, w, h); for (let i = 0; i < 90; i++) { g.fillStyle = `rgba(${stain},${.04 + R() * .08})`; g.beginPath(); g.ellipse(R() * w, R() * h, 20 + R() * 90, 10 + R() * 60, R() * 3, 0, 7); g.fill(); } for (let i = 0; i < 14; i++) { g.strokeStyle = `rgba(30,20,20,${.12 + R() * .15})`; g.lineWidth = 2; g.beginPath(); let x = R() * w, y = R() * h; g.moveTo(x, y); for (let k = 0; k < 6; k++) { x += (R() - .5) * 40; y += 14 + R() * 24; g.lineTo(x, y); } g.stroke(); } });
const woodC = (base) => canv(256, 512, (g, w, h) => { g.fillStyle = base; g.fillRect(0, 0, w, h); for (let i = 0; i < 6; i++) { g.fillStyle = 'rgba(0,0,0,.35)'; g.fillRect(i * w / 6, 0, 3, h); } for (let i = 0; i < 70; i++) { g.strokeStyle = `rgba(20,10,5,${.1 + R() * .15})`; g.lineWidth = 1 + R() * 2; const x = R() * w; g.beginPath(); g.moveTo(x, 0); g.lineTo(x + (R() - .5) * 10, h); g.stroke(); } });
const tileC = (a, b) => canv(512, 512, (g, w, h) => { for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) { g.fillStyle = (i + j) % 2 ? a : b; g.fillRect(i * 128, j * 128, 128, 128); g.strokeStyle = 'rgba(0,0,0,.35)'; g.lineWidth = 3; g.strokeRect(i * 128, j * 128, 128, 128); } for (let i = 0; i < 60; i++) { g.fillStyle = `rgba(0,0,0,${R() * .07})`; g.beginPath(); g.ellipse(R() * w, R() * h, 30 + R() * 60, 14 + R() * 30, R() * 3, 0, 7); g.fill(); } });
const grassC = () => canv(256, 256, (g, w, h) => { g.fillStyle = '#25331f'; g.fillRect(0, 0, w, h); for (let i = 0; i < 600; i++) { g.strokeStyle = `rgba(${40 + R() * 40},${70 + R() * 50},${30 + R() * 30},.6)`; g.lineWidth = 2; const x = R() * w, y = R() * h; g.beginPath(); g.moveTo(x, y); g.lineTo(x + (R() - .5) * 8, y - 8 - R() * 14); g.stroke(); } });
const M = (c, rx, ry, extra) => toon('#ffffff', Object.assign({ map: tx(c, rx, ry) }, extra || {}));
// ---------- building blocks ----------
function floor(g, w, d, mat, y = 0) { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, d), mat); m.rotation.x = -Math.PI / 2; m.position.y = y; g.add(m); return m; }
function wall(g, w, h, d, mat, x, y, z, ry = 0) { const m = part(g, rb(w, h, d, .02), mat, x, y + h / 2, z, { px: 2.4 }); m.rotation.y = ry; return m; }
function archWin(g, x, y, z, w, h, o = {}) { // dark arched window + frame; faces +z
  const dk = new THREE.MeshBasicMaterial({ color: o.glow || '#06060c' }); const sh = new THREE.Shape(); const hw = w / 2; sh.moveTo(-hw, 0); sh.lineTo(-hw, h - hw); sh.absarc(0, h - hw, hw, Math.PI, 0, true); sh.lineTo(hw, 0); sh.lineTo(-hw, 0);
  const m = new THREE.Mesh(new THREE.ShapeGeometry(sh), dk); m.position.set(x, y, z + .01); g.add(m);
  const fr = new THREE.Mesh(new THREE.ExtrudeGeometry(sh, { depth: .06, bevelEnabled: false }), toon(o.frame || '#7a5a3a')); fr.scale.set(1.18, 1.1, 1); fr.position.set(x, y - .02, z - .04); fr.add(new THREE.Mesh(fr.geometry, new THREE.MeshBasicMaterial({ color: '#1a1330', side: THREE.BackSide }))); g.add(fr); fr.renderOrder = -1;
  if (o.bars) for (let i = -2; i <= 2; i++) part(g, cylG(.014, .014, h - .1, 6), toon('#2a2a30'), x + i * w / 5.5, y + (h - .1) / 2 + .05, z + .03, { ink: false });
  return m; }
function pillar(g, x, z, h = 3.2, r = .22, mat) { part(g, cylG(r, r * 1.05, h, 18), mat, x, h / 2, z, { px: 2.2 }); part(g, rb(r * 2.8, .25, r * 2.8, .05), mat, x, .12, z, { px: 2 }); part(g, rb(r * 3.2, .3, r * 3.2, .05), mat, x, h - .1, z, { px: 2 }); }
function lantern(g, x, y, z, o = {}) { const L = new THREE.Group(); L.position.set(x, y, z); g.add(L); const fe = toon('#2b2a30');
  part(L, cylG(.09, .1, .04, 14), fe, 0, -.17, 0, { px: 1.6 }); part(L, new THREE.CylinderGeometry(.065, .08, .26, 16, 1, true), toon('#cfe8f0', { transparent: true, opacity: .4, side: THREE.DoubleSide }), 0, 0, 0, { ink: false }); part(L, cylG(.09, .065, .04, 14), fe, 0, .15, 0, { px: 1.6 });
  const f = new THREE.Mesh(sphG(.04), new THREE.MeshBasicMaterial({ color: '#ffd05a' })); f.scale.set(.7, 1.5, .7); f.position.y = -.05; L.add(f);
  const gl = new THREE.Mesh(sphG(.5), new THREE.MeshBasicMaterial({ color: '#ffb23a', transparent: true, opacity: .1, depthWrite: false, blending: THREE.AdditiveBlending })); L.add(gl);
  const p = new THREE.PointLight('#ffa23a', o.i == null ? 3 : o.i, o.d || 9, 1.6); p.position.y = -.05; L.add(p); if (o.chain) part(L, cylG(.008, .008, o.chain, 4), fe, 0, .15 + o.chain / 2, 0, { ink: false }); return L; }
function tree(g, x, z, s = 1, leaf = '#1d3a26') { const T = new THREE.Group(); T.position.set(x, 0, z); T.scale.setScalar(s); g.add(T); const bark = toon('#3b2a22');
  part(T, new THREE.CylinderGeometry(.35, .6, 3.2, 12), bark, 0, 1.6, 0, { px: 3 }); for (let i = 0; i < 5; i++) { const a = i * 1.26; part(T, new THREE.CylinderGeometry(.08, .16, 2.4, 8), bark, Math.cos(a) * .9, 3.6, Math.sin(a) * .9, { rot: [Math.sin(a) * .8, 0, -Math.cos(a) * .8], px: 2 }); }
  for (let i = 0; i < 14; i++) { const a = R() * 6.28, r = R() * 1.9; part(T, sphG(.9 + R() * .8), toon(shade(leaf, (R() - .5) * 24)), Math.cos(a) * r, 4.3 + R() * 1.6, Math.sin(a) * r, { px: 2.4 }); }
  for (let i = 0; i < 12; i++) { const a = R() * 6.28, r = 1 + R() * 1.6; part(T, new THREE.CylinderGeometry(.015, .02, 2 + R() * 1.4, 4), toon('#2a2018'), Math.cos(a) * r, 3.4, Math.sin(a) * r, { ink: false }); } return T; }
function stars(g, n = 400, r = 60) { const pos = []; for (let i = 0; i < n; i++) { const a = R() * 6.28, e = .15 + R() * 1.2; pos.push(Math.cos(a) * Math.cos(e) * r, Math.sin(e) * r * .9, Math.sin(a) * Math.cos(e) * r * -1); } const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); const p = new THREE.Points(geo, new THREE.PointsMaterial({ color: '#dfe8ff', size: .22, sizeAttenuation: true, fog: false })); g.add(p); }
function mist(g, x, z, w, d, y = .3, n = 7, op = .1) { for (let i = 0; i < n; i++) { const m = new THREE.Mesh(new THREE.SphereGeometry(1, 14, 10), new THREE.MeshBasicMaterial({ color: '#9ab0d8', transparent: true, opacity: op * .3, depthWrite: false })); m.scale.set(1.8 + R() * 2, .22 + R() * .2, 1.4 + R()); m.position.set(x + (R() - .5) * w, y + R() * .5, z + (R() - .5) * d); g.add(m); } }
const L = {};
// =============== 1. GATE (day, arrival) ===============
L.gate_day = () => { const g = new THREE.Group(), sandstone = M(brickC('#b4503a', '#6e2e22', 10), 3, 2), plaster = M(plasterC('#e2c48e', '60,40,20'), 2, 1);
  floor(g, 60, 60, M(canv(256, 256, (c, w, h) => { c.fillStyle = '#b8935c'; c.fillRect(0, 0, w, h); for (let i = 0; i < 500; i++) { c.fillStyle = `rgba(${R() < .5 ? '90,60,30' : '230,200,150'},.18)`; c.fillRect(R() * w, R() * h, 2 + R() * 5, 2 + R() * 4); } }), 8, 8));
  // compound wall + gate
  wall(g, 5.2, 3, .6, sandstone, -3.8, 0, 0); wall(g, 5.2, 3, .6, sandstone, 3.8, 0, 0); wall(g, 6, 3.2, .6, sandstone, -9.5, 0, -.6, .12); wall(g, 6, 3.2, .6, sandstone, 9.5, 0, -.6, -.12);
  for (const s of [-1, 1]) { wall(g, 1, 4.4, 1, sandstone, s * 1.6, 0, 0); part(g, rb(1.3, .25, 1.3, .06), plaster, s * 1.6, 4.5, 0, { px: 2 }); part(g, sphG(.42), toon('#d9b878'), s * 1.6, 4.95, 0, { px: 2.4 }); part(g, cylG(.5, .55, .12, 4), plaster, s * 1.6, 4.6, 0, { px: 2 }); }
  const wd = M(woodC('#4a2c1a'), 1, 1); const gate = {}; for (const s of [-1, 1]) { const pv = new THREE.Group(); pv.position.set(s * 1.1, 0, .05); g.add(pv); gate[s < 0 ? 'L' : 'R'] = pv; pv.userData.s = s;
    part(pv, rb(1.1, 3.9, .18, .03), wd, -s * .55, 1.95, 0, { px: 2.4 }); for (let i = 0; i < 4; i++) for (let j = 0; j < 6; j++) part(pv, sphG(.045), toon('#1c1c20'), -s * .55 + (i - 1.5) * .22, .5 + j * .6, .12, { ink: false });
    part(pv, new THREE.TorusGeometry(.12, .025, 8, 16), toon('#2a2a30'), -s * .92, 1.8, .12, { ink: false }); }
  // haveli behind: two storeys, arches, balcony, chhatri
  const hv = new THREE.Group(); hv.position.set(0, 0, -9); g.add(hv); wall(hv, 14, 4.2, 4, plaster, 0, 0, 0); wall(hv, 14, 3.4, 4, plaster, 0, 4.2, 0); wall(hv, 15, .3, 4.6, sandstone, 0, 7.6, 0); wall(hv, 15, .4, 4.6, sandstone, 0, 4.15, .1);
  for (let i = -3; i <= 3; i++) { archWin(hv, i * 1.9, .2, 2.02, .9, 2.3, { frame: '#6a4a2a', bars: i % 2 }); archWin(hv, i * 1.9, 4.6, 2.02, .8, 1.9, { frame: '#6a4a2a' }); }
  part(hv, rb(2.4, .16, 1, .03), sandstone, 0, 4.1, 2.5, { px: 2 }); part(hv, rb(2.4, .8, .1, .03), sandstone, 0, 4.5, 2.95, { px: 2 });
  for (const x of [-4.5, 0, 4.5]) { for (const dx of [-.9, .9]) part(hv, cylG(.12, .12, 1.4, 10), plaster, x + dx, 8.3, 0, { px: 1.8 }); part(hv, sphG(1.05), toon('#d9b878'), x, 9.5, 0, { scale: [1, .75, 1], px: 2.4 }); part(hv, rb(2.4, .16, 2.4, .04), plaster, x, 7.65, 0, { px: 2 }); }
  tree(g, -9, -4, 1.1, '#3f6a3a'); tree(g, 10, -3, .9, '#4b743e');
  // jeep (chunky 3D)
  const jp = new THREE.Group(); jp.position.set(4.6, 0, 3.2); jp.rotation.y = -.55; jp.scale.setScalar(.8); g.add(jp); const jb = toon('#4f7a4a'), jd = toon('#2a2a30'), gl = toon('#a8d4e8');
  part(jp, rb(3.4, .7, 1.7, .22), jb, 0, .85, 0, { px: 2.8 });            // lower body
  part(jp, rb(1.3, .5, 1.62, .18), jb, 1.0, 1.35, 0, { px: 2.8 });         // hood
  part(jp, rb(1.7, 1.0, 1.6, .2), jb, -.55, 1.55, 0, { px: 2.8 });         // cabin
  part(jp, rb(1.5, .6, 1.64, .08), gl, -.55, 1.65, 0, { px: 1.6 });        // glass band
  part(jp, rb(1.9, .1, 1.8, .06), jd, -.55, 2.1, 0, { px: 2 });            // roof
  part(jp, rb(.12, .75, 1.7, .03), jd, .22, 1.7, 0, { rot: [0, 0, -.35], px: 1.6 }); // windshield frame
  part(jp, rb(.3, .3, 1.9, .08), jd, 1.85, .62, 0, { px: 2 });             // front bumper
  part(jp, rb(.3, .3, 1.9, .08), jd, -1.85, .62, 0, { px: 2 });            // rear bumper
  part(jp, rb(.08, .5, 1.1, .02), toon('#1a1a1e'), 1.68, .98, 0, { px: 1.4 }); // grille
  for (const z of [-.6, .6]) { part(jp, sphG(.22), toon('#fff3b8'), 1.72, 1.08, z, { px: 1.8, scale: [.6, 1, 1] }); part(jp, sphG(.1), toon('#e84a3a'), -1.72, .95, z, { px: 1.4 }); }
  for (const [x, z] of [[1.15, .85], [-1.15, .85], [1.15, -.85], [-1.15, -.85]]) { part(jp, cylG(.45, .45, .3, 22), toon('#18181c'), x, .45, z, { rot: [Math.PI / 2, 0, 0], px: 2.4 }); part(jp, cylG(.24, .24, .32, 14), toon('#9a9aa4'), x, .45, z, { rot: [Math.PI / 2, 0, 0], px: 1.6 }); part(jp, rb(.9, .12, .22, .04), jb, x, .98, z * 1.12, { px: 1.6 }); }
  part(jp, new THREE.TorusGeometry(.3, .05, 8, 16), jd, -1.8, 1.0, 0, { rot: [0, Math.PI / 2, 0], px: 1.6 }); // spare wheel
  { const jl = new THREE.PointLight('#ffe6a0', 1.2, 6); jl.position.set(2.4, 1.1, 0); jp.add(jl); }
  // low sun glow & clouds
  for (let i = 0; i < 6; i++) part(g, sphG(2 + R() * 2), toon('#ffffff', { transparent: true, opacity: .9 }), -70 + i * 28, 38 + R() * 8, -90, { scale: [2.6, .5, .8], ink: false });
  return { g, gate, sky: '#8ec8ee', fog: ['#cfe6f4', 30, 90], amb: ['#c8d8f0', .9], sun: ['#fff0c8', 1.7, [8, 12, 10]], rim: null, cam: { p: [0, 2.6, 17], l: [0, 2.6, 0], f: 38 }, cast: [['aman', -1.2, 0, 8.2, .1, 'neutral'], ['rohit', 1.1, 0, 8.4, -.15, 'happy'], ['bholu', 0, 0, 5.6, 0, 'grim']] }; };
// =============== 2. COURTYARD NIGHT ===============
L.courtyard = () => { const g = new THREE.Group(), stone = M(brickC('#6a5f58', '#2c2622', 8), 3, 2), pl = M(plasterC('#8f8a7c', '20,20,30'), 2, 1), fl = M(tileC('#58524c', '#4a443f'), 6, 6);
  stars(g); floor(g, 26, 26, fl);
  const back = -9; wall(g, 22, 6.4, .8, pl, 0, 0, back); for (const x of [-9, -6, -3, 0, 3, 6, 9]) { pillar(g, x, back + 3, 3.4, .24, stone); }
  for (let i = -3; i <= 3; i++) archWin(g, i * 3, .2, back + .42, 1.1, 2.8, { frame: '#5a4028', bars: i % 2 !== 0 });
  for (let i = -2; i <= 2; i++) archWin(g, i * 3.6 + .6, 3.9, back + .42, 1, 1.9, { frame: '#4a3422' });
  part(g, rb(22, .35, 1.2, .05), stone, 0, 3.6, back + 3, { px: 2 }); part(g, rb(22, .3, 1.2, .05), stone, 0, 6.5, back, { px: 2 });
  wall(g, .8, 6.4, 18, pl, -11, 0, -1); wall(g, .8, 6.4, 18, pl, 11, 0, -1); for (const s of [-1, 1]) for (const z of [-6, -2, 2]) pillar(g, s * 8.6, z, 3.4, .24, stone);
  for (const s of [-1, 1]) for (let i = 0; i < 3; i++) archWin(g, s * 10.58, .3, -5 + i * 4, 1, 2.4, { frame: '#5a4028' });
  // peepal tree + chabutra
  part(g, cylG(1.7, 1.9, .5, 20), stone, -5, .25, -3, { px: 2.4 }); tree(g, -5, -3, 1.25, '#1b3322');
  // charpai, tulsi, well-like matka
  const ch = new THREE.Group(); ch.position.set(6, 0, -5); ch.rotation.y = .3; g.add(ch); for (const [x, z] of [[-.9, -.45], [.9, -.45], [-.9, .45], [.9, .45]]) part(ch, rb(.1, .45, .1, .02), toon('#4a3020'), x, .22, z, { px: 1.6 }); part(ch, rb(2.1, .1, 1.1, .03), toon('#6a4a30'), 0, .5, 0, { px: 1.8 }); for (let i = 0; i < 9; i++) part(ch, rb(.04, .02, 1, .01), toon('#b89a6a'), -.9 + i * .22, .57, 0, { ink: false });
  part(g, cylG(.42, .5, .9, 14), toon('#7a4a34'), 3.5, .45, -6.2, { px: 2.2 });
  // gate (closed) at front-left behind camera, hanging lanterns
  lantern(g, -3, 3.1, -5.5, { i: 4, d: 12, chain: .5 }); lantern(g, 3.5, 3.1, -5.5, { i: 3, d: 10, chain: .5 }); lantern(g, -3, 2.1, 2.6, { i: 2.6, d: 9 });
  mist(g, 0, -2, 18, 14, .25, 9, .09);
  return { g, sky: '#04060f', fog: ['#0a0f1e', 12, 55], amb: ['#3a4878', 1.0], sun: ['#7a90d8', .9, [-6, 10, 8]], cam: { p: [0, 2.2, 10], l: [0, 1.7, -2], f: 40 }, cast: [['aman', -1.4, 0, 2, .25, 'neutral'], ['rohit', 1.4, 0, 2.3, -.25, 'worry']] }; };
// =============== 3. UPPER ROOM ===============
L.upper_room = () => { const g = new THREE.Group(), wl = M(plasterC('#a39a82', '40,30,20'), 2, 1), fl = M(woodC('#4a3524'), 4, 6), wd = M(woodC('#3a2616'), 1, 1);
  floor(g, 9, 9, fl); const ceil = new THREE.Mesh(new THREE.PlaneGeometry(9, 9), toon('#2a2220')); ceil.rotation.x = Math.PI / 2; ceil.position.y = 4.2; g.add(ceil);
  wall(g, 9, 4.2, .4, wl, 0, 0, -4.4); wall(g, .4, 4.2, 9, wl, -4.4, 0, 0); wall(g, .4, 4.2, 9, wl, 4.4, 0, 0);
  for (let i = -3; i <= 3; i++) part(g, rb(.14, .14, 9, .02), wd, i * 1.4, 4.1, 0, { px: 1.8 });
  // window w/ bars (left wall), night outside
  archWin(g, -4.18, 1.2, 0, 1.4, 2.4, { frame: '#4a3422', bars: 1 }); const wg = g.children[g.children.length - 1];
  // doorway back-right with dark opening
  archWin(g, 2.6, 0, -4.18, 1.3, 2.6, { frame: '#3a2616', glow: '#030308' });
  // bed with mosquito net
  const bed = new THREE.Group(); bed.position.set(.8, 0, -2.2); g.add(bed); for (const [x, z] of [[-1.1, -1.1], [1.1, -1.1], [-1.1, 1.1], [1.1, 1.1]]) part(bed, cylG(.07, .07, 2.2, 10), wd, x, 1.1, z, { px: 1.8 }); part(bed, rb(2.4, .3, 2.4, .05), wd, 0, .5, 0, { px: 2 }); part(bed, rb(2.2, .16, 2.2, .05), toon('#8a2f38'), 0, .72, 0, { px: 1.8 }); part(bed, rb(.8, .2, .5, .08), toon('#e8dec8'), -.6, .88, -.8, { px: 1.6 });
  part(bed, rb(2.5, .06, 2.5, .01), toon('#e8e4d8', { transparent: true, opacity: .25, side: THREE.DoubleSide }), 0, 2.2, 0, { ink: false }); for (const [x, z, ry] of [[0, 1.2, 0], [0, -1.2, 0], [1.2, 0, 1.5708], [-1.2, 0, 1.5708]]) { const n = new THREE.Mesh(new THREE.PlaneGeometry(2.4, 1.5), new THREE.MeshToonMaterial({ color: '#e8e4d8', transparent: true, opacity: .18, side: THREE.DoubleSide, gradientMap: grad })); n.position.set(x, 1.45, z); n.rotation.y = ry; bed.add(n); }
  // almirah, trunk, old photo
  part(g, rb(1.5, 2.6, .6, .04), wd, -3.7, 1.3, -3.2, { rot: [0, .0, 0], px: 2.4 }); part(g, rb(1.2, .6, .7, .05), toon('#5a3a22'), 3.4, .3, -3, { px: 2 }); part(g, rb(.7, .9, .05, .02), toon('#2a1e1a'), -2.2, 2.4, -4.14, { px: 1.6 }); part(g, rb(.5, .7, .02, .01), toon('#a89c7c'), -2.2, 2.4, -4.1, { ink: false });
  // reversed wet footprints leading into the wall
  for (let i = 0; i < 9; i++) { const fp = new THREE.Mesh(new THREE.CircleGeometry(.11, 14), new THREE.MeshBasicMaterial({ color: '#0e1220', transparent: true, opacity: .75 })); fp.scale.set(.8, 1.7, 1); fp.rotation.x = -Math.PI / 2; fp.rotation.z = (i % 2 ? .1 : -.1); fp.position.set(-1.2 + (i % 2) * .35 + i * .07, .012, 3.4 - i * .85); g.add(fp); }
  lantern(g, 2.1, 1.0, 1.2, { i: 2.4, d: 9 }); part(g, rb(.8, .05, .8, .02), wd, 2.1, .72, 1.2, { px: 1.6 }); part(g, rb(.5, .7, .5, .04), wd, 2.1, .36, 1.2, { px: 1.6 });
  for (let i = 0; i < 5; i++) part(g, new THREE.CylinderGeometry(.004, .004, .8 + R() * .6, 3), toon('#ddd'), 3.6 + R() * .6, 4.1 - .4, -4 + R() * .4, { ink: false });
  return { g, sky: '#02030a', fog: ['#0a0c14', 8, 26], amb: ['#2a3258', 1.0], sun: ['#4a5ea8', .5, [-3, 5, 4]], cam: { p: [0, 1.9, 7.6], l: [0, 1.6, -2], f: 44 }, cast: [['aman', -1.1, 0, 2.6, .5, 'worry'], ['rohit', .9, 0, 2.9, -.4, 'scared']] }; };
// =============== 4. WINDOW / GRILLE ===============
L.window_grille = () => { const g = new THREE.Group(), pl = M(plasterC('#8e8470', '30,24,16'), 2, 1), stone = M(brickC('#5e5650', '#26211e', 8), 2, 2);
  floor(g, 14, 14, M(tileC('#4a443f', '#3d3835'), 5, 5)); wall(g, 5.4, 4.4, .9, pl, -4.3, 0, -3.5); wall(g, 5.4, 4.4, .9, pl, 4.3, 0, -3.5); wall(g, 3.2, .9, .9, pl, 0, 0, -3.5); wall(g, 3.2, .5, .9, pl, 0, 3.9, -3.5); // wall with a real window opening
  const sh = new THREE.Shape(); sh.moveTo(-1.6, 0); sh.lineTo(-1.6, 1.9); sh.absarc(0, 1.9, 1.6, Math.PI, 0, true); sh.lineTo(1.6, 0); sh.lineTo(-1.6, 0);
  
  part(g, rb(3.6, .22, 1.0, .04), stone, 0, .82, -3.3, { px: 2.2 }); for (let i = -4; i <= 4; i++) part(g, cylG(.028, .028, 3.2, 8), toon('#2c2c34'), i * .36, 2.5, -3.08, { px: 1.8 }); for (const y of [1.4, 2.6, 3.6]) part(g, rb(3.3, .05, .06, .01), toon('#2c2c34'), 0, y, -3.08, { px: 1.4 });
  // frame arch
  const fr = new THREE.Mesh(new THREE.ExtrudeGeometry(sh, { depth: .3, bevelEnabled: false }), toon('#6a5a46')); fr.scale.set(1.14, 1.06, 1); fr.position.set(0, .88, -3.36); fr.renderOrder = -1; g.add(fr);
  // outside: dark, faint mist and a far lantern
  const out = new THREE.Mesh(new THREE.PlaneGeometry(40, 20), new THREE.MeshBasicMaterial({ color: '#03050e' })); out.position.set(0, 3, -12); g.add(out); stars(g, 150, 30); { const mn = new THREE.Mesh(sphG(.9), new THREE.MeshBasicMaterial({ color: '#e8eeff' })); mn.position.set(2, 4.5, -11.5); g.add(mn); for (let i = 0; i < 40; i++) { const st = new THREE.Mesh(sphG(.03), new THREE.MeshBasicMaterial({ color: '#fff' })); st.position.set((R() - .5) * 12, 1 + R() * 7, -11.6); g.add(st); } }
  // inner door beside, lantern on table
  part(g, rb(1.6, .1, 1.2, .03), toon('#4a3020'), -3.8, 1.0, -1.6, { px: 1.8 }); part(g, rb(.1, 1, .1, .02), toon('#4a3020'), -4.4, .5, -1.9, { px: 1.4 }); part(g, rb(.1, 1, .1, .02), toon('#4a3020'), -3.2, .5, -1.3, { px: 1.4 }); lantern(g, -3.8, 1.3, -1.6, { i: 2.4, d: 9 });
  part(g, rb(.8, 1.8, .3, .04), toon('#3a2616'), 3.9, .9, -2.6, { px: 1.8 }); // old stool/rack
  return { g, sky: '#03050e', fog: ['#080a14', 6, 24], amb: ['#2a3260', .9], sun: ['#4a5ea8', .5, [-2, 4, 6]], cam: { p: [0, 2.0, 3.6], l: [0, 2.0, -3], f: 44 }, cast: [['aman', -.8, 0, -1.2, 3.14, 'worry']] }; };
// =============== 5. TEHKHANA DOOR ===============
L.tehkhana_door = () => { const g = new THREE.Group(), st = M(brickC('#4c5252', '#1a1e1e', 7), 3, 2), wd = M(woodC('#2f1f14'), 1, 1);
  floor(g, 10, 14, M(tileC('#3a4040', '#2e3434'), 3, 5), 0); // landing
  wall(g, .6, 5.2, 12, st, -2.4, -.4, -2); wall(g, .6, 5.2, 12, st, 2.4, -.4, -2); wall(g, 5.4, 1.2, 12, st, 0, 3.6, -2); wall(g, 5.4, 6, .6, st, 0, -.6, -8);
  // stairs descending to the door
  for (let i = 0; i < 6; i++) part(g, rb(4.2, .22, 1.2, .03), toon(i % 2 ? '#4a504e' : '#424846'), 0, -.1 - i * .22, 2.2 - i * 1.0, { px: 2 });
  // door at the bottom
  const dr = new THREE.Group(); dr.position.set(0, -1.1, -4.4); g.add(dr); part(dr, rb(2.2, 2.9, .3, .03), wd, 0, 1.4, 0, { px: 2.6 }); for (let i = 0; i < 4; i++) part(dr, rb(.08, 2.9, .06, .01), toon('#1c1c20'), -.8 + i * .53, 1.4, .18, { ink: false });
  for (const y of [.5, 1.4, 2.3]) part(dr, rb(2.2, .14, .08, .01), toon('#2a2a30'), 0, y, .2, { px: 1.4 });
  for (let i = 0; i < 4; i++) for (let j = 0; j < 7; j++) part(dr, sphG(.04), toon('#1c1c20'), -.8 + i * .53, .3 + j * .4, .22, { ink: false });
  const arch = new THREE.Shape(); arch.moveTo(-1.5, 0); arch.lineTo(-1.5, 2.6); arch.absarc(0, 2.6, 1.5, Math.PI, 0, true); arch.lineTo(1.5, 0); const frm = new THREE.Mesh(new THREE.ExtrudeGeometry(arch, { depth: .5, bevelEnabled: false }), toon('#5a605e')); frm.position.set(0, -1.1, -4.7); frm.scale.set(1, .88, 1); g.add(frm); frm.renderOrder = -1;
  // chain + padlock
  for (let i = 0; i < 11; i++) { const t = new THREE.Mesh(new THREE.TorusGeometry(.07, .022, 6, 12), toon('#3a3a44')); t.scale.set(1, 1.5, 1); t.position.set(-1 + i * .2, -1.1 + 1.5 + (i % 2) * .05, -4.1); t.rotation.y = i % 2 ? Math.PI / 2 : 0; g.add(t); }
  part(g, rb(.34, .44, .16, .04), toon('#6a6a72'), 0, -1.1 + 1.2, -4.0, { px: 2 }); part(g, new THREE.TorusGeometry(.12, .035, 8, 14, Math.PI), toon('#8a8a92'), 0, -1.1 + 1.45, -4.0, { ink: false });
  // red glow seeping under + scratches
  const gl = new THREE.Mesh(new THREE.PlaneGeometry(2.2, .08), new THREE.MeshBasicMaterial({ color: '#e0201a', transparent: true, opacity: .8 })); gl.position.set(0, -1.08, -4.24); g.add(gl); const rg = new THREE.PointLight('#d42018', 1.6, 6, 1.5); rg.position.set(0, -.9, -3.6); g.add(rg);
  lantern(g, -1.7, 1.4, 1.2, { i: 2.0, d: 8 }); mist(g, 0, -2, 3, 5, -.9, 5, .1);
  for (let k = 0; k < 6; k++) { const m = new THREE.Mesh(new THREE.CylinderGeometry(.006, .006, .5, 3), new THREE.MeshBasicMaterial({ color: '#0a0f0f' })); m.position.set(-2.1, 1.5 - k * .1, -1 + k * .5); g.add(m); }
  return { g, sky: '#02030a', fog: ['#05070c', 5, 20], amb: ['#243046', .8], sun: ['#4a5ea8', .3, [0, 6, 6]], cam: { p: [0, 1.4, 5], l: [0, -.2, -4.4], f: 46 }, cast: [['aman', -.9, -.1, -1.6, .15, 'scared'], ['rohit', .9, -.1, -1.4, -.2, 'scared']] }; };
// =============== 6. WELL ===============
L.well = () => { const g = new THREE.Group(), st = M(brickC('#6e6a62', '#2a2724', 6), 5, 2);
  stars(g); floor(g, 40, 40, M(grassC(), 10, 10)); const wl = new THREE.Group(); g.add(wl); part(wl, new THREE.CylinderGeometry(1.35, 1.45, 1.1, 24, 1, true), st, 0, .55, 0, { px: 3 }); part(wl, new THREE.TorusGeometry(1.4, .12, 8, 28), toon('#8a847a'), 0, 1.1, 0, { rot: [Math.PI / 2, 0, 0], px: 2.4 }); const dk = new THREE.Mesh(new THREE.CircleGeometry(1.3, 24), new THREE.MeshBasicMaterial({ color: '#010208' })); dk.rotation.x = -Math.PI / 2; dk.position.y = .9; wl.add(dk);
  const wood = M(woodC('#3a2616'), 1, 1); for (const s of [-1, 1]) part(wl, rb(.18, 3.3, .18, .03), wood, s * 1.6, 1.65, 0, { px: 2.2 }); part(wl, rb(3.7, .2, .22, .03), wood, 0, 3.3, 0, { px: 2.2 }); part(wl, cylG(.18, .18, 1.2, 14), wood, 0, 3.1, 0, { rot: [0, 0, Math.PI / 2], px: 2 }); part(wl, cylG(.016, .016, 2.4, 6), toon('#a8885a'), 0, 1.95, 0, { ink: false }); part(wl, new THREE.CylinderGeometry(.22, .17, .3, 14), toon('#6a4a34'), 0, .8, 0, { px: 1.8 });
  tree(g, -7, -5, 1.2, '#14241a'); tree(g, 8, -8, 1.4, '#14241a'); wall(g, 18, 2.4, .6, M(brickC('#58524a', '#201c1a', 6), 6, 1), 0, 0, -11); wall(g, 7, 1.6, .6, M(brickC('#58524a', '#201c1a', 6), 3, 1), -6, 0, -11.2, .1);
  part(g, rb(1.4, .4, .5, .05), toon('#5e5850'), -4, .2, 3, { px: 2 }); part(g, rb(.7, .9, .7, .1), toon('#6e6a62'), 5, .45, 2, { px: 2 }); for (let i = 0; i < 20; i++) part(g, new THREE.ConeGeometry(.05, .5 + R() * .6, 4), toon('#3a5a30'), (R() - .5) * 20, .3, (R() - .5) * 14 + 2, { ink: false });
  mist(g, 0, 0, 20, 14, .35, 10, .1); lantern(g, 2.6, .5, 3, { i: 1.4, d: 6 });
  return { g, sky: '#04060f', fog: ['#0a1020', 8, 40], amb: ['#2e3c6c', 1.0], sun: ['#7a90d8', .8, [-5, 10, 6]], cam: { p: [0, 2.3, 7.5], l: [0, 1.2, 0], f: 42 }, cast: [['aman', -2.7, 0, 3, .6, 'scared'], ['bholu', 2.7, 0, 1.0, -1.2, 'grim']] }; };
// =============== 7. TEHKHANA INSIDE ===============
L.tehkhana_inside = () => { const g = new THREE.Group(), st = M(brickC('#4a4a46', '#161614', 6), 3, 2);
  floor(g, 12, 12, M(canv(256, 256, (c, w, h) => { c.fillStyle = '#2a2824'; c.fillRect(0, 0, w, h); for (let i = 0; i < 260; i++) { c.strokeStyle = `rgba(${120 + R() * 60},${100 + R() * 40},60,.45)`; c.lineWidth = 2; c.beginPath(); const x = R() * w, y = R() * h; c.moveTo(x, y); c.lineTo(x + 10 + R() * 14, y + (R() - .5) * 8); c.stroke(); } }), 3, 3));
  wall(g, 11, 4.2, .6, st, 0, 0, -5); wall(g, .6, 4.2, 10, st, -5.5, 0, 0); wall(g, .6, 4.2, 10, st, 5.5, 0, 0); const cl = new THREE.Mesh(new THREE.PlaneGeometry(11, 10), toon('#1a1816')); cl.rotation.x = Math.PI / 2; cl.position.y = 4.2; g.add(cl);
  for (let k = 0; k < 7; k++) for (let j = 0; j < 4; j++) { const m = new THREE.Mesh(new THREE.CylinderGeometry(.01, .01, .7, 3), new THREE.MeshBasicMaterial({ color: '#0c0c0c' })); m.position.set(-5.17, 1.4 + j * .08, -3 + k * .5 + j * .05); m.rotation.x = .2 * (j - 1.5); g.add(m); } // 7 scratch groups on the inside of the old door wall
  part(g, rb(.4, .4, .16, .04), toon('#3a3a42'), 3, 1.8, -4.65, { px: 2 }); part(g, new THREE.TorusGeometry(.14, .04, 8, 16), toon('#3a3a42'), 3, 1.5, -4.55, { px: 2 });
  for (let i = 0; i < 9; i++) { const t = new THREE.Mesh(new THREE.TorusGeometry(.06, .02, 6, 12), toon('#3a3a44')); t.scale.set(1, 1.5, 1); t.position.set(3 - i * .1, 1.3 - i * .14, -4.5 + i * .06); t.rotation.y = i % 2 ? Math.PI / 2 : 0; g.add(t); }
  part(g, rb(1.5, .6, .9, .05), M(woodC('#2f1f14'), 1, 1), -3.4, .3, -3.6, { px: 2 }); part(g, rb(.9, .3, .6, .04), toon('#6a2a2a'), -3.4, .75, -3.6, { px: 1.8 }); // old trunk + saree bundle
  for (let i = 0; i < 40; i++) part(g, new THREE.CylinderGeometry(.01, .01, .6 + R() * .8, 3), toon('#b8a060'), (R() - .5) * 6, .12, -3 + R() * 6, { rot: [0, R() * 3, 1.4], ink: false });
  for (let i = 0; i < 6; i++) part(g, new THREE.CylinderGeometry(.004, .004, 1.2 + R(), 3), toon('#d8d8d8'), -4.6 + R() * 1.2, 3.6, -4.5 + R() * .4, { ink: false });
  const sh = new THREE.Mesh(new THREE.ConeGeometry(.4, 4.2, 18, 1, true), new THREE.MeshBasicMaterial({ color: '#7a8cb8', transparent: true, opacity: .1, side: THREE.DoubleSide, depthWrite: false })); sh.position.set(0, 2.1, 1); g.add(sh); const pl = new THREE.SpotLight('#9ab0e8', 6, 14, .35, .6, 1.2); pl.position.set(0, 4.1, 1); pl.target.position.set(0, 0, 1); g.add(pl); g.add(pl.target);
  const ex = new THREE.PointLight('#c82018', 1.2, 7, 1.5); ex.position.set(3, 1.4, -3.6); g.add(ex); mist(g, 0, 0, 8, 8, .25, 6, .1);
  return { g, sky: '#010103', fog: ['#030306', 4, 16], amb: ['#34406a', 1.5], sun: ['#4a5ea8', .2, [0, 5, 3]], cam: { p: [0, 1.7, 7.2], l: [0, 1.0, -1.8], f: 46 }, cast: [['skeleton', 0, 0, 1.0, 0, 'neutral']] }; };
// =============== 8. CAR / HIGHWAY ===============
L.car_highway = () => { const g = new THREE.Group(); stars(g, 300, 70);
  floor(g, 80, 200, toon('#1a1a22'), 0); const rd = new THREE.Mesh(new THREE.PlaneGeometry(9, 200), toon('#26262e')); rd.rotation.x = -Math.PI / 2; rd.position.set(0, .01, -60); g.add(rd);
  for (let i = 0; i < 40; i++) { const l = new THREE.Mesh(new THREE.PlaneGeometry(.2, 2), new THREE.MeshBasicMaterial({ color: '#e8e0b0' })); l.rotation.x = -Math.PI / 2; l.position.set(0, .02, 4 - i * 5); g.add(l); const rf = new THREE.Mesh(new THREE.BoxGeometry(.15, .3, .15), new THREE.MeshBasicMaterial({ color: i % 2 ? '#ff4a3a' : '#f4f4e8' })); rf.position.set(4.6, .15, 4 - i * 5); g.add(rf); const rf2 = rf.clone(); rf2.position.x = -4.6; g.add(rf2); }
  for (let i = 0; i < 7; i++) part(g, new THREE.ConeGeometry(14 + R() * 10, 12 + R() * 10, 5), toon('#101a34'), -60 + i * 20, 3, -90, { ink: false });
  // dashboard + wheel + seat backs
  const car = new THREE.Group(); g.add(car); const dk = toon('#14141a'); part(car, rb(3.6, .6, 1.1, .2), dk, 0, 1.0, -.2, { px: 2.8 }); part(car, rb(3.6, .14, .5, .05), toon('#2a2a34'), 0, 1.68, -.9, { px: 2 }); part(car, rb(.35, .6, .5, .1), toon('#34343e'), 0, 1.0, .5, { px: 2 }); part(car, rb(3.4, .5, .5, .1), dk, 0, 1.3, -.5, { rot: [-.3, 0, 0], px: 2.4 }); part(car, new THREE.TorusGeometry(.38, .05, 10, 28), toon('#0c0c10'), -.7, 1.45, .25, { rot: [-.5, 0, 0], px: 2.2 }); part(car, cylG(.05, .06, .5, 8), dk, -.7, 1.2, 0, { rot: [-.5, 0, 0], px: 1.6 });
  for (const [x, c] of [[-.7, '#3a3a46'], [.7, '#3a3a46']]) { part(car, rb(.9, 1.4, .3, .15), toon(c), x, 1.2, .2, { px: 2.4 }); part(car, rb(.5, .35, .25, .1), toon(c), x, 2.0, .25, { px: 2 }); }
  for (const s of [-1, 1]) { part(car, rb(.12, 2.4, .14, .02), dk, s * 1.8, 1.9, -.4, { rot: [-.25, 0, 0], px: 1.8 }); } 
  for (const [x, y] of [[-.9, 1.6], [.9, 1.6]]) { const g2 = new THREE.Mesh(new THREE.CircleGeometry(.1, 12), new THREE.MeshBasicMaterial({ color: '#7ad8a0' })); g2.position.set(x, 1.35, -.45); g2.rotation.x = -.3; car.add(g2); }
  const hl = new THREE.SpotLight('#fff4d0', 18, 60, .4, .5, 1); hl.position.set(0, 1, -2); hl.target.position.set(0, 0, -30); g.add(hl); g.add(hl.target);
  const fl2 = new THREE.PointLight('#8fa8ff', 4, 12); fl2.position.set(0, 2.6, 3.5); g.add(fl2); const dl = new THREE.PointLight('#40d890', .6, 3); dl.position.set(0, 1.4, -.3); g.add(dl); mist(g, 0, -20, 10, 30, .3, 6, .08);
  return { g, sky: '#02030a', fog: ['#05070f', 25, 110], amb: ['#6a7ab8', 2.4], sun: ['#9ab0f0', 1.4, [0, 6, 6]], cam: { p: [0, 2.0, 5.4], l: [0, 1.9, -8], f: 40 }, cast: [['aman', -.75, .35, 1.2, 0, 'neutral'], ['rohit', .75, .35, 1.2, 0, 'scared']] }; };
export const BG = L; export const BGNAMES = Object.keys(L);
