// AI University — Islamic course lesson engine ("আরবি শিখুন, কোরআন পড়ুন, ইসলামকে জানুন"), v1 sample (2026-12-09).
// Own look, not a copy of another engine: deep night-emerald, hand-drawn gold 8-point-star (khatam) lattice, a mihrab arch that
// frames every main element, parchment cards, Arabic in Amiri Quran (OFL) with colour-coded target letters / harakat.
// RULES baked in: NO music (silence + voice only), the Bangla narrator (male) never recites Arabic — every Quran word/ayah you hear
// is a recorded qari clip (scene.qari), shown with a credit line; no people, no faces; every hadith shows its source + grade.
// Scene speech = seq of {c}; scripts/islamic_make.py voices them and writes f + src; qari clips get f from ffprobe.
// Scenes: title · hadith · trap · zones · letter · pair · ayah · recap · quizQ · quizA · outro
import React from "react";
import { AbsoluteFill, Audio, Img, OffthreadVideo, Sequence, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig, Easing, delayRender, continueRender } from "remotion";
import BD from "./bdmap.json";
import CREDITS from "./credits.json";
import GEO from "./geo.json";

export const K = {
  night: "#041B18", deep: "#06261F", em: "#0B3B32", em2: "#12584A", jade: "#2FA085", mint: "#9FE3CF",
  gold: "#D9B46A", gold2: "#F2D9A0", goldD: "#9C7A35", parch: "#F7F0DE", parch2: "#EFE3C4", ink: "#1E2A24", dim: "rgba(247,240,222,.68)",
  rose: "#E08A7A", sky: "#7CC6E8", violet: "#B79CF0", red: "#E5675A", line: "rgba(217,180,106,.35)",
};
const BN = "Anek", SERIF = "Tiro", AR = "var(--ar, AmiriQ)";
if (typeof document !== "undefined") {
  for (const [n, u, w] of [["Anek", "fonts/AnekBangla.ttf", "100 900"], ["Tiro", "fonts/TiroBangla-Regular.ttf", "400"], ["AmiriQ", "fonts/AmiriQuran.ttf", "400"], ["IndoPak", "fonts/IndoPakNastaleeq.ttf", "400"]]) {
    const h = delayRender(`font ${n}`);
    const ff = new FontFace(n, `url(${staticFile(u)})`, { weight: w });
    ff.load().then(() => { document.fonts.add(ff); continueRender(h); }).catch(() => continueRender(h));
  }
}
const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const ease = Easing.bezier(0.16, 1, 0.3, 1);
export const bn = (n: number | string) => String(n).replace(/\d/g, (d) => "০১২৩৪৫৬৭৮৯"[+d]);

export type Seg = { c: string; f?: number; src?: string };
export type Qari = { src: string; f?: number; credit?: string; repeat?: boolean };
export type Scene = { type: string; seq: Seg[]; hold?: number; qari?: Qari; [k: string]: any };
export type Spec = { id: string; course: string; module: string; lessonNo: string; title: string; next: string; script?: string; scenes: Scene[] };

/* ---------- timing ---------- */
const LEAD = 16, TAIL = 22, GAP = 10, QGAP = 14, SAY = 96;   // SAY = pause for the learner to repeat (3.2 s)
const segF = (g: Seg) => g.f || Math.max(45, Math.round((g.c || "").length * 2.1));
const voLen = (s: Scene) => s.seq.reduce((n, g, i) => n + segF(g) + (i ? GAP : 0), 0);
const segStarts = (s: Scene) => s.seq.reduce<number[]>((a, g, i) => [...a, i ? a[i - 1] + segF(s.seq[i - 1]) + GAP : 0], []);
const qF = (q?: Qari) => (q ? q.f || 45 : 0);
// qari block after the narration: [listen] → (repeat: [your turn pause] → [listen again])
const qBlock = (s: Scene) => (s.qari ? QGAP + qF(s.qari) + (s.qari.repeat ? SAY + qF(s.qari) + 10 : 0) : 0);
// drill (Qaida practice): after the narration each item lights up → qari says it → pause for the learner → next item
const DGAP = 12, dSay = (s: Scene, it: any) => it.say || s.say || 78;
const drillItems = (s: Scene): any[] => (s.type === "drill" ? s.items || [] : []);
const drillLen = (s: Scene) => drillItems(s).reduce((n, it) => n + DGAP + (it.f || 45) + dSay(s, it), 0);
const drillStarts = (s: Scene, vo: number) => drillItems(s).reduce<number[]>((a, it, i) => [...a, i ? a[i - 1] + DGAP + (drillItems(s)[i - 1].f || 45) + dSay(s, drillItems(s)[i - 1]) : LEAD + vo + QGAP], []);
const sceneLen = (s: Scene) => LEAD + voLen(s) + qBlock(s) + (drillItems(s).length ? QGAP + drillLen(s) : 0) + (s.hold || 0) + TAIL;
export const islamLen = (spec: Spec) => spec.scenes.reduce((n, s) => n + sceneLen(s), 0) + 40;
type P = { s: Scene; spec: Spec; vo: number; st: number[] };
const at = (p: P, k: number, x = 0) => LEAD + (p.st[Math.min(k, p.st.length - 1)] || 0) + segF(p.s.seq[Math.min(k, p.s.seq.length - 1)]) * x;
const qStart = (p: P) => LEAD + p.vo + QGAP;
const COL: Record<string, string> = { g: K.gold2, j: K.mint, r: K.rose, s: K.sky, v: K.violet, d: K.red, w: "#fff" };

/* ---------- primitives ---------- */
const Fade: React.FC<{ at: number; children: React.ReactNode; style?: React.CSSProperties; y?: number; d?: number }> = ({ at: a, children, style, y = 18, d = 16 }) => {
  const f = useCurrentFrame(); const o = interpolate(f, [a, a + d], [0, 1], { ...clamp, easing: ease });
  return <div style={{ opacity: o, transform: `translateY(${(1 - o) * y}px)`, ...style }}>{children}</div>;
};
const Rich: React.FC<{ t: string; style?: React.CSSProperties; hi?: string }> = ({ t, style, hi }) => (
  <span style={style}>{String(t || "").split(/(\[[a-z]:[^\]]+\])/).filter(Boolean).map((x, i) => {
    const m = x.match(/^\[([a-z]):([^\]]+)\]$/);
    return m ? <span key={i} style={{ color: hi || COL[m[1]] || K.gold2, fontWeight: 700 }}>{m[2]}</span> : <span key={i}>{x}</span>;
  })}</span>
);
const Kicker: React.FC<{ t: string; at?: number }> = ({ t, at: a = 4 }) => (
  <Fade at={a}><div style={{ display: "inline-flex", alignItems: "center", gap: 14, fontFamily: BN, fontSize: 28, fontWeight: 600, color: K.gold }}>
    <Star8 s={22} c={K.gold} /> {t}
  </div></Fade>
);
const Head: React.FC<{ t: string; at?: number; size?: number; style?: React.CSSProperties }> = ({ t, at: a = 8, size = 60, style }) => (
  <Fade at={a}><div style={{ fontFamily: BN, fontSize: size, fontWeight: 700, color: K.parch, lineHeight: 1.28, ...style }}><Rich t={t} /></div></Fade>
);
// Arabic text: parts [{t, c?}] — coloured parts are the letter / haraka being taught (colour changes do not break joining in Chrome)
type ArPart = { t: string; c?: string };
const Arabic: React.FC<{ parts: ArPart[] | string; size: number; color?: string; style?: React.CSSProperties; glow?: number }> = ({ parts, size, color = K.parch, style, glow = 0 }) => {
  // private-use glyph codes from the IndoPak text (U+E021…) are not in our fonts → they showed as empty boxes; odd spaces → normal space
  const clean = (t: string) => String(t || "").replace(/[-]/g, "").replace(/[ - ]/g, " ").replace(/ {2,}/g, " ");
  const ps: ArPart[] = (typeof parts === "string" ? [{ t: parts }] : parts).map((x) => ({ ...x, t: clean(x.t) }));
  return (
    <div dir="rtl" style={{ fontFamily: AR, fontSize: size, color, lineHeight: 1.75, whiteSpace: "nowrap", textShadow: glow ? `0 0 ${30 * glow}px rgba(242,217,160,${0.45 * glow})` : undefined, ...style }}>
      {ps.map((x, i) => <span key={i} style={x.c ? { color: COL[x.c] || x.c } : undefined}>{x.t}</span>)}
    </div>
  );
};


// a single big letter in a fixed box: Amiri Quran has deep descenders (ح ج خ), so the glyph is lifted and the box height fixed
const Glyph: React.FC<{ t: string; size: number; color?: string; c?: string; glow?: number }> = ({ t, size, color = K.parch, c, glow }) => (
  <div style={{ height: size * 1.42, width: size * 1.1, display: "flex", alignItems: "flex-start", justifyContent: "center", flex: "none", paddingTop: size * 0.04 }}>
    <Arabic parts={[{ t, c }]} size={size} color={color} glow={glow} style={{ lineHeight: 1 }} />
  </div>
);

/* ---------- ornament: 8-point star (khatam), lattice, mihrab arch ---------- */
const starPts = (cx: number, cy: number, R: number, r: number) => Array.from({ length: 16 }, (_, i) => {
  const a = (Math.PI / 8) * i - Math.PI / 2, q = i % 2 ? r : R; return `${(cx + q * Math.cos(a)).toFixed(1)},${(cy + q * Math.sin(a)).toFixed(1)}`;
}).join(" ");
export const Star8: React.FC<{ s?: number; c?: string; fill?: string; sw?: number }> = ({ s = 30, c = K.gold, fill = "none", sw = 2 }) => (
  <svg width={s} height={s} viewBox="0 0 100 100" style={{ flex: "none" }}>
    <polygon points={starPts(50, 50, 48, 36)} fill={fill} stroke={c} strokeWidth={sw * 3} strokeLinejoin="round" />
    <circle cx={50} cy={50} r={9} fill={c} />
  </svg>
);
const Lattice: React.FC<{ o?: number }> = ({ o = 0.16 }) => {
  const f = useCurrentFrame();
  const S = 160, dx = (f * 0.12) % S;
  return (
    <svg width={1920 + S} height={1080 + S} style={{ position: "absolute", left: -S + dx, top: -S + dx * 0.5, opacity: o }}>
      <defs>
        <pattern id="khatam" width={S} height={S} patternUnits="userSpaceOnUse">
          <polygon points={starPts(S / 2, S / 2, 58, 30)} fill="none" stroke={K.gold} strokeWidth={1.6} />
          <rect x={S / 2 - 41} y={S / 2 - 41} width={82} height={82} fill="none" stroke={K.gold} strokeWidth={1} transform={`rotate(45 ${S / 2} ${S / 2})`} opacity={0.7} />
          <rect x={S / 2 - 41} y={S / 2 - 41} width={82} height={82} fill="none" stroke={K.gold} strokeWidth={1} opacity={0.7} />
          <line x1={0} y1={0} x2={S / 2 - 41} y2={S / 2 - 41} stroke={K.gold} strokeWidth={1} opacity={0.5} />
          <line x1={S} y1={0} x2={S / 2 + 41} y2={S / 2 - 41} stroke={K.gold} strokeWidth={1} opacity={0.5} />
          <line x1={0} y1={S} x2={S / 2 - 41} y2={S / 2 + 41} stroke={K.gold} strokeWidth={1} opacity={0.5} />
          <line x1={S} y1={S} x2={S / 2 + 41} y2={S / 2 + 41} stroke={K.gold} strokeWidth={1} opacity={0.5} />
        </pattern>
      </defs>
      <rect width="100%" height="100%" fill="url(#khatam)" />
    </svg>
  );
};
// pointed (ogee-ish) mihrab arch: width w, height h, path in its own box
const archPath = (w: number, h: number) => {
  const r = w / 2, sh = h - r * 1.25;
  return `M0 ${h} L0 ${h - sh} C0 ${h - sh - r * 0.75} ${r * 0.55} ${h - sh - r * 1.05} ${r} ${0} C${w - r * 0.55} ${h - sh - r * 1.05} ${w} ${h - sh - r * 0.75} ${w} ${h - sh} L${w} ${h} Z`;
};
const Arch: React.FC<{ w: number; h: number; x: number; y: number; draw?: number; fill?: string; children?: React.ReactNode }> = ({ w, h, x, y, draw = 1, fill = "rgba(6,38,31,.72)", children }) => {
  const f = useCurrentFrame();
  const len = w * 2 + h * 2;
  return (
    <div style={{ position: "absolute", left: x, top: y, width: w, height: h }}>
      <svg width={w + 40} height={h + 40} viewBox={`-20 -20 ${w + 40} ${h + 40}`} style={{ position: "absolute", left: -20, top: -20, overflow: "visible" }}>
        <defs>
          <radialGradient id={`ag${w}${h}`} cx="50%" cy="38%" r="65%"><stop offset="0%" stopColor="rgba(242,217,160,.16)" /><stop offset="100%" stopColor="rgba(242,217,160,0)" /></radialGradient>
        </defs>
        <path d={archPath(w, h)} fill={fill} opacity={Math.min(1, draw * 1.5)} />
        <path d={archPath(w, h)} fill={`url(#ag${w}${h})`} opacity={Math.min(1, draw * 1.5) * (0.85 + 0.15 * Math.sin(f / 40))} />
        <path d={archPath(w, h)} fill="none" stroke={K.gold} strokeWidth={3} strokeDasharray={len} strokeDashoffset={len * (1 - draw)} />
        <path d={archPath(w - 28, h - 20)} transform="translate(14 20)" fill="none" stroke={K.gold} strokeWidth={1.2} opacity={0.55 * draw} strokeDasharray={len} strokeDashoffset={len * (1 - draw)} />
      </svg>
      <div style={{ position: "absolute", inset: 0, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center" }}>{children}</div>
    </div>
  );
};
const Background: React.FC<{ tone?: "night" | "dawn" }> = ({ tone = "night" }) => {
  const f = useCurrentFrame();
  const glow = tone === "dawn" ? "rgba(242,190,120,.22)" : "rgba(47,160,133,.18)";
  return (
    <AbsoluteFill style={{ background: `radial-gradient(120% 90% at 50% 0%, ${K.em} 0%, ${K.deep} 45%, ${K.night} 100%)` }}>
      <Lattice />
      <AbsoluteFill style={{ background: `radial-gradient(40% 45% at ${50 + 6 * Math.sin(f / 220)}% ${42 + 4 * Math.cos(f / 260)}%, ${glow}, transparent 70%)` }} />
      {/* hanging lantern light at the top edge */}
      <AbsoluteFill style={{ background: "radial-gradient(30% 22% at 50% -4%, rgba(242,217,160,.22), transparent 70%)" }} />
      <AbsoluteFill style={{ boxShadow: "inset 0 0 260px rgba(0,0,0,.65)" }} />
    </AbsoluteFill>
  );
};
const Card: React.FC<{ children: React.ReactNode; style?: React.CSSProperties }> = ({ children, style }) => (
  <div style={{ background: `linear-gradient(180deg, ${K.parch}, ${K.parch2})`, color: K.ink, borderRadius: 26, border: `2px solid ${K.gold}`, boxShadow: "0 30px 80px rgba(0,0,0,.45), inset 0 0 0 6px rgba(217,180,106,.18)", ...style }}>{children}</div>
);
const Listen: React.FC<{ p: P }> = ({ p }) => {
  // the qari strip: "শুনুন" → "এবার আপনি বলুন" (countdown) → "আবার শুনুন"
  const f = useCurrentFrame(); const q = p.s.qari; if (!q) return null;
  const a = qStart(p), qf = qF(q), b = a + qf, c = b + SAY, e = c + qf + 10;
  const phase = f < a ? -1 : f < b ? 0 : q.repeat && f < c ? 1 : q.repeat && f < e ? 2 : 3;
  if (phase < 0) return null;
  const label = phase === 0 ? "শুনুন — কারীর তিলাওয়াত" : phase === 1 ? "এবার আপনি বলুন" : phase === 2 ? "আবার শুনুন, মিলিয়ে নিন" : "মাশাআল্লাহ!";
  const wave = phase === 0 || phase === 2;
  const left = phase === 1 ? Math.ceil((c - f) / 30) : 0;
  return (
    <div style={{ position: "absolute", left: 0, right: 0, bottom: 128, display: "flex", justifyContent: "center", opacity: interpolate(f, [a, a + 10], [0, 1], clamp) }}>
      <div style={{ display: "flex", alignItems: "center", gap: 22, padding: "14px 34px", borderRadius: 60, background: phase === 1 ? "rgba(217,180,106,.95)" : "rgba(4,27,24,.88)", border: `2px solid ${K.gold}`, boxShadow: "0 18px 50px rgba(0,0,0,.4)" }}>
        {wave ? (
          <svg width={70} height={36}>{Array.from({ length: 9 }, (_, i) => { const hgt = 6 + 26 * Math.abs(Math.sin((f + i * 7) / 5)); return <rect key={i} x={i * 8} y={18 - hgt / 2} width={4} height={hgt} rx={2} fill={K.gold2} />; })}</svg>
        ) : phase === 1 ? (
          <div style={{ width: 46, height: 46, borderRadius: 23, background: K.night, color: K.gold2, fontFamily: BN, fontSize: 30, fontWeight: 800, display: "flex", alignItems: "center", justifyContent: "center" }}>{bn(left)}</div>
        ) : <Star8 s={34} c={K.gold2} fill={K.gold2} />}
        <div style={{ fontFamily: BN, fontSize: 34, fontWeight: 700, color: phase === 1 ? K.night : K.parch }}>{label}</div>
      </div>
    </div>
  );
};

/* ---------- makharij diagram (abstract cross-section of mouth + throat, viewer sees the profile facing left) ---------- */
export const ZONES: Record<string, { x: number; y: number; bn: string }> = {
  lips: { x: 112, y: 302, bn: "দুই ঠোঁট" },
  "tip-gum": { x: 163, y: 268, bn: "জিভের ডগা + ওপরের দাঁতের গোড়া" },
  "tip-teeth": { x: 146, y: 286, bn: "জিভের ডগা + ওপরের সামনের দাঁতের আগা" },
  "mid-palate": { x: 262, y: 244, bn: "জিভের মাঝখান + তালু" },
  "throat-top": { x: 352, y: 318, bn: "গলার ওপরের অংশ (মুখের দিকে)" },
  "throat-mid": { x: 362, y: 392, bn: "গলার মাঝখান" },
  "throat-deep": { x: 368, y: 462, bn: "গলার একদম ভেতর" },
  nose: { x: 230, y: 196, bn: "নাকের বাঁশি (খাইশুম)" },
  "lip-teeth": { x: 128, y: 292, bn: "নিচের ঠোঁটের ভেতর + ওপরের দাঁতের আগা" },
  "tip-lower": { x: 160, y: 304, bn: "জিভের ডগা + নিচের সামনের দাঁত" },
  "tongue-tip": { x: 184, y: 256, bn: "জিভের ডগা + দাঁতের মাড়ি" },
  edge: { x: 232, y: 262, bn: "জিভের কিনারা + ওপরের মাড়ির দাঁত" },
  back: { x: 300, y: 250, bn: "জিভের গোড়া (একটু সামনে) + তালু" },
  "back-deep": { x: 334, y: 258, bn: "জিভের একদম গোড়া + আলজিভের কাছে তালু" },
  jawf: { x: 300, y: 300, bn: "মুখ ও গলার খালি জায়গা" },
};
const Mouth: React.FC<{ hi?: string[]; jawf?: number; w?: number; labels?: boolean; zones5?: number }> = ({ hi = [], jawf = 0, w = 600, labels = true, zones5 = 0 }) => {
  const f = useCurrentFrame(); const t = (f % 36) / 36;
  return (
    <svg width={w} height={w} viewBox="0 0 600 600" style={{ overflow: "visible" }}>
      <defs>
        <linearGradient id="skin" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stopColor="#1B4D42" /><stop offset="100%" stopColor="#0E352D" /></linearGradient>
      </defs>
      {/* head silhouette (no face details) */}
      <path d="M118 120 C150 40 300 20 400 50 C500 80 540 170 520 260 C505 330 470 360 440 380 L430 560 L300 560 L300 470 C260 455 220 440 190 410 C170 392 160 380 150 372 C140 366 132 360 130 350 C126 340 128 332 134 326 C124 322 116 316 116 306 C116 300 120 296 126 292 C118 286 114 276 118 268 C122 262 126 258 124 250 C118 236 104 228 98 214 C92 200 100 190 110 180 C118 160 112 140 118 120 Z" fill="url(#skin)" stroke={K.gold} strokeWidth={2.5} />
      {/* nasal cavity */}
      <path d="M128 204 C170 186 250 180 330 200 C340 204 340 216 330 220 C260 214 180 214 130 222 Z" fill="rgba(4,27,24,.7)" stroke={K.line} strokeWidth={2} />
      {/* palate (hard → soft) */}
      <path d="M150 262 C190 236 260 226 320 236 C340 240 352 252 356 268" fill="none" stroke={K.parch2} strokeWidth={5} strokeLinecap="round" opacity={0.85} />
      {/* oral cavity */}
      <path d="M150 270 C200 250 280 244 340 262 C352 280 352 300 348 320 C300 330 220 330 160 316 Z" fill="rgba(4,27,24,.55)" />
      {/* teeth */}
      <rect x={140} y={258} width={16} height={22} rx={4} fill={K.parch} />
      <rect x={142} y={310} width={16} height={20} rx={4} fill={K.parch} />
      {/* lips */}
      <path d="M134 262 C118 270 112 284 118 296 C126 292 136 286 142 282" fill="#A65F55" stroke={K.gold} strokeWidth={1.5} />
      <path d="M118 306 C114 320 122 334 138 336 C142 328 144 320 142 312" fill="#A65F55" stroke={K.gold} strokeWidth={1.5} />
      {/* tongue */}
      <path d="M156 292 C170 270 230 254 290 262 C330 268 352 300 352 340 C352 380 340 400 330 420 L300 420 C300 380 290 350 250 330 C210 318 170 316 160 306 C152 300 152 296 156 292 Z" fill="#C97B6C" stroke="#E7A897" strokeWidth={2} />
      {/* pharynx (throat tube) + larynx */}
      <path d="M352 262 C372 290 378 340 380 400 C382 450 384 500 386 560" fill="none" stroke={K.parch2} strokeWidth={4} opacity={0.7} />
      <path d="M346 330 C350 380 352 440 352 560" fill="none" stroke={K.parch2} strokeWidth={4} opacity={0.5} />
      <rect x={352} y={448} width={32} height={30} rx={8} fill="rgba(242,217,160,.18)" stroke={K.gold} strokeWidth={1.5} />
      {/* 5 main areas (overview) */}
      {zones5 > 0 && (
        <g opacity={zones5} fontFamily={BN} fontSize={22} fontWeight={700}>
          <ellipse cx={366} cy={392} rx={34} ry={92} fill="rgba(124,198,232,.22)" stroke={K.sky} strokeWidth={2} />
          <ellipse cx={232} cy={276} rx={96} ry={40} fill="rgba(183,156,240,.2)" stroke={K.violet} strokeWidth={2} />
          <ellipse cx={122} cy={300} rx={22} ry={44} fill="rgba(224,138,122,.25)" stroke={K.rose} strokeWidth={2} />
          <ellipse cx={230} cy={204} rx={96} ry={18} fill="rgba(159,227,207,.2)" stroke={K.mint} strokeWidth={2} />
        </g>
      )}
      {/* jawf = the empty space of mouth + throat (madd letters) */}
      {jawf > 0 && (
        <path d="M384 540 C380 440 372 330 340 286 C300 262 220 258 150 290" fill="none" stroke={K.gold2} strokeWidth={14} strokeLinecap="round" strokeDasharray="4 22" strokeDashoffset={-f * 1.4} opacity={jawf * 0.9} />
      )}
      {hi.map((z) => {
        const q = ZONES[z]; if (!q) return null;
        return (
          <g key={z}>
            <circle cx={q.x} cy={q.y} r={14 + 40 * t} fill="none" stroke={K.gold2} strokeWidth={4} opacity={1 - t} />
            <circle cx={q.x} cy={q.y} r={15} fill={K.gold2} stroke={K.night} strokeWidth={4} />
          </g>
        );
      })}
      {labels && <text x={300} y={598} textAnchor="middle" fontFamily={BN} fontSize={20} fill={K.dim}>প্রতীকী চিত্র — মুখ ও গলার ভেতরটা পাশ থেকে</text>}
    </svg>
  );
};

/* ---------- scenes ---------- */
const STitle: React.FC<P> = (p) => {
  const f = useCurrentFrame();
  const reveal = interpolate(f, [10, 70], [0, 100], { ...clamp, easing: Easing.inOut(Easing.cubic) });
  return (
    <AbsoluteFill>
      <Background tone="dawn" />
      <Arch w={1200} h={860} x={360} y={150} draw={interpolate(f, [0, 50], [0, 1], { ...clamp, easing: ease })}>
        <div style={{ marginTop: 120, WebkitMaskImage: `linear-gradient(270deg, #000 ${reveal}%, transparent ${reveal + 8}%)`, maskImage: `linear-gradient(270deg, #000 ${reveal}%, transparent ${reveal + 8}%)` }}>
          <Arabic parts="بِسْمِ ٱللَّهِ ٱلرَّحْمَـٰنِ ٱلرَّحِيمِ" size={92} color={K.gold2} glow={1} />
        </div>
        <Fade at={50}><div style={{ fontFamily: BN, fontSize: 28, color: K.gold, marginTop: 14, display: "flex", gap: 14, alignItems: "center" }}><Star8 s={20} />{p.s.kicker || `${p.spec.module} · ${p.spec.lessonNo}`}<Star8 s={20} /></div></Fade>
        <Fade at={62} y={26}><div style={{ fontFamily: SERIF, fontSize: 74, color: K.parch, textAlign: "center", lineHeight: 1.25, marginTop: 26, maxWidth: 1060 }}>{p.s.title || p.spec.title}</div></Fade>
        {p.s.sub && <Fade at={84}><div style={{ fontFamily: BN, fontSize: 36, color: K.dim, textAlign: "center", marginTop: 16, maxWidth: 900, lineHeight: 1.45 }}><Rich t={p.s.sub} /></div></Fade>}
      </Arch>
    </AbsoluteFill>
  );
};

// hadith / ayah-meaning card: arabic, bangla meaning, reference (+ grade)
const SHadith: React.FC<P> = (p) => (
  <AbsoluteFill>
    <Background />
    <div style={{ position: "absolute", left: 220, right: 220, top: p.s.size && p.s.size < 50 ? 120 : 170, display: "flex", flexDirection: "column", alignItems: "center", gap: 26 }}>
      <Kicker t={p.s.kicker || "হাদিস"} />
      <Fade at={14} y={30} style={{ width: "100%" }}>
        <Card style={{ padding: "40px 64px 36px", textAlign: "center" }}>
          <Arabic parts={p.s.ar} size={p.s.size || 58} color={K.ink} style={{ whiteSpace: "normal", lineHeight: p.s.size && p.s.size < 50 ? 1.9 : 1.75 }} />
          <div style={{ height: 2, background: `linear-gradient(90deg, transparent, ${K.goldD}, transparent)`, margin: "18px 0 22px" }} />
          <div style={{ fontFamily: SERIF, fontSize: p.s.size && p.s.size < 50 ? 34 : 44, lineHeight: 1.5, color: K.ink }}>“{p.s.bn}”</div>
        </Card>
      </Fade>
      <Fade at={at(p, 0, 0.5)}>
        <div style={{ display: "flex", gap: 16, alignItems: "center", fontFamily: BN, fontSize: 30, color: K.gold2 }}>
          <span style={{ fontWeight: 700 }}>{p.s.ref}</span>
          {p.s.grade && <span style={{ padding: "4px 18px", borderRadius: 20, border: `1.5px solid ${K.jade}`, color: K.mint, fontSize: 26 }}>মান: {p.s.grade}</span>}
        </div>
      </Fade>
      {p.s.note && <Fade at={at(p, 1, 0)}><div style={{ fontFamily: BN, fontSize: 36, color: K.parch, textAlign: "center", lineHeight: 1.5, maxWidth: 1300 }}><Rich t={p.s.note} /></div></Fade>}
    </div>
  </AbsoluteFill>
);

// transliteration trap: wrong (Bangla-letter) readings crossed out → "listen to the qari"
const STrap: React.FC<P> = (p) => {
  const f = useCurrentFrame();
  const rows: { ar: string; wrong: string; right: string }[] = p.s.rows || [];
  return (
    <AbsoluteFill>
      <Background />
      <div style={{ position: "absolute", left: 170, right: 170, top: 150 }}>
        <Kicker t={p.s.kicker || "সাবধান"} />
        <Head t={p.s.head} at={8} size={56} style={{ marginTop: 10 }} />
        <div style={{ display: "grid", gridTemplateColumns: `repeat(${rows.length}, 1fr)`, gap: 30, marginTop: 44 }}>
          {rows.map((r, i) => {
            const a = at(p, Math.min(i + 1, p.s.seq.length - 1), 0) - 8;
            const strike = interpolate(f, [a + 22, a + 36], [0, 1], clamp);
            return (
              <Fade key={i} at={a}>
                <Card style={{ padding: "18px 20px 26px", display: "flex", flexDirection: "column", alignItems: "center" }}>
                  <Glyph t={r.ar} size={120} color={K.em} />
                  <div style={{ position: "relative", fontFamily: BN, fontSize: 40, fontWeight: 700, color: "#9B3B32" }}>
                    {r.wrong}
                    <div style={{ position: "absolute", left: -10, right: -10, top: "52%", height: 5, background: K.red, transform: `scaleX(${strike})`, transformOrigin: "left", borderRadius: 3 }} />
                  </div>
                  <div style={{ fontFamily: BN, fontSize: 28, color: K.em2, marginTop: 10, textAlign: "center", opacity: strike, lineHeight: 1.35 }}>{r.right}</div>
                </Card>
              </Fade>
            );
          })}
        </div>
      </div>
    </AbsoluteFill>
  );
};

// the 5 main makharij areas
const SZones: React.FC<P> = (p) => {
  const f = useCurrentFrame();
  const items: { t: string; ar: string; c: string }[] = p.s.items || [];
  return (
    <AbsoluteFill>
      <Background />
      <div style={{ position: "absolute", left: 150, top: 150, width: 860 }}>
        <Kicker t={p.s.kicker || "মাখরাজ"} />
        <Head t={p.s.head} size={54} style={{ marginTop: 10 }} />
        <div style={{ display: "flex", flexDirection: "column", gap: 18, marginTop: 30 }}>
          {items.map((it, i) => (
            <Fade key={i} at={at(p, Math.min(i + 1, p.s.seq.length - 1), 0) - 6} y={10}>
              <div style={{ display: "flex", alignItems: "center", gap: 20, padding: "12px 24px", borderRadius: 18, background: "rgba(4,27,24,.6)", border: `1.5px solid ${COL[it.c] || K.gold}66` }}>
                <div style={{ width: 46, height: 46, borderRadius: 23, background: COL[it.c] || K.gold, color: K.night, fontFamily: BN, fontWeight: 800, fontSize: 26, display: "flex", alignItems: "center", justifyContent: "center" }}>{bn(i + 1)}</div>
                <div style={{ fontFamily: BN, fontSize: 34, fontWeight: 700, color: K.parch, flex: 1 }}><Rich t={it.t} /></div>
                <Arabic parts={it.ar} size={40} color={COL[it.c] || K.gold2} style={{ lineHeight: 1.3 }} />
              </div>
            </Fade>
          ))}
        </div>
      </div>
      <div style={{ position: "absolute", right: 150, top: 200 }}>
        <Fade at={10}><Mouth w={640} zones5={interpolate(f, [at(p, 1, 0), at(p, 1, 0) + 20], [0, 1], clamp)} jawf={interpolate(f, [at(p, 1, 0), at(p, 1, 0) + 20], [0, 1], clamp)} /></Fade>
      </div>
    </AbsoluteFill>
  );
};

// one letter: big glyph in the arch, name, makhraj point, example word with the letter coloured, qari word
const SLetter: React.FC<P> = (p) => {
  const f = useCurrentFrame(); const { fps } = useVideoConfig();
  const k = spring({ frame: f - 6, fps, config: { damping: 16, mass: 0.8 } });
  const s = p.s;
  const showWord = at(p, Math.max(0, s.seq.length - 1), 0) - 4;
  const qa = qStart(p);
  const playing = s.qari && f >= qa && f < qa + qF(s.qari) || (s.qari?.repeat && f >= qa + qF(s.qari) + SAY && f < qa + 2 * qF(s.qari) + SAY);
  return (
    <AbsoluteFill>
      <Background />
      <div style={{ position: "absolute", left: 120, top: 120, display: "flex", alignItems: "center", gap: 18 }}>
        <div style={{ fontFamily: BN, fontSize: 28, color: K.gold }}>হরফ {bn(s.n)} / {bn(s.of || 7)}</div>
        <div style={{ display: "flex", gap: 8 }}>{Array.from({ length: s.of || 7 }, (_, i) => <div key={i} style={{ width: 30, height: 6, borderRadius: 3, background: i < s.n ? K.gold : "rgba(217,180,106,.25)" }} />)}</div>
      </div>
      <Arch w={560} h={690} x={150} y={190} draw={interpolate(f, [0, 30], [0, 1], { ...clamp, easing: ease })}>
        <div style={{ transform: `scale(${0.6 + 0.4 * k})`, opacity: Math.min(1, k * 1.3), marginTop: 60, height: 360, display: "flex", alignItems: "flex-start", justifyContent: "center" }}>
          <Arabic parts={[{ t: s.ar, c: s.c || "g" }]} size={230} glow={0.8 + 0.2 * Math.sin(f / 18)} style={{ lineHeight: 1, transform: "translateY(-30px)" }} />
        </div>
        <Fade at={16}><div style={{ fontFamily: BN, fontSize: 54, fontWeight: 800, color: K.parch, marginTop: 0 }}>{s.name}</div></Fade>
        {s.alt && <Fade at={24}><div style={{ fontFamily: BN, fontSize: 26, color: K.dim, marginTop: 4 }}>{s.alt}</div></Fade>}
      </Arch>
      {/* makhraj */}
      <div style={{ position: "absolute", left: 790, top: 170, width: 520 }}>
        <Fade at={at(p, Math.min(1, s.seq.length - 1), 0) - 6}>
          <Mouth w={520} hi={s.zone ? [s.zone] : []} jawf={s.zone === "jawf" ? 1 : 0} labels={false} />
          <div style={{ marginTop: 10, padding: "12px 22px", borderRadius: 18, background: "rgba(4,27,24,.75)", border: `1.5px solid ${K.gold}`, fontFamily: BN, fontSize: 30, color: K.gold2, fontWeight: 700, textAlign: "center", lineHeight: 1.35 }}>
            <Rich t={s.where} />
          </div>
        </Fade>
      </div>
      {/* example word from the Quran */}
      {s.word && (
        <div style={{ position: "absolute", right: 110, top: 210, width: 420 }}>
          <Fade at={showWord} y={24}>
            <Card style={{ padding: "18px 20px 22px", textAlign: "center", transform: playing ? "scale(1.04)" : "none", boxShadow: playing ? `0 0 0 6px ${K.gold2}, 0 30px 80px rgba(0,0,0,.5)` : undefined }}>
              <div style={{ fontFamily: BN, fontSize: 24, color: K.em2, fontWeight: 700 }}>কোরআনের শব্দে</div>
              {/* whole word in ink + the same word in gold clipped to its first letter (right side): colouring a letter inside
                  a joined word with spans moves the harakat in Amiri Quran, so the word itself is never split */}
              <div style={{ position: "relative", display: "inline-block" }}>
                <Arabic parts={s.word} size={90} color={K.ink} style={{ lineHeight: 2.1 }} />
                <Arabic parts={s.word} size={90} color="#B07A1E" style={{ lineHeight: 2.1, position: "absolute", inset: 0, clipPath: `inset(0 0 0 ${(1 - (s.hiw || 0.35)) * 100}%)` }} />
              </div>
              <div style={{ fontFamily: BN, fontSize: 26, color: K.ink, opacity: 0.8 }}>{s.wordBn}</div>
              <div style={{ fontFamily: BN, fontSize: 22, color: K.goldD, marginTop: 8 }}>{s.ref}</div>
            </Card>
          </Fade>
        </div>
      )}
      <Listen p={p} />
    </AbsoluteFill>
  );
};

// two (or three) look-alike / sound-alike letters side by side
const SPair: React.FC<P> = (p) => {
  const items: { ar: string; name: string; zone: string; tip: string }[] = p.s.items || [];
  return (
    <AbsoluteFill>
      <Background />
      <div style={{ position: "absolute", left: 140, right: 140, top: 140 }}>
        <Kicker t={p.s.kicker || "পাশাপাশি"} />
        <Head t={p.s.head} size={52} style={{ marginTop: 8 }} />
        <div style={{ display: "flex", gap: 40, marginTop: 30, justifyContent: "center" }}>
          {items.map((it, i) => (
            <Fade key={i} at={at(p, Math.min(i + 1, p.s.seq.length - 1), 0) - 6} y={20} style={{ flex: 1 }}>
              <div style={{ borderRadius: 26, background: "rgba(4,27,24,.7)", border: `2px solid ${K.gold}88`, padding: "10px 18px 22px", display: "flex", flexDirection: "column", alignItems: "center" }}>
                <div style={{ display: "flex", alignItems: "center", gap: 20 }}>
                  <Glyph t={it.ar} c="g" size={items.length > 2 ? 130 : 150} />
                  <Mouth w={items.length > 2 ? 200 : 260} hi={[it.zone]} labels={false} />
                </div>
                <div style={{ fontFamily: BN, fontSize: 40, fontWeight: 800, color: K.parch }}>{it.name}</div>
                <div style={{ fontFamily: BN, fontSize: 28, color: K.gold2, textAlign: "center", lineHeight: 1.4, marginTop: 6 }}><Rich t={it.tip} /></div>
              </div>
            </Fade>
          ))}
        </div>
      </div>
    </AbsoluteFill>
  );
};

// a full ayah from a qari, today's letters coloured
const SAyah: React.FC<P> = (p) => {
  const f = useCurrentFrame(); const qa = qStart(p);
  const lit = interpolate(f, [at(p, Math.min(1, p.s.seq.length - 1), 0), at(p, Math.min(1, p.s.seq.length - 1), 0) + 20], [0, 1], clamp);
  const parts: ArPart[] = (p.s.parts || []).map((x: ArPart) => ({ t: x.t, c: x.c && lit > 0.5 ? x.c : undefined }));
  // long ayahs (e.g. 62:9) wrapped to 4 lines and ran under the Bangla line + the listen pill → size from the text length
  const n = parts.reduce((a: number, x: ArPart) => a + (x.t || "").length, 0) + (p.s.bn || "").length * 0.35;
  const auto = n > 420 ? 38 : n > 320 ? 44 : n > 240 ? 50 : n > 190 ? 58 : n > 150 ? 66 : n > 110 ? 78 : n > 80 ? 88 : 100;
  const huge = n > 240;   // Ayatul Kursi-size: smaller Bangla, wider block, starts higher
  return (
    <AbsoluteFill>
      <Background tone="dawn" />
      <Arch w={1500} h={720} x={210} y={170} draw={interpolate(f, [0, 36], [0, 1], { ...clamp, easing: ease })}>
        <div style={{ marginTop: huge ? 96 : 150 }}><Kicker t={p.s.kicker || "কোরআন থেকে"} /></div>
        <Fade at={12}><Arabic parts={parts} size={p.s.size || auto} glow={f >= qa ? 1 : 0.4} style={{ marginTop: 6, lineHeight: huge ? 1.8 : 2, whiteSpace: "normal", maxWidth: p.s.size ? 1050 : huge ? 1380 : 1300, textAlign: "center" }} /></Fade>
        <Fade at={22}><div style={{ fontFamily: SERIF, fontSize: huge ? 24 : p.s.size || auto < 80 ? 32 : 40, color: K.parch, textAlign: "center", marginTop: 6, maxWidth: huge ? 1340 : 1080, lineHeight: huge ? 1.35 : 1.4 }}>“{p.s.bn}”</div></Fade>
        <Fade at={28}><div style={{ fontFamily: BN, fontSize: 26, color: K.gold, marginTop: 10 }}>{p.s.ref}</div></Fade>
        {p.s.legend && <Fade at={at(p, Math.min(1, p.s.seq.length - 1), 0)}><div style={{ fontFamily: BN, fontSize: 30, color: K.dim, marginTop: 16 }}><Rich t={p.s.legend} /></div></Fade>}
      </Arch>
      <Listen p={p} />
    </AbsoluteFill>
  );
};

const SRecap: React.FC<P> = (p) => {
  const items: { ar: string; name: string; where: string }[] = p.s.items || [];
  if (items.length && (items[0] as any).t) return <SPoints {...p} />;
  return (
    <AbsoluteFill>
      <Background />
      <div style={{ position: "absolute", left: 130, right: 130, top: 150 }}>
        <Kicker t={p.s.kicker || "আজ যা শিখলাম"} />
        <Head t={p.s.head} size={54} style={{ marginTop: 8 }} />
        <div style={{ display: "grid", gridTemplateColumns: `repeat(${Math.min(7, items.length)}, 1fr)`, gap: 20, marginTop: 40, direction: "rtl" }}>
          {items.map((it, i) => (
            <Fade key={i} at={10 + i * 8} y={16}>
              <Card style={{ padding: "6px 8px 18px", textAlign: "center", direction: "ltr" }}>
                <div style={{ display: "flex", justifyContent: "center" }}><Glyph t={it.ar} size={110} color={K.em} /></div>
                <div style={{ fontFamily: BN, fontSize: 32, fontWeight: 800, color: K.ink }}>{it.name}</div>
                <div style={{ fontFamily: BN, fontSize: 21, color: K.em2, lineHeight: 1.3, marginTop: 6, minHeight: 56 }}>{it.where}</div>
              </Card>
            </Fade>
          ))}
        </div>
        {p.s.note && <Fade at={at(p, Math.min(1, p.s.seq.length - 1), 0)}><div style={{ fontFamily: BN, fontSize: 34, color: K.parch, textAlign: "center", marginTop: 40, lineHeight: 1.5 }}><Rich t={p.s.note} /></div></Fade>}
      </div>
    </AbsoluteFill>
  );
};

// text points (notes / recap / story), one card per narration segment (segment 0 = heading)
const SPoints: React.FC<P> = (p) => {
  const items: { t: string }[] = p.s.items || [];
  return (
    <AbsoluteFill>
      <Background />
      <div style={{ position: "absolute", left: 220, right: 220, top: 150 }}>
        <Kicker t={p.s.kicker || "আজ যা শিখলাম"} />
        <Head t={p.s.head} size={54} style={{ marginTop: 8 }} />
        <div style={{ display: "flex", flexDirection: "column", gap: 20, marginTop: 44 }}>
          {items.map((it, i) => (
            <Fade key={i} at={p.s.seq.length > 1 ? at(p, Math.min(i + 1, p.s.seq.length - 1), 0) - 6 : 14 + i * 10} y={14}>
              <div style={{ display: "flex", gap: 22, alignItems: "center", padding: "18px 30px", borderRadius: 20, background: "rgba(4,27,24,.78)", border: `1.5px solid ${K.gold}66` }}>
                <Star8 s={34} c={K.gold2} fill="rgba(242,217,160,.15)" />
                <div style={{ fontFamily: BN, fontSize: 36, color: K.parch, lineHeight: 1.4 }}><Rich t={it.t} /></div>
              </div>
            </Fade>
          ))}
        </div>
      </div>
    </AbsoluteFill>
  );
};

const SQuiz: React.FC<P & { answer?: boolean }> = (p) => {
  const f = useCurrentFrame();
  const opts: string[] = p.s.opts || []; const ok = p.s.ok ?? 0;
  const left = Math.max(0, Math.ceil((LEAD + p.vo + (p.s.hold || 0) - f) / 30));
  return (
    <AbsoluteFill>
      <Background />
      <div style={{ position: "absolute", left: 200, right: 200, top: 170, display: "flex", flexDirection: "column", alignItems: "center" }}>
        <Kicker t={p.answer ? "উত্তর" : "ছোট্ট পরীক্ষা"} />
        <Head t={p.s.q} size={56} style={{ textAlign: "center", marginTop: 12 }} />
        <div style={{ display: "flex", gap: 34, marginTop: 50, direction: "rtl" }}>
          {opts.map((o, i) => {
            const good = p.answer && i === ok, bad = p.answer && i !== ok;
            return (
              <Fade key={i} at={14 + i * 6}>
                <div style={{ width: 230, height: 250, borderRadius: 28, display: "flex", alignItems: "center", justifyContent: "center", background: good ? K.parch : "rgba(4,27,24,.75)", border: `3px solid ${good ? K.gold2 : K.gold + "66"}`, opacity: bad ? 0.35 : 1, transform: good ? `scale(${1 + 0.05 * Math.sin(f / 6)})` : "none", boxShadow: good ? `0 0 60px rgba(242,217,160,.5)` : "none" }}>
                  {/[\u0600-\u06FF]/.test(o) && !/[\u0980-\u09FF]/.test(o) ? <Glyph t={o} size={150} color={good ? K.em : K.parch} /> : <div style={{ direction: "ltr", fontFamily: BN, fontSize: Math.max(...opts.map((x) => x.length)) > 6 ? 40 : 70, fontWeight: 800, color: good ? K.em : K.parch, textAlign: "center", padding: 10, lineHeight: 1.3 }}>{o}</div>}
                </div>
              </Fade>
            );
          })}
        </div>
        {!p.answer && left > 0 && f > LEAD + p.vo - 4 && <div style={{ marginTop: 40, width: 90, height: 90, borderRadius: 45, border: `4px solid ${K.gold}`, display: "flex", alignItems: "center", justifyContent: "center", fontFamily: BN, fontSize: 50, fontWeight: 800, color: K.gold2 }}>{bn(left)}</div>}
        {p.answer && p.s.why && <Fade at={at(p, 0, 0.3)}><div style={{ fontFamily: BN, fontSize: 34, color: K.gold2, marginTop: 36, textAlign: "center" }}><Rich t={p.s.why} /></div></Fade>}
      </div>
    </AbsoluteFill>
  );
};

const SOutro: React.FC<P> = (p) => {
  const f = useCurrentFrame();
  return (
    <AbsoluteFill>
      <Background tone="dawn" />
      <Arch w={1100} h={800} x={410} y={170} draw={interpolate(f, [0, 36], [0, 1], { ...clamp, easing: ease })}>
        <div style={{ marginTop: 150 }}><Kicker t="দোয়া" /></div>
        <Fade at={10}><Arabic parts={p.s.ar} size={p.s.arSize || 96} color={K.gold2} glow={1} style={{ whiteSpace: "normal", maxWidth: 860, textAlign: "center", lineHeight: 1.9 }} /></Fade>
        <Fade at={20}><div style={{ fontFamily: SERIF, fontSize: 40, color: K.parch, marginTop: 4, maxWidth: 860, textAlign: "center", lineHeight: 1.4 }}>“{p.s.bn}”</div></Fade>
        <Fade at={26}><div style={{ fontFamily: BN, fontSize: 24, color: K.gold }}>{p.s.ref}</div></Fade>
        <Fade at={at(p, p.s.nextAt ?? Math.min(1, p.s.seq.length - 1), 0)}>
          <div style={{ marginTop: 40, padding: "16px 36px", borderRadius: 40, border: `2px solid ${K.gold}`, fontFamily: BN, fontSize: 32, color: K.parch, textAlign: "center" }}>
            পরের পাঠ: <span style={{ color: K.gold2, fontWeight: 700 }}>{p.spec.next}</span>
          </div>
        </Fade>
        <Fade at={at(p, p.s.nextAt ?? Math.min(1, p.s.seq.length - 1), 0) + 20}><Img src={staticFile("islamic/_brand/aiu-logo-light.svg")} style={{ height: 46, marginTop: 34 }} /></Fade>
      </Arch>
      <AppCard spec={p.spec} at={p.s.appAt ? at(p, p.s.appAt, 0) : 30} />
    </AbsoluteFill>
  );
};

/* ---------- salah: a faceless, modest figure (thobe + cap) that moves between poses ----------
   side view, facing the qibla (to the right), ground y = 0. Points: hd (head centre), nk (neck), hp (hip), kn (knee), ft (heel),
   tp (toe), el (elbow), hn (hand). Poses tween joint by joint. Hanafi practice for men. */
type Pose = Record<"hd" | "nk" | "hp" | "kn" | "ft" | "tp" | "el" | "hn", [number, number]>;
export const POSES: Record<string, Pose> = {
  stand:  { hd: [4, -300], nk: [0, -268], hp: [0, -160], kn: [2, -84], ft: [-6, -4], tp: [30, 0], el: [6, -208], hn: [8, -160] },
  takbir: { hd: [4, -300], nk: [0, -268], hp: [0, -160], kn: [2, -84], ft: [-6, -4], tp: [30, 0], el: [22, -262], hn: [18, -300] },
  qiyam:  { hd: [4, -300], nk: [0, -268], hp: [0, -160], kn: [2, -84], ft: [-6, -4], tp: [30, 0], el: [24, -208], hn: [26, -170] },
  ruku:   { hd: [138, -160], nk: [106, -164], hp: [0, -160], kn: [6, -84], ft: [-6, -4], tp: [30, 0], el: [70, -128], hn: [16, -92] },
  sujud:  { hd: [176, -22], nk: [150, -46], hp: [52, -92], kn: [70, -4], ft: [-14, -20], tp: [2, 0], el: [118, -40], hn: [150, -2] },
  jalsa:  { hd: [24, -196], nk: [18, -166], hp: [0, -52], kn: [86, -6], ft: [-24, -6], tp: [8, 0], el: [34, -108], hn: [74, -62] },
  salamR: { hd: [24, -196], nk: [18, -166], hp: [0, -52], kn: [86, -6], ft: [-24, -6], tp: [8, 0], el: [34, -108], hn: [74, -62] },
  salamL: { hd: [24, -196], nk: [18, -166], hp: [0, -52], kn: [86, -6], ft: [-24, -6], tp: [8, 0], el: [34, -108], hn: [74, -62] },
};
const mix = (a: Pose, b: Pose, t: number): Pose => Object.fromEntries(Object.keys(a).map((k) => [k, [a[k as keyof Pose][0] + (b[k as keyof Pose][0] - a[k as keyof Pose][0]) * t, a[k as keyof Pose][1] + (b[k as keyof Pose][1] - a[k as keyof Pose][1]) * t]])) as Pose;
const SEVEN = (q: Pose): [number, number][] => [[q.hd[0] + 14, q.hd[1] + 22], [q.hn[0], q.hn[1]], [q.kn[0], q.kn[1]], [q.tp[0], q.tp[1]]];
export const Figure: React.FC<{ pose: Pose; s?: number; glow7?: number; turn?: "R" | "L" | null; ghost?: boolean }> = ({ pose: q, s = 1, glow7 = 0, turn = null, ghost }) => {
  const f = useCurrentFrame(); const t = (f % 40) / 40;
  const c = ghost ? "rgba(247,240,222,.35)" : K.parch, c2 = ghost ? "rgba(239,227,196,.25)" : "#E2D3AE";
  const L = (pts: [number, number][], w: number, col = c) => <polyline points={pts.map((p) => p.join(",")).join(" ")} fill="none" stroke={col} strokeWidth={w} strokeLinecap="round" strokeLinejoin="round" />;
  // thobe: a soft shape from neck → hip → knee (back leg hidden behind)
  const robe = `M${q.nk[0] - 18},${q.nk[1] + 6} L${q.nk[0] + 18},${q.nk[1] + 6} L${(q.hp[0] + q.kn[0]) / 2 + 34},${(q.hp[1] + q.kn[1]) / 2 + 6} L${q.kn[0] + 26},${q.kn[1] + 10} L${q.kn[0] - 26},${q.kn[1] + 10} L${q.hp[0] - 30},${q.hp[1]} Z`;
  return (
    <g transform={`scale(${s})`}>
      {L([q.hp, q.kn, q.ft, q.tp], 30, c2)}
      <path d={robe} fill={c} opacity={0.96} strokeLinejoin="round" stroke={c} strokeWidth={14} />
      {L([q.hp, q.nk], 54)}
      {L([q.nk, q.el, q.hn], 24, c2)}
      <circle cx={q.hd[0]} cy={q.hd[1]} r={27} fill={c} />
      {/* cap (tupi) — no face is ever drawn */}
      <path d={`M${q.hd[0] - 26},${q.hd[1] - 6} A27 27 0 0 1 ${q.hd[0] + 26},${q.hd[1] - 6} Z`} fill={ghost ? "rgba(217,180,106,.4)" : K.gold} transform={`rotate(${Math.atan2(q.hd[1] - q.nk[1], q.hd[0] - q.nk[0]) * 57.3 + 90} ${q.hd[0]} ${q.hd[1]})`} />
      {turn && <g opacity={0.9}><path d={turn === "R" ? `M${q.hd[0] + 36},${q.hd[1] - 4} l34,0 m-12,-12 l12,12 l-12,12` : `M${q.hd[0] - 36},${q.hd[1] - 4} l-34,0 m12,-12 l-12,12 l12,12`} stroke={K.gold2} strokeWidth={5} fill="none" strokeLinecap="round" /></g>}
      {glow7 > 0 && SEVEN(q).map((p, i) => (
        <g key={i} opacity={glow7}>
          <circle cx={p[0]} cy={p[1]} r={10 + 26 * t} fill="none" stroke={K.gold2} strokeWidth={4} opacity={1 - t} />
          <circle cx={p[0]} cy={p[1]} r={10} fill={K.gold2} stroke={K.night} strokeWidth={3} />
        </g>
      ))}
    </g>
  );
};
const Mat: React.FC<{ w?: number }> = ({ w = 520 }) => (
  <g>
    <rect x={-w * 0.32} y={2} width={w} height={22} rx={6} fill={K.em2} stroke={K.gold} strokeWidth={2} />
    <path d={`M${w * 0.6},2 l0,-6`} stroke={K.gold} strokeWidth={2} />
    {Array.from({ length: 9 }, (_, i) => <polygon key={i} points={starPts(-w * 0.32 + 30 + i * (w - 60) / 8, 13, 7, 3.5)} fill={K.gold} opacity={0.7} />)}
  </g>
);
// steps: [{pose, name, ar?, bn?, n?, seven?}] — step k follows narration segment k
const SSalah: React.FC<P> = (p) => {
  const f = useCurrentFrame();
  const steps: any[] = p.s.steps || [];
  let k = 0; steps.forEach((_, i) => { if (f >= at(p, Math.min(i, p.s.seq.length - 1), 0) - 4) k = i; });
  const st0 = at(p, Math.min(k, p.s.seq.length - 1), 0) - 4;
  const prev = POSES[(steps[Math.max(0, k - 1)] || {}).pose || "stand"] || POSES.stand, cur = POSES[steps[k]?.pose || "stand"] || POSES.stand;
  const tw = interpolate(f, [st0, st0 + 24], [k === 0 ? 1 : 0, 1], { ...clamp, easing: Easing.inOut(Easing.cubic) });
  const q = mix(prev, cur, tw); const s = steps[k] || {};
  return (
    <AbsoluteFill>
      <Background />
      <div style={{ position: "absolute", left: 120, top: 120 }}><Kicker t={p.s.kicker || "নামাজ"} /><Head t={p.s.head} size={50} style={{ marginTop: 6 }} /></div>
      <div style={{ position: "absolute", left: 150, top: 300, width: 760, height: 620 }}>
        <Arch w={640} h={600} x={60} y={0} draw={interpolate(f, [0, 30], [0, 1], { ...clamp, easing: ease })} fill="rgba(4,27,24,.55)" />
        <svg width={760} height={620} viewBox="-260 -470 760 620" style={{ position: "absolute", left: 0, top: 0, overflow: "visible" }}>
          <Mat />
          <Figure pose={q} glow7={s.seven ? interpolate(f, [st0 + 26, st0 + 40], [0, 1], clamp) : 0} turn={s.pose === "salamR" ? "R" : s.pose === "salamL" ? "L" : null} />
          <text x={410} y={-420} fontFamily={BN} fontSize={22} fill={K.gold} textAnchor="end">কিবলা →</text>
        </svg>
      </div>
      <div style={{ position: "absolute", right: 120, top: 300, width: 760 }}>
        <div style={{ display: "flex", gap: 10, marginBottom: 18, flexWrap: "wrap" }}>
          {steps.map((x, i) => <div key={i} style={{ padding: "4px 14px", borderRadius: 16, fontFamily: BN, fontSize: 22, background: i === k ? K.gold : "rgba(4,27,24,.6)", color: i === k ? K.night : K.dim, border: `1px solid ${K.gold}55`, fontWeight: i === k ? 700 : 400 }}>{bn(i + 1)}. {x.short || x.name}</div>)}
        </div>
        <Card key={k} style={{ padding: "26px 34px 30px", opacity: interpolate(f, [st0, st0 + 12], [0, 1], clamp) }}>
          <div style={{ fontFamily: BN, fontSize: 44, fontWeight: 800, color: K.em }}>{s.name}</div>
          {s.ar && <Arabic parts={s.ar} size={54} color={K.ink} style={{ whiteSpace: "normal", lineHeight: 1.9, marginTop: 6 }} />}
          {s.bn && <div style={{ fontFamily: SERIF, fontSize: 32, color: K.ink, lineHeight: 1.45 }}>“{s.bn}”</div>}
          {s.n && <div style={{ display: "inline-block", marginTop: 12, padding: "4px 18px", borderRadius: 18, background: K.em, color: K.gold2, fontFamily: BN, fontSize: 26, fontWeight: 700 }}>{s.n}</div>}
          {s.note && <div style={{ fontFamily: BN, fontSize: 28, color: K.em2, marginTop: 12, lineHeight: 1.4 }}><Rich t={s.note} hi="#8A5A12" /></div>}
        </Card>
      </div>
      <Listen p={p} />
    </AbsoluteFill>
  );
};
// one rakat at a glance: small figures in a row
const SStrip: React.FC<P> = (p) => {
  const f = useCurrentFrame();
  const items: { pose: string; name: string }[] = p.s.items || [];
  return (
    <AbsoluteFill>
      <Background />
      <div style={{ position: "absolute", left: 120, right: 120, top: 150 }}>
        <Kicker t={p.s.kicker || "এক নজরে"} /><Head t={p.s.head} size={54} style={{ marginTop: 8 }} />
      </div>
      <div style={{ position: "absolute", left: 80, right: 80, top: 420, display: "flex", justifyContent: "space-between" }}>
        {items.map((it, i) => {
          const a = 20 + i * ((LEAD + p.vo - 60) / Math.max(1, items.length));
          const on = interpolate(f, [a, a + 14], [0, 1], clamp);
          return (
            <div key={i} style={{ width: 240, opacity: 0.25 + 0.75 * on, display: "flex", flexDirection: "column", alignItems: "center" }}>
              <svg width={240} height={280} viewBox="-150 -340 360 400"><Mat w={300} /><Figure pose={POSES[it.pose]} s={1} /></svg>
              <div style={{ fontFamily: BN, fontSize: 30, fontWeight: 700, color: on > 0.5 ? K.gold2 : K.dim, marginTop: 4 }}>{bn(i + 1)}. {it.name}</div>
              {i < items.length - 1 && <div style={{ position: "absolute" }} />}
            </div>
          );
        })}
      </div>
    </AbsoluteFill>
  );
};

/* ---------- history: map of Bengal (Natural Earth outline), pins appear one per segment ---------- */
const geo = (lat: number, lon: number): [number, number] => [44 + (lon - 88.4) * 127.95, 30 + (26.48 - lat) * 137.9];
// real OpenStreetMap region (public/islamic/_maps/<region>.jpg + .json bounds): Hajj sites, Makkah–Madinah, Arabia
const REG = GEO as Record<string, { z: number; x0: number; x1: number; y0: number; y1: number; w: number; h: number }>;
const SGeo: React.FC<P> = (p) => {
  const f = useCurrentFrame();
  const R = REG[p.s.region];
  const pins: { lat: number; lon: number; name: string; sub?: string; c?: string }[] = p.s.pins || [];
  const H = 860, W = Math.min(1180, Math.round((H * R.w) / R.h)), sc = W / R.w;
  const pt = (lat: number, lon: number): [number, number] => {
    const n = 2 ** R.z, x = ((lon + 180) / 360) * n, y = ((1 - Math.asinh(Math.tan((lat * Math.PI) / 180)) / Math.PI) / 2) * n;
    return [((x - R.x0) / (R.x1 - R.x0)) * W, ((y - R.y0) / (R.y1 - R.y0)) * (R.h * sc)];
  };
  const mh = R.h * sc, cam = interpolate(f, [0, 40 + p.vo], [1.0, 1.06], clamp);
  return (
    <AbsoluteFill>
      <Background tone="dawn" />
      <div style={{ position: "absolute", left: 100, top: 130, width: 1820 - W - 160 }}><Kicker t={p.s.kicker || "মানচিত্রে"} /><Head t={p.s.head} size={50} style={{ marginTop: 8 }} />
        <div style={{ display: "flex", flexDirection: "column", gap: 12, marginTop: 24 }}>
          {pins.map((q, i) => {
            const a = at(p, Math.min(i + 1, p.s.seq.length - 1), 0) - 6;
            return (
              <Fade key={i} at={a} y={10}>
                <div style={{ display: "flex", gap: 14, alignItems: "center", padding: "10px 18px", borderRadius: 16, background: "rgba(4,27,24,.7)", border: `1.5px solid ${COL[q.c || "g"]}88` }}>
                  <div style={{ width: 38, height: 38, flex: "none", borderRadius: 19, background: COL[q.c || "g"], color: K.night, fontFamily: BN, fontWeight: 800, fontSize: 22, display: "flex", alignItems: "center", justifyContent: "center" }}>{bn(i + 1)}</div>
                  <div><div style={{ fontFamily: BN, fontSize: 29, fontWeight: 700, color: K.parch }}>{q.name}</div>{q.sub && <div style={{ fontFamily: BN, fontSize: 22, color: K.dim }}>{q.sub}</div>}</div>
                </div>
              </Fade>
            );
          })}
        </div>
      </div>
      <div style={{ position: "absolute", right: 90, top: (1080 - mh) / 2 + 20, width: W, height: mh, borderRadius: 22, overflow: "hidden", border: `2px solid ${K.gold}`, boxShadow: "0 20px 60px rgba(0,0,0,.45)", opacity: interpolate(f, [0, 20], [0, 1], clamp) }}>
        <div style={{ position: "absolute", inset: 0, transform: `scale(${cam})`, transformOrigin: "50% 50%" }}>
          <Img src={staticFile(`islamic/_maps/${p.s.region}.jpg`)} style={{ width: W, height: mh, filter: "saturate(.75) sepia(.18) brightness(.92)" }} />
          <svg width={W} height={mh} style={{ position: "absolute", left: 0, top: 0 }}>
            {pins.map((q, i) => {
              if (!i || !p.s.route) return null;
              const a = at(p, Math.min(i + 1, p.s.seq.length - 1), 0) - 6; const [x0, y0] = pt(pins[i - 1].lat, pins[i - 1].lon); const [x, y] = pt(q.lat, q.lon);
              const len = Math.hypot(x - x0, y - y0), dr = interpolate(f, [a - 4, a + 26], [0, 1], clamp);
              return <path key={"r" + i} d={`M${x0},${y0} L${x},${y}`} fill="none" stroke={K.gold2} strokeWidth={5} strokeLinecap="round" strokeDasharray={`${len}`} strokeDashoffset={len * (1 - dr)} />;
            })}
            {pins.map((q, i) => {
              const a = at(p, Math.min(i + 1, p.s.seq.length - 1), 0) - 6;
              const o = interpolate(f, [a, a + 12], [0, 1], clamp); const [x, y] = pt(q.lat, q.lon); const t = ((f - a) % 45) / 45; const col = COL[q.c || "g"] || K.gold2;
              const left = x > W * 0.62;
              const near = pins.slice(0, i).some((o) => { const [ox, oy] = pt(o.lat, o.lon); return Math.hypot(ox - x, oy - y) < 70; });
              const ly = near ? y + 44 : y - 14;   // a pin close to an earlier one puts its label below, so names never sit on each other
              return (
                <g key={i} opacity={o}>
                  <circle cx={x} cy={y} r={10 + 28 * t} fill="none" stroke={col} strokeWidth={3} opacity={1 - t} />
                  <circle cx={x} cy={y} r={12} fill={col} stroke={K.night} strokeWidth={3} />
                  <text x={x + (left ? -18 : 18)} y={ly} textAnchor={left ? "end" : "start"} fontFamily={BN} fontSize={30} fontWeight={800} fill="#fff" stroke={K.night} strokeWidth={7} paintOrder="stroke">{bn(i + 1)}. {q.name}</text>
                </g>
              );
            })}
          </svg>
        </div>
      </div>
      <div style={{ position: "absolute", right: 96, top: (1080 - mh) / 2 + 26 + mh, fontFamily: BN, fontSize: 18, color: K.dim }}>মানচিত্র: © OpenStreetMap contributors{p.s.route ? " · রেখাটি শুধু ক্রম দেখায়, আসল পথ নয়" : ""}</div>
    </AbsoluteFill>
  );
};
const SMap: React.FC<P> = (p) => {
  const f = useCurrentFrame();
  const pins: { lat: number; lon: number; name: string; sub?: string; c?: string; from?: [number, number] }[] = p.s.pins || [];
  return (
    <AbsoluteFill>
      <Background tone="dawn" />
      <div style={{ position: "absolute", left: 120, top: 130, width: 700 }}><Kicker t={p.s.kicker || "মানচিত্রে"} /><Head t={p.s.head} size={52} style={{ marginTop: 8 }} />
        <div style={{ display: "flex", flexDirection: "column", gap: 14, marginTop: 26 }}>
          {pins.map((q, i) => {
            const a = at(p, Math.min(i + 1, p.s.seq.length - 1), 0) - 6;
            return (
              <Fade key={i} at={a} y={10}>
                <div style={{ display: "flex", gap: 16, alignItems: "center", padding: "12px 20px", borderRadius: 16, background: "rgba(4,27,24,.7)", border: `1.5px solid ${COL[q.c || "g"]}88` }}>
                  <div style={{ width: 40, height: 40, borderRadius: 20, background: COL[q.c || "g"], color: K.night, fontFamily: BN, fontWeight: 800, fontSize: 24, display: "flex", alignItems: "center", justifyContent: "center" }}>{bn(i + 1)}</div>
                  <div><div style={{ fontFamily: BN, fontSize: 32, fontWeight: 700, color: K.parch }}>{q.name}</div>{q.sub && <div style={{ fontFamily: BN, fontSize: 24, color: K.dim }}>{q.sub}</div>}</div>
                </div>
              </Fade>
            );
          })}
        </div>
      </div>
      <svg width={900} height={1000} viewBox="-160 -40 860 960" style={{ position: "absolute", right: 90, top: 60 }}>
        <path d={(BD as any).d} fill="rgba(18,88,74,.55)" stroke={K.gold} strokeWidth={2.5} opacity={interpolate(f, [0, 24], [0, 1], clamp)} />
        <text x={330} y={900} fontFamily={BN} fontSize={26} fill={K.sky} opacity={0.75}>বঙ্গোপসাগর</text>
        {pins.map((q, i) => {
          const a = at(p, Math.min(i + 1, p.s.seq.length - 1), 0) - 6;
          const o = interpolate(f, [a, a + 14], [0, 1], clamp); const [x, y] = geo(q.lat, q.lon); const t = ((f - a) % 45) / 45;
          const col = COL[q.c || "g"];
          return (
            <g key={i} opacity={o}>
              {q.from && (() => { const [fx, fy] = q.from; const len = Math.hypot(x - fx, y - fy); const dr = interpolate(f, [a, a + 30], [0, 1], clamp);
                return <path d={`M${fx},${fy} Q${(fx + x) / 2 + 60},${(fy + y) / 2} ${x},${y}`} fill="none" stroke={col} strokeWidth={4} strokeDasharray={`${len * 1.2}`} strokeDashoffset={len * 1.2 * (1 - dr)} />; })()}
              <circle cx={x} cy={y} r={10 + 30 * t} fill="none" stroke={col} strokeWidth={3} opacity={1 - t} />
              <circle cx={x} cy={y} r={11} fill={col} stroke={K.night} strokeWidth={3} />
              <text x={x + (q.lon < 89 ? 18 : -18)} y={y - 16} textAnchor={q.lon < 89 ? "start" : "end"} fontFamily={BN} fontSize={28} fontWeight={700} fill={K.parch} stroke={K.night} strokeWidth={6} paintOrder="stroke">{bn(i + 1)}. {q.name.split(" —")[0]}</text>
            </g>
          );
        })}
      </svg>
      <div style={{ position: "absolute", right: 100, bottom: 120, fontFamily: BN, fontSize: 18, color: K.dim }}>মানচিত্র: আজকের বাংলাদেশের সীমানা (Natural Earth) — প্রতীকী</div>
    </AbsoluteFill>
  );
};
const STimeline: React.FC<P> = (p) => {
  const f = useCurrentFrame();
  const rows: { y: string; t: string; sub?: string }[] = p.s.rows || [];
  const k = rows.reduce((n, _, i) => (f >= at(p, Math.min(i + 1, p.s.seq.length - 1), 0) - 6 ? i : n), -1);
  const yl = Math.max(0, ...rows.map((r) => String(r.y || "").length));
  const yw = yl <= 9 ? 150 : Math.min(330, 150 + (yl - 9) * 15);   // long labels ("হিজরির প্রথম বছর") get a wider column instead of running over the line
  const yf = yl > 18 ? 23 : rows.length > 5 ? 27 : 30;
  return (
    <AbsoluteFill>
      <Background />
      <div style={{ position: "absolute", left: 120, top: 130 }}><Kicker t={p.s.kicker || "সময়রেখা"} /><Head t={p.s.head} size={52} style={{ marginTop: 8 }} /></div>
      <div style={{ position: "absolute", left: yw > 150 ? 120 : 200, right: yw > 150 ? 140 : 200, top: rows.length > 5 ? 270 : 330 }}>
        <div style={{ position: "absolute", left: yw + 20, top: 10, bottom: 10, width: 4, background: `linear-gradient(${K.gold}, ${K.goldD})`, borderRadius: 2 }} />
        {rows.map((r, i) => {
          const a = at(p, Math.min(i + 1, p.s.seq.length - 1), 0) - 6;
          return (
            <Fade key={i} at={a} y={12}>
              <div style={{ display: "flex", alignItems: "center", gap: 34, marginBottom: rows.length > 5 ? 8 : 18, opacity: i === k ? 1 : 0.62 }}>
                <div style={{ width: yw, whiteSpace: yl > 18 ? "normal" : "nowrap", lineHeight: 1.15, textAlign: "right", fontFamily: BN, fontSize: yf, fontWeight: 800, color: i === k ? K.gold2 : K.gold }}>{r.y}</div>
                <div style={{ width: 26, height: 26, borderRadius: 13, background: i === k ? K.gold2 : K.em2, border: `3px solid ${K.gold}`, marginLeft: -9, flex: "none" }} />
                <div style={{ padding: rows.length > 5 ? "6px 22px" : "10px 22px", borderRadius: 16, background: i === k ? "rgba(247,240,222,.95)" : "rgba(4,27,24,.7)", flex: 1 }}>
                  <div style={{ fontFamily: BN, fontSize: 30, fontWeight: 700, color: i === k ? K.em : K.parch }}><Rich t={r.t} hi={i === k ? "#8A5A12" : undefined} /></div>
                  {r.sub && <div style={{ fontFamily: BN, fontSize: 22, color: i === k ? K.em2 : K.dim }}>{r.sub}</div>}
                </div>
              </div>
            </Fade>
          );
        })}
      </div>
    </AbsoluteFill>
  );
};
// a mosque drawn in gold line (the Sixty Dome Mosque style: low hall, rows of domes, round corner towers) + fact cards
const Mosque: React.FC<{ draw: number }> = ({ draw }) => {
  const cols = 11, rows = 3, W = 880;
  return (
    <svg width={W + 80} height={420} viewBox={`-40 -60 ${W + 80} 420`}>
      <g stroke={K.gold} strokeWidth={2.5} fill="rgba(18,88,74,.5)" strokeDasharray={4000} strokeDashoffset={4000 * (1 - draw)}>
        <rect x={0} y={150} width={W} height={170} />
        {Array.from({ length: cols }, (_, i) => <path key={i} d={`M${40 + i * 80 - 24},320 L${40 + i * 80 - 24},230 Q${40 + i * 80},196 ${40 + i * 80 + 24},230 L${40 + i * 80 + 24},320`} fill="rgba(4,27,24,.8)" />)}
        {Array.from({ length: rows }, (_, r) => Array.from({ length: cols }, (_, i) => <path key={`${r}-${i}`} d={`M${40 + i * 80 - 34 + r * 6},${150 - r * 34} A34 30 0 0 1 ${40 + i * 80 + 34 + r * 6},${150 - r * 34}`} fill="rgba(18,88,74,.7)" opacity={1 - r * 0.25} />))}
        {[0, W].map((x) => <g key={x}><rect x={x - 26} y={60} width={52} height={260} rx={26} /><path d={`M${x - 26},62 A26 26 0 0 1 ${x + 26},62`} /></g>)}
      </g>
    </svg>
  );
};
const SPlace: React.FC<P> = (p) => {
  const f = useCurrentFrame();
  const facts: string[] = p.s.facts || [];
  return (
    <AbsoluteFill>
      <Background tone="dawn" />
      <div style={{ position: "absolute", left: 120, top: 130 }}><Kicker t={p.s.kicker || "অজানা তথ্য"} /><Head t={p.s.head} size={52} style={{ marginTop: 8 }} /></div>
      <div style={{ position: "absolute", left: 120, top: 330 }}><Mosque draw={interpolate(f, [6, 90], [0, 1], { ...clamp, easing: Easing.inOut(Easing.cubic) })} /></div>
      <div style={{ position: "absolute", right: 110, top: 300, width: 720, display: "flex", flexDirection: "column", gap: 18 }}>
        {facts.map((t, i) => (
          <Fade key={i} at={at(p, Math.min(i + 1, p.s.seq.length - 1), 0) - 6} y={12}>
            <div style={{ display: "flex", gap: 16, alignItems: "flex-start", padding: "14px 22px", borderRadius: 18, background: "rgba(4,27,24,.78)", border: `1.5px solid ${K.gold}66` }}>
              <Star8 s={30} c={K.gold2} fill="rgba(242,217,160,.15)" />
              <div style={{ fontFamily: BN, fontSize: 31, color: K.parch, lineHeight: 1.4 }}><Rich t={t} /></div>
            </div>
          </Fade>
        ))}
        {p.s.caption && <div style={{ fontFamily: BN, fontSize: 20, color: K.dim }}>{p.s.caption}</div>}
      </div>
    </AbsoluteFill>
  );
};

/* ---------- v2 scenes (2026-12-10): wbw · harakat · wudu · table · vs ---------- */
// one ayah (or several) word by word: Arabic word cards right→left with the Bangla meaning; the cards light up in order while the qari reads
const SWbw: React.FC<P> = (p) => {
  const f = useCurrentFrame(); const qa = qStart(p);
  const all: { ar: string; bn: string }[] = p.s.words || [];
  // very long ranges (Ayatul Kursi = 50 words) used to overflow the screen → pages of 18 words that follow the recitation
  const PG = 18, pages = Math.ceil(all.length / PG);
  const play0 = p.s.qari ? interpolate(f, [qStart(p), qStart(p) + qF(p.s.qari)], [0, 1], clamp) : 0;
  const cur0 = f >= qStart(p) && play0 < 1 ? Math.min(all.length - 1, Math.floor(play0 * all.length)) : -1;
  const pg = all.length <= 24 ? 0 : cur0 >= 0 ? Math.floor(cur0 / PG) : play0 >= 1 ? pages - 1 : Math.min(pages - 1, Math.floor((f / Math.max(1, qStart(p))) * pages));
  const words = all.length <= 24 ? all : all.slice(pg * PG, pg * PG + PG);
  const n = words.length, cols = n <= 4 ? n : n <= 8 ? 4 : n <= 12 ? 6 : n <= 15 ? 5 : 6;
  const sz = n <= 4 ? 82 : n <= 8 ? 66 : n <= 12 ? 54 : n <= 15 ? 48 : 40;   // >15 words: 4 compact rows
  // grid + meaning + reference in ONE column (normal flow): the meaning always sits under the last row (13-word ayahs used to overlap)
  const play = p.s.qari ? interpolate(f, [qa, qa + qF(p.s.qari)], [0, 1], clamp) : 0;
  const cur = all.length <= 24 ? (f >= qa && play < 1 ? Math.min(n - 1, Math.floor(play * n)) : -1) : cur0 >= 0 ? cur0 - pg * PG : -1;
  return (
    <AbsoluteFill>
      <Background tone="dawn" />
      <div style={{ position: "absolute", left: 120, right: 120, top: 120 }}><Kicker t={(p.s.kicker || "শব্দে শব্দে অর্থ") + (pages > 1 && all.length > 24 ? ` · অংশ ${bn(pg + 1)}/${bn(pages)}` : "")} /></div>
      <div style={{ position: "absolute", left: 140, right: 140, top: n > 12 ? 160 : n > 8 ? 180 : 220, display: "flex", flexDirection: "column", alignItems: "stretch" }}>
      <div style={{ display: "grid", gridTemplateColumns: `repeat(${cols}, 1fr)`, gap: n > 8 ? 12 : 22, direction: "rtl" }}>
        {words.map((w, i) => {
          const a = 12 + i * Math.max(3, Math.min(10, (p.vo * 0.6) / Math.max(1, n)));
          const on = i === cur;
          return (
            <Fade key={i} at={a} y={12}>
              <div style={{ direction: "ltr", textAlign: "center", borderRadius: 20, padding: n > 12 ? "2px 8px 8px" : "6px 10px 14px", background: on ? K.parch : "rgba(4,27,24,.78)", border: `2px solid ${on ? K.gold2 : K.gold + "55"}`, boxShadow: on ? "0 0 40px rgba(242,217,160,.45)" : "none" }}>
                <Arabic parts={w.ar} size={sz} color={on ? K.em : K.gold2} style={{ lineHeight: n > 15 ? 1.65 : 1.9 }} />
                <div style={{ fontFamily: BN, fontSize: n > 15 ? 21 : n > 8 ? 25 : 30, fontWeight: 600, color: on ? K.ink : K.parch, lineHeight: 1.3 }}>{w.bn}</div>
              </div>
            </Fade>
          );
        })}
      </div>
      <div style={{ margin: `${n > 8 ? 18 : 40}px 60px 0`, textAlign: "center" }}>
        {p.s.bn && all.length <= 24 && <Fade at={at(p, Math.min(1, p.s.seq.length - 1), 0)}><div style={{ fontFamily: SERIF, fontSize: n > 12 ? 27 : n > 8 ? 30 : 36, color: K.parch, lineHeight: 1.4 }}>“{p.s.bn}”</div></Fade>}
        <Fade at={20}><div style={{ fontFamily: BN, fontSize: 24, color: K.gold, marginTop: 6 }}>{p.s.ref}</div></Fade>
      </div>
      </div>
      <Listen p={p} />
    </AbsoluteFill>
  );
};
// harakat: one letter with fatha / kasra / damma (or other marks) side by side + an example word from the Quran
const SHarakat: React.FC<P> = (p) => {
  const f = useCurrentFrame();
  const items: { form: string; name: string; tip?: string; c?: string }[] = p.s.items || [];
  const qa = qStart(p);
  const playing = p.s.qari && ((f >= qa && f < qa + qF(p.s.qari)) || (p.s.qari.repeat && f >= qa + qF(p.s.qari) + SAY && f < qa + 2 * qF(p.s.qari) + SAY));
  return (
    <AbsoluteFill>
      <Background />
      <div style={{ position: "absolute", left: 130, right: 130, top: 130 }}><Kicker t={p.s.kicker || "হরকত"} /><Head t={p.s.head} size={52} style={{ marginTop: 8 }} /></div>
      <div style={{ position: "absolute", left: 130, right: p.s.word ? 640 : 130, top: 330, display: "flex", gap: 28, direction: "rtl" }}>
        {items.map((it, i) => (
          <Fade key={i} at={at(p, Math.min(i + 1, p.s.seq.length - 1), 0) - 6} y={20} style={{ flex: 1 }}>
            <Card style={{ direction: "ltr", padding: "8px 14px 22px", textAlign: "center", display: "flex", flexDirection: "column", alignItems: "center" }}>
              <Glyph t={it.form} size={150} color={K.em} />
              <div style={{ fontFamily: BN, fontSize: 40, fontWeight: 800, color: COL[it.c || ""] ? "#8A5A12" : K.em }}>{it.name}</div>
              {it.tip && <div style={{ fontFamily: BN, fontSize: 25, color: K.em2, lineHeight: 1.35, marginTop: 6 }}><Rich t={it.tip} hi="#8A5A12" /></div>}
            </Card>
          </Fade>
        ))}
      </div>
      {p.s.word && (
        <div style={{ position: "absolute", right: 120, top: 330, width: 460 }}>
          <Fade at={at(p, Math.max(0, p.s.seq.length - 1), 0) - 4} y={24}>
            <Card style={{ padding: "18px 20px 22px", textAlign: "center", transform: playing ? "scale(1.04)" : "none", boxShadow: playing ? `0 0 0 6px ${K.gold2}, 0 30px 80px rgba(0,0,0,.5)` : undefined }}>
              <div style={{ fontFamily: BN, fontSize: 24, color: K.em2, fontWeight: 700 }}>কোরআনের শব্দে</div>
              <Arabic parts={p.s.word} size={92} color={K.ink} style={{ lineHeight: 2.1 }} />
              <div style={{ fontFamily: BN, fontSize: 26, color: K.ink, opacity: 0.8 }}>{p.s.wordBn}</div>
              <div style={{ fontFamily: BN, fontSize: 22, color: K.goldD, marginTop: 8 }}>{p.s.ref}</div>
            </Card>
          </Fade>
        </div>
      )}
      {p.s.note && <div style={{ position: "absolute", left: 130, right: p.s.word ? 640 : 130, top: 760, textAlign: "center" }}><Fade at={at(p, Math.max(0, p.s.seq.length - 1), 0)}><div style={{ fontFamily: BN, fontSize: 32, color: K.gold2, lineHeight: 1.45 }}><Rich t={p.s.note} /></div></Fade></div>}
      <Listen p={p} />
    </AbsoluteFill>
  );
};
// wudu: a faceless front-view figure, the body part of the current step glows; step k follows narration segment k
const PARTS: Record<string, [number, number, number, number][]> = {
  hands: [[-128, -40, 26, 30], [128, -40, 26, 30]], mouth: [[0, -300, 22, 14]], nose: [[0, -318, 14, 16]], face: [[0, -318, 46, 56]],
  arms: [[-112, -110, 24, 80], [112, -110, 24, 80]], head: [[0, -352, 50, 30]], ears: [[-46, -320, 12, 20], [46, -320, 12, 20]],
  feet: [[-40, 222, 34, 18], [40, 222, 34, 18]], niyyah: [[0, -180, 40, 40]],
};
const Body: React.FC<{ part?: string; glow: number }> = ({ part, glow }) => {
  const f = useCurrentFrame(); const t = (f % 40) / 40;
  const c = K.parch, c2 = "#E2D3AE";
  return (
    <g>
      <path d="M-58,-260 Q0,-280 58,-260 L74,40 L-74,40 Z" fill={c} />
      <path d="M-58,-250 Q-110,-220 -118,-120 L-128,-40" fill="none" stroke={c2} strokeWidth={30} strokeLinecap="round" />
      <path d="M58,-250 Q110,-220 118,-120 L128,-40" fill="none" stroke={c2} strokeWidth={30} strokeLinecap="round" />
      <path d="M-34,40 L-40,210 M34,40 L40,210" stroke={c2} strokeWidth={36} strokeLinecap="round" />
      <ellipse cx={-40} cy={222} rx={30} ry={14} fill={c2} /><ellipse cx={40} cy={222} rx={30} ry={14} fill={c2} />
      <ellipse cx={0} cy={-318} rx={44} ry={54} fill={c} />
      <ellipse cx={-46} cy={-318} rx={9} ry={16} fill={c2} /><ellipse cx={46} cy={-318} rx={9} ry={16} fill={c2} />
      {(PARTS[part || ""] || []).map(([x, y, rx, ry], i) => (
        <g key={i} opacity={glow}>
          <ellipse cx={x} cy={y} rx={rx + 22 * t} ry={ry + 22 * t} fill="none" stroke={K.gold2} strokeWidth={4} opacity={1 - t} />
          <ellipse cx={x} cy={y} rx={rx} ry={ry} fill="rgba(242,217,160,.55)" stroke={K.gold2} strokeWidth={3} />
        </g>
      ))}
    </g>
  );
};
const SWudu: React.FC<P> = (p) => {
  const f = useCurrentFrame();
  const steps: any[] = p.s.steps || [];
  let k = 0; steps.forEach((_, i) => { if (f >= at(p, Math.min(i, p.s.seq.length - 1), 0) - 4) k = i; });
  const st0 = at(p, Math.min(k, p.s.seq.length - 1), 0) - 4; const s = steps[k] || {};
  return (
    <AbsoluteFill>
      <Background />
      <div style={{ position: "absolute", left: 120, top: 120 }}><Kicker t={p.s.kicker || "অজু"} /><Head t={p.s.head} size={50} style={{ marginTop: 6 }} /></div>
      <div style={{ position: "absolute", left: 170, top: 290, width: 640, height: 680 }}>
        <Arch w={560} h={660} x={40} y={0} draw={interpolate(f, [0, 30], [0, 1], { ...clamp, easing: ease })} fill="rgba(4,27,24,.55)" />
        <svg width={640} height={680} viewBox="-320 -430 640 680" style={{ position: "absolute", left: 0, top: 0 }}>
          <Body part={s.part} glow={interpolate(f, [st0 + 8, st0 + 22], [0, 1], clamp)} />
        </svg>
      </div>
      <div style={{ position: "absolute", right: 120, top: 290, width: 800 }}>
        <div style={{ display: "flex", gap: 10, marginBottom: 18, flexWrap: "wrap" }}>
          {steps.map((x, i) => <div key={i} style={{ padding: "4px 14px", borderRadius: 16, fontFamily: BN, fontSize: 22, background: i === k ? K.gold : "rgba(4,27,24,.6)", color: i === k ? K.night : K.dim, border: `1px solid ${x.fard ? K.gold2 : K.gold + "55"}`, fontWeight: i === k ? 700 : 400 }}>{bn(i + 1)}. {x.short || x.name}</div>)}
        </div>
        <Card key={k} style={{ padding: "26px 34px 30px", opacity: interpolate(f, [st0, st0 + 12], [0, 1], clamp) }}>
          <div style={{ display: "flex", alignItems: "center", gap: 16, flexWrap: "wrap" }}>
            <div style={{ fontFamily: BN, fontSize: 44, fontWeight: 800, color: K.em }}>{s.name}</div>
            {s.tag && <div style={{ padding: "3px 16px", borderRadius: 16, background: s.fard ? K.em : "rgba(11,59,50,.12)", color: s.fard ? K.gold2 : K.em2, fontFamily: BN, fontSize: 24, fontWeight: 700 }}>{s.tag}</div>}
          </div>
          {s.n && <div style={{ display: "inline-block", marginTop: 12, padding: "4px 18px", borderRadius: 18, background: K.em, color: K.gold2, fontFamily: BN, fontSize: 26, fontWeight: 700 }}>{s.n}</div>}
          {s.note && <div style={{ fontFamily: BN, fontSize: 30, color: K.em2, marginTop: 12, lineHeight: 1.45 }}><Rich t={s.note} hi="#8A5A12" /></div>}
        </Card>
      </div>
    </AbsoluteFill>
  );
};
// a table: cols = header cells, rows = arrays of cells (rich text); row k appears with narration segment k+1
const STable: React.FC<P> = (p) => {
  const f = useCurrentFrame();
  const cols: string[] = p.s.cols || []; const rows: string[][] = p.s.rows || [];
  const k = rows.reduce((n, _, i) => (f >= at(p, Math.min(i + 1, p.s.seq.length - 1), 0) - 6 ? i : n), -1);
  const big = rows.length <= 5;
  return (
    <AbsoluteFill>
      <Background />
      <div style={{ position: "absolute", left: 150, right: 150, top: 130 }}>
        <Kicker t={p.s.kicker || "এক নজরে"} /><Head t={p.s.head} size={52} style={{ marginTop: 8 }} />
        <Fade at={12}>
          <div style={{ marginTop: 30, borderRadius: 22, overflow: "hidden", border: `2px solid ${K.gold}88` }}>
            <div style={{ display: "grid", gridTemplateColumns: `repeat(${cols.length}, 1fr)`, background: K.gold }}>
              {cols.map((c, i) => <div key={i} style={{ padding: "12px 20px", fontFamily: BN, fontSize: 30, fontWeight: 800, color: K.night }}>{c}</div>)}
            </div>
            {rows.map((r, i) => (
              <div key={i} style={{ display: "grid", gridTemplateColumns: `repeat(${cols.length}, 1fr)`, background: i === k ? "rgba(247,240,222,.95)" : i % 2 ? "rgba(4,27,24,.82)" : "rgba(11,59,50,.82)", opacity: f >= at(p, Math.min(i + 1, p.s.seq.length - 1), 0) - 6 ? 1 : 0.18 }}>
                {r.map((c, j) => <div key={j} style={{ padding: big ? "16px 20px" : "10px 20px", fontFamily: BN, fontSize: big ? 32 : 28, fontWeight: j ? 500 : 700, color: i === k ? K.em : K.parch, lineHeight: 1.3 }}><Rich t={c} hi={i === k ? "#8A5A12" : undefined} /></div>)}
              </div>
            ))}
          </div>
        </Fade>
        {p.s.note && <Fade at={at(p, p.s.seq.length - 1, 0)}><div style={{ fontFamily: BN, fontSize: 30, color: K.gold2, marginTop: 24, textAlign: "center", lineHeight: 1.45 }}><Rich t={p.s.note} /></div></Fade>}
      </div>
    </AbsoluteFill>
  );
};
// proven vs. legend (or right vs. common mistake): two columns
const SVs: React.FC<P> = (p) => {
  const L = p.s.left || { title: "", items: [] }, R = p.s.right || { title: "", items: [] };
  // neutral: two equally valid ways (men/women, two madhabs) — same colour, no ✓/≈ (never suggest one side is "less right")
  const neutral = !!p.s.neutral;
  const col = (side: any, good: boolean, base: number) => (
    <div style={{ flex: 1, borderRadius: 24, background: "rgba(4,27,24,.78)", border: `2px solid ${neutral ? K.gold : good ? K.jade : K.gold}`, padding: "18px 26px 24px" }}>
      <div style={{ fontFamily: BN, fontSize: 36, fontWeight: 800, color: neutral ? K.gold2 : good ? K.mint : K.gold2, marginBottom: 12 }}>{neutral ? "" : good ? "✓ " : "≈ "}{side.title}</div>
      {(side.items || []).map((t: string, i: number) => (
        <Fade key={i} at={at(p, Math.min(base + i, p.s.seq.length - 1), 0) - 6} y={10}>
          <div style={{ fontFamily: BN, fontSize: 30, color: K.parch, lineHeight: 1.4, padding: "8px 0", borderTop: i ? `1px solid ${K.line}` : "none" }}><Rich t={t} /></div>
        </Fade>
      ))}
    </div>
  );
  const nl = (L.items || []).length;
  return (
    <AbsoluteFill>
      <Background />
      <div style={{ position: "absolute", left: 140, right: 140, top: 130 }}>
        <Kicker t={p.s.kicker || "যাচাই করে জানি"} /><Head t={p.s.head} size={52} style={{ marginTop: 8 }} />
        <div style={{ display: "flex", gap: 34, marginTop: 30 }}>{col(L, true, 1)}{col(R, false, 1 + nl)}</div>
        {p.s.note && <Fade at={at(p, p.s.seq.length - 1, 0)}><div style={{ fontFamily: BN, fontSize: 30, color: K.gold2, marginTop: 24, textAlign: "center" }}><Rich t={p.s.note} /></div></Fade>}
      </div>
    </AbsoluteFill>
  );
};

// the I'm Muslim app (our own app) — shown on outros
const AppCard: React.FC<{ spec: Spec; at: number }> = ({ spec, at: a }) => {
  const app = (spec as any).app; if (!app) return null;
  return (
    <div style={{ position: "absolute", left: 46, bottom: 150, width: 330 }}>
      <Fade at={a} y={20}>
        <div style={{ display: "flex", flexDirection: "column", gap: 10, alignItems: "center", textAlign: "center", padding: "24px 22px", borderRadius: 26, background: "rgba(4,27,24,.94)", border: `2px solid ${K.gold}`, boxShadow: "0 18px 50px rgba(0,0,0,.35)" }}>
          <Img src={staticFile("islamic/_brand/immuslim-icon.png")} style={{ width: 110, height: 110, borderRadius: 26 }} />
          <div style={{ fontFamily: BN, fontSize: 34, fontWeight: 800, color: K.parch }}>{app.name || "আই'ম মুসলিম"}</div>
          <div style={{ fontFamily: BN, fontSize: 24, color: K.gold2, lineHeight: 1.4 }}>{app.sub || "নামাজের সময় · কোরআন · কিবলা · দোয়া"}</div>
          {app.note && <div style={{ fontFamily: BN, fontSize: 22, color: K.mint, lineHeight: 1.4 }}>{app.note}</div>}
        </div>
      </Fade>
    </div>
  );
};

// drill: Qaida-style practice grid. items [{ar, bn?, tr?, src, f, say?}] — every sound is a recorded qari clip of a real Quran word.
const SDrill: React.FC<P> = (p) => {
  const f = useCurrentFrame();
  const items: any[] = p.s.items || []; const ds = drillStarts(p.s, p.vo);
  const n = items.length, cols0 = p.s.cols || (n <= 3 ? n : n <= 6 ? 3 : n <= 8 ? 4 : 5);
  const cols = cols0 === 1 && n > 4 ? 2 : cols0;   // a list of 5+ ayah lines ran off the screen into the listen pill (qr-37)
  const rows = Math.ceil(n / Math.max(1, cols)), room = (p.s.head ? 560 : 620) / Math.max(1, rows);
  const sz = Math.min(p.s.size || (n <= 3 ? 110 : n <= 6 ? 92 : n <= 10 ? 76 : 62), Math.max(30, (room - 24 - 22) / 1.85));
  let cur = -1, phase = 0, left = 0;
  items.forEach((it, i) => { const a = ds[i] + DGAP, b = a + (it.f || 45), c = b + dSay(p.s, it); if (f >= ds[i] && f < c) { cur = i; phase = f < b ? 0 : 1; left = Math.ceil((c - f) / 30); } });
  const done = n && f >= ds[n - 1] + DGAP + (items[n - 1].f || 45) + dSay(p.s, items[n - 1]);
  return (
    <AbsoluteFill>
      <Background />
      <div style={{ position: "absolute", left: 130, right: 130, top: 118 }}><Kicker t={p.s.kicker || "অনুশীলন — শুনুন, তারপর আপনি বলুন"} /><Head t={p.s.head} size={48} style={{ marginTop: 6 }} /></div>
      <div style={{ position: "absolute", left: 150, right: 150, top: p.s.head ? 300 : 240, display: "grid", gridTemplateColumns: `repeat(${cols}, 1fr)`, gap: 24, direction: "rtl" }}>
        {items.map((it, i) => {
          const on = i === cur, past = cur > i || done;
          return (
            <Fade key={i} at={14 + i * 4} y={12}>
              <div style={{ direction: "ltr", textAlign: "center", borderRadius: 22, padding: "4px 10px 14px", transform: `scale(${on ? 1.06 : 1})`,
                background: on ? (phase === 0 ? K.parch : "rgba(217,180,106,.95)") : "rgba(4,27,24,.78)", border: `2px solid ${on ? K.gold2 : past ? K.mint + "88" : K.gold + "55"}`,
                boxShadow: on ? "0 0 44px rgba(242,217,160,.45)" : "none" }}>
                <Arabic parts={it.ar} size={sz} color={on ? K.em : K.gold2} style={{ lineHeight: 1.85 }} />
                {it.tr && <div style={{ fontFamily: BN, fontSize: 30, fontWeight: 700, color: on ? K.ink : K.parch }}>{it.tr}</div>}
                {it.bn && <div style={{ fontFamily: BN, fontSize: 22, color: on ? K.ink : K.dim, marginTop: 2 }}>{it.bn}</div>}
              </div>
            </Fade>
          );
        })}
      </div>
      {cur >= 0 && (
        <div style={{ position: "absolute", left: 0, right: 0, bottom: 128, display: "flex", justifyContent: "center" }}>
          <div style={{ display: "flex", alignItems: "center", gap: 20, padding: "12px 32px", borderRadius: 60, background: phase ? "rgba(217,180,106,.95)" : "rgba(4,27,24,.88)", border: `2px solid ${K.gold}` }}>
            {phase === 0 ? <svg width={70} height={36}>{Array.from({ length: 9 }, (_, i) => { const h = 6 + 26 * Math.abs(Math.sin((f + i * 7) / 5)); return <rect key={i} x={i * 8} y={18 - h / 2} width={4} height={h} rx={2} fill={K.gold2} />; })}</svg>
              : <div style={{ width: 46, height: 46, borderRadius: 23, background: K.night, color: K.gold2, fontFamily: BN, fontSize: 30, fontWeight: 800, display: "flex", alignItems: "center", justifyContent: "center" }}>{bn(left)}</div>}
            <div style={{ fontFamily: BN, fontSize: 32, fontWeight: 700, color: phase ? K.night : K.parch }}>{phase === 0 ? `শুনুন — ${bn(cur + 1)} / ${bn(n)}` : "এবার আপনি বলুন"}</div>
          </div>
        </div>
      )}
      {done ? <Fade at={0}><div style={{ position: "absolute", left: 0, right: 0, bottom: 140, textAlign: "center", fontFamily: BN, fontSize: 34, fontWeight: 700, color: K.gold2 }}>{p.s.end || "মাশাআল্লাহ! আরেকবার নিজে নিজে পড়ে দেখুন।"}</div></Fade> : null}
    </AbsoluteFill>
  );
};

// film: short establishing shots (Grok-made, checked by eye: no faces, no text, no Kaaba/shrines). items [{src, label?}] share `hold`.
const SFilm: React.FC<P> = (p) => {
  const f = useCurrentFrame();
  const items: { src: string; label?: string }[] = p.s.items || [];
  const total = (p.s.hold || 120) + p.vo, each = Math.max(30, Math.floor(total / Math.max(1, items.length)));
  return (
    <AbsoluteFill style={{ background: K.night }}>
      {items.map((it, i) => {
        const a = i * each, o = interpolate(f, [a, a + 14, a + each - 6, a + each + 8], [0, 1, 1, i === items.length - 1 ? 1 : 0], clamp);
        if (f < a - 2 || f > a + each + 10) return null;
        const k = interpolate(f, [a, a + each], [1.0, 1.07], clamp);
        const src = staticFile(`islamic/_film/${it.src}`);
        return (
          <AbsoluteFill key={i} style={{ opacity: o }}>
            {/\.mp4$/.test(it.src)
              ? <Sequence from={a} layout="none"><OffthreadVideo src={src} muted playbackRate={0.8} style={{ width: "100%", height: "100%", objectFit: "cover", transform: `scale(${k})` }} /></Sequence>
              : <Img src={src} style={{ width: "100%", height: "100%", objectFit: "cover", transform: `scale(${k})` }} />}
            <AbsoluteFill style={{ background: "linear-gradient(180deg, rgba(4,27,24,.35) 0%, transparent 30%, transparent 62%, rgba(4,27,24,.85) 100%)" }} />
            {it.label && <div style={{ position: "absolute", left: 0, right: 0, bottom: 150, textAlign: "center", fontFamily: SERIF, fontSize: 72, color: K.parch, textShadow: "0 4px 30px rgba(0,0,0,.7)", opacity: interpolate(f, [a + 8, a + 22], [0, 1], clamp) }}>{it.label}</div>}
          </AbsoluteFill>
        );
      })}
      {p.s.head && <div style={{ position: "absolute", left: 0, right: 0, top: 140, textAlign: "center", fontFamily: SERIF, fontSize: 60, color: K.parch, textShadow: "0 4px 30px rgba(0,0,0,.7)" }}>{p.s.head}</div>}
      {(() => { const cur = items[Math.min(items.length - 1, Math.floor(f / each))]; const cr = cur && (CREDITS as any)[cur.src];
        return <div style={{ position: "absolute", right: 48, bottom: 104, maxWidth: 900, textAlign: "right", fontFamily: BN, fontSize: cr ? 19 : 22, color: "rgba(246,236,210,.8)", textShadow: "0 2px 10px rgba(0,0,0,.8)" }}>{cr ? `ছবি: ${cr.author} · ${cr.license} · Wikimedia Commons` : "প্রতীকী দৃশ্য"}</div>; })()}
    </AbsoluteFill>
  );
};

const MAP: Record<string, React.FC<any>> = { film: SFilm, geo: SGeo, drill: SDrill, title: STitle, hadith: SHadith, trap: STrap, zones: SZones, letter: SLetter, pair: SPair, ayah: SAyah, recap: SRecap, quizQ: SQuiz, quizA: (q: P) => <SQuiz {...q} answer />, outro: SOutro, salah: SSalah, strip: SStrip, map: SMap, timeline: STimeline, place: SPlace, wbw: SWbw, harakat: SHarakat, wudu: SWudu, table: STable, vs: SVs };

/* ---------- chrome, subtitles, audio ---------- */
const Chrome: React.FC<{ spec: Spec; total: number; credit?: string }> = ({ spec, total, credit }) => {
  const f = useCurrentFrame();
  return (
    <>
      <div style={{ position: "absolute", left: 0, top: 0, height: 5, width: `${(f / total) * 100}%`, background: `linear-gradient(90deg, ${K.goldD}, ${K.gold2})` }} />
      <div style={{ position: "absolute", left: 56, top: 36, display: "flex", alignItems: "center", gap: 16, background: "rgba(4,27,24,.7)", padding: "9px 22px", borderRadius: 40, border: `1px solid ${K.line}` }}>
        <Img src={staticFile("islamic/_brand/aiu-logo-light.svg")} style={{ height: 28 }} />
        <div style={{ width: 2, height: 24, background: K.line }} />
        <div style={{ fontFamily: BN, fontSize: 24, color: K.parch, fontWeight: 700 }}>{spec.course}</div>
        <div style={{ fontFamily: BN, fontSize: 22, color: K.dim }}>· {spec.lessonNo}</div>
      </div>
      <div style={{ position: "absolute", right: 56, top: 38, display: "flex", flexDirection: "column", alignItems: "flex-end", gap: 8 }}>
        <span style={{ fontFamily: BN, fontSize: 20, color: K.dim, background: "rgba(4,27,24,.7)", padding: "4px 14px", borderRadius: 14 }}>বাংলা ব্যাখ্যা: এআই কণ্ঠ · আরবি তিলাওয়াত: কারীর রেকর্ডিং</span>
        {credit && <span style={{ fontFamily: BN, fontSize: 20, color: K.mint, background: "rgba(4,27,24,.8)", padding: "4px 14px", borderRadius: 14, border: `1px solid ${K.jade}66` }}>তিলাওয়াত: {credit}</span>}
      </div>
    </>
  );
};
type Chunk = { s: string; from: number; to: number };
const subChunks = (spec: Spec, starts: number[]): Chunk[] => spec.scenes.flatMap((s, i) => {
  const ss = segStarts(s);
  return s.seq.flatMap((g, k) => {
    if (!g.c) return [];
    const parts = g.c.split(/(?<=[।?!,—])\s+/).reduce<string[]>((a, x) => { if (a.length && (a[a.length - 1].length < 26 || x.length < 10)) a[a.length - 1] += " " + x; else a.push(x); return a; }, []);
    const total = parts.reduce((n, x) => n + x.length, 0); let acc = 0; const b = starts[i] + LEAD + ss[k]; const F = segF(g);
    return parts.map((x) => { const from = b + (F * acc) / total; acc += x.length; return { s: x, from, to: b + (F * acc) / total }; });
  });
});
const SceneFade: React.FC<{ len: number; children: React.ReactNode }> = ({ len, children }) => {
  const f = useCurrentFrame();
  const o = Math.min(interpolate(f, [0, 16], [0, 1], clamp), interpolate(f, [len - 16, len], [1, 0], clamp));
  return <AbsoluteFill style={{ opacity: o }}>{children}</AbsoluteFill>;
};

export const IslamicVideo: React.FC<{ spec: Spec }> = ({ spec }) => {
  const f = useCurrentFrame();
  const lens = spec.scenes.map(sceneLen);
  const starts = lens.reduce<number[]>((a, _, i) => [...a, i ? a[i - 1] + lens[i - 1] : 20], []);
  const chunks = subChunks(spec, starts);
  const cur = chunks.find((x) => f >= x.from && f < x.to + 4);
  const total = islamLen(spec);
  const si = starts.reduce((n, s, i) => (f >= s ? i : n), 0);
  return (
    <AbsoluteFill style={{ background: K.night, ["--ar" as any]: spec.script === "indopak" ? "IndoPak" : "AmiriQ" }}>
      {spec.scenes.map((s, i) => {
        const S = MAP[s.type]; const len = lens[i]; const st = segStarts(s); const vo = voLen(s);
        const qa = LEAD + vo + QGAP;
        return (
          <Sequence key={i} from={starts[i]} durationInFrames={len}>
            <SceneFade len={len}><S s={s} spec={spec} vo={vo} st={st} /></SceneFade>
            {s.seq.map((g, k) => g.src ? <Sequence key={k} from={LEAD + st[k]}><Audio src={staticFile(`islamic/${spec.id}/vo/${g.src}`)} /></Sequence> : null)}
            {s.qari && <Sequence from={qa}><Audio src={staticFile(`islamic/_qari/${s.qari.src}`)} /></Sequence>}
            {drillItems(s).map((it, k) => it.src ? <Sequence key={"d" + k} from={drillStarts(s, vo)[k] + DGAP}><Audio src={staticFile(`islamic/_qari/${it.src}`)} /></Sequence> : null)}
            {s.qari?.repeat && <Sequence from={qa + qF(s.qari) + SAY}><Audio src={staticFile(`islamic/_qari/${s.qari.src}`)} /></Sequence>}
          </Sequence>
        );
      })}
      <Chrome spec={spec} total={total} credit={spec.scenes[si]?.qari?.credit} />
      {cur && <div style={{ position: "absolute", left: 0, right: 0, bottom: 40, display: "flex", justifyContent: "center", opacity: interpolate(f, [cur.from, cur.from + 5, cur.to, cur.to + 4], [0, 1, 1, 0], clamp) }}><div style={{ maxWidth: 1500, padding: "8px 26px 12px", borderRadius: 14, background: "rgba(4,27,24,.88)", border: `1px solid ${K.line}`, fontFamily: BN, fontSize: 34, fontWeight: 500, color: K.parch, textAlign: "center", lineHeight: 1.35 }}>{cur.s.replace(/[।,]$/, "")}</div></div>}
    </AbsoluteFill>
  );
};
