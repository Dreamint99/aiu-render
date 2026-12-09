// AI University — "মা ও শিশু" pregnancy course lesson engine (2026-12-09, sample). Soft warm medical-illustration look:
// cream + peach + rose + calm teal, translucent stylised belly/womb with an illustrated fetus (always abstract, never a body),
// every scene carries its source ("সূত্র: …") top-right, danger scenes always end with "এখনই হাসপাতালে যান" + 999 / 16263.
// One narrator (Madhusmita, ElevenLabs). Scene speech = seq of {c: text}; scripts/pregnancy_make.py voices them and writes f + src.
// Scenes: title · counsel · timeline · positions · bellymap · steps · kicks · myth · danger · quizQ · quizA · recap · outro
// Optional per scene: clip ("03-kick-feel" → pregnancy/_clips/03-kick-feel-h.mp4 when listed in spec.clips) as a veiled background.
import React from "react";
import { AbsoluteFill, Audio, Img, Loop, OffthreadVideo, Sequence, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig, Easing, delayRender, continueRender } from "remotion";

export const K = {
  cream: "#FFF7F0", paper: "#FFFDFA", ink: "#3B2540", dim: "rgba(59,37,64,.66)", faint: "rgba(59,37,64,.12)", line: "rgba(59,37,64,.14)",
  peach: "#F2A384", peachL: "#FCE3D8", rose: "#E07A8A", roseL: "#F9DCE1", rose2: "#C2546A", teal: "#2F8F8C", tealL: "#D5EFEC",
  gold: "#D9A441", goldL: "#F7E7C2", plum: "#5A2D5C", red: "#D23F3F", redL: "#FBDADA", green: "#3C9265", greenL: "#D9EEE0",
  skin: "#F4B9A2", skin2: "#E48F7A", womb: "#FBD1C7",
};
const BN = "Anek", SERIF = "Tiro";
if (typeof document !== "undefined") {
  for (const [n, u, w] of [["Anek", "fonts/AnekBangla.ttf", "100 900"], ["Tiro", "fonts/TiroBangla-Regular.ttf", "400"]]) {
    const h = delayRender(`font ${n}`);
    const ff = new FontFace(n, `url(${staticFile(u)})`, { weight: w });
    ff.load().then(() => { document.fonts.add(ff); continueRender(h); }).catch(() => continueRender(h));
  }
}
const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const ease = Easing.bezier(0.16, 1, 0.3, 1);
const bn = (n: number | string) => String(n).replace(/\d/g, (d) => "০১২৩৪৫৬৭৮৯"[+d]);
const pop = (f: number, fps: number, d: number) => spring({ frame: f - d, fps, config: { damping: 14, mass: 0.6 } });

export type Seg = { c: string; f?: number; src?: string };
export type Scene = { type: string; seq: Seg[]; hold?: number; src?: string; clip?: string; [k: string]: any };
export type Spec = { id: string; course: string; module: string; lessonNo: string; title: string; next: string; clips?: string[]; scenes: Scene[] };
const LEAD = 14, TAIL = 18, GAP = 9;
const segF = (g: Seg) => g.f || Math.max(45, Math.round((g.c || "").length * 2.1));
const voLen = (s: Scene) => s.seq.reduce((n, g, i) => n + segF(g) + (i ? GAP : 0), 0);
const segStarts = (s: Scene) => s.seq.reduce<number[]>((a, g, i) => [...a, i ? a[i - 1] + segF(s.seq[i - 1]) + GAP : 0], []);
const sceneLen = (s: Scene) => LEAD + voLen(s) + (s.hold || 0) + TAIL;
export const pregLen = (spec: Spec) => spec.scenes.reduce((n, s) => n + sceneLen(s), 0) + 36;
type P = { s: Scene; spec: Spec; vo: number; st: number[] };
const v = (p: P, x: number) => LEAD + p.vo * x;
const at = (p: P, k: number, x = 0) => LEAD + (p.st[Math.min(k, p.st.length - 1)] || 0) + segF(p.s.seq[Math.min(k, p.s.seq.length - 1)]) * x;
const segNow = (p: P, f: number) => { let k = 0; p.st.forEach((s, i) => { if (f >= LEAD + s - 4) k = i; }); return k; };
const COL: Record<string, string> = { r: K.rose2, t: K.teal, p: K.plum, g: K.gold, d: K.red, k: K.green, i: K.ink, o: K.peach };

/* ---------- primitives ---------- */
const Fade: React.FC<{ at: number; children: React.ReactNode; style?: React.CSSProperties; y?: number }> = ({ at: a, children, style, y = 18 }) => {
  const f = useCurrentFrame(); const o = interpolate(f, [a, a + 14], [0, 1], { ...clamp, easing: ease });
  return <div style={{ opacity: o, transform: `translateY(${(1 - o) * y}px)`, ...style }}>{children}</div>;
};
const Pop: React.FC<{ at: number; children: React.ReactNode; style?: React.CSSProperties }> = ({ at: a, children, style }) => {
  const f = useCurrentFrame(); const { fps } = useVideoConfig(); const k = pop(f, fps, a);
  return <div style={{ opacity: Math.min(1, k * 1.4), transform: `scale(${0.7 + 0.3 * k})`, ...style }}>{children}</div>;
};
const Rich: React.FC<{ t: string; style?: React.CSSProperties }> = ({ t, style }) => (
  <span style={style}>{String(t).split(/(\[[a-z]:[^\]]+\])/).filter(Boolean).map((x, i) => {
    const m = x.match(/^\[([a-z]):([^\]]+)\]$/);
    return m ? <span key={i} style={{ color: COL[m[1]] || K.ink, fontWeight: 700 }}>{m[2]}</span> : <span key={i}>{x}</span>;
  })}</span>
);
const Head: React.FC<{ t: string; at?: number; kicker?: string; size?: number }> = ({ t, at: a = 2, kicker, size = 58 }) => (
  <Fade at={a} style={{ marginBottom: 28 }}>
    {kicker && <div style={{ fontFamily: BN, fontSize: 28, color: K.teal, fontWeight: 600, marginBottom: 6 }}>{kicker}</div>}
    <div style={{ fontFamily: BN, fontSize: size, fontWeight: 700, color: K.ink, lineHeight: 1.25 }}><Rich t={t} /></div>
  </Fade>
);
const Box: React.FC<{ children: React.ReactNode; style?: React.CSSProperties }> = ({ children, style }) => (
  <div style={{ position: "absolute", left: 130, right: 130, top: 150, bottom: 160, display: "flex", flexDirection: "column", ...style }}>{children}</div>
);
const Card: React.FC<{ children: React.ReactNode; style?: React.CSSProperties; tint?: string }> = ({ children, style, tint = K.rose }) => (
  <div style={{ background: K.paper, border: `1.5px solid ${tint}40`, borderRadius: 28, boxShadow: `0 24px 60px rgba(90,45,92,.12), 0 2px 0 ${tint}30`, ...style }}>{children}</div>
);
const Heart: React.FC<{ c?: string; s?: number }> = ({ c = K.rose, s = 40 }) => (
  <svg width={s} height={s} viewBox="0 0 40 40" style={{ flex: "none" }}><path d="M20 35 C6 25 2 17 6 11 C10 5 18 6 20 13 C22 6 30 5 34 11 C38 17 34 25 20 35 Z" fill={c} /></svg>
);

/* ---------- background ---------- */
const BUB = Array.from({ length: 18 }, (_, i) => { const a = Math.sin(i * 12.9898) * 43758.5453; const b = Math.sin(i * 78.233) * 12543.1; return { x: (a - Math.floor(a)) * 1920, y: (b - Math.floor(b)) * 1080, r: 8 + (i % 5) * 6, s: 0.25 + (i % 3) * 0.2 }; });
const Background: React.FC<{ spec: Spec; clip?: string; veil?: number; tone?: "warm" | "alert" }> = ({ spec, clip, veil = 0.78, tone = "warm" }) => {
  const f = useCurrentFrame();
  const has = clip && (spec.clips || []).includes(clip);
  const g1 = tone === "alert" ? "rgba(210,63,63,.14)" : "rgba(242,163,132,.22)", g2 = tone === "alert" ? "rgba(217,164,65,.12)" : "rgba(47,143,140,.13)";
  return (
    <AbsoluteFill style={{ background: K.cream }}>
      {has ? (
        <>
          <Loop durationInFrames={236}><OffthreadVideo src={staticFile(`pregnancy/_clips/${clip}-h.mp4`)} muted style={{ position: "absolute", width: 1920, height: 1080, objectFit: "cover", filter: "blur(2px) saturate(1.05)" }} /></Loop>
          <AbsoluteFill style={{ background: `linear-gradient(180deg, rgba(255,247,240,${veil * 0.85}) 0%, rgba(255,247,240,${veil}) 55%, rgba(255,247,240,${Math.min(1, veil + 0.2)}) 100%)` }} />
        </>
      ) : (
        <>
          <AbsoluteFill style={{ background: `radial-gradient(45% 50% at ${20 + 5 * Math.sin(f / 150)}% ${26 + 4 * Math.cos(f / 170)}%, ${g1}, transparent 70%), radial-gradient(40% 45% at ${82 + 4 * Math.cos(f / 160)}% ${76 + 4 * Math.sin(f / 140)}%, ${g2}, transparent 70%)` }} />
          <svg width={1920} height={1080} style={{ position: "absolute", inset: 0, opacity: 0.55 }}>
            {BUB.map((q, i) => {
              const y = (q.y - f * q.s + 1200) % 1200 - 60, x = q.x + 22 * Math.sin((f + i * 40) / 70);
              return <circle key={i} cx={x} cy={y} r={q.r} fill="none" stroke={i % 3 ? "rgba(224,122,138,.22)" : "rgba(47,143,140,.2)"} strokeWidth={2} />;
            })}
          </svg>
        </>
      )}
    </AbsoluteFill>
  );
};

/* ---------- the illustrated belly + fetus (abstract, tasteful) ----------
   viewBox 600×700, womb centre (300,390). rot: 0 = head down, 180 = bottom down (breech), 90 = lying across.
   Viewer's left = the mother's RIGHT side. */
const Fetus: React.FC<{ rot: number; flip?: boolean; s?: number; glow?: number; kick?: number }> = ({ rot, flip, s = 1, glow = 0, kick = 0 }) => (
  <g transform={`translate(300 395) rotate(${rot}) scale(${(flip ? -1 : 1) * s} ${s})`}>
    <ellipse cx={0} cy={0} rx={150} ry={175} fill="url(#fglow)" opacity={0.5 + glow * 0.5} />
    {/* cord */}
    <path d="M-30 20 C-80 40 -110 -10 -90 -60 C-75 -95 -120 -130 -150 -120" stroke="#E9A0A6" strokeWidth={9} fill="none" strokeLinecap="round" opacity={0.75} />
    {/* back + body */}
    <path d="M-55 -105 C-110 -45 -100 55 -40 92 C20 122 82 82 88 8 C94 -62 52 -132 -8 -128 C-33 -126 -46 -118 -55 -105 Z" fill={K.skin} stroke={K.skin2} strokeWidth={4} />
    {/* thigh + leg (feet near the top when head-down) */}
    <g transform={`rotate(${kick * 18} -30 -55)`}>
      <ellipse cx={-30} cy={-62} rx={54} ry={30} transform="rotate(-28 -30 -62)" fill={K.skin} stroke={K.skin2} strokeWidth={4} />
      <path d="M-70 -88 C-92 -112 -88 -140 -62 -146" stroke={K.skin2} strokeWidth={24} strokeLinecap="round" fill="none" />
      <ellipse cx={-56} cy={-152} rx={22} ry={13} transform="rotate(-10 -56 -152)" fill={K.skin} stroke={K.skin2} strokeWidth={3} />
    </g>
    {/* arm */}
    <path d="M-30 40 C-55 60 -52 90 -28 104" stroke={K.skin2} strokeWidth={20} strokeLinecap="round" fill="none" />
    {/* head */}
    <circle cx={6} cy={142} r={64} fill={K.skin} stroke={K.skin2} strokeWidth={4} />
    <path d="M-22 150 q10 8 20 0" stroke={K.plum} strokeWidth={4} fill="none" strokeLinecap="round" opacity={0.55} />
    <ellipse cx={46} cy={132} rx={10} ry={14} fill={K.skin2} opacity={0.5} />
    <path d="M-20 168 q8 6 16 2" stroke={K.rose2} strokeWidth={3.5} fill="none" strokeLinecap="round" opacity={0.6} />
  </g>
);
type Ping = { x: number; y: number; a: number; c?: string };
const Belly: React.FC<{ rot: number; flip?: boolean; reveal?: number; quads?: number; pings?: Ping[]; w?: number; hand?: { x: number; y: number; a: number } | null; kick?: number; label?: boolean }> = ({ rot, flip, reveal = 1, quads = 0, pings = [], w = 560, hand, kick = 0, label }) => {
  const f = useCurrentFrame();
  const breathe = 1 + 0.006 * Math.sin(f / 22);
  return (
    <svg width={w} height={w * 700 / 600} viewBox="0 0 600 700" style={{ overflow: "visible" }}>
      <defs>
        <radialGradient id="wombg" cx="50%" cy="45%" r="60%"><stop offset="0%" stopColor="#FFF1EC" /><stop offset="70%" stopColor={K.womb} /><stop offset="100%" stopColor="#F3B3A8" /></radialGradient>
        <radialGradient id="fglow" cx="50%" cy="50%" r="50%"><stop offset="0%" stopColor="#FFE9C9" stopOpacity={0.9} /><stop offset="100%" stopColor="#FFE9C9" stopOpacity={0} /></radialGradient>
        <linearGradient id="cloth" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stopColor="#F7C4AE" /><stop offset="100%" stopColor="#E99F86" /></linearGradient>
        <clipPath id="wclip"><ellipse cx={300} cy={395} rx={205} ry={240} /></clipPath>
        <pattern id="dots" width="26" height="26" patternUnits="userSpaceOnUse"><circle cx="13" cy="13" r="2.4" fill="#fff" opacity=".45" /></pattern>
      </defs>
      <g transform={`translate(300 395) scale(${breathe}) translate(-300 -395)`}>
        {/* torso outline in a loose kameez (abstract, no body detail) */}
        <path d="M120 0 C110 110 62 200 62 385 C62 565 150 662 300 682 C450 662 538 565 538 385 C538 200 490 110 480 0 Z" fill="url(#cloth)" />
        <path d="M120 0 C110 110 62 200 62 385 C62 565 150 662 300 682 C450 662 538 565 538 385 C538 200 490 110 480 0 Z" fill="url(#dots)" />
        {/* translucent window into the womb */}
        <g opacity={reveal}>
          <ellipse cx={300} cy={395} rx={215} ry={250} fill="#fff" opacity={0.55} />
          <ellipse cx={300} cy={395} rx={205} ry={240} fill="url(#wombg)" />
          <g clipPath="url(#wclip)"><Fetus rot={rot} flip={flip} kick={kick} /></g>
          <ellipse cx={300} cy={395} rx={205} ry={240} fill="none" stroke="#fff" strokeWidth={6} opacity={0.8} />
        </g>
        {quads > 0 && (
          <g opacity={quads}>
            <line x1={300} y1={130} x2={300} y2={660} stroke={K.plum} strokeWidth={3} strokeDasharray="12 12" opacity={0.55} />
            <line x1={70} y1={395} x2={530} y2={395} stroke={K.plum} strokeWidth={3} strokeDasharray="12 12" opacity={0.55} />
            <circle cx={300} cy={395} r={10} fill={K.plum} opacity={0.7} />
          </g>
        )}
        {pings.map((q, i) => {
          if (q.a <= 0) return null;
          const t = (f % 40) / 40;
          return (
            <g key={i} opacity={Math.min(1, q.a)}>
              <circle cx={q.x} cy={q.y} r={14 + 46 * t} fill="none" stroke={q.c || K.gold} strokeWidth={5} opacity={1 - t} />
              <circle cx={q.x} cy={q.y} r={18} fill={q.c || K.gold} stroke="#fff" strokeWidth={4} />
            </g>
          );
        })}
        {hand && hand.a > 0 && (
          <g opacity={hand.a} transform={`translate(${hand.x} ${hand.y})`}>
            <path d="M-40 10 C-46 -30 -30 -50 -18 -48 L-14 -10 L-10 -62 C-8 -74 8 -74 9 -62 L10 -14 L14 -58 C16 -70 32 -68 31 -56 L28 -8 L33 -42 C35 -53 50 -51 48 -40 L44 20 C42 52 20 66 -6 64 C-26 62 -36 44 -40 10 Z" fill="#E6A58A" stroke="#C47F66" strokeWidth={3} />
          </g>
        )}
      </g>
      {label && (
        <g fontFamily={BN} fontSize={26} fontWeight={600} fill={K.plum}>
          <text x={6} y={395} textAnchor="start" transform="rotate(-90 6 395)" dy={-10}>মায়ের ডান দিক</text>
          <text x={594} y={395} textAnchor="middle" transform="rotate(90 594 395)" dy={-10}>মায়ের বাম দিক</text>
        </g>
      )}
    </svg>
  );
};

/* ---------- scenes ---------- */
const STitle: React.FC<P> = (p) => {
  const f = useCurrentFrame();
  return (
    <AbsoluteFill>
      <Background spec={p.spec} clip={p.s.clip} veil={0.55} />
      <Box style={{ flexDirection: "row", alignItems: "center", gap: 60 }}>
        <div style={{ flex: 1 }}>
          <Fade at={4}><span style={{ fontFamily: BN, fontSize: 30, color: K.teal, fontWeight: 600, padding: "8px 26px", borderRadius: 30, border: `1.5px solid ${K.teal}66`, background: "rgba(255,255,255,.7)" }}>{p.s.kicker || `${p.spec.module} · ${p.spec.lessonNo}`}</span></Fade>
          <Fade at={14} y={30}><div style={{ fontFamily: SERIF, fontSize: 92, lineHeight: 1.22, margin: "30px 0 10px", color: K.plum }}>{p.s.title || p.spec.title}</div></Fade>
          {p.s.sub && <Fade at={v(p, 0.3)}><div style={{ fontFamily: BN, fontSize: 40, color: K.ink, opacity: 0.85, lineHeight: 1.45 }}><Rich t={p.s.sub} /></div></Fade>}
        </div>
        <Pop at={10} style={{ flex: "none" }}><Belly rot={0} w={470} reveal={interpolate(f, [20, 60], [0, 1], clamp)} kick={Math.max(0, Math.sin(f / 9)) * (f % 90 < 20 ? 1 : 0)} /></Pop>
      </Box>
    </AbsoluteFill>
  );
};

const SCounsel: React.FC<P> = (p) => {
  const it: string[] = p.s.items || [];
  const f = useCurrentFrame();
  return (
    <AbsoluteFill>
      <Background spec={p.spec} clip={p.s.clip} />
      <Box style={{ flexDirection: "row", gap: 70, alignItems: "center" }}>
        <div style={{ flex: 1 }}>
          <Head t={p.s.head} kicker={p.s.kicker} />
          {p.s.quote && <Fade at={v(p, 0.12)}><Card style={{ padding: "28px 36px", borderLeft: `8px solid ${K.teal}`, marginBottom: 14 }} tint={K.teal}><div style={{ fontFamily: SERIF, fontSize: 44, color: K.plum, lineHeight: 1.45 }}><Rich t={p.s.quote} /></div></Card></Fade>}
          {it.map((x, i) => (
            <Fade key={i} at={v(p, 0.12 + (0.75 * i) / Math.max(1, it.length))} style={{ display: "flex", gap: 20, alignItems: "flex-start", margin: "14px 0" }}>
              <div style={{ marginTop: 8 }}><Heart c={i % 2 ? K.teal : K.rose} s={36} /></div>
              <div style={{ fontFamily: BN, fontSize: 40, color: K.ink, lineHeight: 1.45 }}><Rich t={x} /></div>
            </Fade>
          ))}
        </div>
        {p.s.belly !== false && <Pop at={6} style={{ flex: "none" }}><Belly rot={p.s.rot || 0} w={420} reveal={p.s.reveal ?? 1} kick={Math.max(0, Math.sin(f / 9)) * (f % 120 < 18 ? 1 : 0)} /></Pop>}
      </Box>
    </AbsoluteFill>
  );
};

const STimeline: React.FC<P> = (p) => {
  const f = useCurrentFrame();
  const marks: { a: number; b?: number; t: string; c?: string }[] = p.s.marks || [];
  const X = (w: number) => 60 + (w / 40) * 1540;
  const grow = interpolate(f, [6, 50], [0, 1], { ...clamp, easing: ease });
  return (
    <AbsoluteFill>
      <Background spec={p.spec} clip={p.s.clip} />
      <Box>
        <Head t={p.s.head} kicker={p.s.kicker} />
        <svg width={1660} height={560} viewBox="0 0 1660 560" style={{ overflow: "visible", marginTop: 20 }}>
          <rect x={60} y={300} width={1540 * grow} height={26} rx={13} fill={K.peachL} />
          {[0, 13, 27, 40].map((w, i) => (
            <g key={i} opacity={grow}>
              <line x1={X(w)} y1={290} x2={X(w)} y2={336} stroke={K.plum} strokeWidth={3} opacity={0.5} />
              <text x={X(w)} y={380} textAnchor="middle" fontFamily={BN} fontSize={30} fill={K.dim}>{bn(w)} সপ্তাহ</text>
            </g>
          ))}
          {["প্রথম তিন মাস", "মাঝের তিন মাস", "শেষ তিন মাস"].map((t, i) => (
            <text key={i} x={(X([0, 13, 27][i]) + X([13, 27, 40][i])) / 2} y={430} textAnchor="middle" fontFamily={BN} fontSize={28} fill={K.teal} fontWeight={600} opacity={grow}>{t}</text>
          ))}
          {marks.map((m, i) => {
            const a0 = at(p, i + 1, 0) - 6, k = interpolate(f, [a0, a0 + 16], [0, 1], { ...clamp, easing: ease });
            const c = m.c ? COL[m.c] : [K.rose2, K.teal, K.gold, K.plum][i % 4];
            const y = 250 - (i % 2) * 150, x1 = X(m.a), x2 = X(m.b ?? m.a);
            return (
              <g key={i} opacity={k}>
                {m.b != null ? <rect x={x1} y={296} width={(x2 - x1) * k} height={34} rx={17} fill={c} opacity={0.85} /> : <circle cx={x1} cy={313} r={22 * k} fill={c} stroke="#fff" strokeWidth={5} />}
                <line x1={(x1 + x2) / 2} y1={y + 18} x2={(x1 + x2) / 2} y2={292} stroke={c} strokeWidth={3} strokeDasharray="6 6" />
                <foreignObject x={(x1 + x2) / 2 - 230} y={y - 74} width={460} height={100}>
                  <div style={{ fontFamily: BN, fontSize: 30, fontWeight: 600, color: "#fff", background: c, borderRadius: 18, padding: "10px 18px", textAlign: "center", lineHeight: 1.35 }}>{m.t}</div>
                </foreignObject>
              </g>
            );
          })}
        </svg>
      </Box>
    </AbsoluteFill>
  );
};

const SPositions: React.FC<P> = (p) => {
  const f = useCurrentFrame();
  const it: { t: string; d: string; rot: number; c?: string }[] = p.s.items || [];
  const k = segNow(p, f);
  return (
    <AbsoluteFill>
      <Background spec={p.spec} clip={p.s.clip} />
      <Box>
        <Head t={p.s.head} kicker={p.s.kicker} />
        <div style={{ display: "flex", gap: 40, flex: 1, alignItems: "stretch" }}>
          {it.map((x, i) => {
            const on = k >= i + 1, cur = k === i + 1;
            const c = x.c ? COL[x.c] : [K.green, K.gold, K.rose2][i % 3];
            const a0 = at(p, i + 1, 0) - 6;
            const spin = interpolate(f, [a0, a0 + 34], [x.rot + (i === 0 ? 0 : -90), x.rot], { ...clamp, easing: ease });
            return (
              <Fade key={i} at={a0} style={{ flex: 1 }}>
                <Card tint={c} style={{ height: "100%", padding: "22px 24px", display: "flex", flexDirection: "column", alignItems: "center", opacity: on ? 1 : 0.4, transform: `scale(${cur ? 1.03 : 1})`, border: cur ? `3px solid ${c}` : undefined }}>
                  <Belly rot={on ? spin : x.rot} w={300} />
                  <div style={{ fontFamily: BN, fontSize: 40, fontWeight: 700, color: c, marginTop: 8 }}>{x.t}</div>
                  <div style={{ fontFamily: BN, fontSize: 30, color: K.ink, lineHeight: 1.4, textAlign: "center", marginTop: 6 }}><Rich t={x.d} /></div>
                </Card>
              </Fade>
            );
          })}
        </div>
      </Box>
    </AbsoluteFill>
  );
};

// belly map: each item = what you feel where → what it MIGHT mean. pings drawn on the belly, one item per voice segment (seg 1..n)
const SBellyMap: React.FC<P> = (p) => {
  const f = useCurrentFrame();
  const it: { t: string; m: string; x: number; y: number; rot: number; c?: string; hand?: boolean }[] = p.s.items || [];
  const k = Math.max(0, segNow(p, f) - 1), cur = it[Math.min(k, it.length - 1)] || { rot: 0 } as any;
  const started = f >= at(p, 1, 0) - 6;
  const quads = interpolate(f, [8, 30], [0, 1], clamp);
  return (
    <AbsoluteFill>
      <Background spec={p.spec} clip={p.s.clip} />
      <Box style={{ flexDirection: "row", gap: 60 }}>
        <div style={{ flex: "none", display: "flex", alignItems: "center" }}>
          <Belly rot={started ? cur.rot : 0} w={520} quads={quads} label pings={it.map((x, i) => ({ x: x.x, y: x.y, c: x.c ? COL[x.c] : K.gold, a: started && i === k ? interpolate(f, [at(p, i + 1, 0) - 4, at(p, i + 1, 0) + 8], [0, 1], clamp) : 0 }))}
            hand={started && it[k]?.hand ? { x: it[k].x + 30, y: it[k].y + 40, a: 1 } : null} kick={started ? Math.max(0, Math.sin(f / 6)) : 0} />
        </div>
        <div style={{ flex: 1, display: "flex", flexDirection: "column" }}>
          <Head t={p.s.head} kicker={p.s.kicker} size={52} />
          {it.map((x, i) => {
            const c = x.c ? COL[x.c] : K.gold, on = started && i === k;
            return (
              <Fade key={i} at={at(p, i + 1, 0) - 6} style={{ marginBottom: 16 }}>
                <Card tint={c} style={{ padding: "18px 26px", border: on ? `3px solid ${c}` : undefined, opacity: on ? 1 : 0.55 }}>
                  <div style={{ fontFamily: BN, fontSize: 34, fontWeight: 700, color: c }}>{x.t}</div>
                  <div style={{ fontFamily: BN, fontSize: 31, color: K.ink, lineHeight: 1.4 }}>→ <Rich t={x.m} /></div>
                </Card>
              </Fade>
            );
          })}
        </div>
      </Box>
    </AbsoluteFill>
  );
};

const SSteps: React.FC<P> = (p) => {
  const it: string[] = p.s.items || [];
  return (
    <AbsoluteFill>
      <Background spec={p.spec} clip={p.s.clip} />
      <Box>
        <Head t={p.s.head} kicker={p.s.kicker} />
        <div style={{ display: "grid", gridTemplateColumns: it.length > 3 ? "1fr 1fr" : "1fr", gap: 24 }}>
          {it.map((x, i) => (
            <Fade key={i} at={at(p, Math.min(i + 1, p.s.seq.length - 1), 0) - 6}>
              <Card tint={K.teal} style={{ padding: "22px 28px", display: "flex", gap: 22, alignItems: "center", minHeight: 130 }}>
                <div style={{ flex: "none", width: 66, height: 66, borderRadius: 33, background: K.teal, color: "#fff", display: "grid", placeItems: "center", fontFamily: BN, fontSize: 36, fontWeight: 700 }}>{bn(i + 1)}</div>
                <div style={{ fontFamily: BN, fontSize: 36, color: K.ink, lineHeight: 1.4 }}><Rich t={x} /></div>
              </Card>
            </Fade>
          ))}
        </div>
      </Box>
    </AbsoluteFill>
  );
};

const Foot: React.FC<{ c: string; s?: number }> = ({ c, s = 44 }) => (
  <svg width={s} height={s} viewBox="0 0 40 40"><ellipse cx={20} cy={24} rx={9} ry={13} fill={c} />{[[11, 8, 3.2], [16, 5, 3.4], [22, 5, 3.4], [27, 8, 3], [31, 12, 2.6]].map(([x, y, r], i) => <circle key={i} cx={x} cy={y} r={r} fill={c} />)}</svg>
);
const SKicks: React.FC<P> = (p) => {
  const f = useCurrentFrame(); const { fps } = useVideoConfig();
  const n = p.s.n || 10;
  const a0 = at(p, p.s.countSeg ?? 1, 0), a1 = at(p, p.s.countSeg ?? 1, 0.95);
  const got = Math.floor(interpolate(f, [a0, a1], [0, n], clamp));
  const it: string[] = p.s.items || [];
  const R = 230;
  return (
    <AbsoluteFill>
      <Background spec={p.spec} clip={p.s.clip} />
      <Box style={{ flexDirection: "row", gap: 70, alignItems: "center" }}>
        <div style={{ flex: "none", position: "relative", width: 560, height: 560 }}>
          <svg width={560} height={560} viewBox="0 0 560 560">
            <circle cx={280} cy={280} r={R} fill={K.paper} stroke={K.tealL} strokeWidth={26} />
            <circle cx={280} cy={280} r={R} fill="none" stroke={K.teal} strokeWidth={26} strokeLinecap="round" strokeDasharray={2 * Math.PI * R} strokeDashoffset={2 * Math.PI * R * (1 - got / n)} transform="rotate(-90 280 280)" />
          </svg>
          {Array.from({ length: n }, (_, i) => {
            const ang = -Math.PI / 2 + (i / n) * 2 * Math.PI + Math.PI / n, x = 280 + (R + 0) * Math.cos(ang), y = 280 + (R + 0) * Math.sin(ang);
            const k = i < got ? pop(f, fps, a0 + ((a1 - a0) * i) / n) : 0;
            return <div key={i} style={{ position: "absolute", left: x - 26, top: y - 26, width: 52, height: 52, borderRadius: 26, background: i < got ? "#fff" : "transparent", display: "grid", placeItems: "center", transform: `scale(${0.5 + 0.5 * k})`, opacity: i < got ? 1 : 0, boxShadow: "0 6px 16px rgba(0,0,0,.12)" }}><Foot c={K.rose2} s={36} /></div>;
          })}
          <div style={{ position: "absolute", inset: 0, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center" }}>
            <div style={{ fontFamily: SERIF, fontSize: 150, color: K.plum, lineHeight: 1 }}>{bn(got)}</div>
            <div style={{ fontFamily: BN, fontSize: 32, color: K.dim }}>{p.s.unit || "বার নড়াচড়া"}</div>
            {p.s.clockLabel && <div style={{ fontFamily: BN, fontSize: 28, color: K.teal, fontWeight: 600, marginTop: 6 }}>{p.s.clockLabel}</div>}
          </div>
        </div>
        <div style={{ flex: 1 }}>
          <Head t={p.s.head} kicker={p.s.kicker} size={52} />
          {it.map((x, i) => (
            <Fade key={i} at={v(p, 0.08 + (0.8 * i) / Math.max(1, it.length))} style={{ display: "flex", gap: 18, alignItems: "flex-start", margin: "14px 0" }}>
              <div style={{ marginTop: 6 }}><Foot c={i % 2 ? K.teal : K.rose2} s={38} /></div>
              <div style={{ fontFamily: BN, fontSize: 37, color: K.ink, lineHeight: 1.45 }}><Rich t={x} /></div>
            </Fade>
          ))}
        </div>
      </Box>
    </AbsoluteFill>
  );
};

const SMyth: React.FC<P> = (p) => {
  const f = useCurrentFrame();
  const flip = interpolate(f, [at(p, 1, 0) - 8, at(p, 1, 0) + 10], [0, 1], { ...clamp, easing: ease });
  return (
    <AbsoluteFill>
      <Background spec={p.spec} clip={p.s.clip} />
      <Box>
        <Head t={p.s.head || "প্রচলিত ধারণা বনাম সত্য"} kicker={p.s.kicker || "ভুল ধারণা ভাঙি"} />
        <div style={{ display: "flex", gap: 40, flex: 1 }}>
          <Fade at={8} style={{ flex: 1 }}>
            <Card tint={K.red} style={{ height: "100%", padding: "30px 36px", background: K.redL, opacity: 1 - flip * 0.35 }}>
              <div style={{ fontFamily: BN, fontSize: 34, fontWeight: 700, color: K.red }}>✗ প্রচলিত কথা</div>
              <div style={{ fontFamily: SERIF, fontSize: 48, color: K.ink, lineHeight: 1.4, marginTop: 14, textDecoration: flip > 0.6 ? `line-through ${K.red}` : undefined }}>“{p.s.myth}”</div>
            </Card>
          </Fade>
          <div style={{ flex: 1, opacity: flip, transform: `translateX(${(1 - flip) * 40}px)` }}>
            <Card tint={K.green} style={{ height: "100%", padding: "30px 36px", background: K.greenL }}>
              <div style={{ fontFamily: BN, fontSize: 34, fontWeight: 700, color: K.green }}>✓ সত্য</div>
              <div style={{ fontFamily: BN, fontSize: 40, color: K.ink, lineHeight: 1.45, marginTop: 14 }}><Rich t={p.s.fact} /></div>
            </Card>
          </div>
        </div>
      </Box>
    </AbsoluteFill>
  );
};

const SDanger: React.FC<P> = (p) => {
  const f = useCurrentFrame();
  const it: string[] = p.s.items || [];
  const nums: { n: string; t: string }[] = p.s.lines || [{ n: "৯৯৯", t: "জাতীয় জরুরি সেবা — অ্যাম্বুলেন্স" }, { n: "১৬২৬৩", t: "স্বাস্থ্য বাতায়ন — ডাক্তারের পরামর্শ, ২৪ ঘণ্টা" }];
  const pulse = 1 + 0.025 * Math.sin(f / 6);
  return (
    <AbsoluteFill>
      <Background spec={p.spec} clip={p.s.clip} tone="alert" />
      <Box>
        <Head t={p.s.head || "দেরি নয় — এখনই হাসপাতালে যান"} kicker={p.s.kicker || "বিপদচিহ্ন"} />
        <div style={{ display: "flex", gap: 46, flex: 1 }}>
          <div style={{ flex: 1.35 }}>
            {it.map((x, i) => (
              <Fade key={i} at={v(p, 0.06 + (0.6 * i) / Math.max(1, it.length))} style={{ display: "flex", gap: 18, alignItems: "center", margin: "0 0 16px", background: K.paper, borderRadius: 20, padding: "14px 22px", border: `2px solid ${K.red}33` }}>
                <div style={{ flex: "none", width: 44, height: 44, borderRadius: 22, background: K.red, color: "#fff", display: "grid", placeItems: "center", fontFamily: BN, fontSize: 28, fontWeight: 800 }}>!</div>
                <div style={{ fontFamily: BN, fontSize: 36, color: K.ink, lineHeight: 1.4 }}><Rich t={x} /></div>
              </Fade>
            ))}
          </div>
          <div style={{ flex: 0.85, display: "flex", flexDirection: "column", gap: 20 }}>
            <Pop at={v(p, 0.5)}><div style={{ transform: `scale(${pulse})`, background: K.red, color: "#fff", borderRadius: 26, padding: "22px 26px", fontFamily: BN, fontSize: 44, fontWeight: 800, textAlign: "center", boxShadow: `0 18px 40px ${K.red}55` }}>এখনই হাসপাতালে যান</div></Pop>
            {nums.map((x, i) => (
              <Pop key={i} at={v(p, 0.6 + 0.1 * i)}>
                <Card tint={K.plum} style={{ padding: "18px 24px", display: "flex", gap: 20, alignItems: "center" }}>
                  <div style={{ fontFamily: SERIF, fontSize: 72, color: K.plum, lineHeight: 1 }}>{x.n}</div>
                  <div style={{ fontFamily: BN, fontSize: 28, color: K.ink, lineHeight: 1.35 }}>{x.t}</div>
                </Card>
              </Pop>
            ))}
          </div>
        </div>
      </Box>
    </AbsoluteFill>
  );
};

const SQuiz: React.FC<P & { answer?: boolean }> = (p) => {
  const f = useCurrentFrame(); const { fps } = useVideoConfig();
  const o: string[] = p.s.o || [], ans = p.answer, a = p.s.a;
  const total = p.vo + (p.s.hold || 0), left = Math.max(0, Math.ceil((LEAD + total - f) / fps));
  const ring = !ans && p.s.hold ? interpolate(f, [LEAD + p.vo, LEAD + total], [1, 0], clamp) : 0;
  return (
    <AbsoluteFill>
      <Background spec={p.spec} />
      <Box>
        <div style={{ display: "flex", alignItems: "center", gap: 24, marginBottom: 22 }}>
          <span style={{ fontFamily: BN, fontSize: 32, fontWeight: 700, color: "#fff", background: ans ? K.green : K.teal, padding: "8px 26px", borderRadius: 30 }}>{ans ? "উত্তর" : `প্রশ্ন ${bn(p.s.n || 1)} — আপনি বলুন তো?`}</span>
          {!ans && p.s.hold ? (
            <div style={{ marginLeft: "auto", position: "relative", width: 112, height: 112 }}>
              <svg width="112" height="112" viewBox="0 0 112 112"><circle cx="56" cy="56" r="48" stroke={K.tealL} strokeWidth="9" fill="#fff" /><circle cx="56" cy="56" r="48" stroke={K.teal} strokeWidth="9" fill="none" strokeDasharray={301.6} strokeDashoffset={301.6 * (1 - ring)} transform="rotate(-90 56 56)" strokeLinecap="round" /></svg>
              <div style={{ position: "absolute", inset: 0, display: "grid", placeItems: "center", fontFamily: SERIF, fontSize: 52, color: K.plum }}>{bn(left)}</div>
            </div>) : null}
        </div>
        <Fade at={4} style={{ fontFamily: BN, fontSize: 48, fontWeight: 600, color: K.ink, lineHeight: 1.35, marginBottom: 32 }}>{p.s.q}</Fade>
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 22 }}>
          {o.map((x, i) => {
            const ok = ans && i === a, dim = ans && i !== a;
            return (
              <Fade key={i} at={12 + i * 6}>
                <div style={{ display: "flex", alignItems: "center", gap: 22, padding: "22px 26px", borderRadius: 24, background: ok ? K.greenL : K.paper, border: `2.5px solid ${ok ? K.green : K.line}`, opacity: dim ? 0.45 : 1, boxShadow: "0 10px 30px rgba(90,45,92,.08)", transform: ok ? `scale(${0.96 + 0.04 * Math.min(1, pop(f, fps, 10))})` : undefined }}>
                  <span style={{ width: 58, height: 58, borderRadius: 29, background: ok ? K.green : K.tealL, color: ok ? "#fff" : K.plum, display: "grid", placeItems: "center", fontFamily: BN, fontSize: 32, fontWeight: 700, flex: "none" }}>{"কখগঘ"[i]}</span>
                  <span style={{ fontFamily: BN, fontSize: 35, color: K.ink, lineHeight: 1.35 }}>{x}</span>
                </div>
              </Fade>);
          })}
        </div>
        {ans && p.s.ex && <Fade at={v(p, 0.25)} style={{ marginTop: 30 }}><div style={{ fontFamily: BN, fontSize: 34, color: K.ink, lineHeight: 1.5 }}><span style={{ color: K.teal, fontWeight: 700 }}>কারণ: </span><Rich t={p.s.ex} /></div></Fade>}
      </Box>
    </AbsoluteFill>
  );
};

const SRecap: React.FC<P> = (p) => {
  const it: string[] = p.s.items || [];
  return (
    <AbsoluteFill>
      <Background spec={p.spec} clip={p.s.clip} />
      <Box>
        <Head t={p.s.head || "আজ যা শিখলাম"} kicker="সারসংক্ষেপ" />
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 24 }}>
          {it.map((x, i) => (
            <Pop key={i} at={v(p, 0.06 + (0.75 * i) / it.length)}>
              <Card style={{ padding: "24px 28px", display: "flex", gap: 18, alignItems: "center", minHeight: 160 }} tint={i % 2 ? K.teal : K.rose}>
                <Heart c={i % 2 ? K.teal : K.rose} s={44} />
                <div style={{ fontFamily: BN, fontSize: 36, color: K.ink, lineHeight: 1.45 }}><Rich t={x} /></div>
              </Card>
            </Pop>
          ))}
        </div>
      </Box>
    </AbsoluteFill>
  );
};

const SOutro: React.FC<P> = (p) => (
  <AbsoluteFill>
    <Background spec={p.spec} clip={p.s.clip} veil={0.7} />
    <Box style={{ alignItems: "center", justifyContent: "center", textAlign: "center" }}>
      <Pop at={4}><Img src={staticFile("pregnancy/_brand/aiu-logo-ink.svg")} style={{ height: 84 }} /></Pop>
      <Fade at={16}><div style={{ fontFamily: SERIF, fontSize: 74, color: K.plum, margin: "36px 0 14px" }}>{p.s.head || "পরের পাঠে দেখা হবে"}</div></Fade>
      {p.spec.next && <Fade at={28}><div style={{ fontFamily: BN, fontSize: 42, color: K.ink, marginTop: 14 }}>পরের পাঠ: <span style={{ color: K.rose2, fontWeight: 700 }}>{p.spec.next}</span></div></Fade>}
      <Fade at={42}><div style={{ fontFamily: BN, fontSize: 30, color: K.dim, marginTop: 36, maxWidth: 1350, lineHeight: 1.5 }}>এই কোর্স শিক্ষা ও সচেতনতার জন্য — ডাক্তার, মিডওয়াইফ বা স্বাস্থ্যকর্মীর পরামর্শের বিকল্প নয়। <span style={{ color: K.ink, fontWeight: 700 }}>aiuniversitybd.com</span></div></Fade>
    </Box>
  </AbsoluteFill>
);


// full-screen Grok clip with a lower-third title (falls back to the illustrated belly when the clip is not there yet)
const SFilm: React.FC<P> = (p) => {
  const f = useCurrentFrame();
  const has = p.s.clip && (p.spec.clips || []).includes(p.s.clip);
  return (
    <AbsoluteFill style={{ background: K.cream }}>
      {has ? <Loop durationInFrames={236}><OffthreadVideo src={staticFile(`pregnancy/_clips/${p.s.clip}-h.mp4`)} muted style={{ position: "absolute", width: 1920, height: 1080, objectFit: "cover", transform: `scale(${1 + f * 0.00012})` }} /></Loop>
        : <><Background spec={p.spec} /><div style={{ position: "absolute", right: 200, top: 150 }}><Belly rot={p.s.rot || 0} w={520} kick={Math.max(0, Math.sin(f / 9)) * (f % 90 < 20 ? 1 : 0)} /></div></>}
      <AbsoluteFill style={{ background: "linear-gradient(90deg, rgba(59,37,64,.62) 0%, rgba(59,37,64,.25) 45%, transparent 70%)", opacity: has ? 1 : 0 }} />
      <div style={{ position: "absolute", left: 130, bottom: 190, maxWidth: 980 }}>
        {p.s.kicker && <Fade at={8}><div style={{ fontFamily: BN, fontSize: 32, fontWeight: 600, color: has ? K.goldL : K.teal, marginBottom: 10 }}>{p.s.kicker}</div></Fade>}
        <Fade at={16} y={26}><div style={{ fontFamily: SERIF, fontSize: 80, lineHeight: 1.25, color: has ? "#fff" : K.plum, textShadow: has ? "0 4px 30px rgba(0,0,0,.35)" : undefined }}><Rich t={p.s.head || ""} /></div></Fade>
      </div>
    </AbsoluteFill>
  );
};

// Grok clip that PLAYS, then PAUSES (still frame cut at freezeAt by pregnancy_make.py) while numbered marks point at things.
// marks: [{x,y (px in 1920×1080), t: label, seg: voice segment index, side?: "l"|"r", r?: ring radius}]
const SFilmMark: React.FC<P> = (p) => {
  const f = useCurrentFrame();
  const has = p.s.clip && (p.spec.clips || []).includes(p.s.clip);
  const fz = Math.round((p.s.freezeAt ?? 3) * 30), frozen = f >= fz;
  const marks: { x: number; y: number; t: string; seg?: number; side?: string; r?: number; c?: string }[] = p.s.marks || [];
  const zoom = frozen ? interpolate(f, [fz, fz + 40], [1, p.s.zoom || 1.06], { ...clamp, easing: ease }) : 1;
  const ox = p.s.zx ?? 960, oy = p.s.zy ?? 540;
  return (
    <AbsoluteFill style={{ background: K.ink }}>
      {has ? (
        <div style={{ position: "absolute", inset: 0, transform: `scale(${zoom})`, transformOrigin: `${ox}px ${oy}px` }}>
          {!frozen ? <OffthreadVideo src={staticFile(`pregnancy/_clips/${p.s.clip}-h.mp4`)} muted style={{ width: 1920, height: 1080, objectFit: "cover" }} />
            : <Img src={staticFile(`pregnancy/_clips/${p.s.clip}-f${p.s.freezeAt ?? 3}.jpg`)} style={{ width: 1920, height: 1080, objectFit: "cover" }} />}
          <svg width={1920} height={1080} style={{ position: "absolute", inset: 0, overflow: "visible" }}>
            {marks.map((m, i) => {
              const a0 = Math.max(fz + 6, at(p, m.seg ?? i + 1, 0) - 4), k = interpolate(f, [a0, a0 + 14], [0, 1], { ...clamp, easing: ease });
              if (k <= 0) return null;
              const c = m.c ? COL[m.c] : [K.gold, K.teal, K.rose, K.green, K.peach][i % 5], r = m.r || 70, t = (f % 45) / 45;
              return (
                <g key={i} opacity={k}>
                  <circle cx={m.x} cy={m.y} r={r + 26 * t} fill="none" stroke={c} strokeWidth={4} opacity={0.8 * (1 - t)} />
                  <circle cx={m.x} cy={m.y} r={r * k} fill="none" stroke="#fff" strokeWidth={6} />
                  <circle cx={m.x} cy={m.y} r={r * k} fill="none" stroke={c} strokeWidth={3} strokeDasharray="10 8" />
                  <circle cx={m.x + r * 0.72} cy={m.y - r * 0.72} r={26} fill={c} stroke="#fff" strokeWidth={4} />
                  <text x={m.x + r * 0.72} y={m.y - r * 0.72 + 10} textAnchor="middle" fontFamily={BN} fontWeight={800} fontSize={30} fill="#fff">{bn(i + 1)}</text>
                </g>
              );
            })}
          </svg>
          {marks.map((m, i) => {
            const a0 = Math.max(fz + 6, at(p, m.seg ?? i + 1, 0) - 4), k = interpolate(f, [a0 + 4, a0 + 18], [0, 1], { ...clamp, easing: ease });
            if (k <= 0) return null;
            const c = m.c ? COL[m.c] : [K.gold, K.teal, K.rose, K.green, K.peach][i % 5], r = m.r || 70;
            const left = (m.side || (m.x > 1100 ? "l" : "r")) === "l";
            return <div key={i} style={{ position: "absolute", top: m.y + r * 0.5, left: left ? undefined : m.x + r * 0.4, right: left ? 1920 - m.x + r * 0.4 : undefined, opacity: k, transform: `translateY(${(1 - k) * 14}px)`, background: "rgba(255,253,250,.95)", borderLeft: `8px solid ${c}`, borderRadius: 16, padding: "8px 18px", fontFamily: BN, fontSize: 32, fontWeight: 700, color: K.ink, boxShadow: "0 12px 30px rgba(0,0,0,.25)", whiteSpace: "nowrap" }}><Rich t={m.t} /></div>;
          })}
        </div>
      ) : <Background spec={p.spec} />}
      {frozen && <div style={{ position: "absolute", left: 60, bottom: 130, fontFamily: BN, fontSize: 24, color: "#fff", background: "rgba(59,37,64,.7)", padding: "6px 16px", borderRadius: 14, opacity: interpolate(f, [fz, fz + 10], [0, 1], clamp) }}>❚❚ থামিয়ে দেখি</div>}
      {p.s.head && <div style={{ position: "absolute", left: 60, top: 120, maxWidth: 900 }}><Fade at={8}><div style={{ fontFamily: BN, fontSize: 46, fontWeight: 700, color: "#fff", background: "rgba(59,37,64,.72)", padding: "12px 26px", borderRadius: 20, lineHeight: 1.3 }}><Rich t={p.s.head} /></div></Fade></div>}
    </AbsoluteFill>
  );
};

// growth: bars for weeks with a fetus drawn at each size (lengths from NHS week-by-week)
const SSizes: React.FC<P> = (p) => {
  const f = useCurrentFrame();
  const it: { w: number; cm: number; t?: string }[] = p.s.items || [];
  const max = Math.max(...it.map((x) => x.cm), 1);
  return (
    <AbsoluteFill>
      <Background spec={p.spec} clip={p.s.clip} />
      <Box>
        <Head t={p.s.head} kicker={p.s.kicker} />
        <div style={{ display: "flex", gap: 34, alignItems: "flex-end", flex: 1, paddingBottom: 10 }}>
          {it.map((x, i) => {
            const a0 = at(p, i + 1, 0) - 6, k = interpolate(f, [a0, a0 + 24], [0, 1], { ...clamp, easing: ease });
            const h = 380 * (x.cm / max) * k, sc = 0.18 + 0.5 * (x.cm / max);
            return (
              <div key={i} style={{ flex: 1, display: "flex", flexDirection: "column", alignItems: "center", opacity: a0 < f + 30 ? 1 : 0.25 }}>
                <div style={{ fontFamily: SERIF, fontSize: 50, color: K.plum, opacity: k }}>{bn(x.cm)} সেমি</div>
                <svg width={200} height={200 * sc + 20} viewBox={`0 0 600 ${600 * sc + 60}`} style={{ opacity: k }}>
                  <g transform={`translate(${300 - 300 * sc} 0) scale(${sc})`}><g transform="translate(0 -95)"><Fetus rot={0} /></g></g>
                </svg>
                <div style={{ width: "70%", height: h, borderRadius: "16px 16px 0 0", background: `linear-gradient(180deg, ${K.peach}, ${K.rose})`, marginTop: 6 }} />
                <div style={{ fontFamily: BN, fontSize: 34, fontWeight: 700, color: K.teal, marginTop: 10 }}>{bn(x.w)} সপ্তাহ</div>
                {x.t && <div style={{ fontFamily: BN, fontSize: 26, color: K.dim, textAlign: "center", lineHeight: 1.3 }}>{x.t}</div>}
              </div>
            );
          })}
        </div>
      </Box>
    </AbsoluteFill>
  );
};

// checklist: groups [{h, items[]}], ticks appear item by item across the scene's speech
const SChecklist: React.FC<P> = (p) => {
  const f = useCurrentFrame(); const { fps } = useVideoConfig();
  const gs: { h: string; items: string[] }[] = p.s.groups || [];
  const all = gs.reduce((n, g) => n + g.items.length, 0); let idx = 0;
  return (
    <AbsoluteFill>
      <Background spec={p.spec} clip={p.s.clip} />
      <Box>
        <Head t={p.s.head} kicker={p.s.kicker} />
        <div style={{ display: "flex", gap: 40, flex: 1 }}>
          {gs.map((g, gi) => (
            <Card key={gi} tint={gi % 2 ? K.teal : K.rose} style={{ flex: 1, padding: "24px 30px" }}>
              <div style={{ fontFamily: BN, fontSize: 36, fontWeight: 700, color: gi % 2 ? K.teal : K.rose2, marginBottom: 12 }}>{g.h}</div>
              {g.items.map((x, i) => {
                const a0 = v(p, 0.05 + (0.85 * idx++) / Math.max(1, all)), k = pop(f, fps, a0);
                return (
                  <div key={i} style={{ display: "flex", gap: 16, alignItems: "center", margin: "10px 0", opacity: f > a0 - 10 ? 1 : 0.35 }}>
                    <div style={{ flex: "none", width: 42, height: 42, borderRadius: 10, border: `3px solid ${K.teal}`, display: "grid", placeItems: "center", background: f >= a0 ? K.teal : "#fff" }}>
                      <svg width={26} height={26} viewBox="0 0 26 26" style={{ transform: `scale(${f >= a0 ? k : 0})` }}><path d="M4 14 L11 20 L22 6" stroke="#fff" strokeWidth={4} fill="none" strokeLinecap="round" /></svg>
                    </div>
                    <div style={{ fontFamily: BN, fontSize: 33, color: K.ink, lineHeight: 1.35 }}><Rich t={x} /></div>
                  </div>
                );
              })}
            </Card>
          ))}
        </div>
      </Box>
    </AbsoluteFill>
  );
};

// do / don't side by side, rows revealed one per segment (seg 1..n)
const SCompare: React.FC<P> = (p) => {
  const rows: [string, string][] = p.s.rows || [];
  return (
    <AbsoluteFill>
      <Background spec={p.spec} clip={p.s.clip} />
      <Box>
        <Head t={p.s.head} kicker={p.s.kicker} />
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "16px 30px" }}>
          <div style={{ fontFamily: BN, fontSize: 34, fontWeight: 800, color: K.green }}>✓ {p.s.good || "যা করবেন"}</div>
          <div style={{ fontFamily: BN, fontSize: 34, fontWeight: 800, color: K.red }}>✗ {p.s.bad || "যা করবেন না"}</div>
          {rows.map((r, i) => (
            <React.Fragment key={i}>
              <Fade at={at(p, Math.min(i + 1, p.s.seq.length - 1), 0) - 6}><div style={{ background: K.greenL, borderRadius: 18, padding: "16px 22px", fontFamily: BN, fontSize: 32, color: K.ink, lineHeight: 1.4, minHeight: 70 }}><Rich t={r[0]} /></div></Fade>
              <Fade at={at(p, Math.min(i + 1, p.s.seq.length - 1), 0.3) - 6}><div style={{ background: K.redL, borderRadius: 18, padding: "16px 22px", fontFamily: BN, fontSize: 32, color: K.ink, lineHeight: 1.4, minHeight: 70 }}><Rich t={r[1]} /></div></Fade>
            </React.Fragment>
          ))}
        </div>
      </Box>
    </AbsoluteFill>
  );
};

const MAP: Record<string, React.FC<any>> = { quizQ: SQuiz, quizA: (q: P) => <SQuiz {...q} answer />, title: STitle, film: SFilm, filmmark: SFilmMark, sizes: SSizes, checklist: SChecklist, compare: SCompare, counsel: SCounsel, timeline: STimeline, positions: SPositions, bellymap: SBellyMap, steps: SSteps, kicks: SKicks, myth: SMyth, danger: SDanger, recap: SRecap, outro: SOutro };

/* ---------- chrome, sources, subtitles, audio ---------- */
const Chrome: React.FC<{ spec: Spec; total: number; src?: string }> = ({ spec, total, src }) => {
  const f = useCurrentFrame();
  return (
    <>
      <div style={{ position: "absolute", left: 0, top: 0, height: 6, width: `${(f / total) * 100}%`, background: `linear-gradient(90deg, ${K.rose}, ${K.teal})` }} />
      <div style={{ position: "absolute", left: 60, top: 38, display: "flex", alignItems: "center", gap: 18, background: "rgba(255,253,250,.85)", padding: "10px 22px", borderRadius: 40 }}>
        <Img src={staticFile("pregnancy/_brand/aiu-logo-ink.svg")} style={{ height: 32 }} />
        <div style={{ width: 2, height: 28, background: K.faint }} />
        <div style={{ fontFamily: BN, fontSize: 26, color: K.ink, fontWeight: 700 }}>{spec.course}</div>
        <div style={{ fontFamily: BN, fontSize: 24, color: K.dim }}>· {spec.lessonNo}</div>
      </div>
      <div style={{ position: "absolute", right: 60, top: 40, display: "flex", flexDirection: "column", gap: 8, alignItems: "flex-end" }}>
        <span style={{ fontFamily: BN, fontSize: 21, color: K.dim, background: "rgba(255,253,250,.85)", padding: "4px 14px", borderRadius: 16 }}>এআই প্রশিক্ষক · এআই কণ্ঠ · ছবি প্রতীকী</span>
        {src && <span style={{ fontFamily: BN, fontSize: 22, color: K.teal, fontWeight: 600, background: "rgba(255,253,250,.92)", padding: "5px 16px", borderRadius: 16, border: `1.5px solid ${K.teal}44`, maxWidth: 820, textAlign: "right" }}>সূত্র: {src}</span>}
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
  const o = Math.min(interpolate(f, [0, 14], [0, 1], clamp), interpolate(f, [len - 14, len], [1, 0], clamp));
  return <AbsoluteFill style={{ opacity: o }}>{children}</AbsoluteFill>;
};

export const PregnancyVideo: React.FC<{ spec: Spec }> = ({ spec }) => {
  const f = useCurrentFrame();
  const lens = spec.scenes.map(sceneLen);
  const starts = lens.reduce<number[]>((a, _, i) => [...a, i ? a[i - 1] + lens[i - 1] : 18], []);
  const chunks = subChunks(spec, starts);
  const cur = chunks.find((x) => f >= x.from && f < x.to + 4);
  const total = pregLen(spec);
  const si = starts.reduce((n, s, i) => (f >= s ? i : n), 0);
  const busy = (fr: number) => spec.scenes.some((s, i) => fr >= starts[i] + LEAD - 6 && fr <= starts[i] + LEAD + voLen(s) + 4);
  return (
    <AbsoluteFill style={{ background: K.cream }}>
      {spec.scenes.map((s, i) => {
        const S = MAP[s.type]; const len = lens[i]; const st = segStarts(s);
        return (
          <Sequence key={i} from={starts[i]} durationInFrames={len}>
            <SceneFade len={len}><S s={s} spec={spec} vo={voLen(s)} st={st} /></SceneFade>
            {s.seq.map((g, k) => g.src ? <Sequence key={k} from={LEAD + st[k]}><Audio src={staticFile(`pregnancy/${spec.id}/vo/${g.src}`)} /></Sequence> : null)}
            <Sequence from={0}><Audio src={staticFile(`pregnancy/_brand/${i === 0 ? "swell" : s.type === "outro" || s.type === "recap" ? "chime" : "whoosh"}.mp3`)} volume={0.12} /></Sequence>
          </Sequence>
        );
      })}
      <Chrome spec={spec} total={total} src={spec.scenes[si]?.src} />
      {cur && <div style={{ position: "absolute", left: 0, right: 0, bottom: 46, display: "flex", justifyContent: "center", opacity: interpolate(f, [cur.from, cur.from + 5, cur.to, cur.to + 4], [0, 1, 1, 0], clamp) }}><div style={{ maxWidth: 1500, padding: "8px 26px 12px", borderRadius: 16, background: "rgba(59,37,64,.86)", fontFamily: BN, fontSize: 34, fontWeight: 500, color: "#fff", textAlign: "center", lineHeight: 1.35 }}>{cur.s.replace(/[।,]$/, "")}</div></div>}
      <Audio src={staticFile("pregnancy/_brand/music.mp3")} loop volume={(fr) => (busy(fr) ? 0.035 : 0.1) * interpolate(fr, [0, 30, total - 60, total], [0, 1, 1, 0], clamp)} />
    </AbsoluteFill>
  );
};
