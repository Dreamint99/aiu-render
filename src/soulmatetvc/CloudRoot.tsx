// Cloud render entry for the Soulmate TVC (engine synced from video-studio/src/soulmatetvc).
import React from "react";
import { Composition } from "remotion";
import { Tvc, totalFrames } from "./Tvc";
export const CloudRoot: React.FC = () => (
  <>
    <Composition id="SM-TVC-Full" component={Tvc as any} fps={30} width={1920} height={1080} durationInFrames={totalFrames("full")} defaultProps={{ cut: "full" }} />
    <Composition id="SM-TVC-60" component={Tvc as any} fps={30} width={1920} height={1080} durationInFrames={totalFrames("60")} defaultProps={{ cut: "60" }} />
    <Composition id="SM-TVC-Reel" component={Tvc as any} fps={30} width={1080} height={1920} durationInFrames={totalFrames("60")} defaultProps={{ cut: "60" }} />
  </>
);
