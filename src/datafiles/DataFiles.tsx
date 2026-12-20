// THE DATA FILES — Case Unsealed series where the story is told through numbers.
// Wraps the usdoc engine (src/usdoc/Engine.tsx, untouched) and draws chart shots on top of it.
// Timeline/props come from scripts/usdoc_make.py exactly like any usdoc film; unknown shot kinds pass through
// (usdoc draws black under them) and are rendered here.
//
// Chart grammar (every chart): ink background + faint 60 px grid · top-left mono "DATA FILE 0N · FIG n" in amber
// and a headline in Inter 600 · numbers in IBM Plex Mono (tabular) · amber = the money this story follows,
// red = loss / crime, grey = everything else · bottom-left "SOURCE ·" line (every figure is sourced on screen).
import React from "react";
import { AbsoluteFill, Img, Sequence, interpolate, staticFile, useCurrentFrame } from "remotion";
import { UsDoc, Film, Shot, AMBER, RED, INK, SERIF, SANS, MONO, PAPER, ramp, io, eo, lerp, kbAt } from "../usdoc/Engine";

const W = 1920, H = 1080, WHITE = "#f3efe6", GREY = "rgba(243,239,230,0.34)", DIM = "rgba(243,239,230,0.55)";
export const DF_KINDS = ["dfopen", "bars", "cols", "line", "counter", "flow", "compare", "squares", "tx", "dots", "split", "reveal"];
const col = (c?: string) => (c === "red" ? RED : c === "grey" ? "rgba(243,239,230,0.42)" : c === "white" ? WHITE : AMBER);

/** number → text. f = {pre, post, dec, unit: "T"|"B"|"M"|"K"|"" (divides), sep} */
export function fmt(v: number, f: any = {}) {
  const div = { T: 1e12, B: 1e9, M: 1e6, K: 1e3 }[f.unit as string] || 1;
  const x = v / div, dec = f.dec ?? (div > 1 && Math.abs(x) < 10 ? 1 : 0);
  const s = x.toLocaleString("en-US", { minimumFractionDigits: dec, maximumFractionDigits: dec });
  const u = f.unit ? (f.unitText ?? { T: " trillion", B: " billion", M: " million", K: "K" }[f.unit as string]) : "";
  return (f.pre || "") + s + (f.short && f.unit ? f.unit : u) + (f.post || "");
}

// ---------------- chrome shared by every chart ----------------
const Chrome: React.FC<{ s: Shot; f: number; children: React.ReactNode }> = ({ s, f, children }) => (
  <AbsoluteFill style={{ background: INK, overflow: "hidden" }}>
    <AbsoluteFill style={{ background: "radial-gradient(ellipse at 50% 42%, #12161b 0%, #07090b 72%)" }} />
    <AbsoluteFill style={{ backgroundImage: "linear-gradient(rgba(255,255,255,0.022) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.022) 1px, transparent 1px)", backgroundSize: "60px 60px", opacity: ramp(f, 0, 20) }} />
    <div style={{ position: "absolute", left: 150, top: 64, opacity: ramp(f, 2, 16) }}>
      <div style={{ fontFamily: MONO, fontSize: 17, letterSpacing: 5, color: AMBER }}>DATA FILE {s.file || "01"}<span style={{ color: GREY }}>  ·  FIG {String(s.fig || 1).padStart(2, "0")}</span></div>
      {s.head ? <div style={{ fontFamily: SANS, fontWeight: 600, fontSize: 40, color: WHITE, marginTop: 12, letterSpacing: 0.2, opacity: ramp(f, 4, 22), transform: `translateY(${(1 - ramp(f, 4, 26)) * 8}px)` }}>{s.head}</div> : null}
      {s.sub ? <div style={{ fontFamily: SANS, fontSize: 22, color: DIM, marginTop: 8, opacity: ramp(f, 10, 28) }}>{s.sub}</div> : null}
    </div>
    {children}
    {s.src ? <div style={{ position: "absolute", left: 150, bottom: 50, fontFamily: SANS, fontSize: 15, letterSpacing: 2.5, color: "rgba(243,239,230,0.42)", textTransform: "uppercase", opacity: ramp(f, 14, 30) }}>
      <span style={{ color: AMBER }}>Source</span> · {s.src}</div> : null}
    {s.note ? <div style={{ position: "absolute", right: 110, bottom: 50, fontFamily: MONO, fontSize: 16, letterSpacing: 1.5, color: "rgba(243,239,230,0.42)", opacity: ramp(f, 14, 30) }}>{s.note}</div> : null}
  </AbsoluteFill>
);

// ---------------- series opener ----------------
const Open: React.FC<{ s: Shot; f: number }> = ({ s, f }) => {
  const d = s.dur, out = 1 - ramp(f, d - 24, d - 2, io);
  const word = "THE DATA FILES", bars = [0.42, 0.66, 0.31, 0.88, 0.54, 1.0, 0.73];
  return (
    <AbsoluteFill style={{ background: "#000", alignItems: "center", justifyContent: "center", opacity: out }}>
      <AbsoluteFill style={{ backgroundImage: "linear-gradient(rgba(255,255,255,0.03) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.03) 1px, transparent 1px)", backgroundSize: "60px 60px", opacity: ramp(f, 0, 30) }} />
      <div style={{ display: "flex", alignItems: "flex-end", gap: 14, height: 150, marginBottom: 46 }}>
        {bars.map((b, i) => <div key={i} style={{ width: 26, height: 150 * b * ramp(f, 6 + i * 4, 34 + i * 4, eo), background: i === 5 ? RED : i === 3 ? AMBER : "rgba(243,239,230,0.28)" }} />)}
      </div>
      <div style={{ display: "flex" }}>
        {word.split("").map((c, i) => <span key={i} style={{ fontFamily: MONO, fontWeight: 500, fontSize: 96, letterSpacing: 26, color: WHITE, opacity: ramp(f, 18 + i * 2, 40 + i * 2) }}>{c === " " ? "\u00a0" : c}</span>)}
      </div>
      <div style={{ width: 760 * ramp(f, 34, 70, io), height: 2, background: AMBER, margin: "26px 0 28px" }} />
      <div style={{ fontFamily: MONO, fontSize: 22, letterSpacing: 8, color: AMBER, opacity: ramp(f, 46, 70) }}>FILE {s.file || "01"}</div>
      {s.title ? <div style={{ fontFamily: SERIF, fontSize: 46, color: "rgba(243,239,230,0.85)", marginTop: 18, opacity: ramp(f, 56, 84) }}>{s.title}</div> : null}
      <div style={{ position: "absolute", bottom: 64, fontFamily: SANS, fontSize: 18, letterSpacing: 7, color: "rgba(243,239,230,0.45)", opacity: ramp(f, 60, 90) }}>A CASE UNSEALED SERIES · EVERY NUMBER SOURCED</div>
    </AbsoluteFill>
  );
};

// ---------------- horizontal ranked bars ----------------
const Bars: React.FC<{ s: Shot; f: number }> = ({ s, f }) => {
  const rows: any[] = s.rows || [], n = rows.length, top = s.head ? 260 : 190, avail = 880 - top;
  const rh = Math.min(92, avail / n), x0 = 640, x1 = 1600, max = s.max || Math.max(...rows.map((r) => r.v));
  const st = s.stagger ?? Math.min(10, 60 / n), log = !!s.log;
  const scale = (v: number) => (log ? Math.log10(1 + v) / Math.log10(1 + max) : v / max);
  return (
    <Chrome s={s} f={f}>
      {rows.map((r, i) => {
        const a = 10 + i * st, k = ramp(f, a, a + 34, eo), y = top + i * rh, hi = s.hi === i || r.hi;
        const c = r.c ? col(r.c) : hi ? AMBER : "rgba(243,239,230,0.3)", bh = Math.max(14, rh * 0.5);
        return <div key={i} style={{ position: "absolute", left: 0, top: y, width: W, height: rh, opacity: ramp(f, a - 4, a + 8) * (s.dimOthers && !hi ? 0.55 : 1) }}>
          <div style={{ position: "absolute", left: 150, width: x0 - 180, top: rh / 2 - 18, textAlign: "right", fontFamily: SANS, fontSize: Math.min(28, rh * 0.36), fontWeight: hi ? 600 : 400, color: hi ? WHITE : DIM, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>{r.l}</div>
          {r.note ? <div style={{ position: "absolute", left: 150, width: x0 - 180, top: rh / 2 + 14, textAlign: "right", fontFamily: SANS, fontSize: 16, color: GREY, whiteSpace: "nowrap" }}>{r.note}</div> : null}
          <div style={{ position: "absolute", left: x0, top: (rh - bh) / 2, width: Math.max(3, (x1 - x0) * scale(r.v) * k), height: bh, background: c }} />
          <div style={{ position: "absolute", left: x0 + Math.max(3, (x1 - x0) * scale(r.v) * k) + 18, top: rh / 2 - 19, fontFamily: MONO, fontWeight: 500, fontSize: Math.min(32, rh * 0.4), color: hi ? WHITE : DIM, whiteSpace: "nowrap", fontVariantNumeric: "tabular-nums" }}>
            {r.vt || fmt(r.v * k, s.fmt)}</div>
        </div>;
      })}
    </Chrome>
  );
};

// ---------------- vertical columns (usually over time) ----------------
const Cols: React.FC<{ s: Shot; f: number }> = ({ s, f }) => {
  const items: any[] = s.items || [], n = items.length, x0 = 230, x1 = 1690, base = 850, hgt = 470;
  const max = s.max || Math.max(...items.map((r) => r[1])), slot = (x1 - x0) / n, bw = Math.min(110, slot * 0.62);
  const st = s.stagger ?? Math.min(8, 70 / n);
  return (
    <Chrome s={s} f={f}>
      <div style={{ position: "absolute", left: x0 - 20, top: base, width: x1 - x0 + 40, height: 1, background: "rgba(243,239,230,0.3)" }} />
      {items.map((r, i) => {
        const a = 10 + i * st, k = ramp(f, a, a + 30, eo), h = hgt * (r[1] / max) * k, x = x0 + i * slot + slot / 2;
        const hi = s.hi === i || (s.hiFrom !== undefined && i >= s.hiFrom), c = r[2] ? col(r[2]) : hi ? AMBER : "rgba(243,239,230,0.3)";
        return <React.Fragment key={i}>
          <div style={{ position: "absolute", left: x - bw / 2, top: base - h, width: bw, height: h, background: c, opacity: ramp(f, a - 2, a + 6) }} />
          {s.values !== false ? <div style={{ position: "absolute", left: x - 120, width: 240, top: base - h - 46, textAlign: "center", fontFamily: MONO, fontWeight: 500, fontSize: n > 14 ? 17 : 24, color: hi ? WHITE : DIM, opacity: ramp(f, a + 14, a + 26), fontVariantNumeric: "tabular-nums" }}>{r[3] || fmt(r[1], s.fmt)}</div> : null}
          <div style={{ position: "absolute", left: x - 100, width: 200, top: base + 18, textAlign: "center", fontFamily: MONO, fontSize: n > 14 ? 16 : 21, color: hi ? WHITE : DIM, opacity: ramp(f, a, a + 12) }}>{r[0]}</div>
        </React.Fragment>;
      })}
    </Chrome>
  );
};

// ---------------- line chart ----------------
const Line: React.FC<{ s: Shot; f: number }> = ({ s, f }) => {
  const len = s.dur + (s.ovl || 0), series: any[] = s.series || [{ pts: s.pts, c: "amber" }];
  const xs = series.flatMap((r) => r.pts.map((p: number[]) => p[0])), ys = series.flatMap((r) => r.pts.map((p: number[]) => p[1]));
  const xmin = s.xmin ?? Math.min(...xs), xmax = s.xmax ?? Math.max(...xs), ymin = s.ymin ?? 0, ymax = s.ymax ?? Math.max(...ys) * 1.08;
  const L = 250, R = 1640, T = s.head ? 290 : 200, B = 860, log = !!s.log;
  const X = (x: number) => L + ((x - xmin) / (xmax - xmin)) * (R - L);
  const Y = (y: number) => (log ? B - (Math.log10(Math.max(1, y)) / Math.log10(ymax)) * (B - T) : B - ((y - ymin) / (ymax - ymin)) * (B - T));
  const prog = ramp(f, 12, Math.max(40, len * (s.drawTo ?? 0.7)), io), xNow = lerp(xmin, xmax, prog);
  const grid: number[] = s.yticks || [0.25, 0.5, 0.75, 1].map((q) => ymin + (ymax / 1.08 - ymin) * q);
  const xt: number[] = s.xticks || Array.from(new Set(xs)).filter((_, i, a) => a.length < 12 || i % Math.ceil(a.length / 10) === 0);
  return (
    <Chrome s={s} f={f}>
      <svg width={W} height={H} style={{ position: "absolute", inset: 0 }}>
        {grid.map((g, i) => <g key={i} opacity={ramp(f, 4, 20)}><line x1={L} x2={R} y1={Y(g)} y2={Y(g)} stroke="rgba(243,239,230,0.1)" />
          <text x={L - 18} y={Y(g) + 7} textAnchor="end" fontFamily={MONO} fontSize={19} fill="rgba(243,239,230,0.5)">{fmt(g, { ...s.fmt, short: true })}</text></g>)}
        <line x1={L} x2={R} y1={B} y2={B} stroke="rgba(243,239,230,0.3)" />
        {xt.map((x, i) => <text key={i} x={X(x)} y={B + 38} textAnchor="middle" fontFamily={MONO} fontSize={19} fill="rgba(243,239,230,0.55)" opacity={ramp(f, 4, 20)}>{s.xfmt === "raw" ? x : Math.round(x)}</text>)}
        {(s.marks || []).map((m: any, i: number) => { const on = ramp(f, 0, 1) && xNow >= m.x ? ramp(f, 0, 1) : 0; const c = col(m.c || "grey");
          return <g key={"m" + i} opacity={on}><line x1={X(m.x)} x2={X(m.x)} y1={T - 10} y2={B} stroke={c} strokeDasharray="5 7" strokeWidth={1.5} />
            <text x={X(m.x) + (m.left ? -12 : 12)} y={T + 14 + (m.dy || 0)} textAnchor={m.left ? "end" : "start"} fontFamily={SANS} fontSize={21} fill={m.c ? c : WHITE} fontWeight={500}>{m.text}</text></g>; })}
        {series.map((r, i) => {
          const pts = (r.pts as number[][]).filter((p) => p[0] <= xNow);
          const all = r.pts as number[][]; const nx = all.find((p) => p[0] > xNow);
          const last = pts[pts.length - 1];
          if (last && nx) { const u = (xNow - last[0]) / (nx[0] - last[0]); pts.push([xNow, lerp(last[1], nx[1], u)]); }
          if (!pts.length) return null;
          const d = "M" + pts.map((p) => `${X(p[0]).toFixed(1)},${Y(p[1]).toFixed(1)}`).join("L"), c = col(r.c);
          const e = pts[pts.length - 1];
          return <g key={i}>
            {r.area ? <path d={d + `L${X(e[0])},${B}L${X(pts[0][0])},${B}Z`} fill={c} opacity={0.1} /> : null}
            <path d={d} fill="none" stroke={c} strokeWidth={r.wd || 4} strokeLinejoin="round" strokeLinecap="round" />
            <circle cx={X(e[0])} cy={Y(e[1])} r={7} fill={c} />
            {r.name ? <text x={X(e[0]) + 16} y={Y(e[1]) - 14} fontFamily={SANS} fontSize={20} fill={c} fontWeight={600}>{r.name}</text> : null}
            {r.end !== false ? <text x={X(e[0]) + 16} y={Y(e[1]) + 14} fontFamily={MONO} fontSize={24} fill={WHITE}>{fmt(e[1], s.fmt)}</text> : null}
          </g>;
        })}
      </svg>
    </Chrome>
  );
};

// ---------------- big counter ----------------
const Counter: React.FC<{ s: Shot; f: number }> = ({ s, f }) => {
  const len = s.dur + (s.ovl || 0), p = ramp(f, 8, Math.max(30, len * (s.at ?? 0.6)), s.lin ? (x: number) => x : io);
  const v = lerp(s.from || 0, s.to, p), c = s.c ? col(s.c) : WHITE;
  return (
    <Chrome s={{ ...s, head: undefined, sub: undefined }} f={f}>
      <AbsoluteFill style={{ alignItems: "center", justifyContent: "center" }}>
        {s.kicker ? <div style={{ fontFamily: SANS, fontSize: 24, letterSpacing: 8, color: AMBER, textTransform: "uppercase", marginBottom: 30, opacity: ramp(f, 0, 16) }}>{s.kicker}</div> : null}
        <div style={{ fontFamily: MONO, fontWeight: 500, fontSize: s.size || 190, color: c, fontVariantNumeric: "tabular-nums", letterSpacing: -2, opacity: ramp(f, 0, 12) }}>{fmt(v, s.fmt)}</div>
        <div style={{ width: 120 * ramp(f, 16, 40, io), height: 2, background: AMBER, margin: "30px 0" }} />
        <div style={{ fontFamily: SANS, fontSize: 32, color: "rgba(243,239,230,0.78)", maxWidth: 1300, textAlign: "center", lineHeight: 1.4, opacity: ramp(f, 22, 44) }}>{s.label}</div>
        {s.per ? <div style={{ fontFamily: MONO, fontSize: 24, color: DIM, marginTop: 26, letterSpacing: 2, opacity: ramp(f, 40, 60) }}>{s.per}</div> : null}
      </AbsoluteFill>
    </Chrome>
  );
};

// ---------------- money flow ----------------
const Flow: React.FC<{ s: Shot; f: number }> = ({ s, f }) => {
  const len = s.dur + (s.ovl || 0), nodes: any[] = s.nodes || [], edges: any[] = s.edges || [];
  const L = 170, R = 1750, T = s.head ? 300 : 200, B = 900;
  const pos = (id: string) => { const n = nodes.find((x) => x.id === id); return [L + n.x * (R - L), T + n.y * (B - T)]; };
  const vmax = Math.max(1, ...edges.map((e) => e.v || 1));
  return (
    <Chrome s={s} f={f}>
      <svg width={W} height={H} style={{ position: "absolute", inset: 0 }}>
        {edges.map((e, i) => {
          const [ax, ay] = pos(e.a), [bx, by] = pos(e.b), mx = (ax + bx) / 2;
          const d = `M${ax},${ay} C${mx},${ay} ${mx},${by} ${bx},${by}`;
          const a = (e.at ?? i * 0.12) * len, k = ramp(f, a, a + (e.d ?? 0.18) * len, io), c = col(e.c);
          const wd = 3 + 15 * Math.sqrt((e.v || 1) / vmax), Lp = Math.hypot(bx - ax, by - ay) * 1.25;
          const dots = k >= 1 && e.dots !== false ? [0, 1, 2, 3].map((q) => ((f - a) / 50 + q / 4) % 1) : [];
          const pt = (u: number) => { const o = 1 - u; return [o * o * o * ax + 3 * o * o * u * mx + 3 * o * u * u * mx + u * u * u * bx, o * o * o * ay + 3 * o * o * u * ay + 3 * o * u * u * by + u * u * u * by]; };
          const [lx, ly] = pt(0.5);
          return <g key={i}>
            <path d={d} fill="none" stroke={c} strokeOpacity={0.55} strokeWidth={wd} strokeLinecap="round" strokeDasharray={`${Lp * k} ${Lp + 20}`} />
            {dots.map((u, j) => { const [x, y] = pt(u); return <circle key={j} cx={x} cy={y} r={wd / 2 + 2} fill={WHITE} opacity={0.75} />; })}
            {e.l ? <g opacity={ramp(f, a + 0.6 * (e.d ?? 0.18) * len, a + (e.d ?? 0.18) * len + 10)}>
              <rect x={lx - (e.l.length * 9 + 18)} y={ly - 22 + (e.dy || 0)} width={e.l.length * 18 + 36} height={44} fill="#07090b" stroke={c} strokeOpacity={0.6} />
              <text x={lx} y={ly + 9 + (e.dy || 0)} textAnchor="middle" fontFamily={MONO} fontSize={25} fill={WHITE}>{e.l}</text></g> : null}
          </g>;
        })}
      </svg>
      {nodes.map((n, i) => {
        const [x, y] = pos(n.id), a = (n.at ?? 0) * len, k = ramp(f, a, a + 16), c = col(n.c);
        return <div key={i} style={{ position: "absolute", left: x, top: y, transform: `translate(-50%,-50%) scale(${0.94 + 0.06 * k})`, opacity: k, textAlign: "center" }}>
          <div style={{ minWidth: 220, padding: "16px 24px", background: "#0d1014", border: `2px solid ${c}`, boxShadow: "0 18px 50px rgba(0,0,0,0.6)" }}>
            <div style={{ fontFamily: SANS, fontWeight: 600, fontSize: n.size || 27, color: WHITE, whiteSpace: "nowrap" }}>{n.l}</div>
            {n.sub ? <div style={{ fontFamily: MONO, fontSize: 18, color: DIM, marginTop: 6, whiteSpace: "nowrap" }}>{n.sub}</div> : null}
          </div>
        </div>;
      })}
    </Chrome>
  );
};

// ---------------- before / after ----------------
const Compare: React.FC<{ s: Shot; f: number }> = ({ s, f }) => {
  const a = s.a, b = s.b, max = Math.max(a.v, b.v), base = 860, hgt = 470;
  const side = (o: any, x: number, st: number) => {
    const k = ramp(f, st, st + 40, eo), h = Math.max(4, hgt * (o.v / max) * k), c = col(o.c || "grey");
    return <div style={{ position: "absolute", left: x - 260, width: 520, top: 0, height: H }}>
      <div style={{ position: "absolute", left: 160, width: 200, top: base - h, height: h, background: c, opacity: ramp(f, st - 2, st + 6) }} />
      <div style={{ position: "absolute", left: 0, right: 0, top: base - h - 92, textAlign: "center", fontFamily: MONO, fontWeight: 500, fontSize: 64, color: WHITE, opacity: ramp(f, st, st + 12), fontVariantNumeric: "tabular-nums" }}>{o.vt || fmt(o.v * k, s.fmt)}</div>
      <div style={{ position: "absolute", left: 0, right: 0, top: base + 22, textAlign: "center", fontFamily: SANS, fontWeight: 600, fontSize: 28, color: WHITE, opacity: ramp(f, st, st + 12) }}>{o.l}</div>
      {o.sub ? <div style={{ position: "absolute", left: 0, right: 0, top: base + 64, textAlign: "center", fontFamily: SANS, fontSize: 21, color: DIM, opacity: ramp(f, st + 6, st + 18) }}>{o.sub}</div> : null}
    </div>;
  };
  return (
    <Chrome s={s} f={f}>
      <div style={{ position: "absolute", left: 300, width: 1320, top: base, height: 1, background: "rgba(243,239,230,0.3)" }} />
      {side(a, 640, 10)}{side(b, 1280, 34)}
      {s.verdict ? <div style={{ position: "absolute", left: 0, right: 0, top: 330, textAlign: "center", fontFamily: MONO, fontWeight: 500, fontSize: 44, color: s.vc ? col(s.vc) : AMBER, opacity: ramp(f, 70, 90), transform: `scale(${1.15 - 0.15 * ramp(f, 70, 88, eo)})` }}>{s.verdict}</div> : null}
    </Chrome>
  );
};

// ---------------- proportional squares (size comparison) ----------------
const Squares: React.FC<{ s: Shot; f: number }> = ({ s, f }) => {
  const items: any[] = s.items || [], max = Math.max(...items.map((r) => r.v)), base = 860, big = s.big || 520;
  const sides = items.map((r) => Math.max(6, big * Math.sqrt(r.v / max))), gap = 70;
  const tot = sides.reduce((a, b) => a + b, 0) + gap * (items.length - 1); let x = (W - tot) / 2;
  return (
    <Chrome s={s} f={f}>
      {items.map((r, i) => {
        const st = 10 + i * (s.stagger ?? 22), k = ramp(f, st, st + 30, eo), sd = sides[i], c = col(r.c || (i === items.length - 1 ? "amber" : "grey"));
        const el = <div key={i} style={{ position: "absolute", left: x, top: base - sd * k, width: sd, height: sd * k, background: c, opacity: ramp(f, st - 2, st + 6) * (r.c === "grey" || (!r.c && i < items.length - 1) ? 0.6 : 0.95) }}>
          <div style={{ position: "absolute", left: sd < 160 ? -40 : 0, right: sd < 160 ? -40 : 0, top: -86, textAlign: "center", fontFamily: MONO, fontWeight: 500, fontSize: 30, color: WHITE, whiteSpace: "nowrap", opacity: ramp(f, st + 18, st + 30) }}>{r.vt || fmt(r.v, s.fmt)}</div>
          <div style={{ position: "absolute", left: -60, right: -60, top: sd * k + 24, textAlign: "center", fontFamily: SANS, fontSize: 21, color: DIM, opacity: ramp(f, st + 18, st + 30), lineHeight: 1.3 }}>{r.l}</div>
        </div>;
        x += sd + gap; return el;
      })}
    </Chrome>
  );
};

// ---------------- transaction ledger (rows typed one by one, status stamped) ----------------
const Tx: React.FC<{ s: Shot; f: number }> = ({ s, f }) => {
  const len = s.dur + (s.ovl || 0), cols: string[] = s.cols || [], rows: any[][] = s.rows || [];
  const widths: number[] = s.widths || cols.map(() => 1), tw = widths.reduce((a, b) => a + b, 0), x0 = 150, x1 = 1770;
  const xs: number[] = []; let acc = x0; widths.forEach((w) => { xs.push(acc); acc += ((x1 - x0) * w) / tw; });
  const top = s.head ? 300 : 210, rh = Math.min(74, (880 - top) / (rows.length + 1)), per = Math.max(8, (len * (s.at ?? 0.7)) / Math.max(1, rows.length));
  return (
    <Chrome s={s} f={f}>
      {cols.map((c, j) => <div key={j} style={{ position: "absolute", left: xs[j], top, fontFamily: SANS, fontSize: 16, letterSpacing: 3.5, color: AMBER, textTransform: "uppercase", opacity: ramp(f, 4, 18) }}>{c}</div>)}
      <div style={{ position: "absolute", left: x0, width: x1 - x0, top: top + 34, height: 1, background: "rgba(243,239,230,0.25)" }} />
      {rows.map((r, i) => {
        const a = 14 + i * per, y = top + 34 + (i + 0.5) * rh + 8, st = r[r.length - 1] as string, isSt = cols.length === r.length && s.status !== false;
        return <React.Fragment key={i}>
          {r.map((v, j) => {
            const last = isSt && j === r.length - 1, txt = String(v), n = Math.floor(Math.max(0, Math.min(txt.length, (f - a - j * 3) / 0.7)));
            if (last) { const k = ramp(f, a + 16, a + 24, eo), red = /BLOCK|STOP|REJECT|FAIL|CANCEL|FROZEN|LOST/i.test(txt), c = red ? RED : AMBER;
              return <div key={j} style={{ position: "absolute", left: xs[j], top: y - 4, padding: "3px 12px", border: `2px solid ${c}`, color: c, fontFamily: MONO, fontSize: 20, letterSpacing: 3, opacity: k, transform: `rotate(-2deg) scale(${1.3 - 0.3 * k})`, transformOrigin: "left center", whiteSpace: "nowrap" }}>{txt}</div>; }
            return <div key={j} style={{ position: "absolute", left: xs[j], top: y, fontFamily: MONO, fontSize: s.size || 23, color: s.hi === i ? WHITE : "rgba(243,239,230,0.78)", whiteSpace: "nowrap", fontVariantNumeric: "tabular-nums" }}>{txt.slice(0, n)}</div>;
          })}
          {s.hi === i ? <div style={{ position: "absolute", left: x0 - 16, width: x1 - x0 + 32, top: y - 12, height: rh - 4, background: "rgba(232,176,75,0.09)", borderLeft: `3px solid ${AMBER}`, opacity: ramp(f, a, a + 10) }} /> : null}
        </React.Fragment>;
      })}
      {s.total ? <div style={{ position: "absolute", right: 150, top: top + 34 + (rows.length + 0.6) * rh + 10, fontFamily: MONO, fontWeight: 500, fontSize: 34, color: WHITE, opacity: ramp(f, 14 + rows.length * per, 24 + rows.length * per) }}>
        <span style={{ fontFamily: SANS, fontSize: 17, letterSpacing: 4, color: AMBER, marginRight: 22 }}>{s.totalLabel || "TOTAL"}</span>{s.total}</div> : null}
    </Chrome>
  );
};

// ---------------- unit grid: k of n highlighted ----------------
const Dots: React.FC<{ s: Shot; f: number }> = ({ s, f }) => {
  const n = s.n || 100, k = s.k_ ?? s.hiN ?? 0, cols = s.cols || 20, cell = s.cell || 40, gap = 10;
  const rows = Math.ceil(n / cols), gw = cols * (cell + gap) - gap, gh = rows * (cell + gap) - gap;
  const x0 = s.label ? 220 : (W - gw) / 2, y0 = (s.head ? 320 : 240) + Math.max(0, (520 - gh) / 2);
  const len = s.dur + (s.ovl || 0), fillTo = ramp(f, 20, Math.max(40, len * 0.55), io) * k;
  return (
    <Chrome s={s} f={f}>
      {Array.from({ length: n }).map((_, i) => { const on = i < fillTo; return <div key={i} style={{ position: "absolute", left: x0 + (i % cols) * (cell + gap), top: y0 + Math.floor(i / cols) * (cell + gap), width: cell, height: cell,
        background: on ? col(s.c || "red") : "rgba(243,239,230,0.12)", opacity: ramp(f, 2 + (i % cols), 12 + (i % cols)) }} />; })}
      {s.label ? <div style={{ position: "absolute", left: x0 + gw + 80, top: y0 + gh / 2 - 110, width: 1700 - (x0 + gw + 80) }}>
        <div style={{ fontFamily: MONO, fontWeight: 500, fontSize: 120, color: col(s.c || "red") }}>{s.big || `${Math.round(fillTo)}`}</div>
        <div style={{ fontFamily: SANS, fontSize: 28, color: "rgba(243,239,230,0.8)", lineHeight: 1.4, marginTop: 10, opacity: ramp(f, 30, 50) }}>{s.label}</div>
      </div> : null}
    </Chrome>
  );
};

// ---------------- split: photo left, a number panel right ----------------
const Split: React.FC<{ id: string; s: Shot; f: number }> = ({ id, s, f }) => {
  const len = s.dur + (s.ovl || 0), t = Math.min(1, f / len), z = 1.04 + 0.08 * io(t);
  const p = ramp(f, 10, Math.max(30, len * 0.55), io), rows: any[] = s.rows || [];
  return (
    <AbsoluteFill style={{ background: INK, overflow: "hidden" }}>
      <div style={{ position: "absolute", left: 0, top: 0, width: 960, height: H, overflow: "hidden" }}>
        {s.src ? <Img src={staticFile(`usdoc/${id}/${s.src}`)} style={{ position: "absolute", inset: 0, width: 960, height: H, objectFit: "cover", objectPosition: s.pos || "50% 35%", transform: `scale(${z})`, filter: "contrast(1.06) saturate(0.7) sepia(0.1) brightness(0.9)" }} /> : null}
        <AbsoluteFill style={{ background: "linear-gradient(90deg, rgba(7,9,11,0) 55%, rgba(7,9,11,1) 100%)" }} />
        {s.credit ? <div style={{ position: "absolute", left: 40, bottom: 40, fontFamily: SANS, fontSize: 14, color: "rgba(255,255,255,0.55)" }}>{s.credit}</div> : null}
      </div>
      <div style={{ position: "absolute", left: 1040, top: 200, width: 760 }}>
        <div style={{ fontFamily: MONO, fontSize: 17, letterSpacing: 5, color: AMBER, opacity: ramp(f, 2, 16) }}>DATA FILE {s.file || "01"}</div>
        {s.head ? <div style={{ fontFamily: SANS, fontWeight: 600, fontSize: 44, color: WHITE, marginTop: 14, lineHeight: 1.2, opacity: ramp(f, 6, 22) }}>{s.head}</div> : null}
        <div style={{ width: 70, height: 2, background: AMBER, margin: "30px 0 34px" }} />
        {rows.map((r, i) => { const a = 20 + i * 14;
          return <div key={i} style={{ marginBottom: 30, opacity: ramp(f, a, a + 14), transform: `translateY(${(1 - ramp(f, a, a + 20)) * 10}px)` }}>
            <div style={{ fontFamily: SANS, fontSize: 17, letterSpacing: 4, color: GREY, textTransform: "uppercase" }}>{r.l}</div>
            <div style={{ fontFamily: MONO, fontWeight: 500, fontSize: r.size || 52, color: r.c ? col(r.c) : WHITE, marginTop: 6, fontVariantNumeric: "tabular-nums" }}>{r.v !== undefined ? fmt(r.v * (r.count === false ? 1 : p), r.fmt || s.fmt) : r.vt}</div>
          </div>; })}
      </div>
      {s.src2 ? <div style={{ position: "absolute", left: 1040, bottom: 50, fontFamily: SANS, fontSize: 15, letterSpacing: 2.5, color: "rgba(243,239,230,0.42)", textTransform: "uppercase" }}><span style={{ color: AMBER }}>Source</span> · {s.src2}</div> : null}
    </AbsoluteFill>
  );
};

// ---------------- document reveal: page on a desk, redaction bars peel away, highlighter, ink stamp ----------------
// s.src (PDF page / image, via img=) or typed: head[] + lines[]; red: [{r:[x0,y0,x1,y1]} | {line:i}] with peel (0..1 of shot);
// hl: [{r:[...]} | {line:i}, at, d]; ink: {text, at, x, y, rot?, c?: "red"|"amber"}; tag: small label top-left
const Reveal: React.FC<{ id: string; s: Shot; f: number }> = ({ id, s, f }) => {
  const len = s.dur + (s.ovl || 0), t = Math.min(1, Math.max(0, f / len));
  const [z, cx, cy] = kbAt(s.kb || [[1, 0.5, 0.42], [1.16, 0.5, 0.4]], t);
  const typed = !s.src, pw0 = typed ? 900 : s.w, ph0 = typed ? 1165 : s.h;
  const base = Math.min(1500 / pw0, 1000 / ph0), sc = base * z, pw = pw0 * sc, ph = ph0 * sc;
  const k = ramp(f, 0, 16, eo), x = W / 2 - cx * pw, y = H / 2 - cy * ph + (1 - k) * 80;
  const st = s.ink, sAt = st ? st.at * len : 1e9, sk = ramp(f, sAt, sAt + 5, eo), shake = f >= sAt && f < sAt + 5 ? Math.sin(f * 8) * 2.5 : 0;
  const peel = (r: any) => (r.peel === undefined ? 0 : ramp(f, r.peel * len, r.peel * len + 14, io));
  const bar = (r: any, style: React.CSSProperties, key: any) => { const p = peel(r); if (p >= 1) return null;
    return <div key={key} style={{ position: "absolute", background: "#0d0d0c", transformOrigin: "100% 50%", transform: `scaleX(${1 - p}) rotate(${1.2 * p}deg)`, boxShadow: p > 0 ? "0 6px 10px rgba(0,0,0,0.35)" : "none", ...style }} />; };
  const lines: string[] = s.lines || [];
  return (
    <AbsoluteFill style={{ background: "radial-gradient(ellipse at 50% 42%, #2b2721 0%, #15130f 68%, #0a0908 100%)", overflow: "hidden" }}>
      <div style={{ position: "absolute", left: x + shake, top: y, width: pw, height: ph, transform: `rotate(${s.rot ?? -0.6}deg)`, opacity: Math.min(1, k * 1.4), boxShadow: "0 40px 90px rgba(0,0,0,0.7), 0 8px 20px rgba(0,0,0,0.5)" }}>
        {typed ? <div style={{ width: pw, height: ph, background: PAPER, padding: 72 * sc, boxSizing: "border-box", fontFamily: MONO, color: "#22201c" }}>
          {(s.head || []).map((l: string, i: number) => <div key={i} style={{ fontSize: (i === 0 ? 24 : 20) * sc, textAlign: "center", marginBottom: 8 * sc, fontWeight: i === 0 ? 500 : 400 }}>{l}</div>)}
          <div style={{ height: 34 * sc }} />
          {lines.map((l, i) => { const h = (s.hl || []).find((q: any) => q.line === i), p = h ? 100 * ramp(f, h.at * len, (h.at + (h.d || 0.15)) * len, io) : 0;
            const r = (s.red || []).find((q: any) => q.line === i);
            return <div key={i} style={{ fontSize: 31 * sc, lineHeight: 1.55, marginBottom: 18 * sc, position: "relative", whiteSpace: "pre-wrap" }}>
              <span style={{ backgroundImage: `linear-gradient(90deg, rgba(245,197,66,0.6) ${p}%, rgba(245,197,66,0) ${p}%)`, boxDecorationBreak: "clone", WebkitBoxDecorationBreak: "clone", padding: `0 ${3 * sc}px`, position: "relative" } as any}>
                {l}{r ? bar(r, { left: -4 * sc, right: -4 * sc, top: 2 * sc, bottom: 0 }, "b") : null}</span></div>; })}
        </div> : <Img src={staticFile(`usdoc/${id}/${s.src}`)} style={{ width: pw, height: ph, display: "block", filter: "sepia(0.18) contrast(1.05) brightness(0.98)" }} />}
        {!typed ? (s.hl || []).filter((h: any) => h.r).map((h: any, i: number) => { const p = ramp(f, h.at * len, (h.at + (h.d || 0.15)) * len, io), [x0, y0, x1, y1] = h.r;
          return <div key={"h" + i} style={{ position: "absolute", left: x0 * pw, top: y0 * ph, width: (x1 - x0) * pw * p, height: (y1 - y0) * ph, background: "rgba(245,197,66,0.55)", mixBlendMode: "multiply" }} />; }) : null}
        {!typed ? (s.red || []).filter((r: any) => r.r).map((r: any, i: number) => bar(r, { left: r.r[0] * pw, top: r.r[1] * ph, width: (r.r[2] - r.r[0]) * pw, height: (r.r[3] - r.r[1]) * ph }, "r" + i)) : null}
        {st && f >= sAt ? <div style={{ position: "absolute", left: (st.x ?? 0.62) * pw, top: (st.y ?? 0.12) * ph, transform: `translate(-50%,-50%) rotate(${st.rot ?? -9}deg) scale(${lerp(1.55, 1, sk)})`, opacity: Math.min(1, sk * 1.6) * 0.88,
          border: `${8 * sc}px solid ${st.c === "amber" ? "#b8861f" : "#c0262b"}`, outline: `${2.5 * sc}px solid ${st.c === "amber" ? "#b8861f" : "#c0262b"}`, outlineOffset: -14 * sc, padding: `${10 * sc}px ${30 * sc}px`,
          fontFamily: SANS, fontWeight: 800, fontSize: (st.size || 70) * sc, letterSpacing: 6 * sc, color: st.c === "amber" ? "#b8861f" : "#c0262b", whiteSpace: "nowrap",
          WebkitMaskImage: `url(${staticFile("usdoc/_fx/grain.png")})`, WebkitMaskSize: "260px 260px" } as any}>{st.text}</div> : null}
      </div>
      <AbsoluteFill style={{ background: "radial-gradient(ellipse at 50% 50%, rgba(0,0,0,0) 55%, rgba(0,0,0,0.55) 100%)" }} />
      {s.tag ? <div style={{ position: "absolute", left: 130, top: 48, fontFamily: MONO, fontSize: 18, letterSpacing: 4, color: AMBER, opacity: ramp(f, 4, 18), textShadow: "0 1px 8px #000" }}>{s.tag}</div> : null}
      {s.credit ? <div style={{ position: "absolute", right: 90, bottom: 52, fontFamily: SANS, fontSize: 15, color: "rgba(255,255,255,0.6)", textShadow: "0 1px 8px #000" }}>{s.credit}</div> : null}
    </AbsoluteFill>
  );
};

const DfView: React.FC<{ id: string; s: Shot }> = ({ id, s }) => {
  const f = useCurrentFrame();
  switch (s.k) {
    case "dfopen": return <Open s={s} f={f} />;
    case "bars": return <Bars s={s} f={f} />;
    case "cols": return <Cols s={s} f={f} />;
    case "line": return <Line s={s} f={f} />;
    case "counter": return <Counter s={s} f={f} />;
    case "flow": return <Flow s={s} f={f} />;
    case "compare": return <Compare s={s} f={f} />;
    case "squares": return <Squares s={s} f={f} />;
    case "tx": return <Tx s={s} f={f} />;
    case "dots": return <Dots s={s} f={f} />;
    case "split": return <Split id={id} s={s} f={f} />;
    case "reveal": return <Reveal id={id} s={s} f={f} />;
    default: return null;
  }
};

const Fade: React.FC<{ s: Shot; children: React.ReactNode }> = ({ s, children }) => {
  const f = useCurrentFrame(), len = s.dur + (s.ovl || 0);
  const o = (s.fin ? ramp(f, 0, s.fin, io) : 1) * (s.ovl ? 1 - ramp(f, s.dur, len, io) : 1) * (s.fout ? 1 - ramp(f, len - s.fout, len, io) : 1);
  return <AbsoluteFill style={{ opacity: o }}>{children}</AbsoluteFill>;
};
const Grain: React.FC = () => {
  const f = useCurrentFrame();
  return <AbsoluteFill style={{ pointerEvents: "none", backgroundImage: `url(${staticFile("usdoc/_fx/grain.png")})`, backgroundPosition: `${(f * 137) % 512}px ${(f * 251) % 512}px`, opacity: 0.06, mixBlendMode: "overlay" }} />;
};
const Seal: React.FC<{ s: Shot }> = ({ s }) => {
  const f = useCurrentFrame();
  if (s.k === "dfopen" || s.k === "split") return null;
  return <Img src={staticFile("usdoc/_fx/brand_seal.png")} style={{ position: "absolute", left: 50, top: 42, width: 58, height: 58, opacity: 0.72 * ramp(f, 0, 12), filter: "drop-shadow(0 2px 8px rgba(0,0,0,0.8))" }} />;
};

export const DataFilesDoc: React.FC<{ film: Film }> = ({ film }) => {
  const shots = film.shots.filter((s) => DF_KINDS.includes(s.k));
  let fig = 0; const figs = new Map<Shot, number>();
  for (const s of shots) if (s.k !== "dfopen" && s.k !== "split") figs.set(s, ++fig);
  const file = (film as any).file;
  return (
    <AbsoluteFill style={{ background: "#000" }}>
      <UsDoc film={film} />
      {shots.map((s, i) => {
        const ss = { file, ...s, fig: s.fig || figs.get(s) };
        return <Sequence key={"df" + i} from={s.from} durationInFrames={Math.max(1, s.dur + (s.ovl || 0))} layout="none">
          <Fade s={ss}><DfView id={film.id} s={ss} /><Grain /><Seal s={ss} /></Fade>
        </Sequence>;
      })}
    </AbsoluteFill>
  );
};
