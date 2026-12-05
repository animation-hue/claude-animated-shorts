// @ts-nocheck
// Amit's bedroom for "मेरे घर में कोई और रहता है", built from the user's top-view sketch (metres):
//   room x -3.2..3.2 (left wall = window wall, the moon outside it), z -3..3 (top wall z = 3 holds the bed);
//   window: left wall, centred z = -0.25, 1.6 m wide; door: right wall, centred z = -2.0, 0.95 m wide (ajar);
//   bed: headboard on the top wall, x -0.75..0.95. Everything else is added dressing: bedside tables + lamp + digital clock,
//   wardrobe, desk + laptop + chair, bookshelf, rug, curtains, ceiling fan, wall clock, framed pictures, mirror, plant,
//   floor lamp, shoes, slippers, a glass of water, a hoodie on the chair, and the outside (garden, trees, houses, moon, sky).
import * as THREE from "three";
import { Batch, lam, V, addVeg } from "./build";
import { ctex, rng } from "./paint";
import { NOINK } from "./ink";

export const ROOM = { x0: -3.2, x1: 3.2, z0: -3, z1: 3, h: 2.8 };
export const WIN = { z: -0.25, w: 1.6, y0: 0.9, y1: 2.3 };
export const DOOR = { z: -2.0, w: 0.95, h: 2.1 };
export const BED = { x0: -0.75, x1: 0.95, z0: 0.9, z1: 3.0 };

export type Room = { root: THREE.Group; ceiling: THREE.Group; southWall: THREE.Group; hand: THREE.Group; glows: THREE.Mesh[]; moon: THREE.Mesh; sky: THREE.Mesh; stars: THREE.Points; lampGlow: THREE.Mesh; fan: THREE.Group };

const bx = (x0, y0, z0, x1, y1, z1) => new THREE.BoxGeometry(x1 - x0, y1 - y0, z1 - z0).translate((x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2);
const cyl = (x, y, z, r0, r1, h, seg = 14) => new THREE.CylinderGeometry(r0, r1, h, seg).translate(x, y + h / 2, z);
const floorTex = () => ctex("gFloor", 512, 512, (g, r) => {
  const cols = ["#5e4a3a", "#665040", "#54402f", "#6c5644"];
  for (let i = 0; i < 6; i++) { g.fillStyle = cols[i % 4]; g.fillRect(0, i * 86, 512, 86); for (let k = 0; k < 40; k++) { g.fillStyle = "rgba(40,24,12,0.18)"; g.fillRect(r() * 512, i * 86 + r() * 80, 20 + r() * 80, 2); } g.fillStyle = "#3a2412"; g.fillRect(0, i * 86, 512, 3); }
});
const wallTex = () => ctex("gWall", 256, 256, (g, r) => { g.fillStyle = "#c9b79a"; g.fillRect(0, 0, 256, 256); for (let x = 0; x < 256; x += 32) { g.fillStyle = "rgba(120,98,70,0.10)"; g.fillRect(x, 0, 14, 256); } for (let i = 0; i < 90; i++) { g.fillStyle = "rgba(90,70,50,0.07)"; g.fillRect(r() * 256, r() * 256, 12, 3); } });
const rugTex = () => ctex("gRug", 256, 256, (g) => { g.fillStyle = "#7a2630"; g.fillRect(0, 0, 256, 256); g.strokeStyle = "#d9b56a"; g.lineWidth = 8; g.strokeRect(14, 14, 228, 228); g.lineWidth = 5; g.strokeRect(34, 34, 188, 188); g.fillStyle = "#d9b56a"; g.beginPath(); g.moveTo(128, 60); g.lineTo(196, 128); g.lineTo(128, 196); g.lineTo(60, 128); g.fill(); g.fillStyle = "#7a2630"; g.beginPath(); g.moveTo(128, 90); g.lineTo(166, 128); g.lineTo(128, 166); g.lineTo(90, 128); g.fill(); });
const glowTex = () => ctex("gGlow", 128, 128, (g) => { const gr = g.createRadialGradient(64, 64, 2, 64, 64, 64); gr.addColorStop(0, "rgba(255,255,255,1)"); gr.addColorStop(1, "rgba(255,255,255,0)"); g.fillStyle = gr; g.fillRect(0, 0, 128, 128); });
const sheetTex = () => ctex("gSheet", 128, 128, (g) => { g.fillStyle = "#cfd8ea"; g.fillRect(0, 0, 128, 128); g.strokeStyle = "rgba(90,110,150,0.35)"; g.lineWidth = 3; for (let x = 0; x < 128; x += 16) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x, 128); g.stroke(); } });

export const buildRoom = (scene: THREE.Scene): Room => {
  const root = new THREE.Group(); root.scale.x = -1; scene.add(root);   // mirrored so that, seen from above, the window is on the LEFT wall and the door on the right (the sketch)
  const r = rng(99), U = (a: number, c: number) => a + (c - a) * r();
  const b = new Batch(), { x0, x1, z0, z1, h } = ROOM, T = 0.14;
  const wood = lam("gWood", () => ({ color: "#6a4428" })), woodD = lam("gWoodD", () => ({ color: "#4a2e1a" })), cloth = lam("gCloth", () => ({ color: "#2a3a5e" }));
  // ---- floor, walls (window + door openings), skirting, ceiling, south wall (cutaway)
  const fm = lam("gFloorM", () => ({ map: floorTex() })); if (fm.map) { fm.map.wrapS = fm.map.wrapT = THREE.RepeatWrapping; fm.map.repeat.set(3, 3); }
  b.add(new THREE.PlaneGeometry(x1 - x0, z1 - z0).rotateX(-Math.PI / 2).translate(0, 0.005, 0), fm);
  const wm = lam("gWallM", () => ({ map: wallTex(), side: THREE.DoubleSide })); if (wm.map) { wm.map.wrapS = wm.map.wrapT = THREE.RepeatWrapping; wm.map.repeat.set(4, 2); }
  b.add(bx(x0, 0, z1, x1, h, z1 + T), wm);                                                          // top wall (behind the bed)
  const wz0 = WIN.z - WIN.w / 2, wz1 = WIN.z + WIN.w / 2;                                           // left wall with the window hole
  b.add(bx(x0 - T, 0, z0, x0, WIN.y0, z1), wm); b.add(bx(x0 - T, WIN.y1, z0, x0, h, z1), wm);
  b.add(bx(x0 - T, WIN.y0, z0, x0, WIN.y1, wz0), wm); b.add(bx(x0 - T, WIN.y0, wz1, x0, WIN.y1, z1), wm);
  const dz0 = DOOR.z - DOOR.w / 2, dz1 = DOOR.z + DOOR.w / 2;                                       // right wall with the door hole
  b.add(bx(x1, 0, z0, x1 + T, h, dz0), wm); b.add(bx(x1, 0, dz1, x1 + T, h, z1), wm); b.add(bx(x1, DOOR.h, dz0, x1 + T, h, dz1), wm);
  b.add(bx(x0, 0, z1 - 0.02, x1, 0.12, z1), woodD); b.add(bx(x0, 0, z0, x0 + 0.02, 0.12, z1), woodD);   // skirting
  // window frame + sill
  b.add(bx(x0 - 0.02, WIN.y0 - 0.06, wz0 - 0.08, x0 + 0.16, WIN.y0, wz1 + 0.08), wood);
  for (const z of [wz0, wz1]) b.add(bx(x0 - 0.02, WIN.y0, z - 0.04, x0 + 0.06, WIN.y1, z + 0.04), wood);
  b.add(bx(x0 - 0.02, WIN.y1, wz0 - 0.04, x0 + 0.06, WIN.y1 + 0.06, wz1 + 0.04), wood); b.add(bx(x0 - 0.02, WIN.y0, WIN.z - 0.025, x0 + 0.05, WIN.y1, WIN.z + 0.025), wood); b.add(bx(x0 - 0.02, (WIN.y0 + WIN.y1) / 2 - 0.025, wz0, x0 + 0.05, (WIN.y0 + WIN.y1) / 2 + 0.025, wz1), wood);
  // door frame, the leaf standing ajar, a dark hallway behind
  for (const z of [dz0, dz1]) b.add(bx(x1 - 0.04, 0, z - 0.05, x1 + 0.1, DOOR.h + 0.06, z + 0.05), woodD); b.add(bx(x1 - 0.04, DOOR.h, dz0 - 0.05, x1 + 0.1, DOOR.h + 0.08, dz1 + 0.05), woodD);
  const leaf = new THREE.BoxGeometry(0.05, DOOR.h - 0.02, DOOR.w - 0.02).translate(0, (DOOR.h - 0.02) / 2, (DOOR.w - 0.02) / 2).rotateY(-1.05).translate(x1 - 0.02, 0, dz0 + 0.02);
  b.add(leaf, lam("gDoor", () => ({ color: "#7a5636" })));
  b.add(bx(x1 + 0.1, 0, dz0 - 0.6, x1 + 1.3, DOOR.h + 0.5, dz1 + 0.6), lam("gHall", () => ({ color: "#0c1018", side: THREE.DoubleSide })));
  // ---- the bed (headboard on the top wall)
  const bedW = BED.x1 - BED.x0, bcx = (BED.x0 + BED.x1) / 2;
  for (const [x, z] of [[BED.x0 + 0.06, BED.z0 + 0.06], [BED.x1 - 0.06, BED.z0 + 0.06], [BED.x0 + 0.06, BED.z1 - 0.06], [BED.x1 - 0.06, BED.z1 - 0.06]]) b.add(bx(x - 0.05, 0, z - 0.05, x + 0.05, 0.3, z + 0.05), woodD);
  b.add(bx(BED.x0, 0.3, BED.z0, BED.x1, 0.42, BED.z1), wood);                                       // frame (dark gap under it from y 0..0.3)
  b.add(bx(BED.x0 + 0.03, 0.42, BED.z0 + 0.03, BED.x1 - 0.03, 0.62, BED.z1 - 0.03), lam("gMattress", () => ({ color: "#e8e6f0" })));
  const sm = lam("gSheetM", () => ({ map: sheetTex() })); b.add(bx(BED.x0 + 0.02, 0.62, BED.z0 + 0.02, BED.x1 - 0.02, 0.66, BED.z1 - 0.02), sm);
  b.add(bx(BED.x0 + 0.01, 0.62, BED.z0 + 0.02, BED.x1 - 0.01, 0.72, BED.z0 + 1.25), cloth); b.add(bx(BED.x0, 0.3, BED.z0 - 0.02, BED.x1, 0.9, BED.z0 + 0.04), wood);   // blanket + footboard
  b.add(bx(BED.x0 - 0.04, 0.3, z1 - 0.1, BED.x1 + 0.04, 1.3, z1 - 0.02), wood);                      // tall headboard
  for (const dx of [-0.38, 0.38]) b.add(new THREE.SphereGeometry(0.28, 14, 10).scale(1.2, 0.35, 0.8).translate(bcx + dx, 0.76, z1 - 0.42), lam("gPillow", () => ({ color: "#f0eef6" })));
  b.add(new THREE.CylinderGeometry(0.17, 0.17, 1.3, 12).rotateZ(Math.PI / 2).translate(bcx, 0.75, BED.z0 + 0.34), lam("gBolster", () => ({ color: "#3a4a78" })));
  // bedside tables (lamp + clock + phone | glass of water + book)
  const side = (cx, cz) => { b.add(bx(cx - 0.26, 0.0, cz - 0.26, cx + 0.26, 0.56, cz + 0.26), wood); b.add(bx(cx - 0.24, 0.3, cz - 0.27, cx + 0.24, 0.32, cz - 0.25), woodD); b.add(bx(cx - 0.02, 0.4, cz - 0.28, cx + 0.02, 0.43, cz - 0.26), lam("gKnob", () => ({ color: "#d9b56a" }))); };
  side(-1.2, 2.72); side(1.45, 2.72);
  b.add(cyl(-1.2, 0.56, 2.72, 0.08, 0.1, 0.05), lam("gLampBase", () => ({ color: "#2a2a30" }))); b.add(cyl(-1.2, 0.6, 2.72, 0.02, 0.02, 0.3), lam("gLampBase", () => ({ color: "#2a2a30" })));
  b.add(bx(-1.38, 0.56, 2.58, -1.22, 0.64, 2.7), lam("gClockBody", () => ({ color: "#18181c" })));     // digital clock body
  b.add(bx(-1.05, 0.56, 2.58, -0.95, 0.575, 2.7), lam("gPhone", () => ({ color: "#101014" })));       // phone lying flat
  b.add(cyl(1.4, 0.56, 2.7, 0.045, 0.04, 0.12, 12), lam("gGlass", () => ({ color: "#bcd8ea" }))); b.add(bx(1.55, 0.56, 2.62, 1.75, 0.6, 2.82), lam("gBook", () => ({ color: "#7a2630" })));
  // wardrobe (right wall, near the bed), one door ajar with a dark gap
  b.add(bx(2.45, 0, 1.15, 3.18, 2.1, 2.75), lam("gWardrobe", () => ({ color: "#5a3a24" })));
  b.add(bx(2.43, 0.05, 1.18, 2.46, 2.05, 1.93), woodD); b.add(bx(2.43, 0.05, 2.0, 2.46, 2.05, 2.72), lam("gWardrobeGap", () => ({ color: "#060608" })));
  b.add(bx(2.4, 1.0, 1.88, 2.44, 1.2, 1.92), lam("gKnob", () => ({ color: "#d9b56a" }))); b.add(bx(2.4, 0.2, 2.2, 2.44, 0.22, 2.7), lam("gShelf", () => ({ color: "#3a2616" })));
  // desk + laptop + chair + hoodie (left wall, below the window)
  b.add(bx(-3.18, 0.72, -2.75, -2.55, 0.77, -1.35), wood); for (const [z, y] of [[-2.7, 0], [-1.4, 0]]) b.add(bx(-3.1, 0, z - 0.04, -3.02, 0.72, z + 0.04), woodD); b.add(bx(-3.1, 0, -2.7, -2.6, 0.04, -2.62), woodD);
  b.add(bx(-3.15, 0.1, -2.7, -2.62, 0.72, -2.2), woodD);                                              // drawer block
  const lap = new THREE.BoxGeometry(0.34, 0.02, 0.24).translate(-2.88, 0.78, -2.05); b.add(lap, lam("gLaptop", () => ({ color: "#2a2c34" })));
  const scr = new THREE.PlaneGeometry(0.34, 0.22).rotateY(Math.PI / 2).rotateZ(0.12).translate(-3.0, 0.9, -2.05); b.add(scr, lam("gScreenOff", () => ({ color: "#111826", side: THREE.DoubleSide })));
  b.add(cyl(-2.7, 0.77, -1.65, 0.035, 0.03, 0.09, 10), lam("gMug", () => ({ color: "#e8e2d2" }))); for (let k = 0; k < 4; k++) b.add(bx(-3.1, 0.77 + k * 0.035, -1.55, -2.8, 0.805 + k * 0.035, -1.4), lam("gBookS" + k, () => ({ color: ["#c8323a", "#3f6fb5", "#e8c45a", "#5a8a4a"][k] })));
  b.add(bx(-2.55, 0.0, -2.2, -2.15, 0.46, -1.8), lam("gChairSeat", () => ({ color: "#4a3424" }))); b.add(bx(-2.15, 0.46, -2.2, -2.1, 1.0, -1.8), lam("gChairSeat", () => ({ color: "#4a3424" })));
  for (const [x, z] of [[-2.52, -2.17], [-2.18, -2.17], [-2.52, -1.83], [-2.18, -1.83]]) b.add(bx(x - 0.02, 0, z - 0.02, x + 0.02, 0.46, z + 0.02), woodD);
  b.add(new THREE.SphereGeometry(0.2, 12, 8).scale(1.1, 0.7, 1.2).translate(-2.3, 0.56, -2.0), lam("gHoodie", () => ({ color: "#6a6a78" })));
  // bookshelf (top wall, left)
  b.add(bx(-2.95, 0, 2.62, -1.85, 1.9, 2.98), woodD); for (let k = 0; k < 5; k++) { b.add(bx(-2.93, 0.08 + k * 0.4, 2.64, -1.87, 0.1 + k * 0.4, 2.96), wood); for (let j = 0; j < 8; j++) b.add(bx(-2.9 + j * 0.13, 0.1 + k * 0.4, 2.7, -2.8 + j * 0.13, 0.1 + k * 0.4 + U(0.22, 0.34), 2.9), lam("gSpine" + ((j + k) % 6), () => ({ color: ["#c8323a", "#3f6fb5", "#e8c45a", "#5a8a4a", "#8a5ab5", "#e8873f"][(j + k) % 6] }))); }
  // rug, floor lamp, plant, mirror, pictures, clock, shoes, slippers, ceiling fan
  const rm = lam("gRugM", () => ({ map: rugTex() })); b.add(new THREE.PlaneGeometry(2.6, 1.7).rotateX(-Math.PI / 2).translate(0.1, 0.012, -0.3), rm);
  b.add(cyl(2.8, 0, -0.55, 0.14, 0.14, 0.04), lam("gLampBase", () => ({ color: "#2a2a30" }))); b.add(cyl(2.8, 0.04, -0.55, 0.02, 0.02, 1.5), lam("gLampBase", () => ({ color: "#2a2a30" })));
  b.add(cyl(-2.75, 0, 2.3, 0.2, 0.15, 0.32), lam("gPot", () => ({ color: "#b05a3a" }))); addVeg(b, "bush", -2.75, 0.3, 2.3, 0.85, 12);
  b.add(bx(1.2, 0.6, 2.95, 1.9, 1.7, 2.99), lam("gMirrorFrame", () => ({ color: "#5a3a24" }))); // (top-right, above the right bedside)
  b.add(bx(0.0, 1.45, 2.94, 0.6, 1.95, 2.97), woodD); b.add(bx(0.03, 1.48, 2.93, 0.57, 1.92, 2.96), lam("gPic1", () => ({ color: "#3a5a6a" }))); b.add(bx(-0.7, 1.55, 2.94, -0.15, 1.95, 2.97), woodD); b.add(bx(-0.67, 1.58, 2.93, -0.18, 1.92, 2.96), lam("gPic2", () => ({ color: "#8a6a3a" })));
  for (const dx of [0, 0.22]) b.add(new THREE.SphereGeometry(0.1, 10, 8).scale(1.5, 0.6, 0.8).translate(2.55 + dx * 0.2, 0.06, -1.1 + dx), lam("gShoe", () => ({ color: "#2a2a30" })));
  for (const dx of [0, 0.16]) b.add(new THREE.SphereGeometry(0.09, 10, 8).scale(1.6, 0.4, 0.8).translate(-1.4 + dx * 0.1, 0.04, 1.2 + dx), lam("gSlip", () => ({ color: "#c8323a" })));
  const wclock = new THREE.Group(); wclock.position.set(x1 - 0.03, 2.0, 0.8); root.add(wclock);   // wall clock (right wall)
  const face = new THREE.Mesh(new THREE.CircleGeometry(0.22, 24).rotateY(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: "#e8e2d2" })); wclock.add(face); face.layers.set(NOINK);
  for (const [a, l] of [[2.2, 0.13], [0.3, 0.18]]) { const hand = new THREE.Mesh(new THREE.BoxGeometry(0.01, l, 0.012).translate(0, l / 2, 0).rotateZ(0), new THREE.MeshBasicMaterial({ color: "#241726" })); hand.rotation.x = a; hand.position.x = -0.002; hand.layers.set(NOINK); wclock.add(hand); }
  const fan = new THREE.Group(); fan.position.set(0.1, h - 0.1, -0.2); root.add(fan);                    // ceiling fan
  const fb = new Batch(); fb.add(cyl(0, -0.25, 0, 0.012, 0.012, 0.25), woodD); fb.add(cyl(0, -0.3, 0, 0.13, 0.13, 0.08), lam("gFanHub", () => ({ color: "#d9d4c4" }))); for (let k = 0; k < 3; k++) fb.add(new THREE.BoxGeometry(0.8, 0.012, 0.16).translate(0.5, -0.27, 0).rotateY((k * Math.PI * 2) / 3), lam("gFanBlade", () => ({ color: "#d9d4c4" }))); fb.build(fan);
  // curtains (open a little, the middle left bare so the moon shows)
  b.add(bx(x0 + 0.02, WIN.y1 + 0.12, wz0 - 0.35, x0 + 0.08, WIN.y1 + 0.17, wz1 + 0.35), woodD);
  for (let k = 0; k < 6; k++) for (const [zs, dir] of [[wz0 - 0.1, -1], [wz1 + 0.1, 1]]) b.add(bx(x0 + 0.05, 0.1, zs + dir * k * 0.07 - 0.04, x0 + 0.05 + 0.07 + 0.04 * (k % 2), WIN.y1 + 0.1, zs + dir * k * 0.07 + 0.04), lam("gCurtain" + (k % 2), () => ({ color: k % 2 ? "#6a2a3a" : "#7a3444" })));
  b.build(root);
  // ---- ceiling and the cutaway south wall (views toggle them)
  const ceiling = new THREE.Group(); root.add(ceiling); const cb = new Batch(); cb.add(bx(x0 - T, h, z0 - T, x1 + T, h + 0.1, z1 + T), lam("gCeil", () => ({ color: "#bfb09a" }))); cb.build(ceiling);
  const southWall = new THREE.Group(); root.add(southWall); const sb = new Batch(); sb.add(bx(x0, 0, z0 - T, x1, h, z0), wm); sb.build(southWall);
  // ---- emissive things (no ink): window glass, lamp bulb + shade, the clock digits, the laptop glow, glow decals
  const mkE = (g, col, vis = true) => { const m = new THREE.Mesh(g, new THREE.MeshBasicMaterial({ color: col, transparent: false })); m.layers.set(NOINK); root.add(m); return m; };
  mkE(new THREE.PlaneGeometry(WIN.w, WIN.y1 - WIN.y0).rotateY(Math.PI / 2).translate(x0 - 0.01, (WIN.y0 + WIN.y1) / 2, WIN.z), new THREE.Color(0.10, 0.16, 0.34));   // window glass (night sky seen through)
  const shade = mkE(new THREE.CylinderGeometry(0.1, 0.16, 0.2, 16).translate(-1.2, 0.98, 2.72), new THREE.Color(2.4, 1.5, 0.6));                       // lamp shade (warm)
  const digits = mkE(new THREE.PlaneGeometry(0.13, 0.06).rotateX(-Math.PI / 2 + 0.7).translate(-1.3, 0.645, 2.6), new THREE.Color(2.6, 0.2, 0.15));            // clock digits (red)
  mkE(new THREE.PlaneGeometry(0.3, 0.19).rotateY(Math.PI / 2).rotateZ(0.12).translate(-2.995, 0.9, -2.05), new THREE.Color(0.35, 0.5, 0.9));                // the laptop on standby
  const gl = [];
  const glowM = (x, y, z, sx, sy, rot, col, flat = false) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ map: glowTex(), color: col, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false })); m.scale.set(sx, sy, 1); m.position.set(x, y, z); if (flat) m.rotation.x = -Math.PI / 2; else m.rotation.y = rot; m.layers.set(NOINK); root.add(m); gl.push(m); return m; };
  const lampGlow = glowM(-1.2, 0.98, 2.72, 2.6, 2.6, 0, new THREE.Color(1.0, 0.62, 0.25)); glowM(-1.2, 0.58, 2.5, 1.6, 1.1, 0, new THREE.Color(0.9, 0.5, 0.2), true);
  glowM(-1.3, 0.7, 2.6, 0.5, 0.5, 0, new THREE.Color(0.8, 0.05, 0.04));
  // moonbeams: soft additive shafts from the window down to the floor (the light direction of the key moon light)
  { const d = new THREE.Vector3(0.827, -0.524, 0.222), mat = new THREE.MeshBasicMaterial({ color: new THREE.Color(0.55, 0.72, 1.0), transparent: true, opacity: 0.02, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide });
    for (let k = 0; k < 5; k++) { const z = wz0 + 0.12 + k * ((WIN.w - 0.24) / 4), A = new THREE.Vector3(x0, WIN.y0, z), B = new THREE.Vector3(x0, WIN.y1, z), C = B.clone().addScaledVector(d, WIN.y1 / 0.524), D = A.clone().addScaledVector(d, WIN.y0 / 0.524);
      const g = new THREE.BufferGeometry().setFromPoints([A, B, C, A, C, D]); const m = new THREE.Mesh(g, mat); m.layers.set(NOINK); m.renderOrder = 6; root.add(m); } }
  // ---- outside: sky, stars, the moon, ground, garden trees, far houses
  const sky = new THREE.Mesh(new THREE.SphereGeometry(400, 24, 16), new THREE.ShaderMaterial({ side: THREE.BackSide, depthWrite: false, fog: false, uniforms: {}, vertexShader: "varying vec3 vP; void main(){ vP = normalize(position); gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }", fragmentShader: "varying vec3 vP; void main(){ float e = clamp(vP.y, 0.0, 1.0); vec3 c = mix(vec3(0.16,0.24,0.40), vec3(0.03,0.06,0.16), pow(e, 0.6)); gl_FragColor = vec4(c, 1.0); }" }));
  sky.layers.set(NOINK); sky.frustumCulled = false; scene.add(sky);
  const stars = new THREE.Points(new THREE.BufferGeometry().setAttribute("position", new THREE.Float32BufferAttribute(Array.from({ length: 900 }, () => { const a = r() * Math.PI * 2, e = 0.12 + r() * 1.1, d = 380; return [Math.cos(a) * Math.cos(e) * d, Math.sin(e) * d, Math.sin(a) * Math.cos(e) * d]; }).flat(), 3)), new THREE.PointsMaterial({ color: "#dfe8ff", size: 2.2, sizeAttenuation: false, fog: false })); stars.layers.set(NOINK); scene.add(stars);
  const moon = new THREE.Mesh(new THREE.SphereGeometry(3.0, 24, 16), new THREE.MeshBasicMaterial({ color: new THREE.Color(3.0, 3.0, 3.4), fog: false })); moon.position.set(46, 24, -3); moon.layers.set(NOINK); scene.add(moon);
  const ob = new Batch(); ob.add(new THREE.PlaneGeometry(500, 500).rotateX(-Math.PI / 2).translate(0, -0.02, 0), lam("gGround", () => ({ color: "#1d2b25" })));
  ob.add(new THREE.PlaneGeometry(14, 40).rotateX(-Math.PI / 2).translate(-10, 0.0, 0), lam("gLawn", () => ({ color: "#27423a" })));
  for (const [x, z, hh] of [[-9, 6, 6], [-12, -5, 7], [-7, -9, 5.5], [-18, 2, 8], [-22, -12, 9], [-16, 12, 7.5]]) addVeg(ob, ["round", "fat", "tall"][Math.floor(r() * 3)], x, 0, z, hh, x * 13 + z);
  for (const [x, z, w, d, hh] of [[-34, -8, 7, 6, 5], [-40, 5, 8, 6, 6], [-30, 16, 6, 6, 4.5]]) { ob.add(new THREE.BoxGeometry(w, hh, d).translate(x, hh / 2, z), lam("gFarHouse", () => ({ color: "#2a3040" }))); ob.add(new THREE.ConeGeometry(Math.hypot(w, d) * 0.62, 2, 4).rotateY(Math.PI / 4).translate(x, hh + 1, z), lam("gFarRoof", () => ({ color: "#1c2230" }))); }
  ob.build(root);
  // ---- the monster hand (under the bed): long rotten fingers on the floor, black claws (visible only in the hand shot)
  const hand = new THREE.Group(); hand.visible = false; root.add(hand);
  const skin = new THREE.MeshLambertMaterial({ color: "#6c7a5c" }), nail = new THREE.MeshLambertMaterial({ color: "#0a0a0e" });
  const hb = (px, py, pz, ang, lens, w) => { let x = px, z = pz, a = ang; for (let i = 0; i < lens.length; i++) { const l = lens[i], c = new THREE.Mesh(new THREE.CylinderGeometry(w * (1 - 0.12 * i), w * (1 - 0.12 * i), l, 8).rotateZ(Math.PI / 2).rotateY(-a), skin); c.position.set(x + Math.cos(a) * l / 2, py, z + Math.sin(a) * l / 2); hand.add(c); x += Math.cos(a) * l; z += Math.sin(a) * l; const k = new THREE.Mesh(new THREE.SphereGeometry(w * 1.25, 8, 6), skin); k.position.set(x, py, z); hand.add(k); a += (i % 2 ? 0.28 : -0.2); }
    const cl = new THREE.Mesh(new THREE.ConeGeometry(w * 0.9, 0.14, 6).rotateZ(-Math.PI / 2).rotateY(-a), nail); cl.position.set(x + Math.cos(a) * 0.07, py, z + Math.sin(a) * 0.07); hand.add(cl); };
  // the hand lies along -z from under the bed edge (z 0.9) toward the room (fingers point to -z)
  const pal = new THREE.Mesh(new THREE.SphereGeometry(0.13, 12, 8).scale(1.1, 0.35, 1.1), skin); pal.position.set(0.1, 0.05, 0.62); hand.add(pal);
  const arm = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.05, 0.9, 8).rotateX(Math.PI / 2), skin); arm.position.set(0.1, 0.05, 1.2); hand.add(arm);
  [[-0.06, -1.5708, [0.22, 0.18, 0.15]], [0.0, -1.62, [0.26, 0.2, 0.16]], [0.07, -1.52, [0.24, 0.19, 0.15]], [0.14, -1.45, [0.2, 0.16, 0.13]], [0.2, -1.2, [0.14, 0.12, 0.1]]].forEach(([dx, ang, lens]) => hb(0.1 + dx, 0.045, 0.55, ang, lens, 0.018));
  return { root, ceiling, southWall, hand, glows: gl, moon, sky, stars, lampGlow, fan };
};
