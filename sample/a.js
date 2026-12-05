// SAMPLE A: short look. 2D character cards inside a painted 3D toon world, ink outlines (inverted hull), real lights/shadows,
// depth of field + grade post pass, moving camera. 1080x1920.
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';

const W = +(new URLSearchParams(location.search).get('w') || 1080), H = +(new URLSearchParams(location.search).get('h') || 1920);
const { SPECS, draw, geometry, armPts } = CHARS; const { state, clamp, sstep } = CHOREO;
const INKC = new THREE.Color('#1a1330');
const renderer = new THREE.WebGLRenderer({ antialias: false, preserveDrawingBuffer: true });
renderer.setSize(W, H, false); renderer.setPixelRatio(1); document.body.appendChild(renderer.domElement);
renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap; renderer.toneMapping = THREE.NoToneMapping;
const scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(58, W / H, 0.1, 40);
let seed = 11; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
const mkc = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; };
function tex(c, rep) { const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; if (rep) { t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(...rep); } return t; }

// ---------- toon material ----------
const grad = new THREE.DataTexture(new Uint8Array([70, 70, 70, 255, 150, 150, 150, 255, 215, 215, 215, 255, 255, 255, 255, 255]), 4, 1, THREE.RGBAFormat);
grad.minFilter = grad.magFilter = THREE.NearestFilter; grad.needsUpdate = true;
const toon = (color, extra) => new THREE.MeshToonMaterial(Object.assign({ color, gradientMap: grad }, extra || {}));
const inkMat = new THREE.ShaderMaterial({
  side: THREE.BackSide, uniforms: { uPx: { value: 3.2 }, uRes: { value: new THREE.Vector2(W, H) }, uCol: { value: INKC } },
  vertexShader: `uniform float uPx; uniform vec2 uRes; void main(){ vec4 p=projectionMatrix*modelViewMatrix*vec4(position,1.); vec3 n=normalize(normalMatrix*normal);
    vec2 o=normalize((projectionMatrix*vec4(n,0.)).xy+1e-5); p.xy+=o*uPx*2./uRes*p.w; gl_Position=p; }`,
  fragmentShader: `uniform vec3 uCol; void main(){ gl_FragColor=vec4(uCol,1.); }`,
});
function ink(m, px) { if (px) { const mm = inkMat.clone(); mm.uniforms = { uPx: { value: px }, uRes: inkMat.uniforms.uRes, uCol: inkMat.uniforms.uCol }; const o = new THREE.Mesh(m.geometry, mm); m.add(o); } else { const o = new THREE.Mesh(m.geometry, inkMat); m.add(o); } return m; }
function add(geo, mat, x, y, z, opt = {}) { const m = new THREE.Mesh(geo, mat); m.position.set(x, y, z); m.castShadow = opt.cast !== false; m.receiveShadow = opt.recv !== false; if (opt.ink !== false) ink(m, opt.px); if (opt.rot) m.rotation.set(...opt.rot); scene.add(m); return m; }
const box = (w, h, d, r = 0.02) => new RoundedBoxGeometry(w, h, d, 3, Math.min(r, w / 2.1, h / 2.1, d / 2.1));

// ---------- painted textures ----------
function floorTex() {
  const c = mkc(2048, 2048), g = c.getContext('2d'); const rows = 22, rh = 2048 / rows;
  for (let r = 0; r < rows; r++) { let x = -rnd() * 400; while (x < 2048) { const pw = 380 + rnd() * 380, t = rnd() - .5;
    g.fillStyle = `rgb(${200 + t * 40},${146 + t * 36},${88 + t * 30})`; g.fillRect(x, r * rh, pw, rh);
    g.globalAlpha = .16; for (let k = 0; k < 6; k++) { g.fillStyle = rnd() < .5 ? '#5a3010' : '#ffe6bf'; g.fillRect(x + rnd() * pw, r * rh + rnd() * rh, 60 + rnd() * pw * .6, 1.5 + rnd() * 2.5); } g.globalAlpha = 1;
    g.fillStyle = 'rgba(55,25,8,.65)'; g.fillRect(x, r * rh, 3, rh); x += pw; }
    g.fillStyle = 'rgba(55,25,8,.6)'; g.fillRect(0, r * rh, 2048, 3); g.fillStyle = 'rgba(255,230,190,.14)'; g.fillRect(0, r * rh + 3, 2048, 3); }
  return tex(c, [1, 1]);
}
function wallTex() {
  const c = mkc(1024, 1024), g = c.getContext('2d'); g.fillStyle = '#7fabb6'; g.fillRect(0, 0, 1024, 1024);
  g.globalAlpha = .08; g.fillStyle = '#0b2530'; for (let x = 0; x < 1024; x += 64) g.fillRect(x, 0, 4, 1024);
  g.fillStyle = '#fff'; for (let x = 32; x < 1024; x += 64) for (let y = 40; y < 1024; y += 80) { const oy = ((x / 64) % 2) * 40; g.beginPath(); g.moveTo(x, y + oy - 16); g.lineTo(x + 11, y + oy); g.lineTo(x, y + oy + 16); g.lineTo(x - 11, y + oy); g.closePath(); g.fill(); }
  g.globalAlpha = 1; for (let i = 0; i < 6000; i++) { g.fillStyle = `rgba(${rnd() < .5 ? '255,255,255' : '10,30,40'},${.025 + rnd() * .03})`; g.fillRect(rnd() * 1024, rnd() * 1024, 2 + rnd() * 5, 1 + rnd() * 3); }
  return tex(c, [3, 1.4]);
}
function rugTex() {
  const c = mkc(1536, 1100), g = c.getContext('2d'); g.fillStyle = '#9d3646'; g.fillRect(0, 0, 1536, 1100);
  for (const [i, col, w] of [[30, '#f0dfb8', 22], [78, '#27506b', 18], [122, '#d9a441', 10]]) { g.strokeStyle = col; g.lineWidth = w; g.strokeRect(i, i, 1536 - 2 * i, 1100 - 2 * i); }
  for (let i = 0; i < 9; i++) for (let j = 0; j < 6; j++) { const x = 220 + i * 137, y = 230 + j * 150 + (i % 2) * 40, s = 44; g.beginPath(); g.moveTo(x, y - s); g.lineTo(x + s * .8, y); g.lineTo(x, y + s); g.lineTo(x - s * .8, y); g.closePath(); g.fillStyle = (i + j) % 2 ? '#f0dfb8' : '#d9a441'; g.fill(); g.strokeStyle = '#1a1330'; g.lineWidth = 4; g.stroke(); }
  for (let i = 0; i < 6000; i++) { g.fillStyle = `rgba(255,255,255,${.02 + rnd() * .04})`; g.fillRect(rnd() * 1536, rnd() * 1100, 3, 2); }
  return tex(c);
}
function skyTex() {
  const c = mkc(512, 640), g = c.getContext('2d'); let gr = g.createLinearGradient(0, 0, 0, 640);
  [[0, '#4f4a9a'], [.35, '#b2639a'], [.62, '#ef8a72'], [.85, '#ffc27d'], [1, '#ffe2a8']].forEach(([o, col]) => gr.addColorStop(o, col)); g.fillStyle = gr; g.fillRect(0, 0, 512, 640);
  const rg = g.createRadialGradient(330, 470, 4, 330, 470, 180); rg.addColorStop(0, '#fff6d0'); rg.addColorStop(.3, 'rgba(255,230,160,.7)'); rg.addColorStop(1, 'rgba(255,200,120,0)'); g.fillStyle = rg; g.fillRect(0, 0, 512, 640);
  g.fillStyle = '#fff3c2'; g.beginPath(); g.arc(330, 470, 36, 0, 6.3); g.fill();
  for (let L = 0; L < 2; L++) { let x = -10; g.fillStyle = L ? '#3a2a5c' : '#5b3f70'; while (x < 512) { const bw = 36 + rnd() * 50, bh = (L ? 110 : 80) + rnd() * 170; g.fillRect(x, 640 - bh - (L ? 0 : 50), bw, bh + 50); if (L) for (let k = 0; k < 7; k++) if (rnd() < .5) { g.fillStyle = '#ffd36a'; g.fillRect(x + 5 + rnd() * (bw - 14), 640 - bh + 10 + rnd() * (bh - 24), 6, 8); g.fillStyle = '#3a2a5c'; } x += bw + 3; } }
  return tex(c);
}
function paintTex(fn, w = 512, h = 400) { const c = mkc(w, h), g = c.getContext('2d'); fn(g, w, h); return tex(c); }
function shaftTex() { const c = mkc(64, 256), g = c.getContext('2d'); const gr = g.createLinearGradient(0, 0, 0, 256); gr.addColorStop(0, 'rgba(255,200,130,.55)'); gr.addColorStop(1, 'rgba(255,180,110,0)'); g.fillStyle = gr; g.fillRect(0, 0, 64, 256); const hm = g.createLinearGradient(0, 0, 64, 0); hm.addColorStop(0, 'rgba(0,0,0,1)'); hm.addColorStop(.5, 'rgba(0,0,0,0)'); hm.addColorStop(1, 'rgba(0,0,0,1)'); g.globalCompositeOperation = 'destination-out'; g.fillStyle = hm; g.fillRect(0, 0, 64, 256); return new THREE.CanvasTexture(c); }
function blobTex() { const c = mkc(128, 128), g = c.getContext('2d'); const rg = g.createRadialGradient(64, 64, 2, 64, 64, 62); rg.addColorStop(0, 'rgba(10,5,30,.62)'); rg.addColorStop(1, 'rgba(10,5,30,0)'); g.fillStyle = rg; g.fillRect(0, 0, 128, 128); return new THREE.CanvasTexture(c); }

// ---------- room ----------
const RW = 3.7, BACK = -2.5, CEIL = 2.55;
const floor = new THREE.Mesh(new THREE.PlaneGeometry(2 * RW, 8), toon('#ffffff', { map: floorTex() })); floor.rotation.x = -Math.PI / 2; floor.position.set(0, 0, 1.5); floor.receiveShadow = true; scene.add(floor);
const wallMat = toon('#ffffff', { map: wallTex() });
const back = new THREE.Mesh(new THREE.PlaneGeometry(2 * RW, CEIL), wallMat); back.position.set(0, CEIL / 2, BACK); back.receiveShadow = true; scene.add(back);
for (const s of [-1, 1]) { const w = new THREE.Mesh(new THREE.PlaneGeometry(8, CEIL), wallMat); w.rotation.y = -s * Math.PI / 2; w.position.set(s * RW, CEIL / 2, 1.5); w.receiveShadow = true; scene.add(w); }
const ceil = new THREE.Mesh(new THREE.PlaneGeometry(2 * RW, 8), new THREE.MeshBasicMaterial({ color: '#5a4552' })); ceil.rotation.x = Math.PI / 2; ceil.position.set(0, CEIL, 1.5); scene.add(ceil);
// wainscot + rails + baseboards (real geometry so they get ink + light)
const cream = '#efe3ca', teal = '#4b7886';
add(box(2 * RW, 0.9, 0.06, 0.01), toon(teal), 0, 0.45, BACK + 0.03, { px: 2.2 });
for (let i = 0; i < 9; i++) add(box(0.62, 0.52, 0.02, 0.01), toon('#427180'), -3.2 + i * 0.8, 0.45, BACK + 0.07, { px: 1.6 });
add(box(2 * RW, 0.07, 0.09, 0.01), toon(cream), 0, 0.93, BACK + 0.05, { px: 2 }); add(box(2 * RW, 0.14, 0.08, 0.01), toon(cream), 0, 0.07, BACK + 0.05, { px: 2 });
add(box(2 * RW, 0.18, 0.12, 0.01), toon('#f3e9d5'), 0, CEIL - 0.09, BACK + 0.06, { px: 2 });
for (const s of [-1, 1]) { add(box(0.06, 0.9, 8, 0.01), toon(teal), s * (RW - 0.03), 0.45, 1.5, { px: 2 }); add(box(0.08, 0.14, 8, 0.01), toon(cream), s * (RW - 0.04), 0.07, 1.5, { px: 2 }); }
// window (back wall, left)
const WX = -2.45, WY = 1.45, WWd = 1.35, WH = 1.35;
add(box(WWd + 0.22, WH + 0.22, 0.08, 0.02), toon('#f2e9d6'), WX, WY, BACK + 0.04);
const glass = new THREE.Mesh(new THREE.PlaneGeometry(WWd, WH), new THREE.MeshBasicMaterial({ map: skyTex() })); glass.position.set(WX, WY, BACK + 0.085); scene.add(glass);
add(box(0.06, WH, 0.05, 0.01), toon('#f2e9d6'), WX, WY, BACK + 0.1, { px: 1.5 }); add(box(WWd, 0.06, 0.05, 0.01), toon('#f2e9d6'), WX, WY + 0.1, BACK + 0.1, { px: 1.5 });
add(box(WWd + 0.4, 0.07, 0.2, 0.01), toon('#e9dcc0'), WX, WY - WH / 2 - 0.1, BACK + 0.13);
for (const s of [-1, 1]) { const m = add(box(0.42, 1.75, 0.12, 0.05), toon('#a63d50'), WX + s * (WWd / 2 + 0.1), WY - 0.05, BACK + 0.14, { px: 2.4 });
  for (let k = -1; k <= 1; k++) add(box(0.03, 1.7, 0.02, 0.01), toon('#c95870'), WX + s * (WWd / 2 + 0.1) + k * 0.12, WY - 0.05, BACK + 0.21, { ink: false }); }
add(new THREE.CylinderGeometry(0.025, 0.025, 2.0, 10), toon('#d6aa3a'), WX, WY + WH / 2 + 0.28, BACK + 0.17, { rot: [0, 0, Math.PI / 2], px: 1.6 });
// pictures above sofa
function frame(x, y, w, h, fn, col) { add(box(w, h, 0.05, 0.01), toon(col), x, y, BACK + 0.03, { px: 2 }); const p = new THREE.Mesh(new THREE.PlaneGeometry(w - 0.1, h - 0.1), new THREE.MeshBasicMaterial({ map: paintTex(fn) })); p.position.set(x, y, BACK + 0.06); scene.add(p); }
frame(-1.3, 1.68, 0.95, 0.65, (g, w, h) => { let gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#8fd0e8'); gr.addColorStop(1, '#fbe4b5'); g.fillStyle = gr; g.fillRect(0, 0, w, h); g.fillStyle = '#6aa85a'; g.beginPath(); g.moveTo(0, h); g.quadraticCurveTo(w * .3, h * .4, w * .6, h * .7); g.quadraticCurveTo(w * .85, h * .5, w, h * .75); g.lineTo(w, h); g.fill(); g.fillStyle = '#ffd24a'; g.beginPath(); g.arc(w * .75, h * .28, 40, 0, 6.3); g.fill(); }, '#d1a24b');
frame(-0.5, 1.7, 0.42, 0.56, (g, w, h) => { g.fillStyle = '#f0d9c0'; g.fillRect(0, 0, w, h); g.fillStyle = '#3d5a80'; g.beginPath(); g.arc(w / 2, h * .42, 70, 0, 6.3); g.fill(); g.fillStyle = '#e07a5f'; g.fillRect(w / 2 - 90, h * .64, 180, h * .4); }, '#3a2a22');
frame(-2.05, 1.62, 0.24, 0.32, (g, w, h) => { g.fillStyle = '#fff1d6'; g.fillRect(0, 0, w, h); g.fillStyle = '#c8302f'; g.fillRect(40, 50, w - 80, h - 100); }, '#e7d7b4');
// clock
add(new THREE.CylinderGeometry(0.22, 0.22, 0.06, 28), toon('#fff7e6'), 0.55, 1.95, BACK + 0.06, { rot: [Math.PI / 2, 0, 0], px: 2.2 });
// sofa (seat top y=.41, front z=-1.3)
const SOFA_X = -1.3, SOFA_FZ = -1.3, SOFA_W = 2.7, sofaMat = toon('#dd8d2e'), sofaMat2 = toon('#f0a846'), sofaDark = toon('#c0721a');
add(box(SOFA_W, 0.3, 0.95, 0.05), sofaDark, SOFA_X, 0.17, SOFA_FZ - 0.475, { px: 3 });
for (let i = 0; i < 2; i++) add(box(1.08, 0.13, 0.84, 0.05), sofaMat2, SOFA_X - 0.55 + i * 1.1, 0.35, SOFA_FZ - 0.46, { px: 2.6 });
add(box(SOFA_W - 0.2, 0.82, 0.3, 0.1), sofaMat, SOFA_X, 0.72, SOFA_FZ - 0.84, { px: 3 });
for (let i = 0; i < 3; i++) add(box(0.78, 0.55, 0.2, 0.1), sofaMat2, SOFA_X - 0.84 + i * 0.84, 0.75, SOFA_FZ - 0.66, { px: 2.6 });
for (const s of [-1, 1]) add(box(0.34, 0.6, 1.0, 0.12), sofaMat, SOFA_X + s * (SOFA_W / 2 - 0.15), 0.4, SOFA_FZ - 0.46, { px: 3 });
// teddy
{ const tm = toon('#c4884e'); add(new THREE.SphereGeometry(0.15, 16, 12), tm, SOFA_X, 0.57, SOFA_FZ - 0.5, { px: 2 }); add(new THREE.SphereGeometry(0.12, 16, 12), tm, SOFA_X, 0.78, SOFA_FZ - 0.5, { px: 2 });
  for (const s of [-1, 1]) { add(new THREE.SphereGeometry(0.045, 10, 8), tm, SOFA_X + s * 0.09, 0.9, SOFA_FZ - 0.5, { px: 1.6 }); add(new THREE.SphereGeometry(0.035, 8, 8), new THREE.MeshBasicMaterial({ color: '#1a1330' }), SOFA_X + s * 0.045, 0.8, SOFA_FZ - 0.38, { ink: false }); }
  add(new THREE.SphereGeometry(0.05, 10, 8), toon('#e9c79a'), SOFA_X, 0.76, SOFA_FZ - 0.4, { px: 1.4 }); }
// coffee table
const TBX = -1.3, TBZ = -0.55;
add(box(1.2, 0.07, 0.6, 0.03), toon('#d0975e'), TBX, 0.43, TBZ, { px: 2.6 });
for (const sx of [-1, 1]) for (const sz of [-1, 1]) add(box(0.06, 0.4, 0.06, 0.015), toon('#6b4526'), TBX + sx * 0.54, 0.2, TBZ + sz * 0.24, { px: 2 });
add(box(1.0, 0.04, 0.4, 0.01), toon('#7b4f2c'), TBX, 0.17, TBZ, { px: 2 });
add(new THREE.CylinderGeometry(0.04, 0.055, 0.14, 14), toon('#4fb0c6'), TBX - 0.42, 0.53, TBZ + 0.12, { px: 2 });

for (let i = 0; i < 3; i++) add(box(0.3 - i * 0.02, 0.04, 0.2, 0.01), toon(['#2a6f97', '#d6483f', '#e8b53a'][i]), TBX + 0.28, 0.49 + i * 0.045, TBZ + 0.02, { px: 1.6 });
// rug
const rug = new THREE.Mesh(new THREE.PlaneGeometry(4.4, 3.2), toon('#ffffff', { map: rugTex() })); rug.rotation.x = -Math.PI / 2; rug.position.set(-0.4, 0.008, 0.1); rug.receiveShadow = true; scene.add(rug);
// bookshelf
{ const bx = 1.85, bw = 1.7, bh = 2.2, bz = BACK + 0.22; add(box(bw, bh, 0.42, 0.03), toon('#7b4f2c'), bx, bh / 2, bz, { px: 2.6 });
  const rows = 5, rh = (bh - 0.1) / rows; const cols = ['#d6483f', '#2a6f97', '#e8b53a', '#4f8a5c', '#7b4aa3', '#f3e9d2', '#e07a5f', '#264653'];
  const dark = new THREE.Mesh(new THREE.PlaneGeometry(bw - 0.12, bh - 0.12), new THREE.MeshBasicMaterial({ color: '#3c2512' })); dark.position.set(bx, bh / 2, bz + 0.215); scene.add(dark);
  for (let r = 0; r < rows; r++) { const y0 = 0.1 + r * rh; add(box(bw - 0.08, 0.04, 0.4, 0.01), toon('#8a5a34'), bx, y0, bz + 0.02, { ink: false });
    let x = bx - bw / 2 + 0.1; while (x < bx + bw / 2 - 0.16) { if (rnd() < .12) { add(new THREE.SphereGeometry(0.06, 12, 10), toon(['#4fb0c6', '#e8b53a'][r % 2]), x + 0.07, y0 + 0.11, bz + 0.1, { px: 1.4 }); x += 0.2; continue; }
      const w = 0.045 + rnd() * 0.05, h = rh - 0.12 - rnd() * 0.12; add(box(w, h, 0.26, 0.008), toon(cols[Math.floor(rnd() * cols.length)]), x + w / 2, y0 + 0.02 + h / 2, bz + 0.1, { px: 1.1 }); x += w + 0.006; } }
  add(new THREE.SphereGeometry(0.14, 18, 14), toon('#3d8bbd'), bx + 0.5, bh + 0.17, bz, { px: 2 }); }
// door (right of shelf) + cabinet
add(box(0.95, 2.15, 0.08, 0.02), toon('#8a5a34'), 3.05, 1.075, BACK + 0.05, { px: 2.4 });
for (const [px, py] of [[2.88, 1.6], [3.22, 1.6], [2.88, 0.7], [3.22, 0.7]]) add(box(0.3, 0.7, 0.02, 0.01), toon('#74492a'), px, py, BACK + 0.1, { ink: false });
add(new THREE.SphereGeometry(0.04, 10, 8), toon('#e3b83c'), 3.3, 1.05, BACK + 0.14, { px: 1.4 });
// plants
function plant(x, z, k) { const g = new THREE.Group(); const pot = new THREE.Mesh(new THREE.CylinderGeometry(0.2 * k, 0.15 * k, 0.34 * k, 16), toon('#d9684a')); pot.position.y = 0.17 * k; pot.castShadow = true; ink(pot, 2.4); g.add(pot);
  for (let i = 0; i < 11; i++) { const a = i / 11 * 6.283, lf = new THREE.Mesh(new THREE.ConeGeometry(0.09 * k, 0.8 * k, 6), toon(i % 2 ? '#3f8f56' : '#56a868')); lf.position.set(Math.sin(a) * 0.16 * k, 0.55 * k, Math.cos(a) * 0.16 * k); lf.rotation.set(Math.cos(a) * 0.55, 0, -Math.sin(a) * 0.55); lf.castShadow = true; ink(lf, 2); g.add(lf); }
  g.position.set(x, 0, z); scene.add(g); }
plant(-3.15, -1.85, 1.35); plant(3.2, -1.2, 1.1);
// floor lamp
const LAMPX = 0.55, LAMPZ = -1.65;
add(new THREE.CylinderGeometry(0.014, 0.014, 1.45, 8), toon('#c99a2e'), LAMPX, 0.78, LAMPZ, { px: 1.6 });
add(new THREE.CylinderGeometry(0.16, 0.16, 0.025, 20), toon('#2a2230'), LAMPX, 0.015, LAMPZ, { px: 1.6 });
const shade = new THREE.Mesh(new THREE.CylinderGeometry(0.17, 0.27, 0.34, 24, 1, true), new THREE.MeshBasicMaterial({ color: '#fff1c4', side: THREE.DoubleSide })); shade.position.set(LAMPX, 1.58, LAMPZ); scene.add(shade);
const shadeInk = new THREE.Mesh(shade.geometry, inkMat); shade.add(shadeInk);
const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.07, 12, 10), new THREE.MeshBasicMaterial({ color: '#fffbe6' })); bulb.position.set(LAMPX, 1.58, LAMPZ); scene.add(bulb);
// lights
const hemi = new THREE.HemisphereLight('#b5c2ff', '#b06a48', 0.85); scene.add(hemi);
const sun = new THREE.DirectionalLight('#ffbd80', 1.35); sun.position.set(-5.5, 3.4, -1.0); sun.target.position.set(0.3, 0.3, 0.2); scene.add(sun, sun.target);
sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048); const sc = sun.shadow.camera; sc.left = -6; sc.right = 6; sc.top = 5; sc.bottom = -4; sc.near = 0.5; sc.far = 16; sun.shadow.bias = -0.0006; sun.shadow.normalBias = 0.02;
const lampL = new THREE.PointLight('#ffc874', 4.2, 6, 1.8); lampL.position.set(LAMPX, 1.5, LAMPZ + 0.2); scene.add(lampL);
const fillL = new THREE.PointLight('#ff9a6a', 0.9, 9, 1.6); fillL.position.set(-1.6, 1.8, 1.6); scene.add(fillL);
const rimL = new THREE.PointLight('#7a8cff', 1.6, 10, 1.4); rimL.position.set(2.8, 2.2, 1.8); scene.add(rimL);
// light shafts from window
const shT = shaftTex();
for (let k = 0; k < 3; k++) { const m = new THREE.Mesh(new THREE.PlaneGeometry(0.34, 4.8), new THREE.MeshBasicMaterial({ map: shT, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, opacity: .5, side: THREE.DoubleSide }));
  m.position.set(-1.6 + k * 0.5, 1.2, -0.2 + k * 0.1); m.rotation.set(0.15, 0.2, -1.05 + k * 0.03); m.renderOrder = 5; scene.add(m); }
// dust motes
const motes = []; for (let i = 0; i < 70; i++) { const m = new THREE.Mesh(new THREE.SphereGeometry(0.012, 6, 5), new THREE.MeshBasicMaterial({ color: '#fff0cc', transparent: true, opacity: .6, depthWrite: false })); scene.add(m); motes.push([m, rnd() * 8 - 3, rnd() * 1.5 + .25, rnd() * 5 - 2, rnd() * 6.28]); }

// ---------- characters ----------
const CARD_H = 2.0, CARD_W = 1.2, MPU = 0.002; const AZ = { oldman: [-1.95, -1.24], oldwoman: [-0.65, -1.24] };
const blob = new THREE.MeshBasicMaterial({ map: blobTex(), transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2 });
const chars = {};
for (const n of ['oldman', 'oldwoman', 'man', 'woman', 'kid']) {
  const cv = mkc(600, 1000), cx = cv.getContext('2d'); const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; t.generateMipmaps = true;
  const mat = new THREE.MeshBasicMaterial({ map: t, transparent: true, alphaTest: 0.04, side: THREE.DoubleSide });
  const m = new THREE.Mesh(new THREE.PlaneGeometry(CARD_W, CARD_H), mat); scene.add(m);
  const b = new THREE.Mesh(new THREE.PlaneGeometry(n === 'kid' ? .75 : 1.0, n === 'kid' ? .4 : .5), blob); b.rotation.x = -Math.PI / 2; b.position.y = 0.016; scene.add(b); b.renderOrder = 1;
  chars[n] = { cv, cx, t, m, mat, b };
}
// toy plane (3D)
const plane = new THREE.Group();
{ const red = toon('#e5382f'), yel = toon('#f5c11c'), blu = toon('#2d62d6'), wht = toon('#ffffff');
  const fus = new THREE.Mesh(new THREE.CapsuleGeometry(0.045, 0.22, 6, 14), red); fus.rotation.z = Math.PI / 2; ink(fus, 2.4); plane.add(fus);
  const w1 = new THREE.Mesh(box(0.1, 0.012, 0.42, 0.005), yel); w1.position.set(0.0, -0.02, 0); ink(w1, 2); plane.add(w1);
  const w2 = new THREE.Mesh(box(0.1, 0.012, 0.42, 0.005), yel); w2.position.set(0.0, 0.05, 0); ink(w2, 2); plane.add(w2);
  const tail = new THREE.Mesh(box(0.07, 0.012, 0.16, 0.004), blu); tail.position.set(-0.15, 0.0, 0); ink(tail, 2); plane.add(tail);
  const fin = new THREE.Mesh(box(0.07, 0.09, 0.012, 0.004), blu); fin.position.set(-0.16, 0.05, 0); ink(fin, 2); plane.add(fin);
  const prop = new THREE.Mesh(box(0.006, 0.2, 0.025, 0.002), new THREE.MeshBasicMaterial({ color: '#33263f' })); prop.position.set(0.16, 0, 0); plane.add(prop); plane.userData.prop = prop;
  const disc = new THREE.Mesh(new THREE.CircleGeometry(0.1, 20), new THREE.MeshBasicMaterial({ color: '#ffffff', transparent: true, opacity: .25, side: THREE.DoubleSide, depthWrite: false })); disc.rotation.y = Math.PI / 2; disc.position.set(0.165, 0, 0); plane.add(disc);
  plane.scale.setScalar(1.55); scene.add(plane); }
const trail = []; for (let i = 0; i < 16; i++) { const m = new THREE.Mesh(new THREE.SphereGeometry(0.016 * (1 - i / 20), 8, 6), new THREE.MeshBasicMaterial({ color: '#ffffff', transparent: true, opacity: .26 * (1 - i / 16), blending: THREE.AdditiveBlending, depthWrite: false })); scene.add(m); trail.push(m); }

function placeChar(n, ch, t, flipAxis) {
  const C = chars[n]; const pos = AZ[n] ? AZ[n] : [ch.x, ch.z];
  const pose = Object.assign({}, ch.pose, { flip: ch.flip }); C.cx.clearRect(0, 0, 600, 1000); draw(C.cx, n, pose, t); C.t.needsUpdate = true;
  C.m.position.set(pos[0], 0.95 + 0.0, pos[1]); C.m.rotation.set(0, Math.atan2(camera.position.x - pos[0], camera.position.z - pos[1]), 0);
  // key/fill tint: warm near lamp + window side, cooler far side
  const dl = Math.hypot(pos[0] - LAMPX, pos[1] - LAMPZ), warm = clamp(1.25 - dl * 0.32, 0, 1) * 0.5 + clamp((-pos[0] + 1) * 0.07, 0, 0.3);
  const c = new THREE.Color().setRGB(0.86 + warm * 0.2, 0.86 + warm * 0.12, 0.99 - warm * 0.2); C.mat.color.copy(c);
  C.b.position.x = pos[0]; C.b.position.z = pos[1] + 0.02; C.b.material.opacity = 1;
  return { pos, pose };
}

// ---------- post (DOF + bloom-ish + grade) ----------
const rt = new THREE.WebGLRenderTarget(W, H, { samples: 4, type: THREE.HalfFloatType }); rt.depthTexture = new THREE.DepthTexture(W, H); rt.depthTexture.type = THREE.UnsignedIntType;
const post = new THREE.ShaderMaterial({
  uniforms: { tC: { value: rt.texture }, tD: { value: rt.depthTexture }, res: { value: new THREE.Vector2(W, H) }, near: { value: camera.near }, far: { value: camera.far }, focus: { value: 4 }, aperture: { value: 1 }, maxR: { value: 20 }, time: { value: 0 } },
  vertexShader: 'varying vec2 vUv; void main(){ vUv=uv; gl_Position=vec4(position.xy,0.,1.); }',
  fragmentShader: `precision highp float; varying vec2 vUv; uniform sampler2D tC,tD; uniform vec2 res; uniform float near,far,focus,aperture,maxR,time;
    float lin(float d){ float z=d*2.-1.; return 2.*near*far/(far+near-z*(far-near)); }
    float cocAt(vec2 uv){ float z=lin(texture2D(tD,uv).x); return clamp(aperture*abs(z-focus)/z*focus,0.,maxR); }
    vec3 toS(vec3 c){ return pow(max(c,0.),vec3(1./2.2)); }
    void main(){
      float c0=cocAt(vUv); vec3 acc=texture2D(tC,vUv).rgb; float wsum=1.; vec3 glow=vec3(0.);
      const int N=36; float ga=2.39996323;
      for(int i=0;i<N;i++){ float fi=float(i); float r=sqrt((fi+.5)/float(N)); float a=fi*ga; vec2 o=vec2(cos(a),sin(a))*r*maxR;
        vec2 uv=vUv+o/res; float ci=cocAt(uv); float dist=length(o);
        float w=smoothstep(dist-1.5,dist+1.5,max(ci,c0*0.0+ci)); w*= smoothstep(0.,1.5,max(ci,c0)); if(ci<dist*0.999 && c0<dist) w=0.;
        vec3 s=texture2D(tC,uv).rgb; float l=dot(s,vec3(.3,.59,.11)); float bw=1.+pow(l,4.)*2.5; acc+=s*w*bw; wsum+=w*bw; }
      vec3 col=acc/wsum;
      // glow from bright lights
      for(int i=0;i<12;i++){ float a=float(i)*.5236; vec2 o=vec2(cos(a),sin(a))*14./res; vec3 s=texture2D(tC,vUv+o).rgb; glow+=max(s-1.05,0.); o*=2.4; s=texture2D(tC,vUv+o).rgb; glow+=max(s-1.05,0.)*.6; }
      col+=glow*0.07;
      col=toS(col);
      float lum=dot(col,vec3(.3,.59,.11));
      col=(col-.5)*1.14+.5; col=mix(vec3(dot(col,vec3(.3,.59,.11))),col,1.22);
      col*=mix(vec3(.84,.86,1.12),vec3(1.1,1.02,.9),smoothstep(.12,.7,lum));
      vec2 q=vUv-.5; col*=1.-dot(q,q)*1.25;
      gl_FragColor=vec4(clamp(col,0.,1.),1.); }`, depthTest: false, depthWrite: false,
});
const quad = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), post); const pscene = new THREE.Scene(); pscene.add(quad); const pcam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);

// ---------- camera shots ----------
const V = (x, y, z) => new THREE.Vector3(x, y, z);
const lerp = (a, b, u) => a + (b - a) * u, eio = u => { u = clamp(u, 0, 1); return u * u * (3 - 2 * u); }, eo = u => 1 - Math.pow(1 - clamp(u, 0, 1), 2.4);
const kpos = (t, h = 0.7) => { const k = state(t).kid; return V(k.x, h, k.z); };
const kavg = (t, h = 0.7) => { const a = V(0, 0, 0); for (let i = 0; i < 8; i++) a.add(kpos(t - i * 0.06, h)); return a.multiplyScalar(1 / 8); };
const planeAt = t => { const k = state(t).kid; return V(k.x, 1.45, k.z); };
const SEG = [
  { a: 0, b: 6.5, f: t => { const u = eio(t / 6.5); return { p: V(lerp(1.1, -0.1, u), lerp(0.6, 0.85, u), lerp(3.9, 3.0, u)), l: V(lerp(-0.9, -1.15, u), 0.95, lerp(-0.9, -0.8, u)), fov: lerp(57, 52, u), roll: lerp(0.05, -0.02, u) }; } },
  { a: 6.5, b: 11.8, f: t => { const u = (t - 6.5) / 5.3, tg = kavg(t, 0.9).multiplyScalar(0.6).add(V(-1.3, 0.85, -0.6).multiplyScalar(0.4)); const az = lerp(0.5, -0.85, eio(u)); return { p: V(tg.x + Math.sin(az) * 3.6, 0.65, tg.z + Math.cos(az) * 3.6), l: tg, fov: 56, roll: 0.05 * Math.sin(u * 5.5) - state(t).kid.vx * 0.008 }; } },
  { a: 11.8, b: 17.0, f: t => { const u = eio((t - 11.8) / 5.2), pa = planeAt(t); const l = V(-1.3, 1.05, -1.3).multiplyScalar(0.65).add(pa.multiplyScalar(0.35)); return { p: V(lerp(0.2, -0.8, u), lerp(0.8, 0.9, u), lerp(2.9, 2.55, u)), l, fov: lerp(56, 51, u), roll: -0.05 * Math.sin((t - 11.8) * 1.3) }; } },
  { a: 17.0, b: 22.4, f: t => { const u = eio((t - 17) / 5.4), kp = kavg(t, 0.9); const c = V(2.0, 1.0, -0.5); const l = c.multiplyScalar(0.72).add(kp.multiplyScalar(0.28)); return { p: V(lerp(0.3, 1.0, u), lerp(0.7, 0.8, u), lerp(3.4, 3.0, u)), l, fov: 55, roll: 0.03 }; } },
  { a: 22.4, b: 27.2, f: t => { const u = eio((t - 22.4) / 4.8), kp = kavg(t, 0.75); const l = kp.multiplyScalar(0.85).add(V(-0.5, 0.8, -0.3).multiplyScalar(0.15)); return { p: V(l.x + 1.0 - u * 1.0, 1.45 - u * 0.55, l.z + 3.9 - u * 0.6), l, fov: lerp(60, 55, u), roll: -0.014 * state(t).kid.vx }; } },
  { a: 27.2, b: 31, f: t => { const u = eio((t - 27.2) / 2.8); return { p: V(lerp(-0.4, -1.2, u), lerp(1.1, 0.95, u), lerp(3.2, 2.45, u)), l: V(-1.3, lerp(1.0, 0.95, u), -1.1), fov: lerp(57, 51, u), roll: lerp(-0.04, 0, u) }; } },
];
let lastFocusLook = null;
function camAt(t) {
  let i = SEG.findIndex(s => t >= s.a && t < s.b); if (i < 0) i = SEG.length - 1;
  let c = SEG[i].f(t); const XF = 0.55;
  if (i > 0 && t < SEG[i].a + XF) { const pv = SEG[i - 1].f(t), u = eio((t - SEG[i].a) / XF); c = { p: pv.p.clone().lerp(c.p, u), l: pv.l.clone().lerp(c.l, u), fov: lerp(pv.fov, c.fov, u), roll: lerp(pv.roll, c.roll, u) }; }
  return c;
}

let smoothL = null;
window.renderFrame = function (f) {
  const t = f / 30, S = state(t), c = camAt(t);
  camera.position.copy(c.p); camera.fov = c.fov; camera.updateProjectionMatrix(); camera.up.set(0, 1, 0); camera.lookAt(c.l); camera.rotateZ(c.roll); camera.updateMatrixWorld();
  const kidInfo = placeChar('kid', S.kid, t); placeChar('man', S.man, t); placeChar('woman', S.woman, t); placeChar('oldman', S.oldman, t); placeChar('oldwoman', S.oldwoman, t);
  chars.kid.m.rotation.x = 0;
  // plane at the kid's hand
  { const sp = SPECS.kid, pose = Object.assign({}, S.kid.pose, { flip: S.kid.flip }), g = geometry(sp, pose), P = armPts(sp, pose, 1, g);
    const tx = 300 + (P.hx - 300) * sp.scale * (S.kid.flip ? -1 : 1), ty = 975 + (P.hy - 975) * sp.scale;
    const lx = (tx - 300) * MPU, ly = (975 - ty) * MPU; const right = V(1, 0, 0).applyQuaternion(chars.kid.m.quaternion), up = V(0, 1, 0);
    const hand = V(S.kid.x, 0, S.kid.z).addScaledVector(right, lx).addScaledVector(up, ly); hand.y += 0.0;
    const dirx = S.kid.vx, dirz = S.kid.vz, still = S.kid.speed < 0.25;
    const yaw = still ? Math.atan2(0, 1) + 0.5 : Math.atan2(-dirz, dirx);
    plane.position.copy(hand).add(V(0, 0.13, 0)); plane.position.x += Math.cos(yaw) * 0.26; plane.position.z -= Math.sin(yaw) * 0.26;
    plane.rotation.set(0, yaw, 0); plane.rotateX(S.kid.bank); plane.rotateZ(S.kid.pitch + (still ? 0.25 : 0)); plane.userData.prop.rotation.x = t * 60;
    for (let k = 0; k < trail.length; k++) { const st = state(t - (k + 1) / 30).kid; const sc2 = SPECS.kid, p2 = Object.assign({}, st.pose, { flip: st.flip }); const g2 = geometry(sc2, p2), Q = armPts(sc2, p2, 1, g2);
      const lx2 = (300 + (Q.hx - 300) * sc2.scale * (st.flip ? -1 : 1) - 300) * MPU, ly2 = (975 - (975 + (Q.hy - 975) * sc2.scale)) * MPU; trail[k].position.set(st.x + lx2 * 0.6 - Math.sign(st.vx || 1) * 0.3, ly2 + 0.22, st.z); trail[k].visible = S.kid.speed > 0.6 && k > 2; }
  }
  // lamp flicker-free glow, shafts drift
  motes.forEach(([m, x, y, z, ph], i) => { m.position.set(x + Math.sin(t * .3 + ph) * .3, y + Math.sin(t * .5 + ph) * .1 + ((t * .02 * (1 + i % 3)) % 0.5), z + Math.cos(t * .25 + ph) * .3); });
  // render scene -> target -> post
  renderer.setRenderTarget(rt); renderer.setClearColor('#1a1330'); renderer.clear(); renderer.render(scene, camera);
  post.uniforms.focus.value = camera.position.distanceTo(c.l); post.uniforms.aperture.value = 1.15 * (1080 / W) * (W / 1080) ; post.uniforms.maxR.value = 20 * (W / 1080);
  renderer.setRenderTarget(null); renderer.render(pscene, pcam);
  return true;
};
window.__ready = true;
