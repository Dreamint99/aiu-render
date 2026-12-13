// Dark editorial map: relief texture clipped to land, thin borders, one accent colour, lines that draw themselves.
import React from "react";
import { AbsoluteFill, continueRender, delayRender, staticFile } from "remotion";
import { A, AMBER, H, MONO, RED, SANS, SERIF, Shot, W, io, lerp, ramp } from "./Engine";

type Country = { id: string; name: string; rings: [number, number][][] };
const cache: Record<string, Country[] | undefined> = {};
const pending: Record<string, boolean> = {};
function useGeo(id: string, name: string) {
  const key = id + "/" + name;
  const [, force] = React.useState(0);
  const [h] = React.useState(() => (cache[key] ? null : delayRender("geo " + key, { timeoutInMilliseconds: 60000 })));
  React.useEffect(() => {
    if (cache[key]) { if (h !== null) continueRender(h); return; }
    if (!pending[key]) {
      pending[key] = true;
    }
    fetch(staticFile(`usdoc/${id}/geo/${name}.json`)).then((r) => r.json()).then((j) => { cache[key] = j; force((x) => x + 1); if (h !== null) continueRender(h); });
  }, [key]);
  return cache[key];
}

type Cam = [number, number, number]; // lon, lat, px per degree
function camAt(c: Cam[], t: number): Cam {
  if (c.length === 1) return c[0];
  const seg = Math.min(c.length - 2, Math.floor(t * (c.length - 1))), lt = io(Math.min(1, t * (c.length - 1) - seg));
  // zoom interpolated in log space so fly-ins feel even
  const z = Math.exp(lerp(Math.log(c[seg][2]), Math.log(c[seg + 1][2]), lt));
  return [lerp(c[seg][0], c[seg + 1][0], lt), lerp(c[seg][1], c[seg + 1][1], lt), z];
}

export const MapShot: React.FC<{ id: string; s: Shot; f: number }> = ({ id, s, f }) => {
  const geoName = s.geo || "region";
  const geo = useGeo(id, geoName);
  const water: any = useGeo(id, s.water || geoName) as any;
  const len = s.dur + (s.ovl || 0), t = Math.min(1, Math.max(0, f / len));
  const [clon, clat, ppd] = camAt(s.cam, t);
  const K = s.kx ?? 0.84;
  const P = (lon: number, lat: number): [number, number] => [W / 2 + (lon - clon) * ppd * K, H / 2 - (lat - clat) * ppd];
  const hl: string[] = s.hl || [];
  const paths: { d: string; name: string }[] = [];
  if (geo) for (const c of geo) {
    let d = "";
    for (const ring of c.rings) {
      // cull rings fully off-screen
      let minx = 1e9, maxx = -1e9, miny = 1e9, maxy = -1e9; const pts: string[] = [];
      if (c.name === "Antarctica") continue;
      let off = 0; // unwrap rings that cross the antimeridian so they don't draw a stroke across the whole map
      for (let i = 0; i < ring.length; i++) {
        if (i && Math.abs(ring[i][0] - ring[i - 1][0]) > 180) off += ring[i][0] < ring[i - 1][0] ? 360 : -360;
        const [x, y] = P(ring[i][0] + off, ring[i][1]); if (x < minx) minx = x; if (x > maxx) maxx = x; if (y < miny) miny = y; if (y > maxy) maxy = y; pts.push(`${x.toFixed(1)},${y.toFixed(1)}`); }
      if (maxx < -200 || minx > W + 200 || maxy < -200 || miny > H + 200) continue;
      d += "M" + pts.join("L") + "Z";
    }
    if (d) paths.push({ d, name: c.name });
  }
  const relief = s.relief !== false && geoName === "region";
  const [rx0, ry0] = P(40, 45), [rx1, ry1] = P(100, 15);
  const fr = (a: number) => a * len;
  return (
    <AbsoluteFill style={{ background: "#0a0d10", overflow: "hidden" }}>
      <svg width={W} height={H} style={{ position: "absolute", inset: 0 }}>
        <defs>
          <clipPath id="land">{paths.map((p, i) => <path key={i} d={p.d} />)}</clipPath>
          <radialGradient id="vig" cx="50%" cy="50%" r="75%"><stop offset="60%" stopColor="#000" stopOpacity="0" /><stop offset="100%" stopColor="#000" stopOpacity="0.6" /></radialGradient>
        </defs>
        {paths.map((p, i) => <path key={"f" + i} d={p.d} fill={hl.includes(p.name) ? "#2a2620" : "#181b1e"} />)}
        {relief ? <image href={A(id, "geo/relief_wide.jpg")} x={rx0} y={ry0} width={rx1 - rx0} height={ry1 - ry0} preserveAspectRatio="none" clipPath="url(#land)" opacity={0.42} style={{ mixBlendMode: "screen", filter: "contrast(1.25) brightness(0.55)" }} /> : null}
        {paths.map((p, i) => hl.includes(p.name) ? <path key={"h" + i} d={p.d} fill={AMBER} fillOpacity={0.07 * ramp(f, 0, 30)} /> : null)}
        {paths.map((p, i) => <path key={"b" + i} d={p.d} fill="none" stroke={hl.includes(p.name) ? "rgba(232,176,75,0.75)" : "rgba(220,220,215,0.28)"} strokeWidth={hl.includes(p.name) ? 1.6 : 1} />)}
        {(s.areas || []).map((a: any, i: number) => {
          const [x, y] = P(a.ll[0], a.ll[1]), r = a.r * ppd, k = ramp(f, fr(a.at || 0), fr(a.at || 0) + 24);
          return <g key={"a" + i} opacity={k}><circle cx={x} cy={y} r={r * (0.8 + 0.2 * k)} fill={a.red ? RED : AMBER} fillOpacity={0.12} stroke={a.red ? RED : AMBER} strokeWidth={1.5} strokeDasharray="6 6" /></g>;
        })}
        {(s.routes || []).map((r: any, i: number) => {
          const pts = (r.pts as [number, number][]).map(([a, b]) => P(a, b));
          let L = 0; for (let j = 1; j < pts.length; j++) L += Math.hypot(pts[j][0] - pts[j - 1][0], pts[j][1] - pts[j - 1][1]);
          const k = ramp(f, fr(r.at || 0), fr((r.at || 0) + (r.d || 0.4)), io);
          const d = "M" + pts.map((p) => p[0].toFixed(1) + "," + p[1].toFixed(1)).join("L");
          // moving head
          let rem = L * k, hx = pts[0][0], hy = pts[0][1];
          for (let j = 1; j < pts.length && rem > 0; j++) { const sl = Math.hypot(pts[j][0] - pts[j - 1][0], pts[j][1] - pts[j - 1][1]); const u = Math.min(1, rem / sl); hx = pts[j - 1][0] + (pts[j][0] - pts[j - 1][0]) * u; hy = pts[j - 1][1] + (pts[j][1] - pts[j - 1][1]) * u; rem -= sl; }
          const col = r.red ? RED : AMBER;
          return <g key={"r" + i}>
            <path d={d} fill="none" stroke={col} strokeWidth={r.wd || 3} strokeLinecap="round" strokeDasharray={`${L * k} ${L + 10}`} opacity={0.95} />
            {k > 0 && k < 1 ? <circle cx={hx} cy={hy} r={6} fill="#fff" /> : null}
          </g>;
        })}
        {s.water && water && water.lakes ? water.lakes.map((l: any, i: number) => {
          const d = "M" + l.rings[0].map(([a, b]: number[]) => P(a, b).map((v) => v.toFixed(1)).join(",")).join("L") + "Z";
          return <path key={"lk" + i} d={d} fill="#0d1a24" stroke={(s.hlw || []).includes(l.name) ? AMBER : "rgba(120,160,190,0.45)"} strokeWidth={1} />;
        }) : null}
        {s.water && water && water.lines ? water.lines.map((l: any, i: number) => {
          const on = (s.hlw || []).includes(l.name);
          const d = "M" + l.rings[0].map(([a, b]: number[]) => P(a, b).map((v) => v.toFixed(1)).join(",")).join("L");
          return <path key={"rv" + i} d={d} fill="none" stroke={on ? AMBER : "rgba(110,150,185,0.55)"} strokeWidth={on ? 3 : 1.4} opacity={on ? 0.35 + 0.65 * ramp(f, 0, 30) : 1} strokeLinejoin="round" />;
        }) : null}
        <rect width={W} height={H} fill="url(#vig)" />
      </svg>
      {(s.labels || []).map((l: any, i: number) => {
        const [x, y] = P(l.ll[0], l.ll[1]), k = ramp(f, fr(l.at || 0), fr(l.at || 0) + 24);
        return <div key={"l" + i} style={{ position: "absolute", left: x, top: y, transform: "translate(-50%,-50%)", opacity: k * (l.o ?? 0.55), fontFamily: SANS, fontSize: l.size || 26, letterSpacing: (l.size || 26) * 0.42, color: "#e9e4d8", textTransform: "uppercase", whiteSpace: "nowrap", fontWeight: 500 }}>{l.text}</div>;
      })}
      {(s.pins || []).map((p: any, i: number) => {
        const [x, y] = P(p.ll[0], p.ll[1]), k = ramp(f, fr(p.at || 0), fr(p.at || 0) + 18), col = p.red ? RED : AMBER;
        const pulse = ((f - fr(p.at || 0)) % 45) / 45;
        const side = p.side || "r";
        return <div key={"p" + i} style={{ position: "absolute", left: x, top: y, opacity: k }}>
          <div style={{ position: "absolute", left: -7, top: -7, width: 14, height: 14, borderRadius: 99, background: col, boxShadow: `0 0 0 3px rgba(0,0,0,0.5)` }} />
          {p.pulse !== false ? <div style={{ position: "absolute", left: -7 - 22 * pulse, top: -7 - 22 * pulse, width: 14 + 44 * pulse, height: 14 + 44 * pulse, borderRadius: 99, border: `2px solid ${col}`, opacity: 1 - pulse }} /> : null}
          <div style={{ position: "absolute", [side === "l" ? "right" : "left"]: 22, top: -19, whiteSpace: "nowrap", textAlign: side === "l" ? "right" : "left" } as any}>
            <div style={{ fontFamily: SANS, fontWeight: 600, fontSize: p.size || 30, color: "#fff", textShadow: "0 2px 12px rgba(0,0,0,0.9)" }}>{p.name}</div>
            {p.sub ? <div style={{ fontFamily: MONO, fontSize: 19, color: "rgba(255,255,255,0.65)", marginTop: 4 }}>{p.sub}</div> : null}
          </div>
        </div>;
      })}
      {s.dist ? (() => {
        const d = s.dist, [x0, y0] = P(d.a[0], d.a[1]), [x1, y1] = P(d.b[0], d.b[1]), k = ramp(f, fr(d.at || 0), fr(d.at || 0) + 30);
        return <div style={{ position: "absolute", left: (x0 + x1) / 2 + (d.dx || 0), top: (y0 + y1) / 2 + (d.dy || 0), transform: "translate(-50%,-50%)", opacity: k, fontFamily: MONO, fontSize: 28, color: AMBER, background: "rgba(10,13,16,0.8)", padding: "6px 14px", letterSpacing: 2 }}>{d.text}</div>;
      })() : null}
      {s.title ? <div style={{ position: "absolute", left: 110, top: 80, fontFamily: SERIF, fontSize: 40, color: "#f3efe6", opacity: ramp(f, 6, 30) }}>{s.title}</div> : null}
    </AbsoluteFill>
  );
};
