// v2 (Film5): emotional prologue + every feature. AI University "share → the whole academy free" promo (2026-12-15, Facebook campaign, owner's script) — same look as guides v3:
// Grok story clips + 3D phones/laptop with real site screens (work/guidep2/cap4.mjs, prices hidden). Voice: guidep4_make.py.
// End card: aiuniversitybd.com/free-academy + store badges. Never ask for an app review.
import React from "react";
import { AbsoluteFill, Audio, Sequence, OffthreadVideo, interpolate, useCurrentFrame, useVideoConfig, Easing } from "remotion";
import { SC, useStage, Sub, T, ein, clamp, lerp, P, GOLD, SKY, GREEN, NAVY, BLUE, XF, Phone3D, Laptop3D, Stage, cam3, Lbl, Book, COVERS, Burst, Chip, fit, LightCtx } from "./Film";
import { spring } from "remotion";
import DURS from "./durs5.json";
import SCRIPT from "./script5.json";
import CLIPS from "./clips3.json";

const FPS = 30, LEAD = 10, TAIL = 14, END = 96;
type Line = { id: string; k: "clip" | "3d"; clip?: string; scene?: string; t: string; s?: string; pre?: number; pad?: number; min?: number };
const LINES: Line[] = (SCRIPT as any).lines;
const D: Record<string, number> = DURS as any;
const CL: Record<string, { h?: number; v?: number }> = CLIPS as any;

export const SCENES5 = (() => {
  let at = 0;
  return LINES.map((l) => {
    let len = Math.round((D[l.id] || 2) * FPS) + LEAD + TAIL + (l.pre || 0) + (l.pad || 0);
    len = Math.max(len, l.min || 0) + (l.id === "z" ? END : 0);
    const s = { ...l, cap: l.s || l.t, from: at, len };
    at += len;
    return s;
  });
})();
export const totalFrames5 = () => SCENES5.reduce((a, s) => a + s.len, 0) + XF;

// music: one cut of the TVC score (sad piano → rising strings → orchestral reveal → momentum → triumph → resolve), built by guidep3_music.py
const SFX: Record<string, [string, number, number][]> = { p1: [["sfx3/rain", 0, 0.35], ["sfx3/tick", 0, 0.25]], p2: [["sfx3/rain", 0, 0.2]], p3: [["sfx3/heart", 0, 0.5]], a: [["sfx/rise", 40, 0.3]], g: [["sfx/whoosh2", 0, 0.25], ["sfx/sparkle", 45, 0.22]], ap: [["sfx/whoosh", 0, 0.3], ["sfx/chime", 30, 0.3]], s: [["sfx/tap", 12, 0.3], ["sfx/tap", 80, 0.3], ["sfx/tap", 150, 0.3]], z: [["sfx/hit", 4, 0.4], ["sfx/chime", 60, 0.3]], b: [["sfx/hit", 4, 0.45], ["sfx/sparkle", 40, 0.3]], c: [["sfx/whoosh", 0, 0.3], ["sfx/chime", 18, 0.35]], d: [["sfx/whoosh2", 0, 0.25]], e: [["sfx/whoosh", 0, 0.25], ["sfx/sparkle", 40, 0.22], ["sfx/sparkle", 70, 0.22]], f: [["sfx/whoosh2", 0, 0.25], ["sfx/sparkle", 45, 0.22]], i: [["sfx/tap", 12, 0.3], ["sfx/tap", 80, 0.3], ["sfx/tap", 150, 0.3]], j: [["sfx/hit", 4, 0.4], ["sfx/chime", 60, 0.3]] };
const SFX_OLD: Record<string, [string, number, number][]> = {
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
      {false && <div style={{ ...T, position: "absolute", top: (V ? 150 : bar + 34), left: V ? 0 : 70, right: V ? 0 : undefined, textAlign: V ? "center" : "left", fontSize: V ? 40 : 34, fontWeight: 500, letterSpacing: 0, color: "#ffd9a8", opacity: ein(f, 30, 44) * 0.9 }}>রাত ২টা</div>}
      {s.id === "p" ? (
        <AbsoluteFill style={{ alignItems: "center", justifyContent: "center" }}>
          <div style={{ ...T, fontSize: V ? 104 : 112, fontWeight: 800, lineHeight: 1.15, textAlign: "center", padding: "0 60px", opacity: ein(f, 10, 26), transform: `scale(${0.9 + 0.1 * ein(f, 10, 34)})`, textShadow: "0 6px 0 #0b2f7a, 0 18px 60px rgba(0,0,0,.7)" }}>
            প্রতিদিন যোগ হচ্ছে<br /><span style={{ color: GOLD }}>নতুন গাইড</span></div>
        </AbsoluteFill>
      ) : <Caption f={f} len={s.len} text={s.cap} V={V} big={["p3", "a", "i"].includes(s.id)} />}
      {false && <AbsoluteFill style={{ background: `radial-gradient(ellipse at 50% 55%, rgba(110,170,255,${ein(f, s.len - 14, s.len + XF) * 0.95}) 0%, rgba(40,90,220,${ein(f, s.len - 8, s.len + XF) * 0.7}) 50%, transparent 85%)`, mixBlendMode: "screen" }} />}
      {bar > 0 && <><div style={{ position: "absolute", left: 0, right: 0, top: 0, height: bar, background: "#000" }} /><div style={{ position: "absolute", left: 0, right: 0, bottom: 0, height: bar, background: "#000" }} /></>}
    </AbsoluteFill>
  );
}

// ---------- scenes of the academy-free cut — brand C "Caret": white canvas, ink #14151B, signal orange only for the caret/progress ----------
const INK = "#14151B", GREY = "#5D606C", LINE = "#E4E4DF", SURF = "#F4F4F1", SIG = "#FF5A1F";
const useV = () => { const c = useVideoConfig(); return c.height > c.width; };
const HL: React.CSSProperties = { ...T, color: INK, fontWeight: 700, fontVariationSettings: '"wdth" 115', lineHeight: 1.12, textAlign: "center" };
const Big = ({ children, style }: any) => <div style={{ ...HL, ...style }}>{children}</div>;
// the brand caret: blinks in 1.1 s steps (33 frames), never fades
const Caret = ({ f, h = "0.92em" }: any) => <span style={{ display: "inline-block", width: "0.085em", height: h, background: SIG, marginLeft: "0.14em", verticalAlign: "-0.1em", opacity: Math.floor(f / 16.5) % 2 ? 0 : 1 }} />;
const bnd = (n: number) => n.toLocaleString("en-US").replace(/\d/g, (d) => "০১২৩৪৫৬৭৮৯"[+d]);
const rise = (f: number, a: number, d = 14) => { const k = ein(f, a, a + d); return { opacity: k, transform: `translateY(${(1 - k) * 26}px)` }; };

function VAL({ f, len }: any) { // more than ৳10,000 worth — for one share (counts up, then the ink stamp)
  const V = useV(), k = ein(f, 6, 40), n = Math.round(10000 * (1 - Math.pow(1 - k, 3)) / 100) * 100;
  const st = spring({ frame: f - Math.round(len * 0.5), fps: FPS, config: { damping: 12, stiffness: 170 } });
  return (<AbsoluteFill style={{ background: "#fff", alignItems: "center", justifyContent: "center", flexDirection: "column", padding: "0 60px" }}>
    <div style={{ ...T, color: GREY, fontSize: V ? 52 : 46, fontWeight: 500, ...rise(f, 0) }}>পুরো একাডেমির মূল্য</div>
    <Big style={{ fontSize: V ? 124 : 176, margin: "10px 0 6px", whiteSpace: "nowrap" }}>{bnd(n)}{k >= 1 ? "+" : ""} টাকা</Big>
    <div style={{ width: V ? 640 : 760, height: 8, borderRadius: 99, background: SURF, overflow: "hidden", marginBottom: 34 }}><div style={{ width: `${k * 100}%`, height: "100%", background: SIG }} /></div>
    <div style={{ ...T, opacity: Math.min(1, st), transform: `scale(${1.35 - 0.35 * Math.min(1, st)})`, fontSize: V ? 60 : 58, fontWeight: 700, fontVariationSettings: '"wdth" 115', color: "#fff", background: INK, padding: V ? "16px 46px" : "14px 50px", borderRadius: 999 }}>একটি শেয়ারেই — ফ্রি</div>
  </AbsoluteFill>);
}
function LOGO({ f }: any) { // "জি, আমরা AI University" — the lockup, its caret blinks
  const V = useV(), k = spring({ frame: f - 8, fps: FPS, config: { damping: 14 } });
  return (<AbsoluteFill style={{ background: "#fff", alignItems: "center", justifyContent: "center", flexDirection: "column" }}>
    <div style={{ ...T, color: GREY, fontSize: V ? 58 : 52, fontWeight: 500, marginBottom: 26, ...rise(f, 0) }}>জি, আমরা</div>
    <div style={{ position: "relative", opacity: Math.min(1, k), transform: `scale(${0.9 + 0.1 * Math.min(1, k)})` }}>
      <img src={P("lockup-bn.svg")} style={{ width: V ? 900 : 1120 }} />
    </div>
  </AbsoluteFill>);
}
function Row({ f, len, items, head }: any) { // phones with real pages on a white set; the camera walks with the voice
  const V = useV(), n = items.length, at = items.map((it: any) => Math.round(it.at * len));
  const act = at.reduce((a: number, x: number, i: number) => (f >= x ? i : a), 0);
  const gap = V ? 2.4 : (n > 3 ? 3.5 : 3.2), xs = items.map((_: any, i: number) => (i - (n - 1) / 2) * gap);
  let cx = xs[0]; for (let i = 1; i < n; i++) cx = lerp(cx, xs[i], ein(f, at[i] - 4, at[i] + 16));
  const cam = cam3([cx * (V ? 0.95 : 0.6), 0.45, V ? 8.6 : 9.2], [cx * (V ? 1 : 0.7), 0.1, 0], V ? 54 : 34, f, 0.025);
  return (<>
    <Stage cam={cam} f={f}>
      {items.map((it: any, i: number) => { const s = spring({ frame: f - 2 - i * 4, fps: FPS, config: { damping: 15 } });
        const foc = i === act ? ein(f, at[i], at[i] + 12) : 0;
        return it.laptop ? <Laptop3D key={i} light rec={it.laptop} f={f} play={4} rate={fit(it.laptop, len)} pos={[xs[i] - (V ? 0 : 0.6), -1.2 + (1 - s) * -5, -0.6]} rot={[0, (cx - xs[i]) * 0.1 + 0.15, 0]} scale={V ? 0.62 : 0.78} />
          : <Phone3D key={i} light img={`img/af-${it.img}.webp`} f={f} pos={[xs[i], -0.1 + (1 - s) * -5, -Math.abs(i - act) * 0.6]} rot={[-0.03, (cx - xs[i]) * 0.14, 0]} scale={(V ? 1.35 : 1.3) * (1 + foc * 0.06)} />; })}
    </Stage>
    {items.map((it: any, i: number) => { const on = i === act; const o = i <= act ? ein(f, at[i], at[i] + 10) * (on ? 1 : (V ? 0 : 0.6)) : 0;
      return <Lbl key={i} cam={cam} p={[xs[i], V ? 1.95 : 1.85, 0]} o={o}><span style={on ? { color: INK } : { color: GREY }}>{it.label}</span></Lbl>; })}
    {head && <div style={{ position: "absolute", left: 0, right: 0, top: V ? 150 : 44, textAlign: "center", ...rise(f, 2) }}><Big style={{ fontSize: V ? 64 : 58 }}>{head}</Big></div>}
  </>);
}
const PROG = ({ f, len }: any) => <Row f={f} len={len} head="আমাদের একাডেমিতে" items={[
  { img: "ssc", label: "SSC", at: 0.08 }, { img: "adm", label: "HSC ও ভর্তি প্রস্তুতি", at: 0.27 },
  { img: "boighor", label: "৬ষ্ঠ–৮ম শ্রেণি", at: 0.5 }, { img: "jobs", label: "BCS ও সরকারি চাকরি", at: 0.7 }]} />;
const FEAT1 = ({ f, len }: any) => <Row f={f} len={len} items={[
  { laptop: "lesson", label: "ভিডিও ক্লাস", at: 0.02 }, { img: "guides", label: "ফ্রি গাইড", at: 0.42 }, { img: "app-library", label: "বইঘর — সব পাঠ্যবই", at: 0.66 }]} />;
const FEAT2 = ({ f, len }: any) => <Row f={f} len={len} items={[
  { img: "scan", label: "বই স্ক্যান করলেই পাঠ", at: 0.02 }, { img: "khata", label: "এআই খাতা চেক", at: 0.38 }, { img: "solve", label: "প্রশ্নের সমাধান", at: 0.66 }]} />;
const FEAT3 = ({ f, len }: any) => <Row f={f} len={len} items={[
  { img: "exam", label: "প্রশ্নব্যাংক", at: 0.02 }, { img: "app-tests", label: "মডেল টেস্ট ও লিডারবোর্ড", at: 0.22 }, { img: "app-guru", label: "২৪ ঘণ্টার এআই শিক্ষক", at: 0.58 }]} />;
const Badges = ({ V, o = 1 }: any) => <div style={{ display: "flex", gap: 18, justifyContent: "center", opacity: o }}>
  <img src={P("badges/google-play.png")} style={{ height: V ? 96 : 76 }} /><img src={P("badges/app-store.svg")} style={{ height: V ? 96 : 76 }} /></div>;
const APP = ({ f, len }: any) => { const V = useV(); return <Row f={f} len={len} head={<div style={{ display: "flex", flexDirection: V ? "column" : "row", alignItems: "center", justifyContent: "center", gap: V ? 18 : 34 }}><div>সবকিছু এক অ্যাপে</div><Badges V={V} o={ein(f, 20, 34)} /></div>} items={[
  { img: "app-home-guest", label: "Android", at: 0.02 }, { img: "app-academy", label: "iPhone", at: 0.45 }]} />; };

const URL = "aiuniversitybd.com/free-academy";
function STEPS({ f, len }: any) { // share → app → form → comment; orange = progress only
  const V = useV(), at = [0, 10, Math.round(len * 0.24), Math.round(len * 0.44)];
  const cur = at.reduce((a, x, i) => (f >= x ? i : a), 0), prog = ein(f, 0, len - 10);
  const chips = ["SSC", "HSC", "ক্লাস ৬–৮", "BCS"];
  const card = (i: number, title: any, extra?: any) => { const k = ein(f, at[i], at[i] + 12), on = i === cur, done = i < cur;
    return <div key={i} style={{ display: "flex", gap: 24, alignItems: "center", padding: V ? "22px 28px" : "20px 30px", borderRadius: 16, background: "#fff", border: `${on ? 2 : 1.5}px solid ${on ? INK : LINE}`,
      opacity: k, transform: `translateY(${(1 - k) * 24}px)` }}>
      <div style={{ ...T, flex: "none", width: V ? 72 : 64, height: V ? 72 : 64, borderRadius: 99, background: on || done ? INK : SURF, color: on || done ? "#fff" : INK, display: "flex", alignItems: "center", justifyContent: "center", fontSize: V ? 38 : 34, fontWeight: 700 }}>{done ? "✓" : "১২৩৪"[i]}</div>
      <div style={{ textAlign: "left" }}><div style={{ ...T, color: INK, fontSize: V ? 46 : 42, fontWeight: 700, lineHeight: 1.2 }}>{title}</div>{extra}</div></div>; };
  return (<AbsoluteFill style={{ background: "#fff", justifyContent: "center", alignItems: "center", padding: V ? "0 60px" : "0 360px" }}>
    <Big style={{ fontSize: V ? 70 : 62, marginBottom: 18, ...rise(f, 0) }}>ফ্রি পেতে ৪টি ধাপ</Big>
    <div style={{ width: "100%", height: 8, borderRadius: 99, background: SURF, overflow: "hidden", marginBottom: V ? 34 : 26 }}><div style={{ width: `${prog * 100}%`, height: "100%", background: SIG }} /></div>
    <div style={{ display: "flex", flexDirection: "column", gap: V ? 22 : 16, width: "100%" }}>
      {card(0, "ভিডিওটি শেয়ার করুন")}
      {card(1, "আমাদের অ্যাপ ডাউনলোড করুন")}
      {card(2, "ওয়েবসাইটে ফর্ম পূরণ করুন", <div style={{ ...T, fontSize: V ? 32 : 28, color: GREY, marginTop: 4 }}>{URL}</div>)}
      {card(3, "কমেন্টে লিখুন কোন কোর্স চান", <div style={{ display: "flex", gap: 10, marginTop: 12, flexWrap: "wrap" }}>{chips.map((c, i) => <div key={c} style={{ ...T, fontSize: V ? 30 : 26, fontWeight: 600, color: INK, padding: "6px 22px", borderRadius: 999, border: `1.5px solid ${LINE}`, background: SURF, opacity: ein(f, at[3] + 30 + i * 14, at[3] + 42 + i * 14) }}>{c}</div>)}</div>)}
    </div>
  </AbsoluteFill>);
}
function END4({ f }: any) { // end card: the URL box carries the one caret — that is where the viewer acts next
  const V = useV();
  return (<AbsoluteFill style={{ background: "#fff", alignItems: "center", justifyContent: "center", flexDirection: "column", textAlign: "center", padding: "0 50px" }}>
    <img src={P("lockup-bn.svg")} style={{ width: V ? 660 : 600, ...rise(f, 0) }} />
    <Big style={{ fontSize: V ? 112 : 100, marginTop: V ? 60 : 40, whiteSpace: "nowrap", ...rise(f, 6) }}>{V ? <>পুরো একাডেমি<br />এখন ফ্রি</> : "পুরো একাডেমি — ফ্রি"}</Big>
    <div style={{ ...T, color: GREY, fontSize: V ? 44 : 36, fontWeight: 500, marginTop: 14, ...rise(f, 12) }}>যাচাই করে আমরা ফ্রি অ্যাক্সেস দিয়ে দেব</div>
    <div style={{ ...rise(f, 18), display: "inline-flex", alignItems: "center", gap: 16, marginTop: V ? 60 : 40, ...T, color: INK, fontSize: V ? 44 : 44, fontWeight: 600, padding: V ? "24px 40px" : "20px 48px", borderRadius: 999, background: "#fff", border: `2px solid ${INK}` }}>
      {URL}<Caret f={f} /></div>
    <div style={{ ...rise(f, 28), marginTop: V ? 50 : 32 }}><Badges V={V} /></div>
    <div style={{ ...rise(f, 40), ...T, marginTop: V ? 44 : 28, fontSize: V ? 40 : 34, fontWeight: 600, color: INK }}>শেয়ার করুন, কমেন্টে কোর্সের নাম লিখুন</div>
  </AbsoluteFill>);
}
const LOCAL: Record<string, React.FC<any>> = { VAL, LOGO, PROG, FEAT1, FEAT2, FEAT3, APP, STEPS, END4 };

function Wrap({ s, V, W, H }: any) {
  const f = useCurrentFrame();
  if (s.k === "clip") {
    const o = ein(f, 0, 9);
    return <AbsoluteFill style={{ opacity: o }}><ClipScene s={s} f={f} V={V} W={W} H={H} /></AbsoluteFill>;
  }
  const C = LOCAL[s.scene] || SC[s.scene];
  const inK = 1 - ein(f, 0, XF), outK = interpolate(f, [s.len, s.len + XF], [0, 1], { ...clamp, easing: Easing.in(Easing.cubic) });
  const dx = inK * W * 0.22 - outK * W * 0.22, blur = (inK + outK) * 46, id = "m3" + s.id;
  return (
    <AbsoluteFill style={{ opacity: Math.min(1 - inK * 0.7, 1 - outK * 0.7), background: "#FFFFFF" }}><LightCtx.Provider value={true}>
      <svg width="0" height="0" style={{ position: "absolute" }}><filter id={id} x="-10%" y="0" width="120%" height="100%"><feGaussianBlur stdDeviation={`${blur} 0`} /></filter></svg>
      <AbsoluteFill style={{ transform: `translateX(${dx}px)`, filter: blur > 0.5 ? `url(#${id})` : undefined }}>
        <C f={f} len={s.len} noWait />
      </AbsoluteFill>
      {!["S10", "STEPS", "END4"].includes(s.scene) && <Sub f={f} len={s.len} text={s.cap} />}
      {!["S10", "END4", "LOGO", "VAL"].includes(s.scene) && <div style={{ position: "absolute", left: V ? 0 : 50, right: V ? 0 : undefined, textAlign: V ? "center" : "left", top: V ? 60 : 40, opacity: 0.85 }}><img src={P("logo-c.svg")} style={{ height: V ? 46 : 38 }} /></div>}
    </LightCtx.Provider></AbsoluteFill>
  );
}

export const Film5: React.FC = () => {
  const cfg = useVideoConfig(), W = cfg.width, H = cfg.height, V = H > W;
  const ready = useStage();
  const f = useCurrentFrame(), { durationInFrames } = cfg;
  const mv = (fr: number) => interpolate(fr, [0, 20, durationInFrames - 70, durationInFrames - 4], [0, 0.24, 0.24, 0], clamp);
  return (
    <AbsoluteFill style={{ background: "#03060c" }}>
      <Audio src={P("music5.mp3")} volume={mv} />
      {ready && SCENES5.map((s) => (
        <Sequence key={s.id} from={s.from} durationInFrames={s.len + XF} name={"v3-" + s.id}>
          <Wrap s={s} V={V} W={W} H={H} />
          <Sequence from={LEAD + (s.pre || 0)}><Audio src={P(`vo5/${s.id}.mp3`)} volume={1} /></Sequence>
          {(SFX[s.id] || []).map(([n, at, v], i) => <Sequence key={i} from={at}><Audio src={P(`${n}.mp3`)} volume={v} /></Sequence>)}
        </Sequence>
      ))}
      <div style={{ position: "absolute", inset: -40, backgroundImage: `url(${P("grain.png")})`, backgroundSize: "512px 512px", backgroundPosition: `${(f * 37) % 512}px ${(f * 53) % 512}px`, opacity: 0.08, mixBlendMode: "overlay", pointerEvents: "none" }} />
    </AbsoluteFill>
  );
};
