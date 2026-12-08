// Cloud render entry for the "ছয়টি স্কুল, এক ক্যাম্পাস" launch film (engine synced from video-studio/src/aiuschools).
import React from "react";
import { Composition } from "remotion";
import { Film, totalFrames } from "./Film";
export const CloudRoot: React.FC = () => (
  <>
    <Composition id="AIU-Schools" component={Film} fps={30} width={1920} height={1080} durationInFrames={totalFrames()} />
    <Composition id="AIU-Schools-Reel" component={Film} fps={30} width={1080} height={1920} durationInFrames={totalFrames()} />
  </>
);
