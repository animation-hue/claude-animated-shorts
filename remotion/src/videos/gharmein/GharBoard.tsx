// @ts-nocheck
// Storyboard stills for "मेरे घर में कोई और रहता है": Amit's bedroom as a lit 3D set (room.ts, from the user's top-view sketch) with
// the Vasa ink-card cast standing in it. Frame f = view f (see VIEWS); render with scripts/stills.mjs.
import React, { useEffect, useMemo } from "react";
import * as THREE from "three";
import { AbsoluteFill, useCurrentFrame, useVideoConfig, getInputProps } from "remotion";
import { ThreeCanvas } from "@remotion/three";
import { useThree } from "@react-three/fiber";
import { EffectComposer } from "@react-three/postprocessing";
import { BlendFunction, BloomEffect, ToneMappingEffect, ToneMappingMode } from "postprocessing";
import { InkPass, noInkFallback, NOINK } from "./ink";
import { LensBlur } from "./lensblur";
import { GradeEffect, GRADES, GRADE_STRENGTH, gradeFor } from "./grade";
import { TONE, CHAR, untone } from "./shade";
import { LIGHTS, LOOK, moodLight, moodLook } from "./lights";
import { buildRoom, ROOM } from "./room";
import { buildLiving, buildKitchen, buildExterior } from "./sets";
import { VIEW_IDS } from "./shotmeta";
import { Pool, Actor, Fx, person, blob, prepare, SU } from "./cast";
import { AMIT_PJ, AMIT_COPY, SHADOWMAN, COP1, COP2 } from "./toon";


export type Cast = { who: string; x: number; z: number; s?: number; expr: string; facing?: -1 | 0 | 1; mode?: "stand" | "sit" | "lie"; y?: number; back?: boolean; talk?: string | null; lid?: number; ht?: number; walk?: boolean; ph?: number; arms?: number };
export type SetN = "bed" | "liv" | "kit" | "ext";
export type Mood = "moon" | "warm" | "dim" | "day" | "dark";
export type View = { id: string; set: SetN; mood: Mood; pos: [number, number, number]; look: [number, number, number]; fov: number; dof: number; focus?: [number, number, number]; ceiling?: boolean; south?: boolean; hand?: boolean; moon?: boolean; moonPos?: [number, number, number]; bat?: [number, number, number, number]; jeep?: boolean; lit?: number[]; cast?: Cast[]; roll?: number; fg?: { p: [number, number, number]; s: [number, number, number]; c?: string; r?: number }[] };
const WHO = { amit: { i: 1, o: AMIT_PJ, okey: "amit" }, copy: { i: 2, o: AMIT_COPY, okey: "copy" }, shadow: { i: 3, o: SHADOWMAN, okey: "shadow" }, cop1: { i: 4, o: COP1, okey: "cop1" }, cop2: { i: 5, o: COP2, okey: "cop2" } };
export const A = (x: number, z: number, expr = "worried", s = 0.84, extra: Partial<Cast> = {}): Cast => ({ who: "amit", x, z, s, expr, ...extra });
export const SH = (x: number, z: number, s = 1.2, extra: Partial<Cast> = {}): Cast => ({ who: "shadow", x, z, s, expr: "hollow", ...extra });
export const CP = (x: number, z: number, expr = "hollow_smile", s = 0.84, extra: Partial<Cast> = {}): Cast => ({ who: "copy", x, z, s, expr, ...extra });
export const LIE: Partial<Cast> = { mode: "lie", y: 0.95 };
export const BK: Partial<Cast> = { back: true };
export const VIEWS_ALL: View[] = [
  { id: "ext_night", set: "ext", mood: "dim", pos: [296, 2.6, -15], look: [300.5, 3.0, 0], fov: 50, dof: 2, moon: true, lit: [2] },
  { id: "ext_window", set: "ext", mood: "dim", pos: [297.0, 3.6, -8], look: [296.8, 4.2, 0], fov: 34, dof: 4, moon: true, lit: [2] },
  { id: "liv_wide", set: "liv", mood: "warm", pos: [101.9, 1.55, -2.5], look: [100.4, 0.9, 1.6], fov: 70, dof: 3, cast: [A(100.5, -0.9, "worried", 0.8, { back: false })] },
  { id: "liv_chair", set: "liv", mood: "warm", pos: [101.0, 1.15, -0.3], look: [101.5, 0.8, 1.7], fov: 46, dof: 5, focus: [101.5, 0.8, 1.7] },
  { id: "liv_shadow", set: "liv", mood: "dim", pos: [101.0, 1.2, -0.4], look: [101.5, 1.0, 2.2], fov: 50, dof: 4, cast: [SH(101.7, 2.55, 1.1)] },
  { id: "liv_amit", set: "liv", mood: "warm", pos: [100.7, 1.35, 0.4], look: [100.7, 1.3, 2.4], fov: 34, dof: 6, cast: [A(100.7, 1.5, "scared", 0.8)] },
  { id: "bed_wide", set: "bed", mood: "moon", pos: [-1.1, 2.4, 0.7], look: [0.1, 0.75, 2.05], fov: 56, dof: 3, moon: true, cast: [A(0.1, 1.35, "neutral", 0.95, LIE)] },
  { id: "bed_moon", set: "bed", mood: "moon", pos: [-1.6, 1.25, -0.25], look: [3.2, 1.9, -0.25], fov: 54, dof: 3, moon: true, moonPos: [46, 14, -3] },
  { id: "bed_wall", set: "bed", mood: "moon", pos: [1.5, 1.4, 1.9], look: [-3.0, 1.2, -1.6], fov: 58, dof: 3, cast: [SH(-2.7, -1.2, 1.3)] },
  { id: "bed_eyes", set: "bed", mood: "moon", pos: [0.1, 1.7, 1.95], look: [0.1, 0.8, 2.65], fov: 40, dof: 6, moon: true, cast: [A(0.1, 1.35, "scared", 0.86, LIE)] },
  { id: "bed_door", set: "bed", mood: "dim", pos: [0.3, 0.85, 1.6], look: [-3.2, 1.1, -2.0], fov: 56, dof: 4, cast: [SH(-3.0, -2.0, 1.3)] },
  { id: "bed_bat", set: "bed", mood: "moon", pos: [0.2, 1.1, 1.6], look: [3.2, 1.4, -0.25], fov: 62, dof: 4, moon: true, bat: [1.6, 1.25, 0.9, 1.4] },
  { id: "bed_sit", set: "bed", mood: "moon", pos: [-1.3, 1.3, -1.1], look: [0.1, 0.9, 1.9], fov: 52, dof: 4, moon: true, cast: [A(0.1, 1.6, "shock", 0.86, { mode: "sit", y: 0.5 })] },
  { id: "hall_walk", set: "kit", mood: "dark", pos: [200, 1.5, -10.8], look: [200, 1.3, -2.0], fov: 56, dof: 3, cast: [A(200, -6.2, "worried", 0.82, BK)] },
  { id: "kit_wide", set: "kit", mood: "warm", pos: [200.8, 1.6, -1.9], look: [199.6, 0.9, 1.4], fov: 68, dof: 3, cast: [A(200.2, -0.9, "worried", 0.8, BK)] },
  { id: "kit_plate", set: "kit", mood: "warm", pos: [200.9, 1.3, -1.4], look: [199.9, 0.8, -0.3], fov: 40, dof: 7, focus: [199.9, 0.8, -0.3] },
  { id: "kit_spoon", set: "kit", mood: "warm", pos: [199.9, 0.35, -1.5], look: [200.55, 0.02, -0.6], fov: 48, dof: 8, focus: [200.55, 0.02, -0.55] },
  { id: "kit_amit", set: "kit", mood: "warm", pos: [200.2, 1.3, -0.9], look: [200.3, 1.3, 0.8], fov: 34, dof: 6, cast: [A(200.3, 0.3, "scared", 0.8)] },
  { id: "kit_hall", set: "kit", mood: "dark", pos: [200.1, 1.4, -1.4], look: [200, 1.3, -9.0], fov: 54, dof: 3, cast: [SH(200, -8.2, 1.15)] },
  { id: "door_ajar", set: "bed", mood: "dim", pos: [0.6, 1.0, 2.0], look: [-3.2, 1.1, -2.0], fov: 62, dof: 3 },
  { id: "door_flick", set: "bed", mood: "dim", pos: [0.0, 1.2, 0.4], look: [-3.0, 1.2, -2.0], fov: 46, dof: 4, cast: [SH(-3.0, -2.0, 1.25)] },
  { id: "moon_dark", set: "bed", mood: "dark", pos: [-1.6, 1.45, -0.25], look: [3.2, 1.45, -0.25], fov: 54, dof: 3 },
  { id: "under_empty", set: "bed", mood: "dim", pos: [-0.1, 0.45, -0.5], look: [-0.1, 0.06, 0.7], fov: 56, dof: 12, focus: [-0.1, 0.05, 0.5] },
  { id: "under_hand", set: "bed", mood: "dim", pos: [-0.1, 0.16, -0.3], look: [-0.1, 0.07, 0.6], fov: 50, dof: 14, focus: [-0.1, 0.04, 0.3], hand: true },
  { id: "hand_grab", set: "bed", mood: "dim", pos: [-0.1, 0.4, -1.9], look: [-0.1, 0.6, 0.4], fov: 48, dof: 5, hand: true, cast: [A(-0.1, 0.35, "scared", 0.9)] },
  { id: "morn_wide", set: "bed", mood: "day", pos: [1.9, 1.65, -2.85], look: [-0.6, 1.0, 1.5], fov: 66, dof: 3, cast: [A(0.1, 1.5, "dazed", 0.86, { mode: "sit", y: 0.5 })] },
  { id: "cc_bed", set: "bed", mood: "dim", pos: [2.6, 2.4, -2.7], look: [-0.2, 0.5, 1.8], fov: 62, dof: 0, cast: [A(0.1, 1.35, "neutral", 0.95, LIE)] },
  { id: "cc_walk", set: "bed", mood: "dim", pos: [2.6, 2.4, -2.7], look: [-0.5, 0.4, 1.5], fov: 78, dof: 0, cast: [A(-0.2, 0.0, "dazed", 0.86), SH(-2.9, -2.0, 1.4)] },
  { id: "cc_kit", set: "kit", mood: "dim", pos: [201.9, 2.5, -1.9], look: [199.6, 0.5, 0.6], fov: 76, dof: 0, cast: [A(200.0, 0.1, "dazed", 0.82), SH(199.6, -0.7, 1.35)] },
  { id: "liv_doors", set: "liv", mood: "warm", pos: [98.5, 1.6, 2.4], look: [100.4, 0.9, -2.0], fov: 70, dof: 3, cast: [A(100.6, -1.9, "worried", 0.82, BK)] },
  { id: "cc_copy", set: "bed", mood: "dim", pos: [2.6, 2.4, -2.7], look: [-0.5, 0.4, 1.5], fov: 78, dof: 0, cast: [CP(-0.2, 0.3, "hollow", 0.88)] },
  { id: "ots_copy", set: "bed", mood: "dim", pos: [0.2, 1.5, -2.6], look: [-0.1, 1.1, 1.0], fov: 54, dof: 3, cast: [A(0.15, -1.2, "scared", 1.0, BK), CP(-0.1, 0.9, "hollow_smile", 0.88)] },
  { id: "copy_face", set: "bed", mood: "dim", pos: [-0.1, 1.3, 0.1], look: [-0.1, 1.35, 1.4], fov: 38, dof: 5, cast: [CP(-0.1, 0.95, "hollow_smile", 0.95, { facing: 0 })] },
  { id: "jeep", set: "ext", mood: "day", pos: [294, 1.8, -17], look: [301, 1.3, -6], fov: 54, dof: 3, jeep: true },
  { id: "cops_door", set: "liv", mood: "warm", pos: [99.6, 1.4, 0.8], look: [100.4, 1.0, -2.8], fov: 62, dof: 3, cast: [{ who: "cop1", x: 100.3, z: -2.0, s: 0.86, expr: "stern" }, { who: "cop2", x: 100.9, z: -1.5, s: 0.8, expr: "shock" }] },
  { id: "cops_empty", set: "bed", mood: "day", pos: [-1.8, 1.5, -2.6], look: [0, 1.0, 1.0], fov: 56, dof: 4, cast: [{ who: "cop1", x: -0.9, z: -0.3, s: 0.86, expr: "stern" }, { who: "cop2", x: 0.3, z: -0.1, s: 0.8, expr: "shock" }] },
  { id: "cc_final", set: "bed", mood: "dim", pos: [2.6, 2.4, -2.7], look: [-0.5, 0.4, 1.5], fov: 78, dof: 0, cast: [CP(-0.2, 0.0, "hollow_smile", 0.9)] },
  { id: "face_full", set: "bed", mood: "dim", pos: [-0.1, 1.28, 0.2], look: [-0.1, 1.32, 1.4], fov: 26, dof: 2, cast: [CP(-0.1, 0.72, "hollow_smile", 0.95)] },
];
export const VIEWS = VIEW_IDS.map((id) => VIEWS_ALL.find((v) => v.id === id)!);
export const GHAR_FRAMES = VIEWS.length;
const fwd = new THREE.Vector3(), fpt = new THREE.Vector3();
const geoBody = (() => { const g = new THREE.PlaneGeometry(600 * SU, 1000 * SU); g.translate(0, (975 - 500) * SU, 0); return g; })();
const makeBloom = () => { const b = new BloomEffect({ blendFunction: BlendFunction.ADD, intensity: 0.55, luminanceThreshold: 1.0, luminanceSmoothing: 0.2, mipmapBlur: true, levels: 6, radius: 0.6 }); const mip = b.mipmapBlurPass; const set = mip.setSize.bind(mip); mip.setSize = (w, h) => { const k = 1080 / Math.max(1, Math.min(w, h)); set(Math.round(w * k), Math.round(h * k)); }; return b; };
const SETC: Record<SetN, { target: [number, number, number]; dir: [number, number, number] }> = { bed: { target: [3, 1.5, 0], dir: [0.82, 0.52, -0.22] }, liv: { target: [101, 0.8, 0], dir: [0.5, 0.62, -0.6] }, kit: { target: [200, 0.8, 0], dir: [0.3, 0.95, -0.3] }, ext: { target: [300, 2, 0], dir: [0.25, 0.5, -0.8] } };
const MOODS: Record<Mood, any> = {
  moon: { base: "night", o: { lit: [0.95, 1.12, 1.75], shade: [0.09, 0.11, 0.21], lift: [0.03, 0.04, 0.08], sunI: 2.6, hemiI: 0.38, charTint: [0.78, 0.86, 1.0] }, sun: "#cfe0ff", hemi: ["#9fb4e8", "#2a2438"], bg: "#0b1430", fog: "#101a30" },
  warm: { base: "night", o: { lit: [1.55, 1.2, 0.85], shade: [0.13, 0.1, 0.14], lift: [0.05, 0.04, 0.05], sunI: 2.2, hemiI: 0.42, charTint: [1.0, 0.9, 0.78] }, sun: "#ffd6a0", hemi: ["#d9b890", "#2a2030"], bg: "#0b0a12", fog: "#14101a" },
  dim: { base: "night", o: { lit: [0.8, 0.9, 1.45], shade: [0.07, 0.08, 0.17], lift: [0.02, 0.03, 0.06], sunI: 1.5, hemiI: 0.22, charTint: [0.7, 0.8, 1.0] }, sun: "#b8ccff", hemi: ["#7f93c8", "#1a1830"], bg: "#080e20", fog: "#0c1424" },
  dark: { base: "night", o: { lit: [0.5, 0.58, 1.0], shade: [0.05, 0.06, 0.13], lift: [0.015, 0.02, 0.045], sunI: 0.7, hemiI: 0.12, charTint: [0.62, 0.7, 0.95] }, sun: "#9fb4e8", hemi: ["#6070a8", "#10101e"], bg: "#05080f", fog: "#080c18" },
  day: { base: "day", o: { hemiI: 0.9 }, sun: "#fff3dc", hemi: ["#cfe0ff", "#9a8a78"], bg: "#9ec7ea", fog: "#cfe0ee" },
};
const mkBat = () => { const g = new THREE.Group(), m = new THREE.MeshBasicMaterial({ color: "#07060a", side: THREE.DoubleSide });
  g.add(new THREE.Mesh(new THREE.SphereGeometry(0.1, 12, 10).scale(1, 1.2, 1.5), m));
  for (const sd of [-1, 1]) { const sh = new THREE.Shape(); sh.moveTo(0, 0); sh.lineTo(sd * 0.22, 0.18); sh.lineTo(sd * 0.5, 0.2); sh.lineTo(sd * 0.42, 0.04); sh.lineTo(sd * 0.36, 0.1); sh.lineTo(sd * 0.28, -0.04); sh.lineTo(sd * 0.2, 0.0); sh.lineTo(sd * 0.1, -0.12); sh.lineTo(0, -0.05); const w = new THREE.Mesh(new THREE.ShapeGeometry(sh), m); w.rotation.x = -0.35; g.add(w); }
  for (const sd of [-1, 1]) g.add(new THREE.Mesh(new THREE.ConeGeometry(0.03, 0.09, 4).translate(sd * 0.05, 0.16, 0.06), m));
  g.add(new THREE.Mesh(new THREE.SphereGeometry(0.03, 6, 5).translate(-0.03, 0.05, 0.14), new THREE.MeshBasicMaterial({ color: "#ff3030" })), new THREE.Mesh(new THREE.SphereGeometry(0.03, 6, 5).translate(0.03, 0.05, 0.14), new THREE.MeshBasicMaterial({ color: "#ff3030" })));
  g.visible = false; return g; };

export type Extra = { lk?: number; shake?: [number, number, number]; handZ?: number; flap?: number; jeepX?: number; hideCast?: boolean };
export const ShotScene: React.FC<{ view: View; ex?: Extra }> = ({ view, ex = {} }) => {
  const { camera, scene } = useThree();
  const lk = ex.lk ?? 1;
  const S = useMemo(() => {
    const room = buildRoom(scene), liv = buildLiving(scene), kit = buildKitchen(scene), ext = buildExterior(scene), bat = mkBat(); scene.add(bat);
    const fgG = new THREE.Group(), fgM: THREE.Mesh[] = []; scene.add(fgG);
    const pool = new Pool(), actors: Actor[] = [], fxs: Fx[] = [];
    const hemi = new THREE.HemisphereLight("#9fb4e8", "#2a2438", 0.5), sun = new THREE.DirectionalLight("#cfe0ff", 2.2); sun.castShadow = true; sun.shadow.mapSize.set(4096, 4096);
    scene.add(hemi, sun, sun.target);
    return { room, liv, kit, ext, bat, pool, actors, fxs, hemi, sun, fgG, fgM };
  }, [scene]);
  const fx = useMemo(() => ({ ink: new InkPass(scene, camera), lens: new LensBlur({ maxCoC: 24, nearScale: 1.2 }), bloom: makeBloom(), tone: new ToneMappingEffect({ mode: ToneMappingMode.NEUTRAL }), grade: new GradeEffect(GRADES.day, GRADE_STRENGTH.day) }), [camera, scene]);
  useEffect(() => () => fx.ink.dispose(), [fx]);
  const post = useMemo(() => (
    <EffectComposer multisampling={4}><>
      <primitive object={fx.ink} dispose={null} /><primitive object={fx.lens.pre} dispose={null} /><primitive object={fx.lens.main} dispose={null} />
      <primitive object={fx.bloom} dispose={null} /><primitive object={fx.tone} dispose={null} /><primitive object={fx.grade} dispose={null} />
    </></EffectComposer>), [fx]);
  const cam = camera as THREE.PerspectiveCamera, { room, liv, kit, ext, bat, pool, actors, fxs, hemi, sun, fgG, fgM } = S;
  cam.position.set(...view.pos); cam.up.set(0, 1, 0); cam.lookAt(...view.look); if (view.roll) cam.rotateZ(view.roll); if (ex.shake) cam.position.add(new THREE.Vector3(...ex.shake)); cam.fov = view.fov; cam.near = 0.08; cam.far = 1500; cam.updateProjectionMatrix(); cam.updateMatrixWorld(); cam.layers.enable(NOINK);
  const focus = new THREE.Vector3(...(view.focus ?? view.look));
  // foreground silhouettes close to the lens (out of focus = depth, like the reference shorts)
  { const fg = view.fg ?? []; while (fgM.length < fg.length) { const m = new THREE.Mesh(new THREE.BoxGeometry(1, 1, 1), new THREE.MeshBasicMaterial({ color: "#05060a" })); fgG.add(m); fgM.push(m); }
    fgM.forEach((m, i) => { const o = fg[i]; m.visible = !!o; if (o) { m.position.set(...o.p); m.scale.set(...o.s); m.rotation.set(0, 0, o.r ?? 0); m.material.color.set(o.c ?? "#05060a"); } }); }
  // sets: only the one in shot is visible
  room.root.visible = view.set === "bed"; liv.root.visible = view.set === "liv"; kit.root.visible = view.set === "kit"; ext.root.visible = view.set === "ext";
  room.ceiling.visible = view.ceiling !== false; room.southWall.visible = true; room.hand.visible = !!view.hand; room.hand.position.z = ex.handZ ?? 0; liv.ceiling.visible = view.set === "liv"; kit.ceiling.visible = view.set === "kit";
  ext.jeep.visible = !!view.jeep; if (ex.jeepX !== undefined) ext.jeep.position.x = ex.jeepX; const night = view.mood !== "day"; ext.lit.forEach((m, i) => { const on = view.lit?.includes(i); m.material.color.set(on ? "#ffc070" : night ? "#0c1224" : "#7fa0c0"); if (on) m.material.color.multiplyScalar(2.2); });
  ext.lamp.visible = night; ext.porch.visible = night; room.lampGlow.visible = night;
  // light
  const M = MOODS[view.mood], base = M.base === "day" ? LIGHTS.day : moodLight(LIGHTS.day, "night"), K = M.base === "day" ? LOOK.day : moodLook(LOOK.day, "night");
  const L = { ...base, ...M.o };
  hemi.color.set(M.hemi[0]); hemi.groundColor.set(M.hemi[1]); hemi.intensity = L.hemiI * lk; sun.color.set(M.sun); sun.intensity = L.sunI * lk;
  const sc0 = SETC[view.set], sd = new THREE.Vector3(...sc0.dir).normalize();
  sun.position.set(sc0.target[0] + sd.x * 60, sc0.target[1] + sd.y * 60, sc0.target[2] + sd.z * 60); sun.target.position.set(...sc0.target);
  const exs = view.set === "ext" ? 16 : 9, sc = sun.shadow.camera; sc.left = -exs; sc.right = exs; sc.top = exs; sc.bottom = -exs; sc.near = 20; sc.far = 140; sc.updateProjectionMatrix(); sun.shadow.bias = L.bias; sun.shadow.normalBias = L.normalBias * 1.4;
  TONE.uLitCol.value.set(L.lit[0] * lk, L.lit[1] * lk, L.lit[2] * lk); TONE.uShadeCol.value.set(...L.shade); TONE.uShadeLift.value.set(...L.lift); TONE.uLambert.value = L.lambert; TONE.uSideK.value = L.sideK; TONE.uTerm.value = L.term; TONE.uBounce.value.set(...K.bounce); TONE.uSat.value = 1.05;
  CHAR.uCharTint.value.set(...L.charTint); CHAR.uCharShade.value = L.charShade; CHAR.uGrad.value = L.charGrad; CHAR.uBodyGrad.value = L.bodyGrad; CHAR.uSideTint.value.set(...L.sideTint);
  scene.background = new THREE.Color(M.bg); scene.fog = new THREE.Fog(M.fog, 30, 200); untone(L.fog, scene.fog.color);
  room.sky.visible = night; room.stars.visible = night; room.sky.position.copy(cam.position); room.stars.position.copy(cam.position);
  room.moon.visible = !!view.moon; if (view.set === "bed") room.moon.position.set(...(view.moonPos ?? [46, 24, -3])); else room.moon.position.set(cam.position.x - 60, 44, cam.position.z + 60);
  room.root.traverse((o: any) => { const m = o.material; if (m && m.isMeshBasicMaterial && !m.map && m.color) { if (m.userData.g === undefined) m.userData.g = Math.abs(m.color.b - 0.34) < 0.02 && Math.abs(m.color.r - 0.1) < 0.02; if (m.userData.g) m.color.set(night ? "#0c1a3a" : "#9fd0f5").multiplyScalar(night ? 1 : 1.5); } });
  room.fan.rotation.y = 0.6;
  bat.visible = !!view.bat; if (view.bat) { bat.position.set(view.bat[0], view.bat[1], view.bat[2]); bat.scale.setScalar(view.bat[3]); bat.lookAt(cam.position); bat.rotateZ(ex.flap ?? 0); }
  // the cast: lit ink cards
  const right = new THREE.Vector3().setFromMatrixColumn(cam.matrixWorld, 0), fw = new THREE.Vector3().setFromMatrixColumn(cam.matrixWorld, 2).negate(), ci = { pos: cam.position, right, fwd: fw };
  prepare(ci); const places = [], fxp = [], tmp = { places, fx: fxp };
  (view.cast ?? []).forEach((c) => {
    const w = WHO[c.who], sp = c.who === "shadow" ? "hollow" : c.expr, lie = c.mode === "lie";
    const p = person(ci, w, c.x, c.y ?? 0, c.z, { side: false, mirror: false }, { mode: c.mode === "sit" ? "sit" : c.walk ? "stroll" : "stand", phase: c.walk ? Math.round((c.ph ?? 0) * 12) / 12 : 0, armsUp: c.arms ?? 0, lift: c.walk ? 1 : 0, expr: sp, blink: c.lid ?? 0, facing: c.facing ?? 0, back: c.back, headTilt: c.ht ?? (c.who === "copy" ? 0.12 : 0), talk: (c.talk as any) ?? null }, {}, c.s ?? 0.85) as any;
    p.lie = lie; places.push(p); if (!lie) blob(tmp, c.x, c.y ?? 0, c.z, c.s ?? 0.85, 0.9);
  });
  const used = [];
  places.forEach((p, i) => { while (actors.length <= i) actors.push(new Actor(scene, geoBody)); const a = actors[i]; const [w, h, k] = p.size; a.r = pool.req(p.key, w, h, k, p.draw); a.mesh.visible = true; a.mesh.position.set(p.x, p.y, p.z); const s = p.scale ?? 1;
    if (p.lie) a.mesh.rotation.set(-Math.PI / 2, 0, Math.PI); else a.mesh.rotation.set(0, Math.atan2(cam.position.x - p.x, cam.position.z - p.z), 0);
    a.mesh.scale.set(p.mirror ? -s : s, s, s); a.mesh.castShadow = false; used.push(a); });
  for (let i = places.length; i < actors.length; i++) actors[i].mesh.visible = false;
  let fi = 0; for (const p of fxp) { while (fxs.length <= fi) fxs.push(new Fx(scene)); const e = fxs[fi++]; e.r = pool.req(p.key, p.cw, p.ch, 1, p.draw); e.use(!!p.soft); e.mesh.visible = true; e.mesh.position.set(p.x, p.y, p.z); if (p.flat) e.mesh.rotation.set(-Math.PI / 2, 0, p.rot ?? 0); else { e.mesh.quaternion.copy(cam.quaternion); e.mesh.rotateZ(p.rot ?? 0); } e.mesh.scale.set(p.w, p.h, 1); e.glow = p.glow ?? 0; }
  for (let i = fi; i < fxs.length; i++) fxs[i].mesh.visible = false;
  pool.flush(); used.forEach((a) => a.bind()); fxs.slice(0, fi).forEach((e) => e.bind());
  [room, liv, kit, ext].forEach((s) => noInkFallback(s.root));
  cam.getWorldDirection(fwd); fpt.copy(focus); fx.lens.focus = Math.max(0.3, fpt.sub(cam.position).dot(fwd)); fx.lens.cInf = view.dof;
  gradeFor(fx.grade, "day");
  return (<>{post}</>);
};

export const GharBoard: React.FC = () => {
  const f = useCurrentFrame();
  const { width, height } = useVideoConfig();
  return (
    <AbsoluteFill style={{ background: "#0b1430" }}>
      <ThreeCanvas width={width} height={height} shadows gl={{ antialias: false, stencil: false, powerPreference: "high-performance", toneMappingExposure: 1.0 }} camera={{ fov: 60, near: 0.08, far: 1500 }}>
        <ShotScene view={VIEWS[Math.min(f, VIEWS.length - 1)]} />
      </ThreeCanvas>
    </AbsoluteFill>
  );
};
