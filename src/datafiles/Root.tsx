// THE DATA FILES composition (local stills + cloud render). Props: { film } from public/usdoc/<id>/props.json (scripts/usdoc_make.py).
import React from "react";
import { Composition } from "remotion";
import { Film } from "../usdoc/Engine";
import { DataFilesDoc } from "./DataFiles";

const EMPTY: Film = { id: "x", total: 300, shots: [], vo: [], sync: [], music: [], sfx: [], duck: [] };
export const DataFilesRoot: React.FC = () => (
  <Composition id="DataFiles" component={DataFilesDoc as any} fps={30} width={1920} height={1080} durationInFrames={300}
    defaultProps={{ film: EMPTY }} calculateMetadata={({ props }: any) => ({ durationInFrames: Math.max(30, props.film.total) })} />
);
