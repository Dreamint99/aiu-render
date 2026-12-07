// Cloud render entry for the public render repo (Dreamint99/aiu-render): the lesson spec arrives as --props.
import React from "react";
import { Composition } from "remotion";
import { GovVideo, govLen, Spec } from "./GovEngine";

const EMPTY: Spec = { id: "x", course: "", lessonNo: "", title: "", site: "", shotDate: "", sources: [], scenes: [] };
export const CloudRoot: React.FC = () => (
  <Composition id="GovLesson" component={GovVideo as any} fps={30} width={1920} height={1080} durationInFrames={300}
    defaultProps={{ spec: EMPTY }} calculateMetadata={({ props }: any) => ({ durationInFrames: Math.max(60, govLen(props.spec)) })} />
);
