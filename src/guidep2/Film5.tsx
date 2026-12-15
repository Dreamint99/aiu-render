// v2 (Film5): emotional prologue + every feature. AI University "share → the whole academy free" promo (2026-12-15, Facebook campaign, owner's script) — same look as guides v3:
// Grok story clips + 3D phones/laptop with real site screens (work/guidep2/cap4.mjs, prices hidden). Voice: guidep4_make.py.
// End card: aiuniversitybd.com/free-academy + store badges. Never ask for an app review.
import React from "react";
import { AbsoluteFill, Audio, Sequence, OffthreadVideo, interpolate, useCurrentFrame, useVideoConfig, Easing } from "remotion";
import { SC, useStage, Sub, T, ein, clamp, lerp, P, GOLD, SKY, GREEN, NAVY, BLUE, XF, Phone3D, Laptop3D, Stage, cam3, Lbl, Book, COVERS, Burst, Chip, fit } from "./Film";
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

// ---------- scenes of the academy-free cut ----------
const useV = () => { const c = useVideoConfig(); return c.height > c.width; };
const Big = ({ children, style }: any) => <div style={{ ...T, fontWeight: 800, lineHeight: 1.15, textAlign: "center", textShadow: "0 6px 0 #0b2f7a, 0 18px 50px rgba(0,0,0,.65)", ...style }}>{children}</div>;
const orbit = (f: number, V: boolean, n = 10, r = 7, y = 0.4) => COVERS.slice(0, n).map((c, i) => { const a = f / 120 + (i * Math.PI * 2) / n;
  return <Book key={c} cover={c} pos={[Math.sin(a) * (V ? r * 0.55 : r), y + Math.sin(a * 2) * 0.4, Math.cos(a) * 2.6 - 6]} rot={[0, -Math.sin(a) * 0.7, 0]} scale={0.9} />; });

function VAL({ f, len }: any) { // the value line: more than ৳10,000 worth — for one share
  const V = useV(), cam = cam3([0, 0.3, V ? 13 : 10], [0, 0.2, -4], V ? 54 : 36, f, 0.03);
  const k = spring({ frame: f - 8, fps: FPS, config: { damping: 11 } }), st = spring({ frame: f - Math.round(len * 0.55), fps: FPS, config: { damping: 9, stiffness: 160 } });
  return (<>
    <Stage cam={cam} f={f} floor={false}>{orbit(f, V)}<Burst f={f} at={12} pos={[0, 0.4, 0]} c={GOLD} /></Stage>
    <AbsoluteFill style={{ background: "radial-gradient(ellipse at 50% 50%, rgba(1,14,40,.85) 0%, rgba(1,14,40,.35) 45%, transparent 75%)" }} />
    <AbsoluteFill style={{ alignItems: "center", justifyContent: "center", flexDirection: "column", padding: "0 50px" }}>
      <Big style={{ fontSize: V ? 58 : 54, fontWeight: 700, color: "#dbe6ff", opacity: ein(f, 2, 14) }}>পুরো একাডেমির মূল্য</Big>
      <Big style={{ fontSize: V ? 150 : 150, color: GOLD, transform: `scale(${0.6 + 0.4 * Math.min(1, k)})`, opacity: Math.min(1, k), margin: "6px 0" }}>১০,০০০+ টাকা</Big>
      <div style={{ marginTop: 18, opacity: Math.min(1, st), transform: `scale(${2 - Math.min(1, st)}) rotate(-4deg)`, ...T, fontSize: V ? 64 : 60, fontWeight: 800, color: NAVY, background: `linear-gradient(180deg,#ffd979,${GOLD})`, padding: "10px 46px", borderRadius: 22, boxShadow: `0 0 60px ${GOLD}aa, 0 10px 0 #b67a12` }}>একটি শেয়ারেই — ফ্রি</div>
    </AbsoluteFill></>);
}
function LOGO({ f, len }: any) { // "জি, আমরা AI University"
  const V = useV(), cam = cam3([Math.sin(f / 60) * 0.6, 0.4, V ? 12 : 9], [0, 0.2, -4], V ? 54 : 36, f, 0.02);
  const k = spring({ frame: f - 10, fps: FPS, config: { damping: 12 } });
  return (<>
    <Stage cam={cam} f={f}>{orbit(f + 200, V, 10, 6, 0.8)}<Burst f={f} at={16} pos={[0, 0.5, 0]} c={SKY} /></Stage>
    <AbsoluteFill style={{ background: "radial-gradient(ellipse at 50% 48%, rgba(1,14,40,.9) 0%, rgba(1,14,40,.4) 40%, transparent 70%)" }} />
    <AbsoluteFill style={{ alignItems: "center", justifyContent: "center", flexDirection: "column" }}>
      <Big style={{ fontSize: V ? 64 : 58, fontWeight: 700, color: "#dbe6ff", opacity: ein(f, 2, 12), marginBottom: 18 }}>জি, আমরা</Big>
      <img src={P("logo-dark.png")} style={{ height: V ? 150 : 140, transform: `scale(${0.7 + 0.3 * Math.min(1, k)})`, opacity: Math.min(1, k), filter: `drop-shadow(0 0 ${30 * Math.min(1, k)}px rgba(94,151,255,.6))` }} />
      <Big style={{ fontSize: V ? 52 : 46, fontWeight: 600, marginTop: 20, opacity: ein(f, 24, 38) }}>এআই ইউনিভার্সিটি অব বাংলাদেশ</Big>
    </AbsoluteFill></>);
}
function Row({ f, len, items, head }: any) { // phones with real pages, camera walks along with the voice
  const V = useV(), n = items.length, at = items.map((it: any) => Math.round(it.at * len));
  const act = at.reduce((a: number, x: number, i: number) => (f >= x ? i : a), 0);
  const gap = V ? 2.4 : (n > 3 ? 3.5 : 3.2), xs = items.map((_: any, i: number) => (i - (n - 1) / 2) * gap);
  let cx = xs[0]; for (let i = 1; i < n; i++) cx = lerp(cx, xs[i], ein(f, at[i] - 4, at[i] + 16));
  const cam = cam3([cx * (V ? 0.95 : 0.6), 0.45, V ? 8.6 : 9.2], [cx * (V ? 1 : 0.7), 0.1, 0], V ? 54 : 34, f, 0.025);
  return (<>
    <Stage cam={cam} f={f}>
      {items.map((it: any, i: number) => { const s = spring({ frame: f - 2 - i * 4, fps: FPS, config: { damping: 15 } });
        const foc = i === act ? ein(f, at[i], at[i] + 12) : 0;
        return it.laptop ? <Laptop3D key={i} rec={it.laptop} f={f} play={4} rate={fit(it.laptop, len)} pos={[xs[i] - (V ? 0 : 0.6), -1.2 + (1 - s) * -5, -0.6]} rot={[0, (cx - xs[i]) * 0.1 + 0.15, 0]} scale={V ? 0.62 : 0.78} />
          : <Phone3D key={i} img={`img/af-${it.img}.webp`} f={f} pos={[xs[i], -0.1 + (1 - s) * -5, -Math.abs(i - act) * 0.6]} rot={[-0.03, (cx - xs[i]) * 0.14, 0]} scale={(V ? 1.35 : 1.3) * (1 + foc * 0.06)} glow={foc * 0.9} gc={it.c} />; })}
    </Stage>
    {items.map((it: any, i: number) => <Lbl key={i} cam={cam} p={[xs[i], V ? 1.95 : 1.85, 0]} o={i <= act ? ein(f, at[i], at[i] + 10) * (i === act ? 1 : (V ? 0 : 0.55)) : 0} c={it.c}>{it.label}</Lbl>)}
    {head && <div style={{ position: "absolute", left: 0, right: 0, top: V ? 150 : 40, textAlign: "center" }}><Big style={{ fontSize: V ? 62 : 56, opacity: ein(f, 2, 14) }}>{head}</Big></div>}
  </>);
}
const PROG = ({ f, len }: any) => <Row f={f} len={len} head={<>আমাদের <span style={{ color: GOLD }}>একাডেমিতে</span></>} items={[
  { img: "ssc", label: "🎓 SSC", c: GREEN, at: 0.08 }, { img: "adm", label: "🏛 HSC ও ভর্তি প্রস্তুতি", c: SKY, at: 0.27 },
  { img: "boighor", label: "📚 ৬ষ্ঠ–৮ম শ্রেণি", c: "#f59e0b", at: 0.5 }, { img: "jobs", label: "💼 BCS ও সরকারি চাকরি", c: "#a78bfa", at: 0.7 }]} />;

const FEAT1 = ({ f, len }: any) => <Row f={f} len={len} items={[
  { laptop: "lesson", label: "▶ ভিডিও ক্লাস", c: GOLD, at: 0.02 }, { img: "guides", label: "📘 ফ্রি গাইড", c: SKY, at: 0.42 }, { img: "app-library", label: "📚 বইঘর — সব পাঠ্যবই", c: GREEN, at: 0.66 }]} />;
const FEAT2 = ({ f, len }: any) => <Row f={f} len={len} items={[
  { img: "scan", label: "📷 বই স্ক্যান → পাঠ", c: SKY, at: 0.02 }, { img: "khata", label: "✍️ খাতা চেক", c: GREEN, at: 0.38 }, { img: "solve", label: "🧠 প্রশ্নের সমাধান", c: "#f97316", at: 0.66 }]} />;
const FEAT3 = ({ f, len }: any) => <Row f={f} len={len} items={[
  { img: "exam", label: "🗂 প্রশ্নব্যাংক", c: "#f97316", at: 0.02 }, { img: "app-tests", label: "🏆 মডেল টেস্ট ও লিডারবোর্ড", c: GOLD, at: 0.22 }, { img: "app-guru", label: "🤖 ২৪ ঘণ্টার এআই শিক্ষক", c: SKY, at: 0.58 }]} />;
const APP = ({ f, len }: any) => { const V = useV(); return <Row f={f} len={len} head={<div style={{ display: "flex", flexDirection: V ? "column" : "row", alignItems: "center", justifyContent: "center", gap: V ? 14 : 34 }}><div>সবকিছু <span style={{ color: GOLD }}>এক অ্যাপে</span></div><Badges V={V} o={ein(f, 20, 34)} /></div>} items={[
  { img: "app-home-guest", label: "🤖 Android", c: GREEN, at: 0.02 }, { img: "app-academy", label: " iPhone", c: SKY, at: 0.45 }]} />; };
const URL = "aiuniversitybd.com/free-academy";
const Badges = ({ V, o = 1 }: any) => <div style={{ display: "flex", gap: 18, justifyContent: "center", opacity: o }}>
  <img src={P("badges/google-play.png")} style={{ height: V ? 104 : 76 }} /><img src={P("badges/app-store.svg")} style={{ height: V ? 104 : 76 }} /></div>;
function STEPS({ f, len }: any) { // share → app → form → comment
  const V = useV(), cam = cam3([0, 0.3, 12], [0, 0, -4], V ? 54 : 36, f, 0.02);
  const at = [0, 10, Math.round(len * 0.24), Math.round(len * 0.44)];
  const step = (i: number) => spring({ frame: f - at[i], fps: FPS, config: { damping: 14 } });
  const card = (i: number, icon: string, title: any, extra?: any) => { const k = Math.min(1, step(i)), on = i === [...at].reverse().findIndex((x) => f >= x) * -1 + 3;
    return <div key={i} style={{ display: "flex", gap: 22, alignItems: "center", padding: V ? "20px 26px" : "18px 28px", borderRadius: 26, background: on ? "rgba(0,80,237,.32)" : "rgba(1,14,40,.72)", border: `2px solid ${on ? SKY : "rgba(120,160,255,.25)"}`,
      opacity: k, transform: `translateX(${(1 - k) * -60}px) scale(${on ? 1.03 : 1})`, boxShadow: on ? `0 0 40px rgba(94,151,255,.45)` : "none" }}>
      <div style={{ ...T, flex: "none", width: V ? 74 : 66, height: V ? 74 : 66, borderRadius: 99, background: on ? GOLD : "rgba(255,255,255,.12)", color: on ? NAVY : "#fff", display: "flex", alignItems: "center", justifyContent: "center", fontSize: V ? 40 : 36, fontWeight: 800 }}>{icon}</div>
      <div style={{ textAlign: "left" }}><div style={{ ...T, fontSize: V ? 46 : 42, fontWeight: 800, lineHeight: 1.2 }}>{title}</div>{extra}</div></div>; };
  const chips = ["SSC", "HSC", "ক্লাস ৬–৮", "BCS"];
  return (<>
    <Stage cam={cam} f={f} floor={false}>{orbit(f + 400, V, 8, 7, 1.6)}</Stage>
    <AbsoluteFill style={{ background: "rgba(1,10,30,.55)" }} />
    <AbsoluteFill style={{ justifyContent: "center", alignItems: "center", padding: V ? "0 54px" : "0 330px" }}>
      <Big style={{ fontSize: V ? 66 : 58, marginBottom: 30, opacity: ein(f, 0, 10) }}>ফ্রি পেতে <span style={{ color: GOLD }}>৪টি ধাপ</span></Big>
      <div style={{ display: "flex", flexDirection: "column", gap: V ? 24 : 18, width: "100%" }}>
        {card(0, "১", <>ভিডিওটি <span style={{ color: GOLD }}>শেয়ার</span> করুন</>)}
        {card(1, "২", <>আমাদের <span style={{ color: GOLD }}>অ্যাপ</span> ডাউনলোড করুন</>)}
        {card(2, "৩", <>ওয়েবসাইটে <span style={{ color: GOLD }}>ফর্ম</span> পূরণ করুন</>, <div style={{ ...T, fontSize: V ? 32 : 28, color: "#a9c4ff", marginTop: 4 }}>{URL}</div>)}
        {card(3, "৪", <><span style={{ color: GOLD }}>কমেন্টে</span> লিখুন কোন কোর্স চান</>, <div style={{ display: "flex", gap: 10, marginTop: 10, flexWrap: "wrap" }}>{chips.map((c, i) => <div key={c} style={{ opacity: ein(f, at[3] + 30 + i * 14, at[3] + 42 + i * 14) }}><Chip c={[GREEN, SKY, "#f59e0b", "#a78bfa"][i]}>{c}</Chip></div>)}</div>)}
      </div>
    </AbsoluteFill></>);
}
function END4({ f, len }: any) {
  const V = useV(), cam = cam3([Math.sin(f / 90) * 0.8, 0.6, V ? 15 : 12], [0, -0.6, 0], V ? 52 : 34, f, 0.015);
  const pop = spring({ frame: f - 4, fps: FPS, config: { damping: 12 } });
  const card = (o: number) => ({ opacity: o, transform: `translateY(${(1 - o) * 30}px)` });
  return (<>
    <Stage cam={cam} f={f}>{orbit(f, V, 10, 7, 2.6)}<Phone3D img="img/af-ssc.webp" f={f} pos={V ? [2.3, -4.8, 0] : [5.2, -1.8, 0]} rot={[-0.03, -0.4, 0]} scale={V ? 1.1 : 1.15} gc={GREEN} />
      <Phone3D img="img/af-scan.webp" f={f} pos={V ? [-2.3, -4.8, 0] : [-5.2, -1.8, 0]} rot={[-0.03, 0.4, 0]} scale={V ? 1.1 : 1.15} gc={SKY} /></Stage>
    <AbsoluteFill style={{ background: "radial-gradient(ellipse at 50% 40%, rgba(1,14,40,.92) 0%, rgba(1,14,40,.6) 42%, transparent 72%)" }} />
    <div style={{ position: "absolute", left: 0, right: 0, top: V ? 330 : 70, textAlign: "center", padding: "0 40px", transform: `scale(${0.85 + 0.15 * Math.min(1, pop)})`, opacity: Math.min(1, pop) }}>
      <img src={P("logo-dark.png")} style={{ height: V ? 84 : 64 }} />
      <Big style={{ fontSize: V ? 104 : 84, marginTop: 14 }}>পুরো একাডেমি — <span style={{ color: GOLD }}>ফ্রি</span></Big>
      <div style={{ ...T, ...card(ein(f, 10, 24)), fontSize: V ? 46 : 36, fontWeight: 500, color: "#dbe6ff", marginTop: 12 }}>যাচাই করে আমরা ফ্রি অ্যাক্সেস দিয়ে দেব</div>
      <div style={{ ...card(ein(f, 18, 32)), display: "inline-block", marginTop: V ? 40 : 28, ...T, fontSize: V ? 46 : 44, fontWeight: 800, padding: V ? "20px 34px" : "16px 40px", borderRadius: 999, background: BLUE, boxShadow: `0 0 50px ${BLUE}, 0 0 0 3px #8db4ff inset` }}>🌐 {URL}</div>
      <div style={{ ...card(ein(f, 28, 42)), marginTop: V ? 40 : 26 }}><Badges V={V} /></div>
      <div style={{ ...card(ein(f, 40, 54)), ...T, marginTop: V ? 36 : 24, fontSize: V ? 46 : 34, fontWeight: 700, color: GOLD }}>↗ শেয়ার করুন · ✍️ কমেন্টে কোর্সের নাম লিখুন</div>
    </div></>);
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
    <AbsoluteFill style={{ opacity: Math.min(1 - inK * 0.7, 1 - outK * 0.7), background: `radial-gradient(ellipse at 50% 35%, #0a2a6e 0%, #031437 45%, #010a1e 100%)` }}>
      <svg width="0" height="0" style={{ position: "absolute" }}><filter id={id} x="-10%" y="0" width="120%" height="100%"><feGaussianBlur stdDeviation={`${blur} 0`} /></filter></svg>
      <AbsoluteFill style={{ transform: `translateX(${dx}px)`, filter: blur > 0.5 ? `url(#${id})` : undefined }}>
        <C f={f} len={s.len} noWait />
      </AbsoluteFill>
      {!["S10", "STEPS", "END4"].includes(s.scene) && <Sub f={f} len={s.len} text={s.cap} />}
      {!["S10", "END4", "LOGO"].includes(s.scene) && <div style={{ position: "absolute", left: V ? 0 : 50, right: V ? 0 : undefined, textAlign: V ? "center" : "left", top: V ? 60 : 40, opacity: 0.85 }}><img src={P("logo-dark.png")} style={{ height: V ? 48 : 40 }} /></div>}
    </AbsoluteFill>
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
