// Rampur for "Samosa": the dusty chowk with the peepal tree on its platform, Chhedilal's little pucca shop (open front,
// wooden counter, tin awning, a signboard with only a painted samosa), the big black kadhai on its mud chulha with the
// samosas in the oil, the potato basket + flour heap, Kamla's green thela (from scene 4), mud houses all round, fields
// and far hills; a lantern-lit back room (ROOM) and the mela ground (MELA): giant wheel, striped stalls, bunting, the
// big table with five hundred samosas. world.ts drives the oil colour, basket, flour heap, thela, wheel and glows.
import * as THREE from "three";
import { Batch, boxGeo, V, lam, prop, setSight, addVeg, Ray } from "./build";
import { ctex, grass, rng } from "./paint";
import { SHOP, KADHAI, THELA, TREE, ROOM, MELA, TABLE, WHEEL } from "./story";

export type Village = {
  oil: THREE.MeshBasicMaterial; fried: THREE.Group; potatoes: THREE.Group; atta: THREE.Mesh; thela: THREE.Group; wheel: THREE.Group;
  fire: THREE.Mesh[]; lantern: THREE.Mesh; window: THREE.Mesh; heap: THREE.Group;
};

const dust = () => ctex("sDust", 512, 512, (g, r) => {
  g.fillStyle = "#d9b98a"; g.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 420; i++) { g.fillStyle = r() < 0.5 ? "rgba(180,140,95,0.28)" : "rgba(240,215,170,0.3)"; g.beginPath(); g.ellipse(r() * 512, r() * 512, 3 + r() * 14, 2 + r() * 6, r() * 3, 0, 7); g.fill(); }
});
const mud = (key: string, wall: string, band: string) => ctex(key, 256, 256, (g, r) => {
  g.fillStyle = wall; g.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 80; i++) { g.fillStyle = "rgba(150,100,60,0.18)"; g.fillRect(r() * 256, r() * 256, 10 + r() * 30, 3 + r() * 6); }
  g.fillStyle = "#f2e6cf"; g.fillRect(0, 200, 256, 56);
  g.fillStyle = band; g.fillRect(0, 196, 256, 6);
});
const tiles = () => ctex("sTiles", 256, 256, (g) => {
  g.fillStyle = "#b8573a"; g.fillRect(0, 0, 256, 256);
  for (let y = 0; y < 256; y += 32) for (let x = 0; x < 256; x += 32) { g.fillStyle = (x / 32 + y / 32) % 2 ? "#a84b31" : "#c46241"; g.beginPath(); g.ellipse(x + 16 + (y % 64 ? 16 : 0), y + 16, 15, 14, 0, Math.PI, 0); g.fill(); }
});
const tin = () => ctex("sTin", 256, 256, (g) => { g.fillStyle = "#8f9aa6"; g.fillRect(0, 0, 256, 256); for (let x = 0; x < 256; x += 16) { g.fillStyle = "#b3bcc6"; g.fillRect(x, 0, 6, 256); } });
const stripes = (a: string, b: string) => ctex("sStripe" + a + b, 256, 256, (g) => { for (let x = 0; x < 256; x += 32) { g.fillStyle = (x / 32) % 2 ? a : b; g.fillRect(x, 0, 32, 256); } });
const signTex = () => ctex("sSign", 600, 220, (g) => {
  // board with only a painted samosa (no letters), drawn with canvas paths
  g.fillStyle = "#c8323a"; g.fillRect(0, 0, 600, 220);
  g.fillStyle = "#f2c94c"; g.fillRect(22, 20, 556, 180);
  g.lineJoin = "round"; g.lineWidth = 10; g.strokeStyle = "#241726";
  g.fillStyle = "#e7a23a"; g.beginPath(); g.moveTo(300, 36); g.quadraticCurveTo(312, 40, 392, 172); g.quadraticCurveTo(300, 190, 208, 172); g.quadraticCurveTo(288, 40, 300, 36); g.fill(); g.stroke();
  g.strokeStyle = "#c27a22"; g.lineWidth = 6; g.beginPath(); g.moveTo(292, 70); g.lineTo(306, 150); g.stroke();
  for (const x of [120, 480]) { g.fillStyle = "#f6f0e0"; g.strokeStyle = "#241726"; g.lineWidth = 6; g.beginPath(); g.ellipse(x, 110, 40, 34, 0, 0, 7); g.fill(); g.stroke(); g.fillStyle = "#5fae3a"; g.beginPath(); g.ellipse(x, 110, 26, 21, 0, 0, 7); g.fill(); }
});

/** a samosa: a triangular pyramid (3-sided cone), slightly rounded by scaling */
export const SAMOSA_G = new THREE.ConeGeometry(0.1, 0.17, 3, 1).translate(0, 0.085, 0);
const m4 = (p: THREE.Vector3, q: THREE.Quaternion, s: THREE.Vector3 | number = 1) => new THREE.Matrix4().compose(p, q, typeof s === "number" ? V(s, s, s) : s);
const Q = (x: number, y: number, z: number) => new THREE.Quaternion().setFromEuler(new THREE.Euler(x, y, z, "YXZ"));
const I = new THREE.Quaternion();

const mudHouse = (b: Batch, x: number, z: number, w: number, d: number, h: number, yaw: number, k: number) => {
  const walls = lam("sMud" + (k % 3), () => ({ map: mud("sMudT" + (k % 3), ["#d9a86c", "#e6c08a", "#cf9a66"][k % 3], ["#c0533a", "#3f8fd6", "#2f9a4a"][k % 3]) }));
  const roof = lam("sRoof", () => ({ map: tiles(), side: THREE.DoubleSide }));
  const M = new THREE.Matrix4().compose(V(x, 0, z), Q(0, yaw, 0), V(1, 1, 1));
  b.add(new THREE.BoxGeometry(w, h, d).translate(0, h / 2, 0), walls, M);
  b.add(new THREE.ConeGeometry(Math.hypot(w, d) * 0.6, 1.5, 4, 1).rotateY(Math.PI / 4).scale(w / Math.hypot(w, d) * 1.2, 1, d / Math.hypot(w, d) * 1.2).translate(0, h + 0.74, 0), roof, M);
  b.add(boxGeo(V(-0.45, 0, -d / 2 - 0.04), V(0.45, 1.8, -d / 2 + 0.02)), lam("sDoor", () => ({ color: "#6b4226" })), M);
};

export const buildVillage = (root: THREE.Object3D, rays: Ray[]): Village => {
  setSight(rays);
  const r = rng(777), U = (a: number, c: number) => a + (c - a) * r();
  const b = new Batch();
  // ---- ground: grass everywhere, the packed-earth chowk, field patches beyond the houses
  const gm = lam("sGrass", () => ({ map: grass() }));
  if (gm.map) { gm.map.wrapS = gm.map.wrapT = THREE.RepeatWrapping; gm.map.repeat.set(90, 90); }
  b.add(new THREE.PlaneGeometry(900, 900).rotateX(-Math.PI / 2).translate(30, 0, 20), gm);
  const dm = lam("sDustM", () => ({ map: dust() }));
  if (dm.map) { dm.map.wrapS = dm.map.wrapT = THREE.RepeatWrapping; dm.map.repeat.set(8, 8); }
  b.add(new THREE.CircleGeometry(19, 48).rotateX(-Math.PI / 2).translate(0, 0.01, 5), dm);
  b.add(new THREE.PlaneGeometry(5, 60).rotateX(-Math.PI / 2).translate(0, 0.008, -32), dm);
  for (let k = 0; k < 14; k++) {
    const a = (k / 14) * Math.PI * 2, d = 46 + 10 * (k % 3), col = ["#c9b45a", "#8fbf4a", "#a8c858", "#d9c070"][k % 4];
    b.add(new THREE.PlaneGeometry(22, 16).rotateX(-Math.PI / 2).rotateY(a).translate(Math.cos(a) * d, 0.006, 5 + Math.sin(a) * d), lam("sField" + (k % 4), () => ({ color: col })));
  }
  // ---- the peepal tree on its round platform
  b.add(new THREE.CylinderGeometry(2.6, 2.7, 0.5, 28).translate(TREE[0], 0.25, TREE[2]), lam("sChabutra", () => ({ color: "#e8dcc4" })));
  b.add(new THREE.CylinderGeometry(0.45, 0.7, 5, 10).translate(TREE[0], 2.5, TREE[2]), lam("sTrunk", () => ({ color: "#7a5a3a" })));
  for (let k = 0; k < 9; k++) addVeg(b, "bush", TREE[0] + U(-3, 3), U(4.6, 6.8), TREE[2] + U(-2.4, 2.4), U(2.6, 3.6), 300 + k);
  // hand pump
  b.add(new THREE.CylinderGeometry(0.08, 0.1, 1.0, 8).translate(-10.5, 0.5, 9.5), lam("sPump", () => ({ color: "#3f6f5a" })));
  b.add(boxGeo(V(-10.6, 0.9, 9.4), V(-10.0, 0.98, 9.6)), lam("sPump", () => ({ color: "#3f6f5a" })));
  // ---- Chhedilal's shop: pucca walls (whitewash + blue band), open front, tin awning, counter, shelves, sign
  const [sx, , sz] = SHOP, sw = 4.4, sd = 4.0, sh = 3.0, x0 = sx - sw / 2, x1 = sx + sw / 2, z0 = sz - sd / 2, z1 = sz + sd / 2;
  const wall = lam("sShopWall", () => ({ map: mud("sShopT", "#f2ead8", "#3f7fd6"), side: THREE.DoubleSide }));
  b.add(boxGeo(V(x0 - 0.2, 0, z0), V(x0, sh, z1)), wall);
  b.add(boxGeo(V(x1, 0, z0), V(x1 + 0.2, sh, z1)), wall);
  b.add(boxGeo(V(x0 - 0.2, 0, z1), V(x1 + 0.2, sh, z1 + 0.2)), wall);
  b.add(boxGeo(V(x0 - 0.3, sh, z0 - 0.1), V(x1 + 0.3, sh + 0.25, z1 + 0.3)), lam("sSlab", () => ({ color: "#d9d0bc" })));
  b.add(boxGeo(V(x0 - 0.2, 2.45, z0 - 0.05), V(x1 + 0.2, sh, z0 + 0.15)), wall);
  b.add(new THREE.PlaneGeometry(sw + 3.0, 1.5).rotateX(-Math.PI / 2 + 0.32).translate(sx + 0.8, 2.35, z0 - 0.7), lam("sTin", () => ({ map: tin(), side: THREE.DoubleSide })));
  for (const x of [x0 - 0.5, x1 + 2.2]) b.add(new THREE.CylinderGeometry(0.05, 0.05, 2.2, 6).translate(x, 1.1, z0 - 1.35), lam("sPole", () => ({ color: "#6b4a2e" })));
  const signM = new THREE.Mesh(new THREE.PlaneGeometry(2.6, 0.95).rotateY(Math.PI).translate(sx, 3.55, z0 - 0.16), new THREE.MeshLambertMaterial({ map: signTex(), side: THREE.DoubleSide }));
  root.add(signM);
  const wood = lam("sWood", () => ({ color: "#9a6a3e" }));
  b.add(boxGeo(V(x0 + 0.2, 0, z0 - 0.45), V(x1 - 0.35, 0.95, z0 - 0.0)), wood);           // counter
  b.add(boxGeo(V(x0 + 0.15, 0.95, z0 - 0.5), V(x1 - 0.3, 1.0, z0 + 0.05)), lam("sCounterTop", () => ({ color: "#7a4e2a" })));
  for (const y of [1.2, 1.7, 2.2]) b.add(boxGeo(V(x0 + 0.1, y, z1 - 0.45), V(x1 - 0.1, y + 0.06, z1)), wood);  // shelves
  for (let k = 0; k < 12; k++) b.add(new THREE.CylinderGeometry(0.11, 0.11, 0.3, 10).translate(x0 + 0.4 + (k % 6) * 0.65, (k < 6 ? 1.2 : 1.7) + 0.21, z1 - 0.22), lam("sJar" + (k % 3), () => ({ color: ["#e8c45a", "#d9eef7", "#c0533a"][k % 3] })));
  // the galla (cash box) on the counter, a stack of leaf plates
  b.add(boxGeo(V(x0 + 0.5, 1.0, z0 - 0.4), V(x0 + 1.0, 1.25, z0 - 0.08)), lam("sGalla", () => ({ color: "#3a5f8a" })));
  b.add(new THREE.CylinderGeometry(0.2, 0.2, 0.1, 16).translate(x0 + 1.5, 1.05, z0 - 0.25), lam("sLeaf", () => ({ color: "#5f9a3a" })));
  // sacks beside the counter: potatoes (brown) and flour (white)
  for (const [x, col] of [[x0 + 0.4, "#b89a6a"], [x0 + 1.1, "#f2efe6"]] as const)
    b.add(new THREE.SphereGeometry(0.42, 14, 10).scale(1, 1.3, 0.9).translate(x, 0.5, z1 - 1.0), lam("sSack" + col, () => ({ color: col })));
  // ---- the kadhai on its chulha (outside the right corner), oil + fried samosas, the fire glow
  const [kx, , kz] = KADHAI;
  b.add(new THREE.CylinderGeometry(0.62, 0.72, 0.55, 20).translate(kx, 0.275, kz), lam("sChulha", () => ({ color: "#b0703e" })));
  b.add(new THREE.SphereGeometry(0.68, 24, 12, 0, Math.PI * 2, Math.PI / 2, Math.PI / 2).translate(kx, 0.86, kz), lam("sKadhai", () => ({ color: "#2a2628", side: THREE.DoubleSide })));
  for (const sd2 of [-1, 1]) b.add(new THREE.TorusGeometry(0.1, 0.025, 6, 12).rotateY(Math.PI / 2).translate(kx + sd2 * 0.72, 0.84, kz), lam("sKadhai", () => ({ color: "#2a2628" })));
  const oil = new THREE.MeshBasicMaterial({ color: new THREE.Color("#d99a2a") });
  const oilM = new THREE.Mesh(new THREE.CircleGeometry(0.64, 32).rotateX(-Math.PI / 2).translate(kx, 0.82, kz), oil); root.add(oilM);
  const fire: THREE.Mesh[] = [];
  const fm = new THREE.MeshBasicMaterial({ color: new THREE.Color(2.4, 1.1, 0.3) });
  const fireM = new THREE.Mesh(new THREE.PlaneGeometry(0.42, 0.24).translate(kx, 0.16, kz - 0.71), fm); root.add(fireM); fire.push(fireM);
  // the potato basket and the flour heap on a low stool by the kadhai
  b.add(new THREE.CylinderGeometry(0.34, 0.26, 0.3, 14, 1, true).translate(kx + 1.05, 0.5, kz + 0.3), lam("sBasket", () => ({ color: "#c99a5a", side: THREE.DoubleSide })));
  b.add(boxGeo(V(kx + 0.6, 0, kz - 0.1), V(kx + 1.9, 0.35, kz + 0.7)), wood);
  const fried = new THREE.Group(), pots = new THREE.Group(); root.add(fried, pots);
  const fb = new Batch(), pb = new Batch();
  for (let k = 0; k < 7; k++) { const a = k * 0.9 + 0.3, d = k ? 0.22 + 0.12 * (k % 2) : 0; fb.add(SAMOSA_G, lam("sSamosaK", () => ({ color: "#e7a23a" })), m4(V(kx + d * Math.cos(a), 0.78, kz + d * Math.sin(a)), Q(0.25 * Math.sin(k), k, 0.2 * Math.cos(k)), 1.3)); }
  for (let k = 0; k < 14; k++) pb.add(new THREE.SphereGeometry(0.075, 10, 8).scale(1, 0.85, 1), lam("sPotato", () => ({ color: "#c9a060" })), m4(V(kx + 1.05 + U(-0.2, 0.2), 0.6 + (k % 3) * 0.06, kz + 0.3 + U(-0.2, 0.2)), I));
  fb.build(fried); pb.build(pots);
  fried.position.set(kx, 0, kz); fried.children.forEach((m) => { m.position.set(-kx, 0, -kz); m.updateMatrix(); });
  pots.position.set(kx + 1.05, 0.55, kz + 0.3); pots.children.forEach((m) => { m.position.set(-(kx + 1.05), -0.55, -(kz + 0.3)); m.updateMatrix(); });
  const atta = new THREE.Mesh(new THREE.SphereGeometry(0.3, 16, 10, 0, Math.PI * 2, 0, Math.PI / 2), lam("sAtta", () => ({ color: "#f6f1e2" })));
  atta.position.set(kx + 1.55, 0.35, kz + 0.3); atta.castShadow = true; root.add(atta);
  // ---- Kamla's thela: green cart, two big wheels, striped canopy, small kadhai, potatoes, a tray of samosas
  const thela = new THREE.Group(); root.add(thela);
  const tb = new Batch(), [tx, , tz] = THELA;
  const green = lam("sThela", () => ({ color: "#2f9a4a" }));
  tb.add(boxGeo(V(tx - 1.25, 0.72, tz - 0.6), V(tx + 1.25, 0.92, tz + 0.6)), green);
  tb.add(boxGeo(V(tx - 1.25, 0.92, tz - 0.62), V(tx + 1.25, 1.0, tz - 0.56)), lam("sThelaRim", () => ({ color: "#f2c94c" })));
  for (const sd2 of [-1, 1]) tb.add(new THREE.TorusGeometry(0.4, 0.05, 8, 20).rotateY(Math.PI / 2).translate(tx + sd2 * 0.7, 0.42, tz - 0.66), lam("sWheel", () => ({ color: "#3a2a24" })));
  for (const [dx, dz] of [[-1.2, -0.55], [1.2, -0.55], [-1.2, 0.55], [1.2, 0.55]]) tb.add(new THREE.CylinderGeometry(0.035, 0.035, 1.5, 6).translate(tx + dx, 1.65, tz + dz), lam("sPole", () => ({ color: "#6b4a2e" })));
  tb.add(new THREE.BoxGeometry(2.7, 0.06, 1.4).translate(tx, 2.42, tz), lam("sCanopy", () => ({ map: stripes("#e8673f", "#f2c94c") })));
  tb.add(new THREE.SphereGeometry(0.36, 18, 10, 0, Math.PI * 2, Math.PI / 2, Math.PI / 2).translate(tx - 0.6, 1.25, tz), lam("sKadhai", () => ({ color: "#2a2628", side: THREE.DoubleSide })));
  tb.add(new THREE.CylinderGeometry(0.3, 0.34, 0.32, 14).translate(tx - 0.6, 1.08, tz), lam("sChulha", () => ({ color: "#b0703e" })));
  tb.add(new THREE.CircleGeometry(0.34, 24).rotateX(-Math.PI / 2).translate(tx - 0.6, 1.22, tz), lam("sOilFresh", () => ({ color: "#f2c443" })));
  tb.add(new THREE.CylinderGeometry(0.42, 0.42, 0.04, 24).translate(tx + 0.5, 1.0, tz - 0.05), lam("sTray", () => ({ color: "#c9ccd2" })));
  for (let k = 0; k < 9; k++) tb.add(SAMOSA_G, lam("sSamosa", () => ({ color: "#e7a23a" })), m4(V(tx + 0.5 + 0.24 * Math.cos(k * 0.7) * (k % 3 ? 1 : 0.2), 1.02, tz - 0.05 + 0.24 * Math.sin(k * 0.7) * (k % 3 ? 1 : 0.2)), Q(0, k, 0), 1.5));
  for (let k = 0; k < 10; k++) tb.add(new THREE.SphereGeometry(0.075, 10, 8), lam("sPotato", () => ({ color: "#c9a060" })), m4(V(tx + 1.0 + U(-0.12, 0.12), 0.98 + (k % 2) * 0.06, tz + 0.3 + U(-0.12, 0.12)), I));
  tb.build(thela);
  // ---- houses around the chowk (backs to the fields), trees between
  const houses: [number, number, number, number, number, number][] = [
    [-15, 10, 6, 5, 2.6, 0.4], [-16, -2, 5, 5, 2.4, 1.3], [-12, 18, 6, 4.5, 2.6, 0.2], [6, 18, 6, 5, 2.7, 0], [14, 15, 5, 5, 2.5, -0.5],
    [16, 3, 5, 6, 2.6, -1.4], [15, -8, 6, 5, 2.4, -1.8], [-14, -12, 5.5, 4.5, 2.5, 2.0], [-6, 22, 5, 4, 2.4, 0.1], [22, 24, 6, 5, 2.5, -0.6],
    [-24, 4, 6, 5, 2.5, 1.5], [-22, 22, 5, 5, 2.4, 0.7], [24, -2, 5, 5, 2.5, -1.6], [-4, 30, 6, 5, 2.6, 0], [10, 30, 5, 5, 2.4, -0.3],
  ];
  houses.forEach(([x, z, w, d, h, yaw], k) => mudHouse(b, x, z, w, d, h, yaw, k));
  for (const [x, z, h] of [[-19, 14, 9], [-9, 26, 10], [19, 9, 10], [20, -12, 9], [-20, -6, 10], [2, 26, 11], [-26, 14, 11], [27, 14, 10], [-8, -16, 9], [10, -16, 9]] as const)
    prop(b, {}, "tree_oak", x, 0, z, h, x);
  for (let k = 0; k < 60; k++) { const a = r() * Math.PI * 2, d = U(34, 80); prop(b, {}, ["tree_fat", "tree_oak", "tree-high-round"][k % 3], Math.cos(a) * d, 0, 5 + Math.sin(a) * d, U(8, 13), k); }
  for (let k = 0; k < 12; k++) {
    const a = (k / 12) * Math.PI * 2, d = 260 + 40 * (k % 3);
    b.add(new THREE.SphereGeometry(1, 20, 10, 0, Math.PI * 2, 0, Math.PI / 2).scale(80 + 20 * (k % 4), 24 + 10 * (k % 3), 55).translate(30 + Math.cos(a) * d, -2, 20 + Math.sin(a) * d),
      lam("sHill" + (k % 2), () => ({ color: k % 2 ? "#7fa86a" : "#8fb47a" })));
  }
  // ---- the back room (night): walls, a window, a low chowki with coin piles, Kamla's paraat, the lantern
  const [rx, , rz] = ROOM;
  const rw = lam("sRoomWall", () => ({ color: "#d9b58a", side: THREE.DoubleSide }));
  b.add(new THREE.PlaneGeometry(6, 3).translate(rx, 1.5, rz + 2.5), rw);
  b.add(new THREE.PlaneGeometry(5, 3).rotateY(Math.PI / 2).translate(rx - 3, 1.5, rz), rw);
  b.add(new THREE.PlaneGeometry(5, 3).rotateY(-Math.PI / 2).translate(rx + 3, 1.5, rz), rw);
  b.add(new THREE.PlaneGeometry(6, 5).rotateX(-Math.PI / 2).translate(rx, 0.005, rz), lam("sRoomFloor", () => ({ color: "#a8784e" })));
  b.add(new THREE.PlaneGeometry(6, 5).rotateX(Math.PI / 2).translate(rx, 3, rz), rw);
  b.add(boxGeo(V(rx - 1.3, 0, rz + 0.6), V(rx - 0.2, 0.3, rz + 1.0)), wood);   // the chowki in front of Chhedi
  for (let k = 0; k < 6; k++) b.add(new THREE.CylinderGeometry(0.06, 0.06, 0.04 + 0.03 * (k % 3), 12).translate(rx - 1.1 + k * 0.16, 0.32 + 0.02 * (k % 3), rz + 0.8), lam("sCoin", () => ({ color: "#f2c443" })));
  b.add(new THREE.CylinderGeometry(0.36, 0.3, 0.08, 20).translate(rx + 0.8, 0.04, rz + 0.85), lam("sParaat", () => ({ color: "#c9ccd2" })));
  b.add(new THREE.SphereGeometry(0.16, 14, 8, 0, Math.PI * 2, 0, Math.PI / 2).translate(rx + 0.8, 0.08, rz + 0.85), lam("sAtta", () => ({ color: "#f6f1e2" })));
  b.add(new THREE.CylinderGeometry(0.2, 0.22, 0.6, 10).translate(rx + 0.05, 0.3, rz + 2.15), wood);      // stool for the lantern
  b.add(new THREE.CylinderGeometry(0.1, 0.12, 0.08, 10).translate(rx + 0.05, 0.64, rz + 2.15), lam("sLanternBase", () => ({ color: "#5a4a3a" })));
  const lantern = new THREE.Mesh(new THREE.SphereGeometry(0.12, 14, 10).scale(1, 1.3, 1).translate(rx + 0.05, 0.8, rz + 2.15), new THREE.MeshBasicMaterial({ color: new THREE.Color(3.2, 2.0, 0.8) }));
  root.add(lantern);
  const window = new THREE.Mesh(new THREE.PlaneGeometry(1.0, 1.1).translate(rx - 1.8, 1.7, rz + 2.48), new THREE.MeshBasicMaterial({ color: new THREE.Color(0.25, 0.35, 0.8) }));
  root.add(window);
  // ---- the mela: giant wheel, striped stalls, bunting on poles, the big table of samosas, a swing
  const [mx, , mz] = MELA;
  const ground = lam("sMelaGround", () => ({ map: dust(), color: "#f0d8b0" }));
  b.add(new THREE.CircleGeometry(26, 48).rotateX(-Math.PI / 2).translate(mx, 0.012, mz + 6), ground);
  const stall = (x: number, z: number, yaw: number, a: string, c2: string) => {
    const M = new THREE.Matrix4().compose(V(x, 0, z), Q(0, yaw, 0), V(1, 1, 1));
    b.add(boxGeo(V(-1.5, 0, -0.6), V(1.5, 0.9, 0.6)), lam("sStallBox", () => ({ color: "#a8744a" })), M);
    for (const [dx, dz] of [[-1.5, -0.7], [1.5, -0.7], [-1.5, 0.7], [1.5, 0.7]]) b.add(new THREE.CylinderGeometry(0.05, 0.05, 2.4, 6).translate(dx, 1.2, dz), lam("sPole", () => ({ color: "#6b4a2e" })), M);
    b.add(new THREE.ConeGeometry(2.3, 0.9, 4).rotateY(Math.PI / 4).scale(1.0, 1, 0.55).translate(0, 2.8, 0), lam("sStall" + a + c2, () => ({ map: stripes(a, c2) })), M);
    for (let k = 0; k < 6; k++) b.add(new THREE.SphereGeometry(0.12, 10, 8).translate(-1.1 + k * 0.44, 1.0, -0.2), lam("sGoods" + (k % 3), () => ({ color: ["#e8673f", "#f2c94c", "#7b5ac9"][k % 3] })), M);
  };
  stall(mx - 10, mz + 10, 0.4, "#e8673f", "#fbf6ea"); stall(mx + 8, mz + 12, -0.3, "#3f8fd6", "#fbf6ea"); stall(mx - 13, mz + 2, 1.2, "#2f9a4a", "#f2c94c");
  stall(mx + 13, mz + 3, -1.1, "#c25a7a", "#fbf6ea"); stall(mx - 4, mz + 15, 0.1, "#7b5ac9", "#f2c94c");
  // bunting: zig-zag strings of little triangle flags between tall poles
  const poles: [number, number][] = [[mx - 12, mz - 2], [mx - 6, mz + 12], [mx + 6, mz + 12], [mx + 12, mz - 2], [mx, mz - 4]];
  for (const [x, z] of poles) b.add(new THREE.CylinderGeometry(0.06, 0.07, 5.4, 6).translate(x, 2.7, z), lam("sPole", () => ({ color: "#6b4a2e" })));
  const flagCols = ["#e8673f", "#f2c94c", "#2f9a4a", "#3f8fd6", "#c25a7a", "#fbf6ea"];
  const flagG = new THREE.BufferGeometry(); flagG.setAttribute("position", new THREE.Float32BufferAttribute([-0.18, 0, 0, 0.18, 0, 0, 0, -0.36, 0], 3)); flagG.computeVertexNormals();
  for (let i = 0; i < poles.length; i++) for (const j of [(i + 1) % poles.length, (i + 2) % poles.length]) {
    if (j < i && j !== (i + 1) % poles.length) continue;
    const [ax, az] = poles[i], [cx2, cz] = poles[j], n = Math.round(Math.hypot(cx2 - ax, cz - az) / 0.55);
    for (let k = 1; k < n; k++) {
      const u = k / n, x = ax + (cx2 - ax) * u, z = az + (cz - az) * u, y = 5.2 - 1.6 * 4 * u * (1 - u);
      b.add(flagG, lam("sFlag" + (k % 6), () => ({ color: flagCols[k % 6], side: THREE.DoubleSide })), m4(V(x, y, z), Q(0, Math.atan2(cx2 - ax, cz - az) + Math.PI / 2, 0)));
    }
  }
  // the big table with the heap of samosas
  const [tx2, , tz2] = TABLE;
  b.add(boxGeo(V(tx2 - 2.2, 0.8, tz2 - 0.7), V(tx2 + 2.2, 0.88, tz2 + 0.7)), lam("sCloth", () => ({ color: "#f6f0e0" })));
  b.add(boxGeo(V(tx2 - 2.25, 0.5, tz2 - 0.72), V(tx2 + 2.25, 0.82, tz2 - 0.7)), lam("sClothRed", () => ({ color: "#c8323a" })));
  for (const [dx, dz] of [[-2.0, -0.5], [2.0, -0.5], [-2.0, 0.5], [2.0, 0.5]]) b.add(boxGeo(V(tx2 + dx - 0.05, 0, tz2 + dz - 0.05), V(tx2 + dx + 0.05, 0.8, tz2 + dz + 0.05)), wood);
  const heap = new THREE.Group(); root.add(heap);
  const hb = new Batch();
  for (let layer = 0; layer < 6; layer++) {
    const rr = 1.0 - layer * 0.16, n = Math.max(1, Math.round(rr * 22));
    for (let k = 0; k < n; k++) for (const ring of [1, 0.6]) {
      if (ring < 1 && rr < 0.5) continue;
      const a = (k / n) * Math.PI * 2 + layer, x = tx2 + Math.cos(a) * rr * ring * 1.6, z = tz2 + Math.sin(a) * rr * ring * 0.5;
      hb.add(SAMOSA_G, lam("sSamosaPale", () => ({ color: "#e6ad4a" })), m4(V(x, 0.88 + layer * 0.13, z), Q(U(-0.3, 0.3), U(0, 6), U(-0.3, 0.3)), 1.4));
    }
  }
  hb.build(heap);
  // giant wheel: two rims, spokes, gondolas; the group turns (world.ts)
  const wheel = new THREE.Group(); wheel.position.set(WHEEL[0], 7.2, WHEEL[2]); root.add(wheel);
  const wb = new Batch(), steel = lam("sSteel", () => ({ color: "#e2453c" }));
  for (const zz of [-0.6, 0.6]) {
    wb.add(new THREE.TorusGeometry(6, 0.09, 8, 48).translate(0, 0, zz), steel);
    for (let k = 0; k < 12; k++) { const a = (k / 12) * Math.PI * 2; wb.add(new THREE.CylinderGeometry(0.04, 0.04, 6, 5).rotateZ(a + Math.PI / 2).translate(3 * Math.cos(a), 3 * Math.sin(a), zz), lam("sSpoke", () => ({ color: "#f2c94c" }))); }
  }
  for (let k = 0; k < 12; k++) { const a = (k / 12) * Math.PI * 2; wb.add(new THREE.BoxGeometry(0.8, 0.6, 1.0).translate(6 * Math.cos(a), 6 * Math.sin(a) - 0.4, 0), lam("sGondola" + (k % 3), () => ({ color: ["#3f8fd6", "#2f9a4a", "#f2c94c"][k % 3] }))); }
  wb.build(wheel);
  for (const sd2 of [-1, 1]) for (const zz of [-1.1, 1.1]) b.add(new THREE.CylinderGeometry(0.12, 0.14, 8.3, 6).rotateZ(sd2 * 0.45).translate(WHEEL[0] + sd2 * 1.8, 3.6, WHEEL[2] + zz), steel);
  // mela trees + far stalls
  for (const [x, z, h] of [[mx - 20, mz + 20, 11], [mx + 20, mz + 22, 12], [mx - 24, mz - 6, 10], [mx + 24, mz - 4, 11], [mx - 6, mz + 28, 12], [mx + 30, mz + 14, 11]] as const) prop(b, {}, "tree_oak", x, 0, z, h, x);
  b.build(root);
  return { oil, fried, potatoes: pots, atta, thela, wheel, fire, lantern, window, heap };
};
