// AI University একাডেমি — "মিশন এসএসসি ২০২৭" promo film (2026-12-08). Comps AcademyPromoH (1920×1080) / AcademyPromoV (1080×1920).
// Chalkboard world of the lesson engine, taken a step up: drifting chalk formulas + dust in depth, chalk write-on headings,
// real lesson footage on a wooden board, real site screens in 3D browser/phone frames, word-synced hits (ElevenLabs timestamps).
// Honest: every number is what /academy shows live on 2026-12-08; "আসছে" items are labelled; the AI chat is marked as an example.
// Spec src/acadpromo/spec.json → scripts/acadpromo_make.py (VO + timing) → public/acadpromo/{main,reel}/props.json → acadpromo_cloud.py
import React from "react";
import { AbsoluteFill, Audio, Img, OffthreadVideo, Sequence, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig, Easing, delayRender, continueRender, random } from "remotion";
import { BookOpen, Users, Home, BookMarked, Check, Moon, Camera, Highlighter, StickyNote, Bookmark, Flame, CalendarClock, Gauge, ListChecks, RotateCcw, Smartphone, BadgeCheck, Sparkles, Lock, GraduationCap, School, Stethoscope, Wrench, FlaskConical, Briefcase, Timer, TriangleAlert, History } from "lucide-react";

const K = { board: "#1F3A2E", board2: "#0E1F17", chalk: "#F4F1E8", dim: "rgba(244,241,232,.65)", faint: "rgba(244,241,232,.16)", yel: "#FFE58A", gold: "#FFC845", pink: "#FF9EB5", blue: "#9AD0FF", green: "#A8E6A1", red: "#FF6B5B", orange: "#FF5A1F", wood: "#7A5530", wood2: "#4A3219", ink: "#10241A", brand: "#0050ED" };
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
const bnc = (n: number) => { const s = String(Math.round(n)); return bn(s.length > 3 ? s.slice(0, -3) + "," + s.slice(-3) : s); };
const S = (p: string) => staticFile(`acadpromo/${p}`);

export type Beat = { t: string; cap?: string; nocap?: boolean; file: string; frames: number; a: number; b: number; i: number; w: [string, number][] };
export type Scene = { type: string; beats: Beat[]; len: number };
export type Spec = { id: string; scenes: Scene[]; total: number };
export const promoLen = (s: Spec) => s.total || 300;
type SP = { s: Scene; v: boolean };
const VCtx = React.createContext(false);

// beat by original index (the reel drops some), and the frame a word starts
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
// chalk write-on: the text is revealed left→right with a glowing chalk tip
const Chalk: React.FC<{ t: React.ReactNode; d: number; dur?: number; size: number; color?: string; font?: string; style?: React.CSSProperties; glow?: boolean }> = ({ t, d, dur = 18, size, color = K.chalk, font = CH, style, glow = true }) => {
  const f = useCurrentFrame(); const p = interpolate(f, [d, d + dur], [0, 100], { ...clamp, easing: Easing.inOut(Easing.quad) });
  if (f < d) return null;
  return <div style={{ position: "relative", display: "inline-block", ...style }}>
    <div style={{ fontFamily: font, fontSize: size, color, lineHeight: 1.25, whiteSpace: "nowrap", clipPath: `inset(-20% ${100 - p}% -20% -5%)`, textShadow: glow ? `0 0 ${size * 0.12}px rgba(255,255,255,.35), 0 0 2px ${color}` : undefined, filter: "url(#chalkRough)" }}>{t}</div>
    {p > 0 && p < 100 && <div style={{ position: "absolute", left: `${p}%`, top: "50%", width: size * 0.16, height: size * 0.16, marginLeft: -size * 0.08, marginTop: -size * 0.08, borderRadius: "50%", background: "#fff", boxShadow: `0 0 ${size * 0.4}px ${size * 0.12}px rgba(255,255,240,.8)` }} />}
  </div>;
};
const Hot: React.FC<{ t: string; c?: string }> = ({ t, c = K.yel }) => <>{t.split(/(\*[^*]+\*)/).filter(Boolean).map((x, i) => x.startsWith("*") ? <span key={i} style={{ color: c }}>{x.slice(1, -1)}</span> : <span key={i}>{x}</span>)}</>;
const Count: React.FC<{ to: number; d: number; dur?: number }> = ({ to, d, dur = 32 }) => { const f = useCurrentFrame(); return <>{bnc(interpolate(f, [d, d + dur], [0, to], { ...clamp, easing: ease }))}</>; };
// hand-drawn chalk path (SVG stroke reveal)
const Draw: React.FC<{ d: string; at: number; dur?: number; color?: string; w?: number; dash?: string; len?: number }> = ({ d, at: a, dur = 20, color = K.chalk, w = 5, dash, len = 3000 }) => {
  const f = useCurrentFrame(); const p = interpolate(f, [a, a + dur], [0, 1], { ...clamp, easing: Easing.inOut(Easing.quad) });
  if (f < a) return null;
  return <path d={d} fill="none" stroke={color} strokeWidth={w} strokeLinecap="round" strokeLinejoin="round" filter="url(#chalkRough)"
    style={dash ? { strokeDasharray: dash, opacity: p } : { strokeDasharray: len, strokeDashoffset: len * (1 - p) }} />;
};

/* frames: browser + phone (real screenshots), with a 3D settle-in */
const Browser: React.FC<{ src: string; w: number; d: number; url?: string; children?: React.ReactNode; tilt?: [number, number]; pos?: string; zoom?: [number, number, number, number] }> = ({ src, w, d, url = "aiuniversitybd.com/academy", children, tilt = [10, -14], pos = "50% 0%", zoom }) => {
  const f = useCurrentFrame(); const { fps } = useVideoConfig(); const k = sp(f, fps, d, 16, 0.9); const h = Math.round(w * 9 / 16);
  if (f < d) return null;
  const rx = tilt[0] * (1 - k) + 2 * Math.sin((f - d) / 40), ry = tilt[1] * (1 - k) + 3 * Math.sin((f - d) / 55);
  const zs = zoom ? interpolate(f, [zoom[0], zoom[0] + 24], [1, zoom[1]], { ...clamp, easing: ease }) : 1;
  return <div style={{ perspective: 2200 }}>
    <div style={{ width: w, transform: `rotateX(${rx}deg) rotateY(${ry}deg) translateY(${(1 - k) * 160}px)`, opacity: Math.min(1, k * 2), borderRadius: 18, overflow: "hidden", background: "#fff", boxShadow: "0 60px 120px rgba(0,0,0,.6), 0 0 0 1px rgba(255,255,255,.2)" }}>
      <div style={{ height: w * 0.034, background: "#EDEBE4", display: "flex", alignItems: "center", gap: w * 0.008, padding: `0 ${w * 0.014}px` }}>
        {["#FF5F57", "#FEBC2E", "#28C840"].map((c) => <div key={c} style={{ width: w * 0.009, height: w * 0.009, borderRadius: "50%", background: c }} />)}
        <div style={{ marginLeft: w * 0.02, flex: 1, height: w * 0.02, borderRadius: w * 0.01, background: "#fff", display: "flex", alignItems: "center", paddingLeft: w * 0.012, gap: 8, fontFamily: BN, fontSize: w * 0.012, color: "#555" }}><Lock size={w * 0.011} />{url}</div>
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
const Phone: React.FC<{ src: string; h: number; d: number; scroll?: [number, number, number] }> = ({ src, h, d, scroll }) => {
  const f = useCurrentFrame(); const { fps } = useVideoConfig(); const k = sp(f, fps, d, 15, 0.8); const w = h * 0.47;
  if (f < d) return null;
  const y = scroll ? interpolate(f, [scroll[0], scroll[1]], [0, scroll[2]], { ...clamp, easing: Easing.inOut(Easing.cubic) }) : 0;
  return <div style={{ perspective: 1800 }}><div style={{ width: w, height: h, borderRadius: h * 0.07, background: "#0b0b0b", padding: h * 0.016, boxSizing: "border-box", transform: `rotateY(${-22 * (1 - k) + 6 * Math.sin((f - d) / 50)}deg) rotateZ(${-4 + 4 * k}deg) translateY(${(1 - k) * 300}px)`, boxShadow: "0 60px 120px rgba(0,0,0,.6), inset 0 0 0 3px #333" }}>
    <div style={{ width: "100%", height: "100%", borderRadius: h * 0.056, overflow: "hidden", position: "relative", background: "#fff" }}>
      <Img src={S(`shots/${src}`)} style={{ width: "100%", position: "absolute", top: -y }} />
      <div style={{ position: "absolute", top: h * 0.012, left: "50%", width: w * 0.3, height: h * 0.026, marginLeft: -w * 0.15, borderRadius: 20, background: "#0b0b0b" }} />
    </div></div></div>;
};
// a callout ring over a screenshot region (percent coordinates)
const Ring: React.FC<{ x: number; y: number; w: number; h: number; d: number; c?: string; label?: string; side?: "t" | "b" }> = ({ x, y, w, h, d, c = K.yel, label, side = "b" }) => {
  const f = useCurrentFrame(); const { fps } = useVideoConfig(); const k = sp(f, fps, d, 12); if (f < d) return null;
  return <div style={{ position: "absolute", left: `${x}%`, top: `${y}%`, width: `${w}%`, height: `${h}%`, border: `5px solid ${c}`, borderRadius: 16, boxShadow: `0 0 0 4000px rgba(5,15,10,${0.42 * Math.min(1, k)}), 0 0 30px ${c}`, transform: `scale(${1.3 - 0.3 * k})`, opacity: Math.min(1, k * 2) }}>
    {label && <div style={{ position: "absolute", [side === "b" ? "top" : "bottom"]: "100%", left: -5, marginTop: 10, marginBottom: 10, whiteSpace: "nowrap", padding: "6px 18px 9px", borderRadius: 12, background: c, color: K.ink, fontFamily: BN, fontWeight: 700, fontSize: 30 }}>{label}</div>}
  </div>;
};
const Chip: React.FC<{ d: number; children: React.ReactNode; c?: string; size?: number; I?: React.FC<any>; style?: React.CSSProperties; dark?: boolean }> = ({ d, children, c = K.yel, size = 40, I, style, dark }) => (
  <Pop d={d} from={0.3} style={style}><div style={{ display: "inline-flex", alignItems: "center", gap: size * 0.35, padding: `${size * 0.22}px ${size * 0.6}px ${size * 0.3}px`, borderRadius: size * 0.5, background: dark ? "rgba(10,25,18,.82)" : c, border: dark ? `3px solid ${c}` : undefined, color: dark ? c : K.ink, fontFamily: BN, fontWeight: 700, fontSize: size, whiteSpace: "nowrap", boxShadow: "0 14px 30px rgba(0,0,0,.35)" }}>{I && <I size={size * 1.05} strokeWidth={2.4} />}{children}</div></Pop>
);
const Board: React.FC<{ w: number; children: React.ReactNode; style?: React.CSSProperties }> = ({ w, children, style }) => (
  <div style={{ width: w, height: w * 9 / 16, padding: w * 0.018, boxSizing: "content-box", borderRadius: w * 0.012, background: `linear-gradient(135deg, #8B6236, ${K.wood2})`, boxShadow: "0 50px 110px rgba(0,0,0,.65), inset 0 2px 0 rgba(255,255,255,.25)", ...style }}>
    <div style={{ width: w, height: w * 9 / 16, borderRadius: w * 0.006, overflow: "hidden", position: "relative", background: "#000" }}>{children}</div>
  </div>
);
const Clip: React.FC<{ src: string; from?: number; z?: [number, number]; len?: number }> = ({ src, from = 0, z = [1.0, 1.06], len = 200 }) => {
  const f = useCurrentFrame();
  return <AbsoluteFill style={{ transform: `scale(${interpolate(f, [from, from + len], z, clamp)})` }}><OffthreadVideo src={S(`clips/${src}.mp4`)} muted style={{ width: "100%", height: "100%", objectFit: "cover" }} /></AbsoluteFill>;
};

/* ---------------- world: chalkboard with depth ---------------- */
const FORMULAS = ["F = ma", "(a + b)² = a² + 2ab + b²", "n = N ÷ Nₐ", "6.023 × 10²³", "p = mv", "v = u + at", "a³ + b³", "H₂O", "x² − 5x + 6 = 0", "sin²θ + cos²θ = 1", "CO₂", "log ab = log a + log b", "E = mc²", "PV = nRT", "π r²", "s = ut + ½at²"];
const World: React.FC<{ v: boolean; total: number }> = ({ v, total }) => {
  const f = useCurrentFrame(); const W = v ? 1080 : 1920, H = v ? 1920 : 1080;
  return <AbsoluteFill style={{ background: `radial-gradient(110% 80% at 40% 30%, #2E5543 0%, ${K.board} 42%, ${K.board2} 100%)`, overflow: "hidden" }}>
    {FORMULAS.map((t, i) => {
      const depth = 0.35 + random(`d${i}`) * 0.65; const x = random(`x${i}`) * W; const y0 = random(`y${i}`) * H;
      const y = ((y0 - f * 0.4 * depth) % (H + 200) + H + 200) % (H + 200) - 100;
      return <div key={i} style={{ position: "absolute", left: x - 200, top: y, fontFamily: MATH, fontSize: 30 + 40 * depth, color: K.chalk, opacity: 0.05 + 0.07 * depth, whiteSpace: "nowrap", filter: `blur(${(1 - depth) * 2.5}px)`, transform: `rotate(${(random(`r${i}`) - 0.5) * 14}deg)` }}>{t}</div>;
    })}
    {Array.from({ length: 46 }).map((_, i) => { const x = random(`px${i}`) * W, y = random(`py${i}`) * H; const s = 1 + random(`ps${i}`) * 3;
      return <div key={"p" + i} style={{ position: "absolute", left: x + Math.sin(f / 50 + i) * 30, top: (y - f * (0.3 + s * 0.15) + H * 4) % H, width: s, height: s, borderRadius: "50%", background: "#fff", opacity: 0.15 + 0.25 * Math.abs(Math.sin(f / 30 + i)) }} />; })}
    <AbsoluteFill style={{ background: "radial-gradient(130% 100% at 50% 50%, transparent 55%, rgba(0,0,0,.55) 100%)" }} />
    <AbsoluteFill style={{ opacity: 0.22, mixBlendMode: "overlay" }}><svg width="100%" height="100%"><filter id="grain"><feTurbulence type="fractalNoise" baseFrequency="0.85" numOctaves={2} seed={f % 8} /></filter><rect width="100%" height="100%" filter="url(#grain)" /></svg></AbsoluteFill>
    {total ? null : null}
  </AbsoluteFill>;
};
const Defs = () => <svg width={0} height={0} style={{ position: "absolute" }}><filter id="chalkRough"><feTurbulence type="fractalNoise" baseFrequency="1.6" numOctaves={1} seed={3} result="n" /><feDisplacementMap in="SourceGraphic" in2="n" scale={2.2} /></filter></svg>;

/* ---------------- 1 · hook ---------------- */
const SHook: React.FC<SP> = ({ s, v }) => {
  const f = useCurrentFrame(); const { fps } = useVideoConfig();
  const a0 = at(s, 0, undefined, 0), a1 = at(s, 1), a2 = at(s, 2); const up = sp(f, fps, a2 - 4, 16);
  const shift = a2 < 1e8 ? up * (v ? -330 : -170) : 0; const sc = a2 < 1e8 ? 1 - up * 0.3 : 1;
  return <AbsoluteFill style={{ alignItems: "center", justifyContent: "center" }}>
    <AbsoluteFill style={{ background: "#000", opacity: interpolate(f, [0, 14], [1, 0], clamp) }} />
    <div style={{ transform: `translateY(${shift}px) scale(${sc})`, textAlign: "center", position: "relative" }}>
      <div><Chalk t="১৪ মার্চ" d={Math.max(4, a0)} dur={20} size={v ? 230 : 250} /></div>
      <div style={{ marginTop: -20 }}><Chalk t="২০২৭" d={Math.max(4, a0) + 16} dur={16} size={v ? 190 : 200} color={K.yel} /></div>
      {a1 < 1e8 && <svg width={v ? 900 : 1000} height={v ? 620 : 600} style={{ position: "absolute", left: "50%", top: "50%", marginLeft: v ? -450 : -500, marginTop: v ? -330 : -310, overflow: "visible" }}>
        <Draw d={v ? "M450 40 C 820 30, 880 300, 800 470 C 700 640, 160 620, 80 420 C 10 230, 200 40, 470 60" : "M500 40 C 900 30, 980 290, 880 460 C 760 620, 200 610, 90 420 C 10 240, 200 40, 520 60"} at={a1} dur={18} color={K.pink} w={7} />
      </svg>}
      {a1 < 1e8 && <Slam d={at(s, 1, "এসএসসি", 6)} rot={-8} style={{ position: "absolute", right: v ? 120 : -400, top: v ? undefined : 250, bottom: v ? -150 : undefined }}>
        <div style={{ padding: "10px 34px 16px", border: `7px solid ${K.red}`, borderRadius: 18, color: K.red, fontFamily: BN, fontWeight: 800, fontSize: v ? 70 : 76, background: "rgba(255,107,91,.08)" }}>এসএসসি শুরু</div></Slam>}
    </div>
    {a2 < 1e8 && <div style={{ position: "absolute", left: 0, right: 0, top: v ? 1000 : 640, textAlign: "center" }}>
      <Chalk t={<>প্রস্তুতি কি <span style={{ color: K.yel }}>ঠিক পথে</span>?</>} d={a2 + 4} dur={26} size={v ? 96 : 100} font={BN} />
      <svg width={v ? 900 : 1300} height={140} style={{ display: "block", margin: "10px auto 0", overflow: "visible" }}>
        <Draw d={v ? "M40 70 C 200 0, 300 140, 450 70 S 700 0, 860 70" : "M60 70 C 300 0, 450 140, 650 70 S 1000 0, 1240 70"} at={a2 + 14} dur={30} color={K.dim} w={4} dash="14 16" />
        {(() => { const p = interpolate(f, [a2 + 14, a2 + 50], [0, 1], { ...clamp, easing: Easing.inOut(Easing.quad) }); const W = v ? 820 : 1180; const x = (v ? 40 : 60) + W * p; const y = 70 + Math.sin(p * Math.PI * 2) * -45;
          return f > a2 + 14 ? <g transform={`translate(${x} ${y})`}><circle r={16} fill={K.yel} /><circle r={34} fill="none" stroke={K.yel} strokeOpacity={0.4} strokeWidth={3} /></g> : null; })()}
      </svg>
    </div>}
  </AbsoluteFill>;
};

/* ---------------- 2 · chaos → one place ---------------- */
const SChaos: React.FC<SP> = ({ s, v }) => {
  const f = useCurrentFrame(); const { fps } = useVideoConfig();
  const items = [{ n: "পাঠ্যবই", I: BookOpen, c: K.blue, w: "পাঠ্যবই" }, { n: "কোচিং", I: Users, c: K.pink, w: "কোচিং" }, { n: "প্রাইভেট", I: Home, c: K.green, w: "প্রাইভেট" }, { n: "গাইড বই", I: BookMarked, c: K.orange, w: "গাইড" }];
  const pos = v ? [[230, 520], [850, 640], [250, 1180], [830, 1300]] : [[380, 260], [1540, 300], [430, 820], [1500, 800]];
  const mergeAt = at(s, 1, undefined, 0); const m = f < mergeAt ? 0 : interpolate(f, [mergeAt, mergeAt + 16], [0, 1], { ...clamp, easing: Easing.in(Easing.cubic) });
  const cx = v ? 540 : 960, cy = v ? 900 : 540;
  const run = (fr: number) => { const n = items.length; const t = (Math.max(0, fr - 10) / 22) % n; const i = Math.floor(t), p = t - i; const A = pos[i], Bp = pos[(i + 1) % n]; const e = Easing.inOut(Easing.cubic)(p); return [A[0] + (Bp[0] - A[0]) * e, A[1] + (Bp[1] - A[1]) * e]; };
  const [rx, ry] = run(f);
  const glow = f >= mergeAt ? sp(f, fps, mergeAt + 14, 10) : 0;
  return <AbsoluteFill>
    <svg width="100%" height="100%" style={{ position: "absolute", opacity: 1 - m }}>
      {pos.map((p, i) => { const q = pos[(i + 1) % 4]; return <Draw key={i} d={`M${p[0]} ${p[1]} Q ${cx + (i % 2 ? 160 : -160)} ${cy + (i < 2 ? -120 : 120)} ${q[0]} ${q[1]}`} at={at(s, 0, items[(i + 1) % 4].w, 10 + i * 14)} dur={14} color={K.faint} w={4} dash="12 14" />; })}
    </svg>
    {/* the clock spins too fast */}
    <div style={{ position: "absolute", left: cx - 110, top: cy - 110, width: 220, height: 220, borderRadius: "50%", border: `6px solid ${K.chalk}`, opacity: 0.8 * (1 - m), filter: "url(#chalkRough)" }}>
      <div style={{ position: "absolute", left: 104, top: 30, width: 6, height: 80, background: K.yel, transformOrigin: "3px 80px", transform: `rotate(${f * 14}deg)` }} />
      <div style={{ position: "absolute", left: 103, top: 55, width: 8, height: 55, background: K.chalk, transformOrigin: "4px 55px", transform: `rotate(${f * 2}deg)` }} />
    </div>
    {items.map((it, i) => { const d = at(s, 0, it.w, 8 + i * 14); const [px, py] = pos[i]; const x = px + (cx - px) * m, y = py + (cy - py) * m; const k = sp(f, fps, d, 11);
      if (f < d) return null; const wob = Math.sin((f + i * 20) / 7) * 4 * (1 - m);
      return <div key={i} style={{ position: "absolute", left: x, top: y, transform: `translate(-50%,-50%) scale(${(0.4 + 0.6 * k) * (1 - m * 0.9)}) rotate(${wob}deg)`, opacity: Math.min(1, k * 2) }}>
        <div style={{ width: v ? 300 : 320, padding: "26px 0 22px", borderRadius: 28, background: "rgba(8,22,15,.78)", border: `4px solid ${it.c}`, textAlign: "center", boxShadow: `0 20px 50px rgba(0,0,0,.5), 0 0 30px ${it.c}44` }}>
          <it.I size={78} color={it.c} strokeWidth={2.2} /><div style={{ fontFamily: BN, fontWeight: 800, fontSize: 52, color: "#fff", marginTop: 6 }}>{it.n}</div></div></div>; })}
    {f < mergeAt && f > at(s, 0, "পাঠ্যবই", 8) && <div style={{ position: "absolute", left: rx - 22, top: ry - 22, width: 44, height: 44, borderRadius: "50%", background: K.yel, boxShadow: `0 0 40px ${K.yel}` }}><div style={{ position: "absolute", top: -50, left: -30, fontFamily: BN, fontWeight: 700, fontSize: 32, color: K.yel, whiteSpace: "nowrap" }}>তুমি</div></div>}
    {m > 0 && <div style={{ position: "absolute", left: cx, top: cy, width: 200, height: 200, transform: `translate(-50%,-50%) scale(${0.2 + m * 2 + glow * 14})`, borderRadius: "50%", background: `radial-gradient(circle, #fff 0%, ${K.chalk} 35%, rgba(244,241,232,0) 70%)`, opacity: m }} />}
    {f >= mergeAt && <AbsoluteFill style={{ background: K.chalk, opacity: interpolate(f, [mergeAt + 12, mergeAt + 22], [0, 1], clamp) }} />}
    {f >= mergeAt && <div style={{ position: "absolute", left: 0, right: 0, top: cy - (v ? 90 : 80), textAlign: "center", opacity: glow }}><div style={{ fontFamily: BN, fontWeight: 800, fontSize: v ? 120 : 130, color: K.ink, transform: `scale(${0.8 + 0.2 * glow})` }}>সব <span style={{ color: K.brand }}>এক জায়গায়</span></div></div>}
    
  </AbsoluteFill>;
};

/* ---------------- 3 · brand reveal ---------------- */
const SBrand: React.FC<SP> = ({ s, v }) => {
  const f = useCurrentFrame(); const { fps } = useVideoConfig(); const k = sp(f, fps, 2, 14, 0.8); const end = s.len;
  const freeAt = at(s, 0, "ফ্রি", 70);
  return <AbsoluteFill style={{ alignItems: "center", justifyContent: "center" }}>
    <AbsoluteFill style={{ background: K.chalk, opacity: interpolate(f, [0, 10], [0.96, 0], clamp) }} />
    {/* rays */}
    <AbsoluteFill style={{ opacity: 0.35 * k, background: `repeating-conic-gradient(from ${f * 0.4}deg at 50% ${v ? 42 : 46}%, rgba(255,229,138,.16) 0deg 6deg, transparent 6deg 18deg)`, maskImage: "radial-gradient(circle at 50% 45%, #000 0%, transparent 65%)", WebkitMaskImage: "radial-gradient(circle at 50% 45%, #000 0%, transparent 65%)" }} />
    {/* formulas flying toward the camera */}
    {FORMULAS.slice(0, 12).map((t, i) => { const ang = (i / 12) * Math.PI * 2 + 0.3; const p = ((f * 0.012 + random(`b${i}`)) % 1); const r = p * (v ? 900 : 1200);
      return <div key={i} style={{ position: "absolute", left: "50%", top: v ? "42%" : "46%", transform: `translate(${Math.cos(ang) * r}px, ${Math.sin(ang) * r * 0.7}px) translate(-50%,-50%) scale(${0.4 + p * 1.6})`, fontFamily: MATH, fontSize: 40, color: K.chalk, opacity: Math.sin(p * Math.PI) * 0.35, whiteSpace: "nowrap", filter: `blur(${p * 2}px)` }}>{t}</div>; })}
    <div style={{ textAlign: "center", transform: `scale(${0.85 + 0.15 * k}) translateY(${v ? -140 : -30}px)`, opacity: Math.min(1, k * 1.6) }}>
      <div style={{ display: "flex", alignItems: "center", justifyContent: "center", gap: 26 }}>
        <Img src={staticFile("brand/logo-dark.png")} style={{ height: v ? 120 : 130 }} />
        <div style={{ width: 4, height: v ? 90 : 100, background: K.dim }} />
        <div style={{ fontFamily: TIRO, fontSize: v ? 96 : 104, color: K.chalk }}>একাডেমি</div>
      </div>
      <div style={{ marginTop: v ? 40 : 26, fontFamily: BN, fontWeight: 800, fontSize: v ? 58 : 50, color: K.yel, clipPath: `inset(0 ${100 - interpolate(f, [at(s, 0, "মিশন", 30), at(s, 0, "মিশন", 30) + 16], [0, 100], clamp)}% 0 0)` }}>মিশন</div>
      <div style={{ fontFamily: TIRO, fontSize: v ? 150 : 170, color: "#fff", lineHeight: 1.1, textShadow: "0 10px 40px rgba(0,0,0,.5)", clipPath: `inset(-10% ${100 - interpolate(f, [at(s, 0, "এসএসসি", 36), at(s, 0, "এসএসসি", 36) + 26], [0, 100], { ...clamp, easing: ease })}% -10% 0)` }}>এসএসসি ২০২৭</div>
      {v && <div style={{ height: 30 }} />}
      <Slam d={freeAt - 2} rot={-3} style={{ marginTop: v ? 40 : 30, display: "inline-block" }}>
        <div style={{ padding: v ? "18px 56px 26px" : "14px 50px 22px", borderRadius: 999, background: `linear-gradient(180deg, #FFE58A, ${K.gold})`, color: K.ink, fontFamily: BN, fontWeight: 800, fontSize: v ? 76 : 70, boxShadow: `0 0 60px ${K.gold}88, 0 16px 40px rgba(0,0,0,.4)` }}>সম্পূর্ণ ফ্রি</div></Slam>
    </div>
    <AbsoluteFill style={{ background: "#000", opacity: interpolate(f, [end - 6, end], [0, 0.6], clamp) }} />
  </AbsoluteFill>;
};

/* ---------------- 4 · chalkboard lessons ---------------- */
const SBoard: React.FC<SP> = ({ s, v }) => {
  const f = useCurrentFrame(); const { fps } = useVideoConfig();
  const b2 = at(s, 2, undefined, 0); const wall = f >= b2 - 6;
  const cuts: [number, string, string][] = [
    [at(s, 0, undefined, 0), "rickshaw", "চোখে দেখা"], [at(s, 0, "রিকশা", 40), "carts", "পরীক্ষা করে দেখা"], [at(s, 0, "ঘনক", 70), "cube", "ঘনক খুলে যায়"], [at(s, 0, "অণু", 100), "molecule", "অণু ঘোরে"],
    [at(s, 1, undefined, 0), "square", "সূত্র নিজে সাজে"], [at(s, 1, "মুখস্থ", 60), "morph", "বুঝে শেখা"],
  ].filter((c) => (c[0] as number) < 1e8) as any;
  let ci = 0; cuts.forEach((c, i) => { if (f >= c[0] - 2) ci = i; });
  const cur = cuts[ci]; const W = v ? 960 : 1420;
  const kk = sp(f, fps, 0, 16); const out = wall ? interpolate(f, [b2 - 6, b2 + 10], [1, 0], { ...clamp, easing: Easing.in(Easing.cubic) }) : 1;
  const step = f >= at(s, 1, undefined, 0) ? 2 : 1;
  return <AbsoluteFill style={{ alignItems: "center", justifyContent: v ? "flex-start" : "center" }}>
    {!wall || out > 0 ? <div style={{ marginTop: v ? 330 : 40, perspective: 2400, opacity: out, transform: `scale(${(0.8 + 0.2 * kk) * (wall ? 0.7 + 0.3 * out : 1)})` }}>
      <div style={{ transform: `rotateY(${(v ? 0 : -6) + 4 * Math.sin(f / 60)}deg) rotateX(${3 + 2 * Math.cos(f / 70)}deg)` }}>
        <Board w={W}>
          {cuts.map((c, i) => i === ci ? <Sequence key={i} from={c[0]} layout="none"><Clip src={c[1]} len={160} /><AbsoluteFill style={{ background: "#fff", opacity: interpolate(f - c[0], [0, 5], [0.5, 0], clamp) }} /></Sequence> : null)}
        </Board>
      </div>
    </div> : null}
    {!wall && cur && <div style={{ position: "absolute", left: v ? 0 : 120, right: v ? 0 : undefined, textAlign: v ? "center" : "left", top: v ? 930 : 40 }}><Chip key={ci} d={cur[0]} c={step === 1 ? K.yel : K.green} size={v ? 60 : 40}>{bn(step)} · {cur[2]}</Chip></div>}
    {!wall && <div style={{ position: "absolute", right: v ? 0 : 0, left: v ? 0 : 0, textAlign: "center", top: v ? 1080 : 30, fontFamily: CH, fontSize: v ? 76 : 52, color: K.chalk, opacity: interpolate(f, [at(s, 1, undefined, 0), at(s, 1, undefined, 0) + 10], [0, 1], clamp), filter: "url(#chalkRough)" }}>দেখো → বোঝো → <span style={{ color: K.yel }}>সূত্র</span></div>}
    {wall && <Wall s={s} v={v} d={b2} />}
  </AbsoluteFill>;
};
const Wall: React.FC<{ s: Scene; v: boolean; d: number }> = ({ s, v, d }) => {
  const f = useCurrentFrame(); const { fps } = useVideoConfig();
  const clips = ["carts", "cube", "molemap", "square", "dots", "aFm", "molecule", "mistake", "morph"]; const cols = 3; const tw = v ? 300 : 400; const gap = 22;
  const subj = [["পদার্থবিজ্ঞান", K.blue, "পদার্থ"], ["রসায়ন", K.pink, "রসায়ন"], ["গণিত", K.green, "গণিতে"]];
  return <AbsoluteFill>
    <div style={{ position: "absolute", left: v ? 60 : 900, top: v ? 860 : 170, perspective: 1600 }}>
      <div style={{ display: "grid", gridTemplateColumns: `repeat(${cols}, ${tw}px)`, gap, transform: `rotateY(${v ? -8 : -22}deg) rotateX(6deg) translateX(${-f * 0.6 + (v ? 0 : 80)}px)` }}>
        {clips.map((c, i) => { const k = sp(f, fps, d + i * 3, 13); return <div key={c} style={{ width: tw, height: tw * 9 / 16, borderRadius: 12, overflow: "hidden", border: "3px solid rgba(255,255,255,.7)", transform: `scale(${0.5 + 0.5 * k})`, opacity: k, boxShadow: "0 20px 40px rgba(0,0,0,.5)" }}><OffthreadVideo src={S(`clips/${c}.mp4`)} muted style={{ width: "100%", height: "100%", objectFit: "cover" }} /></div>; })}
      </div>
    </div>
    <div style={{ position: "absolute", left: v ? 0 : 110, right: v ? 0 : undefined, top: v ? 300 : 230, textAlign: v ? "center" : "left" }}>
      <Pop d={at(s, 2, "বাইশটি", 60) - 4}><div style={{ fontFamily: BN, fontWeight: 800, fontSize: v ? 280 : 300, lineHeight: 0.95, color: K.yel, textShadow: `0 0 60px ${K.gold}66` }}><Count to={22} d={at(s, 2, "বাইশটি", 60) - 4} dur={26} />টি</div></Pop>
      <Pop d={at(s, 2, "চকবোর্ড", 70)}><div style={{ fontFamily: BN, fontWeight: 700, fontSize: v ? 64 : 62, color: "#fff" }}>চকবোর্ড ভিডিও ক্লাস</div></Pop>
      <div style={{ display: "flex", gap: 16, marginTop: 30, justifyContent: v ? "center" : "flex-start", flexWrap: "wrap" }}>
        {subj.map(([n, c, w], i) => <Chip key={n} d={at(s, 2, w, 10 + i * 16)} c={c} size={v ? 42 : 38}>{n}</Chip>)}
      </div>
    </div>
  </AbsoluteFill>;
};

/* ---------------- 5 · NCTB book inside the site ---------------- */
const SBook: React.FC<SP> = ({ s, v }) => {
  const f = useCurrentFrame(); const { fps } = useVideoConfig(); const b1 = at(s, 1, undefined, 0); const two = f >= b1 - 4;
  const bk = sp(f, fps, 0, 15); const out = two ? interpolate(f, [b1 - 4, b1 + 10], [1, 0], clamp) : 1;
  const BW = v ? 880 : 1000, BH = BW * 0.62;
  const flips = [10, 26, 42, 58];
  return <AbsoluteFill>
    {out > 0 && <div style={{ position: "absolute", left: v ? 100 : 120, top: v ? 300 : 200, perspective: 2600, opacity: out, transform: `scale(${0.7 + 0.3 * bk})` }}>
      <div style={{ position: "relative", width: BW, height: BH, transform: "rotateX(38deg) rotateZ(-6deg)", transformStyle: "preserve-3d" }}>
        <div style={{ position: "absolute", inset: -18, borderRadius: 20, background: "#3d6b4e", boxShadow: "0 60px 80px rgba(0,0,0,.6)" }} />
        {[0, 1].map((side) => <div key={side} style={{ position: "absolute", left: side * BW / 2, top: 0, width: BW / 2, height: BH, background: "#FBF7EC", borderRadius: side ? "0 10px 10px 0" : "10px 0 0 10px", overflow: "hidden", boxShadow: side ? "inset 18px 0 30px rgba(0,0,0,.18)" : "inset -18px 0 30px rgba(0,0,0,.18)" }}>
          <Img src={S("shots/reader.png")} style={{ position: "absolute", width: BW * 1.05, left: side ? -BW * 0.52 : -BW * 0.02, top: -BH * 0.08, opacity: 0.95 }} />
        </div>)}
        {flips.map((d, i) => { const p = interpolate(f, [d, d + 16], [0, 180], { ...clamp, easing: Easing.inOut(Easing.cubic) }); if (f < d || p >= 180) return null;
          return <div key={i} style={{ position: "absolute", left: BW / 2, top: 0, width: BW / 2, height: BH, background: "#FFFDF5", transformOrigin: "0 50%", transform: `rotateY(${-p}deg)`, boxShadow: "0 0 30px rgba(0,0,0,.25)", borderRadius: "0 10px 10px 0" }}>
            <div style={{ position: "absolute", inset: "12% 10%", backgroundImage: "repeating-linear-gradient(180deg, rgba(0,0,0,.12) 0 3px, transparent 3px 26px)" }} /></div>; })}
      </div>
    </div>}
    {out > 0 && <div style={{ position: "absolute", left: v ? 0 : 1180, right: v ? 0 : undefined, top: v ? 1000 : 260, textAlign: v ? "center" : "left", opacity: out }}>
      <Chip d={8} c={K.green} size={v ? 40 : 36} I={BadgeCheck}>এনসিটিবি পাঠ্যবই</Chip>
      <Pop d={at(s, 0, "সাতটি", 20)}><div style={{ fontFamily: BN, fontWeight: 800, fontSize: v ? 150 : 150, color: K.yel, lineHeight: 1.1, marginTop: 20 }}><Count to={7} d={at(s, 0, "সাতটি", 20)} dur={14} />টি বই</div></Pop>
      <Pop d={at(s, 0, "হাজার", 40)}><div style={{ fontFamily: BN, fontWeight: 800, fontSize: v ? 110 : 110, color: "#fff", lineHeight: 1.1 }}><Count to={1844} d={at(s, 0, "হাজার", 40)} dur={30} /> পাতা</div></Pop>
      <Pop d={at(s, 0, "সাইটের", 70)}><div style={{ fontFamily: BN, fontWeight: 600, fontSize: v ? 50 : 44, color: K.dim, marginTop: 8 }}>সাইটের ভেতরেই পড়ো</div></Pop>
    </div>}
    {two && <AbsoluteFill style={{ alignItems: "center", justifyContent: v ? "flex-start" : "center" }}>
      <div style={{ marginTop: v ? 300 : -30, position: "relative" }}>
        <Browser src="reader.png" w={v ? 1000 : 1400} d={b1 - 2} url="aiuniversitybd.com/academy?book=ssc-math">
          {/* highlighter sweep on an example line */}
          <div style={{ position: "absolute", left: "16.5%", top: "56.5%", height: "4.2%", width: `${interpolate(f, [at(s, 1, "দাগ", 50), at(s, 1, "দাগ", 50) + 14], [0, 20], clamp)}%`, background: "rgba(255,229,80,.55)", mixBlendMode: "multiply", borderRadius: 4 }} />
          <Ring x={0.5} y={94.2} w={38} h={5.2} d={at(s, 1, "চাপে", 18)} c={K.yel} label="এই পাতার পাঠ" side="t" />
        </Browser>
        <div style={{ position: "absolute", right: v ? 20 : -60, top: v ? 640 : 70, display: "flex", flexDirection: v ? "row" : "column", gap: 14 }}>
          <Chip d={at(s, 1, "দাগ", 50)} I={Highlighter} c={K.yel} size={36}>দাগ টানো</Chip>
          <Chip d={at(s, 1, "নোট", 60)} I={StickyNote} c={K.pink} size={36}>নোট</Chip>
          <Chip d={at(s, 1, "বুকমার্ক", 70)} I={Bookmark} c={K.blue} size={36}>বুকমার্ক</Chip>
        </div>
        {/* the class of that page pops out */}
        {(() => { const d = at(s, 1, "ক্লাস", 30) + 2; const k = sp(f, fps, d, 13); if (f < d) return null; const w = v ? 560 : 560;
          return <div style={{ position: "absolute", left: v ? 240 : -110, top: v ? 820 : 420, transform: `scale(${0.4 + 0.6 * k}) rotate(${-3 * k}deg)`, opacity: k, transformOrigin: "50% 100%" }}>
            <Board w={w}><Clip src="cube" from={d} len={120} /></Board>
            <div style={{ position: "absolute", top: -54, left: 0 }}><Chip d={d + 4} c={K.green} size={32}>সেই পাতারই ক্লাস</Chip></div></div>; })()}
      </div>
    </AbsoluteFill>}
  </AbsoluteFill>;
};

/* ---------------- 6 · MCQ + সৃজনশীল ---------------- */
const SPractice: React.FC<SP> = ({ s, v }) => {
  const f = useCurrentFrame(); const { fps } = useVideoConfig(); const b1 = at(s, 1, undefined, 0); const two = f >= b1 - 4;
  const types = [["সাধারণ", "সাধারণ"], ["বহুপদী", "বহুপদী"], ["অভিন্ন তথ্যভিত্তিক", "অভিন্ন"]];
  const W = v ? 1000 : 1240;
  return <AbsoluteFill>
    <div style={{ position: "absolute", left: v ? 40 : 90, top: v ? 300 : 150 }}>
      <Browser src="quizans.png" w={W} d={2} tilt={[8, 18]} zoom={[30, 1.25, 55, 30]} />
    </div>
    {two && <div style={{ position: "absolute", left: v ? 70 : 380, top: v ? 520 : 230, transform: `rotate(${-2 + 2 * sp(f, fps, b1, 14)}deg)` }}>
      <Browser src="cq.png" w={W} d={b1 - 3} tilt={[-6, -16]} zoom={[b1 + 10, 1.3, 50, 35]} />
    </div>}
    {!two && <div style={{ position: "absolute", left: v ? 0 : 1370, right: v ? 0 : undefined, top: v ? 1000 : 200, display: "flex", flexDirection: v ? "row" : "column", flexWrap: "wrap", justifyContent: "center", gap: 20, padding: v ? "0 40px" : 0 }}>
      <Pop d={6}><div style={{ fontFamily: BN, fontWeight: 800, fontSize: v ? 110 : 120, color: K.yel, lineHeight: 1 }}>MCQ</div></Pop>
      {types.map(([n, w], i) => <Chip key={n} d={at(s, 0, w, 14 + i * 16)} c={[K.blue, K.pink, K.green][i]} size={v ? 42 : 40}>{n}</Chip>)}
      <Chip d={at(s, 0, "ব্যাখ্যাসহ", 90)} I={Check} c={K.yel} size={v ? 40 : 38} dark>প্রতিটা উত্তরের ব্যাখ্যা</Chip>
    </div>}
    {two && <div style={{ position: "absolute", left: v ? 0 : 0, right: v ? 0 : 80, top: v ? 1060 : 120, display: "flex", flexDirection: v ? "row" : "column", alignItems: v ? "center" : "flex-end", justifyContent: "center", gap: 18 }}>
      <div style={{ display: "flex", gap: 14 }}>{"কখগঘ".split("").map((c, i) => <Slam key={c} d={at(s, 1, c + ",", 12 + i * 8) || 0} rot={-6 + i * 4}>
        <div style={{ width: v ? 110 : 110, height: v ? 110 : 110, borderRadius: "50%", border: `6px solid ${K.red}`, color: K.red, background: "rgba(255,255,255,.92)", display: "grid", placeItems: "center", fontFamily: BN, fontWeight: 800, fontSize: 60, boxShadow: "0 10px 30px rgba(0,0,0,.4)" }}>{c}</div></Slam>)}</div>
      {!v && <Chip d={at(s, 1, "আদর্শ", 40)} c={K.green} size={38} I={Check}>আদর্শ উত্তরসহ</Chip>}
      {!v && <Chip d={at(s, 1, "টেস্ট", 80)} c={K.yel} size={38} I={ListChecks}>অধ্যায় টেস্ট</Chip>}
    </div>}
    {two && v && <div style={{ position: "absolute", left: 0, right: 0, top: 1210, display: "flex", justifyContent: "center", gap: 14 }}><Chip d={at(s, 1, "আদর্শ", 40)} c={K.green} size={38} I={Check}>আদর্শ উত্তর</Chip><Chip d={at(s, 1, "টেস্ট", 80)} c={K.yel} size={38} I={ListChecks}>অধ্যায় টেস্ট</Chip></div>}
    {two && <div style={{ position: "absolute", left: v ? 0 : 110, right: v ? 0 : undefined, top: v ? 1330 : 860, textAlign: v ? "center" : "left" }}><Pop d={at(s, 1, "টেস্ট", 80) + 10}><div style={{ fontFamily: BN, fontWeight: 800, fontSize: v ? 60 : 56, color: "#fff", textShadow: "0 6px 20px #000" }}><span style={{ color: K.yel }}><Count to={27} d={at(s, 1, "টেস্ট", 80) + 10} dur={20} />টি</span> টেস্ট ও সৃজনশীল সেট</div></Pop></div>}
  </AbsoluteFill>;
};

/* ---------------- 7 · এআই শিক্ষক ---------------- */
const SGuru: React.FC<SP> = ({ s, v }) => {
  const f = useCurrentFrame(); const { fps } = useVideoConfig(); const b1 = at(s, 1, undefined, 0);
  const night = interpolate(f, [0, 12], [0, 1], clamp);
  const has0 = !!B(s, 0); const chatAt = has0 ? at(s, 0, "এআই", 50) - 6 : 4;
  const steps = ["9x² − 30xy + 25y²", "= (3x)² − 2·(3x)·(5y) + (5y)²", "= (3x − 5y)²"];
  const PW = v ? 900 : 760, px = v ? 90 : 1050, py = v ? 560 : 110;
  const photoAt = at(s, 1, "ছবি", 40), ansAt = photoAt + 34;
  return <AbsoluteFill>
    <AbsoluteFill style={{ background: "linear-gradient(180deg, #050B14 0%, #0A1A2A 100%)", opacity: night * 0.75 }} />
    <div style={{ position: "absolute", left: v ? 80 : 130, top: v ? 250 : 180, opacity: night }}>
      <div style={{ display: "flex", alignItems: "center", gap: 26 }}>
        <Moon size={v ? 110 : 120} color={K.yel} fill={K.yel} style={{ filter: `drop-shadow(0 0 30px ${K.yel})` }} />
        <div style={{ fontFamily: MATH, fontSize: v ? 150 : 170, color: "#fff", letterSpacing: 4, fontVariantNumeric: "tabular-nums" }}>02:{String(Math.min(59, Math.floor(f / 8))).padStart(2, "0")}</div>
      </div>
      {!v && <Pop d={has0 ? at(s, 0, "আটকে", 16) : 4}><div style={{ fontFamily: BN, fontWeight: 800, fontSize: 76, color: "#fff", marginTop: 30 }}>আটকে গেছ?</div></Pop>}
      {!v && <Pop d={chatAt + 6}><div style={{ fontFamily: BN, fontWeight: 800, fontSize: 76, color: K.yel }}>প্রশ্ন করো <span style={{ color: "#fff" }}>এআই শিক্ষককে</span></div></Pop>}
      {!v && <Pop d={chatAt + 16}><div style={{ fontFamily: BN, fontWeight: 600, fontSize: 40, color: K.dim, marginTop: 14 }}>পদার্থ স্যার · রসায়ন আপা · গণিত স্যার</div></Pop>}
    </div>
    {/* chat panel (drawn like the site's guru panel) */}
    {(() => { const k = sp(f, fps, chatAt, 15); if (f < chatAt) return null;
      return <div style={{ position: "absolute", left: px, top: py, width: PW, transform: `translateX(${(1 - k) * 200}px)`, opacity: k, borderRadius: 30, overflow: "hidden", background: "#F7F5EF", boxShadow: "0 60px 120px rgba(0,0,0,.6)" }}>
        <div style={{ display: "flex", alignItems: "center", gap: 18, padding: "20px 26px", background: "#16382A" }}>
          <Img src={S("shots/guru-math.jpg")} style={{ width: 74, height: 74, borderRadius: "50%", border: "3px solid #fff" }} />
          <div><div style={{ fontFamily: BN, fontWeight: 800, fontSize: 36, color: "#fff" }}>গণিত স্যার</div><div style={{ display: "inline-block", marginTop: 2, padding: "1px 12px 4px", borderRadius: 8, background: K.yel, fontFamily: BN, fontWeight: 700, fontSize: 22, color: K.ink }}>এআই শিক্ষক</div></div>
          <div style={{ marginLeft: "auto", width: 16, height: 16, borderRadius: "50%", background: "#3DDC97", boxShadow: "0 0 12px #3DDC97" }} />
        </div>
        <div style={{ padding: 26, minHeight: v ? 760 : 650, display: "flex", flexDirection: "column", gap: 18 }}>
          <Pop d={chatAt + 10} y={30} style={{ alignSelf: "flex-start", maxWidth: "85%" }}><div style={{ padding: "14px 22px 18px", borderRadius: "22px 22px 22px 6px", background: "#fff", fontFamily: BN, fontSize: 30, color: "#223", boxShadow: "0 4px 14px rgba(0,0,0,.08)" }}>যেকোনো প্রশ্ন করো — অঙ্ক লিখে বা বইয়ের পাতার ছবি দিয়ে।</div></Pop>
          {f >= photoAt && <Pop d={photoAt} y={40} style={{ alignSelf: "flex-end" }}>
            <div style={{ padding: 10, borderRadius: "22px 22px 6px 22px", background: "#1B5E43" }}>
              <div style={{ position: "relative", width: PW * 0.52, height: PW * 0.27, borderRadius: 14, overflow: "hidden" }}><Img src={S("shots/reader.png")} style={{ position: "absolute", width: PW * 1.7, left: -PW * 0.2, top: -PW * 0.52 }} />
                <div style={{ position: "absolute", inset: 0, background: "#fff", opacity: interpolate(f - photoAt, [0, 6], [0.9, 0], clamp) }} /></div>
              <div style={{ display: "flex", alignItems: "center", gap: 10, padding: "10px 8px 4px", fontFamily: BN, fontSize: 28, color: "#fff" }}><Camera size={28} /> উদাহরণ ২১ বুঝিনি</div>
            </div></Pop>}
          {f >= photoAt + 12 && f < ansAt && <div style={{ alignSelf: "flex-start", display: "flex", gap: 8, padding: "18px 24px", background: "#fff", borderRadius: 20 }}>{[0, 1, 2].map((i) => <div key={i} style={{ width: 14, height: 14, borderRadius: "50%", background: "#1B5E43", opacity: 0.3 + 0.7 * Math.abs(Math.sin((f + i * 5) / 6)) }} />)}</div>}
          {f >= ansAt && <div style={{ alignSelf: "flex-start", width: "92%", padding: "16px 24px 20px", borderRadius: "22px 22px 22px 6px", background: "#fff", boxShadow: "0 4px 14px rgba(0,0,0,.08)" }}>
            <div style={{ fontFamily: BN, fontSize: 28, color: "#335", marginBottom: 8 }}>এটা পূর্ণবর্গ — ধাপে ধাপে দেখো:</div>
            {steps.map((t, i) => { const d = ansAt + 8 + i * 16; return f >= d ? <div key={i} style={{ fontFamily: MATH, fontSize: v ? 38 : 36, color: i === 2 ? "#1B5E43" : "#123", fontWeight: i === 2 ? 700 : 400, opacity: interpolate(f, [d, d + 8], [0, 1], clamp), transform: `translateX(${interpolate(f, [d, d + 8], [-20, 0], clamp)}px)`, padding: "4px 0" }}>{t}{i === 2 && <Check size={34} color="#1B5E43" style={{ marginLeft: 10, verticalAlign: "middle" }} />}</div> : null; })}
          </div>}
        </div>
        <div style={{ padding: "8px 26px 16px", fontFamily: BN, fontSize: 20, color: "#889" }}>দৃশ্যটি উদাহরণ · উত্তর দেয় এআই, পাঠ্যবই ধরে</div>
      </div>; })()}
    {v && <div style={{ position: "absolute", left: 0, right: 0, top: 420, textAlign: "center" }}><Pop d={has0 ? at(s, 0, "আটকে", 16) : 4}><div style={{ fontFamily: BN, fontWeight: 800, fontSize: 70, color: "#fff" }}>আটকে গেছ? <span style={{ color: K.yel }}>প্রশ্ন করো</span></div></Pop></div>}
    {b1 > 1e8 ? null : null}
  </AbsoluteFill>;
};

/* ---------------- 8 · dashboard ---------------- */
const SDash: React.FC<SP> = ({ s, v }) => {
  const f = useCurrentFrame(); const { fps } = useVideoConfig();
  const W = v ? 1000 : 1500; const b1 = at(s, 1, undefined, 0);
  const meter = interpolate(f, [at(s, 1, "মিটার", 90), at(s, 1, "মিটার", 90) + 40], [0, 0.82], { ...clamp, easing: ease });
  return <AbsoluteFill style={{ alignItems: "center" }}>
    <div style={{ marginTop: v ? 300 : 70, transform: v ? undefined : `translateX(${-150 * sp(f, fps, b1, 16)}px) scale(${1 - 0.2 * sp(f, fps, b1, 16)})`, transformOrigin: "0% 30%" }}>
      <Browser src="dash.png" w={W} d={2} tilt={[12, 10]}>
        <Ring x={22.3} y={43} w={39.6} h={55} d={at(s, 0, "রুটিন", 10)} label="আজকের রুটিন" />
        {f < b1 && <Ring x={63.6} y={43} w={31.4} h={31} d={at(s, 0, "রিভিশন", 60)} c={K.pink} label="রিভিশন" />}
        {f >= b1 && f < at(s, 1, "কাউন্টডাউন", 40) && <Ring x={73.3} y={13.5} w={20.3} h={11.5} d={at(s, 1, "টানা", 0)} c={K.green} label="টানা পড়ার দিন" />}
        {f >= at(s, 1, "কাউন্টডাউন", 40) && f < at(s, 1, "মিটার", 90) - 4 && <Ring x={83} y={2.2} w={11.5} h={5.8} d={at(s, 1, "কাউন্টডাউন", 40)} c={K.orange} label="এসএসসি কাউন্টডাউন" />}
        {f >= at(s, 1, "মিটার", 90) - 4 && <Ring x={61.8} y={26} w={11.4} h={11.5} d={at(s, 1, "মিটার", 90) - 4} c={K.yel} label="A+ প্রস্তুতি মিটার" />}
      </Browser>
    </div>
    {/* animated widgets beside the screen */}
    {f >= b1 && <div style={{ position: "absolute", left: v ? 0 : 1500, right: v ? 0 : undefined, top: v ? 1000 : 110, display: "flex", flexDirection: v ? "row" : "column", justifyContent: "center", gap: v ? 24 : 28 }}>
      <Pop d={at(s, 1, "টানা", 0) + 4}><Widget I={Flame} c={K.orange} big={<Count to={12} d={at(s, 1, "টানা", 0) + 4} dur={20} />} small="দিন টানা" /></Pop>
      <Pop d={at(s, 1, "কাউন্টডাউন", 40)}><Widget I={CalendarClock} c={K.blue} big="১৪ মার্চ" small="এসএসসি শুরু" /></Pop>
      <Pop d={at(s, 1, "মিটার", 90)}><div style={{ width: 300, height: 190, borderRadius: 26, background: "rgba(8,22,15,.85)", border: `3px solid ${K.yel}`, display: "grid", placeItems: "center", boxShadow: "0 20px 40px rgba(0,0,0,.4)" }}>
        <svg width={220} height={130} viewBox="0 0 220 130"><path d="M20 115 A 90 90 0 0 1 200 115" fill="none" stroke="rgba(255,255,255,.15)" strokeWidth={22} strokeLinecap="round" />
          <path d="M20 115 A 90 90 0 0 1 200 115" fill="none" stroke={K.yel} strokeWidth={22} strokeLinecap="round" strokeDasharray={283} strokeDashoffset={283 * (1 - meter)} />
          <text x={110} y={110} textAnchor="middle" fontFamily={BN} fontWeight={800} fontSize={44} fill="#fff">A+</text></svg>
        <div style={{ fontFamily: BN, fontWeight: 600, fontSize: 24, color: K.dim, marginTop: -16 }}>প্রস্তুতির মিটার</div></div></Pop>
    </div>}
    {f >= b1 && <div style={{ position: "absolute", left: 0, right: 0, top: v ? 1240 : 790, left: v ? 0 : 1440, right: v ? 0 : 40, textAlign: "center", fontFamily: BN, fontSize: 20, color: K.dim, opacity: 0.8 }}>পাশের সংখ্যাগুলো উদাহরণ — তোমার নিজের পড়া থেকেই মিটার ভরে</div>}
  </AbsoluteFill>;
};
const Widget: React.FC<{ I: React.FC<any>; c: string; big: React.ReactNode; small: string }> = ({ I, c, big, small }) => (
  <div style={{ width: 300, height: 190, borderRadius: 26, background: "rgba(8,22,15,.85)", border: `3px solid ${c}`, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", boxShadow: "0 20px 40px rgba(0,0,0,.4)" }}>
    <div style={{ display: "flex", alignItems: "center", gap: 12 }}><I size={54} color={c} /><span style={{ fontFamily: BN, fontWeight: 800, fontSize: 64, color: "#fff" }}>{big}</span></div>
    <div style={{ fontFamily: BN, fontWeight: 600, fontSize: 28, color: K.dim }}>{small}</div></div>
);

/* ---------------- 9 · app ---------------- */
const SApp: React.FC<SP> = ({ s, v }) => {
  const f = useCurrentFrame();
  return <AbsoluteFill>
    <div style={{ position: "absolute", left: v ? 290 : 1150, top: v ? 260 : 60 }}><Phone src="dashphone.png" h={v ? 1060 : 960} d={0} /></div>
    <div style={{ position: "absolute", left: v ? 0 : 150, right: v ? 0 : undefined, top: v ? 1360 : 330, textAlign: v ? "center" : "left" }}>
      <Pop d={4}><div style={{ display: "flex", alignItems: "center", gap: 20, justifyContent: v ? "center" : "flex-start" }}><Smartphone size={90} color={K.yel} /><span style={{ fontFamily: BN, fontWeight: 800, fontSize: v ? 90 : 110, color: "#fff" }}>ফোনেই <span style={{ color: K.yel }}>পুরো ক্লাস</span></span></div></Pop>
      <div style={{ display: "flex", gap: 16, marginTop: 30, flexWrap: "wrap", justifyContent: v ? "center" : "flex-start" }}>
        <Chip d={at(s, 0, "ফ্রি", 10)} c={K.green} size={42} I={Check}>ফ্রি অ্যাপ</Chip>
        <Chip d={at(s, 0, "বিজ্ঞাপন", 30)} c={K.yel} size={42} I={Sparkles}>কোনো বিজ্ঞাপন নেই</Chip>
      </div>
    </div>
    {f < 0 ? null : null}
  </AbsoluteFill>;
};

/* ---------------- 10 · what's coming ---------------- */
const SUBJ = ["বাংলা ১ম পত্র", "বাংলা ২য় পত্র", "English 1st", "English 2nd", "জীববিজ্ঞান", "উচ্চতর গণিত", "আইসিটি", "ইসলাম শিক্ষা", "বাংলাদেশ ও বিশ্বপরিচয়", "ইতিহাস", "ভূগোল", "পৌরনীতি", "অর্থনীতি", "হিসাববিজ্ঞান", "ফিন্যান্স ও ব্যাংকিং", "ব্যবসায় উদ্যোগ", "কৃষিশিক্ষা", "বিজ্ঞান"];
const SComing: React.FC<SP> = ({ s, v }) => {
  const f = useCurrentFrame(); const { fps } = useVideoConfig();
  const nodes: { t: string; d: number; now?: boolean }[] = [
    { t: "এসএসসি · নবম-দশম", d: 6, now: true },
    { t: "বাকি সব বিষয়", d: at(s, 1, "বাকি", 10) },
    { t: "বোর্ড প্রশ্নব্যাংক ও মডেল টেস্ট", d: at(s, 1, "বোর্ড", 40) },
    { t: "৬ষ্ঠ–৮ম শ্রেণি", d: at(s, 2, "ষষ্ঠ", 10) },
    { t: "এইচএসসি · একাদশ-দ্বাদশ", d: at(s, 2, "এইচএসসি", 50) },
    { t: "ভর্তি প্রস্তুতি", d: at(s, 2, "ভর্তি", 80) },
  ];
  const P = v ? nodes.map((_, i) => [i % 2 ? 700 : 380, 330 + i * 205]) : nodes.map((_, i) => [180 + i * 312, i % 2 ? 380 : 640]);
  const path = P.map((p, i) => (i ? `S ${(P[i - 1][0] + p[0]) / 2 + (v ? (i % 2 ? 120 : -120) : 0)} ${(P[i - 1][1] + p[1]) / 2 + (v ? 0 : (i % 2 ? -60 : 60))} ${p[0]} ${p[1]}` : `M${p[0]} ${p[1]}`)).join(" ");
  const subjAt = at(s, 1, "বিষয়", 20);
  return <AbsoluteFill>
    <div style={{ position: "absolute", left: 0, right: 0, top: v ? 170 : 70, textAlign: "center" }}><Chalk t={<>এটা কেবল <span style={{ color: K.yel }}>শুরু</span></>} d={4} dur={20} size={v ? 96 : 100} font={BN} /></div>
    <svg width="100%" height="100%" style={{ position: "absolute" }}>
      <Draw d={path} at={10} dur={Math.max(40, (nodes[5].d < 1e8 ? nodes[5].d : 160) - 10)} color={K.dim} w={6} len={4000} />
    </svg>
    {nodes.map((n, i) => { if (n.d > 1e8) return null; const k = sp(f, fps, n.d, 11); if (f < n.d) return null; const [x, y] = P[i]; const up = !v && i % 2 === 1;
      return <div key={i} style={{ position: "absolute", left: x, top: y, transform: "translate(-50%,-50%)" }}>
        <div style={{ width: 70, height: 70, borderRadius: "50%", background: n.now ? K.green : "rgba(8,22,15,.9)", border: `5px solid ${n.now ? K.green : K.yel}`, display: "grid", placeItems: "center", transform: `scale(${k})`, boxShadow: `0 0 ${n.now ? 40 : 20}px ${n.now ? K.green : K.yel}` }}>{n.now ? <Check size={42} color={K.ink} strokeWidth={4} /> : <span style={{ fontFamily: BN, fontWeight: 800, fontSize: 34, color: K.yel }}>{bn(i)}</span>}</div>
        <div style={{ position: "absolute", left: v ? (i % 2 ? -360 : 100) : "50%", top: v ? -14 : up ? -150 : 90, transform: v ? undefined : "translateX(-50%)", width: v ? 280 : 300, textAlign: v ? (i % 2 ? "right" : "left") : "center", opacity: k }}>
          <div style={{ fontFamily: BN, fontWeight: 800, fontSize: v ? 40 : 38, color: "#fff", lineHeight: 1.2 }}>{n.t}</div>
          <div style={{ display: "inline-block", marginTop: 6, padding: "2px 14px 5px", borderRadius: 10, background: n.now ? K.green : "transparent", border: n.now ? undefined : `2px dashed ${K.yel}`, fontFamily: BN, fontWeight: 700, fontSize: 24, color: n.now ? K.ink : K.yel }}>{n.now ? "এখন চালু" : "আসছে"}</div>
        </div></div>; })}
    {/* the other subjects rain in around node 1 for a moment */}
    {f >= subjAt && f < subjAt + 70 && SUBJ.map((t, i) => { const d = subjAt + i * 1.5; const p = interpolate(f, [d, d + 14, subjAt + 54, subjAt + 70], [0, 1, 1, 0], clamp); const ang = (i / SUBJ.length) * Math.PI * 2; const r = v ? 300 : 330;
      const [x, y] = P[1]; return <div key={t} style={{ position: "absolute", left: x + Math.cos(ang) * r * (0.6 + 0.4 * p), top: y + Math.sin(ang) * r * 0.55 * (0.6 + 0.4 * p), transform: "translate(-50%,-50%)", opacity: p, padding: "4px 14px 7px", borderRadius: 10, background: "rgba(8,22,15,.85)", border: `2px solid ${K.faint}`, fontFamily: BN, fontSize: 24, color: K.chalk, whiteSpace: "nowrap" }}>{t}</div>; })}
  </AbsoluteFill>;
};

/* ---------------- 11 · CTA ---------------- */
const SCta: React.FC<SP> = ({ s, v }) => {
  const f = useCurrentFrame(); const { fps } = useVideoConfig(); const b1 = at(s, 1, undefined, 0); const two = f >= b1 - 4;
  const url = "aiuniversitybd.com/academy"; const ty = Math.floor(interpolate(f, [b1 + 30, b1 + 70], [0, url.length], clamp));
  const k1 = sp(f, fps, 0, 16);
  return <AbsoluteFill style={{ alignItems: "center", justifyContent: "center" }}>
    {!two && <AbsoluteFill style={{ alignItems: "center", justifyContent: "center" }}>
      <div style={{ width: v ? 980 : 1240, borderRadius: 30, overflow: "hidden", transform: `scale(${0.9 + 0.1 * k1}) translateY(${v ? -120 : -40}px)`, opacity: k1, boxShadow: "0 60px 120px rgba(0,0,0,.6)", border: "6px solid rgba(255,255,255,.85)" }}>
        <Img src={S("shots/hero.png")} style={{ width: "100%", display: "block", transform: `scale(${1.05 + f * 0.0008})` }} />
      </div>
      <div style={{ position: "absolute", left: 0, right: 0, bottom: v ? 520 : 70, textAlign: "center" }}><div><Chalk t="প্রাইভেট-কোচিংয়ের খরচ ছাড়াই" d={6} dur={22} size={v ? 58 : 60} font={BN} color={K.chalk} /></div><Chalk t={<>ভালো পড়া, এখন <span style={{ color: K.yel }}>সবার জন্য</span></>} d={at(s, 0, "ভালো", 30)} dur={22} size={v ? 84 : 92} font={BN} /></div>
    </AbsoluteFill>}
    {two && <div style={{ textAlign: "center", transform: `translateY(${v ? -120 : -30}px)` }}>
      <Pop d={b1}><div style={{ display: "flex", alignItems: "center", justifyContent: "center", gap: 22 }}><Img src={staticFile("brand/logo-dark.png")} style={{ height: v ? 110 : 110 }} /><div style={{ width: 4, height: 84, background: K.dim }} /><div style={{ fontFamily: TIRO, fontSize: v ? 86 : 90, color: K.chalk }}>একাডেমি</div></div></Pop>
      <Pop d={b1 + 8}><div style={{ fontFamily: TIRO, fontSize: v ? 110 : 120, color: "#fff", marginTop: 16 }}>মিশন এসএসসি ২০২৭</div></Pop>
      <Slam d={at(s, 1, "ভর্তি", 20)} style={{ marginTop: 30, display: "inline-block" }}>
        <div style={{ padding: "18px 60px 26px", borderRadius: 999, background: `linear-gradient(180deg, #FFE58A, ${K.gold})`, color: K.ink, fontFamily: BN, fontWeight: 800, fontSize: v ? 72 : 70, boxShadow: `0 0 ${50 + 25 * Math.sin(f / 6)}px ${K.gold}aa`, transform: `scale(${1 + 0.03 * Math.sin(f / 6)})` }}>আজই ফ্রি ভর্তি হও</div></Slam>
      <div style={{ marginTop: 34, height: 80 }}>{f >= b1 + 30 && <span style={{ display: "inline-block", padding: "10px 34px 14px", borderRadius: 18, background: "rgba(255,255,255,.95)", fontFamily: BN, fontWeight: 700, fontSize: v ? 52 : 54, color: K.ink }}>{url.slice(0, ty)}<span style={{ opacity: f % 20 < 10 ? 1 : 0 }}>|</span></span>}</div>
      <Pop d={b1 + 70}><div style={{ marginTop: 26, fontFamily: BN, fontWeight: 600, fontSize: v ? 34 : 32, color: K.dim, lineHeight: 1.5, maxWidth: v ? 900 : 1500, margin: "26px auto 0" }}>এনসিটিবি পাঠ্যবই ধরে · এসএসসি শুরু ১৪ মার্চ ২০২৭{v ? <br /> : " · "}অ্যান্ড্রয়েড অ্যাপও আছে</div></Pop>
    </div>}
    {two && <div style={{ position: "absolute", left: 0, right: 0, bottom: v ? 300 : 26, textAlign: "center", fontFamily: BN, fontSize: v ? 22 : 20, color: "rgba(244,241,232,.5)", padding: "0 40px" }}>ভিডিওর শিক্ষক ও কণ্ঠ এআই-তৈরি · AI University সরকারি বা শিক্ষা বোর্ডের প্রতিষ্ঠান নয়</div>}
  </AbsoluteFill>;
};

/* ================= promo 2 (all levels): ladder · stat · brand2 · adm · levels · cta2 ================= */
const STEPS = ["৬ষ্ঠ শ্রেণি", "৮ম শ্রেণি", "এসএসসি", "এইচএসসি", "ভর্তি পরীক্ষা", "বিশ্ববিদ্যালয়"];
const SLadder: React.FC<SP> = ({ s, v }) => {
  const f = useCurrentFrame(); const { fps } = useVideoConfig();
  const sw = v ? 150 : 255, sh = v ? 160 : 118, x0 = v ? 90 : 260, y0 = v ? 1470 : 900;
  const show = [at(s, 0, "ষষ্ঠ", 0), at(s, 0, "শ্রেণি", 14) + 8, at(s, 0, "এসএসসি", 39), at(s, 0, "এইচএসসি", 65), at(s, 0, "ভর্তি", 113), at(s, 0, "পরীক্ষা", 125) + 14];
  const pts = STEPS.map((_, i) => [x0 + i * sw, y0 - (i + 1) * sh]);
  const path = "M" + x0 + " " + y0 + STEPS.map((_, i) => ` L${x0 + i * sw} ${y0 - (i + 1) * sh} L${x0 + (i + 1) * sw} ${y0 - (i + 1) * sh}`).join("");
  let reached = -1; show.forEach((d, i) => { if (f >= d) reached = i; });
  // the learner dot climbs to the step just reached
  const climb = (fr: number) => { let r = -1; show.forEach((d, i) => { if (fr >= d) r = i; }); if (r < 0) return [x0 + 20, y0]; const d = show[r]; const p = interpolate(fr, [d, d + 10], [0, 1], { ...clamp, easing: ease }); const a = r ? [pts[r - 1][0] + sw * 0.5, pts[r - 1][1]] : [x0 + 20, y0]; const b = [pts[r][0] + sw * 0.5, pts[r][1]]; return [a[0] + (b[0] - a[0]) * p, a[1] + (b[1] - a[1]) * p - Math.sin(p * Math.PI) * 60]; };
  const [dx, dy] = climb(f);
  const b1 = at(s, 1, undefined, 0); const zoom = f >= b1 ? interpolate(f, [b1, b1 + 40], [1, v ? 0.92 : 0.9], { ...clamp, easing: ease }) : 1;
  const tags: [string, number, number, string][] = [["কোচিং", at(s, 1, "কোচিং", 135), 2, K.pink], ["প্রাইভেট", at(s, 1, "প্রাইভেট", 159), 3, K.orange], ["খরচ ↑", at(s, 1, "খরচ", 193), 4, K.red]];
  return <AbsoluteFill>
    <AbsoluteFill style={{ background: "#000", opacity: interpolate(f, [0, 14], [1, 0], clamp) }} />
    <AbsoluteFill style={{ transform: `scale(${zoom})`, transformOrigin: v ? "50% 60%" : "50% 55%" }}>
      <svg width="100%" height="100%" style={{ position: "absolute", overflow: "visible" }}>
        <Draw d={path} at={Math.max(2, show[0] - 4)} dur={Math.max(60, show[5] - show[0])} color={K.chalk} w={7} len={5000} />
        <Draw d={`M${x0 - 60} ${y0} L${x0 + 6 * sw + 60} ${y0}`} at={2} dur={14} color={K.dim} w={4} />
      </svg>
      {STEPS.map((t, i) => { const d = show[i]; if (f < d) return null; const k = sp(f, fps, d, 12); const [x, y] = pts[i]; const top = i === 5;
        return <div key={t} style={{ position: "absolute", left: x, top: y - (v ? 86 : 70), width: sw, textAlign: "center", transform: `translateY(${(1 - k) * 30}px)`, opacity: k }}>
          <div style={{ fontFamily: BN, fontWeight: 800, fontSize: v ? 30 : 36, lineHeight: 1.15, color: top ? K.yel : i === reached ? "#fff" : K.chalk, textShadow: top ? `0 0 24px ${K.gold}` : undefined }}>{t}</div></div>; })}
      {f >= show[0] && <div style={{ position: "absolute", left: dx - 20, top: dy - 20, width: 40, height: 40, borderRadius: "50%", background: K.yel, boxShadow: `0 0 40px ${K.yel}` }}><div style={{ position: "absolute", top: 46, left: -14, fontFamily: BN, fontWeight: 700, fontSize: 30, color: K.yel, whiteSpace: "nowrap" }}>তুমি</div></div>}
      {tags.map(([t, d, i, c]) => d < 1e8 && <Slam key={t} d={d} rot={-8 + i * 3} style={{ position: "absolute", left: pts[i][0] + (v ? -10 : 20), top: pts[i][1] + (v ? 30 : 24) }}>
        <div style={{ padding: "6px 20px 10px", border: `5px solid ${c}`, borderRadius: 14, color: c, background: "rgba(10,20,14,.75)", fontFamily: BN, fontWeight: 800, fontSize: v ? 38 : 42, whiteSpace: "nowrap" }}>{t}</div></Slam>)}
    </AbsoluteFill>
    {b1 < 1e8 && <div style={{ position: "absolute", left: 0, right: 0, top: v ? 200 : 70, textAlign: "center" }}><Chalk t={<>সিঁড়িটা <span style={{ color: K.yel }}>অনেক লম্বা</span></>} d={at(s, 1, "সিঁড়িটা", 20)} dur={22} size={v ? 90 : 84} font={BN} /></div>}
  </AbsoluteFill>;
};

const SStat: React.FC<SP> = ({ s, v }) => {
  const f = useCurrentFrame(); const { fps } = useVideoConfig();
  const nAt = at(s, 0, "বাষট্টি", 88), failAt = at(s, 1, "আটত্রিশ", 55);
  const val = interpolate(f, [nAt - 6, nAt + 40], [0, 62.25], { ...clamp, easing: ease });
  const D = v ? 56 : 54, G = v ? 14 : 14; const gw = 10 * D + 9 * G;
  return <AbsoluteFill>
    <div style={{ position: "absolute", left: v ? 0 : 120, right: v ? 0 : undefined, top: v ? 210 : 250, textAlign: v ? "center" : "left" }}>
      <Chip d={4} c={K.blue} size={v ? 40 : 36}>এসএসসি ২০২৬ · সব শিক্ষা বোর্ড</Chip>
      <Pop d={at(s, 0, "পাসের", 54)}><div style={{ fontFamily: BN, fontWeight: 700, fontSize: v ? 56 : 54, color: K.dim, marginTop: 24 }}>পাসের হার</div></Pop>
      {f >= nAt - 6 && <div style={{ fontFamily: BN, fontWeight: 800, fontSize: v ? 210 : 230, lineHeight: 1, color: "#fff", fontVariantNumeric: "tabular-nums" }}>{bn(val.toFixed(2))}<span style={{ fontSize: "0.5em", color: K.yel }}>%</span></div>}
      <Pop d={failAt + 6}><div style={{ fontFamily: BN, fontWeight: 800, fontSize: v ? 64 : 62, color: K.red, marginTop: 14 }}>১০০ জনে ~৩৮ জন পারেনি</div></Pop>
    </div>
    <div style={{ position: "absolute", left: v ? (1080 - gw) / 2 : 1060, top: v ? 760 : 190, display: "grid", gridTemplateColumns: `repeat(10, ${D}px)`, gap: G }}>
      {Array.from({ length: 100 }).map((_, i) => { const d = 10 + i * 0.9; const k = sp(f, fps, d, 14); const fail = i >= 62; const fk = fail ? sp(f, fps, failAt + (i - 62) * 0.8, 12) : 0;
        return <div key={i} style={{ width: D, height: D, borderRadius: "50%", transform: `scale(${k * (1 - 0.2 * fk)})`, background: fail ? `rgba(255,107,91,${0.15 + 0.75 * fk})` : `rgba(168,230,161,${f >= nAt ? 0.9 : 0.35})`, border: `3px solid ${fail && fk > 0.2 ? K.red : "rgba(244,241,232,.35)"}`, boxShadow: fail && fk > 0.5 ? `0 0 16px ${K.red}88` : undefined }} />; })}
    </div>
    <div style={{ position: "absolute", left: 0, right: 0, bottom: v ? 250 : 12, textAlign: "center", fontFamily: BN, fontSize: v ? 22 : 20, color: "rgba(244,241,232,.5)" }}>সূত্র: শিক্ষা বোর্ডগুলোর এসএসসি ২০২৬ ফল (সব বোর্ড মিলিয়ে)</div>
  </AbsoluteFill>;
};

const SBrand2: React.FC<SP> = ({ s, v }) => {
  const f = useCurrentFrame(); const { fps } = useVideoConfig(); const k = sp(f, fps, at(s, 0, "এআই", 16) - 4, 14, 0.8); const end = s.len;
  const lv: [string, number, string][] = [["৬ষ্ঠ–৮ম", at(s, 0, "ষষ্ঠ", 79), K.blue], ["এসএসসি", at(s, 0, "শ্রেণি", 90) + 4, K.green], ["এইচএসসি", at(s, 0, "থেকে", 99) + 4, K.pink], ["ভর্তি প্রস্তুতি", at(s, 0, "ভর্তি", 111), K.yel]];
  const one = at(s, 0, "এক", 188);
  return <AbsoluteFill style={{ alignItems: "center", justifyContent: "center" }}>
    <AbsoluteFill style={{ opacity: 0.35 * k, background: `repeating-conic-gradient(from ${f * 0.4}deg at 50% ${v ? 40 : 42}%, rgba(255,229,138,.16) 0deg 6deg, transparent 6deg 18deg)`, maskImage: "radial-gradient(circle at 50% 45%, #000 0%, transparent 65%)", WebkitMaskImage: "radial-gradient(circle at 50% 45%, #000 0%, transparent 65%)" }} />
    <div style={{ textAlign: "center", transform: `scale(${0.85 + 0.15 * k}) translateY(${v ? -160 : -40}px)`, opacity: Math.min(1, k * 1.6) }}>
      <div style={{ display: "flex", alignItems: "center", justifyContent: "center", gap: 26 }}>
        <Img src={staticFile("brand/logo-dark.png")} style={{ height: v ? 120 : 130 }} />
        <div style={{ width: 4, height: v ? 90 : 100, background: K.dim }} />
        <div style={{ fontFamily: TIRO, fontSize: v ? 104 : 112, color: K.chalk }}>একাডেমি</div>
      </div>
      <div style={{ marginTop: v ? 50 : 34, display: "flex", gap: v ? 16 : 22, justifyContent: "center", flexWrap: "wrap", maxWidth: v ? 900 : 1600 }}>
        {lv.map(([t, d, c]) => <Chip key={t} d={d} c={c} size={v ? 54 : 52}>{t}</Chip>)}
      </div>
      <Slam d={one - 2} rot={-2} style={{ marginTop: v ? 60 : 44, display: "inline-block" }}>
        <div style={{ fontFamily: BN, fontWeight: 800, fontSize: v ? 96 : 100, color: "#fff", textShadow: `0 0 40px ${K.gold}66` }}>পুরো পথ, <span style={{ color: K.yel }}>এক জায়গায়</span></div></Slam>
    </div>
    <AbsoluteFill style={{ background: "#000", opacity: interpolate(f, [end - 6, end], [0, 0.6], clamp) }} />
  </AbsoluteFill>;
};

const NAVY = "#0B1E3F";
const SAdm: React.FC<SP> = ({ s, v }) => {
  const f = useCurrentFrame(); const { fps } = useVideoConfig();
  const cuts: [number, string][] = ([[at(s, 0, undefined, 0), "admpredict"], [at(s, 0, "মেডিকেল", 74), "admcross"], [at(s, 0, "বিজ্ঞান", 162), "admsteps"], [at(s, 1, undefined, 0), "admquiz"], [at(s, 1, "ফাঁদ", 62) - 4, "admtrap"], [at(s, 1, "সময়", 108) - 4, "admsteps"]] as [number, string][]).filter((c) => c[0] < 1e8);
  let ci = 0; cuts.forEach((c, i) => { if (f >= c[0] - 2) ci = i; });
  const tint = interpolate(f, [0, 16], [0, 1], clamp);
  const W = v ? 960 : 1060;
  const tracks: [string, number, React.FC<any>][] = [["মেডিকেল", at(s, 0, "মেডিকেল", 74), Stethoscope], ["ইঞ্জিনিয়ারিং", at(s, 0, "ইঞ্জিনিয়ারিং", 98), Wrench], ["বিশ্ববিদ্যালয় · বিজ্ঞান", at(s, 0, "বিজ্ঞান", 162), FlaskConical], ["বিশ্ববিদ্যালয় · মানবিক", at(s, 0, "মানবিক", 183), BookOpen], ["বিশ্ববিদ্যালয় · ব্যবসায় শিক্ষা", at(s, 0, "ব্যবসায়", 208), Briefcase]];
  const feats: [string, number, React.FC<any>, string][] = [["আগের প্রশ্নের ধরন", at(s, 1, "প্রশ্নের", 24), History, K.blue], ["ফাঁদ চেনা", at(s, 1, "ফাঁদ", 62), TriangleAlert, K.red], ["সময় বাঁচানো", at(s, 1, "সময়", 108), Timer, K.green]];
  const kk = sp(f, fps, 2, 16);
  return <AbsoluteFill>
    <AbsoluteFill style={{ background: `radial-gradient(110% 80% at 40% 30%, #17345F 0%, ${NAVY} 50%, #050E20 100%)`, opacity: tint * 0.92 }} />
    <div style={{ position: "absolute", left: v ? 60 : 90, top: v ? 290 : 140, perspective: 2400, transform: `scale(${0.85 + 0.15 * kk})`, opacity: kk }}>
      <div style={{ transform: `rotateY(${(v ? 0 : 8) + 3 * Math.sin(f / 60)}deg) rotateX(${3 + 2 * Math.cos(f / 70)}deg)` }}>
        <div style={{ width: W, height: W * 9 / 16, padding: 14, borderRadius: 18, background: "linear-gradient(135deg,#2B4C86,#0B1E3F)", boxShadow: "0 50px 110px rgba(0,0,0,.65), inset 0 2px 0 rgba(255,255,255,.25)", boxSizing: "content-box" }}>
          <div style={{ width: W, height: W * 9 / 16, borderRadius: 8, overflow: "hidden", position: "relative", background: "#000" }}>
            {cuts.map((c, i) => i === ci ? <Sequence key={i} from={c[0]} layout="none"><Clip src={c[1]} len={200} z={[1, 1.05]} /><AbsoluteFill style={{ background: "#fff", opacity: interpolate(f - c[0], [0, 5], [0.45, 0], clamp) }} /></Sequence> : null)}
          </div>
        </div>
      </div>
      <div style={{ position: "absolute", top: -34, left: 24 }}><Chip d={6} c={K.yel} size={30}>নমুনা ক্লাস</Chip></div>
    </div>
    <div style={{ position: "absolute", left: v ? 60 : 1240, right: v ? 60 : 60, top: v ? 900 : 150 }}>
      <Pop d={at(s, 0, "ভর্তি", 30)}><div style={{ fontFamily: BN, fontWeight: 800, fontSize: v ? 96 : 90, color: "#fff", lineHeight: 1.05 }}>ভর্তি প্রস্তুতি</div></Pop>
      <Pop d={at(s, 0, "আসছে", 14) + 20}><div style={{ display: "inline-block", marginTop: 10, padding: "4px 18px 8px", borderRadius: 12, border: `3px dashed ${K.yel}`, fontFamily: BN, fontWeight: 700, fontSize: 30, color: K.yel }}>তৈরি হচ্ছে · শীঘ্রই</div></Pop>
      <div style={{ display: "flex", flexDirection: v ? "row" : "column", flexWrap: "wrap", gap: v ? 12 : 14, marginTop: 26 }}>
        {tracks.map(([t, d, I]) => <Chip key={t} d={d} c="#BFD6FF" size={v ? 34 : 34} I={I}>{t}</Chip>)}
      </div>
    </div>
    <div style={{ position: "absolute", left: v ? 0 : 90, right: v ? 0 : undefined, top: v ? 1330 : 800, display: "flex", gap: 16, justifyContent: v ? "center" : "flex-start", flexWrap: "wrap", padding: v ? "0 40px" : 0 }}>
      {feats.map(([t, d, I, c]) => <Chip key={t} d={d} c={c} size={v ? 36 : 38} I={I} dark>{t}</Chip>)}
    </div>
  </AbsoluteFill>;
};

const SLevels: React.FC<SP> = ({ s, v }) => {
  const f = useCurrentFrame(); const { fps } = useVideoConfig();
  const cards: { t: string; sub: string; st: string; now?: boolean; d: number; I: React.FC<any>; c: string }[] = [
    { t: "৬ষ্ঠ–৮ম শ্রেণি", sub: "এনসিটিবির নতুন পাঠ্যবই ধরে", st: "শীঘ্রই", d: at(s, 0, "ষষ্ঠ", 0), I: School, c: K.blue },
    { t: "নবম-দশম · এসএসসি", sub: "চকবোর্ড ক্লাস, বই, অনুশীলন", st: "এখন চালু", now: true, d: 4, I: BadgeCheck, c: K.green },
    { t: "একাদশ-দ্বাদশ · এইচএসসি", sub: "বিজ্ঞান · মানবিক · ব্যবসায়", st: "শীঘ্রই", d: at(s, 0, "একাদশ-দ্বাদশের", 76), I: BookOpen, c: K.pink },
    { t: "ভর্তি প্রস্তুতি", sub: "মেডিকেল, ইঞ্জিনিয়ারিং, বিশ্ববিদ্যালয়", st: "তৈরি হচ্ছে", d: 12, I: GraduationCap, c: K.yel },
  ];
  const cw = v ? 440 : 400, ch = v ? 380 : 400;
  const pos = v ? cards.map((_, i) => [80 + (i % 2) * (cw + 40), 420 + Math.floor(i / 2) * (ch + 40)]) : cards.map((_, i) => [110 + i * (cw + 30), 300]);
  const b1 = at(s, 1, undefined, 0);
  return <AbsoluteFill>
    <div style={{ position: "absolute", left: 0, right: 0, top: v ? 210 : 80, textAlign: "center" }}><Chalk t={<>ধাপে <span style={{ color: K.yel }}>ধাপে</span></>} d={4} dur={18} size={v ? 100 : 96} font={BN} /></div>
    <svg width="100%" height="100%" style={{ position: "absolute" }}>{!v && <Draw d={`M${110 + cw / 2} ${300 + ch + 40} L${110 + 3 * (cw + 30) + cw / 2} ${300 + ch + 40}`} at={8} dur={40} color={K.faint} w={4} dash="14 16" />}</svg>
    {cards.map((c, i) => { if (f < c.d) return null; const k = sp(f, fps, c.d, 12); const [x, y] = pos[i];
      return <div key={c.t} style={{ position: "absolute", left: x, top: y, width: cw, height: ch, boxSizing: "border-box", padding: v ? "30px 30px" : "34px 30px", borderRadius: 28, background: c.now ? "rgba(168,230,161,.14)" : "rgba(8,22,15,.8)", border: `4px ${c.now ? "solid" : "dashed"} ${c.c}`, boxShadow: c.now ? `0 0 50px ${K.green}55` : "0 20px 50px rgba(0,0,0,.4)", transform: `translateY(${(1 - k) * 80}px) scale(${0.8 + 0.2 * k})`, opacity: Math.min(1, k * 1.5) }}>
        <c.I size={v ? 70 : 74} color={c.c} strokeWidth={2.2} />
        <div style={{ fontFamily: BN, fontWeight: 800, fontSize: v ? 44 : 44, color: "#fff", lineHeight: 1.15, marginTop: 14 }}>{c.t}</div>
        <div style={{ fontFamily: BN, fontWeight: 500, fontSize: v ? 28 : 28, color: K.dim, marginTop: 10, lineHeight: 1.3 }}>{c.sub}</div>
        <div style={{ position: "absolute", left: 30, bottom: 28, display: "inline-flex", alignItems: "center", gap: 8, padding: "4px 18px 8px", borderRadius: 12, background: c.now ? K.green : "transparent", border: c.now ? undefined : `2px dashed ${c.c}`, fontFamily: BN, fontWeight: 700, fontSize: 28, color: c.now ? K.ink : c.c }}>{c.now && <Check size={26} strokeWidth={4} />}{c.st}</div>
      </div>; })}
    {b1 < 1e8 && <div style={{ position: "absolute", left: 0, right: 0, top: v ? 1300 : 790, textAlign: "center" }}>
      <Slam d={at(s, 1, "যাচাই", 0) + 2} rot={-3} style={{ display: "inline-block" }}><div style={{ padding: "12px 40px 18px", border: `6px solid ${K.green}`, borderRadius: 20, color: K.green, fontFamily: BN, fontWeight: 800, fontSize: v ? 58 : 60, background: "rgba(10,25,18,.8)" }}>যাচাই করে তবেই চালু ✓</div></Slam>
      <Pop d={at(s, 1, "তারিখের", 93)}><div style={{ fontFamily: BN, fontWeight: 600, fontSize: v ? 40 : 40, color: K.dim, marginTop: 18 }}>তাই কোনো তারিখের প্রতিশ্রুতি নয়</div></Pop>
    </div>}
  </AbsoluteFill>;
};

const SCta2: React.FC<SP> = ({ s, v }) => {
  const f = useCurrentFrame(); const { fps } = useVideoConfig(); const b1 = at(s, 1, undefined, 0); const two = f >= b1 - 4;
  const url = "aiuniversitybd.com/academy"; const ty = Math.floor(interpolate(f, [at(s, 1, "এআই", 62), at(s, 1, "একাডেমি", 137)], [0, url.length], clamp));
  const k1 = sp(f, fps, 0, 16);
  return <AbsoluteFill style={{ alignItems: "center", justifyContent: "center" }}>
    {!two && <AbsoluteFill style={{ alignItems: "center", justifyContent: "center" }}>
      <div style={{ width: v ? 980 : 1060, borderRadius: 30, overflow: "hidden", transform: `scale(${0.9 + 0.1 * k1}) translateY(${v ? -200 : -110}px)`, opacity: k1, boxShadow: "0 60px 120px rgba(0,0,0,.6)", border: "6px solid rgba(255,255,255,.85)" }}>
        <Img src={S("shots/hero.png")} style={{ width: "100%", display: "block", transform: `scale(${1.05 + f * 0.0008})` }} />
      </div>
      <div style={{ position: "absolute", left: 0, right: 0, bottom: v ? 400 : 30, textAlign: "center" }}>
        <div><Chalk t={<><Smartphone size={v ? 52 : 54} style={{ verticalAlign: "-8%" }} /> একটা ফোন আর ইন্টারনেট থাকলেই</>} d={6} dur={22} size={v ? 56 : 58} font={BN} /></div>
        <Chalk t={<>পুরো পথটা, <span style={{ color: K.yel }}>এক জায়গায়</span></>} d={at(s, 0, "পুরো", 71)} dur={22} size={v ? 86 : 94} font={BN} /></div>
    </AbsoluteFill>}
    {two && <div style={{ textAlign: "center", transform: `translateY(${v ? -140 : -40}px)` }}>
      <Pop d={b1}><div style={{ display: "flex", alignItems: "center", justifyContent: "center", gap: 22 }}><Img src={staticFile("brand/logo-dark.png")} style={{ height: 110 }} /><div style={{ width: 4, height: 84, background: K.dim }} /><div style={{ fontFamily: TIRO, fontSize: v ? 86 : 90, color: K.chalk }}>একাডেমি</div></div></Pop>
      <Pop d={b1 + 8}><div style={{ fontFamily: TIRO, fontSize: v ? 78 : 92, color: "#fff", marginTop: 16, lineHeight: 1.2 }}>৬ষ্ঠ শ্রেণি থেকে{v ? <br /> : " "}ভর্তি পরীক্ষা পর্যন্ত</div></Pop>
      <Slam d={at(s, 1, "ভর্তি", 32)} style={{ marginTop: 30, display: "inline-block" }}>
        <div style={{ padding: "18px 60px 26px", borderRadius: 999, background: `linear-gradient(180deg, #FFE58A, ${K.gold})`, color: K.ink, fontFamily: BN, fontWeight: 800, fontSize: v ? 72 : 70, boxShadow: `0 0 ${50 + 25 * Math.sin(f / 6)}px ${K.gold}aa`, transform: `scale(${1 + 0.03 * Math.sin(f / 6)})` }}>আজই ভর্তি হও</div></Slam>
      <div style={{ marginTop: 34, height: 80 }}>{ty > 0 && <span style={{ display: "inline-block", padding: "10px 34px 14px", borderRadius: 18, background: "rgba(255,255,255,.95)", fontFamily: BN, fontWeight: 700, fontSize: v ? 52 : 54, color: K.ink }}>{url.slice(0, ty)}<span style={{ opacity: f % 20 < 10 ? 1 : 0 }}>|</span></span>}</div>
      <Pop d={at(s, 1, "একাডেমি", 137) + 6}><div style={{ fontFamily: BN, fontWeight: 600, fontSize: v ? 34 : 32, color: K.dim, lineHeight: 1.5, maxWidth: v ? 900 : 1500, margin: "26px auto 0" }}>এসএসসি অংশ সম্পূর্ণ ফ্রি · এনসিটিবি পাঠ্যবই ধরে{v ? <br /> : " · "}অ্যান্ড্রয়েড অ্যাপও আছে</div></Pop>
    </div>}
    {two && <div style={{ position: "absolute", left: 0, right: 0, bottom: v ? 300 : 26, textAlign: "center", fontFamily: BN, fontSize: v ? 22 : 20, color: "rgba(244,241,232,.5)", padding: "0 40px" }}>ভিডিওর শিক্ষক ও কণ্ঠ এআই-তৈরি · ভর্তি প্রস্তুতির দৃশ্য তৈরি হতে থাকা নমুনা ক্লাস থেকে · AI University সরকারি বা শিক্ষা বোর্ডের প্রতিষ্ঠান নয়</div>}
  </AbsoluteFill>;
};

/* ---------------- captions (phrase by phrase, words pop) ---------------- */
const Caption: React.FC<{ s: Scene; v: boolean }> = ({ s, v }) => {
  const f = useCurrentFrame();
  const b = s.beats.filter((x) => f >= x.a - 2).pop(); if (!b || b.nocap || f > b.b + 4) return null;
  const text = b.cap || b.t; const phrases = text.split(/(?<=[।?!—,])\s+/).reduce((acc: string[], p) => { const L = acc[acc.length - 1]; if (L && (L + p).replace(/\*/g, "").length < (v ? 26 : 44)) acc[acc.length - 1] = L + " " + p; else acc.push(p); return acc; }, []);
  const tot = text.replace(/\*/g, "").length || 1; let acc = 0;
  const ph = phrases.map((p) => { const st = acc; acc += p.replace(/\*/g, "").length + 1; return { p, st: b.a + (st / tot) * b.frames }; });
  const k = Math.max(0, ph.filter((x) => f >= x.st - 2).length - 1); const P = ph[k];
  const words = P.p.split(/(\*[^*]+\*)/).filter(Boolean).flatMap((x) => x.startsWith("*") ? x.slice(1, -1).split(/\s+/).map((w) => [w, true] as [string, boolean]) : x.split(/\s+/).filter(Boolean).map((w) => [w, false] as [string, boolean]));
  const plen = P.p.replace(/\*/g, "").length || 1; const pf = (ph[k + 1]?.st ?? b.b) - P.st; let wa = 0;
  return <div style={{ position: "absolute", left: v ? 50 : 160, right: v ? 50 : 160, bottom: v ? 330 : 54, display: "flex", justifyContent: "center", zIndex: 50 }}>
    <div style={{ display: "flex", flexWrap: "wrap", justifyContent: "center", columnGap: v ? 14 : 16, rowGap: 6, padding: v ? "14px 26px 20px" : "10px 30px 16px", borderRadius: 22, background: "rgba(6,16,11,.72)", boxShadow: "0 10px 30px rgba(0,0,0,.35)" }}>
      {words.map(([w, h], i) => { const ws = P.st + (wa / plen) * pf * 0.88; wa += w.length + 1; const t = f - ws;
        const sc = interpolate(t, [0, 4, 7], [0.6, 1.1, 1], { ...clamp, easing: ease }); const o = interpolate(t, [-1, 2], [0.25, 1], clamp);
        return <span key={k + "-" + i} style={{ display: "inline-block", opacity: o, transform: `scale(${sc})`, fontFamily: BN, fontWeight: 700, fontSize: v ? 54 : 50, lineHeight: 1.3, color: h ? K.ink : "#fff", background: h ? K.yel : "transparent", padding: h ? "0 10px" : 0, borderRadius: 8 }}>{w}</span>; })}
    </div>
  </div>;
};

/* ---------------- assembly ---------------- */
const MAP: Record<string, React.FC<SP>> = { hook: SHook, chaos: SChaos, brand: SBrand, board: SBoard, book: SBook, practice: SPractice, guru: SGuru, dash: SDash, app: SApp, coming: SComing, cta: SCta, ladder: SLadder, stat: SStat, brand2: SBrand2, adm: SAdm, levels: SLevels, cta2: SCta2 };
const SFX: Record<string, [string, number, number][]> = { // [file, frame offset (from scene start or "beat:word" via negative), volume]
  hook: [["tick", 0, 0.5], ["chalk", 6, 0.35]], chaos: [["whoosh", 0, 0.35]], brand: [["boom", 0, 0.55]], board: [["whoosh", 0, 0.3], ["chalk", 4, 0.2]],
  book: [["page", 10, 0.5], ["page", 26, 0.45], ["page", 42, 0.4], ["page", 58, 0.35]], practice: [["whoosh", 0, 0.3]], guru: [["whoosh", 0, 0.3]],
  dash: [["whoosh", 0, 0.3]], app: [["pop", 4, 0.4]], coming: [["chalk", 4, 0.3]], cta: [["whoosh", 0, 0.3]],
  ladder: [["chalk", 6, 0.35]], stat: [["whoosh", 0, 0.3], ["tick", 8, 0.35]], brand2: [["boom", 0, 0.55]], adm: [["whoosh", 0, 0.35]], levels: [["chalk", 4, 0.3]], cta2: [["whoosh", 0, 0.3]],
};
export const AcademyPromo: React.FC<{ spec: Spec }> = ({ spec }) => {
  const { width, height } = useVideoConfig(); const v = height > width; const total = spec.total;
  let t = 0; const starts = spec.scenes.map((s) => { const a = t; t += s.len; return a; });
  const speech = (fr: number) => spec.scenes.some((s, i) => s.beats.some((b) => fr >= starts[i] + b.a - 4 && fr <= starts[i] + b.b + 4));
  // word-hit pops/stamps placed from the timing data
  const hits: [number, string, number][] = [];
  spec.scenes.forEach((s, i) => { const o = starts[i];
    const add = (bi: number, w: string, fb: number, sfx: string, vol: number) => { const a = at(s, bi, w, fb); if (a < 1e8) hits.push([o + a, sfx, vol]); };
    if (s.type === "hook") add(1, "এসএসসি", 6, "tap", 0.7);
    if (s.type === "chaos") { ["পাঠ্যবই", "কোচিং", "প্রাইভেট", "গাইড"].forEach((w) => add(0, w, 10, "pop", 0.35)); add(1, undefined as any, 14, "boom", 0.4); }
    if (s.type === "brand") add(0, "ফ্রি", 70, "pop", 0.6);
    if (s.type === "board") { add(2, "বাইশটি", 60, "boom", 0.35); }
    if (s.type === "practice") "কখগঘ".split("").forEach((c, j) => add(1, c + ",", 12 + j * 8, "tap", 0.6));
    if (s.type === "guru") { add(1, "ছবি", 40, "pop", 0.5); }
    if (s.type === "dash") { add(0, "রুটিন", 10, "pop", 0.4); add(1, "মিটার", 90, "pop", 0.4); }
    if (s.type === "coming") [["বাকি", 1], ["বোর্ড", 1], ["ষষ্ঠ", 2], ["এইচএসসি", 2], ["ভর্তি", 2]].forEach(([w, bi]) => add(bi as number, w as string, 20, "tap", 0.45));
    if (s.type === "cta") add(1, "ভর্তি", 20, "bell", 0.55);
    if (s.type === "ladder") { [["ষষ্ঠ", 0], ["এসএসসি", 39], ["এইচএসসি", 65], ["ভর্তি", 113]].forEach(([w, fb]) => add(0, w as string, fb as number, "tap", 0.5)); [["কোচিং", 135], ["প্রাইভেট", 159], ["খরচ", 193]].forEach(([w, fb]) => add(1, w as string, fb as number, "boom", 0.28)); }
    if (s.type === "stat") { add(0, "বাষট্টি", 88, "pop", 0.5); add(1, "আটত্রিশ", 55, "boom", 0.35); }
    if (s.type === "brand2") { ["ষষ্ঠ", "ভর্তি"].forEach((w) => add(0, w, 90, "pop", 0.4)); add(0, "এক", 188, "boom", 0.4); }
    if (s.type === "adm") { ["মেডিকেল", "ইঞ্জিনিয়ারিং", "বিজ্ঞান", "মানবিক", "ব্যবসায়"].forEach((w) => add(0, w, 80, "pop", 0.3)); ["ফাঁদ", "সময়"].forEach((w) => add(1, w, 80, "tap", 0.45)); }
    if (s.type === "levels") { add(0, "ষষ্ঠ", 0, "pop", 0.4); add(0, "একাদশ-দ্বাদশের", 76, "pop", 0.4); add(1, "যাচাই", 0, "tap", 0.6); }
    if (s.type === "cta2") add(1, "ভর্তি", 32, "bell", 0.55);
  });
  return <VCtx.Provider value={v}>
    <AbsoluteFill style={{ background: K.board2 }}>
      <Defs />
      <World v={v} total={0} />
      {spec.scenes.map((s, i) => { const C = MAP[s.type]; if (!C) return null;
        return <Sequence key={i} from={starts[i]} durationInFrames={s.len}>
          <SceneIn len={s.len} first={i === 0}><C s={s} v={v} /></SceneIn>
          <Caption s={s} v={v} />
          {s.beats.map((b, j) => <Sequence key={j} from={b.a}><Audio src={staticFile(b.file)} /></Sequence>)}
          {(SFX[s.type] || []).map(([n, a, vol], j) => <Sequence key={"x" + j} from={a} durationInFrames={90}><Audio src={S(`sfx/${n}.mp3`)} volume={vol} /></Sequence>)}
        </Sequence>; })}
      {hits.map(([a, n, vol], j) => <Sequence key={"h" + j} from={Math.max(0, a)} durationInFrames={90}><Audio src={S(`sfx/${n}.mp3`)} volume={vol} /></Sequence>)}
      <Audio src={S("music.mp3")} volume={(fr) => (speech(fr) ? 0.1 : 0.26) * interpolate(fr, [0, 12, total - 45, total], [0, 1, 1, 0], clamp)} />
      {/* corner bug */}
      <div style={{ position: "absolute", top: v ? 70 : 36, right: v ? 50 : 50, display: "flex", alignItems: "center", gap: 10, opacity: 0.85 }}><Img src={staticFile("brand/logo-dark.png")} style={{ height: v ? 46 : 40 }} /><span style={{ fontFamily: TIRO, fontSize: v ? 34 : 30, color: K.chalk }}>একাডেমি</span></div>
    </AbsoluteFill>
  </VCtx.Provider>;
};
// soft zoom-in on enter, quick push-out on exit
const SceneIn: React.FC<{ len: number; first: boolean; children: React.ReactNode }> = ({ len, first, children }) => {
  const f = useCurrentFrame();
  const inn = first ? 1 : interpolate(f, [0, 12], [0, 1], { ...clamp, easing: ease }); const out = interpolate(f, [len - 8, len], [0, 1], { ...clamp, easing: Easing.in(Easing.cubic) });
  return <AbsoluteFill style={{ opacity: Math.min(inn * 1.5, 1) * (1 - out), transform: `scale(${(1.06 - 0.06 * inn) * (1 + 0.08 * out)})`, filter: out > 0.05 ? `blur(${out * 8}px)` : undefined }}>{children}</AbsoluteFill>;
};
