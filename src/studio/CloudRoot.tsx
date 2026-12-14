// Cloud render entry for Dreamint99/aiu-render: the lesson spec arrives as --props.
import React from "react";
import { Composition } from "remotion";
import { StudioVideo, studioLen, Spec } from "./StudioEngine";

const EMPTY: Spec = { id: "x", course: "", lessonNo: "", title: "", next: "", scenes: [] };
export const CloudRoot: React.FC = () => (
  <Composition id="StudioLesson" component={StudioVideo as any} fps={30} width={1920} height={1080} durationInFrames={300}
    defaultProps={{ spec: EMPTY }} calculateMetadata={({ props }: any) => ({ durationInFrames: Math.max(60, studioLen(props.spec)) })} />
);
