// aiu-render entry for KeTumi daily reels (ketumi/daily.py renders comp KTDaily from here)
import React from "react";
import { registerRoot, Composition } from "remotion";
import { KTDaily, ktMeta } from "./KTDaily";
import { KTPoster } from "./KTPoster";
const Root: React.FC = () =>
  React.createElement(React.Fragment, null,
  React.createElement(Composition as any, { id: "KTPoster", component: KTPoster, durationInFrames: 1, fps: 30, width: 1080, height: 1350, defaultProps: { kind: "quote", title: "Hi" } }),
  React.createElement(Composition as any, { id: "KTDaily", component: KTDaily, durationInFrames: 300, fps: 30, width: 1080, height: 1920, calculateMetadata: ktMeta, defaultProps: { id: "x", music: "ketumi/music.mp3", theme: 0, scenes: [] } }));
registerRoot(Root);
