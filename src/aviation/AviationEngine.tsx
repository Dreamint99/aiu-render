// AI University — "বিমান কীভাবে ওড়ে — 3D-তে আকাশের বিজ্ঞান" (aviation-3d) lesson engine (2026-12-10).
// Look: night-sky navy → site blue, airflow cyan, runway-light amber. Plan: ai-university/educator/work/_topics/aviation-3d-plan.md
// Grok clips (owner: work/grok/aviation/AV-NN-*-h.mp4 or photos AVP-NN-*.jpg) play full screen with labels in the empty LEFT THIRD.
// Physics-critical pictures are OURS (correct by construction): Airfoil (streamlines faster on top, downwash behind, pressure,
// equal-transit myth vs truth, stall), Forces (4 forces on our own airliner), Formula (L = ½ρV²SC_L), Turbofan cutaway, Altitude ladder.
// Speech: scene.seq = [{c}] — scripts/aviation_make.py voices each segment (free fish voice) and writes f + src.
// Scenes: title · film · filmmark · art (airfoil|forces|turbofan|altitude|sky|tryfan) · formula · equal · wow · steps · list · card ·
//         stat · table · myth · recap · quizQ · quizA · outro
import React from "react";
import { AbsoluteFill, Audio, Img, Loop, OffthreadVideo, Sequence, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig, Easing, delayRender, continueRender } from "remotion";
import * as L from "lucide-react";

export const K = {
  navy: "#071226", navy2: "#0B1E3C", navy3: "#13305C", blue: "#0050ED", blueL: "#5E97FF", ink: "#EEF4FB", dim: "rgba(238,244,251,.72)",
  faint: "rgba(238,244,251,.10)", line: "rgba(238,244,251,.16)", cyan: "#5FE3FF", cyanL: "#B8F3FF", amber: "#FFB547", amberL: "#FFE2AE",
  red: "#FF5A5F", redL: "#FFC2C4", green: "#3DDC97", greenL: "#B6F5D9", grey: "#9AA8BC", plum: "#B18CFF", white: "#F4F7FB",
};
const BN = "Anek", SERIF = "Tiro", MONO = "JBMono";
if (typeof document !== "undefined") {
  for (const [n, u, w] of [["Anek", "fonts/AnekBangla.ttf", "100 900"], ["Tiro", "fonts/TiroBangla-Regular.ttf", "400"], ["JBMono", "fonts/JetBrainsMono-Bold.ttf", "700"], ["STIX", "fonts/STIXTwoText.ttf", "400 700"]]) {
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
export const aviationLen = (spec: Spec) => spec.scenes.reduce((n, s) => n + sceneLen(s), 0) + 36;
type P = { s: Scene; spec: Spec; vo: number; st: number[] };
const v = (p: P, x: number) => LEAD + p.vo * x;
const at = (p: P, k: number, x = 0) => {
  const kk = Math.max(0, Math.min(k, p.st.length - 1));
  return LEAD + (p.st[kk] || 0) + segF(p.s.seq[kk] || { c: "" }) * x;
};
const when = (p: P, o: { seg?: number; x?: number } | undefined, dflt: number) => (o && o.seg !== undefined ? at(p, o.seg, o.x || 0) : dflt);
const ramp = (f: number, a: number, d = 18) => interpolate(f, [a, a + d], [0, 1], { ...clamp, easing: ease });
const COL: Record<string, string> = { a: K.amber, c: K.cyan, g: K.green, r: K.red, b: K.blueL, p: K.plum, w: "#fff", y: K.amberL, s: K.grey };
const PAL = [K.cyan, K.amber, K.green, K.plum, K.blueL, K.red];
const hasClip = (spec: Spec, c?: string) => !!c && (spec.clips || []).includes(c);
const clipSrc = (c: string) => staticFile(`aviation/_clips/${c}-h.mp4`);
const isPhoto = (c?: string) => !!c && c.startsWith("AVP");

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
    return m ? <span key={i} style={{ color: COL[m[1]] || K.amber, fontWeight: 700 }}>{m[2]}</span> : <span key={i}>{x}</span>;
  })}</span>
);
const Head: React.FC<{ t: string; at?: number; kicker?: string; size?: number }> = ({ t, at: a = 2, kicker, size = 56 }) => (
  <Fade at={a} style={{ marginBottom: 26 }}>
    {kicker && <div style={{ fontFamily: BN, fontSize: 27, color: K.cyan, fontWeight: 600, marginBottom: 6 }}>{kicker}</div>}
    <div style={{ fontFamily: BN, fontSize: size, fontWeight: 700, color: K.ink, lineHeight: 1.28 }}><Rich t={t} /></div>
  </Fade>
);
const Card: React.FC<{ children: React.ReactNode; style?: React.CSSProperties; tint?: string }> = ({ children, style, tint = K.cyan }) => (
  <div style={{ background: "linear-gradient(160deg, rgba(11,30,60,.82), rgba(7,18,38,.72))", border: `1.5px solid ${tint}66`, borderRadius: 24, boxShadow: `0 24px 60px rgba(0,0,0,.4), inset 0 1px 0 rgba(255,255,255,.08)`, ...style }}>{children}</div>
);
const Num: React.FC<{ n: number; c: string; s?: number }> = ({ n, c, s = 52 }) => (
  <span style={{ width: s, height: s, borderRadius: s / 2, background: c, color: K.navy, display: "grid", placeItems: "center", fontFamily: BN, fontSize: s * 0.56, fontWeight: 800, flex: "none", boxShadow: `0 0 0 4px ${c}33` }}>{bn(n)}</span>
);
const ICON: Record<string, any> = {
  plane: L.Plane, up: L.PlaneTakeoff, down: L.PlaneLanding, wind: L.Wind, fan: L.Fan, gauge: L.Gauge, fire: L.Flame, cloud: L.Cloud, storm: L.CloudLightning,
  sun: L.Sun, moon: L.Moon, clock: L.Clock, check: L.CircleCheck, warn: L.TriangleAlert, info: L.Info, hand: L.Hand, book: L.BookOpen, eye: L.Eye,
  ruler: L.Ruler, scale: L.Scale, arrowUp: L.ArrowUp, arrowDown: L.ArrowDown, spark: L.Sparkles, zap: L.Zap, thermo: L.Thermometer, map: L.Map,
  radar: L.Radar, ticket: L.Ticket, bag: L.Luggage, passport: L.BookUser, shield: L.ShieldCheck, phone: L.Phone, users: L.Users, compass: L.Compass,
  mountain: L.Mountain, timer: L.Timer, mic: L.Mic, box: L.Box, water: L.Droplets, snow: L.Snowflake,
};
const Ico: React.FC<{ k?: string; c?: string; s?: number }> = ({ k, c = K.amber, s = 40 }) => { const I = ICON[k || "info"] || L.Info; return <I size={s} color={c} strokeWidth={2.2} />; };

/* ---------- background: night sky, slow clouds, faint airflow lines ---------- */
const STARS = Array.from({ length: 70 }, (_, i) => ({ x: rnd(i) * 1920, y: rnd(i, 2) * 620, r: 0.6 + rnd(i, 3) * 1.8, t: rnd(i, 4) * 6 }));
const WINDS = Array.from({ length: 9 }, (_, i) => ({ y: 120 + i * 105 + rnd(i, 5) * 40, s: 2 + rnd(i, 6) * 3, l: 260 + rnd(i, 7) * 300, o: rnd(i, 8) * 1920 }));
const Background: React.FC<{ spec: Spec; clip?: string; veil?: number; tone?: "calm" | "alert" }> = ({ spec, clip, veil = 0.8, tone = "calm" }) => {
  const f = useCurrentFrame();
  if (hasClip(spec, clip)) return (
    <AbsoluteFill style={{ background: K.navy }}>
      {isPhoto(clip) ? <Img src={staticFile(`aviation/_clips/${clip}.jpg`)} style={{ position: "absolute", width: 1920, height: 1080, objectFit: "cover", filter: "blur(4px)", transform: `scale(${1.05 + f * 0.0001})` }} />
        : <Loop durationInFrames={236}><OffthreadVideo src={clipSrc(clip!)} muted style={{ position: "absolute", width: 1920, height: 1080, objectFit: "cover", filter: "blur(3px)" }} /></Loop>}
      <AbsoluteFill style={{ background: `linear-gradient(90deg, rgba(7,18,38,${Math.min(1, veil + 0.12)}) 0%, rgba(7,18,38,${veil}) 55%, rgba(7,18,38,${veil * 0.85}) 100%)` }} />
    </AbsoluteFill>
  );
  const glow = tone === "alert" ? "rgba(255,90,95,.18)" : "rgba(0,80,237,.30)";
  return (
    <AbsoluteFill style={{ background: `linear-gradient(180deg, ${K.navy} 0%, ${K.navy2} 62%, #10295A 100%)` }}>
      <AbsoluteFill style={{ background: `radial-gradient(60% 50% at ${70 + 4 * Math.sin(f / 160)}% 105%, ${glow}, transparent 70%), radial-gradient(30% 30% at 18% 20%, rgba(95,227,255,.07), transparent 70%)` }} />
      <svg width={1920} height={1080} style={{ position: "absolute", inset: 0 }}>
        {STARS.map((s, i) => <circle key={i} cx={s.x} cy={s.y} r={s.r} fill="#fff" opacity={0.18 + 0.22 * (0.5 + 0.5 * Math.sin(f / 22 + s.t))} />)}
        {WINDS.map((w, i) => { const x = ((w.o + f * w.s) % 2400) - 300; return <line key={i} x1={x} y1={w.y} x2={x + w.l} y2={w.y} stroke={K.cyan} strokeWidth={1.6} strokeLinecap="round" opacity={0.08} />; })}
      </svg>
    </AbsoluteFill>
  );
};
const Split: React.FC<{ left: React.ReactNode; right: React.ReactNode; lw?: number }> = ({ left, right, lw = 640 }) => (
  <>
    <div style={{ position: "absolute", left: 110, top: 150, width: lw, bottom: 150, display: "flex", flexDirection: "column", justifyContent: "center" }}>{left}</div>
    <div style={{ position: "absolute", left: 110 + lw + 40, right: 60, top: 120, bottom: 130 }}>{right}</div>
  </>
);
type Leg = { t: string; seg?: number; x?: number; c?: string; d?: string; k?: string };
const Legend: React.FC<{ p: P; items: Leg[]; base?: number; size?: number }> = ({ p, items, base = 10, size = 34 }) => {
  const f = useCurrentFrame();
  const active = items.reduce((n, it, i) => (f >= when(p, it, base + i * 20) ? i : n), -1);
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
      {items.map((it, i) => {
        const c = it.c ? COL[it.c] || it.c : PAL[i % PAL.length];
        return (
          <Fade key={i} at={when(p, it, base + i * 20)} x={-24} y={0}>
            <div style={{ display: "flex", alignItems: "center", gap: 18, padding: "10px 18px 10px 10px", borderRadius: 22, background: i === active ? "rgba(95,227,255,.10)" : "rgba(255,255,255,.04)", border: `1.5px solid ${i === active ? c : "transparent"}` }}>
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
const Tag: React.FC<{ x: number; y: number; t: string; c: string; a: number; anchor?: "start" | "middle" | "end"; size?: number }> = ({ x, y, t, c, a, anchor = "middle", size = 28 }) => {
  if (a <= 0) return null;
  const w = t.length * size * 0.62 + 34, x0 = anchor === "middle" ? x - w / 2 : anchor === "end" ? x - w : x;
  return <g opacity={a}><rect x={x0} y={y - size - 6} width={w} height={size + 22} rx={14} fill="rgba(7,18,38,.86)" stroke={c} strokeWidth={2} />
    <text x={x0 + w / 2} y={y + 4} textAnchor="middle" fontFamily={BN} fontWeight={700} fontSize={size} fill="#fff">{t}</text></g>;
};
const Arrow: React.FC<{ x1: number; y1: number; x2: number; y2: number; c: string; w?: number; a?: number; glow?: boolean }> = ({ x1, y1, x2, y2, c, w = 10, a = 1, glow = true }) => {
  const len = Math.hypot(x2 - x1, y2 - y1); if (len < 4 || a <= 0) return null;
  const ux = (x2 - x1) / len, uy = (y2 - y1) / len, hl = Math.min(len * 0.45, w * 3.4), hw = w * 2.1;
  const bx = x2 - ux * hl, by = y2 - uy * hl;
  const head = `M ${x2} ${y2} L ${bx - uy * hw} ${by + ux * hw} L ${bx + uy * hw} ${by - ux * hw} Z`;
  return <g opacity={a}>
    {glow && <line x1={x1} y1={y1} x2={bx} y2={by} stroke={c} strokeWidth={w * 2.6} opacity={0.18} strokeLinecap="round" />}
    <line x1={x1} y1={y1} x2={bx} y2={by} stroke={c} strokeWidth={w} strokeLinecap="round" /><path d={head} fill={c} />
  </g>;
};

/* =====================================================================================
   AIRFOIL — our own wind tunnel. NACA 2412 section, chord 640 px, rotated by the angle of attack.
   Streamlines: freestream horizontal (left → right), pushed around the section, lifted ahead (upwash),
   bent DOWN behind the trailing edge (downwash ∝ lift). Particles above the wing travel faster than below
   and do NOT meet again at the trailing edge (NASA Glenn "Incorrect theory #1"; Babinsky 2003).
   ===================================================================================== */
const CH = 540, AX = 230, AY = 330; // chord, leading-edge position in the 1100×660 viewBox
const naca = (xc: number) => { // NACA 2412: m=0.02 p=0.4 t=0.12 → [upper y, lower y] in chord units (y up)
  const m = 0.02, p = 0.4, t = 0.12;
  const yt = 5 * t * (0.2969 * Math.sqrt(xc) - 0.126 * xc - 0.3516 * xc ** 2 + 0.2843 * xc ** 3 - 0.1036 * xc ** 4);
  const yc = xc < p ? (m / p ** 2) * (2 * p * xc - xc ** 2) : (m / (1 - p) ** 2) * (1 - 2 * p + 2 * p * xc - xc ** 2);
  return [yc + yt, yc - yt];
};
const rot = (x: number, y: number, deg: number) => { const r = (deg * Math.PI) / 180; return [x * Math.cos(r) + y * Math.sin(r), -x * Math.sin(r) + y * Math.cos(r)]; }; // nose-up rotation about the LE (screen y down)
const foilPath = (aoa: number) => {
  const N = 60, up: string[] = [], lo: string[] = [];
  for (let i = 0; i <= N; i++) {
    const xc = (1 - Math.cos((i / N) * Math.PI)) / 2, [yu, yl] = naca(xc);
    const [ux, uy] = rot(xc * CH, -yu * CH, aoa), [lx, ly] = rot(xc * CH, -yl * CH, aoa);
    up.push(`${AX + ux},${AY + uy}`); lo.push(`${AX + lx},${AY + ly}`);
  }
  return "M " + up.join(" L ") + " L " + lo.reverse().join(" L ") + " Z";
};
/** world surface heights (screen y) of the rotated section at world x; null outside the chord */
const surf = (wx: number, aoa: number) => {
  const r = (aoa * Math.PI) / 180, xc = (wx - AX) / (CH * Math.cos(r));
  if (xc < 0 || xc > 1) return null;
  const [yu, yl] = naca(xc), base = AY - xc * CH * Math.sin(r);
  return { up: base - yu * CH, lo: base - yl * CH, xc };
};
const TE = (aoa: number) => { const [x, y] = rot(CH, 0, aoa); return [AX + x, AY + y]; };
/** one streamline at freestream height y0 (screen) → polyline points + local speed factors */
const stream = (y0: number, aoa: number, lift: number) => {
  const pts: [number, number, number][] = [];
  const r = (aoa * Math.PI) / 180, xm = AX + (CH * Math.cos(r)) / 2, ymid = AY - (CH / 2) * Math.sin(r);
  const above = y0 < ymid, d0 = Math.abs(y0 - ymid);
  const fall = Math.exp(-Math.max(0, d0 - 30) / 230);
  for (let x = -40; x <= 1140; x += 6) {
    const s = surf(x, aoa);
    // circulation-like deflection: upwash ahead, downwash behind (screen y: up = negative)
    const u = (x - xm) / 340;
    let y = y0 + lift * fall * (34 * Math.tanh(u * 1.6) - 10 * Math.exp(-u * u * 2)) * (above ? 1 : 0.85);
    // thickness: go around the section
    const env = Math.exp(-(((x - xm) / (CH * 0.62)) ** 2));
    if (above) y -= 26 * env * fall;
    else y += 10 * env * fall;
    if (s) { const gap = 6 + 0.55 * Math.max(0, d0 - 20) * (above ? 1 : 0.9); if (above) y = Math.min(y, s.up - gap); else y = Math.max(y, s.lo + gap); }
    const sp = above ? 1 + (0.75 * lift + 0.15) * env * fall * (s ? 1.25 - 0.6 * s.xc : 1) : 1 - 0.22 * lift * env * fall;
    pts.push([x, y, sp]);
  }
  return pts;
};
/** precomputed particle tables: x-index positions over time for a given speed profile */
const advance = (pts: [number, number, number][], step = 1.4) => {
  const out: number[] = []; let s = 0;
  while (s < pts.length - 1) { out.push(s); const i = Math.floor(s); s += step * pts[i][2]; }
  return out;
};
const ptAt = (pts: [number, number, number][], s: number) => { const i = Math.floor(s), k = s - i, a = pts[i], b = pts[Math.min(i + 1, pts.length - 1)]; return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k]; };
const polyline = (pts: [number, number, number][]) => pts.map((q) => `${q[0].toFixed(1)},${q[1].toFixed(1)}`).join(" ");

type FoilOpt = { p: P; mode?: string; aoa?: number; aoa2?: number; legend?: Leg[]; mythSeg?: number; truthSeg?: number; downSeg?: number; liftSeg?: number; pressSeg?: number; stallSeg?: number; showAoa?: boolean | number; tunnel?: boolean };
const Airfoil: React.FC<FoilOpt> = ({ p, mode = "flow", aoa: a0 = 5, aoa2 = 18, legend = [], mythSeg, truthSeg, downSeg, liftSeg, pressSeg, stallSeg, showAoa, tunnel = true }) => {
  const f = useCurrentFrame();
  // stall: the angle grows during the scene
  const st = mode === "stall" ? ramp(f, stallSeg !== undefined ? at(p, stallSeg) : 30, 150) : 0;
  const aoa = mode === "stall" ? a0 + (aoa2 - a0) * st : a0;
  const sep = mode === "stall" ? Math.max(0, Math.min(1, (aoa - 13.5) / 4.5)) : 0; // separated fraction of the upper surface
  const liftK = mode === "stall" ? (aoa < 15.5 ? aoa / 8 : (15.5 / 8) * (1 - 0.55 * Math.min(1, (aoa - 15.5) / 2.5))) : Math.max(0.5, aoa / 6);
  const lines = React.useMemo(() => [-250, -190, -140, -100, -66, -40, 20, 46, 80, 120, 170, 230].map((d) => stream(AY + d, aoa, Math.min(1.4, liftK * 0.75))), [aoa, liftK]);
  const tabs = React.useMemo(() => lines.map((l) => advance(l)), [lines]);
  const [tx, ty] = TE(aoa);
  const pA = pressSeg !== undefined ? ramp(f, at(p, pressSeg), 24) : mode === "pressure" ? ramp(f, 20, 24) : 0;
  const dA = downSeg !== undefined ? ramp(f, at(p, downSeg), 20) : 0;
  const lA = liftSeg !== undefined ? ramp(f, at(p, liftSeg), 20) : 0;
  const aoaA = showAoa === true ? ramp(f, 10) : typeof showAoa === "number" ? ramp(f, at(p, showAoa)) : mode === "stall" ? 1 : 0;
  // legend badges on the section
  const anchors: Record<string, [number, number]> = { le: [AX - 6, AY], top: [AX + CH * 0.34, AY - 92], te: [tx + 8, ty], flow: [120, AY - 190], aoa: [AX + 250, AY + 120], low: [AX + 200, AY - 130], high: [AX + 260, AY + 95] };
  const shown = legend.map((it, i) => ({ it, i, t: when(p, it, 12 + i * 20) })).filter((x) => x.it.k && anchors[x.it.k!]);
  const cur = shown.reduce((n: any, x) => (f >= x.t ? x : n), null);
  // equal-transit demo: two tagged parcels start together just ahead of the LE
  const upper = lines[5], lower = lines[6];
  const uTab = tabs[5], lTab = tabs[6];
  const startIdx = Math.round((AX - 120 + 40) / 6);
  const race = (t0: number, tab: number[]) => { const k = Math.max(0, f - t0); const i0 = tab.findIndex((s) => s >= startIdx); return tab[Math.min(tab.length - 1, i0 + Math.round(k * 0.9))]; };
  const mA = mythSeg !== undefined ? ramp(f, at(p, mythSeg)) : 0, tA = truthSeg !== undefined ? ramp(f, at(p, truthSeg)) : 0;
  const teIdx = Math.round((tx + 40) / 6);
  return (
    <svg width="100%" height="100%" viewBox="0 0 1100 660" style={{ overflow: "visible" }}>
      <defs>
        <filter id="afglow" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="14" /></filter>
        <linearGradient id="afmetal" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor="#E9EEF6" /><stop offset="55%" stopColor="#AFBACB" /><stop offset="100%" stopColor="#6E7B90" /></linearGradient>
      </defs>
      {tunnel && <g opacity={0.5}><rect x={0} y={20} width={1100} height={620} rx={30} fill="none" stroke={K.line} strokeWidth={2} />
        {Array.from({ length: 12 }, (_, i) => <line key={i} x1={i * 100 + 50} y1={20} x2={i * 100 + 50} y2={640} stroke={K.faint} strokeWidth={1} />)}
        <text x={20} y={56} fontFamily={BN} fontSize={22} fill={K.dim}>বাতাস →</text></g>}
      {/* pressure field */}
      {pA > 0 && <g opacity={pA}>
        <ellipse cx={AX + CH * 0.3} cy={AY - 40 - CH * 0.3 * Math.sin((aoa * Math.PI) / 180)} rx={CH * 0.42} ry={80} fill={K.blueL} opacity={0.55} filter="url(#afglow)" />
        <ellipse cx={AX + CH * 0.18} cy={AY - 36} rx={CH * 0.2} ry={50} fill={K.cyan} opacity={0.5} filter="url(#afglow)" />
        <ellipse cx={AX + CH * 0.45} cy={AY + 50} rx={CH * 0.45} ry={60} fill={K.amber} opacity={0.42} filter="url(#afglow)" />
        <ellipse cx={AX - 10} cy={AY + 4} rx={30} ry={30} fill={K.amber} opacity={0.5} filter="url(#afglow)" />
        {Array.from({ length: 7 }, (_, i) => { const x = AX + 60 + i * 80, s = surf(x, aoa); if (!s) return null; const k = 1 - i / 9;
          return <g key={i}><Arrow x1={x} y1={s.up - 6} x2={x} y2={s.up - 6 - 70 * k} c={K.cyan} w={5} glow={false} a={0.9} /><Arrow x1={x} y1={s.lo + 70 * (0.6 + 0.2 * k)} x2={x} y2={s.lo + 6} c={K.amber} w={5} glow={false} a={0.9} /></g>; })}
        <Tag x={AX + CH * 0.72} y={AY - 150} t="কম চাপ" c={K.cyan} a={pA} /><Tag x={AX + 300} y={AY + 150} t="বেশি চাপ" c={K.amber} a={pA} />
      </g>}
      {/* streamlines */}
      {lines.map((l, i) => {
        const isUp = i < 6;
        const pts = sep > 0 && isUp && i >= 4 ? l.filter((q) => { const s = surf(q[0], aoa); return !s || s.xc < 1 - sep * 0.95; }) : l;
        return <polyline key={i} points={polyline(pts)} fill="none" stroke={K.cyan} strokeWidth={2.2} opacity={mA > 0 || tA > 0 ? 0.25 : 0.55} />;
      })}
      {/* moving particles */}
      {mA === 0 && tA === 0 && lines.map((l, i) => {
        const tab = tabs[i];
        return Array.from({ length: 7 }, (_, j) => {
          const s = tab[Math.floor((f * 1 + j * (tab.length / 7) + i * 11) % tab.length)];
          const [x, y] = ptAt(l, s), sp = l[Math.floor(s)][2];
          if (sep > 0 && i >= 3 && i < 6) { const sf = surf(x, aoa); if ((sf && sf.xc > 1 - sep * 0.95) || (x > tx && x < tx + 200 * sep)) return null; }
          return <circle key={`${i}-${j}`} cx={x} cy={y} r={4.5} fill={sp > 1.15 ? "#fff" : K.cyanL} opacity={0.9} />;
        });
      })}
      {/* separated eddies (stall) */}
      {sep > 0 && <g opacity={Math.min(1, sep * 1.6)}>
        {Array.from({ length: 9 }, (_, i) => {
          const xc = 1 - sep * 0.95 + (i / 9) * sep * 0.95 + 0.05, wx = AX + xc * CH * Math.cos((aoa * Math.PI) / 180), s = surf(Math.min(wx, AX + CH * 0.98), aoa);
          const cy = (s ? s.up : ty) - 30 - (i % 3) * 22, cx = wx + 40 * Math.sin(f / 9 + i), rr = 16 + 10 * rnd(i, 9) + 6 * Math.sin(f / 7 + i);
          return <g key={i} transform={`rotate(${(f * 9 + i * 40) % 360} ${cx} ${cy})`}><path d={`M ${cx - rr} ${cy} A ${rr} ${rr} 0 1 1 ${cx} ${cy + rr}`} fill="none" stroke={K.red} strokeWidth={3} opacity={0.85} /></g>;
        })}
        <Tag x={AX + CH * 0.62} y={AY - 230} t="বাতাস ডানা ছেড়ে দিল — স্টল" c={K.red} a={Math.min(1, sep * 2)} size={30} />
      </g>}
      {/* the section */}
      <path d={foilPath(aoa)} fill="url(#afmetal)" stroke="#fff" strokeWidth={2.5} />
      {/* angle of attack */}
      {aoaA > 0 && <g opacity={aoaA}>
        <line x1={AX - 60} y1={AY} x2={AX + CH + 60} y2={AY} stroke={K.amber} strokeWidth={2.5} strokeDasharray="12 9" />
        <line x1={AX} y1={AY} x2={tx + 60 * Math.cos((aoa * Math.PI) / 180)} y2={ty + 60 * Math.sin((-aoa * Math.PI) / 180)} stroke="#fff" strokeWidth={2} strokeDasharray="6 6" opacity={0.8} />
        <path d={`M ${AX + 230} ${AY} A 230 230 0 0 0 ${AX + 230 * Math.cos((aoa * Math.PI) / 180)} ${AY - 230 * Math.sin((aoa * Math.PI) / 180)}`} fill="none" stroke={K.amber} strokeWidth={5} />
        <Tag x={AX + 250} y={AY + 70} t={`আক্রমণ কোণ ${bn(Math.round(aoa))}°`} c={K.amber} a={1} size={28} />
      </g>}
      {/* Newton: air pushed down behind, wing pushed up */}
      {dA > 0 && <g>{[0, 1, 2].map((i) => <Arrow key={i} x1={tx + 40 + i * 110} y1={ty - 40 + i * 14} x2={tx + 90 + i * 110} y2={ty + 110 + i * 14} c={K.cyan} w={9} a={dA} />)}<Tag x={tx + 200} y={ty + 190} t="বাতাস নিচে" c={K.cyan} a={dA} /></g>}
      {lA > 0 && <g><Arrow x1={AX + CH * 0.3} y1={AY - 30} x2={AX + CH * 0.3} y2={AY - 30 - 230 * lA * Math.min(1.2, liftK / 1.2)} c={K.green} w={14} a={lA} /><Tag x={AX + CH * 0.3} y={AY - 300} t="লিফট — ডানা উপরে" c={K.green} a={lA} /></g>}
      {mode === "stall" && <g><Arrow x1={AX + CH * 0.3} y1={AY - 40} x2={AX + CH * 0.3} y2={AY - 40 - 150 * liftK / 1.94} c={sep > 0.2 ? K.red : K.green} w={13} a={1} /><Tag x={AX + CH * 0.3 - 120} y={AY - 60 - 150 * liftK / 1.94} t="লিফট" c={sep > 0.2 ? K.red : K.green} a={1} size={26} /></g>}
      {/* equal-transit myth vs truth */}
      {mA > 0 && tA === 0 && (() => {
        const k = Math.min(1, Math.max(0, (f - at(p, mythSeg!)) / 70)), xs = AX - 40 + (tx - AX + 40) * k;
        const yU = (surf(xs, aoa)?.up ?? AY) - 12, yL = (surf(xs, aoa)?.lo ?? AY) + 12;
        return <g opacity={mA}>
          <circle cx={xs} cy={yU} r={13} fill={K.grey} stroke="#fff" strokeWidth={3} /><circle cx={xs} cy={yL} r={13} fill={K.grey} stroke="#fff" strokeWidth={3} />
          {k >= 1 && <><circle cx={tx + 12} cy={ty} r={30} fill="none" stroke={K.grey} strokeWidth={4} strokeDasharray="8 6" /><Tag x={tx + 40} y={ty - 60} t="‘একসঙ্গে মিলবে?’" c={K.grey} a={1} /></>}
        </g>;
      })()}
      {tA > 0 && (() => {
        const sU = race(at(p, truthSeg!), uTab), sL = race(at(p, truthSeg!), lTab);
        const [ux, uy] = ptAt(upper, sU), [lx, ly] = ptAt(lower, sL);
        const trail = (l: typeof upper, s: number, c: string) => <polyline points={polyline(l.slice(startIdx, Math.floor(s) + 1))} fill="none" stroke={c} strokeWidth={7} strokeLinecap="round" opacity={0.85} />;
        const uIn = sU >= teIdx;
        return <g opacity={tA}>
          {trail(upper, sU, K.cyan)}{trail(lower, sL, K.amber)}
          <circle cx={ux} cy={uy} r={15} fill={K.cyan} stroke="#fff" strokeWidth={3} /><circle cx={lx} cy={ly} r={15} fill={K.amber} stroke="#fff" strokeWidth={3} />
          {uIn && <Tag x={ux} y={uy - 34} t="উপরেরটা আগে!" c={K.cyan} a={1} size={26} />}
          {uIn && sL < teIdx && <Tag x={lx} y={ly + 70} t="নিচেরটা এখনো পথে" c={K.amber} a={1} size={24} />}
        </g>;
      })()}
      {/* legend badges */}
      {shown.map(({ it, i, t }) => {
        const k = ramp(f, t - 4, 14); if (k <= 0) return null;
        const [x, y] = anchors[it.k!], c = it.c ? COL[it.c] || it.c : PAL[i % PAL.length], on = cur && cur.it.k === it.k, pulse = on ? (f % 40) / 40 : 0;
        return <g key={i} opacity={k}>
          {on && <circle cx={x} cy={y} r={34 + 24 * pulse} fill="none" stroke={c} strokeWidth={4} opacity={1 - pulse} />}
          <circle cx={x} cy={y} r={34} fill="none" stroke={c} strokeWidth={on ? 5 : 3} strokeDasharray="9 7" />
          <circle cx={x + 26} cy={y - 26} r={20} fill={c} stroke={K.navy} strokeWidth={3} />
          <text x={x + 26} y={y - 18} textAnchor="middle" fontFamily={BN} fontWeight={800} fontSize={24} fill={K.navy}>{bn(i + 1)}</text>
        </g>;
      })}
      {mode === "stall" && <AoaGauge x={980} y={560} aoa={aoa} />}
    </svg>
  );
};
const AoaGauge: React.FC<{ x: number; y: number; aoa: number }> = ({ x, y, aoa }) => {
  const R = 110, A = (d: number) => Math.PI - (d / 25) * Math.PI;
  const arc = (d1: number, d2: number) => `M ${x + R * Math.cos(A(d1))} ${y - R * Math.sin(A(d1))} A ${R} ${R} 0 0 1 ${x + R * Math.cos(A(d2))} ${y - R * Math.sin(A(d2))}`;
  return <g>
    <path d={arc(0, 25)} stroke={K.faint} strokeWidth={22} fill="none" /><path d={arc(0, 16)} stroke={K.green} strokeWidth={22} fill="none" opacity={0.7} /><path d={arc(16, 20)} stroke={K.red} strokeWidth={22} fill="none" />
    <line x1={x} y1={y} x2={x + (R - 6) * Math.cos(A(aoa))} y2={y - (R - 6) * Math.sin(A(aoa))} stroke="#fff" strokeWidth={6} strokeLinecap="round" /><circle cx={x} cy={y} r={10} fill="#fff" />
    <text x={x} y={y + 46} textAnchor="middle" fontFamily={MONO} fontSize={34} fill={aoa >= 16 ? K.red : "#fff"}>{Math.round(aoa)}°</text>
    <text x={x} y={y - R - 26} textAnchor="middle" fontFamily={BN} fontSize={22} fill={K.dim}>১৬–২০° = স্টলের সীমা (FAA)</text>
  </g>;
};

/* ---------- our generic airliner, side view (nose right). viewBox 0 0 1000 260 ---------- */
const Airliner: React.FC<{ w?: number; gear?: boolean; style?: React.CSSProperties }> = ({ w = 900, gear, style }) => (
  <svg width={w} height={(w * 260) / 1000} viewBox="0 0 1000 260" style={{ overflow: "visible", ...style }}>
    <defs>
      <linearGradient id="albody" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor="#FFFFFF" /><stop offset="55%" stopColor="#E7ECF3" /><stop offset="100%" stopColor="#AEB9C8" /></linearGradient>
      <linearGradient id="aleng" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor="#F2F5F9" /><stop offset="100%" stopColor="#8E9AAC" /></linearGradient>
    </defs>
    <path d="M 150 104 L 66 14 L 122 12 L 250 104 Z" fill="url(#albody)" stroke="#C9D2DE" strokeWidth={2} />
    <path d="M 60 132 C 60 112 92 100 150 100 L 815 100 C 895 100 948 116 978 134 C 950 150 900 164 815 164 L 150 164 C 92 164 60 152 60 132 Z" fill="url(#albody)" stroke="#C9D2DE" strokeWidth={2} />
    <path d="M 150 134 L 830 134" stroke={K.blue} strokeWidth={5} />
    <path d="M 96 128 L 26 118 L 40 112 L 190 122 Z" fill="#D7DEE8" />
    {Array.from({ length: 28 }, (_, i) => <rect key={i} x={270 + i * 19} y={114} width={9} height={11} rx={4} fill="#3A4A63" />)}
    <path d="M 905 118 L 945 124 L 952 132 L 912 130 Z" fill="#26344B" />
    <path d="M 420 146 L 650 146 L 560 176 L 440 176 Z" fill="#CBD3DF" stroke="#AEB9C8" strokeWidth={2} />
    <rect x={530} y={166} width={140} height={46} rx={22} fill="url(#aleng)" stroke="#9AA6B8" strokeWidth={2} />
    <ellipse cx={668} cy={189} rx={9} ry={22} fill="#2A3546" />
    {gear && <g stroke="#4A5568" strokeWidth={6}><line x1={470} y1={164} x2={470} y2={228} /><line x1={850} y1={160} x2={850} y2={226} /><circle cx={470} cy={234} r={14} fill="#222" /><circle cx={850} cy={232} r={11} fill="#222" /></g>}
  </svg>
);

/* ---------- four forces on our airliner ---------- */
const Forces: React.FC<{ p: P; lift?: number; weight?: number; thrust?: number; drag?: number; climbSeg?: number; order?: number[]; legend?: Leg[] }> = ({ p, lift = 1, weight = 1, thrust = 1, drag = 1, climbSeg, legend = [] }) => {
  const f = useCurrentFrame();
  const cl = climbSeg !== undefined ? ramp(f, at(p, climbSeg), 30) : 0;
  const L1 = lift + 0.35 * cl, rise = climbSeg !== undefined ? Math.max(0, f - at(p, climbSeg)) * 0.45 * cl : 0;
  const bob = 6 * Math.sin(f / 30);
  const cx = 520, cy = 380 - Math.min(110, rise) + bob;
  const items = [
    { k: "lift", c: K.green, x2: cx, y2: cy - 90 - 110 * L1, t: "লিফট", tx: cx + 16, ty: cy - 110 - 110 * L1 },
    { k: "weight", c: K.red, x2: cx, y2: cy + 80 + 110 * weight, t: "ওজন", tx: cx + 16, ty: cy + 120 + 110 * weight },
    { k: "thrust", c: K.amber, x2: cx + 330 + 140 * thrust, y2: cy + 50, t: "থ্রাস্ট", tx: cx + 360, ty: cy + 130 },
    { k: "drag", c: K.grey, x2: cx - 360 - 140 * drag, y2: cy, t: "ড্র্যাগ", tx: cx - 400 - 140 * drag, ty: cy - 40 },
  ];
  const tOf = (k: string, i: number) => { const li = legend.findIndex((x) => x.k === k); return li >= 0 ? when(p, legend[li], 12 + li * 20) : 12 + i * 20; };
  return (
    <svg width="100%" height="100%" viewBox="0 0 1040 660" style={{ overflow: "visible" }}>
      {Array.from({ length: 8 }, (_, i) => { const x = 1040 - ((f * 9 + i * 160) % 1300); return <line key={i} x1={x} y1={80 + i * 75} x2={x + 140} y2={80 + i * 75} stroke={K.cyan} strokeWidth={2} opacity={0.18} strokeLinecap="round" />; })}
      <g transform={`translate(${cx - 450} ${cy - 120}) rotate(${-5 * cl} 450 130)`}><Airliner w={900} /></g>
      {items.map((it, i) => { const a = ramp(f, tOf(it.k, i), 16); const sx = it.k === "thrust" ? cx + 150 : cx, sy = it.k === "thrust" ? cy + 50 : it.k === "weight" ? cy + 20 : cy - 20;
        return <g key={it.k}><Arrow x1={sx} y1={sy} x2={sx + (it.x2 - sx) * a} y2={sy + (it.y2 - sy) * a} c={it.c} w={14} a={a} /><Tag x={it.tx} y={it.ty} t={it.t} c={it.c} a={a} anchor={it.k === "drag" || it.k === "thrust" ? "middle" : "start"} size={32} /></g>; })}
      {climbSeg !== undefined && <Tag x={cx} y={640} t="লিফট > ওজন → বিমান উঠছে" c={K.green} a={cl} size={30} />}
    </svg>
  );
};

/* ---------- table fan + hand (the home experiment) ---------- */
const TryFan: React.FC<{ p: P; tiltSeg?: number }> = ({ p, tiltSeg = 1 }) => {
  const f = useCurrentFrame();
  const tl = ramp(f, at(p, tiltSeg), 26), ang = 14 * tl, lift = 70 * tl + 4 * Math.sin(f / 6) * tl;
  return (
    <svg width="100%" height="100%" viewBox="0 0 1000 620">
      <g transform="translate(170 300)">
        <circle r={150} fill="none" stroke="#C8D2E0" strokeWidth={6} />
        {Array.from({ length: 12 }, (_, i) => <line key={i} x1={0} y1={0} x2={150 * Math.cos((i * Math.PI) / 6)} y2={150 * Math.sin((i * Math.PI) / 6)} stroke="#C8D2E0" strokeWidth={2} opacity={0.6} />)}
        <g transform={`rotate(${f * 38})`}>{[0, 120, 240].map((r) => <ellipse key={r} rx={110} ry={34} cx={55} transform={`rotate(${r})`} fill={K.blueL} opacity={0.55} />)}</g>
        <circle r={26} fill="#DDE4EE" /><rect x={-14} y={150} width={28} height={140} fill="#9AA8BC" /><rect x={-90} y={286} width={180} height={22} rx={10} fill="#9AA8BC" />
      </g>
      {Array.from({ length: 6 }, (_, i) => { const x = 340 + ((f * 10 + i * 60) % 330); return <line key={i} x1={x} y1={220 + i * 30} x2={x + 70} y2={220 + i * 30 - (x > 560 ? 10 * tl : 0)} stroke={K.cyan} strokeWidth={4} strokeLinecap="round" opacity={0.6} />; })}
      <g transform={`translate(720 ${300 - lift}) rotate(${-ang})`}>
        <path d="M -120 -16 C -60 -26 60 -26 118 -14 C 134 -10 134 12 118 14 C 60 24 -60 24 -120 16 Z" fill="#C68A62" stroke="#8E5A3C" strokeWidth={3} />
        <path d="M -40 -14 C -30 -46 -4 -52 6 -40" fill="none" stroke="#8E5A3C" strokeWidth={8} strokeLinecap="round" />
      </g>
      <line x1={590} y1={300} x2={870} y2={300} stroke={K.amber} strokeWidth={2} strokeDasharray="10 8" opacity={tl} />
      <Tag x={760} y={420} t={tl > 0.5 ? "সামনের দিক একটু উঁচু → হাত উঠে যায়" : "হাত সমান → কিছু হয় না"} c={tl > 0.5 ? K.green : K.grey} a={1} size={28} />
      {tl > 0.3 && <Arrow x1={720} y1={250 - lift} x2={720} y2={140 - lift} c={K.green} w={12} a={tl} />}
    </svg>
  );
};

/* ---------- dawn sky + climbing airliner (title / fallback for hero clips) ---------- */
const Sky: React.FC<{ night?: boolean }> = ({ night }) => {
  const f = useCurrentFrame();
  const clouds = Array.from({ length: 16 }, (_, i) => ({ x: rnd(i, 11) * 2200, y: 760 + rnd(i, 12) * 220, r: 120 + rnd(i, 13) * 200, s: 0.6 + rnd(i, 14) }));
  return (
    <AbsoluteFill style={{ background: night ? `linear-gradient(180deg, #050B1A 0%, ${K.navy2} 60%, #1B3A6E 100%)` : "linear-gradient(180deg, #0A1A3E 0%, #2A3F7A 38%, #C46A4B 72%, #FFB46B 86%, #FFD9A0 100%)" }}>
      {!night && <div style={{ position: "absolute", left: 1180, top: 640, width: 420, height: 420, borderRadius: 210, background: "radial-gradient(circle, rgba(255,240,200,.95) 0%, rgba(255,190,110,.55) 25%, transparent 65%)" }} />}
      <svg width={1920} height={1080} style={{ position: "absolute", inset: 0 }}>
        <defs><filter id="skyblur"><feGaussianBlur stdDeviation="22" /></filter></defs>
        {clouds.map((c, i) => { const x = ((c.x - f * c.s) % 2400 + 2400) % 2400 - 250; return <ellipse key={i} cx={x} cy={c.y} rx={c.r * 1.6} ry={c.r * 0.45} fill={night ? "#2A4170" : "#FFE6CF"} opacity={night ? 0.5 : 0.75} filter="url(#skyblur)" />; })}
      </svg>
      <div style={{ position: "absolute", left: 980 + f * 0.25, top: 420 - f * 0.18, transform: "rotate(-9deg)", filter: "drop-shadow(0 20px 30px rgba(0,0,0,.35))" }}><Airliner w={760} /></div>
      <AbsoluteFill style={{ background: "linear-gradient(90deg, rgba(7,18,38,.85) 0%, rgba(7,18,38,.4) 40%, transparent 65%)" }} />
    </AbsoluteFill>
  );
};

/* ---------- turbofan cutaway (L02): stages light up front → back ---------- */
const STAGES: { k: string; x: number; w: number; t: string; c: string }[] = [
  { k: "fan", x: 120, w: 70, t: "ফ্যান", c: K.cyan }, { k: "lpc", x: 200, w: 70, t: "নিম্নচাপ কম্প্রেসর", c: K.blueL }, { k: "hpc", x: 280, w: 170, t: "উচ্চচাপ কম্প্রেসর", c: K.plum },
  { k: "comb", x: 460, w: 110, t: "দহন কক্ষ", c: K.amber }, { k: "hpt", x: 580, w: 60, t: "উচ্চচাপ টারবাইন", c: K.red }, { k: "lpt", x: 650, w: 140, t: "নিম্নচাপ টারবাইন", c: "#FF8A5B" }, { k: "noz", x: 800, w: 120, t: "নজল", c: K.grey },
];
const Turbofan: React.FC<{ p: P; legend?: Leg[]; bypassSeg?: number }> = ({ p, legend = [], bypassSeg }) => {
  const f = useCurrentFrame();
  const tOf = (k: string) => { const i = legend.findIndex((x) => x.k === k); return i < 0 ? 1e9 : when(p, legend[i], 12 + i * 20); };
  const cur = STAGES.reduce((n, s) => (f >= tOf(s.k) ? s.k : n), "");
  const bA = bypassSeg !== undefined ? ramp(f, at(p, bypassSeg)) : 0;
  const core = (x: number) => 120 - (x < 460 ? (x - 120) * 0.16 : x < 580 ? 54 : 54 - (x - 580) * 0.12); // half-height of the core passage
  return (
    <svg width="100%" height="100%" viewBox="0 0 1000 560">
      <path d="M 90 120 C 110 40 300 30 600 50 L 900 80 L 900 480 L 600 510 C 300 530 110 520 90 440 Z" fill="rgba(160,180,210,.10)" stroke="#9AB0CC" strokeWidth={3} />
      <path d={`M 200 ${280 - 120} L 460 ${280 - 78} L 580 ${280 - 66} L 800 ${280 - 90} L 920 ${280 - 70} L 920 ${280 + 70} L 800 ${280 + 90} L 580 ${280 + 66} L 460 ${280 + 78} L 200 ${280 + 120} Z`} fill="rgba(40,60,95,.65)" stroke="#B8C6DA" strokeWidth={2} />
      {STAGES.map((s) => { const on = cur === s.k, lit = f >= tOf(s.k);
        return <g key={s.k}>
          <rect x={s.x} y={280 - core(s.x + s.w / 2)} width={s.w} height={2 * core(s.x + s.w / 2)} fill={s.c} opacity={on ? 0.55 : lit ? 0.22 : 0.06} rx={8} />
          {s.k === "comb" && <ellipse cx={s.x + s.w / 2} cy={280} rx={s.w / 2 - 6} ry={40 + 6 * Math.sin(f / 3)} fill={K.amber} opacity={lit ? 0.75 : 0.25} filter="url(#afglow)" />}
          {["fan", "lpc", "hpc", "hpt", "lpt"].includes(s.k) && Array.from({ length: Math.max(2, Math.round(s.w / 18)) }, (_, j) => { const x = s.x + 8 + j * 18, h = s.k === "fan" ? 200 : core(x) - 6;
            return <line key={j} x1={x} y1={280 - h} x2={x + 6 * Math.sin(f / 2 + j)} y2={280 + h} stroke="#E3EAF4" strokeWidth={s.k === "fan" ? 7 : 4} opacity={0.7} />; })}
        </g>; })}
      <line x1={140} y1={280} x2={860} y2={280} stroke="#7C8BA3" strokeWidth={10} /><line x1={300} y1={286} x2={640} y2={286} stroke="#C0CBDA" strokeWidth={6} />
      {bA > 0 && Array.from({ length: 14 }, (_, i) => { const x = 140 + ((f * 9 + i * 70) % 820); return <g key={i} opacity={bA}><circle cx={x} cy={148} r={7} fill={K.cyan} /><circle cx={x} cy={412} r={7} fill={K.cyan} /></g>; })}
      {Array.from({ length: 8 }, (_, i) => { const x = 200 + ((f * 6 + i * 95) % 720); const hot = x > 470; return <circle key={i} cx={x} cy={280 + 30 * Math.sin(i)} r={6} fill={hot ? K.amber : K.cyanL} />; })}
      {STAGES.map((s) => { const a = ramp(f, tOf(s.k) - 4, 12); return <Tag key={s.k} x={s.x + s.w / 2} y={s.k === "hpc" || s.k === "hpt" || s.k === "noz" ? 545 : 40} t={s.t} c={s.c} a={a} size={24} />; })}
    </svg>
  );
};

/* ---------- altitude ladder (L03): sea level → Everest → cruise; ISA temperature & pressure ---------- */
const Altitude: React.FC<{ p: P; marks?: { ft: number; t: string; seg?: number; c?: string }[]; climbSeg?: number }> = ({ p, marks = [], climbSeg }) => {
  const f = useCurrentFrame();
  const Y = (ft: number) => 560 - (ft / 40000) * 500;
  const k = climbSeg !== undefined ? ramp(f, at(p, climbSeg), 120) : 1, ft = 35000 * k;
  const T = 15 - 0.0019812 * Math.min(ft, 36089), Pa = 1013.25 * Math.pow(1 - 6.8756e-6 * ft, 5.2559);
  return (
    <svg width="100%" height="100%" viewBox="0 0 1000 620">
      <defs><linearGradient id="altg" x1="0" y1="1" x2="0" y2="0"><stop offset="0%" stopColor="#4C8CFF" /><stop offset="100%" stopColor="#0A1636" /></linearGradient></defs>
      <rect x={230} y={50} width={250} height={520} rx={20} fill="url(#altg)" opacity={0.6} />
      {[0, 10000, 20000, 30000, 40000].map((x) => <g key={x}><line x1={220} y1={Y(x)} x2={490} y2={Y(x)} stroke={K.line} /><text x={210} y={Y(x) + 8} textAnchor="end" fontFamily={MONO} fontSize={22} fill={K.dim}>{x.toLocaleString("en")} ft</text></g>)}
      <path d={`M 260 ${Y(0)} L 340 ${Y(29032)} L 420 ${Y(0)} Z`} fill="#5B6B83" stroke="#C8D2E0" strokeWidth={2} />
      <path d={`M 320 ${Y(24000)} L 340 ${Y(29032)} L 360 ${Y(24000)} Z`} fill="#fff" />
      {marks.map((m, i) => { const a = ramp(f, when(p, m, 12 + i * 20)); return <g key={i} opacity={a}><line x1={490} y1={Y(m.ft)} x2={530} y2={Y(m.ft)} stroke={m.c ? COL[m.c] : PAL[i]} strokeWidth={3} /><Tag x={540} y={Y(m.ft) + 10 + (i % 2 ? -18 : 18)} t={m.t} c={m.c ? COL[m.c] : PAL[i]} a={1} anchor="start" size={22} /></g>; })}
      <g transform={`translate(395 ${Y(ft) - 16}) scale(0.1)`}><Airliner w={900} /></g>
      <g transform="translate(800 90)">
        <rect width={200} height={170} rx={20} fill="rgba(7,18,38,.8)" stroke={K.cyan} strokeWidth={2} />
        <text x={100} y={48} textAnchor="middle" fontFamily={BN} fontSize={24} fill={K.dim}>উচ্চতা</text>
        <text x={100} y={104} textAnchor="middle" fontFamily={MONO} fontSize={44} fill="#fff">{Math.round(ft / 100) * 100}</text>
        <text x={100} y={146} textAnchor="middle" fontFamily={MONO} fontSize={22} fill={K.cyan}>ft</text>
      </g>
      <g transform="translate(800 290)"><rect width={200} height={120} rx={20} fill="rgba(7,18,38,.8)" stroke={K.amber} strokeWidth={2} /><text x={100} y={42} textAnchor="middle" fontFamily={BN} fontSize={19} fill={K.dim}>বাইরে (ISA)</text><text x={100} y={96} textAnchor="middle" fontFamily={MONO} fontSize={40} fill={K.amberL}>{T.toFixed(0)}°C</text></g>
      <g transform="translate(800 440)"><rect width={200} height={120} rx={20} fill="rgba(7,18,38,.8)" stroke={K.plum} strokeWidth={2} /><text x={100} y={42} textAnchor="middle" fontFamily={BN} fontSize={22} fill={K.dim}>বাতাসের চাপ</text><text x={100} y={96} textAnchor="middle" fontFamily={MONO} fontSize={40} fill="#E5D9FF">{Math.round(Pa)} hPa</text></g>
    </svg>
  );
};


/* ---------- bypass ratio (L02): N cool bypass parcels for every 1 hot core parcel ---------- */
const Ratio: React.FC<{ p: P; n?: number; seg?: number }> = ({ p, n = 10, seg }) => {
  const f = useCurrentFrame(); const a0 = seg !== undefined ? at(p, seg) : 20;
  return (
    <svg width="100%" height="100%" viewBox="0 0 1000 560">
      {Array.from({ length: n }, (_, i) => { const k = ramp(f, a0 + i * 5, 12); return <g key={i} opacity={k} transform={`translate(${60 + (i % 5) * 120} ${70 + Math.floor(i / 5) * 130})`}>
        <rect width={100} height={100} rx={22} fill={K.cyan} opacity={0.85} /><path d="M 22 50 L 78 50 M 60 32 L 78 50 L 60 68" stroke={K.navy} strokeWidth={8} fill="none" strokeLinecap="round" /></g>; })}
      {(() => { const k = ramp(f, a0 + n * 5 + 10, 14); return <g opacity={k} transform="translate(780 135)"><rect width={100} height={100} rx={22} fill={K.amber} /><path d="M 50 22 C 30 50 40 78 50 78 C 66 78 70 52 50 22 Z" fill="#fff" opacity={0.9} /></g>; })()}
      <Tag x={330} y={380} t={`বাইপাস · ঠান্ডা · ${bn(n)} ভাগ`} c={K.cyan} a={ramp(f, a0 + 20)} size={30} />
      <Tag x={830} y={300} t="কোর · আগুন · ১ ভাগ" c={K.amber} a={ramp(f, a0 + n * 5 + 16)} size={26} />
      {Array.from({ length: 16 }, (_, i) => { const x = ((f * 7 + i * 70) % 1000); return <circle key={i} cx={x} cy={470 + (i % 2) * 30} r={6} fill={i % 11 === 0 ? K.amber : K.cyanL} opacity={0.7} />; })}
    </svg>
  );
};
/* ---------- flight levels / RVSM (L03): stacked levels 1,000 ft apart ---------- */
const Levels: React.FC<{ p: P; seg?: number }> = ({ p, seg }) => {
  const f = useCurrentFrame(); const a0 = seg !== undefined ? at(p, seg) : 20;
  const L = [370, 360, 350, 340];
  return (
    <svg width="100%" height="100%" viewBox="0 0 1000 600">
      {L.map((fl, i) => { const y = 90 + i * 135, k = ramp(f, 10 + i * 8);
        return <g key={fl} opacity={k}><line x1={40} y1={y} x2={960} y2={y} stroke={fl === 350 ? K.amber : K.line} strokeWidth={fl === 350 ? 3 : 2} strokeDasharray="14 10" />
          <text x={40} y={y - 14} fontFamily={MONO} fontSize={28} fill={fl === 350 ? K.amber : K.dim}>FL{fl}</text>
          {(i === 1 || i === 2) && <g transform={`translate(${(i === 2 ? 120 + f * 1.2 : 760 - f * 1.2) % 1000} ${y - 38}) scale(${i === 2 ? 0.13 : -0.13} 0.13)`}><Airliner w={900} /></g>}</g>; })}
      {(() => { const k = ramp(f, a0, 18); return <g opacity={k}><line x1={520} y1={225} x2={520} y2={360} stroke={K.green} strokeWidth={5} /><path d="M 506 240 L 520 222 L 534 240 M 506 345 L 520 363 L 534 345" stroke={K.green} strokeWidth={5} fill="none" />
        <Tag x={700} y={305} t="১,০০০ ফুট ≈ ৩০৫ মিটার" c={K.green} a={1} size={28} /></g>; })()}
    </svg>
  );
};
/* ---------- jet stream (L03): river of wind west → east over the curve of the Earth ---------- */
const Jet: React.FC<{ p: P; seg?: number }> = ({ p, seg }) => {
  const f = useCurrentFrame(); const a0 = seg !== undefined ? at(p, seg) : 30;
  const yOf = (x: number) => 330 - 60 * Math.sin((x / 1000) * Math.PI * 2) * 0.6;
  return (
    <svg width="100%" height="100%" viewBox="0 0 1000 600">
      <defs><linearGradient id="earth" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor="#2C6BD8" /><stop offset="100%" stopColor="#0A1E46" /></linearGradient></defs>
      <path d="M -50 600 Q 500 400 1050 600 Z" fill="url(#earth)" /><path d="M -50 600 Q 500 400 1050 600" stroke={K.cyanL} strokeWidth={3} fill="none" opacity={0.5} />
      <path d={`M 0 ${yOf(0)} ` + Array.from({ length: 51 }, (_, i) => `L ${i * 20} ${yOf(i * 20)}`).join(" ")} stroke={K.cyan} strokeWidth={90} fill="none" opacity={0.12} strokeLinecap="round" />
      {Array.from({ length: 36 }, (_, i) => { const x = (f * (5 + (i % 4)) + i * 83) % 1040 - 20; return <line key={i} x1={x} y1={yOf(x) + ((i % 5) - 2) * 14} x2={x + 46} y2={yOf(x + 46) + ((i % 5) - 2) * 14} stroke={K.cyanL} strokeWidth={4} strokeLinecap="round" opacity={0.75} />; })}
      <text x={40} y={110} fontFamily={BN} fontSize={30} fill={K.dim}>পশ্চিম</text><text x={960} y={110} textAnchor="end" fontFamily={BN} fontSize={30} fill={K.dim}>পূর্ব</text>
      <Arrow x1={380} y1={100} x2={640} y2={100} c={K.cyan} w={8} a={ramp(f, 10)} />
      {(() => { const k = ramp(f, a0, 16), x1 = 150 + ((f - a0) * 3.2) % 700, x2 = 850 - ((f - a0) * 1.2) % 700; return <g opacity={k}>
        <g transform={`translate(${x1} ${yOf(x1) - 30}) scale(0.12)`}><Airliner w={900} /></g><Tag x={x1 + 50} y={yOf(x1) - 50} t="পূর্বে: বাড়তি গতি" c={K.green} a={1} size={24} />
        <g transform={`translate(${x2 + 110} ${yOf(x2) + 40}) scale(-0.12 0.12)`}><Airliner w={900} /></g><Tag x={x2 + 50} y={yOf(x2) + 110} t="পশ্চিমে: উল্টো স্রোত" c={K.red} a={1} size={24} />
      </g>; })()}
    </svg>
  );
};
/* ---------- contrail (L03): gap behind the engine, then ice crystals ---------- */
const Contrail: React.FC<{ p: P; seg?: number; gapSeg?: number }> = ({ p, seg, gapSeg }) => {
  const f = useCurrentFrame(); const g = gapSeg !== undefined ? ramp(f, at(p, gapSeg)) : 0;
  const px = 760;
  return (
    <svg width="100%" height="100%" viewBox="0 0 1000 560">
      <g transform={`translate(${px - 430} 180) scale(0.5)`}><Airliner w={900} /></g>
      {Array.from({ length: 70 }, (_, i) => { const d = (i * 11 + f * 6) % 760, x = px - 210 - d, y = 288 + Math.sin(i * 1.7) * (4 + d * 0.03); if (d < 70) return null;
        return <circle key={i} cx={x} cy={y} r={3 + d * 0.012} fill="#fff" opacity={Math.max(0, 0.9 - d / 900)} />; })}
      {g > 0 && <g opacity={g}><rect x={px - 290} y={262} width={80} height={52} rx={10} fill="none" stroke={K.amber} strokeWidth={3} strokeDasharray="8 6" /><Tag x={px - 250} y={380} t="ফাঁকা — বাষ্প এখনো জমেনি" c={K.amber} a={1} size={24} />
        <Tag x={px - 620} y={230} t="বরফের কণা" c={K.cyan} a={1} size={26} /></g>}
      {Array.from({ length: 22 }, (_, i) => <text key={i} x={(i * 97 + f * 0.6) % 1000} y={460 + (i % 3) * 30} fontSize={22} fill={K.cyanL} opacity={0.35}>❄</text>)}
    </svg>
  );
};


/* ---------- high-lift (L04): slat slides forward-down, flap back-down; air jets through the slots ---------- */
const HighLift: React.FC<{ p: P; seg?: number; slotSeg?: number; full?: number }> = ({ p, seg, slotSeg, full = 1 }) => {
  const f = useCurrentFrame(); const k = (seg !== undefined ? ramp(f, at(p, seg), 50) : 0) * full;
  const sl = slotSeg !== undefined ? ramp(f, at(p, slotSeg)) : 0;
  const X = 110, Y = 300, C = 760, pts = (a: number, b: number, lo = false) => { const o: string[] = []; for (let i = 0; i <= 30; i++) { const xc = a + (b - a) * i / 30, [yu, yl] = naca(xc); o.push(`${X + xc * C},${Y - (lo ? yl : yu) * C}`); } return o; };
  const body = "M " + [...pts(0.12, 0.72), ...pts(0.12, 0.72, true).reverse()].join(" L ") + " Z";
  const slat = "M " + [...pts(0, 0.13), ...pts(0, 0.13, true).reverse()].join(" L ") + " Z";
  const flap = "M " + [...pts(0.71, 1), ...pts(0.71, 1, true).reverse()].join(" L ") + " Z";
  const sx = -22 * k, sy = 16 * k, sr = -16 * k, fx = 20 * k, fy = 8 * k, fr = 20 * k;
  return (
    <svg width="100%" height="100%" viewBox="0 0 1000 560">
      {Array.from({ length: 8 }, (_, i) => { const yy = 150 + i * 42; const x = ((f * 8 + i * 140) % 1100) - 80; return <line key={i} x1={x} y1={yy} x2={x + 90} y2={yy + (x > 700 ? 18 * k : 0)} stroke={K.cyan} strokeWidth={3} strokeLinecap="round" opacity={0.35} />; })}
      <g transform={`translate(${sx} ${sy}) rotate(${sr} ${X + 0.12 * C} ${Y})`}><path d={slat} fill="#C9D2DE" stroke="#fff" strokeWidth={2} /></g>
      <path d={body} fill="url(#afmetal)" stroke="#fff" strokeWidth={2} />
      <defs><linearGradient id="afmetal" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor="#E9EEF6" /><stop offset="55%" stopColor="#AFBACB" /><stop offset="100%" stopColor="#6E7B90" /></linearGradient></defs>
      <g transform={`translate(${fx} ${fy}) rotate(${fr} ${X + 0.71 * C} ${Y - 10})`}><path d={flap} fill="#C9D2DE" stroke="#fff" strokeWidth={2} /></g>
      {sl > 0 && k > 0.6 && Array.from({ length: 6 }, (_, i) => { const t = ((f * 3 + i * 17) % 60) / 60;
        return <g key={i} opacity={sl}><circle cx={X + 0.06 * C + sx + 50 * t} cy={Y + 22 - 50 * t} r={6} fill="#fff" /><circle cx={X + 0.72 * C + 40 + 60 * t} cy={Y + 20 + 26 * t} r={6} fill="#fff" /></g>; })}
      <Tag x={X + 0.02 * C - 30} y={Y + 120} t="স্ল্যাট" c={K.cyan} a={ramp(f, (seg !== undefined ? at(p, seg) : 0) + 20)} />
      <Tag x={X + C + 60} y={Y + 150} t="ফ্ল্যাপ" c={K.amber} a={ramp(f, (seg !== undefined ? at(p, seg) : 0) + 30)} />
      {sl > 0 && <Tag x={X + 0.5 * C} y={Y - 110} t="ফাঁক দিয়ে দ্রুত বাতাস → পিঠে লেগে থাকে" c={K.green} a={sl} size={26} />}
    </svg>
  );
};
/* ---------- three axes (L04): roll · pitch · yaw ---------- */
const Front: React.FC = () => <g><rect x={-14} y={-14} width={28} height={28} rx={14} fill="#E7ECF3" /><path d="M -200 6 L -14 0 L 14 0 L 200 6 L 200 12 L 14 10 L -14 10 L -200 12 Z" fill="#D7DEE8" /><path d="M -4 -14 L 0 -70 L 4 -14 Z" fill="#D7DEE8" /><ellipse cx={-70} cy={24} rx={16} ry={14} fill="#AEB9C8" /><ellipse cx={70} cy={24} rx={16} ry={14} fill="#AEB9C8" /></g>;
const Top: React.FC = () => <g><path d="M 0 -160 C 14 -150 16 -120 16 -100 L 16 120 L 0 160 L -16 120 L -16 -100 C -16 -120 -14 -150 0 -160 Z" fill="#E7ECF3" /><path d="M 14 -20 L 180 50 L 180 66 L 14 30 Z M -14 -20 L -180 50 L -180 66 L -14 30 Z" fill="#D7DEE8" /><path d="M 10 120 L 66 150 L 66 158 L 4 146 Z M -10 120 L -66 150 L -66 158 L -4 146 Z" fill="#D7DEE8" /></g>;
const Axes: React.FC<{ p: P; legend?: Leg[] }> = ({ p, legend = [] }) => {
  const f = useCurrentFrame();
  const t = (k: number) => when(p, legend[k] || {}, 20 + k * 40);
  const cur = [0, 1, 2].reduce((n, k) => (f >= t(k) ? k : n), -1);
  const box = (k: number, x: number, title: string, sub: string, c: string, child: React.ReactNode) => <g opacity={cur >= k ? 1 : 0.25} transform={`translate(${x} 0)`}>
    <rect x={0} y={40} width={300} height={470} rx={26} fill="rgba(7,18,38,.6)" stroke={cur === k ? c : K.line} strokeWidth={cur === k ? 4 : 2} />
    <text x={150} y={92} textAnchor="middle" fontFamily={BN} fontWeight={800} fontSize={40} fill={c}>{title}</text>
    <text x={150} y={480} textAnchor="middle" fontFamily={BN} fontSize={25} fill={K.ink}>{sub}</text>{child}</g>;
  const osc = (k: number, a: number) => cur === k ? a * Math.sin((f - t(k)) / 14) : 0;
  return (
    <svg width="100%" height="100%" viewBox="0 0 1000 560">
      {box(0, 20, "রোল", "আইলেরন — ডানার আগায়", K.cyan, <g transform={`translate(150 290) rotate(${osc(0, 22)}) scale(0.62)`}><Front /></g>)}
      {box(1, 350, "পিচ", "এলিভেটর — লেজের ডানায়", K.amber, <g transform={`translate(150 290) rotate(${osc(1, -14)}) translate(-135 -35) scale(0.3)`}><Airliner w={900} /></g>)}
      {box(2, 680, "ইয়", "রাডার — লেজের খাড়া পাখায়", K.green, <g transform={`translate(150 290) rotate(${osc(2, 18)}) scale(0.95)`}><Top /></g>)}
    </svg>
  );
};
/* ---------- wing bend test (L04): 787 wing bent ~7.6 m up at 150% of the limit load (ground test) ---------- */
const Bend: React.FC<{ p: P; seg?: number }> = ({ p, seg }) => {
  const f = useCurrentFrame(); const k = seg !== undefined ? ramp(f, at(p, seg), 90) : 0;
  const L = 760, tip = 230 * k, path = (o: number) => `M 120 ${380 + o} Q ${120 + L * 0.55} ${380 + o - tip * 0.15} ${120 + L} ${380 + o - tip}`;
  return (
    <svg width="100%" height="100%" viewBox="0 0 1000 560">
      <rect x={40} y={300} width={90} height={220} rx={12} fill="#3A4A63" /><text x={85} y={540} textAnchor="middle" fontFamily={BN} fontSize={22} fill={K.dim}>দেহ</text>
      <path d={path(0)} stroke="#D7DEE8" strokeWidth={30} fill="none" strokeLinecap="round" />
      <path d={`M 120 380 L ${120 + L} 380`} stroke={K.line} strokeWidth={3} strokeDasharray="12 10" fill="none" />
      {k > 0.05 && <g><line x1={120 + L + 40} y1={380} x2={120 + L + 40} y2={380 - tip} stroke={K.amber} strokeWidth={5} /><Tag x={120 + L - 20} y={380 - tip - 50} t={`ডানার আগা ~${bn((7.6 * k).toFixed(1))} মিটার উপরে`} c={K.amber} a={1} size={26} /></g>}
      <Tag x={500} y={500} t="মাটির পরীক্ষা · চরম ভারের ১৫০% · ভাঙেনি" c={K.green} a={ramp(f, (seg !== undefined ? at(p, seg) : 0) + 80)} size={26} />
    </svg>
  );
};
/* ---------- takeoff run (L05): runway, speed readout, call-outs 80 kt · V1 · VR · V2 ---------- */
const Runway: React.FC<{ p: P; calls?: { t: string; at: number; seg?: number; x?: number; c?: string }[]; runSeg?: number; endSeg?: number }> = ({ p, calls = [], runSeg = 0, endSeg }) => {
  const f = useCurrentFrame();
  const a0 = at(p, runSeg), a1 = endSeg !== undefined ? at(p, endSeg, 1) : LEAD + p.vo;
  const k = interpolate(f, [a0, a1], [0, 1], { ...clamp, easing: Easing.in(Easing.quad) });
  const kt = Math.round(160 * Math.min(1, k * 1.05)), x = 60 + Math.pow(kt / 160, 2) * 780, rot = calls.length ? Math.max(0, Math.min(1, (kt - 140) / 10)) : 0;
  return (
    <svg width="100%" height="100%" viewBox="0 0 1000 560">
      <rect x={20} y={380} width={960} height={90} fill="#2A3343" /><line x1={20} y1={425} x2={980} y2={425} stroke="#fff" strokeWidth={4} strokeDasharray="40 30" />
      {calls.map((c, i) => { const cx = 60 + Math.pow(c.at / 160, 2) * 780 + 140; const on = kt >= c.at; return <g key={i}><line x1={cx} y1={360} x2={cx} y2={480} stroke={on ? (c.c ? COL[c.c] : K.amber) : K.line} strokeWidth={3} />
        <text x={cx} y={510} textAnchor="middle" fontFamily={MONO} fontSize={26} fill={on ? "#fff" : K.dim}>{c.t}</text></g>; })}
      <g transform={`translate(${x - 180} ${300 - rot * 30}) rotate(${-9 * rot} 300 120) scale(0.5)`}><Airliner w={900} gear /></g>
      <g transform="translate(760 40)"><rect width={200} height={130} rx={20} fill="rgba(7,18,38,.85)" stroke={K.cyan} strokeWidth={2} /><text x={100} y={44} textAnchor="middle" fontFamily={BN} fontSize={22} fill={K.dim}>গতি</text>
        <text x={100} y={104} textAnchor="middle" fontFamily={MONO} fontSize={52} fill="#fff">{kt}<tspan fontSize={24} fill={K.cyan}> kt</tspan></text></g>
    </svg>
  );
};
/* ---------- bottle (L06): closed up high → crushed after landing ---------- */
const Bottle: React.FC<{ p: P; seg?: number }> = ({ p, seg }) => {
  const f = useCurrentFrame(); const k = seg !== undefined ? ramp(f, at(p, seg), 70) : 0;
  const w = 90 - 34 * k, pinch = 26 * k;
  return (
    <svg width="100%" height="100%" viewBox="0 0 1000 560">
      <g transform="translate(500 80)">
        <rect x={-22} y={0} width={44} height={36} rx={8} fill={K.blueL} />
        <path d={`M -26 36 C -${w} 70 -${w} 90 -${w} 130 L -${w - pinch} 220 L -${w} 310 L -${w - pinch * 0.6} 390 C -${w} 420 -60 430 0 430 C 60 430 ${w} 420 ${w - pinch * 0.6} 390 L ${w} 310 L ${w - pinch} 220 L ${w} 130 C ${w} 90 ${w} 70 26 36 Z`} fill="rgba(160,210,255,.25)" stroke="#CFE7FF" strokeWidth={4} />
      </g>
      {Array.from({ length: 10 }, (_, i) => { const a = (i / 10) * Math.PI * 2, r = 230; return <Arrow key={i} x1={500 + Math.cos(a) * r} y1={300 + Math.sin(a) * r * 0.9} x2={500 + Math.cos(a) * (r - 50 - 40 * k)} y2={300 + Math.sin(a) * (r - 50 - 40 * k) * 0.9} c={K.amber} w={5} glow={false} a={0.3 + 0.7 * k} />; })}
      <Tag x={180} y={110} t={k > 0.5 ? "নিচে: বাইরের চাপ বেশি" : "উপরে বন্ধ করা বোতল"} c={k > 0.5 ? K.amber : K.cyan} a={1} size={26} anchor="start" />
    </svg>
  );
};

const ClipWait: React.FC<{ id?: string }> = ({ id }) => (
  <div style={{ position: "absolute", right: 120, top: 200, width: 1000, height: 600, borderRadius: 30, border: `3px dashed ${K.line}`, display: "grid", placeItems: "center" }}>
    <div style={{ fontFamily: BN, fontSize: 34, color: K.dim, textAlign: "center" }}>Grok ক্লিপ <b style={{ color: K.amber }}>{id}</b> এখনো আসেনি</div>
  </div>
);
const ART: Record<string, (p: P, a: any) => React.ReactNode> = {
  airfoil: (p, a) => <Airfoil p={p} mode={a.mode} aoa={a.aoa} aoa2={a.aoa2} legend={a.legend || p.s.legend || []} mythSeg={a.mythSeg} truthSeg={a.truthSeg} downSeg={a.downSeg} liftSeg={a.liftSeg} pressSeg={a.pressSeg} stallSeg={a.stallSeg} showAoa={a.showAoa} />,
  forces: (p, a) => <Forces p={p} lift={a.lift} weight={a.weight} thrust={a.thrust} drag={a.drag} climbSeg={a.climbSeg} legend={a.legend || p.s.legend || []} />,
  tryfan: (p, a) => <TryFan p={p} tiltSeg={a.tiltSeg} />,
  turbofan: (p, a) => <Turbofan p={p} legend={a.legend || p.s.legend || []} bypassSeg={a.bypassSeg} />,
  altitude: (p, a) => <Altitude p={p} marks={a.marks} climbSeg={a.climbSeg} />,
  ratio: (p, a) => <Ratio p={p} n={a.n} seg={a.ratioSeg} />,
  highlift: (p, a) => <HighLift p={p} seg={a.deploySeg} slotSeg={a.slotSeg} full={a.amount} />,
  axes: (p, a) => <Axes p={p} legend={a.legend || p.s.legend || []} />,
  bend: (p, a) => <Bend p={p} seg={a.bendSeg} />,
  runway: (p, a) => <Runway p={p} calls={a.calls} runSeg={a.runSeg} endSeg={a.endSeg} />,
  bottle: (p, a) => <Bottle p={p} seg={a.crushSeg} />,
  levels: (p, a) => <Levels p={p} seg={a.gapSeg} />,
  jet: (p, a) => <Jet p={p} seg={a.planeSeg} />,
  contrail: (p, a) => <Contrail p={p} gapSeg={a.gapSeg} />,
};

/* =================================== SCENES =================================== */
const STitle: React.FC<P> = (p) => {
  const f = useCurrentFrame();
  const has = hasClip(p.spec, p.s.clip);
  return (
    <AbsoluteFill>
      {has ? <><ClipFull clip={p.s.clip!} f={f} />
        <AbsoluteFill style={{ background: "linear-gradient(90deg, rgba(7,18,38,.92) 0%, rgba(7,18,38,.6) 42%, rgba(7,18,38,.05) 72%)" }} /></> : <Sky />}
      <div style={{ position: "absolute", left: 120, top: 290, maxWidth: 900 }}>
        <Fade at={6}><div style={{ fontFamily: BN, fontSize: 32, fontWeight: 600, color: K.amber }}>{p.s.kicker || `${p.spec.module} · ${p.spec.lessonNo}`}</div></Fade>
        <Fade at={14} y={30}><div style={{ fontFamily: SERIF, fontSize: 94, lineHeight: 1.18, color: "#fff", margin: "18px 0 24px", textShadow: "0 6px 40px rgba(0,0,0,.5)" }}><Rich t={p.s.head || p.spec.title} /></div></Fade>
        {p.s.sub && <Fade at={26}><div style={{ fontFamily: BN, fontSize: 36, color: K.ink, opacity: 0.85, lineHeight: 1.45 }}><Rich t={p.s.sub} /></div></Fade>}
        <Fade at={40}><div style={{ display: "flex", gap: 12, marginTop: 34 }}>{["দেখুন", "বুঝুন", "মনে রাখুন"].map((x, i) => <span key={i} style={{ fontFamily: BN, fontSize: 24, color: K.ink, padding: "8px 18px", borderRadius: 20, border: `1.5px solid ${PAL[i]}88`, background: "rgba(7,18,38,.5)" }}>{x}</span>)}</div></Fade>
      </div>
    </AbsoluteFill>
  );
};
const ClipFull: React.FC<{ clip: string; f: number; zoom?: number }> = ({ clip, f, zoom = 0.00012 }) => isPhoto(clip)
  ? <Img src={staticFile(`aviation/_clips/${clip}.jpg`)} style={{ position: "absolute", width: 1920, height: 1080, objectFit: "cover", transform: `scale(${1.04 + f * 0.00035}) translateX(${-f * 0.06}px)` }} />
  : <Loop durationInFrames={236}><OffthreadVideo src={clipSrc(clip)} muted style={{ position: "absolute", width: 1920, height: 1080, objectFit: "cover", transform: `scale(${1 + f * zoom})` }} /></Loop>;
const Fallback: React.FC<{ p: P }> = ({ p }) => {
  const fb = p.s.fallback;
  if (!fb) return <><Background spec={p.spec} /><ClipWait id={p.s.clip} /></>;
  if (fb.type === "sky") return <Sky night={fb.night} />;
  return <><Background spec={p.spec} /><div style={{ position: "absolute", left: fb.full ? 120 : 800, right: 60, top: 120, bottom: 130 }}>{ART[fb.type](p, fb)}</div></>;
};
// film — clip/photo full screen (or our fallback drawing), head + legend in the left third
const SFilm: React.FC<P> = (p) => {
  const f = useCurrentFrame();
  const has = hasClip(p.spec, p.s.clip);
  return (
    <AbsoluteFill>
      {has ? <ClipFull clip={p.s.clip!} f={f} /> : <Fallback p={p} />}
      <AbsoluteFill style={{ background: "linear-gradient(90deg, rgba(7,18,38,.84) 0%, rgba(7,18,38,.38) 38%, transparent 60%)" }} />
      <div style={{ position: "absolute", left: 110, top: 0, bottom: 0, width: 640, display: "flex", flexDirection: "column", justifyContent: "center" }}>
        {p.s.kicker && <Fade at={8}><div style={{ fontFamily: BN, fontSize: 30, fontWeight: 600, color: K.amber, marginBottom: 12 }}>{p.s.kicker}</div></Fade>}
        {p.s.head && <Fade at={16} y={26}><div style={{ fontFamily: SERIF, fontSize: 64, lineHeight: 1.28, color: "#fff", textShadow: "0 4px 30px rgba(0,0,0,.5)" }}><Rich t={p.s.head} /></div></Fade>}
        {p.s.legend && <div style={{ marginTop: 30 }}><Legend p={p} items={p.s.legend} size={32} /></div>}
        {p.s.badge && <Fade at={when(p, p.s.badge, v(p, 0.5))} style={{ marginTop: 26 }}><div style={{ fontFamily: BN, fontSize: 30, color: K.navy, background: K.amber, borderRadius: 18, padding: "10px 20px", display: "inline-block", fontWeight: 700 }}><Rich t={p.s.badge.t} /></div></Fade>}
      </div>
    </AbsoluteFill>
  );
};
// filmmark — clip plays, pauses on a still (aviation_make.py cuts it at freezeAt); numbered rings [{x,y,n?,r?}] placed from stills
const SFilmMark: React.FC<P> = (p) => {
  const f = useCurrentFrame();
  const photo = hasClip(p.spec, p.s.clip) && isPhoto(p.s.clip), has = hasClip(p.spec, p.s.clip);
  const fz = photo ? 0 : Math.round((p.s.freezeAt ?? 4) * 30), frozen = has && f >= fz;
  const legend: Leg[] = p.s.legend || [];
  const marks: { x: number; y: number; n?: number; r?: number }[] = has ? p.s.marks || [] : [];
  const zoom = frozen ? interpolate(f, [fz, fz + 40], [1, p.s.zoom || 1.08], { ...clamp, easing: ease }) : 1;
  if (!has) return <SArt {...p} s={{ ...p.s, type: "art", art: p.s.fallback?.type || "airfoil", ...(p.s.fallback || {}) }} />;
  return (
    <AbsoluteFill>
      <div style={{ position: "absolute", inset: 0, transform: `scale(${zoom})`, transformOrigin: `${p.s.zx ?? 1250}px ${p.s.zy ?? 540}px` }}>
        {photo ? <Img src={staticFile(`aviation/_clips/${p.s.clip}.jpg`)} style={{ width: 1920, height: 1080, objectFit: "cover", transform: `scale(${1 + f * 0.00012})` }} />
          : !frozen ? <OffthreadVideo src={clipSrc(p.s.clip!)} muted style={{ width: 1920, height: 1080, objectFit: "cover" }} />
          : <Img src={staticFile(`aviation/_clips/${p.s.clip}-f${p.s.freezeAt ?? 4}.jpg`)} style={{ width: 1920, height: 1080, objectFit: "cover" }} />}
        <svg width={1920} height={1080} style={{ position: "absolute", inset: 0, overflow: "visible" }}>
          {marks.map((m, i) => {
            const li = (m.n ?? i + 1) - 1, it = legend[li] || ({} as Leg);
            const a0 = Math.max(fz + 6, when(p, it, fz + 10 + i * 20) - 4), k = ramp(f, a0, 14);
            if (k <= 0) return null;
            const c = it.c ? COL[it.c] : PAL[li % PAL.length], r = m.r || 64, t = (f % 45) / 45;
            return <g key={i} opacity={k}>
              <circle cx={m.x} cy={m.y} r={r + 24 * t} fill="none" stroke={c} strokeWidth={4} opacity={0.8 * (1 - t)} />
              <rect x={m.x - r * k} y={m.y - r * k} width={2 * r * k} height={2 * r * k} rx={r * 0.3} fill="none" stroke="#fff" strokeWidth={5} />
              <rect x={m.x - r * k} y={m.y - r * k} width={2 * r * k} height={2 * r * k} rx={r * 0.3} fill="none" stroke={c} strokeWidth={3} strokeDasharray="12 9" />
              <circle cx={m.x + r * 0.95} cy={m.y - r * 0.95} r={26} fill={c} stroke={K.navy} strokeWidth={4} />
              <text x={m.x + r * 0.95} y={m.y - r * 0.95 + 10} textAnchor="middle" fontFamily={BN} fontWeight={800} fontSize={30} fill={K.navy}>{bn(li + 1)}</text>
            </g>;
          })}
        </svg>
      </div>
      <AbsoluteFill style={{ background: "linear-gradient(90deg, rgba(7,18,38,.86) 0%, rgba(7,18,38,.55) 33%, transparent 52%)" }} />
      <div style={{ position: "absolute", left: 110, top: 150, bottom: 150, width: 640, display: "flex", flexDirection: "column", justifyContent: "center" }}>
        {p.s.head && <Head t={p.s.head} kicker={p.s.kicker} size={48} />}
        <Legend p={p} items={legend} />
      </div>
      {frozen && !photo && <div style={{ position: "absolute", right: 70, bottom: 140, fontFamily: BN, fontSize: 24, color: "#fff", background: "rgba(7,18,38,.7)", padding: "6px 16px", borderRadius: 14, opacity: ramp(f, fz, 10) }}>❚❚ থামিয়ে দেখি</div>}
    </AbsoluteFill>
  );
};
// art — head/legend left, our drawing right. full:true = drawing across the whole frame under the head
const SArt: React.FC<P> = (p) => {
  const kind = p.s.type === "art" ? p.s.art : p.s.type;
  if (p.s.full) return (
    <AbsoluteFill>
      <Background spec={p.spec} clip={p.s.clip} />
      <div style={{ position: "absolute", left: 120, right: 120, top: 150 }}>{p.s.head && <Head t={p.s.head} kicker={p.s.kicker} size={48} />}</div>
      <div style={{ position: "absolute", left: 140, right: 140, top: p.s.head ? 300 : 150, bottom: 140 }}>{ART[kind](p, p.s)}</div>
      {p.s.badge && <div style={{ position: "absolute", left: 0, right: 0, bottom: 140, textAlign: "center" }}><Fade at={when(p, p.s.badge, v(p, 0.5))}><span style={{ fontFamily: BN, fontSize: 32, color: K.navy, background: K.amber, borderRadius: 18, padding: "10px 24px", fontWeight: 700 }}><Rich t={p.s.badge.t} /></span></Fade></div>}
    </AbsoluteFill>
  );
  return (
    <AbsoluteFill>
      <Background spec={p.spec} clip={p.s.clip} />
      <Split left={<>{p.s.head && <Head t={p.s.head} kicker={p.s.kicker} size={48} />}{p.s.legend && <Legend p={p} items={p.s.legend} />}
        {p.s.badge && <Fade at={when(p, p.s.badge, v(p, 0.5))} style={{ marginTop: 26 }}><div style={{ fontFamily: BN, fontSize: 30, color: K.navy, background: K.amber, borderRadius: 18, padding: "10px 20px", display: "inline-block", fontWeight: 700 }}><Rich t={p.s.badge.t} /></div></Fade>}</>}
        right={ART[kind](p, p.s)} />
    </AbsoluteFill>
  );
};
// formula — L = ½ ρ V² S C_L, each term lights up with its meaning; then speed ×2 → lift ×4 bars
const SFormula: React.FC<P> = (p) => {
  const f = useCurrentFrame();
  const terms: { s: string; t: string; seg?: number; x?: number; c?: string }[] = p.s.terms || [];
  const tAt = terms.map((x, i) => when(p, x, 20 + i * 30));
  const cur = tAt.reduce((n, t, i) => (f >= t ? i : n), -1);
  const sq = p.s.squareSeg !== undefined ? ramp(f, at(p, p.s.squareSeg), 40) : 0;
  const sym = (s: string, i: number) => { const on = i === cur, lit = i <= cur; const c = terms[i].c ? COL[terms[i].c!] : PAL[i % PAL.length];
    return <span style={{ color: lit ? c : "rgba(255,255,255,.55)", textShadow: on ? `0 0 30px ${c}` : "none", transform: on ? "scale(1.12)" : "none", display: "inline-block", margin: "0 10px" }}>{s.includes("_") ? <>{s.split("_")[0]}<sub style={{ fontSize: "0.5em" }}>{s.split("_")[1]}</sub></> : s}</span>; };
  return (
    <AbsoluteFill>
      <Background spec={p.spec} />
      <div style={{ position: "absolute", left: 120, right: 120, top: 150 }}>
        <Head t={p.s.head || ""} kicker={p.s.kicker} size={48} />
        <Fade at={6}><Card style={{ padding: "34px 40px", textAlign: "center" }} tint={K.amber}>
          <div style={{ fontFamily: "STIX, serif", fontSize: 110, color: "#fff", letterSpacing: 2 }}>
            <span style={{ color: K.green, margin: "0 10px" }}>L</span>=<span style={{ margin: "0 12px" }}>½</span>{terms.map((x, i) => <React.Fragment key={i}>{sym(x.s, i)}</React.Fragment>)}
          </div>
        </Card></Fade>
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 30, marginTop: 34 }}>
          <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
            {terms.map((x, i) => <Fade key={i} at={tAt[i]} x={-20} y={0}><div style={{ display: "flex", alignItems: "center", gap: 18, fontFamily: BN, fontSize: 32, color: K.ink, padding: "8px 16px", borderRadius: 18, background: i === cur ? "rgba(255,255,255,.08)" : "transparent" }}>
              <span style={{ fontFamily: "STIX, serif", fontSize: 44, color: x.c ? COL[x.c] : PAL[i % PAL.length], width: 90, textAlign: "center" }}>{x.s.includes("_") ? <>{x.s.split("_")[0]}<sub style={{ fontSize: "0.55em" }}>{x.s.split("_")[1]}</sub></> : x.s}</span><Rich t={x.t} /></div></Fade>)}
          </div>
          {p.s.squareSeg !== undefined && <Fade at={at(p, p.s.squareSeg)}><Card style={{ padding: "26px 30px" }} tint={K.green}>
            {[["গতি", 1 + sq, K.amber, `×${bn(sq > 0.98 ? 2 : 1)}`], ["লিফট", 1 + 3 * sq * sq, K.green, `×${bn(sq > 0.98 ? 4 : Math.max(1, Math.round(1 + 3 * sq * sq)))}`]].map(([t, w, c, lab], i) =>
              <div key={i} style={{ marginBottom: 22 }}><div style={{ fontFamily: BN, fontSize: 30, color: K.ink, marginBottom: 8 }}>{t as string} <b style={{ color: c as string }}>{lab as string}</b></div>
                <div style={{ height: 42, width: `${((w as number) / 4) * 100}%`, background: c as string, borderRadius: 12, boxShadow: `0 0 24px ${c}66` }} /></div>)}
            <div style={{ fontFamily: BN, fontSize: 26, color: K.dim }}>গতি দ্বিগুণ → লিফট চারগুণ (V²)</div>
          </Card></Fade>}
        </div>
      </div>
    </AbsoluteFill>
  );
};
// equal — two explanations side by side, "=" between, one line under
const SEqual: React.FC<P> = (p) => {
  const f = useCurrentFrame();
  const L1 = p.s.left || {}, R1 = p.s.right || {};
  const eqA = when(p, p.s.eq, v(p, 0.6));
  return (
    <AbsoluteFill>
      <Background spec={p.spec} />
      <div style={{ position: "absolute", left: 120, right: 120, top: 170 }}>
        <Head t={p.s.head || ""} kicker={p.s.kicker} size={50} />
        <div style={{ display: "grid", gridTemplateColumns: "1fr 140px 1fr", alignItems: "center" }}>
          {[L1, null, R1].map((x: any, i) => x === null ? <Pop key={i} at={eqA}><div style={{ fontFamily: SERIF, fontSize: 140, color: K.amber, textAlign: "center" }}>=</div></Pop>
            : <Pop key={i} at={when(p, x, 10 + i * 30)}><Card style={{ padding: "34px 34px", minHeight: 300 }} tint={i ? K.blueL : K.cyan}>
              <div style={{ display: "flex", alignItems: "center", gap: 14, marginBottom: 14 }}><Ico k={x.icon || "wind"} c={i ? K.blueL : K.cyan} s={50} /><div style={{ fontFamily: BN, fontSize: 42, fontWeight: 800, color: K.ink }}>{x.h}</div></div>
              <div style={{ fontFamily: BN, fontSize: 34, color: K.ink, lineHeight: 1.45 }}><Rich t={x.t} /></div></Card></Pop>)}
        </div>
        {p.s.line && <Fade at={eqA + 12} style={{ marginTop: 40, textAlign: "center" }}><span style={{ fontFamily: SERIF, fontSize: 54, color: "#fff", borderBottom: `4px solid ${K.amber}`, paddingBottom: 6, opacity: interpolate(f, [eqA, eqA + 20], [0, 1], clamp) }}><Rich t={p.s.line} /></span></Fade>}
      </div>
    </AbsoluteFill>
  );
};
// wow — one big count-up number (+ optional row of elephants as a size comparison)
const Elephant: React.FC<{ c?: string }> = ({ c = "#9AA8BC" }) => (
  <svg width={64} height={48} viewBox="0 0 64 48"><ellipse cx={30} cy={22} rx={20} ry={14} fill={c} /><circle cx={50} cy={16} r={10} fill={c} /><ellipse cx={46} cy={18} rx={6} ry={9} fill="#7D8AA0" />
    <path d="M 58 18 C 64 26 62 36 58 42" stroke={c} strokeWidth={5} fill="none" strokeLinecap="round" />{[16, 26, 36, 42].map((x) => <rect key={x} x={x} y={30} width={6} height={16} rx={2} fill={c} />)}</svg>
);
const SWow: React.FC<P> = (p) => {
  const f = useCurrentFrame();
  const n: number = p.s.n || 0, a0 = when(p, p.s.at, 10);
  const k = interpolate(f, [a0, a0 + 45], [0, 1], { ...clamp, easing: ease }), dec = p.s.dec || 0, cur = dec ? (n * k).toFixed(dec) : Math.round(n * k);
  const el = p.s.elephants || 0, eA = when(p, p.s.elAt, v(p, 0.5));
  return (
    <AbsoluteFill>
      {hasClip(p.spec, p.s.clip) ? <><ClipFull clip={p.s.clip!} f={f} /><AbsoluteFill style={{ background: "rgba(7,18,38,.62)" }} /></> : p.s.sky ? <Sky /> : <Background spec={p.spec} />}
      <div style={{ position: "absolute", inset: 0, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", textAlign: "center" }}>
        {p.s.kicker && <Fade at={4}><div style={{ fontFamily: BN, fontSize: 34, color: K.cyan, fontWeight: 600 }}><Rich t={p.s.kicker} /></div></Fade>}
        <Pop at={a0}><div style={{ fontFamily: SERIF, fontSize: 230, lineHeight: 1.05, color: "#fff", textShadow: `0 0 60px ${K.amber}66` }}>{bn(typeof cur === "number" ? cur.toLocaleString("en") : cur)}{p.s.pre ? "" : ""}<span style={{ fontSize: 110, color: K.amber, marginLeft: 20 }}>{p.s.unit}</span></div></Pop>
        {p.s.t && <Fade at={a0 + 20}><div style={{ fontFamily: BN, fontSize: 42, color: K.ink, maxWidth: 1300, lineHeight: 1.4, marginTop: 10 }}><Rich t={p.s.t} /></div></Fade>}
        {el > 0 && <div style={{ display: "flex", gap: 10, marginTop: 34, flexWrap: "wrap", justifyContent: "center", maxWidth: 1300 }}>{Array.from({ length: el }, (_, i) => <Pop key={i} at={eA + i * 3}><Elephant /></Pop>)}</div>}
        {el > 0 && <Fade at={eA + el * 3}><div style={{ fontFamily: BN, fontSize: 32, color: K.dim, marginTop: 14 }}>{p.s.elT || `প্রায় ${bn(el)}টি হাতির সমান`}</div></Fade>}
      </div>
    </AbsoluteFill>
  );
};
// try — "try at home" card on the left + drawing on the right
const STry: React.FC<P> = (p) => (
  <AbsoluteFill>
    {hasClip(p.spec, p.s.clip) ? <ClipFull clip={p.s.clip!} f={0} /> : <Background spec={p.spec} />}
    <AbsoluteFill style={{ background: "linear-gradient(90deg, rgba(7,18,38,.9) 0%, rgba(7,18,38,.5) 40%, transparent 62%)" }} />
    <div style={{ position: "absolute", left: 110, top: 0, bottom: 0, width: 640, display: "flex", flexDirection: "column", justifyContent: "center" }}>
      <Fade at={4}><div style={{ display: "inline-flex", alignItems: "center", gap: 12, fontFamily: BN, fontSize: 30, fontWeight: 800, color: K.navy, background: K.green, padding: "8px 22px", borderRadius: 26, marginBottom: 24, alignSelf: "flex-start" }}><L.Hand size={32} color={K.navy} />ঘরে করে দেখুন</div></Fade>
      {p.s.head && <Head t={p.s.head} size={48} />}
      {(p.s.steps || []).map((x: any, i: number) => <Fade key={i} at={when(p, x, 20 + i * 30)}><div style={{ display: "flex", gap: 16, alignItems: "center", fontFamily: BN, fontSize: 34, color: K.ink, marginTop: 14 }}><Num n={i + 1} c={PAL[i]} s={46} /><Rich t={x.t} /></div></Fade>)}
    </div>
    {!hasClip(p.spec, p.s.clip) && <div style={{ position: "absolute", left: 800, right: 60, top: 140, bottom: 140 }}>{p.s.art ? ART[p.s.art](p, p.s) : <TryFan p={p} tiltSeg={p.s.tiltSeg} />}</div>}
  </AbsoluteFill>
);
// steps, list, card, stat, table — generic
const SSteps: React.FC<P> = (p) => {
  const f = useCurrentFrame();
  const it: { t: string; d?: string; icon?: string; seg?: number; x?: number }[] = p.s.items || [];
  return (
    <AbsoluteFill>
      <Background spec={p.spec} clip={p.s.clip} />
      <div style={{ position: "absolute", left: 110, right: 110, top: 180 }}>
        <Head t={p.s.head || ""} kicker={p.s.kicker} size={50} />
        <div style={{ display: "flex", alignItems: "stretch" }}>
          {it.map((x, i) => { const a0 = when(p, x, 20 + i * 30), c = PAL[i % PAL.length];
            return <React.Fragment key={i}>
              {i > 0 && <div style={{ width: 64, display: "grid", placeItems: "center", opacity: interpolate(f, [a0 - 6, a0 + 6], [0, 1], clamp) }}><L.ArrowRight size={48} color={K.dim} /></div>}
              <Pop at={a0} style={{ flex: 1 }}><Card style={{ padding: "26px 24px", height: "100%" }} tint={c}>
                <div style={{ display: "flex", alignItems: "center", gap: 14, marginBottom: 12 }}><Num n={i + 1} c={c} s={52} />{x.icon && <Ico k={x.icon} c={c} s={42} />}</div>
                <div style={{ fontFamily: BN, fontSize: 38, fontWeight: 700, color: K.ink, lineHeight: 1.25 }}><Rich t={x.t} /></div>
                {x.d && <div style={{ fontFamily: BN, fontSize: 27, color: K.dim, lineHeight: 1.4, marginTop: 10 }}><Rich t={x.d} /></div>}
              </Card></Pop></React.Fragment>; })}
        </div>
      </div>
    </AbsoluteFill>
  );
};
const SList: React.FC<P> = (p) => {
  const it: { t: string; icon?: string; c?: string; seg?: number; x?: number }[] = p.s.items || [];
  const cols = p.s.cols || (it.length > 4 ? 3 : 2);
  return (
    <AbsoluteFill>
      <Background spec={p.spec} clip={p.s.clip} tone={p.s.tone} />
      <div style={{ position: "absolute", left: 120, right: 120, top: 170 }}>
        <Head t={p.s.head || ""} kicker={p.s.kicker} size={50} />
        <div style={{ display: "grid", gridTemplateColumns: `repeat(${cols}, 1fr)`, gap: 22 }}>
          {it.map((x, i) => { const c = x.c ? COL[x.c] : PAL[i % PAL.length];
            return <Pop key={i} at={when(p, x, v(p, 0.05 + (0.8 * i) / Math.max(1, it.length)))}><Card style={{ padding: "20px 24px", display: "flex", alignItems: "center", gap: 20, minHeight: 112 }} tint={c}>
              <div style={{ width: 68, height: 68, borderRadius: 20, background: `${c}22`, display: "grid", placeItems: "center", flex: "none" }}><Ico k={x.icon} c={c} s={40} /></div>
              <div style={{ fontFamily: BN, fontSize: 34, color: K.ink, lineHeight: 1.3, fontWeight: 600 }}><Rich t={x.t} /></div></Card></Pop>; })}
        </div>
      </div>
    </AbsoluteFill>
  );
};
const SCard: React.FC<P> = (p) => (
  <AbsoluteFill>
    <Background spec={p.spec} clip={p.s.clip} />
    <div style={{ position: "absolute", left: 200, right: 200, top: 210 }}>
      <Pop at={6}><Card style={{ padding: "44px 54px" }} tint={p.s.c ? COL[p.s.c] : K.cyan}>
        <div style={{ display: "flex", alignItems: "center", gap: 22, marginBottom: 18 }}><Ico k={p.s.icon || "info"} c={p.s.c ? COL[p.s.c] : K.cyan} s={64} /><div style={{ fontFamily: BN, fontSize: 52, fontWeight: 700, color: K.ink }}><Rich t={p.s.head || ""} /></div></div>
        {(p.s.lines || []).map((x: string, i: number) => <Fade key={i} at={v(p, 0.08 + i * 0.22)}><div style={{ display: "flex", gap: 16, fontFamily: BN, fontSize: 36, color: K.ink, lineHeight: 1.45, marginTop: 14 }}><span style={{ color: K.amber }}>●</span><Rich t={x} /></div></Fade>)}
      </Card></Pop>
    </div>
  </AbsoluteFill>
);
const SMyth: React.FC<P> = (p) => {
  const f = useCurrentFrame();
  const fa = at(p, p.s.factSeg ?? 1), strike = interpolate(f, [fa - 20, fa], [0, 1], { ...clamp, easing: ease });
  return (
    <AbsoluteFill>
      <Background spec={p.spec} />
      <div style={{ position: "absolute", left: 120, right: 120, top: 190, display: "grid", gridTemplateColumns: "1fr 1fr", gap: 40 }}>
        <Pop at={8}><Card style={{ padding: "38px 40px", minHeight: 420, position: "relative" }} tint={K.red}>
          <div style={{ display: "flex", alignItems: "center", gap: 14 }}><L.CircleX size={56} color={K.red} /><span style={{ fontFamily: BN, fontSize: 40, fontWeight: 800, color: K.red }}>প্রচলিত ধারণা</span></div>
          <div style={{ fontFamily: SERIF, fontSize: 48, color: K.ink, lineHeight: 1.35, marginTop: 24, opacity: 1 - 0.45 * strike }}>“<Rich t={p.s.myth} />”</div>
          <svg style={{ position: "absolute", left: 30, top: 150, width: "calc(100% - 60px)", height: 200 }} viewBox="0 0 100 40" preserveAspectRatio="none"><line x1="0" y1="38" x2={100 * strike} y2={38 - 36 * strike} stroke={K.red} strokeWidth="2.2" /></svg>
        </Card></Pop>
        <Pop at={fa}><Card style={{ padding: "38px 40px", minHeight: 420 }} tint={K.green}>
          <div style={{ display: "flex", alignItems: "center", gap: 14 }}><L.CircleCheck size={56} color={K.green} /><span style={{ fontFamily: BN, fontSize: 40, fontWeight: 800, color: K.green }}>সত্য</span></div>
          <div style={{ fontFamily: BN, fontSize: 38, color: K.ink, lineHeight: 1.45, marginTop: 24 }}><Rich t={p.s.fact} /></div>
        </Card></Pop>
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
      <Background spec={p.spec} />
      <div style={{ position: "absolute", left: 130, right: 130, top: 160 }}>
        <div style={{ display: "flex", alignItems: "center", gap: 24, marginBottom: 22 }}>
          <span style={{ fontFamily: BN, fontSize: 32, fontWeight: 700, color: K.navy, background: ans ? K.green : K.amber, padding: "8px 26px", borderRadius: 30 }}>{ans ? "উত্তর" : `প্রশ্ন ${bn(p.s.n || 1)} — আপনি বলুন তো?`}</span>
          {!ans && p.s.hold ? <div style={{ marginLeft: "auto", position: "relative", width: 112, height: 112 }}>
            <svg width="112" height="112" viewBox="0 0 112 112"><circle cx="56" cy="56" r="48" stroke={K.faint} strokeWidth="9" fill={K.navy2} /><circle cx="56" cy="56" r="48" stroke={K.amber} strokeWidth="9" fill="none" strokeDasharray={301.6} strokeDashoffset={301.6 * (1 - ring)} transform="rotate(-90 56 56)" strokeLinecap="round" /></svg>
            <div style={{ position: "absolute", inset: 0, display: "grid", placeItems: "center", fontFamily: SERIF, fontSize: 52, color: K.amber }}>{bn(left)}</div></div> : null}
        </div>
        <Fade at={4} style={{ fontFamily: BN, fontSize: 46, fontWeight: 600, color: K.ink, lineHeight: 1.35, marginBottom: 32 }}><Rich t={p.s.q} /></Fade>
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 22 }}>
          {o.map((x, i) => { const ok = ans && i === a, dim = ans && i !== a;
            return <Fade key={i} at={12 + i * 6}><div style={{ display: "flex", alignItems: "center", gap: 22, padding: "22px 26px", borderRadius: 24, background: ok ? "rgba(61,220,151,.18)" : "rgba(255,255,255,.06)", border: `2.5px solid ${ok ? K.green : K.line}`, opacity: dim ? 0.4 : 1, transform: ok ? `scale(${0.96 + 0.04 * Math.min(1, pop(f, fps, 10))})` : undefined }}>
              <span style={{ width: 58, height: 58, borderRadius: 29, background: ok ? K.green : K.navy3, color: ok ? K.navy : K.ink, display: "grid", placeItems: "center", fontFamily: BN, fontSize: 32, fontWeight: 700, flex: "none" }}>{"কখগঘ"[i]}</span>
              <span style={{ fontFamily: BN, fontSize: 34, color: K.ink, lineHeight: 1.35 }}>{x}</span></div></Fade>; })}
        </div>
        {ans && p.s.ex && <Fade at={v(p, 0.25)} style={{ marginTop: 30 }}><div style={{ fontFamily: BN, fontSize: 34, color: K.ink, lineHeight: 1.5 }}><span style={{ color: K.amber, fontWeight: 700 }}>কারণ: </span><Rich t={p.s.ex} /></div></Fade>}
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
          {it.map((x, i) => <Pop key={i} at={i === 0 ? 10 : at(p, Math.min(i, p.st.length - 1))}><Card style={{ padding: "22px 26px", display: "flex", gap: 18, alignItems: "center", minHeight: 128 }} tint={PAL[i % PAL.length]}>
            <Num n={i + 1} c={PAL[i % PAL.length]} /><div style={{ fontFamily: BN, fontSize: 34, color: K.ink, lineHeight: 1.4 }}><Rich t={x} /></div></Card></Pop>)}
        </div>
      </div>
    </AbsoluteFill>
  );
};
const SOutro: React.FC<P> = (p) => {
  const has = hasClip(p.spec, p.s.clip);
  return (
    <AbsoluteFill>
      {has ? <Background spec={p.spec} clip={p.s.clip} veil={0.78} /> : <Sky night />}
      <div style={{ position: "absolute", inset: 0, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", textAlign: "center", padding: "0 200px", background: "rgba(7,18,38,.35)" }}>
        <Pop at={4}><Img src={staticFile("aviation/_brand/aiu-logo-dark.svg")} style={{ height: 84 }} /></Pop>
        <Fade at={16}><div style={{ fontFamily: SERIF, fontSize: 72, color: "#fff", margin: "36px 0 14px" }}>{p.s.head || "পরের পাঠে দেখা হবে"}</div></Fade>
        {p.spec.next && <Fade at={28}><div style={{ fontFamily: BN, fontSize: 42, color: K.ink, marginTop: 14 }}>পরের পাঠ: <span style={{ color: K.amber, fontWeight: 700 }}>{p.spec.next}</span></div></Fade>}
        <Fade at={42}><div style={{ fontFamily: BN, fontSize: 30, color: K.dim, marginTop: 36 }}><span style={{ color: K.ink, fontWeight: 700 }}>aiuniversitybd.com</span></div></Fade>
      </div>
    </AbsoluteFill>
  );
};

const MAP: Record<string, React.FC<any>> = {
  title: STitle, film: SFilm, filmmark: SFilmMark, art: SArt, airfoil: SArt, forces: SArt, turbofan: SArt, altitude: SArt,
  formula: SFormula, equal: SEqual, wow: SWow, try: STry, steps: SSteps, list: SList, card: SCard, myth: SMyth,
  recap: SRecap, outro: SOutro, quizQ: SQuiz, quizA: (q: P) => <SQuiz {...q} answer />,
};
export const SCENE_TYPES = Object.keys(MAP);

/* ---------- chrome: flight strip (a tiny plane climbs as the lesson goes on), sources, subtitles, audio ---------- */
const Chrome: React.FC<{ spec: Spec; total: number; src?: string }> = ({ spec, total, src }) => {
  const f = useCurrentFrame(); const k = f / total;
  return (
    <>
      <div style={{ position: "absolute", left: 60, top: 36, display: "flex", alignItems: "center", gap: 18, background: "rgba(7,18,38,.74)", border: `1px solid ${K.line}`, padding: "10px 22px", borderRadius: 40 }}>
        <Img src={staticFile("aviation/_brand/aiu-logo-dark.svg")} style={{ height: 30 }} />
        <div style={{ width: 2, height: 26, background: K.line }} />
        <div style={{ fontFamily: BN, fontSize: 25, color: K.ink, fontWeight: 700 }}>{spec.course}</div>
        <div style={{ fontFamily: BN, fontSize: 23, color: K.dim }}>· {spec.lessonNo}</div>
        <svg width={150} height={34} viewBox="0 0 150 34" style={{ marginLeft: 6 }}>
          <path d="M 4 30 Q 70 30 146 4" stroke={K.faint} strokeWidth={3} fill="none" />
          <path d="M 4 30 Q 70 30 146 4" stroke={K.cyan} strokeWidth={3} fill="none" strokeDasharray={`${160 * k} 400`} />
          <g transform={`translate(${4 + 142 * k} ${30 - 26 * k * k}) rotate(${-20 * k})`}><path d="M -9 0 L 9 0 L 12 -2 L 9 -3 L -9 -3 Z M -2 -2 L -6 -9 L -3 -9 L 4 -2 Z" fill={K.amber} /></g>
        </svg>
      </div>
      <div style={{ position: "absolute", right: 60, top: 40, display: "flex", flexDirection: "column", gap: 8, alignItems: "flex-end" }}>
        <span style={{ fontFamily: BN, fontSize: 20, color: K.dim, background: "rgba(7,18,38,.72)", padding: "4px 14px", borderRadius: 16 }}>এআই কণ্ঠ · 3D দৃশ্য প্রতীকী · শিক্ষামূলক</span>
        {src && <span style={{ fontFamily: BN, fontSize: 21, color: K.cyanL, fontWeight: 600, background: "rgba(7,18,38,.84)", padding: "5px 16px", borderRadius: 16, border: `1.5px solid ${K.cyan}55`, maxWidth: 860, textAlign: "right" }}>সূত্র: {src}</span>}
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
  const blur = interpolate(f, [0, 12], [8, 0], clamp);
  return <AbsoluteFill style={{ opacity: o, filter: blur > 0.2 ? `blur(${blur}px)` : undefined }}>{children}</AbsoluteFill>;
};

export const AviationVideo: React.FC<{ spec: Spec }> = ({ spec }) => {
  const f = useCurrentFrame();
  const lens = spec.scenes.map(sceneLen);
  const starts = lens.reduce<number[]>((a, _, i) => [...a, i ? a[i - 1] + lens[i - 1] : 18], []);
  const chunks = subChunks(spec, starts);
  const cur = chunks.find((x) => f >= x.from && f < x.to + 4);
  const total = aviationLen(spec);
  const si = starts.reduce((n, s, i) => (f >= s ? i : n), 0);
  const busy = (fr: number) => spec.scenes.some((s, i) => fr >= starts[i] + LEAD - 6 && fr <= starts[i] + LEAD + voLen(s) + 4);
  return (
    <AbsoluteFill style={{ background: K.navy }}>
      {spec.scenes.map((s, i) => {
        const S = MAP[s.type] || SCard; const len = lens[i]; const st = segStarts(s);
        return (
          <Sequence key={i} from={starts[i]} durationInFrames={len}>
            <SceneFade len={len}><S s={s} spec={spec} vo={voLen(s)} st={st} /></SceneFade>
            {s.seq.map((g, k) => g.src ? <Sequence key={k} from={LEAD + st[k]}><Audio src={staticFile(`aviation/${spec.id}/vo/${g.src}`)} /></Sequence> : null)}
            <Sequence from={0}><Audio src={staticFile(`aviation/_brand/${i === 0 ? "swell" : s.type === "outro" || s.type === "recap" ? "chime" : s.type === "quizA" ? "pop" : "whoosh"}.mp3`)} volume={0.12} /></Sequence>
          </Sequence>
        );
      })}
      <Chrome spec={spec} total={total} src={spec.scenes[si]?.src} />
      {cur && <div style={{ position: "absolute", left: 0, right: 0, bottom: 46, display: "flex", justifyContent: "center", opacity: interpolate(f, [cur.from, cur.from + 5, cur.to, cur.to + 4], [0, 1, 1, 0], clamp) }}><div style={{ maxWidth: 1500, padding: "8px 26px 12px", borderRadius: 16, background: "rgba(7,18,38,.88)", border: `1px solid ${K.line}`, fontFamily: BN, fontSize: 34, fontWeight: 500, color: "#fff", textAlign: "center", lineHeight: 1.35 }}>{cur.s.replace(/[।,]$/, "")}</div></div>}
      <Audio src={staticFile("aviation/_brand/music.mp3")} loop volume={(fr) => (busy(fr) ? 0.035 : 0.1) * interpolate(fr, [0, 30, total - 60, total], [0, 1, 1, 0], clamp)} />
    </AbsoluteFill>
  );
};
