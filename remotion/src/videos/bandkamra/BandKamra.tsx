// "स्कूल का बंद कमरा" (Hindi horror short), 16:9 landscape, 24 fps: the approved Style A storyboard animated on a 2D
// canvas, frame by frame (film.ts). Sound is muxed from shorts/bandkamra/audio/mix.wav at render time (RENDER.md).
import React, { useLayoutEffect, useRef } from "react";
import { AbsoluteFill, useCurrentFrame, useVideoConfig } from "remotion";
import { drawFrame, TOTAL } from "./film";

export const BANDKAMRA_FRAMES = TOTAL;

export const BandKamraFilm: React.FC = () => {
  const f = useCurrentFrame();
  const { width, height } = useVideoConfig();
  const ref = useRef<HTMLCanvasElement>(null);
  useLayoutEffect(() => {
    const c = ref.current;
    if (!c) return;
    const g = c.getContext("2d", { willReadFrequently: true });
    if (g) drawFrame(g, f);
  }, [f, width, height]);
  return (
    <AbsoluteFill style={{ background: "#000" }}>
      <canvas ref={ref} width={width} height={height} style={{ width: "100%", height: "100%" }} />
    </AbsoluteFill>
  );
};
