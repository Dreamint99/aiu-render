// AI University — Islamic course lesson engine ("আরবি শিখুন, কোরআন পড়ুন, ইসলামকে জানুন"), v1 sample (2026-12-09).
// Own look, not a copy of another engine: deep night-emerald, hand-drawn gold 8-point-star (khatam) lattice, a mihrab arch that
// frames every main element, parchment cards, Arabic in Amiri Quran (OFL) with colour-coded target letters / harakat.
// RULES baked in: NO music (silence + voice only), the Bangla narrator (male) never recites Arabic — every Quran word/ayah you hear
// is a recorded qari clip (scene.qari), shown with a credit line; no people, no faces; every hadith shows its source + grade.
// Scene speech = seq of {c}; scripts/islamic_make.py voices them and writes f + src; qari clips get f from ffprobe.
// Scenes: title · hadith · trap · zones · letter · pair · ayah · recap · quizQ · quizA · outro
import React from "react";
import { AbsoluteFill, Audio, Img, Sequence, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig, Easing, delayRender, continueRender } from "remotion";

export const K = {
  night: "#041B18", deep: "#06261F", em: "#0B3B32", em2: "#12584A", jade: "#2FA085", mint: "#9FE3CF",
  gold: "#D9B46A", gold2: "#F2D9A0", goldD: "#9C7A35", parch: "#F7F0DE", parch2: "#EFE3C4", ink: "#1E2A24", dim: "rgba(247,240,222,.68)",
  rose: "#E08A7A", sky: "#7CC6E8", violet: "#B79CF0", red: "#E5675A", line: "rgba(217,180,106,.35)",
};
const BN = "Anek", SERIF = "Tiro", AR = "AmiriQ";
if (typeof document !== "undefined") {
  for (const [n, u, w] of [["Anek", "fonts/AnekBangla.ttf", "100 900"], ["Tiro", "fonts/TiroBangla-Regular.ttf", "400"], ["AmiriQ", "fonts/AmiriQuran.ttf", "400"]]) {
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
export type Spec = { id: string; course: string; module: string; lessonNo: string; title: string; next: string; scenes: Scene[] };

/* ---------- timing ---------- */
const LEAD = 16, TAIL = 22, GAP = 10, QGAP = 14, SAY = 96;   // SAY = pause for the learner to repeat (3.2 s)
const segF = (g: Seg) => g.f || Math.max(45, Math.round((g.c || "").length * 2.1));
const voLen = (s: Scene) => s.seq.reduce((n, g, i) => n + segF(g) + (i ? GAP : 0), 0);
const segStarts = (s: Scene) => s.seq.reduce<number[]>((a, g, i) => [...a, i ? a[i - 1] + segF(s.seq[i - 1]) + GAP : 0], []);
const qF = (q?: Qari) => (q ? q.f || 45 : 0);
// qari block after the narration: [listen] → (repeat: [your turn pause] → [listen again])
const qBlock = (s: Scene) => (s.qari ? QGAP + qF(s.qari) + (s.qari.repeat ? SAY + qF(s.qari) + 10 : 0) : 0);
const sceneLen = (s: Scene) => LEAD + voLen(s) + qBlock(s) + (s.hold || 0) + TAIL;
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
const Rich: React.FC<{ t: string; style?: React.CSSProperties }> = ({ t, style }) => (
  <span style={style}>{String(t || "").split(/(\[[a-z]:[^\]]+\])/).filter(Boolean).map((x, i) => {
    const m = x.match(/^\[([a-z]):([^\]]+)\]$/);
    return m ? <span key={i} style={{ color: COL[m[1]] || K.gold2, fontWeight: 700 }}>{m[2]}</span> : <span key={i}>{x}</span>;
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
  const ps: ArPart[] = typeof parts === "string" ? [{ t: parts }] : parts;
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
    <div style={{ position: "absolute", left: 220, right: 220, top: 170, display: "flex", flexDirection: "column", alignItems: "center", gap: 26 }}>
      <Kicker t={p.s.kicker || "হাদিস"} />
      <Fade at={14} y={30} style={{ width: "100%" }}>
        <Card style={{ padding: "40px 64px 36px", textAlign: "center" }}>
          <Arabic parts={p.s.ar} size={58} color={K.ink} style={{ whiteSpace: "normal" }} />
          <div style={{ height: 2, background: `linear-gradient(90deg, transparent, ${K.goldD}, transparent)`, margin: "18px 0 22px" }} />
          <div style={{ fontFamily: SERIF, fontSize: 44, lineHeight: 1.5, color: K.ink }}>“{p.s.bn}”</div>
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
  return (
    <AbsoluteFill>
      <Background tone="dawn" />
      <Arch w={1500} h={720} x={210} y={170} draw={interpolate(f, [0, 36], [0, 1], { ...clamp, easing: ease })}>
        <div style={{ marginTop: 150 }}><Kicker t={p.s.kicker || "কোরআন থেকে"} /></div>
        <Fade at={12}><Arabic parts={parts} size={100} glow={f >= qa ? 1 : 0.4} style={{ marginTop: 6, lineHeight: 2 }} /></Fade>
        <Fade at={22}><div style={{ fontFamily: SERIF, fontSize: 40, color: K.parch, textAlign: "center", marginTop: 6 }}>“{p.s.bn}”</div></Fade>
        <Fade at={28}><div style={{ fontFamily: BN, fontSize: 26, color: K.gold, marginTop: 10 }}>{p.s.ref}</div></Fade>
        {p.s.legend && <Fade at={at(p, Math.min(1, p.s.seq.length - 1), 0)}><div style={{ fontFamily: BN, fontSize: 30, color: K.dim, marginTop: 16 }}><Rich t={p.s.legend} /></div></Fade>}
      </Arch>
      <Listen p={p} />
    </AbsoluteFill>
  );
};

const SRecap: React.FC<P> = (p) => {
  const items: { ar: string; name: string; where: string }[] = p.s.items || [];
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
                  <Glyph t={o} size={150} color={good ? K.em : K.parch} />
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
        <Fade at={10}><Arabic parts={p.s.ar} size={96} color={K.gold2} glow={1} /></Fade>
        <Fade at={20}><div style={{ fontFamily: SERIF, fontSize: 40, color: K.parch, marginTop: 4 }}>“{p.s.bn}”</div></Fade>
        <Fade at={26}><div style={{ fontFamily: BN, fontSize: 24, color: K.gold }}>{p.s.ref}</div></Fade>
        <Fade at={at(p, Math.min(1, p.s.seq.length - 1), 0)}>
          <div style={{ marginTop: 40, padding: "16px 36px", borderRadius: 40, border: `2px solid ${K.gold}`, fontFamily: BN, fontSize: 32, color: K.parch, textAlign: "center" }}>
            পরের পাঠ: <span style={{ color: K.gold2, fontWeight: 700 }}>{p.spec.next}</span>
          </div>
        </Fade>
        <Fade at={at(p, Math.min(1, p.s.seq.length - 1), 0) + 20}><Img src={staticFile("islamic/_brand/aiu-logo-light.svg")} style={{ height: 46, marginTop: 34 }} /></Fade>
      </Arch>
    </AbsoluteFill>
  );
};

const MAP: Record<string, React.FC<any>> = { title: STitle, hadith: SHadith, trap: STrap, zones: SZones, letter: SLetter, pair: SPair, ayah: SAyah, recap: SRecap, quizQ: SQuiz, quizA: (q: P) => <SQuiz {...q} answer />, outro: SOutro };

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
    <AbsoluteFill style={{ background: K.night }}>
      {spec.scenes.map((s, i) => {
        const S = MAP[s.type]; const len = lens[i]; const st = segStarts(s); const vo = voLen(s);
        const qa = LEAD + vo + QGAP;
        return (
          <Sequence key={i} from={starts[i]} durationInFrames={len}>
            <SceneFade len={len}><S s={s} spec={spec} vo={vo} st={st} /></SceneFade>
            {s.seq.map((g, k) => g.src ? <Sequence key={k} from={LEAD + st[k]}><Audio src={staticFile(`islamic/${spec.id}/vo/${g.src}`)} /></Sequence> : null)}
            {s.qari && <Sequence from={qa}><Audio src={staticFile(`islamic/_qari/${s.qari.src}`)} /></Sequence>}
            {s.qari?.repeat && <Sequence from={qa + qF(s.qari) + SAY}><Audio src={staticFile(`islamic/_qari/${s.qari.src}`)} /></Sequence>}
          </Sequence>
        );
      })}
      <Chrome spec={spec} total={total} credit={spec.scenes[si]?.qari?.credit} />
      {cur && <div style={{ position: "absolute", left: 0, right: 0, bottom: 40, display: "flex", justifyContent: "center", opacity: interpolate(f, [cur.from, cur.from + 5, cur.to, cur.to + 4], [0, 1, 1, 0], clamp) }}><div style={{ maxWidth: 1500, padding: "8px 26px 12px", borderRadius: 14, background: "rgba(4,27,24,.88)", border: `1px solid ${K.line}`, fontFamily: BN, fontSize: 34, fontWeight: 500, color: K.parch, textAlign: "center", lineHeight: 1.35 }}>{cur.s.replace(/[।,]$/, "")}</div></div>}
    </AbsoluteFill>
  );
};
