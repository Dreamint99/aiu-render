import React from "react";
import { Composition } from "remotion";
import { InsideReel, Spec } from "./Reel";
const EMPTY: Spec = { id: "heart", sets: [], hide: [], bg: ["#000", "#000"], lines: [], total: 300 };
export const CloudRoot: React.FC = () => (
  <Composition id="InsideReel" component={InsideReel as any} fps={30} width={1080} height={1920} durationInFrames={300}
    defaultProps={{ spec: EMPTY }} calculateMetadata={({ props }: any) => ({ durationInFrames: props.spec.total })} />
);
