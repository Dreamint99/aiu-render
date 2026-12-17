import { VisaReel, VisaReelShort, reelFrames } from "./VisaReel";
import React from "react";
import { Composition } from "remotion";
import { Film, totalFrames } from "./Film";
import { Promo, promoFrames } from "./Promo";
import { VisaFilm, visaFrames } from "./VisaFilm";
export const CloudRoot: React.FC = () => (<>
  <Composition id="AtWelcome" component={Film} fps={30} width={1920} height={1080} durationInFrames={totalFrames()} />
  <Composition id="AtPromo" component={Promo} fps={30} width={1080} height={1920} durationInFrames={promoFrames()} />
  <Composition id="VisaReel" component={VisaReel} fps={30} width={1080} height={1920} durationInFrames={reelFrames()} />
  <Composition id="VisaReelShort" component={VisaReelShort} fps={30} width={1080} height={1920} durationInFrames={reelFrames(true)} />
  <Composition id="VisaWelcome" component={VisaFilm} fps={30} width={1920} height={1080} durationInFrames={visaFrames()} />
</>);
