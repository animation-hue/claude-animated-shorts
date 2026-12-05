import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { mergeVertices } from 'three/addons/utils/BufferGeometryUtils.js';
const Q = new URLSearchParams(location.search), MODE = Q.get('m') || 'A', WITH = Q.get('c') === '1';
const W = 1080, H = 1920;
const INKC = new THREE.Color('#1a1330');
const renderer = new THREE.WebGLRenderer({ antialias: false, preserveDrawingBuffer: true });
renderer.setSize(W, H, false); renderer.setPixelRatio(1); document.body.appendChild(renderer.domElement);
renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap; renderer.toneMapping = THREE.NoToneMapping;
let scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(52, W / H, 0.1, 120);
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
// ---------- helpers ----------
const M = (g, mat, x, y, z, o = {}) => add(g, mat, x, y, z, o);
const flat = (c) => new THREE.MeshBasicMaterial(c);
function blobby(r, sd, det = 1, sy = .8) { let g = new THREE.IcosahedronGeometry(r, det); g.deleteAttribute('normal'); g.deleteAttribute('uv'); g = mergeVertices(g, 1e-4); const p = g.attributes.position;
  for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), z = p.getZ(i); const n = 1 + .16 * Math.sin(x * 5.1 / r + sd) * Math.cos(y * 4.3 / r + sd * 1.7) + .09 * Math.sin(z * 7 / r + sd); p.setXYZ(i, x * n, y * n * sy, z * n); } g.computeVertexNormals(); return g; }
function gradTex(stops, w = 8, h = 512, extra) { const c = mkc(w, h), g = c.getContext('2d'); const gr = g.createLinearGradient(0, 0, 0, h); stops.forEach(([o, col]) => gr.addColorStop(o, col)); g.fillStyle = gr; g.fillRect(0, 0, w, h); if (extra) extra(g, w, h); return tex(c); }
function sky(stops, sun, z = -55, w = 140, h = 190, y = 40) { const c = mkc(512, 768), g = c.getContext('2d'); const gr = g.createLinearGradient(0, 0, 0, 768); stops.forEach(([o, col]) => gr.addColorStop(o, col)); g.fillStyle = gr; g.fillRect(0, 0, 512, 768);
  if (sun) { const [sx, sy, r, glowc] = sun; const rg = g.createRadialGradient(sx, sy, 4, sx, sy, r * 4.5); rg.addColorStop(0, '#fffbe0'); rg.addColorStop(.25, glowc); rg.addColorStop(1, 'rgba(255,200,120,0)'); g.fillStyle = rg; g.fillRect(0, 0, 512, 768); g.fillStyle = '#fffbe0'; g.beginPath(); g.arc(sx, sy, r, 0, 6.3); g.fill(); }
  for (let i = 0; i < 6; i++) { g.fillStyle = 'rgba(255,240,210,.22)'; g.beginPath(); g.ellipse(80 + i * 80, 150 + (i % 3) * 70, 110, 14, 0, 0, 6.3); g.fill(); }
  const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ map: tex(c) })); m.position.set(0, y, z); scene.add(m); return m; }
function strokeTex(base, cols, w = 1024, h = 1024, n = 2200, rep, len = 90, ang = .1) { const c = mkc(w, h), g = c.getContext('2d'); g.fillStyle = base; g.fillRect(0, 0, w, h); g.lineCap = 'round';
  for (let i = 0; i < n; i++) { g.strokeStyle = cols[Math.floor(rnd() * cols.length)]; g.globalAlpha = .1 + rnd() * .2; g.lineWidth = 3 + rnd() * 5; const x = rnd() * w, y = rnd() * h, l = len * (.4 + rnd()); g.beginPath(); g.moveTo(x, y); g.lineTo(x + Math.cos(ang) * l, y + Math.sin(ang) * l); g.stroke(); } return tex(c, rep); }
function ground(w, d, tx, x = 0, y = 0, z = 0) { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, d), toon('#ffffff', { map: tx })); m.rotation.x = -Math.PI / 2; m.position.set(x, y, z); m.receiveShadow = true; scene.add(m); return m; }
function pine(x, y, z, h, col) { const g = new THREE.Group(); for (let k = 0; k < 3; k++) { const c = new THREE.Mesh(new THREE.ConeGeometry(h * (.3 - k * .06), h * .5, 7), toon(col)); c.position.y = h * (.35 + k * .22); c.castShadow = true; ink(c, 1.6); g.add(c); }
  const t = new THREE.Mesh(new THREE.CylinderGeometry(h * .04, h * .05, h * .2, 6), toon('#5a3a22')); t.position.y = h * .1; g.add(t); g.position.set(x, y, z); scene.add(g); return g; }
function acacia(x, y, z, k, col = '#6a8a44') { const g = new THREE.Group(); const tr = new THREE.Mesh(new THREE.CylinderGeometry(.09 * k, .15 * k, 2.2 * k, 8), toon('#5a3d1e')); tr.position.y = 1.1 * k; tr.rotation.z = .06; tr.castShadow = true; ink(tr, 2); g.add(tr);
  for (const [dx, dy, r, sc] of [[0, 2.5, 1.5, .26], [-.9, 2.15, .85, .26], [1, 2.3, .95, .26]]) { const s = new THREE.Mesh(new THREE.SphereGeometry(r * k, 16, 10), toon(col)); s.scale.y = sc * 1.3; s.position.set(dx * k, dy * k, 0); s.castShadow = true; ink(s, 2.2); g.add(s); }
  for (const s of [-1, 1]) { const b = new THREE.Mesh(new THREE.CylinderGeometry(.04 * k, .07 * k, 1.1 * k, 6), toon('#5a3d1e')); b.position.set(s * .45 * k, 2.1 * k, 0); b.rotation.z = -s * .8; ink(b, 1.5); g.add(b); }
  g.position.set(x, y, z); scene.add(g); return g; }
function thornBush(x, y, z, k, seedv = 1) { const g = new THREE.Group(); let sd = seedv; const r2 = () => (sd = (sd * 16807) % 2147483647) / 2147483647;
  for (let i = 0; i < 16; i++) { const a = (r2() - .5) * 2.4, l = (.7 + r2() * 1.1) * k, ph = r2() * 6; const pts = []; for (let j = 0; j <= 4; j++) { const u = j / 4; pts.push(new THREE.Vector3(Math.sin(a) * l * u + Math.sin(u * 5 + ph) * .1 * k, Math.cos(a) * l * u * (.9), (r2() - .5) * .3 * k * u)); }
    const tube = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 10, .018 * k, 5), toon(i % 3 ? '#4a3418' : '#6a4a22')); tube.castShadow = true; ink(tube, 1.1); g.add(tube);
    for (let j = 1; j < 4; j++) { const p = pts[j], th = new THREE.Mesh(new THREE.ConeGeometry(.028 * k, .12 * k, 5), toon('#efe8d6')); th.position.copy(p); th.rotation.z = (j % 2 ? -1 : 1) * 1.1; th.rotation.x = r2() - .5; g.add(th); } }
  g.position.set(x, y, z); g.rotation.y = r2() * 6; scene.add(g); return g; }
function tufts(n, x0, x1, z0, z1, y, cols, hmin = .25, hmax = .6) { for (let i = 0; i < n; i++) { const g = new THREE.Group(); const k = 4 + Math.floor(rnd() * 4); for (let j = 0; j < k; j++) { const h = hmin + rnd() * (hmax - hmin); const c = new THREE.Mesh(new THREE.ConeGeometry(.025, h, 4), toon(cols[Math.floor(rnd() * cols.length)])); c.position.set((rnd() - .5) * .22, h / 2, (rnd() - .5) * .14); c.rotation.z = (rnd() - .5) * .5; g.add(c); } g.position.set(x0 + rnd() * (x1 - x0), y, z0 + rnd() * (z1 - z0)); scene.add(g); } }
function flask(x, y, z, k, liquid, kind = 'round') { const g = new THREE.Group(); const pr = [];
  if (kind === 'round') { for (let i = 0; i <= 14; i++) { const a = -Math.PI / 2 + i / 14 * Math.PI * 1.55; pr.push(new THREE.Vector2(Math.cos(a) * .22 + 0.0, Math.sin(a) * .22 + .22)); } pr.push(new THREE.Vector2(.07, .56), new THREE.Vector2(.07, .72), new THREE.Vector2(.085, .74)); }
  else pr.push(new THREE.Vector2(.0, 0), new THREE.Vector2(.26, 0), new THREE.Vector2(.07, .46), new THREE.Vector2(.07, .72), new THREE.Vector2(.09, .74));
  const geo = new THREE.LatheGeometry(pr.map(p => new THREE.Vector2(Math.max(p.x, .001), p.y)), 20);
  const gl = new THREE.Mesh(geo, new THREE.MeshToonMaterial({ color: '#dff2ff', gradientMap: grad, transparent: true, opacity: .45, depthWrite: false })); gl.castShadow = true; ink(gl, 1.8); g.add(gl);
  const lq = new THREE.Mesh(geo, toon(liquid)); lq.scale.set(.9, .5, .9); lq.position.y = .01; g.add(lq); g.scale.setScalar(k); g.position.set(x, y, z); scene.add(g); return g; }
function qmark(col, k = 1) { const g = new THREE.Group(); const pts = [[-.32, .55], [-.3, .78], [-.12, .96], [.12, .96], [.3, .8], [.28, .58], [.12, .4], [0, .25], [0, .12]].map(p => new THREE.Vector3(p[0], p[1], 0));
  const tube = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 40, .075, 10), toon(col)); ink(tube, 2.6); g.add(tube); const dot = new THREE.Mesh(new THREE.SphereGeometry(.1, 14, 10), toon(col)); dot.position.set(0, -.12, 0); ink(dot, 2.6); g.add(dot); g.scale.setScalar(k); return g; }
function lightsStd(hemiA, hemiB, sunC, sunI, sunPos, tgt) { scene.add(new THREE.HemisphereLight(hemiA, hemiB, .9)); const s = new THREE.DirectionalLight(sunC, sunI); s.position.set(...sunPos); s.target.position.set(...tgt); scene.add(s, s.target); s.castShadow = true; s.shadow.mapSize.set(2048, 2048); const c = s.shadow.camera; c.left = -14; c.right = 14; c.top = 12; c.bottom = -10; c.near = .5; c.far = 60; s.shadow.bias = -.0006; s.shadow.normalBias = .03; return s; }

// ---------- character cards ----------
const BLOB = flat({ map: (() => { const c = mkc(128, 128), g = c.getContext('2d'); const rg = g.createRadialGradient(64, 64, 2, 64, 64, 62); rg.addColorStop(0, 'rgba(10,5,30,.6)'); rg.addColorStop(1, 'rgba(10,5,30,0)'); g.fillStyle = rg; g.fillRect(0, 0, 128, 128); return new THREE.CanvasTexture(c); })(), transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2 });
const CARDS = [];
function card(drawFn, cw, ch, wM, hM, x, y, z, tint = '#ffffff', flip = false, footFrac = .025) { const cv = mkc(cw, ch), g = cv.getContext('2d'); drawFn(g); const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8;
  const m = new THREE.Mesh(new THREE.PlaneGeometry(wM, hM), new THREE.MeshBasicMaterial({ map: t, transparent: true, alphaTest: .04, side: THREE.DoubleSide, color: tint })); m.position.set(x, y + hM * (.5 - footFrac), z); m.userData.flip = flip; scene.add(m);
  const b = new THREE.Mesh(new THREE.PlaneGeometry(wM * .95, wM * .45), BLOB); b.rotation.x = -Math.PI / 2; b.position.set(x, y + .016, z + .02); b.renderOrder = 1; scene.add(b); CARDS.push(m); return m; }
const human = (n, pose, s, x, y, z, tint) => card(g => CHARS.draw(g, n, pose, 0), 600, 1000, 1.2 * s, 2 * s, x, y, z, tint);
const ape = (k, pose, s, x, y, z, tint) => card(g => ANIMALS.ape(g, k, pose), 600, 1000, 1.2 * s, 2 * s, x, y, z, tint);
const lion = (pose, s, x, y, z, tint) => card(g => ANIMALS.lion(g, pose), 1000, 700, 2.6 * s, 1.82 * s, x, y, z, tint, false, .1);
const SZ = { chimp: .78, gorilla: .9, orang: .84, youman: .95, caveman: 1, scientist: 1 };
function label(txt, x, y, z, w = 2.2) { const c = mkc(512, 96), g = c.getContext('2d'); g.font = 'bold 54px sans-serif'; g.textAlign = 'center'; g.fillStyle = '#3a1e0c'; g.fillText(txt, 256, 66); const m = new THREE.Mesh(new THREE.PlaneGeometry(w, w * 96 / 512), new THREE.MeshBasicMaterial({ map: tex(c), transparent: true })); m.position.set(x, y, z); scene.add(m); return m; }

// ---------- LOCATIONS ----------
let CAM = { p: [0, 1.4, 7], l: [0, 1.2, 0], fov: 52 }, FOCUS = null;
const LOC = {};
LOC.A = () => { // sunset cliff: purple mountains, pine valley, river, cave dome
  scene.background = new THREE.Color('#f59a3a');
  sky([[0, '#e8602a'], [.4, '#f59a3a'], [.75, '#f9c860'], [1, '#fbe08a']], [150, 470, 44, 'rgba(255,230,140,.8)'], -70, 190, 230, 36);
  lightsStd('#c9a0e8', '#c0703a', '#ffb070', 1.5, [-14, 7, -2], [0, 0, 0]);
  const gt = strokeTex('#c97a3e', ['#f5b070', '#7a3a18', '#e8a868'], 1024, 1024, 2600, [6, 6]);
  ground(26, 14, gt, 0, 0, 1);               // plateau
  const lip = M(box(26, 1.2, .6, .1), toon('#a85a2a'), 0, -.6, -6, { px: 2.6 });
  const valley = ground(120, 70, strokeTex('#4f6a3a', ['#6a8a4a', '#2f4a30'], 512, 512, 900, [8, 8]), 0, -3.2, -40);
  const riv = new THREE.Mesh(new THREE.PlaneGeometry(90, 2.2), toon('#8fc4d8')); riv.rotation.x = -Math.PI / 2; riv.position.set(-8, -3.15, -12); riv.rotation.z = .03; scene.add(riv);
  for (let i = 0; i < 90; i++) pine(-26 + rnd() * 52, -3.2, -9 - rnd() * 14, 3.4 + rnd() * 3, rnd() < .5 ? '#2f4a30' : '#3a5a38');
  const mcol = ['#7a5aa8', '#8a68b8', '#6a4a98'];
  for (let i = 0; i < 9; i++) { const x = -30 + i * 7.5 + rnd() * 2, h = 13 + rnd() * 8, r = 7 + rnd() * 3; const m = new THREE.Mesh(new THREE.ConeGeometry(r, h, 5), toon(mcol[i % 3])); m.position.set(x, -3 + h / 2 - 1, -26 - rnd() * 5); m.rotation.y = rnd() * 3; ink(m, 2.4); scene.add(m);
    const cap = new THREE.Mesh(new THREE.ConeGeometry(r * .36, h * .3, 5), toon('#fdf4ee')); cap.position.set(m.position.x, m.position.y + h * .35, m.position.z); cap.rotation.y = m.rotation.y; ink(cap, 1.8); scene.add(cap); }
  // cave dome (right)
  const dome = new THREE.Mesh(new THREE.SphereGeometry(4.2, 28, 18, 0, Math.PI * 2, 0, Math.PI / 2), toon('#d6905a')); dome.scale.set(1, 1.15, .9); dome.position.set(5.2, 0, -3.4); dome.castShadow = dome.receiveShadow = true; ink(dome, 3.4); scene.add(dome);
  for (let k = 0; k < 9; k++) { const t = new THREE.Mesh(new THREE.TorusGeometry(4.15 - k * .02, .018, 5, 40, Math.PI), flat({ color: '#7a3a1a' })); t.position.set(5.2, .5 + k * .5, -3.4 + .45); t.scale.set(1, 1.15 * (1 - k * .06), 1); t.rotation.y = 0; scene.add(t); t.visible = false; }
  const mouth = new THREE.Mesh(new THREE.CircleGeometry(1.35, 32), flat({ color: '#1a0e0a' })); mouth.scale.set(.95, 1.25, 1); mouth.position.set(3.9, 1.6, -.1); mouth.rotation.y = -.42; scene.add(mouth);
  const rimm = new THREE.Mesh(new THREE.TorusGeometry(1.36, .12, 8, 32), toon('#b8683a')); rimm.scale.set(.95, 1.25, 1); rimm.position.copy(mouth.position); rimm.rotation.y = -.42; ink(rimm, 3); scene.add(rimm);
  const glowL = new THREE.PointLight('#ff8a40', 2.4, 7, 1.6); glowL.position.set(3.4, 1.3, .4); scene.add(glowL);
  for (const [x, z, r, sd] of [[2.6, -1.6, .75, 1], [-4.6, -3.8, 1.1, 3], [-2.2, -5, .6, 4], [7.4, 1.4, .9, 5], [-5.6, 1.0, .6, 6]]) M(blobby(r, sd), toon('#c07a44'), x, r * .5, z, { px: 2.4 });
  tufts(34, -9, 3, -4, 0, 0, ['#c8a050', '#9a7a30', '#e0c070'], .3, .7);
  CAM = { p: [1.2, 1.5, 9.2], l: [1.6, 2.6, -2], fov: 60 };
  if (WITH) { ape('chimp', { expr: 'worry' }, SZ.chimp, -1.8, 0, 1.4); ape('gorilla', {}, SZ.gorilla, -.4, 0, .2); ape('orang', {}, SZ.orang, 1.0, 0, 1.2); human('youman', { expr: 'neutral' }, SZ.youman, 2.5, 0, .1); } };
LOC.B = () => { // cave interior, sunset opening upper right
  scene.background = new THREE.Color('#9a5a2c');
  sky([[0, '#f47a30'], [.5, '#fbb55a'], [1, '#fddc8a']], [330, 300, 38, 'rgba(255,230,150,.9)'], -14, 16, 18, 7).position.x = 4.2;
  lightsStd('#ffe0c0', '#a8603a', '#ffc080', 1.5, [8, 6, 3], [0, 0, 0]); scene.add(new THREE.AmbientLight('#ffd8b0', .55));
  const gt = strokeTex('#c98a4c', ['#e8b070', '#7a4a22', '#f0c898'], 1024, 1024, 2000, [4, 4]); ground(16, 14, gt, 0, 0, 0);
  const rc = ['#c27a42', '#d28c50', '#c88048', '#dc9a5c', '#e0a864'];
  for (let i = 0; i < 26; i++) { const x = -6.5 + (i % 9) * 1.65 + rnd(), y = 1 + Math.floor(i / 9) * 2.1 + rnd() * .5, r = 1.5 + rnd() * .9; if (x > 1.0 && y > 2.2 && y < 7.5) continue; M(blobby(r, i * 1.3, 1, .85), toon(rc[i % 5]), x, y, -4.2 - rnd() * 1.2, { px: 3 }); }
  for (const s of [-1, 1]) for (let i = 0; i < 6; i++) M(blobby(1.7 + rnd() * .6, i * 2 + s, 1, 1), toon(rc[(i + 1) % 5]), s * (6.2 + rnd() * .4), 1.3 + i * 1.1, -1.2 + rnd() * 1.5 - i * .3, { px: 3 });
  for (let i = 0; i < 9; i++) { const c = new THREE.Mesh(new THREE.ConeGeometry(.22 + rnd() * .2, .9 + rnd() * 1.3, 6), toon(rc[i % 5])); c.rotation.x = Math.PI; c.position.set(-5 + i * 1.3, 8 - rnd() * .5, -2.5 + rnd() * 1.5); ink(c, 2); scene.add(c); }
  const op = new THREE.PointLight('#ff9a50', 3, 12, 1.4); op.position.set(4.4, 4.6, -3); scene.add(op);
  const fl = new THREE.PointLight('#ffc88a', .9, 9, 1.5); fl.position.set(-1, 2.5, 4); scene.add(fl);
  const shT = (() => { const c = mkc(64, 256), g = c.getContext('2d'); const gr = g.createLinearGradient(0, 0, 0, 256); gr.addColorStop(0, 'rgba(255,200,130,.55)'); gr.addColorStop(1, 'rgba(255,180,110,0)'); g.fillStyle = gr; g.fillRect(0, 0, 64, 256); const hm = g.createLinearGradient(0, 0, 64, 0); hm.addColorStop(0, 'rgba(0,0,0,1)'); hm.addColorStop(.5, 'rgba(0,0,0,0)'); hm.addColorStop(1, 'rgba(0,0,0,1)'); g.globalCompositeOperation = 'destination-out'; g.fillStyle = hm; g.fillRect(0, 0, 64, 256); return new THREE.CanvasTexture(c); })();
  for (let k = 0; k < 3; k++) { const m = new THREE.Mesh(new THREE.PlaneGeometry(.9, 8), new THREE.MeshBasicMaterial({ map: shT, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, opacity: .55, side: THREE.DoubleSide })); m.position.set(2.6 + k * .5, 2.6, -1.4); m.rotation.z = .85 + k * .03; m.renderOrder = 5; scene.add(m); }
  for (const [x, z, r, sd] of [[-3.8, 1, .5, 7], [4.6, 2, .45, 8], [-1.2, -2.4, .4, 9]]) M(blobby(r, sd), toon('#b86a38'), x, r * .45, z, { px: 2.2 });
  CAM = { p: [0, 2.0, 8.2], l: [.3, 2.3, 0], fov: 56 };
  if (WITH) { ape('chimp', { expr: 'worry', look: .3 }, SZ.chimp, -1.2, 0, 1.2); human('caveman', { expr: 'worry' }, SZ.caveman, 1.2, 0, .6); const q = qmark('#1a1330', 1.1); q.position.set(1.2, 2.55, .6); scene.add(q); } };
LOC.C = () => { // lab: planks, chalkboard, shelves, benches, window light
  scene.background = new THREE.Color('#e8a25c');
  const RW = 4.6, BACK = -4, CEIL = 3.9;
  lightsStd('#ffe9c8', '#b87a48', '#ffd9a0', 1.1, [-8, 6, 4], [0, 0, 0]);
  const pl = (() => { const c = mkc(1024, 1024), g = c.getContext('2d'); const rows = 16, rh = 64; for (let r = 0; r < rows; r++) { let x = -rnd() * 200; while (x < 1024) { const w = 200 + rnd() * 240, t = rnd() - .5; g.fillStyle = `rgb(${210 + t * 30},${150 + t * 30},${90 + t * 24})`; g.fillRect(x, r * rh, w, rh); g.fillStyle = 'rgba(70,30,10,.55)'; g.fillRect(x, r * rh, 3, rh); x += w; } g.fillStyle = 'rgba(70,30,10,.5)'; g.fillRect(0, r * rh, 1024, 3); } return tex(c, [2, 2]); })();
  ground(2 * RW, 14, pl, 0, 0, 0);
  const wt = strokeTex('#f0bc78', ['#fbe0b0', '#c88a48'], 1024, 1024, 1500, [3, 1.3], 120, .1);
  const bw = new THREE.Mesh(new THREE.PlaneGeometry(2 * RW, CEIL), toon('#ffffff', { map: wt })); bw.position.set(0, CEIL / 2, BACK); bw.receiveShadow = true; scene.add(bw);
  for (const s of [-1, 1]) { const w = new THREE.Mesh(new THREE.PlaneGeometry(14, CEIL), toon('#ffffff', { map: wt })); w.rotation.y = -s * Math.PI / 2; w.position.set(s * RW, CEIL / 2, 3); w.receiveShadow = true; scene.add(w); }
  const ce = new THREE.Mesh(new THREE.PlaneGeometry(2 * RW, 14), flat({ color: '#a8705a' })); ce.rotation.x = Math.PI / 2; ce.position.set(0, CEIL, 3); scene.add(ce);
  M(box(2 * RW, .22, .1, .02), toon('#8a5a30'), 0, 1.35, BACK + .05, { px: 2 }); M(box(2 * RW, .25, .12, .02), toon('#8a5a30'), 0, .12, BACK + .06, { px: 2 });
  // chalkboard
  const cb = mkc(1024, 560), g = cb.getContext('2d'); g.fillStyle = '#4f5a50'; g.fillRect(0, 0, 1024, 560); g.globalAlpha = .18; for (let i = 0; i < 160; i++) { g.strokeStyle = rnd() < .5 ? '#7a867a' : '#3a443c'; g.lineWidth = 6; g.beginPath(); const x = rnd() * 1024, y = rnd() * 560; g.moveTo(x, y); g.lineTo(x + 100, y + 8); g.stroke(); } g.globalAlpha = 1;
  g.strokeStyle = 'rgba(248,244,228,.85)'; g.lineWidth = 5; g.lineCap = 'round'; g.beginPath(); g.ellipse(250, 160, 42, 44, 0, 0, 6.3); g.moveTo(200, 215); g.bezierCurveTo(150, 260, 140, 410, 175, 470); g.moveTo(300, 215); g.bezierCurveTo(350, 260, 360, 410, 325, 470); g.moveTo(200, 215); g.lineTo(300, 215); g.moveTo(175, 470); g.lineTo(215, 490); g.moveTo(325, 470); g.lineTo(285, 490); g.stroke(); for (let k = 0; k < 36; k++) { g.beginPath(); const x = 170 + rnd() * 160, y = 230 + rnd() * 230; g.moveTo(x, y); g.lineTo(x + 5, y + 14); g.stroke(); }
  g.beginPath(); g.arc(560, 150, 30, 0, 6.3); g.moveTo(560, 180); g.lineTo(560, 340); g.moveTo(560, 215); g.lineTo(500, 300); g.moveTo(560, 215); g.lineTo(620, 300); g.moveTo(560, 340); g.lineTo(530, 470); g.moveTo(560, 340); g.lineTo(590, 470); g.stroke();
  g.strokeStyle = '#e8483a'; g.lineWidth = 14; g.beginPath(); g.moveTo(120, 90); g.lineTo(380, 500); g.moveTo(380, 90); g.lineTo(120, 500); g.stroke(); g.lineWidth = 16; g.beginPath(); g.arc(840, 190, 70, Math.PI * 1.1, Math.PI * 2.55); g.lineTo(840, 360); g.stroke(); g.fillStyle = '#e8483a'; g.beginPath(); g.arc(840, 440, 14, 0, 6.3); g.fill();
  M(box(5.6, 3.0, .12, .03), toon('#8a5a2c'), 1.2, 2.8, BACK + .08, { px: 2.6 });
  const bp = new THREE.Mesh(new THREE.PlaneGeometry(5.3, 2.7), flat({ map: tex(cb) })); bp.position.set(1.2, 2.8, BACK + .15); scene.add(bp);
  M(box(5.6, .1, .24, .02), toon('#8a5a2c'), 1.2, 1.28, BACK + .2, { px: 2 }); for (const x of [.4, .9]) M(box(.18, .05, .06, .01), toon('#f4f0e0'), x, 1.36, BACK + .22, { px: 1.2 });
  // window (left)
  sky([[0, '#bfe0f0'], [1, '#fdf2c8']], null, BACK + .02, 2.0, 2.4, 2.9).position.x = -3.4;
  M(box(2.3, 2.7, .1, .02), toon('#f2e9d6'), -3.4, 2.9, BACK + .06, { px: 2.2, recv: false }); const wg = new THREE.Mesh(new THREE.PlaneGeometry(2.0, 2.4), flat({ color: '#d8f0ff', transparent: true, opacity: .0 })); scene.add(wg);
  const shl = new THREE.PointLight('#fff0c0', 2.2, 12, 1.4); shl.position.set(-3.4, 3, -2); scene.add(shl);
  // shelves + flasks (left wall)
  for (const y of [1.8, 3.1]) { M(box(2.2, .09, .5, .02), toon('#a8682c'), -3.4, y, BACK + .3, { px: 2 }); }
  flask(-4.1, 1.85, BACK + .35, .9, '#ee8a2a'); flask(-3.55, 1.85, BACK + .35, .85, '#f4cf3a', 'cone'); flask(-3.0, 1.85, BACK + .35, .8, '#e85a3a'); flask(-4.0, 3.15, BACK + .35, .85, '#c8e07a'); flask(-3.3, 3.15, BACK + .35, .9, '#f4cf3a', 'cone');
  // benches
  for (const [bx, bz, bwid] of [[-3.0, -1.6, 2.4], [3.3, -2.3, 2.0]]) { M(box(bwid, .12, 1.0, .03), toon('#9a5a28'), bx, 1.05, bz, { px: 2.6 }); for (const sx of [-1, 1]) for (const sz of [-1, 1]) M(box(.12, 1.0, .12, .02), toon('#7a4218'), bx + sx * (bwid / 2 - .15), .5, bz + sz * .35, { px: 2 }); }
  flask(-3.6, 1.11, -1.6, 1.15, '#ee8a2a', 'cone'); flask(-2.4, 1.11, -1.5, .7, '#f4cf3a'); flask(-2.0, 1.11, -1.7, .6, '#c8e07a');
  M(new THREE.CylinderGeometry(.14, .2, .12, 14), toon('#44444e'), -3.0, 1.17, -1.5, { px: 2 }); M(new THREE.CylinderGeometry(.05, .05, .26, 10), toon('#7a7a88'), -3.0, 1.34, -1.5, { px: 1.6 }); const fc = new THREE.Mesh(new THREE.ConeGeometry(.07, .24, 8), flat({ color: '#ffb040' })); fc.position.set(-3.0, 1.55, -1.5); scene.add(fc);
  CAM = { p: [.4, 1.9, 8.2], l: [.4, 1.75, 0], fov: 58 };
  if (WITH) human('scientist', { expr: 'neutral', armL: [.35, 1.2], armR: [2.0, .4], look: .6 }, SZ.scientist, 0, 0, 1.2); };
LOC.D = () => { // savanna
  scene.background = new THREE.Color('#fbe9a0');
  sky([[0, '#f9d86a'], [.55, '#fbe9a0'], [1, '#fdf2c8']], [150, 300, 60, 'rgba(255,250,200,.95)'], -75, 200, 230, 36);
  lightsStd('#fff0c0', '#d09a40', '#fff2c0', 1.3, [-10, 9, 3], [0, 0, 0]);
  ground(140, 90, strokeTex('#e8a830', ['#f6dc78', '#a86a14', '#f0c850'], 1024, 1024, 3200, [10, 8], 60, -1.4), 0, 0, -20);
  const path = new THREE.Mesh(new THREE.PlaneGeometry(40, 3.4), flat({ color: '#c9842a', transparent: true, opacity: .45 })); path.rotation.x = -Math.PI / 2; path.position.set(0, .012, 1.4); scene.add(path);
  for (let i = 0; i < 6; i++) { const m = new THREE.Mesh(new THREE.SphereGeometry(10 + rnd() * 6, 18, 10), toon(i % 2 ? '#9fb0b8' : '#b4bcb0')); m.scale.set(2, .45, 1); m.position.set(-40 + i * 16, -1, -52 - rnd() * 8); ink(m, 2.4); scene.add(m); }
  for (const [x, z, k] of [[-8, -14, 1.4], [6, -20, 1.0], [-1, -30, .9], [14, -12, 1.5], [-16, -26, 1.2], [0, -48, .8]]) acacia(x, 0, z, k);
  for (const [x, z, k, s] of [[-6.2, 4.6, 2.0, 3], [7.0, 4.8, 1.9, 9], [-1.5, -4.5, 1.4, 5], [4.5, -7, 1.5, 7], [-8.5, -2.5, 1.8, 12]]) thornBush(x, 0, z, k, s);
  { const sg = new THREE.Mesh(new THREE.CircleGeometry(3.2, 40), flat({ color: '#fffbe0' })); sg.position.set(-9, 12, -60); scene.add(sg); } tufts(150, -14, 14, -14, -1.4, 0, ['#f6dc78', '#c8901c', '#f0c850'], .35, .9); tufts(60, -14, 14, 4.2, 8, 0, ['#f6dc78', '#c8901c', '#f0c850'], .35, .9);
  CAM = { p: [0, 1.5, 9.5], l: [0, 2.4, 0], fov: 58 };
  if (WITH) lion({ walk: .8, stride: 1, bob: 1, tail: .4 }, 1, -.3, 0, 1.0); };
// ---------- PROPS sheet ----------
LOC.P = () => {
  scene.background = new THREE.Color('#e9b87a'); lightsStd('#fff0d8', '#c8905a', '#ffe0b0', 1.5, [-6, 9, 8], [0, 0, 0]);
  const bgm = new THREE.Mesh(new THREE.PlaneGeometry(40, 40), flat({ map: gradTex([[0, '#f6d9a0'], [1, '#d9985a']], 8, 256) })); bgm.position.set(0, 8, -3); scene.add(bgm);
  const fl = new THREE.Mesh(new THREE.PlaneGeometry(30, 30), toon('#d9a064')); fl.rotation.x = -Math.PI / 2; fl.position.y = -.01; fl.receiveShadow = true; scene.add(fl);
  const sl = (i) => [(i % 3 - 1) * 3.7, 12.6 - Math.floor(i / 3) * 3.6];
  const place = (g, i, nm, dy = 0) => { const [x, y] = sl(i); const base = new THREE.Mesh(new THREE.CylinderGeometry(1.3, 1.4, .1, 28), toon('#8a5a30')); base.position.set(x, y - 1.15, 0); ink(base, 2); scene.add(base); g.position.set(x, y - 1.1 + dy, 0); scene.add(g); label(nm, x, y - 1.75, .9, 2.6); };
  { const g = new THREE.Group(); const b = new THREE.Mesh(box(1.1, 1.5, .08, .04), toon('#a8682c')); b.castShadow = true; ink(b, 2.4); b.position.y = .95; g.add(b); const p = new THREE.Mesh(box(.94, 1.3, .04, .01), toon('#f6f2e4')); p.position.set(0, .95, .06); ink(p, 1.4); g.add(p); const cl = new THREE.Mesh(box(.4, .2, .1, .02), toon('#7a7a88')); cl.position.set(0, 1.7, .05); ink(cl, 1.8); g.add(cl); for (let i = 0; i < 6; i++) { const ln = new THREE.Mesh(box(.7 - (i % 2) * .22, .03, .01, .005), flat({ color: '#4a5a8a' })); ln.position.set(-.05, 1.4 - i * .2, .09); g.add(ln); } g.rotation.y = -.35; place(g, 0, 'Clipboard'); }
  { const g = new THREE.Group(); const a = qmark('#1a1330', 1.1), b = qmark('#e8483a', 1.1); a.position.x = -.6; b.position.x = .7; g.add(a, b); g.position.y = .1; place(g, 1, 'Question marks'); }
  { const g = new THREE.Group(); flask(-.7, 0, 0, 1.4, '#ee8a2a'); const f2 = flask(0, 0, 0, 1.3, '#f4cf3a', 'cone'), f3 = flask(.75, 0, 0, 1.2, '#c8e07a'); [f2, f3].forEach(f => { scene.remove(f); g.add(f); }); const fa = scene.children[scene.children.length - 1]; place(g, 2, 'Flasks'); scene.children.filter(o => o.isGroup && o.position.y === 0 && o.position.x === -.7).forEach(o => { scene.remove(o); g.add(o); }); }
  { const g = new THREE.Group(); const b = new THREE.Mesh(new THREE.CylinderGeometry(.5, .7, .25, 18), toon('#44444e')); b.position.y = .13; ink(b, 2.2); g.add(b); const t = new THREE.Mesh(new THREE.CylinderGeometry(.14, .14, .7, 12), toon('#7a7a88')); t.position.y = .6; ink(t, 2); g.add(t); const f = new THREE.Mesh(new THREE.ConeGeometry(.18, .55, 10), flat({ color: '#ffb040' })); f.position.y = 1.2; g.add(f); const f2 = new THREE.Mesh(new THREE.ConeGeometry(.09, .3, 8), flat({ color: '#fff0a0' })); f2.position.y = 1.12; g.add(f2); place(g, 3, 'Burner + flame'); }
  { const g = thornBush(0, 0, 0, 1.5, 4); scene.remove(g); place(g, 4, 'Thorn bush'); }
  { const g = new THREE.Group(); g.add(new THREE.Mesh(blobby(1, 3, 2), toon('#b86a38'))); const m = g.children[0]; m.castShadow = true; ink(m, 2.6); m.position.y = .8; const m2 = new THREE.Mesh(blobby(.6, 5, 2), toon('#c07a44')); m2.position.set(1.0, .45, .3); ink(m2, 2.4); g.add(m2); g.scale.setScalar(.9); place(g, 5, 'Boulders'); }
  { const g = acacia(0, 0, 0, .75); scene.remove(g); place(g, 6, 'Acacia tree'); }
  { const g = pine(0, 0, 0, 2.6, '#3a5a38'); scene.remove(g); place(g, 7, 'Pine tree'); }
  { const g = new THREE.Group(); for (let j = 0; j < 14; j++) { const h = .8 + rnd() * .9; const c = new THREE.Mesh(new THREE.ConeGeometry(.07, h, 4), toon(j % 2 ? '#d8a840' : '#f0c850')); c.position.set((rnd() - .5) * .8, h / 2, (rnd() - .5) * .5); c.rotation.z = (rnd() - .5) * .5; ink(c, 1.2); g.add(c); } place(g, 8, 'Grass tufts'); }
  { const g = new THREE.Group(); const t = new THREE.Mesh(new THREE.CylinderGeometry(.9, .9, 1.1, 20, 1, false, 0, Math.PI * 2), toon('#e8892f')); t.position.y = .9; t.castShadow = true; ink(t, 2.4); g.add(t); const sp = [[-.5, 1.1], [.3, 1.35], [.6, .8], [-.2, .6], [-.6, .55]]; sp.forEach(([a, b]) => { const s = new THREE.Mesh(new THREE.SphereGeometry(.12, 8, 6), flat({ color: '#6a3410' })); s.scale.set(1.3, .8, .4); s.position.set(a, b, .88); g.add(s); }); place(g, 9, 'Fur tunic'); }
  CAM = { p: [0, 7.0, 24], l: [0, 6.6, 0], fov: 47 }; };
// ---------- CAST sheet ----------
LOC.K = () => {
  scene.background = new THREE.Color('#e9b87a'); lightsStd('#fff0d8', '#c8905a', '#ffe0b0', 1.4, [-6, 9, 8], [0, 0, 0]);
  const bgm = new THREE.Mesh(new THREE.PlaneGeometry(40, 40), flat({ map: gradTex([[0, '#f6d9a0'], [1, '#d9985a']], 8, 256) })); bgm.position.set(0, 8, -4); scene.add(bgm);
  const fl = new THREE.Mesh(new THREE.PlaneGeometry(30, 30), toon('#d9a064')); fl.rotation.x = -Math.PI / 2; fl.receiveShadow = true; scene.add(fl);
  const row = (list, z, y) => list.forEach(([fn, nm, x]) => { fn(x, y, z); label(nm, x, y - .35, z + .6, 1.9); });
  row([[(x, y, z) => ape('chimp', {}, SZ.chimp, x, y, z), 'Chimp', -1.7], [(x, y, z) => ape('gorilla', {}, SZ.gorilla, x, y, z), 'Gorilla', 0], [(x, y, z) => ape('orang', {}, SZ.orang, x, y, z), 'Orangutan', 1.7]], 0, 7.0);
  row([[(x, y, z) => human('youman', { expr: 'neutral' }, SZ.youman, x, y, z), '"You" (hoodie)', -1.7], [(x, y, z) => human('caveman', { expr: 'worry' }, SZ.caveman, x, y, z), 'Caveman', 0], [(x, y, z) => human('scientist', { expr: 'neutral' }, SZ.scientist, x, y, z), 'Scientist', 1.7]], 0, 3.2);
  lion({ walk: .8, stride: 1, bob: 1, tail: .4 }, .9, -.2, -0.0, 0.5); label('Lion', -.2, -.35, 1.1, 1.9);
  CAM = { p: [0, 3.9, 12.5], l: [0, 3.7, 0], fov: 46 }; };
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
const WORDS=[["...from",0,.3],["some",.3,.54],["random",.54,.84],["design.",.84,1.24],["They",1.76,1.78],["are",1.78,1.88],["the",1.88,1.98],["ruins",1.98,2.24],["of",2.24,2.46],["a",2.46,2.58],["fur",2.58,2.76],["coat",2.76,3.04],["your",3.04,3.24],["ancestors",3.24,3.66],["wore",3.66,4.02],["for",4.02,4.18],["millions",4.18,4.44],["of",4.44,4.72],["years.",4.72,5.0],["Every",5.5,5.72],["primate",5.72,6.12],["on",6.12,6.36],["Earth",6.36,6.54],["is",6.54,6.74],["covered",6.74,6.98],["in",6.98,7.16],["thick",7.16,7.38],["fur.",7.38,7.68],["Chimps,",8.28,8.6],["gorillas,",8.84,9.12],["orangutans.",9.64,10.14],["Every",10.58,10.76],["single",10.76,11],["one.",11,11.36],["Except",11.94,11.96],["you,",11.96,12.28],["among",12.6,12.78],["all",12.78,12.98],["the",12.98,13.1],["primates",13.1,13.44],["that",13.44,13.7],["have",13.7,13.8],["ever",13.8,13.96],["lived.",13.96,14.26],["Humans",14.84,15.08],["are",15.08,15.32],["the",15.32,15.4],["only",15.4,15.58],["ones",15.58,15.86],["who",15.86,16],["are",16,16.1],["essentially",16.1,16.4],["naked.",16.4,16.78],["And",17.42,17.52],["for",17.52,17.62],["over",17.62,17.82],["a",17.82,17.98],["century,",17.98,18.3],["nobody",18.66,18.8],["could",18.8,19.1],["figure",19.1,19.26],["out",19.26,19.48],["why.",19.48,19.78],["Think",20.46,20.58],["about",20.58,20.82],["how",20.82,20.98],["strange",20.98,21.34],["this",21.34,21.54],["really",21.54,21.76],["is.",21.76,22.1],["Fur",22.58,22.74],["protects",22.74,23.16],["animals",23.16,23.48],["from",23.48,23.78],["the",23.78,23.92],["sun.",23.92,24.12]];
const CH=[];{let cur=[];WORDS.forEach((w,i)=>{cur.push(i);const end=/[.,]$/.test(w[0]);if(cur.length>=3||end||(cur.length==2&&WORDS[i+1]&&WORDS[i+1][1]-w[2]>.5)){CH.push(cur);cur=[];}});if(cur.length)CH.push(cur);}

const FPS=30,DUR=24.9;
const cl=(v,a,b)=>Math.max(a,Math.min(b,v)),ss=(a,b,t)=>{const u=cl((t-a)/(b-a),0,1);return u*u*(3-2*u)},lerp=(a,b,u)=>a+(b-a)*u;
const blink=(t,o=0)=>((t+o)%3.4)<.14?1:0;
// ---- build the four worlds ----
const SC={},CM={};
for(const k of ['A','B','C','D']){scene=new THREE.Scene();LOC[k]();SC[k]=scene;CM[k]=CAM;}
{scene=SC.A;tufts(26,-4,4,3.6,6.5,0,['#c8a050','#9a7a30','#e0c070'],.3,.7);}
// ---- actors (animated 2D cards in the 3D worlds) ----
const ACT=[];
function actor(sc,w,h,foot,cw,ch,drawFn,x,y,z,r){const cv=mkc(cw,ch),g=cv.getContext('2d');const t=new THREE.CanvasTexture(cv);t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=8;
  const m=new THREE.Mesh(new THREE.PlaneGeometry(w,h),new THREE.MeshBasicMaterial({map:t,transparent:true,alphaTest:.04,side:THREE.DoubleSide}));
  const b=new THREE.Mesh(new THREE.PlaneGeometry(w*.95,w*.45),BLOB);b.rotation.x=-Math.PI/2;b.renderOrder=1;sc.add(m,b);
  const a={m,b,g,t,cw,ch,w,h,foot,drawFn,x,y,z,r,sc,vis:true,
    set(pose,tm){g.clearRect(0,0,cw,ch);drawFn(g,pose,tm);t.needsUpdate=true;},
    put(x,z,y=0){a.x=x;a.z=z;a.y=y;m.position.set(x,y+h*(.5-foot),z);b.position.set(x,y+.016,z+.02);}};
  a.put(x,z,y);ACT.push(a);return a;}
const SZ2={chimp:.78,gorilla:.9,orang:.84,youman:.95,caveman:1,scientist:1};
const mkH=(sc,n,s,x,z)=>actor(sc,1.2*s,2*s,.025,600,1000,(g,p,t)=>CHARS.draw(g,n,p,t),x,0,z,.45*s);
const mkA=(sc,k,s,x,z)=>actor(sc,1.2*s,2*s,.025,600,1000,(g,p)=>ANIMALS.ape(g,k,p),x,0,z,.45*s);
const chimp=mkA(SC.A,'chimp',SZ2.chimp,-2.0,1.9),gor=mkA(SC.A,'gorilla',SZ2.gorilla,-.75,1.6),ora=mkA(SC.A,'orang',SZ2.orang,.5,2.0),man=mkH(SC.A,'youman',SZ2.youman,1.75,1.7);
const chimpB=mkA(SC.B,'chimp',SZ2.chimp,-1.25,1.5),cave=mkH(SC.B,'caveman',SZ2.caveman,1.2,1.0);
const sci=mkH(SC.C,'scientist',1,.6,1.2);
const lionA=actor(SC.D,2.6,1.82,.1,1000,700,(g,p)=>{ANIMALS.lion(g,p);g.fillStyle='#efe8d6';g.strokeStyle='#2a1c0c';g.lineWidth=2;for(const [a,b,r] of [[330,400,-.4],[420,380,.2],[260,420,-.8],[500,420,.5]]){g.save();g.translate(a,b);g.rotate(r);g.beginPath();g.moveTo(0,0);g.lineTo(-8,-34);g.lineTo(8,-2);g.closePath();g.fill();g.stroke();g.restore();}},-3.5,0,1.2,1.3);
const qm=qmark('#1a1330',1.15);SC.B.add(qm);
// ---- shot logic ----
const SHOTS=[{id:'A',t0:0,t1:3.133},{id:'B',t0:3.133,t1:7.833},{id:'C',t0:7.833,t1:12.5},{id:'B2',t0:12.5,t1:17.17},{id:'D',t0:17.17,t1:DUR}];
function shot(id,t){let sc,cam;
 if(id==='A'){sc=SC.A;const u=ss(0,3.133,t);
  const bl=(o)=>blink(t,o);chimp.set({blink:bl(0),look:0},t);gor.set({blink:bl(1)},t);ora.set({blink:bl(2),look:-.3},t);man.set({expr:'neutral',blink:bl(.5),lean:Math.sin(t*2)*.02},t);
  cam={p:[lerp(.3,.1,u),lerp(1.5,1.4,u),lerp(10.6,8.7,u)],l:[-.1,lerp(1.9,1.75,u),1.5],fov:58};}
 else if(id==='B'||id==='B2'){sc=SC.B;const b2=id==='B2',l=b2?(t-12.5)/4.67:(t-3.133)/4.7;
  let cp={blink:blink(t),lean:Math.sin(t*2)*.02,expr:'worry'};let ap={blink:blink(t,1),look:.3};
  if(!b2){cp.armR=[1.2,.6];ap.look=-.6;}
  else{cp.expr=t<14.8?'worry':(t<16.3?'surprise':'scared');if(t>15.0&&t<16.6){cp.armL=[.5,.9];cp.armR=[-.5,.9];}if(t>15.4)ap.expr='worry';ap.look=t>14.8?-.8:.3;}
  cave.set(cp,t);chimpB.set(ap,t);
  const a=b2?ss(0,1,l):0;qm.visible=!b2;if(!b2){const s=ss(3.9,4.25,t)*(1-ss(7.4,7.7,t));qm.scale.setScalar(Math.max(.001,1.15*s));qm.position.set(1.2,2.55+(1-ss(3.9,4.25,t))*.3,1.0);qm.rotation.z=Math.sin(t*5)*.06;}
  cam={p:[lerp(b2?.5:0,b2?-.2:.3,l),lerp(1.9,1.8,l),lerp(8.6,6.9,l)],l:[.1,2.0,0],fov:56};}
 else if(id==='C'){sc=SC.C;const l=(t-7.833)/4.667;
  let p={expr:t<12?'neutral':'worry',blink:blink(t),lean:Math.sin(t*2)*.015,armL:[.35,1.2]};
  if(t>8.2&&t<11.4){p.armR=[2.0+Math.sin(t*5)*.12,.4];p.look=.6;}else if(t>11.9){p.armR=[2.7,.9];p.look=0;}else{p.armR=[.3,.3];p.look=.3;}
  sci.set(p,t);{const sp=CHARS.SPECS.scientist,gm=CHARS.geometry(sp,Object.assign({armL:[.12,.1],armR:[.12,.1]},p)),P=CHARS.armPts(sp,Object.assign({armL:[.12,.1],armR:[.12,.1]},p),-1,gm),g=sci.g;g.save();g.translate(300,975);g.scale(sp.scale||1,sp.scale||1);g.translate(-300,-975);g.translate(P.hx,P.hy);g.rotate(-.12);g.fillStyle='#a8682c';g.strokeStyle='#1a1330';g.lineWidth=5;g.fillRect(-46,-62,92,124);g.strokeRect(-46,-62,92,124);g.fillStyle='#f6f2e4';g.fillRect(-37,-52,74,104);g.strokeStyle='#4a5a8a';g.lineWidth=3;for(let i=0;i<5;i++){g.beginPath();g.moveTo(-28,-36+i*20);g.lineTo(28-(i%2)*12,-36+i*20);g.stroke();}g.restore();sci.t.needsUpdate=true;}
  cam={p:[lerp(.4,.9,l),lerp(1.5,1.45,l),lerp(7.0,5.4,l)],l:[lerp(.8,1.0,l),1.45,0],fov:58};}
 else{sc=SC.D;const l=(t-17.17)/(DUR-17.17),wx=lerp(-3.8,4.6,l);lionA.set({walk:t*5.2,stride:1,bob:1,blink:blink(t),tail:Math.sin(t*3)},t);lionA.put(wx,1.2);
  cam={p:[lerp(-1.6,5.8,l)+.0,1.35,10.2],l:[wx+lerp(.9,.2,l),1.15,1.2],fov:56};}
 return {sc,cam};}
function renderShot(id,t){const {sc,cam}=shot(id,t);
 camera.position.set(...cam.p);camera.fov=cam.fov;camera.updateProjectionMatrix();camera.up.set(0,1,0);camera.lookAt(...cam.l);camera.updateMatrixWorld();
 for(const a of ACT)if(a.sc===sc){a.m.rotation.y=Math.atan2(camera.position.x-a.m.position.x,camera.position.z-a.m.position.z);}
 qm.rotation.y=Math.atan2(camera.position.x-1.2,camera.position.z-1.0);
 renderer.setRenderTarget(rt);renderer.setClearColor('#1a1330');renderer.clear();renderer.render(sc,camera);
 post.uniforms.focus.value=camera.position.distanceTo(new THREE.Vector3(...cam.l));post.uniforms.aperture.value=.55;post.uniforms.maxR.value=20;
 renderer.setRenderTarget(null);renderer.render(pscene,pcam);}
// ---- output canvas (dissolves + subtitles) ----
const out=document.createElement('canvas');out.width=W;out.height=H;document.body.prepend(out);const oc=out.getContext('2d');renderer.domElement.style.display='none';
const hold=document.createElement('canvas');hold.width=W;hold.height=H;const hc=hold.getContext('2d');
function sub(t){let ci=-1;for(let i=0;i<CH.length;i++){const f=WORDS[CH[i][0]][1],nx=CH[i+1]?WORDS[CH[i+1][0]][1]:DUR;const e=Math.min(nx,WORDS[CH[i][CH[i].length-1]][2]+.35);if(t>=f-.02&&t<e){ci=i;break;}}
 if(ci<0)return;const ids=CH[ci];const ws=ids.map(i=>WORDS[i][0].replace(/^\.\.\./,'').replace(/[.,]$/,'').toUpperCase());let cur=0;ids.forEach((id,k)=>{if(t>=WORDS[id][1])cur=k;});
 const y=1500;oc.save();oc.font='900 92px "Arial Black",Impact,sans-serif';oc.textAlign='left';oc.lineJoin='round';oc.miterLimit=2;
 // wrap to 2 lines if too wide
 let wd=ws.map(w=>oc.measureText(w+' ').width),tot=wd.reduce((a,b)=>a+b,0)-oc.measureText(' ').width;let lines=[[...ws.keys()]];if(tot>980){lines=[[0],[...ws.keys()].slice(1)];}
 const pop=1+.06*(1-ss(0,.12,t-WORDS[ids[0]][1]));oc.translate(W/2,y);oc.scale(pop,pop);oc.translate(-W/2,-y);
 lines.forEach((ln,li)=>{const lw=ln.reduce((a,k)=>a+wd[k],0)-oc.measureText(' ').width;let px=W/2-lw/2;ln.forEach(k=>{oc.lineWidth=20;oc.strokeStyle='#000';oc.strokeText(ws[k],px,y+li*110);oc.fillStyle=k===cur?'#ffd900':'#fff';oc.fillText(ws[k],px,y+li*110);px+=wd[k];});});oc.restore();}
window.renderFrame=f=>{const t=f/FPS;const s=SHOTS.find(s=>t>=s.t0&&t<s.t1)||SHOTS[4];
 const DIS=[[12.5,12.8,'C','B2'],[17.17,17.47,'B2','D']];const d=DIS.find(d=>t>=d[0]&&t<d[1]);
 if(d){renderShot(d[2],d[2]==='C'?Math.min(t,12.499):Math.min(t,17.169));hc.drawImage(renderer.domElement,0,0);renderShot(d[3],t);oc.globalAlpha=1;oc.drawImage(hold,0,0);oc.globalAlpha=ss(d[0],d[1],t);oc.drawImage(renderer.domElement,0,0);oc.globalAlpha=1;}
 else{renderShot(s.id,t);oc.drawImage(renderer.domElement,0,0);}
 sub(t);};
window.__ready=true;
