import React from "react";
import { Composition } from "remotion";
import { Kheya, Spec } from "./Kheya";
const EMPTY: Spec = { id: "kheya", scenes: [], total: 300 };
export const CloudRoot: React.FC = () => (
  <Composition id="BhootStory" component={Kheya as any} fps={30} width={1920} height={1080} durationInFrames={300}
    defaultProps={{ spec: EMPTY }} calculateMetadata={({ props }: any) => ({ durationInFrames: props.spec.total })} />
);
