// Soulmate (matrimony app) cinematic TVC "এবার নিজের পছন্দে".
// Shot list: soulmate/marketing/tvc/GROK_TVC_PROMPTS.md. Grok live-action shots in public/soulmatetvc/grok.
// Real app screens in the Play listing renders (public/soulmatetvc/ui) float beside the phone as cards; no UI is invented.
// VO: ElevenLabs eleven_v3 (narrator + characters, nobody lip-syncs). Music: music_v1. SFX: sound-generation.
// Outputs: SM-TVC-Full (16:9, ~138 s), SM-TVC-60 (16:9), SM-TVC-Reel (9:16, the 60 s cut). No prices, no numbers.
import React from "react";
import { AbsoluteFill, Audio, Img, OffthreadVideo, Sequence, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig, Easing, continueRender, delayRender } from "remotion";
import VOD from "./vodur.json";
import SUBS from "./subs.json";

export const FPS = 30;
const A = (p: string) => staticFile("soulmatetvc/" + p);
const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const ease = Easing.bezier(0.16, 1, 0.3, 1);
const ent = (f: number, d: number, len = 18) => interpolate(f, [d, d + len], [0, 1], { ...clamp, easing: ease });
const BN = "Anek", EN = "Montserrat";
const YEL = "#FFC629", INK = "#111111";
const vod = VOD as Record<string, number>;
const subs = SUBS as Record<string, string>;

type Ui = { img: string; img2?: string; swap?: number; at: number; side: "L" | "R" | "C"; label: string; doc?: boolean };
type Shot = { id: string; rx?: number; len: number; from?: number; vo?: [string, number][]; sfx?: [string, number, number][]; ui?: Ui; zoom?: number; top?: boolean; tin?: "black" | "fade" | "flash"; x?: number };

const UI = {
  pdf: { img: "pdf", side: "R", label: "নিজের বায়োডাটা — PDF আর QR কোডসহ", doc: true },
  home: { img: "home", side: "L", label: "প্রতিদিন অল্প কয়েকটা ম্যাচ, একই ধর্মের" },
  report: { img: "report", side: "C", label: "দুটো বায়োডাটা পাশাপাশি তুলনা" },
  yes: { img: "interests", img2: "blurred", swap: 2.4, side: "R", label: "পছন্দ হলে হ্যাঁ — ছবি থাকুক ঝাপসা" },
  chat: { img: "chat", side: "L", label: "দুজনেই হ্যাঁ বললে, তবেই চ্যাট" },
} as const;

export const CUTS: Record<string, Shot[]> = {
  full: [
    { id: "s01", len: 7, vo: [["n01", 1.6]], sfx: [["birds", 0, 0.35]], tin: "black" },
    { id: "s02", len: 5.5, vo: [["g02", 0.6]], sfx: [["fan", 0, 0.3]] },
    { id: "s03", rx: 48, len: 5.5, vo: [["m03", 0.5]], sfx: [["fan", 0, 0.2]] },
    { id: "s04", len: 5, vo: [["n04", 0.8]] },
    { id: "s05", rx: 62, len: 8, vo: [["u05", 0.5]], sfx: [["rain", 0, 0.45]] },
    { id: "s06", rx: 30, len: 7, vo: [["u06", 0.4], ["m06", 3.9]], ui: { ...UI.pdf, at: 1.2 } },
    { id: "s07", rx: 55, len: 7, vo: [["n07", 0.3]], ui: { ...UI.home, at: 0.5 }, sfx: [["ping", 0.4, 0.5]] },
    { id: "s08", len: 6, vo: [["b08", 0.8]], ui: { ...UI.report, at: 0.6 }, sfx: [["garden", 0, 0.2]] },
    { id: "s09", len: 6, vo: [["n09", 0.6]], sfx: [["london", 0, 0.4]] },
    { id: "s10", len: 5.5, vo: [["n10", 0.6]], sfx: [["whoosh", 0.2, 0.3]] },
    { id: "s11", rx: 52, len: 7, vo: [["n11", 0.5]], ui: { ...UI.yes, at: 0.5 }, sfx: [["tap", 2.3, 0.5]] },
    { id: "s12", rx: 72, len: 6, vo: [["n12", 0.8]], ui: { ...UI.chat, at: 0.4 }, sfx: [["london", 0, 0.3], ["ping", 0.3, 0.5]] },
    { id: "s13", len: 6, vo: [["b13", 0.6]], sfx: [["cups", 0.2, 0.4]] },
    { id: "s14", len: 5, vo: [["a14", 0.5]], sfx: [["rain", 0, 0.2]] },
    { id: "s15", len: 5, vo: [["n15", 0.8]], sfx: [["airport", 0, 0.35]] },
    { id: "s16", rx: 45, len: 6.5, vo: [["r16", 1.2]], sfx: [["garden", 0, 0.35]] },
    { id: "s17", len: 6, vo: [["u17", 0.9]], sfx: [["cups", 0, 0.3], ["garden", 0, 0.2]] },
    { id: "s18", len: 7, sfx: [["crowd", 0, 0.45]] },
    { id: "s19", rx: 32, len: 6.5, vo: [["m19", 2.6]], sfx: [["crowd", 0, 0.25]] },
    { id: "s20", len: 3, zoom: 1.32, top: true, sfx: [["crowd", 0, 0.3], ["shutter", 2.7, 0.7]] },
    { id: "s21", len: 8, vo: [["n21", 3.4]], sfx: [["rain", 0, 0.35]], tin: "flash" },
    { id: "s22", len: 10, vo: [["n22", 3.2]] },
  ],
  "60": [
    { id: "s01", len: 4.5, vo: [["n01", 0.3]], sfx: [["birds", 0, 0.35]], tin: "black" },
    { id: "s03", rx: 48, len: 4.6, vo: [["m03", 0.2]], sfx: [["fan", 0, 0.2]] },
    { id: "s05", rx: 62, len: 7.6, vo: [["u05", 0.2]], sfx: [["rain", 0, 0.45]] },
    { id: "s06", rx: 30, len: 6.8, vo: [["u06", 0.3], ["m06", 3.7]], ui: { ...UI.pdf, at: 1.0 } },
    { id: "s07", rx: 55, len: 7, vo: [["n07", 0.3]], ui: { ...UI.home, at: 0.4 }, sfx: [["ping", 0.3, 0.5]] },
    { id: "s11", rx: 52, len: 5, vo: [["n11", 0.4]], ui: { ...UI.yes, at: 0.3, swap: 2.2 }, sfx: [["tap", 2.1, 0.5]] },
    { id: "s12", rx: 72, len: 4, vo: [["n12", 0.5]], ui: { ...UI.chat, at: 0.2 }, sfx: [["ping", 0.2, 0.5]] },
    { id: "s13", len: 3.6, vo: [["b13", 0.4]], sfx: [["cups", 0, 0.4]] },
    { id: "s16", rx: 45, len: 5, vo: [["r16", 0.8]], sfx: [["garden", 0, 0.35]] },
    { id: "s19", rx: 32, len: 4.8, vo: [["m19", 2.0]], sfx: [["crowd", 0, 0.35]] },
    { id: "s22", len: 7.4, vo: [["n22", 1.0]] },
  ],
};
const XOVER = 10; // cross-dissolve frames
const timeline = (cut: string) => {
  let t = 0;
  return CUTS[cut].map((s, i) => {
    const frames = Math.round(s.len * FPS);
    const start = t; t += frames;
    return { ...s, start, frames, i };
  });
};
export const totalFrames = (cut: string) => timeline(cut).reduce((a, s) => a + s.frames, 0);

// ---------- fonts ----------
const FONTS: [string, string][] = [["Anek", "fonts/AnekBangla.ttf"], ["Montserrat", "fonts/Montserrat.ttf"]];
const useFonts = () => {
  const [h] = React.useState(() => delayRender("fonts"));
  React.useEffect(() => {
    Promise.all(FONTS.map(([n, u]) => new FontFace(n, `url(${staticFile(u)})`, { weight: "100 900" }).load().then((f) => { document.fonts.add(f); }).catch(() => {}))).then(() => continueRender(h));
  }, [h]);
};
const useV = () => { const { width: W, height: H } = useVideoConfig(); return { v: H > W, W, H }; };

// ---------- floating app card ----------
const PhoneCard: React.FC<{ ui: Ui; f: number; L: number }> = ({ ui, f, L }) => {
  const { v, W, H } = useV();
  const d = Math.round(ui.at * FPS);
  const p = spring({ frame: f - d, fps: FPS, config: { damping: 15, stiffness: 110 } });
  const out = interpolate(f, [L - 12, L], [1, 0], clamp);
  const sw = ui.img2 ? ent(f, Math.round((ui.swap ?? 2.4) * FPS), 12) : 0;
  const ph = v ? 640 : 680, pw = ui.doc ? ph * (952 / 1348) : ph / 2.164;
  const x = v ? (W - pw) / 2 : ui.side === "L" ? 150 : ui.side === "R" ? W - pw - 150 : (W - pw) / 2;
  const y = v ? 860 : (H - ph) / 2 - 60;
  const tilt = (ui.side === "L" ? 1 : -1) * 6 * (1 - p);
  const scr = (src: string, o = 1) => <Img src={A(`ui/${src}.png`)} style={{ position: "absolute", inset: 0, width: "100%", height: "100%", objectFit: "cover", opacity: o }} />;
  return (
    <div style={{ position: "absolute", left: x, top: y, width: pw, opacity: Math.min(1, p * 1.6) * out, transform: `translateY(${(1 - p) * 60}px) perspective(1400px) rotateY(${tilt}deg) scale(${0.92 + 0.08 * p})`, transformOrigin: "50% 60%" }}>
      <div style={{ position: "absolute", inset: -60, background: "radial-gradient(closest-side, rgba(255,198,41,.35), transparent)", filter: "blur(10px)" }} />
      <div style={{ position: "relative", width: pw, height: ph, borderRadius: ui.doc ? 14 : 54, background: ui.doc ? "#fff" : "#0C0C0E", padding: ui.doc ? 0 : 12, boxShadow: "0 40px 80px rgba(0,0,0,.55), 0 0 0 1.5px rgba(255,255,255,.12)" }}>
        <div style={{ position: "relative", width: "100%", height: "100%", borderRadius: ui.doc ? 14 : 44, overflow: "hidden", background: "#fff" }}>
          {scr(ui.img, 1 - sw)}{ui.img2 ? scr(ui.img2, sw) : null}
        </div>
      </div>
      <div style={{ marginTop: 22, display: "flex", justifyContent: "center", opacity: ent(f, d + 10, 14) }}>
        <div style={{ background: YEL, color: INK, fontFamily: BN, fontWeight: 700, fontSize: v ? 34 : 28, padding: v ? "12px 26px" : "10px 22px", borderRadius: 40, whiteSpace: "nowrap", boxShadow: "0 10px 30px rgba(0,0,0,.35)" }}>{ui.label}</div>
      </div>
    </div>
  );
};

// ---------- subtitles ----------
const Sub: React.FC<{ k: string; f: number; at: number; len: number }> = ({ k, f, at, len }) => {
  const { v } = useV();
  const o = interpolate(f, [at, at + 6, at + len, at + len + 8], [0, 1, 1, 0], clamp);
  if (o <= 0) return null;
  return (
    <div style={{ position: "absolute", left: v ? 70 : 160, right: v ? 70 : 160, bottom: v ? 150 : 30, display: "flex", justifyContent: "center", opacity: o }}>
      <div style={{ fontFamily: BN, fontWeight: 600, fontSize: v ? 48 : 42, lineHeight: 1.3, color: "#fff", textAlign: "center", textShadow: "0 2px 6px rgba(0,0,0,.85), 0 0 24px rgba(0,0,0,.6)" }}>{subs[k]}</div>
    </div>
  );
};

// ---------- end card over the rings ----------
const EndCard: React.FC<{ f: number; d: number }> = ({ f, d }) => {
  const { v } = useV();
  const p1 = ent(f, d, 24), p2 = ent(f, d + 30, 20), p3 = ent(f, d + 64, 18);
  return (
    <AbsoluteFill style={{ alignItems: "center", paddingTop: v ? 430 : 120 }}>
      <AbsoluteFill style={{ background: `linear-gradient(180deg, rgba(255,198,41,${0.78 * p1}) 0%, rgba(255,198,41,${0.5 * p1}) 48%, transparent 72%)` }} />
      <Img src={A("brand/soulmate-logo-black-1024.png")} style={{ position: "relative", width: v ? 640 : 600, opacity: p1, transform: `scale(${0.94 + 0.06 * p1})`, filter: `blur(${(1 - p1) * 8}px)` }} />
      <div style={{ position: "relative", marginTop: v ? 50 : 34, textAlign: "center", fontFamily: BN, color: INK, opacity: p2, transform: `translateY(${(1 - p2) * 18}px)` }}>
        <div style={{ fontWeight: 600, fontSize: v ? 62 : 52, lineHeight: 1.3 }}>বিয়ে করুন দালাল ছাড়া।</div>
        <div style={{ fontWeight: 800, fontSize: v ? 84 : 72, lineHeight: 1.3 }}>এবার নিজের পছন্দে।</div>
      </div>
      <div style={{ position: "relative", marginTop: v ? 50 : 30, opacity: p3 }}>
        <Img src={A("brand/google-play.png")} style={{ height: v ? 104 : 86, width: "auto" }} />
      </div>
    </AbsoluteFill>
  );
};

// ---------- one shot ----------
const ShotView: React.FC<{ s: ReturnType<typeof timeline>[number]; last: boolean }> = ({ s, last }) => {
  const f = useCurrentFrame();
  const { v } = useV();
  const L = s.frames;
  const src = 7.04; // Grok clips are 7–8 s
  const avail = (s.id === "s10" || s.id === "s11" || s.id === "s16" || s.id === "s18" || s.id === "s21" ? 8.04 : s.id === "s07" ? 6.04 : src) - (s.from ?? 0);
  const rate = Math.max(0.68, Math.min(1, avail / s.len));
  const fadeIn = s.tin === "black" ? interpolate(f, [0, 24], [0, 1], clamp) : s.i === 0 ? 1 : interpolate(f, [0, XOVER], [0, 1], clamp);
  const flash = s.tin === "flash" ? interpolate(f, [0, 12], [1, 0], clamp) : 0;
  const push = 1.04 + 0.04 * (f / L) + (s.zoom ? s.zoom - 1 : 0);
  const fadeOut = last ? interpolate(f, [L - 20, L], [1, 0], clamp) : 1;
  return (
    <AbsoluteFill style={{ opacity: fadeIn * fadeOut }}>
      <AbsoluteFill style={{ overflow: "hidden", background: "#000" }}>
        <OffthreadVideo src={A(`grok/${s.id}.mp4`)} muted playbackRate={rate} startFrom={Math.round((s.from ?? 0) * FPS)}
          style={{ width: "100%", height: "100%", objectFit: "cover", objectPosition: `${v ? s.rx ?? 50 : s.x ?? 50}% ${s.top ? "0%" : "50%"}`, transform: `scale(${push})`, transformOrigin: s.top ? "50% 0%" : "50% 50%", filter: "contrast(1.05) saturate(1.06)" }} />
      </AbsoluteFill>
      {/* grade + vignette */}
      <AbsoluteFill style={{ background: "radial-gradient(ellipse at 50% 45%, transparent 55%, rgba(0,0,0,.42) 100%)" }} />
      <AbsoluteFill style={{ background: "linear-gradient(180deg, rgba(255,170,80,.05), rgba(10,40,60,.06))", mixBlendMode: "soft-light" }} />
      {s.ui ? <AbsoluteFill style={{ background: "rgba(0,0,0,.22)", opacity: ent(f, Math.round(s.ui.at * FPS), 12) }} /> : null}
      {s.ui ? <PhoneCard ui={s.ui} f={f} L={L} /> : null}
      {s.id === "s22" ? <EndCard f={f} d={Math.round(2.2 * FPS)} /> : null}
      {flash > 0 ? <AbsoluteFill style={{ background: "#fff", opacity: flash }} /> : null}
    </AbsoluteFill>
  );
};

const Grain: React.FC = () => {
  const f = useCurrentFrame();
  return <AbsoluteFill style={{ backgroundImage: `url(${A("grain.png")})`, backgroundPosition: `${(f * 37) % 200}px ${(f * 53) % 200}px`, opacity: 0.06, mixBlendMode: "overlay", pointerEvents: "none" }} />;
};

export const Tvc: React.FC<{ cut: string }> = ({ cut }) => {
  useFonts();
  const f = useCurrentFrame();
  const { v } = useV();
  const tl = timeline(cut);
  const T = totalFrames(cut);
  const vos = tl.flatMap((s) => (s.vo ?? []).map(([k, at]) => ({ k, at: s.start + Math.round(at * FPS), len: Math.round((vod[k] ?? 2) * FPS) })));
  const vol = (fr: number) => {
    const under = vos.some((x) => fr >= x.at - 8 && fr <= x.at + x.len + 6);
    return (under ? 0.32 : 0.62) * interpolate(fr, [T - 45, T], [1, 0], clamp);
  };
  const bar = v ? 0 : 100; // 2.2:1 letterbox
  return (
    <AbsoluteFill style={{ background: "#000" }}>
      {tl.map((s, i) => (
        <Sequence key={s.id + i} from={s.start} durationInFrames={s.frames + (i < tl.length - 1 ? XOVER : 0)}>
          <ShotView s={s} last={i === tl.length - 1} />
        </Sequence>
      ))}
      {bar ? <><div style={{ position: "absolute", left: 0, right: 0, top: 0, height: bar, background: "#000" }} /><div style={{ position: "absolute", left: 0, right: 0, bottom: 0, height: bar, background: "#000" }} /></> : null}
      <Grain />
      {vos.filter((x) => x.k !== "n22").map((x) => <Sub key={x.k + x.at} k={x.k} f={f} at={x.at} len={x.len} />)}
      <Audio src={A(`music/${cut === "full" ? "full" : "short"}.mp3`)} volume={vol} />
      {vos.map((x) => <Sequence key={"v" + x.k + x.at} from={x.at} durationInFrames={x.len + 12}><Audio src={A(`vo/${x.k}.mp3`)} /></Sequence>)}
      {tl.flatMap((s) => (s.sfx ?? []).map(([n, at, g], j) => (
        <Sequence key={"x" + s.id + j} from={s.start + Math.round(at * FPS)} durationInFrames={s.frames + XOVER}>
          <Audio src={A(`sfx/${n}.mp3`)} volume={(fr) => g * interpolate(fr, [0, 8, s.frames - 4, s.frames + XOVER], [0, 1, 1, 0], clamp)} />
        </Sequence>
      )))}
    </AbsoluteFill>
  );
};
