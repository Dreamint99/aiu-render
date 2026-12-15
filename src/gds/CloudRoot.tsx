// Cloud render entry for the air-ticketing (GDS) videos: the spec arrives as --props, the repo holds only the engine.
// GdsLesson = 16:9 lesson (1920×1080) · GdsShort = 9:16 reel (1080×1920, spec "format": "short")
import React from "react";
import { Composition } from "remotion";
import { GdsVideo, gdsLen, Spec } from "./GdsEngine";
import { GdsShort, shortLen } from "./GdsShort";

const EMPTY: Spec = { id: "x", course: "", module: "", lessonNo: "", title: "", next: "", scenes: [] };
export const CloudRoot: React.FC = () => (
  <>
    <Composition id="GdsLesson" component={GdsVideo as any} fps={30} width={1920} height={1080} durationInFrames={300}
      defaultProps={{ spec: EMPTY }} calculateMetadata={({ props }: any) => ({ durationInFrames: gdsLen(props.spec) })} />
    <Composition id="GdsShort" component={GdsShort as any} fps={30} width={1080} height={1920} durationInFrames={300}
      defaultProps={{ spec: EMPTY }} calculateMetadata={({ props }: any) => ({ durationInFrames: shortLen(props.spec) })} />
  </>
);
