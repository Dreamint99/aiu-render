// KeTumi YouTube branding: profile logo (800x800) + channel banner (2560x1440, safe area 1546x423 centre)
import React from "react";
import { AbsoluteFill } from "remotion";
import { C, HEAD, BODY, Sticker } from "./KeTumiReel";
import { Char } from "./KTDaily";

const Bg: React.FC = () => (
  <AbsoluteFill style={{ background: `radial-gradient(70% 80% at 50% 35%, #5a4ff0 0%, transparent 70%), linear-gradient(180deg, ${C.bg1}, ${C.bg2})` }}>
    {Array.from({ length: 60 }, (_, i) => (
      <div key={i} style={{ position: "absolute", left: `${(i * 37) % 100}%`, top: `${(i * 53) % 100}%`, width: 8 + (i % 3) * 4, height: 8 + (i % 3) * 4, borderRadius: 9, background: i % 5 ? "#fff" : C.yel, opacity: 0.35 + (i % 4) * 0.12 }} />
    ))}
  </AbsoluteFill>
);

export const KTLogo: React.FC = () => (
  <AbsoluteFill>
    <Bg />
    <AbsoluteFill style={{ alignItems: "center", justifyContent: "center", top: -90 }}>
      <div style={{ transform: "rotate(-5deg)" }}>
        <Sticker bg={C.yel} r={60} sh={16} style={{ padding: "10px 40px 26px", fontFamily: HEAD, fontSize: 150, fontWeight: 800, lineHeight: 1, whiteSpace: "nowrap" }}>কে তুমি?</Sticker>
      </div>
    </AbsoluteFill>
    <div style={{ position: "absolute", left: 150, bottom: -90 }}><Char who="m" size={260} t={10} /></div>
    <div style={{ position: "absolute", right: 150, bottom: -90 }}><Char who="f" size={260} t={20} /></div>
  </AbsoluteFill>
);

export const KTBanner: React.FC = () => (
  <AbsoluteFill>
    <Bg />
    <div style={{ position: "absolute", left: 507, top: 509, width: 1546, height: 423, display: "flex", alignItems: "center", justifyContent: "center", gap: 50 }}>
      <div style={{ marginTop: 60 }}><Char who="m" size={300} t={10} /></div>
      <div style={{ textAlign: "center" }}>
        <div style={{ display: "inline-block", transform: "rotate(-3deg)" }}>
          <Sticker bg={C.yel} r={46} sh={12} style={{ padding: "6px 40px 20px", whiteSpace: "nowrap", fontFamily: HEAD, fontSize: 150, fontWeight: 800, lineHeight: 1 }}>কে তুমি?</Sticker>
        </div>
        <div style={{ fontFamily: HEAD, fontWeight: 800, fontSize: 64, color: "#fff", marginTop: 24, textShadow: `5px 5px 0 ${C.ink}` }}>অচেনা মানুষ, চেনা আড্ডা</div>
        <div style={{ display: "inline-block", marginTop: 14, background: C.ink, color: "#fff", borderRadius: 999, padding: "6px 40px 12px", fontFamily: HEAD, fontWeight: 800, fontSize: 52, border: "5px solid #fff" }}>ketumi.chat</div>
      </div>
      <div style={{ marginTop: 60 }}><Char who="f" size={300} t={20} /></div>
    </div>
  </AbsoluteFill>
);
