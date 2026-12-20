// @ts-nocheck
// QUALITY TEST for the Ghar film rebuild: 3 shots (bat scare, kitchen plate, face close-up) re-staged in the reference-video grammar:
// low + wide lens, tilted horizon, a camera move on every shot, a blurred foreground object, big acting. 3 s each at 24 fps.
import React from "react";
import { AbsoluteFill, useCurrentFrame, useVideoConfig } from "remotion";
import { ThreeCanvas } from "@remotion/three";
import { ShotScene, VIEWS_ALL, A, CP, LIE, View } from "./GharBoard";

export const TEST_FRAMES = 72 * 3;
const lerp = (a: number, b: number, p: number) => a + (b - a) * p;
const cl = (p: number) => Math.max(0, Math.min(1, p));
const ez = (p: number) => { p = cl(p); return p * p * (3 - 2 * p); };
const v3 = (a: number[], b: number[], p: number) => [lerp(a[0], b[0], p), lerp(a[1], b[1], p), lerp(a[2], b[2], p)] as [number, number, number];
const base = (id: string) => VIEWS_ALL.find((v) => v.id === id)!;

// shot 1: bat scare. camera low at the bed foot, fast push toward the window, dark bedpost blurred at the left edge, bat lunges at the lens.
const bat = (u: number): [View, any] => {
  const b = base("bed_bat"), p = ez(u / 3), lunge = cl((u - 1.5) / 1.0);
  const bp = v3([3.1, 1.9, -0.3], [0.9, 1.0, 1.25], ez(lunge));
  return [{ ...b, pos: v3([-0.4, 0.55, 1.9], [1.0, 0.7, 1.5], p), look: v3([3.2, 1.7, -0.25], [3.0, 1.5, -0.2], p), fov: lerp(78, 66, ez(lunge)), roll: lerp(0.1, -0.16, ez(lunge)), dof: 5,
    focus: [3.2, 1.6, -0.25], bat: u > 1.0 ? [bp[0], bp[1], bp[2], lerp(0.7, 2.4, ez(lunge))] : undefined,
    fg: [{ p: [0.2 + 0.1 * p, 0.7, 1.25], s: [0.16, 1.5, 0.16] }, { p: [0.55, 0.15, 1.1], s: [0.9, 0.3, 0.5] }] }, { flap: Math.sin(u * 55) * 0.7, shake: u > 1.9 && u < 2.4 ? 0.5 * (2.4 - u) : 0 }];
};
// shot 2: kitchen plate. very low, wide, slow arc around the plate, a mug blurred in the foreground, light dims as Amit enters frame back.
const plate = (u: number): [View, any] => {
  const b = base("kit_plate"), p = ez(u / 3);
  return [{ ...b, pos: v3([201.2, 0.95, -1.7], [200.5, 0.9, -1.15], p), look: [199.9, 0.82, -0.3], fov: 58, roll: lerp(-0.12, 0.05, p), dof: 9, focus: [199.9, 0.82, -0.3],
    fg: [{ p: [200.95 - 0.35 * p, 0.95, -1.55], s: [0.16, 0.2, 0.16], c: "#0a0c12" }, { p: [201.2 - 0.3 * p, 0.6, -1.7], s: [0.5, 1.4, 0.3] }],
    cast: [A(200.3, 0.95, u < 1.6 ? "worried" : "scared", 0.8, { back: false, arms: ez((u - 1.6) / 0.6) * 0.7 })] }, { shake: u > 2.2 ? 0.1 : 0 }];
};
// shot 3: copy's face. camera below the chin looking up, wide lens close = distortion, creeping push-in + dutch tilt, head snaps sideways.
const face = (u: number): [View, any] => {
  const b = base("copy_face"), p = ez(u / 3), snap = ez((u - 0.8) / 0.35);
  return [{ ...b, pos: v3([-0.35, 0.75, -0.1], [-0.15, 1.05, 0.3], p), look: [-0.1, 1.45, 1.4], fov: lerp(52, 40, p), roll: lerp(-0.2, 0.12, snap), dof: 4, focus: [-0.1, 1.35, 1.0],
    fg: [{ p: [-0.62 + 0.1 * p, 1.1, 0.55], s: [0.3, 2.2, 0.2] }],
    cast: [CP(-0.1, 1.0, u < 0.8 ? "hollow" : "hollow_smile", 0.95, { facing: 0, ht: lerp(0.0, 0.7, snap) })] }, { shake: u > 0.8 && u < 1.2 ? 0.35 : 0.02 }];
};
const SH = [bat, plate, face];

export const GharTest: React.FC = () => {
  const f = useCurrentFrame(); const { width, height } = useVideoConfig();
  const k = Math.min(2, Math.floor(f / 72)), u = (f - k * 72) / 24;
  const [view, ex] = SH[k](u);
  const h = (n: number) => { const v = Math.sin(n * 127.1) * 43758.5453; return v - Math.floor(v); };
  const e = { ...ex, shake: ex.shake ? [(h(f) - 0.5) * ex.shake * 0.25, (h(f + 50) - 0.5) * ex.shake * 0.25, 0] : undefined };
  return (
    <AbsoluteFill style={{ background: "#000" }}>
      <ThreeCanvas width={width} height={height} shadows gl={{ antialias: false, stencil: false, powerPreference: "high-performance", toneMappingExposure: 1.0 }} camera={{ fov: 60, near: 0.08, far: 1500 }}>
        <ShotScene view={view} ex={e} />
      </ThreeCanvas>
      <AbsoluteFill style={{ background: "radial-gradient(ellipse at center, rgba(0,0,0,0) 45%, rgba(0,0,0,0.6) 100%)", pointerEvents: "none" }} />
    </AbsoluteFill>
  );
};
