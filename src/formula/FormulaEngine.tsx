// AI University — "অর্গানিক ফর্মুলা ল্যাব" (formula-lab) lesson engine (2026-12-14, v1 — two sample lessons for the owner).
// Light lab look (white bench, ink #14151B, brand orange #FF5A1F only as accent) with REAL 3D lab objects (Lab3D.tsx).
// Layout 1920×1080: picture 0–920, subtitles in their own ink band 920–1080 (never over the picture).
// Speech: scene.seq = [{c}] — scripts/formula_make.py voices each segment (free fish clone of Ashwat) and writes f + src.
// 3D scenes: hero · xray · molecule · micelle · cuticle · jars · reaction · oils · scale · beakers
// 2D scenes: label · curve · ph · calc · superfat · gear · points · quizQ · quizA · recap · homework · outro
import React, { useEffect, useState } from "react";
import * as THREE from "three";
import * as Lc from "lucide-react";
import { AbsoluteFill, Audio, Img, Sequence, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig, Easing, delayRender, continueRender } from "remotion";
import * as L3 from "./Lab3D";

export const W = 1920, H = 1080, CH = 920;
export const C = { ink: "#14151B", ink2: "#2A2C36", bg: "#F4F4F7", card: "#FFFFFF", line: "rgba(20,21,27,.10)", dim: "rgba(20,21,27,.62)", acc: "#FF5A1F", good: "#1F9D55", bad: "#D93A2B",
  water: "#2F9BD6", surf: "#D9921A", cond: "#6F55E0", thick: "#1F9D78", pres: "#D6336C", ph: "#0E9AA7", oil: "#C98A0B" };
const COL: Record<string, string> = { o: C.acc, g: C.good, r: C.bad, w: C.water, s: C.surf, c: C.cond, t: C.thick, p: C.pres, h: C.ph, y: C.oil, k: C.ink };
const BN = "Anek", MONO = "JBMono";
const FONTS: Promise<any> = typeof document === "undefined" ? Promise.resolve() : Promise.all(
  ([["Anek", "fonts/AnekBangla.ttf", "100 900"], ["JBMono", "fonts/JetBrainsMono-Bold.ttf", "700"]] as const).map(([n, u, w]) => {
    const ff = new FontFace(n, `url(${staticFile(u)})`, { weight: w });
    return ff.load().then(() => { document.fonts.add(ff); }).catch(() => {});
  }));
if (typeof document !== "undefined") { const h = delayRender("formula fonts"); FONTS.then(() => continueRender(h)); }
const useFonts = () => { const [ok, set] = useState(false); useEffect(() => { FONTS.then(() => set(true)); }, []); return ok; };

const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const ease = Easing.bezier(0.16, 1, 0.3, 1);
export const bn = (n: number | string) => String(n).replace(/\d/g, (d) => "০১২৩৪৫৬৭৮৯"[+d]);
const pop = (f: number, fps: number, d: number) => spring({ frame: f - d, fps, config: { damping: 14, mass: 0.6 } });

/* ---------- timing ---------- */
export type Seg = { c: string; f?: number; src?: string };
export type Scene = { type: string; seq: Seg[]; hold?: number; src?: string; [k: string]: any };
export type Spec = { id: string; course: string; lessonNo: string; title: string; next: string; scenes: Scene[] };
const LEAD = 14, TAIL = 18, GAP = 9;
const segF = (g: Seg) => g.f || Math.max(45, Math.round((g.c || "").length * 2.1));
const voLen = (s: Scene) => s.seq.reduce((n, g, i) => n + segF(g) + (i ? GAP : 0), 0);
const segStarts = (s: Scene) => s.seq.reduce<number[]>((a, g, i) => [...a, i ? a[i - 1] + segF(s.seq[i - 1]) + GAP : 0], []);
const sceneLen = (s: Scene) => LEAD + voLen(s) + (s.hold || 0) + TAIL;
export const formulaLen = (spec: Spec) => spec.scenes.reduce((n, s) => n + sceneLen(s), 0) + 36;
type P = { s: Scene; spec: Spec; vo: number; st: number[] };
const v = (p: P, x: number) => LEAD + p.vo * x;
const at = (p: P, k: number, x = 0) => { const kk = Math.max(0, Math.min(k, p.st.length - 1)); return LEAD + (p.st[kk] || 0) + segF(p.s.seq[kk] || { c: "" }) * x; };
const when = (p: P, o: { seg?: number; x?: number } | undefined, d: number) => (o && o.seg !== undefined ? at(p, o.seg, o.x || 0) : d);
const beat = (p: P, i: number) => { const b = p.s.beats?.[i]; return b === undefined ? v(p, (i + 0.5) / 4) : Array.isArray(b) ? at(p, b[0], b[1]) : at(p, b); };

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
    return m ? <span key={i} style={{ color: COL[m[1]] || C.acc, fontWeight: 700 }}>{m[2]}</span> : <span key={i}>{x}</span>;
  })}</span>
);
const Head: React.FC<{ t: string; at?: number; kicker?: string; size?: number }> = ({ t, at: a = 2, kicker, size = 54 }) => (
  <Fade at={a} style={{ marginBottom: 26 }}>
    {kicker && <div style={{ fontFamily: BN, fontSize: 26, color: C.acc, fontWeight: 600, marginBottom: 8 }}>{kicker}</div>}
    <div style={{ fontFamily: BN, fontSize: size, fontWeight: 700, color: C.ink, lineHeight: 1.25 }}><Rich t={t} /></div>
  </Fade>
);
const Card: React.FC<{ children: React.ReactNode; style?: React.CSSProperties; tint?: string }> = ({ children, style, tint }) => (
  <div style={{ background: C.card, border: `1.5px solid ${tint ? tint + "55" : C.line}`, borderRadius: 22, boxShadow: "0 18px 44px rgba(20,21,27,.08), 0 2px 6px rgba(20,21,27,.05)", ...style }}>{children}</div>
);
const Num: React.FC<{ n: number; c: string; s?: number }> = ({ n, c, s = 48 }) => (
  <span style={{ width: s, height: s, borderRadius: s / 2, background: c, color: "#fff", display: "grid", placeItems: "center", fontFamily: BN, fontSize: s * 0.56, fontWeight: 800, flex: "none", boxShadow: `0 0 0 5px ${c}26` }}>{bn(n)}</span>
);
const ICON: Record<string, any> = {
  hand: Lc.Hand, glasses: Lc.Glasses, shirt: Lc.Shirt, wind: Lc.Wind, ban: Lc.Ban, check: Lc.CircleCheck, warn: Lc.TriangleAlert, info: Lc.Info,
  drop: Lc.Droplet, flask: Lc.FlaskConical, beaker: Lc.TestTubeDiagonal, scale: Lc.Scale, calc: Lc.Calculator, book: Lc.NotebookPen, clock: Lc.Clock,
  baby: Lc.Baby, water: Lc.ShowerHead, eye: Lc.Eye, tag: Lc.Tag, leaf: Lc.Leaf, sparkle: Lc.Sparkles, thermo: Lc.Thermometer, pot: Lc.CookingPot,
  shield: Lc.ShieldCheck, search: Lc.ScanSearch, list: Lc.ListOrdered, hosp: Lc.Hospital, box: Lc.Package, home: Lc.House, soap: Lc.Bubbles,
};
const Ico: React.FC<{ k?: string; c?: string; s?: number }> = ({ k, c = C.ink, s = 40 }) => { const I = ICON[k || "info"] || Lc.Info; return <I size={s} color={c} strokeWidth={2.1} />; };

/* ---------- background: bright lab, soft bench ---------- */
const Backdrop: React.FC = () => {
  const f = useCurrentFrame();
  return (
    <AbsoluteFill style={{ height: CH }}>
      <AbsoluteFill style={{ background: `radial-gradient(70% 70% at ${62 + 3 * Math.sin(f / 200)}% 40%, #FFFFFF 0%, #F3F3F7 55%, #E6E7EE 100%)` }} />
      <div style={{ position: "absolute", left: 0, right: 0, top: 640, height: CH - 640, background: "linear-gradient(180deg, rgba(20,21,27,0) 0%, rgba(20,21,27,.035) 40%, rgba(20,21,27,.06) 100%)" }} />
      <svg width={W} height={CH} style={{ position: "absolute", inset: 0, opacity: 0.5 }}>
        {Array.from({ length: 9 }, (_, i) => <circle key={i} cx={1380 + 420 * Math.cos(i * 0.7 + f / 400)} cy={300 + 200 * Math.sin(i * 1.1 + f / 380)} r={60 + i * 12} fill="none" stroke="rgba(20,21,27,.035)" strokeWidth={2} />)}
      </svg>
    </AbsoluteFill>
  );
};
type Leg = { t: string; d?: string; seg?: number; x?: number; c?: string };
const legCol = (it: Leg, i: number) => (it.c ? COL[it.c] || it.c : [C.water, C.surf, C.cond, C.thick, C.pres, C.ph][i % 6]);
const Legend: React.FC<{ p: P; items: Leg[]; size?: number }> = ({ p, items, size = 34 }) => {
  const f = useCurrentFrame();
  const active = items.reduce((n, it, i) => (f >= when(p, it, 10 + i * 20) ? i : n), -1);
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
      {items.map((it, i) => {
        const c = legCol(it, i);
        return (
          <Fade key={i} at={when(p, it, 10 + i * 20)} x={-24} y={0}>
            <div style={{ display: "flex", alignItems: "center", gap: 18, padding: "9px 18px 9px 9px", borderRadius: 20, background: i === active ? "#fff" : "rgba(255,255,255,.55)", border: `2px solid ${i === active ? c : "transparent"}`, boxShadow: i === active ? "0 10px 28px rgba(20,21,27,.08)" : "none" }}>
              <Num n={i + 1} c={c} s={size + 12} />
              <div>
                <div style={{ fontFamily: BN, fontSize: size, fontWeight: 700, color: C.ink, lineHeight: 1.22 }}><Rich t={it.t} /></div>
                {it.d && <div style={{ fontFamily: BN, fontSize: size * 0.68, color: C.dim, lineHeight: 1.3, marginTop: 2 }}><Rich t={it.d} /></div>}
              </div>
            </div>
          </Fade>
        );
      })}
    </div>
  );
};

/* =====================================================================================
   3D scenes — left text column, right 3D stage, numbered marks projected from the 3D points
   ===================================================================================== */
const SX = 700, SW = W - SX;
const DEF_CAM: Record<string, L3.Cam> = {
  hero: { az: [-18, 12], el: [10, 13], dist: [32, 29], target: [0, 5.4, 0], fov: 30 },
  xray: { az: [-6, 6], el: [16, 19], dist: [40, 37], target: [0, 4.2, 1.5], fov: 30 },
  molecule: { az: [0, 0], el: [8, 8], dist: [28, 25], target: [0.8, 0, 0], fov: 30 },
  micelle: { az: [-8, 10], el: [10, 14], dist: [27, 25], target: [2, 1.5, 0], fov: 32 },
  cuticle: { az: [0, 0], el: [14, 10], dist: [36, 32], target: [1, 1, 0], fov: 30 },
  jars: { az: [-10, 10], el: [22, 26], dist: [30, 28], target: [0, 2.2, 0], fov: 30 },
  reaction: { az: [0, 0], el: [6, 6], dist: [27, 25], target: [2.2, 0, 0], fov: 32 },
  oils: { az: [-14, 14], el: [12, 14], dist: [44, 40], target: [0, 4.6, 0], fov: 30 },
  scale: { az: [-22, -8], el: [18, 20], dist: [34, 32], target: [0, 4.2, 0], fov: 32 },
  beakers: { az: [-8, 8], el: [12, 14], dist: [30, 28], target: [0, 4.2, 0], fov: 30 },
  bench: { az: [-16, 10], el: [24, 28], dist: [46, 43], target: [0, 4.4, 1.5], fov: 30 },
  pot: { az: [-14, 6], el: [20, 24], dist: [36, 33], target: [1.2, 3.6, 0], fov: 30 },
  infuse: { az: [-12, 8], el: [18, 22], dist: [36, 33], target: [1.2, 4.2, 0], fov: 30 },
  emulsion: { az: [-8, 8], el: [12, 15], dist: [30, 28], target: [0, 4.0, 0], fov: 30 },
  strip: { az: [-10, 4], el: [12, 15], dist: [32, 30], target: [2.6, 4.6, 0], fov: 30 },
  rack: { az: [-20, 6], el: [22, 26], dist: [34, 31], target: [0, 2.6, 0], fov: 30 },
  phases: { az: [-8, 8], el: [16, 19], dist: [34, 31], target: [0, 4.2, 0], fov: 30 },
  lineup: { az: [-14, 12], el: [12, 15], dist: [40, 37], target: [0, 5.0, 0], fov: 30 },
};
const NEWOBJ = new Set(["bench", "pot", "infuse", "emulsion", "strip", "rack", "phases", "lineup", "hero-oil", "hero-cream", "hero-lineup"]);
const xf = (p: L3.V3, rot?: [number, number, number]): L3.V3 => (rot ? (new THREE.Vector3(...p).applyEuler(new THREE.Euler(...rot)).toArray() as L3.V3) : p);
type Mark = { n?: number; p: L3.V3; c?: string; seg?: number; x?: number; label?: string; sign?: string };
const Marks: React.FC<{ proj: (p: L3.V3) => [number, number]; marks: Mark[]; p: P }> = ({ proj, marks, p }) => {
  const f = useCurrentFrame(); const { fps } = useVideoConfig();
  return (<>{marks.map((m, i) => {
    const a = when(p, m, 12), k = pop(f, fps, a); if (f < a) return null;
    const [x, y] = proj(m.p), c = m.c ? COL[m.c] || m.c : C.acc;
    if (m.sign) return <div key={i} style={{ position: "absolute", left: SX + x - 22, top: y - 22, width: 44, height: 44, borderRadius: 22, background: c, color: "#fff", fontFamily: MONO, fontSize: 34, display: "grid", placeItems: "center", transform: `scale(${k})`, boxShadow: `0 0 0 6px ${c}33`, opacity: m.label === "fade" ? 1 - interpolate(f, [p.s.fadeSigns || 1e9, (p.s.fadeSigns || 1e9) + 30], [0, 1], clamp) : 1 }}>{m.sign}</div>;
    return (
      <div key={i} style={{ position: "absolute", left: SX + x, top: y, transform: `translate(-50%,-50%) scale(${k})`, display: "flex", alignItems: "center", gap: 10 }}>
        {m.n !== undefined && <Num n={m.n} c={c} s={52} />}
        {m.label && <span style={{ fontFamily: BN, fontSize: 28, fontWeight: 700, color: C.ink, background: "#fff", padding: "6px 14px", borderRadius: 14, border: `2px solid ${c}`, whiteSpace: "nowrap" }}><Rich t={m.label} /></span>}
      </div>
    );
  })}</>);
};

const S3D: React.FC<P> = (p) => {
  const f = useCurrentFrame(); const fonts = useFonts();
  const s = p.s, obj: string = s.obj || s.type, cam: L3.Cam = { ...DEF_CAM[obj.startsWith("hero") ? "hero" : obj], ...(s.cam || {}) };
  const len = sceneLen(s), k = interpolate(f, [0, len], [0, 1], clamp);
  const proj = L3.projector(cam, k, SW, CH);
  const n0 = (s.seq || []).length, raw: Leg[] = s.items || [];
  const items: Leg[] = NEWOBJ.has(obj) ? raw.map((it, i) => (it.seg === undefined ? { ...it, seg: Math.min(n0 - 1, Math.floor(((i + (s.offset ?? 0.6)) * n0) / (raw.length + 0.6))) } : it)) : raw;
  const fixed = (P: L3.V3[]) => items.slice(0, P.length).map((it, i) => ({ n: i + 1, c: legCol(it, i), p: P[i], seg: it.seg, x: (it.x || 0) + 0.12 }));
  let body: React.ReactNode = null, marks: Mark[] = s.marks || [], rot: [number, number, number] | undefined;
  if (obj === "hero-bottle") body = <><L3.Bottle rot={Math.sin(f / 70) * 0.55} /><L3.Bubbles f={f} base={[0, 0.5, 0]} box={[13, 13, 7]} /></>;
  else if (obj === "hero-soap") body = <><L3.SoapBars f={f} /><L3.Bubbles f={f} base={[0, 1, 0]} box={[14, 12, 8]} size={0.6} /></>;
  else if (obj === "xray") {
    const its = items.map((it, i) => ({ c: legCol(it, i), at: when(p, it, v(p, 0.2 + 0.12 * i)) }));
    body = <L3.XrayScene f={f} glassAt={beat(p, 0)} items={its} />;
    marks = items.map((it, i) => { const q = L3.vialPos(i, items.length); return { n: i + 1, c: legCol(it, i), p: [q[0], 4.6, q[2]] as L3.V3, seg: it.seg, x: (it.x || 0) + 0.15 }; });
  } else if (obj === "molecule") {
    rot = [f * 0.006, Math.sin(f / 90) * 0.35, 0];
    body = <L3.SurfMolecule f={f} glowHead={L3.ramp(f, beat(p, 0), beat(p, 0) + 30)} glowTail={L3.ramp(f, beat(p, 1), beat(p, 1) + 30)} />;
    marks = [{ n: 1, c: "w", p: xf([4.6, 1.9, 0], rot), seg: s.beats?.[0] }, { n: 2, c: "s", p: xf([-1, 1.6, 0], rot), seg: s.beats?.[1] }];
  } else if (obj === "micelle") {
    const lift = beat(p, 2), cc = L3.micelleCenter(f, lift);
    body = <L3.MicelleScene f={f} come={beat(p, 0)} done={beat(p, 1)} lift={lift} />;
    marks = [{ n: 1, c: "y", p: [cc[0], cc[1] + 4, cc[2]], seg: 0 }, { n: 2, c: "#5A3B26", p: [-4.5, -1.2, 1.6], seg: 0, x: 0.5 }, { n: 3, c: "w", p: [-6, 4.2, 0], seg: s.beats?.[0] }];
  } else if (obj === "cuticle") {
    rot = [0.18, -0.25, 0];
    body = <L3.CuticleScene f={f} dep={beat(p, 1)} done={beat(p, 2)} />;
    p.s.fadeSigns = beat(p, 2) + 30;
    const minus = [-8, -3, 2, 7].map((x, i) => ({ sign: "−", c: "r", label: "fade", p: xf([x, 2.9, 0.6], rot), seg: s.beats?.[0], x: i * 0.15 }));
    const plus = [0, 2, 4, 6].map((j, i) => ({ sign: "+", c: "#3E7BFA", p: xf([L3.polyLand(j)[0], 3.2, 0], rot), seg: s.beats?.[2], x: i * 0.15 }));
    marks = [...minus, ...plus];
  } else if (obj === "jars") {
    body = <L3.JarsScene f={f} grow={beat(p, 0)} growEnd={beat(p, 1)} />;
    marks = [{ label: s.left || "[r:প্রিজারভেটিভ ছাড়া]", c: "r", p: [L3.jarX(0), -1.2, 2.6], seg: 0 }, { label: s.right || "[g:প্রিজারভেটিভসহ]", c: "g", p: [L3.jarX(1), -1.2, 2.6], seg: 0 }];
  } else if (obj === "reaction") {
    body = <L3.ReactionScene f={f} come={beat(p, 0)} split={beat(p, 1)} />;
    marks = s.marks || [];
  } else if (obj === "oils") {
    const its = items.map((it, i) => ({ c: s.colors?.[i] || legCol(it, i), at: when(p, it, v(p, 0.2 + 0.2 * i)) }));
    body = <L3.OilsScene f={f} items={its} />;
    marks = items.map((it, i) => ({ n: i + 1, c: legCol(it, i), p: [L3.oilX(i), 10.2, 0] as L3.V3, seg: it.seg, x: (it.x || 0) + 0.2 }));
  } else if (obj === "scale") {
    const pours = (s.pours || []).map((q: any) => ({ c: q.c, g: q.g, at: at(p, q.seg, q.x || 0.05), end: at(p, q.seg, q.x2 || 0.75) }));
    body = <L3.ScaleScene f={f} pours={pours} />;
    const g = pours.reduce((n: number, q: any) => n + q.g * L3.ramp(f, q.at + 20, q.end), 0);
    const [dx, dy] = proj(L3.SCALE_DISPLAY);
    marks = [];
    body = <>{body}</>;
    (p as any)._readout = { x: SX + dx, y: dy, g };
  } else if (obj === "beakers") {
    body = <L3.BeakersScene f={f} good={beat(p, 0)} bad={beat(p, 1)} />;
    marks = [{ label: s.left || "[g:✓ পানিতে লাই]", c: "g", p: [L3.beakX(0), 8.6, 0], seg: s.beats?.[0] }, { label: s.right || "[r:✗ লাইয়ে পানি]", c: "r", p: [L3.beakX(1), 8.6, 0], seg: s.beats?.[1] }];
  }
  else if (obj === "hero-oil") body = <L3.HeroOil f={f} />;
  else if (obj === "hero-cream") body = <L3.HeroCream f={f} />;
  else if (obj === "hero-lineup") body = <L3.LineupScene f={f} labels={s.labels} />;
  else if (obj === "bench") {
    body = <L3.BenchScene f={f} items={items.map((it) => ({ at: when(p, it, 12) }))} />;
    marks = fixed(L3.BENCH);
  } else if (obj === "lineup") {
    body = <L3.LineupScene f={f} items={items.map((it) => ({ at: when(p, it, 12) }))} labels={s.labels} />;
    marks = fixed(L3.LINE);
  } else if (obj === "pot") {
    body = <L3.PotScene f={f} blend={beat(p, 0)} trace={beat(p, 1)} pour={beat(p, 2)} batter={s.batter} />;
    marks = fixed([L3.POT.pot, L3.POT.blender, L3.POT.mould]);
  } else if (obj === "infuse") {
    body = <L3.InfuseScene f={f} heat={beat(p, 0)} bottle={beat(p, 1)} herb={s.herb} oil={s.oil} />;
    marks = fixed([L3.INF.bath, L3.INF.jar, L3.INF.bottles]);
  } else if (obj === "phases") {
    body = <L3.PhasesScene f={f} heat={beat(p, 0)} join={beat(p, 1)} blend={beat(p, 2)} cream={s.cream} />;
    marks = fixed([L3.PHA.water, L3.PHA.oil, L3.PHA.cream]);
    if (s.temp) marks = [...marks, { label: s.temp, c: "#FF5A1F", p: [0, 0.3, 4.2], seg: s.beats?.[0] !== undefined ? (Array.isArray(s.beats[0]) ? s.beats[0][0] : s.beats[0]) : 0, x: 0.3 }];
  } else if (obj === "emulsion") {
    body = <L3.EmulsionScene f={f} shake={beat(p, 0)} emul={beat(p, 1)} cream={s.cream} />;
    marks = [{ label: s.left || "[r:✗ শুধু তেল + পানি]", c: "r", p: [L3.EMU.left[0], -1.0, 3.2], seg: 0 }, { label: s.right || "[g:✓ ইমালসিফায়ারসহ]", c: "g", p: [L3.EMU.right[0], -1.0, 3.2], seg: 0 }];
  } else if (obj === "strip") {
    const ph = typeof s.ph === "number" ? s.ph : 7;
    body = <L3.StripScene f={f} dip={beat(p, 0)} read={beat(p, 1)} ph={ph} liquid={s.liquid} />;
    const cp = L3.chartPos(ph), b1 = s.beats?.[1];
    marks = [{ label: s.readLabel || `pH ≈ ${bn(ph)}`, c: L3.phColor(ph), p: [cp[0], cp[1] + 1.6, cp[2]], seg: b1 === undefined ? Math.max(0, n0 - 1) : Array.isArray(b1) ? b1[0] : b1, x: Array.isArray(b1) ? b1[1] + 0.3 : 0.5 }];
  } else if (obj === "rack") {
    const a0 = beat(p, 0), a1 = beat(p, 1);
    body = <L3.RackScene f={f} from={a0} to={a1} color={s.color} />;
    const d = Math.round(interpolate(f, [a0, a1], [1, s.days || 28], clamp));
    (p as any)._days = { d, on: f >= a0 - 10 };
  }
  const ro = (p as any)._readout, days = (p as any)._days;
  const hero = obj.startsWith("hero");
  return (
    <AbsoluteFill>
      <Backdrop />
      {fonts && <L3.Stage cam={cam} k={k} w={SW} h={CH} left={SX}>{body}</L3.Stage>}
      <Marks proj={proj} marks={marks} p={p} />
      {days && days.on && <div style={{ position: "absolute", right: 120, top: 150, fontFamily: BN, fontSize: 46, fontWeight: 800, color: C.ink, background: "#fff", padding: "12px 30px", borderRadius: 22, border: `3px solid ${C.acc}`, boxShadow: "0 14px 34px rgba(20,21,27,.10)" }}>দিন <span style={{ color: C.acc }}>{bn(days.d)}</span></div>}
      {ro && <div style={{ position: "absolute", left: ro.x, top: ro.y, transform: "translate(-50%,-50%)", fontFamily: MONO, fontSize: 40, color: "#7CFFB0", background: "#0B1F14", padding: "4px 18px", borderRadius: 10, border: "2px solid #1F9D55", minWidth: 210, textAlign: "right" }}>{ro.g.toFixed(0)} g</div>}
      <div style={{ position: "absolute", left: 100, top: hero ? 230 : 150, width: s.lw || 640, bottom: 60, display: "flex", flexDirection: "column", justifyContent: hero ? "flex-start" : "center" }}>
        {hero ? (
          <>
            <Fade at={4}><div style={{ fontFamily: BN, fontSize: 30, color: C.acc, fontWeight: 600 }}>{p.spec.course} · {p.spec.lessonNo}</div></Fade>
            <Fade at={12}><div style={{ fontFamily: BN, fontSize: 92, fontWeight: 800, color: C.ink, lineHeight: 1.12, margin: "16px 0 24px" }}><Rich t={s.head || p.spec.title} /></div></Fade>
            <Fade at={22}><div style={{ width: 90, height: 10, borderRadius: 5, background: C.acc, marginBottom: 26 }} /></Fade>
            {s.sub && <Fade at={30}><div style={{ fontFamily: BN, fontSize: 36, color: C.dim, lineHeight: 1.4 }}><Rich t={s.sub} /></div></Fade>}
          </>
        ) : (
          <>
            {s.head && <Head t={s.head} kicker={s.kicker} size={s.hsize || 50} />}
            {items.length > 0 && <Legend p={p} items={items} size={s.isize || 32} />}
            {s.note && <Fade at={when(p, s.noteAt, v(p, 0.8))} style={{ marginTop: 22 }}><div style={{ fontFamily: BN, fontSize: 27, color: C.dim, lineHeight: 1.4, borderLeft: `5px solid ${C.acc}`, paddingLeft: 16 }}><Rich t={s.note} /></div></Fade>}
          </>
        )}
      </div>
    </AbsoluteFill>
  );
};

/* =====================================================================================
   2D scenes
   ===================================================================================== */
// INCI label of a (made-up) sample shampoo, rows tagged by group
const SLabel: React.FC<P> = (p) => {
  const f = useCurrentFrame();
  const rows: { n: string; g: string; c: string; seg?: number; x?: number }[] = p.s.rows || [];
  return (
    <AbsoluteFill>
      <Backdrop />
      <div style={{ position: "absolute", left: 100, top: 140, width: 720 }}>
        <Head t={p.s.head} kicker={p.s.kicker} size={50} />
        {(p.s.pts || []).map((t: string, i: number) => <Fade key={i} at={when(p, p.s.ptsAt?.[i] !== undefined ? { seg: p.s.ptsAt[i] } : undefined, v(p, 0.3 + i * 0.2))}><div style={{ display: "flex", gap: 14, marginBottom: 18, fontFamily: BN, fontSize: 33, color: C.ink, lineHeight: 1.38 }}><Ico k={i ? "info" : "list"} c={C.acc} s={36} /><span><Rich t={t} /></span></div></Fade>)}
      </div>
      <Fade at={6} x={40} y={0} style={{ position: "absolute", left: 900, top: 110, width: 900 }}>
        <Card style={{ padding: "30px 36px" }}>
          <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 14 }}>
            <div style={{ fontFamily: BN, fontSize: 30, fontWeight: 700, color: C.ink }}>Ingredients <span style={{ color: C.dim, fontWeight: 500, fontSize: 24 }}>(নমুনা লেবেল)</span></div>
            <span style={{ fontFamily: BN, fontSize: 22, color: C.dim }}>বেশি → কম</span>
          </div>
          {rows.map((r, i) => {
            const a = when(p, r, 14 + i * 10), o = interpolate(f, [a, a + 12], [0, 1], clamp);
            return (
              <div key={i} style={{ display: "flex", alignItems: "center", gap: 16, padding: "4px 10px", borderTop: `1px solid ${C.line}`, background: o > 0.5 ? `${COL[r.c] || r.c}10` : "transparent", borderRadius: 8 }}>
                <span style={{ fontFamily: MONO, fontSize: 23, color: C.dim, width: 34 }}>{String(i + 1).padStart(2, "0")}</span>
                <span style={{ fontFamily: MONO, fontSize: 25, color: C.ink, flex: 1 }}>{r.n}</span>
                <span style={{ opacity: o, transform: `translateX(${(1 - o) * 20}px)`, fontFamily: BN, fontSize: 24, fontWeight: 700, color: "#fff", background: COL[r.c] || r.c, padding: "3px 14px", borderRadius: 14 }}>{r.g}</span>
              </div>
            );
          })}
        </Card>
      </Fade>
    </AbsoluteFill>
  );
};

// salt curve: viscosity rises with salt, then falls
const SCurve: React.FC<P> = (p) => {
  const f = useCurrentFrame();
  const X0 = 960, Y0 = 760, CW = 820, CHh = 480;
  const curve = (x: number) => Math.exp(-Math.pow((x - 0.55) / 0.26, 2)) * 0.92 + 0.06;
  const k = interpolate(f, [beat(p, 0), beat(p, 2) + 30], [0, 1], clamp);
  const pts = Array.from({ length: 81 }, (_, i) => i / 80).filter((x) => x <= k + 1e-6).map((x) => `${X0 + x * CW},${Y0 - curve(x) * CHh}`).join(" ");
  const dot = Math.min(1, k);
  return (
    <AbsoluteFill>
      <Backdrop />
      <div style={{ position: "absolute", left: 100, top: 150, width: 760 }}>
        <Head t={p.s.head} kicker={p.s.kicker} size={50} />
        <Legend p={p} items={p.s.items || []} size={31} />
      </div>
      <svg width={W} height={CH} style={{ position: "absolute", inset: 0 }}>
        <line x1={X0} y1={Y0} x2={X0 + CW + 20} y2={Y0} stroke={C.ink} strokeWidth={3} />
        <line x1={X0} y1={Y0} x2={X0} y2={Y0 - CHh - 30} stroke={C.ink} strokeWidth={3} />
        <rect x={X0 + 0.36 * CW} y={Y0 - CHh - 20} width={0.38 * CW} height={CHh + 20} fill={`${C.thick}14`} opacity={interpolate(f, [beat(p, 1), beat(p, 1) + 20], [0, 1], clamp)} />
        <polyline points={pts} fill="none" stroke={C.thick} strokeWidth={8} strokeLinecap="round" strokeLinejoin="round" />
        <circle cx={X0 + dot * CW} cy={Y0 - curve(dot) * CHh} r={16} fill={C.acc} stroke="#fff" strokeWidth={5} />
      </svg>
      <div style={{ position: "absolute", left: X0 + CW - 300, top: Y0 + 16, width: 320, textAlign: "right", fontFamily: BN, fontSize: 28, color: C.ink, fontWeight: 600 }}>লবণ বেশি →</div>
      <div style={{ position: "absolute", left: X0 - 20, top: Y0 - CHh - 90, fontFamily: BN, fontSize: 28, color: C.ink, fontWeight: 600 }}>↑ ঘনত্ব (viscosity)</div>
      <Fade at={beat(p, 1)} style={{ position: "absolute", left: X0 + 0.36 * CW, top: Y0 - CHh - 64, width: 0.38 * CW, textAlign: "center" }}><span style={{ fontFamily: BN, fontSize: 27, fontWeight: 700, color: C.thick }}>সবচেয়ে ঘন</span></Fade>
      <Fade at={beat(p, 2)} style={{ position: "absolute", left: X0 + 0.77 * CW, top: Y0 - 350, width: 230 }}><span style={{ fontFamily: BN, fontSize: 27, fontWeight: 700, color: C.bad }}>বেশি লবণ = আবার পাতলা</span></Fade>
    </AbsoluteFill>
  );
};

// pH bar 0–14 with markers
const SPh: React.FC<P> = (p) => {
  const f = useCurrentFrame(); const { fps } = useVideoConfig();
  const X0 = 140, BW = 1640, Y = 430;
  const marks: { v: number; t: string; d?: string; seg?: number; x?: number; up?: boolean }[] = p.s.marks || [];
  return (
    <AbsoluteFill>
      <Backdrop />
      <div style={{ position: "absolute", left: 140, top: 140, width: 1640 }}><Head t={p.s.head} kicker={p.s.kicker} size={50} /></div>
      <div style={{ position: "absolute", left: X0, top: Y, width: BW, height: 46, borderRadius: 23, background: "linear-gradient(90deg,#E5484D 0%,#F2994A 18%,#F2C94C 32%,#6FCF97 50%,#2F9BD6 68%,#5B5BD6 84%,#8A3FD1 100%)", boxShadow: "0 10px 26px rgba(20,21,27,.12)" }} />
      {Array.from({ length: 15 }, (_, i) => <div key={i} style={{ position: "absolute", left: X0 + (BW * i) / 14 - 20, top: Y + 56, width: 40, textAlign: "center", fontFamily: MONO, fontSize: 24, color: C.dim }}>{i}</div>)}
      <div style={{ position: "absolute", left: X0, top: Y + 92, fontFamily: BN, fontSize: 26, color: C.bad, fontWeight: 600 }}>← অ্যাসিডিক (অম্লীয়)</div>
      <div style={{ position: "absolute", left: X0 + BW / 2 - 90, top: Y + 92, width: 180, textAlign: "center", fontFamily: BN, fontSize: 26, color: C.good, fontWeight: 600 }}>নিউট্রাল ৭</div>
      <div style={{ position: "absolute", right: W - X0 - BW, top: Y + 92, fontFamily: BN, fontSize: 26, color: "#5B5BD6", fontWeight: 600 }}>অ্যালকালাইন (ক্ষারীয়) →</div>
      {marks.map((m, i) => {
        const a = when(p, m, 20 + i * 30), k = pop(f, fps, a); if (f < a) return null;
        const x = X0 + (BW * m.v) / 14, up = m.up !== false;
        return (
          <div key={i} style={{ position: "absolute", left: x, top: up ? Y - 14 : Y + 60, transform: `translate(-50%, ${up ? "-100%" : "0"}) scale(${k})`, transformOrigin: up ? "bottom" : "top", display: "flex", flexDirection: up ? "column" : "column-reverse", alignItems: "center" }}>
            <Card style={{ padding: "12px 20px", textAlign: "center", marginBottom: up ? 10 : 0, marginTop: up ? 0 : 50 }}>
              <div style={{ fontFamily: BN, fontSize: 30, fontWeight: 700, color: C.ink, whiteSpace: "nowrap" }}><Rich t={m.t} /></div>
              {m.d && <div style={{ fontFamily: BN, fontSize: 23, color: C.dim, whiteSpace: "nowrap" }}><Rich t={m.d} /></div>}
            </Card>
            <div style={{ width: 4, height: up ? 40 : 10, background: C.ink }} />
          </div>
        );
      })}
      {p.s.stat && <Fade at={when(p, p.s.statAt, v(p, 0.7))} style={{ position: "absolute", left: 140, top: 720, width: 1640 }}><div style={{ fontFamily: BN, fontSize: 32, color: C.ink, lineHeight: 1.4, background: "#fff", borderRadius: 18, padding: "16px 24px", border: `2px solid ${C.acc}55` }}><Rich t={p.s.stat} /></div></Fade>}
    </AbsoluteFill>
  );
};

// calculator + table (lye maths)
const SCalc: React.FC<P> = (p) => {
  const f = useCurrentFrame(); const { fps } = useVideoConfig();
  const rows: { a: string; b?: string; c?: string; r: string; expr: string; seg?: number; x?: number; hl?: boolean; sep?: boolean }[] = p.s.rows || [];
  const cur = rows.reduce((n, r, i) => (f >= when(p, r, 20 + i * 40) ? i : n), -1);
  const R = cur >= 0 ? rows[cur] : null, t0 = R ? when(p, R, 0) : 0;
  const typed = R ? R.expr.slice(0, Math.floor(interpolate(f, [t0, t0 + 32], [0, R.expr.length], clamp))) : "";
  const showRes = R && f > t0 + 40;
  const keys = ["7", "8", "9", "÷", "4", "5", "6", "×", "1", "2", "3", "−", "0", ".", "=", "+"];
  const ch = R && f < t0 + 34 ? R.expr[Math.max(0, Math.floor(interpolate(f, [t0, t0 + 32], [0, R.expr.length], clamp)) - 1)] : showRes && f < t0 + 48 ? "=" : "";
  return (
    <AbsoluteFill>
      <Backdrop />
      <div style={{ position: "absolute", left: 90, top: 130, width: 1060 }}>
        <Head t={p.s.head} kicker={p.s.kicker} size={48} />
        <Card style={{ padding: "16px 24px" }}>
          <div style={{ display: "grid", gridTemplateColumns: "1.5fr 1fr 1fr 1.1fr", gap: 8, fontFamily: BN, fontSize: 25, color: C.dim, padding: "4px 6px 10px" }}>
            {(p.s.cols || ["তেল", "ওজন", "SAP (NaOH)", "NaOH লাগবে"]).map((x: string, i: number) => <span key={i} style={{ textAlign: i ? "right" : "left" }}>{x}</span>)}
          </div>
          {rows.map((r, i) => {
            const a = when(p, r, 20 + i * 40), o = interpolate(f, [a + 34, a + 46], [0, 1], clamp), on = i === cur;
            return (
              <div key={i} style={{ display: "grid", gridTemplateColumns: "1.5fr 1fr 1fr 1.1fr", gap: 8, alignItems: "center", padding: "10px 6px", borderTop: r.sep ? `3px solid ${C.ink}` : `1px solid ${C.line}`, background: on ? `${C.acc}10` : r.hl && o > 0.5 ? `${C.good}12` : "transparent", borderRadius: 8, opacity: f >= a - 6 ? 1 : 0.25 }}>
                <span style={{ fontFamily: BN, fontSize: 31, fontWeight: 700, color: C.ink }}><Rich t={r.a} /></span>
                <span style={{ fontFamily: MONO, fontSize: 28, color: C.ink, textAlign: "right" }}>{r.b || ""}</span>
                <span style={{ fontFamily: MONO, fontSize: 28, color: C.ink, textAlign: "right" }}>{r.c || ""}</span>
                <span style={{ fontFamily: MONO, fontSize: 31, fontWeight: 700, color: r.hl ? C.good : C.ink, textAlign: "right", opacity: o }}>{r.r}</span>
              </div>
            );
          })}
        </Card>
        {p.s.note && <Fade at={when(p, p.s.noteAt, v(p, 0.85))} style={{ marginTop: 18 }}><div style={{ fontFamily: BN, fontSize: 27, color: C.dim, lineHeight: 1.4, borderLeft: `5px solid ${C.acc}`, paddingLeft: 16 }}><Rich t={p.s.note} /></div></Fade>}
      </div>
      <Fade at={6} x={40} y={0} style={{ position: "absolute", left: 1240, top: 150, width: 580 }}>
        <div style={{ background: C.ink, borderRadius: 40, padding: 30, boxShadow: "0 40px 80px rgba(20,21,27,.30), inset 0 2px 0 rgba(255,255,255,.08)", transform: `perspective(1400px) rotateY(-8deg) rotateX(4deg)` }}>
          <div style={{ background: "#0E2A1C", borderRadius: 18, padding: "18px 22px", minHeight: 150, border: "2px solid #1F9D5566" }}>
            <div style={{ fontFamily: MONO, fontSize: 30, color: "#8FE3B5", minHeight: 44, textAlign: "right", whiteSpace: "nowrap", overflow: "hidden" }}>{typed}<span style={{ opacity: Math.floor(f / 15) % 2 ? 1 : 0, color: C.acc }}>|</span></div>
            <div style={{ fontFamily: MONO, fontSize: 64, color: "#C8FFE0", textAlign: "right", marginTop: 10, opacity: showRes ? 1 : 0.15 }}>{showRes ? R!.r.replace(/[^\d.]/g, "") : "0"}</div>
          </div>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(4,1fr)", gap: 14, marginTop: 24 }}>
            {keys.map((kk) => {
              const on = ch === kk || (ch === "*" && kk === "×"), op = "÷×−+=".includes(kk);
              return <div key={kk} style={{ height: 84, borderRadius: 20, display: "grid", placeItems: "center", fontFamily: MONO, fontSize: 34, color: op ? "#fff" : "#E7E8EE", background: on ? C.acc : op ? "#343744" : "#262832", transform: on ? "translateY(3px) scale(.96)" : "none", boxShadow: on ? "none" : "0 5px 0 #0B0C10" }}>{kk}</div>;
            })}
          </div>
        </div>
      </Fade>
    </AbsoluteFill>
  );
};

// superfat bar
const SSuperfat: React.FC<P> = (p) => {
  const f = useCurrentFrame();
  const a = beat(p, 0), b = beat(p, 1);
  const k = interpolate(f, [a, a + 40], [0, 1], { ...clamp, easing: ease }), split = interpolate(f, [b, b + 30], [0, 1], { ...clamp, easing: ease });
  const X = 160, BW = 1600, Y = 360;
  return (
    <AbsoluteFill>
      <Backdrop />
      <div style={{ position: "absolute", left: 160, top: 140, width: 1600 }}><Head t={p.s.head} kicker={p.s.kicker} size={50} /></div>
      <div style={{ position: "absolute", left: X, top: Y, width: BW, height: 120, borderRadius: 26, background: "#fff", border: `2px solid ${C.line}`, overflow: "hidden" }}>
        <div style={{ position: "absolute", left: 0, top: 0, bottom: 0, width: `${95 * k}%`, background: `linear-gradient(90deg, ${C.surf}, #F2C14E)` }} />
        <div style={{ position: "absolute", right: 0, top: 0, bottom: 0, width: `${5 * split}%`, background: "repeating-linear-gradient(45deg, #F7D774, #F7D774 10px, #FFE9A8 10px, #FFE9A8 20px)" }} />
      </div>
      <Fade at={a + 20} style={{ position: "absolute", left: X + 30, top: Y + 34, fontFamily: BN, fontSize: 38, fontWeight: 700, color: "#fff" }}>৯৫% তেল → লাইয়ের সাথে বিক্রিয়া → সাবান</Fade>
      <Fade at={b + 10} style={{ position: "absolute", left: X + BW - 470, top: Y + 150, width: 470, textAlign: "right" }}>
        <div style={{ fontFamily: BN, fontSize: 34, fontWeight: 700, color: C.oil }}>৫% মুক্ত তেল ↑</div>
        <div style={{ fontFamily: BN, fontSize: 27, color: C.dim, lineHeight: 1.35 }}>বাড়তি নিরাপত্তা + কোমল ত্বক</div>
      </Fade>
      <div style={{ position: "absolute", left: X, top: Y + 250, width: 1080 }}>
        {(p.s.pts || []).map((t: string, i: number) => <Fade key={i} at={when(p, { seg: p.s.ptsAt?.[i] ?? i }, 0)}><div style={{ display: "flex", gap: 16, marginBottom: 20, fontFamily: BN, fontSize: 36, color: C.ink, lineHeight: 1.38 }}><Ico k={i ? "shield" : "info"} c={C.acc} s={40} /><span><Rich t={t} /></span></div></Fade>)}
      </div>
    </AbsoluteFill>
  );
};

// cards with icons (safety gear, tips)
const SGear: React.FC<P> = (p) => {
  const it: { icon: string; t: string; d?: string; seg?: number; x?: number; bad?: boolean }[] = p.s.items || [];
  const cols = p.s.cols || Math.min(4, it.length);
  return (
    <AbsoluteFill>
      <Backdrop />
      <div style={{ position: "absolute", left: 110, right: 110, top: 140 }}>
        <Head t={p.s.head} kicker={p.s.kicker} size={50} />
        <div style={{ display: "grid", gridTemplateColumns: `repeat(${cols}, 1fr)`, gap: 24 }}>
          {it.map((x, i) => (
            <Pop key={i} at={when(p, x, v(p, 0.1 + (0.7 * i) / it.length))}>
              <Card style={{ padding: "26px 26px", minHeight: it.length > cols ? 250 : 340, display: "flex", flexDirection: "column", gap: 14 }} tint={x.bad ? C.bad : C.acc}>
                <div style={{ width: 84, height: 84, borderRadius: 24, background: x.bad ? `${C.bad}14` : `${C.acc}14`, display: "grid", placeItems: "center" }}><Ico k={x.icon} c={x.bad ? C.bad : C.acc} s={48} /></div>
                <div style={{ fontFamily: BN, fontSize: 34, color: C.ink, lineHeight: 1.3, fontWeight: 700 }}><Rich t={x.t} /></div>
                {x.d && <div style={{ fontFamily: BN, fontSize: 26, color: C.dim, lineHeight: 1.38 }}><Rich t={x.d} /></div>}
              </Card>
            </Pop>
          ))}
        </div>
      </div>
    </AbsoluteFill>
  );
};

// generic table
const STable: React.FC<P> = (p) => {
  const cols: string[] = p.s.cols || [], rows: string[][] = p.s.rows || [], n = rows.length, ns = p.s.seq.length;
  const tpl = cols.map((_, i) => (i ? "1fr" : "1.25fr")).join(" ");
  return (
    <AbsoluteFill>
      <Backdrop />
      <div style={{ position: "absolute", left: 140, right: 140, top: 140 }}>
        <Head t={p.s.head} kicker={p.s.kicker} size={50} />
        <Card style={{ padding: "18px 30px" }}>
          <div style={{ display: "grid", gridTemplateColumns: tpl, gap: 18, padding: "6px 8px 12px", fontFamily: BN, fontSize: 28, fontWeight: 700, color: C.acc }}>{cols.map((c, i) => <span key={i}><Rich t={c} /></span>)}</div>
          {rows.map((r, i) => (
            <Fade key={i} at={when(p, { seg: p.s.rowsAt?.[i] ?? Math.min(ns - 1, Math.floor((i * ns) / Math.max(1, n))) }, 0) + 8} x={-20} y={0}>
              <div style={{ display: "grid", gridTemplateColumns: tpl, gap: 18, alignItems: "center", padding: "14px 8px", borderTop: `1px solid ${C.line}` }}>
                {r.map((c, j) => <span key={j} style={{ fontFamily: BN, fontSize: j ? 30 : 32, fontWeight: j ? 500 : 700, color: C.ink, lineHeight: 1.32 }}><Rich t={c} /></span>)}
              </div>
            </Fade>
          ))}
        </Card>
        {p.s.note && <Fade at={v(p, 0.8)} style={{ marginTop: 18 }}><div style={{ fontFamily: BN, fontSize: 27, color: C.dim, lineHeight: 1.4, borderLeft: `5px solid ${C.acc}`, paddingLeft: 16 }}><Rich t={p.s.note} /></div></Fade>}
      </div>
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
      <Backdrop />
      <div style={{ position: "absolute", left: 140, right: 140, top: 200 }}>
        <div style={{ display: "flex", alignItems: "center", gap: 24, marginBottom: 24 }}>
          <span style={{ fontFamily: BN, fontSize: 32, fontWeight: 700, color: "#fff", background: ans ? C.good : C.ink, padding: "8px 26px", borderRadius: 30 }}>{ans ? "উত্তর" : "প্রশ্ন — আপনি বলুন তো?"}</span>
          {!ans && p.s.hold ? (
            <div style={{ marginLeft: "auto", position: "relative", width: 112, height: 112 }}>
              <svg width="112" height="112" viewBox="0 0 112 112"><circle cx="56" cy="56" r="48" stroke={C.line} strokeWidth="9" fill="#fff" /><circle cx="56" cy="56" r="48" stroke={C.acc} strokeWidth="9" fill="none" strokeDasharray={301.6} strokeDashoffset={301.6 * (1 - ring)} transform="rotate(-90 56 56)" strokeLinecap="round" /></svg>
              <div style={{ position: "absolute", inset: 0, display: "grid", placeItems: "center", fontFamily: BN, fontSize: 50, fontWeight: 700, color: C.ink }}>{bn(left)}</div>
            </div>) : null}
        </div>
        <Fade at={4} style={{ fontFamily: BN, fontSize: 48, fontWeight: 700, color: C.ink, lineHeight: 1.32, marginBottom: 32 }}><Rich t={p.s.q} /></Fade>
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 22 }}>
          {o.map((x, i) => {
            const ok = ans && i === a, dim = ans && i !== a;
            return (
              <Fade key={i} at={12 + i * 6}>
                <div style={{ display: "flex", alignItems: "center", gap: 22, padding: "22px 26px", borderRadius: 22, background: ok ? `${C.good}16` : "#fff", border: `2.5px solid ${ok ? C.good : C.line}`, opacity: dim ? 0.4 : 1, transform: ok ? `scale(${0.96 + 0.04 * Math.min(1, pop(f, fps, 10))})` : undefined, boxShadow: "0 10px 26px rgba(20,21,27,.06)" }}>
                  <span style={{ width: 58, height: 58, borderRadius: 29, background: ok ? C.good : C.ink, color: "#fff", display: "grid", placeItems: "center", fontFamily: BN, fontSize: 32, fontWeight: 700, flex: "none" }}>{"কখগঘ"[i]}</span>
                  <span style={{ fontFamily: BN, fontSize: 36, color: C.ink, lineHeight: 1.32 }}><Rich t={x} /></span>
                </div>
              </Fade>);
          })}
        </div>
        {ans && p.s.ex && <Fade at={v(p, 0.2)} style={{ marginTop: 28 }}><div style={{ fontFamily: BN, fontSize: 33, color: C.ink, lineHeight: 1.45 }}><span style={{ color: C.acc, fontWeight: 700 }}>কারণ: </span><Rich t={p.s.ex} /></div></Fade>}
      </div>
    </AbsoluteFill>
  );
};

const SRecap: React.FC<P> = (p) => {
  const it: string[] = p.s.items || [];
  const PAL = [C.water, C.surf, C.cond, C.thick, C.pres, C.ph];
  return (
    <AbsoluteFill>
      <Backdrop />
      <div style={{ position: "absolute", left: 120, right: 120, top: 140 }}>
        <Head t={p.s.head || "আজ যা শিখলাম"} kicker="সারসংক্ষেপ" />
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 20 }}>
          {it.map((x, i) => (
            <Pop key={i} at={v(p, 0.04 + (0.8 * i) / it.length)}>
              <Card style={{ padding: "20px 24px", display: "flex", gap: 18, alignItems: "center", minHeight: 118 }} tint={PAL[i % 6]}>
                <Num n={i + 1} c={PAL[i % 6]} />
                <div style={{ fontFamily: BN, fontSize: 32, color: C.ink, lineHeight: 1.36 }}><Rich t={x} /></div>
              </Card>
            </Pop>
          ))}
        </div>
      </div>
    </AbsoluteFill>
  );
};

const SHomework: React.FC<P> = (p) => {
  const steps: string[] = p.s.steps || [];
  return (
    <AbsoluteFill>
      <Backdrop />
      <div style={{ position: "absolute", left: 160, right: 160, top: 150 }}>
        <Fade at={2}><div style={{ display: "flex", alignItems: "center", gap: 20, marginBottom: 26 }}>
          <div style={{ width: 92, height: 92, borderRadius: 26, background: C.acc, display: "grid", placeItems: "center" }}><Ico k="book" c="#fff" s={52} /></div>
          <div><div style={{ fontFamily: BN, fontSize: 28, color: C.acc, fontWeight: 600 }}>বাড়ির কাজ</div><div style={{ fontFamily: BN, fontSize: 54, color: C.ink, fontWeight: 800 }}><Rich t={p.s.head} /></div></div>
        </div></Fade>
        <Card style={{ padding: "26px 34px" }}>
          {steps.map((t, i) => <Fade key={i} at={when(p, { seg: p.s.stepsAt?.[i] ?? Math.min(i, p.s.seq.length - 1) }, 0) + 6}><div style={{ display: "flex", gap: 18, alignItems: "flex-start", padding: "12px 0", borderTop: i ? `1px solid ${C.line}` : "none" }}><Num n={i + 1} c={C.ink} s={46} /><div style={{ fontFamily: BN, fontSize: 34, color: C.ink, lineHeight: 1.4 }}><Rich t={t} /></div></div></Fade>)}
        </Card>
        {p.s.note && <Fade at={v(p, 0.85)} style={{ marginTop: 20 }}><div style={{ fontFamily: BN, fontSize: 27, color: C.dim }}><Rich t={p.s.note} /></div></Fade>}
      </div>
    </AbsoluteFill>
  );
};

const SOutro: React.FC<P> = (p) => (
  <AbsoluteFill>
    <Backdrop />
    <div style={{ position: "absolute", left: 0, right: 0, top: 0, height: CH, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", textAlign: "center", padding: "0 220px" }}>
      <Pop at={4}><Img src={staticFile("formula/_brand/aiu-logo-ink.svg")} style={{ height: 96 }} /></Pop>
      <Fade at={12}><div style={{ fontFamily: BN, fontSize: 32, color: C.dim, marginTop: 18 }}>AI University of Bangladesh · শিখবে তুমি, দেখবে দেশ</div></Fade>
      <Fade at={22}><div style={{ fontFamily: BN, fontSize: 70, fontWeight: 800, color: C.ink, margin: "40px 0 12px" }}>{p.s.head || "পরের পাঠে দেখা হবে"}</div></Fade>
      {p.spec.next && <Fade at={32}><div style={{ fontFamily: BN, fontSize: 40, color: C.ink }}>পরের পাঠ: <span style={{ color: C.acc, fontWeight: 700 }}>{p.spec.next}</span></div></Fade>}
      <Fade at={44}><div style={{ fontFamily: BN, fontSize: 27, color: C.dim, marginTop: 40, lineHeight: 1.5 }}>{p.s.note || "শিক্ষামূলক পাঠ — কসমেটিক কেমিস্টের যাচাই চলছে। চিকিৎসা নয়, রোগ সারানোর দাবি নয়।"} <span style={{ color: C.ink, fontWeight: 700 }}>aiuniversitybd.com</span></div></Fade>
    </div>
  </AbsoluteFill>
);

const MAP: Record<string, React.FC<any>> = {
  bench: S3D, pot: S3D, infuse: S3D, emulsion: S3D, strip: S3D, rack: S3D, phases: S3D, lineup: S3D, table: STable,
  hero: S3D, xray: S3D, molecule: S3D, micelle: S3D, cuticle: S3D, jars: S3D, reaction: S3D, oils: S3D, scale: S3D, beakers: S3D,
  label: SLabel, curve: SCurve, ph: SPh, calc: SCalc, superfat: SSuperfat, gear: SGear, recap: SRecap, homework: SHomework, outro: SOutro,
  quizQ: SQuiz, quizA: (q: P) => <SQuiz {...q} answer />,
};

/* ---------- chrome, subtitles, audio ---------- */
const Chrome: React.FC<{ spec: Spec; total: number; src?: string }> = ({ spec, total, src }) => {
  const f = useCurrentFrame();
  return (
    <>
      <div style={{ position: "absolute", left: 60, top: 34, display: "flex", alignItems: "center", gap: 18, background: "rgba(255,255,255,.9)", border: `1px solid ${C.line}`, padding: "10px 22px", borderRadius: 40, boxShadow: "0 6px 18px rgba(20,21,27,.06)" }}>
        <Img src={staticFile("formula/_brand/aiu-logo-ink.svg")} style={{ height: 30 }} />
        <div style={{ width: 2, height: 26, background: C.line }} />
        <div style={{ fontFamily: BN, fontSize: 25, color: C.ink, fontWeight: 700 }}>{spec.course}</div>
        <div style={{ fontFamily: BN, fontSize: 23, color: C.dim }}>· {spec.lessonNo}</div>
      </div>
      <div style={{ position: "absolute", right: 60, top: 36, display: "flex", flexDirection: "column", gap: 8, alignItems: "flex-end" }}>
        <span style={{ fontFamily: BN, fontSize: 20, color: C.dim, background: "rgba(255,255,255,.85)", padding: "4px 14px", borderRadius: 16 }}>3D দৃশ্য প্রতীকী · শিক্ষামূলক</span>
        {src && <span style={{ fontFamily: BN, fontSize: 21, color: C.ink, fontWeight: 600, background: "rgba(255,255,255,.92)", padding: "5px 16px", borderRadius: 16, border: `1.5px solid ${C.acc}55`, maxWidth: 820, textAlign: "right" }}>সূত্র: {src}</span>}
      </div>
      <div style={{ position: "absolute", left: 0, top: CH, height: 5, width: `${(f / total) * 100}%`, background: C.acc }} />
    </>
  );
};
type Chunk = { s: string; from: number; to: number };
const subChunks = (spec: Spec, starts: number[]): Chunk[] => spec.scenes.flatMap((s, i) => {
  const ss = segStarts(s);
  return s.seq.flatMap((g, k) => {
    if (!g.c) return [];
    const parts = g.c.split(/(?<=[।?!,—])\s+/).reduce<string[]>((a, x) => { if (a.length && (a[a.length - 1].length < 34 || x.length < 12) && a[a.length - 1].length + x.length < 86) a[a.length - 1] += " " + x; else a.push(x); return a; }, []);
    const total = parts.reduce((n, x) => n + x.length, 0); let acc = 0; const b = starts[i] + LEAD + ss[k]; const F = segF(g);
    return parts.map((x) => { const from = b + (F * acc) / total; acc += x.length; return { s: x, from, to: b + (F * acc) / total }; });
  });
});
const SceneFade: React.FC<{ len: number; children: React.ReactNode }> = ({ len, children }) => {
  const f = useCurrentFrame();
  const o = Math.min(interpolate(f, [0, 14], [0, 1], clamp), interpolate(f, [len - 14, len], [1, 0], clamp));
  return <AbsoluteFill style={{ opacity: o }}>{children}</AbsoluteFill>;
};

export const FormulaVideo: React.FC<{ spec: Spec }> = ({ spec }) => {
  const f = useCurrentFrame();
  const lens = spec.scenes.map(sceneLen);
  const starts = lens.reduce<number[]>((a, _, i) => [...a, i ? a[i - 1] + lens[i - 1] : 18], []);
  const chunks = subChunks(spec, starts);
  const cur = chunks.find((x) => f >= x.from && f < x.to + 4);
  const total = formulaLen(spec);
  const si = starts.reduce((n, s, i) => (f >= s ? i : n), 0);
  const busy = (fr: number) => spec.scenes.some((s, i) => fr >= starts[i] + LEAD - 6 && fr <= starts[i] + LEAD + voLen(s) + 4);
  return (
    <AbsoluteFill style={{ background: C.bg }}>
      {spec.scenes.map((s, i) => {
        const S = MAP[s.type] || SGear; const len = lens[i]; const st = segStarts(s);
        return (
          <Sequence key={i} from={starts[i]} durationInFrames={len}>
            <AbsoluteFill style={{ height: CH, overflow: "hidden" }}><SceneFade len={len}><S s={s} spec={spec} vo={voLen(s)} st={st} /></SceneFade></AbsoluteFill>
            {s.seq.map((g, k) => g.src ? <Sequence key={k} from={LEAD + st[k]}><Audio src={staticFile(`formula/${spec.id}/vo/${g.src}`)} /></Sequence> : null)}
            <Sequence from={0}><Audio src={staticFile(`formula/_brand/${i === 0 ? "swell" : s.type === "outro" || s.type === "recap" ? "chime" : s.type === "quizA" ? "pop" : "whoosh"}.mp3`)} volume={0.12} /></Sequence>
          </Sequence>
        );
      })}
      <Chrome spec={spec} total={total} src={spec.scenes[si]?.src} />
      <div style={{ position: "absolute", left: 0, right: 0, top: CH, bottom: 0, background: C.ink, display: "flex", alignItems: "center", justifyContent: "center" }}>
        {cur && <div style={{ maxWidth: 1720, padding: "0 40px", fontFamily: BN, fontSize: 46, fontWeight: 600, color: "#fff", textAlign: "center", lineHeight: 1.3, opacity: interpolate(f, [cur.from, cur.from + 5, cur.to, cur.to + 4], [0, 1, 1, 0], clamp) }}>{cur.s.replace(/[।,]$/, "")}</div>}
      </div>
      <Audio src={staticFile("formula/_brand/music.mp3")} loop volume={(fr) => (busy(fr) ? 0.03 : 0.09) * interpolate(fr, [0, 30, total - 60, total], [0, 1, 1, 0], clamp)} />
    </AbsoluteFill>
  );
};
