// AI University — "ঘরে বসে রাঁধুনি" cooking course lesson engine (2026-12-10, v1).
// Look: warm dark kitchen (charcoal stone + wood), saffron/turmeric accents, hand-drawn labels.
// Teaching idea: a full cook-along, chapter by chapter, no quizzes. The animated top-down KARAHI ("pot" scene) shows
// exactly WHEN each ingredient goes in, how much, on what heat, for how long, and the sign it is done; Grok clips ("clip")
// show the real-looking action; "cue" shows under / right / over; "secret" = bawarchi tips; "scale" = 4→50 people.
// Scenes: title · mise · tools · pot · clip · cue · secret · mistake · ratio · scale · plate
// Icons: Microsoft Fluent Emoji 3D (MIT) in kitchen/_icons/*.png + drawn spice bowls / whole spices / liquids (SVG, ours).
import React from "react";
import { AbsoluteFill, Audio, Img, Loop, OffthreadVideo, Sequence, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig, Easing, delayRender, continueRender } from "remotion";

export const K = {
  bg: "#FFFFFF", bg2: "#F7F3EC", stone: "#EFE9DF", wood: "#8A5A36", paper: "#FFFFFF", ink: "#1F1A16", cream: "#1F1A16",
  dim: "rgba(31,26,22,.62)", faint: "rgba(31,26,22,.08)", line: "rgba(31,26,22,.12)",
  saffron: "#D97A1E", turmeric: "#C99A0E", chili: "#D2452B", leaf: "#3F9A52", steel: "#B9C0C6", iron: "#1C1C1E",
  red: "#D93A2B", green: "#2E9A55", blue: "#2F7FD0",
};
// ingredient photos (real-looking cut-outs, public/kitchen/_ing/<id>.png) — list rewritten by scripts when new ones are made
export const PHOTO = new Set<string>([/*ING*/"bay-leaf", "beans", "beef", "cardamom", "cashew", "cauliflower", "chili-powder", "cinnamon", "coriander", "cumin", "egg", "fish", "garam-masala", "garlic", "garlic-paste", "ginger", "ginger-paste", "green-chili", "lentil", "mustard-oil", "mustard-seed", "onion", "onion-sliced", "poppy", "potato", "pumpkin", "rice", "salt-p", "tomato", "turmeric", "water", "whole-spice", "yogurt"]);
const BN = "Anek", HAND = "Atma";
if (typeof document !== "undefined") {
  for (const [n, u, w] of [["Anek", "fonts/AnekBangla.ttf", "100 900"], ["Atma", "fonts/Atma-Bold.ttf", "700"]]) {
    const h = delayRender(`font ${n}`);
    const ff = new FontFace(n, `url(${staticFile(u)})`, { weight: w });
    ff.load().then(() => { document.fonts.add(ff); continueRender(h); }).catch(() => continueRender(h));
  }
}
const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const ease = Easing.bezier(0.16, 1, 0.3, 1);
const bn = (n: number | string) => String(n).replace(/\d/g, (d) => "০১২৩৪৫৬৭৮৯"[+d]);
const pop = (f: number, fps: number, d: number) => spring({ frame: f - d, fps, config: { damping: 14, mass: 0.6 } });
const rnd = (i: number, k = 1) => { const a = Math.sin(i * 12.9898 + k * 78.233) * 43758.5453; return a - Math.floor(a); };

export type Seg = { c: string; f?: number; src?: string };
export type Scene = { type: string; seq: Seg[]; hold?: number; clip?: string; [k: string]: any };
export type Spec = { potStates?: string[]; id: string; course: string; part: string; chapter: string; lessonNo: string; title: string; next: string; serves?: number; time?: string; clips?: string[]; scenes: Scene[] };
const LEAD = 14, TAIL = 18, GAP = 9;
const segF = (g: Seg) => g.f || Math.max(45, Math.round((g.c || "").length * 2.1));
const voLen = (s: Scene) => s.seq.reduce((n, g, i) => n + segF(g) + (i ? GAP : 0), 0);
const segStarts = (s: Scene) => s.seq.reduce<number[]>((a, g, i) => [...a, i ? a[i - 1] + segF(s.seq[i - 1]) + GAP : 0], []);
const sceneLen = (s: Scene) => LEAD + voLen(s) + (s.hold || 0) + TAIL;
export const kitchenLen = (spec: Spec) => spec.scenes.reduce((n, s) => n + sceneLen(s), 0) + 36;
type P = { s: Scene; spec: Spec; vo: number; st: number[] };
const at = (p: P, k: number, x = 0) => LEAD + (p.st[Math.min(k, p.st.length - 1)] || 0) + segF(p.s.seq[Math.min(k, p.s.seq.length - 1)]) * x;
const segNow = (p: P, f: number) => { let k = 0; p.st.forEach((s, i) => { if (f >= LEAD + s - 4) k = i; }); return k; };
const COL: Record<string, string> = { s: K.saffron, t: K.turmeric, c: K.chili, l: K.leaf, r: K.red, g: K.green, b: K.blue };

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
    return m ? <span key={i} style={{ color: COL[m[1]] || K.saffron, fontWeight: 700 }}>{m[2]}</span> : <span key={i}>{x}</span>;
  })}</span>
);
const Head: React.FC<{ t: string; at?: number; kicker?: string; size?: number; dark?: boolean }> = ({ t, at: a = 2, kicker, size = 58, dark }) => (
  <Fade at={a} style={{ marginBottom: 26 }}>
    {kicker && <div style={{ fontFamily: HAND, fontSize: 32, color: K.saffron, marginBottom: 4 }}>{kicker}</div>}
    <div style={{ fontFamily: BN, fontSize: size, fontWeight: 700, color: dark ? K.ink : K.cream, lineHeight: 1.25 }}><Rich t={t} /></div>
  </Fade>
);
const Box: React.FC<{ children: React.ReactNode; style?: React.CSSProperties }> = ({ children, style }) => (
  <div style={{ position: "absolute", left: 120, right: 120, top: 130, bottom: 150, display: "flex", flexDirection: "column", ...style }}>{children}</div>
);
const Card: React.FC<{ children: React.ReactNode; style?: React.CSSProperties; tint?: string }> = ({ children, style, tint = K.saffron }) => (
  <div style={{ background: "#FFFFFF", border: `1.5px solid ${tint}40`, borderRadius: 26, boxShadow: `0 18px 44px rgba(60,40,20,.10), 0 2px 0 ${tint}30`, ...style }}>{children}</div>
);

/* ---------- icons: fluent 3D PNGs + drawn spices ---------- */
const PNG: Record<string, string> = {
  onion: "onion", garlic: "garlic", "green-chili": "hot_pepper", chili: "hot_pepper", ginger: "ginger_root", egg: "egg", potato: "potato",
  tomato: "tomato", fish: "fish", prawn: "shrimp", chicken: "poultry_leg", meat: "cut_of_meat", beef: "cut_of_meat", mutton: "cut_of_meat",
  greens: "leafy_green", carrot: "carrot", milk: "glass_of_milk", lemon: "lemon", rice: "cooked_rice", butter: "butter", bread: "bread",
  cheese: "cheese_wedge", capsicum: "bell_pepper", cucumber: "cucumber", salad: "green_salad", corn: "ear_of_corn", mushroom: "mushroom",
  broccoli: "broccoli", brinjal: "eggplant", coconut: "coconut", salt: "salt", fire: "fire", timer: "stopwatch", pot: "pot_of_food",
};
const POWDER: Record<string, string> = { turmeric: "#E9B21E", "chili-powder": "#B8321E", cumin: "#8C6B3E", coriander: "#B39B63", "garam-masala": "#6E4B2E", "salt-p": "#EEEEEE", sugar: "#FFFFFF", flour: "#F3EBDD", cornflour: "#FBF8F1", "black-pepper": "#3A3330" };
const PASTE: Record<string, string> = { "ginger-paste": "#D9B77A", "garlic-paste": "#E8DCC0", "onion-paste": "#D8B08A", yogurt: "#FAF7F0", "chili-paste": "#C83E22", "tomato-puree": "#C9372A" };
const LIQUID: Record<string, string> = { "mustard-oil": "#C9921A", oil: "#E2BD4F", ghee: "#F0C860", water: "#7CC0EA", "soy-sauce": "#3B2416", "rose-water": "#F3B6C4", vinegar: "#EDE3C8" };
export const Ico: React.FC<{ i: string; s?: number }> = ({ i, s = 90 }) => {
  if (PHOTO.has(i)) return <Img src={staticFile(`kitchen/_ing/${i}.png`)} style={{ width: s, height: s, objectFit: "contain", mixBlendMode: "multiply" }} />;
  if (PNG[i]) return <Img src={staticFile(`kitchen/_icons/${PNG[i]}.png`)} style={{ width: s, height: s, objectFit: "contain", filter: "drop-shadow(0 6px 10px rgba(0,0,0,.35))" }} />;
  const box = (ch: React.ReactNode) => <svg width={s} height={s} viewBox="0 0 100 100" style={{ flex: "none", filter: "drop-shadow(0 6px 10px rgba(0,0,0,.35))" }}>{ch}</svg>;
  if (POWDER[i] || PASTE[i]) {
    const c = POWDER[i] || PASTE[i];
    return box(<>
      <ellipse cx={50} cy={62} rx={42} ry={22} fill="#E9E4DA" /><path d="M8 60 Q50 98 92 60 L92 62 Q50 104 8 62 Z" fill="#C9C2B5" />
      {POWDER[i] ? <path d={`M18 60 Q50 ${22} 82 60 Q50 70 18 60 Z`} fill={c} /> : <ellipse cx={50} cy={59} rx={34} ry={14} fill={c} />}
      {POWDER[i] && <path d="M30 52 Q50 36 70 52" stroke="rgba(255,255,255,.35)" strokeWidth={3} fill="none" />}
      {PASTE[i] && <path d="M34 56 q8 -6 16 0 q8 6 16 0" stroke="rgba(0,0,0,.15)" strokeWidth={3} fill="none" />}
    </>);
  }
  if (LIQUID[i]) {
    const c = LIQUID[i];
    return box(<>
      <rect x={36} y={8} width={28} height={14} rx={4} fill="#6B4E2E" /><path d="M32 22 h36 l6 18 v48 q0 8 -8 8 h-32 q-8 0 -8 -8 v-48 Z" fill="rgba(255,255,255,.25)" stroke="rgba(255,255,255,.5)" strokeWidth={2} />
      <path d="M27 48 h46 v40 q0 6 -6 6 h-34 q-6 0 -6 -6 Z" fill={c} opacity={0.92} /><rect x={34} y={30} width={6} height={50} rx={3} fill="rgba(255,255,255,.4)" />
    </>);
  }
  switch (i) {
    case "cardamom": return box(<>{[[-14, 0], [12, -8], [4, 14]].map(([x, y], k) => <ellipse key={k} cx={50 + x} cy={52 + y} rx={11} ry={20} transform={`rotate(${k * 40 - 30} ${50 + x} ${52 + y})`} fill="#8DB25A" stroke="#5E7F35" strokeWidth={2.5} />)}</>);
    case "cinnamon": return box(<><rect x={14} y={38} width={72} height={20} rx={10} fill="#9A5A30" transform="rotate(-18 50 48)" /><rect x={18} y={54} width={64} height={16} rx={8} fill="#7E4524" transform="rotate(-10 50 62)" /></>);
    case "clove": return box(<>{[[-16, 6], [10, -6], [14, 16]].map(([x, y], k) => <g key={k} transform={`translate(${50 + x} ${50 + y}) rotate(${k * 50 - 40})`}><rect x={-3} y={-4} width={6} height={30} rx={3} fill="#4A2A1A" /><circle cx={0} cy={-8} r={8} fill="#5C3522" /></g>)}</>);
    case "bay-leaf": return box(<><path d="M18 76 Q20 30 80 20 Q78 66 18 76 Z" fill="#7C8F4A" stroke="#55682E" strokeWidth={3} /><path d="M22 72 Q50 46 76 24" stroke="#55682E" strokeWidth={2.5} fill="none" /></>);
    case "cumin-seed": case "whole-spice": return box(<>{Array.from({ length: 14 }, (_, k) => <ellipse key={k} cx={22 + rnd(k) * 56} cy={30 + rnd(k, 2) * 44} rx={3} ry={8} transform={`rotate(${rnd(k, 3) * 180} ${22 + rnd(k) * 56} ${30 + rnd(k, 2) * 44})`} fill="#7A5A30" />)}</>);
    case "beresta": return box(<>{Array.from({ length: 12 }, (_, k) => <path key={k} d={`M${20 + rnd(k) * 50} ${30 + rnd(k, 2) * 40} q10 -8 20 0`} stroke={k % 3 ? "#8A4A1A" : "#B5691F"} strokeWidth={6} fill="none" strokeLinecap="round" />)}</>);
    default: return box(<circle cx={50} cy={50} r={34} fill={K.saffron} />);
  }
};

/* ---------- background + chrome ---------- */
const Background: React.FC<{ spec: Spec; clip?: string; veil?: number }> = ({ spec, clip, veil = 0.72 }) => {
  const f = useCurrentFrame();
  const has = clip && (spec.clips || []).includes(clip);
  return (
    <AbsoluteFill style={{ background: K.bg }}>
      {has ? (
        <>
          <Loop durationInFrames={236}><OffthreadVideo src={staticFile(`kitchen/_clips/${clip}-h.mp4`)} muted style={{ position: "absolute", width: 1920, height: 1080, objectFit: "cover", filter: "blur(3px) saturate(1.1)" }} /></Loop>
          <AbsoluteFill style={{ background: `rgba(255,255,255,${Math.min(0.92, veil + 0.12)})` }} />
        </>
      ) : (
        <AbsoluteFill style={{ background: `radial-gradient(55% 60% at ${30 + 4 * Math.sin(f / 160)}% 30%, rgba(242,169,59,.10), transparent 70%), radial-gradient(50% 55% at 80% 85%, rgba(63,154,82,.07), transparent 70%), linear-gradient(180deg, #FFFFFF, ${K.bg2})` }} />
      )}
      
    </AbsoluteFill>
  );
};
const Chrome: React.FC<{ spec: Spec; type: string }> = ({ spec, type }) => (
  <>
    <div style={{ position: "absolute", left: 60, top: 42, fontFamily: BN, fontSize: 24, color: K.dim, display: "flex", gap: 14, alignItems: "center" }}>
      <span style={{ color: K.saffron, fontWeight: 700 }}>{spec.lessonNo}</span><span>·</span><span>{spec.chapter}</span>
    </div>
    {type !== "title" && <Img src={staticFile("brand/logo.png")} style={{ position: "absolute", right: 56, top: 36, height: 40, opacity: 0.85 }} />}
  </>
);
/* heat meter: 1–3 flames */
const Heat: React.FC<{ lv: number; s?: number }> = ({ lv, s = 1 }) => {
  const f = useCurrentFrame(); const name = ["", "কম আঁচ", "মাঝারি আঁচ", "বেশি আঁচ"][lv] || "";
  return (
    <div style={{ display: "flex", alignItems: "center", gap: 12 * s }}>
      <svg width={120 * s} height={50 * s} viewBox="0 0 120 50">
        {[0, 1, 2].map((k) => {
          const on = k < lv; const fl = 1 + 0.08 * Math.sin(f / 3 + k * 2);
          return <path key={k} transform={`translate(${20 + k * 40} 46) scale(${on ? fl : 0.8})`} d="M0 0 C-14 -4 -12 -22 0 -40 C12 -22 14 -4 0 0 Z" fill={on ? (lv === 3 ? "#F0602E" : lv === 2 ? "#F29A2E" : "#4D8FE0") : "rgba(31,26,22,.10)"} />;
        })}
      </svg>
      <span style={{ fontFamily: BN, fontSize: 30 * s, color: K.cream, fontWeight: 600 }}>{name}</span>
    </div>
  );
};
/* timer ring that fills while the step speaks; label = real cooking time */
const Timer: React.FC<{ p: number; label: string; s?: number }> = ({ p, label, s = 1 }) => {
  const R = 46, C = 2 * Math.PI * R;
  return (
    <div style={{ display: "flex", alignItems: "center", gap: 14 * s }}>
      <svg width={110 * s} height={110 * s} viewBox="0 0 110 110">
        <circle cx={55} cy={55} r={R} stroke="rgba(31,26,22,.10)" strokeWidth={10} fill="none" />
        <circle cx={55} cy={55} r={R} stroke={K.saffron} strokeWidth={10} fill="none" strokeDasharray={C} strokeDashoffset={C * (1 - Math.max(0, Math.min(1, p)))} strokeLinecap="round" transform="rotate(-90 55 55)" />
        <path d="M55 30 v26 l14 10" stroke={K.cream} strokeWidth={6} fill="none" strokeLinecap="round" />
      </svg>
      <span style={{ fontFamily: BN, fontSize: 40 * s, fontWeight: 700, color: K.cream }}>{label}</span>
    </div>
  );
};

/* ---------- scenes ---------- */
const Title: React.FC<P> = (p) => {
  const { s, spec } = p; const f = useCurrentFrame();
  const z = interpolate(f, [0, 400], [1.06, 1.0], clamp);
  const cid = s.clipUse || s.clip; const hero = cid && (spec.clips || []).includes(cid);
  return (
    <AbsoluteFill>
      {hero ? <AbsoluteFill style={{ transform: `scale(${z})` }}><Loop durationInFrames={236}><OffthreadVideo src={staticFile(`kitchen/_clips/${cid}-h.mp4`)} muted style={{ width: 1920, height: 1080, objectFit: "cover" }} /></Loop></AbsoluteFill> : (
        <AbsoluteFill style={{ alignItems: "flex-end", justifyContent: "center", paddingRight: 200 }}>
          <div style={{ transform: `scale(${z}) rotate(${f / 30}deg)` }}><Karahi size={620} color={s.color || "#B5651D"} oil={0.8} chunks={s.chunks || ["chicken", "potato"]} f={f} heat={2} /></div>
        </AbsoluteFill>
      )}
      <AbsoluteFill style={{ background: "linear-gradient(90deg, rgba(255,255,255,.97) 0%, rgba(255,255,255,.86) 42%, rgba(255,255,255,0) 72%)" }} />
      <div style={{ position: "absolute", left: 130, top: 250, width: 900 }}>
        <Fade at={4}><div style={{ fontFamily: HAND, fontSize: 38, color: K.saffron }}>{spec.part} · {spec.chapter}</div></Fade>
        <Fade at={10}><div style={{ fontFamily: BN, fontSize: 96, fontWeight: 800, color: K.cream, lineHeight: 1.15, margin: "16px 0 22px" }}>{spec.title}</div></Fade>
        {s.sub && <Fade at={18}><div style={{ fontFamily: BN, fontSize: 36, color: K.dim, lineHeight: 1.45 }}><Rich t={s.sub} /></div></Fade>}
        <Fade at={26} style={{ display: "flex", gap: 22, marginTop: 40 }}>
          {[["👥", spec.serves ? `${bn(spec.serves)} জনের জন্য` : ""], ["⏱", spec.time || ""], ["🔥", s.level || ""]].filter((x) => x[1]).map(([e, t], k) => (
            <div key={k} style={{ fontFamily: BN, fontSize: 30, color: K.cream, background: "#FFFFFF", border: `1px solid ${K.line}`, boxShadow: "0 6px 16px rgba(60,40,20,.08)", padding: "10px 22px", borderRadius: 40 }}>{e} {t}</div>
          ))}
        </Fade>
      </div>
      <Img src={staticFile("brand/logo.png")} style={{ position: "absolute", left: 130, bottom: 90, height: 52, opacity: 0.9 }} />
    </AbsoluteFill>
  );
};

/* mise en place — every ingredient with BD name + exact measure */
const Mise: React.FC<P> = (p) => {
  const { s } = p; const items: any[] = s.items || []; const cols = items.length > 10 ? 4 : 3;
  const per = Math.max(4, Math.floor((p.vo * 0.65) / Math.max(1, items.length)));
  return (
    <Box>
      <Head kicker={s.kicker || "মিজঁ আঁ প্লাস — সব হাতের কাছে"} t={s.head || "রান্নার আগে সব মেপে সাজিয়ে নিন"} size={52} />
      <div style={{ display: "grid", gridTemplateColumns: `repeat(${cols}, 1fr)`, gap: 18 }}>
        {items.map((it, k) => (
          <Pop key={k} at={LEAD + 8 + k * per}>
            <Card style={{ display: "flex", alignItems: "center", gap: 18, padding: "14px 20px" }} tint={it.g === "spice" ? K.turmeric : it.g === "main" ? K.chili : K.leaf}>
              <Ico i={it.i} s={96} />
              <div style={{ minWidth: 0 }}>
                <div style={{ fontFamily: BN, fontSize: 30, fontWeight: 700, color: K.cream, lineHeight: 1.2 }}>{it.n}</div>
                <div style={{ fontFamily: BN, fontSize: 28, color: K.saffron, fontWeight: 600 }}>{it.q}</div>
                {it.note && <div style={{ fontFamily: BN, fontSize: 21, color: K.dim }}>{it.note}</div>}
              </div>
            </Card>
          </Pop>
        ))}
      </div>
    </Box>
  );
};

/* top-down karahi with live contents */
const CH: Record<string, string> = { chicken: "#E9B98A", potato: "#F1D28A", onion: "#E8D7C2", tomato: "#D9452E", meat: "#8E3B26", fish: "#EDE3D0", prawn: "#F09068", egg: "#F7E6A4", greens: "#5E9E3E", capsicum: "#4DA34A", carrot: "#EF8A2B" };
const Karahi: React.FC<{ size?: number; color: string; oil: number; chunks: string[]; f: number; heat: number; drop?: { i: string; t: number; x?: number }[]; shine?: number; ghost?: boolean }> = ({ size = 640, color, oil, chunks, f, heat, drop = [], shine = 0, ghost }) => {
  const r = 250;
  return (
    <svg width={size} height={size} viewBox="0 0 640 640">
      <defs>
        <radialGradient id="kiron" cx="50%" cy="45%" r="55%"><stop offset="70%" stopColor="#2A2A2C" /><stop offset="92%" stopColor="#141416" /><stop offset="100%" stopColor="#3A3A3E" /></radialGradient>
        <radialGradient id="kfill" cx="45%" cy="40%" r="60%"><stop offset="0%" stopColor={color} stopOpacity={1} /><stop offset="100%" stopColor={color} stopOpacity={0.82} /></radialGradient>
        <radialGradient id="koil" cx="50%" cy="50%" r="50%"><stop offset="70%" stopColor="rgba(240,190,60,0)" /><stop offset="100%" stopColor="rgba(240,190,60,.7)" /></radialGradient>
        <clipPath id="kclip"><circle cx={320} cy={320} r={r - 26} /></clipPath>
      </defs>
      {!ghost && <>{/* handles */}
      <path d="M40 300 q-30 20 0 40 l40 0 0 -40 Z" fill="#1E1E20" /><path d="M600 300 q30 20 0 40 l-40 0 0 -40 Z" fill="#1E1E20" />
      <circle cx={320} cy={320} r={r + 30} fill="url(#kiron)" />
      <circle cx={320} cy={320} r={r} fill="#18181A" />
      <g clipPath="url(#kclip)">
        <circle cx={320} cy={320} r={r - 26} fill="url(#kfill)" />
        {chunks.map((c, j) => Array.from({ length: c === "onion" ? 22 : 9 }, (_, k) => {
          const a = rnd(k + j * 31, 1) * Math.PI * 2, d = 30 + rnd(k + j * 31, 2) * (r - 70), wob = 3 * Math.sin((f + k * 13) / (heat === 3 ? 4 : 9));
          const x = 320 + Math.cos(a) * d + wob, y = 320 + Math.sin(a) * d;
          return c === "onion"
            ? <path key={`${j}-${k}`} d={`M${x - 12} ${y} q12 -10 24 0`} stroke={CH.onion} strokeWidth={6} fill="none" strokeLinecap="round" opacity={0.9} />
            : <ellipse key={`${j}-${k}`} cx={x} cy={y} rx={c === "greens" ? 18 : 26} ry={c === "greens" ? 8 : 20} transform={`rotate(${rnd(k, 7) * 180} ${x} ${y})`} fill={CH[c] || "#C98A4A"} stroke="rgba(0,0,0,.18)" strokeWidth={3} />;
        }))}
        <circle cx={320} cy={320} r={r - 26} fill="url(#koil)" opacity={oil} />
        {/* bubbles */}
        {Array.from({ length: heat * 10 }, (_, k) => {
          const life = (f + k * 17) % 40, a = rnd(k, 9) * Math.PI * 2, d = rnd(k, 8) * (r - 50);
          return <circle key={k} cx={320 + Math.cos(a) * d} cy={320 + Math.sin(a) * d} r={2 + life / 8} fill="none" stroke="rgba(255,255,255,.45)" strokeWidth={2} opacity={1 - life / 40} />;
        })}
        {shine > 0 && <ellipse cx={250} cy={240} rx={90} ry={40} fill="rgba(255,255,255,.18)" opacity={shine} transform="rotate(-30 250 240)" />}
      </g></>}
      {/* steam */}
      {Array.from({ length: 6 }, (_, k) => {
        const life = (f + k * 23) % 90;
        return <path key={k} d={`M${200 + k * 50} ${200 - life * 2} q20 -20 0 -40 q-20 -20 0 -40`} stroke="rgba(255,255,255,.18)" strokeWidth={10} fill="none" strokeLinecap="round" opacity={Math.sin((life / 90) * Math.PI) * (heat / 3)} />;
      })}
      {/* ingredient dropping in */}
      {drop.map((d, k) => {
        // a small white bowl comes in over the karahi, tips, its contents pour in, then it leaves (real photo stays intact)
        const t = f - d.t; if (t < 0 || t > 40) return null;
        const y = interpolate(t, [0, 10, 32, 40], [-60, 90, 90, -40], { ...clamp, easing: ease });
        const rot = interpolate(t, [10, 18, 28, 34], [0, -55, -55, 0], clamp);
        const col = POWDER[d.i] || PASTE[d.i] || LIQUID[d.i] || "#C98A3A";
        return <g key={k} opacity={interpolate(t, [0, 4, 36, 40], [0, 1, 1, 0], clamp)}>
          {t > 16 && t < 34 && Array.from({ length: 10 }, (_, j) => {
            const tt = t - 16 - j * 1.2; if (tt < 0) return null;
            return <circle key={j} cx={300 + (d.x || 0) + (rnd(j, k) - 0.5) * 40} cy={150 + tt * 14} r={4 + rnd(j, k + 3) * 5} fill={col} opacity={Math.max(0, 1 - tt / 12)} />;
          })}
          <g transform={`translate(${240 + (d.x || 0)} ${y}) rotate(${rot} 65 65)`}><foreignObject width={130} height={130}>
            <div style={{ width: 130, height: 130, borderRadius: "50%", background: "#fff", boxShadow: "0 10px 24px rgba(0,0,0,.35)", display: "flex", alignItems: "center", justifyContent: "center", overflow: "hidden" }}><Ico i={d.i} s={118} /></div>
          </foreignObject></g></g>;
      })}
    </svg>
  );
};

/* the core teaching scene: one segment = one step (what goes in, how much, heat, minutes, done-sign) */
const Pot: React.FC<P> = (p) => {
  const { s } = p; const f = useCurrentFrame(); const k = segNow(p, f); const steps: any[] = s.steps || [];
  const cur = steps[Math.min(k, steps.length - 1)] || {}; const prev = steps[Math.max(0, Math.min(k, steps.length - 1) - 1)] || cur;
  const tStart = at(p, k), tEnd = at(p, k, 1);
  const mix = interpolate(f, [tStart, tStart + 40], [0, 1], clamp);
  const hexMix = (a: string, b: string, t: number) => { const pa = parseInt(a.slice(1), 16), pb = parseInt(b.slice(1), 16); const c = [16, 8, 0].map((sh) => Math.round(((pa >> sh) & 255) * (1 - t) + ((pb >> sh) & 255) * t)); return `rgb(${c.join(",")})`; };
  const color = hexMix(prev.color || "#3A2A1A", cur.color || "#3A2A1A", k === 0 ? 1 : mix);
  const chunks = Array.from(new Set(steps.slice(0, k + 1).flatMap((x) => x.chunks || [])));
  const drops = steps.flatMap((x, j) => (x.add || []).map((a: any, m: number) => ({ i: a.i, t: at(p, j) + 6 + m * 16, x: (m % 3) * 90 - 90 })));
  const done = steps.slice(0, k).flatMap((x) => x.add || []);
  return (
    <AbsoluteFill>
      <div style={{ position: "absolute", left: 70, top: 120 }}>
        {cur.img && (p.spec.potStates || []).includes(cur.img) ? (
          <div style={{ position: "relative", width: 800, height: 800 }}>
            {prev.img && prev.img !== cur.img && (p.spec.potStates || []).includes(prev.img) && <Img src={staticFile(`kitchen/_pot/${prev.img}.png`)} style={{ position: "absolute", inset: 0, width: 800, height: 800, objectFit: "contain", mixBlendMode: "multiply" }} />}
            <Img src={staticFile(`kitchen/_pot/${cur.img}.png`)} style={{ position: "absolute", inset: 0, width: 800, height: 800, objectFit: "contain", mixBlendMode: "multiply", opacity: k === 0 ? 1 : mix, transform: `rotate(${f / 50}deg)` }} />
            <div style={{ position: "absolute", inset: 0 }}><Karahi size={800} color="transparent" oil={0} chunks={[]} f={f} heat={cur.heat || 2} drop={drops} ghost /></div>
          </div>
        ) : <Karahi size={800} color={color} oil={cur.oil ?? 0.3} chunks={chunks as string[]} f={f} heat={cur.heat || 2} drop={drops} shine={cur.shine || 0} />}
      </div>
      {done.length > 0 && (
        <div style={{ position: "absolute", left: 90, width: 780, top: 915, display: "flex", flexWrap: "wrap", gap: 8, opacity: 0.8, justifyContent: "center" }}>
          <span style={{ fontFamily: BN, fontSize: 22, color: K.dim, marginRight: 6 }}>আগে দেওয়া হয়েছে:</span>
          {done.map((a: any, m: number) => <div key={m} style={{ display: "flex", alignItems: "center", gap: 4 }}><Ico i={a.i} s={34} />{done.length <= 6 && <span style={{ fontFamily: BN, fontSize: 19, color: K.dim }}>{a.n}</span>}</div>)}
        </div>
      )}
      {cur.lapse && <Fade at={tStart + 4} style={{ position: "absolute", left: 300, top: 110, fontFamily: HAND, fontSize: 40, color: "#fff", background: K.saffron, padding: "6px 22px", borderRadius: 30 }}>⏩ {cur.lapse}</Fade>}
      <div style={{ position: "absolute", left: 960, right: 90, top: 120, bottom: 120, display: "flex", flexDirection: "column", gap: 20 }}>
        <div style={{ fontFamily: HAND, fontSize: 34, color: K.saffron }}>{s.kicker || "কড়াইয়ে যা হচ্ছে"}</div>
        <Card style={{ padding: "26px 30px" }}>
          <div style={{ fontFamily: BN, fontSize: 26, color: K.dim, marginBottom: 6 }}>ধাপ {bn(k + 1)} / {bn(steps.length)}</div>
          <div style={{ fontFamily: BN, fontSize: 44, fontWeight: 700, color: K.cream, lineHeight: 1.25 }}><Rich t={cur.t || ""} /></div>
          {(cur.add || []).length > 0 && (
            <div style={{ display: "flex", flexWrap: "wrap", gap: 14, marginTop: 18 }}>
              {(cur.add || []).map((a: any, m: number) => { const sm = (cur.add || []).length > 3; return (
                <Pop key={`${k}-${m}`} at={tStart + 6 + m * 10}>
                  <div style={{ display: "flex", alignItems: "center", gap: 8, background: "rgba(242,169,59,.14)", border: `1.5px solid ${K.saffron}88`, borderRadius: 16, padding: sm ? "4px 12px 4px 6px" : "6px 16px 6px 8px" }}>
                    <Ico i={a.i} s={sm ? 48 : 70} /><div><div style={{ fontFamily: BN, fontSize: sm ? 22 : 26, color: K.cream, fontWeight: 600 }}>{a.n}</div><div style={{ fontFamily: BN, fontSize: sm ? 21 : 24, color: K.saffron, fontWeight: 700 }}>{a.q}</div></div>
                  </div>
                </Pop>
              ); })}
            </div>
          )}
        </Card>
        <div style={{ display: "flex", gap: 30, alignItems: "center" }}>
          <Heat lv={cur.heat || 2} />
          {cur.min && <Timer p={interpolate(f, [tStart, tEnd], [0, 1], clamp)} label={cur.min} s={0.8} />}
        </div>
        {cur.until && (
          <Fade at={at(p, k, 0.45)}>
            <div style={{ fontFamily: BN, fontSize: 32, color: K.cream, background: "rgba(76,179,106,.16)", border: `1.5px solid ${K.green}`, borderRadius: 18, padding: "12px 20px" }}>
              <span style={{ color: K.green, fontWeight: 700 }}>✓ বুঝবেন হয়েছে যখন: </span><Rich t={cur.until} />
            </div>
          </Fade>
        )}
      </div>
    </AbsoluteFill>
  );
};

/* real-looking action: full-screen Grok clip with step caption + HUD */
const Clip: React.FC<P> = (p) => {
  const { s, spec } = p; const f = useCurrentFrame(); const cid = s.clipUse || s.clip; const has = cid && (spec.clips || []).includes(cid);
  const z = interpolate(f, [0, 300], [1, 1.08], clamp);
  const photos: string[] = s.photos || [];
  return (
    <AbsoluteFill>
      {has ? <AbsoluteFill style={{ transform: `scale(${z})` }}><Loop durationInFrames={236}><OffthreadVideo src={staticFile(`kitchen/_clips/${cid}-h.mp4`)} muted style={{ width: 1920, height: 1080, objectFit: "cover" }} /></Loop></AbsoluteFill>
        : photos.length ? <AbsoluteFill style={{ background: `linear-gradient(180deg, #FFFFFF, ${K.bg2})` }}>
            {/* prep card: the real ingredient photos, slow push-in (used when the technique clip is not made yet) */}
            <div style={{ position: "absolute", left: 0, right: 0, top: 90, height: 640, display: "flex", alignItems: "center", justifyContent: "center", gap: 60, transform: `scale(${z})` }}>
              {photos.map((ph, k) => <Pop key={k} at={6 + k * 8}><div style={{ width: photos.length > 2 ? 400 : 560, height: photos.length > 2 ? 400 : 560, borderRadius: 40, background: "#fff", boxShadow: "0 24px 60px rgba(60,40,20,.12)", display: "flex", alignItems: "center", justifyContent: "center" }}><Ico i={ph} s={photos.length > 2 ? 360 : 500} /></div></Pop>)}
            </div>
          </AbsoluteFill>
        : <AbsoluteFill style={{ alignItems: "center", justifyContent: "center", background: "repeating-linear-gradient(45deg,#F4EFE7 0 40px,#EDE6DA 40px 80px)" }}><div style={{ fontFamily: BN, fontSize: 40, color: K.dim }}>🎬 ক্লিপ আসবে: {s.clip}</div></AbsoluteFill>}
      {(has || !photos.length) && <AbsoluteFill style={{ background: "linear-gradient(0deg, rgba(10,8,6,.88) 0%, rgba(10,8,6,.55) 22%, rgba(10,8,6,0) 48%)" }} />}
      <div style={{ position: "absolute", left: 90, right: 90, bottom: 150, display: "flex", alignItems: "flex-end", gap: 30 }}>
        <Fade at={6} style={{ flex: 1 }}>
          {s.kicker && <div style={{ fontFamily: HAND, fontSize: 34, color: K.saffron }}>{s.kicker}</div>}
          <div style={{ fontFamily: BN, fontSize: 52, fontWeight: 700, color: has ? "#fff" : K.ink, lineHeight: 1.25, textShadow: has ? "0 3px 16px rgba(0,0,0,.6)" : "none" }}><Rich t={s.head || ""} /></div>
        </Fade>
        {(s.heat || s.min) && (
          <Fade at={10}><div style={{ background: "rgba(255,255,255,.94)", borderRadius: 22, padding: "14px 22px", display: "flex", flexDirection: "column", gap: 8 }}>
            {s.heat && <Heat lv={s.heat} s={0.8} />}{s.min && <Timer p={interpolate(f, [LEAD, LEAD + p.vo], [0, 1], clamp)} label={s.min} s={0.6} />}
          </div></Fade>
        )}
      </div>
    </AbsoluteFill>
  );
};

/* doneness: under / right / over, three drawn swatches (or 3 small clips) */
const Cue: React.FC<P> = (p) => {
  const { s } = p; const opts: any[] = s.opts || [];
  return (
    <Box>
      <Head kicker={s.kicker || "চোখে দেখে বুঝুন"} t={s.head} size={52} />
      <div style={{ display: "flex", gap: 34, flex: 1 }}>
        {opts.map((o, k) => {
          const ok = o.ok; const tint = ok ? K.green : K.red;
          return (
            <Pop key={k} at={at(p, Math.min(k, p.s.seq.length - 1), k ? 0.1 : 0)} style={{ flex: 1 }}>
              <Card tint={tint} style={{ padding: 26, height: "100%", display: "flex", flexDirection: "column", alignItems: "center", gap: 18, border: `2.5px solid ${tint}` }}>
                <svg width={300} height={300} viewBox="0 0 300 300">
                  <circle cx={150} cy={150} r={140} fill="#2A2A2C" /><circle cx={150} cy={150} r={118} fill={o.color} />
                  {o.onion && Array.from({ length: 30 }, (_, j) => { const a = rnd(j, k + 1) * 6.28, d = rnd(j, k + 3) * 100; const x = 150 + Math.cos(a) * d, y = 150 + Math.sin(a) * d; return <path key={j} d={`M${x - 14} ${y} q14 -12 28 0`} stroke={o.onion} strokeWidth={7} fill="none" strokeLinecap="round" />; })}
                  {o.oil && <circle cx={150} cy={150} r={118} fill="none" stroke="rgba(240,190,60,.8)" strokeWidth={14} />}
                </svg>
                <div style={{ fontFamily: BN, fontSize: 38, fontWeight: 800, color: tint }}>{ok ? "✓ " : "✗ "}{o.t}</div>
                <div style={{ fontFamily: BN, fontSize: 27, color: K.cream, textAlign: "center", lineHeight: 1.4 }}><Rich t={o.d} /></div>
              </Card>
            </Pop>
          );
        })}
      </div>
    </Box>
  );
};

/* bawarchi secrets */
const Secret: React.FC<P> = (p) => {
  const { s } = p; const items: string[] = s.items || [];
  return (
    <Box>
      <Head kicker={s.kicker || "বাবুর্চির গোপন কথা"} t={s.head || "যে কথা রেসিপিতে লেখা থাকে না"} />
      <div style={{ display: "flex", flexDirection: "column", gap: 20 }}>
        {items.map((t, k) => (
          <Fade key={k} at={at(p, k)}>
            <Card style={{ padding: "20px 28px", display: "flex", gap: 22, alignItems: "center" }}>
              <div style={{ width: 62, height: 62, borderRadius: 31, background: K.saffron, color: K.ink, fontFamily: BN, fontWeight: 800, fontSize: 34, display: "flex", alignItems: "center", justifyContent: "center", flex: "none" }}>{bn(k + 1)}</div>
              <div style={{ fontFamily: BN, fontSize: 36, color: K.cream, lineHeight: 1.4 }}><Rich t={t} /></div>
            </Card>
          </Fade>
        ))}
      </div>
    </Box>
  );
};

const Mistake: React.FC<P> = (p) => {
  const { s } = p;
  const side = (ok: boolean, d: any, a: number) => (
    <Pop at={a} style={{ flex: 1 }}>
      <Card tint={ok ? K.green : K.red} style={{ padding: 30, border: `2.5px solid ${ok ? K.green : K.red}` }}>
        <div style={{ fontFamily: BN, fontSize: 40, fontWeight: 800, color: ok ? K.green : K.red, marginBottom: 14 }}>{ok ? "✓ ঠিক" : "✗ ভুল"}</div>
        <div style={{ fontFamily: BN, fontSize: 38, color: K.cream, fontWeight: 700, lineHeight: 1.3, marginBottom: 12 }}><Rich t={d.t} /></div>
        <div style={{ fontFamily: BN, fontSize: 30, color: K.dim, lineHeight: 1.45 }}><Rich t={d.d} /></div>
      </Card>
    </Pop>
  );
  return (
    <Box>
      <Head kicker={s.kicker || "সবচেয়ে বেশি যে ভুলটা হয়"} t={s.head} size={52} />
      <div style={{ display: "flex", gap: 34, alignItems: "flex-start" }}>{side(false, s.wrong, at(p, 0))}{side(true, s.right, at(p, Math.min(1, p.s.seq.length - 1)))}</div>
    </Box>
  );
};

const Ratio: React.FC<P> = (p) => {
  const { s } = p; const parts: any[] = s.parts || []; const tot = parts.reduce((n, x) => n + x.v, 0); const f = useCurrentFrame();
  const g = interpolate(f, [LEAD + 10, LEAD + 50], [0, 1], { ...clamp, easing: ease });
  const cols = [K.saffron, K.blue, K.chili, K.leaf, K.turmeric];
  return (
    <Box>
      <Head kicker={s.kicker || "মাপের সূত্র"} t={s.head} />
      <div style={{ display: "flex", height: 140, borderRadius: 24, overflow: "hidden", border: `2px solid ${K.line}` }}>
        {parts.map((x, k) => (
          <div key={k} style={{ width: `${(x.v / tot) * 100 * g}%`, background: cols[k % 5], display: "flex", alignItems: "center", justifyContent: "center", gap: 10 }}>
            <Ico i={x.i} s={70} /><span style={{ fontFamily: BN, fontSize: 40, fontWeight: 800, color: K.ink }}>{bn(x.v)}</span>
          </div>
        ))}
      </div>
      <div style={{ display: "flex", gap: 30, marginTop: 24 }}>
        {parts.map((x, k) => <Fade key={k} at={LEAD + 30 + k * 8}><div style={{ fontFamily: BN, fontSize: 32, color: K.cream }}><span style={{ color: cols[k % 5], fontWeight: 800 }}>■ </span>{x.n}</div></Fade>)}
      </div>
      {s.note && <Fade at={at(p, p.s.seq.length - 1)} style={{ marginTop: 40 }}><Card style={{ padding: "18px 26px" }}><div style={{ fontFamily: BN, fontSize: 32, color: K.cream }}><Rich t={s.note} /></div></Card></Fade>}
    </Box>
  );
};

/* scaling table: amounts for 4 / 10 / 20 / 50 people (numbers precomputed by the script) */
const Scale: React.FC<P> = (p) => {
  const { s } = p; const heads: string[] = s.heads || []; const rows: any[] = s.rows || [];
  return (
    <Box>
      <Head kicker={s.kicker || "বেশি মানুষের রান্না"} t={s.head || "দাওয়াতের হিসাব"} size={52} />
      <Card style={{ padding: "14px 10px" }}>
        <div style={{ display: "grid", gridTemplateColumns: `1.6fr repeat(${heads.length}, 1fr)`, rowGap: 6 }}>
          <div />{heads.map((h, k) => <div key={k} style={{ fontFamily: BN, fontSize: 30, fontWeight: 800, color: K.saffron, textAlign: "center", padding: 10 }}>{h}</div>)}
          {rows.map((r, k) => (
            <React.Fragment key={k}>
              <Fade at={LEAD + 10 + k * 8}><div style={{ display: "flex", alignItems: "center", gap: 12, fontFamily: BN, fontSize: 30, color: K.cream, padding: "8px 14px" }}><Ico i={r.i} s={48} />{r.n}</div></Fade>
              {r.v.map((x: string, j: number) => <Fade key={j} at={LEAD + 14 + k * 8 + j * 3}><div style={{ fontFamily: BN, fontSize: 30, color: K.cream, textAlign: "center", padding: "14px 6px", borderTop: `1px solid ${K.faint}` }}>{x}</div></Fade>)}
            </React.Fragment>
          ))}
        </div>
      </Card>
      {s.note && <Fade at={at(p, p.s.seq.length - 1)} style={{ marginTop: 22 }}><div style={{ fontFamily: BN, fontSize: 30, color: K.turmeric }}>⚠ <Rich t={s.note} /></div></Fade>}
    </Box>
  );
};

const Plate: React.FC<P> = (p) => {
  const { s, spec } = p; const f = useCurrentFrame(); const cid = s.clipUse || s.clip; const has = cid && (spec.clips || []).includes(cid);
  return (
    <AbsoluteFill>
      {has && <AbsoluteFill><Loop durationInFrames={236}><OffthreadVideo src={staticFile(`kitchen/_clips/${cid}-h.mp4`)} muted style={{ width: 1920, height: 1080, objectFit: "cover" }} /></Loop></AbsoluteFill>}
      <AbsoluteFill style={{ background: has ? "linear-gradient(90deg, rgba(255,255,255,.96) 0%, rgba(255,255,255,.75) 50%, rgba(255,255,255,0) 80%)" : "transparent" }} />
      <div style={{ position: "absolute", left: 130, top: 170, width: 860 }}>
        <Fade at={4}><div style={{ fontFamily: HAND, fontSize: 40, color: K.saffron }}>{s.kicker || "তৈরি!"}</div></Fade>
        <Fade at={10}><div style={{ fontFamily: BN, fontSize: 72, fontWeight: 800, color: K.cream, margin: "10px 0 30px" }}>{s.head || spec.title}</div></Fade>
        {(s.items || []).map((t: string, k: number) => (
          <Fade key={k} at={at(p, Math.min(k, p.s.seq.length - 1), 0.2) + k * 4}><div style={{ fontFamily: BN, fontSize: 34, color: K.cream, margin: "10px 0", display: "flex", gap: 14 }}><span style={{ color: K.green }}>✓</span><Rich t={t} /></div></Fade>
        ))}
        <Fade at={at(p, p.s.seq.length - 1)} style={{ marginTop: 40 }}>
          <div style={{ fontFamily: BN, fontSize: 30, color: K.dim }}>পরের পাঠ</div>
          <div style={{ fontFamily: BN, fontSize: 44, fontWeight: 700, color: K.saffron }}>{spec.next}</div>
        </Fade>
      </div>
      {!has && <div style={{ position: "absolute", right: 170, top: 230, transform: `rotate(${f / 40}deg)` }}><Karahi size={560} color={s.color || "#9A4A1E"} oil={0.9} chunks={s.chunks || ["chicken", "potato"]} f={f} heat={1} shine={0.6} /></div>}
    </AbsoluteFill>
  );
};

const MAP: Record<string, React.FC<P>> = { title: Title, mise: Mise, pot: Pot, clip: Clip, cue: Cue, secret: Secret, mistake: Mistake, ratio: Ratio, scale: Scale, plate: Plate };

/* subtitles from the current segment (digits as written in `sv`, else c) */
const Sub: React.FC<P> = (p) => {
  const f = useCurrentFrame(); const k = segNow(p, f); const g: any = p.s.seq[k]; if (!g) return null;
  const a = LEAD + p.st[k], b = a + segF(g); const o = interpolate(f, [a, a + 8, b - 4, b + 4], [0, 1, 1, 0], clamp);
  return <div style={{ position: "absolute", left: 260, right: 260, bottom: 30, textAlign: "center", opacity: o * 0.92 }}><span style={{ fontFamily: BN, fontSize: 27, color: "#fff", background: "rgba(0,0,0,.55)", padding: "6px 16px", borderRadius: 10, lineHeight: 1.6, boxDecorationBreak: "clone", WebkitBoxDecorationBreak: "clone" }}>{g.sv || g.c}</span></div>;
};

type Chunk = { s: Scene; from: number; to: number };
export const KitchenVideo: React.FC<{ spec: Spec }> = ({ spec }) => {
  let t = 18; const chunks: Chunk[] = spec.scenes.map((s) => { const a = t; t += sceneLen(s); return { s, from: a, to: t }; });
  return (
    <AbsoluteFill style={{ background: K.bg }}>
      {chunks.map(({ s, from, to }, i) => {
        const S = MAP[s.type]; const st = segStarts(s); const p: P = { s, spec, vo: voLen(s), st };
        return (
          <Sequence key={i} from={from} durationInFrames={to - from}>
            <SceneWrap len={to - from}>
              {s.type !== "title" && s.type !== "clip" && s.type !== "plate" && <Background spec={spec} clip={s.bg} />}
              {S ? <S {...p} /> : null}
              <Chrome spec={spec} type={s.type} />
              <Sub {...p} />
            </SceneWrap>
            {s.seq.map((g, k) => g.src ? <Sequence key={k} from={LEAD + st[k]}><Audio src={staticFile(`kitchen/${spec.id}/${g.src}`)} /></Sequence> : null)}
          </Sequence>
        );
      })}
    </AbsoluteFill>
  );
};
const SceneWrap: React.FC<{ len: number; children: React.ReactNode }> = ({ len, children }) => {
  const f = useCurrentFrame(); const o = interpolate(f, [0, 10, len - 10, len], [0, 1, 1, 0], clamp);
  return <AbsoluteFill style={{ opacity: o }}>{children}</AbsoluteFill>;
};
