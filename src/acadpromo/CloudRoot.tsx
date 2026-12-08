// Cloud render entry (Dreamint99/aiu-render, kind=acadpromo): props = public/acadpromo/<id>/props.json
import React from "react";
import { Composition } from "remotion";
import { AcademyPromo, promoLen, Spec } from "./AcademyPromo";

const EMPTY: Spec = { id: "x", scenes: [], total: 300 };
const meta = ({ props }: any) => ({ durationInFrames: promoLen(props.spec) });
export const CloudRoot: React.FC = () => (
  <>
    <Composition id="AcademyPromoH" component={AcademyPromo as any} fps={30} width={1920} height={1080} durationInFrames={300} defaultProps={{ spec: EMPTY }} calculateMetadata={meta} />
    <Composition id="AcademyPromoV" component={AcademyPromo as any} fps={30} width={1080} height={1920} durationInFrames={300} defaultProps={{ spec: EMPTY }} calculateMetadata={meta} />
  </>
);
