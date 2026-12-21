// aiu-render entry for KeTumi daily reels (ketumi/daily.py renders comp KTDaily from here)
import React from "react";
import { registerRoot, Composition } from "remotion";
import { KTDaily, ktMeta } from "./KTDaily";
import { KTPoster } from "./KTPoster";
import { KTSongH, SONGH_FRAMES } from "./KTSongH";
import SONG5 from "./song-lines5.json";
import SONG13 from "./song-lines13.json";
import SONG12 from "./song-lines12.json";
import SONG11 from "./song-lines11.json";
import SONG10 from "./song-lines10.json";
import SONG9 from "./song-lines9.json";
import SONG7 from "./song-lines7.json";
import SONG8 from "./song-lines8.json";
import { KTSong, SONG_FRAMES, SONG2, SONG2_FRAMES, SONG3, SONG3_FRAMES } from "./KTSong";
const Root: React.FC = () =>
  React.createElement(React.Fragment, null,
  React.createElement(Composition as any, { id: "KTSong", component: KTSong, durationInFrames: SONG_FRAMES, fps: 30, width: 1080, height: 1920 }),
  React.createElement(Composition as any, { id: "KTSong2", component: KTSong, durationInFrames: SONG2_FRAMES, fps: 30, width: 1080, height: 1920, defaultProps: { song: SONG2 } }),
  React.createElement(Composition as any, { id: "KTSong3", component: KTSong, durationInFrames: SONG3_FRAMES, fps: 30, width: 1080, height: 1920, defaultProps: { song: SONG3 } }),
  React.createElement(Composition as any, { id: "KTSongH", component: KTSongH, durationInFrames: SONGH_FRAMES, fps: 30, width: 1920, height: 1080 }),
  React.createElement(Composition as any, { id: "KTSongV5", component: KTSongH, durationInFrames: Math.round(SONG5.dur * 30), fps: 30, width: 1080, height: 1920, defaultProps: { song: SONG5 } }),
  React.createElement(Composition as any, { id: "KTSongV7", component: KTSongH, durationInFrames: Math.round((SONG7.dur + (SONG7 as any).tail) * 30), fps: 30, width: 1080, height: 1920, defaultProps: { song: SONG7 } }),
  React.createElement(Composition as any, { id: "KTSongV8", component: KTSongH, durationInFrames: Math.round(SONG8.dur * 30), fps: 30, width: 1080, height: 1920, defaultProps: { song: SONG8 } }),
  React.createElement(Composition as any, { id: "KTSongV9", component: KTSongH, durationInFrames: Math.round(SONG9.dur * 30), fps: 30, width: 1080, height: 1920, defaultProps: { song: SONG9 } }),
  React.createElement(Composition as any, { id: "KTSongV10", component: KTSongH, durationInFrames: Math.round(SONG10.dur * 30), fps: 30, width: 1080, height: 1920, defaultProps: { song: SONG10 } }),
  React.createElement(Composition as any, { id: "KTSongV11", component: KTSongH, durationInFrames: Math.round(SONG11.dur * 30), fps: 30, width: 1080, height: 1920, defaultProps: { song: SONG11 } }),
  React.createElement(Composition as any, { id: "KTSongV12", component: KTSongH, durationInFrames: Math.round(SONG12.dur * 30), fps: 30, width: 1080, height: 1920, defaultProps: { song: SONG12 } }),
  React.createElement(Composition as any, { id: "KTSongV13", component: KTSongH, durationInFrames: Math.round(SONG13.dur * 30), fps: 30, width: 1080, height: 1920, defaultProps: { song: SONG13 } }),
  React.createElement(Composition as any, { id: "KTPoster", component: KTPoster, durationInFrames: 1, fps: 30, width: 1080, height: 1350, defaultProps: { kind: "quote", title: "Hi" } }),
  React.createElement(Composition as any, { id: "KTDaily", component: KTDaily, durationInFrames: 300, fps: 30, width: 1080, height: 1920, calculateMetadata: ktMeta, defaultProps: { id: "x", music: "ketumi/music.mp3", theme: 0, scenes: [] } }));
registerRoot(Root);
