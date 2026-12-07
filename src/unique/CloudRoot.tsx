import React from "react";
import { Composition } from "remotion";
import { UniqueVideo, uniqueLen, Spec } from "./UniqueEngine";
const EMPTY: Spec = { id: "x", course: "", title: "", videoNo: "", folder: "", scenes: [] };
export const CloudRoot: React.FC = () => (
  <Composition id="UniqueLesson" component={UniqueVideo as any} fps={30} width={1920} height={1080} durationInFrames={300}
    defaultProps={{ spec: EMPTY }} calculateMetadata={({ props }: any) => ({ durationInFrames: uniqueLen(props.spec) })} />
);
