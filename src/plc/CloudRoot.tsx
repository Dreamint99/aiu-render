// Cloud render entry (Dreamint99/aiu-render, kind=plc comp=PlcLesson): the spec arrives as --props.
import React from "react";
import { Composition } from "remotion";
import { PlcVideo, plcLen, Spec } from "./PlcEngine";

const EMPTY: Spec = { id: "x", course: "", module: "", lessonNo: "", title: "", scenes: [] };
export const CloudRoot: React.FC = () => (
  <Composition id="PlcLesson" component={PlcVideo as any} fps={30} width={1920} height={1080} durationInFrames={300}
    defaultProps={{ spec: EMPTY }} calculateMetadata={({ props }: any) => ({ durationInFrames: plcLen(props.spec) })} />
);
