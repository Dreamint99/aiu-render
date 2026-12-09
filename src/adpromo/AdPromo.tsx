// Facebook boost ads (2026-12-09): "মিশন এসএসসি — গোল্ডেন A+" and "ভর্তি প্রস্তুতি" packs (৳৯৯৯ / ১ বছর — owner wants the price IN these two ads).
// Comps AdPromoV (1080×1920 Reels) and AdPromoF (1080×1350 feed 4:5). Every scene is drawn on one 1080×1000 "stage", placed lower in 9:16
// (FB UI safe zones) and near the top in 4:5, so both formats share one design. Captions sit right under the stage.
// Footage = real lesson videos (R2 HLS cuts) + real site screens. Honest: counts from videos.json / live pages on 2026-12-09, examples labelled.
// Spec src/adpromo/spec-<id>.json → scripts/adpromo_make.py → public/adpromo/<id>/props.json → scripts/adpromo_cloud.py
import React from "react";
import { AbsoluteFill, Audio, Img, OffthreadVideo, Sequence, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig, Easing, delayRender, continueRender, random } from "remotion";
import { BookOpen, Users, Home, BookMarked, Check, Moon, Camera, Highlighter, StickyNote, Bookmark, Flame, Smartphone, BadgeCheck, Sparkles, Lock, GraduationCap, Stethoscope, Wrench, FlaskConical, Briefcase, Timer, TriangleAlert, History, Armchair, Globe, Download, TrendingUp, Clock, Laptop, CalendarDays, MapPin, ListChecks, Clapperboard, Bot, ChartNoAxesCombined, PenLine } from "lucide-react";

const K = { board: "#1F3A2E", board2: "#0E1F17", chalk: "#F4F1E8", dim: "rgba(244,241,232,.7)", faint: "rgba(244,241,232,.16)", yel: "#FFE58A", gold: "#FFC845", gold2: "#E8A317", pink: "#FF9EB5", blue: "#9AD0FF", green: "#A8E6A1", red: "#FF6B5B", orange: "#FF8A3D", wood2: "#4A3219", ink: "#10241A", navy: "#0B1E3F" };
const BN = "Anek", TIRO = "Tiro", CH = "Atma", MATH = "STIX";
if (typeof document !== "undefined") {
  for (const [n, u] of [["Anek", "fonts/AnekBangla.ttf"], ["Tiro", "fonts/TiroBangla-Regular.ttf"], ["Atma", "fonts/Atma-Bold.ttf"], ["STIX", "fonts/STIXTwoText.ttf"]]) {
    const h = delayRender(`font ${n}`);
    const f = new FontFace(n, `url(${staticFile(u)})`, { weight: "100 900" });
    f.load().then(() => { document.fonts.add(f); continueRender(h); }).catch(() => continueRender(h));
  }
}
const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const ease = Easing.bezier(0.16, 1, 0.3, 1);
const bn = (n: number | string) => String(n).replace(/\d/g, (d) => "০১২৩৪৫৬৭৮৯"[+d]);
const bnIN = (n: number) => { const s = String(Math.round(n)); if (s.length <= 3) return bn(s); const last = s.slice(-3); let rest = s.slice(0, -3); const parts: string[] = []; while (rest.length > 2) { parts.unshift(rest.slice(-2)); rest = rest.slice(0, -2); } if (rest) parts.unshift(rest); return bn(parts.join(",") + "," + last); };
const S = (p: string) => staticFile(`adpromo/${p}`);

export type Beat = { t: string; cap?: string; nocap?: boolean; file: string; frames: number; a: number; b: number; i: number; w: [string, number][] };
export type Scene = { type: string; beats: Beat[]; len: number; bg?: { clip: string; from?: number; dim?: number; to?: number } };
export type Spec = { id: string; scenes: Scene[]; total: number; music?: string; url?: string };
export const promoLen = (s: Spec) => s.total || 300;
type SP = { s: Scene; id: string };

const B = (s: Scene, i: number) => s.beats.find((b) => b.i === i);
const at = (s: Scene, i: number, word?: string, fb = 0): number => {
  const b = B(s, i); if (!b) return 1e9;
  if (!word) return b.a + fb;
  const cl = (x: string) => x.replace(/[,।?!—]/g, ""); const w = b.w.find(([x]) => cl(x) === cl(word)) || b.w.find(([x]) => x.includes(word)); return w ? b.a + w[1] : b.a + fb;
};
const sp = (f: number, fps: number, d: number, damping = 13, mass = 0.6) => spring({ frame: f - d, fps, config: { damping, mass } });

/* ---------------- primitives ---------------- */
const Pop: React.FC<{ d: number; children: React.ReactNode; style?: React.CSSProperties; from?: number; y?: number }> = ({ d, children, style, from = 0.5, y = 0 }) => {
  const f = useCurrentFrame(); const { fps } = useVideoConfig(); const k = sp(f, fps, d);
  if (f < d) return null;
  return <div style={{ opacity: Math.min(1, k * 1.8), transform: `translateY(${(1 - k) * y}px) scale(${from + (1 - from) * k})`, ...style }}>{children}</div>;
};
const Slam: React.FC<{ d: number; children: React.ReactNode; style?: React.CSSProperties; rot?: number }> = ({ d, children, style, rot = 0 }) => {
  const f = useCurrentFrame(); const t = f - d; if (t < 0) return null;
  const s = interpolate(t, [0, 6, 10], [2.2, 0.92, 1], { ...clamp, easing: ease }); const o = interpolate(t, [0, 3], [0, 1], clamp);
  return <div style={{ transform: `scale(${s}) rotate(${rot}deg)`, opacity: o, ...style }}>{children}</div>;
};
const Chalk: React.FC<{ t: React.ReactNode; d: number; dur?: number; size: number; color?: string; font?: string; style?: React.CSSProperties }> = ({ t, d, dur = 18, size, color = K.chalk, font = CH, style }) => {
  const f = useCurrentFrame(); const p = interpolate(f, [d, d + dur], [0, 100], { ...clamp, easing: Easing.inOut(Easing.quad) });
  if (f < d) return null;
  return <div style={{ position: "relative", display: "inline-block", ...style }}>
    <div style={{ fontFamily: font, fontSize: size, color, lineHeight: 1.3, whiteSpace: "nowrap", clipPath: `inset(-20% ${100 - p}% -20% -5%)`, textShadow: `0 0 ${size * 0.12}px rgba(255,255,255,.3), 0 0 2px ${color}`, filter: "url(#chalkRough)" }}>{t}</div>
    {p > 0 && p < 100 && <div style={{ position: "absolute", left: `${p}%`, top: "50%", width: size * 0.16, height: size * 0.16, marginLeft: -size * 0.08, marginTop: -size * 0.08, borderRadius: "50%", background: "#fff", boxShadow: `0 0 ${size * 0.4}px ${size * 0.12}px rgba(255,255,240,.8)` }} />}
  </div>;
};
const Count: React.FC<{ to: number; d: number; dur?: number }> = ({ to, d, dur = 32 }) => { const f = useCurrentFrame(); return <>{bnIN(interpolate(f, [d, d + dur], [0, to], { ...clamp, easing: ease }))}</>; };
const Draw: React.FC<{ d: string; at: number; dur?: number; color?: string; w?: number; dash?: string; len?: number }> = ({ d, at: a, dur = 20, color = K.chalk, w = 5, dash, len = 3000 }) => {
  const f = useCurrentFrame(); const p = interpolate(f, [a, a + dur], [0, 1], { ...clamp, easing: Easing.inOut(Easing.quad) });
  if (f < a) return null;
  return <path d={d} fill="none" stroke={color} strokeWidth={w} strokeLinecap="round" strokeLinejoin="round" filter="url(#chalkRough)"
    style={dash ? { strokeDasharray: dash, opacity: p } : { strokeDasharray: len, strokeDashoffset: len * (1 - p) }} />;
};
const Browser: React.FC<{ src: string; w: number; d: number; url?: string; children?: React.ReactNode; tilt?: [number, number]; pos?: string; zoom?: [number, number, number, number]; ar?: number }> = ({ src, w, d, url = "aiuniversitybd.com", children, tilt = [10, -14], pos = "50% 0%", zoom, ar = 10 / 16 }) => {
  const f = useCurrentFrame(); const { fps } = useVideoConfig(); const k = sp(f, fps, d, 16, 0.9); const h = Math.round(w * ar);
  if (f < d) return null;
  const rx = tilt[0] * (1 - k) + 2 * Math.sin((f - d) / 40), ry = tilt[1] * (1 - k) + 3 * Math.sin((f - d) / 55);
  const zs = zoom ? interpolate(f, [zoom[0], zoom[0] + 30], [1, zoom[1]], { ...clamp, easing: ease }) : 1;
  return <div style={{ perspective: 2200 }}>
    <div style={{ width: w, transform: `rotateX(${rx}deg) rotateY(${ry}deg) translateY(${(1 - k) * 160}px)`, opacity: Math.min(1, k * 2), borderRadius: 18, overflow: "hidden", background: "#fff", boxShadow: "0 60px 120px rgba(0,0,0,.6), 0 0 0 1px rgba(255,255,255,.2)" }}>
      <div style={{ height: w * 0.045, background: "#EDEBE4", display: "flex", alignItems: "center", gap: w * 0.01, padding: `0 ${w * 0.018}px` }}>
        {["#FF5F57", "#FEBC2E", "#28C840"].map((c) => <div key={c} style={{ width: w * 0.012, height: w * 0.012, borderRadius: "50%", background: c }} />)}
        <div style={{ marginLeft: w * 0.02, flex: 1, height: w * 0.028, borderRadius: w * 0.014, background: "#fff", display: "flex", alignItems: "center", paddingLeft: w * 0.014, gap: 8, fontFamily: BN, fontSize: w * 0.018, color: "#555" }}><Lock size={w * 0.016} />{url}</div>
      </div>
      <div style={{ position: "relative", width: w, height: h, overflow: "hidden" }}>
        <div style={{ position: "absolute", inset: 0, transform: `scale(${zs})`, transformOrigin: zoom ? `${zoom[2]}% ${zoom[3]}%` : "50% 50%" }}>
          <Img src={S(`shots/${src}`)} style={{ width: "100%", height: "100%", objectFit: "cover", objectPosition: pos }} />
          {children}
        </div>
      </div>
    </div>
  </div>;
};
const Phone: React.FC<{ src: string; h: number; d: number; scroll?: [number, number, number]; rot?: number }> = ({ src, h, d, scroll, rot = -4 }) => {
  const f = useCurrentFrame(); const { fps } = useVideoConfig(); const k = sp(f, fps, d, 15, 0.8); const w = h * 0.47;
  if (f < d) return null;
  const y = scroll ? interpolate(f, [scroll[0], scroll[1]], [0, scroll[2]], { ...clamp, easing: Easing.inOut(Easing.cubic) }) : 0;
  return <div style={{ perspective: 1800 }}><div style={{ width: w, height: h, borderRadius: h * 0.07, background: "#0b0b0b", padding: h * 0.016, boxSizing: "border-box", transform: `rotateY(${-22 * (1 - k) + 6 * Math.sin((f - d) / 50)}deg) rotateZ(${rot + 4 * k}deg) translateY(${(1 - k) * 300}px)`, boxShadow: "0 60px 120px rgba(0,0,0,.6), inset 0 0 0 3px #333" }}>
    <div style={{ width: "100%", height: "100%", borderRadius: h * 0.056, overflow: "hidden", position: "relative", background: "#fff" }}>
      <Img src={S(`shots/${src}`)} style={{ width: "100%", position: "absolute", top: -y }} />
      <div style={{ position: "absolute", top: h * 0.012, left: "50%", width: w * 0.3, height: h * 0.026, marginLeft: -w * 0.15, borderRadius: 20, background: "#0b0b0b" }} />
    </div></div></div>;
};
const Ring: React.FC<{ x: number; y: number; w: number; h: number; d: number; c?: string; label?: string; side?: "t" | "b" }> = ({ x, y, w, h, d, c = K.yel, label, side = "b" }) => {
  const f = useCurrentFrame(); const { fps } = useVideoConfig(); const k = sp(f, fps, d, 12); if (f < d) return null;
  return <div style={{ position: "absolute", left: `${x}%`, top: `${y}%`, width: `${w}%`, height: `${h}%`, border: `5px solid ${c}`, borderRadius: 14, boxShadow: `0 0 0 4000px rgba(5,15,10,${0.45 * Math.min(1, k)}), 0 0 30px ${c}`, transform: `scale(${1.3 - 0.3 * k})`, opacity: Math.min(1, k * 2) }}>
    {label && <div style={{ position: "absolute", [side === "b" ? "top" : "bottom"]: "100%", left: -5, marginTop: 10, marginBottom: 10, whiteSpace: "nowrap", padding: "6px 18px 9px", borderRadius: 12, background: c, color: K.ink, fontFamily: BN, fontWeight: 700, fontSize: 30 }}>{label}</div>}
  </div>;
};
const Chip: React.FC<{ d: number; children: React.ReactNode; c?: string; size?: number; I?: React.FC<any>; style?: React.CSSProperties; dark?: boolean }> = ({ d, children, c = K.yel, size = 40, I, style, dark }) => (
  <Pop d={d} from={0.3} style={style}><div style={{ display: "inline-flex", alignItems: "center", gap: size * 0.35, padding: `${size * 0.22}px ${size * 0.6}px ${size * 0.3}px`, borderRadius: size * 0.5, background: dark ? "rgba(10,25,18,.85)" : c, border: dark ? `3px solid ${c}` : undefined, color: dark ? c : K.ink, fontFamily: BN, fontWeight: 700, fontSize: size, whiteSpace: "nowrap", boxShadow: "0 14px 30px rgba(0,0,0,.35)" }}>{I && <I size={size * 1.05} strokeWidth={2.4} />}{children}</div></Pop>
);
const Board: React.FC<{ w: number; children: React.ReactNode; navy?: boolean }> = ({ w, children, navy }) => (
  <div style={{ width: w, height: w * 9 / 16, padding: w * 0.018, boxSizing: "content-box", borderRadius: w * 0.014, background: navy ? "linear-gradient(135deg,#2B4C86,#0B1E3F)" : `linear-gradient(135deg, #8B6236, ${K.wood2})`, boxShadow: "0 50px 110px rgba(0,0,0,.65), inset 0 2px 0 rgba(255,255,255,.25)" }}>
    <div style={{ width: w, height: w * 9 / 16, borderRadius: w * 0.006, overflow: "hidden", position: "relative", background: "#000" }}>{children}</div>
  </div>
);
const Clip: React.FC<{ src: string; from?: number; z?: [number, number]; len?: number }> = ({ src, from = 0, z = [1.0, 1.06], len = 200 }) => {
  const f = useCurrentFrame();
  return <AbsoluteFill style={{ transform: `scale(${interpolate(f, [from, from + len], z, clamp)})` }}><OffthreadVideo src={S(`clips/${src}.mp4`)} muted style={{ width: "100%", height: "100%", objectFit: "cover" }} /></AbsoluteFill>;
};
// stage: 1080×1000 box where every scene is drawn
const Stage: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { height } = useVideoConfig(); const top = height > 1500 ? 300 : 90;
  return <div style={{ position: "absolute", left: 0, top, width: 1080, height: 1000 }}>{children}</div>;
};
const Head: React.FC<{ d: number; children: React.ReactNode; top?: number; size?: number }> = ({ d, children, top = 0, size = 76 }) => (
  <div style={{ position: "absolute", left: 0, right: 0, top, textAlign: "center" }}><Pop d={d} y={30}><div style={{ fontFamily: BN, fontWeight: 800, fontSize: size, color: "#fff", lineHeight: 1.2, textShadow: "0 8px 30px rgba(0,0,0,.6)" }}>{children}</div></Pop></div>
);
const Y = ({ children }: { children: React.ReactNode }) => <span style={{ color: K.yel }}>{children}</span>;

/* ---------------- world ---------------- */
const FORMULAS = ["F = ma", "(a + b)² = a² + 2ab + b²", "6.023 × 10²³", "p = mv", "v = u + at", "H₂O", "x² − 5x + 6 = 0", "sin²θ + cos²θ = 1", "CO₂", "E = mc²", "PV = nRT", "π r²", "A+", "s = ut + ½at²", "DNA", "log ab = log a + log b"];
const World: React.FC<{ navy: boolean }> = ({ navy }) => {
  const f = useCurrentFrame(); const { width: W, height: H } = useVideoConfig();
  const bg = navy ? `radial-gradient(110% 80% at 40% 30%, #1B3A6B 0%, ${K.navy} 45%, #040B18 100%)` : `radial-gradient(110% 80% at 40% 30%, #2E5543 0%, ${K.board} 42%, ${K.board2} 100%)`;
  return <AbsoluteFill style={{ background: bg, overflow: "hidden" }}>
    {FORMULAS.map((t, i) => {
      const depth = 0.35 + random(`d${i}`) * 0.65; const x = random(`x${i}`) * W; const y0 = random(`y${i}`) * H;
      const y = ((y0 - f * 0.5 * depth) % (H + 200) + H + 200) % (H + 200) - 100;
      return <div key={i} style={{ position: "absolute", left: x - 200, top: y, fontFamily: MATH, fontSize: 30 + 40 * depth, color: K.chalk, opacity: 0.05 + 0.06 * depth, whiteSpace: "nowrap", filter: `blur(${(1 - depth) * 2.5}px)`, transform: `rotate(${(random(`r${i}`) - 0.5) * 14}deg)` }}>{t}</div>;
    })}
    {Array.from({ length: 40 }).map((_, i) => { const x = random(`px${i}`) * W, y = random(`py${i}`) * H; const s = 1 + random(`ps${i}`) * 3;
      return <div key={"p" + i} style={{ position: "absolute", left: x + Math.sin(f / 50 + i) * 30, top: (y - f * (0.3 + s * 0.15) + H * 4) % H, width: s, height: s, borderRadius: "50%", background: "#fff", opacity: 0.15 + 0.25 * Math.abs(Math.sin(f / 30 + i)) }} />; })}
    <AbsoluteFill style={{ background: "radial-gradient(130% 100% at 50% 50%, transparent 55%, rgba(0,0,0,.55) 100%)" }} />
    <AbsoluteFill style={{ opacity: 0.2, mixBlendMode: "overlay" }}><svg width="100%" height="100%"><filter id="grain"><feTurbulence type="fractalNoise" baseFrequency="0.85" numOctaves={2} seed={f % 8} /></filter><rect width="100%" height="100%" filter="url(#grain)" /></svg></AbsoluteFill>
  </AbsoluteFill>;
};
const Defs = () => <svg width={0} height={0} style={{ position: "absolute" }}><filter id="chalkRough"><feTurbulence type="fractalNoise" baseFrequency="1.6" numOctaves={1} seed={3} result="n" /><feDisplacementMap in="SourceGraphic" in2="n" scale={2.2} /></filter></svg>;

/* ================= SSC hook: time running out + half syllabus ================= */
const SHook: React.FC<SP> = ({ s }) => {
  const f = useCurrentFrame(); const { fps } = useVideoConfig();
  const b1 = at(s, 1); const red = f >= b1 ? interpolate(f, [b1, b1 + 10], [0, 1], clamp) : 0;
  const R = 300, C = 2 * Math.PI * R; const left = interpolate(f, [0, s.len], [0.62, 0.38], clamp);
  const half = interpolate(f, [at(s, 1, "অর্ধেক", 50) - 6, at(s, 1, "অর্ধেক", 50) + 18], [0, 50], { ...clamp, easing: ease });
  const ring = red ? K.red : K.yel;
  return <Stage>
    <AbsoluteFill style={{ background: "#000", opacity: interpolate(f, [0, 8], [1, 0], clamp) }} />
    <svg width={1080} height={760} style={{ position: "absolute", top: 0 }}>
      {Array.from({ length: 60 }).map((_, i) => { const a = (i / 60) * Math.PI * 2; const r1 = i % 5 ? 330 : 318; return <line key={i} x1={540 + Math.cos(a) * r1} y1={380 + Math.sin(a) * r1} x2={540 + Math.cos(a) * 342} y2={380 + Math.sin(a) * 342} stroke={K.chalk} strokeOpacity={0.35} strokeWidth={i % 5 ? 3 : 6} />; })}
      <circle cx={540} cy={380} r={R} fill="none" stroke="rgba(255,255,255,.08)" strokeWidth={26} />
      <circle cx={540} cy={380} r={R} fill="none" stroke={ring} strokeWidth={26} strokeLinecap="round" strokeDasharray={C} strokeDashoffset={C * (1 - left * Math.min(1, f / 12))} transform="rotate(-90 540 380)" style={{ filter: `drop-shadow(0 0 ${18 + 10 * Math.sin(f / 4)}px ${ring})` }} />
      <line x1={540} y1={380} x2={540 + Math.sin(f / 5) * 240} y2={380 - Math.cos(f / 5) * 240} stroke={ring} strokeWidth={8} strokeLinecap="round" />
      <circle cx={540} cy={380} r={14} fill={ring} />
    </svg>
    <div style={{ position: "absolute", left: 0, right: 0, top: 215, textAlign: "center" }}>
      <Slam d={2}><div style={{ fontFamily: BN, fontWeight: 800, fontSize: 190, color: "#fff", lineHeight: 1, textShadow: "0 10px 40px rgba(0,0,0,.8)" }}>এসএসসি</div></Slam>
      <Pop d={at(s, 0, "বেশি", 23)}><div style={{ display: "inline-block", marginTop: 26, padding: "8px 30px 14px", borderRadius: 18, background: "rgba(0,0,0,.55)", fontFamily: BN, fontWeight: 800, fontSize: 64, color: K.yel }}>আর বেশি দূরে নেই</div></Pop>
    </div>
    {f >= b1 - 4 && <div style={{ position: "absolute", left: 90, right: 90, top: 790 }}>
      <Pop d={b1}><div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline", fontFamily: BN, fontWeight: 800, fontSize: 52, color: "#fff" }}><span>সিলেবাস</span><span style={{ color: K.red, fontSize: 46 }}>{bn(Math.round(half))}% শেষ</span></div>
        <div style={{ height: 46, marginTop: 10, borderRadius: 23, background: "rgba(255,255,255,.12)", border: "3px solid rgba(255,255,255,.3)", overflow: "hidden" }}><div style={{ width: `${half}%`, height: "100%", background: `linear-gradient(90deg, ${K.orange}, ${K.red})` }} /></div></Pop>
    </div>}
    <Slam d={at(s, 1, "বাকি?", 63)} rot={-9} style={{ position: "absolute", right: 70, top: 640 }}>
      <div style={{ padding: "8px 30px 14px", border: `7px solid ${K.red}`, borderRadius: 18, color: K.red, fontFamily: BN, fontWeight: 800, fontSize: 66, background: "rgba(30,6,6,.8)" }}>অর্ধেক বাকি!</div></Slam>
  </Stage>;
};

/* ================= SSC pain: private, coaching, guide → cost up, time gone ================= */
const SPain: React.FC<SP> = ({ s }) => {
  const f = useCurrentFrame(); const { fps } = useVideoConfig();
  const items: [string, React.FC<any>, string, string][] = [["প্রাইভেট", Home, K.green, "প্রাইভেট,"], ["কোচিং", Users, K.pink, "কোচিং,"], ["গাইড বই", BookMarked, K.blue, "গাইড"]];
  const costAt = at(s, 0, "খরচ", 125), timeAt = at(s, 0, "সময়", 150);
  return <Stage>
    {items.map(([n, I, c, w], i) => { const d = at(s, 0, w, 10 + i * 40); const k = sp(f, fps, d, 11); if (f < d) return null; const shake = f > costAt ? Math.sin((f + i * 7) / 2) * 3 : 0;
      return <div key={n} style={{ position: "absolute", left: 40 + i * 340, top: 40, width: 320, transform: `scale(${0.4 + 0.6 * k}) rotate(${shake + (i - 1) * 3}deg)`, opacity: Math.min(1, k * 2) }}>
        <div style={{ padding: "30px 0 26px", borderRadius: 30, background: "rgba(8,22,15,.85)", border: `4px solid ${c}`, textAlign: "center", boxShadow: `0 20px 50px rgba(0,0,0,.5), 0 0 30px ${c}44` }}>
          <I size={96} color={c} strokeWidth={2.1} /><div style={{ fontFamily: BN, fontWeight: 800, fontSize: 56, color: "#fff", marginTop: 6 }}>{n}</div></div></div>; })}
    {/* cost graph */}
    <svg width={620} height={480} style={{ position: "absolute", left: 50, top: 420, overflow: "visible" }}>
      <Draw d="M40 20 L40 440 L600 440" at={costAt - 10} dur={12} color={K.dim} w={5} />
      <Draw d="M50 420 C 200 410, 300 360, 380 280 S 520 60, 590 30" at={costAt} dur={26} color={K.red} w={12} len={900} />
      {f >= costAt + 20 && <g transform="translate(590 30)"><circle r={18} fill={K.red} /><circle r={36 + 6 * Math.sin(f / 4)} fill="none" stroke={K.red} strokeOpacity={0.4} strokeWidth={4} /></g>}
    </svg>
    <div style={{ position: "absolute", left: 110, top: 430 }}><Chip d={costAt} c={K.red} size={46} I={TrendingUp}>খরচ বাড়ে</Chip></div>
    {[0, 1, 2, 3, 4, 5].map((i) => { const d = costAt + 6 + i * 7; if (f < d) return null; const y = interpolate(f, [d, d + 40], [0, 460], { ...clamp, easing: Easing.in(Easing.quad) });
      return <div key={i} style={{ position: "absolute", left: 160 + i * 75, top: 470 + y, width: 62, height: 62, borderRadius: "50%", background: `radial-gradient(circle at 35% 30%, #FFF2B0, ${K.gold} 50%, ${K.gold2})`, display: "grid", placeItems: "center", fontFamily: BN, fontWeight: 800, fontSize: 34, color: "#7A4D00", opacity: interpolate(f, [d + 28, d + 40], [1, 0], clamp), transform: `rotate(${f * 8 + i * 40}deg)` }}>৳</div>; })}
    {/* clock spinning = time gone */}
    {f >= timeAt - 4 && <Pop d={timeAt - 4} style={{ position: "absolute", left: 730, top: 520 }}>
      <div style={{ width: 280, height: 280, borderRadius: "50%", border: `9px solid ${K.chalk}`, position: "relative", filter: "url(#chalkRough)", background: "rgba(8,22,15,.6)" }}>
        <div style={{ position: "absolute", left: 136, top: 36, width: 9, height: 104, background: K.yel, transformOrigin: "4px 104px", transform: `rotate(${f * 22}deg)` }} />
        <div style={{ position: "absolute", left: 135, top: 70, width: 11, height: 70, background: K.chalk, transformOrigin: "5px 70px", transform: `rotate(${f * 3}deg)` }} />
      </div>
      <div style={{ textAlign: "center", marginTop: 14 }}><Chip d={timeAt} c={K.orange} size={44} I={Clock}>সময় যায়</Chip></div>
    </Pop>}
  </Stage>;
};

/* ================= ADM hook: one seat, sixty people ================= */
const SSeat: React.FC<SP> = ({ s }) => {
  const f = useCurrentFrame(); const { fps } = useVideoConfig();
  const b1 = at(s, 1); const n1 = at(s, 0, "এক", 91); const seatAt = at(s, 1, "এক", 30); const perAt = at(s, 1, "প্রতি", 92);
  const cols = 10, D = 64, G = 22, gx = (1080 - (cols * D + (cols - 1) * G)) / 2;
  return <Stage>
    <AbsoluteFill style={{ background: "#000", opacity: interpolate(f, [0, 8], [1, 0], clamp) }} />
    {/* spotlight + seat */}
    <div style={{ position: "absolute", left: 340, top: -40, width: 400, height: 520, background: "radial-gradient(ellipse at 50% 0%, rgba(255,229,138,.38), transparent 70%)", clipPath: "polygon(38% 0, 62% 0, 100% 100%, 0 100%)", opacity: 0.6 + 0.2 * Math.sin(f / 9) }} />
    <div style={{ position: "absolute", left: 0, right: 0, top: 70, textAlign: "center" }}>
      <Slam d={2}><div style={{ display: "inline-grid", placeItems: "center", width: 230, height: 230, borderRadius: 40, background: `radial-gradient(circle at 35% 30%, #FFF2B0, ${K.gold} 55%, ${K.gold2})`, boxShadow: `0 0 ${60 + 20 * Math.sin(f / 5)}px ${K.gold}`, transform: `rotate(${3 * Math.sin(f / 12)}deg)` }}><Armchair size={150} color="#5A3A00" strokeWidth={2} /></div></Slam>
      <Pop d={6}><div style={{ fontFamily: BN, fontWeight: 800, fontSize: 64, color: K.yel, marginTop: 20 }}>১টি সিট</div></Pop>
    </div>
    {/* crowd: 60 people rush toward the seat */}
    {Array.from({ length: 60 }).map((_, i) => { const r = Math.floor(i / cols), c = i % cols; const tx = gx + c * (D + G), ty = 470 + r * (D + G * 0.7);
      const ang = random(`a${i}`) * Math.PI * 2; const sx = 540 + Math.cos(ang) * 900, sy = 500 + Math.sin(ang) * 900; const d = 4 + random(`t${i}`) * 26;
      const p = interpolate(f, [d, d + 26], [0, 1], { ...clamp, easing: ease }); const x = sx + (tx - sx) * p, y = sy + (ty - sy) * p;
      const win = i === 24; const lose = f >= perAt && !win; const k = f >= perAt ? sp(f, fps, perAt + (i % 10) * 0.8, 12) : 0;
      return <div key={i} style={{ position: "absolute", left: x, top: y, width: D, height: D, display: "grid", placeItems: "center", opacity: p * (lose ? 1 - 0.55 * k : 1), transform: `scale(${win && f >= perAt ? 1 + 0.35 * k : 1})` }}>
        <Users size={D * 0.86} color={win && f >= perAt ? K.gold : lose ? K.red : K.chalk} strokeWidth={2.2} style={{ filter: win && f >= perAt ? `drop-shadow(0 0 16px ${K.gold})` : undefined }} /></div>; })}
    {/* numbers */}
    {f >= n1 - 4 && <div style={{ position: "absolute", left: 50, top: 300, padding: "10px 26px 16px", borderRadius: 22, background: "rgba(4,11,24,.88)", border: `3px solid ${K.blue}` }}>
      <div style={{ fontFamily: BN, fontWeight: 600, fontSize: 30, color: K.dim }}>পরীক্ষার্থী</div>
      <div style={{ fontFamily: BN, fontWeight: 800, fontSize: 70, color: "#fff", lineHeight: 1.05 }}><Count to={114114} d={n1 - 4} dur={30} /></div></div>}
    {f >= seatAt - 4 && <div style={{ position: "absolute", right: 50, top: 300, padding: "10px 26px 16px", borderRadius: 22, background: "rgba(4,11,24,.88)", border: `3px solid ${K.gold}`, textAlign: "right" }}>
      <div style={{ fontFamily: BN, fontWeight: 600, fontSize: 30, color: K.dim }}>আসন</div>
      <div style={{ fontFamily: BN, fontWeight: 800, fontSize: 70, color: K.gold, lineHeight: 1.05 }}><Count to={1891} d={seatAt - 4} dur={22} /></div></div>}
    {b1 < 1e8 && <Slam d={perAt + 8} rot={-4} style={{ position: "absolute", left: 0, right: 0, top: 880, textAlign: "center" }}>
      <div style={{ display: "inline-block", padding: "6px 34px 12px", borderRadius: 18, background: K.red, color: "#fff", fontFamily: BN, fontWeight: 800, fontSize: 58, boxShadow: "0 16px 40px rgba(0,0,0,.5)" }}>প্রতি সিটে প্রায় ৬০ জন</div></Slam>}
    <div style={{ position: "absolute", left: 0, right: 0, top: 960, textAlign: "center", fontFamily: BN, fontSize: 24, color: "rgba(244,241,232,.6)" }}>ঢাবি বিজ্ঞান ইউনিট ২০২৫-২৬ · সূত্র: প্রথম আলো, ২৭ জানুয়ারি ২০২৬</div>
  </Stage>;
};

/* ================= brand reveal (SSC: golden A+ medal · ADM: golden seat ticket) ================= */
const Medal: React.FC<{ d: number; size: number }> = ({ d, size }) => {
  const f = useCurrentFrame(); if (f < d) return null; const t = f - d;
  const spin = interpolate(t, [0, 26], [Math.PI * 3, 0], { ...clamp, easing: ease }) + 0.25 * Math.sin(t / 20);
  const sx = Math.cos(spin); const sc = interpolate(t, [0, 10], [0.3, 1], { ...clamp, easing: ease });
  const shine = ((t * 3) % 160) - 30;
  return <div style={{ width: size, height: size, position: "relative", transform: `scale(${sc}) scaleX(${Math.max(0.06, Math.abs(sx))})`, filter: `drop-shadow(0 0 ${40 + 20 * Math.sin(t / 5)}px ${K.gold}aa) drop-shadow(0 30px 40px rgba(0,0,0,.5))` }}>
    <div style={{ position: "absolute", inset: 0, borderRadius: "50%", background: `conic-gradient(from 0deg, #FFF3B8, ${K.gold}, ${K.gold2}, #FFE58A, ${K.gold2}, ${K.gold}, #FFF3B8)` }} />
    <div style={{ position: "absolute", inset: size * 0.08, borderRadius: "50%", background: `radial-gradient(circle at 35% 30%, #FFF6C8, ${K.gold} 55%, #C98A10)`, border: `${size * 0.02}px solid rgba(255,255,255,.5)`, display: "grid", placeItems: "center", overflow: "hidden" }}>
      <div style={{ fontFamily: MATH, fontWeight: 700, fontSize: size * 0.42, color: "#6B4300", textShadow: "0 3px 0 rgba(255,255,255,.5)", transform: sx < 0 ? "scaleX(-1)" : undefined }}>A+</div>
      <div style={{ position: "absolute", top: "-20%", left: `${shine}%`, width: "22%", height: "140%", background: "linear-gradient(90deg, transparent, rgba(255,255,255,.75), transparent)", transform: "rotate(20deg)" }} />
    </div>
  </div>;
};
const SBrand: React.FC<SP> = ({ s, id }) => {
  const f = useCurrentFrame(); const { fps } = useVideoConfig(); const k = sp(f, fps, 2, 14, 0.8); const ssc = id === "ssc";
  const tAt = ssc ? at(s, 0, "মিশন", 57) : at(s, 0, "ভর্তি", 74); const mAt = ssc ? at(s, 0, "লক্ষ্য", 103) : at(s, 0, "সিট", 25);
  const rev = interpolate(f, [tAt - 2, tAt + 18], [0, 100], { ...clamp, easing: ease });
  return <Stage>
    <AbsoluteFill style={{ background: "#fff", opacity: interpolate(f, [0, 8], [0.85, 0], clamp) }} />
    <AbsoluteFill style={{ opacity: 0.5 * k, background: `repeating-conic-gradient(from ${f * 0.5}deg at 50% 40%, rgba(255,229,138,.18) 0deg 6deg, transparent 6deg 18deg)`, maskImage: "radial-gradient(circle at 50% 40%, #000 0%, transparent 65%)", WebkitMaskImage: "radial-gradient(circle at 50% 40%, #000 0%, transparent 65%)" }} />
    <div style={{ position: "absolute", left: 0, right: 0, top: 30, textAlign: "center", opacity: Math.min(1, k * 1.6), transform: `scale(${0.85 + 0.15 * k})` }}>
      <div style={{ display: "flex", alignItems: "center", justifyContent: "center", gap: 22 }}>
        <Img src={staticFile("brand/logo-dark.png")} style={{ height: 96 }} />
        <div style={{ width: 4, height: 70, background: K.dim }} />
        <div style={{ fontFamily: TIRO, fontSize: 70, color: K.chalk }}>{ssc ? "একাডেমি" : "ভর্তি প্রস্তুতি"}</div>
      </div>
      {!ssc && <Pop d={4}><div style={{ fontFamily: BN, fontWeight: 600, fontSize: 40, color: K.dim, marginTop: 10 }}>এইচএসসি + মেডিকেল · ইঞ্জিনিয়ারিং · বিশ্ববিদ্যালয়</div></Pop>}
    </div>
    <div style={{ position: "absolute", left: 0, right: 0, top: ssc ? 190 : 230, textAlign: "center", clipPath: `inset(-20% ${100 - rev}% -20% 0)` }}>
      <div style={{ fontFamily: TIRO, fontSize: ssc ? 150 : 130, color: "#fff", lineHeight: 1.15, textShadow: `0 10px 40px rgba(0,0,0,.5), 0 0 50px ${K.gold}55` }}>{ssc ? "মিশন এসএসসি" : "ভর্তি প্রস্তুতি"}</div>
    </div>
    {ssc ? <>
      <div style={{ position: "absolute", left: 0, right: 0, top: 420, display: "flex", justifyContent: "center" }}><Medal d={mAt - 4} size={380} /></div>
      <div style={{ position: "absolute", left: 0, right: 0, top: 830, textAlign: "center" }}><Slam d={mAt + 16}><div style={{ display: "inline-block", padding: "10px 46px 18px", borderRadius: 999, background: `linear-gradient(180deg, #FFE58A, ${K.gold})`, color: K.ink, fontFamily: BN, fontWeight: 800, fontSize: 64, boxShadow: `0 0 50px ${K.gold}88` }}>লক্ষ্য গোল্ডেন A+</div></Slam></div>
    </> : <>
      <div style={{ position: "absolute", left: 0, right: 0, top: 470, display: "flex", justifyContent: "center" }}>
        <Slam d={Math.min(mAt, 30)} rot={-4}><div style={{ display: "flex", alignItems: "center", gap: 30, padding: "34px 56px", borderRadius: 30, background: `linear-gradient(135deg, #FFF3B8, ${K.gold} 50%, ${K.gold2})`, boxShadow: `0 0 ${60 + 20 * Math.sin(f / 5)}px ${K.gold}aa, 0 30px 60px rgba(0,0,0,.5)`, border: "4px dashed rgba(90,58,0,.5)" }}>
          <Armchair size={150} color="#5A3A00" strokeWidth={2} />
          <div style={{ textAlign: "left" }}><div style={{ fontFamily: BN, fontWeight: 600, fontSize: 38, color: "#6B4300" }}>এই সিটটা</div><div style={{ fontFamily: BN, fontWeight: 800, fontSize: 96, color: "#3A2400", lineHeight: 1 }}>তোমার</div></div>
        </div></Slam>
      </div>
    </>}
  </Stage>;
};

/* ================= SSC wall: 21 subjects, 460+ videos (real lesson clips) ================= */
const WALL: [string, string][] = [["carts", "পদার্থবিজ্ঞান"], ["sbg-c1-1", "বাংলাদেশ ও বিশ্বপরিচয়"], ["sch-c3-1", "রসায়ন"], ["se1-c1-1", "English 1st"], ["cube", "গণিত"], ["sbi-c2-1", "জীববিজ্ঞান"], ["sac-c3-1", "হিসাববিজ্ঞান"], ["sge-c3-1", "ভূগোল"], ["sb1-c1-1", "বাংলা ১ম পত্র"], ["molecule", "রসায়ন"], ["se2-c4-1", "English 2nd"], ["scv-c3-1", "পৌরনীতি"], ["sfb-c4-1", "ফিন্যান্স"], ["sb2-c6-1", "বাংলা ২য় পত্র"], ["morph", "উচ্চতর গণিত"]];
const SWall: React.FC<SP> = ({ s }) => {
  const f = useCurrentFrame(); const { fps } = useVideoConfig(); const tw = 330, th = tw * 9 / 16, gap = 18;
  const G: [string, string, number][] = [["বিজ্ঞান", K.blue, at(s, 0, "বিজ্ঞান,", 0)], ["মানবিক", K.pink, at(s, 0, "মানবিক,", 18)], ["ব্যবসায় শিক্ষা", K.orange, at(s, 0, "ব্যবসায়", 36)]];
  const genAt = at(s, 0, "সাধারণ", 110);
  return <Stage>
    <div style={{ position: "absolute", left: -60, top: 330, perspective: 1600 }}>
      <div style={{ display: "grid", gridTemplateColumns: `repeat(4, ${tw}px)`, gap, transform: `rotateX(28deg) rotateZ(-8deg) translateY(${-f * 1.4}px)`, transformOrigin: "50% 0%" }}>
        {[...WALL, ...WALL.slice(0, 5)].map(([c, n], i) => { const k = sp(f, fps, i * 1.6, 13);
          return <div key={i} style={{ width: tw, height: th, borderRadius: 12, overflow: "hidden", border: "3px solid rgba(255,255,255,.75)", transform: `scale(${0.4 + 0.6 * k})`, opacity: k, boxShadow: "0 20px 40px rgba(0,0,0,.5)", position: "relative" }}>
            <OffthreadVideo src={S(`clips/${c}.mp4`)} muted style={{ width: "100%", height: "100%", objectFit: "cover" }} />
            <div style={{ position: "absolute", left: 8, bottom: 8, padding: "2px 12px 5px", borderRadius: 8, background: "rgba(8,22,15,.85)", fontFamily: BN, fontWeight: 700, fontSize: 22, color: K.yel }}>{n}</div></div>; })}
      </div>
    </div>
    <AbsoluteFill style={{ background: "linear-gradient(180deg, rgba(14,31,23,.96) 0%, rgba(14,31,23,.85) 28%, transparent 46%)" }} />
    <div style={{ position: "absolute", left: 0, right: 0, top: 10, display: "flex", justifyContent: "center", gap: 22 }}>
      {G.map(([g, c, d]) => <Pop key={g} d={d}><div style={{ textAlign: "center", padding: "14px 30px 20px", borderRadius: 28, background: "rgba(8,22,15,.92)", border: `4px solid ${c}`, boxShadow: `0 0 40px ${c}55` }}>
        <div style={{ fontFamily: BN, fontWeight: 800, fontSize: 30, color: K.dim }}>প্যাক</div><div style={{ fontFamily: BN, fontWeight: 800, fontSize: g.length > 8 ? 54 : 70, color: c, lineHeight: 1.1, whiteSpace: "nowrap" }}>{g}</div></div></Pop>)}
    </div>
    <div style={{ position: "absolute", left: 0, right: 0, top: 200, textAlign: "center" }}><Slam d={genAt} rot={-2}><div style={{ display: "inline-block", padding: "8px 34px 14px", borderRadius: 999, background: `linear-gradient(180deg, #FFE58A, ${K.gold})`, color: K.ink, fontFamily: BN, fontWeight: 800, fontSize: 46, boxShadow: `0 0 40px ${K.gold}88` }}>গ্রুপের সব বিষয় + সাধারণ সব বিষয়</div></Slam></div>
  </Stage>;
};

/* ================= chalkboard (SSC) / navy board (ADM) playing real lesson cuts ================= */
const SBoard: React.FC<SP> = ({ s, id }) => {
  const f = useCurrentFrame(); const { fps } = useVideoConfig(); const ssc = id === "ssc";
  const cuts: [number, string, string][] = (ssc
    ? [[0, "rickshaw", "চোখে দেখো"], [at(s, 0, "দেখো", 20) + 4, "cube", "চোখে দেখো"], [at(s, 0, "ধাপে", 40), "square", "ধাপে ধাপে বোঝো"], [at(s, 0, "মুখস্থ", 90) - 4, "morph", "বুঝে শেখা"], [at(s, 0, "বুঝে", 120) + 12, "molemap", "বুঝে শেখা"]]
    : [[0, "adm-steps", "শর্টকাট"], [at(s, 0, "শর্টকাট,", 40) + 10, "adm-speed", "শর্টকাট"], [at(s, 0, "ফাঁদ", 70) - 4, "adm-trap", "ফাঁদ চেনা"], [at(s, 0, "সময়", 100) - 4, "adm-bio-trap", "সময় বাঁচানো"]]) as any;
  let ci = 0; cuts.forEach((c, i) => { if (f >= c[0] - 2) ci = i; }); const cur = cuts[ci];
  const kk = sp(f, fps, 0, 16); const W = 960;
  const steps = ssc ? [["চোখে দেখো", K.yel], ["ধাপে ধাপে বোঝো", K.blue], ["বুঝে শেখা", K.green]] : [["শর্টকাট", K.blue], ["ফাঁদ চেনা", K.red], ["সময় বাঁচানো", K.green]];
  return <Stage>
    {!ssc && <div style={{ position: "absolute", left: 0, right: 0, top: 10, textAlign: "center" }}><Pop d={2}><div style={{ fontFamily: BN, fontWeight: 800, fontSize: 112, color: K.yel, lineHeight: 1 }}><span style={{ color: "#fff", fontSize: 80 }}>ভিডিও ক্লাস</span></div></Pop></div>}
    <div style={{ position: "absolute", left: (1080 - W) / 2 - W * 0.018, top: ssc ? 60 : 180, perspective: 2400, transform: `scale(${0.8 + 0.2 * kk})`, opacity: kk }}>
      <div style={{ transform: `rotateY(${3 * Math.sin(f / 50)}deg) rotateX(${3 + 2 * Math.cos(f / 70)}deg)` }}>
        <Board w={W} navy={!ssc}>
          {cuts.map((c: any, i: number) => i === ci ? <Sequence key={i} from={c[0]} layout="none"><Clip src={c[1]} len={150} /><AbsoluteFill style={{ background: "#fff", opacity: interpolate(f - c[0], [0, 5], [0.5, 0], clamp) }} /></Sequence> : null)}
        </Board>
      </div>
    </div>
    <div style={{ position: "absolute", left: 0, right: 0, top: ssc ? 680 : 790, display: "flex", justifyContent: "center", alignItems: "center", gap: 14 }}>
      {steps.map(([t, c], i) => { const on = steps.findIndex((x) => x[0] === cur[2]) >= i || (ssc && i === 0); const k = sp(f, fps, 6 + i * 10, 12);
        return <React.Fragment key={t}>{i > 0 && <span style={{ fontFamily: BN, fontSize: 50, color: K.dim, opacity: k }}>→</span>}
          <div style={{ padding: "8px 24px 14px", borderRadius: 999, background: on ? c : "rgba(8,22,15,.75)", border: `3px solid ${c}`, color: on ? K.ink : c, fontFamily: BN, fontWeight: 800, fontSize: 42, transform: `scale(${(0.5 + 0.5 * k) * (cur[2] === t ? 1.08 : 1)})`, opacity: k, whiteSpace: "nowrap", boxShadow: cur[2] === t ? `0 0 30px ${c}` : undefined }}>{t}</div></React.Fragment>; })}
    </div>
    {ssc && <div style={{ position: "absolute", left: 0, right: 0, top: 800, textAlign: "center" }}><Slam d={at(s, 0, "মুখস্থ", 90)} rot={-3}><div style={{ display: "inline-block", fontFamily: BN, fontWeight: 800, fontSize: 60, color: "#fff" }}><span style={{ textDecoration: `line-through ${K.red} 6px` }}>মুখস্থ</span> নয়, <Y>বুঝে শেখা</Y></div></Slam></div>}
  </Stage>;
};

/* ================= SSC practice: chapter MCQ test (real screen) + live MCQ ================= */
const SPractice: React.FC<SP> = ({ s }) => {
  const f = useCurrentFrame(); const { fps } = useVideoConfig();
  const opts = ["৫", "৫০", "০.৫", "০.০৫"]; const pick = at(s, 0, "উত্তর", 110); const exp = at(s, 0, "ব্যাখ্যাসহ", 125);
  const ck = sp(f, fps, 10, 15);
  return <Stage>
    <div style={{ position: "absolute", left: 40, top: 0 }}><Browser src="shot-quiz-v1.webp" w={1000} d={0} tilt={[12, 14]} zoom={[20, 1.35, 62, 32]} url="aiuniversitybd.com/learn" /></div>
    {/* the same question, live */}
    <div style={{ position: "absolute", left: 90, top: 400, width: 900, transform: `translateY(${(1 - ck) * 200}px) rotate(${-2 + 2 * ck}deg)`, opacity: ck, borderRadius: 28, background: "#FBFAF6", boxShadow: "0 40px 90px rgba(0,0,0,.6)", padding: "26px 34px 30px" }}>
      <div style={{ display: "flex", alignItems: "center", gap: 14 }}><div style={{ padding: "2px 16px 6px", borderRadius: 10, background: K.ink, color: K.yel, fontFamily: BN, fontWeight: 700, fontSize: 28 }}>অধ্যায়ের MCQ টেস্ট</div><div style={{ marginLeft: "auto", display: "flex", alignItems: "center", gap: 8, fontFamily: BN, fontWeight: 700, fontSize: 30, color: "#B42318" }}><Timer size={32} />০০:{bn(String(Math.max(0, 45 - Math.floor(f / 6))).padStart(2, "0"))}</div></div>
      <div style={{ fontFamily: BN, fontWeight: 700, fontSize: 40, color: "#1a2a22", margin: "18px 0 14px" }}>৩.০১১৫ × ১০²³টি অণু কত মোল?</div>
      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 14 }}>
        {opts.map((o, i) => { const right = i === 2; const on = f >= pick && right; const tk = on ? sp(f, fps, pick, 10) : 0;
          return <div key={o} style={{ display: "flex", alignItems: "center", gap: 16, padding: "14px 20px 18px", borderRadius: 16, border: `3px solid ${on ? "#16A34A" : "#D9D6CC"}`, background: on ? "#DCFCE7" : "#fff", fontFamily: BN, fontWeight: 700, fontSize: 38, color: "#1a2a22" }}>
            <div style={{ width: 40, height: 40, borderRadius: "50%", border: `4px solid ${on ? "#16A34A" : "#9A968A"}`, display: "grid", placeItems: "center", background: on ? "#16A34A" : "transparent" }}>{on && <Check size={28} color="#fff" strokeWidth={4} style={{ transform: `scale(${tk})` }} />}</div>{"কখগঘ"[i]}) {o}</div>; })}
      </div>
      {f >= exp && <Pop d={exp} y={20}><div style={{ marginTop: 18, padding: "14px 20px 18px", borderRadius: 16, background: "#EEF6FF", border: "2px solid #BFD6FF", fontFamily: BN, fontSize: 32, color: "#1E3A5F" }}><b>ব্যাখ্যা:</b> ১ মোল = ৬.০২৩ × ১০²³টি অণু, তাই ৩.০১১৫ × ১০²³টি অণু = <b>০.৫ মোল</b></div></Pop>}
    </div>
    <div style={{ position: "absolute", left: 0, right: 0, top: 930, display: "flex", justifyContent: "center", gap: 14 }}>
      <Chip d={at(s, 0, "এমসিকিউ,", 30)} c={K.blue} size={36} I={ListChecks}>MCQ</Chip>
      <Chip d={at(s, 0, "সৃজনশীল", 50)} c={K.pink} size={36} I={PenLine}>সৃজনশীল</Chip>
      <Chip d={at(s, 0, "টেস্ট", 80)} c={K.yel} size={36} I={Timer}>অধ্যায় টেস্ট</Chip>
    </div>
  </Stage>;
};

/* ================= NCTB book in the site ================= */
const SBook: React.FC<SP> = ({ s }) => {
  const f = useCurrentFrame(); const { fps } = useVideoConfig(); const BW = 920, BH = BW * 0.6; const flips = [6, 20, 34];
  const tapAt = at(s, 0, "চাপে", 80); const two = f >= tapAt + 4; const bk = sp(f, fps, 0, 15);
  return <Stage>
    <div style={{ position: "absolute", left: 0, right: 0, top: 0, textAlign: "center" }}><Chip d={4} c={K.green} size={42} I={BadgeCheck}>এনসিটিবি পাঠ্যবই — সাইটের ভেতরেই</Chip></div>
    <div style={{ position: "absolute", left: 80, top: 130, perspective: 2600, transform: `scale(${0.75 + 0.25 * bk})`, opacity: two ? interpolate(f, [tapAt + 4, tapAt + 14], [1, 0.25], clamp) : 1 }}>
      <div style={{ position: "relative", width: BW, height: BH, transform: "rotateX(30deg) rotateZ(-4deg)", transformStyle: "preserve-3d" }}>
        <div style={{ position: "absolute", inset: -18, borderRadius: 20, background: "#3d6b4e", boxShadow: "0 60px 80px rgba(0,0,0,.6)" }} />
        {[0, 1].map((side) => <div key={side} style={{ position: "absolute", left: side * BW / 2, top: 0, width: BW / 2, height: BH, background: "#FBF7EC", borderRadius: side ? "0 10px 10px 0" : "10px 0 0 10px", overflow: "hidden", boxShadow: side ? "inset 18px 0 30px rgba(0,0,0,.18)" : "inset -18px 0 30px rgba(0,0,0,.18)" }}>
          <Img src={S("shots/shot-reader-v1.webp")} style={{ position: "absolute", width: BW * 1.15, left: side ? -BW * 0.56 : -BW * 0.1, top: -BH * 0.04 }} />
        </div>)}
        {flips.map((d, i) => { const p = interpolate(f, [d, d + 14], [0, 180], { ...clamp, easing: Easing.inOut(Easing.cubic) }); if (f < d || p >= 180) return null;
          return <div key={i} style={{ position: "absolute", left: BW / 2, top: 0, width: BW / 2, height: BH, background: "#FFFDF5", transformOrigin: "0 50%", transform: `rotateY(${-p}deg)`, boxShadow: "0 0 30px rgba(0,0,0,.25)", borderRadius: "0 10px 10px 0" }}>
            <div style={{ position: "absolute", inset: "12% 10%", backgroundImage: "repeating-linear-gradient(180deg, rgba(0,0,0,.12) 0 3px, transparent 3px 26px)" }} /></div>; })}
      </div>
    </div>
    {/* highlight + note + bookmark tools */}
    {!two && <div style={{ position: "absolute", left: 0, right: 0, top: 760, display: "flex", justifyContent: "center", gap: 14 }}>
      <Chip d={40} I={Highlighter} c={K.yel} size={38}>দাগ টানো</Chip><Chip d={50} I={StickyNote} c={K.pink} size={38}>নোট</Chip><Chip d={60} I={Bookmark} c={K.blue} size={38}>বুকমার্ক</Chip></div>}
    {/* tap → that page's class pops out */}
    {f >= tapAt - 6 && (() => { const k = sp(f, fps, tapAt + 4, 13); const tp = interpolate(f, [tapAt - 6, tapAt], [0, 1], clamp);
      return <>
        {!two && <div style={{ position: "absolute", left: 520, top: 450, width: 90, height: 90, borderRadius: "50%", border: `6px solid ${K.yel}`, transform: `scale(${0.5 + tp})`, opacity: 1 - tp * 0.6, boxShadow: `0 0 30px ${K.yel}` }} />}
        {two && <div style={{ position: "absolute", left: 110, top: 200, transform: `scale(${0.4 + 0.6 * k}) rotate(${-2 * k}deg)`, opacity: k, transformOrigin: "50% 60%" }}>
          <Board w={820}><Clip src="molemap" from={tapAt} len={120} /></Board>
          <div style={{ position: "absolute", top: -40, left: 20 }}><Chip d={tapAt + 8} c={K.green} size={40} I={Clapperboard}>সেই পাতারই ক্লাস</Chip></div></div>}
      </>; })()}
  </Stage>;
};

/* ================= এআই শিক্ষক chat (+ progress meter in ADM) ================= */
const Meter: React.FC<{ d: number; v: number }> = ({ d, v }) => {
  const f = useCurrentFrame(); const m = interpolate(f, [d, d + 36], [0, v], { ...clamp, easing: ease });
  return <svg width={240} height={140} viewBox="0 0 220 130"><path d="M20 115 A 90 90 0 0 1 200 115" fill="none" stroke="rgba(255,255,255,.15)" strokeWidth={22} strokeLinecap="round" />
    <path d="M20 115 A 90 90 0 0 1 200 115" fill="none" stroke={K.yel} strokeWidth={22} strokeLinecap="round" strokeDasharray={283} strokeDashoffset={283 * (1 - m)} />
    <text x={110} y={108} textAnchor="middle" fontFamily={BN} fontWeight={800} fontSize={40} fill="#fff">{bn(Math.round(m * 100))}%</text></svg>;
};
const SGuru: React.FC<SP> = ({ s, id }) => {
  const f = useCurrentFrame(); const { fps } = useVideoConfig(); const ssc = id === "ssc";
  const chatAt = 4; const photoAt = ssc ? at(s, 0, "ছবি", 60) - 4 : 30; const ansAt = photoAt + 26;
  const progAt = ssc ? 1e9 : at(s, 0, "প্রগ্রেস", 70);
  const steps = ["9x² − 30xy + 25y²", "= (3x)² − 2·(3x)·(5y) + (5y)²", "= (3x − 5y)²"];
  const PW = 860, k = sp(f, fps, chatAt, 15);
  const shrink = f >= progAt ? sp(f, fps, progAt, 15) : 0;
  return <Stage>
    <AbsoluteFill style={{ background: "linear-gradient(180deg, rgba(5,11,20,.7), rgba(10,26,42,.4))", opacity: interpolate(f, [0, 10], [0, 1], clamp) }} />
    <div style={{ position: "absolute", left: 60, top: 0, display: "flex", alignItems: "center", gap: 18 }}>
      <Moon size={70} color={K.yel} fill={K.yel} style={{ filter: `drop-shadow(0 0 24px ${K.yel})` }} />
      <div style={{ fontFamily: MATH, fontSize: 84, color: "#fff", fontVariantNumeric: "tabular-nums" }}>02:{String(Math.min(59, 14 + Math.floor(f / 10))).padStart(2, "0")}</div>
      <Pop d={6}><div style={{ fontFamily: BN, fontWeight: 800, fontSize: 56, color: "#fff", marginLeft: 10 }}>আটকে গেছ?</div></Pop>
    </div>
    <div style={{ position: "absolute", left: 110, top: 130, width: PW, transform: `translateX(${(1 - k) * 200}px) scale(${1 - 0.25 * shrink})`, transformOrigin: "0% 0%", opacity: k, borderRadius: 30, overflow: "hidden", background: "#F7F5EF", boxShadow: "0 60px 120px rgba(0,0,0,.6)" }}>
      <div style={{ display: "flex", alignItems: "center", gap: 18, padding: "18px 26px", background: "#16382A" }}>
        <Img src={S("shots/guru-math.jpg")} style={{ width: 70, height: 70, borderRadius: "50%", border: "3px solid #fff" }} />
        <div><div style={{ fontFamily: BN, fontWeight: 800, fontSize: 34, color: "#fff" }}>গণিত স্যার</div><div style={{ display: "inline-block", marginTop: 2, padding: "1px 12px 4px", borderRadius: 8, background: K.yel, fontFamily: BN, fontWeight: 700, fontSize: 22, color: K.ink }}>এআই শিক্ষক</div></div>
        <div style={{ marginLeft: "auto", width: 16, height: 16, borderRadius: "50%", background: "#3DDC97", boxShadow: "0 0 12px #3DDC97" }} />
      </div>
      <div style={{ padding: 24, height: 560, display: "flex", flexDirection: "column", gap: 16 }}>
        <Pop d={chatAt + 8} y={30} style={{ alignSelf: "flex-start", maxWidth: "88%" }}><div style={{ padding: "12px 22px 16px", borderRadius: "22px 22px 22px 6px", background: "#fff", fontFamily: BN, fontSize: 30, color: "#223", boxShadow: "0 4px 14px rgba(0,0,0,.08)" }}>যেকোনো প্রশ্ন করো — লিখে বা বইয়ের পাতার ছবি দিয়ে।</div></Pop>
        {f >= photoAt && <Pop d={photoAt} y={40} style={{ alignSelf: "flex-end" }}>
          <div style={{ padding: 10, borderRadius: "22px 22px 6px 22px", background: "#1B5E43" }}>
            <div style={{ position: "relative", width: PW * 0.5, height: PW * 0.22, borderRadius: 14, overflow: "hidden" }}><Img src={S("shots/shot-lesson-v1.webp")} style={{ position: "absolute", width: PW * 1.25, left: -PW * 0.32, top: -PW * 0.1 }} />
              <div style={{ position: "absolute", inset: 0, background: "#fff", opacity: interpolate(f - photoAt, [0, 6], [0.9, 0], clamp) }} /></div>
            <div style={{ display: "flex", alignItems: "center", gap: 10, padding: "8px 8px 4px", fontFamily: BN, fontSize: 28, color: "#fff" }}><Camera size={28} /> এই অঙ্কটা বুঝিনি</div>
          </div></Pop>}
        {f >= photoAt + 10 && f < ansAt && <div style={{ alignSelf: "flex-start", display: "flex", gap: 8, padding: "18px 24px", background: "#fff", borderRadius: 20 }}>{[0, 1, 2].map((i) => <div key={i} style={{ width: 14, height: 14, borderRadius: "50%", background: "#1B5E43", opacity: 0.3 + 0.7 * Math.abs(Math.sin((f + i * 5) / 6)) }} />)}</div>}
        {f >= ansAt && <div style={{ alignSelf: "flex-start", width: "94%", padding: "14px 24px 18px", borderRadius: "22px 22px 22px 6px", background: "#fff", boxShadow: "0 4px 14px rgba(0,0,0,.08)" }}>
          <div style={{ fontFamily: BN, fontSize: 28, color: "#335", marginBottom: 6 }}>এটা পূর্ণবর্গ — ধাপে ধাপে দেখো:</div>
          {steps.map((t, i) => { const d = ansAt + 6 + i * 12; return f >= d ? <div key={i} style={{ fontFamily: MATH, fontSize: 36, color: i === 2 ? "#1B5E43" : "#123", fontWeight: i === 2 ? 700 : 400, opacity: interpolate(f, [d, d + 8], [0, 1], clamp), padding: "3px 0" }}>{t}{i === 2 && <Check size={32} color="#1B5E43" style={{ marginLeft: 10, verticalAlign: "middle" }} />}</div> : null; })}
        </div>}
      </div>
      <div style={{ padding: "0 26px 14px", fontFamily: BN, fontSize: 20, color: "#889" }}>দৃশ্যটি উদাহরণ · উত্তর দেয় এআই</div>
    </div>
    {f >= progAt && <Pop d={progAt + 4} style={{ position: "absolute", right: 50, top: 560 }}>
      <div style={{ width: 400, padding: "20px 24px", borderRadius: 28, background: "rgba(4,11,24,.92)", border: `3px solid ${K.yel}`, boxShadow: "0 30px 60px rgba(0,0,0,.5)", textAlign: "center" }}>
        <div style={{ display: "flex", alignItems: "center", justifyContent: "center", gap: 10, fontFamily: BN, fontWeight: 800, fontSize: 36, color: "#fff" }}><ChartNoAxesCombined size={38} color={K.yel} />প্রগ্রেস রিপোর্ট</div>
        <Meter d={progAt + 8} v={0.64} />
        {[["জীববিজ্ঞান", 0.82, K.green], ["রসায়ন", 0.58, K.yel], ["পদার্থ", 0.31, K.red]].map(([n, v, c], i) => { const w = interpolate(f, [progAt + 14 + i * 6, progAt + 40 + i * 6], [0, v as number], { ...clamp, easing: ease });
          return <div key={n as string} style={{ display: "flex", alignItems: "center", gap: 12, marginTop: 10 }}><div style={{ width: 130, textAlign: "left", fontFamily: BN, fontSize: 26, color: K.dim }}>{n}</div><div style={{ flex: 1, height: 18, borderRadius: 9, background: "rgba(255,255,255,.12)" }}><div style={{ width: `${w * 100}%`, height: "100%", borderRadius: 9, background: c as string }} /></div></div>; })}
        <div style={{ marginTop: 10, fontFamily: BN, fontSize: 22, color: K.red }}>দুর্বল: পদার্থ</div>
        <div style={{ fontFamily: BN, fontSize: 18, color: "rgba(244,241,232,.5)" }}>সংখ্যাগুলো উদাহরণ</div>
      </div></Pop>}
  </Stage>;
};

/* ================= SSC progress: real dashboard + widgets ================= */
const SProgress: React.FC<SP> = ({ s }) => {
  const f = useCurrentFrame(); const weakAt = at(s, 0, "দুর্বল", 30); const repAt = at(s, 0, "রিপোর্টে", 60);
  return <Stage>
    <div style={{ position: "absolute", left: 40, top: 0 }}><Browser src="shot-dash-v1.webp" w={1000} d={0} tilt={[12, -12]} url="aiuniversitybd.com/academy">
      <Ring x={53.5} y={11} w={44} h={33} d={at(s, 0, "শেষ,", 20)} label="কতটা শেষ" c={K.green} />
    </Browser></div>
    <div style={{ position: "absolute", left: 0, right: 0, top: 690, display: "flex", justifyContent: "center", gap: 26 }}>
      <Pop d={weakAt}><div style={{ width: 300, height: 250, borderRadius: 28, background: "rgba(8,22,15,.9)", border: `3px solid ${K.yel}`, display: "grid", placeItems: "center", boxShadow: "0 20px 40px rgba(0,0,0,.4)" }}><Meter d={weakAt} v={0.72} /><div style={{ fontFamily: BN, fontWeight: 700, fontSize: 28, color: K.dim, marginTop: -30 }}>A+ প্রস্তুতি মিটার</div></div></Pop>
      <Pop d={weakAt + 8}><div style={{ width: 300, height: 250, borderRadius: 28, background: "rgba(8,22,15,.9)", border: `3px solid ${K.red}`, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 8, boxShadow: "0 20px 40px rgba(0,0,0,.4)" }}><TriangleAlert size={60} color={K.red} /><div style={{ fontFamily: BN, fontWeight: 800, fontSize: 40, color: "#fff" }}>দুর্বল অধ্যায়</div><div style={{ fontFamily: BN, fontSize: 28, color: K.dim }}>আবার রিভিশন</div></div></Pop>
      <Pop d={repAt}><div style={{ width: 300, height: 250, borderRadius: 28, background: "rgba(8,22,15,.9)", border: `3px solid ${K.orange}`, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 8, boxShadow: "0 20px 40px rgba(0,0,0,.4)" }}><Flame size={60} color={K.orange} /><div style={{ fontFamily: BN, fontWeight: 800, fontSize: 56, color: "#fff" }}>{bn(Math.min(12, Math.max(0, Math.floor((f - repAt) / 2))))} দিন</div><div style={{ fontFamily: BN, fontSize: 28, color: K.dim }}>টানা পড়া</div></div></Pop>
    </div>
    <div style={{ position: "absolute", left: 0, right: 0, top: 960, textAlign: "center", fontFamily: BN, fontSize: 22, color: "rgba(244,241,232,.55)" }}>পাশের সংখ্যাগুলো উদাহরণ — তোমার নিজের পড়া থেকেই ভরে</div>
  </Stage>;
};

/* ================= ADM: 5 tracks ================= */
const STracks: React.FC<SP> = ({ s }) => {
  const f = useCurrentFrame(); const { fps } = useVideoConfig();
  const T: [string, string, string, React.FC<any>, number][] = [["medical", "মেডিকেল", "এমবিবিএস · বিডিএস", Stethoscope, at(s, 0, "মেডিকেল,", 0)], ["engineering", "ইঞ্জিনিয়ারিং", "বুয়েট · চুয়েট · কুয়েট · রুয়েট", Wrench, at(s, 0, "ইঞ্জিনিয়ারিং,", 24)], ["varsity-sci", "বিশ্ববিদ্যালয় · বিজ্ঞান", "ঢাবি, গুচ্ছ ও অন্যান্য", FlaskConical, at(s, 0, "বিজ্ঞান,", 85)], ["varsity-hum", "বিশ্ববিদ্যালয় · মানবিক", "কলা, আইন ও সামাজিক বিজ্ঞান", BookOpen, at(s, 0, "মানবিক", 106)], ["varsity-biz", "বিশ্ববিদ্যালয় · ব্যবসায়", "ব্যবসায় শিক্ষা ইউনিট", Briefcase, at(s, 0, "ব্যবসায়", 128)]];
  const packAt = at(s, 0, "বেছে", 190);
  return <Stage>
    {T.map(([img, t, sub, I, d], i) => { const k = sp(f, fps, d, 13); if (f < d) return null;
      return <div key={img} style={{ position: "absolute", left: 50, top: i * 172, width: 980, height: 154, display: "flex", alignItems: "center", borderRadius: 24, overflow: "hidden", background: "rgba(4,11,24,.9)", border: "3px solid rgba(191,214,255,.5)", boxShadow: "0 20px 40px rgba(0,0,0,.45)", transform: `translateX(${(1 - k) * (i % 2 ? 600 : -600)}px)`, opacity: Math.min(1, k * 2) }}>
        <div style={{ width: 250, height: "100%", position: "relative", overflow: "hidden" }}><Img src={S(`shots/${img}.jpg`)} style={{ width: "100%", height: "100%", objectFit: "cover", transform: `scale(${1.1 + 0.05 * Math.sin((f + i * 20) / 30)})` }} /></div>
        <div style={{ padding: "0 28px", flex: 1 }}><div style={{ display: "flex", alignItems: "center", gap: 14, fontFamily: BN, fontWeight: 800, fontSize: 48, color: "#fff" }}><I size={44} color={K.yel} />{t}</div><div style={{ fontFamily: BN, fontSize: 30, color: K.dim, marginTop: 4 }}>{sub}</div></div>
        <div style={{ width: 70, height: 70, marginRight: 26, borderRadius: "50%", background: K.green, display: "grid", placeItems: "center", transform: `scale(${sp(f, fps, d + 8, 10)})` }}><Check size={44} color={K.ink} strokeWidth={4} /></div>
      </div>; })}
    <div style={{ position: "absolute", left: 0, right: 0, top: 880, textAlign: "center" }}><Slam d={packAt} rot={-3}><div style={{ display: "inline-block", padding: "8px 40px 14px", borderRadius: 999, background: `linear-gradient(180deg, #FFE58A, ${K.gold})`, color: K.ink, fontFamily: BN, fontWeight: 800, fontSize: 56, boxShadow: `0 0 40px ${K.gold}88` }}>যে ট্র্যাক তোমার লক্ষ্য · সেই প্যাক</div></Slam></div>
  </Stage>;
};

/* ================= ADM: HSC subjects orbit ================= */
const SHsc: React.FC<SP> = ({ s }) => {
  const f = useCurrentFrame(); const { fps } = useVideoConfig(); const k = sp(f, fps, 2, 14);
  const subj: [string, string, string][] = [["পদার্থবিজ্ঞান", "পদার্থ,", K.blue], ["রসায়ন", "রসায়ন,", K.pink], ["জীববিজ্ঞান", "জীববিজ্ঞান,", K.green], ["উচ্চতর গণিত", "উচ্চতর", K.yel], ["English", "ইংরেজি", K.orange], ["বাংলা", "বাংলা।", "#C9B6FF"]];
  return <Stage>
    <svg width={1080} height={1000} style={{ position: "absolute" }}><ellipse cx={540} cy={470} rx={430} ry={330} fill="none" stroke={K.faint} strokeWidth={4} strokeDasharray="14 16" /></svg>
    <div style={{ position: "absolute", left: 540, top: 470, transform: `translate(-50%,-50%) scale(${0.5 + 0.5 * k})`, opacity: k }}>
      <div style={{ width: 380, height: 380, borderRadius: "50%", background: "radial-gradient(circle at 35% 30%, #2B5BA8, #0B1E3F)", border: `6px solid ${K.yel}`, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", boxShadow: `0 0 ${60 + 20 * Math.sin(f / 6)}px ${K.blue}66` }}>
        <GraduationCap size={110} color={K.yel} /><div style={{ fontFamily: BN, fontWeight: 800, fontSize: 82, color: "#fff", lineHeight: 1.1 }}>এইচএসসি</div><div style={{ fontFamily: BN, fontSize: 32, color: K.dim }}>একাদশ-দ্বাদশ</div></div></div>
    {subj.map(([t, w, c], i) => { const d = at(s, 0, w, 30 + i * 20); if (f < d) return null; const kk = sp(f, fps, d, 12); const ang = (i / 6) * Math.PI * 2 - Math.PI / 2 + f * 0.006;
      const x = 540 + Math.cos(ang) * 430, y = 470 + Math.sin(ang) * 330;
      return <div key={t} style={{ position: "absolute", left: x, top: y, transform: `translate(-50%,-50%) scale(${kk})` }}><div style={{ padding: "10px 26px 16px", borderRadius: 999, background: c, color: K.ink, fontFamily: BN, fontWeight: 800, fontSize: 42, whiteSpace: "nowrap", boxShadow: `0 0 30px ${c}88, 0 14px 30px rgba(0,0,0,.4)` }}>{t}</div></div>; })}
    <div style={{ position: "absolute", left: 0, right: 0, top: 900, textAlign: "center" }}><Pop d={at(s, 0, "এইচএসসির", 30) + 4}><div style={{ fontFamily: BN, fontWeight: 700, fontSize: 40, color: K.dim }}>ট্র্যাক অনুযায়ী এইচএসসির বিষয় — <Y>একই প্যাকে</Y></div></Pop></div>
  </Stage>;
};

/* ================= ADM: question bank + mock test ================= */
const SExam: React.FC<SP> = ({ s }) => {
  const f = useCurrentFrame(); const { fps } = useVideoConfig();
  const qAt = at(s, 0, "দেড়", 0), pyAt = at(s, 0, "বিগত", 60), negAt = at(s, 0, "নেগেটিভ", 100), mockAt = at(s, 0, "মক", 140);
  const R = 90, C = 2 * Math.PI * R; const tl = interpolate(f, [mockAt, mockAt + 90], [1, 0.7], clamp);
  return <Stage>
    <div style={{ position: "absolute", left: 40, top: 0 }}><Browser src="exam-d.jpg" w={1000} d={0} tilt={[12, 14]} ar={9 / 16} url="aiuniversitybd.com/exam?adm=1" zoom={[10, 1.3, 10, 40]} /></div>
    <div style={{ position: "absolute", left: 60, top: 640 }}><Pop d={qAt + 6}><div style={{ padding: "14px 30px 18px", borderRadius: 26, background: "rgba(4,11,24,.92)", border: `4px solid ${K.yel}`, boxShadow: "0 20px 40px rgba(0,0,0,.5)" }}>
      <div style={{ fontFamily: BN, fontWeight: 800, fontSize: 96, color: K.yel, lineHeight: 1 }}><Count to={1500} d={qAt + 6} dur={30} />+</div><div style={{ fontFamily: BN, fontWeight: 700, fontSize: 34, color: "#fff" }}>যাচাই করা প্রশ্ন</div></div></Pop></div>
    <div style={{ position: "absolute", left: 470, top: 640, display: "flex", flexDirection: "column", gap: 14 }}>
      <Chip d={pyAt} c={K.blue} size={38} I={History}>বিগত বছরের প্রশ্ন</Chip>
      <Chip d={mockAt} c={K.green} size={38} I={Timer}>পূর্ণ মক টেস্ট</Chip>
    </div>
    {/* OMR + timer */}
    {f >= mockAt - 6 && <Pop d={mockAt - 6} style={{ position: "absolute", right: 50, top: 400 }}>
      <svg width={220} height={220}><circle cx={110} cy={110} r={R} fill="rgba(4,11,24,.9)" stroke="rgba(255,255,255,.15)" strokeWidth={16} /><circle cx={110} cy={110} r={R} fill="none" stroke={K.green} strokeWidth={16} strokeLinecap="round" strokeDasharray={C} strokeDashoffset={C * (1 - tl)} transform="rotate(-90 110 110)" />
        <text x={110} y={124} textAnchor="middle" fontFamily={BN} fontWeight={800} fontSize={44} fill="#fff">{bn(String(Math.floor(tl * 60)))}:{bn(String(Math.floor((tl * 3600) % 60)).padStart(2, "0"))}</text></svg>
    </Pop>}
    {f >= negAt && <Slam d={negAt} rot={-10} style={{ position: "absolute", right: 60, top: 820 }}><div style={{ padding: "6px 26px 12px", border: `6px solid ${K.red}`, borderRadius: 16, color: K.red, background: "rgba(30,6,6,.85)", fontFamily: BN, fontWeight: 800, fontSize: 46 }}>ভুলে −০.২৫</div></Slam>}
    {f >= mockAt && <div style={{ position: "absolute", left: 470, top: 790, display: "grid", gridTemplateColumns: "repeat(4, 44px)", gap: 10 }}>
      {Array.from({ length: 12 }).map((_, i) => { const r = Math.floor(i / 4); const pick = [1, 3, 0][r]; const on = i % 4 === pick && f >= mockAt + 8 + r * 10; return <div key={i} style={{ width: 44, height: 44, borderRadius: "50%", border: `3px solid ${K.chalk}`, background: on ? K.chalk : "transparent", display: "grid", placeItems: "center", fontFamily: BN, fontSize: 22, color: on ? K.ink : K.dim }}>{"কখগঘ"[i % 4]}</div>; })}
    </div>}
  </Stage>;
};

/* ================= ADM: admission guide (real screen) ================= */
const SGuide: React.FC<SP> = ({ s }) => {
  const f = useCurrentFrame();
  return <Stage>
    <div style={{ position: "absolute", left: 40, top: 0 }}><Browser src="guide-d.jpg" w={1000} d={0} tilt={[12, -14]} ar={9 / 16} url="aiuniversitybd.com/admission/guide" zoom={[at(s, 0, "কোথায়", 40), 1.5, 30, 100]}>
      <Ring x={55} y={78} w={43} h={11} d={at(s, 0, "কবে,", 20)} c={K.yel} label="কোন পরীক্ষা কবে" side="t" />
    </Browser></div>
    <div style={{ position: "absolute", left: 0, right: 0, top: 680, display: "flex", flexWrap: "wrap", justifyContent: "center", gap: 16, padding: "0 60px" }}>
      <Chip d={at(s, 0, "কবে,", 20)} c={K.yel} size={42} I={CalendarDays}>পরীক্ষার তারিখ</Chip>
      <Chip d={at(s, 0, "আবেদন", 60)} c={K.green} size={42} I={MapPin}>কোথায় আবেদন করা যাবে</Chip>
      <Chip d={at(s, 0, "গাইডে।", 100)} c={K.blue} size={42} I={BadgeCheck}>অফিশিয়াল সার্কুলার থেকে</Chip>
    </div>
    {f < 0 ? null : null}
  </Stage>;
};

/* ================= app + web ================= */
const Store: React.FC<{ d: number; I: React.FC<any>; top: string; name: string }> = ({ d, I, top, name }) => (
  <Pop d={d} from={0.3}><div style={{ display: "flex", alignItems: "center", gap: 14, padding: "12px 26px 14px 20px", borderRadius: 18, background: "#000", border: "2px solid rgba(255,255,255,.6)", boxShadow: "0 14px 30px rgba(0,0,0,.45)" }}>
    <I size={46} color="#fff" /><div><div style={{ fontFamily: BN, fontSize: 22, color: "#ccc", lineHeight: 1.1 }}>{top}</div><div style={{ fontFamily: "Inter, Arial", fontWeight: 700, fontSize: 36, color: "#fff", lineHeight: 1.1 }}>{name}</div></div></div></Pop>
);
const SApp: React.FC<SP> = ({ s, id }) => {
  const f = useCurrentFrame(); const ssc = id === "ssc";
  return <Stage>
    <div style={{ position: "absolute", left: 300, top: 40, opacity: 0.95 }}><Browser src={ssc ? "shot-lesson-v1.webp" : "learn-d.jpg"} w={740} d={at(s, 0, ssc ? "কম্পিউটার" : "ওয়েব", 40) - 4} tilt={[8, -18]} ar={ssc ? 10 / 16 : 9 / 16} /></div>
    <div style={{ position: "absolute", left: 60, top: 0 }}><Phone src={ssc ? "home-v1.webp" : "subject-v1.webp"} h={700} d={0} rot={-6} /></div>
    <div style={{ position: "absolute", left: 420, top: 470 }}><Phone src="library-v1.webp" h={420} d={at(s, 0, "আইফোন", 20)} rot={5} /></div>
    <div style={{ position: "absolute", left: 0, right: 0, top: 760, display: "flex", justifyContent: "center", gap: 16, flexWrap: "wrap" }}>
      <Store d={at(s, 0, "অ্যান্ড্রয়েড,", 0)} I={Download} top="ডাউনলোড করুন" name="Google Play" />
      <Store d={at(s, 0, "আইফোন", 20)} I={Smartphone} top="ডাউনলোড করুন" name="App Store" />
      <Store d={at(s, 0, ssc ? "কম্পিউটার" : "ওয়েব", 40)} I={Globe} top="ব্রাউজারে" name="ওয়েবে" />
    </div>
  </Stage>;
};

/* ================= price ================= */
const SPrice: React.FC<SP> = ({ s, id }) => {
  const f = useCurrentFrame(); const { fps } = useVideoConfig(); const ssc = id === "ssc";
  const oAt = at(s, 1, ssc ? "পাঁচ" : "দশ", 0); const pAt = at(s, 1, "নয়শো", 70); const dAt = at(s, 2, undefined, 0);
  const inc = ssc ? [["গ্রুপের সব বিষয়", Clapperboard], ["সাধারণ সব বিষয়", BookOpen], ["MCQ · সৃজনশীল · টেস্ট", ListChecks], ["এআই শিক্ষক", Bot], ["প্রগ্রেস রিপোর্ট", ChartNoAxesCombined]]
    : [["তোমার ভর্তি ট্র্যাক", GraduationCap], ["ট্র্যাকের এইচএসসি বিষয়", BookOpen], ["প্রশ্নব্যাংক ও মক টেস্ট", ListChecks], ["ভর্তি গাইড", CalendarDays], ["এআই শিক্ষক", Bot]];
  const burst = f >= pAt ? f - pAt : -1; const strike = interpolate(f, [oAt + 10, oAt + 20], [0, 1], { ...clamp, easing: ease });
  return <Stage>
    <AbsoluteFill style={{ opacity: 0.5, background: `repeating-conic-gradient(from ${f * 0.6}deg at 50% 40%, rgba(255,200,69,.16) 0deg 5deg, transparent 5deg 15deg)`, maskImage: "radial-gradient(circle at 50% 40%, #000 0%, transparent 60%)", WebkitMaskImage: "radial-gradient(circle at 50% 40%, #000 0%, transparent 60%)" }} />
    <div style={{ position: "absolute", left: 0, right: 0, top: 0, textAlign: "center" }}><Chip d={4} c={K.green} size={42} I={Check}>{ssc ? "এক প্যাক = তোমার গ্রুপের সব বিষয়" : "তোমার ট্র্যাক + এইচএসসি · পুরো ১ বছর"}</Chip></div>
    <div style={{ position: "absolute", left: 0, right: 0, top: 108, textAlign: "center" }}><Pop d={oAt}><div style={{ display: "inline-block", position: "relative", fontFamily: BN, fontWeight: 800, fontSize: 96, color: "rgba(244,241,232,.72)", lineHeight: 1.1 }}>
      {ssc ? "৳৫,০০০" : "৳১০,০০০"}<div style={{ position: "absolute", left: -10, top: "52%", height: 10, width: `calc(${strike * 100}% + 20px)`, background: K.red, borderRadius: 6, transform: "rotate(-6deg)", boxShadow: `0 0 18px ${K.red}` }} /></div></Pop></div>
    {burst >= 0 && Array.from({ length: 26 }).map((_, i) => { const a = (i / 26) * Math.PI * 2; const r = interpolate(burst, [0, 24], [40, 480 + random(`r${i}`) * 120], { ...clamp, easing: ease }); const o = interpolate(burst, [0, 6, 30], [0, 1, 0], clamp);
      return <div key={i} style={{ position: "absolute", left: 540 + Math.cos(a) * r - 22, top: 380 + Math.sin(a) * r * 0.75 - 22, width: 44, height: 44, borderRadius: "50%", background: `radial-gradient(circle at 35% 30%, #FFF2B0, ${K.gold} 50%, ${K.gold2})`, opacity: o, display: "grid", placeItems: "center", fontFamily: BN, fontWeight: 800, fontSize: 24, color: "#7A4D00" }}>৳</div>; })}
    <div style={{ position: "absolute", left: 0, right: 0, top: 236, textAlign: "center" }}>
      <Slam d={pAt}><div style={{ fontFamily: BN, fontWeight: 800, fontSize: 250, lineHeight: 1, color: K.gold, textShadow: `0 0 ${50 + 20 * Math.sin(f / 5)}px ${K.gold}aa, 0 14px 0 #8A5A00, 0 30px 50px rgba(0,0,0,.6)` }}>৳৯৯৯</div></Slam>
      <Pop d={pAt + 8}><div style={{ fontFamily: BN, fontWeight: 800, fontSize: 62, color: "#fff", marginTop: 4 }}>/ পুরো ১ বছর</div></Pop>
      <Pop d={pAt + 16}><div style={{ display: "inline-block", marginTop: 10, padding: "6px 26px 10px", borderRadius: 14, border: `3px solid ${K.yel}`, fontFamily: BN, fontWeight: 800, fontSize: 38, color: K.yel, opacity: 0.75 + 0.25 * Math.sin(f / 4) }}>⏳ সীমিত সময়ের অফার</div></Pop>
    </div>
    {dAt < 1e8 && <div style={{ position: "absolute", left: 0, right: 0, top: 722, textAlign: "center" }}><Slam d={dAt} rot={-3}><div style={{ display: "inline-block", padding: "6px 32px 12px", borderRadius: 20, background: K.red, color: "#fff", fontFamily: BN, fontWeight: 800, fontSize: 48, boxShadow: "0 16px 40px rgba(0,0,0,.5)" }}>দিনে ৩ টাকারও কম <span style={{ fontSize: 26, fontWeight: 600, opacity: 0.85 }}>(৯৯৯ ÷ ৩৬৫ ≈ ২.৭৪)</span></div></Slam></div>}
    <div style={{ position: "absolute", left: 0, right: 0, top: 830, display: "flex", flexWrap: "wrap", justifyContent: "center", gap: 12, padding: "0 40px" }}>
      {inc.map(([t, I], i) => <Chip key={t as string} d={at(s, 0, undefined, 0) + 10 + i * 6} c={K.green} size={30} I={I as any} dark>{t}</Chip>)}
    </div>
  </Stage>;
};

/* ================= CTA end card ================= */
const SCta: React.FC<SP & { url: string }> = ({ s, id, url }) => {
  const f = useCurrentFrame(); const { fps } = useVideoConfig(); const ssc = id === "ssc"; const k = sp(f, fps, 0, 15);
  const ty = Math.floor(interpolate(f, [16, 50], [0, url.length], clamp));
  return <Stage>
    <div style={{ position: "absolute", left: 0, right: 0, top: 0, textAlign: "center", opacity: k, transform: `scale(${0.85 + 0.15 * k})` }}>
      <div style={{ display: "flex", alignItems: "center", justifyContent: "center", gap: 20 }}><Img src={staticFile("brand/logo-dark.png")} style={{ height: 88 }} /><div style={{ width: 4, height: 64, background: K.dim }} /><div style={{ fontFamily: TIRO, fontSize: 60, color: K.chalk }}>{ssc ? "একাডেমি" : "ভর্তি প্রস্তুতি"}</div></div>
      <div style={{ fontFamily: TIRO, fontSize: ssc ? 104 : 116, color: "#fff", marginTop: 20, lineHeight: 1.15 }}>{ssc ? "মিশন এসএসসি" : "ভর্তি প্রস্তুতি"}</div>
      <div style={{ fontFamily: BN, fontWeight: 700, fontSize: 46, color: K.yel, marginTop: 4 }}>{ssc ? "লক্ষ্য গোল্ডেন A+" : "এইচএসসি + মেডিকেল · ইঞ্জিনিয়ারিং · বিশ্ববিদ্যালয়"}</div>
    </div>
    <div style={{ position: "absolute", left: 0, right: 0, top: 400, display: "flex", justifyContent: "center", alignItems: "baseline", gap: 18 }}>
      <Pop d={3}><span style={{ fontFamily: BN, fontWeight: 700, fontSize: 52, color: "rgba(244,241,232,.6)", textDecoration: `line-through ${K.red} 6px` }}>{ssc ? "৳৫,০০০" : "৳১০,০০০"}</span></Pop>
      <Pop d={6}><span style={{ fontFamily: BN, fontWeight: 800, fontSize: 150, color: K.gold, textShadow: `0 0 40px ${K.gold}88, 0 8px 0 #8A5A00` }}>৳৯৯৯</span></Pop>
      <Pop d={10}><span style={{ fontFamily: BN, fontWeight: 800, fontSize: 56, color: "#fff" }}>/ ১ বছর</span></Pop>
    </div>
    <div style={{ position: "absolute", left: 0, right: 0, top: 610, textAlign: "center" }}><Slam d={12}>
      <div style={{ display: "inline-block", padding: "16px 64px 24px", borderRadius: 999, background: `linear-gradient(180deg, #FFE58A, ${K.gold})`, color: K.ink, fontFamily: BN, fontWeight: 800, fontSize: 68, boxShadow: `0 0 ${50 + 25 * Math.sin(f / 6)}px ${K.gold}aa`, transform: `scale(${1 + 0.035 * Math.sin(f / 5)})` }}>{ssc ? "আজই ভর্তি হও" : "আজই শুরু করো"} →</div></Slam></div>
    <div style={{ position: "absolute", left: 0, right: 0, top: 780, textAlign: "center", height: 80 }}>{ty > 0 && <span style={{ display: "inline-block", padding: "8px 30px 12px", borderRadius: 16, background: "rgba(255,255,255,.96)", fontFamily: BN, fontWeight: 700, fontSize: 46, color: K.ink }}>{url.slice(0, ty)}<span style={{ opacity: f % 20 < 10 ? 1 : 0 }}>|</span></span>}</div>
    <div style={{ position: "absolute", left: 0, right: 0, top: 880, textAlign: "center" }}><Pop d={40}><div style={{ fontFamily: BN, fontWeight: 600, fontSize: 30, color: K.dim }}>অ্যাপ ও ওয়েবে · বিকাশ · নগদ · কার্ড</div></Pop></div>
    <div style={{ position: "absolute", left: 30, right: 30, top: 945, textAlign: "center", fontFamily: BN, fontSize: 20, color: "rgba(244,241,232,.5)" }}>ভিডিওর শিক্ষক ও কণ্ঠ এআই-তৈরি · AI University সরকারি বা শিক্ষা বোর্ডের প্রতিষ্ঠান নয় · ফলাফলের নিশ্চয়তা নয়</div>
  </Stage>;
};

/* ---------------- captions under the stage ---------------- */
const Caption: React.FC<{ s: Scene }> = ({ s }) => {
  const f = useCurrentFrame(); const { height } = useVideoConfig(); const top = height > 1500 ? 1335 : 1110;
  const b = s.beats.filter((x) => f >= x.a - 2).pop(); if (!b || b.nocap || f > b.b + 4) return null;
  const text = b.cap || b.t; const phrases = text.split(/(?<=[।?!—,])\s+/).reduce((acc: string[], p) => { const L = acc[acc.length - 1]; if (L && (L + p).replace(/\*/g, "").length < 30) acc[acc.length - 1] = L + " " + p; else acc.push(p); return acc; }, []);
  const tot = text.replace(/\*/g, "").length || 1; let acc = 0;
  const ph = phrases.map((p) => { const st = acc; acc += p.replace(/\*/g, "").length + 1; return { p, st: b.a + (st / tot) * b.frames }; });
  const k = Math.max(0, ph.filter((x) => f >= x.st - 2).length - 1); const P = ph[k];
  const words = P.p.split(/(\*[^*]+\*)/).filter(Boolean).flatMap((x) => x.startsWith("*") ? x.slice(1, -1).split(/\s+/).map((w) => [w, true] as [string, boolean]) : x.split(/\s+/).filter(Boolean).map((w) => [w, false] as [string, boolean]));
  const plen = P.p.replace(/\*/g, "").length || 1; const pf = (ph[k + 1]?.st ?? b.b) - P.st; let wa = 0;
  return <div style={{ position: "absolute", left: 40, right: 40, top, height: 210, display: "flex", alignItems: "center", justifyContent: "center", zIndex: 50 }}>
    <div style={{ display: "flex", flexWrap: "wrap", justifyContent: "center", columnGap: 16, rowGap: 4, padding: "12px 28px 20px", borderRadius: 24, background: "rgba(0,0,0,.72)", boxShadow: "0 10px 30px rgba(0,0,0,.35)" }}>
      {words.map(([w, h], i) => { const ws = P.st + (wa / plen) * pf * 0.88; wa += w.length + 1; const t = f - ws;
        const sc = interpolate(t, [0, 4, 7], [0.6, 1.12, 1], { ...clamp, easing: ease }); const o = interpolate(t, [-1, 2], [0.3, 1], clamp);
        return <span key={k + "-" + i} style={{ display: "inline-block", opacity: o, transform: `scale(${sc})`, fontFamily: BN, fontWeight: 800, fontSize: 64, lineHeight: 1.3, color: h ? K.ink : "#fff", background: h ? K.yel : "transparent", padding: h ? "0 12px" : 0, borderRadius: 10 }}>{w}</span>; })}
    </div>
  </div>;
};

/* ---------------- assembly ---------------- */
const MAP: Record<string, React.FC<any>> = { hook: SHook, pain: SPain, seat: SSeat, brand: SBrand, wall: SWall, board: SBoard, practice: SPractice, book: SBook, guru: SGuru, progress: SProgress, tracks: STracks, hsc: SHsc, exam: SExam, guide: SGuide, app: SApp, price: SPrice, cta: SCta };
const SFX: Record<string, [string, number, number][]> = {
  hook: [["boom", 2, 0.55], ["tick", 10, 0.4]], pain: [["whoosh", 0, 0.3]], seat: [["boom", 2, 0.5]], brand: [["boom", 0, 0.6], ["whoosh", 2, 0.3]], wall: [["whoosh", 0, 0.35]], board: [["whoosh", 0, 0.3], ["chalk", 4, 0.2]],
  practice: [["whoosh", 0, 0.3]], book: [["page", 6, 0.5], ["page", 20, 0.45], ["page", 34, 0.4]], guru: [["whoosh", 0, 0.3]], progress: [["whoosh", 0, 0.3]], tracks: [["whoosh", 0, 0.3]], hsc: [["whoosh", 0, 0.3]],
  exam: [["whoosh", 0, 0.3]], guide: [["whoosh", 0, 0.3]], app: [["pop", 4, 0.4]], price: [["whoosh", 0, 0.35]], cta: [["whoosh", 0, 0.3], ["bell", 14, 0.5]],
};
export const AdPromo: React.FC<{ spec: Spec }> = ({ spec }) => {
  const { height } = useVideoConfig(); const tall = height > 1500; const total = spec.total; const navy = spec.id === "adm";
  let t = 0; const starts = spec.scenes.map((s) => { const a = t; t += s.len; return a; });
  const speech = (fr: number) => spec.scenes.some((s, i) => s.beats.some((b) => fr >= starts[i] + b.a - 4 && fr <= starts[i] + b.b + 4));
  const hits: [number, string, number][] = [];
  spec.scenes.forEach((s, i) => { const o = starts[i];
    const add = (bi: number, w: string | undefined, fb: number, sfx: string, vol: number) => { const a = at(s, bi, w, fb); if (a < 1e8) hits.push([o + a, sfx, vol]); };
    if (s.type === "hook") add(1, "বাকি?", 63, "boom", 0.45);
    if (s.type === "pain") { ["প্রাইভেট,", "কোচিং,", "গাইড"].forEach((w, j) => add(0, w, 10 + j * 40, "pop", 0.4)); add(0, "খরচ", 125, "boom", 0.35); }
    if (s.type === "seat") { add(1, "প্রতি", 92, "boom", 0.45); add(0, "এক", 91, "tick", 0.35); }
    if (s.type === "brand") add(0, spec.id === "ssc" ? "লক্ষ্য" : "সিট", 100, "bell", 0.45);
    if (s.type === "wall") { add(0, "একুশটি", 0, "pop", 0.45); add(0, "চারশো", 30, "pop", 0.45); }
    if (s.type === "practice") add(0, "উত্তর", 110, "pop", 0.5);
    if (s.type === "book") add(0, "চাপে", 80, "tap", 0.6);
    if (s.type === "tracks") ["মেডিকেল,", "ইঞ্জিনিয়ারিং,", "বিজ্ঞান,", "মানবিক", "ব্যবসায়"].forEach((w) => add(0, w, 60, "pop", 0.35));
    if (s.type === "exam") add(0, "নেগেটিভ", 100, "boom", 0.35);
    if (s.type === "price") { add(0, "নয়শো", 70, "boom", 0.6); add(0, "নয়শো", 72, "bell", 0.45); add(1, undefined, 0, "pop", 0.5); }
  });
  return <AbsoluteFill style={{ background: navy ? "#040B18" : K.board2 }}>
    <Defs />
    <World navy={navy} />
    {spec.scenes.map((s, i) => { const C = MAP[s.type]; if (!C) return null;
      return <Sequence key={i} from={starts[i]} durationInFrames={s.len}>
        {s.bg && <Cine bg={s.bg} len={s.len} navy={navy} first={i === 0} />}
        <SceneIn len={s.len} first={i === 0}><C s={s} id={spec.id} url={spec.url || "aiuniversitybd.com"} /></SceneIn>
        <Caption s={s} />
        {s.beats.map((b, j) => <Sequence key={j} from={b.a}><Audio src={staticFile(b.file)} /></Sequence>)}
        {(SFX[s.type] || []).map(([n, a, vol], j) => <Sequence key={"x" + j} from={a} durationInFrames={90}><Audio src={S(`sfx/${n}.mp3`)} volume={vol} /></Sequence>)}
      </Sequence>; })}
    {hits.map(([a, n, vol], j) => <Sequence key={"h" + j} from={Math.max(0, a)} durationInFrames={90}><Audio src={S(`sfx/${n}.mp3`)} volume={vol} /></Sequence>)}
    <Audio src={S(spec.music || "music-ssc.mp3")} volume={(fr) => (speech(fr) ? 0.13 : 0.3) * interpolate(fr, [0, 6, total - 40, total], [0.6, 1, 1, 0], clamp)} />
    {/* brand bar: top of the 9:16 frame / small corner bug in 4:5 */}
    {tall ? <div style={{ position: "absolute", top: 150, left: 0, right: 0, display: "flex", justifyContent: "center", alignItems: "center", gap: 16 }}>
      <Img src={staticFile("brand/logo-dark.png")} style={{ height: 54 }} />
      <div style={{ padding: "4px 20px 8px", borderRadius: 999, background: "rgba(255,255,255,.1)", border: `2px solid ${K.gold}`, fontFamily: BN, fontWeight: 700, fontSize: 32, color: K.gold }}>{spec.id === "ssc" ? "মিশন এসএসসি · অফার ৳৯৯৯/বছর" : "ভর্তি প্রস্তুতি · অফার ৳৯৯৯/বছর"}</div>
    </div> : <div style={{ position: "absolute", top: 24, right: 30, display: "flex", alignItems: "center", gap: 10, opacity: 0.9 }}><Img src={staticFile("brand/logo-dark.png")} style={{ height: 40 }} /></div>}
  </AbsoluteFill>;
};
/* Grok cinematic clip behind a scene (no text/logos in the clips — checked by eye), slowed to fill the scene, tinted for readable overlays */
const Cine: React.FC<{ bg: NonNullable<Scene["bg"]>; len: number; navy: boolean; first: boolean }> = ({ bg, len, navy, first }) => {
  const f = useCurrentFrame(); const from = bg.from || 0; const avail = (bg.to || 8) - from; const rate = Math.min(1, avail / (len / 30 + 0.3));
  const inn = first ? 1 : interpolate(f, [0, 12], [0, 1], clamp); const out = interpolate(f, [len - 8, len], [0, 1], clamp);
  const dim = bg.dim ?? 0.55; const tint = navy ? "4,11,24" : "10,24,18";
  return <AbsoluteFill style={{ opacity: inn * (1 - out), overflow: "hidden" }}>
    <AbsoluteFill style={{ transform: `scale(${1.04 + 0.08 * (f / len)})` }}><OffthreadVideo src={S(`cine/${bg.clip}.mp4`)} startFrom={Math.round(from * 30)} playbackRate={rate} muted style={{ width: "100%", height: "100%", objectFit: "cover" }} /></AbsoluteFill>
    <AbsoluteFill style={{ background: `linear-gradient(180deg, rgba(${tint},${dim + 0.15}) 0%, rgba(${tint},${dim}) 30%, rgba(${tint},${dim}) 62%, rgba(${tint},${Math.min(0.92, dim + 0.3)}) 100%)` }} />
    <AbsoluteFill style={{ background: "radial-gradient(120% 90% at 50% 45%, transparent 50%, rgba(0,0,0,.5) 100%)" }} />
  </AbsoluteFill>;
};
const SceneIn: React.FC<{ len: number; first: boolean; children: React.ReactNode }> = ({ len, first, children }) => {
  const f = useCurrentFrame();
  const inn = first ? 1 : interpolate(f, [0, 10], [0, 1], { ...clamp, easing: ease }); const out = interpolate(f, [len - 7, len], [0, 1], { ...clamp, easing: Easing.in(Easing.cubic) });
  return <AbsoluteFill style={{ opacity: Math.min(inn * 1.5, 1) * (1 - out), transform: `scale(${(1.06 - 0.06 * inn) * (1 + 0.08 * out)})`, filter: out > 0.05 ? `blur(${out * 8}px)` : undefined }}>{children}</AbsoluteFill>;
};
