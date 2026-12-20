// The 6 vertical promo Shorts (1080 x 1920) of "स्कूल का बंद कमरा"; sound is muxed from shorts/bandkamra/shorts/audio.
import React, { useLayoutEffect, useRef } from "react";
import { AbsoluteFill, useCurrentFrame, useVideoConfig } from "remotion";
import { drawShort, shortFrames } from "./shorts";

export const SHORT1_FRAMES = shortFrames(1), SHORT2_FRAMES = shortFrames(2), SHORT3_FRAMES = shortFrames(3), SHORT4_FRAMES = shortFrames(4), SHORT5_FRAMES = shortFrames(5), SHORT6_FRAMES = shortFrames(6);

export const BandKamraShort: React.FC<{ n: number }> = ({ n }) => {
  const f = useCurrentFrame();
  const { width, height } = useVideoConfig();
  const ref = useRef<HTMLCanvasElement>(null);
  useLayoutEffect(() => {
    const g = ref.current?.getContext("2d", { willReadFrequently: true });
    if (g) drawShort(g, n, f);
  }, [f, n, width, height]);
  return (
    <AbsoluteFill style={{ background: "#000" }}>
      <canvas ref={ref} width={width} height={height} style={{ width: "100%", height: "100%" }} />
    </AbsoluteFill>
  );
};
export const BandKamraShort1: React.FC = () => <BandKamraShort n={1} />;
export const BandKamraShort2: React.FC = () => <BandKamraShort n={2} />;
export const BandKamraShort3: React.FC = () => <BandKamraShort n={3} />;
export const BandKamraShort4: React.FC = () => <BandKamraShort n={4} />;
export const BandKamraShort5: React.FC = () => <BandKamraShort n={5} />;
export const BandKamraShort6: React.FC = () => <BandKamraShort n={6} />;
