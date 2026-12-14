// Cloud render entry for Dreamint99/aiu-render: the lesson spec arrives as --props.
import React from "react";
import { Composition } from "remotion";
import { FormulaVideo, formulaLen, Spec } from "./FormulaEngine";

const EMPTY: Spec = { id: "x", course: "", lessonNo: "", title: "", next: "", scenes: [] };
export const CloudRoot: React.FC = () => (
  <Composition id="FormulaLesson" component={FormulaVideo as any} fps={30} width={1920} height={1080} durationInFrames={300}
    defaultProps={{ spec: EMPTY }} calculateMetadata={({ props }: any) => ({ durationInFrames: formulaLen(props.spec) })} />
);
