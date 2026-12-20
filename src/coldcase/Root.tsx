// Cold Case Board composition (local stills + cloud render). Props: { film } from public/usdoc/<id>/props.json (scripts/coldcase_make.py).
import React from "react";
import { Composition } from "remotion";
import { ColdCase } from "./Board";

const EMPTY: any = { id: "x", total: 300, shots: [], vo: [], sync: [], music: [], sfx: [], duck: [] };
export const ColdCaseRoot: React.FC = () => (
  <Composition id="ColdCase" component={ColdCase as any} fps={30} width={1920} height={1080} durationInFrames={300}
    defaultProps={{ film: EMPTY }} calculateMetadata={({ props }: any) => ({ durationInFrames: Math.max(30, props.film.total) })} />
);
