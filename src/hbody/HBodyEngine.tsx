// AI University — "মানবদেহের ভেতরে — 3D ভ্রমণ" (human-body-3d) lesson engine (2026-12-09).
// Series look shared with the food / medicine 3D courses: deep-navy "inside the body" world.
// Grok clips (owner makes them: work/grok/human-body/HB-NN-*-h.mp4) play full screen; their LEFT THIRD is kept dark for our labels.
// Labels are OUR job. Anything anatomy-critical (chambers, valves, flow direction, colours) is ALSO drawn by us as a textbook
// diagram (Heart / Wall / Loops / Cycle / Vessels / BP / Plaque) — correct by construction, blood never blue
// (oxygenated = bright red, deoxygenated = dark red). Clip scenes may carry a `fallback` drawing.
// Speech: scene.seq = [{c: text}] — scripts/hbody_make.py voices each segment and writes f (frames) + src.
// Scenes: title · film · filmmark · heart · wall · loops · cycle · vessels · bp · plaque · art · steps · list · card · stat · table ·
//         trap · danger · myth · recap · quizQ · quizA · outro
import React from "react";
import { AbsoluteFill, Audio, Img, Loop, OffthreadVideo, Sequence, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig, Easing, delayRender, continueRender } from "remotion";
import { getLength, getPointAtLength } from "@remotion/paths";
import * as L from "lucide-react";
import { AnatomyView } from "./Anatomy3D";

export const K = {
  navy: "#06131F", navy2: "#0B2236", navy3: "#123150", ink: "#EEF4F9", dim: "rgba(238,244,249,.72)", faint: "rgba(238,244,249,.10)",
  line: "rgba(238,244,249,.16)", glass: "rgba(140,190,255,.07)", glassL: "rgba(160,205,255,.35)",
  gold: "#F5B841", goldL: "#FFE3A3", turm: "#F29E38", teal: "#35C2B0", tealL: "#9EEBDF", leaf: "#7CC86E", leafL: "#CDEFC6",
  tomato: "#F05D5E", tomatoL: "#FFC9C6", blood: "#D9383F", bloodD: "#8E1B2A", fat: "#F3D36B", sky: "#6FB7FF", plum: "#B18CFF", cream: "#FFF6E8",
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
export const bn = (n: number | string) => String(n).replace(/\d/g, (d) => "০১২৩৪৫৬৭৮৯"[+d]);
const pop = (f: number, fps: number, d: number) => spring({ frame: f - d, fps, config: { damping: 14, mass: 0.6 } });
const rnd = (i: number, s = 1) => { const a = Math.sin(i * 12.9898 + s * 78.233) * 43758.5453; return a - Math.floor(a); };

export type Seg = { c: string; f?: number; src?: string };
export type Scene = { type: string; seq: Seg[]; hold?: number; src?: string; clip?: string; [k: string]: any };
export type Spec = { id: string; course: string; module: string; lessonNo: string; title: string; next: string; clips?: string[]; scenes: Scene[] };
const LEAD = 14, TAIL = 18, GAP = 9;
const segF = (g: Seg) => g.f || Math.max(45, Math.round((g.c || "").length * 2.1));
const voLen = (s: Scene) => s.seq.reduce((n, g, i) => n + segF(g) + (i ? GAP : 0), 0);
const segStarts = (s: Scene) => s.seq.reduce<number[]>((a, g, i) => [...a, i ? a[i - 1] + segF(s.seq[i - 1]) + GAP : 0], []);
const sceneLen = (s: Scene) => LEAD + voLen(s) + (s.hold || 0) + TAIL;
export const hbodyLen = (spec: Spec) => spec.scenes.reduce((n, s) => n + sceneLen(s), 0) + 36;
type P = { s: Scene; spec: Spec; vo: number; st: number[] };
const v = (p: P, x: number) => LEAD + p.vo * x;
/** frame where segment k is x (0..1) of the way through */
const at = (p: P, k: number, x = 0) => {
  const kk = Math.max(0, Math.min(k, p.st.length - 1));
  return LEAD + (p.st[kk] || 0) + segF(p.s.seq[kk] || { c: "" }) * x;
};
const when = (p: P, o: { seg?: number; x?: number } | undefined, dflt: number) => (o && o.seg !== undefined ? at(p, o.seg, o.x || 0) : dflt);
const COL: Record<string, string> = { g: K.gold, t: K.teal, l: K.leaf, r: K.tomato, b: K.blood, y: K.fat, s: K.sky, p: K.plum, o: K.turm, w: "#fff" };
const PAL = [K.gold, K.teal, K.tomato, K.leaf, K.sky, K.plum, K.turm];

/* ---------- primitives ---------- */
const Fade: React.FC<{ at: number; children: React.ReactNode; style?: React.CSSProperties; y?: number; x?: number }> = ({ at: a, children, style, y = 18, x = 0 }) => {
  const f = useCurrentFrame(); const o = interpolate(f, [a, a + 14], [0, 1], { ...clamp, easing: ease });
  return <div style={{ opacity: o, transform: `translate(${(1 - o) * x}px, ${(1 - o) * y}px)`, ...style }}>{children}</div>;
};
const Pop: React.FC<{ at: number; children: React.ReactNode; style?: React.CSSProperties }> = ({ at: a, children, style }) => {
  const f = useCurrentFrame(); const { fps } = useVideoConfig(); const k = pop(f, fps, a);
  return <div style={{ opacity: Math.min(1, k * 1.4), transform: `scale(${0.7 + 0.3 * k})`, ...style }}>{children}</div>;
};
export const Rich: React.FC<{ t: string; style?: React.CSSProperties }> = ({ t, style }) => (
  <span style={style}>{String(t || "").split(/(\[[a-z]:[^\]]+\])/).filter(Boolean).map((x, i) => {
    const m = x.match(/^\[([a-z]):([^\]]+)\]$/);
    return m ? <span key={i} style={{ color: COL[m[1]] || K.gold, fontWeight: 700 }}>{m[2]}</span> : <span key={i}>{x}</span>;
  })}</span>
);
const Head: React.FC<{ t: string; at?: number; kicker?: string; size?: number; max?: number }> = ({ t, at: a = 2, kicker, size = 56, max }) => (
  <Fade at={a} style={{ marginBottom: 26, maxWidth: max }}>
    {kicker && <div style={{ fontFamily: BN, fontSize: 27, color: K.teal, fontWeight: 600, marginBottom: 6 }}>{kicker}</div>}
    <div style={{ fontFamily: BN, fontSize: size, fontWeight: 700, color: K.ink, lineHeight: 1.28 }}><Rich t={t} /></div>
  </Fade>
);
const Card: React.FC<{ children: React.ReactNode; style?: React.CSSProperties; tint?: string }> = ({ children, style, tint = K.teal }) => (
  <div style={{ background: "linear-gradient(160deg, rgba(255,255,255,.09), rgba(255,255,255,.035))", border: `1.5px solid ${tint}55`, borderRadius: 26, boxShadow: `0 24px 60px rgba(0,0,0,.35), inset 0 1px 0 rgba(255,255,255,.08)`, ...style }}>{children}</div>
);
const Num: React.FC<{ n: number; c: string; s?: number }> = ({ n, c, s = 52 }) => (
  <span style={{ width: s, height: s, borderRadius: s / 2, background: c, color: K.navy, display: "grid", placeItems: "center", fontFamily: BN, fontSize: s * 0.56, fontWeight: 800, flex: "none", boxShadow: `0 0 0 4px ${c}33` }}>{bn(n)}</span>
);
const ICON: Record<string, any> = {
  drop: L.Droplet, water: L.GlassWater, eat: L.Utensils, scale: L.Scale, eye: L.Eye, heart: L.HeartPulse, foot: L.Footprints, pulse: L.Activity,
  clock: L.Clock, tired: L.BatteryLow, wound: L.Bandage, test: L.TestTube, doctor: L.Stethoscope, salad: L.Salad, fish: L.Fish, egg: L.Egg,
  wheat: L.Wheat, fruit: L.Apple, fire: L.Flame, candy: L.Candy, soda: L.CupSoda, hand: L.Hand, family: L.Users, baby: L.Baby, ban: L.Ban,
  check: L.CircleCheck, warn: L.TriangleAlert, info: L.Info, brain: L.Brain, bean: L.Bean, walk: L.Footprints, gym: L.Dumbbell, soup: L.Soup,
  micro: L.Microscope, shield: L.ShieldCheck, spark: L.Sparkles, timer: L.Timer, toilet: L.Toilet, bone: L.Bone, pot: L.CookingPot, milk: L.Milk,
  leaf: L.Leaf, breath: L.Wind, sweat: L.Droplets, chest: L.HeartCrack, nosmoke: L.CigaretteOff, gauge: L.Gauge, wrist: L.Watch, count: L.Hash, phone: L.Phone, lungs: L.Wind, run: L.PersonStanding, carrot: L.Carrot, lemon: L.Citrus, sun: L.Sun, moon: L.Moon, hourglass: L.Hourglass, weight: L.Weight, sofa: L.Armchair, zap: L.Zap,
};
const Ico: React.FC<{ k?: string; c?: string; s?: number }> = ({ k, c = K.gold, s = 40 }) => { const I = ICON[k || "info"] || L.Info; return <I size={s} color={c} strokeWidth={2.2} />; };

/* ---------- background: deep navy "inside" world with drifting nutrient motes ---------- */
const MOTES = Array.from({ length: 34 }, (_, i) => ({ x: rnd(i) * 1920, y: rnd(i, 2) * 1080, r: 2 + rnd(i, 3) * 5, s: 0.15 + rnd(i, 4) * 0.45, c: [K.gold, K.teal, K.sky, K.turm][i % 4] }));
const Background: React.FC<{ spec: Spec; clip?: string; veil?: number; tone?: "calm" | "alert" }> = ({ spec, clip, veil = 0.8, tone = "calm" }) => {
  const f = useCurrentFrame();
  const has = clip && (spec.clips || []).includes(clip);
  const g1 = tone === "alert" ? "rgba(240,93,94,.20)" : "rgba(245,184,65,.13)", g2 = "rgba(53,194,176,.14)";
  return (
    <AbsoluteFill style={{ background: `radial-gradient(120% 90% at 70% 40%, ${K.navy2} 0%, ${K.navy} 70%)` }}>
      {has ? (
        <>
          <Loop durationInFrames={236}><OffthreadVideo src={staticFile(`hbody/_clips/${clip}-h.mp4`)} muted style={{ position: "absolute", width: 1920, height: 1080, objectFit: "cover", filter: "blur(3px) saturate(1.05)" }} /></Loop>
          <AbsoluteFill style={{ background: `linear-gradient(90deg, rgba(6,19,31,${Math.min(1, veil + 0.12)}) 0%, rgba(6,19,31,${veil}) 55%, rgba(6,19,31,${veil * 0.85}) 100%)` }} />
        </>
      ) : (
        <>
          <AbsoluteFill style={{ background: `radial-gradient(42% 50% at ${22 + 4 * Math.sin(f / 150)}% ${28 + 4 * Math.cos(f / 170)}%, ${g1}, transparent 70%), radial-gradient(40% 45% at ${80 + 4 * Math.cos(f / 160)}% ${74 + 4 * Math.sin(f / 140)}%, ${g2}, transparent 70%)` }} />
          <svg width={1920} height={1080} style={{ position: "absolute", inset: 0 }}>
            {MOTES.map((m, i) => {
              const y = ((m.y - f * m.s) % 1140 + 1140) % 1140 - 30, x = m.x + 18 * Math.sin((f + i * 37) / 80);
              return <circle key={i} cx={x} cy={y} r={m.r} fill={m.c} opacity={0.18 + 0.12 * Math.sin((f + i * 20) / 30)} />;
            })}
          </svg>
        </>
      )}
    </AbsoluteFill>
  );
};
/** left text column + right art panel layout used by most graphic scenes */
const Split: React.FC<{ left: React.ReactNode; right: React.ReactNode; lw?: number }> = ({ left, right, lw = 700 }) => (
  <>
    <div style={{ position: "absolute", left: 110, top: 150, width: lw, bottom: 150, display: "flex", flexDirection: "column", justifyContent: "center" }}>{left}</div>
    <div style={{ position: "absolute", left: 110 + lw + 40, right: 70, top: 120, bottom: 130 }}>{right}</div>
  </>
);
type Leg = { t: string; seg?: number; x?: number; c?: string; d?: string };
const Legend: React.FC<{ p: P; items: Leg[]; base?: number; size?: number }> = ({ p, items, base = 10, size = 36 }) => {
  const f = useCurrentFrame();
  const active = items.reduce((n, it, i) => (f >= when(p, it, base + i * 20) ? i : n), -1);
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
      {items.map((it, i) => {
        const c = it.c ? COL[it.c] || it.c : PAL[i % PAL.length];
        return (
          <Fade key={i} at={when(p, it, base + i * 20)} x={-24} y={0}>
            <div style={{ display: "flex", alignItems: "center", gap: 18, padding: "10px 18px 10px 10px", borderRadius: 22, background: i === active ? "rgba(255,255,255,.10)" : "rgba(255,255,255,.04)", border: `1.5px solid ${i === active ? c : "transparent"}` }}>
              <Num n={i + 1} c={c} s={size + 10} />
              <div>
                <div style={{ fontFamily: BN, fontSize: size, fontWeight: 700, color: K.ink, lineHeight: 1.25 }}><Rich t={it.t} /></div>
                {it.d && <div style={{ fontFamily: BN, fontSize: size * 0.7, color: K.dim, lineHeight: 1.35, marginTop: 2 }}><Rich t={it.d} /></div>}
              </div>
            </div>
          </Fade>
        );
      })}
    </div>
  );
};

/* =====================================================================================
   HEART ART — our own textbook (NCTB-style) frontal section, drawn so it is ALWAYS anatomically right.
   viewBox 600×640. Viewer's LEFT = the body's RIGHT side (standard textbook view).
   Deoxygenated blood = DARK RED, oxygenated = BRIGHT RED. Never blue.
   ===================================================================================== */
const OXY = "#FF4D52", OXYL = "#E2353C", DEO = "#B42A40", DEOL = "#7A1528", MUS = "#B9555B", MUS2 = "#8E3A44", CAV = "#2A0D17";
const H = {
  outline: "M 165 205 C 128 250 122 330 150 372 C 150 450 230 545 352 612 C 430 560 476 470 474 382 C 476 320 462 262 440 222 C 420 196 380 190 350 205 L 260 205 C 230 190 190 188 165 205 Z",
  rv: "M 168 362 L 288 362 C 292 430 296 490 302 540 C 236 505 178 445 168 362 Z",
  lv: "M 324 362 L 430 362 C 436 430 408 505 352 566 C 338 505 328 430 324 362 Z",
  aoChan: "M 320 364 L 352 364 L 350 205 L 318 205 Z",
  paChan: "M 262 364 L 298 364 L 300 210 L 268 214 Z",
  aorta: "M 336 362 C 336 300 318 230 314 165 C 308 95 380 58 440 78 C 490 94 500 140 498 200 L 498 340",
  pa: "M 281 360 C 282 290 284 230 300 192 C 316 152 360 142 410 150 L 540 170",
  paL: "M 332 150 C 300 138 232 138 160 148",
  svc: "M 196 28 L 196 226",
  ivc: "M 176 640 L 176 352",
  pv1: "M 596 258 L 440 270", pv2: "M 596 312 L 444 302",
  corR: "M 316 232 C 250 250 168 300 158 380 C 160 440 210 520 282 572",
  corL: "M 352 232 C 420 250 468 300 470 362",
  lad: "M 352 234 C 344 330 344 460 354 600",
  his: "M 275 342 L 306 378", bL: "M 310 380 C 318 450 332 520 352 588", bR: "M 304 380 C 296 450 300 510 302 546",
  pkL: "M 352 588 C 404 560 452 470 462 382", pkR: "M 302 546 C 240 520 172 450 160 382",
  flowSVC: "M 196 20 L 196 236 C 200 285 216 322 230 352 C 234 400 240 445 252 470 C 270 440 280 400 281 360 C 282 290 284 230 300 192 C 316 152 360 142 410 150 L 560 172",
  flowIVC: "M 176 650 L 176 360 C 190 334 214 334 230 352 C 234 400 240 445 252 470 C 270 440 280 400 281 360 C 282 290 284 230 300 192 C 316 152 360 142 410 150 L 560 172",
  flowO1: "M 600 258 L 440 272 C 412 296 392 322 384 352 C 380 410 376 465 372 505 C 350 470 338 420 336 362 C 336 300 318 230 314 165 C 308 95 380 58 440 78 C 490 94 500 140 498 200 L 498 350",
  flowO2: "M 600 312 L 444 302 C 412 310 392 330 384 352 C 380 410 376 465 372 505 C 350 470 338 420 336 362 C 336 300 318 230 314 165 C 308 95 380 58 440 78 C 490 94 500 140 498 200 L 498 350",
};
// where each part's number badge sits [x, y, ring radius]
const HA: Record<string, [number, number, number]> = {
  ra: [205, 282, 58], la: [402, 286, 52], rv: [228, 432, 58], lv: [382, 452, 58], septum: [313, 470, 34], tri: [232, 370, 46], bi: [383, 370, 44],
  pulv: [281, 216, 26], aov: [335, 222, 26], aorta: [430, 76, 40], pa: [480, 162, 34], svc: [196, 92, 34], ivc: [176, 598, 34], pv: [548, 284, 44],
  coronary: [162, 330, 36], sa: [198, 232, 22], av: [276, 342, 22], his: [306, 420, 28], wallLV: [456, 430, 30], wallRV: [157, 420, 26], apex: [352, 598, 30],
  chordae: [236, 436, 34], chordaeL: [388, 446, 34],
};
const Particles: React.FC<{ d: string; n: number; c: string; speed: number; f: number; a: number; r?: number }> = ({ d, n, c, speed, f, a, r = 7 }) => {
  if (a <= 0) return null;
  const len = getLength(d);
  return <g opacity={a}>{Array.from({ length: n }, (_, i) => {
    const s = ((f * speed + (i * len) / n) % len + len) % len, pt = getPointAtLength(d, s);
    return <g key={i}><circle cx={pt.x} cy={pt.y} r={r * 1.9} fill={c} opacity={0.22} /><circle cx={pt.x} cy={pt.y} r={r} fill={c} stroke="rgba(255,255,255,.55)" strokeWidth={1.2} /></g>;
  })}</g>;
};
// leaflet: hinge (hx,hy) → tip; open = hangs into the ventricle, closed = flat across the opening
const Leaf: React.FC<{ hx: number; hy: number; dir: number; len: number; open: number; c?: string }> = ({ hx, hy, dir, len, open, c = "#F6D7C9" }) => {
  const ang = dir > 0 ? 8 + 62 * open : 180 - (8 + 62 * open);
  const tx = hx + len * Math.cos((ang * Math.PI) / 180), ty = hy + len * Math.sin((ang * Math.PI) / 180);
  const mx = (hx + tx) / 2 + 6 * dir, my = (hy + ty) / 2 - 4;
  return <path d={`M ${hx} ${hy} Q ${mx} ${my} ${tx} ${ty}`} stroke={c} strokeWidth={7} strokeLinecap="round" fill="none" />;
};
type HeartOpt = { p: P; legend?: (Leg & { k?: string })[]; flow?: "right" | "left" | "both" | "none"; flowSeg?: number; beat?: boolean; valves?: "open" | "closed" | "beat"; signal?: { sa?: number; av?: number; his?: number; purk?: number }; walls?: number; coronary?: boolean | number; w?: number };
const Heart: React.FC<HeartOpt> = ({ p, legend = [], flow = "none", flowSeg, beat, valves = "open", signal, walls, coronary, w = 560 }) => {
  const f = useCurrentFrame();
  // 75 beats/min at 30 fps → one cycle = 24 frames = 0.8 s: atrial systole 0.1 s, ventricular systole 0.3 s, diastole 0.4 s
  const ct = beat ? ((f % 24) / 24) * 0.8 : 0.6;
  const atrS = beat && ct < 0.1 ? Math.sin((ct / 0.1) * Math.PI) : 0;
  const venS = beat && ct >= 0.1 && ct < 0.4 ? Math.sin(((ct - 0.1) / 0.3) * Math.PI) : 0;
  const avOpen = valves === "closed" ? 0 : valves === "open" ? 1 : ct >= 0.1 && ct < 0.4 ? 0 : 1;
  const slOpen = valves === "beat" ? (ct >= 0.12 && ct < 0.4 ? 1 : 0) : 0;
  const f0 = flowSeg !== undefined ? at(p, flowSeg) : 6;
  const fa = flow === "none" ? 0 : interpolate(f, [f0, f0 + 20], [0, 1], clamp);
  const shown = legend.map((it, i) => ({ it, i, t: when(p, it, 12 + i * 20) })).filter((x) => x.it.k);
  const cur = shown.reduce((n: any, x) => (f >= x.t ? x : n), null);
  const lit = (k: string) => shown.some((x) => x.it.k === k && f >= x.t);
  const act = (k: string) => !!cur && cur.it.k === k;
  const glowK = (k: string) => (act(k) ? 1 : lit(k) ? 0.45 : 0);
  const colOf = (k: string) => { const x = shown.find((y) => y.it.k === k); return x ? (x.it.c ? COL[x.it.c] || x.it.c : PAL[x.i % PAL.length]) : K.gold; };
  const sc = (cx: number, cy: number, s: number) => `translate(${cx} ${cy}) scale(${1 - s}) translate(${-cx} ${-cy})`;
  const sig = (seg: number | undefined, dur = 18) => (seg === undefined ? 0 : interpolate(f, [at(p, seg), at(p, seg) + dur], [0, 1], clamp));
  const sigPath = (d: string, k: number, c = K.goldL) => {
    if (k <= 0) return null;
    const len = getLength(d), pt = getPointAtLength(d, Math.max(0.01, Math.min(len - 0.01, len * Math.min(1, k))));
    return <g><path d={d} stroke={c} strokeWidth={6} fill="none" strokeDasharray={`${len * Math.min(1, k)} ${len}`} strokeLinecap="round" /><path d={d} stroke={c} strokeWidth={16} fill="none" strokeDasharray={`${len * Math.min(1, k)} ${len}`} opacity={0.3} filter="url(#hglow)" /><circle cx={pt.x} cy={pt.y} r={k < 1 ? 11 : 0} fill="#fff" /></g>;
  };
  const corA = coronary === true ? 1 : typeof coronary === "number" ? sig(coronary, 30) : lit("coronary") ? 1 : 0;
  const wallA = walls !== undefined ? sig(walls, 24) : lit("wallLV") ? 1 : 0;
  const chamberGlow = (k: string, el: React.ReactElement) => glowK(k) > 0 ? React.cloneElement(el as any, { fill: "none", stroke: colOf(k), strokeWidth: 6, opacity: glowK(k) }) : null;
  return (
    <svg width={w} height={(w * 680) / 480} viewBox="130 -10 480 680" style={{ overflow: "visible" }}>
      <defs>
        <filter id="hglow" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="6" /></filter>
        <radialGradient id="hmus" cx="45%" cy="40%" r="70%"><stop offset="0%" stopColor="#D8777A" /><stop offset="70%" stopColor={MUS} /><stop offset="100%" stopColor={MUS2} /></radialGradient>
        <pattern id="hstri" width="14" height="14" patternUnits="userSpaceOnUse" patternTransform="rotate(35)"><line x1="0" y1="0" x2="0" y2="14" stroke="rgba(255,255,255,.08)" strokeWidth="3" /></pattern>
      </defs>
      {/* vessels behind the heart */}
      <path d={H.aorta} stroke={OXYL} strokeWidth={48} fill="none" strokeLinecap="round" />
      <path d={H.aorta} stroke={OXY} strokeWidth={22} fill="none" strokeLinecap="round" opacity={0.5} />
      <path d={H.paL} stroke={DEOL} strokeWidth={30} fill="none" strokeLinecap="round" opacity={0.85} />
      <path d={H.ivc} stroke={DEOL} strokeWidth={40} fill="none" />
      <path d={H.pv1} stroke={OXYL} strokeWidth={24} fill="none" /><path d={H.pv2} stroke={OXYL} strokeWidth={24} fill="none" />
      <path d={H.svc} stroke={DEOL} strokeWidth={42} fill="none" />
      {/* the muscle */}
      <path d={H.outline} fill="url(#hmus)" stroke="#F2B3A8" strokeWidth={3} />
      <path d={H.outline} fill="url(#hstri)" />
      {wallA > 0 && <g opacity={wallA}>
        <path d="M 150 372 C 150 450 230 545 302 586" stroke={K.sky} strokeWidth={10} fill="none" strokeLinecap="round" />
        <path d="M 474 382 C 476 470 430 560 352 612" stroke={K.gold} strokeWidth={26} fill="none" strokeLinecap="round" opacity={0.9} />
      </g>}
      {/* chambers (squeeze on the beat) */}
      <g transform={sc(205, 282, atrS * 0.07)}><ellipse cx={205} cy={282} rx={52} ry={66} fill={CAV} /></g>
      <g transform={sc(402, 288, atrS * 0.07)}><ellipse cx={402} cy={288} rx={50} ry={58} fill={CAV} /></g>
      <rect x={188} y={340} width={84} height={26} fill={CAV} opacity={avOpen} />
      <rect x={342} y={340} width={80} height={26} fill={CAV} opacity={avOpen} />
      <g transform={sc(235, 450, venS * 0.06)}><path d={H.rv} fill={CAV} /></g>
      <g transform={sc(376, 460, venS * 0.06)}><path d={H.lv} fill={CAV} /></g>
      <path d={H.paChan} fill={CAV} /><path d={H.aoChan} fill={CAV} />
      {fa > 0 && <g opacity={0.34 * fa}>
        <ellipse cx={205} cy={282} rx={50} ry={64} fill={DEO} /><path d={H.rv} fill={DEO} /><path d={H.paChan} fill={DEO} />
        <ellipse cx={402} cy={288} rx={48} ry={56} fill={OXY} /><path d={H.lv} fill={OXY} /><path d={H.aoChan} fill={OXY} />
      </g>}
      {chamberGlow("ra", <ellipse cx={205} cy={282} rx={52} ry={66} />)}{chamberGlow("la", <ellipse cx={402} cy={288} rx={50} ry={58} />)}
      {chamberGlow("rv", <path d={H.rv} />)}{chamberGlow("lv", <path d={H.lv} />)}
      {glowK("septum") > 0 && <path d="M 290 362 C 296 440 304 500 318 556 L 338 552 C 330 500 326 430 322 362 Z" fill={colOf("septum")} opacity={0.75 * glowK("septum")} />}
      {/* pulmonary trunk crosses IN FRONT of the ascending aorta */}
      <path d={H.pa} stroke={DEOL} strokeWidth={36} fill="none" strokeLinecap="round" />
      <path d={H.pa} stroke={DEO} strokeWidth={18} fill="none" strokeLinecap="round" opacity={0.6} />
      {/* papillary muscles + chordae tendineae */}
      {[[214, 478], [258, 486], [372, 492], [404, 484]].map(([x, y], i) => <ellipse key={i} cx={x} cy={y} rx={11} ry={20} fill={MUS2} />)}
      {[[214, 478, 214, 370 + 26 * avOpen], [258, 486, 250, 372 + 24 * avOpen], [236, 482, 232, 375 + 24 * avOpen], [372, 492, 370, 370 + 26 * avOpen], [404, 484, 396, 372 + 24 * avOpen]].map(([x1, y1, x2, y2], i) =>
        <line key={i} x1={x1} y1={y1 - 18} x2={x2} y2={y2} stroke="#F6E3D8" strokeWidth={2} opacity={0.75} />)}
      {/* AV valves: tricuspid 3 cusps (heart's right = viewer's left), bicuspid/mitral 2 cusps */}
      <Leaf hx={190} hy={352} dir={1} len={42} open={avOpen} /><Leaf hx={232} hy={350} dir={1} len={30} open={avOpen} c="#EFC8B8" /><Leaf hx={272} hy={352} dir={-1} len={42} open={avOpen} />
      <Leaf hx={342} hy={352} dir={1} len={46} open={avOpen} /><Leaf hx={422} hy={352} dir={-1} len={46} open={avOpen} />
      {/* semilunar valves at the two exits */}
      {[[281, 214], [335, 214]].map(([x, y], i) => <g key={i}>
        <path d={`M ${x - 16} ${y} Q ${x - 8} ${y + 14 - 22 * slOpen} ${x} ${y}`} stroke="#F6D7C9" strokeWidth={5} fill="none" />
        <path d={`M ${x} ${y} Q ${x + 8} ${y + 14 - 22 * slOpen} ${x + 16} ${y}`} stroke="#F6D7C9" strokeWidth={5} fill="none" />
      </g>)}
      {corA > 0 && <g opacity={corA}>
        {[H.corR, H.corL, H.lad].map((d, i) => <g key={i}><path d={d} stroke={OXY} strokeWidth={14} fill="none" opacity={0.35} filter="url(#hglow)" /><path d={d} stroke={OXY} strokeWidth={5} fill="none" strokeLinecap="round" /></g>)}
      </g>}
      {signal && <g>
        {sigPath("M 198 232 C 230 250 250 300 276 342", sig(signal.sa, 30))}
        {sigPath("M 198 232 C 280 220 360 240 420 280", sig(signal.sa, 30))}
        {sigPath(H.his, sig(signal.his, 14))}
        {sigPath(H.bL, sig(signal.his, 26))}{sigPath(H.bR, sig(signal.his, 26))}
        {sigPath(H.pkL, sig(signal.purk, 22))}{sigPath(H.pkR, sig(signal.purk, 22))}
        {([["sa", signal.sa], ["av", signal.av]] as [string, number | undefined][]).map(([k, sg]) => { const a = sig(sg, 10); if (!a) return null; const [x, y] = HA[k]; const t = (f % 30) / 30;
          return <g key={k} opacity={a}><circle cx={x} cy={y} r={12 + 20 * t} fill="none" stroke={K.gold} strokeWidth={3} opacity={1 - t} /><circle cx={x} cy={y} r={11} fill={K.goldL} stroke="#fff" strokeWidth={2} /></g>; })}
      </g>}
      <Particles d={H.flowSVC} n={9} c={DEO} speed={4.2} f={f} a={flow === "right" || flow === "both" ? fa : 0} />
      <Particles d={H.flowIVC} n={9} c={DEO} speed={4.2} f={f + 40} a={flow === "right" || flow === "both" ? fa : 0} />
      <Particles d={H.flowO1} n={9} c={OXY} speed={4.6} f={f} a={flow === "left" || flow === "both" ? fa : 0} />
      <Particles d={H.flowO2} n={9} c={OXY} speed={4.6} f={f + 30} a={flow === "left" || flow === "both" ? fa : 0} />
      {shown.map(({ it, i, t }) => {
        const k = interpolate(f, [t - 4, t + 10], [0, 1], { ...clamp, easing: ease }); if (k <= 0 || !HA[it.k!]) return null;
        const [x, y, r] = HA[it.k!], c = it.c ? COL[it.c] || it.c : PAL[i % PAL.length], on = act(it.k!), pulse = on ? (f % 40) / 40 : 0;
        return <g key={i} opacity={k}>
          {on && <circle cx={x} cy={y} r={r + 22 * pulse} fill="none" stroke={c} strokeWidth={4} opacity={1 - pulse} />}
          <circle cx={x} cy={y} r={r} fill="none" stroke={c} strokeWidth={on ? 5 : 3} strokeDasharray="9 7" opacity={on ? 1 : 0.6} />
          <circle cx={x + r * 0.72} cy={y - r * 0.72} r={20} fill={c} stroke={K.navy} strokeWidth={3} />
          <text x={x + r * 0.72} y={y - r * 0.72 + 8} textAnchor="middle" fontFamily={BN} fontWeight={800} fontSize={24} fill={K.navy}>{bn(i + 1)}</text>
        </g>;
      })}
      <text x={300} y={658} textAnchor="middle" fontFamily={BN} fontSize={19} fill={K.dim}>পাঠ্যবইয়ের মতো সামনে থেকে দেখা · ছবির বাঁ দিক = দেহের ডান দিক</text>
    </svg>
  );
};

/* ---------- heart wall: pericardium + 3 layers ---------- */
const Wall: React.FC<{ p: P; legend: (Leg & { k?: string })[] }> = ({ p, legend }) => {
  const f = useCurrentFrame();
  const t = legend.map((it, i) => when(p, it, 12 + i * 20));
  const curI = t.reduce((n, x, i) => (f >= x ? i : n), -1);
  const idx = (k: string) => legend.findIndex((x) => x.k === k);
  const band = (k: string, y: number, h: number, fill: string, extra?: React.ReactNode) => {
    const i = idx(k), c = i >= 0 ? (legend[i].c ? COL[legend[i].c!] : PAL[i % PAL.length]) : K.dim;
    const o = i < 0 ? 0.5 : i === curI ? 1 : f >= t[i] ? 0.8 : 0.4;
    return <g key={k} opacity={o}>
      <path d={`M 40 ${y} C 300 ${y - 50} 600 ${y - 50} 860 ${y} L 860 ${y + h} C 600 ${y + h - 50} 300 ${y + h - 50} 40 ${y + h} Z`} fill={fill} stroke={i === curI ? c : "transparent"} strokeWidth={5} />
      {extra}
      {i >= 0 && f >= t[i] && <g><circle cx={890} cy={y + h / 2} r={22} fill={c} stroke={K.navy} strokeWidth={3} /><text x={890} y={y + h / 2 + 8} textAnchor="middle" fontFamily={BN} fontWeight={800} fontSize={24} fill={K.navy}>{bn(i + 1)}</text></g>}
    </g>;
  };
  return (
    <svg width="100%" height="100%" viewBox="0 0 930 640">
      {band("peri", 40, 34, "#E9D9C9")}
      {band("fluid", 74, 30, "rgba(160,215,255,.28)")}
      {band("epi", 104, 32, "#F1BBA6")}
      {band("myo", 136, 250, MUS, <g>{Array.from({ length: 22 }, (_, i) => <path key={i} d={`M ${60 + i * 38} ${150 + (i % 3) * 8} c 20 60 -10 120 10 190`} stroke="rgba(255,255,255,.12)" strokeWidth={6} fill="none" />)}</g>)}
      {band("endo", 386, 28, "#F6D7C9")}
      <path d="M 40 414 C 300 364 600 364 860 414 L 860 640 L 40 640 Z" fill={CAV} />
      <Particles d="M 40 540 C 300 500 600 500 900 540" n={10} c={OXY} speed={3} f={f} a={1} />
      <text x={450} y={615} textAnchor="middle" fontFamily={BN} fontSize={26} fill={K.dim}>প্রকোষ্ঠের ভেতরে রক্ত</text>
    </svg>
  );
};

/* ---------- double circulation: lungs (top) · heart (middle) · body (bottom) ---------- */
const Loops: React.FC<{ p: P; smallSeg?: number; bigSeg?: number }> = ({ p, smallSeg = 0, bigSeg = 1 }) => {
  const f = useCurrentFrame();
  const a1 = interpolate(f, [at(p, smallSeg), at(p, smallSeg) + 20], [0, 1], clamp), a2 = interpolate(f, [at(p, bigSeg), at(p, bigSeg) + 20], [0, 1], clamp);
  const sUp = "M 250 300 C 250 220 230 170 230 120", sDown = "M 450 120 C 450 170 430 220 430 300";
  const bDown = "M 470 400 C 560 430 640 470 640 560", bUp = "M 140 560 C 140 470 200 430 230 400";
  const box = (x: number, y: number, w: number, h: number, t: string, c: string, a: number) => <g opacity={a}><rect x={x} y={y} width={w} height={h} rx={30} fill="rgba(255,255,255,.06)" stroke={c} strokeWidth={3} /><text x={x + w / 2} y={y + h / 2 + 12} textAnchor="middle" fontFamily={BN} fontSize={36} fontWeight={700} fill={K.ink}>{t}</text></g>;
  const tube = (d: string, c: string, a: number) => <path d={d} stroke={c} strokeWidth={26} fill="none" strokeLinecap="round" opacity={a} />;
  return (
    <svg width="100%" height="100%" viewBox="0 0 780 700">
      {box(170, 20, 340, 100, "ফুসফুস", K.sky, Math.max(a1, 0.25))}
      {box(100, 560, 580, 110, "সারা দেহ (কোষ)", K.leaf, Math.max(a2, 0.25))}
      {tube(sUp, DEO, a1)}{tube(sDown, OXYL, a1)}{tube(bDown, OXYL, a2)}{tube(bUp, DEO, a2)}
      <g><path d="M 340 300 L 230 300 C 200 300 190 330 190 360 C 190 420 260 460 340 500 Z" fill={DEOL} stroke="#F2B3A8" strokeWidth={3} />
        <path d="M 340 300 L 450 300 C 480 300 490 330 490 360 C 490 420 420 460 340 500 Z" fill={OXYL} stroke="#F2B3A8" strokeWidth={3} />
        <line x1={340} y1={300} x2={340} y2={500} stroke="#F2B3A8" strokeWidth={6} />
        <text x={262} y={392} textAnchor="middle" fontFamily={BN} fontSize={24} fontWeight={700} fill="#fff">ডান দিক</text>
        <text x={418} y={392} textAnchor="middle" fontFamily={BN} fontSize={24} fontWeight={700} fill="#fff">বাম দিক</text></g>
      <Particles d={sUp} n={4} c={DEO} speed={2.4} f={f} a={a1} /><Particles d={sDown} n={4} c={OXY} speed={2.4} f={f} a={a1} />
      <Particles d={bDown} n={5} c={OXY} speed={2.6} f={f} a={a2} /><Particles d={bUp} n={5} c={DEO} speed={2.6} f={f} a={a2} />
      <g opacity={a1}><rect x={520} y={170} width={250} height={70} rx={20} fill={K.sky} /><text x={645} y={216} textAnchor="middle" fontFamily={BN} fontSize={28} fontWeight={700} fill={K.navy}>ছোট চক্র · ফুসফুসীয়</text></g>
      <g opacity={a2}><rect x={10} y={440} width={190} height={92} rx={20} fill={K.leaf} /><text x={105} y={478} textAnchor="middle" fontFamily={BN} fontSize={26} fontWeight={700} fill={K.navy}>বড় চক্র</text><text x={105} y={512} textAnchor="middle" fontFamily={BN} fontSize={22} fontWeight={600} fill={K.navy}>দেহ (সিস্টেমিক)</text></g>
    </svg>
  );
};

/* ---------- cardiac cycle wheel: 0.8 s = atrial systole 0.1 + ventricular systole 0.3 + diastole 0.4 ---------- */
const Cycle: React.FC<{ p: P; parts?: number[] }> = ({ p, parts = [0, 1, 2] }) => {
  const f = useCurrentFrame();
  const segs = [{ a: 0, b: 0.1, t: "অলিন্দের সিস্টোল", d: "০.১ সে.", c: K.gold }, { a: 0.1, b: 0.4, t: "নিলয়ের সিস্টোল", d: "০.৩ সে.", c: K.tomato }, { a: 0.4, b: 0.8, t: "ডায়াস্টোল (বিশ্রাম)", d: "০.৪ সে.", c: K.teal }];
  const R = 200, cx = 330, cy = 310, ang = (x: number) => (x / 0.8) * 2 * Math.PI - Math.PI / 2;
  const arc = (a: number, b: number) => { const x1 = cx + R * Math.cos(ang(a)), y1 = cy + R * Math.sin(ang(a)), x2 = cx + R * Math.cos(ang(b)), y2 = cy + R * Math.sin(ang(b)); return `M ${x1} ${y1} A ${R} ${R} 0 ${b - a > 0.4 ? 1 : 0} 1 ${x2} ${y2}`; };
  const slow = (((f * 0.25) % 24) / 24) * 0.8;   // hand turns 4× slower than real time so the eye can follow
  const curS = segs.findIndex((s) => slow >= s.a && slow < s.b);
  const hand = ang(slow);
  return (
    <svg width="100%" height="100%" viewBox="0 0 660 640">
      {segs.map((s, i) => { const a = interpolate(f, [at(p, parts[i] ?? i), at(p, parts[i] ?? i) + 16], [0, 1], clamp);
        const mid = ang((s.a + s.b) / 2), lx = cx + (R + 76) * Math.cos(mid), ly = cy + (R + 76) * Math.sin(mid);
        return <g key={i} opacity={0.15 + 0.85 * a}>
          <path d={arc(s.a, s.b)} stroke={s.c} strokeWidth={i === curS ? 64 : 50} fill="none" />
          <text x={lx} y={ly - 4} textAnchor="middle" fontFamily={BN} fontSize={26} fontWeight={700} fill={K.ink}>{s.t}</text>
          <text x={lx} y={ly + 28} textAnchor="middle" fontFamily={BN} fontSize={24} fill={s.c}>{s.d}</text>
        </g>; })}
      {([["লাব", 0.1], ["ডাব", 0.4]] as [string, number][]).map(([t, x], i) => { const a = ang(x); return <g key={i}><circle cx={cx + R * Math.cos(a)} cy={cy + R * Math.sin(a)} r={16} fill="#fff" /><text x={cx + (R - 64) * Math.cos(a)} y={cy + (R - 64) * Math.sin(a) + 10} textAnchor="middle" fontFamily={BN} fontSize={28} fontWeight={800} fill={K.goldL}>{t}</text></g>; })}
      <line x1={cx} y1={cy} x2={cx + (R - 20) * Math.cos(hand)} y2={cy + (R - 20) * Math.sin(hand)} stroke="#fff" strokeWidth={6} strokeLinecap="round" />
      <circle cx={cx} cy={cy} r={84} fill={K.navy2} stroke={K.line} strokeWidth={2} />
      <text x={cx} y={cy - 4} textAnchor="middle" fontFamily={SERIF} fontSize={52} fill={K.gold}>০.৮</text>
      <text x={cx} y={cy + 34} textAnchor="middle" fontFamily={BN} fontSize={24} fill={K.dim}>সেকেন্ড</text>
    </svg>
  );
};

/* ---------- three vessels in cross-section ---------- */
const Vessels: React.FC<{ p: P; legend: Leg[] }> = ({ p, legend }) => {
  const f = useCurrentFrame();
  const a = (i: number) => interpolate(f, [when(p, legend[i], 12 + i * 30), when(p, legend[i], 12 + i * 30) + 16], [0, 1], clamp);
  const pulse = 1 + 0.05 * Math.max(0, Math.sin((f / 24) * 2 * Math.PI));
  return (
    <svg width="100%" height="100%" viewBox="0 0 960 520">
      <g opacity={a(0)} transform={`translate(160 230) scale(${pulse})`}>
        <circle r={140} fill="#E7B7A8" /><circle r={112} fill={MUS} /><circle r={62} fill="#F3D9CF" /><circle r={56} fill={OXYL} />
      </g>
      <g opacity={a(1)} transform="translate(480 230)">
        <ellipse rx={130} ry={104} fill="#E7B7A8" /><ellipse rx={116} ry={90} fill={MUS2} /><ellipse rx={104} ry={78} fill={DEOL} />
        <path d="M -60 -40 Q 0 20 60 -40" stroke="#F6D7C9" strokeWidth={8} fill="none" />
      </g>
      <g opacity={a(2)} transform="translate(800 230)">
        <circle r={58} fill="none" stroke="#F3D9CF" strokeWidth={6} strokeDasharray="22 6" /><circle r={30} fill={OXYL} opacity={0.9} />
      </g>
      {["ধমনি", "শিরা", "কৈশিক নালি"].map((t, i) => <g key={i} opacity={a(i)}><text x={[160, 480, 800][i]} y={430} textAnchor="middle" fontFamily={BN} fontSize={38} fontWeight={700} fill={K.ink}>{t}</text>
        <text x={[160, 480, 800][i]} y={474} textAnchor="middle" fontFamily={BN} fontSize={24} fill={K.dim}>{["পুরু পেশিময় প্রাচীর", "পাতলা প্রাচীর, কপাটিকা", "এক স্তর কোষ"][i]}</text></g>)}
      <text x={800} y={140} textAnchor="middle" fontFamily={BN} fontSize={20} fill={K.dim} opacity={a(2)}>(বড় করে দেখানো)</text>
    </svg>
  );
};

/* ---------- blood pressure wave: systolic peak / diastolic trough, WHO ≥140/90 band ---------- */
const BP: React.FC<{ p: P; sys?: number; dia?: number; dangerSeg?: number }> = ({ p, sys = 120, dia = 80, dangerSeg }) => {
  const f = useCurrentFrame();
  const Y = (mm: number) => 520 - (mm - 40) * 3.0, X0 = 120, W = 760;
  const draw = interpolate(f, [10, 100], [0, 1], clamp);
  const pts: string[] = [];
  for (let x = 0; x <= W * draw; x += 4) { const ph = (x / 150) % 1; const mm = ph < 0.18 ? dia + (sys - dia) * Math.sin(((ph / 0.18) * Math.PI) / 2) : ph < 0.35 ? sys - (sys - dia) * 0.45 * ((ph - 0.18) / 0.17) : dia + (sys - dia) * 0.55 * Math.exp(-(ph - 0.35) * 4.2); pts.push(`${X0 + x},${Y(mm)}`); }
  const dA = dangerSeg === undefined ? 0 : interpolate(f, [at(p, dangerSeg), at(p, dangerSeg) + 18], [0, 1], clamp);
  return (
    <svg width="100%" height="100%" viewBox="0 0 960 600">
      <rect x={X0} y={Y(190)} width={W} height={Y(140) - Y(190)} fill={K.tomato} opacity={0.16 * dA} />
      {[60, 80, 100, 120, 140, 160, 180].map((m) => <g key={m}><line x1={X0} y1={Y(m)} x2={X0 + W} y2={Y(m)} stroke={K.line} strokeWidth={1.5} /><text x={X0 - 14} y={Y(m) + 8} textAnchor="end" fontFamily={BN} fontSize={22} fill={K.dim}>{bn(m)}</text></g>)}
      <text x={X0 - 100} y={Y(195)} fontFamily={BN} fontSize={20} fill={K.dim}>মিমি পারদ</text>
      <line x1={X0} y1={Y(sys)} x2={X0 + W} y2={Y(sys)} stroke={K.gold} strokeWidth={3} strokeDasharray="12 8" />
      <line x1={X0} y1={Y(dia)} x2={X0 + W} y2={Y(dia)} stroke={K.teal} strokeWidth={3} strokeDasharray="12 8" />
      <polyline points={pts.join(" ")} fill="none" stroke={OXY} strokeWidth={6} strokeLinejoin="round" />
      <g><rect x={X0 + W - 270} y={Y(sys) - 54} width={270} height={44} rx={12} fill={K.gold} /><text x={X0 + W - 135} y={Y(sys) - 24} textAnchor="middle" fontFamily={BN} fontSize={24} fontWeight={700} fill={K.navy}>{bn(sys)} · সিস্টোলিক</text></g>
      <g><rect x={X0 + W - 270} y={Y(dia) + 10} width={270} height={44} rx={12} fill={K.teal} /><text x={X0 + W - 135} y={Y(dia) + 40} textAnchor="middle" fontFamily={BN} fontSize={24} fontWeight={700} fill={K.navy}>{bn(dia)} · ডায়াস্টোলিক</text></g>
      {dA > 0 && <g opacity={dA}><line x1={X0} y1={Y(140)} x2={X0 + W} y2={Y(140)} stroke={K.tomato} strokeWidth={4} /><text x={X0 + 10} y={Y(140) - 14} fontFamily={BN} fontSize={26} fontWeight={700} fill={K.tomatoL}>বারবার ১৪০/৯০ বা বেশি — উচ্চ রক্তচাপ (WHO)</text></g>}
      <text x={X0 + W / 2} y={585} textAnchor="middle" fontFamily={BN} fontSize={22} fill={K.dim}>সময় → (প্রতিটি ঢেউ = একটি হৃৎস্পন্দন)</text>
    </svg>
  );
};

/* ---------- coronary artery: plaque grows → clot → heart muscle starves ---------- */
const Plaque: React.FC<{ p: P; plaqueSeg?: number; clotSeg?: number; starveSeg?: number }> = ({ p, plaqueSeg = 0, clotSeg = 1, starveSeg = 1 }) => {
  const f = useCurrentFrame();
  const g = interpolate(f, [at(p, plaqueSeg), at(p, plaqueSeg) + 90], [0, 1], { ...clamp, easing: ease });
  const c = interpolate(f, [at(p, clotSeg, 0.3), at(p, clotSeg, 0.3) + 24], [0, 1], clamp);
  const s = interpolate(f, [at(p, starveSeg, 0.6), at(p, starveSeg, 0.6) + 40], [0, 1], clamp);
  const h = 40 + 50 * g;
  return (
    <svg width="100%" height="100%" viewBox="0 0 960 560">
      <rect x={40} y={420} width={880} height={110} rx={20} fill={`rgb(${Math.round(185 - 90 * s)},${Math.round(85 - 45 * s)},${Math.round(91 - 45 * s)})`} />
      <text x={700} y={486} textAnchor="middle" fontFamily={BN} fontSize={28} fontWeight={700} fill="#fff" opacity={s}>হৃৎপেশি — অক্সিজেন পাচ্ছে না</text>
      <rect x={40} y={110} width={880} height={240} rx={120} fill="#E7B7A8" />
      <rect x={40} y={140} width={880} height={180} rx={90} fill={OXYL} opacity={0.35} />
      <path d={`M 360 320 C 400 ${320 - h} 520 ${320 - h} 560 320 Z`} fill="#F3D36B" stroke="#C9A43C" strokeWidth={3} opacity={Math.min(1, g * 3)} />
      <path d={`M 380 140 C 420 ${140 + h * 0.5} 500 ${140 + h * 0.5} 540 140 Z`} fill="#F3D36B" stroke="#C9A43C" strokeWidth={3} opacity={Math.min(1, g * 3)} />
      <ellipse cx={460} cy={230} rx={70 * c} ry={60 * c} fill="#5A0E18" stroke="#8E1B2A" strokeWidth={4} />
      <Particles d="M 40 230 L 440 230" n={8} c={OXY} speed={4} f={f} a={1} />
      <Particles d="M 480 230 L 920 230" n={7} c={OXY} speed={4} f={f} a={1 - 0.9 * c} />
      {([[460, 320 - h - 30, "চর্বির স্তর (প্লাক)", g], [460, 90, "রক্তের জমাট", c]] as [number, number, string, number][]).map(([x, y, t, a], i) => a > 0.05 ? <g key={i} opacity={Math.min(1, a * 2)}><rect x={x - 150} y={y - 34} width={300} height={46} rx={14} fill="rgba(6,19,31,.85)" stroke={i ? K.tomato : K.fat} strokeWidth={2} /><text x={x} y={y - 2} textAnchor="middle" fontFamily={BN} fontSize={26} fontWeight={700} fill="#fff">{t}</text></g> : null)}
      <text x={60} y={390} fontFamily={BN} fontSize={24} fill={K.dim}>করোনারি ধমনি (লম্বালম্বি কাটা)</text>
    </svg>
  );
};

const ClipWait: React.FC<{ id?: string }> = ({ id }) => (
  <div style={{ position: "absolute", right: 120, top: 200, width: 1000, height: 600, borderRadius: 30, border: `3px dashed ${K.line}`, display: "grid", placeItems: "center" }}>
    <div style={{ fontFamily: BN, fontSize: 34, color: K.dim, textAlign: "center" }}>Grok ক্লিপ <b style={{ color: K.gold }}>{id}</b> এখনো আসেনি<br /><span style={{ fontSize: 26 }}>(fallback দৃশ্য দিলে এটা দেখা যাবে না)</span></div>
  </div>
);
const ART: Record<string, (p: P, a: any) => React.ReactNode> = {
  heart: (p, a) => <div style={{ display: "flex", justifyContent: "center", alignItems: "center", height: "100%" }}><Heart p={p} legend={a.legend || p.s.legend || []} flow={a.flow} flowSeg={a.flowSeg} beat={a.beat} valves={a.valves} signal={a.signal} walls={a.walls} coronary={a.coronary} w={a.w || 580} /></div>,
  wall: (p, a) => <Wall p={p} legend={a.legend || p.s.legend || []} />,
  loops: (p, a) => <Loops p={p} smallSeg={a.smallSeg} bigSeg={a.bigSeg} />,
  cycle: (p, a) => <Cycle p={p} parts={a.parts} />,
  vessels: (p, a) => <Vessels p={p} legend={a.legend || p.s.legend || []} />,
  bp: (p, a) => <BP p={p} sys={a.sys} dia={a.dia} dangerSeg={a.dangerSeg} />,
  plaque: (p, a) => <Plaque p={p} plaqueSeg={a.plaqueSeg} clotSeg={a.clotSeg} starveSeg={a.starveSeg} />,
};

// trap — admission-exam trap: the tempting wrong idea, the rule, and a memory trick
const STrap: React.FC<P> = (p) => {
  const f = useCurrentFrame();
  const wrongAt = when(p, p.s.wrong, 10), ruleAt = when(p, p.s.rule, v(p, 0.35)), trickAt = p.s.trick ? when(p, p.s.trick, v(p, 0.7)) : 1e9;
  const strike = interpolate(f, [ruleAt - 16, ruleAt], [0, 1], { ...clamp, easing: ease });
  return (
    <AbsoluteFill>
      <Background spec={p.spec} tone="alert" />
      <div style={{ position: "absolute", left: 120, right: 120, top: 165 }}>
        <Fade at={2}><div style={{ display: "inline-flex", alignItems: "center", gap: 14, fontFamily: BN, fontSize: 32, fontWeight: 800, color: K.navy, background: K.gold, padding: "8px 24px", borderRadius: 30, marginBottom: 26 }}><L.TriangleAlert size={34} color={K.navy} />পরীক্ষার ফাঁদ</div></Fade>
        <Pop at={wrongAt}>
          <Card style={{ padding: "26px 34px", position: "relative", marginBottom: 22 }} tint={K.tomato}>
            <div style={{ display: "flex", alignItems: "center", gap: 16 }}><L.CircleX size={46} color={K.tomato} /><div style={{ fontFamily: BN, fontSize: 42, color: K.ink, opacity: 1 - 0.4 * strike, lineHeight: 1.35 }}><Rich t={p.s.wrong?.t || ""} /></div></div>
            <div style={{ position: "absolute", left: 90, right: 40, top: "52%", height: 4, background: K.tomato, transform: `scaleX(${strike})`, transformOrigin: "left" }} />
          </Card>
        </Pop>
        <Pop at={ruleAt}>
          <Card style={{ padding: "28px 34px" }} tint={K.leaf}>
            <div style={{ display: "flex", alignItems: "flex-start", gap: 16 }}><L.CircleCheck size={46} color={K.leaf} style={{ flex: "none", marginTop: 4 }} /><div style={{ fontFamily: BN, fontSize: 42, color: K.ink, lineHeight: 1.4, fontWeight: 600 }}><Rich t={p.s.rule?.t || ""} /></div></div>
          </Card>
        </Pop>
        {p.s.trick && <Fade at={trickAt} style={{ marginTop: 28 }}><div style={{ display: "inline-flex", alignItems: "center", gap: 16, fontFamily: BN, fontSize: 38, color: K.goldL, background: "rgba(245,184,65,.12)", border: `2px dashed ${K.gold}`, padding: "14px 28px", borderRadius: 22 }}><L.Lightbulb size={40} color={K.gold} />মনে রাখার কৌশল: <b style={{ color: "#fff" }}><Rich t={p.s.trick.t} /></b></div></Fade>}
      </div>
    </AbsoluteFill>
  );
};

// danger — emergency signs + "call 999 / go to hospital now"
const SDanger: React.FC<P> = (p) => {
  const f = useCurrentFrame();
  const it: { t: string; icon?: string; seg?: number; x?: number }[] = p.s.items || [];
  const callAt = when(p, p.s.call, v(p, 0.75)), blink = 0.75 + 0.25 * Math.sin(f / 5);
  return (
    <AbsoluteFill>
      <Background spec={p.spec} tone="alert" />
      <div style={{ position: "absolute", left: 120, right: 120, top: 160 }}>
        <Head t={p.s.head || "জরুরি লক্ষণ"} kicker={p.s.kicker || "এগুলো দেখলে দেরি নয়"} size={54} />
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 20 }}>
          {it.map((x, i) => (
            <Pop key={i} at={when(p, x, v(p, 0.05 + (0.6 * i) / Math.max(1, it.length)))}>
              <Card style={{ padding: "18px 24px", display: "flex", alignItems: "center", gap: 18, minHeight: 100 }} tint={K.tomato}>
                <div style={{ width: 62, height: 62, borderRadius: 18, background: `${K.tomato}26`, display: "grid", placeItems: "center", flex: "none" }}><Ico k={x.icon || "warn"} c={K.tomato} s={36} /></div>
                <div style={{ fontFamily: BN, fontSize: 34, color: K.ink, fontWeight: 600, lineHeight: 1.3 }}><Rich t={x.t} /></div>
              </Card>
            </Pop>
          ))}
        </div>
        <Pop at={callAt} style={{ marginTop: 30 }}>
          <div style={{ display: "flex", alignItems: "center", gap: 26, background: K.blood, borderRadius: 26, padding: "22px 34px", boxShadow: `0 0 ${40 * blink}px rgba(217,56,63,.6)` }}>
            <L.Phone size={58} color="#fff" />
            <div style={{ fontFamily: BN, fontSize: 44, fontWeight: 800, color: "#fff", lineHeight: 1.25 }}>দেরি নয় — <span style={{ fontFamily: SERIF, fontSize: 64 }}>৯৯৯</span>-এ ফোন বা নিকটস্থ হাসপাতাল</div>
          </div>
        </Pop>
      </div>
    </AbsoluteFill>
  );
};

// table — comparison table (rows appear one by one)
const STable: React.FC<P> = (p) => {
  const cols: string[] = p.s.cols || [], rows: { t: string[]; seg?: number; x?: number }[] = p.s.rows || [];
  return (
    <AbsoluteFill>
      <Background spec={p.spec} />
      <div style={{ position: "absolute", left: 120, right: 120, top: 160 }}>
        <Head t={p.s.head || ""} kicker={p.s.kicker} size={50} />
        <Card style={{ padding: 0, overflow: "hidden" }}>
          <div style={{ display: "grid", gridTemplateColumns: `1.1fr ${cols.slice(1).map(() => "1fr").join(" ")}`, background: "rgba(255,255,255,.07)" }}>
            {cols.map((c, i) => <div key={i} style={{ padding: "16px 22px", fontFamily: BN, fontSize: 32, fontWeight: 800, color: i ? PAL[(i - 1) % PAL.length] : K.dim }}>{c}</div>)}
          </div>
          {rows.map((r, i) => (
            <Fade key={i} at={when(p, r, v(p, 0.05 + (0.8 * i) / Math.max(1, rows.length)))}>
              <div style={{ display: "grid", gridTemplateColumns: `1.1fr ${cols.slice(1).map(() => "1fr").join(" ")}`, borderTop: `1px solid ${K.line}` }}>
                {r.t.map((c, j) => <div key={j} style={{ padding: "16px 22px", fontFamily: BN, fontSize: 31, color: j ? K.ink : K.goldL, fontWeight: j ? 500 : 700, lineHeight: 1.35 }}><Rich t={c} /></div>)}
              </div>
            </Fade>
          ))}
        </Card>
      </div>
    </AbsoluteFill>
  );
};

/* =================================== SCENES =================================== */
// title — lesson card; optional clip as veiled background
const STitle: React.FC<P> = (p) => {
  const f = useCurrentFrame();
  const has = p.s.clip && (p.spec.clips || []).includes(p.s.clip);
  return (
    <AbsoluteFill>
      {has ? <><Loop durationInFrames={236}><OffthreadVideo src={staticFile(`hbody/_clips/${p.s.clip}-h.mp4`)} muted style={{ position: "absolute", width: 1920, height: 1080, objectFit: "cover", transform: `scale(${1.02 + f * 0.0001})` }} /></Loop>
        <AbsoluteFill style={{ background: "linear-gradient(90deg, rgba(6,19,31,.92) 0%, rgba(6,19,31,.6) 42%, rgba(6,19,31,.05) 72%)" }} /></>
        : <Background spec={p.spec} />}
      <div style={{ position: "absolute", left: 120, top: 300, maxWidth: 900 }}>
        <Fade at={6}><div style={{ fontFamily: BN, fontSize: 32, fontWeight: 600, color: K.gold }}>{p.s.kicker || `${p.spec.module} · ${p.spec.lessonNo}`}</div></Fade>
        <Fade at={14} y={30}><div style={{ fontFamily: SERIF, fontSize: 96, lineHeight: 1.18, color: "#fff", margin: "18px 0 24px", textShadow: "0 6px 40px rgba(0,0,0,.5)" }}><Rich t={p.s.head || p.spec.title} /></div></Fade>
        {p.s.sub && <Fade at={26}><div style={{ fontFamily: BN, fontSize: 36, color: K.dim, lineHeight: 1.45 }}><Rich t={p.s.sub} /></div></Fade>}
        <Fade at={40}><div style={{ display: "flex", gap: 12, marginTop: 34 }}>{["দেখুন", "বুঝুন", "মনে রাখুন"].map((x, i) => <span key={i} style={{ fontFamily: BN, fontSize: 24, color: K.ink, padding: "8px 18px", borderRadius: 20, border: `1.5px solid ${PAL[i]}88`, background: "rgba(255,255,255,.05)" }}>{x}</span>)}</div></Fade>
      </div>
      {!has && p.s.set && <div style={{ position: "absolute", left: 760, top: 0, width: 1160, height: 1080 }}><AnatomyView set={p.s.set} cam={p.s.cam || { az: [-25, 25], el: 6, dist: 0.95 }} len={LEAD + p.vo + (p.s.hold || 0) + TAIL} w={1160} h={1080} active={p.s.part || null} since={30} /></div>}
      {!has && !p.s.set && <div style={{ position: "absolute", right: 150, top: 110 }}><Heart p={p} beat w={560} /></div>}
    </AbsoluteFill>
  );
};

// film — a Grok clip plays full screen, text in the empty left third
const SFilm: React.FC<P> = (p) => {
  const f = useCurrentFrame();
  const has = p.s.clip && (p.spec.clips || []).includes(p.s.clip);
  const fb = !has && p.s.fallback ? ART[p.s.fallback.type] : null;
  return (
    <AbsoluteFill>
      {has ? <Loop durationInFrames={236}><OffthreadVideo src={staticFile(`hbody/_clips/${p.s.clip}-h.mp4`)} muted style={{ position: "absolute", width: 1920, height: 1080, objectFit: "cover", transform: `scale(${1 + f * 0.00012})` }} /></Loop>
        : <><Background spec={p.spec} />{fb ? <div style={{ position: "absolute", left: 820, right: 70, top: 120, bottom: 130 }}>{fb(p, p.s.fallback)}</div> : <ClipWait id={p.s.clip} />}</>}
      <AbsoluteFill style={{ background: "linear-gradient(90deg, rgba(6,19,31,.82) 0%, rgba(6,19,31,.35) 38%, transparent 62%)" }} />
      <div style={{ position: "absolute", left: 120, top: 0, bottom: 0, width: 640, display: "flex", flexDirection: "column", justifyContent: "center" }}>
        {p.s.kicker && <Fade at={8}><div style={{ fontFamily: BN, fontSize: 30, fontWeight: 600, color: K.gold, marginBottom: 12 }}>{p.s.kicker}</div></Fade>}
        <Fade at={16} y={26}><div style={{ fontFamily: SERIF, fontSize: 66, lineHeight: 1.28, color: "#fff", textShadow: "0 4px 30px rgba(0,0,0,.5)" }}><Rich t={p.s.head || ""} /></div></Fade>
        {p.s.legend && <div style={{ marginTop: 34 }}><Legend p={p} items={p.s.legend} size={34} /></div>}
      </div>
    </AbsoluteFill>
  );
};

// filmmark — clip PLAYS, then PAUSES on a still (hbody_make.py cuts it at freezeAt) while numbered rings point at things.
// legend (left third) is always shown; marks [{x,y,n?,r?}] only once placed by eye from stills. No clip → fallback art.
const SFilmMark: React.FC<P> = (p) => {
  const f = useCurrentFrame();
  const has = p.s.clip && (p.spec.clips || []).includes(p.s.clip);
  const fz = Math.round((p.s.freezeAt ?? 4) * 30), frozen = has && f >= fz;
  const legend: Leg[] = p.s.legend || [];
  const marks: { x: number; y: number; n?: number; r?: number }[] = has ? p.s.marks || [] : [];
  const zoom = frozen ? interpolate(f, [fz, fz + 40], [1, p.s.zoom || 1.05], { ...clamp, easing: ease }) : 1;
  const fb = !has && p.s.fallback ? ART[p.s.fallback.type] : null;
  return (
    <AbsoluteFill>
      {has ? (
        <div style={{ position: "absolute", inset: 0, transform: `scale(${zoom})`, transformOrigin: `${p.s.zx ?? 1250}px ${p.s.zy ?? 540}px` }}>
          {!frozen ? <OffthreadVideo src={staticFile(`hbody/_clips/${p.s.clip}-h.mp4`)} muted style={{ width: 1920, height: 1080, objectFit: "cover" }} />
            : <Img src={staticFile(`hbody/_clips/${p.s.clip}-f${p.s.freezeAt ?? 4}.jpg`)} style={{ width: 1920, height: 1080, objectFit: "cover" }} />}
          <svg width={1920} height={1080} style={{ position: "absolute", inset: 0, overflow: "visible" }}>
            {marks.map((m, i) => {
              const li = (m.n ?? i + 1) - 1, it = legend[li] || {};
              const a0 = Math.max(fz + 6, when(p, it as Leg, fz + 10 + i * 20) - 4), k = interpolate(f, [a0, a0 + 14], [0, 1], { ...clamp, easing: ease });
              if (k <= 0) return null;
              const c = (it as Leg).c ? COL[(it as Leg).c!] : PAL[li % PAL.length], r = m.r || 64, t = (f % 45) / 45;
              return (
                <g key={i} opacity={k}>
                  <circle cx={m.x} cy={m.y} r={r + 24 * t} fill="none" stroke={c} strokeWidth={4} opacity={0.8 * (1 - t)} />
                  <circle cx={m.x} cy={m.y} r={r * k} fill="none" stroke="#fff" strokeWidth={6} />
                  <circle cx={m.x} cy={m.y} r={r * k} fill="none" stroke={c} strokeWidth={3} strokeDasharray="10 8" />
                  <circle cx={m.x + r * 0.72} cy={m.y - r * 0.72} r={26} fill={c} stroke={K.navy} strokeWidth={4} />
                  <text x={m.x + r * 0.72} y={m.y - r * 0.72 + 10} textAnchor="middle" fontFamily={BN} fontWeight={800} fontSize={30} fill={K.navy}>{bn(li + 1)}</text>
                </g>
              );
            })}
          </svg>
        </div>
      ) : <><Background spec={p.spec} />{fb ? <div style={{ position: "absolute", left: 820, right: 70, top: 120, bottom: 130 }}>{fb(p, p.s.fallback)}</div> : <ClipWait id={p.s.clip} />}</>}
      <AbsoluteFill style={{ background: "linear-gradient(90deg, rgba(6,19,31,.86) 0%, rgba(6,19,31,.55) 33%, transparent 52%)" }} />
      <div style={{ position: "absolute", left: 110, top: 150, bottom: 150, width: 660, display: "flex", flexDirection: "column", justifyContent: "center" }}>
        {p.s.head && <Head t={p.s.head} kicker={p.s.kicker} size={50} />}
        <Legend p={p} items={legend} />
        {p.s.badge && <Fade at={when(p, p.s.badge, v(p, 0.5))} style={{ marginTop: 26 }}><div style={{ fontFamily: BN, fontSize: 30, color: K.navy, background: K.gold, borderRadius: 18, padding: "10px 20px", display: "inline-block", fontWeight: 700 }}><Rich t={p.s.badge.t} /></div></Fade>}
      </div>
      {frozen && <div style={{ position: "absolute", right: 70, bottom: 140, fontFamily: BN, fontSize: 24, color: "#fff", background: "rgba(6,19,31,.7)", padding: "6px 16px", borderRadius: 14, opacity: interpolate(f, [fz, fz + 10], [0, 1], clamp) }}>❚❚ থামিয়ে দেখি</div>}
    </AbsoluteFill>
  );
};

// art scenes: head + legend left, our drawing right (journey | chain | keylock | beta | villi)
const SArt: React.FC<P> = (p) => (
  <AbsoluteFill>
    <Background spec={p.spec} clip={p.s.clip} />
    <Split left={<>{p.s.head && <Head t={p.s.head} kicker={p.s.kicker} size={50} />}{(p.s.legend || (p.s.type === "journey" && p.s.badges !== false ? p.s.stations : null)) && <Legend p={p} items={p.s.legend || p.s.stations} />}{p.s.badge && <Fade at={when(p, p.s.badge, v(p, 0.5))} style={{ marginTop: 26 }}><div style={{ fontFamily: BN, fontSize: 30, color: K.navy, background: K.gold, borderRadius: 18, padding: "10px 20px", display: "inline-block", fontWeight: 700 }}><Rich t={p.s.badge.t} /></div></Fade>}</>}
      right={ART[p.s.type === "art" ? p.s.art : p.s.type](p, p.s)} />
  </AbsoluteFill>
);

// meter — glucose curve(s) over time. ALWAYS a concept picture (no measured numbers): note shown on screen.
const SStat: React.FC<P> = (p) => {
  const it: { n: string; t: string; c?: string; seg?: number; x?: number }[] = p.s.items || [];
  return (
    <AbsoluteFill>
      <Background spec={p.spec} clip={p.s.clip} tone={p.s.tone} />
      <div style={{ position: "absolute", left: 120, right: 120, top: 170 }}>
        <Head t={p.s.head || ""} kicker={p.s.kicker} size={52} />
        <div style={{ display: "grid", gridTemplateColumns: `repeat(${Math.min(3, it.length)}, 1fr)`, gap: 30 }}>
          {it.map((x, i) => (
            <Pop key={i} at={when(p, x, 20 + i * 30)}>
              <Card style={{ padding: "34px 30px", minHeight: 290 }} tint={x.c ? COL[x.c] : PAL[i]}>
                <div style={{ fontFamily: SERIF, fontSize: 92, color: x.c ? COL[x.c] : PAL[i], lineHeight: 1.1 }}>{x.n}</div>
                <div style={{ fontFamily: BN, fontSize: 33, color: K.ink, lineHeight: 1.4, marginTop: 14 }}><Rich t={x.t} /></div>
              </Card>
            </Pop>
          ))}
        </div>
        {p.s.note && <Fade at={v(p, 0.6)} style={{ marginTop: 26 }}><div style={{ fontFamily: BN, fontSize: 27, color: K.dim }}><Rich t={p.s.note} /></div></Fade>}
      </div>
    </AbsoluteFill>
  );
};

// steps — a chain of process steps with arrows
const SSteps: React.FC<P> = (p) => {
  const f = useCurrentFrame();
  const it: { t: string; d?: string; icon?: string; seg?: number; x?: number }[] = p.s.items || [];
  return (
    <AbsoluteFill>
      <Background spec={p.spec} clip={p.s.clip} />
      <div style={{ position: "absolute", left: 110, right: 110, top: 180 }}>
        <Head t={p.s.head || ""} kicker={p.s.kicker} size={52} />
        <div style={{ display: "flex", alignItems: "stretch", gap: 0 }}>
          {it.map((x, i) => {
            const a0 = when(p, x, 20 + i * 30), c = PAL[i % PAL.length];
            return (
              <React.Fragment key={i}>
                {i > 0 && <div style={{ width: 70, display: "grid", placeItems: "center", opacity: interpolate(f, [a0 - 6, a0 + 6], [0, 1], clamp) }}><L.ArrowRight size={52} color={K.dim} /></div>}
                <Pop at={a0} style={{ flex: 1 }}>
                  <Card style={{ padding: "28px 26px", height: "100%" }} tint={c}>
                    <div style={{ display: "flex", alignItems: "center", gap: 14, marginBottom: 12 }}><Num n={i + 1} c={c} s={54} />{x.icon && <Ico k={x.icon} c={c} s={44} />}</div>
                    <div style={{ fontFamily: BN, fontSize: 40, fontWeight: 700, color: K.ink, lineHeight: 1.25 }}><Rich t={x.t} /></div>
                    {x.d && <div style={{ fontFamily: BN, fontSize: 28, color: K.dim, lineHeight: 1.4, marginTop: 10 }}><Rich t={x.d} /></div>}
                  </Card>
                </Pop>
              </React.Fragment>
            );
          })}
        </div>
      </div>
    </AbsoluteFill>
  );
};

// list — icon chips in a grid (symptoms, risks, organs, sources of a nutrient…)
const SList: React.FC<P> = (p) => {
  const it: { t: string; icon?: string; c?: string; seg?: number; x?: number }[] = p.s.items || [];
  const cols = p.s.cols || (it.length > 4 ? 3 : 2);
  return (
    <AbsoluteFill>
      <Background spec={p.spec} clip={p.s.clip} tone={p.s.tone} />
      <div style={{ position: "absolute", left: 120, right: 120, top: 170 }}>
        <Head t={p.s.head || ""} kicker={p.s.kicker} size={52} />
        <div style={{ display: "grid", gridTemplateColumns: `repeat(${cols}, 1fr)`, gap: 22 }}>
          {it.map((x, i) => {
            const c = x.c ? COL[x.c] : PAL[i % PAL.length];
            return (
              <Pop key={i} at={when(p, x, v(p, 0.05 + (0.8 * i) / Math.max(1, it.length)))}>
                <Card style={{ padding: "20px 24px", display: "flex", alignItems: "center", gap: 20, minHeight: 112 }} tint={c}>
                  <div style={{ width: 68, height: 68, borderRadius: 20, background: `${c}22`, display: "grid", placeItems: "center", flex: "none" }}><Ico k={x.icon} c={c} s={40} /></div>
                  <div style={{ fontFamily: BN, fontSize: 34, color: K.ink, lineHeight: 1.3, fontWeight: 600 }}><Rich t={x.t} /></div>
                </Card>
              </Pop>
            );
          })}
        </div>
        {p.s.note && <Fade at={v(p, 0.7)} style={{ marginTop: 26 }}><div style={{ fontFamily: BN, fontSize: 28, color: K.goldL }}><Rich t={p.s.note} /></div></Fade>}
      </div>
    </AbsoluteFill>
  );
};

// card — one message card (e.g. "how it is tested"), optional doctor line
const SCard: React.FC<P> = (p) => (
  <AbsoluteFill>
    <Background spec={p.spec} clip={p.s.clip} />
    <div style={{ position: "absolute", left: 200, right: 200, top: 200 }}>
      <Pop at={6}>
        <Card style={{ padding: "44px 54px" }} tint={p.s.c ? COL[p.s.c] : K.teal}>
          <div style={{ display: "flex", alignItems: "center", gap: 22, marginBottom: 18 }}><Ico k={p.s.icon || "test"} c={p.s.c ? COL[p.s.c] : K.teal} s={64} /><div style={{ fontFamily: BN, fontSize: 52, fontWeight: 700, color: K.ink }}><Rich t={p.s.head || ""} /></div></div>
          {(p.s.lines || []).map((x: string, i: number) => <Fade key={i} at={v(p, 0.08 + i * 0.22)}><div style={{ display: "flex", gap: 16, fontFamily: BN, fontSize: 36, color: K.ink, lineHeight: 1.45, marginTop: 14 }}><span style={{ color: K.gold }}>●</span><Rich t={x} /></div></Fade>)}
        </Card>
      </Pop>
      {p.s.doctor !== false && <Fade at={v(p, 0.7)} style={{ marginTop: 26, textAlign: "center" }}><Doctor /></Fade>}
    </div>
  </AbsoluteFill>
);
const Doctor: React.FC = () => <span style={{ fontFamily: BN, fontSize: 30, fontWeight: 700, color: K.navy, background: K.tealL, padding: "10px 24px", borderRadius: 22, display: "inline-flex", gap: 12, alignItems: "center" }}><L.Stethoscope size={30} color={K.navy} />রোগ নির্ণয় বা চিকিৎসার জন্য ডাক্তারের পরামর্শ নিন</span>;

// myth vs fact
const SMyth: React.FC<P> = (p) => {
  const f = useCurrentFrame();
  const fa = at(p, p.s.factSeg ?? 1);
  const strike = interpolate(f, [fa - 20, fa], [0, 1], { ...clamp, easing: ease });
  return (
    <AbsoluteFill>
      <Background spec={p.spec} />
      <div style={{ position: "absolute", left: 120, right: 120, top: 190, display: "grid", gridTemplateColumns: "1fr 1fr", gap: 40 }}>
        <Pop at={8}>
          <Card style={{ padding: "38px 40px", minHeight: 420, position: "relative" }} tint={K.tomato}>
            <div style={{ display: "flex", alignItems: "center", gap: 14 }}><L.CircleX size={56} color={K.tomato} /><span style={{ fontFamily: BN, fontSize: 40, fontWeight: 800, color: K.tomato }}>প্রচলিত ধারণা</span></div>
            <div style={{ fontFamily: SERIF, fontSize: 52, color: K.ink, lineHeight: 1.35, marginTop: 24, opacity: 1 - 0.45 * strike }}>“<Rich t={p.s.myth} />”</div>
            <svg style={{ position: "absolute", left: 30, right: 30, top: 150, width: "calc(100% - 60px)", height: 200 }} viewBox="0 0 100 40" preserveAspectRatio="none"><line x1="0" y1="38" x2={100 * strike} y2={38 - 36 * strike} stroke={K.tomato} strokeWidth="2.2" /></svg>
          </Card>
        </Pop>
        <Pop at={fa}>
          <Card style={{ padding: "38px 40px", minHeight: 420 }} tint={K.leaf}>
            <div style={{ display: "flex", alignItems: "center", gap: 14 }}><L.CircleCheck size={56} color={K.leaf} /><span style={{ fontFamily: BN, fontSize: 40, fontWeight: 800, color: K.leaf }}>সত্য</span></div>
            <div style={{ fontFamily: BN, fontSize: 40, color: K.ink, lineHeight: 1.45, marginTop: 24 }}><Rich t={p.s.fact} /></div>
          </Card>
        </Pop>
      </div>
      {p.s.doctor && <div style={{ position: "absolute", left: 0, right: 0, bottom: 150, textAlign: "center" }}><Fade at={v(p, 0.75)}><Doctor /></Fade></div>}
    </AbsoluteFill>
  );
};

// kitchen — "what to change in the kitchen": tick cards
const SQuiz: React.FC<P & { answer?: boolean }> = (p) => {
  const f = useCurrentFrame(); const { fps } = useVideoConfig();
  const o: string[] = p.s.o || [], ans = p.answer, a = p.s.a;
  const total = p.vo + (p.s.hold || 0), left = Math.max(0, Math.ceil((LEAD + total - f) / fps));
  const ring = !ans && p.s.hold ? interpolate(f, [LEAD + p.vo, LEAD + total], [1, 0], clamp) : 0;
  return (
    <AbsoluteFill>
      <Background spec={p.spec} />
      <div style={{ position: "absolute", left: 130, right: 130, top: 160 }}>
        <div style={{ display: "flex", alignItems: "center", gap: 24, marginBottom: 22 }}>
          <span style={{ fontFamily: BN, fontSize: 32, fontWeight: 700, color: K.navy, background: ans ? K.leaf : K.gold, padding: "8px 26px", borderRadius: 30 }}>{ans ? "উত্তর" : `প্রশ্ন ${bn(p.s.n || 1)} — আপনি বলুন তো?`}</span>
          {!ans && p.s.hold ? (
            <div style={{ marginLeft: "auto", position: "relative", width: 112, height: 112 }}>
              <svg width="112" height="112" viewBox="0 0 112 112"><circle cx="56" cy="56" r="48" stroke={K.faint} strokeWidth="9" fill={K.navy2} /><circle cx="56" cy="56" r="48" stroke={K.gold} strokeWidth="9" fill="none" strokeDasharray={301.6} strokeDashoffset={301.6 * (1 - ring)} transform="rotate(-90 56 56)" strokeLinecap="round" /></svg>
              <div style={{ position: "absolute", inset: 0, display: "grid", placeItems: "center", fontFamily: SERIF, fontSize: 52, color: K.gold }}>{bn(left)}</div>
            </div>) : null}
        </div>
        <Fade at={4} style={{ fontFamily: BN, fontSize: 48, fontWeight: 600, color: K.ink, lineHeight: 1.35, marginBottom: 32 }}><Rich t={p.s.q} /></Fade>
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 22 }}>
          {o.map((x, i) => {
            const ok = ans && i === a, dim = ans && i !== a;
            return (
              <Fade key={i} at={12 + i * 6}>
                <div style={{ display: "flex", alignItems: "center", gap: 22, padding: "22px 26px", borderRadius: 24, background: ok ? "rgba(124,200,110,.18)" : "rgba(255,255,255,.06)", border: `2.5px solid ${ok ? K.leaf : K.line}`, opacity: dim ? 0.4 : 1, transform: ok ? `scale(${0.96 + 0.04 * Math.min(1, pop(f, fps, 10))})` : undefined }}>
                  <span style={{ width: 58, height: 58, borderRadius: 29, background: ok ? K.leaf : K.navy3, color: ok ? K.navy : K.ink, display: "grid", placeItems: "center", fontFamily: BN, fontSize: 32, fontWeight: 700, flex: "none" }}>{"কখগঘ"[i]}</span>
                  <span style={{ fontFamily: BN, fontSize: 35, color: K.ink, lineHeight: 1.35 }}>{x}</span>
                </div>
              </Fade>);
          })}
        </div>
        {ans && p.s.ex && <Fade at={v(p, 0.25)} style={{ marginTop: 30 }}><div style={{ fontFamily: BN, fontSize: 34, color: K.ink, lineHeight: 1.5 }}><span style={{ color: K.gold, fontWeight: 700 }}>কারণ: </span><Rich t={p.s.ex} /></div></Fade>}
      </div>
    </AbsoluteFill>
  );
};

const SRecap: React.FC<P> = (p) => {
  const it: string[] = p.s.items || [];
  return (
    <AbsoluteFill>
      <Background spec={p.spec} clip={p.s.clip} />
      <div style={{ position: "absolute", left: 120, right: 120, top: 160 }}>
        <Head t={p.s.head || "আজ যা শিখলাম"} kicker="সারসংক্ষেপ" />
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 22 }}>
          {it.map((x, i) => (
            <Pop key={i} at={v(p, 0.04 + (0.8 * i) / it.length)}>
              <Card style={{ padding: "22px 26px", display: "flex", gap: 18, alignItems: "center", minHeight: 128 }} tint={PAL[i % PAL.length]}>
                <Num n={i + 1} c={PAL[i % PAL.length]} />
                <div style={{ fontFamily: BN, fontSize: 34, color: K.ink, lineHeight: 1.4 }}><Rich t={x} /></div>
              </Card>
            </Pop>
          ))}
        </div>
      </div>
    </AbsoluteFill>
  );
};

const SOutro: React.FC<P> = (p) => (
  <AbsoluteFill>
    <Background spec={p.spec} clip={p.s.clip} veil={0.82} />
    {p.s.set && !p.s.clip && <div style={{ position: "absolute", inset: 0, opacity: 0.32 }}><AnatomyView set={p.s.set} cam={p.s.cam || { az: [0, 60], el: 8, dist: 1 }} len={LEAD + p.vo + (p.s.hold || 0) + TAIL} w={1920} h={1080} /></div>}
    <div style={{ position: "absolute", inset: 0, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", textAlign: "center", padding: "0 200px" }}>
      <Pop at={4}><Img src={staticFile("hbody/_brand/aiu-logo-dark.svg")} style={{ height: 84 }} /></Pop>
      <Fade at={16}><div style={{ fontFamily: SERIF, fontSize: 74, color: "#fff", margin: "36px 0 14px" }}>{p.s.head || "পরের পাঠে দেখা হবে"}</div></Fade>
      {p.spec.next && <Fade at={28}><div style={{ fontFamily: BN, fontSize: 42, color: K.ink, marginTop: 14 }}>পরের পাঠ: <span style={{ color: K.gold, fontWeight: 700 }}>{p.spec.next}</span></div></Fade>}
      <Fade at={42}><div style={{ fontFamily: BN, fontSize: 29, color: K.dim, marginTop: 36, lineHeight: 1.5 }}>এটি শিক্ষামূলক ভিডিও — রোগ নির্ণয় বা চিকিৎসার জন্য ডাক্তারের পরামর্শ নিন। <span style={{ color: K.ink, fontWeight: 700 }}>aiuniversitybd.com</span></div></Fade>
    </div>
  </AbsoluteFill>
);


// trail — the full blood route as a chain of stops (wraps into rows); ox:true = oxygenated (bright red) else dark red
const STrail: React.FC<P> = (p) => {
  const f = useCurrentFrame();
  const it: { t: string; ox?: boolean; seg?: number; x?: number }[] = p.s.items || [];
  const per = p.s.per || 5;
  const rows: typeof it[] = []; for (let i = 0; i < it.length; i += per) rows.push(it.slice(i, i + per));
  return (
    <AbsoluteFill>
      <Background spec={p.spec} />
      <div style={{ position: "absolute", left: 110, right: 110, top: 175 }}>
        <Head t={p.s.head || ""} kicker={p.s.kicker} size={52} />
        {rows.map((row, r) => (
          <div key={r} style={{ display: "flex", alignItems: "center", marginTop: r ? 34 : 10, flexDirection: r % 2 ? "row-reverse" : "row" }}>
            {row.map((x, j) => {
              const i = r * per + j, a0 = when(p, x, 16 + i * 22), c = x.ox ? OXY : DEO;
              return (
                <React.Fragment key={i}>
                  {j > 0 && <div style={{ width: 54, display: "grid", placeItems: "center", opacity: interpolate(f, [a0 - 6, a0 + 4], [0, 1], clamp) }}>{r % 2 ? <L.ArrowLeft size={40} color={K.dim} /> : <L.ArrowRight size={40} color={K.dim} />}</div>}
                  <Pop at={a0} style={{ flex: 1 }}>
                    <div style={{ background: x.ox ? "linear-gradient(180deg,#FF5C60,#E2353C)" : "linear-gradient(180deg,#7A1528,#560E1C)", border: `3px solid ${x.ox ? "#FFB3B5" : "#B42A40"}`, borderRadius: 22, boxShadow: x.ox ? "0 0 26px rgba(255,77,82,.35)" : "none", padding: "22px 14px", textAlign: "center", minHeight: 128, display: "grid", placeItems: "center" }}>
                      <div><div style={{ fontFamily: BN, fontSize: 22, color: "rgba(255,255,255,.75)", marginBottom: 4 }}>{bn(i + 1)}</div><div style={{ fontFamily: BN, fontSize: 34, fontWeight: 700, color: K.ink, lineHeight: 1.2 }}><Rich t={x.t} /></div></div>
                    </div>
                  </Pop>
                </React.Fragment>
              );
            })}
          </div>
        ))}
        <Fade at={v(p, 0.2)} style={{ marginTop: 34 }}><div style={{ display: "flex", gap: 30, fontFamily: BN, fontSize: 28, color: K.dim }}>
          <span><span style={{ display: "inline-block", width: 22, height: 22, borderRadius: 6, background: "#7A1528", verticalAlign: "middle", marginRight: 10 }} />অক্সিজেন কম — গাঢ় লাল</span>
          <span><span style={{ display: "inline-block", width: 22, height: 22, borderRadius: 6, background: OXY, verticalAlign: "middle", marginRight: 10 }} />অক্সিজেনযুক্ত — উজ্জ্বল লাল</span>
        </div></Fade>
      </div>
    </AbsoluteFill>
  );
};


// anatomy — REAL 3D model (BodyParts3D, CC BY 4.0): legend left, slowly orbiting model right. Each legend item has
// `part` (group key in public/hbody/_anat/<set>.json); the one being spoken glows, the others dim, a numbered ring
// follows it as the camera moves. cam {az:[from,to] deg, el, dist, focus?}.
const SAnatomy: React.FC<P> = (p) => {
  const f = useCurrentFrame();
  const legend: (Leg & { part?: string })[] = p.s.legend || [];
  const len = LEAD + p.vo + (p.s.hold || 0) + TAIL;
  const starts = legend.map((it, i) => when(p, it, 10 + i * 20));
  const ai = starts.reduce((n, s, i) => (f >= s ? i : n), -1);
  const active = ai >= 0 ? legend[ai].part || null : null;
  const X0 = 720, W = 1920 - X0, H = 1080;
  return (
    <AbsoluteFill>
      <Background spec={p.spec} />
      <div style={{ position: "absolute", left: X0, top: 0, width: W, height: H, background: "radial-gradient(ellipse 46% 52% at 50% 50%, rgba(53,194,176,.16), transparent 70%)" }} />
      <div style={{ position: "absolute", left: X0, top: 0, width: W, height: H }}>
        <AnatomyView set={p.s.set} cam={p.s.cam || {}} len={len} w={W} h={H} active={active} since={ai >= 0 ? starts[ai] : 0} dimTo={p.s.dimTo ?? 0.3}>
          {(pts) => (
            <svg width={W} height={H} style={{ position: "absolute", inset: 0, overflow: "visible" }}>
              {legend.map((it, i) => {
                const q = it.part && pts[it.part]; if (!q || f < starts[i]) return null;
                const on = i === ai, k = interpolate(f, [starts[i], starts[i] + 14], [0, 1], { ...clamp, easing: ease });
                const c = it.c ? COL[it.c] || it.c : PAL[i % PAL.length], r = q.r, t = (f % 45) / 45;
                const bx = q.x + r * 0.72, by = q.y - r * 0.72;
                return (
                  <g key={i} opacity={on ? k : 0.75}>
                    {on && <circle cx={q.x} cy={q.y} r={r + 22 * t} fill="none" stroke={c} strokeWidth={4} opacity={0.8 * (1 - t)} />}
                    {on && <circle cx={q.x} cy={q.y} r={r * k} fill="none" stroke="#fff" strokeWidth={5} />}
                    {on && <circle cx={q.x} cy={q.y} r={r * k} fill="none" stroke={c} strokeWidth={3} strokeDasharray="10 8" />}
                    <circle cx={on ? bx : q.x} cy={on ? by : q.y} r={on ? 26 : 20} fill={c} stroke={K.navy} strokeWidth={4} />
                    <text x={on ? bx : q.x} y={(on ? by : q.y) + (on ? 10 : 8)} textAnchor="middle" fontFamily={BN} fontWeight={800} fontSize={on ? 30 : 24} fill={K.navy}>{bn(i + 1)}</text>
                  </g>
                );
              })}
            </svg>
          )}
        </AnatomyView>
      </div>
      <AbsoluteFill style={{ background: "linear-gradient(90deg, rgba(6,19,31,.9) 0%, rgba(6,19,31,.6) 30%, transparent 44%)" }} />
      <div style={{ position: "absolute", left: 110, top: 150, bottom: 150, width: 640, display: "flex", flexDirection: "column", justifyContent: "center" }}>
        {p.s.head && <Head t={p.s.head} kicker={p.s.kicker} size={50} />}
        <Legend p={p} items={legend} />
      </div>
      <div style={{ position: "absolute", right: 70, bottom: 128, fontFamily: BN, fontSize: 19, color: K.dim, background: "rgba(6,19,31,.7)", padding: "4px 14px", borderRadius: 12 }}>3D মডেল: BodyParts3D © DBCLS (CC BY 4.0) · আসল দেহের মাপে</div>
    </AbsoluteFill>
  );
};

const MAP: Record<string, React.FC<any>> = {
  title: STitle, film: SFilm, filmmark: SFilmMark, anatomy: SAnatomy, art: SArt, heart: SArt, wall: SArt, loops: SArt, cycle: SArt, vessels: SArt, bp: SArt, plaque: SArt,
  stat: SStat, steps: SSteps, list: SList, card: SCard, myth: SMyth, trap: STrap, danger: SDanger, table: STable, trail: STrail,
  recap: SRecap, outro: SOutro, quizQ: SQuiz, quizA: (q: P) => <SQuiz {...q} answer />,
};
export const SCENE_TYPES = Object.keys(MAP);

/* ---------- chrome, sources, subtitles, audio ---------- */
const Chrome: React.FC<{ spec: Spec; total: number; src?: string }> = ({ spec, total, src }) => {
  const f = useCurrentFrame();
  return (
    <>
      <div style={{ position: "absolute", left: 0, top: 0, height: 6, width: `${(f / total) * 100}%`, background: `linear-gradient(90deg, ${K.gold}, ${K.teal})` }} />
      <div style={{ position: "absolute", left: 60, top: 38, display: "flex", alignItems: "center", gap: 18, background: "rgba(6,19,31,.72)", border: `1px solid ${K.line}`, padding: "10px 22px", borderRadius: 40 }}>
        <Img src={staticFile("hbody/_brand/aiu-logo-dark.svg")} style={{ height: 30 }} />
        <div style={{ width: 2, height: 26, background: K.line }} />
        <div style={{ fontFamily: BN, fontSize: 25, color: K.ink, fontWeight: 700 }}>{spec.course}</div>
        <div style={{ fontFamily: BN, fontSize: 23, color: K.dim }}>· {spec.lessonNo}</div>
      </div>
      <div style={{ position: "absolute", right: 60, top: 40, display: "flex", flexDirection: "column", gap: 8, alignItems: "flex-end" }}>
        <span style={{ fontFamily: BN, fontSize: 20, color: K.dim, background: "rgba(6,19,31,.72)", padding: "4px 14px", borderRadius: 16 }}>এআই কণ্ঠ · 3D দৃশ্য প্রতীকী · শিক্ষামূলক</span>
        {src && <span style={{ fontFamily: BN, fontSize: 21, color: K.tealL, fontWeight: 600, background: "rgba(6,19,31,.82)", padding: "5px 16px", borderRadius: 16, border: `1.5px solid ${K.teal}55`, maxWidth: 860, textAlign: "right" }}>সূত্র: {src}</span>}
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

export const HBodyVideo: React.FC<{ spec: Spec }> = ({ spec }) => {
  const f = useCurrentFrame();
  const lens = spec.scenes.map(sceneLen);
  const starts = lens.reduce<number[]>((a, _, i) => [...a, i ? a[i - 1] + lens[i - 1] : 18], []);
  const chunks = subChunks(spec, starts);
  const cur = chunks.find((x) => f >= x.from && f < x.to + 4);
  const total = hbodyLen(spec);
  const si = starts.reduce((n, s, i) => (f >= s ? i : n), 0);
  const busy = (fr: number) => spec.scenes.some((s, i) => fr >= starts[i] + LEAD - 6 && fr <= starts[i] + LEAD + voLen(s) + 4);
  return (
    <AbsoluteFill style={{ background: K.navy }}>
      {spec.scenes.map((s, i) => {
        const S = MAP[s.type] || SCard; const len = lens[i]; const st = segStarts(s);
        return (
          <Sequence key={i} from={starts[i]} durationInFrames={len}>
            <SceneFade len={len}><S s={s} spec={spec} vo={voLen(s)} st={st} /></SceneFade>
            {s.seq.map((g, k) => g.src ? <Sequence key={k} from={LEAD + st[k]}><Audio src={staticFile(`hbody/${spec.id}/vo/${g.src}`)} /></Sequence> : null)}
            <Sequence from={0}><Audio src={staticFile(`hbody/_brand/${i === 0 ? "swell" : s.type === "outro" || s.type === "recap" ? "chime" : s.type === "quizA" ? "pop" : "whoosh"}.mp3`)} volume={0.12} /></Sequence>
          </Sequence>
        );
      })}
      <Chrome spec={spec} total={total} src={spec.scenes[si]?.src} />
      {cur && <div style={{ position: "absolute", left: 0, right: 0, bottom: 46, display: "flex", justifyContent: "center", opacity: interpolate(f, [cur.from, cur.from + 5, cur.to, cur.to + 4], [0, 1, 1, 0], clamp) }}><div style={{ maxWidth: 1500, padding: "8px 26px 12px", borderRadius: 16, background: "rgba(6,19,31,.88)", border: `1px solid ${K.line}`, fontFamily: BN, fontSize: 34, fontWeight: 500, color: "#fff", textAlign: "center", lineHeight: 1.35 }}>{cur.s.replace(/[।,]$/, "")}</div></div>}
      <Audio src={staticFile("hbody/_brand/music.mp3")} loop volume={(fr) => (busy(fr) ? 0.035 : 0.1) * interpolate(fr, [0, 30, total - 60, total], [0, 1, 1, 0], clamp)} />
    </AbsoluteFill>
  );
};
