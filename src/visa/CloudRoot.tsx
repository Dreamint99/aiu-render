// Cloud render entry for the public render repo (Dreamint99/aiu-render): the lesson spec arrives as --props.
import React from "react";
import { Composition } from "remotion";
import { VisaVideo, visaLen, Spec } from "./VisaEngine";

const EMPTY: Spec = { id: "x", course: "", lessonNo: "", title: "", checked: "", sources: [], scenes: [] };
export const CloudRoot: React.FC = () => (
  <Composition id="VisaLesson" component={VisaVideo as any} fps={30} width={1920} height={1080} durationInFrames={300}
    defaultProps={{ spec: EMPTY }} calculateMetadata={({ props }: any) => ({ durationInFrames: Math.max(60, visaLen(props.spec)) })} />
);
