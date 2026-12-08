// AI University ভর্তি প্রস্তুতি — admission lesson engine (forked 2026-12-08 from the একাডেমি engine v2; own look + admission scenes)
// Original header: একাডেমি lesson engine v2 (2026-11-16). Chalkboard look of MathEngine (kept for history), plus "see it, then name it" teaching:
//   predict → lab (animated chalk experiment: carts, rickshaws, buses, people, balls; force arrows; stroboscope ghosts; live meters)
//   → morph (the formula rearranges itself, tokens glide) → steps (worked example) → mistake → quiz → recap.
// Subject visuals: cube ((a+b)³ explodes into 8 blocks, CSS 3D), area ((a+b)²), molecule (ball-and-stick, atom masses add up to the molar mass),
// molemap (mass ↔ mole ↔ particles ↔ volume, a value travels along the arrows), particles (dozen → 10²³ zoom), graph, compare, memory, hook.
// Teaching basis: predict-observe-explain, concrete → picture → abstract, signalling (chalk underline on the key part), segmenting (one idea per scene).
// One spec per lesson: src/academy/specs/<id>.json, voiced/timed by scripts/academy_make.py. Old MathEngine specs render unchanged (superset).
import React from "react";
import { AbsoluteFill, Audio, Img, Sequence, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig, Easing, delayRender, continueRender } from "remotion";

const K = { board: "#17284A", board2: "#0D1830", chalk: "#F4F1E8", dim: "rgba(244,241,232,.62)", faint: "rgba(244,241,232,.18)", yellow: "#FFE58A", pink: "#FF9EB5", blue: "#9AD0FF", green: "#A8E6A1", red: "#FF6B5B", orange: "#FFB46B", wood: "#3B4660", wood2: "#262E42" };
const BN = "Anek", SERIF = "Tiro", HAND = "Galada", MATH = "STIX, Anek, serif";  // STIX Two Text (OFL) — bundled so the cloud render looks the same
if (typeof document !== "undefined") {
  for (const [n, u] of [["Anek", "fonts/AnekBangla.ttf"], ["Tiro", "fonts/TiroBangla-Regular.ttf"], ["Galada", "fonts/Galada-Regular.ttf"], ["STIX", "fonts/STIXTwoText.ttf"], ["Atma", "fonts/Atma-Bold.ttf"]]) {
    const h = delayRender(`font ${n}`);
    const f = new FontFace(n, `url(${staticFile(u)})`, { weight: "100 900" });
    f.load().then(() => { document.fonts.add(f); continueRender(h); }).catch(() => continueRender(h));
  }
}
const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const ease = Easing.bezier(0.16, 1, 0.3, 1);
const bn = (n: number | string) => String(n).replace(/\d/g, (d) => "০১২৩৪৫৬৭৮৯"[+d]);
const pop = (f: number, fps: number, d: number) => spring({ frame: f - d, fps, config: { damping: 13, mass: 0.6 } });
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;

export type Scene = { type: string; vo: string; frames: number; hold?: number; [k: string]: any };
export type Spec = { id: string; course: string; chapter: string; lessonNo: string; title: string; next: string; scenes: Scene[]; map?: string[]; no?: number };
const LEAD = 12, TAIL = 18;
const sceneLen = (s: Scene) => LEAD + s.frames + (s.hold || 0) + TAIL;
export const admissionLen = (spec: Spec) => spec.scenes.reduce((n, s) => n + sceneLen(s), 0) + 30;
type P = { s: Scene; spec: Spec; vo: number };
const v = (p: P, x: number) => LEAD + p.vo * x;
const COL: Record<string, string> = { y: K.yellow, p: K.pink, b: K.blue, g: K.green, r: K.red, o: K.orange, w: K.chalk };

/* ---------- chalk primitives ---------- */
const chalkShadow = "0 0 1px rgba(244,241,232,.9), 0 0 6px rgba(244,241,232,.25)";
const Write: React.FC<{ at: number; dur?: number; children: React.ReactNode; style?: React.CSSProperties }> = ({ at, dur = 18, children, style }) => {
  const f = useCurrentFrame(); const x = interpolate(f, [at, at + dur], [0, 100], { ...clamp, easing: Easing.inOut(Easing.quad) });
  return <div style={{ position: "relative", clipPath: `inset(-30px ${100 - x}% -30px -30px)`, textShadow: chalkShadow, ...style }}>{children}</div>;
};
const Fade: React.FC<{ at: number; children: React.ReactNode; style?: React.CSSProperties }> = ({ at, children, style }) => {
  const f = useCurrentFrame(); const o = interpolate(f, [at, at + 10], [0, 1], { ...clamp, easing: ease });
  return <div style={{ opacity: o, transform: `translateY(${(1 - o) * 12}px)`, ...style }}>{children}</div>;
};
// "[y:a²] + [p:2ab]" — coloured parts get a chalk underline drawn just after they appear (signalling)
const Mx: React.FC<{ t: string; size?: number; at?: number; step?: number; under?: boolean }> = ({ t, size = 64, at = 0, step = 0, under }) => {
  const f = useCurrentFrame(); let k = 0;
  const parts = String(t ?? "").split(/(\[[a-z]:[^\]]+\])/).filter(Boolean);
  return <span style={{ fontFamily: MATH, fontSize: size, color: K.chalk, textShadow: chalkShadow, whiteSpace: "pre" }}>{parts.map((x, i) => {
    const m = x.match(/^\[([a-z]):([^\]]+)\]$/);
    if (!m) return <span key={i}>{x}</span>;
    const d = at + step * k++, o = step ? interpolate(f, [d, d + 10], [0, 1], clamp) : 1;
    const u = (under ?? step > 0) ? interpolate(f, [d + 12, d + 22], [0, 1], { ...clamp, easing: ease }) : 0;
    return <span key={i} style={{ color: COL[m[1]] || K.chalk, opacity: o, fontWeight: 700, position: "relative", display: "inline-block" }}>{m[2]}
      {u > 0 && <span style={{ position: "absolute", left: "-4%", bottom: -size * 0.04, height: Math.max(3, size * 0.05), width: `${108 * u}%`, background: COL[m[1]], borderRadius: 3, opacity: 0.85 }} />}</span>;
  })}</span>;
};
const plain = (t: string) => String(t ?? "").replace(/\[[a-z]:([^\]]+)\]/g, "$1");
const Head: React.FC<{ t: string; at?: number }> = ({ t, at = 2 }) => (
  <Write at={at} dur={16} style={{ fontFamily: HAND, fontSize: 54, color: K.yellow, marginBottom: 22 }}>{t}</Write>
);
const Box: React.FC<{ children: React.ReactNode; style?: React.CSSProperties }> = ({ children, style }) => (
  <div style={{ position: "absolute", left: 140, right: 140, top: 140, bottom: 170, display: "flex", flexDirection: "column", ...style }}>{children}</div>
);
const Txt: React.FC<{ t: string; size?: number; color?: string; style?: React.CSSProperties }> = ({ t, size = 44, color = K.chalk, style }) =>
  /\[|\^|²|³|√|=|×|÷/.test(t) && !/[ঀ-৿]{6,}/.test(t) ? <Mx t={t} size={size} /> : <span style={{ fontFamily: BN, fontSize: size, color, lineHeight: 1.4, ...style }}>{plain(t)}</span>;

/* ================= the chalk LAB (stage) ================= */
// world: 1600 × 600 (y grows down, ground at y = 540 unless a lane sets `y`)
type Move = { from: number; to: number; dx: number; ease?: "const" | "accel" | "decel" | "smooth" };
type Ent = { id: string; kind: string; x: number; y?: number; w?: number; label?: string; color?: string; move?: Move[]; follow?: string; dx?: number;
  lean?: [number, number][]; ghosts?: number; ghostLabels?: boolean; flip?: boolean; at?: number; jet?: [number, number] };
const EASE: Record<string, (t: number) => number> = { const: (t) => t, accel: (t) => t * t, decel: (t) => 1 - (1 - t) * (1 - t), smooth: (t) => t * t * (3 - 2 * t) };
const posAt = (e: Ent, frac: number, all: Ent[]): number => {
  if (e.follow) { const b = all.find((x) => x.id === e.follow); return b ? posAt(b, frac, all) + (e.dx || 0) : e.x; }
  let x = e.x;
  for (const m of e.move || []) { const t = Math.max(0, Math.min(1, (frac - m.from) / Math.max(0.001, m.to - m.from))); x += m.dx * (EASE[m.ease || "const"] || EASE.const)(t); }
  return x;
};
const leanAt = (e: Ent, frac: number) => {
  const L = e.lean || []; if (!L.length) return 0;
  if (frac <= L[0][0]) return 0;
  for (let i = 0; i < L.length; i++) {
    const [t, d] = L[i], prev = i ? L[i - 1] : [L[0][0] - 0.05, 0];
    if (frac < t) return lerp(prev[1], d, (frac - prev[0]) / (t - prev[0]));
  }
  return L[L.length - 1][1];
};
const S = { stroke: K.chalk, strokeWidth: 4, fill: "none", strokeLinecap: "round" as const, strokeLinejoin: "round" as const };
const Wheel: React.FC<{ cx: number; cy: number; r: number; rot: number }> = ({ cx, cy, r, rot }) => (
  <g transform={`translate(${cx} ${cy}) rotate(${rot})`}><circle r={r} {...S} /><circle r={r * 0.18} fill={K.chalk} />
    {[0, 60, 120].map((a) => <line key={a} x1={-r * Math.cos((a * Math.PI) / 180)} y1={-r * Math.sin((a * Math.PI) / 180)} x2={r * Math.cos((a * Math.PI) / 180)} y2={r * Math.sin((a * Math.PI) / 180)} stroke={K.chalk} strokeWidth={2} opacity={0.7} />)}</g>
);
const Person: React.FC<{ lean: number; push?: boolean; sit?: boolean; scale?: number; color?: string }> = ({ lean, push, sit, scale = 1, color = K.chalk }) => (
  <g transform={`scale(${scale}) rotate(${lean})`} stroke={color}>
    <circle cx={0} cy={-136} r={17} {...S} stroke={color} />
    <line x1={0} y1={-118} x2={0} y2={sit ? -70 : -60} {...S} stroke={color} />
    {sit ? <><line x1={0} y1={-70} x2={34} y2={-70} {...S} stroke={color} /><line x1={34} y1={-70} x2={34} y2={-30} {...S} stroke={color} /></>
      : <><line x1={0} y1={-60} x2={-20} y2={0} {...S} stroke={color} /><line x1={0} y1={-60} x2={20} y2={0} {...S} stroke={color} /></>}
    {push ? <><line x1={0} y1={-104} x2={40} y2={-94} {...S} stroke={color} /><line x1={0} y1={-100} x2={40} y2={-86} {...S} stroke={color} /></>
      : <><line x1={0} y1={-104} x2={-22} y2={-74} {...S} stroke={color} /><line x1={0} y1={-104} x2={22} y2={-74} {...S} stroke={color} /></>}
  </g>
);
// one drawn object, origin = bottom-centre on the ground
const Body: React.FC<{ e: Ent; x: number; frac: number; f: number }> = ({ e, x, frac, f }) => {
  const w = e.w || ({ cart: 220, box: 140, ball: 90, rickshaw: 260, bus: 460, person: 60, skater: 90, boat: 260, block: 180, wall: 40, balloon: 110, car: 300, truck: 380, stone: 70 } as any)[e.kind] || 160;
  const rot = (x / 30) * (180 / Math.PI) * (e.flip ? -1 : 1), c = e.color ? COL[e.color] || e.color : K.chalk, lean = leanAt(e, frac);
  const lab = (y: number, size = 34) => e.label ? <text x={0} y={y} textAnchor="middle" fontFamily={BN} fontSize={size} fill={c} style={{ textShadow: chalkShadow }}>{bn(e.label)}</text> : null;
  let g: React.ReactNode = null;
  switch (e.kind) {
    case "cart": g = <><rect x={-w / 2} y={-110} width={w} height={74} rx={8} {...S} stroke={c} fill="rgba(244,241,232,.06)" /><Wheel cx={-w / 2 + 44} cy={-24} r={24} rot={rot} /><Wheel cx={w / 2 - 44} cy={-24} r={24} rot={rot} />{lab(-62)}</>; break;
    case "car": g = <><path d={`M${-w / 2} -40 L${-w / 2} -90 L${-w / 4} -92 L${-w / 8} -150 L${w / 5} -150 L${w / 3} -92 L${w / 2} -84 L${w / 2} -40 Z`} {...S} stroke={c} fill="rgba(244,241,232,.06)" /><Wheel cx={-w / 3} cy={-32} r={32} rot={rot} /><Wheel cx={w / 3} cy={-32} r={32} rot={rot} />{lab(-102, 30)}</>; break;
    case "truck": g = <><rect x={-w / 2} y={-170} width={w * 0.66} height={130} rx={6} {...S} stroke={c} fill="rgba(244,241,232,.06)" /><path d={`M${w * 0.16} -40 L${w * 0.16} -130 L${w * 0.38} -130 L${w / 2} -90 L${w / 2} -40 Z`} {...S} stroke={c} /><Wheel cx={-w / 3} cy={-34} r={34} rot={rot} /><Wheel cx={w / 3} cy={-34} r={34} rot={rot} />{lab(-100)}</>; break;
    case "box": case "block": { const h = e.kind === "box" ? w : w * 0.55; g = <><rect x={-w / 2} y={-h} width={w} height={h} rx={6} {...S} stroke={c} fill="rgba(244,241,232,.07)" />{lab(-h / 2 + 12)}</>; break; }
    case "stone": g = <><path d={`M${-w / 2} 0 Q${-w / 2} ${-w * 0.7} 0 ${-w * 0.75} Q${w / 2} ${-w * 0.7} ${w / 2} 0 Z`} {...S} stroke={c} fill="rgba(244,241,232,.07)" />{lab(-w * 0.3, 26)}</>; break;
    case "ball": { const r = w / 2; g = <><g transform={`translate(0 ${-r}) rotate(${rot})`}><circle r={r} {...S} stroke={c} fill="rgba(244,241,232,.06)" /><path d={`M0 ${-r * 0.4} L${r * 0.38} ${-r * 0.12} L${r * 0.24} ${r * 0.32} L${-r * 0.24} ${r * 0.32} L${-r * 0.38} ${-r * 0.12} Z`} {...S} stroke={c} strokeWidth={3} /></g>{lab(-w - 14, 28)}</>; break; }
    case "wall": g = <><rect x={-w / 2} y={-300} width={w} height={300} {...S} stroke={c} />{[0, 1, 2, 3, 4, 5].map((i) => <line key={i} x1={-w / 2} y1={-40 - i * 48} x2={w / 2} y2={-70 - i * 48} stroke={c} strokeWidth={2} opacity={0.6} />)}</>; break;
    case "rickshaw": g = <><Wheel cx={-70} cy={-48} r={48} rot={rot} /><Wheel cx={110} cy={-30} r={30} rot={rot} />
      <path d="M-70 -48 L40 -60 L110 -30 M40 -60 L60 -130 M-120 -96 L-20 -96 L-10 -60 M-120 -96 L-120 -150 Q-70 -230 -10 -150 L-10 -96" {...S} stroke={c} />
      <g transform="translate(66 -128)"><Person lean={lean} sit scale={0.62} color={c} /></g>{lab(-240, 30)}</>; break;
    case "bus": { const n = 5; g = <><rect x={-w / 2} y={-190} width={w} height={150} rx={14} {...S} stroke={c} fill="rgba(244,241,232,.05)" />
      {Array.from({ length: n }, (_, i) => <rect key={i} x={-w / 2 + 24 + i * ((w - 48) / n)} y={-172} width={(w - 48) / n - 14} height={56} rx={6} {...S} strokeWidth={3} stroke={c} />)}
      <Wheel cx={-w / 2 + 80} cy={-34} r={34} rot={rot} /><Wheel cx={w / 2 - 80} cy={-34} r={34} rot={rot} />{lab(-60, 30)}</>; break; }
    case "person": g = <><Person lean={lean} push={/push/.test(e.label || "")} color={c} />{e.label && !/push/.test(e.label) ? lab(-170, 28) : null}</>; break;
    case "skater": g = <><g transform="translate(0 -18)"><Person lean={lean} push color={c} /></g><line x1={-46} y1={-14} x2={46} y2={-14} {...S} stroke={c} /><circle cx={-30} cy={-6} r={7} fill={c} /><circle cx={30} cy={-6} r={7} fill={c} />{lab(-190, 28)}</>; break;
    case "boat": g = <><path d={`M${-w / 2} -60 L${w / 2} -60 L${w / 2 - 40} 0 L${-w / 2 + 40} 0 Z`} {...S} stroke={c} fill="rgba(244,241,232,.06)" /><g transform="translate(0 -60)"><Person lean={lean} color={c} /></g>{lab(-26, 28)}</>; break;
    case "balloon": { const jet = e.jet ? interpolate(frac, e.jet, [0, 1], clamp) * (1 - interpolate(frac, [e.jet[1], e.jet[1] + 0.05], [0, 1], clamp)) : 0;
      g = <><ellipse cx={0} cy={-150} rx={w / 2} ry={w * 0.38} {...S} stroke={c} fill="rgba(255,158,181,.12)" /><path d={`M${-w / 2} -150 l-14 -8 l0 16 z`} fill={c} />
        {jet > 0 && [0, 1, 2].map((i) => <line key={i} x1={-w / 2 - 20 - i * 6} y1={-150 + (i - 1) * 14} x2={-w / 2 - 20 - 70 * jet - ((f + i * 7) % 20)} y2={-150 + (i - 1) * 22} stroke={K.blue} strokeWidth={4} strokeLinecap="round" opacity={0.8} />)}
        <line x1={-w / 2} y1={-150} x2={w / 2} y2={-150} stroke={c} strokeWidth={1} opacity={0} />{lab(-240, 28)}</>; break; }
    default: g = <><rect x={-w / 2} y={-100} width={w} height={100} {...S} stroke={c} />{lab(-40)}</>;
  }
  return <g transform={`translate(${x} ${e.y ?? 540}) scale(${e.flip ? -1 : 1} 1)`}>{e.flip ? <g transform="scale(-1 1)">{g}</g> : g}</g>;
};
const heightOf = (e: Ent) => ({ cart: 110, box: e.w || 140, block: (e.w || 180) * 0.55, ball: e.w || 90, bus: 190, rickshaw: 150, person: 150, skater: 170, boat: 120, car: 150, truck: 170, balloon: 190, stone: 50 } as any)[e.kind] || 100;
const Arrow: React.FC<{ x: number; y: number; dir: string; len: number; color: string; label?: string; grow: number; w?: number }> = ({ x, y, dir, len, color, label, grow, w = 9 }) => {
  if (grow <= 0) return null;
  const L = len * grow, [dx, dy] = ({ r: [1, 0], l: [-1, 0], u: [0, -1], d: [0, 1] } as any)[dir] || [1, 0];
  const x2 = x + dx * L, y2 = y + dy * L, hx = -dx * 24, hy = -dy * 24, px = -dy * 15, py = dx * 15;
  return <g opacity={Math.min(1, grow * 3)}>
    <line x1={x} y1={y} x2={x2 - dx * 14} y2={y2 - dy * 14} stroke={color} strokeWidth={w} strokeLinecap="round" />
    <path d={`M${x2} ${y2} L${x2 + hx + px} ${y2 + hy + py} L${x2 + hx - px} ${y2 + hy - py} Z`} fill={color} />
    {label && <text x={x2 + dx * 20 + (dy ? 26 : 0)} y={y2 + dy * 30 - (dy ? 0 : 18)} textAnchor={dx > 0 ? "start" : dx < 0 ? "end" : "start"} fontFamily={MATH} fontSize={38} fontWeight={700} fill={color}>{label}</text>}
  </g>;
};
type Force = { on: string; dir: string; len: number; label?: string; color?: string; at: number; until?: number; dy?: number };
type Counter = { label: string; from?: number; to?: number; unit?: string; fix?: number; at: number; until?: number; value?: string; color?: string };
const Stage: React.FC<{ p: P; st: any; top?: number; h?: number }> = ({ p, st, top = 0, h }) => {
  const f = useCurrentFrame(); const { fps } = useVideoConfig();
  const frac = Math.max(0, (f - LEAD) / Math.max(1, p.vo));
  const ents: Ent[] = st.ents || [];
  const ground = st.ground || "plain";
  const gy = st.groundY ?? 540;
  return (
    <svg viewBox={st.zoom ? `${800 - 800 / st.zoom} ${600 - 600 / st.zoom + 40} ${1600 / st.zoom} ${600 / st.zoom}` : "0 0 1600 600"} preserveAspectRatio="xMidYMax meet" style={{ position: "absolute", left: 0, right: 0, top, width: "100%", height: h || 600 * (1640 / 1600), overflow: "visible", filter: "url(#chalky)" }}>
      <defs><filter id="chalky"><feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves={2} seed={3} /><feDisplacementMap in="SourceGraphic" scale={2.2} /></filter></defs>
      {/* lanes / ground */}
      {(st.lanes || [gy]).map((y: number, i: number) => ground === "none" ? null : (
        <g key={i}>
          <line x1={0} y1={y} x2={1600} y2={y} stroke={K.chalk} strokeWidth={4} opacity={0.75} />
          {ground === "rough" && Array.from({ length: 64 }, (_, k) => <path key={k} d={`M${k * 25} ${y} l8 10 l8 -10`} stroke={K.chalk} strokeWidth={2.5} fill="none" opacity={0.6} />)}
          {ground === "ice" && Array.from({ length: 12 }, (_, k) => <line key={k} x1={k * 140 + 20} y1={y + 12} x2={k * 140 + 80} y2={y + 12} stroke={K.blue} strokeWidth={3} opacity={0.6} />)}
          {ground === "plain" && Array.from({ length: 40 }, (_, k) => <line key={k} x1={k * 40} y1={y + 4} x2={k * 40 - 16} y2={y + 22} stroke={K.chalk} strokeWidth={2} opacity={0.35} />)}
          {ground === "road" && Array.from({ length: 16 }, (_, k) => <line key={k} x1={k * 110} y1={y + 26} x2={k * 110 + 56} y2={y + 26} stroke={K.yellow} strokeWidth={4} opacity={0.5} />)}
        </g>))}
      {/* ticker-tape: a dot every equal time step under the lane (growing gaps = acceleration) + a faint ghost where there is room */}
      {ents.filter((e) => e.ghosts && e.move && e.move.length).map((e) => {
        const m0 = e.move![0].from, m1 = e.move![e.move!.length - 1].to, n = e.ghosts!, ly = (e.y ?? gy) + 40, w = e.w || 220;
        const xs = Array.from({ length: n }, (_, i) => posAt(e, m0 + ((m1 - m0) * i) / (n - 1), ents));
        const shown = xs.filter((_, i) => frac >= m0 + ((m1 - m0) * i) / (n - 1)).length;
        return <g key={e.id + "t"}>
          <line x1={xs[0] - 40} y1={ly} x2={Math.max(xs[0] - 40, (shown ? xs[shown - 1] : xs[0]) + 10)} y2={ly} stroke={K.chalk} strokeWidth={14} opacity={0.12} strokeLinecap="round" />
          {xs.slice(0, shown).map((x, i) => {
            const roomy = i > 0 && x - xs[i - 1] > w * 1.05 && i < n - 1;
            return <g key={i}>
              {roomy && <g opacity={0.22}><Body e={e} x={x} frac={m0 + ((m1 - m0) * i) / (n - 1)} f={f} /></g>}
              <circle cx={x} cy={ly} r={9} fill={K.yellow} />
              {e.ghostLabels && <text x={x} y={ly + 40} textAnchor="middle" fontFamily={BN} fontSize={28} fill={K.yellow}>{bn(i)} s</text>}
            </g>;
          })}
        </g>;
      })}
      {ents.map((e) => {
        const app = e.at ? pop(f, fps, v(p, e.at)) : 1;
        if (app <= 0.01) return null;
        return <g key={e.id} opacity={Math.min(1, app)}><Body e={e} x={posAt(e, frac, ents)} frac={frac} f={f} /></g>;
      })}
      {(st.forces || []).map((F: Force, i: number) => {
        const e = ents.find((x) => x.id === F.on); if (!e) return null;
        const grow = interpolate(frac, [F.at, F.at + 0.06], [0, 1], { ...clamp, easing: ease }) * (F.until ? interpolate(frac, [F.until, F.until + 0.03], [1, 0], clamp) : 1);
        const x = posAt(e, frac, ents), y = (e.y ?? gy) - heightOf(e) / 2 + (F.dy || 0);
        const start = F.dir === "r" ? x + (e.w || 120) / 2 * (e.kind === "person" ? 0.6 : 1) : F.dir === "l" ? x - (e.w || 120) / 2 : x;
        return <Arrow key={i} x={start} y={y} dir={F.dir} len={F.len} color={COL[F.color || "y"] || F.color || K.yellow} label={F.label} grow={grow} />;
      })}
      {(st.tags || []).map((t: any, i: number) => {
        const e = ents.find((x) => x.id === t.on); const o = interpolate(frac, [t.at, t.at + 0.04], [0, 1], clamp) * (t.until ? interpolate(frac, [t.until, t.until + 0.03], [1, 0], clamp) : 1);
        if (!e || o <= 0) return null;
        const x = posAt(e, frac, ents), y = (e.y ?? gy) - heightOf(e) - 34;
        return <text key={i} x={x} y={y} textAnchor="middle" fontFamily={BN} fontSize={34} fill={COL[t.color || "w"] || K.chalk} opacity={o} style={{ textShadow: chalkShadow }}>{t.text}</text>;
      })}
    </svg>
  );
};
// live meters on the right of a lab (numbers count while things move)
const Meters: React.FC<{ p: P; list: Counter[] }> = ({ p, list }) => {
  const f = useCurrentFrame(); const frac = Math.max(0, (f - LEAD) / Math.max(1, p.vo));
  return <div style={{ position: "absolute", right: 0, top: 0, display: "flex", flexDirection: "column", gap: 12, alignItems: "flex-end" }}>
    {list.map((c, i) => {
      const o = interpolate(frac, [c.at, c.at + 0.04], [0, 1], clamp); if (o <= 0) return null;
      const t = interpolate(frac, [c.at, c.until ?? c.at + 0.25], [0, 1], { ...clamp, easing: Easing.out(Easing.quad) });
      const val = c.value ?? (c.from !== undefined && c.to !== undefined ? lerp(c.from, c.to, t).toFixed(c.fix ?? 0) : "");
      return <div key={i} style={{ opacity: o, display: "flex", gap: 16, alignItems: "baseline", border: `2px dashed ${K.faint}`, borderRadius: 14, padding: "8px 20px", background: "rgba(10,20,14,.35)" }}>
        <span style={{ fontFamily: BN, fontSize: 30, color: K.dim }}>{c.label}</span>
        <span style={{ fontFamily: MATH, fontSize: 46, fontWeight: 700, color: COL[c.color || "y"] || K.yellow, minWidth: 70, textAlign: "right" }}>{val}</span>
        {c.unit && <span style={{ fontFamily: MATH, fontSize: 30, color: K.chalk }}>{c.unit}</span>}
      </div>;
    })}
  </div>;
};
// timed chalk notes at the top of a lab ("দেখো, ফাঁক বাড়ছে!")
const Notes: React.FC<{ p: P; list: { at: number; t: string; until?: number }[] }> = ({ p, list }) => {
  const f = useCurrentFrame(); const frac = Math.max(0, (f - LEAD) / Math.max(1, p.vo));
  const cur = [...list].reverse().find((n) => frac >= n.at && (!n.until || frac < n.until));
  if (!cur) return null;
  const st = LEAD + p.vo * cur.at;
  return <div key={cur.t} style={{ position: "absolute", left: 0, right: 0, top: 0 }}><Write at={st} dur={14} style={{ fontFamily: HAND, fontSize: 46, color: K.yellow }}>{cur.t}</Write></div>;
};

/* ================= scenes ================= */
const STitle: React.FC<P> = (p) => {
  const map = p.spec.map || [], no = p.spec.no ?? -1;
  return (
    <Box style={{ alignItems: "center", justifyContent: "center", textAlign: "center" }}>
      <Fade at={4}><div style={{ fontFamily: HAND, fontSize: 40, color: K.yellow }}>{p.s.kicker || p.spec.chapter}</div></Fade>
      <Write at={10} dur={26} style={{ fontFamily: SERIF, fontSize: (p.s.title || p.spec.title).length > 24 ? 84 : 104, color: K.chalk, lineHeight: 1.25, margin: "18px 0 10px" }}>{p.s.title || p.spec.title}</Write>
      {p.s.formula && <Fade at={40}><div style={{ marginTop: 18 }}><Mx t={p.s.formula} size={78} /></div></Fade>}
      {p.s.sub && <Fade at={v(p, 0.45)}><div style={{ fontFamily: BN, fontSize: 36, color: K.dim, marginTop: 26 }}>{p.s.sub}</div></Fade>}
      {map.length > 1 && <Fade at={v(p, 0.6)} style={{ marginTop: 46 }}><div style={{ display: "flex", gap: 14, alignItems: "center", justifyContent: "center" }}>
        {map.map((m, i) => <div key={i} style={{ display: "flex", alignItems: "center", gap: 14 }}>
          <div style={{ width: i === no ? 54 : 38, height: i === no ? 54 : 38, borderRadius: "50%", display: "grid", placeItems: "center", fontFamily: BN, fontSize: i === no ? 28 : 22, fontWeight: 700,
            background: i === no ? K.yellow : i < no ? "rgba(168,230,161,.25)" : "transparent", color: i === no ? K.board : K.chalk, border: `2px solid ${i === no ? K.yellow : i < no ? K.green : K.faint}` }}>{bn(i + 1)}</div>
          {i < map.length - 1 && <div style={{ width: 34, height: 2, background: K.faint }} />}</div>)}
      </div><div style={{ fontFamily: BN, fontSize: 26, color: K.dim, marginTop: 12 }}>অধ্যায়ের {bn(map.length)}টি পাঠের {bn(no + 1)} নম্বর</div></Fade>}
    </Box>
  );
};

// hook: a big everyday question, optionally over a small lab animation
const SHook: React.FC<P> = (p) => (
  <Box style={{ alignItems: "center", textAlign: "center" }}>
    <Fade at={2}><div style={{ fontFamily: HAND, fontSize: 40, color: K.yellow }}>{p.s.kicker || "ভাবো তো…"}</div></Fade>
    <Write at={8} dur={30} style={{ fontFamily: SERIF, fontSize: p.s.q.length > 40 ? 62 : 76, color: K.chalk, lineHeight: 1.3, margin: "14px 0", maxWidth: 1500 }}>{p.s.q}</Write>
    {p.s.stage && <div style={{ position: "relative", width: "100%", height: 500 }}><Stage p={p} st={p.s.stage} h={500} /></div>}
  </Box>
);

// predict: "আগে অনুমান করো" — the next scene (lab) shows what really happens
const SPredict: React.FC<P> = (p) => {
  const f = useCurrentFrame(); const { fps } = useVideoConfig();
  const o: string[] = p.s.o || [], total = p.vo + (p.s.hold || 0), left = Math.max(0, Math.ceil((LEAD + total - f) / fps));
  return (
    <Box>
      <div style={{ display: "flex", alignItems: "baseline" }}><Head t={p.s.head || "আগে অনুমান করো!"} />
        {p.s.hold ? <div style={{ marginLeft: "auto", width: 110, height: 110, borderRadius: "50%", border: `4px solid ${K.yellow}`, display: "grid", placeItems: "center", fontFamily: HAND, fontSize: 64, color: K.yellow }}>{bn(left)}</div> : null}</div>
      <Write at={6} dur={24} style={{ marginBottom: 40 }}><Txt t={p.s.q} size={54} /></Write>
      <div style={{ display: "grid", gridTemplateColumns: `repeat(${o.length}, 1fr)`, gap: 26 }}>
        {o.map((x, i) => <Fade key={i} at={18 + i * 8}><div style={{ border: `3px dashed ${K.chalk}`, borderRadius: 22, padding: "34px 26px", textAlign: "center", minHeight: 190, display: "flex", flexDirection: "column", alignItems: "center", gap: 14,
          transform: `rotate(${(i - 1) * 0.8}deg) scale(${0.96 + 0.04 * Math.sin((f + i * 20) / 18)})` }}>
          <span style={{ fontFamily: HAND, fontSize: 56, color: K.yellow }}>{"কখগঘ"[i]}</span><Txt t={x} size={42} /></div></Fade>)}
      </div>
      <Fade at={v(p, 0.8)} style={{ marginTop: 34, textAlign: "center" }}><div style={{ fontFamily: BN, fontSize: 34, color: K.dim }}>মনে মনে একটা বেছে নাও — এখনই দেখব আসলে কী হয়</div></Fade>
    </Box>
  );
};

// lab: animated chalk experiment
const SLab: React.FC<P> = (p) => (
  <Box>
    {p.s.head && <Head t={p.s.head} />}
    <div style={{ position: "relative", flex: 1 }}>
      <Stage p={p} st={p.s} top={p.s.head ? -10 : 40} />
      {p.s.meters && <Meters p={p} list={p.s.meters} />}
      {p.s.notes && <div style={{ position: "absolute", left: 0, right: 420, top: p.s.head ? -6 : 0 }}><Notes p={p} list={p.s.notes} /></div>}
    </div>
    {p.s.verdict && <Fade at={v(p, p.s.verdictAt ?? 0.82)} style={{ position: "absolute", left: 0, right: 0, bottom: -10, textAlign: "center" }}>
      <span style={{ display: "inline-block", fontFamily: BN, fontSize: 40, color: K.board, background: K.yellow, padding: "8px 30px 12px", borderRadius: 14, fontWeight: 600 }}>{p.s.verdict}</span></Fade>}
  </Box>
);

// morph: one equation rewriting itself — tokens with the same text glide to their new place
let MEASURE: CanvasRenderingContext2D | null = null;
const tw = (t: string, size: number) => {
  if (typeof document === "undefined") return t.length * size * 0.55;
  if (!MEASURE) MEASURE = document.createElement("canvas").getContext("2d");
  MEASURE!.font = `${/[ঀ-৿]/.test(t) ? "700" : "400"} ${size}px ${MATH}`;
  return MEASURE!.measureText(t).width;
};
const SMorph: React.FC<P> = (p) => {
  const f = useCurrentFrame();
  const rows: string[][] = (p.s.rows || []).map((r: any) => (Array.isArray(r) ? r : String(r).split(/\s+/)));
  const size = p.s.size || 96, gap = size * 0.28, n = rows.length;
  const at = (i: number) => v(p, (p.s.times && p.s.times[i] !== undefined) ? p.s.times[i] : 0.06 + (0.78 * i) / Math.max(1, n - 1 || 1));
  // layout every row
  const lay = rows.map((r) => { const ws = r.map((t) => tw(plain(t), size)); const W = ws.reduce((a, b) => a + b, 0) + gap * (r.length - 1); let x = -W / 2;
    return r.map((t, i) => { const o = { t, x, w: ws[i] }; x += ws[i] + gap; return o; }); });
  // match tokens row→row by plain text (first unused)
  const links: number[][] = []; // links[k][i] = index in row k-1 of token i in row k, -1 = new
  for (let k = 1; k < n; k++) { const used = new Set<number>(); links[k] = rows[k].map((t) => { const j = rows[k - 1].findIndex((u, jj) => !used.has(jj) && plain(u) === plain(t)); if (j >= 0) used.add(j); return j; }); }
  let k = 0; for (let i = 0; i < n; i++) if (f >= at(i)) k = i;
  const tr = k > 0 ? interpolate(f, [at(k), at(k) + 22], [0, 1], { ...clamp, easing: Easing.inOut(Easing.cubic) }) : interpolate(f, [at(0), at(0) + 20], [0, 1], clamp);
  return (
    <Box style={{ alignItems: "center" }}>
      {p.s.head && <Head t={p.s.head} />}
      <div style={{ position: "relative", width: "100%", height: size * 1.6, marginTop: 70 }}>
        {k > 0 && lay[k - 1].map((o, j) => links[k].includes(j) ? null : <div key={"o" + j} style={{ position: "absolute", left: `calc(50% + ${o.x}px)`, top: 0, opacity: 1 - tr, transform: `translateY(${-30 * tr}px)` }}><Mx t={o.t} size={size} under={false} /></div>)}
        {lay[k].map((o, i) => {
          const j = k > 0 ? links[k][i] : -1, from = j >= 0 ? lay[k - 1][j].x : o.x;
          const x = j >= 0 ? lerp(from, o.x, tr) : o.x, op = j >= 0 || k === 0 ? (k === 0 ? tr : 1) : tr;
          const lift = j >= 0 && Math.abs(from - o.x) > 4 ? -Math.sin(Math.PI * tr) * size * 0.7 : 0;
          return <div key={i} style={{ position: "absolute", left: `calc(50% + ${x}px)`, top: 0, opacity: op, transform: `translateY(${lift + (j < 0 && k > 0 ? 30 * (1 - tr) : 0)}px)` }}><Mx t={o.t} size={size} under={false} /></div>;
        })}
      </div>
      {(p.s.notes || [])[k] && <Fade key={k} at={at(k) + 18} style={{ marginTop: 40 }}><div style={{ fontFamily: HAND, fontSize: 42, color: K.green }}>{p.s.notes[k]}</div></Fade>}
      {p.s.box && k === n - 1 && <div style={{ marginTop: 26, opacity: interpolate(f, [at(n - 1) + 24, at(n - 1) + 34], [0, 1], clamp), fontFamily: BN, fontSize: 34, color: K.dim }}>{p.s.box}</div>}
    </Box>
  );
};

const SPoints: React.FC<P> = (p) => {
  const it: string[] = p.s.items || [];
  return (
    <Box>
      <Head t={p.s.head} />
      {it.map((x, i) => (
        <Write key={i} at={v(p, 0.08 + (0.8 * i) / it.length)} dur={20} style={{ display: "flex", gap: 22, alignItems: "baseline", fontFamily: BN, fontSize: 46, color: K.chalk, lineHeight: 1.45, margin: "10px 0" }}>
          <span style={{ fontFamily: HAND, color: K.yellow, fontSize: 44 }}>{bn(i + 1)}.</span><Txt t={x} size={46} />
        </Write>
      ))}
    </Box>
  );
};

const SFormula: React.FC<P> = (p) => {
  const rows: string[] = p.s.rows || [p.s.formula];
  return (
    <Box style={{ justifyContent: "center", alignItems: "center", textAlign: "center" }}>
      <Head t={p.s.head} />
      {rows.map((r, i) => {
        const at = v(p, 0.06 + (0.62 * i) / rows.length);
        return <Write key={i} at={at} dur={26} style={{ margin: "16px 0" }}><Mx t={r} size={p.s.size || 92} at={at + 10} step={8} /></Write>;
      })}
      {p.s.note && <Fade at={v(p, 0.72)} style={{ marginTop: 40 }}><div style={{ fontFamily: BN, fontSize: 38, color: K.dim, border: `2px dashed ${K.faint}`, borderRadius: 16, padding: "14px 30px" }}>{p.s.note}</div></Fade>}
    </Box>
  );
};

const SArea: React.FC<P> = (p) => {
  const f = useCurrentFrame(); const { fps } = useVideoConfig();
  const A = 330, B = 190, Sz = A + B;
  const reg = [{ x: 0, y: 0, w: A, h: A, c: K.yellow, t: "a²", at: 0.28 }, { x: A, y: 0, w: B, h: A, c: K.pink, t: "ab", at: 0.42 }, { x: 0, y: A, w: A, h: B, c: K.pink, t: "ab", at: 0.5 }, { x: A, y: A, w: B, h: B, c: K.blue, t: "b²", at: 0.6 }];
  const draw = interpolate(f, [v(p, 0.04), v(p, 0.2)], [0, 1], clamp);
  return (
    <Box style={{ flexDirection: "row", alignItems: "center", gap: 90 }}>
      <svg width={Sz + 120} height={Sz + 120} viewBox={`-60 -60 ${Sz + 120} ${Sz + 120}`} style={{ flex: "none", overflow: "visible" }}>
        <rect x={0} y={0} width={Sz} height={Sz} fill="none" stroke={K.chalk} strokeWidth={5} strokeDasharray={4 * Sz} strokeDashoffset={4 * Sz * (1 - draw)} />
        {reg.map((r, i) => { const o = pop(f, fps, v(p, r.at)); return (
          <g key={i} opacity={Math.min(1, o)}><rect x={r.x + 6} y={r.y + 6} width={r.w - 12} height={r.h - 12} fill={r.c} fillOpacity={0.18} stroke={r.c} strokeWidth={3} rx={6} />
            <text x={r.x + r.w / 2} y={r.y + r.h / 2 + 22} textAnchor="middle" fontFamily={MATH} fontStyle="italic" fontSize={r.w > 250 ? 86 : 58} fill={r.c}>{r.t}</text></g>); })}
        {[["a", A / 2, -18], ["b", A + B / 2, -18], ["a", -30, A / 2 + 14], ["b", -30, A + B / 2 + 14]].map(([t, x, y], i) => (
          <text key={i} x={x as number} y={y as number} textAnchor="middle" fontFamily={MATH} fontStyle="italic" fontSize={46} fill={K.chalk} opacity={draw}>{t}</text>))}
      </svg>
      <div style={{ flex: 1 }}><Head t={p.s.head} />
        <Fade at={v(p, 0.22)}><div style={{ fontFamily: BN, fontSize: 40, color: K.dim, lineHeight: 1.5 }}>{p.s.side || "বাহুর দৈর্ঘ্য (a + b) — তাই ক্ষেত্রফল (a + b)²"}</div></Fade>
        <Write at={v(p, 0.72)} dur={28} style={{ marginTop: 50 }}><Mx t="(a + b)² = [y:a²] + [p:2ab] + [b:b²]" size={72} /></Write></div>
    </Box>
  );
};

// (a+b)³ — a 3D cube splits into 8 blocks: a³, 3 × a²b, 3 × ab², b³ (CSS 3D)
const Cuboid: React.FC<{ x: number; y: number; z: number; w: number; h: number; d: number; c: string; label?: string; o?: number }> = ({ x, y, z, w, h, d, c, label, o = 1 }) => {
  const face = (tf: string, W: number, H: number, txt?: boolean): React.CSSProperties => ({ position: "absolute", width: W, height: H, transform: tf, background: c + "33", border: `3px solid ${c}`, boxSizing: "border-box",
    display: "grid", placeItems: "center", fontFamily: MATH, fontStyle: "italic", fontSize: Math.min(W, H) > 150 ? 64 : 40, color: c, backfaceVisibility: "visible", textShadow: txt ? chalkShadow : undefined });
  return <div style={{ position: "absolute", transformStyle: "preserve-3d", transform: `translate3d(${x}px, ${y}px, ${z}px)`, opacity: o }}>
    <div style={face(`translateZ(${d / 2}px)`, w, h, true)}>{label}</div>
    <div style={face(`rotateY(180deg) translateZ(${d / 2}px)`, w, h)} />
    <div style={face(`rotateY(90deg) translateZ(${w - d / 2}px)`, d, h)} />
    <div style={face(`rotateY(-90deg) translateZ(${d / 2}px)`, d, h)} />
    <div style={face(`rotateX(90deg) translateZ(${d / 2}px)`, w, d)} />
    <div style={face(`rotateX(-90deg) translateZ(${h - d / 2}px)`, w, d)} />
  </div>;
};
const SCube: React.FC<P> = (p) => {
  const f = useCurrentFrame();
  const A = 240, B = 140, ex = interpolate(f, [v(p, 0.25), v(p, 0.45)], [0, 1], { ...clamp, easing: Easing.inOut(Easing.cubic) }), back = interpolate(f, [v(p, 0.86), v(p, 0.96)], [0, 1], clamp);
  const e = ex * (1 - back) * 70, spin = interpolate(f, [0, LEAD + p.vo], [-30, 30]);
  const blocks: any[] = [];
  for (const [ix, sx] of [[0, A], [1, B]] as const) for (const [iy, sy] of [[0, A], [1, B]] as const) for (const [iz, sz] of [[0, A], [1, B]] as const) {
    const nb = ix + iy + iz, c = [K.yellow, K.pink, K.blue, K.green][nb], label = ["a³", "a²b", "ab²", "b³"][nb];
    blocks.push({ x: (ix ? A : 0) + (ix ? e : -e) - (A + B) / 2, y: (iy ? A : 0) + (iy ? e : -e) - (A + B) / 2, z: (iz ? -A : 0) + (iz ? -e : e), w: sx, h: sy, d: sz, c, label, nb });
  }
  const show = (nb: number) => interpolate(f, [v(p, 0.48 + nb * 0.08), v(p, 0.52 + nb * 0.08)], [0.35, 1], clamp);
  return (
    <Box style={{ flexDirection: "row", alignItems: "center", gap: 40 }}>
      <div style={{ width: 820, height: 700, position: "relative", perspective: 2000, flex: "none" }}>
        <div style={{ position: "absolute", left: "58%", top: "62%", transformStyle: "preserve-3d", transform: `rotateX(-24deg) rotateY(${spin}deg)` }}>
          {blocks.map((b, i) => <Cuboid key={i} {...b} o={ex > 0.5 ? show(b.nb) : 1} />)}
        </div>
      </div>
      <div style={{ flex: 1 }}>
        <Head t={p.s.head || "(a + b)³ — একটা ঘনক, আটটা টুকরো"} />
        {[["a³", K.yellow, "১টা"], ["a²b", K.pink, "৩টা"], ["ab²", K.blue, "৩টা"], ["b³", K.green, "১টা"]].map(([t, c, n], i) => (
          <Fade key={i} at={v(p, 0.48 + i * 0.08)}><div style={{ display: "flex", gap: 20, alignItems: "baseline", margin: "8px 0" }}><span style={{ fontFamily: MATH, fontStyle: "italic", fontSize: 58, color: c as string, width: 120 }}>{t}</span><span style={{ fontFamily: BN, fontSize: 40, color: K.chalk }}>— {n}</span></div></Fade>))}
        <Write at={v(p, 0.8)} dur={30} style={{ marginTop: 30 }}><Mx t="(a + b)³ = [y:a³] + [p:3a²b] + [b:3ab²] + [g:b³]" size={58} /></Write>
      </div>
    </Box>
  );
};

// molecule: ball-and-stick; atoms show their atomic mass, the sum = molar mass (computed here, not by the writer)
const AM: Record<string, number> = { H: 1, C: 12, N: 14, O: 16, Na: 23, Mg: 24, Al: 27, S: 32, Cl: 35.5, K: 39, Ca: 40, Fe: 56, Cu: 63.5, Zn: 65 };
const ACOL: Record<string, string> = { H: "#F4F1E8", C: "#8E9AA0", N: "#7FB2FF", O: "#FF6B5B", Na: "#C9A0FF", Cl: "#8BE07A", S: "#FFE58A", Ca: "#FFB46B", Mg: "#B8F0D0", K: "#E0A0FF", Fe: "#D08860", Cu: "#E89060", Al: "#C0C8D0", Zn: "#A0B0C0" };
type Mol = { a: [string, number, number][]; b: [number, number, number][] };
const MOL: Record<string, Mol> = {
  H2O: { a: [["O", 0, 0], ["H", -95, 70], ["H", 95, 70]], b: [[0, 1, 1], [0, 2, 1]] },
  CO2: { a: [["O", -150, 0], ["C", 0, 0], ["O", 150, 0]], b: [[0, 1, 2], [1, 2, 2]] },
  CH4: { a: [["C", 0, 0], ["H", 0, -125], ["H", -118, 60], ["H", 118, 60], ["H", 0, 125]], b: [[0, 1, 1], [0, 2, 1], [0, 3, 1], [0, 4, 1]] },
  NH3: { a: [["N", 0, -20], ["H", -115, 60], ["H", 115, 60], ["H", 0, 110]], b: [[0, 1, 1], [0, 2, 1], [0, 3, 1]] },
  O2: { a: [["O", -70, 0], ["O", 70, 0]], b: [[0, 1, 2]] }, H2: { a: [["H", -55, 0], ["H", 55, 0]], b: [[0, 1, 1]] }, N2: { a: [["N", -65, 0], ["N", 65, 0]], b: [[0, 1, 3]] },
  Cl2: { a: [["Cl", -75, 0], ["Cl", 75, 0]], b: [[0, 1, 1]] }, HCl: { a: [["H", -80, 0], ["Cl", 70, 0]], b: [[0, 1, 1]] }, CO: { a: [["C", -65, 0], ["O", 65, 0]], b: [[0, 1, 3]] },
  NaCl: { a: [["Na", -90, 0], ["Cl", 90, 0]], b: [] }, NaOH: { a: [["Na", -150, 0], ["O", 0, 0], ["H", 110, 0]], b: [[1, 2, 1]] },
  H2SO4: { a: [["S", 0, 0], ["O", 0, -130], ["O", 0, 130], ["O", -135, 0], ["O", 135, 0], ["H", -235, -50], ["H", 235, 50]], b: [[0, 1, 2], [0, 2, 2], [0, 3, 1], [0, 4, 1], [3, 5, 1], [4, 6, 1]] },
  CaCO3: { a: [["C", 40, 0], ["O", 40, -125], ["O", 160, 60], ["O", -70, 60], ["Ca", -230, 40]], b: [[0, 1, 2], [0, 2, 1], [0, 3, 1]] },
  C2H5OH: { a: [["C", -90, 0], ["C", 40, 0], ["O", 160, -40], ["H", 250, 0], ["H", -90, -120], ["H", -90, 120], ["H", -205, 0], ["H", 40, -120], ["H", 40, 120]], b: [[0, 1, 1], [1, 2, 1], [2, 3, 1], [0, 4, 1], [0, 5, 1], [0, 6, 1], [1, 7, 1], [1, 8, 1]] },
  C6H12O6: { a: [["C", 0, 0]], b: [] },
};
const SUB = "₀₁₂₃₄₅₆₇₈₉";
const subF = (f: string) => f.replace(/(\d+)/g, (d) => d.split("").map((x) => SUB[+x]).join(""));
const SMolecule: React.FC<P> = (p) => {
  const f = useCurrentFrame(); const { fps } = useVideoConfig();
  const fm = String(p.s.f || "H2O"), m = MOL[fm] || MOL.H2O, spin = interpolate(f, [0, LEAD + p.vo], [-8, 8]);
  const counts: Record<string, number> = {}; m.a.forEach(([e]) => (counts[e] = (counts[e] || 0) + 1));
  const sum = Object.entries(counts).reduce((n, [e, c]) => n + AM[e] * c, 0);
  const R = (e: string) => (e === "H" ? 38 : e === "Na" || e === "Ca" || e === "Cl" || e === "S" ? 62 : 52);
  const showMass = p.s.sum !== false, mAt = v(p, 0.35), sAt = v(p, 0.6);
  const terms = Object.entries(counts).map(([e, c]) => (c > 1 ? `${c} × ${AM[e]}` : `${AM[e]}`));
  return (
    <Box style={{ flexDirection: "row", alignItems: "center", gap: 40 }}>
      <svg viewBox={(() => { const xs = m.a.map((q) => q[1]), ys = m.a.map((q) => q[2]); const x0 = Math.min(...xs) - 110, x1 = Math.max(...xs) + 110, y0 = Math.min(...ys) - 140, y1 = Math.max(...ys) + 100; const w = Math.max(420, x1 - x0), h = Math.max(330, y1 - y0); return `${(x0 + x1) / 2 - w / 2} ${(y0 + y1) / 2 - h / 2} ${w} ${h}`; })()} style={{ width: 820, height: 630, flex: "none", overflow: "visible" }}>
        <defs>{Object.entries(ACOL).map(([e, c]) => <radialGradient key={e} id={"at" + e} cx="35%" cy="30%"><stop offset="0" stopColor="#fff" stopOpacity={0.9} /><stop offset=".35" stopColor={c} /><stop offset="1" stopColor={c} stopOpacity={0.55} /></radialGradient>)}</defs>
        <g transform={`rotate(${spin})`}>
          {m.b.map(([i, j, n], k) => { const [, x1, y1] = m.a[i], [, x2, y2] = m.a[j], d = Math.hypot(x2 - x1, y2 - y1), nx = -(y2 - y1) / d, ny = (x2 - x1) / d, o = Math.min(1, pop(f, fps, 8 + k * 3));
            return <g key={k} opacity={o}>{Array.from({ length: n }, (_, q) => { const off = (q - (n - 1) / 2) * 16; return <line key={q} x1={x1 + nx * off} y1={y1 + ny * off} x2={x2 + nx * off} y2={y2 + ny * off} stroke={K.chalk} strokeWidth={9} strokeLinecap="round" opacity={0.8} />; })}</g>; })}
          {m.a.map(([e, x, y], i) => { const s = pop(f, fps, 4 + i * 4); return <g key={i} transform={`translate(${x} ${y}) scale(${Math.min(1.05, s)})`}>
            <circle r={R(e)} fill={`url(#at${e})`} stroke="rgba(0,0,0,.35)" strokeWidth={2} />
            <text y={R(e) > 40 ? 14 : 11} textAnchor="middle" fontFamily={MATH} fontWeight={700} fontSize={R(e) > 40 ? 40 : 30} fill="#14261C">{e}</text>
            {showMass && <g opacity={interpolate(f, [mAt + i * 6, mAt + i * 6 + 8], [0, 1], clamp)} transform={`rotate(${-spin})`}><rect x={-30} y={-R(e) - 54} width={60} height={40} rx={10} fill={K.yellow} /><text y={-R(e) - 24} textAnchor="middle" fontFamily={MATH} fontWeight={700} fontSize={28} fill={K.board}>{AM[e]}</text></g>}
          </g>; })}
        </g>
      </svg>
      <div style={{ flex: 1 }}>
        <Head t={p.s.head || `${subF(fm)} অণু`} />
        {Object.entries(counts).map(([e, c], i) => <Fade key={e} at={v(p, 0.18 + i * 0.05)}><div style={{ fontFamily: BN, fontSize: 40, color: K.chalk, margin: "6px 0" }}><span style={{ color: ACOL[e], fontFamily: MATH, fontWeight: 700 }}>{e}</span> পরমাণু — {bn(c)}টি{showMass ? <span style={{ color: K.dim }}> · ভর {bn(AM[e])}</span> : null}</div></Fade>)}
        {showMass && <Write at={sAt} dur={30} style={{ marginTop: 34 }}><Mx t={`${terms.join(" + ")} = [y:${sum}]`} size={58} /></Write>}
        {showMass && <Fade at={sAt + 30} style={{ marginTop: 18 }}><div style={{ fontFamily: BN, fontSize: 36, color: K.green }}>{p.s.note || `আণবিক ভর ${bn(sum)} · মোলার ভর ${bn(sum)} g/mol`}</div></Fade>}
      </div>
    </Box>
  );
};

// molemap: ভর ⇄ মোল ⇄ কণা, মোল ⇄ আয়তন — a glowing value travels along `path`
const NODES: Record<string, { x: number; y: number; t: string; u: string }> = {
  mass: { x: 230, y: 230, t: "ভর", u: "গ্রাম (g)" }, mole: { x: 800, y: 230, t: "মোল", u: "mol" },
  particles: { x: 1370, y: 230, t: "কণার সংখ্যা", u: "টি" }, volume: { x: 800, y: 600, t: "গ্যাসের আয়তন", u: "লিটার (STP)" },
};
const EDGE: Record<string, string> = { "mass>mole": "÷ M", "mole>mass": "× M", "mole>particles": "× 6.023×10²³", "particles>mole": "÷ 6.023×10²³", "mole>volume": "× 22.4 L", "volume>mole": "÷ 22.4 L" };
const SMoleMap: React.FC<P> = (p) => {
  const f = useCurrentFrame(); const { fps } = useVideoConfig();
  const path0: string[] = p.s.path || ["mass", "mole", "particles"], vals: string[] = p.s.vals || [];
  // any step that is not one of the 4 nodes → draw a generic left-to-right chain of boxes (same travelling value)
  const generic = path0.some((x) => !NODES[x]);
  const N: typeof NODES = generic ? Object.fromEntries(path0.map((t, i) => [`g${i}`, { x: 260 + (1080 * i) / Math.max(1, path0.length - 1), y: 300, t, u: "" }])) : NODES;
  const path = generic ? path0.map((_, i) => `g${i}`) : path0;
  const segs = path.length - 1, a0 = 0.18, a1 = 0.82;
  const prog = interpolate(f, [v(p, a0), v(p, a1)], [0, segs], clamp), si = Math.min(segs - 1, Math.floor(prog)), st = prog - si;
  const A = N[path[si]], B = N[path[si + 1]] || A;
  const tx = lerp(A.x, B.x, Easing.inOut(Easing.quad)(Math.min(1, st))), ty = lerp(A.y, B.y, Easing.inOut(Easing.quad)(Math.min(1, st)));
  const reached = (i: number) => prog >= i - 0.02;
  return (
    <Box>
      {p.s.head && <Head t={p.s.head} />}
      <svg viewBox="0 0 1600 720" style={{ position: "absolute", left: 0, top: p.s.head ? 60 : 0, width: "100%", height: 720 * 1640 / 1600, overflow: "visible" }}>
        {(generic ? path.slice(1).map((x, i) => [path[i], x]) : [["mass", "mole"], ["mole", "particles"], ["mole", "volume"]]).map(([a, b], i) => { const A1 = N[a], B1 = N[b], on = path.some((x, k) => k < segs && ((x === a && path[k + 1] === b) || (x === b && path[k + 1] === a)));
          const fw = generic ? (p.s.ops || [])[path.indexOf(a)] || "" : EDGE[`${a}>${b}`], bw = generic ? "" : EDGE[`${b}>${a}`], hor = A1.y === B1.y, mx = (A1.x + B1.x) / 2, my = (A1.y + B1.y) / 2;
          return <g key={i} opacity={on ? 1 : 0.45}>
            <line x1={A1.x + (hor ? 150 : 0)} y1={A1.y + (hor ? -18 : 80)} x2={B1.x - (hor ? 150 : 0)} y2={B1.y + (hor ? -18 : -80)} stroke={K.chalk} strokeWidth={4} markerEnd="url(#ah)" />
            <line x1={B1.x - (hor ? 150 : 0)} y1={B1.y + (hor ? 22 : -80)} x2={A1.x + (hor ? 150 : 0)} y2={A1.y + (hor ? 22 : 80)} stroke={K.chalk} strokeWidth={4} opacity={0.55} markerEnd="url(#ah)" transform={hor ? undefined : "translate(40 0)"} />
            <text x={hor ? mx : mx - 30} y={hor ? my - 40 : my} textAnchor={hor ? "middle" : "end"} fontFamily={MATH} fontSize={34} fontWeight={700} fill={K.yellow}>{fw}</text>
            <text x={hor ? mx : mx + 70} y={hor ? my + 66 : my} textAnchor={hor ? "middle" : "start"} fontFamily={MATH} fontSize={30} fill={K.dim}>{bw}</text></g>; })}
        <defs><marker id="ah" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto"><path d="M0 0 L10 5 L0 10 z" fill={K.chalk} /></marker></defs>
        {Object.entries(N).map(([k, n]) => { const idx = path.indexOf(k), lit = idx >= 0 && reached(idx);
          return <g key={k} transform={`translate(${n.x} ${n.y})`} opacity={Math.min(1, pop(f, fps, 6))}>
            <rect x={-145} y={-80} width={290} height={160} rx={26} fill={lit ? "rgba(255,229,138,.14)" : "rgba(10,20,14,.35)"} stroke={lit ? K.yellow : K.chalk} strokeWidth={lit ? 5 : 3} />
            <text y={-24} textAnchor="middle" fontFamily={BN} fontSize={40} fontWeight={600} fill={K.chalk}>{n.t}</text>
            <text y={18} textAnchor="middle" fontFamily={BN} fontSize={26} fill={K.dim}>{n.u}</text>
            {idx >= 0 && vals[idx] && <text y={64} textAnchor="middle" fontFamily={MATH} fontSize={36} fontWeight={700} fill={K.yellow} opacity={interpolate(prog, [idx - 0.05, idx + 0.05], [0, 1], clamp)}>{vals[idx]}</text>}
          </g>; })}
        {prog > 0 && prog < segs && <g transform={`translate(${tx} ${ty - 120})`}><circle r={26} fill={K.yellow} opacity={0.25} /><circle r={13} fill={K.yellow} /></g>}
      </svg>
      {p.s.note && <Fade at={v(p, 0.86)} style={{ position: "absolute", right: 0, top: 4 }}><span style={{ fontFamily: HAND, fontSize: 42, color: K.green }}>{p.s.note}</span></Fade>}
    </Box>
  );
};

// particles: from "a dozen" to "a mole" — a dot grid zooms out power by power
const SParticles: React.FC<P> = (p) => {
  const f = useCurrentFrame();
  const z = interpolate(f, [v(p, 0.3), v(p, 0.82)], [0, 1], { ...clamp, easing: Easing.in(Easing.quad) });
  const pow = Math.round(lerp(1, 23, z)), scale = Math.pow(0.12, z * 3.2);
  const levels = p.s.levels || [{ n: "১২", name: "এক ডজন", unit: "টি ডিম" }, { n: "6.023 × 10²³", name: "এক মোল", unit: "টি কণা" }];
  const cells = 9;
  return (
    <Box style={{ flexDirection: "row", gap: 60, alignItems: "center" }}>
      <div style={{ width: 720, height: 620, position: "relative", overflow: "hidden", border: `3px solid ${K.faint}`, borderRadius: 24, flex: "none" }}>
        <div style={{ position: "absolute", left: "50%", top: "50%", transform: `translate(-50%,-50%) scale(${scale})` }}>
          {Array.from({ length: 4 }, (_, L) => { const s = Math.pow(1 / 0.12, L) * 620; return <div key={L} style={{ position: "absolute", left: -s / 2, top: -s / 2, width: s, height: s, display: "grid", gridTemplateColumns: `repeat(${cells}, 1fr)`, opacity: L === 0 ? 1 : interpolate(z, [L * 0.25 - 0.15, L * 0.25], [0, 1], clamp) }}>
            {Array.from({ length: cells * cells }, (_, i) => <div key={i} style={{ display: "grid", placeItems: "center" }}><div style={{ width: s / cells * 0.42, height: s / cells * 0.42, borderRadius: "50%", background: L === 0 ? K.yellow : K.chalk, opacity: L === 0 ? 0.95 : 0.5 }} /></div>)}</div>; })}
        </div>
      </div>
      <div style={{ flex: 1 }}>
        <Head t={p.s.head || "এক মোল কতগুলো?"} />
        {levels.map((l: any, i: number) => <Fade key={i} at={v(p, i ? 0.62 : 0.08)}><div style={{ margin: "14px 0" }}><div style={{ fontFamily: HAND, fontSize: 40, color: K.yellow }}>{l.name}</div><div><Mx t={l.n} size={i ? 66 : 76} /> <span style={{ fontFamily: BN, fontSize: 38, color: K.chalk }}>{l.unit}</span></div></div></Fade>)}
        <div style={{ fontFamily: MATH, fontSize: 44, color: K.dim, marginTop: 20, opacity: z > 0.02 && z < 0.99 ? 1 : 0 }}>≈ 10<sup>{pow}</sup></div>
        {p.s.note && <Fade at={v(p, 0.85)}><div style={{ fontFamily: BN, fontSize: 36, color: K.green, marginTop: 20, lineHeight: 1.45 }}>{p.s.note}</div></Fade>}
      </div>
    </Box>
  );
};

// graph: points drop in, then the line is drawn
const SGraph: React.FC<P> = (p) => {
  const f = useCurrentFrame(); const { fps } = useVideoConfig();
  const pts: [number, number][] = p.s.points || [], X = p.s.x || { label: "x", max: 10 }, Y = p.s.y || { label: "y", max: 10 };
  const W = 1020, H = 620, sx = (x: number) => 90 + (x / X.max) * (W - 130), sy = (y: number) => H - 70 - (y / Y.max) * (H - 120);
  const line = interpolate(f, [v(p, 0.55), v(p, 0.75)], [0, 1], clamp);
  return (
    <Box style={{ flexDirection: "row", gap: 50, alignItems: "center" }}>
      <svg viewBox={`0 0 ${W} ${H}`} style={{ width: W, height: H, flex: "none", overflow: "visible" }}>
        <line x1={90} y1={H - 70} x2={W - 20} y2={H - 70} {...S} /><line x1={90} y1={H - 70} x2={90} y2={20} {...S} />
        <text x={W - 20} y={H - 20} textAnchor="end" fontFamily={BN} fontSize={32} fill={K.chalk}>{X.label}</text>
        <text x={20} y={30} fontFamily={BN} fontSize={32} fill={K.chalk}>{Y.label}</text>
        {pts.map(([x, y], i) => <g key={i} transform={`translate(${sx(x)} ${sy(y)}) scale(${Math.min(1, pop(f, fps, v(p, 0.12 + i * 0.08)))})`}><circle r={13} fill={K.yellow} /><text y={-24} textAnchor="middle" fontFamily={MATH} fontSize={26} fill={K.chalk}>({x}, {y})</text></g>)}
        {pts.length > 1 && p.s.line !== false && <line x1={sx(pts[0][0])} y1={sy(pts[0][1])} x2={lerp(sx(pts[0][0]), sx(pts[pts.length - 1][0]), line)} y2={lerp(sy(pts[0][1]), sy(pts[pts.length - 1][1]), line)} stroke={K.pink} strokeWidth={6} strokeLinecap="round" />}
      </svg>
      <div style={{ flex: 1 }}><Head t={p.s.head} />{p.s.note && <Fade at={v(p, 0.75)}><div style={{ fontFamily: BN, fontSize: 40, color: K.chalk, lineHeight: 1.5 }}><Txt t={p.s.note} size={40} /></div></Fade>}</div>
    </Box>
  );
};

const SCompare: React.FC<P> = (p) => {
  const side = (c: any, i: number) => { const tone = c.tone || (i ? "good" : "bad"), col = tone === "good" ? K.green : tone === "bad" ? K.red : K.blue;
    return <div style={{ flex: 1, border: `3px solid ${col}`, borderRadius: 24, padding: "26px 32px", background: "rgba(10,20,14,.25)" }}>
      <Fade at={v(p, i ? 0.45 : 0.06)}><div style={{ fontFamily: HAND, fontSize: 46, color: col, marginBottom: 14 }}>{tone === "good" ? "✓ " : tone === "bad" ? "✗ " : ""}{c.title}</div></Fade>
      {(c.items || []).map((x: string, k: number) => <Write key={k} at={v(p, (i ? 0.5 : 0.12) + k * 0.08)} dur={18} style={{ margin: "10px 0" }}><Txt t={x} size={40} /></Write>)}</div>; };
  return <Box>{p.s.head && <Head t={p.s.head} />}<div style={{ display: "flex", gap: 40, flex: 1 }}>{side(p.s.left || {}, 0)}{side(p.s.right || {}, 1)}</div></Box>;
};

const SMemory: React.FC<P> = (p) => {
  const f = useCurrentFrame(); const { fps } = useVideoConfig();
  return (
    <Box style={{ alignItems: "center", justifyContent: "center", textAlign: "center" }}>
      <Head t={p.s.head || "মনে রাখার কৌশল"} />
      <div style={{ transform: `rotate(-1.5deg) scale(${Math.min(1, pop(f, fps, 14))})`, background: "#FBF3C8", color: "#2B2B2B", borderRadius: 8, padding: "40px 70px", boxShadow: "0 20px 50px rgba(0,0,0,.45)", maxWidth: 1300 }}>
        <div style={{ fontFamily: SERIF, fontSize: 74, lineHeight: 1.3 }}>{p.s.big}</div>
        {(p.s.lines || []).map((x: string, i: number) => <div key={i} style={{ fontFamily: BN, fontSize: 38, marginTop: 16, opacity: interpolate(f, [v(p, 0.3 + i * 0.15), v(p, 0.3 + i * 0.15) + 10], [0, 1], clamp) }}>{plain(x)}</div>)}
      </div>
    </Box>
  );
};

const SSteps: React.FC<P> = (p) => {
  const f = useCurrentFrame(); const { fps } = useVideoConfig();
  const L: { t: string; why?: string }[] = p.s.lines || [];
  const n = L.length, start = p.s.given ? 0.16 : 0.06;
  return (
    <Box>
      <Head t={p.s.head} />
      {p.s.given && <Write at={v(p, 0.02)} dur={22} style={{ fontFamily: BN, fontSize: 40, color: K.dim, marginBottom: 18 }}>{p.s.given}</Write>}
      <div style={{ display: "grid", gap: 6 }}>
        {L.map((x, i) => {
          const at = v(p, start + ((0.92 - start) * i) / n), last = i === n - 1;
          return (
            <div key={i} style={{ display: "flex", flexWrap: "wrap", alignItems: "center", columnGap: 40, rowGap: 2 }}>
              <Write at={at} dur={20}><div style={{ display: "inline-block", padding: last ? "4px 22px" : 0, border: last ? `3px solid ${K.yellow}` : 0, borderRadius: 12, transform: last ? `scale(${0.9 + 0.1 * Math.min(1, pop(f, fps, at + 10))})` : undefined }}>
                <Mx t={x.t} size={x.t.length > 30 ? 56 : 66} at={at} step={6} /></div></Write>
              {x.why && <Fade at={at + 14}><div style={{ fontFamily: HAND, fontSize: 34, color: K.green }}>← {x.why}</div></Fade>}
            </div>);
        })}
      </div>
    </Box>
  );
};

const SMistake: React.FC<P> = (p) => {
  const f = useCurrentFrame(); const { fps } = useVideoConfig();
  const cross = interpolate(f, [v(p, 0.3), v(p, 0.4)], [0, 1], clamp);
  return (
    <Box style={{ alignItems: "center", textAlign: "center" }}>
      <Head t={p.s.head || "সাবধান! সবচেয়ে কমন ভুল"} />
      <div style={{ position: "relative", marginTop: 20 }}>
        <Write at={v(p, 0.05)} dur={22}><Txt t={p.s.wrong} size={80} /></Write>
        <svg style={{ position: "absolute", inset: "-20px -40px", width: "calc(100% + 80px)", height: "calc(100% + 40px)", overflow: "visible" }} viewBox="0 0 100 100" preserveAspectRatio="none">
          <line x1="2" y1="85" x2={2 + 96 * cross} y2={85 - 70 * cross} stroke={K.red} vectorEffect="non-scaling-stroke" style={{ strokeWidth: 10 }} />
        </svg>
        <div style={{ position: "absolute", right: -110, top: -10, fontFamily: MATH, fontSize: 90, color: K.red, transform: `scale(${pop(f, fps, v(p, 0.38))})` }}>✗</div>
      </div>
      <div style={{ position: "relative", marginTop: 60 }}>
        <Write at={v(p, 0.5)} dur={24}><Txt t={p.s.right} size={80} /></Write>
        <div style={{ position: "absolute", right: -110, top: -10, fontFamily: MATH, fontSize: 90, color: K.green, transform: `scale(${pop(f, fps, v(p, 0.62))})` }}>✓</div>
      </div>
      {p.s.why && <Fade at={v(p, 0.7)} style={{ marginTop: 50 }}><div style={{ fontFamily: BN, fontSize: 38, color: K.dim, maxWidth: 1300, lineHeight: 1.5 }}>{plain(p.s.why)}</div></Fade>}
    </Box>
  );
};

const SQuiz: React.FC<P & { answer?: boolean }> = (p) => {
  const f = useCurrentFrame(); const { fps } = useVideoConfig();
  const o: string[] = p.s.o || [], ans = p.answer, a = p.s.a;
  const total = p.vo + (p.s.hold || 0), left = Math.max(0, Math.ceil((LEAD + total - f) / fps));
  return (
    <Box>
      <div style={{ display: "flex", alignItems: "baseline", gap: 24 }}>
        <Head t={ans ? "উত্তর" : "এবার তোমার পালা!"} />
        {!ans && p.s.hold ? <div style={{ marginLeft: "auto", fontFamily: HAND, fontSize: 64, color: K.yellow }}>{bn(left)}</div> : null}
      </div>
      <Write at={6} dur={22} style={{ marginBottom: 34 }}><Txt t={p.s.q} size={50} /></Write>
      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 22 }}>
        {o.map((x, i) => {
          const ok = ans && i === a, dim = ans && i !== a;
          return (
            <Fade key={i} at={14 + i * 6}>
              <div style={{ display: "flex", alignItems: "center", gap: 22, padding: "20px 26px", borderRadius: 18, border: `3px solid ${ok ? K.green : K.faint}`, background: ok ? "rgba(168,230,161,.12)" : "transparent", opacity: dim ? 0.4 : 1, transform: ok ? `scale(${0.95 + 0.05 * Math.min(1, pop(f, fps, 10))})` : undefined }}>
                <span style={{ width: 58, height: 58, borderRadius: "50%", border: `3px solid ${ok ? K.green : K.chalk}`, background: ok ? K.green : "transparent", color: ok ? K.board : K.chalk, display: "grid", placeItems: "center", fontFamily: BN, fontSize: 32, fontWeight: 700, flex: "none" }}>{"কখগঘ"[i]}</span>
                <Txt t={x} size={46} />
              </div>
            </Fade>);
        })}
      </div>
      {ans && p.s.ex && <Fade at={v(p, 0.35)} style={{ marginTop: 34 }}><div style={{ fontFamily: BN, fontSize: 38, color: K.dim, lineHeight: 1.5 }}><span style={{ fontFamily: HAND, color: K.yellow }}>কারণ: </span>{plain(p.s.ex)}</div></Fade>}
    </Box>
  );
};

const SRecap: React.FC<P> = (p) => {
  const it: string[] = p.s.items || [];
  return (
    <Box>
      <Head t={p.s.head || "আজ যা শিখলাম"} />
      {it.map((x, i) => (
        <Write key={i} at={v(p, 0.06 + (0.8 * i) / it.length)} dur={22} style={{ display: "flex", gap: 22, alignItems: "center", margin: "14px 0" }}>
          <span style={{ fontFamily: MATH, fontSize: 52, color: K.green }}>✓</span><Txt t={x} size={50} />
        </Write>
      ))}
    </Box>
  );
};

const SOutro: React.FC<P> = (p) => (
  <Box style={{ alignItems: "center", justifyContent: "center", textAlign: "center" }}>
    <Write at={4} dur={22} style={{ fontFamily: HAND, fontSize: 64, color: K.yellow }}>{p.s.head || "পরের পাঠে দেখা হবে!"}</Write>
    {p.spec.next && <Fade at={20}><div style={{ fontFamily: SERIF, fontSize: 60, color: K.chalk, margin: "26px 0 40px" }}>পরের পাঠ: {p.spec.next}</div></Fade>}
    <Fade at={34}><div style={{ fontFamily: BN, fontSize: 40, color: K.dim }}>অনুশীলন আর এআই শিক্ষক — <span style={{ color: K.chalk, fontWeight: 700 }}>aiuniversitybd.com/academy</span></div></Fade>
  </Box>
);

/* ================= v3 visuals (2026-12-07): trig triangle, vernier caliper, screw gauge, motion graph ================= */
const fx = (n: number, d = 2) => String(parseFloat((Math.abs(n) < 1e-9 ? 0 : n).toFixed(d)));
const Glow: React.FC<{ c: string; children: React.ReactNode }> = ({ c, children }) => <g style={{ filter: `drop-shadow(0 0 10px ${c})` }}>{children}</g>;

// trigonometry: a right triangle whose angle θ sweeps; sin/cos/tan are computed live by the engine (never typed by the writer)
const STriangle: React.FC<P> = (p) => {
  const f = useCurrentFrame(); const { fps } = useVideoConfig();
  const sd = p.s.sides as { opp: number; adj: number } | undefined;
  const fixed = sd ? (Math.atan2(sd.opp, sd.adj) * 180) / Math.PI : (p.s.angle ?? 30);
  const sw: [number, number] = sd ? [fixed, fixed] : (p.s.sweep || [fixed, fixed]);
  const th = interpolate(f, [v(p, 0.3), v(p, 0.78)], sw, { ...clamp, easing: Easing.inOut(Easing.cubic) });
  const r = (th * Math.PI) / 180, Hy = 600, ox = 40, oy = 650;
  const ax = ox + Hy * Math.cos(r), ay = oy - Hy * Math.sin(r);
  const draw = interpolate(f, [v(p, 0.02), v(p, 0.18)], [0, 1], { ...clamp, easing: ease });
  const nm = { opp: "লম্ব", adj: "ভূমি", hyp: "অতিভুজ", ...(p.s.names || {}) };
  const hyp = sd ? Math.hypot(sd.opp, sd.adj) : 0;
  const lab = (k: "opp" | "adj" | "hyp") => sd ? fx(k === "opp" ? sd.opp : k === "adj" ? sd.adj : hyp) : nm[k];
  const show: string[] = p.s.show || ["sin", "cos", "tan"];
  const val: Record<string, number> = { sin: Math.sin(r), cos: Math.cos(r), tan: Math.tan(r), cosec: 1 / Math.sin(r), sec: 1 / Math.cos(r), cot: 1 / Math.tan(r) };
  const ratio: Record<string, [string, string]> = { sin: ["opp", "hyp"], cos: ["adj", "hyp"], tan: ["opp", "adj"], cosec: ["hyp", "opp"], sec: ["hyp", "adj"], cot: ["adj", "opp"] };
  const C = { opp: K.pink, adj: K.blue, hyp: K.yellow } as Record<string, string>;
  const seg = (x1: number, y1: number, x2: number, y2: number, c: string, d: number) => { const L = Math.hypot(x2 - x1, y2 - y1); const t = interpolate(f, [v(p, d), v(p, d + 0.1)], [0, 1], clamp);
    return <line x1={x1} y1={y1} x2={x2} y2={y2} stroke={c} strokeWidth={9} strokeLinecap="round" strokeDasharray={L} strokeDashoffset={L * (1 - t)} />; };
  return (
    <Box style={{ flexDirection: "row", alignItems: "center", gap: 40 }}>
      <svg width={780} height={720} viewBox="0 0 780 720" style={{ flex: "none", overflow: "visible" }}>
        {p.s.unit && <path d={`M ${ox + Hy} ${oy} A ${Hy} ${Hy} 0 0 0 ${ox} ${oy - Hy}`} fill="none" stroke={K.faint} strokeWidth={3} strokeDasharray="10 12" opacity={draw} />}
        <line x1={ox - 20} y1={oy} x2={ox + Hy + 60} y2={oy} stroke={K.faint} strokeWidth={3} opacity={draw} />
        {seg(ox, oy, ax, oy, C.adj, 0.04)}{seg(ax, oy, ax, ay, C.opp, 0.1)}{seg(ox, oy, ax, ay, C.hyp, 0.16)}
        <path d={`M ${ax - 34} ${oy} L ${ax - 34} ${oy - 34} L ${ax} ${oy - 34}`} fill="none" stroke={K.chalk} strokeWidth={3} opacity={draw} />
        <path d={`M ${ox + 90} ${oy} A 90 90 0 0 0 ${ox + 90 * Math.cos(r)} ${oy - 90 * Math.sin(r)}`} fill="none" stroke={K.green} strokeWidth={5} opacity={draw} />
        <text x={ox + 118 * Math.cos(r / 2)} y={oy - 118 * Math.sin(r / 2) + 14} fontFamily={MATH} fontStyle="italic" fontSize={44} fill={K.green} opacity={draw}>θ</text>
        <Glow c={K.yellow}><circle cx={ax} cy={ay} r={12} fill={K.yellow} opacity={draw} /></Glow>
        <text x={(ox + ax) / 2} y={oy + 54} textAnchor="middle" fontFamily={sd ? MATH : BN} fontSize={40} fill={C.adj} opacity={draw}>{lab("adj")}</text>
        <text x={ax + 22} y={(oy + ay) / 2 + 12} fontFamily={sd ? MATH : BN} fontSize={40} fill={C.opp} opacity={draw}>{lab("opp")}</text>
        <text x={(ox + ax) / 2 - 40 * Math.sin(r) - 20} y={(oy + ay) / 2 - 40 * Math.cos(r)} textAnchor="end" fontFamily={sd ? MATH : BN} fontSize={40} fill={C.hyp} opacity={draw}>{lab("hyp")}</text>
      </svg>
      <div style={{ flex: 1 }}>
        <Head t={p.s.head} />
        <Fade at={v(p, 0.2)}><div style={{ fontFamily: MATH, fontSize: 64, color: K.green, marginBottom: 16 }}>θ = {Math.round(th)}°</div></Fade>
        {show.map((k, i) => { const [a, b] = ratio[k]; const at = v(p, 0.22 + i * 0.07); const big = Math.abs(val[k]) > 1e6;
          return <Fade key={k} at={at}><div style={{ display: "flex", alignItems: "baseline", gap: 18, fontFamily: MATH, fontSize: 50, color: K.chalk, margin: "8px 0", transform: `scale(${0.92 + 0.08 * Math.min(1, pop(f, fps, at))})`, transformOrigin: "left" }}>
            <span style={{ width: 150 }}>{k} θ</span><span>=</span>
            <span style={{ color: C[a], fontFamily: sd ? MATH : BN, fontSize: 40 }}>{lab(a as any)}</span><span style={{ color: K.dim }}>/</span><span style={{ color: C[b], fontFamily: sd ? MATH : BN, fontSize: 40 }}>{lab(b as any)}</span>
            <span>=</span><span style={{ color: K.yellow, fontWeight: 700, minWidth: 130 }}>{big ? "∞" : fx(val[k], 3)}</span></div></Fade>; })}
        {p.s.note && <Fade at={v(p, 0.82)}><div style={{ marginTop: 22 }}><Txt t={p.s.note} size={38} /></div></Fade>}
      </div>
    </Box>
  );
};

// vernier caliper: jaw slides onto the object, the matching vernier line glows, the reading is built from MSR + VSD × VC
const SCaliper: React.FC<P> = (p) => {
  const f = useCurrentFrame(); const { fps } = useVideoConfig();
  const R = Number(p.s.reading ?? 2.37), vcMm = 0.1;              // cm, vernier constant 0.01 cm (10 VSD = 9 MSD)
  const total = Math.round(R * 100) / 10, msr = Math.floor(total + 1e-9), vsd = Math.round((total - msr) / vcMm);
  const PX = 26, w0 = Math.max(0, msr - 22), X = (mm: number) => 60 + (mm - w0) * PX;
  const jawMm = interpolate(f, [v(p, 0.12), v(p, 0.32)], [total + 14, total], { ...clamp, easing: ease });
  const zoom = interpolate(f, [v(p, 0.42), v(p, 0.52), v(p, 0.74), v(p, 0.82)], [1, 2.1, 2.1, 1], { ...clamp, easing: Easing.inOut(Easing.cubic) });
  const cx = X(msr + vsd), glow = interpolate(f, [v(p, 0.5), v(p, 0.56)], [0, 1], clamp);
  const ticks = []; for (let mm = w0; mm <= w0 + 58; mm++) ticks.push(mm);
  return (
    <Box>
      <Head t={p.s.head || "স্লাইড ক্যালিপার্সে পাঠ নেওয়া"} />
      <div style={{ height: 430, overflow: "hidden", position: "relative", borderRadius: 18, background: "rgba(0,0,0,.14)" }}>
        <svg width={1640} height={430} viewBox="0 0 1640 430" style={{ transform: `scale(${zoom})`, transformOrigin: `${cx}px 170px` }}>
          <rect x={0} y={70} width={1640} height={110} fill="rgba(244,241,232,.08)" stroke={K.chalk} strokeWidth={3} />
          {ticks.map((mm) => <g key={mm}><line x1={X(mm)} y1={180} x2={X(mm)} y2={mm % 10 === 0 ? 120 : mm % 5 === 0 ? 140 : 152} stroke={glow && mm === msr + vsd ? K.yellow : K.chalk} strokeWidth={glow && mm === msr + vsd ? 5 : 2.5} />
            {mm % 10 === 0 && <text x={X(mm)} y={108} textAnchor="middle" fontFamily={MATH} fontSize={30} fill={K.chalk}>{mm / 10}</text>}</g>)}
          {w0 === 0 && <rect x={X(0) - 70} y={180} width={70} height={190} fill="rgba(244,241,232,.10)" stroke={K.chalk} strokeWidth={3} />}
          <rect x={X(0) + 2} y={190} width={(total) * PX - 4} height={130} rx={10} fill={K.blue} fillOpacity={0.35} stroke={K.blue} strokeWidth={3} opacity={interpolate(f, [v(p, 0.05), v(p, 0.12)], [0, 1], clamp)} />
          <text x={X(total / 2)} y={268} textAnchor="middle" fontFamily={BN} fontSize={34} fill={K.chalk}>{p.s.object || "বস্তু"}</text>
          <g transform={`translate(${X(jawMm)} 0)`}>
            <rect x={0} y={180} width={260} height={70} fill="rgba(255,229,138,.12)" stroke={K.yellow} strokeWidth={3} />
            <rect x={0} y={250} width={64} height={120} fill="rgba(255,229,138,.12)" stroke={K.yellow} strokeWidth={3} />
            {Array.from({ length: 11 }, (_, k) => <g key={k}><line x1={k * 0.9 * PX} y1={180} x2={k * 0.9 * PX} y2={k % 5 === 0 ? 226 : 212} stroke={glow && k === vsd ? K.yellow : K.chalk} strokeWidth={glow && k === vsd ? 5 : 2.5} />
              {k % 5 === 0 && <text x={k * 0.9 * PX} y={248} textAnchor="middle" fontFamily={MATH} fontSize={22} fill={K.yellow}>{k}</text>}</g>)}
          </g>
          {glow > 0 && <Glow c={K.yellow}><circle cx={cx} cy={180} r={16 * glow} fill="none" stroke={K.yellow} strokeWidth={4} /></Glow>}
        </svg>
      </div>
      <div style={{ display: "flex", gap: 34, marginTop: 26, alignItems: "baseline", flexWrap: "wrap" }}>
        <Write at={v(p, 0.6)} dur={20}><Mx t={`পাঠ = [b:${fx(msr / 10, 1)}] + [y:${vsd}] × [g:0.01]`} size={56} /></Write>
        <Write at={v(p, 0.78)} dur={18}><div style={{ border: `3px solid ${K.yellow}`, borderRadius: 12, padding: "2px 20px", transform: `scale(${0.9 + 0.1 * Math.min(1, pop(f, fps, v(p, 0.8)))})` }}><Mx t={`= ${fx(R, 2)} cm`} size={60} /></div></Write>
      </div>
      <Fade at={v(p, 0.64)}><div style={{ fontFamily: BN, fontSize: 32, color: K.dim, marginTop: 10 }}>প্রধান স্কেল পাঠ {bn(fx(msr / 10, 1))} cm · ভার্নিয়ারের {bn(vsd)} নম্বর দাগ মিলেছে · ভার্নিয়ার ধ্রুবক ০.০১ cm</div></Fade>
    </Box>
  );
};

// screw gauge: thimble turns, linear scale + circular scale → LSR + CSR × LC
const SScrew: React.FC<P> = (p) => {
  const f = useCurrentFrame(); const { fps } = useVideoConfig();
  const pitch = Number(p.s.pitch ?? 1), N = Number(p.s.divisions ?? 100), lc = pitch / N;
  const R = Number(p.s.reading ?? 5.37), lsr = Math.floor(R / pitch + 1e-9) * pitch, csr = Math.round((R - lsr) / lc);
  const cur = interpolate(f, [v(p, 0.1), v(p, 0.42)], [R + 3 * pitch + 0.37, R], { ...clamp, easing: ease });
  const PX = 70, X = (mm: number) => 120 + mm * PX * Math.min(1, 9 / Math.max(9, R + 2));
  const turn = ((cur % pitch) / pitch) * N;                       // circular-scale division at the index line
  const zoom = interpolate(f, [v(p, 0.46), v(p, 0.55), v(p, 0.76), v(p, 0.84)], [1, 1.7, 1.7, 1], { ...clamp, easing: Easing.inOut(Easing.cubic) });
  const ticks = []; for (let mm = 0; mm <= Math.floor(cur) + 0; mm++) ticks.push(mm);
  return (
    <Box>
      <Head t={p.s.head || "স্ক্রু গজে পাঠ নেওয়া"} />
      <div style={{ height: 430, overflow: "hidden", borderRadius: 18, background: "rgba(0,0,0,.14)" }}>
        <svg width={1640} height={430} viewBox="0 0 1640 430" style={{ transform: `scale(${zoom})`, transformOrigin: `${X(cur)}px 215px` }}>
          <rect x={40} y={120} width={X(cur) - 40} height={70} fill="rgba(244,241,232,.08)" stroke={K.chalk} strokeWidth={3} />
          <line x1={60} y1={155} x2={X(cur)} y2={155} stroke={K.green} strokeWidth={3} />
          {ticks.map((mm) => <g key={mm}><line x1={X(mm)} y1={155} x2={X(mm)} y2={128} stroke={K.chalk} strokeWidth={3} /><text x={X(mm)} y={114} textAnchor="middle" fontFamily={MATH} fontSize={26} fill={K.chalk}>{mm}</text></g>)}
          <g transform={`translate(${X(cur)} 0)`}>
            <rect x={0} y={60} width={300} height={190} rx={14} fill="rgba(255,229,138,.10)" stroke={K.yellow} strokeWidth={3} />
            {Array.from({ length: 13 }, (_, i) => { const d = Math.round(turn) - 6 + i, y = 155 - (d - turn) * 15, n = ((d % N) + N) % N;
              return y > 66 && y < 244 ? <g key={i}><line x1={0} y1={y} x2={n % 5 === 0 ? 40 : 24} y2={y} stroke={K.yellow} strokeWidth={2.5} />{n % 5 === 0 && <text x={50} y={y + 9} fontFamily={MATH} fontSize={24} fill={K.yellow}>{n}</text>}</g> : null; })}
          </g>
          <rect x={20} y={120} width={30} height={70} fill="rgba(154,208,255,.3)" stroke={K.blue} strokeWidth={3} />
          <text x={36} y={230} textAnchor="middle" fontFamily={BN} fontSize={28} fill={K.blue}>{p.s.object || "তার"}</text>
        </svg>
      </div>
      <div style={{ display: "flex", gap: 34, marginTop: 26, alignItems: "baseline", flexWrap: "wrap" }}>
        <Write at={v(p, 0.58)} dur={20}><Mx t={`পাঠ = [b:${fx(lsr, 2)}] + [y:${csr}] × [g:${fx(lc, 3)}]`} size={56} /></Write>
        <Write at={v(p, 0.76)} dur={18}><div style={{ border: `3px solid ${K.yellow}`, borderRadius: 12, padding: "2px 20px", transform: `scale(${0.9 + 0.1 * Math.min(1, pop(f, fps, v(p, 0.78)))})` }}><Mx t={`= ${fx(lsr + csr * lc, 2)} mm`} size={60} /></div></Write>
      </div>
      <Fade at={v(p, 0.62)}><div style={{ fontFamily: BN, fontSize: 32, color: K.dim, marginTop: 10 }}>পিচ {bn(fx(pitch, 2))} mm · বৃত্তাকার স্কেলে {bn(N)} ভাগ · লঘিষ্ঠ গণন {bn(fx(lc, 3))} mm</div></Fade>
    </Box>
  );
};

// motion graph: v–t (or s–t) polyline, a dot runs along it, the area under it fills (= distance), live readout
const SVt: React.FC<P> = (p) => {
  const f = useCurrentFrame();
  const pts: [number, number][] = p.s.points || [[0, 0], [4, 8], [8, 8]], X = p.s.x || { label: "সময় t (s)", max: 10 }, Y = p.s.y || { label: "বেগ v (m/s)", max: 10 };
  const W = 980, H = 640, sx = (x: number) => 100 + (x / X.max) * (W - 150), sy = (y: number) => H - 80 - (y / Y.max) * (H - 140);
  const T = pts[pts.length - 1][0], t = interpolate(f, [v(p, 0.2), v(p, 0.72)], [pts[0][0], T], { ...clamp, easing: Easing.inOut(Easing.quad) });
  const at = (tt: number) => { for (let i = 1; i < pts.length; i++) if (tt <= pts[i][0]) { const [x0, y0] = pts[i - 1], [x1, y1] = pts[i]; return y0 + ((y1 - y0) * (tt - x0)) / (x1 - x0 || 1); } return pts[pts.length - 1][1]; };
  let area = 0; const poly: string[] = [`${sx(pts[0][0])},${sy(0)}`];
  for (let i = 0; i < pts.length; i++) { const [x, y] = pts[i]; if (x > t) break; poly.push(`${sx(x)},${sy(y)}`); if (i) area += ((pts[i - 1][1] + y) / 2) * (x - pts[i - 1][0]); }
  const lastX = Math.max(...pts.filter(([x]) => x <= t).map(([x]) => x)); const vt = at(t); area += ((at(lastX) + vt) / 2) * (t - lastX);
  poly.push(`${sx(t)},${sy(vt)}`, `${sx(t)},${sy(0)}`);
  const draw = interpolate(f, [v(p, 0.03), v(p, 0.16)], [0, 1], clamp), dist = p.s.area !== false;
  const gx = Array.from({ length: Math.floor(X.max) + 1 }, (_, i) => i), gy = Array.from({ length: Math.floor(Y.max) + 1 }, (_, i) => i);
  return (
    <Box style={{ flexDirection: "row", gap: 40, alignItems: "center" }}>
      <svg viewBox={`0 0 ${W} ${H}`} style={{ width: W, height: H, flex: "none", overflow: "visible" }}>
        {gx.map((i) => <line key={"x" + i} x1={sx(i)} y1={sy(0)} x2={sx(i)} y2={sy(Y.max)} stroke={K.faint} strokeWidth={1} opacity={draw} />)}
        {gy.map((i) => <line key={"y" + i} x1={sx(0)} y1={sy(i)} x2={sx(X.max)} y2={sy(i)} stroke={K.faint} strokeWidth={1} opacity={draw} />)}
        {dist && <polygon points={poly.join(" ")} fill={K.blue} fillOpacity={0.28} />}
        <line x1={sx(0)} y1={sy(0)} x2={sx(X.max) + 20} y2={sy(0)} {...S} /><line x1={sx(0)} y1={sy(0)} x2={sx(0)} y2={sy(Y.max) - 20} {...S} />
        <text x={sx(X.max)} y={H - 20} textAnchor="end" fontFamily={BN} fontSize={30} fill={K.chalk}>{X.label}</text>
        <text x={sx(0) + 14} y={sy(Y.max) - 30} fontFamily={BN} fontSize={30} fill={K.chalk}>{Y.label}</text>
        <polyline points={pts.map(([x, y]) => `${sx(x)},${sy(y)}`).join(" ")} fill="none" stroke={K.pink} strokeWidth={6} strokeLinejoin="round" opacity={draw} />
        <line x1={sx(t)} y1={sy(0)} x2={sx(t)} y2={sy(vt)} stroke={K.yellow} strokeWidth={2} strokeDasharray="8 8" />
        <Glow c={K.yellow}><circle cx={sx(t)} cy={sy(vt)} r={14} fill={K.yellow} /></Glow>
      </svg>
      <div style={{ flex: 1 }}>
        <Head t={p.s.head} />
        <div style={{ fontFamily: MATH, fontSize: 48, color: K.chalk, lineHeight: 1.55 }}>
          <div>t = <span style={{ color: K.yellow }}>{fx(t, 1)}</span> s</div>
          <div>{p.s.yname || "v"} = <span style={{ color: K.pink }}>{fx(vt, 1)}</span> {p.s.yunit || "m/s"}</div>
          {dist && <div><span style={{ fontFamily: BN, fontSize: 38 }}>{p.s.areaName || "ক্ষেত্রফল = অতিক্রান্ত দূরত্ব"}</span><br /><span style={{ color: K.blue }}>{fx(area, 1)}</span> {p.s.areaUnit || "m"}</div>}
        </div>
        {p.s.note && <Fade at={v(p, 0.78)}><div style={{ marginTop: 18 }}><Txt t={p.s.note} size={36} /></div></Fade>}
      </div>
    </Box>
  );
};

/* ================= v4 (2026-12-07): every SSC subject — history, geography, literature, grammar, accounting, biology, economics, ICT ================= */
// timeline · map · poem · quote · grammar · ledger · cycle · flow · mindmap · cards · table · diagram — same chalk look, one idea per scene.
const ccol = (c?: string, d = K.yellow) => (c ? COL[c] || c : d);
const isBn = (t: string) => /[ঀ-৿]/.test(t);
let MEAS2: CanvasRenderingContext2D | null = null;
const twf = (t: string, size: number, font: string, weight = 600) => {
  if (typeof document === "undefined") return t.length * size * 0.55;
  if (!MEAS2) MEAS2 = document.createElement("canvas").getContext("2d");
  MEAS2!.font = `${weight} ${size}px ${font}`;
  return MEAS2!.measureText(t).width;
};
const money = (n: number) => bn(Math.round(n).toLocaleString("en-IN"));
const at01 = (p: P, i: number, n: number, a = 0.08, b = 0.8) => v(p, a + ((b - a) * i) / Math.max(1, n));
// chalk line drawn by stroke-dashoffset (any SVG shape via pathLength=1)
const drawn = (t: number) => ({ pathLength: 1, strokeDasharray: "1 1", strokeDashoffset: 1 - Math.max(0, Math.min(1, t)) } as any);

/* ---------- chalk icons (100 × 100 box, stroke) ---------- */
const ICONS: Record<string, (c: string) => React.ReactNode> = {
  flag: (c) => <><line x1={24} y1={12} x2={24} y2={92} /><path d="M24 16 Q44 6 60 16 T88 16 L88 52 Q72 42 56 52 T24 52" fill={c} fillOpacity={0.25} /></>,
  book: (c) => <><path d="M50 26 Q32 14 10 18 L10 82 Q32 78 50 88 Q68 78 90 82 L90 18 Q68 14 50 26 Z" fill={c} fillOpacity={0.12} /><line x1={50} y1={26} x2={50} y2={88} /></>,
  star: (c) => <path d="M50 8 L61 38 L93 38 L67 58 L77 90 L50 70 L23 90 L33 58 L7 38 L39 38 Z" fill={c} fillOpacity={0.25} />,
  crown: (c) => <><path d="M14 74 L8 30 L32 50 L50 20 L68 50 L92 30 L86 74 Z" fill={c} fillOpacity={0.25} /><line x1={14} y1={86} x2={86} y2={86} /></>,
  ship: (c) => <><path d="M10 66 L90 66 L76 86 L24 86 Z" fill={c} fillOpacity={0.2} /><line x1={50} y1={12} x2={50} y2={66} /><path d="M54 16 L84 58 L54 58 Z" fill={c} fillOpacity={0.25} /><path d="M46 24 L20 58 L46 58 Z" /></>,
  sword: () => <><line x1={20} y1={80} x2={80} y2={20} /><line x1={74} y1={14} x2={86} y2={26} /><line x1={26} y1={62} x2={38} y2={74} /><line x1={14} y1={86} x2={24} y2={76} /></>,
  vote: (c) => <><rect x={16} y={44} width={68} height={44} rx={4} fill={c} fillOpacity={0.15} /><line x1={36} y1={56} x2={64} y2={56} strokeWidth={6} /><path d="M38 44 L38 12 L66 12 L66 44" /><path d="M44 26 L50 34 L62 18" /></>,
  person: () => <><circle cx={50} cy={28} r={16} /><path d="M18 92 Q18 56 50 56 Q82 56 82 92" /></>,
  people: () => <><circle cx={34} cy={32} r={13} /><path d="M10 88 Q10 58 34 58 Q58 58 58 88" /><circle cx={68} cy={30} r={13} /><path d="M52 60 Q60 56 68 56 Q92 56 92 86" /></>,
  fire: (c) => <path d="M50 92 Q18 88 22 58 Q26 40 40 28 Q40 46 50 50 Q46 30 58 8 Q64 30 76 44 Q90 62 78 80 Q70 92 50 92 Z" fill={c} fillOpacity={0.25} />,
  building: (c) => <><path d="M10 34 L50 10 L90 34 Z" fill={c} fillOpacity={0.2} /><line x1={10} y1={90} x2={90} y2={90} /><line x1={14} y1={80} x2={86} y2={80} />{[24, 42, 58, 76].map((x) => <line key={x} x1={x} y1={40} x2={x} y2={78} />)}</>,
  globe: () => <><circle cx={50} cy={50} r={38} /><ellipse cx={50} cy={50} rx={16} ry={38} /><line x1={12} y1={50} x2={88} y2={50} /><path d="M18 30 Q50 38 82 30 M18 70 Q50 62 82 70" /></>,
  pen: (c) => <><path d="M72 10 Q92 12 88 30 L40 78 L20 84 L26 64 Z" fill={c} fillOpacity={0.2} /><line x1={26} y1={64} x2={40} y2={78} /><line x1={12} y1={92} x2={40} y2={92} /></>,
  drop: (c) => <path d="M50 8 Q24 46 24 62 Q24 90 50 90 Q76 90 76 62 Q76 46 50 8 Z" fill={c} fillOpacity={0.25} />,
  sun: (c) => <><circle cx={50} cy={50} r={18} fill={c} fillOpacity={0.3} />{Array.from({ length: 8 }, (_, i) => { const a = (i * Math.PI) / 4; return <line key={i} x1={50 + 28 * Math.cos(a)} y1={50 + 28 * Math.sin(a)} x2={50 + 42 * Math.cos(a)} y2={50 + 42 * Math.sin(a)} />; })}</>,
  leaf: (c) => <><path d="M14 86 Q10 24 86 14 Q90 80 14 86 Z" fill={c} fillOpacity={0.22} /><path d="M14 86 Q44 52 70 30" /></>,
  tree: (c) => <><circle cx={50} cy={36} r={26} fill={c} fillOpacity={0.2} /><line x1={50} y1={60} x2={50} y2={92} /><line x1={30} y1={92} x2={70} y2={92} /></>,
  factory: (c) => <><path d="M8 90 L8 46 L30 58 L30 46 L52 58 L52 46 L74 58 L74 20 L90 20 L90 90 Z" fill={c} fillOpacity={0.15} /><path d="M80 16 Q86 6 96 8" /></>,
  coin: (c) => <><circle cx={50} cy={50} r={38} fill={c} fillOpacity={0.18} /><text x={50} y={66} textAnchor="middle" fontFamily={BN} fontSize={46} fill={c} stroke="none">৳</text></>,
  scale: () => <><line x1={50} y1={12} x2={50} y2={88} /><line x1={16} y1={24} x2={84} y2={24} /><line x1={30} y1={88} x2={70} y2={88} /><path d="M16 24 L6 54 Q16 64 26 54 Z M84 24 L74 54 Q84 64 94 54 Z" /></>,
  heart: (c) => <path d="M50 88 Q10 60 12 34 Q14 12 34 12 Q46 12 50 26 Q54 12 66 12 Q86 12 88 34 Q90 60 50 88 Z" fill={c} fillOpacity={0.25} />,
  bulb: (c) => <><path d="M34 64 Q18 48 22 32 Q28 10 50 10 Q72 10 78 32 Q82 48 66 64 Z" fill={c} fillOpacity={0.2} /><line x1={36} y1={74} x2={64} y2={74} /><line x1={40} y1={86} x2={60} y2={86} /></>,
  computer: (c) => <><rect x={10} y={14} width={80} height={54} rx={5} fill={c} fillOpacity={0.15} /><line x1={50} y1={68} x2={50} y2={82} /><line x1={30} y1={86} x2={70} y2={86} /></>,
  phone: (c) => <><rect x={28} y={8} width={44} height={84} rx={8} fill={c} fillOpacity={0.15} /><line x1={44} y1={80} x2={56} y2={80} /></>,
  wifi: () => <><path d="M14 40 Q50 8 86 40" /><path d="M26 54 Q50 32 74 54" /><path d="M38 68 Q50 56 62 68" /><circle cx={50} cy={80} r={4} /></>,
  home: (c) => <><path d="M10 48 L50 14 L90 48" /><path d="M20 40 L20 88 L80 88 L80 40" fill={c} fillOpacity={0.15} /><rect x={42} y={60} width={16} height={28} /></>,
  cloud: (c) => <path d="M24 74 Q8 74 10 58 Q12 44 28 46 Q30 24 52 24 Q72 24 74 44 Q92 42 92 60 Q90 74 76 74 Z" fill={c} fillOpacity={0.2} />,
  rain: (c) => <><path d="M24 58 Q8 58 10 44 Q12 30 28 32 Q30 12 52 12 Q72 12 74 32 Q92 30 92 46 Q90 58 76 58 Z" fill={c} fillOpacity={0.2} />{[30, 50, 70].map((x) => <line key={x} x1={x} y1={68} x2={x - 8} y2={88} />)}</>,
  river: () => <><path d="M6 30 Q30 14 50 30 T94 30" /><path d="M6 54 Q30 38 50 54 T94 54" /><path d="M6 78 Q30 62 50 78 T94 78" /></>,
  mountain: (c) => <path d="M4 88 L36 26 L52 54 L66 34 L96 88 Z" fill={c} fillOpacity={0.2} />,
  cell: (c) => <><ellipse cx={50} cy={50} rx={42} ry={34} fill={c} fillOpacity={0.12} /><circle cx={56} cy={46} r={12} fill={c} fillOpacity={0.3} /><circle cx={30} cy={60} r={3} /><circle cx={70} cy={66} r={3} /></>,
  dna: () => <><path d="M30 8 Q70 30 30 50 Q-10 70 30 92" transform="translate(10 0)" /><path d="M70 8 Q30 30 70 50 Q110 70 70 92" transform="translate(-10 0)" />{[22, 40, 60, 78].map((y) => <line key={y} x1={32} y1={y} x2={68} y2={y} strokeWidth={3} />)}</>,
  flask: (c) => <><path d="M38 10 L62 10 M42 10 L42 40 L16 86 Q14 92 22 92 L78 92 Q86 92 84 86 L58 40 L58 10" /><path d="M26 70 L74 70 L82 86 Q84 90 78 90 L22 90 Q16 90 18 86 Z" fill={c} fillOpacity={0.3} stroke="none" /></>,
  food: (c) => <><path d="M10 50 L90 50 Q88 84 50 86 Q12 84 10 50 Z" fill={c} fillOpacity={0.2} /><path d="M34 40 Q30 28 38 18 M50 40 Q46 28 54 18 M66 40 Q62 28 70 18" /></>,
  cart: () => <><path d="M6 16 L20 16 L30 64 L80 64 L90 30 L24 30" /><circle cx={36} cy={80} r={7} /><circle cx={74} cy={80} r={7} /></>,
  bank: (c) => <><path d="M8 32 L50 10 L92 32 Z" fill={c} fillOpacity={0.2} /><line x1={8} y1={88} x2={92} y2={88} />{[20, 40, 60, 80].map((x) => <line key={x} x1={x} y1={38} x2={x} y2={80} />)}</>,
  chart: (c) => <><line x1={10} y1={90} x2={90} y2={90} /><line x1={10} y1={90} x2={10} y2={10} /><rect x={22} y={56} width={14} height={34} fill={c} fillOpacity={0.3} /><rect x={44} y={36} width={14} height={54} fill={c} fillOpacity={0.3} /><rect x={66} y={18} width={14} height={72} fill={c} fillOpacity={0.3} /></>,
  clock: () => <><circle cx={50} cy={50} r={38} /><line x1={50} y1={50} x2={50} y2={24} /><line x1={50} y1={50} x2={68} y2={60} /></>,
  pin: (c) => <><path d="M50 92 Q22 56 22 38 Q22 12 50 12 Q78 12 78 38 Q78 56 50 92 Z" fill={c} fillOpacity={0.25} /><circle cx={50} cy={38} r={10} /></>,
  check: () => <path d="M14 52 L40 78 L88 22" strokeWidth={9} />,
  cross: () => <><line x1={18} y1={18} x2={82} y2={82} strokeWidth={9} /><line x1={82} y1={18} x2={18} y2={82} strokeWidth={9} /></>,
  question: () => <><path d="M32 34 Q32 12 52 12 Q72 12 72 32 Q72 46 54 52 L54 66" /><circle cx={54} cy={84} r={4} /></>,
  bolt: (c) => <path d="M58 6 L20 56 L48 56 L40 94 L80 40 L52 40 Z" fill={c} fillOpacity={0.3} />,
  gear: () => <><circle cx={50} cy={50} r={16} />{Array.from({ length: 8 }, (_, i) => { const a = (i * Math.PI) / 4; return <line key={i} x1={50 + 26 * Math.cos(a)} y1={50 + 26 * Math.sin(a)} x2={50 + 40 * Math.cos(a)} y2={50 + 40 * Math.sin(a)} strokeWidth={10} />; })}<circle cx={50} cy={50} r={28} /></>,
  baby: () => <><circle cx={50} cy={40} r={22} /><path d="M40 44 Q50 52 60 44" /><path d="M26 92 Q26 70 50 70 Q74 70 74 92" /></>,
  sprout: (c) => <><line x1={50} y1={92} x2={50} y2={44} /><path d="M50 56 Q24 54 18 30 Q44 28 50 56 Z M50 46 Q56 18 84 16 Q84 44 50 46 Z" fill={c} fillOpacity={0.25} /><line x1={22} y1={92} x2={78} y2={92} /></>,
  fish: (c) => <><path d="M12 50 Q40 18 72 50 Q40 82 12 50 Z" fill={c} fillOpacity={0.2} /><path d="M72 50 L92 32 L92 68 Z" /><circle cx={30} cy={46} r={3} /></>,
  boat: (c) => <><path d="M8 58 L92 58 L76 80 L24 80 Z" fill={c} fillOpacity={0.2} /><path d="M50 58 L50 14 L76 52 Z" /></>,
  key: () => <><circle cx={28} cy={50} r={16} /><line x1={44} y1={50} x2={92} y2={50} /><line x1={80} y1={50} x2={80} y2={64} /><line x1={68} y1={50} x2={68} y2={60} /></>,
  doc: (c) => <><path d="M22 8 L62 8 L80 26 L80 92 L22 92 Z" fill={c} fillOpacity={0.12} /><path d="M62 8 L62 26 L80 26" />{[42, 56, 70].map((y) => <line key={y} x1={32} y1={y} x2={70} y2={y} strokeWidth={4} />)}</>,
};
const Icon: React.FC<{ n?: string; x?: number; y?: number; s?: number; c?: string }> = ({ n, x = 0, y = 0, s = 64, c = K.chalk }) => {
  const f = n && ICONS[n]; if (!f) return null;
  return <g transform={`translate(${x - s / 2} ${y - s / 2}) scale(${s / 100})`} stroke={c} strokeWidth={6} fill="none" strokeLinecap="round" strokeLinejoin="round">{f(c)}</g>;
};
const IconBox: React.FC<{ n?: string; s?: number; c?: string }> = ({ n, s = 64, c }) => (n && ICONS[n] ? <svg width={s} height={s} viewBox={`${-s / 2} ${-s / 2} ${s} ${s}`} style={{ flex: "none", overflow: "visible" }}><Icon n={n} s={s} c={c} /></svg> : null);

/* ---------- timeline: years on a chalk line, events pop in, camera pans ---------- */
const STimeline: React.FC<P> = (p) => {
  const f = useCurrentFrame(); const { fps } = useVideoConfig();
  const ev: any[] = p.s.events || [], n = ev.length, GAP = n <= 4 ? 400 : 360, VW = 1640;
  const xs = ev.map((_, i) => 230 + i * GAP), trackW = Math.max(VW, xs[n - 1] + 260 || VW);
  const ats = ev.map((_, i) => at01(p, i, n, 0.08, 0.78));
  const cam = (() => { if (trackW <= VW) return 0; const tgt = xs.map((x) => Math.max(0, Math.min(trackW - VW, x - VW / 2)));
    if (f <= ats[0]) return tgt[0]; for (let i = 1; i < n; i++) if (f < ats[i]) return lerp(tgt[i - 1], tgt[i], Easing.inOut(Easing.cubic)(interpolate(f, [ats[i] - 22, ats[i] + 4], [0, 1], clamp))); return tgt[n - 1]; })();
  const LY = 330, lineTo = interpolate(f, [ats[0] - 20, ats[n - 1] + 10], [xs[0] - 140, xs[n - 1] + 170], clamp);
  const cur = ats.filter((a) => f >= a).length - 1;
  return (
    <Box>
      {p.s.head && <Head t={p.s.head} />}
      <div style={{ position: "relative", flex: 1, overflow: "hidden", margin: "0 -40px", WebkitMaskImage: trackW > VW ? "linear-gradient(90deg, transparent 0, #000 90px, #000 calc(100% - 90px), transparent 100%)" : undefined }}>
        <svg width={trackW + 80} height={660} viewBox={`-40 0 ${trackW + 80} 660`} style={{ position: "absolute", left: 0, top: 0, transform: `translateX(${-cam}px)` }}>
          <line x1={0} y1={LY} x2={lineTo} y2={LY} stroke={K.chalk} strokeWidth={6} strokeLinecap="round" opacity={0.85} />
          {lineTo > xs[n - 1] + 120 && <path d={`M${lineTo - 6} ${LY - 16} L${lineTo + 18} ${LY} L${lineTo - 6} ${LY + 16}`} stroke={K.chalk} strokeWidth={6} fill="none" strokeLinecap="round" />}
          {ev.map((e, i) => {
            const a = pop(f, fps, ats[i]), up = i % 2 === 0, c = ccol(e.c, [K.yellow, K.blue, K.pink, K.green, K.orange][i % 5]), act = i === cur;
            if (a <= 0.01) return null;
            const cy = up ? LY - 172 : LY + 172;
            return <g key={i} opacity={Math.min(1, a) * (i < cur ? 0.62 : 1)}>
              <line x1={xs[i]} y1={LY} x2={xs[i]} y2={up ? cy + 72 : cy - 72} stroke={c} strokeWidth={3} strokeDasharray="6 8" />
              {act && <circle cx={xs[i]} cy={LY} r={30 + 6 * Math.sin(f / 6)} fill={c} opacity={0.18} />}
              <circle cx={xs[i]} cy={LY} r={14 * Math.min(1.1, a)} fill={c} />
              <g transform={`translate(${xs[i]} ${up ? LY + 54 : LY - 34})`}><rect x={-78} y={-34} width={156} height={50} rx={25} fill="rgba(10,20,14,.55)" stroke={c} strokeWidth={2.5} />
                <text y={2} textAnchor="middle" fontFamily={BN} fontWeight={700} fontSize={32} fill={c}>{bn(e.y ?? "")}</text></g>
              <g transform={`translate(${xs[i]} ${cy}) scale(${0.85 + 0.15 * Math.min(1, a)})`}>
                <rect x={-165} y={-72} width={330} height={144} rx={20} fill={act ? "rgba(255,229,138,.10)" : "rgba(10,20,14,.38)"} stroke={act ? c : K.faint} strokeWidth={act ? 4 : 2.5} />
                {e.icon && ICONS[e.icon] ? <Icon n={e.icon} x={-114} y={0} s={66} c={c} /> : null}
                <foreignObject x={e.icon && ICONS[e.icon] ? -70 : -150} y={-66} width={e.icon && ICONS[e.icon] ? 224 : 300} height={132}><div style={{ height: 132, display: "flex", flexDirection: "column", justifyContent: "center" }}>
                  <div style={{ fontFamily: BN, fontSize: (e.t || "").length > 18 ? 30 : 34, fontWeight: 700, color: K.chalk, lineHeight: 1.25, textShadow: chalkShadow }}>{e.t}</div>
                  {e.d && <div style={{ fontFamily: BN, fontSize: 24, color: K.dim, lineHeight: 1.3, marginTop: 6 }}>{e.d}</div>}
                </div></foreignObject>
              </g>
            </g>;
          })}
        </svg>
      </div>
      {p.s.note && <Fade at={v(p, 0.86)} style={{ position: "absolute", left: 0, right: 0, bottom: -16, textAlign: "center" }}><span style={{ fontFamily: HAND, fontSize: 40, color: K.green }}>{p.s.note}</span></Fade>}
    </Box>
  );
};

/* ---------- map: Bangladesh (8 divisions) or the world; regions light up, pins drop, arrows fly ---------- */
const DIV_BN: Record<string, string> = { dhaka: "ঢাকা", chattogram: "চট্টগ্রাম", khulna: "খুলনা", rajshahi: "রাজশাহী", sylhet: "সিলেট", barishal: "বরিশাল", rangpur: "রংপুর", mymensingh: "ময়মনসিংহ" };
const CTRY_BN: Record<string, string> = { "বাংলাদেশ": "Bangladesh", "ভারত": "India", "মিয়ানমার": "Myanmar", "পাকিস্তান": "Pakistan", "চীন": "China", "নেপাল": "Nepal", "ভুটান": "Bhutan", "শ্রীলঙ্কা": "Sri Lanka", "সৌদি আরব": "Saudi Arabia",
  "সংযুক্ত আরব আমিরাত": "United Arab Emirates", "আমিরাত": "United Arab Emirates", "কাতার": "Qatar", "কুয়েত": "Kuwait", "ওমান": "Oman", "মালয়েশিয়া": "Malaysia", "জাপান": "Japan", "যুক্তরাজ্য": "United Kingdom", "ব্রিটেন": "United Kingdom",
  "যুক্তরাষ্ট্র": "United States of America", "আমেরিকা": "United States of America", "কানাডা": "Canada", "অস্ট্রেলিয়া": "Australia", "রাশিয়া": "Russia", "ফ্রান্স": "France", "জার্মানি": "Germany", "ইতালি": "Italy", "তুরস্ক": "Turkey", "মিশর": "Egypt",
  "ইরান": "Iran", "ইরাক": "Iraq", "আফগানিস্তান": "Afghanistan", "ইন্দোনেশিয়া": "Indonesia", "দক্ষিণ কোরিয়া": "South Korea", "ব্রাজিল": "Brazil", "দক্ষিণ আফ্রিকা": "South Africa", "নাইজেরিয়া": "Nigeria", "থাইল্যান্ড": "Thailand",
  "ভিয়েতনাম": "Vietnam", "ফিলিপাইন": "Philippines", "স্পেন": "Spain", "পর্তুগাল": "Portugal", "নেদারল্যান্ডস": "Netherlands", "গ্রিস": "Greece", "মেক্সিকো": "Mexico", "আর্জেন্টিনা": "Argentina", "কেনিয়া": "Kenya", "ইথিওপিয়া": "Ethiopia", "লিবিয়া": "Libya", "জর্ডান": "Jordan", "ইয়েমেন": "Yemen" };
// [lon, lat]
const PLACES: Record<string, [number, number]> = { "ঢাকা": [90.41, 23.81], "চট্টগ্রাম": [91.81, 22.35], "খুলনা": [89.55, 22.82], "রাজশাহী": [88.6, 24.37], "সিলেট": [91.87, 24.9], "বরিশাল": [90.35, 22.7], "রংপুর": [89.25, 25.75], "ময়মনসিংহ": [90.4, 24.75],
  "কক্সবাজার": [91.98, 21.43], "টেকনাফ": [92.3, 20.86], "তেঁতুলিয়া": [88.36, 26.48], "সেন্ট মার্টিন": [92.32, 20.63], "সুন্দরবন": [89.25, 21.98], "কুমিল্লা": [91.18, 23.46], "বগুড়া": [89.37, 24.85], "যশোর": [89.21, 23.17], "রাঙামাটি": [92.18, 22.65],
  "কাপ্তাই": [92.2, 22.5], "পায়রা": [90.33, 22.05], "মোংলা": [89.6, 22.47], "পাবনা": [89.23, 24.0], "দিনাজপুর": [88.64, 25.63], "গোপালগঞ্জ": [89.83, 23.0], "মেহেরপুর": [88.63, 23.76], "মুজিবনগর": [88.62, 23.65], "নোয়াখালী": [91.1, 22.87], "ভোলা": [90.65, 22.68],
  "সিরাজগঞ্জ": [89.7, 24.45], "জাফলং": [92.02, 25.16], "শ্রীমঙ্গল": [91.73, 24.31], "বান্দরবান": [92.22, 22.2], "পদ্মা সেতু": [90.26, 23.45], "রূপপুর": [89.05, 24.07],
  "দিল্লি": [77.2, 28.6], "কলকাতা": [88.36, 22.57], "লন্ডন": [-0.13, 51.5], "মক্কা": [39.83, 21.42], "রিয়াদ": [46.7, 24.7], "দুবাই": [55.3, 25.2], "দোহা": [51.53, 25.29], "কুয়ালালামপুর": [101.69, 3.14], "সিঙ্গাপুর": [103.82, 1.35],
  "টোকিও": [139.7, 35.7], "বেইজিং": [116.4, 39.9], "নিউইয়র্ক": [-74, 40.7], "ওয়াশিংটন": [-77, 38.9], "প্যারিস": [2.35, 48.86], "করাচি": [67, 24.86], "ইসলামাবাদ": [73.05, 33.7], "কাঠমান্ডু": [85.3, 27.7], "ইয়াঙ্গুন": [96.16, 16.8],
  "জেনেভা": [6.14, 46.2], "মালদ্বীপ": [73.5, 4.2], "বাহরাইন": [50.55, 26.07] };
const bdXY = (lon: number, lat: number): [number, number] => [(lon - BDP.lon0) * BDP.k, (BDP.lat1 - lat) * BDP.kk];
const wXY = (lon: number, lat: number): [number, number] => [(lon + 180) * (1600 / 360), (84 - lat) * (1600 / 360)];
const SMap: React.FC<P> = (p) => {
  const f = useCurrentFrame(); const { fps } = useVideoConfig();
  const world = p.s.view === "world", XY = world ? wXY : bdXY;
  const where = (q: any): [number, number] | null => {
    if (Array.isArray(q)) return XY(q[0], q[1]);
    if (q && typeof q === "object" && q.lon !== undefined) return XY(q.lon, q.lat);
    const s = String(q ?? ""); if (PLACES[s]) return XY(...PLACES[s]);
    const r = region(s); return r ? [r[1], r[2]] : null;
  };
  const region = (id: string): [string, number, number] | null => {
    const s = String(id || "").trim(), lo = s.toLowerCase();
    if (!world) { const k = Object.keys(DIV_BN).find((d) => d === lo || DIV_BN[d] === s || DIV_BN[d] + " বিভাগ" === s); return k ? BD_DIV[k] : null; }
    const name = CTRY_BN[s] || Object.keys(WORLD).find((w) => w.toLowerCase() === lo); return name && WORLD[name] ? WORLD[name] : null;
  };
  const regs: any[] = p.s.regions || [], pins: any[] = p.s.pins || [], arrows: any[] = p.s.arrows || [], items: string[] = p.s.items || [];
  const draw = interpolate(f, [v(p, 0.0), v(p, 0.14)], [0, 1], { ...clamp, easing: ease });
  const VB = world ? { x: 0, y: 0, w: 1600, h: 680 } : { x: -150, y: -10, w: 1000, h: 930 };
  const fz = p.s.focus as [number, number, number] | undefined;
  const zt = fz ? interpolate(f, [v(p, fz[3] ?? 0.12), v(p, (fz[3] ?? 0.12) + 0.16)], [0, 1], { ...clamp, easing: Easing.inOut(Easing.cubic) }) : 0;
  const [fx0, fy0] = fz ? XY(fz[0], fz[1]) : [0, 0], Z = fz ? lerp(1, fz[2] || 2, zt) : 1 + 0.03 * (f / Math.max(1, LEAD + p.vo));
  const ox = fz ? lerp(VB.x + VB.w / 2, fx0, zt) : VB.x + VB.w / 2, oy = fz ? lerp(VB.y + VB.h / 2, fy0, zt) : VB.y + VB.h / 2;
  const view = `${ox - VB.w / 2 / Z} ${oy - VB.h / 2 / Z} ${VB.w / Z} ${VB.h / Z}`, sw = 1 / Z;
  const mapEl = (
    <svg viewBox={view} style={{ width: "100%", height: "100%", overflow: "hidden", filter: "url(#chalky2)" }}>
      <defs><filter id="chalky2"><feTurbulence type="fractalNoise" baseFrequency="0.8" numOctaves={2} seed={5} /><feDisplacementMap in="SourceGraphic" scale={1.6} /></filter>
        <pattern id="hatch" width={14} height={14} patternUnits="userSpaceOnUse" patternTransform="rotate(35)"><line x1={0} y1={0} x2={0} y2={14} stroke={K.chalk} strokeWidth={3} opacity={0.35} /></pattern>
</defs>
      {world ? <g>
        {Object.entries(WORLD).map(([k, [d]]) => <path key={k} d={d} fill="rgba(244,241,232,.07)" stroke={K.chalk} strokeWidth={1.4 * sw} strokeOpacity={0.55} opacity={draw} />)}
        {[0, 23.44, -23.44].map((lat, i) => { const y = wXY(0, lat)[1]; return <line key={i} x1={0} y1={y} x2={1600} y2={y} stroke={K.blue} strokeWidth={1.5 * sw} strokeDasharray={`${8 * sw} ${10 * sw}`} opacity={p.s.lines ? 0.5 * draw : 0} />; })}
      </g> : <g>
        <path d={BD_NEI} fill="none" stroke={K.chalk} strokeOpacity={0.25} strokeWidth={2 * sw} opacity={draw} />
        {Object.entries(BD_DIV).map(([k, [d]]) => <path key={k} d={d} fill="rgba(244,241,232,.06)" stroke={K.chalk} strokeOpacity={0.5} strokeWidth={2 * sw} strokeDasharray={`${6 * sw} ${6 * sw}`} opacity={draw} />)}
        <path d={BD_OUT} fill="none" stroke={K.chalk} strokeWidth={4.5 * sw} strokeLinejoin="round" {...drawn(draw)} />
        <text x={-60} y={300} fontFamily={BN} fontSize={34 * Math.sqrt(sw)} fill={K.dim} opacity={draw * 0.8}>ভারত</text>
        <text x={720} y={330} fontFamily={BN} fontSize={34 * Math.sqrt(sw)} fill={K.dim} opacity={draw * 0.8}>ভারত</text>
        <text x={690} y={790} fontFamily={BN} fontSize={30 * Math.sqrt(sw)} fill={K.dim} opacity={draw * 0.8}>মিয়ানমার</text>
        <text x={280} y={890} textAnchor="middle" fontFamily={HAND} fontSize={36 * Math.sqrt(sw)} fill={K.blue} opacity={draw * 0.8}>বঙ্গোপসাগর</text>
        {p.s.labels !== false && Object.entries(BD_DIV).filter(([k]) => !regs.some((r) => region(r.id) === BD_DIV[k]) && !pins.some((q) => (q.place ?? q.t) === DIV_BN[k])).map(([k, [, x, y]]) => <text key={k} x={x} y={y + 10} textAnchor="middle" fontFamily={BN} fontSize={26 * Math.sqrt(sw)} fill={K.chalk} opacity={draw * (regs.length ? 0.45 : 0.7)}>{DIV_BN[k]}</text>)}
      </g>}
      {regs.map((r, i) => { const g = region(r.id); if (!g) return null; const c = ccol(r.c, [K.yellow, K.pink, K.blue, K.green, K.orange][i % 5]);
        const t0 = v(p, r.at ?? 0.2 + i * 0.1), a = interpolate(f, [t0, t0 + 12], [0, 1], clamp); if (a <= 0) return null;
        const key = world ? "" : Object.keys(BD_DIV).find((k) => BD_DIV[k] === g) || "", lab: string = r.label ?? (world ? "" : DIV_BN[key] || ""), pulse = 0.28 + 0.08 * Math.sin((f - t0) / 7), lw = twf(lab, 30, BN) + 28;
        return <g key={i} opacity={a}><path d={g[0]} fill={c} fillOpacity={pulse} stroke={c} strokeWidth={4 * sw} /><path d={g[0]} fill="url(#hatch)" />
          {lab && <g transform={`translate(${r.lx ?? g[1]} ${r.ly ?? g[2] - (world ? 34 * sw : 0)}) scale(${sw})`}><rect x={-lw / 2} y={-26} width={lw} height={44} rx={12} fill="rgba(10,20,14,.72)" />
            <text y={8} textAnchor="middle" fontFamily={BN} fontWeight={700} fontSize={30} fill={c}>{lab}</text></g>}</g>; })}
      {arrows.map((ar, i) => { const A = where(ar.from), B = where(ar.to); if (!A || !B) return null; const c = ccol(ar.c, K.orange);
        const t0 = v(p, ar.at ?? 0.45 + i * 0.1), t = interpolate(f, [t0, t0 + 24], [0, 1], { ...clamp, easing: Easing.inOut(Easing.quad) }); if (t <= 0) return null;
        const mx = (A[0] + B[0]) / 2, my = (A[1] + B[1]) / 2, d = Math.hypot(B[0] - A[0], B[1] - A[1]), bend = (ar.bend ?? 0.25) * d, nx = -(B[1] - A[1]) / (d || 1), ny = (B[0] - A[0]) / (d || 1);
        const cx = mx + nx * bend, cy = my + ny * bend, path = `M${A[0]} ${A[1]} Q${cx} ${cy} ${B[0]} ${B[1]}`;
        return <g key={i}><path d={path} fill="none" stroke={c} strokeWidth={6 * sw} strokeLinecap="round" markerEnd={t > 0.95 ? `url(#mah${i})` : undefined} {...drawn(t)} /><defs><marker id={`mah${i}`} viewBox="0 0 10 10" refX="6" refY="5" markerWidth="5" markerHeight="5" orient="auto"><path d="M0 0 L10 5 L0 10 z" fill={c} /></marker></defs>
          {ar.t && <g transform={`translate(${(mx + cx) / 2} ${(my + cy) / 2}) scale(${sw})`} opacity={interpolate(t, [0.6, 1], [0, 1], clamp)}><rect x={-twf(ar.t, 28, BN) / 2 - 12} y={-24} width={twf(ar.t, 28, BN) + 24} height={40} rx={10} fill="rgba(10,20,14,.75)" />
            <text y={6} textAnchor="middle" fontFamily={BN} fontSize={28} fontWeight={600} fill={c}>{ar.t}</text></g>}</g>; })}
      {pins.map((pn, i) => { const P0 = where(pn.place ?? (pn.lon !== undefined ? [pn.lon, pn.lat] : pn.t)); if (!P0) return null; const c = ccol(pn.c, K.yellow);
        const t0 = v(p, pn.at ?? 0.3 + i * 0.08), a = pop(f, fps, t0); if (a <= 0.01) return null;
        const drop = (1 - Math.min(1, a)) * -60, ring = ((f - t0) % 40) / 40, lab = pn.t ?? pn.place ?? "", right = pn.side !== "l";
        return <g key={i} transform={`translate(${P0[0]} ${P0[1]}) scale(${sw})`}>
          <circle r={14 + 26 * ring} fill="none" stroke={c} strokeWidth={3} opacity={(1 - ring) * 0.7} />
          <g transform={`translate(0 ${drop})`}><circle r={11} fill={c} /><circle r={4} fill={K.board} /></g>
          {lab && <g opacity={Math.min(1, a)}><rect x={right ? 18 : -twf(lab, 30, BN) - 44} y={-24} width={twf(lab, 30, BN) + 26} height={44} rx={12} fill="rgba(10,20,14,.72)" stroke={c} strokeWidth={1.5} />
            <text x={right ? 31 : -31} y={9} textAnchor={right ? "start" : "end"} fontFamily={BN} fontSize={30} fontWeight={600} fill={K.chalk}>{lab}</text></g>}
        </g>; })}
    </svg>
  );
  return world ? (
    <Box>
      {p.s.head && <Head t={p.s.head} />}
      <div style={{ position: "relative", flex: 1, border: `2px solid ${K.faint}`, borderRadius: 22, overflow: "hidden", background: "rgba(10,30,40,.18)" }}>{mapEl}
        {p.s.note && <Fade at={v(p, 0.8)} style={{ position: "absolute", left: 24, bottom: 18 }}><span style={{ display: "inline-block", fontFamily: BN, fontSize: 34, color: K.chalk, background: "rgba(10,20,14,.75)", padding: "8px 22px", borderRadius: 14 }}>{p.s.note}</span></Fade>}</div>
    </Box>
  ) : (
    <Box style={{ flexDirection: "row", gap: 30, top: 110, bottom: 140 }}>
      <div style={{ width: 860, height: "100%", flex: "none", position: "relative" }}>{mapEl}</div>
      <div style={{ flex: 1, display: "flex", flexDirection: "column", justifyContent: "center" }}>
        {p.s.head && <Head t={p.s.head} />}
        {items.map((x, i) => <Write key={i} at={v(p, p.s.itemsAt?.[i] ?? 0.25 + (0.55 * i) / Math.max(1, items.length))} dur={18} style={{ display: "flex", gap: 16, alignItems: "baseline", margin: "8px 0" }}>
          <span style={{ width: 18, height: 18, borderRadius: "50%", background: ccol(regs[i]?.c || pins[i]?.c, [K.yellow, K.pink, K.blue, K.green, K.orange][i % 5]), flex: "none", transform: "translateY(-4px)" }} />
          <span style={{ fontFamily: BN, fontSize: 40, color: K.chalk, lineHeight: 1.35 }}>{plain(x)}</span></Write>)}
        {p.s.note && <Fade at={v(p, 0.82)} style={{ marginTop: 24 }}><div style={{ fontFamily: HAND, fontSize: 40, color: K.green, lineHeight: 1.4 }}>{p.s.note}</div></Fade>}
      </div>
    </Box>
  );
};

/* ---------- poem: lines written by hand, chosen words glow + meaning notes ---------- */
const SPoem: React.FC<P> = (p) => {
  const f = useCurrentFrame();
  const L: string[] = p.s.lines || [], n = L.length, en = p.s.lang === "en" || (!!L.length && !isBn(L.join(""))), gl: any[] = p.s.glow || [];
  const size = p.s.size || (n <= 4 ? 60 : n <= 6 ? 52 : 44), font = en ? "STIX" : SERIF;
  const lineAt = (i: number) => v(p, 0.05 + (0.42 * i) / Math.max(1, n));
  const glowAt = (k: number) => v(p, gl[k]?.at ?? 0.5 + (0.36 * k) / Math.max(1, gl.length));
  return (
    <Box>
      <div style={{ display: "flex", alignItems: "baseline", gap: 24, marginBottom: 18 }}>
        {p.s.head && <Head t={p.s.head} />}
        {p.s.title && <Fade at={2} style={{ marginLeft: p.s.head ? "auto" : 0 }}><span style={{ fontFamily: font, fontStyle: en ? "italic" : "normal", fontSize: 40, color: K.yellow }}>{p.s.title}</span>
          {p.s.poet && <span style={{ fontFamily: BN, fontSize: 30, color: K.dim }}> — {p.s.poet}</span>}</Fade>}
      </div>
      <div style={{ display: "grid", gridTemplateColumns: gl.length ? "1fr 520px" : "1fr", columnGap: 40, rowGap: n <= 4 ? 26 : 12, alignItems: "center", flex: 1, alignContent: "center", marginTop: -20 }}>
        {L.map((line, i) => {
          const mine = gl.map((g, k) => ({ ...g, k })).filter((g) => g.line === i && g.w && line.includes(g.w));
          let parts: { t: string; g?: any }[] = [{ t: line }];
          for (const g of mine) parts = parts.flatMap((q) => { if (q.g || !q.t.includes(g.w)) return [q]; const j = q.t.indexOf(g.w); return [{ t: q.t.slice(0, j) }, { t: g.w, g }, { t: q.t.slice(j + g.w.length) }].filter((z) => z.t); });
          const note = mine.find((g) => g.note);
          return <React.Fragment key={i}>
            <Write at={lineAt(i)} dur={Math.min(40, 14 + line.length * 0.8)} style={{ fontFamily: font, fontStyle: en ? "italic" : "normal", fontSize: size, color: K.chalk, lineHeight: 1.35, paddingLeft: (p.s.indent || [])[i] ? 70 : 0 }}>
              {parts.map((q, j) => { if (!q.g) return <span key={j}>{q.t}</span>; const c = ccol(q.g.c, K.yellow), t0 = glowAt(q.g.k), o = interpolate(f, [t0, t0 + 10], [0, 1], clamp);
                return <span key={j} style={{ position: "relative", display: "inline-block", color: o > 0.5 ? c : K.chalk, textShadow: o > 0 ? `0 0 ${18 * o}px ${c}, ${chalkShadow}` : chalkShadow, transform: `scale(${1 + 0.06 * o * (1 + Math.sin((f - t0) / 8)) / 2})` }}>{q.t}
                  <span style={{ position: "absolute", left: 0, bottom: -4, height: 4, width: `${100 * interpolate(f, [t0 + 6, t0 + 18], [0, 1], { ...clamp, easing: ease })}%`, background: c, borderRadius: 3 }} /></span>; })}
            </Write>
            {gl.length ? <div>{note && <Fade at={glowAt(note.k) + 10}><div style={{ display: "flex", gap: 14, alignItems: "baseline", borderLeft: `5px solid ${ccol(note.c, K.yellow)}`, padding: "6px 18px", background: "rgba(10,20,14,.32)", borderRadius: "0 14px 14px 0" }}>
              <span style={{ fontFamily: font, fontWeight: 700, fontSize: 34, color: ccol(note.c, K.yellow), whiteSpace: "nowrap" }}>{note.w}</span>
              <span style={{ fontFamily: BN, fontSize: 30, color: K.chalk, lineHeight: 1.3 }}>= {note.note}</span></div></Fade>}</div> : null}
          </React.Fragment>;
        })}
      </div>
      {p.s.note && <Fade at={v(p, 0.88)} style={{ textAlign: "center", marginTop: 10 }}><span style={{ fontFamily: HAND, fontSize: 40, color: K.green }}>{p.s.note}</span></Fade>}
    </Box>
  );
};

const SQuote: React.FC<P> = (p) => {
  const f = useCurrentFrame();
  const t = String(p.s.text || ""), en = p.s.lang === "en" || !isBn(t), font = en ? "STIX" : SERIF, w = p.s.w as string | undefined;
  const g = w ? interpolate(f, [v(p, 0.55), v(p, 0.62)], [0, 1], clamp) : 0, c = ccol(p.s.c, K.yellow);
  const parts = w && t.includes(w) ? [t.slice(0, t.indexOf(w)), w, t.slice(t.indexOf(w) + w.length)] : [t];
  return (
    <Box style={{ alignItems: "center", justifyContent: "center", textAlign: "center" }}>
      {p.s.head && <Head t={p.s.head} />}
      <div style={{ position: "relative", maxWidth: 1400, padding: "20px 90px" }}>
        <div style={{ position: "absolute", left: -10, top: -90, fontFamily: "STIX", fontSize: 260, color: K.yellow, opacity: 0.35 * interpolate(f, [2, 12], [0, 1], clamp) }}>“</div>
        <div style={{ position: "absolute", right: -10, bottom: -190, fontFamily: "STIX", fontSize: 260, color: K.yellow, opacity: 0.35 * interpolate(f, [v(p, 0.4), v(p, 0.45)], [0, 1], clamp) }}>”</div>
        <Write at={8} dur={Math.min(70, 20 + t.length)} style={{ fontFamily: font, fontStyle: en ? "italic" : "normal", fontSize: t.length > 90 ? 54 : 66, color: K.chalk, lineHeight: 1.4 }}>
          {parts.map((x, i) => i === 1 ? <span key={i} style={{ color: g > 0.5 ? c : K.chalk, textShadow: `0 0 ${20 * g}px ${c}` }}>{x}</span> : <span key={i}>{x}</span>)}</Write>
      </div>
      {p.s.by && <Fade at={v(p, 0.42)} style={{ marginTop: 40 }}><span style={{ fontFamily: HAND, fontSize: 46, color: K.yellow }}>— {p.s.by}</span></Fade>}
      {p.s.note && <Fade at={v(p, 0.7)} style={{ marginTop: 34 }}><div style={{ fontFamily: BN, fontSize: 36, color: K.dim, maxWidth: 1300, lineHeight: 1.5, border: `2px dashed ${K.faint}`, borderRadius: 16, padding: "12px 30px" }}>{plain(p.s.note)}</div></Fade>}
    </Box>
  );
};

/* ---------- grammar: sentence → coloured chips (role under each); chips glide to show a transformation ---------- */
const ROLE: Record<string, { c: string; bn: string; en: string }> = {
  s: { c: K.yellow, bn: "কর্তা", en: "Subject" }, v: { c: K.pink, bn: "ক্রিয়া", en: "Verb" }, o: { c: K.blue, bn: "কর্ম", en: "Object" }, a: { c: K.green, bn: "বিশেষণ", en: "Adjective" },
  d: { c: K.orange, bn: "ক্রিয়া-বিশেষণ", en: "Adverb" }, x: { c: K.dim, bn: "", en: "" }, p: { c: K.chalk, bn: "", en: "" }, r: { c: K.red, bn: "", en: "" } };
type Chip = { t: string; r?: string; k?: string; from?: number; lab?: string };
const chipOf = (x: any): Chip => { if (typeof x === "object" && x) return x; const s = String(x); const m = s.match(/^(.*)\|([a-z])$/); return m ? { t: m[1], r: m[2] } : { t: s }; };
const SGrammar: React.FC<P> = (p) => {
  const f = useCurrentFrame();
  const rows: Chip[][] = (p.s.rows || []).map((r: any[]) => r.map(chipOf)), n = rows.length, en = p.s.lang === "en";
  const roles = { ...ROLE } as any; for (const [k, lab] of Object.entries(p.s.roles || {})) roles[k] = { ...(roles[k] || { c: K.chalk }), bn: lab, en: lab };
  const all = rows.flat().map((c) => c.t).join(""), size = p.s.size || (all.length > 70 ? 46 : 56), font = isBn(all) ? BN : BN;
  const PADX = 22, GAPX = 18;
  const lay = rows.map((r) => { const ws = r.map((c) => Math.max(twf(c.t, size, font), c.r && roles[c.r]?.[en ? "en" : "bn"] ? twf(c.lab || roles[c.r][en ? "en" : "bn"], 24, BN) : 0) + PADX * 2 * (!c.r || c.r === "p" ? 0.25 : 1));
    const W = ws.reduce((a, b) => a + b, 0) + GAPX * (r.length - 1); let x = -W / 2; return r.map((c, i) => { const o = { c, x, w: ws[i] }; x += ws[i] + GAPX; return o; }); });
  const links: number[][] = [];
  for (let k = 1; k < n; k++) { const used = new Set<number>(); links[k] = rows[k].map((c) => {
    if (typeof c.from === "number") return c.from;
    const key = c.k ?? c.t; const j = rows[k - 1].findIndex((u, jj) => !used.has(jj) && (u.k ?? u.t) === key); if (j >= 0) used.add(j); return j; }); }
  const at = (i: number) => v(p, (p.s.times && p.s.times[i] !== undefined) ? p.s.times[i] : 0.06 + (0.56 * i) / Math.max(1, n - 1 || 1));
  let k = 0; for (let i = 0; i < n; i++) if (f >= at(i)) k = i;
  const tr = interpolate(f, [at(k), at(k) + 26], [0, 1], { ...clamp, easing: Easing.inOut(Easing.cubic) });
  const H = size * 1.6;
  const chip = (o: { c: Chip; x: number; w: number }, x: number, y: number, op: number, sc: number, key: string, lab: boolean) => { const R = o.c.r ? roles[o.c.r] : null, c = R ? R.c : K.chalk, bare = !o.c.r || o.c.r === "p";
    return <div key={key} style={{ position: "absolute", left: `calc(50% + ${x}px)`, top: y, width: o.w, opacity: op, transform: `scale(${sc})`, transformOrigin: "center", display: "flex", flexDirection: "column", alignItems: "center" }}>
      <div style={{ width: "100%", height: H, boxSizing: "border-box", display: "grid", placeItems: "center", borderRadius: 18, border: bare ? "none" : `3px solid ${c}`, background: bare ? "transparent" : c + "26", fontFamily: font, fontWeight: 600, fontSize: size, color: bare ? K.chalk : c, textShadow: chalkShadow, whiteSpace: "nowrap" }}>{o.c.t}</div>
      {lab && R && (o.c.lab || R[en ? "en" : "bn"]) && <div style={{ marginTop: 10, fontFamily: BN, fontSize: 24, color: c, whiteSpace: "nowrap" }}>{o.c.lab || R[en ? "en" : "bn"]}</div>}
    </div>; };
  const rl = (p.s.labels || [])[k];
  return (
    <Box style={{ alignItems: "center" }}>
      {p.s.head && <Head t={p.s.head} />}
      <div style={{ flex: 1, width: "100%", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", marginTop: -60 }}>
      {k > 0 && <div style={{ position: "relative", width: "100%", height: H * 0.6, opacity: 0.45 * tr, marginTop: 6 }}>
        <div style={{ position: "absolute", left: "50%", transform: "translateX(-50%) scale(.6)", transformOrigin: "top center", whiteSpace: "nowrap", fontFamily: font, fontSize: size, color: K.dim }}>
          {(p.s.labels || [])[k - 1] ? <span style={{ fontFamily: HAND, color: K.dim }}>{(p.s.labels || [])[k - 1]}: </span> : null}{rows[k - 1].map((c) => c.t).join(" ")}</div></div>}
      {rl && <Fade key={"l" + k} at={at(k)} style={{ marginTop: k > 0 ? 10 : 50 }}><span style={{ fontFamily: HAND, fontSize: 40, color: K.yellow, border: `2px solid ${K.yellow}`, borderRadius: 999, padding: "2px 26px" }}>{rl}</span></Fade>}
      <div style={{ position: "relative", width: "100%", height: H + 60, marginTop: 40 }}>
        {k > 0 && lay[k - 1].map((o, j) => links[k].includes(j) ? null : chip(o, o.x, 0, 1 - tr, 1 - 0.3 * tr, "o" + j, false))}
        {lay[k].map((o, i) => {
          const j = k > 0 ? links[k][i] : -1, prev = j >= 0 ? lay[k - 1][j] : null;
          const fromX = prev ? prev.x + (prev.w - o.w) / 2 : o.x, x = prev ? lerp(fromX, o.x, tr) : o.x;
          const lift = prev && Math.abs(fromX - o.x) > 4 ? -Math.sin(Math.PI * tr) * H * 0.75 * (i % 2 ? -0.6 : 1) : 0;
          const op = k === 0 ? interpolate(f, [at(0) + i * 5, at(0) + i * 5 + 10], [0, 1], clamp) : prev ? 1 : tr;
          return chip(o, x, lift + (!prev && k > 0 ? 26 * (1 - tr) : 0), op, prev ? 1 : 0.8 + 0.2 * (k === 0 ? 1 : tr), "c" + i, k === 0 ? f > at(0) + 20 + i * 5 : tr > 0.7);
        })}
      </div>
      {(p.s.notes || [])[k] && <Fade key={k} at={at(k) + 24} style={{ marginTop: 34 }}><div style={{ fontFamily: BN, fontSize: 38, color: K.green, textAlign: "center", maxWidth: 1400, lineHeight: 1.45 }}><Txt t={p.s.notes[k]} size={38} color={K.green} /></div></Fade>}
      </div>
    </Box>
  );
};

/* ---------- ledger: journal rows fill in (engine adds the totals and checks Dr = Cr) or T-accounts that balance ---------- */
type Side = string | [string, number][];
const SLedger: React.FC<P> = (p) => {
  const f = useCurrentFrame(); const { fps } = useVideoConfig();
  const en = p.s.lang === "en", T: any[] | undefined = p.s.t;
  if (T && T.length) {
    const n = T.length;
    return (
      <Box>
        {p.s.head && <Head t={p.s.head} />}
        <div style={{ display: "flex", gap: 60, flex: 1, justifyContent: "center" }}>
          {T.map((acc, ai) => {
            const dr: [string, number][] = acc.dr || [], cr: [string, number][] = acc.cr || [], sd = dr.reduce((a, x) => a + x[1], 0), sc = cr.reduce((a, x) => a + x[1], 0), tot = Math.max(sd, sc);
            const bal = Math.abs(sd - sc), balOn: "dr" | "cr" | null = sd === sc ? null : sd < sc ? "dr" : "cr", balLab = acc.bal || (en ? "Balance c/d" : "উদ্বৃত্ত (গ/নি)");
            const lines = Math.max(dr.length, cr.length) + (balOn ? 1 : 0), base = v(p, 0.06 + ai * 0.08), step = (v(p, 0.66) - base) / Math.max(1, dr.length + cr.length);
            const tAt = v(p, 0.74 + ai * 0.04), bAt = v(p, 0.7), W = n > 1 ? 740 : 1100;
            const row = (x: [string, number], i: number, at: number, hl?: boolean) => <Fade key={i} at={at}><div style={{ height: 58, boxSizing: "border-box", display: "flex", alignItems: "center", justifyContent: "space-between", gap: 14, fontFamily: BN, fontSize: 32, color: hl ? K.yellow : K.chalk, padding: "0 10px", background: hl ? "rgba(255,229,138,.12)" : "transparent", borderRadius: 8 }}>
              <span style={{ whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>{x[0]}</span><span style={{ fontWeight: 600 }}>{money(x[1])}</span></div></Fade>;
            return <div key={ai} style={{ width: W, display: "flex", flexDirection: "column" }}>
              <Write at={base} dur={16} style={{ textAlign: "center", fontFamily: SERIF, fontSize: 44, color: K.yellow, paddingBottom: 8 }}>{acc.name}</Write>
              <div style={{ height: 5, background: K.chalk, borderRadius: 3, transform: `scaleX(${interpolate(f, [base, base + 14], [0, 1], clamp)})` }} />
              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", position: "relative", paddingBottom: 14 }}>
                <div style={{ position: "absolute", left: "50%", top: 0, width: 5, marginLeft: -2.5, height: `${100 * interpolate(f, [base + 8, base + 22], [0, 1], clamp)}%`, background: K.chalk, borderRadius: 3 }} />
                {[["dr", dr], ["cr", cr]].map(([side, list]: any, si) => <div key={side} style={{ padding: si ? "6px 0 0 18px" : "6px 18px 0 0" }}>
                  <div style={{ fontFamily: HAND, fontSize: 30, color: K.dim, textAlign: "center", marginBottom: 6 }}>{side === "dr" ? (en ? "Debit" : "ডেবিট") : (en ? "Credit" : "ক্রেডিট")}</div>
                  {list.map((x: [string, number], i: number) => row(x, i, base + step * (si ? dr.length + i : i)))}
                  {balOn === side && row([balLab, bal], 99, bAt, true)}
                  {Array.from({ length: lines - list.length - (balOn === side ? 1 : 0) }, (_, i) => <div key={"e" + i} style={{ height: 58 }} />)}
                  <Fade at={tAt}><div style={{ marginTop: 8, borderTop: `3px solid ${K.chalk}`, borderBottom: `7px double ${K.chalk}`, display: "flex", justifyContent: "space-between", padding: "4px 10px", fontFamily: BN, fontWeight: 700, fontSize: 34, color: K.green }}>
                    <span>{en ? "Total" : "মোট"}</span><span>{money(tot)}</span></div></Fade>
                </div>)}
              </div>
              {balOn && <Fade at={tAt + 16} style={{ textAlign: "center", marginTop: 10 }}><span style={{ fontFamily: BN, fontSize: 30, color: K.dim }}>{balOn === "dr" ? (en ? "Credit side is bigger → credit balance" : "ক্রেডিট দিক বড় → ক্রেডিট উদ্বৃত্ত") : (en ? "Debit side is bigger → debit balance" : "ডেবিট দিক বড় → ডেবিট উদ্বৃত্ত")} {money(bal)}</span></Fade>}
            </div>;
          })}
        </div>
      </Box>
    );
  }
  const R: any[] = p.s.rows || [], n = R.length;
  const norm = (x: Side, amt: number): [string, number][] => (Array.isArray(x) ? x : [[String(x ?? ""), amt]]);
  const ents = R.map((r) => ({ date: r.date, dr: norm(r.dr, r.amt), cr: norm(r.cr, r.amt), why: r.why }));
  const sd = ents.reduce((a, e) => a + e.dr.reduce((b, x) => b + x[1], 0), 0), sc = ents.reduce((a, e) => a + e.cr.reduce((b, x) => b + x[1], 0), 0), ok = Math.abs(sd - sc) < 0.005;
  const nLines = ents.reduce((a, e) => a + e.dr.length + e.cr.length + (e.why ? 1 : 0), 0), fs = nLines > 11 ? 28 : nLines > 8 ? 31 : 34, lh = fs * 1.5;
  const cols = "180px 1fr 230px 230px", hdr = en ? ["Date", "Particulars", "Debit (Tk)", "Credit (Tk)"] : ["তারিখ", "হিসাবের নাম ও ব্যাখ্যা", "ডেবিট (টাকা)", "ক্রেডিট (টাকা)"];
  const tAt = v(p, 0.78), stamp = pop(f, fps, v(p, 0.84));
  const cell: React.CSSProperties = { fontFamily: BN, fontSize: fs, color: K.chalk, lineHeight: `${lh}px`, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" };
  return (
    <Box>
      {p.s.head && <Head t={p.s.head} />}
      <div style={{ position: "relative", border: `3px solid ${K.chalk}`, borderRadius: 10, background: "rgba(10,20,14,.22)" }}>
        <div style={{ display: "grid", gridTemplateColumns: cols, borderBottom: `3px solid ${K.chalk}` }}>
          {hdr.map((h, i) => <Write key={i} at={2 + i * 3} dur={12} style={{ ...cell, fontFamily: HAND, color: K.yellow, padding: "6px 16px", textAlign: i >= 2 ? "right" : "left", borderLeft: i ? `2px solid ${K.faint}` : "none" }}>{h}</Write>)}
        </div>
        {ents.map((e, i) => { const a = at01(p, i, n, 0.06, 0.7), st = (at01(p, i + 1, n, 0.06, 0.7) - a) / (e.dr.length + e.cr.length + 1);
          return <div key={i} style={{ display: "grid", gridTemplateColumns: cols, borderBottom: `1.5px dashed ${K.faint}` }}>
            <Write at={a} dur={10} style={{ ...cell, padding: "4px 16px", color: K.dim }}>{bn(e.date ?? "")}</Write>
            <div style={{ padding: "4px 16px", borderLeft: `2px solid ${K.faint}` }}>
              {e.dr.map((x, j) => <Write key={"d" + j} at={a + st * j} dur={14} style={{ ...cell, display: "flex", justifyContent: "space-between", gap: 10 }}><span>{x[0]}</span><span style={{ color: K.dim }}>{en ? "Dr." : "ডে."}</span></Write>)}
              {e.cr.map((x, j) => <Write key={"c" + j} at={a + st * (e.dr.length + j)} dur={14} style={{ ...cell, paddingLeft: 60 }}>{en ? "To " : ""}{x[0]}</Write>)}
              {e.why && <Fade at={a + st * (e.dr.length + e.cr.length)}><div style={{ ...cell, fontSize: fs * 0.8, color: K.dim, whiteSpace: "normal" }}>({e.why})</div></Fade>}
            </div>
            <div style={{ borderLeft: `2px solid ${K.faint}`, padding: "4px 16px", textAlign: "right" }}>{e.dr.map((x, j) => <Fade key={j} at={a + st * j + 8}><div style={{ ...cell, color: K.yellow, fontWeight: 600 }}>{money(x[1])}</div></Fade>)}</div>
            <div style={{ borderLeft: `2px solid ${K.faint}`, padding: "4px 16px", textAlign: "right" }}>{e.dr.map((_, j) => <div key={j} style={{ height: lh }} />)}{e.cr.map((x, j) => <Fade key={j} at={a + st * (e.dr.length + j) + 8}><div style={{ ...cell, color: K.blue, fontWeight: 600 }}>{money(x[1])}</div></Fade>)}</div>
          </div>; })}
        <Fade at={tAt}><div style={{ display: "grid", gridTemplateColumns: cols, borderTop: `3px solid ${K.chalk}` }}>
          <div /><div style={{ ...cell, padding: "6px 16px", fontWeight: 700, borderLeft: `2px solid ${K.faint}` }}>{en ? "Total" : "মোট"}</div>
          <div style={{ ...cell, padding: "6px 16px", textAlign: "right", fontWeight: 700, color: ok ? K.green : K.red, borderLeft: `2px solid ${K.faint}`, borderBottom: `6px double ${ok ? K.green : K.red}` }}>{money(sd)}</div>
          <div style={{ ...cell, padding: "6px 16px", textAlign: "right", fontWeight: 700, color: ok ? K.green : K.red, borderLeft: `2px solid ${K.faint}`, borderBottom: `6px double ${ok ? K.green : K.red}` }}>{money(sc)}</div></div></Fade>
        {stamp > 0.01 && <div style={{ position: "absolute", right: 40, bottom: -46, transform: `rotate(-8deg) scale(${Math.min(1.1, stamp)})`, fontFamily: HAND, fontSize: 40, color: ok ? K.green : K.red, border: `4px solid ${ok ? K.green : K.red}`, borderRadius: 14, padding: "0 22px", background: "rgba(10,20,14,.85)" }}>
          {ok ? (en ? "✓ Debit = Credit" : "✓ ডেবিট = ক্রেডিট") : (en ? "✗ Not balanced!" : "✗ মেলেনি!")}</div>}
      </div>
      {p.s.note && <Fade at={v(p, 0.88)} style={{ marginTop: 56 }}><div style={{ fontFamily: BN, fontSize: 34, color: K.dim }}>{plain(p.s.note)}</div></Fade>}
    </Box>
  );
};

/* ---------- cycle / flow: nodes + animated arrows, a glowing token keeps travelling ---------- */
const NodeCard: React.FC<{ n: any; c: string; w: number; act: number; small?: boolean }> = ({ n, c, w, act, small }) => (
  <div style={{ width: w, boxSizing: "border-box", display: "flex", alignItems: "center", gap: 14, padding: small ? "12px 16px" : "16px 20px", borderRadius: 22, border: `${act > 0.5 ? 4 : 3}px solid ${act > 0.5 ? c : K.chalk}`, background: act > 0.5 ? c + "22" : "rgba(10,20,14,.45)", boxShadow: act > 0.5 ? `0 0 ${24 * act}px ${c}66` : "none" }}>
    {n.icon && <IconBox n={n.icon} s={small ? 50 : 60} c={c} />}
    <div style={{ minWidth: 0 }}><div style={{ fontFamily: BN, fontWeight: 700, fontSize: small ? 30 : (n.t || "").length > 14 ? 32 : 36, color: K.chalk, lineHeight: 1.2 }}>{n.t}</div>
      {n.d && <div style={{ fontFamily: BN, fontSize: small ? 22 : 25, color: K.dim, lineHeight: 1.3, marginTop: 4 }}>{n.d}</div>}</div>
  </div>
);
const SCycle: React.FC<P> = (p) => {
  const f = useCurrentFrame(); const { fps } = useVideoConfig();
  const N: any[] = p.s.nodes || [], n = N.length, E: string[] = p.s.e || [];
  const W = 1640, H = p.s.head ? 650 : 740, cx = W / 2, cy = H / 2 + 6, rx = n <= 2 ? 520 : 560, ry = n <= 2 ? 190 : H / 2 - 92;
  const ang = (i: number) => (n === 2 ? (i ? 0 : Math.PI) : -Math.PI / 2 + (2 * Math.PI * i) / n), pt = (a: number): [number, number] => [cx + rx * Math.cos(a), cy + ry * Math.sin(a)];
  const nAt = (i: number) => at01(p, i, n, 0.06, 0.56), eAt = (i: number) => nAt(i) + 12;
  const loopStart = v(p, 0.66), per = Math.max(60, fps * (p.s.period || 1.2) * n);
  const tok = f > loopStart ? ((f - loopStart) % per) / per : -1, tokA = ang(0) + (n === 2 ? (tok < 0 ? 0 : tok * 2 * Math.PI) : tok * 2 * Math.PI), cur = tok < 0 ? -1 : Math.floor(tok * n + 0.5) % n;
  const cw = n >= 6 ? 300 : 330, gap = n === 2 ? 0.42 : Math.min(0.42, Math.PI / n * 0.62);
  return (
    <Box>
      {p.s.head && <Head t={p.s.head} />}
      <div style={{ position: "relative", height: H }}>
        <svg width={W} height={H} style={{ position: "absolute", left: 0, top: 0, overflow: "visible" }}>
          <defs><marker id="cah" viewBox="0 0 10 10" refX="7" refY="5" markerWidth="5" markerHeight="5" orient="auto"><path d="M0 0 L10 5 L0 10 z" fill={K.chalk} /></marker></defs>
          {N.map((_, i) => { const a0 = ang(i) + (n === 2 ? (i ? 1 : 1) * gap : gap), a1 = (n === 2 ? ang(i) + Math.PI : ang((i + 1) % n) + (i === n - 1 ? 2 * Math.PI : 0)) - gap;
            const steps = 40, d = Array.from({ length: steps + 1 }, (_, k) => { const a = lerp(a0, a1, k / steps); const [x, y] = pt(a); return `${k ? "L" : "M"}${x.toFixed(1)} ${y.toFixed(1)}`; }).join("");
            const t = interpolate(f, [eAt(i), eAt(i) + 22], [0, 1], { ...clamp, easing: Easing.inOut(Easing.quad) }), [mx, my] = pt((a0 + a1) / 2), out = 1.16;
            const c = ccol(N[i].c, [K.yellow, K.green, K.blue, K.pink, K.orange, K.chalk][i % 6]);
            return <g key={i}><path d={d} fill="none" stroke={c} strokeWidth={6} strokeLinecap="round" markerEnd={t > 0.97 ? "url(#cah)" : undefined} opacity={0.9} {...drawn(t)} />
              {E[i] && <text x={cx + (mx - cx) * out} y={cy + (my - cy) * out + 10} textAnchor="middle" fontFamily={BN} fontSize={28} fontWeight={600} fill={c} opacity={interpolate(t, [0.7, 1], [0, 1], clamp)} style={{ textShadow: chalkShadow }}>{E[i]}</text>}</g>; })}
          {tok >= 0 && (() => { const [x, y] = pt(tokA); return <g><circle cx={x} cy={y} r={26} fill={K.yellow} opacity={0.25} /><circle cx={x} cy={y} r={12} fill={K.yellow} /></g>; })()}
        </svg>
        {p.s.center && <Fade at={v(p, 0.04)} style={{ position: "absolute", left: cx - 260, width: 520, top: cy - 50, textAlign: "center" }}>
          <div style={{ fontFamily: HAND, fontSize: (p.s.center || "").length > 14 ? 44 : 54, color: K.yellow, lineHeight: 1.2 }}>{p.s.center}</div>{p.s.sub && <div style={{ fontFamily: BN, fontSize: 28, color: K.dim, marginTop: 6 }}>{p.s.sub}</div>}</Fade>}
        {N.map((nd, i) => { const [x, y] = pt(ang(i)), a = pop(f, fps, nAt(i)), c = ccol(nd.c, [K.yellow, K.green, K.blue, K.pink, K.orange, K.chalk][i % 6]);
          return <div key={i} style={{ position: "absolute", left: x - cw / 2, top: y - 56, opacity: Math.min(1, a), transform: `scale(${0.7 + 0.3 * Math.min(1, a)})` }}><NodeCard n={nd} c={c} w={cw} act={cur === i ? 1 : 0} small={n >= 6} /></div>; })}
      </div>
      {p.s.note && <Fade at={v(p, 0.86)} style={{ position: "absolute", left: 0, right: 0, bottom: -30, textAlign: "center" }}><span style={{ fontFamily: BN, fontSize: 34, color: K.green }}>{plain(p.s.note)}</span></Fade>}
    </Box>
  );
};
const SFlow: React.FC<P> = (p) => {
  const f = useCurrentFrame(); const { fps } = useVideoConfig();
  const N: any[] = p.s.nodes || [], n = N.length, E: string[] = p.s.e || [];
  const per = n <= 3 ? n : Math.ceil(n / 2), rowsN = Math.ceil(n / per), W = 1640, gapX = per <= 2 ? 240 : 200, cw = Math.min(420, (W - gapX * (per - 1)) / per);
  const H = p.s.head ? 650 : 740, rowH = rowsN === 1 ? 0 : 290, y0 = rowsN === 1 ? H / 2 - 60 : H / 2 - 60 - rowH / 2;
  const pos = (i: number): [number, number] => { const r = Math.floor(i / per), c = i % per, cc = r % 2 ? per - 1 - c : c; const rowW = per * cw + (per - 1) * gapX; return [(W - rowW) / 2 + cc * (cw + gapX), y0 + r * rowH]; };
  const nAt = (i: number) => at01(p, i, n, 0.06, 0.62), loopStart = v(p, 0.7), period = Math.max(45, fps * 1.1 * (n - 1));
  const tok = f > loopStart ? ((f - loopStart) % period) / period : -1, segF = tok * (n - 1), si = Math.min(n - 2, Math.floor(segF)), st = segF - si;
  const ctr = (i: number): [number, number] => { const [x, y] = pos(i); return [x + cw / 2, y + 58]; };
  const edge = (i: number) => { const A = pos(i), B = pos(i + 1), sameRow = Math.floor(i / per) === Math.floor((i + 1) / per);
    if (sameRow) { const ltr = B[0] > A[0]; return { x1: ltr ? A[0] + cw + 10 : A[0] - 10, y1: A[1] + 58, x2: ltr ? B[0] - 10 : B[0] + cw + 10, y2: B[1] + 58 }; }
    return { x1: A[0] + cw / 2, y1: A[1] + 130, x2: B[0] + cw / 2, y2: B[1] - 12 }; };
  return (
    <Box>
      {p.s.head && <Head t={p.s.head} />}
      <div style={{ position: "relative", height: H }}>
        <svg width={W} height={H} style={{ position: "absolute", left: 0, top: 0, overflow: "visible" }}>
          <defs><marker id="fah" viewBox="0 0 10 10" refX="7" refY="5" markerWidth="5" markerHeight="5" orient="auto"><path d="M0 0 L10 5 L0 10 z" fill={K.chalk} /></marker></defs>
          {N.slice(0, -1).map((_, i) => { const e = edge(i), t = interpolate(f, [nAt(i + 1) - 10, nAt(i + 1) + 8], [0, 1], { ...clamp, easing: Easing.inOut(Easing.quad) }), vert = e.x1 === e.x2;
            return <g key={i}><line x1={e.x1} y1={e.y1} x2={e.x2} y2={e.y2} stroke={K.chalk} strokeWidth={6} strokeLinecap="round" markerEnd={t > 0.95 ? "url(#fah)" : undefined} {...drawn(t)} />
              {E[i] && <text x={(e.x1 + e.x2) / 2 + (vert ? 22 : 0)} y={(e.y1 + e.y2) / 2 + (vert ? 10 : 46)} textAnchor={vert ? "start" : "middle"} fontFamily={BN} fontSize={26} fontWeight={600} fill={K.yellow} opacity={interpolate(t, [0.6, 1], [0, 1], clamp)}>{E[i]}</text>}</g>; })}
          {tok >= 0 && n > 1 && (() => { const A = ctr(si), B = ctr(si + 1), e = edge(si), x = lerp(e.x1, e.x2, st), y = lerp(e.y1, e.y2, st); void A; void B; return <g><circle cx={x} cy={y} r={24} fill={K.yellow} opacity={0.25} /><circle cx={x} cy={y} r={11} fill={K.yellow} /></g>; })()}
        </svg>
        {N.map((nd, i) => { const [x, y] = pos(i), a = pop(f, fps, nAt(i)), c = ccol(nd.c, [K.yellow, K.green, K.blue, K.pink, K.orange, K.chalk][i % 6]), act = tok >= 0 ? (Math.round(segF) === i ? 1 : 0) : (f >= nAt(i) && (i === n - 1 || f < nAt(i + 1)) ? 1 : 0);
          return <div key={i} style={{ position: "absolute", left: x, top: y, opacity: Math.min(1, a), transform: `translateY(${(1 - Math.min(1, a)) * 30}px)` }}>
            <div style={{ position: "absolute", left: -14, top: -18, width: 40, height: 40, borderRadius: "50%", background: c, color: K.board, display: "grid", placeItems: "center", fontFamily: BN, fontWeight: 700, fontSize: 24, zIndex: 2 }}>{bn(i + 1)}</div>
            <NodeCard n={nd} c={c} w={cw} act={act} small={cw < 300} /></div>; })}
      </div>
      {p.s.note && <Fade at={v(p, 0.86)} style={{ position: "absolute", left: 0, right: 0, bottom: -30, textAlign: "center" }}><span style={{ fontFamily: BN, fontSize: 34, color: K.green }}>{plain(p.s.note)}</span></Fade>}
    </Box>
  );
};

/* ---------- mindmap: centre topic, branches grow out (revision) ---------- */
const SMindmap: React.FC<P> = (p) => {
  const f = useCurrentFrame(); const { fps } = useVideoConfig();
  const B: any[] = p.s.branches || [], n = B.length, W = 1640, H = 770, cx = W / 2, cy = H / 2 + 10;
  const ang = (i: number) => (n <= 4 ? [-150, -30, 150, 30, 90, -90][i] : -90 + (360 * i) / n + (n % 2 ? 0 : 180 / n)) * Math.PI / 180;
  const rx = 560, ry = 270, bAt = (i: number) => at01(p, i, n, 0.12, 0.78);
  const cA = pop(f, fps, v(p, 0.02)), cw = n >= 6 ? 330 : 360;
  return (
    <Box style={{ top: 120, bottom: 150 }}>
      <svg width={W} height={H} style={{ position: "absolute", left: 0, top: 0, overflow: "visible" }}>
        {B.map((b, i) => { const a = ang(i), x = cx + rx * Math.cos(a), y = cy + ry * Math.sin(a), c = ccol(b.c, [K.yellow, K.pink, K.blue, K.green, K.orange, K.chalk][i % 6]);
          const t = interpolate(f, [bAt(i), bAt(i) + 18], [0, 1], { ...clamp, easing: ease }), mx = cx + (x - cx) * 0.55, my = cy + (y - cy) * 0.2;
          return <path key={i} d={`M${cx} ${cy} Q${mx} ${my} ${x} ${y}`} fill="none" stroke={c} strokeWidth={9} strokeLinecap="round" opacity={0.85} {...drawn(t)} />; })}
      </svg>
      <div style={{ position: "absolute", left: cx - 210, top: cy - 90, width: 420, height: 180, borderRadius: "50%", border: `5px solid ${K.yellow}`, background: "#2E4A33", display: "grid", placeItems: "center", textAlign: "center",
        transform: `scale(${Math.min(1.05, cA)}) rotate(${-1.5}deg)`, boxShadow: `0 0 40px rgba(255,229,138,${0.15 + 0.1 * Math.sin(f / 10)})` }}>
        <div style={{ fontFamily: HAND, fontSize: (p.s.center || "").length > 12 ? 46 : 58, color: K.yellow, lineHeight: 1.15, padding: "0 26px" }}>{p.s.center}</div></div>
      {B.map((b, i) => { const a = ang(i), x = cx + rx * Math.cos(a), y = cy + ry * Math.sin(a), c = ccol(b.c, [K.yellow, K.pink, K.blue, K.green, K.orange, K.chalk][i % 6]), s = pop(f, fps, bAt(i) + 12), items: string[] = b.items || [];
        return <div key={i} style={{ position: "absolute", left: Math.max(0, Math.min(W - cw, x - cw / 2)), top: y - 50 - (items.length ? 16 * items.length : 0), width: cw, opacity: Math.min(1, s), transform: `scale(${0.6 + 0.4 * Math.min(1, s)})`,
          border: `3px solid ${c}`, borderRadius: 20, background: "#183024", padding: "12px 20px", boxShadow: "0 10px 30px rgba(0,0,0,.25)" }}>
          <div style={{ display: "flex", alignItems: "center", gap: 12 }}>{b.icon && <IconBox n={b.icon} s={46} c={c} />}<div style={{ fontFamily: BN, fontWeight: 700, fontSize: 34, color: c, lineHeight: 1.2 }}>{b.t}</div></div>
          {items.map((x, k) => <Fade key={k} at={bAt(i) + 22 + k * 7}><div style={{ fontFamily: BN, fontSize: 26, color: K.chalk, lineHeight: 1.35, marginTop: 4 }}>• {plain(x)}</div></Fade>)}
        </div>; })}
    </Box>
  );
};

/* ---------- cards: 2–4 flip cards (term → meaning, person → contribution) ---------- */
const SCards: React.FC<P> = (p) => {
  const f = useCurrentFrame(); const { fps } = useVideoConfig();
  const C: any[] = p.s.cards || [], n = C.length, w = Math.min(470, (1640 - 40 * (n - 1)) / n), h = n <= 2 ? 500 : 470;
  return (
    <Box>
      {p.s.head && <Head t={p.s.head} />}
      <div style={{ display: "flex", gap: 40, justifyContent: "center", alignItems: "center", flex: 1, perspective: 2200 }}>
        {C.map((cd, i) => { const c = ccol(cd.c, [K.yellow, K.pink, K.blue, K.green][i % 4]), inA = pop(f, fps, 6 + i * 6), fl = v(p, cd.at ?? 0.22 + (0.6 * i) / Math.max(1, n));
          const rot = interpolate(f, [fl, fl + 22], [0, 180], { ...clamp, easing: Easing.inOut(Easing.cubic) }), lift = Math.sin((rot / 180) * Math.PI) * 40;
          const face: React.CSSProperties = { position: "absolute", inset: 0, borderRadius: 26, backfaceVisibility: "hidden", WebkitBackfaceVisibility: "hidden" as any, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", textAlign: "center", padding: 34, boxSizing: "border-box" };
          return <div key={i} style={{ width: w, height: h, position: "relative", transformStyle: "preserve-3d", transform: `translateY(${(1 - Math.min(1, inA)) * 60 - lift}px) rotateY(${rot}deg) rotateZ(${(i - (n - 1) / 2) * 1.2}deg)`, opacity: Math.min(1, inA) }}>
            <div style={{ ...face, border: `4px solid ${c}`, background: "rgba(10,20,14,.5)" }}>
              {cd.icon && <div style={{ marginBottom: 18 }}><IconBox n={cd.icon} s={110} c={c} /></div>}
              <div style={{ fontFamily: isBn(cd.front || "") ? SERIF : "STIX", fontSize: (cd.front || "").length > 12 ? 52 : 64, color: c, lineHeight: 1.2, textShadow: chalkShadow }}>{cd.front}</div>
              {cd.sub && <div style={{ fontFamily: BN, fontSize: 28, color: K.dim, marginTop: 14 }}>{cd.sub}</div>}
              <div style={{ position: "absolute", bottom: 20, fontFamily: HAND, fontSize: 26, color: K.dim }}>উল্টে দেখি…</div>
            </div>
            <div style={{ ...face, transform: "rotateY(180deg)", border: `4px solid ${c}`, background: `linear-gradient(160deg, ${c}2e, rgba(10,20,14,.7))` }}>
              <div style={{ fontFamily: HAND, fontSize: 34, color: c, marginBottom: 18 }}>{cd.front}</div>
              <div style={{ fontFamily: BN, fontSize: (cd.back || "").length > 70 ? 30 : 36, color: K.chalk, lineHeight: 1.45 }}>{plain(cd.back || "")}</div>
            </div>
          </div>; })}
      </div>
      {p.s.note && <Fade at={v(p, 0.88)} style={{ textAlign: "center", marginTop: 10 }}><span style={{ fontFamily: HAND, fontSize: 40, color: K.green }}>{p.s.note}</span></Fade>}
    </Box>
  );
};

/* ---------- table: compact comparison, rows appear, highlighted cells get a chalk ring ---------- */
const STable: React.FC<P> = (p) => {
  const f = useCurrentFrame();
  const cols: string[] = p.s.cols || [], rows: string[][] = p.s.rows || [], nr = rows.length, nc = cols.length || (rows[0] || []).length;
  const hl: [number, number][] = p.s.hl || [], hlRow: number | undefined = p.s.hlRow, hlCol: number | undefined = p.s.hlCol;
  const fs = nr > 6 ? 30 : nr > 4 ? 34 : 38, first = p.s.first ?? (nc > 2 ? 1.3 : 1);
  const tpl = Array.from({ length: nc }, (_, i) => (i === 0 ? `${first}fr` : "1fr")).join(" ");
  const rAt = (i: number) => at01(p, i, nr, 0.12, 0.66), hAt = v(p, p.s.hlAt ?? 0.74);
  const isHl = (r: number, c: number) => hl.some(([a, b]) => a === r && b === c) || hlRow === r || hlCol === c;
  return (
    <Box>
      {p.s.head && <Head t={p.s.head} />}
      <div style={{ border: `3px solid ${K.chalk}`, borderRadius: 14, overflow: "hidden", background: "rgba(10,20,14,.25)", clipPath: `inset(0 ${100 - 100 * interpolate(f, [2, 18], [0, 1], { ...clamp, easing: ease })}% 0 0)` }}>
        {cols.length > 0 && <div style={{ display: "grid", gridTemplateColumns: tpl, background: "rgba(255,229,138,.1)", borderBottom: `3px solid ${K.chalk}` }}>
          {cols.map((c, i) => <Write key={i} at={4 + i * 4} dur={14} style={{ fontFamily: HAND, fontSize: fs + 4, color: K.yellow, padding: "10px 22px", borderLeft: i ? `2px solid ${K.faint}` : "none" }}>{c}</Write>)}</div>}
        {rows.map((r, ri) => <div key={ri} style={{ display: "grid", gridTemplateColumns: tpl, borderBottom: ri < nr - 1 ? `1.5px dashed ${K.faint}` : "none", opacity: interpolate(f, [rAt(ri), rAt(ri) + 8], [0, 1], clamp) }}>
          {r.map((x, ci) => { const on = isHl(ri, ci), g = on ? interpolate(f, [hAt + ri * 3, hAt + ri * 3 + 10], [0, 1], clamp) : 0;
            return <div key={ci} style={{ position: "relative", padding: "10px 22px", borderLeft: ci ? `2px solid ${K.faint}` : "none", background: g ? `rgba(255,229,138,${0.14 * g})` : "transparent" }}>
              <Write at={rAt(ri) + ci * 4} dur={16} style={{ fontFamily: ci === 0 && nc > 2 ? HAND : BN, fontSize: ci === 0 && nc > 2 ? fs + 2 : fs, color: g > 0.5 ? K.yellow : ci === 0 && nc > 2 ? K.blue : K.chalk, lineHeight: 1.35 }}><Txt t={x} size={fs} color={g > 0.5 ? K.yellow : undefined} /></Write>
              {g > 0 && <div style={{ position: "absolute", inset: 5, border: `3px solid ${K.yellow}`, borderRadius: 12, opacity: g, transform: `scale(${1.08 - 0.08 * g})`, boxShadow: `0 0 ${16 * g}px rgba(255,229,138,.35)` }} />}
            </div>; })}</div>)}
      </div>
      {p.s.note && <Fade at={v(p, 0.86)} style={{ marginTop: 26, textAlign: "center" }}><span style={{ fontFamily: HAND, fontSize: 40, color: K.green }}>{plain(p.s.note)}</span></Fade>}
    </Box>
  );
};

/* ---------- diagram: labelled drawing from simple SVG primitives (cell, leaf, heart, river delta…) ---------- */
const SDiagram: React.FC<P> = (p) => {
  const f = useCurrentFrame(); const { fps } = useVideoConfig();
  const shapes: any[] = p.s.shapes || [], labels: any[] = p.s.labels || [], ns = shapes.length, nl = labels.length;
  const sAt = (i: number) => v(p, shapes[i].at ?? 0.03 + (0.35 * i) / Math.max(1, ns)), lAt = (i: number) => v(p, labels[i].at ?? 0.42 + (0.45 * i) / Math.max(1, nl));
  const hasSide = !!(p.s.items || p.s.note);
  const el = (s: any, i: number) => { const c = ccol(s.c, K.chalk), t = interpolate(f, [sAt(i), sAt(i) + (s.k === "text" ? 8 : 20)], [0, 1], { ...clamp, easing: Easing.inOut(Easing.quad) }); if (t <= 0) return null;
    const fill = s.fill ? ccol(s.fill, c) : "none", fo = s.fill ? interpolate(t, [0.6, 1], [0, s.fo ?? 0.22], clamp) : 0;
    const st = { stroke: c, strokeWidth: s.w || 5, fill, fillOpacity: fo, strokeLinecap: "round" as const, strokeLinejoin: "round" as const, ...(s.dash ? { strokeDasharray: "10 10" } : drawn(t)) };
    switch (s.k) {
      case "circle": return <circle key={i} cx={s.x} cy={s.y} r={s.r} {...st} />;
      case "ellipse": return <ellipse key={i} cx={s.x} cy={s.y} rx={s.rx} ry={s.ry} {...st} />;
      case "rect": return <rect key={i} x={s.x} y={s.y} width={s.wd} height={s.ht} rx={s.rr ?? 12} {...st} />;
      case "line": return <line key={i} x1={s.x1} y1={s.y1} x2={s.x2} y2={s.y2} {...st} />;
      case "arrow": { const L = Math.hypot(s.x2 - s.x1, s.y2 - s.y1) || 1, ux = (s.x2 - s.x1) / L, uy = (s.y2 - s.y1) / L, hx = s.x1 + (s.x2 - s.x1) * t, hy = s.y1 + (s.y2 - s.y1) * t;
        return <g key={i}><line x1={s.x1} y1={s.y1} x2={hx} y2={hy} stroke={c} strokeWidth={s.w || 6} strokeLinecap="round" />{t > 0.9 && <path d={`M${hx} ${hy} L${hx - ux * 22 - uy * 13} ${hy - uy * 22 + ux * 13} L${hx - ux * 22 + uy * 13} ${hy - uy * 22 - ux * 13} Z`} fill={c} />}</g>; }
      case "poly": return <polyline key={i} points={(s.pts || []).map((q: number[]) => q.join(",")).join(" ")} {...st} />;
      case "path": return <path key={i} d={s.d} {...st} />;
      case "icon": return <g key={i} opacity={t}><Icon n={s.n} x={s.x} y={s.y} s={s.s || 90} c={c} /></g>;
      case "text": return <text key={i} x={s.x} y={s.y} textAnchor={s.anchor || "middle"} fontFamily={BN} fontSize={s.size || 30} fill={c} opacity={t}>{s.t}</text>;
      default: return null;
    }
  };
  return (
    <Box style={{ flexDirection: hasSide ? "row" : "column", gap: 40, alignItems: hasSide ? "center" : "stretch" }}>
      {!hasSide && p.s.head && <Head t={p.s.head} />}
      <svg viewBox="0 0 1000 640" style={{ width: hasSide ? 1060 : "100%", height: hasSide ? 680 : 640, flex: "none", overflow: "visible" }}>
        {shapes.map(el)}
        {labels.map((l, i) => { const t = interpolate(f, [lAt(i), lAt(i) + 14], [0, 1], { ...clamp, easing: ease }), s = pop(f, fps, lAt(i) + 8), c = ccol(l.c, K.yellow); if (t <= 0) return null;
          const [tx, ty] = l.to || [l.x, l.y], right = l.x >= tx, lw = twf(l.t, 30, BN) + 28;
          return <g key={i}><line x1={l.x} y1={l.y} x2={lerp(l.x, tx, t)} y2={lerp(l.y, ty, t)} stroke={c} strokeWidth={3} strokeDasharray="2 8" strokeLinecap="round" />
            {t > 0.95 && <circle cx={tx} cy={ty} r={8} fill={c} />}
            <g transform={`translate(${l.x} ${l.y}) scale(${Math.min(1, s)})`}><rect x={right ? 0 : -lw} y={-24} width={lw} height={46} rx={12} fill="rgba(10,20,14,.82)" stroke={c} strokeWidth={2.5} />
              <text x={right ? 14 : -14} y={9} textAnchor={right ? "start" : "end"} fontFamily={BN} fontWeight={600} fontSize={30} fill={c}>{l.t}</text></g></g>; })}
      </svg>
      {hasSide && <div style={{ flex: 1 }}>
        {p.s.head && <Head t={p.s.head} />}
        {(p.s.items || []).map((x: string, i: number) => <Write key={i} at={lAt(Math.min(i, nl - 1)) + 10} dur={18} style={{ margin: "10px 0" }}><Txt t={x} size={36} /></Write>)}
        {p.s.note && <Fade at={v(p, 0.86)} style={{ marginTop: 20 }}><div style={{ fontFamily: HAND, fontSize: 38, color: K.green, lineHeight: 1.4 }}>{p.s.note}</div></Fade>}
      </div>}
    </Box>
  );
};

/* ---------- book: the real NCTB page, marked like a teacher (highlighter, circle, underline, arrow + note, badges) ---------- */
// spec: {page (printed no.), img ("book/<file>.jpg" inside public/academy/<id>/), ar (w/h), book?, title?, marks: [{box|boxes: [x,y,w,h] 0–1, kind, note?, n?, c?, at, stay?}], outAt?}
const PEN: Record<string, string> = { r: "#D6312B", b: "#1F5FD1", g: "#1E8B3A", o: "#E0700F", p: "#C2185B" };
const HLC: Record<string, string> = { y: "rgba(255,222,40,.62)", g: "rgba(120,230,120,.55)", p: "rgba(255,140,190,.5)", b: "rgba(120,200,255,.55)", o: "rgba(255,170,80,.55)" };
const VP = { x: 60, y: 118, w: 1800, h: 812 };
const SBook: React.FC<P> = (p) => {
  const f = useCurrentFrame(); const { fps } = useVideoConfig();
  const ar = p.s.ar || 0.763, PH = 760, PW = PH * ar, page = p.s.page;
  const marks: any[] = (p.s.marks || []).map((m: any, i: number) => ({ ...m, bx: (m.boxes || [m.box]).filter(Boolean), at: m.at ?? 0.2 + (0.65 * i) / Math.max(1, (p.s.marks || []).length) }));
  const union = (bx: number[][]) => { const x0 = Math.min(...bx.map((b) => b[0])), y0 = Math.min(...bx.map((b) => b[1])), x1 = Math.max(...bx.map((b) => b[0] + b[2])), y1 = Math.max(...bx.map((b) => b[1] + b[3])); return [x0, y0, x1 - x0, y1 - y0]; };
  // cameras: page point (cx, cy) shown at screen (sx, sy) with zoom z
  const over = { cx: 0.5, cy: 0.5, z: 1, sx: 1240, sy: VP.y + VP.h / 2 };
  const camOf = (m: any) => {
    const [x, y, w, h] = union(m.bx); const hasNote = !!m.note;
    const z = Math.max(1.25, Math.min(3, (hasNote ? 980 : 1300) / (w * PW), 560 / (h * PH)));
    const bw = w * PW * z; const sx = hasNote ? Math.max(VP.x + 40, (VP.x + VP.w - 470 - bw) / 2 + 30) + bw / 2 : 960;
    return { cx: x + w / 2, cy: y + h / 2, z, sx, sy: VP.y + VP.h / 2 - 10 };
  };
  const cams = marks.map((m, i) => (m.stay && i ? null : camOf(m)));
  for (let i = 0; i < cams.length; i++) if (!cams[i]) cams[i] = cams[i - 1] || over;
  const keys: { t0: number; t1: number; c: any }[] = [];
  marks.forEach((m, i) => { if (i && cams[i] === cams[i - 1]) return; const t1 = v(p, m.at); keys.push({ t0: t1 - 22, t1, c: cams[i] }); });
  const outAt = p.s.outAt ?? (marks.length && marks[marks.length - 1].at < 0.8 ? 0.9 : null);
  if (outAt != null) keys.push({ t0: v(p, outAt), t1: v(p, outAt) + 24, c: over });
  let cam = over;
  for (const k of keys) {
    if (f < k.t0) break;
    const t = interpolate(f, [k.t0, k.t1], [0, 1], { ...clamp, easing: Easing.inOut(Easing.cubic) }), a = cam, b = k.c;
    cam = { cx: lerp(a.cx, b.cx, t), cy: lerp(a.cy, b.cy, t), z: Math.exp(lerp(Math.log(a.z), Math.log(b.z), t)), sx: lerp(a.sx, b.sx, t), sy: lerp(a.sy, b.sy, t) };
  }
  const zoomed = interpolate(cam.z, [1, 1.25], [0, 1], clamp);
  const S = (x: number, y: number) => [cam.sx + (x - cam.cx) * PW * cam.z, cam.sy + (y - cam.cy) * PH * cam.z];
  const curI = (() => { let k = -1; marks.forEach((m, i) => { if (f >= v(p, m.at) - 22) k = i; }); return outAt != null && f >= v(p, outAt) ? -1 : k; })();
  // intro: page slides in, tilted
  const inT = spring({ frame: f - 2, fps, config: { damping: 16, mass: 0.9 } });
  const left = cam.sx - cam.cx * PW * cam.z, top = cam.sy - cam.cy * PH * cam.z, W = PW * cam.z, H = PH * cam.z;
  const sw = 4.2 / cam.z;
  const draw = (m: any, i: number) => {
    const a = v(p, m.at), t = interpolate(f, [a, a + 18], [0, 1], { ...clamp, easing: Easing.inOut(Easing.quad) }); if (t <= 0) return null;
    const kind = m.kind || "hl", pen = PEN[m.c] || PEN.r;
    if (kind === "hl") return <g key={i} style={{ mixBlendMode: "multiply" }}>{m.bx.map((b: number[], j: number) => {
      const n = m.bx.length, tj = Math.max(0, Math.min(1, t * n - j)); if (tj <= 0) return null;
      const x = b[0] * PW - 3, y = b[1] * PH - b[3] * PH * 0.08, w = (b[2] * PW + 6) * tj, h = b[3] * PH * 1.16;
      return <path key={j} d={`M${x + 2} ${y + 1} L${x + w} ${y - 1} L${x + w - 1} ${y + h} L${x} ${y + h + 1} Z`} fill={HLC[m.c] || HLC.y} />;
    })}</g>;
    const [x, y, w, h] = union(m.bx).map((q, k) => q * (k % 2 ? PH : PW));
    if (kind === "circle") {
      const cx = x + w / 2, cy = y + h / 2, rx = w / 2 + Math.min(22, w * 0.08) + 8, ry = h / 2 + Math.min(10, h * 0.25), pts: string[] = [];
      for (let k = 0; k <= 48; k++) { const th = -1.9 + (k / 48) * (Math.PI * 2 + 0.5), wob = 1 + 0.035 * Math.sin(3 * th + i) + k * 0.0012; pts.push(`${(cx + rx * wob * Math.cos(th)).toFixed(1)},${(cy + ry * wob * Math.sin(th)).toFixed(1)}`); }
      return <polyline key={i} points={pts.join(" ")} fill="none" stroke={pen} strokeWidth={sw} strokeLinecap="round" strokeLinejoin="round" {...drawn(t)} />;
    }
    if (kind === "underline" || kind === "arrow") {
      if (kind === "arrow") return null;
      return <g key={i}>{m.bx.map((b: number[], j: number) => { const yy = (b[1] + b[3]) * PH + 3, x0 = b[0] * PW, x1 = x0 + b[2] * PW;
        return <path key={j} d={`M${x0} ${yy} Q${(x0 + x1) / 2} ${yy + 4} ${x1} ${yy - 1}`} fill="none" stroke={pen} strokeWidth={sw} strokeLinecap="round" {...drawn(t * m.bx.length - j)} />; })}</g>;
    }
    if (kind === "box") return <rect key={i} x={x - 8} y={y - 8} width={w + 16} height={h + 16} rx={8} fill="none" stroke={pen} strokeWidth={sw} {...drawn(t)} />;
    return null;
  };
  // screen-space: badges + the current mark's note with an arrow
  const over2 = marks.map((m, i) => {
    const a = v(p, m.at), [x, y, w, h] = union(m.bx), [X0, Y0] = S(x, y), [X1, Y1] = S(x + w, y + h);
    const badge = m.n != null && f >= a ? (() => { const s = pop(f, fps, a); const by = (Y0 + Y1) / 2, bx = Math.max(VP.x + 34, Math.min(X0 - 34, S(0.05, 0)[0]));  // in the page margin, like a teacher numbering points
      return <div key={"b" + i} style={{ position: "absolute", left: bx - 24, top: by - 24, width: 48, height: 48, borderRadius: 24, background: PEN[m.c] || PEN.r, color: "#fff", fontFamily: BN, fontWeight: 700, fontSize: 30, display: "grid", placeItems: "center", transform: `scale(${s})`, boxShadow: "0 6px 16px rgba(0,0,0,.35)" }}>{bn(m.n)}</div>; })() : null;
    if (!m.note || i !== curI) return badge;
    const nt = interpolate(f, [a + 10, a + 24], [0, 1], { ...clamp, easing: ease }); if (nt <= 0) return badge;
    const right = X1 + 470 < VP.x + VP.w, nx = right ? X1 + 70 : Math.max(VP.x + 20, Math.min(VP.x + VP.w - 440, X0)), ny = right ? Math.max(VP.y + 20, Math.min(VP.y + VP.h - 200, (Y0 + Y1) / 2 - 70)) : (Y1 + 230 < VP.y + VP.h ? Y1 + 70 : Y0 - 230);
    const ax0 = right ? nx : nx + 60, ay0 = right ? ny + 60 : (ny > Y1 ? ny : ny + 150), ax1 = right ? X1 + 12 : (X0 + X1) / 2, ay1 = right ? (Y0 + Y1) / 2 : (ny > Y1 ? Y1 + 10 : Y0 - 10);
    const L = Math.hypot(ax1 - ax0, ay1 - ay0) || 1, ux = (ax1 - ax0) / L, uy = (ay1 - ay0) / L, pen = PEN[m.c] || PEN.r;
    return <React.Fragment key={"n" + i}>{badge}
      <svg style={{ position: "absolute", inset: 0, width: 1920, height: 1080, overflow: "visible", pointerEvents: "none" }}>
        <path d={`M${ax0} ${ay0} Q${(ax0 + ax1) / 2} ${(ay0 + ay1) / 2 - 40} ${ax1} ${ay1}`} fill="none" stroke={pen} strokeWidth={5} strokeLinecap="round" {...drawn(nt)} />
        {nt > 0.9 && <path d={`M${ax1} ${ay1} L${ax1 - ux * 22 - uy * 12} ${ay1 - uy * 22 + ux * 12} M${ax1} ${ay1} L${ax1 - ux * 22 + uy * 12} ${ay1 - uy * 22 - ux * 12}`} stroke={pen} strokeWidth={5} strokeLinecap="round" fill="none" />}
      </svg>
      <div style={{ position: "absolute", left: nx, top: ny, width: 400, padding: "18px 22px", background: "#FFF3B0", borderRadius: 6, transform: `rotate(${right ? -1.5 : 1}deg) scale(${0.9 + 0.1 * nt})`, opacity: nt, boxShadow: "0 14px 30px rgba(0,0,0,.35)", borderTop: `6px solid ${pen}` }}>
        <div style={{ fontFamily: BN, fontSize: 32, fontWeight: 600, color: "#2A2620", lineHeight: 1.4 }}>{m.note}</div>
      </div>
    </React.Fragment>;
  });
  const cardO = 1 - zoomed, cs = pop(f, fps, 6);
  return (
    <AbsoluteFill>
      <div style={{ position: "absolute", left: VP.x, top: VP.y, width: VP.w, height: VP.h, overflow: "hidden", borderRadius: 18 }}>
        <div style={{ position: "absolute", left: -VP.x, top: -VP.y, width: 1920, height: 1080, transform: `translateX(${(1 - inT) * 900}px) rotate(${(1 - inT) * 6 - 1.2 * (1 - zoomed)}deg)`, transformOrigin: `${cam.sx}px ${cam.sy}px` }}>
          <div style={{ position: "absolute", left: left + 10, top: top + 12, width: W, height: H, background: "#D9D2C0", borderRadius: 4, transform: "rotate(1.6deg)", boxShadow: "0 20px 50px rgba(0,0,0,.45)" }} />
          <div style={{ position: "absolute", left, top, width: W, height: H, background: "#fff", boxShadow: "0 24px 60px rgba(0,0,0,.5)", borderRadius: 3 }}>
            <Img src={staticFile(`admission/${p.spec.id}/${p.s.img}`)} style={{ position: "absolute", inset: 0, width: "100%", height: "100%" }} />
            <svg viewBox={`0 0 ${PW} ${PH}`} preserveAspectRatio="none" style={{ position: "absolute", inset: 0, width: "100%", height: "100%", overflow: "visible" }}>{marks.map(draw)}</svg>
            <div style={{ position: "absolute", left: 0, top: 0, bottom: 0, width: 40 * cam.z, background: "linear-gradient(90deg, rgba(0,0,0,.18), transparent)" }} />
          </div>
        </div>
      </div>
      {over2}
      {cardO > 0 && <div style={{ position: "absolute", left: 140, top: 250, width: 560, opacity: cardO, transform: `translateX(${(1 - cs) * -60}px) scale(${0.9 + 0.1 * cs})` }}>
        <div style={{ fontFamily: HAND, fontSize: 52, color: K.yellow, marginBottom: 18 }}>বই খোলো</div>
        <div style={{ display: "flex", alignItems: "center", gap: 26, padding: "26px 30px", border: `4px solid ${K.yellow}`, borderRadius: 22, background: "rgba(10,20,14,.55)" }}>
          <IconBox n="book" s={96} c={K.yellow} />
          <div><div style={{ fontFamily: BN, fontSize: 40, color: K.dim, lineHeight: 1.1 }}>পৃষ্ঠা</div><div style={{ fontFamily: BN, fontSize: 120, fontWeight: 700, color: K.chalk, lineHeight: 1 }}>{bn(page)}</div></div>
        </div>
        {p.s.book && <div style={{ fontFamily: BN, fontSize: 34, color: K.chalk, marginTop: 26, lineHeight: 1.35 }}>{p.s.book}</div>}
        {p.s.title && <div style={{ fontFamily: BN, fontSize: 30, color: K.green, marginTop: 8, lineHeight: 1.35 }}>{p.s.title}</div>}
      </div>}
      {zoomed > 0 && <div style={{ position: "absolute", left: "50%", top: 40, transform: "translateX(-50%)", opacity: zoomed, display: "flex", alignItems: "center", gap: 12, padding: "6px 20px 6px 14px", borderRadius: 40, background: "rgba(15,30,22,.88)", border: `2px solid ${K.yellow}` }}>
        <IconBox n="book" s={40} c={K.yellow} /><span style={{ fontFamily: BN, fontSize: 30, color: K.chalk, fontWeight: 600 }}>পৃষ্ঠা {bn(page)}</span>
      </div>}
    </AbsoluteFill>
  );
};

/* ---------- khata: a সৃজনশীল answer written line by line in a ruled exam khata, examiner ticks, "নম্বর কাটে", transfer key card ---------- */
// spec: {head?, stem? (উদ্দীপক), parts: [{k: "গ", m: 3, q, lines: ["…" | {t, k?: "label"|"box"|"ans", tick?: n, at?}], miss?: {line, t, at?}}], key?: {title?, items: […], at?}}
const INK = "#1D3A9E", RED = "#D2322D", KH = { x: 110, y: 118, w: 1180, h: 812, lh: 64, mg: 150 };
const SKhata: React.FC<P> = (p) => {
  const f = useCurrentFrame(); const { fps } = useVideoConfig();
  const parts: any[] = p.s.parts || [], key = p.s.key, keyAt = key ? (key.at ?? 0.84) : 1;
  const HW = "Atma, Anek, STIX", FS = 36;
  // flatten: rows (part header gap + lines) with y positions and times
  const rows: any[] = []; let y = 34;
  parts.forEach((pt, pi) => {
    if (pi) y += 26;
    const y0 = y;
    (pt.lines || []).forEach((l: any, li: number) => { const o = typeof l === "string" ? { t: l } : { ...l }; rows.push({ ...o, pi, li, y }); y += KH.lh; });
    y = Math.max(y, y0 + 2 * KH.lh);
  });
  const n = rows.length, span = Math.max(0.2, keyAt - 0.1);
  rows.forEach((r, i) => { r.a = v(p, r.at ?? 0.05 + (span * i) / Math.max(1, n)); r.d = Math.max(14, Math.min(46, String(r.t).length * 1.15)); });
  const partStart = (pi: number) => rows.find((r) => r.pi === pi)?.a ?? 0, partEnd = (pi: number) => { const rs = rows.filter((r) => r.pi === pi); const l = rs[rs.length - 1]; return l ? l.a + l.d : 0; };
  // scroll: keep the line being written at ~60% of the page
  let sc = 0; for (const r of rows) { const tgt = Math.max(0, r.y + KH.lh - KH.h * 0.62); sc = lerp(sc, tgt, interpolate(f, [r.a - 6, r.a + 14], [0, 1], { ...clamp, easing: Easing.inOut(Easing.quad) })); }
  const curP = (() => { let k = 0; parts.forEach((_, pi) => { if (f >= partStart(pi) - 8) k = pi; }); return k; })();
  const keyT = key ? interpolate(f, [v(p, keyAt), v(p, keyAt) + 16], [0, 1], { ...clamp, easing: ease }) : 0;
  const tw = (t: string) => twf(t, FS, "Atma", 700);
  return (
    <AbsoluteFill>
      {/* the khata page */}
      <div style={{ position: "absolute", left: KH.x, top: KH.y, width: KH.w, height: KH.h, borderRadius: 10, overflow: "hidden", background: "#FBF8EF", boxShadow: "0 24px 60px rgba(0,0,0,.5)", transform: `translateY(${(1 - pop(f, fps, 0)) * 40}px)`, opacity: interpolate(f, [0, 10], [0, 1], clamp) }}>
        <div style={{ position: "absolute", left: 0, right: 0, top: -sc, height: Math.max(KH.h, y + 200) + sc }}>
          <div style={{ position: "absolute", inset: 0, backgroundImage: `repeating-linear-gradient(transparent 0 ${KH.lh - 2}px, rgba(70,120,200,.32) ${KH.lh - 2}px ${KH.lh}px)`, backgroundPosition: "0 34px" }} />
          <div style={{ position: "absolute", top: 0, bottom: 0, left: KH.mg - 8, width: 2, background: "rgba(220,60,60,.55)" }} /><div style={{ position: "absolute", top: 0, bottom: 0, left: KH.mg - 2, width: 2, background: "rgba(220,60,60,.55)" }} />
          {parts.map((pt, pi) => { const r0 = rows.find((r) => r.pi === pi); if (!r0) return null; const a = r0.a - 8, o = interpolate(f, [a, a + 8], [0, 1], clamp);
            const done = f >= partEnd(pi) + 10, got = (pt.lines || []).reduce((s: number, l: any) => s + (typeof l === "object" && l.tick ? +l.tick : 0), 0), gs = pop(f, fps, partEnd(pi) + 10);
            return <div key={pi} style={{ position: "absolute", left: 18, top: r0.y + 6, width: KH.mg - 36, opacity: o }}>
              <div style={{ display: "flex", alignItems: "center", gap: 10 }}><div style={{ fontFamily: HW, fontWeight: 700, fontSize: 40, color: INK, lineHeight: 1 }}>{pt.k}.</div>
              {done && got > 0 && <div style={{ width: 52, height: 52, borderRadius: 26, border: `3px solid ${RED}`, color: RED, fontFamily: HW, fontWeight: 700, fontSize: 28, flex: "none", display: "grid", placeItems: "center", transform: `scale(${gs}) rotate(-8deg)` }}>{bn(got)}</div>}</div>
              <div style={{ fontFamily: BN, fontSize: 22, color: "#8A8472", marginTop: 8 }}>({bn(pt.m)} নম্বর)</div>
            </div>; })}
          {rows.map((r, i) => {
            const t = interpolate(f, [r.a, r.a + r.d], [0, 100], { ...clamp, easing: Easing.inOut(Easing.sin) }); if (t <= 0) return null;
            const w = tw(String(r.t)), x0 = KH.mg + 26 + (r.k === "box" ? 40 : 0), base = r.y + KH.lh - 16, end = r.a + r.d;
            const g = interpolate(f, [end + 2, end + 16], [0, 1], clamp), tk = r.tick ? interpolate(f, [end + 8, end + 20], [0, 1], clamp) : 0;
            const pt = parts[r.pi], miss = pt.miss && pt.miss.line === r.li ? pt.miss : null, mAt = miss ? (miss.at != null ? v(p, miss.at) : end + 24) : 0, mt = miss ? interpolate(f, [mAt, mAt + 14], [0, 1], clamp) : 0;
            return <React.Fragment key={i}>
              <div style={{ position: "absolute", left: x0, top: r.y + 8, height: KH.lh, whiteSpace: "pre", clipPath: `inset(-20px ${100 - t}% -20px -10px)`, fontFamily: HW, fontWeight: 700, fontSize: r.k === "label" ? 34 : FS, color: INK, lineHeight: `${KH.lh - 8}px`, transform: `rotate(${((i * 37) % 5 - 2) * 0.12}deg)` }}>{r.t}</div>
              {t > 2 && t < 100 && <div style={{ position: "absolute", left: x0 + (w * t) / 100 - 4, top: base - 26, width: 8, height: 8, borderRadius: 4, background: INK, boxShadow: `0 0 10px ${INK}` }} />}
              <svg style={{ position: "absolute", left: 0, top: 0, width: KH.w, height: y + 200, overflow: "visible", pointerEvents: "none" }}>
                {r.k === "label" && <path d={`M${x0} ${base + 6} Q${x0 + w / 2} ${base + 9} ${x0 + w} ${base + 4}`} stroke={INK} strokeWidth={2.5} fill="none" strokeLinecap="round" {...drawn(g)} />}
                {r.k === "ans" && <><path d={`M${x0 - 4} ${base + 6} L${x0 + w + 6} ${base + 4}`} stroke={INK} strokeWidth={2.5} fill="none" {...drawn(g)} /><path d={`M${x0 - 4} ${base + 12} L${x0 + w + 6} ${base + 10}`} stroke={INK} strokeWidth={2.5} fill="none" {...drawn(g)} /></>}
                {r.k === "box" && <path d={`M${x0 - 22} ${r.y + 12} L${x0 + w + 24} ${r.y + 10} L${x0 + w + 22} ${r.y + KH.lh + 2} L${x0 - 20} ${r.y + KH.lh + 4} Z`} stroke={INK} strokeWidth={3} fill="none" strokeLinejoin="round" {...drawn(g)} />}
                {tk > 0 && <g transform={`translate(${x0 + w + (r.k === "box" ? 50 : 26)} ${base - 18})`}>
                  <path d="M0 6 L10 18 L32 -10" stroke={RED} strokeWidth={4.5} fill="none" strokeLinecap="round" strokeLinejoin="round" {...drawn(tk)} />
                  {tk > 0.9 && <text x={40} y={14} fontFamily="Atma" fontWeight={700} fontSize={28} fill={RED}>{bn(r.tick)}</text>}</g>}
                {mt > 0 && <path d={`M${x0 - 6} ${base + 8} q 12 8 24 0 t 24 0 t 24 0 t 24 0 t 24 0 t 24 0 t 24 0 t 24 0`} stroke={RED} strokeWidth={3} fill="none" {...drawn(mt)} />}
              </svg>
            </React.Fragment>;
          })}
        </div>
      </div>
      {/* right column: উদ্দীপক / current question / নম্বর কাটে */}
      <div style={{ position: "absolute", left: KH.x + KH.w + 40, right: 80, top: KH.y, display: "flex", flexDirection: "column", gap: 22 }}>
        {p.s.head && <Head t={p.s.head} />}
        {p.s.stem && curP === 0 && <Fade at={2}><div style={{ border: `2px solid ${K.faint}`, borderRadius: 14, padding: "14px 18px", background: "rgba(10,20,14,.45)" }}>
          <div style={{ fontFamily: BN, fontSize: 22, color: K.yellow, marginBottom: 4 }}>উদ্দীপক</div><div style={{ fontFamily: BN, fontSize: 26, color: K.chalk, lineHeight: 1.4 }}>{p.s.stem}</div></div></Fade>}
        {parts[curP] && parts[curP].q && <div key={curP} style={{ opacity: interpolate(f, [partStart(curP) - 8, partStart(curP) + 4], [0, 1], clamp), borderLeft: `5px solid ${K.yellow}`, padding: "6px 0 6px 16px" }}>
          <div style={{ fontFamily: BN, fontSize: 24, color: K.yellow }}>প্রশ্ন {parts[curP].k} · {bn(parts[curP].m)} নম্বর</div>
          <div style={{ fontFamily: BN, fontSize: 28, color: K.chalk, lineHeight: 1.4 }}>{parts[curP].q}</div></div>}
        {parts.map((pt, pi) => { if (!pt?.miss) return null; const r = rows.find((x) => x.pi === pi && x.li === pt.miss.line); if (!r) return null;
          const a = pt.miss.at != null ? v(p, pt.miss.at) : r.a + r.d + 24, o = interpolate(f, [a, a + 12, a + 150, a + 162], [0, 1, 1, 0], clamp); if (o <= 0) return null;
          return <div key={"m" + pi} style={{ opacity: o, transform: `translateX(${(1 - o) * 30}px)`, background: "#FFE9E6", borderRadius: 10, padding: "14px 18px", borderLeft: `8px solid ${RED}`, boxShadow: "0 10px 26px rgba(0,0,0,.3)" }}>
            <div style={{ fontFamily: BN, fontWeight: 700, fontSize: 26, color: RED }}>✗ নম্বর কাটে</div>
            <div style={{ fontFamily: BN, fontSize: 26, color: "#4A1C18", lineHeight: 1.4 }}>{pt.miss.t}</div></div>; })}
      </div>
      {/* the transfer key card */}
      {keyT > 0 && <AbsoluteFill style={{ background: `rgba(12,24,18,${0.55 * keyT})` }}>
        <div style={{ position: "absolute", left: "50%", top: "50%", width: 1100, transform: `translate(-50%, -50%) scale(${0.92 + 0.08 * keyT})`, opacity: keyT, padding: "34px 44px", borderRadius: 24, border: `4px solid ${K.yellow}`, background: "#17301F", boxShadow: "0 30px 80px rgba(0,0,0,.55)" }}>
          <div style={{ display: "flex", alignItems: "center", gap: 18, marginBottom: 20 }}><IconBox n="key" s={70} c={K.yellow} /><div style={{ fontFamily: HAND, fontSize: 56, color: K.yellow }}>{key.title || "যেকোনো প্রশ্নে খাটে"}</div></div>
          {(key.items || []).map((it: string, i: number) => { const a = v(p, keyAt) + 10 + i * 10; return <Fade key={i} at={a}><div style={{ display: "flex", gap: 18, alignItems: "baseline", fontFamily: BN, fontSize: 38, color: K.chalk, lineHeight: 1.45, marginTop: 8 }}>
            <span style={{ flex: "none", width: 50, height: 50, borderRadius: 25, background: K.yellow, color: K.board, fontWeight: 700, display: "grid", placeItems: "center", fontSize: 30 }}>{bn(i + 1)}</span><Txt t={it} size={38} /></div></Fade>; })}
        </div>
      </AbsoluteFill>}
    </AbsoluteFill>
  );
};

/* ---------- story: a short story break (true / legend / fiction) in chalk panels, ending with "পাঠের সাথে মিল" ---------- */
// spec: {title, kind: "true"|"legend"|"fiction", panels: [{text ≤60, draw?: icon name | [icon, icon…], c?, at?}] 2–4, lesson (≤60), source?, lessonAt? (0.8)}
const STORY_TAG: Record<string, [string, string]> = { true: ["সত্য ঘটনা", "#A8E6A1"], legend: ["জনশ্রুতি", "#FFB46B"], fiction: ["কাল্পনিক গল্প", "#9AD0FF"] };
const SStory: React.FC<P> = (p) => {
  const f = useCurrentFrame(); const { fps } = useVideoConfig();
  const panels: any[] = (p.s.panels || []).slice(0, 4), n = panels.length || 1, kind = STORY_TAG[p.s.kind] ? p.s.kind : "fiction";
  const lAt = p.s.lessonAt ?? 0.8;
  // panel i appears when the narration reaches it: the vo sentence sharing most words with the panel text (speech ≈ linear in characters).
  // Falls back to even spacing when vo is missing. Explicit panels[i].at still wins.
  const vo: string = p.s.vo || "";
  const sents = vo.split(/(?<=[।?!])\s+/).reduce((a: { s: string; o: number }[], s) => { const o = a.length ? a[a.length - 1].o + a[a.length - 1].s.length + 1 : 0; a.push({ s, o }); return a; }, []);
  const words = (t: string) => new Set(t.replace(/[।?!,—–\-:;"']/g, " ").split(/\s+/).filter((w) => w.length > 1));
  const stem = (w: string) => w.slice(0, Math.min(w.length, 4));
  const score = (pw: Set<string>, s: string) => { const sw = [...words(s)]; let c = 0; pw.forEach((x) => { if (sw.some((w) => stem(w) === stem(x))) c++; }); return c; };
  const auto: number[] = []; let from = 0;
  panels.forEach((pn, i) => {
    // first later sentence that shares ≥60% as many panel words as the best one (so an early good match wins over a later bigger one)
    const pw = words(pn.text || ""), sc = sents.map((se, k) => (k < from ? 0 : score(pw, se.s))), mx = Math.max(0, ...sc);
    const best = mx > 0 && vo ? sc.findIndex((x) => x >= Math.max(1, mx * 0.6)) : -1;
    if (best < 0) { auto.push(0.08 + ((lAt - 0.16) * i) / Math.max(1, n - 1)); return; }
    from = best + 1; auto.push(Math.max(0.04, Math.min(lAt - 0.06, (sents[best].o / vo.length) * 0.97)));
  });
  for (let i = 1; i < auto.length; i++) auto[i] = Math.max(auto[i], auto[i - 1] + 0.05);
  const at = (i: number) => v(p, panels[i].at ?? auto[i]);
  let cur = 0; panels.forEach((_, i) => { if (f >= at(i)) cur = i; });
  const lt = interpolate(f, [v(p, lAt), v(p, lAt) + 16], [0, 1], { ...clamp, easing: ease });
  const mood = interpolate(f, [0, 14], [0, 1], clamp);
  const [tag, tagC] = STORY_TAG[kind];
  const W = n <= 2 ? 640 : n === 3 ? 500 : 380, gap = n <= 2 ? 100 : n === 3 ? 70 : 46;
  return (
    <AbsoluteFill>
      {/* softer, warmer "story mood" board */}
      <AbsoluteFill style={{ opacity: mood, background: "radial-gradient(90% 75% at 50% 42%, rgba(255,214,150,.10), rgba(20,12,4,.38) 100%)" }} />
      <Box>
        <div style={{ display: "flex", alignItems: "center", gap: 18 }}>
          <IconBox n="book" s={54} c={K.orange} />
          <Write at={3} dur={18} style={{ fontFamily: HAND, fontSize: 56, color: K.orange }}>{p.s.title || "গল্পের বিরতি"}</Write>
          <div style={{ marginLeft: "auto", transform: `scale(${pop(f, fps, 10)})`, padding: "8px 20px", borderRadius: 30, border: `3px solid ${tagC}`, color: tagC, fontFamily: BN, fontWeight: 700, fontSize: 28 }}>{tag}</div>
        </div>
        {(kind === "true" || kind === "legend") && p.s.source && <Fade at={v(p, 0.1)} style={{ marginTop: 6, marginLeft: 72 }}>
          <div style={{ fontFamily: BN, fontSize: 24, color: K.dim, opacity: 1 - lt }}>সূত্র: {p.s.source}</div></Fade>}
        <div style={{ flex: 1, display: "flex", alignItems: "center", justifyContent: "center", gap, opacity: 1 - 0.6 * lt, transform: `translateY(${-150 * lt}px) scale(${1 - 0.12 * lt})` }}>
          {panels.map((pn, i) => {
            const a = at(i), t = interpolate(f, [a, a + 22], [0, 1], { ...clamp, easing: Easing.out(Easing.quad) }), on = i === cur && lt < 0.5;
            const draws: string[] = (Array.isArray(pn.draw) ? pn.draw : pn.draw ? [pn.draw] : []).filter((x: string) => ICONS[x]).slice(0, 3), c = ccol(pn.c, K.chalk);
            const wipe = interpolate(f, [a + 4, a + 28], [0, 100], { ...clamp, easing: Easing.inOut(Easing.quad) });
            return <div key={i} style={{ position: "relative", flex: "none" }}>
              {i > 0 && <svg width={gap} height={40} style={{ position: "absolute", left: -gap, top: "50%", marginTop: -20, opacity: interpolate(f, [a - 6, a + 4], [0, 0.7], clamp), overflow: "visible" }}>
                <path d={`M6 20 L${gap - 14} 20`} stroke={K.dim} strokeWidth={4} strokeDasharray="2 10" strokeLinecap="round" /><path d={`M${gap - 22} 12 L${gap - 10} 20 L${gap - 22} 28`} stroke={K.dim} strokeWidth={4} fill="none" strokeLinecap="round" /></svg>}
              <div style={{ width: W, opacity: t * (on || lt > 0 ? 1 : 0.72), transform: `translateY(${(1 - t) * 30}px) rotate(${(i % 2 ? 1 : -1) * 0.8}deg) scale(${on ? 1.03 : 1})`,
                padding: "28px 28px 30px", minHeight: n >= 4 ? 400 : 440, boxSizing: "border-box", borderRadius: 18, border: `3px ${on ? "solid" : "dashed"} ${on ? K.orange : K.faint}`, background: on ? "rgba(255,200,120,.07)" : "rgba(10,20,14,.3)", boxShadow: on ? "0 14px 40px rgba(0,0,0,.3)" : "none" }}>
                <div style={{ fontFamily: HAND, fontSize: 30, color: K.orange, marginBottom: 8 }}>{["প্রথমে", "তারপর", "এরপর", "শেষে"][i === n - 1 && n > 1 ? 3 : Math.min(i, 2)]}</div>
                {draws.length > 0 && <div style={{ height: n >= 4 ? 170 : 220, display: "flex", alignItems: "center", justifyContent: "center", gap: 14, clipPath: `inset(-10px ${100 - wipe}% -10px -10px)` }}>
                  {draws.map((d, j) => <IconBox key={j} n={d} s={draws.length > 1 ? (n >= 4 ? 96 : 120) : (n >= 4 ? 130 : 160)} c={j ? K.chalk : c} />)}</div>}
                <div style={{ fontFamily: BN, fontSize: n >= 4 ? 31 : 36, color: K.chalk, lineHeight: 1.45, marginTop: 12, textAlign: "center" }}>{pn.text}</div>
              </div>
            </div>;
          })}
        </div>
      </Box>
      {lt > 0 && <div style={{ position: "absolute", left: "50%", bottom: 210, width: 1240, transform: `translate(-50%, ${(1 - lt) * 60}px)`, opacity: lt, display: "flex", alignItems: "center", gap: 26, padding: "26px 36px", borderRadius: 22, background: "#17301F", border: `4px solid ${K.yellow}`, boxShadow: "0 24px 60px rgba(0,0,0,.5)" }}>
        <IconBox n="key" s={70} c={K.yellow} />
        <div><div style={{ fontFamily: HAND, fontSize: 40, color: K.yellow }}>পাঠের সাথে মিল</div>
          <div style={{ fontFamily: BN, fontSize: 40, fontWeight: 600, color: K.chalk, lineHeight: 1.4 }}><Txt t={p.s.lesson || ""} size={40} /></div></div>
      </div>}
    </AbsoluteFill>
  );
};

export const SCENES = ["title", "hook", "predict", "lab", "morph", "points", "formula", "area", "cube", "molecule", "molemap", "particles", "graph", "compare", "memory", "steps", "mistake", "triangle", "caliper", "screw", "vt", "timeline", "map", "poem", "quote", "grammar", "ledger", "cycle", "flow", "mindmap", "cards", "table", "diagram", "book", "khata", "story", "quizQ", "quizA", "recap", "outro"];
/* ================= admission-only scenes (2026-12-08) ================= */
// pyq: a REAL past question (or a "ভর্তি-ধাঁচ" one when tag says so) on an exam-paper slip; wrong options are struck out one by one
// (elim order), then the right one is circled. {tag: "মেডিকেল ২০২৪-২৫", q, o[4], a, elim?: [i…], chapter?, trick?}
const SPyq: React.FC<P> = (p) => {
  const f = useCurrentFrame(); const { fps } = useVideoConfig();
  const o: string[] = p.s.o || []; const a = p.s.a ?? 0;
  // writers sometimes save elim as option TEXTS (or "ক — …" notes): map to indexes; if any can't be mapped, use all wrong options in order
  const wrong = o.map((_, i) => i).filter((i) => i !== a);
  const raw: any[] = Array.isArray(p.s.elim) ? p.s.elim : [];
  const mapped = raw.map((x) => (typeof x === "number" ? x : o.indexOf(String(x))));
  const elim: number[] = mapped.length === wrong.length && mapped.every((i) => i >= 0 && i !== a) && new Set(mapped).size === mapped.length ? mapped : wrong;
  const t0 = 0.34, t1 = 0.72;
  const outAt = (i: number) => { const k = elim.indexOf(i); return k < 0 ? Infinity : v(p, t0 + ((t1 - t0) * k) / Math.max(1, elim.length)); };
  const circ = interpolate(f, [v(p, t1), v(p, t1) + 16], [0, 1], { ...clamp, easing: ease });
  return (
    <Box style={{ flexDirection: "row", gap: 50, alignItems: "center" }}>
      <div style={{ flex: "1 1 0", transform: `rotate(-0.8deg) scale(${Math.min(1, pop(f, fps, 4))})`, background: "#FBF7EC", color: "#1F2433", borderRadius: 10, padding: "34px 44px 40px", boxShadow: "0 24px 60px rgba(0,0,0,.5)", position: "relative" }}>
        <div style={{ position: "absolute", right: 26, top: -24, transform: "rotate(4deg)", padding: "8px 20px", border: "4px solid #C0392B", color: "#C0392B", borderRadius: 10, fontFamily: BN, fontWeight: 700, fontSize: 30, background: "rgba(251,247,236,.96)" }}>{p.s.tag || "ভর্তি-ধাঁচ"}</div>
        <div style={{ fontFamily: BN, fontSize: 46, fontWeight: 600, lineHeight: 1.45, marginBottom: 26 }}>{plain(p.s.q)}</div>
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "18px 30px" }}>
          {o.map((x, i) => {
            const oa = outAt(i), out = Number.isFinite(oa) ? interpolate(f, [oa, oa + 10], [0, 1], clamp) : 0, ok = i === a;
            return (
              <div key={i} style={{ position: "relative", display: "flex", alignItems: "center", gap: 16, opacity: 1 - 0.55 * out }}>
                <span style={{ width: 50, height: 50, borderRadius: "50%", border: "3px solid #1F2433", display: "grid", placeItems: "center", fontFamily: BN, fontSize: 28, fontWeight: 700, flex: "none", background: ok && circ > 0.9 ? "#1F2433" : "transparent", color: ok && circ > 0.9 ? "#FBF7EC" : "#1F2433" }}>{"কখগঘ"[i]}</span>
                <span style={{ fontFamily: BN, fontSize: 40, position: "relative", display: "inline-block" }}>{plain(x)}
                  {out > 0 && <span style={{ position: "absolute", left: -4, top: "52%", height: 5, width: `calc(${100 * out}% + 8px)`, background: "#C0392B", borderRadius: 3 }} />}
                  {ok && circ > 0 && <svg style={{ position: "absolute", left: -84, top: -16, width: "calc(100% + 108px)", height: "calc(100% + 32px)", overflow: "visible" }} viewBox="0 0 100 40" preserveAspectRatio="none">
                  <ellipse cx="50" cy="20" rx="49" ry="19" fill="none" stroke="#1E8E4F" vectorEffect="non-scaling-stroke" style={{ strokeWidth: 5 }} strokeDasharray="320" strokeDashoffset={320 * (1 - circ)} pathLength={320} /></svg>}</span>
              </div>);
          })}
        </div>
      </div>
      <div style={{ flex: "0 0 470px", display: "grid", gap: 26, paddingTop: 10 }}>
        {p.s.chapter && <Fade at={v(p, 0.12)}><div style={{ fontFamily: HAND, fontSize: 34, color: K.blue }}>কোন অধ্যায় থেকে</div><div style={{ fontFamily: BN, fontSize: 36, color: K.chalk, lineHeight: 1.35 }}>{plain(p.s.chapter)}</div></Fade>}
        {p.s.trick && <Fade at={v(p, 0.5)}><div style={{ fontFamily: HAND, fontSize: 34, color: K.yellow }}>চেনার কৌশল</div><div style={{ fontFamily: BN, fontSize: 36, color: K.chalk, lineHeight: 1.35 }}>{plain(p.s.trick)}</div></Fade>}
      </div>
    </Box>
  );
};

// trap: two look-alike answers; the bait gets a red "ফাঁদ" stamp, the difference is underlined. {head?, q?, bait, right, diff, why?}
const STrap: React.FC<P> = (p) => {
  const f = useCurrentFrame(); const { fps } = useVideoConfig();
  const st = pop(f, fps, v(p, 0.35));
  const card = (t: string, c: string, label: string, at: number) => (
    <Fade at={at} style={{ flex: 1 }}><div style={{ border: `4px solid ${c}`, borderRadius: 20, padding: "28px 34px", minHeight: 220, position: "relative" }}>
      <div style={{ fontFamily: HAND, fontSize: 34, color: c, marginBottom: 10 }}>{label}</div>
      <Txt t={t} size={50} /></div></Fade>);
  return (
    <Box>
      <Head t={p.s.head || "ভর্তি প্রশ্নের ফাঁদ"} />
      {p.s.q && <Write at={4} dur={20} style={{ marginBottom: 30 }}><Txt t={p.s.q} size={44} color={K.dim} /></Write>}
      <div style={{ display: "flex", gap: 50, position: "relative" }}>
        <div style={{ flex: 1, position: "relative" }}>{card(p.s.bait, K.red, "যেটা চোখে পড়ে", v(p, 0.08))}
          <div style={{ position: "absolute", right: 20, top: 16, transform: `rotate(-10deg) scale(${st})`, fontFamily: BN, fontWeight: 800, fontSize: 46, color: K.red, border: `5px solid ${K.red}`, borderRadius: 12, padding: "2px 18px" }}>ফাঁদ</div></div>
        <div style={{ flex: 1 }}>{card(p.s.right, K.green, "আসল উত্তর", v(p, 0.45))}</div>
      </div>
      {p.s.diff && <Fade at={v(p, 0.62)} style={{ marginTop: 40, textAlign: "center" }}><span style={{ fontFamily: HAND, fontSize: 40, color: K.yellow }}>পার্থক্য: </span><Txt t={p.s.diff} size={44} /></Fade>}
      {p.s.why && <Fade at={v(p, 0.78)} style={{ marginTop: 18, textAlign: "center" }}><div style={{ fontFamily: BN, fontSize: 36, color: K.dim }}>{plain(p.s.why)}</div></Fade>}
    </Box>
  );
};

// speed: "৩৬ সেকেন্ডে" — a stopwatch runs while the fast method is written. {head?, q, secs (≤36), lines: [..], ans}
const SSpeed: React.FC<P> = (p) => {
  const f = useCurrentFrame(); const { fps } = useVideoConfig();
  const secs = p.s.secs || 36, run = interpolate(f, [v(p, 0.1), v(p, 0.9)], [0, 1], clamp), left = Math.ceil(secs * (1 - run));
  const L: string[] = p.s.lines || [];
  return (
    <Box style={{ flexDirection: "row", gap: 60 }}>
      <div style={{ flex: 1 }}>
        <Head t={p.s.head || "দ্রুত সমাধান"} />
        <Write at={4} dur={20} style={{ marginBottom: 30 }}><Txt t={p.s.q} size={44} /></Write>
        {L.map((x, i) => <Write key={i} at={v(p, 0.15 + (0.6 * i) / Math.max(1, L.length))} dur={18} style={{ margin: "10px 0" }}><Txt t={x} size={48} /></Write>)}
        {p.s.ans && <Fade at={v(p, 0.82)} style={{ marginTop: 20 }}><span style={{ display: "inline-block", padding: "6px 24px", border: `3px solid ${K.yellow}`, borderRadius: 12 }}><Txt t={p.s.ans} size={52} /></span></Fade>}
      </div>
      <div style={{ flex: "0 0 300px", display: "flex", flexDirection: "column", alignItems: "center", gap: 14 }}>
        <svg width={280} height={280} viewBox="-150 -150 300 300">
          <circle r={120} fill="none" stroke={K.faint} strokeWidth={14} />
          <circle r={120} fill="none" stroke={left <= 5 ? K.red : K.yellow} strokeWidth={14} strokeDasharray={2 * Math.PI * 120} strokeDashoffset={2 * Math.PI * 120 * run} transform="rotate(-90)" strokeLinecap="round" />
          <text y={22} textAnchor="middle" style={{ fontFamily: BN, fontSize: 84, fontWeight: 700, fill: K.chalk }}>{bn(left)}</text>
          <text y={70} textAnchor="middle" style={{ fontFamily: BN, fontSize: 26, fill: K.dim }}>সেকেন্ড</text>
        </svg>
        <div style={{ fontFamily: HAND, fontSize: 30, color: K.dim, textAlign: "center", transform: `scale(${Math.min(1, pop(f, fps, 8))})` }}>প্রশ্নপ্রতি গড় সময়</div>
      </div>
    </Box>
  );
};

const MAP: Record<string, React.FC<any>> = { book: SBook, khata: SKhata, story: SStory, title: STitle, hook: SHook, predict: SPredict, lab: SLab, morph: SMorph, points: SPoints, formula: SFormula, area: SArea, cube: SCube, molecule: SMolecule, molemap: SMoleMap,
  particles: SParticles, graph: SGraph, compare: SCompare, memory: SMemory, triangle: STriangle, caliper: SCaliper, screw: SScrew, vt: SVt, timeline: STimeline, map: SMap, poem: SPoem, quote: SQuote, grammar: SGrammar, ledger: SLedger, cycle: SCycle, flow: SFlow, mindmap: SMindmap, cards: SCards, table: STable, diagram: SDiagram, steps: SSteps, mistake: SMistake, quizQ: SQuiz, quizA: (p: P) => <SQuiz {...p} answer />, recap: SRecap, outro: SOutro, pyq: SPyq, trap: STrap, speed: SSpeed };

/* ---------- frame chrome ---------- */
const Chrome: React.FC<{ spec: Spec; starts: number[] }> = ({ spec, starts }) => {
  const f = useCurrentFrame(); const k = starts.filter((s) => f >= s).length;
  return (
    <>
      <div style={{ position: "absolute", left: 70, top: 46, display: "flex", alignItems: "center", gap: 18 }}>
        <Img src={staticFile("admission/_brand/aiu-logo-dark.svg")} style={{ height: 40 }} />
        <div style={{ fontFamily: HAND, fontSize: 34, color: K.yellow }}>ভর্তি প্রস্তুতি</div>
        <div style={{ fontFamily: BN, fontSize: 26, color: K.dim }}>· {spec.course} · {spec.lessonNo}</div>
      </div>
      <div style={{ position: "absolute", right: 70, top: 62, display: "flex", gap: 10 }}>
        {starts.map((_, i) => <div key={i} style={{ width: 14, height: 14, borderRadius: "50%", background: i < k ? K.chalk : "transparent", border: `2px solid ${K.dim}`, opacity: i === k - 1 ? 1 : 0.6 }} />)}
      </div>
      <div style={{ position: "absolute", right: 70, bottom: 120, fontFamily: BN, fontSize: 20, color: K.dim }}>এআই শিক্ষক · এআই কণ্ঠ</div>
    </>
  );
};
const subChunks = (spec: Spec, starts: number[]) => spec.scenes.flatMap((s, i) => {
  const parts = s.vo.split(/(?<=[।?!,—])\s+/).reduce<string[]>((a, x) => { if (a.length && (a[a.length - 1].length < 26 || x.length < 10)) a[a.length - 1] += " " + x; else a.push(x); return a; }, []);
  const total = parts.reduce((n, x) => n + x.length, 0); let acc = 0; const b = starts[i] + LEAD;
  return parts.map((x) => { const from = b + (s.frames * acc) / total; acc += x.length; return { s: x, from, to: b + (s.frames * acc) / total }; });
});
const SceneFade: React.FC<{ len: number; children: React.ReactNode }> = ({ len, children }) => {
  const f = useCurrentFrame();
  const o = Math.min(interpolate(f, [0, 10], [0, 1], clamp), interpolate(f, [len - 12, len], [1, 0], clamp));
  return <AbsoluteFill style={{ opacity: o, filter: `blur(${(1 - o) * 3}px)` }}>{children}</AbsoluteFill>;
};
const SFX: Record<string, string> = { quizA: "chime", outro: "chime", predict: "pop", lab: "whoosh", cube: "swell", molecule: "pop", cards: "pop", mindmap: "swell", ledger: "chime", book: "pop", khata: "pop", story: "swell", pyq: "pop", trap: "pop", speed: "whoosh" };

export const AdmissionVideo: React.FC<{ spec: Spec; noAudio?: boolean }> = ({ spec, noAudio }) => {
  const f = useCurrentFrame();
  const lens = spec.scenes.map(sceneLen);
  const starts = lens.reduce<number[]>((a, _, i) => [...a, i ? a[i - 1] + lens[i - 1] : 15], []);
  const chunks = subChunks(spec, starts);
  const cur = chunks.find((x) => f >= x.from && f < x.to + 4);
  const total = admissionLen(spec);
  const busy = (fr: number) => spec.scenes.some((s, i) => fr >= starts[i] + LEAD - 6 && fr <= starts[i] + LEAD + s.frames + 4);
  return (
    <AbsoluteFill style={{ background: K.wood }}>
      <AbsoluteFill style={{ inset: 22, borderRadius: 10, background: `radial-gradient(120% 90% at 30% 20%, #27457E 0%, ${K.board} 45%, ${K.board2} 100%)`, boxShadow: `inset 0 0 0 4px ${K.wood2}, inset 0 0 120px rgba(0,0,0,.45)` }} />
      <AbsoluteFill style={{ inset: 22, borderRadius: 10, opacity: 0.08, backgroundImage: "repeating-linear-gradient(115deg, rgba(255,255,255,.5) 0 1px, transparent 1px 7px), repeating-linear-gradient(25deg, rgba(255,255,255,.35) 0 1px, transparent 1px 11px)" }} />
      <div style={{ position: "absolute", left: 22, right: 22, bottom: 22, height: 26, background: `linear-gradient(${K.wood}, ${K.wood2})`, borderTop: "2px solid rgba(0,0,0,.25)" }}>
        <div style={{ position: "absolute", left: 300, top: -9, width: 90, height: 16, borderRadius: 4, background: "#F4F1E8" }} /><div style={{ position: "absolute", left: 420, top: -8, width: 60, height: 14, borderRadius: 4, background: K.yellow }} />
      </div>
      {spec.scenes.map((s, i) => {
        const Sc = MAP[s.type] || SPoints; const len = lens[i];
        return (
          <Sequence key={i} from={starts[i]} durationInFrames={len}>
            <SceneFade len={len}><Sc s={s} spec={spec} vo={s.frames} /></SceneFade>
            {!noAudio && <Sequence from={LEAD}><Audio src={staticFile(`admission/${spec.id}/vo/${String(i + 1).padStart(2, "0")}.mp3`)} /></Sequence>}
            {!noAudio && <Sequence from={0}><Audio src={staticFile(`aiu2/${i === 0 ? "swell" : SFX[s.type] || "whoosh"}.mp3`)} volume={0.22} /></Sequence>}
          </Sequence>
        );
      })}
      <Chrome spec={spec} starts={starts} />
      {cur && <div style={{ position: "absolute", left: 0, right: 0, bottom: 60, display: "flex", justifyContent: "center", opacity: interpolate(f, [cur.from, cur.from + 5, cur.to, cur.to + 4], [0, 1, 1, 0], clamp) }}><div style={{ maxWidth: 1500, padding: "8px 26px 12px", borderRadius: 12, background: "rgba(8,14,30,.8)", fontFamily: BN, fontSize: 34, fontWeight: 500, color: "#fff", textAlign: "center", lineHeight: 1.35 }}>{cur.s.replace(/[।,]$/, "")}</div></div>}
      {!noAudio && <Audio src={staticFile("aiu2/music.mp3")} volume={(fr) => (busy(fr) ? 0.04 : 0.12) * interpolate(fr, [0, 30, total - 60, total], [0, 1, 1, 0], clamp)} />}
    </AbsoluteFill>
  );
};

/* map data (generated, scratch geo/conv.py): Bangladesh 8 divisions = geoBoundaries BGD ADM1 (CC0, from Wikimedia Commons); BD outline, neighbours + world = Natural Earth via world-atlas 2.0.2 (public domain) */
const BDP = { lon0: 87.95, lat1: 26.72, k: 139.1807, kk: 152.0 };
const BD_OUT = "M153 703l0-27-11-36-7-18 1-7-4-26-4-14-3-16 11-22-4-4-24-6-3-6 5-22-20-25-4-11 18-50 4-28 0-13-12-8-20-3-14-7-8-10-7-4-9 3-11-3-9-10-8-12 3-13 15-30 5-2 13 6 5 1 8-13 11-34 17 0 24 3 10-1 10-3 5-4 3-6-1-5-12-6-5-5-3-14-4-5-24-1-13-6-7-6-12-19-16-13-14-4-6-4-3-8 2-10 7-20 12-14 13-12 15-17 1-5-1-5-7-5-5-2-1-3 3-9 7-1 14 8 14 13 9 12 0 9 11 2 9 4 10-1 6 2 4-1 1-5-8-14 4-5 5-1 5 1 6 5 5 11 1 16 11 14 14 11 12 5 13 3 12-3 6-10-3-10 2-8 4-4 8 0 5 6 16 35-3 16 3 42-4 28 1 6 2 5 2 2 5 0 19 5 34 11 26 5 16-2 25 1 78-3 26 6 80-4 21 9 24 14 13 11 2 6-1 5-5 3-8 1-18-8-4 3 0 16-15 42-2 13-5 6-9 0-7 2-7 15-3 10-5 3-10-6-6 1-8 3-8 5-6 7-6 3-19-2-3 1-5 12-14 14-10 40 1 12 12 32 9 40 3 5 3 1 1-1 0-19 4-2 5 2 5 9 6 16 6 7 9 1 10-3 8-8 3-8-2-27 4-11 18-17 3-5-1-28 7-1 9 2 11-6 4 0 5 7 8-1 12 54 1 39 3 21 4 5 14 32 2 25 4 17 4 55 3 17 0 50 1 21 5 25-4 5-4 1-4-8-24-14-5-4-8 1-9 11-4 10 1 14 3 13 7 8 1 9 8 32-3 0-15-29-20-29-6-52 0-26-13-30-9-41-4-11 6-19-10 8-8-16-6-15-23-31-6-14-1-13-9 13-14 10-13 14-9 4-29 3-17-19-23-46-4-11 3-27-5-26 0-13-2-9-4 2-2 6 1 9-1 8-21-1-19-4 17 14 18 3 9 12 2 9-1 11-9 8-9 4 2 10 10 13-13 4-3 8 0 11 6 10 3 8-2 7 6 7 9 16 3 11-4 16-32 32-10 23-8 10-10 2-3-4-9-6 0-11 3-9 16-21-9 2-10 7-16 11-5-14-3-13 0-16 12-24-14 11-4 15 2 18-2 13-6 16-7 10-13 6-5 10-9 7 0-14-2-19-9-44-2 9 4 28 0 17-7 15-13 15-11 2-6-2-10-10-10-13-2-22-4-12zM446 691l-15 10 5-63 11 24 3 13-4 16zM502 659l-6 5-6-4-8-15 4-18 2-3 9 19 5 16zM393 704l-24 5-12-1 23-40-1-18-3-15-12-11-1-9-5-11-3-14 13-4 11 8 3 15 6 11 18 24 0 14-5 35-8 11zM546 743l-5 12-2-9 4-17 1 0 3 6-1 8zM557 792l-9 1-4-4 2-7-2-20 7-2 3 0 3 6 1 11-1 15zM375 571l2 7-14-9-3-6 6-3 9 11z";
const BD_NEI = "M-200 435l0-635 0 225 4 9 22 9 9-1 35-17 3 2 7 17 28 11 17-10 31 4 16-5 14-1 20 8 9-7 15-45-1-12-6-19-17-24-1-7 5-42 7-24 11-27 0-15-6-4-1-5 1-4 5-3 18-3 30-10 37 0 7 4 6 21-14 53 2 14 18 17-1 3-17 12-3 7 13 17 3 15 41 22 25-4 36 10 3 2 0 7 22 3 49-8 12-14 19-7 30 14 25 4 55-5 22 2 19-11 4 0 9 9 21 0 24-7 21 0 8-4 3-6-1-9-10-19 5-17 7-12-13-24-34 1-12-8-9-9-2-9 8-22 48 5 17-12 20-5 13 3 10-1 19-8 16-11 3-6 0-5-6-2 297 0 0 382-15 10-6 7-10 25 2 8 15 8 4 7 1 7-17 43-27 38-14 29-23 68-8 1-54-20-26 5-6-3-14-13-4 2-2 6 9 38 6 14-7 83-2 8-6 8-8 2-7-3-5 1-2 5 2 14-12 28 4 26 8 29-2 19-4 4-7 0-4 4-11 27-8 2-7-3-12-15-7-4-5 0-8 19-8 5-5-66-6-42-14-32-4-5-4-60-12-54-8 1-5-7-15 6-16-1 1 28-21 22-4 11 2 27-3 8-8 8-10 3-9-1-6-7-11-25-5-2-4 2 0 19-4 0-3-5-9-40-12-32-1-12 10-40 14-14 5-12 22 1 6-3 14-12 8-3 6-1 10 6 5-3 10-25 16-2 5-6 2-13 15-42 0-16 4-3 18 8 8-1 5-3 1-5-2-6-37-25-21-9-80 4-26-6-119 4-26-5-58-16-4-7-1-6 4-28-3-42 3-16-16-35-5-6-8 0-4 4-2 8 3 10-6 10-12 3-13-3-12-5-14-11-11-14-1-16-5-11-6-5-10 0-4 5 8 14-1 5-20 0-20-6 0-9-9-12-14-13-14-8-7 1-2 12 12 7 0 10-40 43-9 30 3 8 6 4 14 4 16 13 12 19 7 6 13 6 24 1 4 5 3 14 17 11 1 5-8 10-10 3-51-2-11 34-8 13-18-7-5 2-15 30-3 13 17 22 11 3 9-3 7 4 8 10 14 7 20 3 12 8 0 13-4 28-18 50 4 11 20 25-5 22 3 6 24 6 4 4-11 22 7 30 3 33 18 54 0 27-3 24-11 0 10 16 4 27-12 2-8-2-7-14-3 13-12 12-7-12-1-11 7-42-5-7-6-2-3-8-10 44 4 18-2 8-19 7-19-16-3-6-5 21-18-2-9-9 17-51 2-17-28-19-7-16 3 18 27 20-15 18-14 27-17 15-21 11-66 17-14 6-21 21-13 19-2 20 7 22 6 33 5 7-7 12-12 13-10 18 1 9-3 7-33 21 0 155 0-715zM950 973l0 177-103 0 1-20-3 3-3 13-8 4 3 0-36 0-15-5-14-28 5-4 6 0 21 20 14 4 19-14 5-16-6-7-16-8-10-11-4-14-18-11 13-21-17 0-24-19-7-3-15-2-13 4 6 22-1 7-9-1-18-33 13-16-11-1 7-29-4-4-6 18-15 20-13-9 14-19-6-12-9-8-7-14-4 0 3 16-1 24-16-26-32-38-7-11-9-41-7-8-4-27 4-10 9-11 8-1 29 18 4 8 4-1 4-5-5-25-3-77 8-5 8-19 5 0 7 4 12 15 7 3 8-2 11-27 4-4 7 0 4-4 2-19-8-29-4-26 12-28-2-14 2-5 5-1 7 3 8-2 6-8 8-68 1-23-6-14-9-38 2-6 4-2 14 13 6 3 26-5 54 20 8-1 23-68 14-29 27-38 11-25 6-18-1-7-4-7-15-8-2-8 10-25 6-7 15-10 0-382 0 1173zM771 1038l3 21-9-8-4-11-1-11 11 9zM802 1089l16 12 7-1 9 8-1 10-5 5-12 5-8-4-3-14-10-6-3-6 10-9zM704 1033l2 14-6-5-9-20 0-14 6 6 7 19z";
const BD_DIV: Record<string, [string, number, number]> = {"chattogram": ["M548 749l2-4 0-9-2-7-2-1-6 2 3 7-2 14 3 4 4-6zM457 619l2 10 9 5-1-11-10-4zM490 626l-6-7-13-4 9 11 0 11-2 10 13 9 5 9 8-7-4-18-11-13 1-1zM432 607l-1 5 4 7 0 8 3 4 8 0 5-6-3-8-9-8-7-2zM468 612l-1-3-8-4 0-2-7-2-1 3 7 6 6 3 4-1zM467 382l1-4-8-2-10 0-7 2-5 5-5-1-3 3 4 11-1 5-8 7-2 11-3 2-7 12-8 2-8-1-4 2-2 9-3 4-1 9-8 6-1 3 0 3 5 9 1 7-3 3-9 1-4 12 1 6 5 5 2 5 1 9-2 5-9 12 1 12 12 15 6 3 10 11 4 18 17 28 10 10 4 8 3 18-6 32 3 4 12-3 3-9-1-32-1-7-3-7-5-5-8-6 4-13-9-29 1-4 11 8 10-1 5-5 21 9 4-6 3-1 5 8 9 0 7 12 10 9 9 13 5 9 7 17 1 11 22 39 3 20-2 19-4 13 2 31 14 1-1 18 7 18 2 15 19 29 4 14 8 11 10 12-1-8-6-16-2-11-3-7 0-3 2-2-1-6-10-13 0-4 3-3-1-18 6-6 2-8 7 0 3-8 3 0 3 3 8 15 6 0 7-3 3 1 0 10 3 6 2 2 5 0 6-6 1-3-3-9-3-15-3-8-3-38 6-19-1-7-9-31 4 2 1-14-4-14-6-37 0-11-1-16-9-8 0-11-2-6-6-4-3-4 1-19-4-11-1-15 5-10-3-4 2-7-9-15-2-14-4-12 1-9-3-5-4 5-2 8-1-4 0-6-1-2-5-2-10 5-4 9-4 0-4-3-4-10-4 0-5 4 6 27-2 15-9-1-14 24 0 9 5 10-1 9-11 14-5 4-5 0-4 2-3-2-4 3-3-2-3-4-4-23 1-4-11-12-5-1-1 3-1 14 2 12-3-1-4-4-3-7-1-14-5-17-7-19-7-9-4-9-1-5 6-4-1-7-2-5 0-4 8-2 1-17-1-8 9-8 2-6-4-11 1-10 2-4z", 529, 601], "dhaka": ["M454 376l-2-5-3-4 3-3 6-3-2-6 4-2-4-5 2-5-3-3-3 2-5-2 2-3 8-5 1-4-4-5-3-7-5 3-12 1-6 2-17 2-4 1-6 7-17 6-5 0-8-2-1 5 9 5 0 2-3 10 2 6-3 5-8 2-5-6-10-4-9 4-14 5-6-4-2-4 0-11-3-5 0-3 2-2 0-4-6-3-9-11 0-3 1-6-2-12-3-5-3-4-6 0-8 10-8-6-5 2-2 4-1 12-5 4-1 4-12 8-1 3 2 5-2 8 3 4 0 8 5 12 0 10 2 21-2 7-11 8 6 8 4 10 1 14-9 1-13-2-9-7-4 4-6 0-5-2-4-8-4-3-10-3 0-1-11-1 0 3 8 4 2 5-1 7-2 5 0 4 3 6 7 4 6-2 12 20-2 4 1 2 8 2 4 3 1 8-2 4 0 5 4 9 6 3-3 5 0 2 6 1 3 3-1 5 7 1 2 4-3 2-7 1 0 2 8 8 2 6 4 3 4 8 0 8 3 6 5 2 5-2 6 3 6-7 7-5 3-7 8-10 7-3 6 1 2 7 8 2 8 0 9-7 5-2 8-9 4 2 4 6 4-2-1-13 9-12 2-5-1-9-2-5-5-5-1-6 4-12 9-1 3-3-1-7-5-9 0-3 1-3 8-6 1-9 3-4 2-9 4-2 8 1 8-2 7-12 3-2 2-11 8-7 1-5-4-11 3-3 5 1 5-5 11-2z", 321, 429], "mymensingh": ["M451 316l6-3 4-5-6-5-5-2-1-3 6-9-8 0-3-8-19-6-5-15 3-16-2-9-4 2-23-4-13 3-19-2-23 2-36-11-27-12-11 3-3-2-1-6-5-6-3 4 2 10-1 10-7 6-2 5-4 4-3 23 5 15-1 7 9 4 6 7 2 5 1 6-3 6 0 11 5-2 1-4 5-4 1-12 2-4 5-2 8 6 8-10 6 0 6 9 3 15-2 3 0 3 9 11 6 3 0 4-2 2 0 3 3 5 0 11 2 4 6 4 14-5 9-4 10 4 5 6 8-2 3-5-2-6 3-10 0-2-9-5 1-5 8 2 5 0 17-6 6-7 4-1 17-2 6-2 12-1 5-3z", 342, 293], "rajshahi": ["M257 325l0-11 3-6-1-6-2-5-6-7-9-4 1-7-5-15 2-12-5 3-12 2-24-5-7-4-12-3-2-2-7-8 0-7-20-4-6-4-7 3-1 11-2 1-5-1-6-3-8 3-12-4-14 1-2 4-6-1-5-4-5 0-3 2 0 3 2 2-1 3-3 2 1 7-3 1 3 8-4 2-3 8-8 3-1 2 1 7-5 1-5-2-5-9-7-3-7 5 0 2 3 2 2 6 0 3-8 5-2 4-3 2-2 8-4 5 10 15 0 7 13 11 15 2 33 22 8-2 5 3 6-5 5 4 4 7-3 12 6 1 7 7 9 2 15-1 2 2 14 23 13 5 2 0 1-5 6 1 1 7 11 1 0 1 10 3 4 3 4 8 5 2 6 0 4-4 9 7 13 2 9-1-1-14-4-10-6-8 11-8 2-7-2-21 0-10-5-12 0-8-3-4 2-8-2-5 1-3 7-6z", 135, 317], "rangpur": ["M261 207l-1-7 2-5 2-16 2-7-1-3 2-8-6-10-1-2 4-4-1-3-3-6 3-7 6-7-9-5 4-2 1-2 0-2-4 0-2-5-4-3 2-6-8-11-9 1 1-10-5-2-7 10-1 10 2 4 2-5 2-1 1 8 0 1-11 4 1 5 2 3-1 3-4 0-1-5-3-1-8-1-5-7-3 6-3 1-18-9 1-2-4-5-10-5-3-5 1-6-1-4-5-4 0-3 6-4-8-3 0-6 3-2-3-2-9-1-10-6-6 4-2 2-1 4 4 5 4 1 3-1 2 1-1 7 6 0 4 6 1 2-13 1-2-1-4-5-4-1-4 4 0 6-1 0-6-7 1-6-9-2 0-5-7 1-2-3 2 0-1-5-3-1-6-4-3-8-3 3 0 3-2-1-3-1-1-4-3 0 0-3-2-1-2 1-1-4-8-2-2-14-5 6-3 9-4 4-1 8 2 2 3 0 2-5 5 1 1 3 6-1 7 13-3 2-2-2-4 1-6 8-7 2-2 6 2 5-2 3-10 4-5-2-1 3 0 3-6 4-3 6 3 5 0 4-2 3-5 2-2 7-4 3 1 15 2 3 7 5 3-5 3 4 3-1 1-3 2-1 4 5 3 1 10 12 9 6 2 9 7 3 2 5 6 5 8 0 6 3 5 1 9-3 1-5 4 2 2-2 2 19 8 11 12 4 2 5 3 0 6 4 20 4 0 7 7 8 2 2 12 3 7 4 24 5 12-2 5-3 1-11 4-4 2-5 7-6 1-10-2-10 3-4 5 5z", 151, 113], "sylhet": ["M466 413l10 2 3-3 2-8-3-8 2-3 4 0 16 8 12-1 2-10-1-8 2-1 14 8 2 0 1-2-2-9 1-1 5 1 12 8 2-1 3-5 0-18 4-3 6 1 2-2-2-5 2-1 12 1 9-4-4-16 9-10 0-7 5-12 7-8 0-8-1-4 2-3 5-1 21-2 2-10-1-3-7-3 0-4-11-7-3-6-3 1-8-1-23-16-12 3-21 3-14-2-10 6-12-5-5 1-5 4-3 0-15-7-8 2-8-5-34 2-8 4 2 9-3 16 5 15 19 6 3 8 8 0-6 9 1 3 5 2 6 5-4 5-6 3 3 7 4 5-1 4-8 5-2 3 5 2 3-2 3 3-2 5 4 5-4 2 2 6-6 3-3 3 3 4 2 5 6 0 8 2-4 12 1 11 3 6-2 6z", 515, 320], "khulna": ["M182 427l-1-7-6-1-1 5-2 0-13-5-14-23-2-2-15 1-9-2-7-7-6-1-2 3 0 5 1 6 5 6-2 6 3 14-12 8-3 0-2-3-5 3 3 10-1 2-4 1 3 5-3 7 2 5-5 1 3 4 9 6 8 11 9 5 2 6-5 7-2 22 9 6 3 0 0-4 3 0 19 7-2 6-4 5-8 4 1 4 3 7-4 8 0 6 4 3-4 2 9 7 3 3 0 4-5 7 0 5 6 6-1 4-3 4 4 7-1 7 4 3 3 10-2 17 2 10 11 13 1 8-8 9 9 16 0 14 7 17 7 1 2 2 0 6 3 4-5 7 3 5 11-3 0-18 4-10 1-10 5-1-4 12 9 17 4 0 2-2 6-11-6-6 8-12 4-13 3 1 0 9-2 24 5 11 6-1-3-7 14 0 1-3-6-8 20 2 6-2 3-5-2-14 2-8-1-13 4-3 0-18-3-9 5-8-1-7 2-6 6-6-3-4 6-7-1-6-2-4 0-11-9-6 6-8 1-10-6-3-7 1-3-1-2-4-1-2 0-8-4-8-4-3-2-6-8-8 0-2 7-1 3-2-2-4-7-1 1-5-3-3-6-1 0-2 3-5-6-3-4-9 0-5 2-4-1-8-4-3-8-2-1-2 2-4-12-20-6 2-7-4-3-6 0-4 2-5 1-7-2-5-8-4 0-3z", 189, 593], "barishal": ["M278 591l-1 10-6 8 9 6 0 11 2 4 1 6-6 7 3 4-6 6-2 6 1 7-5 8 3 9 0 4 3 4 2 17 4 10 3 2 1-1 0-9 3-5 5-1-4 12 0 2 8 3 1 2-2 2-6 2 0 7 2 4-1 4 8 2 7 5 6 1 12-5 0-9 7-10 1-13 9-10 17 3 6-5 0-6 12-36 0-8-8-3 0-12-9-7-3-14 1-4 4-1 20-20 0-3-1-4-23-12-13-10-10 8-8 0-8-2-2-7-6-1-7 3-8 10-3 7-7 5-6 7zM362 741l3-6-2-10-4 5-3 6 2 4 4 1zM350 728l1-10-1-4-9-6-7 16-5 18 1 3 3-2 4-13 9 2 2-1 2-3zM358 724l6-9-1-6-2-1-3 1-2 3 1 12 1 0zM419 692l0-10 4-15-3-4-3 10-3 16 4 9 1 0 0-6zM374 718l7-4 6-7 7-3 7-11 1-15 4-13 0-7 2-6 1-9-6-6-1-5-9-8-7-26-9 1-8 8-5 10 2 5 7 10 6 25 1 20-2 6-9 11-1 4 4 6-2 7 1 6 3 1z", 327, 665]};
const WORLD: Record<string, [string, number, number]> = {"Fiji":["M1592 451l2 1 0 2-6 0 2-3 2 0z",1592,452],"Tanzania":["M951 378l17 9 6 7-2 6 3 4-1 7 5 8-3 3-14 3-8 0-4-10-13-5-5-8-2-9 7-5-2-10 16 0z",956,402],"W. Sahara":["M761 250l0 8-14 0 0 11-4 1 0 9-19 1 0-2 10 0 4-10 6-5 5-9 12-1 0-3z",746,265],"Canada":["M254 156l-20-9-2-6-6-2-1-4-5-3 2-7-7-3-17-14-9 4-7-5-9-2 0-41 20 3 30-6 3 2 4-3 11 5 6-3 1 3 12-2 28 4 6 2-6 3 23-1 5 3 5-2-5-2 3-2 9 0 21 5 13-1 0-3 4 0 7 1 0 4 3-3 3 0 2-5-10-4 1-5 5-3 10 2 6 5-4 3 9 0 0 5 5-3 6 2-2 4 5 3 8-7 0-5 13 1 6 2-3 5 2 4-8 3-11 0-7 7-15 6 0 3-6 0-10 9-2 8 7 1 4 8 6-1 26 9 12 0 1 9 10 9 6-6-6-10 7-2 8-6-4-7-5-3 5-5-3-11 19 0 11 6 8 0 1 9 7 4 7-3 7-7 14 15-2 3 20 8 2 3 5 3 1 5-20 8-28 0-21 15 11-6 16-4 4 2-4 3 2 8 14 1 4-5 3 5-25 11-3-1 0-3 8-4-12 1-3-3 0-6-7-2-10 11-15 0-8 6-9 0-2 1 1 3-15 5-4-1 5-7-2-8-26-13-14 0-12-2-2-3-2 2-123 0zM427 96l9-2-5 3-4-1zM445 50l-4-3 2-1 10 0 8 4-16 0zM384 40l-2 2-12-2 8-3 6 3zM383 29l-12-2 12 2zM370 23l5 2-7 2-6-4 8 0zM408 43l-19-2-2-5-4-2-15-2 2-2 23 2 11 5 35 0 5 2 1 1-3 2-34 1zM305 26l7 1-2 1-15 0 10-2zM307 23l6 1-13 1 7-2zM553 145l-5 7 2-2 3 1-1 2 10 1-1 4 3-1 2 5-2 4-5-1 0-4-5 4-3 0 3-2-4-1-13 0 2-3-2-1 8-10 7-4 1 1zM427 84l17 6-4 2-9-4-11 5-2-2-6 0 4-2 2-8 9 3zM450 52l4-2 16 4 1 2 8-1 15 5 8 6-8 2 31 8-9 8-13-6-5 1-1 2 13 6 3 5-2 3-17-5 12 8-22-4-17-8-12 2-4-2 3-3 17-1 0-3 6-5-3-3-16-4 3-1-12-5-10 2-33-3-4-1 5-2-6 0-2-5 8-5 12-2-4 3 4 3 4-4 11-1 8 4-1 3 9-1zM380 44l18 1-17 8-5 0-3-6 7-3zM254 35l17-6 13-1-1 4-3 1-26 2zM210 133l4 0-1 5 4 3-8-5-1-3 2 0zM331 21l21 2 5 4-24-2 4-1-6-3zM251 158l-9-2-11-5-1-3 11 2 10 8zM260 42l18 2 9 3-17 4-5 5-12 2-13-4 9-8-4-3 15-1zM321 36l8 0 1 2-3 2-26 3-7-2 9-2-26 0 10-6 28 5-6-4 4-2 5 1 3 3zM327 49l5 1 4 8 15 4 0 2-8 0 3 2-1 2-16-2-33 3-18-7 22-1-24-1-2-2 10-2-15-1 7-5 12-3 5 1-3 2 10-1 6 2 5-2 8 6 2-2-3-5 9 1zM354 50l-5-3 5-2 13 1 1 1-4 2 7 2-1 4-7 2-19-6 10-1zM326 46l10 1-4 3-6-4zM362 32l4 2-2 6-20-3 0-3 18-2zM373 15l8-2-2-1 10 0 21 4 9 5-15 4-17 0-5-2 4-2-8 0-8-4 3-2zM393 9l27-3 10 1 4-2 14-1 77 2-26 5 10 0-25 8-26 2 6 0-3 1 4 2-19 6 8 2-12 3-40-2 0-2 8-1-2-3 14 2-13-4 13-4-8-4 22-1-25-1-18-6zM466 74l-8 1-1-2 6-3 3 1 0 3zM372 64l3 2-3 2-16-3 7-3 9 2zM513 152l12 3-12-3zM515 164l2 2 7 1-3 2-6-2 0-3z",397,113],"United States of America":["M254 156l123 0 2-2 2 3 12 2 14 0 26 13 2 8-4 6 1 2 17-5-1-3 2-1 9 0 8-6 15 0 10-11 7 2 0 6 3 4-14 5-3 6 4 3-17 3 8 0-9 1-4 8-3-2 2 5-4 5 1-3-2-6 0 5-3-1 3 2 2 10-24 19 5 20-1 7-6-3-9-18-6 2-6-4-14 1 1 5-17-3-7 1-11 8 0 8-1 0-7-2-9-13-6-2-3 4-4-2-11-11-20 2-17-6-11 1-6-7-9-2-17-26 0-11 2-12-3-12 7 1 2 4-1-8zM109 284l3 3-4 2-2-3 1-3 2 1zM60 105l4 2-8-1 4-1zM119 116l5 1-8 4-3-1 0-2 6-2zM173 64l0 41 9 2 7 5 9-4 17 14 7 3-2 5-7-3-9-12-11 0-15-6-32-6-5 1 1 3-16 3 1-7 5-1-1-1-16 9 4 2-4 3-19 9-29 7 28-11 4-3 3-6-9 3-6-3-7 2 1-5-3-1-6 1-7-4-3-4 1-3 6-4 16-3-3-3 3-2-18 2-14-6 16-4 4 0-1 3 9-1-22-9 2-3 8 0 11-6 24-5 10 3 59 5zM37 90l13 2-3 1-9-1-1-2z",399,203],"Kazakhstan":["M1188 155l-7 3-2 6-9-1-4 8-11 3 4 7-3 2 1 2-27-4-3 3-11 0-11 9-8-3-1-3-3 0 1-5-6-3-12 1-16-9-11 2 0 17-9-5-7 3 0-5-5-1-4-7 4 0 0-3 8 0 0-7-8-1-10 3-4-6-7-3 4-9 5 3 0-4 10-4 22 4 4-2 21 2 1-3-7-3 7-4-3-3 2-2 34-6 8 1 1 5 11 0-1 3 16-5-2 2 16 14 2-2 6 2 7-1 17 9z",1091,162],"Uzbekistan":["M1049 190l0-17 11-2 16 9 12-1 6 3-1 5 3 0 1 3 5 1 1 2 12-8-2 4 12 3-6 3-5 0 0-4-6 1-3 6-4-1-1 2 3 1 1 4-3 4-5-1 0-2-11-5-8-5-2-4-6-1-2-4-6-3-8 4 1 3-5 0z",1089,191],"Papua New Guinea":["M1427 385l16 5 6 8 7 2 1 3-4 0 1 3 16 14-13-2-8-9-6-2-6 3 0 3-3 2-7-1 0-29zM1478 390l1 5-2-5-7-4 8 4zM1472 399l-7 2-6-2 8-3 1 2 2 0 4-4 0-2 2 0 1 3-5 4zM1488 397l5 7-3-2-2-5z",1445,405],"Indonesia":["M1427 385l0 29-4-4-11 1 4-5-3-9-19-8-3 3-4-6 7-3-6 0-8-6 8-2 7 2 2 9 5 2 9-7 16 4zM1355 413l-2 5-4 1 2-4 4-2zM1324 355l-3 4 3 6 5 4-5 1-2 7-4 3-2 11 0-1-5 2-8-5-5 2-8-3-6-15 3-7 4 6 11-3 4 1 3-1 6-13 9 1zM1375 386l5 1 1 3-13-2 1-2 6 0zM1369 364l3 4-3 9-3-8 3-5zM1346 369l10-3-3 5-19 1 0 4 3 4 11-4-8 6 7 15-4 0 2-4-5 1-2-9-3 1 0 12-3 1-1-2 0-8-3-3 5-13 4-5 9 1zM1335 419l-6-3 4-1 4 3-2 1zM1339 411l7-2 0 3-7 1-6-2 6 0zM1326 410l3 2-10 1 5-4 2 1zM1282 402l19 2 1 3 12 4-5 1-36-6-5-2 3-4 11 2zM1264 378l2 6 6 3-2 12-5 0-14-13-13-21-14-16 9 1 14 14 9 3 6 6-2 3 4 2z",1310,373],"Argentina":["M495 607l4 6 12 3-6 3-10-2 0-10zM544 508l-4 18 6 4 2 7-5 6-6 2-14 1 1 8-3 2-10 0 0 4 6 0 1 3-8 4-1 6-8 3-1 3 8 4-1 4-14 12 4 7-17-2-1-5-5-2 0-4 5-5 3-15 1-1-4-11 4-15 2-1-1-9 3-3 3-8-3-12 3-13 6-7 0-11 5-2 4-10 6 1 3 4 2-4 5 0 9 8 13 6-4 9 13 1 7-8 3 6-18 15z",510,537],"Chile":["M495 607l0 10 7 0-5 3-13-2-16-10 16 6 4-5 7-2zM491 451l5 9-2 4 5 11 3 0-1 5-5 2 0 11-6 7-3 13 3 12-3 8-3 3 1 9-2 1-4 15 4 11-1 1-3 15-5 5 0 4 5 2 1 5 15 2-10 2-2 5-16-7-3-16 7-8-7-1 4-4 2-8 4 2 3-9-3-1-2 5-2-1 5-17-2-10 2 0 8-21-1-15 6-34-1-13 4-4z",482,541],"Dem. Rep. Congo":["M930 393l2 9 5 8-9 1-2 15 6 1 0 5-3 0-8-7-3 1-10-4-10 1-1-17-8-2-4 5-7 0-5-10-19 0 6-6 5 2 6-6 2-8 5-6 4-20 5-4 13 4 2-3 12-2 8 0 4 4 6-1 5 5 2 6-6 7-4 15 1 7z",907,391],"Somalia":["M985 381l-3-4 0-16 5-6 13-4 17-20 1-8 9-3-2 12-9 18-31 31z",1002,351],"Kenya":["M974 394l-6-7-17-9 0-5 5-8-5-11 6-5 4 5 8 3 7 1 5-4 5 2-4 5 0 16 3 4-6 4-5 9z",970,369],"Sudan":["M909 337l-5-3 1-6-8-11 5-13 4 0 0-20 5 0 0-8 53 0 3 15 4 2-7 5-3 15-9 13-1 9-3-16-2 0-3 1 1 4-5 6-6-2-4 4-10-1-4-4-4 1-5 7 3 2z",929,315],"Chad":["M906 286l0 18-4 0-5 13 5 7-9 7-9 2-4 5-12 2-1-6-5-3 1-2 6 0-4-15-3 0-2-5 2-5 6-5 3-16-4-4-1-7 4-3 36 17z",878,310],"Haiti":["M481 286l0 7-12-1 10-2-4-5 6 1z",478,289],"Dominican Rep.":["M481 293l1-8 7 1 7 5-1 1-9-1-3 4-2-2z",487,291],"Russia":["M1217 13l9-1 19 7-1 4-22-1-17-6 12-3zM1257 21l11 2-1 2-25 2 8-6 7 0zM1417 35l28 2-4 4-23 1-9-3 2-3 6-1zM1459 38l11 2-12 1-9-2 10-1zM1422 47l9-2 7 3-16-1zM999 15l30 0-18 3-4-1 2-2-10 0zM901 132l-14-1 8-3 6 2 0 2zM1038 46l10-4-1-2 25-6 31-3 3 2-46 10-14 9 1 3 9 4-17 0-10-3 0-3 4-1 0-2 9-4-4 0zM1435 135l2 8 6 13-7-2-2 7 4 4 0 3-4-2-2 3 0-22-3-4 1-7 4-2-2-2 2 0 1 3zM1381 186l1-13 10 0 8-15-18 3-2-4-5-3-8-2-7-13-4-2-18 0-4 2 3 3-7 8-6 3-16-3-16 5-10-1-7-4-14 1-7-2 0-3-15-4-4 5 2 2-5 3-22-4-22 7-17-9-7 1-6-2-2 2-16-14 2-2-16 5 1-3-11 0-1-5-8-1-34 6-2 2 3 3-7 4 7 3-1 3-21-2-4 2-22-4-10 4 0 4-5-3-4 9 7 3 4 6-11 8 9 13-5 2-9-6-24-4-15-8 7-4-3-2 7-2-4 0 0-2 7-2 1-7-21-4-1-3-4 0 1-3-3-2-9 1-2-5 6-1-8-6 0-4-12-2-4-6 2-2-1-4 7-5-4-3 15-10-7-3 2-3-4-3 3-4-5-5 4-4-7-3 1-3 16-3 36 8 4 5-5 3-31-2 8 3 0 7 10 3-3-5 3-1 11 3 4-2-3-3 10-4 8 2 3-3-4-3 2-3-3-2 13 1 2 2-6 1 0 3 4 1 33-10 3 1-4 2 23-3 5 3 5-3-4-3 2-1 35 8 3-3-10-3 2-2-3-5 15-9 12 1 1 2-5 4 5 4-1 7 4 2-10 10 5 0 12-7-3-2 2-3-5-1-1-2 4-5-6-3 8-3-1-3 4 2-1 4 4 1-2-3 8-2 17 2-4-3 0-5 28-1-4-3 5-3 61-5 5-4 11-2 7 1-6 2 10 0 2 2 17-1 13 4-1 3-20 5 16 1 3 2 9-1 34 3 0-3 16 0 8 3 2 3-3 1 13 6 4-5 7 2 27 0-4-5 6-1 40 2 16 6 27 0 3 2 0 3 5 2 31-1 8 4 5-1-3-3 2-2 23 1 30 7 12 5-1 2 3 2-1-4 12 1 9 4-12 2-2 6-14-5-10 0-1-3-5 1 2 2-3 2-12 1 9 7 0 3-9-1-16 4-15 8-6-3-12 4-12-1-7 7 5 3 0 7-4 0-2 4 2 2-8 2-2 5-6 1-2 4-6 5-6-20 2-6 4-5 7-1 23-13 4-7-5 1-3 3-11 5-4-5-11 1-12 8 4 2-17 2 1-3-7-1-6 2-28 1-31 19 7 1 6 3 8-2 6 5-6 21-23 22-5 3-6-2-7 5zM1600 55l11 2-16 2-1-2 6-2zM949 169l13 2-11 5-3-1 1-2-5-1 5-3z",1237,101],"Bahamas":["M452 261l3 7-3-4 0-3z",453,264],"Falkland Is.":["M528 604l12-4 3 2-7 3-8-1z",535,603],"Norway":["M867 19l9-1 20 4-11 2-9 8-5 0-10-3 4-1-15-5-4-4 21 0zM938 64l-11 2 2-3-6-2-7 2-6 5-16-3-5 1-1 3-8 0-1 2-4 0-15 14 0 4-4 0-3 4 0 6 3 2-1 5-6 6-3-3-9 5-6 1-6-2-3-15 25-11 19-15 19-9 17-2 7-3 16-1 14 3-6 1 5 3zM922 18l-20 2-25-4 25-1 20 3zM910 27l-18 1 3-1-2-1 9-1 8 2z",882,80],"Greenland":["M592 6l36-4 52 0 27 4-47 3 38-1 4 2-5 3 33-4 16 3-35 5 10 0-9 6 1 5 5 3-14 2 8 2 1 4-5 0 6 4-10 0 5 2-1 2-13 1 6 5-11-1 12 4 1 3-8 1-9-4 2 3-5 2 18 1-24 7-18 2-11 6-25 5-6 9-7 4 1 3-4 8-6 1-7-4-9 0-14-12-3-7-6-4 1-4-3-1 5-5 6-2 3-5-12 2-5-1 1-5 14 1-20-5 5-4-17-13-12-3-32 0-13-4 20-2-29-3 34-6 2-1-12-2 25-5-1-2 42-1 12-2 26 3-10-2 0-2z",625,45],"Fr. S. Antarctic Lands":["M1106 589l8 3-2 2-6 1 0-6z",1109,592],"Timor-Leste":["M1355 413l11-2-10 4-1-2z",1358,413],"South Africa":["M873 500l2-2 7 4 6-2 0-17 5 10 3-1 8-6 10 1 7-9 10-6 8 0 3 10-1 6-3 0-2 4 3 3 7-3-3 9-18 18-10 5-15 0-11 4-7-3-1-11-8-14z",910,498],"Lesotho":["M929 502l1 1-5 6-5-3 5-4 4 0z",926,504],"Mexico":["M279 229l11-1 17 6 20-2 11 11 4 2 3-4 3 0 12 15 8 2-3 16 9 16 6 3 14-4 3-1 2-8 14-2 1 3-4 11-14 2-2 3 4 5-6 0-2 7-7-7-12 2-31-12-9-7 1-7-3-6-28-27-4-10-7-3 0 7 14 16 4 10 6 4-3 3-10-9 0-5-12-8 4-4-6-4-8-13z",342,266],"Uruguay":["M544 508l3-1 14 9 3 3-3 7-11 2-10-4 4-16z",551,517],"Brazil":["M563 523l-1-2 2-2-3-3-14-9-3 1 18-15 0-4-5-1 2-8-5 0-2-7-9-1-2-9 3-9-3-4 0-4-8 0-2-11-17-6-5-4 1-8-13 5-11 0 1-6-8 2-4-3-4-8 4-4 1-6 13-5 2-14-2-7 3-2-2-1 0-2 10-2 2 4 7 2 9-6-4-2-2-7 8 2 9-4 1-3 3 1 2 5-2 5 5 6 13-2 0-3 14 2 7-9 4 10 2 1-3 6 1 2 8 0 0 5 3-3 13 4 2 5 20 1 13 9 7 1 4 10-2 7-16 18-3 22-7 18-5 4-11 2-14 7-4 4-1 13-20 22z",548,418],"Bolivia":["M491 422l6 0 13-5-1 8 5 4 17 6 2 11 8 0 0 4 3 4-1 8-6-3-12 2-4 11-5-1-2 4-3-4-6-1-6 5-5-11 2-4-5-9 3-4-2-7 3-11-4-7z",513,449],"Peru":["M489 392l-13 5-1 6-4 4 4 8 4 3 8-2-1 6 5 0 4 7-3 11 2 7-7 8-25-17-16-33-7-4 1-2-2-5 5-6-1 5 6 2 2-1 4-7 10-7 2-6 9 10 14 1-3 5 3 2z",470,406],"Colombia":["M503 368l-3-4-10 2 0 2 2 1-3 2 2 7-2 14-3-2 3-5-14-1-9-10-10-2-7-6 8-10-3-15 3-3-1-3 8-4 3-7 7-1 9-5 0 3-7 6-2 6 3 0 3 9 8 0 4 4 9 0-2 7 2 6-2 2 4 7z",481,354],"Panama":["M456 335l-2 6-1-5-5-3-5 3 1 4-3 1-4-4-5 0-1-6 7 3 11-3 7 4z",445,336],"Costa Rica":["M433 331l-2 6-9-8 0 2-3-2-1-4 10 0 5 6z",426,330],"Nicaragua":["M428 325l-9-1-9-8 13-8 7-1-2 18z",423,317],"Honduras":["M430 307l-7 1-11 8-2-4-7-3 6-6 13-1 8 5z",417,308],"El Salvador":["M403 309l7 3-1 3-9-3 3-3z",405,312],"Guatemala":["M390 309l2-7 6 0-4-5 2-3 8 0-1 9 5 0-5 6-3 3-10-3z",398,303],"Belize":["M404 294l4-2-3 11-1-9z",405,296],"Venezuela":["M530 350l-1 3-9 4-8-2 2 7 4 2-13 6-6-9 2-2-2-6 2-7-9 0-4-4-8 0-3-9-3 0 2-6 7-6-3 2 2 4-2 2 3 4 0-8 5-2 1-4 8 7 9 0 6 3 2-3 11 0-4 1 2 2 11 7-7 11 3 3z",502,339],"Guyana":["M549 365l-9 3-5-3-2-14-6-4 7-11 12 11-4 8 7 10z",539,355],"Suriname":["M558 363l-7-1 0 3-2 0-5-6-2-4 4-8 14 1-2 4 2 5-2 6z",552,358],"France":["M570 355l-5 9-7-1 2-6-2-5 2-4 10 7zM827 153l9 2-3 7-6 4 3 3 3 10-4 3-15 0-1 3-5 0-16-5 3-11-8-7-7-2 0-3 13 0-2-5 5 2 10-3 1-4 4-1 8 6 8 1zM839 184l3-2-1 7-2-5z",810,163],"Ecuador":["M465 374l-1 6-10 7-4 7-2 1-6-2 3-8-5-2 0-5 4-8 6-3 15 7z",451,382],"Puerto Rico":["M505 291l2 2-6 1 1-3 3 0z",504,292],"Jamaica":["M455 291l6 3-7 0-2-2 3-1z",456,292],"Cuba":["M434 270l18 3 18 10-16 2 3-2-7-6-14-2 0-2-14 3 12-6z",445,277],"Zimbabwe":["M939 472l-14-3-13-17 8 1 9-8 6-3 11 6-1 16-6 8z",932,457],"Botswana":["M931 472l-10 6-7 9-10-1-8 6-3 1-5-10 0-13 5 0 0-16 19-2 13 17 6 3z",907,475],"Namibia":["M888 483l0 17-6 2-7-4-2 2-5-6-5-22-11-22 8-1 2 2 19-1 14 3 12-3 4 1-6 4-2-2-10 1 0 16-5 0 0 13z",884,470],"Senegal":["M726 313l-4-5 6-8 7 0 11 8 3 10-23 0-1-3 13-2-12 0z",732,311],"Mali":["M749 318l-3-10 2-3 27-1-4-42 7 0 36 24 0 3 5-1 0 10-3 6-21 3-13 6-5 8-1 6-3 1-1-1-8 1-5-9-4 2-6-3z",779,306],"Mauritania":["M724 280l19-1 0-9 4-1 0-11 14 0 0-6 17 10-7 0 4 42-27 1-2 3-11-8-8 2 1-18-4-4z",747,280],"Benin":["M812 346l-4 0-1-13-4-6 3-5 7-3 4 7-5 10 0 10z",810,333],"Niger":["M866 272l1 7 4 4-3 16-6 5-2 5 2 5 3 0-2 4-5-5-3 2-6-1-9 2-16-4-6 1-2 9-11-6-3-9 14-3 3-6 0-10 34-19 10 4 3-1z",845,301],"Nigeria":["M812 346l0-10 4-7 0-11 3-6 21 4 9-2 6 1 3-2 7 7-13 22-3 2-4-2-4 3-3 7-12 2-7-9-7 1z",835,333],"Cameroon":["M864 316l5 13-6 0-1 2 7 8-4 7-1 6 7 8 0 6-28-3 1-3-6-7 1-4 6-7 4 2 3-2 12-20 0-6z",857,342],"Togo":["M804 324l3 9 1 13-3 1-5-21 4-2z",805,333],"Ghana":["M800 324l5 23-14 5-4-1-1-5 3-9-2-12 13-1z",793,338],"Côte d'Ivoire":["M764 328l8-1 9 4 6-1 2 7-3 9 1 5-8-1-13 4 0-6-4-3 3-10-1-7z",775,339],"Guinea":["M739 317l16 4 4-2 5 9-1 11-4 2-2-6-4 1-2-7-6 1-4 4-8-10 6-3 0-4z",750,328],"Guinea-Bissau":["M726 318l13-1 0 4-6 3-7-6z",733,320],"Liberia":["M762 339l0 6 4 3 0 6-17-11 6-7 2-1 2 6 3-2z",760,342],"Sierra Leone":["M741 334l4-4 6-1 4 7-6 7-7-4-1-5z",746,335],"Burkina Faso":["M776 327l5-12 14-8 7 0 3 9 5 1-1 5-5 2-17 1 0 5-6 1-5-4z",793,321],"Central African Rep.":["M922 350l-14 1-6 1-2 3-13-4-5 7-6-1-5 6-7-14 4-9 12-2 4-5 9-2 9-7 3 4-1 6 18 16z",892,345],"Congo":["M882 358l-4 17-5 6-2 8-6 6-9-2-3 3-4-5 4-2-2-3 5-4 6 2 2-5-2-6 1-5-4-1-1-4 13 3 5-9 6 1z",864,378],"Gabon":["M850 363l8 0 1 4 4 1-1 5 2 6-2 5-6-2-5 4 2 3-4 2-10-13 3-9 8 0 0-6z",854,375],"Eq. Guinea":["M843 363l7 0 0 6-8 0 1-6z",846,365],"Zambia":["M937 410l11 6 0 13-3 5 3 1-14 4 1 3-6 3-9 8-17-2-6-6 0-14 10 0-1-9 8 4 7-1 8 7 3 0 0-5-6-1 0-12 3-3 8-1z",926,430],"Malawi":["M946 414l6 4 2 16 5 4 0 6-3 4-3-3 0-7-8-4 4-14-3-6z",952,432],"Mozambique":["M954 425l13 0 12-6 2 20-6 9-9 3-11 10 3 11 0 9-11 5-2 2 1 4-3 0-4-20 6-8 1-16-11-4-1-5 14-4 5 3 0 7 3 3 3-4 0-6-5-4 0-9z",954,452],"eSwatini":["M943 492l-4 3-3-3 2-4 3 0 2 4z",940,491],"Angola":["M855 400l18-1 5 10 7 0 4-5 8 2 1 17 9 0 0 8-10 0 0 14 6 6-8 2-14-3-19 1-2-2-8 1 2-12 7-14-6-24z",880,427],"Burundi":["M935 384l2 4-7 5-1-7 6-2z",933,387],"Israel":["M959 228l-4 4 2 3-2 7-3-7 4-9 3-1 0 3z",957,231],"Lebanon":["M959 225l-3 1 2-3 4-3-3 5z",959,224],"Madagascar":["M1020 429l4 14-3 0 0 5-12 36-7 3-6-3-3-9 0-7 5-8-3-9 3-6 8-2 6-5 7-11 1 2z",1008,453],"Palestine":["M957 233l-2 1 2-2-2 0 1-3 2 0-1 4z",957,232],"Gambia":["M726 313l12 0-13 2 1-2z",729,314],"Tunisia":["M842 239l-2-8-6-6-1-3 3-3 1-10 5-2 3 1 0 2 4-2-2 4 1 7-3 2 6 5 0 3-7 5-2 5z",843,221],"Algeria":["M761 252l0-7 16-5 7-4 0-3 10-3-4-13 5-2 12-4 30-2-1 10-3 3 1 3 6 6 4 12-3 14 5 8 2-1 5 5-28 17-11 3 0-3-53-34z",812,243],"Jordan":["M958 229l6 1 8-5 2 5-10 3 5 5-9 6-5-2 3-13z",964,233],"United Arab Emirates":["M1029 266l11 0 9-8 1 1 1 4-3 0 1 3-5 7-13-2-2-5z",1042,265],"Qatar":["M1026 263l2-6 1 4-1 3-2-1z",1027,262],"Kuwait":["M1013 240l2 6-8-2 3-4 3 0z",1012,242],"Iraq":["M974 230l-2-5 10-5 2-8 6-5 9 1 6 7-3 7 8 7 6 11-6 0-3 4-8 0-13-9-12-5z",994,227],"Oman":["M1045 272l3-9 3 0 15 11-9 9-1 6-12 9-8 1-5-10 13-5 3-8-2-4z",1048,280],"Vanuatu":["M1541 443l0-5 2 2 0 3-2 0z",1542,441],"Cambodia":["M1256 319l-1-5 3-4 13 2 2-3 5 4 0 5-8 4 2 3-12 1-4-7z",1266,317],"Thailand":["M1268 310l-10 0-3 4 1 5-8-2 1-3-4 0-4 18 3 0 2 8 8 6-4 2-14-12 7-16-7-14 4-5-7-10 4-5 8-3 2 4 3 0-1 9 10-4 6 4 1 4 3 4-1 6z",1250,311],"Laos":["M1277 310l-4-1-2 3-3-2 1-6-7-12-13 4 1-9-3 0-2-4 5-5 2 1 0-5 2-1 5 8 5 0 2 4-4 3 5 2 10 13 0 7z",1262,292],"Myanmar":["M1245 283l-8 3-4 5 7 10-4 5 7 14-5 9 0-14-6-17-8 5-5-1 0-10-3-6-5-5-1-3 4-4 1-8 3 1 5-12 9-2 1-5 2-1 4 4 0 7-5 4 0 5 4-1 2 4 2 1-1 4 5 3 4-2-5 7z",1232,280],"Vietnam":["M1264 327l8-2-2-3 8-4 0-12-11-16-5-2 4-3-2-4-5 0-5-8 14-3 12 8-6 3-4 8 14 16 1 16-18 14 0-6-3-2z",1270,302],"North Korea":["M1381 185l-5 3 0 4-9 5-1 2 4 4-13 3-3-2 3-6-5-2 4-3 8-6 6 2-1-2 9-5 3 3z",1367,193],"South Korea":["M1361 206l9-4 5 8-1 7-12 3-1-10 3-1-3-3z",1366,210],"Mongolia":["M1190 154l20-6 22 4 5-3-2-2 4-5 15 4 0 3 7 2 14-1 7 4 10 1 16-5 11 2-6 7 1 2 11-1 7 4-10 2-18 8-7-1-2 3 2 3-6 4-24 5-19-4-20-1-4-6-20-5-1-2 1-5-13-8-1-3z",1262,162],"India":["M1233 248l-1 5-9 2-3 9-2 3-3-1-1 8-2 1-2-7-2 3-3-2 6-7-11-1-1-3-5-2-2 3 3 2-4 3 3 2 1 11-8 1-3 6-6 3-13 13-8 3-2 24-10 11-5-4-13-32-4-24-10 3-6-6 3-1-2-2-5-4 3-3 10 0-7-11 5-5 5 0 15-19-6-9 2-2 12 0 4-3 5 5 1 6 0 2-3-1 1 5 10 6-4 6 14 7 21 4 1-7 2 0 1 4 4 2 10-1-1-4 12-7 7-1 2 3-1 2 5 1z",1173,260],"Bangladesh":["M1212 275l-1 6-5-9-4 0-1 4-5-1-2-9-3-2 4-3-3-2 2-3 5 2 1 3 11 1-6 7 3 2 2-3 2 7z",1202,268],"Bhutan":["M1208 250l1 4-14-1 5-5 8 2z",1204,251],"Nepal":["M1192 249l-1 7-3 0-32-11 6-7 19 10 11 1z",1180,249],"Pakistan":["M1146 216l-4 3-12 0-2 2 6 9-15 19-5 0-5 5 7 11-10 0-3 3-8-8-22 2 2-5 6-3-2-6-8-7 7 2 17-3 2-6 11-2 0-3 5-4-2-3 4 0 3-5-1-4 2-2 15-3 5 6 7 2z",1110,236],"Afghanistan":["M1096 207l12 1 7-6 4 8 7-3 8 1-17 5 1 4-3 5-4 0 2 3-5 4 0 3-11 2-2 6-17 3-7-2 4-4-6-10 3-12 8 1 7-4 1-4 4-2 4 1z",1099,220],"Tajikistan":["M1101 208l3-4-1-4-3-1 1-2 4 1 3-6 6-1-1 2 3 1-7 1 0 3 18 0 2 4 4 1 0 4-7 0-7 3-4-8-7 6-7 0z",1113,201],"Kyrgyzstan":["M1115 185l4-2 8 1 3-3 27 4-15 6-2 3-5-1-8 5-8 1-10-1 0-3 10 0 6-3-12-3 2-4z",1125,190],"Turkmenistan":["M1033 188l7-3 6 5 8 0-1-3 8-4 6 3 2 4 6 1 2 4 8 5 11 5 0 2-4-1-4 2-1 4-10 5-5-2 0-4-17-7-8 1-7 3-1-8-3-1 1-3-3-1 1-3 8-1-4-5-4 1 0 4-2-3z",1058,197],"Iran":["M1016 240l-6-11-8-7 3-7-8-10-1-7 3-1 6 4 9-4-1 4 6 5 13 4 15-5 8-1 17 7-3 16 6 10-4 4 8 7 2 6-6 3-2 5-18-3-2-6-10 3-5-2-9-5-6-10-7 1z",1037,228],"Syria":["M959 228l4-7-3-5 3-6 25-2-4 4-2 8-18 10-5-2z",969,219],"Armenia":["M1007 201l-13-7 0-3 8 1 5 9z",1001,196],"Sweden":["M849 112l6-6 1-5-3-2 0-6 3-4 4 0 0-4 15-14 4 0 1-2 8 0 1-3 3 0 13 5 1 9-7 1-5 3 1 3-16 7-3 7 7 5-4 5-4 1-4 12-6 0-2 3-5 0-9-15z",874,94],"Belarus":["M925 124l12 2 0 4 8 6-6 1 2 5-4 0-1 3-23-2-8 1-1-10 9-2 5-6 7-2z",927,135],"Ukraine":["M941 142l9-1 3 2-1 3 4 0 1 3 21 4-1 7-22 8 1 2-15-4-4 0-5 6-5 0-2-1 3-4 5 0-6-8-5-1-11 3-10 0-3-3 3-3-1-2 6-4-1-5 8-1 23 2 1-3 4 0z",933,156],"Poland":["M904 134l2 5-3 1 4 8-7 5 1 2-5-2-8 2-10-6-6 0-5-3-4-8 0-4 15-4 26 4z",889,144],"Austria":["M875 159l-4 7-6 1-23-3 2-2 13 0 0-3 3-3 13 1 2 2z",862,161],"Hungary":["M898 158l3 3-8 6-11 3-10-5 3-6 4 2 13-4 6 1z",888,162],"Moldova":["M918 159l9 0 6 8-5 0-3 4 0-6-7-6z",925,164],"Romania":["M925 171l7 1-4 2-1 5-6-2-19 2-1-4-5-1-6-6 13-8 8 1 7-2 7 6 0 6z",915,170],"Lithuania":["M918 126l-5 6-9 2-3-4-6-2-1-4 16-1 8 3z",907,128],"Latvia":["M921 118l4 6-7 2-8-3-16 1 2-6 4-1 4 3 8-4 9 2z",910,120],"Estonia":["M924 109l-3 9-13-2 1-2-5-1 0-3 20-1z",913,113],"Germany":["M863 134l4 12-13 4 6 6-3 3 0 3-24 0 3-7-6 0-3-4 0-8 3-2 2-6 4 0 3-2-1-4 6 0 5 4 7-2 7 3z",845,144],"Bulgaria":["M901 177l1 2 19-2 6 2-4 5 1 3-8 0 0 3-14 0-3-5 3-4-1-4z",911,183],"Greece":["M917 216l-7 2-5-1 0-2 12 1zM902 190l16-1-2 3-11 1 3 2-7-1 6 12-4-1 0 6-3 1-4-2-6-13 3-5 9-2z",903,198],"Turkey":["M999 208l-36 2-2 4-2-2 2-2-7 0-3 2-15-2-4 3-9-3-6-6 2-4-3-2 5-4 7 0 2-4 8 1 11-4 7-1 14 5 19-2 10 8-3 1 3 10zM916 187l8 0 5 3-12 5-1-3 2-3-2-2z",953,201],"Albania":["M893 192l-3 5-4-3 0-8 2-2 3 2 2 6z",890,190],"Croatia":["M874 167l10 2 2 3-2 2-13-2-1 2 12 11-11-5-5-7-5 0 7-2 6-4z",874,173],"Switzerland":["M843 162l-1 2 4 1-2 2-12 3-5-2 3-6 13 0z",838,165],"Luxembourg":["M827 151l1 1-1 1-2 0 1-2 1 0z",827,152],"Belgium":["M827 148l-2 5-14-7 11-1 5 3z",823,148],"Netherlands":["M831 136l-1 5-3 2 0 5-5-3-7 0 6-8 10-1z",825,141],"Portugal":["M760 187l3-2 9 4-5 8 2 7-4 6-5-1 1-6-3-2 3-9-1-5z",763,197],"Spain":["M767 208l2-4-2-7 5-8-9-4-3 2-2-5 7-3 27 1 9 4 12 1 1 2-5 3-5 1-5 8 1 2-10 9-9 0-5 4-9-6z",783,195],"Ireland":["M772 134l1 3-3 4-14 2 3-5-2-4 9-6 0 5 6 1z",766,136],"New Caledonia":["M1537 467l6 5-4 0-10-9 8 4z",1537,468],"Solomon Is.":["M1510 409l1 2-8-5 1 0 6 3z",1507,408],"New Zealand":["M1586 551l-4 6-3 2-3-2 3-4-6-4 3-3 0-7-9-12 8 3 7 10 11 1-2 6-3 0-2 4zM1554 567l14-14 2 4 3-2 1 2-6 9 1 2-7 2-4 7-5 4-13-4 14-10z",1562,566],"Australia":["M1456 555l3 0-2 10-8 2-6-13 8 2 5-1zM1361 517l-9 3-2 4-17 0-8 5-14-4 4-9-11-27 2 2-2-4 4 3-4-8 2-9 1-3 1 3 11-8 18-4 10-15 2 4 1-1-1-2 3-1 7-9 6-2 5 4 6 1-1-3 6-8 8-2-3-4 2 0 13 5 6-2 2 2-5 5-2 7 21 12 5-6 2-18 3-7 7 17 3-2 3 4 5 18 11 6 3 9 5 0 1 5 8 8 4 12-3 16-9 12-4 14-17 7-6-3 1-2-7 4-13-4-5-8-6-2 0-6-6 4 4-10-8 8-3-1-4-9-13-5-23 4z",1391,480],"Sri Lanka":["M1163 340l0 5-6 2-3-10 2-7 7 10z",1160,340],"China":["M1287 292l-4-1 0-4 9-3-2 6-3 2zM1157 185l-1-2 3-2-4-7 11-3 4-8 9 1 2-6 9-4 1 3 13 8-1 5 1 2 20 5 4 6 20 1 19 4 19-4 11-5-2-3 2-3 7 1 18-8 10 0-7-6-11 1-1-2 6-7 5 1 6-3 7-8-3-3 9-3 17 3 7 13 8 2 5 3 2 4 18-3-8 15-10 0 1 10-2 2-3-3-9 5 1 2-6-2-12 9-14 4 5-6-2-3-19 10 10 7 5-3 7 2 1 2-7 1-8 8 4 3 8 11 0 4-3 1 4 4-2 7-3 0-11 16-12 8-23 6-1 5-3 0 0-5-12-2-2-4-6-2-16 4 0 5-2 0 0-3-4 2-5-3 1-4-2-1-2-4-4 1 0-5 5-4 0-7-4-4-7 0 1-2-2-3-7 1-9 6-11-1-5 4-1-3-13-1-31-15-1-5 3 1 0-2-1-6-5-5-7-2-12-16 5-4 8 0 2-3 15-6z",1269,209],"Taiwan":["M1341 265l-4 11-3-7 6-8 1 4z",1339,267],"Italy":["M846 165l8-1 7 3 1 4-7 1 1 5 11 10 15 7-1 2-6-2-2 2 3 2 0 2-6 5 2-5-3-5-19-10-5-7-5-2-7 3-3-10 10 0 6-4zM866 204l3-1-2 8-12-5 1-2 10 0zM839 192l2-2 3 3-1 6-4 1-3-9 3 1z",859,183],"Denmark":["M844 129l-6 0-2-7 11-5-1 3 3 2-6 5 1 2zM855 124l1 2-2 4-5-3-1-2 7-1z",843,124],"United Kingdom":["M772 134l-6-1 0-5 9 3-3 3zM786 136l1-3-3-2-7-2 1-4-3 3-2-7 5-8 9 0-5 5 9-1-5 8 5 0 11 13 5 1-2 4 1 2-4 3-15 0-10 3-3-1 11-5-8-3 4-1-2-3 1-2 6 0z",786,134],"Iceland":["M736 78l-2 3 6 3-23 7-18-2 4-2-9-2 7-2-9-1 3-3 7-1 7 3 27-3z",712,83],"Azerbaijan":["M1006 187l7 3 3-2 8 6-4 1-3 8-4-2 1-4-7 4 0-3-4-2 1-1-4-5 7 1-1-4z",1010,194],"Georgia":["M978 180l24 4 5 6-22-1-1-5-6-4z",989,185],"Philippines":["M1337 317l-2-4 5 2-1 4-2-2zM1345 329l1-4 3 0-1 3 3-5-4 10-2-4zM1362 336l0 5-1 4-2-4-2 2 0 6-5-3 0-5-3-2-7 2 7-6 1 2 8-4-1-3 4 2 1 4zM1327 332l-6 4 10-13 1 3-5 6zM1344 292l-3 18 10 2 0 6-5-5-1 2-3-3-6 0 2-3-2 0-3-4 4-14 7 1zM1342 323l0-3 5 2-5 5 0-4zM1358 319l1 5-3-1 1 4-2 1-3-6 3-1-3-3 6 1z",1342,307],"Malaysia":["M1245 345l4 1 1 2 4-2 4 3 5 19-3 0-9-7-6-16zM1324 355l-9-1-6 13-18 3-3-3-1-3 7 1 1-4 7-1 6-7 2 3 3-2 0-5 6-6 11 6-6 6z",1308,358],"Brunei":["M1313 349l0 5-3 2-2-3 5-4z",1311,352],"Slovenia":["M861 167l13 0-6 4-7 0 0-4z",865,168],"Finland":["M927 66l-1 3 7 3-4 4 5 5-3 4 4 3-2 3 7 3-2 2-13 8-23 3-7-4-1-8 2-3 17-8-8-6 0-7-13-5 18 2 6-5 7-2 6 2-2 3z",919,81],"Slovakia":["M900 155l-3 4-5-2-13 4-4-3 7-5 18 2z",890,157],"Czechia":["M867 146l17 7-9 4-7-2-4 3-8-5-2-3 13-4z",867,152],"Eritrea":["M962 309l2-11 7-5 4 10 16 14-3 1-10-9-10-2-1 3-5-1z",973,307],"Japan":["M1431 199l-5 5-3 13-13 3-6 5-3-2-1-3-18 3 5 3-3 8-3 1-2-1 1-4-5-5 14-9 14-1 5-7 3 2 9-7 4-13 4-1 3 10zM1443 178l3-2 1 5-7 1-4 5-7-3-2 5-5 0-1-5 3-3 4-1 3-9 12 7zM1388 225l7-4 4 2-8 5-3-3z",1403,216],"Paraguay":["M541 463l2 9 9 1 2 7 5 0-2 12-5 3-13-1 4-9-13-6-9-7 4-11 12-2 4 4z",543,476],"Yemen":["M1031 289l5 10-3 2-1 3-32 13-7 0-4-11 4-11 16 3 9-7 13-2z",1015,300],"Saudi Arabia":["M955 243l5 1 7-4 2-2-5-5 10-3 12 5 13 9 12 0 12 11 0 5 5 4 3 7 14 1 2 4-3 8-26 7-9 7-16-3-3 6-8-14-8-8-3-11-4-3-11-16-2 0 1-6z",993,261],"N. Cyprus":["M945 217l1-1 4 0 4-1-3 2 0 1-6-1z",949,216],"Cyprus":["M945 217l6 1-4 2-3-1-1-2 2 0z",946,218],"Morocco":["M790 217l4 13-10 3 0 3-7 4-16 5 0 8-12 1-5 9-6 5-4 10-10 0 12-21 21-17-1-5 6-9 7-4 5-8 16 3z",762,242],"Egypt":["M964 276l-53 0-1-36 2-7 17 3 9-3 4 3 10-1 3 7-3 8-8-9 15 26-1 4 6 5z",942,251],"Libya":["M911 276l0 8-5 0 0 2-36-17-7 4-15-9-2 1-5-8 3-23 7-5 0-3 17 4 2 4 15 5 4-3-1-4 5-4 18 4 0 44z",878,253],"Ethiopia":["M1012 338l-12 13-6 0-8 5-5-2-5 4-15-4-7-10-8-5 4-3 2-10 7-9 3-8 5 1 1-3 10 2 7 5 3 4-2 6 4 1 4 8 18 5z",977,332],"Djibouti":["M988 318l5 0-3 7-4-1 2-6z",989,320],"Somaliland":["M1018 323l-1 8-5 7-18-5-5-7 3-4 4 5 22-4z",1005,328],"Uganda":["M951 378l-20 1 2-8 6-7-2-1 2-6 12-3 2 4 3 7-5 8 0 5z",945,367],"Rwanda":["M935 378l2 6-8 2 1-5 5-3z",933,381],"Bosnia and Herz.":["M882 184l-9-6-2-6 15 2 0 6-4 4z",880,179],"Macedonia":["M899 185l3 5-10 1 0-5 7-1z",897,187],"Serbia":["M884 169l6-1 6 6 5 1-1 3 2 3-2 4-4 1 1-2-4-3-3 2-5-3 2-2-3-9z",893,178],"Montenegro":["M889 184l-3 3-4-2 3-5 5 3-1 1z",887,184],"Kosovo":["M892 187l-3-3 3-3 5 3-5 3z",892,185],"Trinidad and Tobago":["M526 326l3-1 0 3-4 0 1-1 0-1z",527,327],"S. Sudan":["M937 358l-5-5-8 1-18-19 5-7 4-1 4 4 10 1 4-4 6 2 5-6-1-4 5-1 3 16-5 4 5 2 6 8-9 7-11 2z",935,338]};
