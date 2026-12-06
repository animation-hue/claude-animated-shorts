import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { toon, part, lantern } from './c3d.js';
const rb = (w, h, d, r = .03) => new RoundedBoxGeometry(w, h, d, 3, Math.min(r, w / 2.1, h / 2.1, d / 2.1));
const cyl = (a, b, h, s = 20) => new THREE.CylinderGeometry(a, b, h, s);
const sph = r => new THREE.SphereGeometry(r, 24, 18);
const tor = (r, t, arc = Math.PI * 2) => new THREE.TorusGeometry(r, t, 10, 28, arc);
const iron = () => toon('#3a3a44'), brass = () => toon('#b08a3a'), rust = () => toon('#6a4a34');
export const PROPS = {};
// 1. the old key (the story's hero prop)
PROPS.old_key = () => { const g = new THREE.Group(), m = toon('#4a4038');
  part(g, tor(.28, .07), m, 0, .85, 0, { px: 2.4 }); part(g, tor(.12, .04), m, 0, .85, 0, { px: 1.6 });
  part(g, cyl(.06, .06, 1.5, 12), m, 0, 0, 0, { px: 2.4 }); part(g, rb(.34, .1, .1, .03), m, .17, -.55, 0, { px: 2 }); part(g, rb(.26, .1, .1, .03), m, .13, -.75, 0, { px: 2 }); part(g, rb(.14, .1, .1, .03), m, .07, -.35, 0, { px: 2 });
  part(g, sph(.08), m, 0, .35, 0, { px: 2 }); part(g, cyl(.09, .09, .1, 14), m, 0, .3, 0, { px: 2 });
  g.userData.fit = 2.2; return g; };
// 2. padlock + chain (tehkhana door)
PROPS.padlock_chain = () => { const g = new THREE.Group();
  part(g, rb(.9, .8, .35, .12), toon('#6a6a72'), 0, -.1, 0, { px: 2.6 }); part(g, tor(.3, .09, Math.PI), toon('#9a9aa4'), 0, .3, 0, { px: 2.2 }); part(g, cyl(.07, .07, .16, 10), toon('#14141a'), 0, -.15, .19, { rot: [Math.PI / 2, 0, 0], px: 1.4 }); part(g, rb(.05, .22, .04, .01), toon('#14141a'), 0, -.28, .2, { ink: false });
  for (let i = 0; i < 6; i++) { const t = new THREE.Mesh(tor(.13, .04), iron()); t.scale.set(1, 1.5, 1); t.position.set(-.55 - i * .2, .62 - i * .08, 0); t.rotation.y = i % 2 ? Math.PI / 2 : 0; g.add(t); const t2 = t.clone(); t2.position.x *= -1; g.add(t2); }
  g.userData.fit = 3; return g; };
// 3. door lock plate with ONLY the key hanging (proof someone vanished)
PROPS.key_in_lock = () => { const g = new THREE.Group();
  part(g, rb(1.1, 1.5, .12, .05), toon('#2a2a30'), 0, 0, 0, { px: 2.4 }); for (const [x, y] of [[-.4, .6], [.4, .6], [-.4, -.6], [.4, -.6]]) part(g, sph(.05), toon('#8a8a92'), x, y, .08, { ink: false });
  part(g, cyl(.14, .14, .08, 16), toon('#0e0e12'), 0, 0, .09, { rot: [Math.PI / 2, 0, 0], px: 1.6 });
  const k = PROPS.old_key(); k.scale.setScalar(.5); k.position.set(0, -.75, .12); const pv = new THREE.Group(); pv.add(k); pv.position.set(0, 0, 0); pv.rotation.z = .08; g.add(pv);
  g.userData.fit = 2.2; return g; };
// 4. black cat (scare 1)
PROPS.black_cat = () => { const g = new THREE.Group(), b = toon('#15151a');
  part(g, new THREE.SphereGeometry(.5, 24, 18), b, 0, .5, 0, { scale: [1, .9, 1.4], px: 2.6 }); part(g, sph(.32), b, 0, .95, .55, { px: 2.6 });
  for (const s of [-1, 1]) { part(g, new THREE.ConeGeometry(.1, .22, 4), b, s * .17, 1.25, .5, { px: 2 }); part(g, new THREE.CylinderGeometry(.09, .1, .5, 10), b, s * .22, .22, .6, { px: 2 }); part(g, new THREE.CylinderGeometry(.1, .11, .45, 10), b, s * .26, .22, -.45, { px: 2 });
    const e = new THREE.Mesh(new THREE.SphereGeometry(.06, 12, 10), new THREE.MeshBasicMaterial({ color: '#d8ff3a' })); e.scale.set(1, 1.6, .5); e.position.set(s * .12, 1.0, .84); g.add(e); const p = new THREE.Mesh(new THREE.SphereGeometry(.02, 8, 6), new THREE.MeshBasicMaterial({ color: '#000' })); p.scale.set(.5, 2.4, .5); p.position.set(s * .12, 1.0, .875); g.add(p); }
  part(g, new THREE.CylinderGeometry(.06, .05, 1.0, 10), b, 0, .95, -.75, { rot: [-.5, 0, 0], px: 2 }); const gl = new THREE.PointLight('#d8ff3a', .6, 3); gl.position.set(0, 1, 1); g.add(gl);
  g.userData.fit = 2; return g; };
// 5. payal (anklets with ghungroo)
PROPS.payal = () => { const g = new THREE.Group(), s = toon('#c9ccd4');
  for (const [dx, dz] of [[-.55, 0], [.55, 0]]) { const r = new THREE.Group(); r.position.set(dx, 0, dz); g.add(r); part(r, tor(.4, .045), s, 0, 0, 0, { rot: [Math.PI / 2, 0, 0], px: 2 }); for (let i = 0; i < 14; i++) { const a = i / 14 * Math.PI * 2; part(r, sph(.075), toon('#e6e8ee'), Math.cos(a) * .4, -.1 - (i % 2) * .02, Math.sin(a) * .4, { px: 1.8 }); part(r, cyl(.006, .006, .09, 4), s, Math.cos(a) * .4, -.03, Math.sin(a) * .4, { ink: false }); } }
  g.rotation.x = .5; const w = new THREE.Group(); w.add(g); w.userData.fit = 2.4; return w; };
// 6. well bucket + rope
PROPS.well_bucket = () => { const g = new THREE.Group();
  part(g, new THREE.CylinderGeometry(.42, .32, .55, 20, 1, true), toon('#6a4a34', { side: THREE.DoubleSide }), 0, 0, 0, { px: 2.4 }); part(g, cyl(.32, .32, .04, 20), toon('#4a3020'), 0, -.27, 0, { px: 1.6 }); for (const y of [-.15, .15]) part(g, tor(.38, .02), iron(), 0, y, 0, { rot: [Math.PI / 2, 0, 0], ink: false });
  part(g, tor(.4, .025, Math.PI), iron(), 0, .27, 0, { px: 1.6 }); part(g, cyl(.025, .025, 1.1, 6), toon('#a8885a'), 0, .95, 0, { ink: false }); g.userData.fit = 2.3; return g; };
// 7. phone with torch beam
PROPS.phone_torch = () => { const g = new THREE.Group();
  part(g, rb(.55, 1.1, .08, .08), toon('#16161c'), 0, 0, 0, { px: 2.4 }); part(g, rb(.48, 1.0, .02, .05), new THREE.MeshBasicMaterial({ color: '#7ab0ff' }), 0, 0, .05, { ink: false }); part(g, sph(.04), toon('#fff6c0'), .15, .46, -.06, { px: 1.4 });
  const bm = new THREE.Mesh(new THREE.ConeGeometry(.5, 1.8, 20, 1, true), new THREE.MeshBasicMaterial({ color: '#fff2c0', transparent: true, opacity: .22, side: THREE.DoubleSide, depthWrite: false })); bm.rotation.x = -Math.PI / 2; bm.position.set(.15, .46, -1); g.add(bm);
  g.userData.fit = 2.2; return g; };
// 8. car key fob (final sting)
PROPS.car_key = () => { const g = new THREE.Group();
  part(g, rb(.5, .9, .14, .1), toon('#1c1c22'), 0, 0, 0, { px: 2.4 }); for (const [y, c] of [[.18, '#cc3a3a'], [-.02, '#8a8a92'], [-.22, '#8a8a92']]) part(g, cyl(.07, .07, .04, 14), toon(c), 0, y, .09, { rot: [Math.PI / 2, 0, 0], ink: false });
  part(g, tor(.1, .025), iron(), 0, .55, 0, { px: 1.6 }); part(g, rb(.1, .5, .04, .02), toon('#9a9aa4'), 0, -.7, 0, { px: 1.6 }); g.userData.fit = 2.2; return g; };
// 9. saree scrap
PROPS.saree_scrap = () => { const g = new THREE.Group(), c = toon('#8a1f2a', { side: THREE.DoubleSide });
  const gm = new THREE.PlaneGeometry(1.4, 1, 24, 12), p = gm.attributes.position; for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i); p.setZ(i, Math.sin(x * 4 + y * 2) * .12 + Math.sin(y * 7) * .05); if (y < -.35) p.setY(i, y - Math.abs(Math.sin(x * 9)) * .12); } gm.computeVertexNormals();
  part(g, gm, c, 0, 0, 0, { px: 2.2 }); part(g, rb(1.4, .06, .02, .01), toon('#d8b04a'), 0, .45, .06, { ink: false }); part(g, rb(1.4, .05, .02, .01), toon('#d8b04a'), 0, .38, .06, { ink: false }); g.userData.fit = 2.2; return g; };
// 10. old photo frame (cracked)
PROPS.old_photo = () => { const g = new THREE.Group();
  part(g, rb(1.0, 1.3, .1, .04), toon('#3a2616'), 0, 0, 0, { px: 2.4 }); part(g, rb(.82, 1.1, .02, .01), toon('#a89c7c'), 0, 0, .06, { ink: false });
  part(g, sph(.12), toon('#6a5a46'), 0, .15, .08, { ink: false }); part(g, new THREE.CylinderGeometry(.16, .22, .45, 10), toon('#6a5a46'), 0, -.2, .08, { ink: false });
  const cr = new THREE.Mesh(new THREE.PlaneGeometry(.02, 1.2), new THREE.MeshBasicMaterial({ color: '#1a1410' })); cr.position.set(.1, 0, .075); cr.rotation.z = .3; g.add(cr); g.userData.fit = 2; return g; };
// 11. lantern (shared with characters)
PROPS.lantern = () => { const g = new THREE.Group(), l = lantern(); l.scale.setScalar(2.2); g.add(l); const pl = new THREE.PointLight('#ffa23a', 1.5, 5); pl.position.set(0, 0, 1); g.add(pl); g.userData.fit = 2; return g; };
// 12. reversed wet footprints
PROPS.footprints = () => { const g = new THREE.Group();
  for (let i = 0; i < 4; i++) { const f = new THREE.Group(); f.position.set((i % 2 ? .3 : -.3), 0, -i * .7); f.rotation.y = Math.PI; g.add(f); const mat = new THREE.MeshBasicMaterial({ color: '#0e1830' }); const sole = new THREE.Mesh(new THREE.CircleGeometry(.16, 16), mat); sole.scale.set(.8, 1.7, 1); sole.rotation.x = -Math.PI / 2; f.add(sole); for (let t = 0; t < 5; t++) { const to = new THREE.Mesh(new THREE.CircleGeometry(.04 - t * .004, 10), mat); to.rotation.x = -Math.PI / 2; to.position.set(-.1 + t * .05, 0, -.36 - Math.abs(t - 2) * -.0); f.add(to); } }
  const fl = new THREE.Mesh(new THREE.PlaneGeometry(2.4, 3.4), toon('#4a3524')); fl.rotation.x = -Math.PI / 2; fl.position.set(0, -.01, -1); g.add(fl); g.userData.fit = 3.6; return g; };
// 13. matka (clay pot)
PROPS.matka = () => { const g = new THREE.Group(); const pts = []; for (let i = 0; i <= 12; i++) { const t = i / 12; pts.push(new THREE.Vector2(.12 + Math.sin(t * Math.PI) * .45 + (t > .85 ? -.05 : 0), t * 1.1 - .55)); }
  part(g, new THREE.LatheGeometry(pts, 24), toon('#a85a3a', { side: THREE.DoubleSide }), 0, 0, 0, { px: 2.4 }); part(g, tor(.17, .04), toon('#8a4a2e'), 0, .55, 0, { rot: [Math.PI / 2, 0, 0], px: 1.6 }); g.userData.fit = 2; return g; };
// 14. wall ring + chain
PROPS.wall_chain = () => { const g = new THREE.Group();
  part(g, rb(.5, .5, .14, .05), iron(), 0, .7, 0, { px: 2.4 }); part(g, tor(.18, .05), iron(), 0, .5, .14, { px: 2.2 });
  for (let i = 0; i < 8; i++) { const t = new THREE.Mesh(tor(.1, .03), iron()); t.scale.set(1, 1.5, 1); t.position.set(i * .03, .25 - i * .17, .2 + i * .02); t.rotation.y = i % 2 ? Math.PI / 2 : 0; g.add(t); } part(g, tor(.22, .06, Math.PI * 1.6), iron(), .2, -1.25, .35, { rot: [Math.PI / 2, 0, 0], px: 2 }); g.userData.fit = 3; return g; };
// 15. charpai
PROPS.charpai = () => { const g = new THREE.Group(); for (const [x, z] of [[-.9, -.45], [.9, -.45], [-.9, .45], [.9, .45]]) part(g, rb(.1, .45, .1, .02), toon('#4a3020'), x, .22, z, { px: 1.8 }); part(g, rb(2.1, .1, 1.1, .03), toon('#6a4a30'), 0, .5, 0, { px: 2 }); for (let i = 0; i < 9; i++) part(g, rb(.04, .02, 1, .01), toon('#b89a6a'), -.9 + i * .22, .57, 0, { ink: false }); g.userData.fit = 3.2; return g; };
export const PROPNAMES = Object.keys(PROPS);
