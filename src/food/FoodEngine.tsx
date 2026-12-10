// AI University — "খাবার শরীরে কী হয়" (food-body-3d) lesson engine (2026-12-09).
// Same series look as the human-body / medicine 3D courses: deep-navy "inside the body" world, glass body, warm food accents.
// Grok clips (owner makes them: work/grok/food/FD-NN-*-h.mp4) play full screen; their LEFT THIRD is kept empty for our labels.
// Every clip scene has a `fallback` drawn by us (journey / chain / keylock / villi / beta …), so a lesson renders and stays
// correct even before a clip exists or if a clip turns out wrong. Labels are OUR job: legend (numbered, left) + optional
// marks {x,y} on the frozen frame, placed by eye from stills.
// Speech: scene.seq = [{c: text}] — scripts/food_make.py voices each segment and writes f (frames) + src.
// Scenes: title · film · filmmark · journey · chain · keylock · beta · villi · meter · spoons · plate · label · stat · steps ·
//         list · card · myth · kitchen · recap · quizQ · quizA · outro
import React from "react";
import { AbsoluteFill, Audio, Img, Loop, OffthreadVideo, Sequence, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig, Easing, delayRender, continueRender } from "remotion";
import { getLength, getPointAtLength } from "@remotion/paths";
import * as L from "lucide-react";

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
export const foodLen = (spec: Spec) => spec.scenes.reduce((n, s) => n + sceneLen(s), 0) + 36;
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
  leaf: L.Leaf, carrot: L.Carrot, lemon: L.Citrus, sun: L.Sun, moon: L.Moon, hourglass: L.Hourglass, weight: L.Weight, sofa: L.Armchair, zap: L.Zap,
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
          <Loop durationInFrames={236}><OffthreadVideo src={staticFile(`food/_clips/${clip}-h.mp4`)} muted style={{ position: "absolute", width: 1920, height: 1080, objectFit: "cover", filter: "blur(3px) saturate(1.05)" }} /></Loop>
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
   ART 1 — the digestive journey (our own diagram, glass body, viewer's left = body's right)
   viewBox 600×1000. Organs are stylised but placed correctly: liver upper right of the body (viewer's left),
   stomach under the left ribs (viewer's right), pancreas behind the stomach, small intestine coiled in the middle,
   large intestine framing it like an upside-down U.
   ===================================================================================== */
const ORG = {
  body: "M246 172 L354 172 C 392 186, 468 198, 480 252 L 472 892 C 462 948, 138 948, 128 892 L 120 252 C 132 198, 208 186, 246 172 Z",
  esophagus: "M300 150 C 300 220, 304 300, 318 395",
  stomach: "M314 392 C 322 360, 392 352, 418 392 C 444 432, 430 505, 378 522 C 340 534, 306 520, 292 502 C 304 488, 340 488, 356 470 C 372 450, 340 420, 314 392 Z",
  liver: "M150 398 C 190 360, 290 356, 336 380 C 330 420, 300 455, 240 470 C 190 480, 150 462, 150 398 Z",
  pancreas: "M262 540 C 300 528, 360 522, 410 512 C 422 518, 414 534, 400 538 C 350 548, 300 556, 268 556 C 254 552, 252 544, 262 540 Z",
  duo: "M292 502 C 262 512, 248 540, 256 566 C 264 590, 296 590, 312 580",
  small: "M312 580 C 360 590, 380 610, 370 630 C 350 660, 250 640, 240 670 C 232 700, 380 680, 384 710 C 388 740, 250 720, 244 750 C 240 780, 370 770, 372 790 C 374 805, 300 810, 250 800",
  large: "M330 860 C 300 868, 250 860, 214 835 L 196 820 L 196 612 C 196 600, 206 596, 218 596 L 404 596 C 418 596, 426 604, 426 616 L 426 800 C 426 830, 400 850, 330 860",
  route: "M300 140 C 300 220, 304 300, 318 395 C 350 420, 392 440, 380 480 C 362 505, 320 505, 292 502 C 262 512, 248 540, 256 566 C 264 590, 296 590, 312 580 C 360 590, 380 610, 370 630 C 350 660, 250 640, 240 670 C 232 700, 380 680, 384 710 C 388 740, 250 720, 244 750 C 240 780, 370 770, 372 790 C 374 805, 300 810, 250 800 L 214 830",
};
const ANCH: Record<string, [number, number]> = { mouth: [300, 136], esophagus: [304, 262], stomach: [394, 420], liver: [210, 412], gall: [262, 472], pancreas: [372, 530], duo: [254, 548], small: [312, 700], large: [196, 700], blood: [470, 600] };
const ROUTE_AT: Record<string, number> = { mouth: 0, esophagus: 0.12, stomach: 0.24, duo: 0.36, small: 0.72, large: 1, liver: 0.36, gall: 0.36, pancreas: 0.36 };
const FOCUS: Record<string, [number, number, number, number]> = {
  all: [0, 20, 600, 1000], mouth: [180, 40, 240, 400], esophagus: [170, 100, 270, 450], stomach: [200, 290, 300, 500], liver: [110, 300, 300, 500],
  duo: [160, 400, 300, 500], pancreas: [180, 400, 300, 500], small: [140, 520, 330, 550], large: [130, 520, 340, 566], upper: [130, 300, 340, 566],
};
const ORG_COL: Record<string, string> = { mouth: K.tomato, esophagus: K.turm, stomach: K.gold, liver: K.bloodD, gall: K.leaf, pancreas: K.plum, duo: K.teal, small: K.teal, large: K.sky };
const Journey: React.FC<{ p: P; stations: (Leg & { k: string })[]; focus?: string; focusSeg?: number; travel?: boolean; wave?: boolean; badges?: boolean; w?: number }> = ({ p, stations, focus = "all", focusSeg, travel = true, wave, badges = true, w = 560 }) => {
  const f = useCurrentFrame();
  const times = stations.map((s, i) => when(p, s, 12 + i * 24));
  const cur = times.reduce((n, t, i) => (f >= t ? i : n), -1);
  const lit = new Set(stations.filter((_, i) => i <= cur).map((s) => s.k));
  const act = cur >= 0 ? stations[cur].k : "";
  // camera: from whole body to the focus box
  const fz = FOCUS[focus] || FOCUS.all, A = FOCUS.all;
  const zk = focus === "all" ? 0 : interpolate(f, [focusSeg !== undefined ? at(p, focusSeg) : 4, (focusSeg !== undefined ? at(p, focusSeg) : 4) + 40], [0, 1], { ...clamp, easing: ease });
  const vb = A.map((a, i) => a + (fz[i] - a) * zk);
  // food ball along the route
  const len = getLength(ORG.route);
  let rk = 0;
  if (travel && cur >= 0) {
    const r0 = ROUTE_AT[stations[cur].k] ?? 0, nxt = stations[cur + 1], r1 = nxt ? ROUTE_AT[nxt.k] ?? r0 : r0;
    const t1 = nxt ? times[cur + 1] : times[cur] + 60;
    rk = interpolate(f, [times[cur], Math.max(times[cur] + 1, t1)], [r0, Math.max(r0, r1)], clamp);
  }
  if (focus !== "all" && !travel) rk = ROUTE_AT[focus] ?? 0;
  const pt = getPointAtLength(ORG.route, Math.max(0.001, Math.min(len - 0.001, rk * len)));
  const glow = (k: string) => (k === act ? 1 : lit.has(k) ? 0.55 : 0.18);
  const strokeOrg = (k: string, d: string, sw: number) => (
    <g key={k}>
      <path d={d} fill="none" stroke={ORG_COL[k]} strokeWidth={sw + 10} strokeLinecap="round" strokeLinejoin="round" opacity={glow(k) * 0.25} filter="url(#fdblur)" />
      <path d={d} fill="none" stroke={ORG_COL[k]} strokeWidth={sw} strokeLinecap="round" strokeLinejoin="round" opacity={0.35 + glow(k) * 0.6} />
    </g>
  );
  const fillOrg = (k: string, d: string) => (
    <g key={k}>
      <path d={d} fill={ORG_COL[k]} opacity={glow(k) * 0.3} filter="url(#fdblur)" />
      <path d={d} fill={ORG_COL[k]} fillOpacity={0.18 + glow(k) * 0.45} stroke={ORG_COL[k]} strokeWidth={2.5} strokeOpacity={0.5 + glow(k) * 0.5} />
    </g>
  );
  // peristalsis ring: a squeeze that travels down the oesophagus
  const pw = wave ? ((f % 60) / 60) : -1;
  const wp = pw >= 0 ? getPointAtLength(ORG.esophagus, pw * getLength(ORG.esophagus)) : null;
  return (
    <svg viewBox={vb.join(" ")} width={w} height={w * (1000 / 600)} style={{ overflow: "visible" }}>
      <defs>
        <filter id="fdblur" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="9" /></filter>
        <radialGradient id="fdball"><stop offset="0" stopColor="#fff" /><stop offset="0.45" stopColor={K.goldL} /><stop offset="1" stopColor={K.gold} stopOpacity="0" /></radialGradient>
        <linearGradient id="fdglass" x1="0" x2="1"><stop offset="0" stopColor="rgba(150,200,255,.10)" /><stop offset=".5" stopColor="rgba(150,200,255,.03)" /><stop offset="1" stopColor="rgba(150,200,255,.10)" /></linearGradient>
      </defs>
      <circle cx={300} cy={104} r={62} fill="url(#fdglass)" stroke={K.glassL} strokeWidth={2} />
      <path d={ORG.body} fill="url(#fdglass)" stroke={K.glassL} strokeWidth={2} />
      <ellipse cx={300} cy={138} rx={20} ry={8} fill={ORG_COL.mouth} opacity={0.3 + glow("mouth") * 0.7} />
      {strokeOrg("esophagus", ORG.esophagus, 13)}
      {fillOrg("liver", ORG.liver)}
      {fillOrg("stomach", ORG.stomach)}
      <ellipse cx={262} cy={472} rx={15} ry={11} fill={ORG_COL.gall} opacity={0.3 + glow("gall") * 0.7} />
      {fillOrg("pancreas", ORG.pancreas)}
      {strokeOrg("large", ORG.large, 30)}
      {strokeOrg("duo", ORG.duo, 15)}
      {strokeOrg("small", ORG.small, 16)}
      {wp && <circle cx={wp.x} cy={wp.y} r={13} fill="none" stroke="#fff" strokeWidth={3} opacity={0.8} />}
      {(travel || focus !== "all") && cur >= 0 && <><circle cx={pt.x} cy={pt.y} r={26} fill="url(#fdball)" /><circle cx={pt.x} cy={pt.y} r={7} fill="#fff" /></>}
      {badges && stations.map((s, i) => {
        const a = ANCH[s.k]; if (!a) return null;
        const k = interpolate(f, [times[i], times[i] + 12], [0, 1], { ...clamp, easing: ease }); if (k <= 0) return null;
        const c = s.c ? COL[s.c] || s.c : PAL[i % PAL.length], r = 17 / Math.max(0.55, 1 - zk * 0.45);
        const dx = a[0] < 300 ? -r * 1.7 : r * 1.7;
        return (
          <g key={i} opacity={k}>
            <line x1={a[0]} y1={a[1]} x2={a[0] + dx} y2={a[1] - r * 0.9} stroke={c} strokeWidth={2.4 * r / 17} />
            <circle cx={a[0]} cy={a[1]} r={5 * r / 17} fill={c} />
            <circle cx={a[0] + dx} cy={a[1] - r * 0.9} r={r} fill={c} stroke={K.navy} strokeWidth={3 * r / 17} />
            <text x={a[0] + dx} y={a[1] - r * 0.9 + r * 0.38} textAnchor="middle" fontFamily={BN} fontWeight={800} fontSize={r * 1.1} fill={K.navy}>{bn(i + 1)}</text>
          </g>
        );
      })}
    </svg>
  );
};

/* ART 2 — starch chain → glucose beads → blood (viewBox 1100×700) */
const Chain: React.FC<{ p: P; cutSeg?: number; bloodSeg?: number }> = ({ p, cutSeg = 1, bloodSeg = 2 }) => {
  const f = useCurrentFrame();
  const N = 16, c0 = at(p, Math.min(cutSeg, p.st.length - 1)), c1 = c0 + Math.max(40, segF(p.s.seq[Math.min(cutSeg, p.s.seq.length - 1)]) * 0.7);
  const b0 = bloodSeg < p.st.length ? at(p, bloodSeg) : c1 + 60, b1 = b0 + 90;
  const beads = Array.from({ length: N }, (_, i) => {
    const bx = 90 + i * 60, by = 250 + 60 * Math.sin(i * 0.7 + f / 40);
    const cutAt = c0 + (c1 - c0) * (i / N);
    const free = interpolate(f, [cutAt, cutAt + 30], [0, 1], { ...clamp, easing: ease });
    const dx = (rnd(i) - 0.5) * 70 * free, dy = (rnd(i, 5) - 0.3) * 120 * free + 8 * Math.sin((f + i * 20) / 18) * free;
    const sink = interpolate(f, [b0 + i * 3, b1 + i * 3], [0, 1], { ...clamp, easing: ease });
    const x = (bx + dx) * (1 - sink) + ((bx * 0.6 + 200 + ((f - b0) * 4)) % 1100) * sink, y = (by + dy) * (1 - sink) + (585 + 30 * Math.sin(i)) * sink;
    return { x, y, free, cutAt };
  });
  return (
    <svg viewBox="0 0 1100 700" width="100%" height="100%">
      <defs><radialGradient id="glu"><stop offset="0" stopColor="#fff" /><stop offset=".5" stopColor={K.goldL} /><stop offset="1" stopColor={K.gold} /></radialGradient></defs>
      <rect x={0} y={540} width={1100} height={95} rx={46} fill={K.blood} opacity={interpolate(f, [b0 - 30, b0], [0.15, 0.55], clamp)} />
      {Array.from({ length: 9 }, (_, i) => <ellipse key={i} cx={((i * 140 + f * 3) % 1180) - 40} cy={587 + 18 * Math.sin(i)} rx={28} ry={14} fill={K.blood} stroke={K.tomatoL} strokeOpacity={0.3} />)}
      {beads.slice(0, -1).map((b, i) => {
        const n = beads[i + 1], o = 1 - interpolate(f, [b.cutAt, b.cutAt + 8], [0, 1], clamp);
        return o > 0 ? <line key={i} x1={b.x} y1={b.y} x2={n.x} y2={n.y} stroke={K.cream} strokeWidth={6} opacity={o * 0.85} /> : null;
      })}
      {/* a branch, starch is branched */}
      {(() => { const b = beads[6], o = 1 - interpolate(f, [b.cutAt, b.cutAt + 8], [0, 1], clamp); return o > 0 ? <g opacity={o}><line x1={b.x} y1={b.y} x2={b.x + 20} y2={b.y - 80} stroke={K.cream} strokeWidth={6} /><circle cx={b.x + 20} cy={b.y - 80} r={20} fill="url(#glu)" /><line x1={b.x + 20} y1={b.y - 80} x2={b.x + 50} y2={b.y - 150} stroke={K.cream} strokeWidth={6} /><circle cx={b.x + 50} cy={b.y - 150} r={20} fill="url(#glu)" /></g> : null; })()}
      {beads.map((b, i) => <circle key={i} cx={b.x} cy={b.y} r={22} fill="url(#glu)" opacity={0.95} />)}
      {f > c0 && f < c1 + 10 && (() => { const k = (f - c0) / (c1 - c0), x = 90 + k * 60 * N, y = 250 + 60 * Math.sin(k * N * 0.7 + f / 40); return <g><circle cx={x} cy={y} r={34} fill={K.teal} opacity={0.25} /><path d={`M${x - 16} ${y - 16} L${x + 16} ${y + 16} M${x - 16} ${y + 16} L${x + 16} ${y - 16}`} stroke={K.tealL} strokeWidth={6} strokeLinecap="round" /></g>; })()}
    </svg>
  );
};

/* ART 3 — insulin key + cell door (viewBox 1100×700). mode open | stuck */
const KeyShape: React.FC<{ x: number; y: number; rot: number; s?: number; o?: number }> = ({ x, y, rot, s = 1, o = 1 }) => (
  <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${s})`} opacity={o}>
    <circle cx={-34} cy={0} r={22} fill="none" stroke={K.gold} strokeWidth={10} />
    <path d="M-12 0 L46 0 M30 0 L30 16 M42 0 L42 12" stroke={K.gold} strokeWidth={10} strokeLinecap="round" />
    <circle cx={-34} cy={0} r={40} fill={K.gold} opacity={0.15} />
  </g>
);
const KeyLock: React.FC<{ p: P; mode?: "open" | "stuck"; keySeg?: number; flowSeg?: number }> = ({ p, mode = "open", keySeg = 0, flowSeg }) => {
  const f = useCurrentFrame();
  const k0 = at(p, keySeg, 0.1), k1 = at(p, keySeg, 0.55), open0 = k1 + 10, open1 = open0 + 30;
  const fl = flowSeg !== undefined ? at(p, flowSeg) : open1;
  const stuck = mode === "stuck";
  const turn = interpolate(f, [k1, k1 + 18], [0, stuck ? 25 : 90], { ...clamp, easing: ease });
  const op = interpolate(f, [open0, open1], [0, stuck ? 0.14 : 1], { ...clamp, easing: ease });
  const kx = interpolate(f, [k0, k1], [120, 538], { ...clamp, easing: ease }), ky = interpolate(f, [k0, k1], [150, 300], { ...clamp, easing: ease }) + (f < k1 ? 14 * Math.sin(f / 9) : 0);
  const inside = stuck ? 0.15 : interpolate(f, [fl, fl + 80], [0.15, 1], clamp);
  const n = stuck ? Math.round(interpolate(f, [LEAD, LEAD + p.vo], [12, 30], clamp)) : 14;
  return (
    <svg viewBox="0 0 1100 700" width="100%" height="100%">
      <defs>
        <radialGradient id="glu2"><stop offset="0" stopColor="#fff" /><stop offset=".5" stopColor={K.goldL} /><stop offset="1" stopColor={K.gold} /></radialGradient>
        <radialGradient id="cellin" cx="80%" cy="50%" r="60%"><stop offset="0" stopColor={K.turm} stopOpacity={0.55 * inside} /><stop offset="1" stopColor={K.turm} stopOpacity={0.05} /></radialGradient>
      </defs>
      {/* blood side (left), cell interior (right) */}
      <rect x={0} y={0} width={600} height={700} fill={K.bloodD} opacity={0.22} />
      <rect x={600} y={0} width={500} height={700} fill="url(#cellin)" />
      {/* membrane */}
      <path d="M600 0 C 585 120, 620 200, 600 290 M600 410 C 580 500, 622 590, 600 700" stroke={K.tealL} strokeWidth={26} strokeLinecap="round" fill="none" opacity={0.55} />
      <path d="M600 0 C 585 120, 620 200, 600 290 M600 410 C 580 500, 622 590, 600 700" stroke={K.teal} strokeWidth={8} fill="none" />
      {/* door panels */}
      <rect x={588} y={290 - 60 * op} width={26} height={60} rx={8} fill={K.teal} />
      <rect x={588} y={350 + 60 * op} width={26} height={60} rx={8} fill={K.teal} />
      {/* lock receptor */}
      <path d="M575 250 L600 270 L625 250" stroke={K.plum} strokeWidth={10} fill="none" strokeLinecap="round" />
      <circle cx={600} cy={276} r={9} fill={K.plum} />
      <KeyShape x={kx} y={ky} rot={turn} s={0.9} />
      {/* glucose */}
      {Array.from({ length: n }, (_, i) => {
        const bx = 80 + rnd(i) * 460, by = 120 + rnd(i, 3) * 480 + 10 * Math.sin((f + i * 30) / 20);
        const go = stuck ? 0 : interpolate(f, [fl + i * 5, fl + i * 5 + 40], [0, 1], { ...clamp, easing: ease });
        const mid = { x: 600, y: 350 }, ex = 700 + rnd(i, 7) * 350, ey = 120 + rnd(i, 9) * 460;
        const x = go < 0.5 ? bx + (mid.x - bx) * go * 2 : mid.x + (ex - mid.x) * (go - 0.5) * 2;
        const y = go < 0.5 ? by + (mid.y - by) * go * 2 : mid.y + (ey - mid.y) * (go - 0.5) * 2;
        const pile = stuck ? Math.min(1, (i / n)) : 0;
        return <circle key={i} cx={stuck ? Math.min(560, bx + 60 * pile) : x} cy={y} r={16} fill="url(#glu2)" opacity={go > 0.98 ? 0.75 : 1} />;
      })}
      {stuck && <g opacity={interpolate(f, [open1, open1 + 15], [0, 1], clamp)}><rect x={650} y={300} width={240} height={100} rx={24} fill={K.tomato} /><text x={770} y={364} textAnchor="middle" fontFamily={BN} fontWeight={800} fontSize={44} fill="#fff">দরজা আটকে</text></g>}
    </svg>
  );
};

/* ART 4 — beta cells working harder, then getting tired (viewBox 1100×700) */
const Beta: React.FC<{ p: P; tireAt?: number }> = ({ p, tireAt = 0.55 }) => {
  const f = useCurrentFrame();
  const t = (f - LEAD) / Math.max(1, p.vo);
  const work = t < tireAt ? interpolate(t, [0, tireAt], [0.5, 1], clamp) : interpolate(t, [tireAt, 1], [1, 0.2], clamp);
  const cells = [[420, 420], [560, 380], [700, 430], [500, 540], [650, 560]];
  const rate = 6 + 18 * (1 - work);
  return (
    <svg viewBox="0 0 1100 700" width="100%" height="100%">
      <rect x={0} y={60} width={1100} height={110} rx={55} fill={K.blood} opacity={0.4} />
      {Array.from({ length: Math.round(8 + 22 * Math.max(0, t)) }, (_, i) => <circle key={i} cx={(rnd(i) * 1100 + f * 2) % 1100} cy={90 + rnd(i, 4) * 50} r={12} fill={K.gold} opacity={0.9} />)}
      <ellipse cx={560} cy={480} rx={260} ry={190} fill={K.plum} opacity={0.12} stroke={K.plum} strokeOpacity={0.4} strokeDasharray="10 10" strokeWidth={3} />
      {cells.map(([x, y], i) => (
        <g key={i}>
          <circle cx={x} cy={y} r={70} fill={K.gold} opacity={0.08 + 0.35 * work} filter="url(#fdblur2)" />
          <circle cx={x} cy={y} r={56} fill={K.navy3} stroke={K.goldL} strokeOpacity={0.3 + 0.6 * work} strokeWidth={4} />
          <circle cx={x} cy={y} r={18} fill={K.plum} opacity={0.8} />
        </g>
      ))}
      {Array.from({ length: 10 }, (_, i) => {
        const per = Math.round(rate + i), ph = ((f + i * 17) % per) / per, c = cells[i % 5];
        const show = rnd(i, 3) < work + 0.05;
        return show ? <KeyShape key={i} x={c[0] + (rnd(i) - 0.5) * 60} y={c[1] - 60 - ph * 300} rot={-30} s={0.42} o={1 - ph} /> : null;
      })}
      <defs><filter id="fdblur2" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="14" /></filter></defs>
    </svg>
  );
};

/* ART 5 — villi forest, absorption into blood (viewBox 1100×700) */
const Villi: React.FC<{ p: P; absorbSeg?: number }> = ({ p, absorbSeg }) => {
  const f = useCurrentFrame();
  const ab = absorbSeg !== undefined ? at(p, absorbSeg) : 1e9;
  const V = 8;
  return (
    <svg viewBox="0 0 1100 700" width="100%" height="100%">
      <defs><linearGradient id="vil" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#F7B7B0" /><stop offset="1" stopColor="#D9707A" /></linearGradient></defs>
      <rect x={0} y={600} width={1100} height={80} rx={40} fill={K.blood} opacity={0.55} />
      {Array.from({ length: 10 }, (_, i) => <ellipse key={i} cx={((i * 120 + f * 3) % 1180) - 40} cy={640} rx={26} ry={13} fill={K.blood} stroke={K.tomatoL} strokeOpacity={0.3} />)}
      <path d="M0 560 Q 550 590 1100 560 L1100 610 L0 610 Z" fill="#C85C69" opacity={0.8} />
      {Array.from({ length: V }, (_, i) => {
        const x = 90 + i * 130, sw = 10 * Math.sin((f + i * 23) / 28);
        const d = `M${x - 34} 575 C ${x - 40} 420, ${x - 34 + sw} 230, ${x + sw} 210 C ${x + 34 + sw} 230, ${x + 40} 420, ${x + 34} 575 Z`;
        return (
          <g key={i}>
            <path d={d} fill="url(#vil)" opacity={0.85} />
            <path d={`M${x - 16} 570 C ${x - 18} 420, ${x - 12 + sw} 280, ${x + sw} 262 C ${x + 12 + sw} 280, ${x + 18} 420, ${x + 16} 570`} fill="none" stroke={K.blood} strokeWidth={4} />
            <path d={`M${x} 570 C ${x} 420, ${x + sw * 0.8} 320, ${x + sw * 0.8} 290`} fill="none" stroke={K.cream} strokeWidth={5} opacity={0.8} />
          </g>
        );
      })}
      {Array.from({ length: 26 }, (_, i) => {
        const kind = i % 3, c = kind === 0 ? K.gold : kind === 1 ? K.sky : K.fat, r = kind === 2 ? 9 : 11;
        const vx = 90 + (i % V) * 130, x0 = 60 + rnd(i) * 980, y0 = 40 + rnd(i, 2) * 140;
        const go = interpolate(f, [ab + i * 4, ab + i * 4 + 70], [0, 1], { ...clamp, easing: ease });
        const drift = 12 * Math.sin((f + i * 19) / 24);
        const x = x0 + (vx - x0) * Math.min(1, go * 1.6) + drift * (1 - go), y = y0 + drift * 0.5 + (go < 0.62 ? (270 - y0) * (go / 0.62) : 270 + (370 * (go - 0.62)) / 0.38);
        return <circle key={i} cx={x} cy={y} r={r} fill={c} opacity={go > 0.97 ? 0 : 0.95} />;
      })}
    </svg>
  );
};

/* ART placeholder for a clip that has not arrived yet (only visible in previews) */
const ClipWait: React.FC<{ id?: string }> = ({ id }) => (
  <div style={{ position: "absolute", right: 120, top: 200, width: 1000, height: 600, borderRadius: 30, border: `3px dashed ${K.line}`, display: "grid", placeItems: "center" }}>
    <div style={{ fontFamily: BN, fontSize: 34, color: K.dim, textAlign: "center" }}>Grok ক্লিপ <b style={{ color: K.gold }}>{id}</b> এখনো আসেনি<br /><span style={{ fontSize: 26 }}>(fallback দৃশ্য দিলে এটা দেখা যাবে না)</span></div>
  </div>
);
const ART: Record<string, (p: P, a: any) => React.ReactNode> = {
  journey: (p, a) => <div style={{ display: "flex", justifyContent: "center", height: "100%", alignItems: "center" }}><Journey p={p} stations={a.stations || []} focus={a.focus} focusSeg={a.focusSeg} travel={a.travel !== false} wave={a.wave} badges={a.badges !== false} w={a.w || 520} /></div>,
  chain: (p, a) => <Chain p={p} cutSeg={a.cutSeg} bloodSeg={a.bloodSeg} />,
  keylock: (p, a) => <KeyLock p={p} mode={a.mode} keySeg={a.keySeg} flowSeg={a.flowSeg} />,
  beta: (p, a) => <Beta p={p} tireAt={a.tireAt} />,
  villi: (p, a) => <Villi p={p} absorbSeg={a.absorbSeg} />,
};

/* =================================== SCENES =================================== */
// title — lesson card; optional clip as veiled background
const STitle: React.FC<P> = (p) => {
  const f = useCurrentFrame();
  const has = p.s.clip && (p.spec.clips || []).includes(p.s.clip);
  return (
    <AbsoluteFill>
      {has ? <><Loop durationInFrames={236}><OffthreadVideo src={staticFile(`food/_clips/${p.s.clip}-h.mp4`)} muted style={{ position: "absolute", width: 1920, height: 1080, objectFit: "cover", transform: `scale(${1.02 + f * 0.0001})` }} /></Loop>
        <AbsoluteFill style={{ background: "linear-gradient(90deg, rgba(6,19,31,.92) 0%, rgba(6,19,31,.6) 42%, rgba(6,19,31,.05) 72%)" }} /></>
        : <Background spec={p.spec} />}
      <div style={{ position: "absolute", left: 120, top: 300, maxWidth: 900 }}>
        <Fade at={6}><div style={{ fontFamily: BN, fontSize: 32, fontWeight: 600, color: K.gold }}>{p.s.kicker || `${p.spec.module} · ${p.spec.lessonNo}`}</div></Fade>
        <Fade at={14} y={30}><div style={{ fontFamily: SERIF, fontSize: 96, lineHeight: 1.18, color: "#fff", margin: "18px 0 24px", textShadow: "0 6px 40px rgba(0,0,0,.5)" }}><Rich t={p.s.head || p.spec.title} /></div></Fade>
        {p.s.sub && <Fade at={26}><div style={{ fontFamily: BN, fontSize: 36, color: K.dim, lineHeight: 1.45 }}><Rich t={p.s.sub} /></div></Fade>}
        <Fade at={40}><div style={{ display: "flex", gap: 12, marginTop: 34 }}>{["দেখুন", "বুঝুন", "রান্নাঘরে কাজে লাগান"].map((x, i) => <span key={i} style={{ fontFamily: BN, fontSize: 24, color: K.ink, padding: "8px 18px", borderRadius: 20, border: `1.5px solid ${PAL[i]}88`, background: "rgba(255,255,255,.05)" }}>{x}</span>)}</div></Fade>
      </div>
      {!has && <div style={{ position: "absolute", right: 170, top: 130 }}><Journey p={p} stations={[{ k: "mouth", t: "", seg: 0 }, { k: "stomach", t: "", seg: 0, x: 0.3 }, { k: "small", t: "", seg: 0, x: 0.6 }]} w={480} /></div>}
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
      {has ? <Loop durationInFrames={236}><OffthreadVideo src={staticFile(`food/_clips/${p.s.clip}-h.mp4`)} muted style={{ position: "absolute", width: 1920, height: 1080, objectFit: "cover", transform: `scale(${1 + f * 0.00012})` }} /></Loop>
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

// filmmark — clip PLAYS, then PAUSES on a still (food_make.py cuts it at freezeAt) while numbered rings point at things.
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
          {!frozen ? <OffthreadVideo src={staticFile(`food/_clips/${p.s.clip}-h.mp4`)} muted style={{ width: 1920, height: 1080, objectFit: "cover" }} />
            : <Img src={staticFile(`food/_clips/${p.s.clip}-f${p.s.freezeAt ?? 4}.jpg`)} style={{ width: 1920, height: 1080, objectFit: "cover" }} />}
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
const SMeter: React.FC<P> = (p) => {
  const f = useCurrentFrame();
  const lines: { t: string; c?: string; pts: [number, number][]; seg?: number; x?: number }[] = p.s.lines || [];
  const W = 1000, H = 560, x0 = 90, y0 = 40, pw = W - x0 - 30, ph = H - y0 - 80;
  return (
    <AbsoluteFill>
      <Background spec={p.spec} />
      <Split lw={620} left={<><Head t={p.s.head || "রক্তে গ্লুকোজ"} kicker={p.s.kicker} size={50} />
        {lines.map((l, i) => <Fade key={i} at={when(p, l, 20 + i * 30)} style={{ display: "flex", alignItems: "center", gap: 16, marginBottom: 16 }}><span style={{ width: 46, height: 10, borderRadius: 5, background: l.c ? COL[l.c] : PAL[i] }} /><span style={{ fontFamily: BN, fontSize: 34, color: K.ink }}><Rich t={l.t} /></span></Fade>)}
        <Fade at={30} style={{ marginTop: 18 }}><div style={{ fontFamily: BN, fontSize: 25, color: K.dim, border: `1.5px solid ${K.line}`, borderRadius: 14, padding: "8px 14px", display: "inline-block" }}>{p.s.note || "আনুমানিক ছবি — বোঝানোর জন্য, মাপা তথ্য নয়"}</div></Fade></>}
        right={<Card style={{ width: "100%", height: "100%", padding: 24 }} tint={K.gold}>
          <svg viewBox={`0 0 ${W} ${H}`} width="100%" height="100%">
            <line x1={x0} y1={y0} x2={x0} y2={y0 + ph} stroke={K.line} strokeWidth={3} />
            <line x1={x0} y1={y0 + ph} x2={x0 + pw} y2={y0 + ph} stroke={K.line} strokeWidth={3} />
            {p.s.band && <rect x={x0} y={y0 + ph * (1 - p.s.band[1])} width={pw} height={ph * (p.s.band[1] - p.s.band[0])} fill={K.leaf} opacity={0.1} />}
            <text x={x0 - 20} y={y0 + ph / 2} transform={`rotate(-90 ${x0 - 20} ${y0 + ph / 2})`} textAnchor="middle" fontFamily={BN} fontSize={28} fill={K.dim}>{p.s.yl || "রক্তে গ্লুকোজ"}</text>
            <text x={x0 + pw / 2} y={H - 20} textAnchor="middle" fontFamily={BN} fontSize={28} fill={K.dim}>{p.s.xl || "খাওয়ার পর সময় →"}</text>
            {lines.map((l, i) => {
              const a0 = when(p, l, 20 + i * 30), k = interpolate(f, [a0, a0 + 70], [0, 1], { ...clamp, easing: ease });
              const pts = l.pts.map(([x, y]) => [x0 + x * pw, y0 + ph * (1 - y)]);
              const d = pts.map((q, j) => (j ? "L" : "M") + q[0].toFixed(1) + " " + q[1].toFixed(1)).join(" ");
              const len = getLength(d), c = l.c ? COL[l.c] : PAL[i];
              const tip = getPointAtLength(d, Math.max(0.01, len * k - 0.01));
              return k > 0 ? <g key={i}><path d={d} fill="none" stroke={c} strokeWidth={14} opacity={0.18} strokeDasharray={len} strokeDashoffset={len * (1 - k)} /><path d={d} fill="none" stroke={c} strokeWidth={6} strokeLinecap="round" strokeLinejoin="round" strokeDasharray={len} strokeDashoffset={len * (1 - k)} /><circle cx={tip.x} cy={tip.y} r={11} fill={c} /></g> : null;
            })}
          </svg>
        </Card>} />
    </AbsoluteFill>
  );
};

// spoons — grams → teaspoons (engine counts; per = grams in one teaspoon). rows: [{t, grams, per, c, seg}]
const Spoon: React.FC<{ fill: number; c: string }> = ({ fill, c }) => (
  <svg width={120} height={150} viewBox="0 0 120 150">
    <ellipse cx={60} cy={52} rx={44} ry={34} fill="#C9D3DD" /><ellipse cx={60} cy={50} rx={38} ry={28} fill="#E8EEF3" />
    <rect x={54} y={82} width={12} height={64} rx={6} fill="#C9D3DD" />
    {fill > 0 && <path d={`M${60 - 36 * fill} 52 Q 60 ${52 - 44 * fill} ${60 + 36 * fill} 52 Z`} fill={c} />}
    {fill > 0 && Array.from({ length: 7 }, (_, i) => <circle key={i} cx={60 + (rnd(i) - 0.5) * 50 * fill} cy={48 - rnd(i, 2) * 26 * fill} r={2.5} fill="#fff" opacity={0.8} />)}
  </svg>
);
const SSpoons: React.FC<P> = (p) => {
  const f = useCurrentFrame();
  const rows: { t: string; grams: number; per: number; c?: string; seg?: number; x?: number }[] = p.s.rows || [];
  return (
    <AbsoluteFill>
      <Background spec={p.spec} tone={p.s.tone} />
      <div style={{ position: "absolute", left: 120, right: 120, top: 150 }}>
        <Head t={p.s.head || ""} kicker={p.s.kicker} size={52} />
        <div style={{ display: "flex", flexDirection: "column", gap: 34 }}>
          {rows.map((r, i) => {
            const n = r.grams / r.per, a0 = when(p, r, 20 + i * 40), full = Math.floor(n), part = n - full, cnt = Math.ceil(n);
            const c = r.c ? COL[r.c] : i ? K.leaf : K.tomato;
            const nTxt = Math.abs(n - Math.round(n)) < 0.05 ? bn(Math.round(n)) : bn((Math.round(n * 2) / 2).toString().replace(".5", "½").replace(/^0½/, "½"));
            return (
              <Fade key={i} at={a0}>
                <Card style={{ padding: "18px 30px", display: "flex", alignItems: "center", gap: 30 }} tint={c}>
                  <div style={{ width: 430 }}>
                    <div style={{ fontFamily: BN, fontSize: 34, color: K.ink, fontWeight: 700, lineHeight: 1.3 }}><Rich t={r.t} /></div>
                    <div style={{ fontFamily: BN, fontSize: 30, color: c, marginTop: 6 }}>{bn(r.grams)} গ্রাম ≈ <b>{nTxt}</b> চা-চামচ</div>
                  </div>
                  <div style={{ display: "flex", gap: 6, flexWrap: "wrap", flex: 1 }}>
                    {Array.from({ length: cnt }, (_, j) => {
                      const k = interpolate(f, [a0 + 10 + j * 7, a0 + 22 + j * 7], [0, 1], { ...clamp, easing: ease });
                      return <div key={j} style={{ opacity: k, transform: `translateY(${(1 - k) * -30}px)` }}><Spoon fill={j < full ? 1 : part} c={c} /></div>;
                    })}
                  </div>
                </Card>
              </Fade>
            );
          })}
        </div>
        {p.s.note && <Fade at={v(p, 0.4)} style={{ marginTop: 22 }}><div style={{ fontFamily: BN, fontSize: 26, color: K.dim }}>{p.s.note}</div></Fade>}
      </div>
    </AbsoluteFill>
  );
};

// plate — a thali filling part by part. parts: [{t, frac, c, seg, x}] (fractions ONLY from a source)
const SPlate: React.FC<P> = (p) => {
  const f = useCurrentFrame();
  const parts: { t: string; frac: number; c?: string; seg?: number; x?: number }[] = p.s.parts || [];
  let a = -90;
  const R = 250, cx = 300, cy = 300;
  return (
    <AbsoluteFill>
      <Background spec={p.spec} />
      <Split lw={640} left={<><Head t={p.s.head || ""} kicker={p.s.kicker} size={50} /><Legend p={p} items={parts.map((x, i) => ({ t: x.t, seg: x.seg, x: x.x, c: x.c || ["l", "g", "t", "r"][i % 4] }))} />{p.s.note && <Fade at={v(p, 0.5)} style={{ marginTop: 20 }}><div style={{ fontFamily: BN, fontSize: 24, color: K.dim }}>{p.s.note}</div></Fade>}</>}
        right={<div style={{ display: "grid", placeItems: "center", height: "100%" }}><svg viewBox="0 0 600 600" width={680} height={680}>
          <circle cx={cx} cy={cy} r={290} fill="#D8DEE4" /><circle cx={cx} cy={cy} r={270} fill="#EEF2F5" />
          {parts.map((x, i) => {
            const a0 = a, a1 = a + x.frac * 360; a = a1;
            const k = interpolate(f, [when(p, x, 20 + i * 30), when(p, x, 20 + i * 30) + 24], [0, 1], { ...clamp, easing: ease });
            const e = a0 + (a1 - a0) * k, rad = (d: number) => (d * Math.PI) / 180;
            const large = e - a0 > 180 ? 1 : 0, c = x.c ? COL[x.c] : [K.leaf, K.gold, K.teal, K.tomato][i % 4];
            if (k <= 0) return null;
            return <path key={i} d={`M${cx} ${cy} L${cx + R * Math.cos(rad(a0))} ${cy + R * Math.sin(rad(a0))} A${R} ${R} 0 ${large} 1 ${cx + R * Math.cos(rad(e))} ${cy + R * Math.sin(rad(e))} Z`} fill={c} stroke="#EEF2F5" strokeWidth={6} />;
          })}
        </svg></div>} />
    </AbsoluteFill>
  );
};

// label — a brand-free food label; rows light up in order (no numbers unless a source gives them)
const SLabel: React.FC<P> = (p) => {
  const f = useCurrentFrame();
  const rows: { t: string; v?: string; seg?: number; x?: number; d?: string }[] = p.s.rows || [];
  const act = rows.reduce((n, r, i) => (f >= when(p, r, 20 + i * 30) ? i : n), -1);
  return (
    <AbsoluteFill>
      <Background spec={p.spec} clip={p.s.clip} />
      <Split lw={700} left={<>{<Head t={p.s.head || "লেবেলে কী দেখবেন"} kicker={p.s.kicker} size={50} />}{act >= 0 && rows[act].d && <Fade key={act} at={when(p, rows[act], 0) + 6}><Card style={{ padding: "22px 26px" }} tint={K.gold}><div style={{ fontFamily: BN, fontSize: 34, color: K.ink, lineHeight: 1.45 }}><Rich t={rows[act].d!} /></div></Card></Fade>}</>}
        right={<div style={{ display: "grid", placeItems: "center", height: "100%" }}><div style={{ width: 640, background: "#fff", borderRadius: 18, padding: "26px 30px", boxShadow: "0 30px 80px rgba(0,0,0,.5)", transform: "rotate(-1.5deg)" }}>
          <div style={{ fontFamily: BN, fontSize: 40, fontWeight: 800, color: "#111", borderBottom: "8px solid #111", paddingBottom: 6 }}>{p.s.title || "পুষ্টি তথ্য"}</div>
          {rows.map((r, i) => (
            <div key={i} style={{ display: "flex", justifyContent: "space-between", fontFamily: BN, fontSize: 31, color: "#111", padding: "10px 12px", borderBottom: "2px solid #ccc", background: i === act ? "rgba(245,184,65,.45)" : "transparent", borderRadius: 8, outline: i === act ? `4px solid ${K.turm}` : "none", transition: "none" }}>
              <span style={{ fontWeight: i === act ? 800 : 500 }}>{r.t}</span><span>{r.v || "— —"}</span>
            </div>
          ))}
        </div></div>} />
    </AbsoluteFill>
  );
};

// stat — big numbers with their source (only ✅ numbers from the plan's fact table)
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
                <div style={{ fontFamily: SERIF, fontSize: x.n.length > 8 ? (it.length > 2 ? 60 : 76) : 92, color: x.c ? COL[x.c] : PAL[i], lineHeight: 1.1, whiteSpace: "nowrap" }}>{x.n}</div>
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
const Doctor: React.FC = () => <span style={{ fontFamily: BN, fontSize: 30, fontWeight: 700, color: K.navy, background: K.tealL, padding: "10px 24px", borderRadius: 22, display: "inline-flex", gap: 12, alignItems: "center" }}><L.Stethoscope size={30} color={K.navy} />নিজের অবস্থার জন্য চিকিৎসক/পুষ্টিবিদের পরামর্শ নিন</span>;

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
const SKitchen: React.FC<P> = (p) => {
  const f = useCurrentFrame(); const { fps } = useVideoConfig();
  const it: { t: string; icon?: string; seg?: number; x?: number }[] = p.s.items || [];
  return (
    <AbsoluteFill>
      <Background spec={p.spec} clip={p.s.clip} />
      <div style={{ position: "absolute", left: 120, right: 120, top: 170 }}>
        <Head t={p.s.head || "রান্নাঘরে কী বদলাবেন"} kicker="ছোট অভ্যাস, বড় তফাত" size={54} />
        <div style={{ display: "grid", gridTemplateColumns: `repeat(${it.length}, 1fr)`, gap: 28 }}>
          {it.map((x, i) => {
            const a0 = when(p, x, v(p, 0.1 + (0.7 * i) / it.length)), tk = pop(f, fps, a0 + 12);
            return (
              <Pop key={i} at={a0}>
                <Card style={{ padding: "34px 30px", minHeight: 330, display: "flex", flexDirection: "column", gap: 20 }} tint={K.leaf}>
                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                    <div style={{ width: 84, height: 84, borderRadius: 24, background: `${K.gold}22`, display: "grid", placeItems: "center" }}><Ico k={x.icon || "pot"} c={K.gold} s={48} /></div>
                    <div style={{ transform: `scale(${tk})` }}><L.CircleCheck size={60} color={K.leaf} /></div>
                  </div>
                  <div style={{ fontFamily: BN, fontSize: 38, color: K.ink, lineHeight: 1.4, fontWeight: 600 }}><Rich t={x.t} /></div>
                </Card>
              </Pop>
            );
          })}
        </div>
        <Fade at={v(p, 0.85)} style={{ marginTop: 24 }}><div style={{ fontFamily: BN, fontSize: 25, color: K.dim }}>সাধারণ স্বাস্থ্য-পরামর্শ — কারও ব্যক্তিগত ডায়েট-প্ল্যান নয়।</div></Fade>
      </div>
    </AbsoluteFill>
  );
};

// quiz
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
    <div style={{ position: "absolute", inset: 0, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", textAlign: "center", padding: "0 200px" }}>
      <Pop at={4}><Img src={staticFile("food/_brand/aiu-logo-dark.svg")} style={{ height: 84 }} /></Pop>
      <Fade at={16}><div style={{ fontFamily: SERIF, fontSize: 74, color: "#fff", margin: "36px 0 14px" }}>{p.s.head || "পরের পাঠে দেখা হবে"}</div></Fade>
      {p.spec.next && <Fade at={28}><div style={{ fontFamily: BN, fontSize: 42, color: K.ink, marginTop: 14 }}>পরের পাঠ: <span style={{ color: K.gold, fontWeight: 700 }}>{p.spec.next}</span></div></Fade>}
      <Fade at={42}><div style={{ fontFamily: BN, fontSize: 29, color: K.dim, marginTop: 36, lineHeight: 1.5 }}>এই কোর্স শিক্ষা ও সচেতনতার জন্য — চিকিৎসক বা পুষ্টিবিদের পরামর্শের বিকল্প নয়। <span style={{ color: K.ink, fontWeight: 700 }}>aiuniversitybd.com</span></div></Fade>
    </div>
  </AbsoluteFill>
);

const MAP: Record<string, React.FC<any>> = {
  title: STitle, film: SFilm, filmmark: SFilmMark, journey: SArt, chain: SArt, keylock: SArt, beta: SArt, villi: SArt, art: SArt,
  meter: SMeter, spoons: SSpoons, plate: SPlate, label: SLabel, stat: SStat, steps: SSteps, list: SList, card: SCard, myth: SMyth,
  kitchen: SKitchen, recap: SRecap, outro: SOutro, quizQ: SQuiz, quizA: (q: P) => <SQuiz {...q} answer />,
};
export const SCENE_TYPES = Object.keys(MAP);

/* ---------- chrome, sources, subtitles, audio ---------- */
const Chrome: React.FC<{ spec: Spec; total: number; src?: string }> = ({ spec, total, src }) => {
  const f = useCurrentFrame();
  return (
    <>
      <div style={{ position: "absolute", left: 0, top: 0, height: 6, width: `${(f / total) * 100}%`, background: `linear-gradient(90deg, ${K.gold}, ${K.teal})` }} />
      <div style={{ position: "absolute", left: 60, top: 38, display: "flex", alignItems: "center", gap: 18, background: "rgba(6,19,31,.72)", border: `1px solid ${K.line}`, padding: "10px 22px", borderRadius: 40 }}>
        <Img src={staticFile("food/_brand/aiu-logo-dark.svg")} style={{ height: 30 }} />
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

export const FoodVideo: React.FC<{ spec: Spec }> = ({ spec }) => {
  const f = useCurrentFrame();
  const lens = spec.scenes.map(sceneLen);
  const starts = lens.reduce<number[]>((a, _, i) => [...a, i ? a[i - 1] + lens[i - 1] : 18], []);
  const chunks = subChunks(spec, starts);
  const cur = chunks.find((x) => f >= x.from && f < x.to + 4);
  const total = foodLen(spec);
  const si = starts.reduce((n, s, i) => (f >= s ? i : n), 0);
  const busy = (fr: number) => spec.scenes.some((s, i) => fr >= starts[i] + LEAD - 6 && fr <= starts[i] + LEAD + voLen(s) + 4);
  return (
    <AbsoluteFill style={{ background: K.navy }}>
      {spec.scenes.map((s, i) => {
        const S = MAP[s.type] || SCard; const len = lens[i]; const st = segStarts(s);
        return (
          <Sequence key={i} from={starts[i]} durationInFrames={len}>
            <SceneFade len={len}><S s={s} spec={spec} vo={voLen(s)} st={st} /></SceneFade>
            {s.seq.map((g, k) => g.src ? <Sequence key={k} from={LEAD + st[k]}><Audio src={staticFile(`food/${spec.id}/vo/${g.src}`)} /></Sequence> : null)}
            <Sequence from={0}><Audio src={staticFile(`food/_brand/${i === 0 ? "swell" : s.type === "outro" || s.type === "recap" ? "chime" : s.type === "quizA" ? "pop" : "whoosh"}.mp3`)} volume={0.12} /></Sequence>
          </Sequence>
        );
      })}
      <Chrome spec={spec} total={total} src={spec.scenes[si]?.src} />
      {cur && <div style={{ position: "absolute", left: 0, right: 0, bottom: 46, display: "flex", justifyContent: "center", opacity: interpolate(f, [cur.from, cur.from + 5, cur.to, cur.to + 4], [0, 1, 1, 0], clamp) }}><div style={{ maxWidth: 1500, padding: "8px 26px 12px", borderRadius: 16, background: "rgba(6,19,31,.88)", border: `1px solid ${K.line}`, fontFamily: BN, fontSize: 34, fontWeight: 500, color: "#fff", textAlign: "center", lineHeight: 1.35 }}>{cur.s.replace(/[।,]$/, "")}</div></div>}
      <Audio src={staticFile("food/_brand/music.mp3")} loop volume={(fr) => (busy(fr) ? 0.035 : 0.1) * interpolate(fr, [0, 30, total - 60, total], [0, 1, 1, 0], clamp)} />
    </AbsoluteFill>
  );
};
