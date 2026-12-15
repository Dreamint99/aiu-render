// AI University guides promo v3 (2026-12-15) — cinematic cut: an emotional story told with Grok clips
// (work/grok/guides-promo/GP-xx, copied by scripts/guidep3_clips.py) + the v2 3D real-screen scenes for the product.
// No class/subject/count names (owner: the film is reused while guides are added daily). Voice: fish Maksud clone (guidep3_make.py).
import React from "react";
import { AbsoluteFill, Audio, Sequence, OffthreadVideo, interpolate, useCurrentFrame, useVideoConfig, Easing } from "remotion";
import { SC, useStage, Sub, T, ein, clamp, P, GOLD, SKY, XF } from "./Film";
import DURS from "./durs3.json";
import SCRIPT from "./script3.json";
import CLIPS from "./clips3.json";

const FPS = 30, LEAD = 10, TAIL = 14, END = 96;
type Line = { id: string; k: "clip" | "3d"; clip?: string; scene?: string; t: string; s?: string; pre?: number; pad?: number; min?: number };
const LINES: Line[] = (SCRIPT as any).lines;
const D: Record<string, number> = DURS as any;
const CL: Record<string, { h?: number; v?: number }> = CLIPS as any;

export const SCENES3 = (() => {
  let at = 0;
  return LINES.map((l) => {
    let len = Math.round((D[l.id] || 2) * FPS) + LEAD + TAIL + (l.pre || 0) + (l.pad || 0);
    len = Math.max(len, l.min || 0) + (l.id === "q" ? END : 0);
    const s = { ...l, cap: l.s || l.t, from: at, len };
    at += len;
    return s;
  });
})();
export const totalFrames3 = () => SCENES3.reduce((a, s) => a + s.len, 0) + XF;

// music: one cut of the TVC score (sad piano → rising strings → orchestral reveal → momentum → triumph → resolve), built by guidep3_music.py
const SFX: Record<string, [string, number, number][]> = {
  a: [["sfx3/rain", 0, 0.22], ["sfx3/tick", 6, 0.3], ["sfx3/tick", 96, 0.25]], d: [["sfx3/heart", 0, 0.7], ["sfx3/heart", 34, 0.55], ["sfx/rise", 70, 0.35]],
  e: [["sfx/hit", 2, 0.45], ["sfx/sparkle", 88, 0.3]], f: [["sfx/tap", 40, 0.35]], g: [["sfx/sparkle", 100, 0.28], ["sfx/rise", 140, 0.25]],
  h: [["sfx/whoosh2", 0, 0.25], ["sfx/sparkle", 30, 0.25]], i: [["sfx/whoosh", 0, 0.25], ["sfx/sparkle", 58, 0.25], ["sfx/whoosh2", 115, 0.25]],
  j: [["sfx/whoosh2", 0, 0.25]], k: [["sfx/whoosh", 0, 0.25], ["sfx/whoosh2", 40, 0.22]], o: [["sfx/rise", 0, 0.25]], p: [["sfx/whoosh2", 0, 0.2]], q: [["sfx/hit", 4, 0.4], ["sfx/chime", 120, 0.3]],
};

function Caption({ f, len, text, V, big }: any) { // cinematic caption on the story clips (no box)
  const o = ein(f, 8, 22) * (1 - ein(f, len - 4, len + 6));
  return (
    <div style={{ position: "absolute", left: 0, right: 0, bottom: V ? 330 : 150, display: "flex", justifyContent: "center", opacity: o, transform: `translateY(${(1 - ein(f, 8, 26)) * 18}px)` }}>
      <div style={{ ...T, fontSize: big ? (V ? 70 : 64) : (V ? 50 : 44), fontWeight: big ? 800 : 600, lineHeight: 1.35, maxWidth: V ? 940 : 1500, textAlign: "center", padding: "0 40px",
        textShadow: "0 2px 4px rgba(0,0,0,.9), 0 8px 40px rgba(0,0,0,.8)" }}>{text}</div>
    </div>
  );
}

function ClipScene({ s, f, V, W, H }: any) {
  const c = CL[s.clip] || {};
  const useV = V && c.v, dur = (useV ? c.v : c.h) || 0;
  const rate = dur ? Math.min(1, Math.max(0.55, (dur * FPS - 4) / (s.len + XF))) : 1;
  const push = interpolate(f, [0, s.len + XF], [1.03, 1.11], clamp);
  const bar = V ? 0 : Math.round(H * 0.085);
  return (
    <AbsoluteFill style={{ background: "#03060c" }}>
      {dur ? (
        <OffthreadVideo src={P(`clips/${s.clip}-${useV ? "v" : "h"}.mp4`)} muted playbackRate={rate}
          style={{ width: "100%", height: "100%", objectFit: "cover", transform: `scale(${push})`, filter: "contrast(1.08) saturate(.9) brightness(.96)" }} />
      ) : (
        <AbsoluteFill style={{ background: "radial-gradient(ellipse at 50% 40%, #1c2433 0%, #05070c 75%)", alignItems: "center", justifyContent: "center" }}>
          <div style={{ ...T, fontSize: V ? 44 : 38, fontWeight: 700, color: "#8a96b0", border: "2px dashed #4a5670", borderRadius: 20, padding: "18px 36px" }}>{s.clip} — Grok ক্লিপ আসছে</div>
        </AbsoluteFill>
      )}
      {/* teal-orange grade + soft vignette */}
      <AbsoluteFill style={{ mixBlendMode: "soft-light", opacity: 0.45, background: "linear-gradient(160deg, #0d6b7a 0%, transparent 45%, transparent 60%, #ff9a3c 100%)" }} />
      <AbsoluteFill style={{ background: "radial-gradient(ellipse at 50% 45%, transparent 50%, rgba(0,0,0,.55) 100%)" }} />
      {s.id === "a" && <div style={{ ...T, position: "absolute", top: (V ? 150 : bar + 34), left: V ? 0 : 70, right: V ? 0 : undefined, textAlign: V ? "center" : "left", fontSize: V ? 40 : 34, fontWeight: 500, letterSpacing: 0, color: "#ffd9a8", opacity: ein(f, 30, 44) * 0.9 }}>রাত ২টা</div>}
      {s.id === "p" ? (
        <AbsoluteFill style={{ alignItems: "center", justifyContent: "center" }}>
          <div style={{ ...T, fontSize: V ? 104 : 112, fontWeight: 800, lineHeight: 1.15, textAlign: "center", padding: "0 60px", opacity: ein(f, 10, 26), transform: `scale(${0.9 + 0.1 * ein(f, 10, 34)})`, textShadow: "0 6px 0 #0b2f7a, 0 18px 60px rgba(0,0,0,.7)" }}>
            প্রতিদিন যোগ হচ্ছে<br /><span style={{ color: GOLD }}>নতুন গাইড</span></div>
        </AbsoluteFill>
      ) : <Caption f={f} len={s.len} text={s.cap} V={V} big={s.id === "d" || s.id === "o"} />}
      {s.id === "d" && <AbsoluteFill style={{ background: `radial-gradient(ellipse at 50% 55%, rgba(110,170,255,${ein(f, s.len - 14, s.len + XF) * 0.95}) 0%, rgba(40,90,220,${ein(f, s.len - 8, s.len + XF) * 0.7}) 50%, transparent 85%)`, mixBlendMode: "screen" }} />}
      {bar > 0 && <><div style={{ position: "absolute", left: 0, right: 0, top: 0, height: bar, background: "#000" }} /><div style={{ position: "absolute", left: 0, right: 0, bottom: 0, height: bar, background: "#000" }} /></>}
    </AbsoluteFill>
  );
}

function Wrap({ s, V, W, H }: any) {
  const f = useCurrentFrame();
  if (s.k === "clip") {
    const o = ein(f, 0, 9);
    return <AbsoluteFill style={{ opacity: o }}><ClipScene s={s} f={f} V={V} W={W} H={H} /></AbsoluteFill>;
  }
  const C = SC[s.scene];
  const inK = 1 - ein(f, 0, XF), outK = interpolate(f, [s.len, s.len + XF], [0, 1], { ...clamp, easing: Easing.in(Easing.cubic) });
  const dx = inK * W * 0.22 - outK * W * 0.22, blur = (inK + outK) * 46, id = "m3" + s.id;
  return (
    <AbsoluteFill style={{ opacity: Math.min(1 - inK * 0.7, 1 - outK * 0.7), background: `radial-gradient(ellipse at 50% 35%, #0a2a6e 0%, #031437 45%, #010a1e 100%)` }}>
      <svg width="0" height="0" style={{ position: "absolute" }}><filter id={id} x="-10%" y="0" width="120%" height="100%"><feGaussianBlur stdDeviation={`${blur} 0`} /></filter></svg>
      <AbsoluteFill style={{ transform: `translateX(${dx}px)`, filter: blur > 0.5 ? `url(#${id})` : undefined }}>
        <C f={f} len={s.len} noWait />
      </AbsoluteFill>
      {s.scene !== "S10" && <Sub f={f} len={s.len} text={s.cap} />}
      {s.scene !== "S10" && <div style={{ position: "absolute", left: V ? 0 : 50, right: V ? 0 : undefined, textAlign: V ? "center" : "left", top: V ? 60 : 40, opacity: 0.85 }}><img src={P("logo-dark.png")} style={{ height: V ? 48 : 40 }} /></div>}
    </AbsoluteFill>
  );
}

export const Film3: React.FC = () => {
  const cfg = useVideoConfig(), W = cfg.width, H = cfg.height, V = H > W;
  const ready = useStage();
  const f = useCurrentFrame(), { durationInFrames } = cfg;
  const dS = SCENES3.find((s) => s.id === "d")!, eS = SCENES3.find((s) => s.id === "e")!;
  // the music falls silent for the turn ("কিন্তু যদি বলি…"), then comes back with the reveal
  const mv = (fr: number) => {
    const base = interpolate(fr, [0, 20, durationInFrames - 70, durationInFrames - 4], [0, 0.26, 0.26, 0], clamp);
    const hole = interpolate(fr, [dS.from - 4, dS.from + 10, eS.from - 30, eS.from], [1, 0.08, 0.08, 1.15], clamp);
    return base * hole;
  };
  return (
    <AbsoluteFill style={{ background: "#03060c" }}>
      <Audio src={P("music3.mp3")} volume={mv} />
      {ready && SCENES3.map((s) => (
        <Sequence key={s.id} from={s.from} durationInFrames={s.len + XF} name={"v3-" + s.id}>
          <Wrap s={s} V={V} W={W} H={H} />
          <Sequence from={LEAD + (s.pre || 0)}><Audio src={P(`vo3/${s.id}.mp3`)} volume={1} /></Sequence>
          {(SFX[s.id] || []).map(([n, at, v], i) => <Sequence key={i} from={at}><Audio src={P(`${n}.mp3`)} volume={v} /></Sequence>)}
        </Sequence>
      ))}
      <div style={{ position: "absolute", inset: -40, backgroundImage: `url(${P("grain.png")})`, backgroundSize: "512px 512px", backgroundPosition: `${(f * 37) % 512}px ${(f * 53) % 512}px`, opacity: 0.08, mixBlendMode: "overlay", pointerEvents: "none" }} />
    </AbsoluteFill>
  );
};
