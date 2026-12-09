// Local entry (stills / preview): the spec is passed as --props (scripts/welcome_stills.mjs).
import React from "react";
import { Composition } from "remotion";
import { WelcomeVideo, welcomeLen, Spec } from "./WelcomeEngine";

const EMPTY: Spec = { id: "x", brand: "", program: "", scenes: [] };
export const CloudRoot: React.FC = () => (
  <Composition id="WelcomeLesson" component={WelcomeVideo as any} fps={30} width={1920} height={1080} durationInFrames={300}
    defaultProps={{ spec: EMPTY }} calculateMetadata={({ props }: any) => ({ durationInFrames: Math.max(60, welcomeLen(props.spec)) })} />
);
