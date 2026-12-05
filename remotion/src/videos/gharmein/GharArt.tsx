// @ts-nocheck
// Art stills for "मेरे घर में कोई और रहता है": Amit's bedroom as a lit 3D set (room.ts, from the user's top-view sketch) with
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
import { Pool, Actor, Fx, person, blob, prepare, SU } from "./cast";
import { AMIT_PJ, AMIT_COPY, SHADOWMAN, COP1, COP2 } from "./toon";

type Cast = { who: string; x: number; z: number; s?: number; expr: string; facing?: -1 | 0 | 1 };
type View = { name: string; pos: [number, number, number]; look: [number, number, number]; fov: number; up?: [number, number, number]; dof: number; focus?: [number, number, number]; ceiling?: boolean; south?: boolean; hand?: boolean; cast?: Cast[] };
const WHO = { amit: { i: 1, o: AMIT_PJ, okey: "amit" }, copy: { i: 2, o: AMIT_COPY, okey: "copy" }, shadow: { i: 3, o: SHADOWMAN, okey: "shadow" }, cop1: { i: 4, o: COP1, okey: "cop1" }, cop2: { i: 5, o: COP2, okey: "cop2" } };
export const VIEWS: View[] = [
  { name: "top", pos: [0, 15, 0.01], look: [0, 0, 0], fov: 36, up: [0, 0, 1], dof: 0, ceiling: false, south: false },
  { name: "wide", pos: [1.9, 1.65, -2.85], look: [-0.6, 1.0, 1.5], fov: 66, dof: 3, ceiling: true, south: true, cast: [{ who: "amit", x: -0.15, z: -0.7, s: 0.82, expr: "worried" }] },
  { name: "bed", pos: [-2.1, 1.25, -1.6], look: [0.6, 0.75, 2.2], fov: 56, dof: 4, ceiling: true, south: true },
  { name: "window", pos: [-1.6, 1.45, -0.25], look: [3.2, 1.45, -0.25], fov: 54, dof: 3, ceiling: true, south: true },
  { name: "door", pos: [2.6, 1.5, 1.5], look: [-3.2, 1.0, -2.0], fov: 60, dof: 3, ceiling: true, south: true, cast: [{ who: "copy", x: -3.0, z: -2.0, s: 0.86, expr: "hollow_smile" }] },
  { name: "desk", pos: [0.3, 1.35, -0.9], look: [3.0, 0.9, -2.1], fov: 58, dof: 3, ceiling: true, south: true },
  { name: "underbed", pos: [-0.1, 0.16, -0.3], look: [-0.1, 0.07, 0.6], fov: 50, dof: 14, focus: [-0.1, 0.04, 0.3], ceiling: true, south: true, hand: true },
  { name: "keyart", pos: [-1.0, 1.7, -2.9], look: [0.2, 1.0, 1.8], fov: 62, dof: 3, ceiling: true, south: true,
    cast: [{ who: "amit", x: -0.2, z: -0.4, s: 0.84, expr: "scared" }, { who: "shadow", x: -0.5, z: 1.7, s: 1.18, expr: "hollow" }, { who: "copy", x: 2.1, z: 0.3, s: 0.84, expr: "hollow_smile" }] },
  { name: "police", pos: [-1.8, 1.5, -2.6], look: [0, 1.0, 1.0], fov: 56, dof: 4, ceiling: true, south: true, cast: [{ who: "cop1", x: -0.9, z: -0.3, s: 0.86, expr: "stern" }, { who: "cop2", x: 0.3, z: -0.1, s: 0.8, expr: "shock" }] },
];
export const GHAR_FRAMES = VIEWS.length;
const fwd = new THREE.Vector3(), fpt = new THREE.Vector3(), sunDir = new THREE.Vector3(0.82, 0.52, -0.22).normalize();
const geoBody = (() => { const g = new THREE.PlaneGeometry(600 * SU, 1000 * SU); g.translate(0, (975 - 500) * SU, 0); return g; })();
const makeBloom = () => { const b = new BloomEffect({ blendFunction: BlendFunction.ADD, intensity: 0.55, luminanceThreshold: 1.0, luminanceSmoothing: 0.2, mipmapBlur: true, levels: 6, radius: 0.6 }); const mip = b.mipmapBlurPass; const set = mip.setSize.bind(mip); mip.setSize = (w, h) => { const k = 1080 / Math.max(1, Math.min(w, h)); set(Math.round(w * k), Math.round(h * k)); }; return b; };

const Inner: React.FC<{ id: number }> = ({ id }) => {
  const { camera, scene } = useThree();
  const view = VIEWS[id];
  const S = useMemo(() => {
    const room = buildRoom(scene), pool = new Pool(), actors: Actor[] = [], fxs: Fx[] = [];
    const hemi = new THREE.HemisphereLight("#9fb4e8", "#2a2438", 0.5), sun = new THREE.DirectionalLight("#cfe0ff", 2.2); sun.castShadow = true; sun.shadow.mapSize.set(4096, 4096);
    scene.add(hemi, sun, sun.target);
    return { room, pool, actors, fxs, hemi, sun };
  }, [scene]);
  const fx = useMemo(() => ({ ink: new InkPass(scene, camera), lens: new LensBlur({ maxCoC: 24, nearScale: 1.2 }), bloom: makeBloom(), tone: new ToneMappingEffect({ mode: ToneMappingMode.NEUTRAL }), grade: new GradeEffect(GRADES.day, GRADE_STRENGTH.day) }), [camera, scene]);
  useEffect(() => () => fx.ink.dispose(), [fx]);
  const post = useMemo(() => (
    <EffectComposer multisampling={4}><>
      <primitive object={fx.ink} dispose={null} /><primitive object={fx.lens.pre} dispose={null} /><primitive object={fx.lens.main} dispose={null} />
      <primitive object={fx.bloom} dispose={null} /><primitive object={fx.tone} dispose={null} /><primitive object={fx.grade} dispose={null} />
    </></EffectComposer>), [fx]);
  const cam = camera as THREE.PerspectiveCamera, { room, pool, actors, fxs, hemi, sun } = S;
  // camera
  cam.position.set(...view.pos); cam.up.set(...(view.up ?? [0, 1, 0])); cam.lookAt(...view.look); cam.fov = view.fov; cam.near = 0.08; cam.far = 1500; cam.updateProjectionMatrix(); cam.updateMatrixWorld(); cam.layers.enable(NOINK);
  const focus = new THREE.Vector3(...(view.focus ?? view.look));
  room.ceiling.visible = view.ceiling !== false; room.southWall.visible = view.south !== false; room.hand.visible = !!view.hand;
  // light: a cold moon through the window + soft blue fill; the tone uniforms follow
  const L = { ...moodLight(LIGHTS.day, "night"), lit: [0.95, 1.12, 1.75], shade: [0.09, 0.11, 0.21], lift: [0.03, 0.04, 0.08], sunI: 2.6, hemiI: 0.38, charTint: [0.78, 0.86, 1.0] }, K = moodLook(LOOK.day, "night");
  hemi.color.set("#9fb4e8"); hemi.groundColor.set("#2a2438"); hemi.intensity = L.hemiI; sun.color.set("#cfe0ff"); sun.intensity = L.sunI;
  sun.position.set(3 + sunDir.x * 60, 1.5 + sunDir.y * 60, 0 + sunDir.z * 60); sun.target.position.set(3, 1.5, 0);
  const sc = sun.shadow.camera; sc.left = -9; sc.right = 9; sc.top = 9; sc.bottom = -9; sc.near = 20; sc.far = 140; sc.updateProjectionMatrix(); sun.shadow.bias = L.bias; sun.shadow.normalBias = L.normalBias * 1.4;
  TONE.uLitCol.value.set(...L.lit); TONE.uShadeCol.value.set(...L.shade); TONE.uShadeLift.value.set(...L.lift); TONE.uLambert.value = L.lambert; TONE.uSideK.value = L.sideK; TONE.uTerm.value = L.term; TONE.uBounce.value.set(...K.bounce); TONE.uSat.value = 1.05;
  CHAR.uCharTint.value.set(...L.charTint); CHAR.uCharShade.value = L.charShade; CHAR.uGrad.value = L.charGrad; CHAR.uBodyGrad.value = L.bodyGrad; CHAR.uSideTint.value.set(...L.sideTint);
  scene.background = new THREE.Color("#0b1430"); scene.fog = new THREE.Fog("#101a30", 30, 200); untone(L.fog, scene.fog.color);
  room.fan.rotation.y = 0.6;
  // the cast: lit ink cards standing in the room
  const right = new THREE.Vector3().setFromMatrixColumn(cam.matrixWorld, 0), fw = new THREE.Vector3().setFromMatrixColumn(cam.matrixWorld, 2).negate(), ci = { pos: cam.position, right, fwd: fw };
  prepare(ci); const places = [], fxp = [], tmp = { places, fx: fxp };
  (view.cast ?? []).forEach((c, k) => {
    const w = WHO[c.who], sp = c.who === "shadow" ? "hollow" : c.expr;
    places.push(person(ci, w, c.x, 0, c.z, { side: false, mirror: false }, { mode: "stand", expr: sp, blink: 0, facing: c.facing ?? 0, headTilt: c.who === "copy" ? 0.12 : 0 }, {}, c.s ?? 0.85));
    blob(tmp, c.x, 0, c.z, c.s ?? 0.85, 0.9);
  });
  const used = [];
  places.forEach((p, i) => { while (actors.length <= i) actors.push(new Actor(scene, geoBody)); const a = actors[i]; const [w, h, k] = p.size; a.r = pool.req(p.key, w, h, k, p.draw); a.mesh.visible = true; a.mesh.position.set(p.x, p.y, p.z); a.mesh.rotation.set(0, Math.atan2(cam.position.x - p.x, cam.position.z - p.z), 0); const s = p.scale ?? 1; a.mesh.scale.set(p.mirror ? -s : s, s, s); a.mesh.castShadow = false; used.push(a); });
  for (let i = places.length; i < actors.length; i++) actors[i].mesh.visible = false;
  let fi = 0; for (const p of fxp) { while (fxs.length <= fi) fxs.push(new Fx(scene)); const e = fxs[fi++]; e.r = pool.req(p.key, p.cw, p.ch, 1, p.draw); e.use(!!p.soft); e.mesh.visible = true; e.mesh.position.set(p.x, p.y, p.z); if (p.flat) e.mesh.rotation.set(-Math.PI / 2, 0, p.rot ?? 0); else { e.mesh.quaternion.copy(cam.quaternion); e.mesh.rotateZ(p.rot ?? 0); } e.mesh.scale.set(p.w, p.h, 1); e.glow = p.glow ?? 0; }
  for (let i = fi; i < fxs.length; i++) fxs[i].mesh.visible = false;
  pool.flush(); used.forEach((a) => a.bind()); fxs.slice(0, fi).forEach((e) => e.bind());
  noInkFallback(room.root);
  cam.getWorldDirection(fwd); fpt.copy(focus); fx.lens.focus = Math.max(0.3, fpt.sub(cam.position).dot(fwd)); fx.lens.cInf = view.dof;
  gradeFor(fx.grade, "day");
  return (<>{post}</>);
};

export const GharArt: React.FC = () => {
  const f = useCurrentFrame();
  const { width, height } = useVideoConfig();
  return (
    <AbsoluteFill style={{ background: "#0b1430" }}>
      <ThreeCanvas width={width} height={height} shadows gl={{ antialias: false, stencil: false, powerPreference: "high-performance", toneMappingExposure: 1.0 }} camera={{ fov: 60, near: 0.08, far: 1500 }}>
        <Inner id={Math.min(f, VIEWS.length - 1)} />
      </ThreeCanvas>
    </AbsoluteFill>
  );
};
