// Declassified composition (Case Unsealed). Props: { film } from public/usdoc/<id>/props.json (scripts/dc_make.py).
import React from "react";
import { Composition } from "remotion";
import { Declass } from "./Declass";
import { DcShort } from "./Short";

const EMPTY: any = { id: "x", total: 300, shots: [], vo: [], sync: [], music: [], sfx: [], duck: [] };
export const DclassRoot: React.FC = () => (
  <Composition id="Declass" component={Declass as any} fps={30} width={1920} height={1080} durationInFrames={300}
    defaultProps={{ film: EMPTY }} calculateMetadata={({ props }: any) => ({ durationInFrames: Math.max(30, props.film.total) })} />
);
const EMPTYS: any = { id: "x", total: 300, shots: [], vo: [], sfx: [], beds: [], words: [], duck: [] };
export const DclassAll: React.FC = () => (
  <>
    <DclassRoot />
    <Composition id="DcShort" component={DcShort as any} fps={30} width={1080} height={1920} durationInFrames={300}
      defaultProps={{ film: EMPTYS }} calculateMetadata={({ props }: any) => ({ durationInFrames: Math.max(30, props.film.total) })} />
  </>
);
