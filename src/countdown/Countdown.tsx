// COUNTDOWN — a Case Unsealed series style: a race against the clock, told minute by minute.
// Wraps the usdoc engine (src/usdoc/Engine.tsx renders every standard shot, all audio, grain and the seal) and adds:
//  · a persistent story clock (top right) + a timeline bar that fills, with decision points (film.cd.clock / film.cd.tl)
//  · new full-frame shot kinds: gauge · chart · profile · split · decision · board · cdopen
// Timeline + clock segments come from scripts/cd_make.py (wraps scripts/usdoc_make.py). Engine files are not modified.
import React from "react";
import { AbsoluteFill, Img, Sequence, interpolate, staticFile, useCurrentFrame } from "remotion";
import { A, AMBER, FPS, Film, H, INK, MONO, RED, SANS, SERIF, Shot, UsDoc, W, coverPlace, eo, io, kbAt, lerp, ramp } from "../usdoc/Engine";

const WHITE = "#f3efe6", DIM = "rgba(243,239,230,0.55)", FAINT = "rgba(243,239,230,0.18)", GREEN = "#7fd49a";
const CD_KINDS = ["gauge", "chart", "profile", "split", "decision", "board", "cdopen"];
const HIDE_CLOCK = ["title", "card", "end", "brand", "cdopen"];
const clampE = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;

export type Seg = { from: number; to: number; a: number; b: number; fmt?: string; label?: string };
export type CdFilm = Film & { cd?: { clock?: Seg[]; tl?: { a: number; b: number; marks?: [number, string, boolean?][]; fmt?: string; l0?: string; l1?: string } } };

// ---------------- time formats ----------------
const p2 = (n: number) => String(Math.floor(n)).padStart(2, "0");
export function fmtTime(sec: number, fmt = "hms"): string {
  const neg = sec < 0, s = Math.abs(sec);
  const h = Math.floor(s / 3600), m = Math.floor((s % 3600) / 60), ss = Math.floor(s % 60);
  switch (fmt) {
    case "hm": return `${p2(((h % 24) + 24) % 24)}:${p2(m)}`;
    case "get": return `${p2(h)}:${p2(m)}:${p2(ss)}`; // ground elapsed time, hours can exceed 24
    case "tplus": return `${neg ? "T−" : "T+"}${h ? p2(h) + ":" : ""}${p2(m)}:${p2(ss)}`;
    case "ms": return `${p2(Math.floor(s / 60))}:${p2(ss)}`;
    case "day": { const d = Math.floor(s / 86400) + 1, hh = Math.floor((s % 86400) / 3600); return `DAY ${d} · ${p2(hh)}:${p2(m)}`; }
    case "days": { const d = Math.floor(s / 86400) + 1; return `DAY ${d}`; }
    default: return `${p2(((h % 24) + 24) % 24)}:${p2(m)}:${p2(ss)}`;
  }
}
const segAt = (segs: Seg[] | undefined, f: number) => (segs || []).find((s) => f >= s.from && f < s.to);
const valAt = (s: Seg, f: number) => lerp(s.a, s.b, (f - s.from) / Math.max(1, s.to - s.from));

// ---------------- persistent clock + timeline bar ----------------
const ClockHud: React.FC<{ film: CdFilm }> = ({ film }) => {
  const f = useCurrentFrame();
  const segs = film.cd?.clock;
  if (!segs || !segs.length) return null;
  const shot = film.shots.find((s) => f >= s.from && f < s.from + s.dur);
  const on = (fr: number) => { const sg = segAt(segs, fr); const sh = film.shots.find((s) => fr >= s.from && fr < s.from + s.dur); return !!sg && !!sh && !HIDE_CLOCK.includes(sh.k); };
  if (!on(f) || !shot) return null;
  let a = 1; for (let d = 1; d <= 12; d++) if (!on(f - d) || !on(f + d)) a = Math.min(a, (d - 1) / 12);
  const sg = segAt(segs, f)!, v = valAt(sg, f), moving = sg.b !== sg.a;
  const tl = film.cd?.tl;
  const blink = moving ? (Math.floor(f / 15) % 2 ? 1 : 0.3) : 0.85;
  const x0 = 110, x1 = W - 110, tp = tl ? Math.min(1, Math.max(0, (v - tl.a) / (tl.b - tl.a))) : 0;
  return (
    <AbsoluteFill style={{ pointerEvents: "none", opacity: a }}>
      <div style={{ position: "absolute", right: 90, top: 100, textAlign: "right", textShadow: "0 2px 16px rgba(0,0,0,0.95)" }}>
        <div style={{ fontFamily: MONO, fontSize: 40, letterSpacing: 2, color: WHITE, fontVariantNumeric: "tabular-nums" }}>
          <span style={{ color: RED, fontSize: 22, verticalAlign: "middle", marginRight: 14, opacity: blink }}>●</span>{fmtTime(v, sg.fmt)}</div>
        {sg.label ? <div style={{ fontFamily: SANS, fontSize: 14, letterSpacing: 5, color: "rgba(243,239,230,0.62)", textTransform: "uppercase", marginTop: 4 }}>{sg.label}</div> : null}
      </div>
      {tl ? (
        <div style={{ position: "absolute", left: x0, top: H - 24, width: x1 - x0, height: 2 }}>
          <div style={{ position: "absolute", inset: 0, background: "rgba(243,239,230,0.16)" }} />
          <div style={{ position: "absolute", left: 0, top: 0, height: 2, width: (x1 - x0) * tp, background: AMBER, boxShadow: "0 0 10px rgba(232,176,75,0.5)" }} />
          {(() => { const ms = tl.marks || []; let li = -1, bd = 0.05;
            ms.forEach(([t], i) => { const d = Math.abs(tp - (t - tl.a) / (tl.b - tl.a)); if (d < bd) { bd = d; li = i; } });
            return ms.map(([t, lab, red], i) => {
            const mp = (t - tl.a) / (tl.b - tl.a), passed = tp >= mp, near = i === li;
            return <div key={i} style={{ position: "absolute", left: mp * (x1 - x0) - 4, top: -3, width: 8, height: 8, transform: "rotate(45deg)", background: passed ? (red ? RED : AMBER) : "#0b0b0b", border: `1px solid ${red ? RED : AMBER}` }}>
              {near && lab ? <div style={{ position: "absolute", left: 4, top: -20, transform: `rotate(-45deg) translateX(${mp > 0.85 ? "-100%" : mp < 0.05 ? "0" : "-50%"})`, transformOrigin: "left top", whiteSpace: "nowrap", fontFamily: SANS, fontSize: 13, letterSpacing: 3, color: red ? RED : AMBER, textTransform: "uppercase", textShadow: "0 1px 8px #000" }}>{lab}</div> : null}
            </div>; }); })()}
          <div style={{ position: "absolute", left: (x1 - x0) * tp - 1, top: -7, width: 2, height: 16, background: WHITE }} />
          {tl.l0 ? <div style={{ position: "absolute", right: x1 - x0 + 14, top: -7, whiteSpace: "nowrap", fontFamily: MONO, fontSize: 12, color: DIM, letterSpacing: 2 }}>{tl.l0}</div> : null}
          {tl.l1 ? <div style={{ position: "absolute", left: x1 - x0 + 14, top: -7, whiteSpace: "nowrap", fontFamily: MONO, fontSize: 12, color: DIM, letterSpacing: 2 }}>{tl.l1}</div> : null}
        </div>) : null}
    </AbsoluteFill>
  );
};

// ---------------- shared pieces ----------------
const Head: React.FC<{ s: Shot; f: number; top?: number }> = ({ s, f, top = 96 }) => (
  <div style={{ position: "absolute", left: 130, top, maxWidth: 1250 }}>
    {s.head ? <div style={{ fontFamily: SANS, fontSize: 19, letterSpacing: 7, color: AMBER, fontWeight: 500, textTransform: "uppercase", opacity: ramp(f, 2, 18) }}>{s.head}</div> : null}
    {s.head ? <div style={{ width: 46 * ramp(f, 4, 26), height: 2, background: AMBER, margin: "14px 0 16px" }} /> : null}
    {s.sub ? <div style={{ fontFamily: SERIF, fontSize: 42, color: WHITE, lineHeight: 1.2, opacity: ramp(f, 8, 28), transform: `translateY(${(1 - ramp(f, 8, 32)) * 10}px)` }}>{s.sub}</div> : null}
  </div>
);
const SrcLine: React.FC<{ s: Shot; f: number }> = ({ s, f }) => s.src ? (
  <div style={{ position: "absolute", right: 90, bottom: 52, fontFamily: SANS, fontSize: 15, letterSpacing: 1, color: "rgba(243,239,230,0.5)", opacity: ramp(f, 10, 30) }}>{s.src}</div>) : null;
const Grid: React.FC<{ o?: number }> = ({ o = 0.03 }) => (
  <AbsoluteFill style={{ backgroundImage: `linear-gradient(rgba(255,255,255,${o}) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,${o}) 1px, transparent 1px)`, backgroundSize: "60px 60px" }} />);
const BG = "radial-gradient(ellipse at 40% 40%, #15191d 0%, #0a0c0e 65%, #050607 100%)";
const col = (c?: string) => c === "red" ? RED : c === "white" ? WHITE : c === "dim" ? "rgba(243,239,230,0.35)" : c === "green" ? GREEN : c === "blue" ? "#6fa8d8" : c && c.startsWith("#") ? c : AMBER;
const fmtNum = (v: number, dp = 0) => v.toLocaleString("en-US", { minimumFractionDigits: dp, maximumFractionDigits: dp });

// ---------------- gauge ----------------
// items: [{label, unit, v0, v1, min, max, danger, below, dp, style: dial|tank|bar, at, d, red}]
const Dial: React.FC<{ g: any; v: number; f: number }> = ({ g, v, f }) => {
  const R = 190, a0 = -225, span = 270, mn = g.min ?? 0, mx = g.max ?? 100;
  const ang = (x: number) => a0 + span * Math.min(1, Math.max(0, (x - mn) / (mx - mn)));
  const pt = (deg: number, r: number) => [R + 30 + Math.cos((deg * Math.PI) / 180) * r, R + 30 + Math.sin((deg * Math.PI) / 180) * r];
  const arc = (d0: number, d1: number, r: number) => { const [x0, y0] = pt(d0, r), [x1, y1] = pt(d1, r); return `M${x0},${y0} A${r},${r} 0 ${d1 - d0 > 180 ? 1 : 0} 1 ${x1},${y1}`; };
  const dz = g.danger != null ? (g.below ? [a0, ang(g.danger)] : [ang(g.danger), a0 + span]) : null;
  const bad = g.danger != null && (g.below ? v <= g.danger : v >= g.danger);
  const [nx, ny] = pt(ang(v), R - 34);
  return (
    <svg width={2 * R + 60} height={2 * R + 60} style={{ overflow: "visible" }}>
      <path d={arc(a0, a0 + span, R)} stroke="rgba(243,239,230,0.14)" strokeWidth={14} fill="none" />
      {dz ? <path d={arc(dz[0], dz[1], R)} stroke={RED} strokeOpacity={0.55} strokeWidth={14} fill="none" /> : null}
      <path d={arc(a0, Math.max(a0 + 0.5, ang(v)), R)} stroke={bad ? RED : AMBER} strokeWidth={14} fill="none" />
      {Array.from({ length: 28 }).map((_, i) => { const d = a0 + (span * i) / 27, [x0, y0] = pt(d, R - 22), [x1, y1] = pt(d, R - (i % 3 === 0 ? 44 : 32));
        return <line key={i} x1={x0} y1={y0} x2={x1} y2={y1} stroke="rgba(243,239,230,0.35)" strokeWidth={i % 3 === 0 ? 2 : 1} />; })}
      <line x1={R + 30} y1={R + 30} x2={nx} y2={ny} stroke={WHITE} strokeWidth={4} strokeLinecap="round" />
      <circle cx={R + 30} cy={R + 30} r={10} fill={WHITE} />
    </svg>
  );
};
const Tank: React.FC<{ g: any; v: number }> = ({ g, v }) => {
  const mn = g.min ?? 0, mx = g.max ?? 100, p = Math.min(1, Math.max(0, (v - mn) / (mx - mn))), hh = 360, ww = 150;
  const bad = g.danger != null && (g.below ? v <= g.danger : v >= g.danger), dp = g.danger != null ? (g.danger - mn) / (mx - mn) : null;
  return (
    <div style={{ position: "relative", width: ww, height: hh, border: "2px solid rgba(243,239,230,0.35)", borderRadius: 10, overflow: "hidden", background: "rgba(0,0,0,0.35)", margin: "0 auto" }}>
      <div style={{ position: "absolute", left: 0, right: 0, bottom: 0, height: hh * p, background: bad ? "linear-gradient(#e2574c, #a3261d)" : g.water ? "linear-gradient(#4f86b3, #1d3e5c)" : "linear-gradient(#f0c068, #b8862e)" }} />
      {dp != null ? <div style={{ position: "absolute", left: 0, right: 0, bottom: hh * dp, borderTop: `2px dashed ${RED}` }} /> : null}
      {Array.from({ length: 9 }).map((_, i) => <div key={i} style={{ position: "absolute", left: 0, width: i % 2 ? 18 : 30, bottom: (hh * (i + 1)) / 10, borderTop: "1px solid rgba(243,239,230,0.35)" }} />)}
    </div>
  );
};
const Gauge: React.FC<{ s: Shot; f: number }> = ({ s, f }) => {
  const len = s.dur + (s.ovl || 0), items: any[] = s.items || [], n = items.length;
  return (
    <AbsoluteFill style={{ background: BG, overflow: "hidden" }}>
      <Grid />
      <Head s={s} f={f} />
      <div style={{ position: "absolute", left: 0, right: 0, top: s.sub ? 330 : 250, display: "flex", justifyContent: "center", gap: n > 3 ? 40 : 110 }}>
        {items.map((g, i) => {
          const p = ramp(f, (g.at ?? 0.12) * len, ((g.at ?? 0.12) + (g.d ?? 0.6)) * len, g.lin ? (x: number) => x : io);
          const v = lerp(g.v0 ?? g.v1 ?? 0, g.v1 ?? g.v0 ?? 0, p);
          const bad = g.red || (g.danger != null && (g.below ? v <= g.danger : v >= g.danger));
          const app = ramp(f, 4 + i * 6, 22 + i * 6);
          return (
            <div key={i} style={{ width: g.style === "tank" ? 260 : 440, textAlign: "center", opacity: app, transform: `translateY(${(1 - app) * 16}px)` }}>
              {g.style === "tank" ? <Tank g={g} v={v} /> : <div style={{ height: 400, display: "flex", justifyContent: "center" }}><Dial g={g} v={v} f={f} /></div>}
              <div style={{ fontFamily: MONO, fontSize: 64, color: bad ? RED : WHITE, marginTop: g.style === "tank" ? 26 : -96, fontVariantNumeric: "tabular-nums" }}>
                {g.pre || ""}{fmtNum(v, g.dp ?? 0)}<span style={{ fontSize: 26, color: DIM, marginLeft: 8 }}>{g.unit || ""}</span></div>
              <div style={{ fontFamily: SANS, fontSize: 18, letterSpacing: 5, color: "rgba(243,239,230,0.7)", textTransform: "uppercase", marginTop: g.style === "tank" ? 8 : 64 }}>{g.label}</div>
              {g.note ? <div style={{ fontFamily: SANS, fontSize: 16, letterSpacing: 2, color: bad ? RED : DIM, marginTop: 8 }}>{g.note}</div> : null}
            </div>);
        })}
      </div>
      <SrcLine s={s} f={f} />
    </AbsoluteFill>
  );
};

// ---------------- chart ----------------
// x:[x0,x1] y:[y0,y1] log, series:[{pts, label, col, at, d, w}], lines:[{y,label,col}], marks:[{x,label,col}], xt:[[x,label]], yt:[[y,label]]
const Chart: React.FC<{ s: Shot; f: number }> = ({ s, f }) => {
  const len = s.dur + (s.ovl || 0), L = 200, T = s.sub ? 330 : 260, R = W - 200, B = H - 150;
  const [x0, x1] = s.x, [y0, y1] = s.y, lg = !!s.log;
  const ty = (y: number) => lg ? (Math.log10(Math.max(y, 1e-9)) - Math.log10(y0)) / (Math.log10(y1) - Math.log10(y0)) : (y - y0) / (y1 - y0);
  const X = (x: number) => L + ((x - x0) / (x1 - x0)) * (R - L), Y = (y: number) => B - Math.min(1.08, Math.max(-0.02, ty(y))) * (B - T);
  const grid = ramp(f, 0, 20);
  return (
    <AbsoluteFill style={{ background: BG, overflow: "hidden" }}>
      <Head s={s} f={f} />
      <svg width={W} height={H} style={{ position: "absolute", inset: 0 }}>
        <line x1={L} y1={B} x2={R} y2={B} stroke="rgba(243,239,230,0.35)" strokeWidth={1.5} opacity={grid} />
        <line x1={L} y1={T} x2={L} y2={B} stroke="rgba(243,239,230,0.2)" strokeWidth={1} opacity={grid} />
        {(s.yt || []).map(([y, l]: [number, string], i: number) => <g key={"y" + i} opacity={grid}><line x1={L} y1={Y(y)} x2={R} y2={Y(y)} stroke="rgba(243,239,230,0.07)" />
          <text x={L - 16} y={Y(y) + 6} textAnchor="end" fontFamily={MONO} fontSize={17} fill={DIM}>{l}</text></g>)}
        {(s.xt || []).map(([x, l]: [number, string], i: number) => <text key={"x" + i} x={X(x)} y={B + 34} textAnchor="middle" fontFamily={MONO} fontSize={17} fill={DIM} opacity={grid}>{l}</text>)}
        {(s.lines || []).map((ln: any, i: number) => { const o = ramp(f, (ln.at ?? 0.05) * len, ((ln.at ?? 0.05) + 0.1) * len);
          return <g key={"l" + i} opacity={o}><line x1={L} y1={Y(ln.y)} x2={R} y2={Y(ln.y)} stroke={col(ln.col || "red")} strokeWidth={2} strokeDasharray="10 8" />
            <text x={R} y={Y(ln.y) - 12} textAnchor="end" fontFamily={SANS} fontSize={17} letterSpacing={3} fill={col(ln.col || "red")}>{(ln.label || "").toUpperCase()}</text></g>; })}
        {(s.marks || []).map((m: any, i: number) => { const o = ramp(f, (m.at ?? 0.5) * len, ((m.at ?? 0.5) + 0.06) * len);
          return <g key={"m" + i} opacity={o}><line x1={X(m.x)} y1={T - 10} x2={X(m.x)} y2={B} stroke={col(m.col)} strokeWidth={1.5} strokeDasharray="4 6" />
            <text x={X(m.x) + 10} y={T + 4 + (m.dy || 0)} fontFamily={SANS} fontSize={17} letterSpacing={3} fill={col(m.col)}>{(m.label || "").toUpperCase()}</text></g>; })}
        {(s.series || []).map((sr: any, i: number) => {
          const pts: [number, number][] = sr.pts.map(([x, y]: [number, number]) => [X(x), Y(y)]);
          let tot = 0; const cum = [0]; for (let k = 1; k < pts.length; k++) { tot += Math.hypot(pts[k][0] - pts[k - 1][0], pts[k][1] - pts[k - 1][1]); cum.push(tot); }
          const p = ramp(f, (sr.at ?? 0.1) * len, ((sr.at ?? 0.1) + (sr.d ?? 0.7)) * len, sr.lin ? (x: number) => x : io), cut = tot * p;
          let k = 1; while (k < pts.length - 1 && cum[k] < cut) k++;
          const seg = Math.max(1e-6, cum[k] - cum[k - 1]), u = Math.min(1, Math.max(0, (cut - cum[k - 1]) / seg));
          const head = [lerp(pts[k - 1][0], pts[k][0], u), lerp(pts[k - 1][1], pts[k][1], u)];
          const d = "M" + pts.slice(0, k).map((q) => q.join(",")).join(" L") + ` L${head[0]},${head[1]}`;
          const c = col(sr.col), area = sr.area ? d + ` L${head[0]},${B} L${pts[0][0]},${B} Z` : null;
          const vx = lerp(sr.pts[k - 1][0], sr.pts[k][0], u), vy = lerp(sr.pts[k - 1][1], sr.pts[k][1], u);
          return <g key={"s" + i}>
            {area ? <path d={area} fill={c} opacity={0.12} /> : null}
            <path d={d} stroke={c} strokeWidth={sr.w || 4} fill="none" strokeLinejoin="round" strokeLinecap="round" />
            {p > 0.01 ? <circle cx={head[0]} cy={head[1]} r={8} fill={c} /> : null}
            {p > 0.01 && sr.val !== false ? <text x={head[0] + 16} y={head[1] - 14} fontFamily={MONO} fontSize={26} fill={WHITE}>{sr.vfmt === "t" ? "" : fmtNum(vy, sr.dp ?? 0)}{sr.unit || ""}</text> : null}
            {sr.label && p > 0.2 ? <text x={pts[pts.length - 1][0] - 4} y={pts[pts.length - 1][1] + (sr.ldy ?? 40)} textAnchor="end" fontFamily={SANS} fontSize={17} letterSpacing={3} fill={c} opacity={ramp(f, ((sr.at ?? 0.1) + 0.2) * len, ((sr.at ?? 0.1) + 0.3) * len)}>{sr.label.toUpperCase()}</text> : null}
            {void vx}
          </g>;
        })}
        {s.xlab ? <text x={R} y={B + 70} textAnchor="end" fontFamily={SANS} fontSize={16} letterSpacing={4} fill={DIM}>{s.xlab.toUpperCase()}</text> : null}
        {s.ylab ? <text x={L} y={T - 24} fontFamily={SANS} fontSize={16} letterSpacing={4} fill={DIM}>{s.ylab.toUpperCase()}</text> : null}
      </svg>
      <SrcLine s={s} f={f} />
    </AbsoluteFill>
  );
};

// ---------------- profile: 2.5D cross-section / diagram in data coordinates ----------------
// view:[x0,y0,x1,y1] (y up) · cam:[[cx,cy,zoom],...] · tilt (deg) · bg: rock|space|sky|sea|dark
// polys:[{pts, fill: rock|water|metal|hot|sky|#hex, at, d, rise:[y0,y1], op}] · paths:[{pts, col, w, at, d, dash, glow}]
// circles:[{c, r, kind: earth|moon|plain|core, name, at}] · pins:[{p, name, sub, at, col, side, up, below: data-y for a label under the drawing with a leader line}] · marker:{path, at, d, label, col}
// scale:{len, label} · bands:[{y, label}] (depth/altitude reference lines)
const Profile: React.FC<{ id: string; s: Shot; f: number }> = ({ id, s, f }) => {
  const len = s.dur + (s.ovl || 0), t = Math.min(1, Math.max(0, f / len));
  const [vx0, vy0, vx1, vy1] = s.view;
  const cams: [number, number, number][] = s.cam || [[(vx0 + vx1) / 2, (vy0 + vy1) / 2, 1]];
  let cc = cams[0];
  if (cams.length > 1) { const sg = Math.min(cams.length - 2, Math.floor(t * (cams.length - 1))), lt = io(Math.min(1, t * (cams.length - 1) - sg));
    cc = [lerp(cams[sg][0], cams[sg + 1][0], lt), lerp(cams[sg][1], cams[sg + 1][1], lt), Math.exp(lerp(Math.log(cams[sg][2]), Math.log(cams[sg + 1][2]), lt))]; }
  const fw = 1720, fh = 860; // drawing area
  const base = Math.min(fw / (vx1 - vx0), fh / (vy1 - vy0)), k = base * cc[2] * (s.ky ? 1 : 1);
  const kyy = k * (s.vex || 1); // vertical exaggeration
  const P = (x: number, y: number): [number, number] => [W / 2 + (x - cc[0]) * k, H / 2 + 40 - (y - cc[1]) * kyy];
  const path = (pts: [number, number][]) => "M" + pts.map(([x, y]) => P(x, y).join(",")).join(" L");
  const fills: Record<string, string> = { rock: "url(#rockg)", water: "url(#waterg)", metal: "url(#metalg)", hot: "url(#hotg)", sky: "rgba(110,150,200,0.08)", dark: "#0c0d0e" };
  const bgs: Record<string, string> = {
    rock: "radial-gradient(ellipse at 50% 30%, #1d1a16 0%, #0d0b09 70%, #060504 100%)", space: "radial-gradient(ellipse at 50% 50%, #070a12 0%, #020306 80%)",
    sky: "linear-gradient(#0a1424 0%, #142238 55%, #1c2b3d 100%)", sea: "linear-gradient(#0d1520 0%, #0c1a26 45%, #07121b 100%)", dark: BG };
  const drawPath = (pts: [number, number][], p: number) => {
    const px = pts.map(([x, y]) => P(x, y)); let tot = 0; const cum = [0];
    for (let i = 1; i < px.length; i++) { tot += Math.hypot(px[i][0] - px[i - 1][0], px[i][1] - px[i - 1][1]); cum.push(tot); }
    const cut = tot * p; let i = 1; while (i < px.length - 1 && cum[i] < cut) i++;
    const u = Math.min(1, Math.max(0, (cut - cum[i - 1]) / Math.max(1e-6, cum[i] - cum[i - 1])));
    const hd: [number, number] = [lerp(px[i - 1][0], px[i][0], u), lerp(px[i - 1][1], px[i][1], u)];
    return { d: "M" + px.slice(0, i).map((q) => q.join(",")).join(" L") + ` L${hd[0]},${hd[1]}`, hd };
  };
  const tilt = s.tilt || 0, drift = s.drift ?? 0.03;
  const stars = React.useMemo(() => Array.from({ length: 160 }).map((_, i) => [(i * 7919) % W, (i * 104729) % H, ((i * 31) % 10) / 10]), []);
  return (
    <AbsoluteFill style={{ background: bgs[s.bg || "dark"] || bgs.dark, overflow: "hidden" }}>
      {s.bg === "space" ? stars.map(([x, y, b], i) => <div key={i} style={{ position: "absolute", left: x, top: y, width: 2, height: 2, borderRadius: 2, background: `rgba(255,255,255,${0.15 + b * 0.5})` }} />) : <Grid o={0.025} />}
      <AbsoluteFill style={{ perspective: 1800, perspectiveOrigin: "50% 30%" }}>
        <AbsoluteFill style={{ transform: `rotateX(${tilt}deg) scale(${1 + drift * io(t)})`, transformOrigin: "50% 60%" }}>
          <svg width={W} height={H} style={{ position: "absolute", inset: 0, overflow: "visible" }}>
            <defs>
              <linearGradient id="rockg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#3a332b" /><stop offset="1" stopColor="#1a1612" /></linearGradient>
              <linearGradient id="waterg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#3f6f96" stopOpacity={0.85} /><stop offset="1" stopColor="#122a40" stopOpacity={0.95} /></linearGradient>
              <linearGradient id="metalg" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#5b6168" /><stop offset="1" stopColor="#24282c" /></linearGradient>
              <radialGradient id="hotg"><stop offset="0" stopColor="#ffd27a" /><stop offset="0.5" stopColor="#e2574c" /><stop offset="1" stopColor="#5a120c" /></radialGradient>
              <radialGradient id="earthg" cx="0.35" cy="0.35"><stop offset="0" stopColor="#4d86b8" /><stop offset="0.7" stopColor="#1f4466" /><stop offset="1" stopColor="#0b1a29" /></radialGradient>
              <radialGradient id="moong" cx="0.35" cy="0.35"><stop offset="0" stopColor="#bdb6aa" /><stop offset="0.75" stopColor="#6e675d" /><stop offset="1" stopColor="#2a2723" /></radialGradient>
            </defs>
            {(s.bands || []).map((b: any, i: number) => { const [bx0, by] = P(vx0 - 1e6, b.y), [bx1] = P(vx1 + 1e6, b.y);
              return <g key={"b" + i} opacity={ramp(f, 4, 20) * 0.9}><line x1={Math.max(-50, bx0)} y1={by} x2={Math.min(W + 50, bx1)} y2={by} stroke="rgba(243,239,230,0.12)" strokeDasharray="6 10" />
                <text x={120} y={by + ((s.bands as any[]).some((o) => o.y > b.y && Math.abs(P(0, o.y)[1] - by) < 26) ? 20 : -8)} fontFamily={MONO} fontSize={15} fill="rgba(243,239,230,0.45)">{b.label}</text></g>; })}
            {(s.polys || []).map((pg: any, i: number) => {
              const o = ramp(f, (pg.at ?? 0) * len, ((pg.at ?? 0) + (pg.d ?? 0.08)) * len) * (pg.op ?? 1);
              const clip = pg.rise ? `cl${i}` : undefined;
              const ry = pg.rise ? lerp(pg.rise[0], pg.rise[1], ramp(f, (pg.rat ?? pg.at ?? 0) * len, ((pg.rat ?? pg.at ?? 0) + (pg.rd ?? 0.6)) * len, io)) : 0;
              return <g key={"p" + i} opacity={o}>
                {clip ? <clipPath id={clip}><rect x={-2000} y={P(0, ry)[1]} width={W + 4000} height={H * 4} /></clipPath> : null}
                <path d={path(pg.pts) + " Z"} fill={fills[pg.fill] || pg.fill || fills.rock} stroke={pg.stroke ? col(pg.stroke) : "none"} strokeWidth={pg.sw || 1.5} clipPath={clip ? `url(#${clip})` : undefined} />
              </g>;
            })}
            {(s.circles || []).map((c: any, i: number) => { const [cx, cy] = P(c.c[0], c.c[1]), r = c.r * k, o = ramp(f, (c.at ?? 0) * len, ((c.at ?? 0) + 0.08) * len);
              const fill = c.kind === "earth" ? "url(#earthg)" : c.kind === "moon" ? "url(#moong)" : c.kind === "core" ? "url(#hotg)" : "none";
              return <circle key={"c" + i} cx={cx} cy={cy} r={Math.max(2, r)} fill={fill} stroke={c.kind === "plain" ? col(c.col) : "none"} strokeWidth={2} strokeDasharray={c.dash} opacity={o} />; })}
            {(s.paths || []).map((pp: any, i: number) => {
              const p = ramp(f, (pp.at ?? 0.1) * len, ((pp.at ?? 0.1) + (pp.d ?? 0.5)) * len, pp.lin ? (x: number) => x : io);
              if (p <= 0) return null; const { d, hd } = drawPath(pp.pts, p), c = col(pp.col);
              return <g key={"l" + i}>
                {pp.glow ? <path d={d} stroke={c} strokeWidth={(pp.w || 3) * 4} opacity={0.18} fill="none" strokeLinecap="round" strokeLinejoin="round" /> : null}
                <path d={d} stroke={c} strokeWidth={pp.w || 3} fill="none" strokeDasharray={pp.dash} strokeLinecap="round" strokeLinejoin="round" />
                {pp.head && p < 1 ? <circle cx={hd[0]} cy={hd[1]} r={7} fill={c} /> : null}
              </g>;
            })}
            {s.marker ? (() => { const m = s.marker, pts = (s.paths || [])[m.path ?? 0]?.pts || m.pts; if (!pts) return null;
              const p = ramp(f, (m.at ?? 0.1) * len, ((m.at ?? 0.1) + (m.d ?? 0.7)) * len, m.lin ? (x: number) => x : io), { hd } = drawPath(pts, Math.max(0.0001, p)), c = col(m.col || "white");
              const pulse = 1 + 0.5 * ((f % 30) / 30);
              return <g><circle cx={hd[0]} cy={hd[1]} r={14 * pulse} fill="none" stroke={c} strokeOpacity={1 - (f % 30) / 30} strokeWidth={2} /><circle cx={hd[0]} cy={hd[1]} r={9} fill={c} /></g>; })() : null}
          </svg>
          {(s.pins || []).map((pn: any, i: number) => { const [x, y] = P(pn.p[0], pn.p[1]), o = ramp(f, (pn.at ?? 0.2) * len, ((pn.at ?? 0.2) + 0.06) * len), c = col(pn.col), left = pn.side === "l";
            return <div key={"n" + i} style={{ position: "absolute", left: x, top: y, opacity: o }}>
              <div style={{ position: "absolute", left: -7, top: -7, width: 14, height: 14, borderRadius: 99, background: c, boxShadow: `0 0 16px ${c}` }} />
              {pn.below != null ? <div style={{ position: "absolute", left: -1, top: 10, width: 2, height: Math.max(0, P(0, pn.below)[1] - y), background: c, opacity: 0.55 }} /> : null}
              <div style={{ position: "absolute", [left ? "right" : "left"]: pn.below != null ? -2 : 22, top: pn.below != null ? P(0, pn.below)[1] - y + 16 : pn.up ? -64 : -16, whiteSpace: "nowrap", textAlign: left ? "right" : "left", textShadow: "0 2px 12px rgba(0,0,0,0.95)" } as any}>
                <div style={{ fontFamily: SANS, fontSize: pn.size || 22, letterSpacing: 4, color: WHITE, fontWeight: 600, textTransform: "uppercase" }}>{pn.name}</div>
                {pn.sub ? <div style={{ fontFamily: MONO, fontSize: 17, color: pn.col === "red" ? RED : AMBER, marginTop: 4, letterSpacing: 1 }}>{pn.sub}</div> : null}
              </div></div>; })}
          {(s.circles || []).filter((c: any) => c.name).map((c: any, i: number) => { const [x, y] = P(c.c[0], c.c[1]), r = c.r * k;
            return <div key={"cn" + i} style={{ position: "absolute", left: x, top: y + r + 16, transform: "translateX(-50%)", fontFamily: SANS, fontSize: 18, letterSpacing: 5, color: DIM, textTransform: "uppercase", opacity: ramp(f, (c.at ?? 0) * len + 6, (c.at ?? 0) * len + 24), whiteSpace: "nowrap" }}>{c.name}</div>; })}
          {s.marker && s.marker.label ? (() => { const m = s.marker, pts = (s.paths || [])[m.path ?? 0]?.pts || m.pts;
            const p = ramp(f, (m.at ?? 0.1) * len, ((m.at ?? 0.1) + (m.d ?? 0.7)) * len, m.lin ? (x: number) => x : io), { hd } = drawPath(pts, Math.max(0.0001, p));
            return <div style={{ position: "absolute", left: hd[0] + 20, top: hd[1] - 46, fontFamily: MONO, fontSize: 20, color: WHITE, letterSpacing: 2, textShadow: "0 2px 12px #000", whiteSpace: "nowrap" }}>{m.label}</div>; })() : null}
        </AbsoluteFill>
      </AbsoluteFill>
      {s.scale ? <div style={{ position: "absolute", right: 120, bottom: 110, textAlign: "center", opacity: ramp(f, 10, 30) }}>
        <div style={{ width: s.scale.len * k, height: 8, borderLeft: `2px solid ${DIM}`, borderRight: `2px solid ${DIM}`, borderBottom: `2px solid ${DIM}` }} />
        <div style={{ fontFamily: MONO, fontSize: 16, color: DIM, marginTop: 8 }}>{s.scale.label}</div></div> : null}
      {s.tag ? <div style={{ position: "absolute", right: 90, top: 70, fontFamily: SANS, fontSize: 16, letterSpacing: 4, color: "rgba(255,255,255,0.75)", textTransform: "uppercase" }}>{s.tag}</div> : null}
      <Head s={s} f={f} />
      <SrcLine s={s} f={f} />
    </AbsoluteFill>
  );
};

// ---------------- split screen: "meanwhile" ----------------
// panels:[{src,w,h,kb,grade,loc,time,label}] head
const GR: Record<string, string> = { archive: "sepia(0.12) contrast(1.06) saturate(0.85) brightness(0.92)", bw: "grayscale(1) contrast(1.1) brightness(0.9)", cool: "saturate(0.8) contrast(1.05) brightness(0.9) hue-rotate(-6deg)", night: "saturate(0.6) brightness(0.62) contrast(1.15) hue-rotate(-12deg)", none: "none" };
const Split: React.FC<{ id: string; s: Shot; f: number }> = ({ id, s, f }) => {
  const len = s.dur + (s.ovl || 0), t = Math.min(1, f / len), ps: any[] = s.panels || [], n = ps.length || 2, gap = 6, pw = (W - gap * (n - 1)) / n;
  return (
    <AbsoluteFill style={{ background: "#000" }}>
      {ps.map((p, i) => {
        const [z, cx, cy] = kbAt(p.kb || [[1.04, 0.5, 0.5], [1.14, 0.5, 0.5]], t), pl = coverPlace(p.w, p.h, pw, H, z, cx, cy);
        const a = ramp(f, i * 8, 18 + i * 8);
        return <div key={i} style={{ position: "absolute", left: i * (pw + gap), top: 0, width: pw, height: H, overflow: "hidden", opacity: a }}>
          {p.src ? <Img src={A(id, p.src)} style={{ position: "absolute", left: pl.x, top: pl.y, width: pl.w, height: pl.h, filter: GR[p.grade || "archive"] || p.grade }} /> : <div style={{ position: "absolute", inset: 0, background: BG }} />}
          <div style={{ position: "absolute", left: 0, right: 0, bottom: 0, height: 380, background: "linear-gradient(rgba(0,0,0,0), rgba(0,0,0,0.85))" }} />
          <div style={{ position: "absolute", left: 60, bottom: 110 }}>
            {p.time ? <div style={{ fontFamily: MONO, fontSize: 34, color: WHITE, letterSpacing: 2, marginBottom: 10 }}><span style={{ color: RED, fontSize: 18, verticalAlign: "middle", marginRight: 10 }}>●</span>{p.time}</div> : null}
            <div style={{ fontFamily: SANS, fontSize: 22, letterSpacing: 6, color: WHITE, fontWeight: 600, textTransform: "uppercase" }}>{p.loc}</div>
            {p.label ? <div style={{ fontFamily: SANS, fontSize: 18, color: DIM, marginTop: 8, maxWidth: pw - 120, lineHeight: 1.35 }}>{p.label}</div> : null}
          </div>
          {p.credit ? <div style={{ position: "absolute", right: 30, bottom: 30, fontFamily: SANS, fontSize: 13, color: "rgba(255,255,255,0.5)" }}>{p.credit}</div> : null}
          {p.rep ? <div style={{ position: "absolute", right: 30, top: 40, fontFamily: SANS, fontSize: 14, letterSpacing: 4, color: "rgba(255,255,255,0.7)", textTransform: "uppercase" }}>{p.rep}</div> : null}
        </div>;
      })}
      {Array.from({ length: n - 1 }).map((_, i) => <div key={"d" + i} style={{ position: "absolute", left: (i + 1) * pw + i * gap, top: 0, width: gap, height: H * ramp(f, 0, 20, io), background: AMBER, opacity: 0.85 }} />)}
      {s.head !== false ? <div style={{ position: "absolute", left: 0, right: 0, top: 60, textAlign: "center" }}>
        <span style={{ display: "inline-block", padding: "10px 26px", background: "rgba(0,0,0,0.72)", border: `1px solid ${AMBER}`, fontFamily: SANS, fontSize: 20, letterSpacing: 9, color: AMBER, opacity: ramp(f, 6, 22) }}>{s.head || "MEANWHILE"}</span></div> : null}
    </AbsoluteFill>
  );
};

// ---------------- decision point ----------------
// n, time, q, opts[], pick, at, note
const Decision: React.FC<{ s: Shot; f: number }> = ({ s, f }) => {
  const len = s.dur + (s.ovl || 0), opts: string[] = s.opts || [], pk = ramp(f, (s.at ?? 0.6) * len, ((s.at ?? 0.6) + 0.05) * len);
  return (
    <AbsoluteFill style={{ background: BG }}>
      <Grid />
      <div style={{ position: "absolute", left: 200, top: 170, right: 200 }}>
        <div style={{ display: "flex", alignItems: "center", gap: 26, opacity: ramp(f, 0, 14) }}>
          <div style={{ width: 16, height: 16, transform: "rotate(45deg)", background: RED }} />
          <div style={{ fontFamily: SANS, fontSize: 22, letterSpacing: 9, color: RED, fontWeight: 600 }}>{(s.n || "DECISION POINT").toUpperCase()}</div>
          {s.time ? <div style={{ fontFamily: MONO, fontSize: 26, color: WHITE, letterSpacing: 2, marginLeft: 20 }}>{s.time}</div> : null}
        </div>
        <div style={{ fontFamily: SERIF, fontSize: 64, color: WHITE, lineHeight: 1.18, marginTop: 40, opacity: ramp(f, 6, 26), transform: `translateY(${(1 - ramp(f, 6, 30)) * 12}px)`, maxWidth: 1450 }}>{s.q}</div>
        <div style={{ marginTop: 56 }}>
          {opts.map((o, i) => { const on = i === s.pick, a = ramp(f, 18 + i * 8, 32 + i * 8);
            return <div key={i} style={{ display: "flex", alignItems: "center", gap: 28, marginBottom: 22, opacity: a * (pk > 0 && !on ? 1 - 0.65 * pk : 1), transform: `translateX(${(1 - a) * -16}px)` }}>
              <div style={{ width: 44, height: 44, border: `2px solid ${on ? lerpCol(pk) : "rgba(243,239,230,0.4)"}`, display: "flex", alignItems: "center", justifyContent: "center", fontFamily: MONO, fontSize: 22, color: on && pk > 0.5 ? INK : WHITE, background: on ? `rgba(232,176,75,${pk})` : "transparent" }}>{String.fromCharCode(65 + i)}</div>
              <div style={{ fontFamily: SANS, fontSize: 34, color: on ? WHITE : "rgba(243,239,230,0.85)", fontWeight: on && pk > 0.5 ? 600 : 400 }}>{o}</div>
            </div>; })}
        </div>
        {s.note ? <div style={{ fontFamily: SANS, fontSize: 22, letterSpacing: 2, color: DIM, marginTop: 30, opacity: ramp(f, ((s.at ?? 0.6) + 0.08) * len, ((s.at ?? 0.6) + 0.16) * len) }}>{s.note}</div> : null}
      </div>
    </AbsoluteFill>
  );
};
const lerpCol = (p: number) => (p > 0.5 ? AMBER : "rgba(243,239,230,0.4)");

// ---------------- status board ----------------
// head, sub, rows:[[label, v0, v1, at, red?]] — values flip at `at` (0..1 of shot), red flips flash
const Board: React.FC<{ s: Shot; f: number }> = ({ s, f }) => {
  const len = s.dur + (s.ovl || 0), rows: any[] = s.rows || [];
  return (
    <AbsoluteFill style={{ background: "#07090a" }}>
      <AbsoluteFill style={{ background: "repeating-linear-gradient(0deg, rgba(255,255,255,0.015) 0px, rgba(255,255,255,0.015) 1px, transparent 1px, transparent 4px)" }} />
      <Head s={s} f={f} top={90} />
      <div style={{ position: "absolute", left: 200, right: 200, top: s.sub ? 330 : 250 }}>
        {rows.map((r, i) => { const [lab, v0, v1, at, red] = r, a = ramp(f, 6 + i * 5, 20 + i * 5), fl = at != null ? ramp(f, at * len, at * len + 4) : 0;
          const flash = at != null && f > at * len && f < at * len + 24 ? (Math.floor((f - at * len) / 4) % 2 ? 1 : 0.4) : 1;
          const v = fl > 0.5 ? v1 : v0, bad = red && fl > 0.5;
          return <div key={i} style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline", padding: "16px 0", borderBottom: "1px solid rgba(243,239,230,0.1)", opacity: a }}>
            <div style={{ fontFamily: MONO, fontSize: 30, color: "rgba(243,239,230,0.8)", letterSpacing: 2 }}>{lab}</div>
            <div style={{ fontFamily: MONO, fontSize: 34, color: bad ? RED : r[5] === "g" ? GREEN : WHITE, letterSpacing: 3, opacity: flash, fontWeight: bad ? 600 : 400 }}>{v}</div>
          </div>; })}
      </div>
      <SrcLine s={s} f={f} />
    </AbsoluteFill>
  );
};

// ---------------- series opener: COUNTDOWN ----------------
const CdOpen: React.FC<{ s: Shot; f: number }> = ({ s, f }) => {
  const len = s.dur, n = s.n ?? 5, tick = Math.max(0, n - Math.floor(f / 8)), dig = ramp(f, 0, 6) * (1 - ramp(f, n * 8 + 2, n * 8 + 10));
  const w = ramp(f, n * 8 + 6, n * 8 + 30), out = 1 - ramp(f, len - 18, len - 2, io), ls = lerp(40, 22, ramp(f, n * 8 + 6, len - 10, eo));
  return (
    <AbsoluteFill style={{ background: "#000", alignItems: "center", justifyContent: "center", opacity: out }}>
      <div style={{ position: "absolute", fontFamily: MONO, fontSize: 150, color: WHITE, opacity: dig, letterSpacing: 8, fontVariantNumeric: "tabular-nums" }}>
        00:00:{p2(tick)}<span style={{ color: RED }}>{Math.floor(f / 4) % 2 ? "." : " "}</span></div>
      <div style={{ opacity: w, textAlign: "center" }}>
        <div style={{ fontFamily: SANS, fontWeight: 600, fontSize: 118, color: WHITE, letterSpacing: ls, marginRight: -ls }}>COUNTDOWN</div>
        <div style={{ width: 640 * ramp(f, n * 8 + 14, n * 8 + 44, io), height: 2, background: RED, margin: "26px auto 24px" }} />
        <div style={{ fontFamily: SANS, fontSize: 20, letterSpacing: 10, color: DIM, textTransform: "uppercase" }}>{s.sub || "A Case Unsealed series · every minute counts"}</div>
      </div>
    </AbsoluteFill>
  );
};

// ---------------- layer ----------------
const CdShot: React.FC<{ id: string; s: Shot }> = ({ id, s }) => {
  const f = useCurrentFrame();
  switch (s.k) {
    case "gauge": return <Gauge s={s} f={f} />;
    case "chart": return <Chart s={s} f={f} />;
    case "profile": return <Profile id={id} s={s} f={f} />;
    case "split": return <Split id={id} s={s} f={f} />;
    case "decision": return <Decision s={s} f={f} />;
    case "board": return <Board s={s} f={f} />;
    case "cdopen": return <CdOpen s={s} f={f} />;
    default: return null;
  }
};
const Fade: React.FC<{ fin: number; fout: number; len: number; children: React.ReactNode }> = ({ fin, fout, len, children }) => {
  const f = useCurrentFrame();
  const o = (fin ? interpolate(f, [0, fin], [0, 1], { ...clampE, easing: io }) : 1) * (fout ? 1 - interpolate(f, [len - fout, len], [0, 1], { ...clampE, easing: io }) : 1);
  return <AbsoluteFill style={{ opacity: o }}>{children}</AbsoluteFill>;
};
const Grain2: React.FC = () => {
  const f = useCurrentFrame(), ox = (f * 137) % 512, oy = (f * 251) % 512;
  return <AbsoluteFill style={{ pointerEvents: "none" }}>
    <AbsoluteFill style={{ backgroundImage: `url(${staticFile("usdoc/_fx/grain.png")})`, backgroundPosition: `${ox}px ${oy}px`, opacity: 0.06, mixBlendMode: "overlay" }} />
    <AbsoluteFill style={{ background: "radial-gradient(ellipse at 50% 50%, rgba(0,0,0,0) 60%, rgba(0,0,0,0.38) 100%)" }} /></AbsoluteFill>;
};
const Seal: React.FC<{ film: CdFilm }> = ({ film }) => {
  const f = useCurrentFrame(); if ((film as any).brand === false || f < 90) return null;
  const cur = film.shots.find((s) => f >= s.from && f < s.from + s.dur);
  if (!cur || !CD_KINDS.includes(cur.k) || cur.k === "cdopen") return null;
  return <Img src={staticFile("usdoc/_fx/brand_seal.png")} style={{ position: "absolute", left: 50, top: 42, width: 58, height: 58, opacity: 0.72, filter: "drop-shadow(0 2px 8px rgba(0,0,0,0.8))" }} />;
};

export const Countdown: React.FC<{ film: CdFilm }> = ({ film }) => {
  const id = film.id;
  return (
    <AbsoluteFill style={{ background: "#000" }}>
      <UsDoc film={film} />
      {film.shots.map((s, i) => {
        if (!CD_KINDS.includes(s.k)) return null;
        const len = s.dur + (s.ovl || 0);
        return <Sequence key={"cd" + i} from={s.from} durationInFrames={Math.max(1, len)} layout="none">
          <Fade fin={s.fin || 0} fout={s.fout || 0} len={len}><CdShot id={id} s={s} /><Grain2 /></Fade>
        </Sequence>;
      })}
      <Seal film={film} />
      <ClockHud film={film} />
    </AbsoluteFill>
  );
};
export { FPS };
