// Domain-specific scenes for the awareness courses, merged into the engine by HardEngine (lookup at render time).
// ecggrid · ecgwave · echo · gcode · layers · compare — all drawings are synthetic/invented teaching graphics.
import React from "react";
import { AbsoluteFill, interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import { C, BN, MONO, Rise, Card, Head, Chip, ent, clamp, v, P } from "./HardEngine";

const bnum = (n: number | string) => String(n).replace(/\d/g, (d) => "০১২৩৪৫৬৭৮৯"[+d]);

/* ================= ECG ================= */
// synthetic beat: gaussians of P, Q, R, S, T around the R peak (time in seconds → mV)
const g = (t: number, c: number, w: number, a: number) => a * Math.exp(-((t - c) ** 2) / (2 * w * w));
const beat = (t: number) => g(t, -0.17, 0.028, 0.14) + g(t, -0.035, 0.011, -0.12) + g(t, 0, 0.011, 1.15) + g(t, 0.04, 0.012, -0.28) + g(t, 0.27, 0.05, 0.32);
const trace = (rr: number, T: number, step: number, ox: number, pxS: number, pxMv: number, y0: number) => {
  const pts: string[] = [];
  for (let t = 0; t <= T; t += step) { const k = Math.round(t / rr); const dt = t - k * rr; pts.push(`${(ox + t * pxS).toFixed(1)},${(y0 - beat(dt) * pxMv).toFixed(1)}`); }
  return pts.join(" ");
};
const Paper: React.FC<{ w: number; h: number; sm: number }> = ({ w, h, sm }) => (
  <g>
    <rect width={w} height={h} fill="#FFF4F4" />
    {Array.from({ length: Math.floor(w / sm) + 1 }).map((_, i) => <line key={"v" + i} x1={i * sm} y1={0} x2={i * sm} y2={h} stroke={i % 5 === 0 ? "#E48C8C" : "#F6CACA"} strokeWidth={i % 5 === 0 ? 2 : 1} />)}
    {Array.from({ length: Math.floor(h / sm) + 1 }).map((_, i) => <line key={"h" + i} x1={0} y1={i * sm} x2={w} y2={i * sm} stroke={i % 5 === 0 ? "#E48C8C" : "#F6CACA"} strokeWidth={i % 5 === 0 ? 2 : 1} />)}
  </g>
);


const MonGrid: React.FC<{ w: number; h: number; sm: number }> = ({ w, h, sm }) => (
  <g>
    <rect width={w} height={h} fill="#07111F" />
    {Array.from({ length: Math.floor(w / sm) + 1 }).map((_, i) => <line key={"mv" + i} x1={i * sm} y1={0} x2={i * sm} y2={h} stroke={i % 5 === 0 ? "#1B4A57" : "#0F2A36"} strokeWidth={i % 5 === 0 ? 1.6 : 1} />)}
    {Array.from({ length: Math.floor(h / sm) + 1 }).map((_, i) => <line key={"mh" + i} x1={0} y1={i * sm} x2={w} y2={i * sm} stroke={i % 5 === 0 ? "#1B4A57" : "#0F2A36"} strokeWidth={i % 5 === 0 ? 1.6 : 1} />)}
  </g>
);
const Heart: React.FC<{ bpm: number; size?: number }> = ({ bpm, size = 120 }) => {
  const f = useCurrentFrame(); const per = 1800 / bpm;                       // frames per beat at 30 fps
  const ph = (f % per) / per; const k = 1 + 0.16 * Math.exp(-((ph - 0.08) ** 2) / 0.004) + 0.07 * Math.exp(-((ph - 0.3) ** 2) / 0.01);
  return (
    <svg width={size} height={size} viewBox="0 0 100 100" style={{ transform: `scale(${k})`, filter: "drop-shadow(0 0 14px rgba(255,70,90,.55))" }}>
      <path d="M50 88 C 8 58 6 28 28 20 C 40 16 48 24 50 32 C 52 24 60 16 72 20 C 94 28 92 58 50 88 Z" fill="#FF4560" />
      <path d="M30 30 C 36 26 42 30 44 36" stroke="#fff" strokeOpacity={0.55} strokeWidth={4} fill="none" strokeLinecap="round" />
    </svg>
  );
};

const SEcgGrid: React.FC<P> = (p) => {
  const { s } = p; const f = useCurrentFrame(); const { fps } = useVideoConfig();
  const SM = 12, W = 1620, Hh = 360, pxS = 25 * SM, pxMv = 10 * SM;       // 25 mm/s, 10 mm/mV (teaching drawing)
  const rrBig = s.rrBig, rr = rrBig * 0.2, y0 = 250, ox = 24;
  const draw = interpolate(f, [v(p, s.draw?.[0] ?? 0.02), v(p, s.draw?.[1] ?? 0.3)], [0, W], clamp);
  const parts: Record<string, number> = s.parts || {};
  const sh = (k: string) => (k in parts ? ent(f, fps, v(p, parts[k]), 18) : 0);
  const r1 = ox + rr * pxS * 1, r2 = ox + rr * pxS * 2;                      // two R peaks
  const bigX = ox + rr * pxS * 0.18 + 0 , bigY = 40;
  return (
    <AbsoluteFill>
      <Head h={s.head} />
      <div style={{ position: "absolute", left: 134, top: 214, width: W + 32, height: Hh + 32, borderRadius: 26, background: "linear-gradient(145deg,#1B2A44,#0A1424)", boxShadow: "0 24px 60px rgba(10,20,40,.35)" }} />
      <div style={{ position: "absolute", left: 150, top: 230, width: W, height: Hh, overflow: "hidden", borderRadius: 14, boxShadow: "inset 0 0 40px rgba(0,0,0,.25)" }}>
        <svg viewBox={`0 0 ${W} ${Hh}`} width={W} height={Hh}>
          <defs><clipPath id="cl"><rect x={0} y={0} width={draw} height={Hh} /></clipPath></defs>
          <Paper w={W} h={Hh} sm={SM} />
          <polyline clipPath="url(#cl)" points={trace(rr, W / pxS - 0.06, 0.004, ox, pxS, pxMv, y0)} fill="none" stroke="#0B1020" strokeWidth={4} strokeLinejoin="round" />
          {draw < W - 8 && (() => { const tt = Math.max(0, (draw - ox) / pxS), k = Math.round(tt / rr), dt = tt - k * rr; return <g><circle cx={draw} cy={y0 - beat(dt) * pxMv} r={16} fill="#12C8A0" opacity={0.28} /><circle cx={draw} cy={y0 - beat(dt) * pxMv} r={7} fill="#12C8A0" /></g>; })()}
          {/* one small box + one big box highlight */}
          {parts.small !== undefined && <g opacity={sh("small")}><rect x={r2 + 120} y={y0 + 50} width={SM} height={SM} fill="#0050ED" opacity={0.85} /><text x={r2 + 144} y={y0 + 62} fontFamily={BN} fontSize={28} fontWeight={800} fill="#0050ED">১ ছোট ঘর</text></g>}
          {parts.big !== undefined && <g opacity={sh("big")}><rect x={r2 + 360} y={y0 - 12} width={SM * 5} height={SM * 5} fill="none" stroke="#12936A" strokeWidth={5} /><text x={r2 + 436} y={y0 + 44} fontFamily={BN} fontSize={28} fontWeight={800} fill="#12936A">১ বড় ঘর</text></g>}
          {/* R-R bracket with big-box numbers */}
          {parts.rr !== undefined && <g opacity={sh("rr")}>
            <line x1={r1} y1={bigY} x2={r1} y2={y0 - 140} stroke="#D63C3C" strokeWidth={3} strokeDasharray="6 6" /><line x1={r2} y1={bigY} x2={r2} y2={y0 - 140} stroke="#D63C3C" strokeWidth={3} strokeDasharray="6 6" />
            <line x1={r1} y1={bigY + 6} x2={r2} y2={bigY + 6} stroke="#D63C3C" strokeWidth={5} />
            {Array.from({ length: rrBig }).map((_, i) => <text key={i} x={r1 + (i + 0.5) * 5 * SM - 12} y={bigY + 52} fontFamily={BN} fontSize={34} fontWeight={800} fill="#D63C3C" opacity={ent(f, fps, v(p, parts.rr + 0.04 * (i + 1)), 12)}>{bnum(i + 1)}</text>)}
            <text x={r1 + 6} y={bigY - 8} fontFamily={BN} fontSize={28} fontWeight={800} fill="#D63C3C">R</text><text x={r2 + 6} y={bigY - 8} fontFamily={BN} fontSize={28} fontWeight={800} fill="#D63C3C">R</text>
          </g>}
        </svg>
      </div>
      <div style={{ position: "absolute", left: 1500, top: 98, display: "flex", alignItems: "center", gap: 10 }}>
        <Heart bpm={300 / rrBig} size={74} />
        <div style={{ fontFamily: BN, fontSize: 30, fontWeight: 800, color: C.ink, lineHeight: 1.1 }}>≈ {bnum(Math.round(300 / rrBig))}<div style={{ fontSize: 20, color: C.mute, fontWeight: 600 }}>বার/মিনিট</div></div>
      </div>
      <div style={{ position: "absolute", left: 150, top: 620, width: W, display: "flex", gap: 22 }}>
        {(s.cards || []).map((c: any, i: number) => (
          <Rise key={i} d={v(p, c.at)} y={22} style={{ flex: 1 }}>
            <Card style={{ padding: "18px 26px", boxShadow: "none", borderColor: c.hl ? C.green : C.line, background: c.hl ? C.gsoft : C.card }}>
              <div style={{ fontFamily: BN, fontSize: 26, color: C.mute, lineHeight: 1.25 }}>{c.k}</div>
              <div style={{ fontFamily: BN, fontSize: 38, fontWeight: 800, color: c.hl ? C.green : C.ink, lineHeight: 1.25 }}>{c.v}</div>
            </Card>
          </Rise>
        ))}
      </div>
    </AbsoluteFill>
  );
};

const SEcgWave: React.FC<P> = (p) => {
  const { s } = p; const f = useCurrentFrame(); const { fps } = useVideoConfig();
  const W = 1000, Hh = 520, pxS = 1100, pxMv = 270, y0 = 430, ox = 480; const rr = 5;
  const draw = interpolate(f, [v(p, 0.02), v(p, 0.28)], [0, 1], clamp);
  const pts: string[] = []; for (let t = -0.38; t <= 0.58; t += 0.003) pts.push(`${(ox + t * pxS).toFixed(1)},${(y0 - beat(t) * pxMv).toFixed(1)}`);
  const L = s.labels as { id: string; at: number; x: number; y: number; ch: string; c: string }[];
  const len = 3000;
  return (
    <AbsoluteFill>
      <Head h={s.head} />
      <div style={{ position: "absolute", left: 130, top: 250, width: W, height: Hh, overflow: "hidden", borderRadius: 18, border: "10px solid #1B2A44", boxSizing: "border-box", boxShadow: "0 24px 60px rgba(10,20,40,.35)" }}>
        <svg viewBox={`0 0 ${W} ${Hh}`} width={W} height={Hh}>
          <defs><filter id="gl" x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur stdDeviation="5" result="b" /><feMerge><feMergeNode in="b" /><feMergeNode in="SourceGraphic" /></feMerge></filter></defs>
          <MonGrid w={W} h={Hh} sm={20} />
          <polyline points={pts.join(" ")} fill="none" stroke="#2BE3B0" strokeWidth={6} strokeLinejoin="round" filter="url(#gl)" strokeDasharray={len} strokeDashoffset={len * (1 - draw)} />
          {L.map((l) => { const o = ent(f, fps, v(p, l.at), 16); return <g key={l.id} opacity={o}><circle cx={ox + l.x * pxS} cy={y0 - beat(l.x) * pxMv} r={11} fill={l.c} /><rect x={ox + l.x * pxS - 22} y={l.y - 46} rx={10} width={l.ch.length * 34 + 28} height={62} fill={l.c} /><text x={ox + l.x * pxS - 8} y={l.y} fontFamily={BN} fontSize={46} fontWeight={800} fill="#fff">{l.ch}</text></g>; })}
        </svg>
      </div>
      <div style={{ position: "absolute", left: 1180, top: 250, width: 610, display: "flex", flexDirection: "column", gap: 22 }}>
        {(s.panel || []).map((r: any, i: number) => (
          <Rise key={i} d={v(p, r.at)} y={22}>
            <Card style={{ padding: "20px 28px", boxShadow: "none", borderColor: r.c }}>
              <div style={{ fontFamily: BN, fontSize: 50, fontWeight: 800, color: r.c, lineHeight: 1.2 }}>{r.k}</div>
              <div style={{ fontFamily: BN, fontSize: 31, color: C.txt, lineHeight: 1.4 }}>{r.v}</div>
            </Card>
          </Rise>
        ))}
      </div>
    </AbsoluteFill>
  );
};

/* ================= ultrasound echo ================= */
const speckle = (x: number, y: number) => { const n = Math.sin(x * 12.9898 + y * 78.233) * 43758.5453; return n - Math.floor(n); };
const SEcho: React.FC<P> = (p) => {
  const { s } = p; const f = useCurrentFrame(); const { fps } = useVideoConfig();
  const W = 1000, Hh = 520, px = 300, top = 80;                       // probe at (300, 80)
  const depth = [150, 270, 390];                                      // boundary y offsets from probe
  const names = ["ত্বক-নিচের স্তর", "অঙ্গের প্রান্ত", "আরও গভীরের স্তর"];
  const per = 150, cyc = f % per;                                     // one ping every 150 frames
  const pingY = top + interpolate(cyc, [0, 70], [0, 400], clamp);
  const echoFrom = (d: number) => 70 * (d / 400);
  const showScr = ent(f, fps, v(p, 0.5), 20);
  return (
    <AbsoluteFill>
      <Head h={s.head} />
      <Card style={{ position: "absolute", left: 130, top: 250, width: W, height: 600, overflow: "hidden" }}>
        <svg viewBox={`0 0 ${W} ${Hh + 80}`} width={W} height={Hh + 80}>
          <defs><linearGradient id="tis" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#FBE3D3" /><stop offset="1" stopColor="#E7B79B" /></linearGradient></defs>
          <rect x={60} y={top} width={480} height={450} rx={14} fill="url(#tis)" />
          {depth.map((d, i) => <g key={i}><line x1={60} y1={top + d} x2={540} y2={top + d} stroke="#B6704C" strokeWidth={3} strokeDasharray="10 8" /><text x={560} y={top + d + 8} fontFamily={BN} fontSize={26} fill={C.mute}>{names[i]}</text></g>)}
          {/* probe */}
          <rect x={px - 60} y={top - 62} width={120} height={56} rx={12} fill="#334168" /><rect x={px - 60} y={top - 12} width={120} height={14} rx={4} fill="#8BE0F0" />
          <text x={px + 76} y={top - 24} fontFamily={BN} fontSize={28} fontWeight={800} fill={C.ink}>প্রোব (ট্রান্সডিউসার)</text>
          {/* ping down */}
          {cyc < 72 && <g><circle cx={px} cy={pingY} r={16} fill="none" stroke={C.brand} strokeWidth={6} /><circle cx={px} cy={pingY} r={30} fill="none" stroke={C.brand} strokeWidth={3} opacity={0.5} /></g>}
          {/* echoes back up */}
          {depth.map((d, i) => { const t0 = 70 * (d / 400), k = cyc - t0; if (k < 0 || k > t0 + 2) return null; const y = top + d - (k / Math.max(t0, 1)) * d; const pass = 1 - i * 0.2; return <circle key={i} cx={px + (i - 1) * 26} cy={y} r={11} fill="#E8473E" opacity={pass} />; })}
          <text x={560} y={520} fontFamily={BN} fontSize={26} fontWeight={800} fill={C.brand}>নীল = পাঠানো শব্দ</text>
          <text x={560} y={558} fontFamily={BN} fontSize={26} fontWeight={800} fill="#E8473E">লাল = ফিরে আসা প্রতিধ্বনি</text>
        </svg>
      </Card>
      <div style={{ position: "absolute", left: 1180, top: 250, width: 610, display: "flex", flexDirection: "column", gap: 20 }}>
        <Rise d={v(p, 0.3)} y={22}><Card style={{ padding: "20px 28px", boxShadow: "none" }}><div style={{ fontFamily: BN, fontSize: 28, color: C.mute }}>যত দেরিতে ফেরে</div><div style={{ fontFamily: BN, fontSize: 40, fontWeight: 800, color: C.ink, lineHeight: 1.25 }}>তত গভীরের স্তর</div></Card></Rise>
        <Rise d={v(p, 0.42)} y={22}><Card style={{ padding: "20px 28px", boxShadow: "none" }}><div style={{ fontFamily: BN, fontSize: 28, color: C.mute }}>যত জোরালো প্রতিধ্বনি</div><div style={{ fontFamily: BN, fontSize: 40, fontWeight: 800, color: C.ink, lineHeight: 1.25 }}>পর্দায় তত উজ্জ্বল</div></Card></Rise>
        <div style={{ opacity: showScr, transform: `translateY(${(1 - showScr) * 20}px)` }}>
          <div style={{ fontFamily: BN, fontSize: 26, color: C.mute, marginBottom: 8 }}>কৃত্রিম নমুনা ছবি (বানানো)</div>
          <svg viewBox="0 0 610 270" width={610} height={270} style={{ borderRadius: 18, background: "#05080f", display: "block" }}>
            <defs><clipPath id="sec"><path d="M305 0 L112 230 Q305 330 498 230 Z" /></clipPath></defs>
            <g clipPath="url(#sec)">
            {Array.from({ length: 110 }).map((_, ix) => Array.from({ length: 42 }).map((__, iy) => { const x = ix * 5.5, y = iy * 6.2; const edge = depth.reduce((a, d) => a + Math.exp(-(((y - d * 0.62) / 7) ** 2)) * 0.9, 0); const b = Math.min(1, 0.12 + speckle(ix, iy) * 0.28 + edge * (0.55 + 0.3 * speckle(ix + 3, iy))); return <rect key={ix + "-" + iy} x={x} y={y} width={5.5} height={6.2} fill={`rgb(${b * 255 | 0},${b * 255 | 0},${b * 255 | 0})`} />; }))}
          </g>
          </svg>
        </div>
      </div>
    </AbsoluteFill>
  );
};

/* ================= G-code plotter ================= */
const SGcode: React.FC<P> = (p) => {
  const { s } = p; const f = useCurrentFrame();
  const L = s.lines as { c: string; n: string; to?: [number, number]; rapid?: boolean }[]; const n = L.length;
  const t = interpolate(f, [v(p, 0.06), v(p, 0.9)], [0, n], clamp); const cur = Math.min(n - 1, Math.floor(t)); const frac = t - Math.floor(t);
  // positions after each line
  const pos: [number, number][] = []; let last: [number, number] = [0, 0]; L.forEach((l) => { if (l.to) last = l.to; pos.push(last); });
  const from = (i: number): [number, number] => (i === 0 ? [0, 0] : pos[i - 1]);
  const U = 17, OX = 60, OY = 560;                        // 1 mm = 17 px; origin bottom-left
  const X = (x: number) => OX + x * U, Y = (y: number) => OY - y * U;
  const ph = (i: number): [number, number] => { const a = from(i), b = pos[i]; const k = i === cur ? Math.min(1, frac * 1.3) : 1; return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k]; };
  const head = ph(cur);
  return (
    <AbsoluteFill>
      <Head h={s.head} />
      <Card style={{ position: "absolute", left: 130, top: 240, width: 960, padding: "18px 0" }}>
        {L.map((l, i) => {
          const on = i === cur, done = i < cur;
          return (
            <div key={i} style={{ display: "flex", alignItems: "center", gap: 18, padding: "5px 26px", background: on ? C.soft : "transparent", borderLeft: `8px solid ${on ? C.brand : "transparent"}`, opacity: done || on ? 1 : 0.38 }}>
              <div style={{ fontFamily: MONO, fontSize: 31, fontWeight: 700, color: on ? C.brand : C.navy, width: 360 }}>{l.c}</div>
              <div style={{ fontFamily: BN, fontSize: 29, color: on ? C.ink : C.mute, lineHeight: 1.3 }}>{l.n}</div>
            </div>
          );
        })}
      </Card>
      <Card style={{ position: "absolute", left: 1140, top: 240, width: 650, height: 640 }}>
        <svg viewBox="0 0 650 640" width={650} height={640}>
          {Array.from({ length: 31 }).map((_, i) => <g key={i}><line x1={X(i)} y1={Y(0)} x2={X(i)} y2={Y(30)} stroke={i % 5 === 0 ? "#C9D2E8" : "#E9EDF7"} strokeWidth={i % 5 === 0 ? 2 : 1} /><line x1={X(0)} y1={Y(i)} x2={X(30)} y2={Y(i)} stroke={i % 5 === 0 ? "#C9D2E8" : "#E9EDF7"} strokeWidth={i % 5 === 0 ? 2 : 1} /></g>)}
          {[0, 10, 20, 30].map((m) => <g key={m}><text x={X(m) - 10} y={Y(0) + 34} fontFamily={MONO} fontSize={22} fill={C.mute}>{m}</text><text x={X(0) - 44} y={Y(m) + 8} fontFamily={MONO} fontSize={22} fill={C.mute}>{m}</text></g>)}
          <text x={X(15) - 70} y={Y(0) + 64} fontFamily={BN} fontSize={24} fill={C.mute}>মিলিমিটারে (mm)</text>
          {L.map((l, i) => { if (!l.to || i > cur) return null; const a = from(i), b = ph(i); return <line key={i} x1={X(a[0])} y1={Y(a[1])} x2={X(b[0])} y2={Y(b[1])} stroke={l.rapid ? "#8B92AD" : C.brand} strokeWidth={l.rapid ? 3 : 8} strokeDasharray={l.rapid ? "6 8" : undefined} strokeLinecap="round" />; })}
          <circle cx={X(head[0])} cy={Y(head[1])} r={16} fill="none" stroke="#D63C3C" strokeWidth={5} /><circle cx={X(head[0])} cy={Y(head[1])} r={4} fill="#D63C3C" />
          <g><line x1={60} y1={30} x2={110} y2={30} stroke={C.brand} strokeWidth={8} strokeLinecap="round" /><text x={122} y={39} fontFamily={BN} fontSize={24} fill={C.txt}>G1 = কাটা/প্রিন্ট চলা</text></g>
          <g><line x1={60} y1={66} x2={110} y2={66} stroke="#8B92AD" strokeWidth={3} strokeDasharray="6 8" /><text x={122} y={75} fontFamily={BN} fontSize={24} fill={C.txt}>G0 = দ্রুত সরে যাওয়া</text></g>
        </svg>
      </Card>
    </AbsoluteFill>
  );
};

/* ================= first layer cross-sections ================= */
const Nozzle: React.FC<{ x: number; y: number }> = ({ x, y }) => <polygon points={`${x - 46},${y - 90} ${x + 46},${y - 90} ${x + 12},${y} ${x - 12},${y}`} fill="#8B92AD" stroke="#334168" strokeWidth={4} />;
const SLayers: React.FC<P> = (p) => {
  const { s } = p; const f = useCurrentFrame(); const { fps } = useVideoConfig();
  const cols = [
    { k: "নজল বেশি উঁচুতে", c: C.amber, beads: [0, 1, 2, 3, 4].map((i) => ({ cx: 70 + i * 62, cy: 296 - (i % 2) * 6, rx: 28, ry: 25 })), gap: 56, v: "সুতোর মতো গোল, বেডে ঠিকমতো লাগে না" },
    { k: "ঠিক দূরত্ব", c: C.green, beads: [0, 1, 2, 3, 4].map((i) => ({ cx: 70 + i * 50, cy: 328, rx: 36, ry: 15 })), gap: 22, v: "একটু চ্যাপ্টা, পাশাপাশি জুড়ে যায়" },
    { k: "নজল বেশি নিচুতে", c: C.red, beads: [0, 1, 2, 3, 4].map((i) => ({ cx: 70 + i * 40, cy: 338, rx: 40, ry: 9 })), gap: 6, v: "অতিরিক্ত চাপা, পাশে উপচে ওঠে" },
  ];
  return (
    <AbsoluteFill>
      <Head h={s.head} />
      <div style={{ position: "absolute", left: 130, right: 130, top: 250, display: "flex", gap: 30 }}>
        {cols.map((c, i) => (
          <Rise key={i} d={v(p, 0.08 + i * 0.22)} y={30} style={{ flex: 1 }}>
            <Card style={{ padding: "18px 20px", borderColor: c.c, boxShadow: "none" }}>
              <svg viewBox="0 0 380 400" width="100%" style={{ display: "block" }}>
                <rect x={0} y={347} width={380} height={40} fill="#C9D2E8" /><text x={14} y={376} fontFamily={BN} fontSize={22} fill={C.mute}>প্রিন্ট বেড</text>
                {c.beads.map((b, j) => <ellipse key={j} cx={b.cx + 20} cy={b.cy + 8 + (i === 0 ? c.gap * 0 : 0)} rx={b.rx} ry={b.ry} fill="#FF9F43" stroke="#C77418" strokeWidth={3} />)}
                <Nozzle x={190} y={347 - 22 - c.gap} />
                <line x1={330} y1={347} x2={330} y2={347 - c.gap - 22} stroke="#0050ED" strokeWidth={4} /><text x={238} y={347 - c.gap - 28} fontFamily={BN} fontSize={22} fill="#0050ED">ফাঁক</text>
              </svg>
              <div style={{ fontFamily: BN, fontSize: 38, fontWeight: 800, color: c.c === C.amber ? "#B7791F" : c.c, lineHeight: 1.25 }}>{c.k}</div>
              <div style={{ fontFamily: BN, fontSize: 29, color: C.txt, lineHeight: 1.4, marginTop: 6 }}>{c.v}</div>
            </Card>
          </Rise>
        ))}
      </div>
    </AbsoluteFill>
  );
};

/* ================= compare (two columns) ================= */
const SCompare: React.FC<P> = (p) => {
  const { s } = p; const cols = s.cols as { t: string; tag: string; c: string; rows: { k: string; v: string }[] }[];
  return (
    <AbsoluteFill>
      <Head h={s.head} />
      <div style={{ position: "absolute", left: 130, right: 130, top: 250, display: "flex", gap: 36 }}>
        {cols.map((c, i) => (
          <Rise key={i} d={v(p, 0.05 + i * 0.3)} y={30} style={{ flex: 1 }}>
            <Card style={{ padding: "28px 34px", borderColor: c.c, borderWidth: 3, boxShadow: "none" }}>
              <div style={{ display: "flex", alignItems: "baseline", gap: 18 }}>
                <div style={{ fontFamily: BN, fontSize: 60, fontWeight: 800, color: c.c, lineHeight: 1.2 }}>{c.t}</div>
                <div style={{ fontFamily: MONO, fontSize: 26, color: C.mute }}>{c.tag}</div>
              </div>
              {c.rows.map((r, j) => (
                <Rise key={j} d={v(p, 0.14 + i * 0.3 + j * 0.1)} y={16} style={{ marginTop: 20 }}>
                  <div style={{ fontFamily: BN, fontSize: 26, color: C.mute, lineHeight: 1.25 }}>{r.k}</div>
                  <div style={{ fontFamily: BN, fontSize: 36, fontWeight: 700, color: C.ink, lineHeight: 1.35 }}>{r.v}</div>
                </Rise>
              ))}
            </Card>
          </Rise>
        ))}
      </div>
    </AbsoluteFill>
  );
};


/* ================= Arduino code walk-through (line highlight + LED state) ================= */
const SCode: React.FC<P> = (p) => {
  const { s } = p; const f = useCurrentFrame();
  const L = s.lines as { c: string; n?: string; led?: 0 | 1; ind?: number }[]; const n = L.length;
  const t = interpolate(f, [v(p, 0.04), v(p, 0.97)], [0, n], clamp); const cur = Math.min(n - 1, Math.floor(t));
  let led = 0; L.forEach((l, i) => { if (i <= cur && l.led !== undefined) led = l.led; });
  const blink = s.loop ? Math.floor(f / 40) % 2 : 0;
  const on = s.loop && cur >= (s.loopFrom ?? 99) ? blink : led;
  return (
    <AbsoluteFill>
      <Head h={s.head} />
      <Card style={{ position: "absolute", left: 130, top: 240, width: 1130, padding: "18px 0", background: "#0B1430" }}>
        {L.map((l, i) => {
          const hi = i === cur;
          return (
            <div key={i} style={{ display: "flex", alignItems: "center", gap: 18, padding: "3px 26px", background: hi ? "rgba(0,144,219,.25)" : "transparent", borderLeft: `8px solid ${hi ? "#4FC3F7" : "transparent"}` }}>
              <div style={{ fontFamily: MONO, fontSize: 31, fontWeight: 700, color: hi ? "#fff" : "#9FB3D9", width: 700, whiteSpace: "pre" }}>{l.c}</div>
              <div style={{ fontFamily: BN, fontSize: 25, color: hi ? "#FFD27A" : "#6E80A8", lineHeight: 1.25 }}>{l.n}</div>
            </div>
          );
        })}
      </Card>
      <Card style={{ position: "absolute", left: 1310, top: 240, width: 480, height: 560 }}>
        <svg viewBox="0 0 480 560" width={480} height={560}>
          <defs><radialGradient id="g3"><stop offset="0" stopColor="#ff5a5a" stopOpacity="0.95" /><stop offset="1" stopColor="#ff5a5a" stopOpacity="0" /></radialGradient></defs>
          {on ? <circle cx={240} cy={250} r={150} fill="url(#g3)" /> : null}
          <polygon points="170,190 310,190 240,310" fill={on ? "#ff3b3b" : "#E3BDBD"} stroke={C.ink} strokeWidth={8} strokeLinejoin="round" />
          <line x1={160} y1={326} x2={320} y2={326} stroke={C.ink} strokeWidth={12} strokeLinecap="round" />
          <line x1={240} y1={326} x2={240} y2={420} stroke={C.wire} strokeWidth={8} /><line x1={240} y1={190} x2={240} y2={130} stroke={C.wire} strokeWidth={8} />
          <text x={170} y={86} fontFamily={MONO} fontSize={34} fontWeight={700} fill={C.ink}>{s.pin || "LED_BUILTIN"}</text>
          <text x={240} y={490} textAnchor="middle" fontFamily={BN} fontSize={32} fontWeight={800} fill={on ? "#D63C3C" : C.mute}>{on ? "পিন HIGH → এলইডি জ্বলে" : "পিন LOW → এলইডি নিভে"}</text>
        </svg>
      </Card>
    </AbsoluteFill>
  );
};

export const DOMAIN: Record<string, React.FC<any>> = { ecggrid: SEcgGrid, ecgwave: SEcgWave, echo: SEcho, gcode: SGcode, layers: SLayers, compare: SCompare, code: SCode };
