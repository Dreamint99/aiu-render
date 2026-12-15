// Cloud + local entry for the guides promo v2: 16:9 main cut + 9:16 reel (same scenes, own layout).
import React from "react";
import { Composition } from "remotion";
import { Film, totalFrames } from "./Film";
export const CloudRoot: React.FC = () => (
  <>
    <Composition id="GuidesPromo2" component={Film} fps={30} width={1920} height={1080} durationInFrames={totalFrames()} />
    <Composition id="GuidesPromo2V" component={Film} fps={30} width={1080} height={1920} durationInFrames={totalFrames()} />
  </>
);
