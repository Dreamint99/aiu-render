import React from "react";
import { Composition } from "remotion";
import { Film, totalFrames } from "./Film";
export const CloudRoot: React.FC = () => <Composition id="AffiliateFilm" component={Film} fps={30} width={1920} height={1080} durationInFrames={totalFrames()} />;
