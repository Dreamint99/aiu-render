// Cloud render entry (Dreamint99/aiu-render, kind=adpromo): props = public/adpromo/<run id>/props.json
import React from "react";
import { Composition } from "remotion";
import { AdPromo, promoLen, Spec } from "./AdPromo";

const EMPTY: Spec = { id: "ssc", scenes: [], total: 300 };
const meta = ({ props }: any) => ({ durationInFrames: promoLen(props.spec) });
export const CloudRoot: React.FC = () => (
  <>
    <Composition id="AdPromoV" component={AdPromo as any} fps={30} width={1080} height={1920} durationInFrames={300} defaultProps={{ spec: EMPTY }} calculateMetadata={meta} />
    <Composition id="AdPromoF" component={AdPromo as any} fps={30} width={1080} height={1350} durationInFrames={300} defaultProps={{ spec: EMPTY }} calculateMetadata={meta} />
  </>
);
