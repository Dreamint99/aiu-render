// AI University — "কঠিন শেখা, সহজ ধারণা" awareness-course video engine (electronics · ECG/ultrasound · CNC/3D/PCB · law).
// Light classroom look (same family as GdsEngine/IeltsEngine), own file so nothing shared is touched.
// Every scene shows its source credit ("সূত্র: …") bottom-left. Scene types:
// title · points · circuit · ohm · steps · pins · flow · note · recap
import React from "react";
import { AbsoluteFill, Audio, Img, Sequence, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig, Easing, delayRender, continueRender } from "remotion";
import { loadFont } from "@remotion/google-fonts/JetBrainsMono";
import { Check, TriangleAlert, Bot, BookOpen, Zap, Lightbulb, ShieldCheck, Cpu, ArrowRight, Info, Heart, Scale, Wrench } from "lucide-react";

export const { fontFamily: MONO } = loadFont("normal", { weights: ["400", "700"], subsets: ["latin"] });
export const C = { bg: "#F4F7FC", card: "#FFFFFF", ink: "#0B1430", txt: "#1C2440", mute: "#5B6382", faint: "#8B92AD", line: "#E2E7F1", brand: "#0050ED", brand2: "#0090DB", navy: "#011835", soft: "#E9F1FF", green: "#12936A", gsoft: "#E7F8F0", amber: "#F59E0B", asoft: "#FDF3E1", red: "#D63C3C", rsoft: "#FDECEC", wire: "#334168" };
export const GRAD = `linear-gradient(95deg, ${C.brand}, ${C.brand2})`;
export const BN = "Anek";
if (typeof document !== "undefined") {
  const h = delayRender("font Anek");
  const f = new FontFace("Anek", `url(${staticFile("fonts/AnekBangla.ttf")})`, { weight: "100 900" });
  f.load().then(() => { document.fonts.add(f); continueRender(h); }).catch(() => continueRender(h));
}
const ICONS: Record<string, React.FC<any>> = { zap: Zap, bulb: Lightbulb, shield: ShieldCheck, cpu: Cpu, info: Info, heart: Heart, scale: Scale, wrench: Wrench, book: BookOpen, alert: TriangleAlert };
export const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const ease = Easing.bezier(0.16, 1, 0.3, 1);
export const ent = (f: number, fps: number, d: number, dur = 24) => spring({ frame: f - d, fps, config: { damping: 200 }, durationInFrames: dur });

export type Scene = { type: string; vo: string; frames: number; hold?: number; src?: string; [k: string]: any };
export type Spec = { id: string; course: string; lessonNo: string; title: string; scenes: Scene[] };
export const LEAD = 12, TAIL = 16;
const sceneLen = (s: Scene) => LEAD + s.frames + (s.hold || 0) + TAIL;
export const hardLen = (spec: Spec) => spec.scenes.reduce((n, s) => n + sceneLen(s), 0) + 30;
export type P = { s: Scene; spec: Spec; vo: number };
export const v = (p: P, x: number) => LEAD + p.vo * x;

/* ---------- primitives ---------- */
export const Rise: React.FC<{ d: number; children: React.ReactNode; style?: React.CSSProperties; y?: number }> = ({ d, children, style, y = 40 }) => {
  const f = useCurrentFrame(); const { fps } = useVideoConfig(); const s = ent(f, fps, d);
  return <div style={{ opacity: s, transform: `translateY(${(1 - s) * y}px)`, ...style }}>{children}</div>;
};
export const H: React.FC<{ d: number; size: number; children: React.ReactNode; color?: string }> = ({ d, size, children, color = C.ink }) => {
  const f = useCurrentFrame(); const { fps } = useVideoConfig(); const s = ent(f, fps, d, 28);
  return <div style={{ overflow: "hidden", paddingTop: size * 0.16, paddingBottom: size * 0.22, marginTop: -size * 0.16, marginBottom: -size * 0.22 }}><div style={{ fontFamily: BN, fontSize: size, fontWeight: 800, color, lineHeight: 1.25, transform: `translateY(${(1 - s) * 110}%)` }}>{children}</div></div>;
};
export const Card: React.FC<{ children: React.ReactNode; style?: React.CSSProperties }> = ({ children, style }) => (
  <div style={{ background: C.card, borderRadius: 26, border: `1px solid ${C.line}`, boxShadow: "0 24px 60px rgba(16,24,64,.10)", ...style }}>{children}</div>
);
export const Head: React.FC<{ h: [string, string] | string; d?: number }> = ({ h, d = 4 }) => (
  <div style={{ position: "absolute", left: 130, top: 134, right: 130 }}><H d={d} size={56}>{Array.isArray(h) ? <>{h[0]}<span style={{ color: C.brand }}>{h[1]}</span></> : h}</H></div>
);
const Src: React.FC<{ s: Scene }> = ({ s }) => !s.src ? null : (
  <Rise d={LEAD + 6} y={10} style={{ position: "absolute", left: 56, bottom: 120 }}>
    <div style={{ display: "inline-flex", alignItems: "center", gap: 10, padding: "8px 18px", borderRadius: 12, background: "rgba(255,255,255,.92)", border: `1px solid ${C.line}`, fontFamily: BN, fontSize: 24, color: C.mute }}>
      <BookOpen size={22} color={C.brand} /> সূত্র: {s.src}
    </div>
  </Rise>
);

/* ---------- title ---------- */
const STitle: React.FC<P> = (p) => {
  const { s, spec } = p; const f = useCurrentFrame();
  const k = interpolate(f, [8, 90], [0, 1], { ...clamp, easing: Easing.out(Easing.cubic) });
  return (
    <AbsoluteFill>
      <div style={{ position: "absolute", left: 130, top: 230, width: 1000 }}>
        <Rise d={4}><span style={{ display: "inline-flex", gap: 10, alignItems: "center", padding: "10px 22px", borderRadius: 40, background: C.soft, color: C.brand, fontFamily: BN, fontSize: 30, fontWeight: 700 }}><Zap size={30} /> {spec.course} · {spec.lessonNo}</span></Rise>
        <div style={{ marginTop: 30 }}><H d={10} size={84}>{spec.title}</H></div>
        <Rise d={26} style={{ marginTop: 28 }}><span style={{ fontFamily: BN, fontSize: 36, color: C.mute }}>{s.sub}</span></Rise>
      </div>
      <Card style={{ position: "absolute", right: 130, top: 250, width: 640, padding: "40px 44px" }}>
        <Rise d={v(p, 0.25)}><div style={{ fontFamily: BN, fontSize: 34, fontWeight: 800, color: C.ink }}>এই ভিডিওতে</div></Rise>
        {s.goals.map((g: string, i: number) => (
          <Rise key={i} d={v(p, 0.35 + i * 0.12)} y={22} style={{ display: "flex", gap: 16, alignItems: "flex-start", marginTop: 24 }}>
            <div style={{ width: 42, height: 42, borderRadius: 21, background: C.gsoft, display: "grid", placeItems: "center", flex: "none" }}><Check size={24} color={C.green} strokeWidth={3} /></div>
            <span style={{ fontFamily: BN, fontSize: 32, color: C.txt, lineHeight: 1.35 }}>{g}</span>
          </Rise>
        ))}
      </Card>
      <svg width={1920} height={1080} style={{ position: "absolute", inset: 0, opacity: 0.5 }}>
        <path d={`M130 ${900} H ${130 + k * 700}`} stroke={C.brand} strokeWidth={5} strokeLinecap="round" strokeDasharray="2 18" />
      </svg>
    </AbsoluteFill>
  );
};

/* ---------- points ---------- */
const SPoints: React.FC<P> = (p) => {
  const { s } = p; const n = s.items.length;
  return (
    <AbsoluteFill>
      <Head h={s.head} />
      <div style={{ position: "absolute", left: 130, right: 130, top: 280, display: "grid", gridTemplateColumns: n > 3 ? "1fr 1fr" : "1fr", gap: 26 }}>
        {s.items.map((it: any, i: number) => {
          const I = ICONS[it.icon] || Lightbulb;
          return (
            <Rise key={i} d={v(p, 0.06 + (i / n) * 0.75)} y={26}>
              <Card style={{ padding: "28px 34px", display: "flex", gap: 26, alignItems: "center", boxShadow: "none" }}>
                <div style={{ width: 84, height: 84, borderRadius: 22, background: GRAD, display: "grid", placeItems: "center", flex: "none" }}><I size={44} color="#fff" strokeWidth={1.8} /></div>
                <div style={{ flex: 1 }}>
                  <div style={{ fontFamily: BN, fontSize: 40, fontWeight: 800, color: C.ink, lineHeight: 1.25 }}>{it.t}</div>
                  {it.s && <div style={{ fontFamily: BN, fontSize: 30, color: C.mute, marginTop: 6, lineHeight: 1.4 }}>{it.s}</div>}
                </div>
              </Card>
            </Rise>
          );
        })}
      </div>
    </AbsoluteFill>
  );
};

/* ---------- circuit (battery → resistor → LED loop with flowing current) ---------- */
type Pt = [number, number];
const LOOP = { l: 130, r: 870, t: 110, b: 430 };
const pathPts = (): Pt[] => [[LOOP.l, 230], [LOOP.l, LOOP.t], [LOOP.r, LOOP.t], [LOOP.r, LOOP.b], [LOOP.l, LOOP.b], [LOOP.l, 270]];
const lenOf = (pts: Pt[]) => pts.slice(1).reduce((n, q, i) => n + Math.hypot(q[0] - pts[i][0], q[1] - pts[i][1]), 0);
const along = (pts: Pt[], u: number): Pt => {
  let d = ((u % 1) + 1) % 1 * lenOf(pts);
  for (let i = 1; i < pts.length; i++) { const L = Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]); if (d <= L) { const t = d / L; return [pts[i - 1][0] + (pts[i][0] - pts[i - 1][0]) * t, pts[i - 1][1] + (pts[i][1] - pts[i - 1][1]) * t]; } d -= L; }
  return pts[pts.length - 1];
};
export const Zig: React.FC<{ x1: number; x2: number; y: number }> = ({ x1, x2, y }) => {
  const n = 6, w = (x2 - x1) / n; const pts = [[x1, y]];
  for (let i = 0; i < n; i++) pts.push([x1 + w * (i + 0.5), y + (i % 2 ? 26 : -26)]); pts.push([x2, y]);
  return <polyline points={pts.map((q) => q.join(",")).join(" ")} fill="none" stroke={C.amber} strokeWidth={9} strokeLinejoin="round" strokeLinecap="round" />;
};
export const Chip: React.FC<{ x: number; y: number; t: string; c?: string; show: number }> = ({ x, y, t, c = C.brand, show }) => (
  <g opacity={show} transform={`translate(0 ${(1 - show) * 14})`}>
    <rect x={x} y={y - 30} width={t.length * 20 + 40} height={60} rx={16} fill="#fff" stroke={c} strokeWidth={3} />
    <text x={x + 20} y={y + 10} fontFamily={BN} fontSize={32} fontWeight={700} fill={c}>{t}</text>
  </g>
);
const SCircuit: React.FC<P> = (p) => {
  const { s } = p; const f = useCurrentFrame(); const { fps } = useVideoConfig();
  const burn = s.mode === "burn", hasR = !burn;
  const burnAt = v(p, s.burnAt ?? 0.55);
  const dead = burn && f > burnAt + 10;
  const speed = burn ? (f < burnAt ? 0.0125 : 0) : 0.0048;
  const phase = burn ? Math.min(f, burnAt) * 0.0125 : f * 0.0048;
  const pts = pathPts(); const nDots = burn ? 26 : 16;
  const flash = burn ? interpolate(f, [burnAt - 14, burnAt, burnAt + 4, burnAt + 14], [0.5, 1, 1, 0], clamp) : 0.7;
  const glow = dead ? 0 : burn ? Math.max(flash, 0.3 + 0.7 * interpolate(f, [v(p, 0.15), burnAt], [0, 1], clamp)) : 0.78 + 0.08 * Math.sin(f / 6);
  const sh = (id: string) => ent(f, fps, v(p, (s.labels?.find((l: any) => l.id === id)?.at) ?? 0.2), 20);
  const lab = (id: string) => s.labels?.find((l: any) => l.id === id);
  const ledColor = dead ? "#8a8fa3" : "#ff3b3b";
  const sm = dead ? interpolate(f, [burnAt + 10, burnAt + 70], [0, 1], clamp) : 0;
  return (
    <AbsoluteFill>
      <Head h={s.head} />
      <Card style={{ position: "absolute", left: 130, top: 250, width: 1000, height: 560, overflow: "hidden" }}>
        <svg viewBox="0 0 1000 520" width={1000} height={520} style={{ position: "absolute", left: 0, top: 20 }}>
          <defs><radialGradient id="gl"><stop offset="0" stopColor="#ff5a5a" stopOpacity="0.9" /><stop offset="1" stopColor="#ff5a5a" stopOpacity="0" /></radialGradient></defs>
          {/* wires */}
          <polyline points={`${LOOP.l},230 ${LOOP.l},${LOOP.t} ${LOOP.r},${LOOP.t} ${LOOP.r},205`} fill="none" stroke={C.wire} strokeWidth={8} strokeLinejoin="round" />
          <polyline points={`${LOOP.r},335 ${LOOP.r},${LOOP.b} ${LOOP.l},${LOOP.b} ${LOOP.l},270`} fill="none" stroke={C.wire} strokeWidth={8} strokeLinejoin="round" />
          {/* resistor (covers wire) */}
          {hasR && <><rect x={320} y={LOOP.t - 40} width={220} height={80} fill="#fff" /><Zig x1={320} x2={540} y={LOOP.t} /></>}
          {/* battery */}
          <rect x={LOOP.l - 60} y={226} width={120} height={48} fill="#fff" />
          <line x1={LOOP.l - 52} y1={230} x2={LOOP.l + 52} y2={230} stroke={C.red} strokeWidth={9} strokeLinecap="round" />
          <line x1={LOOP.l - 26} y1={270} x2={LOOP.l + 26} y2={270} stroke={C.ink} strokeWidth={9} strokeLinecap="round" />
          <text x={LOOP.l + 70} y={226} fontFamily={BN} fontSize={34} fontWeight={800} fill={C.red}>+</text>
          <text x={LOOP.l + 70} y={284} fontFamily={BN} fontSize={38} fontWeight={800} fill={C.ink}>−</text>
          {/* LED */}
          <rect x={LOOP.r - 60} y={200} width={120} height={140} fill="#fff" />
          <polygon points={`${LOOP.r - 48},215 ${LOOP.r + 48},215 ${LOOP.r},300`} fill={ledColor} stroke={C.ink} strokeWidth={6} strokeLinejoin="round" />
          <line x1={LOOP.r - 52} y1={312} x2={LOOP.r + 52} y2={312} stroke={C.ink} strokeWidth={9} strokeLinecap="round" />
          {glow > 0.02 && <circle cx={LOOP.r} cy={262} r={90 + (burn ? 60 * flash : 0)} fill="url(#gl)" opacity={glow} />}
          {dead && <><line x1={LOOP.r - 40} y1={225} x2={LOOP.r + 40} y2={300} stroke={C.ink} strokeWidth={7} /><line x1={LOOP.r + 40} y1={225} x2={LOOP.r - 40} y2={300} stroke={C.ink} strokeWidth={7} /></>}
          {dead && [0, 1, 2].map((i) => <circle key={i} cx={LOOP.r + 10 + i * 22} cy={190 - sm * (50 + i * 30)} r={16 + i * 6} fill="#8a8fa3" opacity={0.5 * (1 - sm)} />)}
          {/* current dots */}
          {!dead && Array.from({ length: nDots }).map((_, i) => { const [x, y] = along(pts, i / nDots + phase); return <circle key={i} cx={x} cy={y} r={9} fill={C.brand2} opacity={0.95} />; })}
          {/* labels */}
          {lab("bat") && <><line x1={LOOP.l + 60} y1={250} x2={300} y2={250} stroke={C.red} strokeWidth={3} strokeDasharray="6 8" opacity={sh("bat")} /><Chip x={300} y={250} t={lab("bat").text} c={C.red} show={sh("bat")} /></>}
          {lab("res") && hasR && <><line x1={430} y1={LOOP.t + 40} x2={430} y2={170} stroke={C.amber} strokeWidth={3} strokeDasharray="6 8" opacity={sh("res")} /><Chip x={340} y={182} t={lab("res").text} c="#B7791F" show={sh("res")} /></>}
          {lab("led") && <><line x1={LOOP.r - 60} y1={290} x2={700} y2={300} stroke="#d93c3c" strokeWidth={3} strokeDasharray="6 8" opacity={sh("led")} /><Chip x={580} y={310} t={lab("led").text} c="#d93c3c" show={sh("led")} /></>}
          {lab("loop") && <Chip x={300} y={LOOP.b - 40} t={lab("loop").text} c={C.brand} show={sh("loop")} />}
          {burn && f > burnAt - 10 && <Chip x={340} y={175} t="রেজিস্টর নেই!" c={C.red} show={ent(f, fps, burnAt - 30, 14)} />}
        </svg>
      </Card>
      <div style={{ position: "absolute", left: 1180, top: 250, width: 610, display: "flex", flexDirection: "column", gap: 22 }}>
        {(s.panel || []).map((r: any, i: number) => (
          <Rise key={i} d={v(p, r.at ?? 0.2 + i * 0.15)} y={22}>
            <Card style={{ padding: "22px 30px", boxShadow: "none", borderColor: r.bad ? C.red : C.line, background: r.bad ? C.rsoft : C.card }}>
              <div style={{ fontFamily: BN, fontSize: 28, color: C.mute }}>{r.k}</div>
              <div style={{ fontFamily: BN, fontSize: 44, fontWeight: 800, color: r.bad ? C.red : C.ink, lineHeight: 1.25 }}>{r.v}</div>
            </Card>
          </Rise>
        ))}
      </div>
    </AbsoluteFill>
  );
};

/* ---------- ohm's law ---------- */
const SOhm: React.FC<P> = (p) => {
  const { s } = p; const f = useCurrentFrame();
  const parts = [{ ch: "V", n: "ভোল্টেজ", sub: "ঠেলার জোর", c: C.red, at: 0.12 }, { ch: "I", n: "কারেন্ট", sub: "কতটা প্রবাহ", c: C.brand, at: 0.3 }, { ch: "R", n: "রেজিস্ট্যান্স", sub: "বাধা", c: "#B7791F", at: 0.48 }];
  const sw = (a: number) => interpolate(f, [v(p, a), v(p, a) + 20], [0, 1], clamp);
  const bar = (base: number, lbl: string, on: boolean, at: number, up: boolean) => (
    <Rise d={v(p, at)} y={20}>
      <Card style={{ padding: "22px 30px", boxShadow: "none" }}>
        <div style={{ fontFamily: BN, fontSize: 32, color: C.ink, fontWeight: 700 }}>{lbl}</div>
        <div style={{ display: "flex", gap: 14, alignItems: "flex-end", height: 120, marginTop: 12 }}>
          {[0, 1].map((k) => { const h = k === 0 ? base : (up ? 118 : 34); return <div key={k} style={{ width: 70, height: on ? h * sw(at + 0.05) : h * (k === 0 ? 1 : 0.4), background: k ? (up ? C.brand : C.faint) : C.line, borderRadius: 10 }} />; })}
          <div style={{ fontFamily: BN, fontSize: 28, color: C.mute, marginLeft: 12 }}>আগে → পরে</div>
        </div>
      </Card>
    </Rise>
  );
  return (
    <AbsoluteFill>
      <Head h={s.head} />
      <div style={{ position: "absolute", left: 130, top: 270, right: 130, display: "flex", gap: 60, alignItems: "stretch" }}>
        <Card style={{ flex: "0 0 900px", padding: "36px 40px" }}>
          <div style={{ display: "flex", alignItems: "center", justifyContent: "center", gap: 26, fontFamily: "Anek, sans-serif", fontWeight: 800, fontSize: 150, lineHeight: 1.1 }}>
            {[parts[0], { ch: "=", c: C.ink, at: 0.2 }, parts[1], { ch: "×", c: C.ink, at: 0.4 }, parts[2]].map((x: any, i) => (
              <span key={i} style={{ color: x.c, opacity: sw(x.at), transform: `scale(${0.8 + 0.2 * sw(x.at)})` }}>{x.ch}</span>
            ))}
          </div>
          <div style={{ display: "flex", justifyContent: "space-between", marginTop: 24 }}>
            {parts.map((x) => (
              <div key={x.ch} style={{ textAlign: "center", flex: 1, opacity: sw(x.at + 0.05) }}>
                <div style={{ fontFamily: BN, fontSize: 38, fontWeight: 800, color: x.c }}>{x.n}</div>
                <div style={{ fontFamily: BN, fontSize: 28, color: C.mute }}>{x.sub}</div>
                <div style={{ fontFamily: BN, fontSize: 26, color: C.faint, marginTop: 4 }}>{x.ch === "V" ? "একক: ভোল্ট (V)" : x.ch === "I" ? "একক: অ্যাম্পিয়ার (A)" : "একক: ওহম (Ω)"}</div>
              </div>
            ))}
          </div>
        </Card>
        <div style={{ flex: 1, display: "flex", flexDirection: "column", gap: 24 }}>
          {bar(60, "ভোল্টেজ বাড়ালে → কারেন্ট বাড়ে", true, 0.58, true)}
          {bar(110, "রেজিস্ট্যান্স বাড়ালে → কারেন্ট কমে", true, 0.78, false)}
        </div>
      </div>
    </AbsoluteFill>
  );
};

/* ---------- worked steps ---------- */
const SSteps: React.FC<P> = (p) => {
  const { s } = p; const n = s.rows.length;
  return (
    <AbsoluteFill>
      <Head h={s.head} />
      <div style={{ position: "absolute", left: 130, top: 250, width: 1160, display: "flex", flexDirection: "column", gap: 12 }}>
        {s.rows.map((r: any, i: number) => (
          <Rise key={i} d={v(p, 0.05 + (i / n) * 0.82)} y={24}>
            <Card style={{ padding: "10px 28px", boxShadow: "none", display: "flex", alignItems: "center", gap: 22, borderColor: r.final ? C.green : C.line, background: r.final ? C.gsoft : C.card }}>
              <div style={{ width: 48, height: 48, borderRadius: 24, background: r.final ? C.green : C.soft, color: r.final ? "#fff" : C.brand, display: "grid", placeItems: "center", fontFamily: BN, fontSize: 30, fontWeight: 800, flex: "none" }}>{r.final ? <Check size={30} strokeWidth={3} /> : i + 1}</div>
              <div style={{ flex: 1 }}>
                <div style={{ fontFamily: BN, fontSize: 26, color: C.mute, lineHeight: 1.25 }}>{r.k}</div>
                <div style={{ fontFamily: BN, fontSize: 34, fontWeight: 800, color: C.ink, lineHeight: 1.25 }}>{r.e}</div>
              </div>
              <div style={{ fontFamily: BN, fontSize: 42, fontWeight: 800, color: r.final ? C.green : C.brand }}>{r.r}</div>
            </Card>
          </Rise>
        ))}
      </div>
      <Rise d={v(p, 0.3)} style={{ position: "absolute", left: 1340, top: 270, width: 450 }}>
        <Card style={{ padding: "30px 32px", background: C.asoft, borderColor: C.amber, boxShadow: "none" }}>
          <div style={{ display: "flex", gap: 12, alignItems: "center", fontFamily: BN, fontSize: 32, fontWeight: 800, color: "#8A5A00" }}><Info size={32} /> মনে রাখুন</div>
          <div style={{ fontFamily: BN, fontSize: 30, color: C.txt, lineHeight: 1.45, marginTop: 10 }}>{s.aside}</div>
        </Card>
      </Rise>
    </AbsoluteFill>
  );
};

/* ---------- pin → resistor → LED → GND (Arduino) ---------- */
const SPins: React.FC<P> = (p) => {
  const { s } = p; const f = useCurrentFrame();
  const sh = (a: number) => interpolate(f, [v(p, a), v(p, a) + 18], [0, 1], clamp);
  const on = Math.floor(f / 24) % 2 === 0;
  return (
    <AbsoluteFill>
      <Head h={s.head} />
      <Card style={{ position: "absolute", left: 130, top: 270, width: 1660, height: 520 }}>
        <svg viewBox="0 0 1660 520" width={1660} height={520}>
          <defs><radialGradient id="g2"><stop offset="0" stopColor="#ff5a5a" stopOpacity="0.9" /><stop offset="1" stopColor="#ff5a5a" stopOpacity="0" /></radialGradient></defs>
          {/* board */}
          <rect x={60} y={90} width={420} height={340} rx={28} fill="#0B6E8E" stroke="#07516a" strokeWidth={6} />
          <text x={90} y={150} fontFamily="Montserrat, sans-serif" fontSize={40} fontWeight={800} fill="#fff">ARDUINO UNO</text>
          <text x={90} y={196} fontFamily={BN} fontSize={28} fill="#cfeaf5">ATmega328P · ৫ V</text>
          <rect x={130} y={236} width={90} height={110} rx={8} fill="#c9ced6" />
          <text x={96} y={392} fontFamily={BN} fontSize={24} fill="#cfeaf5">ইউএসবি</text>
          {/* pin D8 */}
          <rect x={470} y={170} width={44} height={36} rx={5} fill="#222" />
          <text x={380} y={198} fontFamily={MONO} fontSize={30} fontWeight={700} fill="#fff">D8</text>
          <rect x={470} y={330} width={44} height={36} rx={5} fill="#222" />
          <text x={380} y={358} fontFamily={MONO} fontSize={30} fontWeight={700} fill="#fff">GND</text>
          {/* wires */}
          <polyline points="514,188 620,188" stroke={C.wire} strokeWidth={8} fill="none" opacity={sh(0.15)} />
          <polyline points="860,188 1160,188 1160,230" stroke={C.wire} strokeWidth={8} fill="none" opacity={sh(0.35)} />
          <polyline points="1160,380 1160,348 514,348" stroke={C.wire} strokeWidth={8} fill="none" opacity={sh(0.5)} />
          {/* resistor */}
          <g opacity={sh(0.28)}><Zig x1={620} x2={860} y={188} /><text x={640} y={130} fontFamily={BN} fontSize={34} fontWeight={800} fill="#B7791F">রেজিস্টর (২২০ Ω)</text></g>
          {/* LED */}
          <g opacity={sh(0.42)}>
            <polygon points="1112,240 1208,240 1160,325" fill={on ? "#ff3b3b" : "#e8b4b4"} stroke={C.ink} strokeWidth={6} strokeLinejoin="round" />
            <line x1={1108} y1={337} x2={1212} y2={337} stroke={C.ink} strokeWidth={9} strokeLinecap="round" />
            {on && <circle cx={1160} cy={285} r={110} fill="url(#g2)" />}
            <text x={1230} y={296} fontFamily={BN} fontSize={34} fontWeight={800} fill="#d93c3c">এলইডি</text>
          </g>
          <text x={540} y={430} fontFamily={BN} fontSize={32} fill={C.mute} opacity={sh(0.6)}>{s.cap}</text>
        </svg>
      </Card>
    </AbsoluteFill>
  );
};

/* ---------- flow (process steps) ---------- */
const SFlow: React.FC<P> = (p) => {
  const { s } = p; const n = s.steps.length; const wrap = n > 5; const tf = wrap ? 34 : 36, sf = wrap ? 25 : 27;
  return (
    <AbsoluteFill>
      <Head h={s.head} />
      <div style={{ position: "absolute", left: 130, right: 130, top: wrap ? 270 : 300, display: wrap ? "grid" : "flex", gridTemplateColumns: "repeat(4, 1fr)", gap: 22, alignItems: "stretch" }}>
        {s.steps.map((st: any, i: number) => (
          <React.Fragment key={i}>
            <Rise d={v(p, 0.05 + (i / n) * 0.8)} y={30} style={{ flex: 1 }}>
              <Card style={{ padding: "22px 22px", height: "100%", boxShadow: "none", borderColor: st.hl ? C.brand : C.line }}>
                <div style={{ width: 52, height: 52, borderRadius: 26, background: GRAD, color: "#fff", display: "grid", placeItems: "center", fontFamily: BN, fontSize: 28, fontWeight: 800 }}>{i + 1}</div>
                <div style={{ fontFamily: BN, fontSize: tf, fontWeight: 800, color: C.ink, marginTop: 12, lineHeight: 1.25 }}>{st.t}</div>
                {st.s && <div style={{ fontFamily: BN, fontSize: sf, color: C.mute, marginTop: 8, lineHeight: 1.35 }}>{st.s}</div>}
              </Card>
            </Rise>
            {!wrap && i < n - 1 && <div style={{ display: "grid", placeItems: "center" }}><ArrowRight size={34} color={C.faint} /></div>}
          </React.Fragment>
        ))}
      </div>
    </AbsoluteFill>
  );
};

/* ---------- note (warning / safety) ---------- */
const SNote: React.FC<P> = (p) => {
  const { s } = p; const red = s.tone !== "info";
  return (
    <AbsoluteFill>
      <Head h={s.head} />
      <Rise d={v(p, 0.05)} style={{ position: "absolute", left: 130, top: 290, width: 1660 }}>
        <Card style={{ padding: "44px 56px", background: red ? C.rsoft : C.soft, borderColor: red ? C.red : C.brand, boxShadow: "none" }}>
          <div style={{ display: "flex", gap: 22, alignItems: "center" }}>
            <TriangleAlert size={64} color={red ? C.red : C.brand} />
            <div style={{ fontFamily: BN, fontSize: 50, fontWeight: 800, color: red ? C.red : C.brand }}>{s.title}</div>
          </div>
          {s.items.map((it: string, i: number) => (
            <Rise key={i} d={v(p, 0.2 + i * 0.18)} y={20} style={{ display: "flex", gap: 18, alignItems: "flex-start", marginTop: 26 }}>
              <div style={{ width: 16, height: 16, borderRadius: 8, background: red ? C.red : C.brand, marginTop: 20, flex: "none" }} />
              <div style={{ fontFamily: BN, fontSize: 42, color: C.txt, lineHeight: 1.4 }}>{it}</div>
            </Rise>
          ))}
        </Card>
      </Rise>
    </AbsoluteFill>
  );
};

/* ---------- recap + disclaimer + sources ---------- */
const SRecap: React.FC<P> = (p) => {
  const { s } = p;
  return (
    <AbsoluteFill>
      <Head h={s.head} />
      <div style={{ position: "absolute", left: 130, top: 270, width: 940, display: "flex", flexDirection: "column", gap: 18 }}>
        {s.items.map((it: string, i: number) => (
          <Rise key={i} d={v(p, 0.05 + i * 0.13)} y={22}>
            <Card style={{ padding: "20px 28px", boxShadow: "none", display: "flex", gap: 20, alignItems: "center" }}>
              <div style={{ width: 46, height: 46, borderRadius: 23, background: C.gsoft, display: "grid", placeItems: "center", flex: "none" }}><Check size={28} color={C.green} strokeWidth={3} /></div>
              <div style={{ fontFamily: BN, fontSize: 36, fontWeight: 700, color: C.ink, lineHeight: 1.3 }}>{it}</div>
            </Card>
          </Rise>
        ))}
      </div>
      <div style={{ position: "absolute", left: 1120, top: 270, width: 670, display: "flex", flexDirection: "column", gap: 20 }}>
        <Rise d={v(p, 0.55)} y={22}>
          <Card style={{ padding: "26px 32px", background: C.asoft, borderColor: C.amber, boxShadow: "none" }}>
            <div style={{ fontFamily: BN, fontSize: 32, fontWeight: 800, color: "#8A5A00" }}>{s.disclaimerTitle || "জেনে রাখুন"}</div>
            <div style={{ fontFamily: BN, fontSize: 30, color: C.txt, lineHeight: 1.45, marginTop: 8 }}>{s.disclaimer}</div>
          </Card>
        </Rise>
        <Rise d={v(p, 0.72)} y={22}>
          <Card style={{ padding: "24px 32px", boxShadow: "none" }}>
            <div style={{ fontFamily: BN, fontSize: 30, fontWeight: 800, color: C.ink }}>সূত্র ও আরও পড়ুন</div>
            {s.sources.map((x: string, i: number) => <div key={i} style={{ fontFamily: MONO, fontSize: 21, color: C.mute, marginTop: 8, lineHeight: 1.3, wordBreak: "break-all" }}>{x}</div>)}
          </Card>
        </Rise>
      </div>
    </AbsoluteFill>
  );
};

const MAP: Record<string, React.FC<any>> = { title: STitle, points: SPoints, circuit: SCircuit, ohm: SOhm, steps: SSteps, pins: SPins, flow: SFlow, note: SNote, recap: SRecap };
export const SCENE_TYPES = Object.keys(MAP);
// domain scenes for the other courses register themselves here (see HardDomain.tsx)
import { DOMAIN } from "./HardDomain";

/* ---------- frame chrome ---------- */
const Header: React.FC<{ spec: Spec; starts: number[] }> = ({ spec, starts }) => {
  const f = useCurrentFrame(); const k = starts.filter((s) => f >= s).length;
  return (
    <div style={{ position: "absolute", left: 0, right: 0, top: 0, height: 96, display: "flex", alignItems: "center", gap: 22, padding: "0 56px", background: "rgba(255,255,255,.92)", borderBottom: `1px solid ${C.line}` }}>
      <Img src={staticFile("brand/logo.png")} style={{ height: 52 }} />
      <div style={{ width: 1, height: 34, background: C.line }} />
      <div style={{ fontFamily: BN, fontSize: 26, fontWeight: 700, color: C.ink }}>{spec.course}</div>
      <div style={{ fontFamily: BN, fontSize: 24, color: C.mute }}>· {spec.lessonNo}</div>
      <div style={{ marginLeft: "auto", display: "flex", gap: 6, width: 380 }}>
        {starts.map((_, i) => <div key={i} style={{ flex: 1, height: 8, borderRadius: 4, background: i < k - 1 ? `${C.brand}88` : i === k - 1 ? C.brand : C.line }} />)}
      </div>
    </div>
  );
};
const AiTag: React.FC = () => (
  <div style={{ position: "absolute", right: 40, bottom: 120, display: "flex", alignItems: "center", gap: 8, padding: "8px 16px", borderRadius: 30, background: "rgba(255,255,255,.9)", border: `1px solid ${C.line}`, fontFamily: BN, fontSize: 20, color: C.mute }}><Bot size={20} color={C.brand} /> এআই প্রশিক্ষক · এআই কণ্ঠ · সনদ নেই</div>
);
const subChunks = (spec: Spec, starts: number[]) => spec.scenes.flatMap((s, i) => {
  const text = s.sv || s.vo;
  const parts = text.split(/(?<=[।?!,—])\s+/).reduce<string[]>((a: string[], x: string) => { if (a.length && (a[a.length - 1].length < 24 || x.length < 10)) a[a.length - 1] += " " + x; else a.push(x); return a; }, []);
  const total = parts.reduce((n: number, x: string) => n + x.length, 0); let acc = 0; const b = starts[i] + LEAD;
  return parts.map((x: string) => { const from = b + (s.frames * acc) / total; acc += x.length; return { s: x, from, to: b + (s.frames * acc) / total }; });
});

export const HardVideo: React.FC<{ spec: Spec }> = ({ spec }) => {
  const f = useCurrentFrame();
  const lens = spec.scenes.map(sceneLen);
  const starts = lens.reduce<number[]>((a, _, i) => [...a, i ? a[i - 1] + lens[i - 1] : 15], []);
  const chunks = subChunks(spec, starts);
  const cur = chunks.find((x) => f >= x.from && f < x.to + 4);
  const total = hardLen(spec);
  const busy = (fr: number) => spec.scenes.some((s, i) => fr >= starts[i] + LEAD - 6 && fr <= starts[i] + LEAD + s.frames + 4);
  return (
    <AbsoluteFill style={{ background: C.bg }}>
      <AbsoluteFill style={{ backgroundImage: `linear-gradient(${C.line} 1px, transparent 1px), linear-gradient(90deg, ${C.line} 1px, transparent 1px)`, backgroundSize: "64px 64px", opacity: 0.5 }} />
      <AbsoluteFill style={{ background: `radial-gradient(1000px 600px at 85% 0%, ${C.brand}14, transparent 70%), radial-gradient(900px 600px at 0% 100%, ${C.brand2}12, transparent 70%)` }} />
      {spec.scenes.map((s, i) => {
        const S = MAP[s.type] || DOMAIN[s.type]; const len = lens[i];
        return (
          <Sequence key={i} from={starts[i]} durationInFrames={len}>
            <Fade len={len}><S s={s} spec={spec} vo={s.frames} /><Src s={s} /></Fade>
            <Sequence from={LEAD}><Audio src={staticFile(`hardtopics/${spec.id}/vo/${String(i + 1).padStart(2, "0")}.mp3`)} /></Sequence>
            <Sequence from={0}><Audio src={staticFile(`aiu2/${i === 0 ? "swell" : s.type === "recap" ? "chime" : "whoosh"}.mp3`)} volume={0.3} /></Sequence>
          </Sequence>
        );
      })}
      <Header spec={spec} starts={starts} />
      <AiTag />
      {cur && <div style={{ position: "absolute", left: 0, right: 0, bottom: 34, display: "flex", justifyContent: "center", opacity: interpolate(f, [cur.from, cur.from + 5, cur.to, cur.to + 4], [0, 1, 1, 0], clamp) }}><div style={{ maxWidth: 1500, padding: "10px 28px 14px", borderRadius: 14, background: "rgba(1,24,53,.88)", fontFamily: BN, fontSize: 36, fontWeight: 500, color: "#fff", textAlign: "center", lineHeight: 1.35 }}>{cur.s.replace(/[।,]$/, "")}</div></div>}
      <Audio src={staticFile("aiu2/music.mp3")} volume={(fr) => (busy(fr) ? 0.05 : 0.15) * interpolate(fr, [0, 30, total - 60, total], [0, 1, 1, 0], clamp)} />
    </AbsoluteFill>
  );
};
const Fade: React.FC<{ len: number; children: React.ReactNode }> = ({ len, children }) => {
  const f = useCurrentFrame();
  const o = Math.min(interpolate(f, [0, 12], [0, 1], { ...clamp, easing: ease }), interpolate(f, [len - 10, len], [1, 0], clamp));
  return <AbsoluteFill style={{ opacity: o, transform: `translateY(${(1 - o) * 14}px)` }}>{children}</AbsoluteFill>;
};
