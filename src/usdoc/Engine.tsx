// usdoc — English documentary engine (house style: src/usdoc/style.md).
// The timeline (absolute frames for every shot, VO, music, sfx) is computed by scripts/usdoc_make.py and arrives as props.
import React from "react";
import { AbsoluteFill, Audio, Easing, Img, OffthreadVideo, Sequence, continueRender, delayRender, interpolate, staticFile, useCurrentFrame } from "remotion";
import { MapShot } from "./MapShot";
import { Compound3D } from "./Compound3D";
import { Jet3D } from "./Jet3D";

export const FPS = 30, W = 1920, H = 1080;
export const AMBER = "#E8B04B", RED = "#D9463B", INK = "#07090b", PAPER = "#efe9dc";
export const SERIF = "SourceSerif", SANS = "InterV", MONO = "PlexMono";

export type Shot = {
  k: string; from: number; dur: number; ovl?: number; fin?: number; fout?: number;
  src?: string; w?: number; h?: number; kb?: [number, number, number][]; fit?: "cover" | "print" | "contain"; grade?: string;
  ss?: number; rate?: number; label?: string; credit?: string; lt?: [string, string]; stamp?: string; loc?: string; cap?: string;
  [key: string]: any;
};
export type Film = {
  id: string; total: number; shots: Shot[];
  vo: { src: string; from: number }[]; sync: { src: string; from: number; vol?: number }[];
  music: { src: string; from: number; dur: number; vol: number; fin?: number; fout?: number }[];
  sfx: { src: string; from: number; vol?: number }[]; duck: [number, number][];
};

export const A = (id: string, p: string) => staticFile(`usdoc/${id}/${p}`);
const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
export const io = Easing.bezier(0.42, 0, 0.58, 1);
export const eo = Easing.bezier(0.16, 1, 0.3, 1);
export const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
export const ramp = (f: number, a: number, b: number, e = eo) => interpolate(f, [a, b], [0, 1], { ...clamp, easing: e });

// ---------------- fonts gate ----------------
const FONTS: [string, string, any?][] = [
  [SERIF, "usdoc/_fonts/SourceSerif4.ttf", { weight: "200 900" }], [SERIF, "usdoc/_fonts/SourceSerif4-Italic.ttf", { weight: "200 900", style: "italic" }],
  [SANS, "usdoc/_fonts/Inter.ttf", { weight: "100 900" }], [MONO, "usdoc/_fonts/IBMPlexMono-Regular.ttf", { weight: "400" }], [MONO, "usdoc/_fonts/IBMPlexMono-Medium.ttf", { weight: "500" }]];
let fontsAsked = false;
function loadFonts() {
  if (fontsAsked || typeof document === "undefined") return; fontsAsked = true;
  const h = delayRender("usdoc fonts", { timeoutInMilliseconds: 60000 });
  Promise.all(FONTS.map(([n, u, d]) => new FontFace(n, `url(${staticFile(u)})`, d).load().then((ff) => document.fonts.add(ff)).catch(() => {}))).then(() => continueRender(h));
}

// ---------------- camera-move helpers ----------------
/** kb keyframes [zoom, cx, cy] (cx,cy = image point at screen centre, 0..1) → interpolated at t (0..1, eased in-out) */
export function kbAt(kb: [number, number, number][] | undefined, t: number): [number, number, number] {
  const k = kb && kb.length ? kb : [[1.04, 0.5, 0.5], [1.12, 0.5, 0.5]] as [number, number, number][];
  if (k.length === 1) return k[0];
  const seg = Math.min(k.length - 2, Math.floor(t * (k.length - 1))), lt = io(Math.min(1, t * (k.length - 1) - seg));
  return [lerp(k[seg][0], k[seg + 1][0], lt), lerp(k[seg][1], k[seg + 1][1], lt), lerp(k[seg][2], k[seg + 1][2], lt)];
}
/** place an image of natural size iw×ih to cover a box bw×bh at zoom z with point (cx,cy) centred (clamped so it always covers) */
export function coverPlace(iw: number, ih: number, bw: number, bh: number, z: number, cx: number, cy: number) {
  const s = Math.max(bw / iw, bh / ih) * z, dw = iw * s, dh = ih * s;
  let x = bw / 2 - cx * dw, y = bh / 2 - cy * dh;
  x = Math.min(0, Math.max(bw - dw, x)); y = Math.min(0, Math.max(bh - dh, y));
  return { x, y, w: dw, h: dh };
}
const GRADES: Record<string, string> = {
  archive: "contrast(1.06) saturate(0.82) sepia(0.10) brightness(0.96)",
  cool: "contrast(1.08) saturate(0.75) hue-rotate(-6deg) brightness(0.92)",
  bw: "grayscale(1) contrast(1.12) brightness(0.95)",
  night: "contrast(1.1) saturate(0.6) brightness(0.8)",
  none: "none",
};

// ---------------- shots ----------------
const Photo: React.FC<{ id: string; s: Shot; f: number }> = ({ id, s, f }) => {
  const len = s.dur + (s.ovl || 0), t = Math.min(1, Math.max(0, f / len));
  const [z, cx, cy] = kbAt(s.kb, t);
  const filter = GRADES[s.grade || "archive"] || s.grade;
  if (s.fit === "print" || s.fit === "contain") {
    // a print on a dark desk: blurred copy behind, sharp print with border and soft shadow, slow push
    const maxW = s.fit === "print" ? 1320 : 1800, maxH = s.fit === "print" ? 820 : 980;
    const sc = Math.min(maxW / s.w!, maxH / s.h!) * z;
    const pw = s.w! * sc, ph = s.h! * sc, rot = s.fit === "print" ? (s.rot ?? -1.2) * (1 - 0.3 * t) : 0;
    const dx = (0.5 - cx) * pw * 0.6, dy = (0.5 - cy) * ph * 0.6;
    return (
      <AbsoluteFill style={{ background: "#0d0f11", overflow: "hidden" }}>
        <Img src={A(id, s.src!)} style={{ position: "absolute", inset: -80, width: W + 160, height: H + 160, objectFit: "cover", filter: `blur(40px) brightness(0.32) saturate(0.6)` }} />
        <div style={{ position: "absolute", left: W / 2 - pw / 2 + dx, top: H / 2 - ph / 2 + dy, width: pw, height: ph, transform: `rotate(${rot}deg)`,
          boxShadow: "0 30px 80px rgba(0,0,0,0.65), 0 6px 18px rgba(0,0,0,0.5)", background: s.fit === "print" ? "#f2efe8" : "transparent", padding: s.fit === "print" ? 16 : 0, boxSizing: "content-box" }}>
          <Img src={A(id, s.src!)} style={{ width: pw, height: ph, display: "block", filter }} />
        </div>
      </AbsoluteFill>
    );
  }
  const p = coverPlace(s.w!, s.h!, W, H, z, cx, cy);
  return (
    <AbsoluteFill style={{ background: "#000", overflow: "hidden" }}>
      <Img src={A(id, s.src!)} style={{ position: "absolute", left: p.x, top: p.y, width: p.w, height: p.h, filter }} />
    </AbsoluteFill>
  );
};

const Clip: React.FC<{ id: string; s: Shot; f: number }> = ({ id, s, f }) => {
  const len = s.dur + (s.ovl || 0), t = Math.min(1, Math.max(0, f / len));
  const [z, cx, cy] = kbAt(s.kb || [[1.0, 0.5, 0.5], [1.05, 0.5, 0.5]], t);
  const iw = s.w || 1920, ih = s.h || 1080, p = coverPlace(iw, ih, W, H, z, cx, cy);
  const filter = GRADES[s.grade || "archive"] || s.grade;
  return (
    <AbsoluteFill style={{ background: "#000", overflow: "hidden" }}>
      <OffthreadVideo src={A(id, s.src!)} muted startFrom={Math.round((s.ss || 0) * FPS)} playbackRate={s.rate || 1}
        style={{ position: "absolute", left: p.x, top: p.y, width: p.w, height: p.h, filter }} />
    </AbsoluteFill>
  );
};

/** document on a desk; camera drifts between kb keyframes (page coords); highlighter sweeps over hl rects */
const Doc: React.FC<{ id: string; s: Shot; f: number }> = ({ id, s, f }) => {
  const len = s.dur + (s.ovl || 0), t = Math.min(1, Math.max(0, f / len));
  const [z, cx, cy] = kbAt(s.kb || [[1, 0.5, 0.5], [1.15, 0.5, 0.4]], t);
  const typed = !s.src;
  const pw0 = typed ? 900 : s.w!, ph0 = typed ? 1165 : s.h!;
  const base = Math.min(1500 / pw0, 1000 / ph0); // page fits the frame at zoom 1
  const sc = base * z, pw = pw0 * sc, ph = ph0 * sc;
  const x = W / 2 - cx * pw, y = H / 2 - cy * ph;
  const hls: { r?: [number, number, number, number]; line?: number; at: number; d?: number }[] = s.hl || [];
  return (
    <AbsoluteFill style={{ background: "radial-gradient(ellipse at 50% 40%, #2a2723 0%, #141210 70%, #0b0a09 100%)", overflow: "hidden" }}>
      <div style={{ position: "absolute", left: x, top: y, width: pw, height: ph, transform: `rotate(${s.rot ?? -0.6}deg)`, boxShadow: "0 40px 90px rgba(0,0,0,0.7), 0 8px 20px rgba(0,0,0,0.5)" }}>
        {typed ? <TypedPage s={s} w={pw} h={ph} sc={sc} f={f} len={len} /> :
          <Img src={A(id, s.src!)} style={{ width: pw, height: ph, display: "block", filter: "sepia(0.18) contrast(1.05) brightness(0.98)" }} />}
        {hls.filter((h) => h.r).map((h, i) => {
          const p = ramp(f, h.at * len, (h.at + (h.d || 0.12)) * len, io);
          const [x0, y0, x1, y1] = h.r;
          return <div key={i} style={{ position: "absolute", left: x0 * pw, top: y0 * ph, width: (x1 - x0) * pw * p, height: (y1 - y0) * ph, background: "rgba(245,197,66,0.55)", mixBlendMode: "multiply", borderRadius: 3 }} />;
        })}
      </div>
      <AbsoluteFill style={{ background: "radial-gradient(ellipse at 50% 50%, rgba(0,0,0,0) 55%, rgba(0,0,0,0.55) 100%)" }} />
    </AbsoluteFill>
  );
};
const TypedPage: React.FC<{ s: Shot; w: number; h: number; sc: number; f: number; len: number }> = ({ s, w, h, sc, f, len }) => (
  <div style={{ width: w, height: h, background: PAPER, padding: 70 * sc, boxSizing: "border-box", fontFamily: MONO, color: "#22201c" }}>
    {(s.head || []).map((l: string, i: number) => <div key={i} style={{ fontSize: (i === 0 ? 17 : 15) * sc, fontWeight: i === 0 ? 500 : 400, textAlign: "center", marginBottom: 6 * sc, letterSpacing: 0.5 * sc }}>{l}</div>)}
    <div style={{ height: 30 * sc }} />
    {(s.lines || []).map((l: string, i: number) => {
      const h = (s.hl || []).find((x: any) => x.line === i);
      const p = h ? 100 * ramp(f, h.at * len, (h.at + (h.d || 0.12)) * len, io) : 0;
      return <div key={i} style={{ fontSize: 17 * sc, lineHeight: 1.65, marginBottom: 14 * sc, whiteSpace: "pre-wrap" }}>
        <span style={{ backgroundImage: `linear-gradient(90deg, rgba(245,197,66,0.6) ${p}%, rgba(245,197,66,0) ${p}%)`, boxDecorationBreak: "clone", WebkitBoxDecorationBreak: "clone", padding: `0 ${3 * sc}px` }}>{l}</span></div>;
    })}
  </div>
);

const Card: React.FC<{ s: Shot; f: number }> = ({ s, f }) => {
  const d = s.dur, a = ramp(f, 8, 40), line = ramp(f, 18, 60, io), out = 1 - ramp(f, d - 22, d - 2, io);
  return (
    <AbsoluteFill style={{ background: INK, alignItems: "center", justifyContent: "center", opacity: out }}>
      <div style={{ fontFamily: SANS, fontSize: 22, letterSpacing: 9, color: AMBER, fontWeight: 500, opacity: a, textTransform: "uppercase" }}>{s.kicker}</div>
      <div style={{ width: 120 * line, height: 1, background: "rgba(255,255,255,0.45)", margin: "30px 0 34px" }} />
      <div style={{ fontFamily: SERIF, fontSize: 92, color: "#f3efe6", fontWeight: 400, opacity: ramp(f, 16, 52), transform: `translateY(${(1 - ramp(f, 16, 60)) * 14}px)`, letterSpacing: 0.5 }}>{s.title}</div>
    </AbsoluteFill>
  );
};
const Title: React.FC<{ s: Shot; f: number }> = ({ s, f }) => {
  const d = s.dur, out = 1 - ramp(f, d - 30, d - 2, io);
  const letters = (s.title as string).split("");
  return (
    <AbsoluteFill style={{ background: INK, alignItems: "center", justifyContent: "center", opacity: out }}>
      <div style={{ display: "flex", gap: 0 }}>
        {letters.map((c, i) => <span key={i} style={{ fontFamily: SERIF, fontSize: 150, fontWeight: 300, color: "#f3efe6", letterSpacing: 34, opacity: ramp(f, 10 + i * 3, 50 + i * 3), filter: `blur(${(1 - ramp(f, 10 + i * 3, 50 + i * 3)) * 8}px)` }}>{c === " " ? " " : c}</span>)}
      </div>
      <div style={{ fontFamily: SANS, fontSize: 24, letterSpacing: 7, color: "rgba(243,239,230,0.6)", marginTop: 30, textTransform: "uppercase", opacity: ramp(f, 60, 100) }}>{s.sub}</div>
    </AbsoluteFill>
  );
};
const Stat: React.FC<{ s: Shot; f: number }> = ({ s, f }) => {
  const n = s.n as number | undefined, p = ramp(f, 6, 60, io);
  const val = n !== undefined ? (s.pre || "") + Math.round(n * p).toLocaleString("en-US") + (s.post || "") : s.big;
  return (
    <AbsoluteFill style={{ background: INK, alignItems: "center", justifyContent: "center" }}>
      <div style={{ fontFamily: SERIF, fontSize: s.size || 170, color: s.red ? RED : "#f3efe6", fontWeight: 300, fontVariantNumeric: "tabular-nums", opacity: ramp(f, 0, 18) }}>{val}</div>
      <div style={{ width: 80, height: 1, background: AMBER, margin: "26px 0", opacity: ramp(f, 20, 40) }} />
      <div style={{ fontFamily: SANS, fontSize: 30, color: "rgba(243,239,230,0.75)", fontWeight: 400, maxWidth: 1200, textAlign: "center", lineHeight: 1.4, opacity: ramp(f, 24, 48) }}>{s.sub}</div>
      {s.srcl ? <div style={{ position: "absolute", bottom: 60, fontFamily: SANS, fontSize: 16, letterSpacing: 2, color: "rgba(243,239,230,0.4)", textTransform: "uppercase" }}>{s.srcl}</div> : null}
    </AbsoluteFill>
  );
};
const Quote: React.FC<{ s: Shot; f: number }> = ({ s, f }) => {
  const words = (s.text as string).split(" "), per = Math.max(2, Math.min(6, (s.dur * 0.55) / words.length));
  return (
    <AbsoluteFill style={{ background: INK, alignItems: "center", justifyContent: "center", padding: "0 220px" }}>
      <div style={{ fontFamily: SERIF, fontStyle: "italic", fontSize: s.size || 64, lineHeight: 1.32, color: "#f3efe6", textAlign: "center", fontWeight: 300 }}>
        <span style={{ color: AMBER }}>“</span>{words.map((w, i) => <span key={i} style={{ opacity: 0.12 + 0.88 * ramp(f, 8 + i * per, 8 + i * per + 10) }}>{w}{i < words.length - 1 ? " " : ""}{i === words.length - 1 ? <span style={{ color: AMBER }}>”</span> : null}</span>)}
      </div>
      <div style={{ fontFamily: SANS, fontSize: 22, letterSpacing: 5, color: "rgba(243,239,230,0.55)", marginTop: 46, textTransform: "uppercase", opacity: ramp(f, 30, 60) }}>{s.who}</div>
    </AbsoluteFill>
  );
};
/** typewriter mono text on black (dates / timestamps) */
const Type: React.FC<{ s: Shot; f: number }> = ({ s, f }) => {
  const lines: string[] = s.lines; let at = 6;
  return (
    <AbsoluteFill style={{ background: "#000", alignItems: s.left ? "flex-start" : "center", justifyContent: "center", padding: s.left ? "0 200px" : 0 }}>
      {lines.map((l, i) => {
        const st = at; at += l.length * 1.6 + 14;
        const n = Math.floor(Math.max(0, Math.min(l.length, (f - st) / 1.6)));
        return <div key={i} style={{ fontFamily: i === 0 ? MONO : MONO, fontSize: i === 0 ? 46 : 30, color: i === 0 ? "#f3efe6" : "rgba(243,239,230,0.6)", letterSpacing: 3, marginBottom: 18, minHeight: 50 }}>
          {l.slice(0, n)}<span style={{ opacity: n < l.length && f >= st && Math.floor(f / 8) % 2 === 0 ? 1 : 0, color: AMBER }}>▌</span></div>;
      })}
    </AbsoluteFill>
  );
};
const Timeline: React.FC<{ s: Shot; f: number }> = ({ s, f }) => {
  const items: [string, string][] = s.items, gap = 360, len = s.dur;
  const fi = s.focus ?? items.length - 1, x0 = W / 2 - fi * gap * io(Math.min(1, f / (len * 0.8)));
  return (
    <AbsoluteFill style={{ background: INK, overflow: "hidden" }}>
      <div style={{ position: "absolute", left: 0, right: 0, top: 600, height: 1, background: "rgba(243,239,230,0.25)" }} />
      {items.map(([y, t], i) => {
        const a = ramp(f, 6 + i * 10, 26 + i * 10), on = i === fi;
        return <div key={i} style={{ position: "absolute", left: x0 + i * gap - 160, top: 420, width: 320, textAlign: "center", opacity: a * (on ? 1 : 0.5) }}>
          <div style={{ fontFamily: MONO, fontSize: on ? 54 : 40, color: on ? AMBER : "#f3efe6", marginBottom: 40 }}>{y}</div>
          <div style={{ width: on ? 16 : 10, height: on ? 16 : 10, borderRadius: 99, background: on ? AMBER : "#f3efe6", margin: "0 auto" }} />
          <div style={{ fontFamily: SANS, fontSize: 24, color: "#f3efe6", marginTop: 34, lineHeight: 1.35 }}>{t}</div>
        </div>;
      })}
    </AbsoluteFill>
  );
};
const End: React.FC<{ s: Shot; f: number }> = ({ s, f }) => (
  <AbsoluteFill style={{ background: INK, alignItems: "center", justifyContent: "center", opacity: ramp(f, 0, 30) * (1 - ramp(f, s.dur - 40, s.dur - 4, io)) }}>
    {(s.lines as string[]).map((l, i) => <div key={i} style={{ fontFamily: i === 0 ? SERIF : SANS, fontSize: i === 0 ? 44 : 24, color: i === 0 ? "#f3efe6" : "rgba(243,239,230,0.55)", marginBottom: i === 0 ? 34 : 12, letterSpacing: i === 0 ? 0 : 2, opacity: ramp(f, 10 + i * 12, 40 + i * 12) }}>{l}</div>)}
  </AbsoluteFill>
);

const ShotView: React.FC<{ id: string; s: Shot }> = ({ id, s }) => {
  const f = useCurrentFrame();
  switch (s.k) {
    case "photo": return <Photo id={id} s={s} f={f} />;
    case "clip": return <Clip id={id} s={s} f={f} />;
    case "doc": return <Doc id={id} s={s} f={f} />;
    case "map": return <MapShot id={id} s={s} f={f} />;
    case "compound": return <Compound3D id={id} s={s} f={f} />;
    case "jet": return <Jet3D id={id} s={s} f={f} />;
    case "card": return <Card s={s} f={f} />;
    case "title": return <Title s={s} f={f} />;
    case "stat": return <Stat s={s} f={f} />;
    case "quote": return <Quote s={s} f={f} />;
    case "type": return <Type s={s} f={f} />;
    case "timeline": return <Timeline s={s} f={f} />;
    case "end": return <End s={s} f={f} />;
    default: return <AbsoluteFill style={{ background: "#000" }} />;
  }
};

// ---------------- overlays ----------------
const Overlays: React.FC<{ s: Shot }> = ({ s }) => {
  const f = useCurrentFrame(), d = s.dur;
  const ltA = ramp(f, 14, 32) * (1 - ramp(f, Math.min(d - 8, 150), Math.min(d, 168)));
  const lab = ramp(f, 4, 20) * (1 - ramp(f, d - 10, d));
  return (
    <AbsoluteFill style={{ pointerEvents: "none" }}>
      {s.lt ? (
        <div style={{ position: "absolute", left: 110, bottom: 120, opacity: ltA, transform: `translateX(${(1 - ramp(f, 14, 40)) * -20}px)` }}>
          <div style={{ width: 46, height: 2, background: AMBER, marginBottom: 16 }} />
          <div style={{ fontFamily: SANS, fontWeight: 600, fontSize: 38, color: "#fff", textShadow: "0 2px 18px rgba(0,0,0,0.8)" }}>{s.lt[0]}</div>
          <div style={{ fontFamily: SANS, fontWeight: 400, fontSize: 24, color: "rgba(255,255,255,0.72)", marginTop: 6, textShadow: "0 2px 14px rgba(0,0,0,0.8)" }}>{s.lt[1]}</div>
        </div>) : null}
      {s.stamp ? <Stamp text={s.stamp} f={f} d={d} /> : null}
      {s.loc ? (
        <div style={{ position: "absolute", left: 110, bottom: 96, opacity: lab, fontFamily: SANS, fontSize: 22, letterSpacing: 6, color: "rgba(255,255,255,0.85)", textTransform: "uppercase", textShadow: "0 2px 14px rgba(0,0,0,0.9)" }}>
          <span style={{ display: "inline-block", width: 8, height: 8, background: AMBER, borderRadius: 9, marginRight: 14, verticalAlign: "middle" }} />{s.loc}</div>) : null}
      {s.label ? <div style={{ position: "absolute", right: 90, top: 70, opacity: lab * 0.8, fontFamily: SANS, fontSize: 16, letterSpacing: 4, color: "rgba(255,255,255,0.75)", textTransform: "uppercase", textShadow: "0 1px 10px rgba(0,0,0,0.9)" }}>{s.label}</div> : null}
      {s.credit ? <div style={{ position: "absolute", right: 90, bottom: 52, opacity: lab * 0.62, fontFamily: SANS, fontSize: 15, letterSpacing: 1, color: "rgba(255,255,255,0.8)", textShadow: "0 1px 8px rgba(0,0,0,0.95)" }}>{s.credit}</div> : null}
      {s.cap ? <div style={{ position: "absolute", left: 0, right: 0, bottom: 150, textAlign: "center", opacity: lab, fontFamily: SERIF, fontStyle: "italic", fontSize: 40, color: "#f3efe6", textShadow: "0 2px 20px rgba(0,0,0,0.95)" }}>{s.cap}</div> : null}
    </AbsoluteFill>
  );
};
const Stamp: React.FC<{ text: string; f: number; d: number }> = ({ text, f, d }) => {
  const n = Math.floor(Math.max(0, Math.min(text.length, (f - 8) / 1.2)));
  return <div style={{ position: "absolute", left: 110, top: 80, fontFamily: MONO, fontSize: 26, letterSpacing: 3, color: "#f3efe6", opacity: 1 - ramp(f, d - 10, d), textShadow: "0 1px 12px rgba(0,0,0,0.9)" }}>
    <span style={{ color: AMBER, marginRight: 14 }}>●</span>{text.slice(0, n)}</div>;
};

const Grain: React.FC = () => {
  const f = useCurrentFrame();
  const ox = (f * 137) % 512, oy = (f * 251) % 512;
  return (
    <AbsoluteFill style={{ pointerEvents: "none" }}>
      <AbsoluteFill style={{ backgroundImage: `url(${staticFile("usdoc/_fx/grain.png")})`, backgroundPosition: `${ox}px ${oy}px`, opacity: 0.07, mixBlendMode: "overlay" }} />
      <AbsoluteFill style={{ background: "radial-gradient(ellipse at 50% 50%, rgba(0,0,0,0) 58%, rgba(0,0,0,0.42) 100%)" }} />
    </AbsoluteFill>
  );
};

// ---------------- audio ----------------
function duckAt(duck: [number, number][], f: number) {
  // 1 = no speech; ramps to 0 over 12 frames around speech
  let m = 1;
  for (const [a, b] of duck) {
    if (f < a - 14 || f > b + 20) continue;
    const v = f < a ? (a - f) / 14 : f > b ? (f - b) / 20 : 0;
    m = Math.min(m, v);
  }
  return m;
}

export const UsDoc: React.FC<{ film: Film }> = ({ film }) => {
  loadFonts();
  const id = film.id;
  return (
    <AbsoluteFill style={{ background: "#000" }}>
      {film.shots.map((s, i) => {
        const len = s.dur + (s.ovl || 0);
        return (
          <Sequence key={i} from={s.from} durationInFrames={Math.max(1, len)} layout="none">
            <FadeWrap fin={s.fin || 0} fout={s.fout || 0} len={len}>
              <ShotView id={id} s={s} />
              <Overlays s={s} />
            </FadeWrap>
          </Sequence>
        );
      })}
      <Grain />
      {film.vo.map((v, i) => <Sequence key={"vo" + i} from={v.from} layout="none"><Audio src={A(id, v.src)} /></Sequence>)}
      {film.sync.map((v, i) => <Sequence key={"sy" + i} from={v.from} layout="none"><Audio src={A(id, v.src)} volume={v.vol ?? 1} /></Sequence>)}
      {film.music.map((m, i) => (
        <Sequence key={"mu" + i} from={m.from} durationInFrames={m.dur} layout="none">
          <Audio src={A(id, m.src)} volume={(lf) => {
            const g = m.vol * ramp(lf, 0, m.fin ?? 45, io) * (1 - ramp(lf, m.dur - (m.fout ?? 60), m.dur, io));
            const dk = duckAt(film.duck, m.from + lf);
            return g * (0.28 + 0.72 * dk);
          }} />
        </Sequence>
      ))}
      {film.sfx.map((x, i) => <Sequence key={"fx" + i} from={x.from} layout="none"><Audio src={A(id, x.src)} volume={x.vol ?? 0.5} /></Sequence>)}
    </AbsoluteFill>
  );
};
const FadeWrap: React.FC<{ fin: number; fout: number; len: number; children: React.ReactNode }> = ({ fin, fout, len, children }) => {
  const f = useCurrentFrame();
  const o = (fin ? ramp(f, 0, fin, io) : 1) * (fout ? 1 - ramp(f, len - fout, len, io) : 1);
  return <AbsoluteFill style={{ opacity: o }}>{children}</AbsoluteFill>;
};
