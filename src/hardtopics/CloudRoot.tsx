import React from "react";
import { Composition } from "remotion";
import { HardVideo, hardLen, Spec } from "./HardEngine";
const EMPTY: Spec = { id: "x", course: "", lessonNo: "", title: "", scenes: [] };
export const CloudRoot: React.FC = () => (
  <Composition id="HardLesson" component={HardVideo as any} fps={30} width={1920} height={1080} durationInFrames={300}
    defaultProps={{ spec: EMPTY }} calculateMetadata={({ props }: any) => ({ durationInFrames: hardLen(props.spec) })} />
);
