// @ts-nocheck
// "मेरे घर में कोई और रहता है": the animated film. One ThreeCanvas (ShotScene from GharBoard) is driven by a per-shot track:
// camera moves, cast animation, lip flap on the voice lines, light flicker, bat / hand / jeep, shake + flash on the scares.
// Insert cards (2:17 clock, phone alert icon, static, black) and the CCTV look are DOM overlays. Timing = timeline.ts.
import React from "react";
import { AbsoluteFill, useCurrentFrame, useVideoConfig } from "remotion";
import { ThreeCanvas } from "@remotion/three";
import { ShotScene, VIEWS_ALL, A, SH, CP, LIE, BK, View, Cast, Extra } from "./GharBoard";
import { FILM_FPS, FILM_TOTAL, FILM_SHOTS } from "./timeline";
import { LINES } from "./lines";
import { lidAt } from "./cast";

export const FILM_FRAMES = Math.round(FILM_TOTAL * FILM_FPS) + 11;
const lerp = (a: number, b: number, p: number) => a + (b - a) * p;
const cl = (p: number) => Math.max(0, Math.min(1, p));
const ez = (p: number) => { p = cl(p); return p * p * (3 - 2 * p); };
const seg = (u: number, a: number, b: number) => cl((u - a) / (b - a));
const v3 = (a: number[], b: number[], p: number) => [lerp(a[0], b[0], p), lerp(a[1], b[1], p), lerp(a[2], b[2], p)] as [number, number, number];
const hash = (n: number) => { const v = Math.sin(n * 127.1) * 43758.5453; return v - Math.floor(v); };
const decay = (u: number, t0: number, len: number) => (u < t0 ? 0 : Math.max(0, 1 - (u - t0) / len));

const INSERTS = new Set(["clock", "phone_cctv", "phone_cctv2", "static", "black1", "black2"]);
const CCTV = new Set(["cc_bed", "cc_walk", "cc_kit", "cc_copy", "cc_final"]);
const WHO_OF: Record<string, string> = { A: "amit", D: "copy", P1: "cop1", P2: "cop2" };
const MOUTH = ["O", "dash", "o", "smileWide", "dash"];

type Patch = { cast?: Cast[]; pos?: number[]; look?: number[]; fov?: number; mood?: View["mood"]; dolly?: number; lk?: number; shake?: number; flash?: number; handZ?: number; bat?: [number, number, number, number]; flap?: number; jeepX?: number; hand?: boolean; moon?: boolean };
type Cam = { p0?: number[]; p1?: number[]; l0?: number[]; l1?: number[]; f0?: number; f1?: number };
const CAM: Record<string, Cam> = {
  ext_night: { p1: [297.6, 2.9, -10.2] }, ext_window: { p1: [296.9, 3.9, -5.0], f0: 34, f1: 24 }, liv_amit: { f0: 34, f1: 29 },
  kit_hall: { l0: [203.5, 1.3, -5.6], l1: [200, 1.3, -9.0] }, face_full: { f0: 26, f1: 13, p1: [-0.1, 1.3, 0.55] }, copy_face: { f0: 38, f1: 33 },
  bed_moon: { l0: [3.2, 1.55, -0.25], l1: [3.2, 1.95, -0.25] }, hall_walk: { p1: [200, 1.5, -6.5] },
};
const DOLLY: Record<string, number> = { liv_chair: 0.12, kit_plate: 0.1, under_empty: 0.16, hand_grab: 0.04, ots_copy: 0.05, cc_bed: 0, cc_walk: 0, cc_kit: 0, cc_copy: 0, cc_final: 0, kit_hall: 0, ext_night: 0, ext_window: 0, hall_walk: 0, face_full: 0, copy_face: 0, bed_moon: 0 };

const TRACK: Record<string, (u: number, d: number) => Patch> = {
  liv_wide: (u, d) => ({ cast: [A(100.5, lerp(-1.9, -0.6, ez(u / d)), "worried", 0.8, { back: false, walk: u < d - 0.8, ph: u * 1.1 })] }),
  liv_chair: () => ({}),
  liv_shadow: (u, d) => ({ cast: u < 0.9 ? [] : [SH(lerp(101.2, 101.7, ez(seg(u, 0.9, 3))), 2.55, lerp(0.7, 1.15, ez(seg(u, 0.9, 4)))) ] }),
  liv_amit: (u) => ({ cast: [A(100.7, 1.5, u < 1.3 ? "worried" : "scared", 0.8)] }),
  bed_wide: (u, d) => ({ cast: [A(0.1, 1.35, "neutral", 0.95, { ...LIE, y: 0.95 + Math.sin(u * 2.2) * 0.012 })] }),
  bed_moon: () => ({}),
  bed_wall: (u, d) => ({ cast: [SH(lerp(-3.0, -2.2, ez(u / d)), -1.2, lerp(0.8, 1.5, ez(u / d)))] }),
  bed_eyes: (u) => ({ cast: [A(0.1, 1.35, u < 0.9 ? "neutral" : "scared", 0.86, { ...LIE, lid: u < 0.7 ? 1 : u < 0.9 ? 0.5 : 0 })] }),
  bed_door: (u) => ({ cast: u < 0.4 ? [] : [SH(lerp(-3.2, -2.9, seg(u, 0.4, 3.6)), -2.0, lerp(1.0, 1.35, seg(u, 0.4, 3.6)))] }),
  bed_bat: (u) => { const p1 = ez(seg(u, 0, 1.25)), p2 = ez(seg(u, 1.25, 2.6)); const pos = u < 1.25 ? v3([3.1, 1.7, -0.3], [0.5, 1.15, 1.35], p1) : v3([0.5, 1.15, 1.35], [-2.6, 2.3, -1.6], p2); return { bat: [pos[0], pos[1], pos[2], lerp(0.9, 1.6, p1)], flap: Math.sin(u * 55) * 0.7, shake: decay(u, 1.2, 0.4) * 0.5, flash: decay(u, 1.15, 0.2) * 0.55 }; },
  bed_sit: (u) => ({ cast: [u < 0.4 ? A(0.1, 1.35, "scared", 0.95, LIE) : A(0.1, 1.6, u < 2.2 ? "shock" : u < 8 ? "worried" : "dazed", 0.86, { mode: "sit", y: 0.5, arms: u < 2.2 ? 0.5 : 0 })], shake: decay(u, 0.35, 0.35) * 0.3 }),
  hall_walk: (u, d) => { const p = u / d; return { cast: [A(200, lerp(-8.0, -2.6, p), "worried", 0.82, { ...BK, walk: true, ph: u * 1.0 })] }; },
  kit_wide: (u, d) => ({ cast: [A(lerp(200.4, 200.0, ez(u / d)), lerp(-1.0, 0.2, ez(u / d)), "worried", 0.8, { ...BK, walk: u < d - 0.7, ph: u * 1.0 })] }),
  kit_plate: () => ({}),
  kit_spoon: () => ({}),
  kit_amit: (u) => ({ cast: [A(200.3, 0.3, u < 1.2 ? "worried" : "scared", 0.8)], shake: decay(u, 0.8, 0.6) * 0.15 }),
  kit_hall: (u, d) => ({ cast: u < 0.6 ? [] : [SH(200, lerp(-8.4, -6.0, ez(seg(u, 0.6, d))), lerp(1.15, 1.35, ez(seg(u, 0.6, d))))] }),
  door_ajar: () => ({}),
  door_flick: (u) => { const off = ((u * 7.3) % 1) < 0.55 && u < 4.6; const lk = off ? 0.1 : 1; return { lk, cast: (!off || u > 4.6) ? [SH(lerp(-3.0, -1.7, ez(seg(u, 0, 5.5))), lerp(-2.0, -1.2, ez(seg(u, 0, 5.5))), 1.3)] : [] }; },
  moon_dark: (u) => ({ mood: u > 1.2 ? "dark" : "moon", lk: u > 1.0 && u < 1.2 ? 0.4 : 1, moon: u < 1.2 }),
  under_empty: () => ({}),
  under_hand: (u, d) => ({ handZ: lerp(0.85, 0.15, ez(seg(u, 0.6, d - 0.2))) }),
  hand_grab: (u) => ({ handZ: -0.15, hand: true, cast: [A(-0.1, 0.35, "scared", 0.9, { arms: 0.6 })], shake: decay(u, 0, 0.9) * 0.4, flash: decay(u, 0, 0.12) * 0.7 }),
  morn_wide: () => ({}),
  cc_bed: (u) => { const lie = u < 3.8, sit = u >= 3.8 && u < 8; return { cast: [lie ? A(0.1, 1.35, "neutral", 0.95, { ...LIE, y: 0.95 + Math.sin(u * 2.2) * 0.012 }) : sit ? A(0.1, 1.6, "dazed", 0.86, { mode: "sit", y: 0.5, lid: 0.5 }) : A(lerp(0.1, -0.2, seg(u, 8, 10.8)), lerp(0.9, 0.5, seg(u, 8, 10.8)), "dazed", 0.86, { lid: 0.5 }), ...(u > 5.2 ? [SH(lerp(-1.4, -0.7, ez(seg(u, 5.2, 9.5))), lerp(1.5, 0.9, ez(seg(u, 5.2, 9.5))), 1.35)] : [])] }; },
  cc_walk: (u, d) => { const p = ez(u / d); return { cast: [A(lerp(-0.2, -1.9, p), lerp(0.2, -1.4, p), "dazed", 0.86, { lid: 0.5, walk: true, ph: u * 0.9, arms: 0.25 }), SH(lerp(0.9, -0.9, p), lerp(1.3, -0.2, p), 1.4)] }; },
  cc_kit: (u) => ({ cast: [A(200.0, 0.1, "dazed", 0.82, { lid: 0.5, talk: u < 3.6 && Math.floor(u * 3.5) % 2 ? "dash" : null }), SH(199.9, lerp(-0.8, -0.2, ez(seg(u, 0.4, 3.0))), 1.35)] }),
  liv_doors: (u, d) => ({ cast: [A(lerp(100.6, 100.0, ez(u / d)), lerp(-1.9, -1.3, ez(u / d)), "worried", 0.82, { ...BK, walk: true, ph: u * 1.0 })] }),
  cc_copy: (u, d) => ({ cast: [CP(-0.2, lerp(1.1, 0.35, ez(u / d)), "hollow", 0.88)] }),
  ots_copy: (u) => { const tilt = lerp(0.12, 0.6, ez(seg(u, 9.4, 10.3))), sc = u > 10.4 ? lerp(0.88, 1.15, ez(seg(u, 10.4, 11.2))) : 0.88, z = u > 10.4 ? lerp(0.5, -0.2, ez(seg(u, 10.4, 11.4))) : lerp(0.9, 0.5, ez(u / 10)); return { cast: [A(0.15, -1.2, "scared", 1.0, BK), CP(-0.1, z, "hollow_smile", sc, { ht: tilt })], shake: decay(u, 10.4, 0.7) * 0.45, flash: decay(u, 10.4, 0.15) * 0.8 }; },
  copy_face: (u) => ({ cast: [CP(-0.1, 0.95, "hollow_smile", 0.95, { facing: 0, ht: lerp(0.0, 0.55, ez(seg(u, 0.2, 1.6))) })], shake: decay(u, 0, 0.5) * 0.25 }),
  jeep: (u) => ({ jeepX: lerp(-9, 3.4, ez(u / 3.2)) }),
  cops_door: (u, d) => ({ cast: [{ who: "cop1", x: 100.3, z: lerp(-2.4, -1.2, ez(u / d)), s: 0.86, expr: "stern", walk: true, ph: u * 1.1 }, { who: "cop2", x: 100.9, z: lerp(-2.0, -0.9, ez(u / d)), s: 0.8, expr: "shock", walk: true, ph: u * 1.1 + 0.3 }] }),
  cops_empty: (u, d) => ({ cast: [{ who: "cop1", x: lerp(-1.6, -0.9, ez(u / 4)), z: lerp(-1.6, -0.3, ez(u / 4)), s: 0.86, expr: "stern", walk: u < 4, ph: u * 1.1 }, { who: "cop2", walk: u < 4, ph: u * 1.1 + 0.3, x: lerp(-0.4, 0.3, ez(u / 4)), z: lerp(-1.4, -0.1, ez(u / 4)), s: 0.8, expr: u < 6.5 ? "stern" : "shock" }] }),
  cc_final: (u, d) => { const p = ez(seg(u, 8.4, 12)); return { cast: [CP(-0.2, lerp(0.2, -0.7, p), "hollow_smile", lerp(0.9, 1.15, p), { facing: 0 })] }; },
  face_full: (u) => ({ cast: [CP(-0.1, 0.72, "hollow_smile", 0.95, { ht: 0.55 })], shake: 0.03 + u * 0.05 }),
};

const shotAt = (t: number) => { let i = FILM_SHOTS.length - 1; while (i > 0 && FILM_SHOTS[i].start > t) i--; return { s: FILM_SHOTS[i], i }; };

const Seven: React.FC<{ ch: string; on: boolean }> = ({ ch }) => {
  const S: Record<string, string> = { "0": "abcdef", "1": "bc", "2": "abdeg", "3": "abcdg", "4": "bcfg", "5": "acdfg", "6": "acdefg", "7": "abc", "8": "abcdefg", "9": "abcdfg" };
  const P: Record<string, string> = { a: "10,6 70,6 62,16 18,16", b: "74,10 74,66 64,58 64,20", c: "74,74 74,130 64,120 64,82", d: "10,134 70,134 62,124 18,124", e: "6,74 6,130 16,120 16,82", f: "6,10 6,66 16,58 16,20", g: "12,70 68,70 60,78 20,78 " };
  const on = S[ch] || "";
  return <svg width="150" height="280" viewBox="0 0 80 140">{Object.keys(P).map((k) => <polygon key={k} points={P[k]} fill={on.includes(k) ? "#ff2a1a" : "#1c0604"} />)}</svg>;
};
const Clock: React.FC<{ u: number }> = ({ u }) => {
  const flick = u > 2.2 && hash(Math.floor(u * 24)) < 0.35 ? 0.4 : 1;
  return (<AbsoluteFill style={{ background: "#050203", alignItems: "center", justifyContent: "center", flexDirection: "row", opacity: flick }}>
    <div style={{ display: "flex", alignItems: "center", gap: 18, filter: "drop-shadow(0 0 22px #ff2a1a) drop-shadow(0 0 60px #c01000)", transform: `scale(${1 + u * 0.012})` }}>
      <Seven ch="2" on /><div style={{ width: 22, display: "flex", flexDirection: "column", gap: 70, opacity: Math.floor(u * 2) % 2 ? 0.15 : 1 }}><div style={{ width: 20, height: 20, background: "#ff2a1a", borderRadius: 3 }} /><div style={{ width: 20, height: 20, background: "#ff2a1a", borderRadius: 3 }} /></div><Seven ch="1" on /><Seven ch="7" on />
    </div></AbsoluteFill>);
};
const Phone: React.FC<{ u: number; live: boolean }> = ({ u, live }) => {
  const pulse = 1 + Math.sin(u * 9) * 0.06;
  return (<AbsoluteFill style={{ background: "radial-gradient(ellipse at 50% 55%, #1b2a4a 0%, #070b16 70%)", alignItems: "center", justifyContent: "center" }}>
    <div style={{ width: 420, height: 800, borderRadius: 56, background: "#0c0f18", border: "6px solid #232a3c", boxShadow: "0 0 90px #3a6cff55", display: "flex", alignItems: "center", justifyContent: "center", transform: `rotate(${Math.sin(u * 40) * (u < 0.5 ? 1.2 : 0)}deg)` }}>
      <div style={{ width: 380, height: 760, borderRadius: 42, background: "linear-gradient(180deg,#101a30,#050810)", display: "flex", alignItems: "center", justifyContent: "center", flexDirection: "column", gap: 40 }}>
        <svg width="260" height="260" viewBox="0 0 100 100" style={{ transform: `scale(${pulse})`, filter: "drop-shadow(0 0 24px #ff2a2a)" }}>
          <circle cx="50" cy="50" r="46" fill="none" stroke="#ff2a2a" strokeWidth="5" opacity="0.5" />
          <rect x="22" y="34" width="40" height="32" rx="6" fill="#ff2a2a" /><polygon points="64,44 82,34 82,66 64,56" fill="#ff2a2a" /><circle cx="42" cy="50" r="7" fill="#101a30" />
          <rect x="45" y="6" width="10" height="22" rx="4" fill="#fff" /><circle cx="50" cy="38" r="5" fill="#fff" />
        </svg>
        {live && <div style={{ width: 26, height: 26, borderRadius: 13, background: Math.floor(u * 3) % 2 ? "#ff2a2a" : "#601010", boxShadow: "0 0 18px #ff2a2a" }} />}
      </div></div></AbsoluteFill>);
};
const Static: React.FC<{ f: number }> = ({ f }) => (
  <AbsoluteFill style={{ background: "#888" }}>
    <svg width="100%" height="100%" style={{ position: "absolute", inset: 0 }}><filter id="n"><feTurbulence type="fractalNoise" baseFrequency="0.9 0.6" numOctaves="2" seed={f % 97} /><feColorMatrix type="saturate" values="0" /><feComponentTransfer><feFuncR type="linear" slope="2.2" intercept="-0.5" /><feFuncG type="linear" slope="2.2" intercept="-0.5" /><feFuncB type="linear" slope="2.2" intercept="-0.5" /></feComponentTransfer></filter><rect width="100%" height="100%" filter="url(#n)" /></svg>
    {[0, 1, 2].map((k) => <div key={k} style={{ position: "absolute", left: 0, right: 0, top: `${(hash(f + k * 9) * 100) | 0}%`, height: 14 + k * 8, background: "#000", opacity: 0.6 }} />)}
  </AbsoluteFill>);

export const GharFilm: React.FC = () => {
  const f = useCurrentFrame(); const { width, height } = useVideoConfig();
  const t = f / FILM_FPS; const { s, i } = shotAt(Math.min(t, FILM_TOTAL - 0.001)); const u = Math.min(t - s.start, s.dur), p = u / s.dur;
  const ins = INSERTS.has(s.id), cc = CCTV.has(s.id);
  const base = VIEWS_ALL.find((v) => v.id === s.id) ?? VIEWS_ALL[0];
  const tr = (TRACK[s.id] ?? (() => ({})))(u, s.dur);
  const cam = CAM[s.id] ?? {};
  const dolly = DOLLY[s.id] ?? 0.06, pp = ez(p);
  let pos = cam.p1 ? v3(cam.p0 ?? base.pos, cam.p1, pp) : v3(base.pos, base.look, dolly * pp);
  const look = cam.l1 ? v3(cam.l0 ?? base.look, cam.l1, s.id === "kit_hall" ? ez(seg(u, 0, 0.55)) : pp) : base.look;
  pos = [pos[0] + Math.sin(t * 0.8) * 0.008, pos[1] + Math.sin(t * 1.3) * 0.006, pos[2]];
  // voice -> lip flap on whoever is on screen and talking
  const line = LINES.find((l) => t >= l.t && t <= l.t + l.dur && WHO_OF[l.spk]);
  const mouth = line ? MOUTH[Math.floor(t * 9) % MOUTH.length] : null;
  const cast = (tr.cast ?? base.cast ?? []).map((c, k) => {
    const lid = c.lid ?? lidAt(t, k + 1);
    return { ...c, lid, talk: c.talk ?? (line && WHO_OF[line.spk] === c.who && !c.back && c.mode !== "lie" ? mouth : null) };
  });
  const view: View = { ...base, ...(tr.mood ? { mood: tr.mood } : {}), pos, look, fov: cam.f1 !== undefined ? lerp(cam.f0 ?? base.fov, cam.f1, pp) : base.fov, cast, bat: tr.bat, hand: tr.hand ?? base.hand, moon: tr.moon ?? base.moon };
  const amp = tr.shake ?? 0, ex: Extra = { lk: tr.lk, handZ: tr.handZ, flap: tr.flap, jeepX: tr.jeepX, shake: amp ? [(hash(f) - 0.5) * amp * 0.25, (hash(f + 50) - 0.5) * amp * 0.25, 0] : undefined };
  const flash = tr.flash ?? 0;
  const glitch = (s.id === "cc_kit" && u > 4.7) || (s.id === "phone_cctv2" && u < 0.12);
  const fade = Math.min(1, f / 14);
  const ts = Math.floor(137 + (t - s.start) + (cc ? 0 : 0));
  return (
    <AbsoluteFill style={{ background: "#000" }}>
      <AbsoluteFill style={{ filter: cc ? "grayscale(1) sepia(0.55) hue-rotate(75deg) saturate(1.6) contrast(1.3) brightness(1.25)" : undefined, transform: glitch ? `translateX(${(hash(f) - 0.5) * 60}px)` : undefined }}>
        <ThreeCanvas width={width} height={height} shadows gl={{ antialias: false, stencil: false, powerPreference: "high-performance", toneMappingExposure: 1.0 }} camera={{ fov: 60, near: 0.08, far: 1500 }}>
          <ShotScene view={view} ex={ex} />
        </ThreeCanvas>
      </AbsoluteFill>
      {cc && <AbsoluteFill style={{ background: "repeating-linear-gradient(0deg, rgba(0,0,0,0.28) 0px, rgba(0,0,0,0.28) 2px, rgba(0,0,0,0) 3px, rgba(0,0,0,0) 5px)", mixBlendMode: "multiply" }} />}
      {cc && <div style={{ position: "absolute", left: 56, top: 44, display: "flex", alignItems: "center", gap: 14, fontFamily: "monospace", fontWeight: 700, fontSize: 44, color: "#e8f6e8", textShadow: "0 0 8px #000" }}>
        <span style={{ width: 28, height: 28, borderRadius: 14, background: Math.floor(t * 1.5) % 2 ? "#ff2a2a" : "#601010" }} />REC</div>}
      {cc && <div style={{ position: "absolute", right: 56, bottom: 44, fontFamily: "monospace", fontWeight: 700, fontSize: 44, color: "#e8f6e8", textShadow: "0 0 8px #000" }}>02:{String(17 + Math.floor((137 + t - s.start) / 60) % 40).padStart(2, "0")}:{String(Math.floor(t - s.start + 12) % 60).padStart(2, "0")}</div>}
      {s.id === "clock" && <Clock u={u} />}
      {s.id === "phone_cctv" && <Phone u={u} live={false} />}
      {s.id === "phone_cctv2" && <Phone u={u} live />}
      {s.id === "static" && <Static f={f} />}
      {(s.id === "black1" || s.id === "black2") && <AbsoluteFill style={{ background: "#000" }} />}
      {s.id === "face_full" && u > s.dur - 0.05 && <AbsoluteFill style={{ background: "#000" }} />}
      <AbsoluteFill style={{ background: "radial-gradient(ellipse at center, rgba(0,0,0,0) 55%, rgba(0,0,0,0.5) 100%)", pointerEvents: "none" }} />
      {flash > 0 && <AbsoluteFill style={{ background: "#fff", opacity: flash }} />}
      {fade < 1 && <AbsoluteFill style={{ background: "#000", opacity: 1 - fade }} />}
    </AbsoluteFill>
  );
};
