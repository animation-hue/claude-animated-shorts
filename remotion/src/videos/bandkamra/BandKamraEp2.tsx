// "रिया की आत्मा · Ep 2: रोल नंबर 13" 16:9, 24 fps, 12:00. Sound is muxed from shorts/bandkamra/ep2/audio/ep2.wav at render time (ep2/RENDER.md).
import React, { useLayoutEffect, useRef } from "react";
import { AbsoluteFill, useCurrentFrame, useVideoConfig } from "remotion";
import { drawFrame, TOTAL } from "./ep2film";
export const EP2_FRAMES = TOTAL;
export const BandKamraEp2: React.FC = () => {
  const f = useCurrentFrame(); const { width, height } = useVideoConfig(); const ref = useRef<HTMLCanvasElement>(null);
  useLayoutEffect(() => { const g = ref.current?.getContext("2d", { willReadFrequently: true }); if (g) drawFrame(g, f); }, [f, width, height]);
  return (<AbsoluteFill style={{ background: "#000" }}><canvas ref={ref} width={width} height={height} style={{ width: "100%", height: "100%" }} /></AbsoluteFill>);
};
