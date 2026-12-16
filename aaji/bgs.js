import * as THREE from 'three';
import { toon, part, B, bx } from './lib.js';
import { PROPS } from './props.js';
const W1 = '#8a5a33', W2 = '#6b4226';
function plank(g, w, d, y, col1 = '#9a6a3a', col2 = '#8a5a33', n = 10) { for (let i = 0; i < n; i++) bx(g, w / n - .01, .08, d, i % 2 ? col1 : col2, -w / 2 + (i + .5) * w / n, y - .04, 0, { r: .01, px: 1.8 }); }
function wall(g, w, h, x, y, z, col, ry = 0) { const m = bx(g, w, h, .2, col, x, y, z, { r: .02, px: 2 }); m.rotation.y = ry; return m; }
function window_(g, x, y, z, w = 1.3, h = 1.6, sky = '#ffe7a8', ry = 0) { const G = new THREE.Group(); G.position.set(x, y, z); G.rotation.y = ry; g.add(G); bx(G, w, h, .08, sky, 0, 0, .0, { ink: false, mat: new THREE.MeshBasicMaterial({ color: sky }) }); const f = '#5a3a20'; for (const s of [-1, 1]) { bx(G, .1, h + .1, .14, f, s * (w / 2 + .03), 0, 0, { r: .01 }); bx(G, w + .22, .1, .14, f, 0, s * (h / 2 + .03), 0, { r: .01 }); } bx(G, .06, h, .1, f, 0, 0, 0, { r: .01 }); bx(G, w, .06, .1, f, 0, 0, 0, { r: .01 }); return G; }
function beam(g, x, y, z, rx, rz, len = 5, w = 1.1) { const m = new THREE.Mesh(new THREE.BoxGeometry(w, len, .9), new THREE.MeshBasicMaterial({ color: '#ffe9a8', transparent: true, opacity: .2, depthWrite: false, blending: THREE.AdditiveBlending })); m.position.set(x, y, z); m.rotation.set(rx, 0, rz); g.add(m); return m; }
function motes(g, cx, cy, cz, n = 30, sp = 1.1) { for (let i = 0; i < n; i++) { const r = (k) => Math.sin(i * 12.9898 * k) * 43758.5453 % 1; const m = new THREE.Mesh(new THREE.BoxGeometry(.03, .03, .03), new THREE.MeshBasicMaterial({ color: '#fff3c8', transparent: true, opacity: .8 })); m.position.set(cx + r(1) * sp, cy + r(2) * sp * .9, cz + r(3) * sp * .6); m.userData.mote = i; g.add(m); } }
function put(g, name, x, y, z, ry = 0, s = 1) { const p = PROPS[name](); p.position.set(x, y, z); p.rotation.y = ry; p.scale.setScalar(s); g.add(p); return p; }
function sacks(g, x, z) { put(g, 'sack', x, 0, z, .3); put(g, 'sack', x + .35, 0, z + .15, -.2); put(g, 'sack', x + .15, .46, z + .05, .1); }
function cobwebTop(g, x, y, z) { for (let i = 0; i < 5; i++) bx(g, .012, .012, .5 - i * .06, '#eceae2', x, y - i * .06, z + .22, { ink: false, r: 0, rot: [0, 0, -.4 + i * .18] }); }
export const BG = {};
// 1 — OLD ROOM, CHEST CORNER (hook)
BG.old_room_chest = () => { const g = new THREE.Group(); g.userData = { bg: '#2b1c14', amb: .55, sun: '#ffd9a0', sunI: 2.4, warm: 1, cam: { p: [1.4, 1.6, 4.6], l: [-.4, .8, -.6], f: 38 } };
  const fl = new THREE.Group(); g.add(fl); fl.position.z = 0; plank(fl, 8, 6, 0, '#7a4e2a', '#6b4224', 14);
  wall(g, 8, 4, 0, 2, -3, '#c8a878'); wall(g, 6, 4, -4, 2, 0, '#b89868', Math.PI / 2); for (let i = 0; i < 6; i++) bx(g, 8, .05, .22, '#a98a5c', 0, .4 + i * .65, -2.88, { ink: false, r: 0 });
  bx(g, 8, .22, .3, '#5a3a20', 0, 3.9, -2.9, { r: .02 }); window_(g, -2.6, 2.3, -2.88, 1.4, 1.7, '#fff0c0');
  for (const x of [-3.3, -1.9]) bx(g, .12, .12, .12, '#5a3a20', x, 2.3, -2.82, { ink: false });
  beam(g, -1.6, 1.4, -1.6, 1.15, .02, 4.6, 1.2); motes(g, -1.4, 1.5, -1.2, 40, 1.5);
  put(g, 'chest_dusty', -.6, 0, -1.3, .1, 1.35); cobwebTop(g, -1.9, 1.1, -2.2); put(g, 'chhipkali', 0.1, .9, -2.8, 0, 1.0).rotation.set(0, 0, 0);
  sacks(g, 2.4, -2.3); put(g, 'sack', -3.3, 0, -2.2, .3); put(g, 'sack', -3.3, 0, -1.7, .2, .8);
  const stool = new THREE.Group(); bx(stool, .5, .06, .5, W2, 0, .45, 0); for (const x of [-.2, .2]) for (const z of [-.2, .2]) bx(stool, .06, .45, .06, W2, x, .22, z); stool.position.set(2.2, 0, 0); g.add(stool); put(g, 'lamp', 2.2, .48, 0, 0, .9);
  for (let i = 0; i < 4; i++) bx(g, .1, .1 + (i % 2) * .2, .1, '#c4202c', 2.9 + i * .12, 3.2 - (i % 2) * .1, -2.8, { ink: false, r: .04 }); bx(g, .02, .5, .02, '#6b4a2a', 3.1, 3.45, -2.8, { ink: false });
  return g; };
// 2 — OLD ROOM, WINDOW SIDE (sit-down + field view)
BG.old_room_window = () => { const g = new THREE.Group(); g.userData = { bg: '#2b1c14', amb: .6, sun: '#ffd9a0', sunI: 2.0, cam: { p: [.4, 1.5, 4.8], l: [0, 1.2, -2], f: 38 } };
  plank(g, 8, 6, 0, '#7a4e2a', '#6b4224', 14); wall(g, 8, 4, 0, 2, -3, '#c8a878'); wall(g, 6, 4, -4, 2, 0, '#b89868', Math.PI / 2);
  const w = window_(g, 0, 2.1, -2.88, 2.2, 1.8, '#bfe4f4'); // sky+field outside
  const out = new THREE.Group(); out.position.set(0, 0, -3.4); g.add(out); bx(out, 14, .6, 6, '#7dae48', 0, 1.0, -2, { ink: false, r: 0, ex: {} }); bx(out, 14, 3, .2, '#bfe4f4', 0, 3, -4.9, { ink: false, mat: new THREE.MeshBasicMaterial({ color: '#cfe9f4' }) });
  for (let i = 0; i < 24; i++) { const gx = ((i * 83) % 100) / 100 * 4 - 2, gz = ((i * 57) % 100) / 100 * 2.6 - 1.4; bx(out, .1, .5 + (i % 4) * .15, .1, i % 3 ? '#5f9a35' : '#8ab84a', gx * 1.1, 1.5, gz, { ink: false, r: .03 }); }
  bx(out, 1.6, 1.0, .8, '#e8d8b0', 2.4, 1.6, -2.4, { r: .03 }); bx(out, 1.8, .3, 1, '#b6592b', 2.4, 2.25, -2.4, { r: .04 }); bx(out, .6, 2, .3, '#7a4a2a', -2.4, 1.8, -2.2, { r: .05 }); bx(out, 1.4, 1.2, 1.2, '#4f8a3a', -2.4, 3.1, -2.2, { r: .2 });
  beam(g, 0, 1.3, -1.2, .9, 0, 4.2, 1.8); motes(g, 0, 1.6, -1, 24, 1.8);
  const rug = bx(g, 3.0, .04, 2.0, '#c4602a', 0, .02, 0, { r: .01 }); bx(g, 2.6, .045, 1.6, '#f2e4c8', 0, .025, 0, { ink: false, r: 0 }); bx(g, 2.2, .05, 1.2, '#3e8c5c', 0, .03, 0, { ink: false, r: 0 });
  put(g, 'tea_tray', 1.8, .0, .6, 0, 1.0); put(g, 'chest_clean', -3.0, 0, -1.8, .4, .9);
  return g; };
// 3 — FLASHBACK KITCHEN
BG.flashback_kitchen = () => { const g = new THREE.Group(); g.userData = { bg: '#3a2210', amb: .75, sun: '#ffc27a', sunI: 2.6, warm: 1, cam: { p: [0, 1.7, 5.2], l: [0, 1.0, -1.5], f: 36 } };
  for (let i = 0; i < 10; i++) bx(g, .8, .06, 6, i % 2 ? '#a77c4e' : '#9a6e42', -3.6 + i * .8, -.03, 0, { r: .01 }); wall(g, 8, 4, 0, 2, -3, '#d9b078'); wall(g, 6, 4, -4, 2, 0, '#c9a068', Math.PI / 2);
  const st = new THREE.Group(); st.position.set(-1.4, 0, -1.8); g.add(st); bx(st, 1.6, .7, 1.1, '#8a5a3a', 0, .35, 0, { r: .05 }); bx(st, 1.3, .08, .8, '#3a2a1c', 0, .72, 0, { r: .02 }); bx(st, .7, .55, .7, '#2a2a30', 0, 1.0, 0, { r: .08 }); bx(st, .78, .08, .78, '#4a4a52', 0, 1.3, 0, { r: .03 }); bx(st, .55, .04, .55, '#d9402a', 0, 1.26, 0, { ink: false }); for (let i = 0; i < 3; i++) bx(st, .09, .09, .09, '#ffe3a0', -.1 + i * .1, 1.4 + i * .06, 0, { ink: false, ex: { transparent: true, opacity: .6 } }); bx(st, .6, .22, .2, '#ff9a2a', 0, .6, .56, { ink: false, mat: new THREE.MeshBasicMaterial({ color: '#ffb040' }) });
  const w = window_(g, 1.8, 2.0, -2.88, 1.8, 1.4, '#ffe7b0'); bx(g, 2.0, .08, .4, W2, 1.8, 1.2, -2.7, { r: .02 }); for (let i = 0; i < 4; i++) put(g, 'jar', 1.0 + i * .42, 1.24, -2.7, 0, 1.0);
  bx(g, 1.5, .06, .4, W2, -2.8, 2.4, -2.8, { r: .02 }); for (let i = 0; i < 4; i++) bx(g, .2, .25, .2, ['#c4602a', '#b6592b'][i % 2], -3.3 + i * .32, 2.58, -2.78, { r: .05 }); for (let i = 0; i < 5; i++) bx(g, .08, .22, .08, '#c4202c', 0.2 + i * .15, 3.1, -2.8, { r: .035 }); bx(g, 1.0, .02, .02, '#6b4a2a', .5, 3.28, -2.8, { ink: false });
  put(g, 'achaar_pot', 1.1, 0, -1.5, 0, 1.2); put(g, 'sack', -3.2, 0, -2.2, .2); beam(g, 1.8, 1.8, -1.2, 1.0, .1, 4, 1.2); return g; };
// 4 — FARM FIELD (sowing)
BG.farm_field = () => { const g = new THREE.Group(); g.userData = { bg: '#9fd6f0', amb: .95, sun: '#fff1c8', sunI: 2.4, outdoor: 1, cam: { p: [0, 2.2, 6.2], l: [0, .8, -2], f: 38 } };
  bx(g, 24, .3, 18, '#7dae48', 0, -.15, -4, { ink: false, r: 0 }); bx(g, 8, .06, 6, '#7a4a2a', 0, .02, -1, { ink: false, r: .02 }); for (let i = 0; i < 6; i++) bx(g, 7.6, .14, .5, '#6b4226', 0, .1, -3.4 + i * .85, { r: .06, ink: false });
  for (let i = 0; i < 4; i++) bx(g, .2, .2, .2, '#7ab648', -2.5 + i * 1.6, .25, -2.5 + (i % 2) * .85, { r: .06 });
  for (let i = 0; i < 7; i++) put(g, 'sunflower', -5.5 + i * 1.7, 0, -7.5 + (i % 2) * .8, 0, 1.6); for (let i = 0; i < 9; i++) bx(g, .15, .9 + (i % 3) * .3, .15, '#5f9a35', -5 + i * 1.2, .55, -6.2, { r: .05, ink: false });
  const fence = (x, z) => { bx(g, .12, .8, .12, W2, x, .4, z, { r: .02 }); }; for (let i = 0; i < 9; i++) fence(-6 + i * 1.5, 2.6); bx(g, 12, .08, .08, W1, 0, .62, 2.6, { r: .01 }); bx(g, 12, .08, .08, W1, 0, .3, 2.6, { r: .01 });
  bx(g, 3.4, 1.6, 2.4, '#e8d8b0', -6.5, .8, -8.5, { r: .06 }); bx(g, 3.8, .5, 2.8, '#b6592b', -6.5, 1.85, -8.5, { r: .08 }); bx(g, 4, 1.8, 2.4, '#7dae48', 6, .9, -10, { r: .5, ink: false }); bx(g, 1.6, 3, 1.6, '#7a4a2a', 6, 1.5, -10, { r: .1 }); bx(g, 3.2, 2.6, 3.2, '#4f8a3a', 6, 3.8, -10, { r: .4 });
  const sun = new THREE.Mesh(new THREE.BoxGeometry(1.4, 1.4, .2), new THREE.MeshBasicMaterial({ color: '#fff0a0' })); sun.position.set(-4, 7, -12); sun.rotation.z = Math.PI / 4; g.add(sun); for (let i = 0; i < 5; i++) bx(g, 2 + (i % 2), .6, .5, '#ffffff', -6 + i * 3.2, 6 + (i % 3) * .8, -13, { ink: false, r: .15 }); put(g, 'sapling', 1.3, .1, 1.0, 0, 1.2); put(g, 'watering_can', -1.2, .1, 1.2, .4, 1.1); return g; };
// 5 — FARM STATIONS (gameplay)
BG.farm_stations = () => { const g = new THREE.Group(); g.userData = { bg: '#9fd6f0', amb: 1.0, sun: '#fff1c8', sunI: 2.4, outdoor: 1, cam: { p: [0, 3.0, 9.5], l: [0, 1.0, -1], f: 40 } };
  bx(g, 30, .3, 14, '#7dae48', 0, -.15, -2, { ink: false, r: 0 }); bx(g, 18, .06, 3.6, '#c9a063', 0, .02, 0, { ink: false, r: .03 }); for (let i = 0; i < 20; i++) bx(g, .6, .05, .6, '#b88a4c', -9 + i * .95, .06, -1.3, { ink: false, r: .02 });
  put(g, 'sapling', -6.6, .1, 0, 0, 1.2); put(g, 'watering_can', -5.6, .1, .5, .5, 1.1); bx(g, 2.4, .12, 2.0, '#6b4226', -6.2, .06, -1.0, { r: .04, ink: false });
  put(g, 'kolhu', -3.2, 0, 0, .4, 1.5); put(g, 'ghani', -.2, 0, 0, -.2, 1.3); put(g, 'sunflower', 1.5, 0, -1.2, 0, 1.4); put(g, 'sunflower', 1.9, 0, -1.7, 0, 1.4); put(g, 'chilli_mat', 2.9, .02, .0, .1, 1.5); put(g, 'achaar_pot', 5.0, 0, -.2, 0, 1.4); put(g, 'achaar_pot', 5.9, 0, .5, .2, 1.2); put(g, 'jar', 6.6, 0, -.6, 0, 1.3); put(g, 'jar', 7.0, 0, -.2, .1, 1.3);
  put(g, 'counter', 8.2, 0, 1.2, -.3, 1.2); put(g, 'tractor', -8.2, 0, 1.6, .4, 1.5);
  for (let i = 0; i < 6; i++) put(g, 'sunflower', -9 + i * 3.4, 0, -6, 0, 1.6); bx(g, 18, 3, .3, '#5f9a35', 0, 1.5, -8, { ink: false, r: .1 }); bx(g, 3.4, 1.6, 2.4, '#e8d8b0', -9, .8, -6, { r: .06 }); bx(g, 3.8, .5, 2.8, '#b6592b', -9, 1.85, -6, { r: .08 });
  for (let i = 0; i < 5; i++) bx(g, 2 + (i % 2), .6, .5, '#ffffff', -10 + i * 4.8, 7.5 + (i % 3) * .5, -14, { ink: false, r: .15 }); return g; };
// 6 — GOLDEN HOUR FARM + LITTLE SHOP (end)
BG.golden_shop = () => { const g = new THREE.Group(); g.userData = { bg: '#f6c27a', amb: .8, sun: '#ffb860', sunI: 2.6, warm: 1, outdoor: 1, cam: { p: [0, 1.9, 6.0], l: [0, 1.4, -1.5], f: 38 } };
  bx(g, 26, .3, 16, '#8bb84a', 0, -.15, -3, { ink: false, r: 0 }); bx(g, 5, .06, 4, '#c9a063', 0, .02, 0, { ink: false, r: .03 });
  const sh = new THREE.Group(); sh.position.set(0, 0, -2.6); g.add(sh); bx(sh, 4.2, .16, 2.4, W2, 0, .08, 0, { r: .03 }); bx(sh, 4, 2.4, .2, '#e8d8b0', 0, 1.4, -1.1, { r: .03 }); for (const x of [-1.95, 1.95]) bx(sh, .2, 2.4, 2.2, '#e8d8b0', x, 1.4, 0, { r: .03 }); bx(sh, 4.6, .4, 2.8, '#b6592b', 0, 2.75, 0, { r: .06 }); for (let i = 0; i < 8; i++) bx(sh, .5, .16, 1.3, i % 2 ? '#fff4d6' : '#d9402a', -2 + i * .57, 2.5, 1.3, { r: .03, ink: false });
  bx(sh, 3.4, .5, .12, '#3a2418', 0, 3.3, 1.2, { r: .03 }); bx(sh, 3.1, .34, .06, '#f6d36a', 0, 3.3, 1.27, { ink: false, r: .01 }); const cn = put(sh, 'counter', 0, 0, .7, 0, 1.4); for (let i = 0; i < 5; i++) put(sh, 'jar', -1.1 + i * .55, 1.0, .72, 0, 1.0); for (let i = 0; i < 4; i++) put(sh, 'jar', -1.0 + i * .6, 1.55, -.9, 0, 1.0); bx(sh, 3.4, .06, .5, W2, 0, 1.5, -.95, { r: .02 }); const fr = put(sh, 'frame', 1.3, 1.5, -.98, 0, 1.2);
  for (let i = 0; i < 5; i++) put(g, 'sunflower', -9 + i * 1.7, 0, -5.0, 0, 1.5); for (let i = 0; i < 4; i++) put(g, 'sunflower', 4.2 + i * 1.5, 0, -4.4 + (i % 2) * .7, 0, 1.5); put(g, 'tractor', -5.2, 0, -1.8, .5, 1.3); bx(g, 3.6, 3.4, 3.6, '#4f8a3a', 8, 3.4, -9, { r: .4 }); bx(g, 1.6, 3, 1.6, '#7a4a2a', 8, 1.5, -9, { r: .1 });
  const sun = new THREE.Mesh(new THREE.BoxGeometry(2.2, 2.2, .2), new THREE.MeshBasicMaterial({ color: '#fff0b0' })); sun.position.set(-3, 5.4, -12); sun.rotation.z = Math.PI / 4; g.add(sun); for (let i = 0; i < 5; i++) bx(g, 2.6, .7, .5, '#ffe3b0', -9 + i * 4.4, 6 + (i % 3) * .5, -13, { ink: false, r: .15 }); return g; };
