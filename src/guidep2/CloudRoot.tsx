// Cloud + local entry for the guides promo v2: 16:9 main cut + 9:16 reel (same scenes, own layout).
import React from "react";
import { Composition } from "remotion";
import { Film, totalFrames } from "./Film";
import { Film3, totalFrames3 } from "./Film3";
import { Film4, totalFrames4 } from "./Film4";
import { Film5, totalFrames5 } from "./Film5";
export const CloudRoot: React.FC = () => (
  <>
    <Composition id="GuidesPromo2" component={Film} fps={30} width={1920} height={1080} durationInFrames={totalFrames()} />
    <Composition id="GuidesPromo2V" component={Film} fps={30} width={1080} height={1920} durationInFrames={totalFrames()} />
    <Composition id="GuidesPromo3" component={Film3} fps={30} width={1920} height={1080} durationInFrames={totalFrames3()} />
    <Composition id="GuidesPromo3V" component={Film3} fps={30} width={1080} height={1920} durationInFrames={totalFrames3()} />
    <Composition id="AcademyFree" component={Film4} fps={30} width={1920} height={1080} durationInFrames={totalFrames4()} />
    <Composition id="AcademyFreeV" component={Film4} fps={30} width={1080} height={1920} durationInFrames={totalFrames4()} />
    <Composition id="AcademyFree2" component={Film5} fps={30} width={1920} height={1080} durationInFrames={totalFrames5()} />
    <Composition id="AcademyFree2V" component={Film5} fps={30} width={1080} height={1920} durationInFrames={totalFrames5()} />
  </>
);
