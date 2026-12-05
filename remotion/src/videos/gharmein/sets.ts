// @ts-nocheck
// The other sets of "मेरे घर में कोई और रहता है" (Vasa style), each built at its own X offset so one scene can hold them all:
//   LIVING  (x = 100): sofa, coffee table, the empty wooden chair in front of a blank wall, floor lamp, clock, window
//   KITCHEN (x = 200): counters, sink, stove, fridge, dining table with the half-eaten plate, pendant light + a dark hallway
//   EXTERIOR (x = 300): the house at night / by day, gate, trees, street lamp, parked police jeep (day only)
import * as THREE from "three";
import { Batch, lam, addVeg } from "./build";
import { ctex, rng } from "./paint";
import { NOINK } from "./ink";

export const SET_X = { bedroom: 0, living: 100, kitchen: 200, exterior: 300 };
const bx = (x0, y0, z0, x1, y1, z1) => new THREE.BoxGeometry(x1 - x0, y1 - y0, z1 - z0).translate((x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2);
const cyl = (x, y, z, r0, r1, h, seg = 14) => new THREE.CylinderGeometry(r0, r1, h, seg).translate(x, y + h / 2, z);
const glowTex = () => ctex("gGlow", 128, 128, (g) => { const gr = g.createRadialGradient(64, 64, 2, 64, 64, 64); gr.addColorStop(0, "rgba(255,255,255,1)"); gr.addColorStop(1, "rgba(255,255,255,0)"); g.fillStyle = gr; g.fillRect(0, 0, 128, 128); });
const emi = (root, g, col) => { const m = new THREE.Mesh(g, new THREE.MeshBasicMaterial({ color: col, side: THREE.DoubleSide })); m.layers.set(NOINK); root.add(m); return m; };
const glow = (root, x, y, z, sx, sy, col, flat = false, rotY = 0) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ map: glowTex(), color: col, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false })); m.scale.set(sx, sy, 1); m.position.set(x, y, z); if (flat) m.rotation.x = -Math.PI / 2; else m.rotation.y = rotY; m.layers.set(NOINK); root.add(m); return m; };
const floorTex = (key, a, bcol) => ctex(key, 256, 256, (g, r) => { for (let i = 0; i < 4; i++) { g.fillStyle = i % 2 ? a : bcol; g.fillRect(0, i * 64, 256, 64); g.fillStyle = "rgba(30,20,10,0.5)"; g.fillRect(0, i * 64, 256, 2); for (let k = 0; k < 14; k++) { g.fillStyle = "rgba(30,20,10,0.12)"; g.fillRect(r() * 256, i * 64 + r() * 60, 20 + r() * 50, 2); } } });
const wallMat = (key, col) => { const m = lam(key, () => ({ map: ctex(key + "T", 128, 128, (g, r) => { g.fillStyle = col; g.fillRect(0, 0, 128, 128); for (let i = 0; i < 40; i++) { g.fillStyle = "rgba(60,44,30,0.06)"; g.fillRect(r() * 128, r() * 128, 14, 3); } }), side: THREE.DoubleSide })); if (m.map) { m.map.wrapS = m.map.wrapT = THREE.RepeatWrapping; m.map.repeat.set(3, 2); } return m; };

export const buildLiving = (scene) => {
  const root = new THREE.Group(); root.position.set(SET_X.living, 0, 0); scene.add(root);
  const b = new Batch(), W = 3.6, D = 2.8, H = 2.8, wm = wallMat("gLivWall", "#b9a47e"), wood = lam("gWood", () => ({ color: "#6a4428" })), woodD = lam("gWoodD", () => ({ color: "#4a2e1a" }));
  const fm = lam("gLivFloor", () => ({ map: floorTex("gLivFloorT", "#6a4e36", "#5c4430") })); if (fm.map) { fm.map.wrapS = fm.map.wrapT = THREE.RepeatWrapping; fm.map.repeat.set(3, 3); }
  b.add(new THREE.PlaneGeometry(2 * W, 2 * D).rotateX(-Math.PI / 2).translate(0, 0.005, 0), fm);
  b.add(bx(-W, 0, D, W, H, D + 0.14), wm); b.add(bx(-W - 0.14, 0, -D, -W, H, D), wm); b.add(bx(W, 0, -D, W + 0.14, H, D), wm);
  // the window in the back wall (z = +D) at x -1.2
  b.add(bx(-1.95, 0.95, D - 0.04, -0.45, 1.0, D + 0.04), wood); b.add(bx(-1.95, 2.3, D - 0.04, -0.45, 2.36, D + 0.04), wood); for (const x of [-1.95, -0.45, -1.2]) b.add(bx(x - 0.03, 1.0, D - 0.04, x + 0.03, 2.3, D + 0.04), wood);
  emi(root, new THREE.PlaneGeometry(1.5, 1.3).translate(-1.2, 1.65, D - 0.02), new THREE.Color(0.1, 0.16, 0.34));
  for (let k = 0; k < 5; k++) for (const [xs, dir] of [[-2.05, -1], [-0.35, 1]]) b.add(bx(xs + dir * k * 0.07 - 0.04, 0.12, D - 0.2, xs + dir * k * 0.07 + 0.04, 2.45, D - 0.04), lam("gCurtain" + (k % 2), () => ({ color: k % 2 ? "#6a2a3a" : "#7a3444" })));
  // sofa (left wall) with cushions
  b.add(bx(-W + 0.05, 0.12, -1.5, -W + 0.95, 0.5, 1.3), lam("gSofa", () => ({ color: "#5a3a3e" }))); b.add(bx(-W + 0.05, 0.5, -1.5, -W + 0.35, 1.1, 1.3), lam("gSofaB", () => ({ color: "#6a464a" })));
  for (const z of [-1.5, 1.3]) b.add(bx(-W + 0.05, 0.12, z - 0.12, -W + 0.95, 0.75, z + 0.12), lam("gSofaB", () => ({ color: "#6a464a" })));
  for (const [z, c] of [[-0.9, "#d9a63a"], [0.7, "#3f7a9a"]]) b.add(new THREE.BoxGeometry(0.4, 0.34, 0.12).translate(-W + 0.52, 0.72, z).rotateY(0.2), lam("gCushion" + c, () => ({ color: c })));
  // coffee table + a cup + a remote
  b.add(bx(-1.9, 0.36, -0.6, -0.9, 0.4, 0.4), wood); for (const [x, z] of [[-1.85, -0.55], [-0.95, -0.55], [-1.85, 0.35], [-0.95, 0.35]]) b.add(bx(x - 0.03, 0, z - 0.03, x + 0.03, 0.36, z + 0.03), woodD);
  b.add(cyl(-1.4, 0.4, -0.1, 0.05, 0.04, 0.09, 10), lam("gMug", () => ({ color: "#e8e2d2" }))); b.add(bx(-1.2, 0.4, 0.1, -1.05, 0.425, 0.17), lam("gRemote", () => ({ color: "#1a1a20" })));
  // the empty wooden chair, in front of a plain wall section (right of the window), facing the camera (-z)
  const cx = 1.5, cz = 1.7; b.add(bx(cx - 0.25, 0.44, cz - 0.25, cx + 0.25, 0.5, cz + 0.25), wood); for (const [x, z] of [[-0.23, -0.23], [0.23, -0.23], [-0.23, 0.23], [0.23, 0.23]]) b.add(bx(cx + x - 0.025, 0, cz + z - 0.025, cx + x + 0.025, 0.44, cz + z + 0.025), woodD);
  b.add(bx(cx - 0.25, 0.5, cz + 0.22, cx + 0.25, 1.1, cz + 0.27), wood); b.add(bx(cx - 0.2, 0.62, cz + 0.2, cx + 0.2, 0.68, cz + 0.28), woodD); b.add(bx(cx - 0.2, 0.86, cz + 0.2, cx + 0.2, 0.92, cz + 0.28), woodD);
  // wall clock, framed pictures, floor lamp, plant, bookshelf, tv unit, rug
  b.add(bx(-0.2, 1.7, D - 0.05, 0.1, 2.0, D), woodD);
  b.add(cyl(3.0, 0, 2.0, 0.15, 0.15, 0.04), lam("gLampBase", () => ({ color: "#2a2a30" }))); b.add(cyl(3.0, 0.04, 2.0, 0.02, 0.02, 1.45), lam("gLampBase", () => ({ color: "#2a2a30" })));
  b.add(cyl(-3.0, 0, 2.2, 0.22, 0.17, 0.35), lam("gPot", () => ({ color: "#b05a3a" }))); addVeg(b, "bush", -3.0, 0.33, 2.2, 0.95, 21);
  b.add(bx(2.7, 0, -1.9, 3.5, 1.8, -1.2), woodD); for (let k = 0; k < 4; k++) { b.add(bx(2.72, 0.08 + k * 0.42, -1.88, 3.48, 0.1 + k * 0.42, -1.22), wood); for (let j = 0; j < 6; j++) b.add(bx(2.75 + j * 0.12, 0.1 + k * 0.42, -1.8, 2.83 + j * 0.12, 0.1 + k * 0.42 + 0.3, -1.3), lam("gSpine" + ((j + k) % 5), () => ({ color: ["#c8323a", "#3f6fb5", "#e8c45a", "#5a8a4a", "#8a5ab5"][(j + k) % 5] }))); }
  const rug = ctex("gLivRug", 128, 128, (g) => { g.fillStyle = "#2f4a5a"; g.fillRect(0, 0, 128, 128); g.strokeStyle = "#d9b56a"; g.lineWidth = 6; g.strokeRect(8, 8, 112, 112); });
  b.add(new THREE.PlaneGeometry(2.8, 1.8).rotateX(-Math.PI / 2).translate(-0.6, 0.012, 0), lam("gLivRugM", () => ({ map: rug })));
  // the front door (south wall) and a doorway to the bedroom corridor (right wall near the south)
  b.add(bx(-W, 0, -D - 0.14, -1.2, H, -D), wm); b.add(bx(0, 0, -D - 0.14, W, H, -D), wm); b.add(bx(-1.2, 2.1, -D - 0.14, 0, H, -D), wm); b.add(bx(-1.25, 0, -D - 0.06, -1.2, 2.1, -D + 0.02), woodD); b.add(bx(0, 0, -D - 0.06, 0.05, 2.1, -D + 0.02), woodD);
  b.add(bx(-1.15, 0, -D + 0.02, -0.05, 2.08, -D + 0.07), lam("gDoor", () => ({ color: "#7a5636" }))); b.add(bx(-0.2, 1.0, -D + 0.05, -0.12, 1.05, -D + 0.1), lam("gKnob", () => ({ color: "#d9b56a" })));
  b.build(root);
  const ceiling = new THREE.Group(); root.add(ceiling); const cb = new Batch(); cb.add(bx(-W - 0.14, H, -D - 0.14, W + 0.14, H + 0.1, D + 0.14), lam("gCeil", () => ({ color: "#bfb09a" }))); cb.build(ceiling);
  const south = new THREE.Group(); root.add(south); south.visible = false;
  // emissive: the lamp shade + wall clock, glow decals
  const clock = new THREE.Mesh(new THREE.CircleGeometry(0.2, 24).translate(-0.05, 1.85, D - 0.07).rotateY(Math.PI), new THREE.MeshBasicMaterial({ color: "#e8e2d2" })); clock.layers.set(NOINK); root.add(clock);
  for (const [a, l] of [[2.0, 0.11], [0.2, 0.15]]) { const hnd = new THREE.Mesh(new THREE.BoxGeometry(0.012, l, 0.01).translate(0, l / 2, 0), new THREE.MeshBasicMaterial({ color: "#241726" })); hnd.position.set(-0.05, 1.85, D - 0.08); hnd.rotation.z = a; hnd.layers.set(NOINK); root.add(hnd); }
  emi(root, new THREE.CylinderGeometry(0.12, 0.2, 0.26, 16).translate(3.0, 1.62, 2.0), new THREE.Color(2.6, 1.7, 0.7));
  const lampGlow = glow(root, 3.0, 1.55, 2.0, 3.4, 3.4, new THREE.Color(1.0, 0.64, 0.26)); glow(root, 3.0, 0.02, 1.4, 3.0, 2.0, new THREE.Color(0.9, 0.5, 0.2), true);
  return { root, ceiling, south, chair: [SET_X.living + cx, cz], D, W };
};

export const buildKitchen = (scene) => {
  const root = new THREE.Group(); root.position.set(SET_X.kitchen, 0, 0); scene.add(root);
  const b = new Batch(), W = 2.6, D = 2.2, H = 2.8, wm = wallMat("gKitWall", "#c9bda0"), wood = lam("gWood", () => ({ color: "#6a4428" })), woodD = lam("gWoodD", () => ({ color: "#4a2e1a" }));
  const tile = ctex("gKitTile", 128, 128, (g) => { g.fillStyle = "#cfd2d0"; g.fillRect(0, 0, 128, 128); g.strokeStyle = "#8a8e90"; g.lineWidth = 3; for (let i = 0; i <= 128; i += 32) { g.beginPath(); g.moveTo(i, 0); g.lineTo(i, 128); g.moveTo(0, i); g.lineTo(128, i); g.stroke(); } });
  const fm = lam("gKitFloor", () => ({ map: tile })); if (fm.map) { fm.map.wrapS = fm.map.wrapT = THREE.RepeatWrapping; fm.map.repeat.set(5, 4); }
  b.add(new THREE.PlaneGeometry(2 * W, 2 * D).rotateX(-Math.PI / 2).translate(0, 0.005, 0), fm);
  b.add(bx(-W, 0, D, W, H, D + 0.14), wm); b.add(bx(-W - 0.14, 0, -D, -W, H, D), wm); b.add(bx(W, 0, -D, W + 0.14, H, D), wm);
  // the hallway: leaves the kitchen through the south wall (opening x -0.7..0.7) into a long dark corridor
  b.add(bx(-W, 0, -D - 0.14, -0.7, H, -D), wm); b.add(bx(0.7, 0, -D - 0.14, W, H, -D), wm); b.add(bx(-0.7, 2.2, -D - 0.14, 0.7, H, -D), wm);
  const hm = wallMat("gHallWall", "#9a8c74"); b.add(new THREE.PlaneGeometry(1.8, 9).rotateX(-Math.PI / 2).translate(0, 0.005, -D - 4.5), lam("gHallFloor", () => ({ color: "#5a4636" }))); b.add(bx(-0.9 - 0.14, 0, -D - 9, -0.9, H, -D), hm); b.add(bx(0.9, 0, -D - 9, 0.9 + 0.14, H, -D), hm); b.add(bx(-0.9, 0, -D - 9.14, 0.9, H, -D - 9), hm);
  for (const [x, z] of [[-0.9, -4.6], [0.9, -6.6]]) b.add(bx(x - 0.02, 0, z - 0.45, x + 0.02, 2.05, z + 0.45), lam("gDoor", () => ({ color: "#6a4a30" })));
  // counters along the back wall: base cabinets, top, sink, stove, fridge in the corner, wall cabinets, window above the sink
  b.add(bx(-W + 0.6, 0, D - 0.65, W - 0.05, 0.9, D), lam("gCab", () => ({ color: "#8a6a48" }))); b.add(bx(-W + 0.6, 0.9, D - 0.7, W - 0.05, 0.95, D), lam("gCounter", () => ({ color: "#3a3a44" })));
  b.add(bx(-0.35, 0.95, D - 0.55, 0.45, 0.99, D - 0.1), lam("gSink", () => ({ color: "#b9bec6" }))); b.add(cyl(0.0, 0.99, D - 0.15, 0.015, 0.015, 0.22), lam("gTap", () => ({ color: "#c9ccd2" })));
  b.add(bx(1.0, 0.95, D - 0.6, 1.8, 1.0, D - 0.05), lam("gStove", () => ({ color: "#222228" }))); for (const [x, z] of [[1.2, D - 0.4], [1.6, D - 0.4], [1.2, D - 0.2], [1.6, D - 0.2]]) b.add(cyl(x, 1.0, z, 0.08, 0.08, 0.015), lam("gBurner", () => ({ color: "#5a5a64" })));
  b.add(bx(-W, 0, D - 0.7, -W + 0.6, 1.9, D), lam("gFridge", () => ({ color: "#d6dce4" }))); b.add(bx(-W + 0.55, 1.0, D - 0.72, -W + 0.58, 1.5, D - 0.68), lam("gFridgeH", () => ({ color: "#5a5a64" })));
  b.add(bx(-W + 0.7, 1.6, D - 0.4, 0.8, 2.3, D), lam("gWallCab", () => ({ color: "#8a6a48" }))); b.add(bx(1.2, 1.6, D - 0.4, W - 0.05, 2.3, D), lam("gWallCab", () => ({ color: "#8a6a48" })));
  emi(root, new THREE.PlaneGeometry(0.7, 0.55).translate(0.05, 1.45, D - 0.02), new THREE.Color(0.1, 0.16, 0.34));
  // dining table with two chairs, the half-eaten plate, a spoon on the floor, scattered food
  const tx = 0, tz = -0.2; b.add(bx(tx - 0.7, 0.72, tz - 0.45, tx + 0.7, 0.77, tz + 0.45), wood); for (const [x, z] of [[-0.65, -0.4], [0.65, -0.4], [-0.65, 0.4], [0.65, 0.4]]) b.add(bx(tx + x - 0.035, 0, tz + z - 0.035, tx + x + 0.035, 0.72, tz + z + 0.035), woodD);
  for (const [x, z, dz] of [[tx - 0.2, tz - 0.8, 0], [tx + 0.25, tz + 0.85, 1]]) { b.add(bx(x - 0.22, 0.44, z - 0.22, x + 0.22, 0.49, z + 0.22), wood); for (const [a, c] of [[-0.2, -0.2], [0.2, -0.2], [-0.2, 0.2], [0.2, 0.2]]) b.add(bx(x + a - 0.02, 0, z + c - 0.02, x + a + 0.02, 0.44, z + c + 0.02), woodD); b.add(bx(x - 0.22, 0.49, z + (dz ? 0.17 : -0.22), x + 0.22, 1.0, z + (dz ? 0.22 : -0.17)), wood); }
  b.add(cyl(tx - 0.1, 0.77, tz - 0.12, 0.2, 0.16, 0.03, 20), lam("gPlate", () => ({ color: "#e8e6ee" }))); b.add(cyl(tx - 0.1, 0.8, tz - 0.12, 0.13, 0.12, 0.03, 14), lam("gFood", () => ({ color: "#c98a3a" })));
  for (let k = 0; k < 7; k++) b.add(new THREE.SphereGeometry(0.018, 6, 5).translate(tx - 0.3 + k * 0.08, 0.785, tz + 0.12 + 0.05 * Math.sin(k * 2)), lam("gFoodBit", () => ({ color: "#d9a04a" })));
  b.add(bx(tx + 0.08, 0.77, tz + 0.2, tx + 0.28, 0.785, tz + 0.23), lam("gSpoon", () => ({ color: "#c9ccd2" }))); b.add(bx(0.5, 0.0, -0.6, 0.65, 0.015, -0.5), lam("gSpoon", () => ({ color: "#c9ccd2" })));   // the fallen spoon on the floor
  b.add(cyl(tx + 0.5, 0.77, tz - 0.1, 0.045, 0.04, 0.11, 10), lam("gGlass", () => ({ color: "#bcd8ea" })));
  b.build(root);
  const ceiling = new THREE.Group(); root.add(ceiling); const cb = new Batch(); cb.add(bx(-W - 0.14, H, -D - 0.14, W + 0.14, H + 0.1, D + 0.14), lam("gCeil", () => ({ color: "#bfb09a" }))); cb.add(bx(-0.9, H, -D - 9, 0.9, H + 0.1, -D), lam("gCeil", () => ({ color: "#bfb09a" }))); cb.build(ceiling);
  emi(root, new THREE.CylinderGeometry(0.1, 0.22, 0.2, 16).translate(0, 2.05, -0.2), new THREE.Color(2.4, 1.8, 0.9)); b.add; const pc = new THREE.Mesh(new THREE.CylinderGeometry(0.01, 0.01, 0.75).translate(0, 2.45, -0.2), new THREE.MeshBasicMaterial({ color: "#241726" })); root.add(pc);
  glow(root, 0, 2.0, -0.2, 3.2, 3.2, new THREE.Color(1.0, 0.7, 0.35)); glow(root, 0, 0.03, -0.2, 3.0, 2.4, new THREE.Color(0.9, 0.55, 0.25), true);
  return { root, ceiling, W, D };
};

export const buildExterior = (scene) => {
  const root = new THREE.Group(); root.position.set(SET_X.exterior, 0, 0); scene.add(root);
  const r = rng(31), b = new Batch(), wm = wallMat("gHouseWall", "#cdbf9c"), roof = lam("gRoof", () => ({ color: "#8a3a2a", side: THREE.DoubleSide })), wood = lam("gWood", () => ({ color: "#6a4428" }));
  b.add(new THREE.PlaneGeometry(260, 260).rotateX(-Math.PI / 2).translate(0, -0.02, 0), lam("gExtGround", () => ({ color: "#27423a" })));
  b.add(new THREE.PlaneGeometry(260, 9).rotateX(-Math.PI / 2).translate(0, 0.0, -14), lam("gRoad", () => ({ color: "#3a3d46" }))); b.add(new THREE.PlaneGeometry(2.2, 12).rotateX(-Math.PI / 2).translate(0, 0.003, -7.5), lam("gPath", () => ({ color: "#a89a82" })));
  // the house: two-storey box, gabled roof, door, windows, porch, chimney, boundary wall + gate
  b.add(bx(-5, 0, 0, 5, 6.0, 7), wm); b.add(bx(-5.03, 2.95, -0.03, 5.03, 3.12, 7.03), lam("gHouseBand", () => ({ color: "#8a7a5a" })));
  b.add(new THREE.ConeGeometry(7.4, 2.6, 4).rotateY(Math.PI / 4).scale(1.0, 1, 0.75).translate(0, 7.45, 3.5), roof); b.add(bx(2.6, 7.6, 4.8, 3.3, 9.2, 5.5), lam("gChimney", () => ({ color: "#6a4a3a" })));
  b.add(bx(-0.6, 0, -0.1, 0.6, 2.15, 0.06), lam("gDoor", () => ({ color: "#6a4a30" }))); b.add(bx(-1.1, 2.3, -1.4, 1.1, 2.4, 0.2), wood); for (const x of [-1.0, 1.0]) b.add(bx(x - 0.06, 0, -1.3, x + 0.06, 2.3, -1.18), wood); b.add(bx(-1.3, 0, -1.4, 1.3, 0.12, 0.2), lam("gStep", () => ({ color: "#8a8478" })));
  const wins = [[-3.2, 1.0], [3.2, 1.0], [-3.2, 3.8], [0, 3.8], [3.2, 3.8]];
  const lit = [];
  for (const [x, y] of wins) { b.add(bx(x - 0.72, y - 0.05, -0.05, x + 0.72, y, 0.05), wood); b.add(bx(x - 0.72, y + 1.1, -0.05, x + 0.72, y + 1.15, 0.05), wood); for (const dx of [-0.72, 0.72]) b.add(bx(x + dx - 0.04, y, -0.05, x + dx + 0.04, y + 1.1, 0.05), wood); b.add(bx(x - 0.02, y, -0.05, x + 0.02, y + 1.1, 0.05), wood); lit.push(emi(root, new THREE.PlaneGeometry(1.36, 1.1).translate(x, y + 0.55, -0.02), new THREE.Color(0.1, 0.16, 0.3))); }
  b.add(bx(-5.5, 0, -6.2, -1.3, 1.3, -6.0), wm); b.add(bx(1.3, 0, -6.2, 5.5, 1.3, -6.0), wm); for (let x = -1.3; x <= 1.3; x += 0.2) b.add(bx(x - 0.02, 0, -6.12, x + 0.02, 1.3, -6.08), lam("gGate", () => ({ color: "#1a1a20" })));
  for (const [x, z, hh] of [[-9, -2, 7], [9, -3, 8], [-14, 6, 8], [14, 7, 9], [-8, 12, 7], [8, 13, 8]]) addVeg(b, ["round", "fat"][Math.floor(r() * 2)], x, 0, z, hh, x + z);
  b.add(cyl(4.2, 0, -7.5, 0.06, 0.07, 4.8, 8), lam("gLampPost", () => ({ color: "#1a1a20" }))); b.add(bx(4.2, 4.7, -7.55, 5.2, 4.78, -7.45), lam("gLampPost", () => ({ color: "#1a1a20" })));
  b.build(root);
  // the porch lamp and the street lamp glow
  const lamp = glow(root, 4.9, 4.6, -7.5, 3.0, 3.0, new THREE.Color(0.9, 0.78, 0.4)); const porch = glow(root, 0, 2.5, -0.3, 2.4, 2.4, new THREE.Color(0.9, 0.7, 0.3));
  // the police jeep (day)
  const jeep = new THREE.Group(); jeep.position.set(3.4, 0, -9.5); root.add(jeep); jeep.visible = false;
  const jb = new Batch(); jb.add(bx(-1.1, 0.35, -2.2, 1.1, 1.1, 2.2), lam("gJeep", () => ({ color: "#e8eaf0" }))); jb.add(bx(-1.0, 1.1, -0.3, 1.0, 1.8, 1.8), lam("gJeepTop", () => ({ color: "#d9dce4" }))); jb.add(bx(-0.98, 1.15, 1.8, 0.98, 1.72, 1.84), lam("gGlassDark", () => ({ color: "#1a2430" })));
  jb.add(bx(-1.12, 0.65, -2.2, 1.12, 0.78, 2.2), lam("gJeepStripe", () => ({ color: "#2a4a9a" }))); for (const [x, z] of [[-1.1, -1.4], [1.1, -1.4], [-1.1, 1.4], [1.1, 1.4]]) jb.add(new THREE.CylinderGeometry(0.4, 0.4, 0.22, 14).rotateZ(Math.PI / 2).translate(x, 0.4, z), lam("gTyre", () => ({ color: "#18181c" })));
  jb.add(bx(-0.5, 1.8, 0.5, -0.05, 1.9, 1.1), lam("gSirenR", () => ({ color: "#d42f3a" }))); jb.add(bx(0.05, 1.8, 0.5, 0.5, 1.9, 1.1), lam("gSirenB", () => ({ color: "#2f4ad4" }))); jb.build(jeep);
  return { root, jeep, lit, lamp, porch };
};
