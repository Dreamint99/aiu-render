// Countdown composition (local stills + cloud render). Props: { film } from public/usdoc/<id>/props.json (scripts/cd_make.py).
import React from "react";
import { Composition } from "remotion";
import { Countdown, CdFilm } from "./Countdown";

const EMPTY: CdFilm = { id: "x", total: 300, shots: [], vo: [], sync: [], music: [], sfx: [], duck: [] };
export const CountdownRoot: React.FC = () => (
  <Composition id="Countdown" component={Countdown as any} fps={30} width={1920} height={1080} durationInFrames={300}
    defaultProps={{ film: EMPTY }} calculateMetadata={({ props }: any) => ({ durationInFrames: Math.max(30, props.film.total) })} />
);
