// AI University — "Unique courses" hands-on lesson engine (mushroom, bees, land papers, electricity, phone repair, space, small birds).
// Look: warm workshop paper, photo-led, step by step: real/free photos + generated scene photos + drawn animated diagrams
// (bag layers, mycelium growth, gauges, squeeze test) and on-screen Bangla subtitles. Spec: src/unique/specs/<id>.json (timed by scripts/unique_make.py).
// Scene types: hero · photoCard · checklist · step · squeeze · layers · myc · compare · stages · recap · outro
import React from "react";
import { AbsoluteFill, Audio, Img, Sequence, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig, Easing, delayRender, continueRender } from "remotion";
import { Check, X, Target, Thermometer, Clock, Droplets, Sun, Wind, Moon, Sprout, ShieldCheck, TriangleAlert, Package, Scissors, Hand, Eye, Sparkles, Bot, Wheat, FlaskConical, Calendar, Utensils } from "lucide-react";

const C = { bg: "#FBF4E6", paper: "#FFFDF7", ink: "#2B1D14", txt: "#4A372A", mute: "#7A6554", line: "#E9DCC3", brand: "#B8512A", soft: "#F7E3D4", moss: "#3F7D4A", msoft: "#E3F1E4", amber: "#E2A22B", asoft: "#FCEFCB", red: "#C23B2E", rsoft: "#FBE3DF", dark: "#1E1510" };
const BN = "Anek";
if (typeof document !== "undefined") {
  const h = delayRender("font");
  const f = new FontFace("Anek", `url(${staticFile("fonts/AnekBangla.ttf")})`, { weight: "100 900" });
  f.load().then(() => { document.fonts.add(f); continueRender(h); }).catch(() => continueRender(h));
}
export const ICONS: Record<string, React.FC<any>> = { temp: Thermometer, clock: Clock, water: Droplets, sun: Sun, wind: Wind, moon: Moon, sprout: Sprout, shield: ShieldCheck, alert: TriangleAlert, pack: Package, cut: Scissors, hand: Hand, eye: Eye, spark: Sparkles, bot: Bot, wheat: Wheat, flask: FlaskConical, cal: Calendar, food: Utensils, check: Check, target: Target };
const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const ent = (f: number, fps: number, d: number, dur = 24) => spring({ frame: f - d, fps, config: { damping: 200 }, durationInFrames: dur });
const pop = (f: number, fps: number, d: number) => spring({ frame: f - d, fps, config: { damping: 12, mass: 0.6 } });
const rnd = (seed: number) => { let s = seed * 9301 + 49297; return () => { s = (s * 9301 + 49297) % 233280; return s / 233280; }; };
const bnum = (n: number | string) => String(n).replace(/\d/g, (d) => "০১২৩৪৫৬৭৮৯"[+d]);

export type Scene = { type: string; vo: string; frames: number; hold?: number; [k: string]: any };
export type Credit = { file: string; author: string; license: string };
export type Spec = { id: string; course: string; title: string; videoNo: string; scenes: Scene[]; credits?: Record<string, Credit>; folder: string; disclose?: string };
const LEAD = 12, TAIL = 16;
const sceneLen = (s: Scene) => LEAD + s.frames + (s.hold || 0) + TAIL;
export const uniqueLen = (spec: Spec) => spec.scenes.reduce((n, s) => n + sceneLen(s), 0) + 30;
type P = { s: Scene; spec: Spec; vo: number };
const v = (p: P, x: number) => LEAD + p.vo * x;
const pic = (spec: Spec, k: string) => staticFile(`unique/${spec.folder}/${k}.jpg`);

const Rise: React.FC<{ d: number; children: React.ReactNode; style?: React.CSSProperties; y?: number }> = ({ d, children, style, y = 40 }) => {
  const f = useCurrentFrame(); const { fps } = useVideoConfig(); const s = ent(f, fps, d);
  return <div style={{ opacity: s, transform: `translateY(${(1 - s) * y}px)`, ...style }}>{children}</div>;
};
const H: React.FC<{ d: number; size: number; children: React.ReactNode; color?: string }> = ({ d, size, children, color = C.ink }) => {
  const f = useCurrentFrame(); const { fps } = useVideoConfig(); const s = ent(f, fps, d, 28);
  return <div style={{ overflow: "hidden", paddingTop: size * 0.16, paddingBottom: size * 0.22, marginTop: -size * 0.16, marginBottom: -size * 0.22 }}><div style={{ fontFamily: BN, fontSize: size, fontWeight: 800, color, lineHeight: 1.25, transform: `translateY(${(1 - s) * 110}%)` }}>{children}</div></div>;
};
const Card: React.FC<{ children: React.ReactNode; style?: React.CSSProperties }> = ({ children, style }) => (
  <div style={{ background: C.paper, borderRadius: 26, border: `1px solid ${C.line}`, boxShadow: "0 22px 50px rgba(80,50,20,.10)", ...style }}>{children}</div>
);
const Head: React.FC<{ h: [string, string] | string; d?: number; n?: string; top?: number }> = ({ h, d = 4, n, top = 128 }) => {
  const f = useCurrentFrame(); const { fps } = useVideoConfig(); const k = pop(f, fps, d);
  return (
    <div style={{ position: "absolute", left: 120, right: 120, top, display: "flex", alignItems: "center", gap: 26 }}>
      {n && <div style={{ width: 92, height: 92, borderRadius: 46, background: C.brand, color: "#fff", display: "grid", placeItems: "center", fontFamily: BN, fontSize: 56, fontWeight: 800, transform: `scale(${k})`, flex: "none", boxShadow: "0 12px 30px rgba(184,81,42,.35)" }}>{n}</div>}
      <div style={{ flex: 1 }}><H d={d + 4} size={60}>{Array.isArray(h) ? <>{h[0]}<span style={{ color: C.brand }}>{h[1]}</span></> : h}</H></div>
    </div>
  );
};
const Photo: React.FC<{ spec: Spec; k: string; style?: React.CSSProperties; from?: number; to?: number; pos?: string; credit?: boolean }> = ({ spec, k, style, from = 1.04, to = 1.16, pos = "center", credit = true }) => {
  const f = useCurrentFrame(); const { durationInFrames } = useVideoConfig();
  const z = interpolate(f, [0, durationInFrames], [from, to], clamp);
  const cr = k.startsWith("photos/") ? spec.credits?.[k.slice(7)] : undefined;
  return (
    <div style={{ overflow: "hidden", borderRadius: 26, background: C.line, position: "relative", ...style }}>
      <Img src={pic(spec, k)} style={{ width: "100%", height: "100%", objectFit: "cover", objectPosition: pos, transform: `scale(${z})` }} />
      {credit && k.startsWith("ai/") && <div style={{ position: "absolute", right: 12, bottom: 10, padding: "3px 12px", borderRadius: 10, background: "rgba(0,0,0,.5)", color: "#fff", fontFamily: BN, fontSize: 18 }}>এআই-তৈরি দৃশ্যায়ন</div>}
      {credit && cr && <div style={{ position: "absolute", right: 12, bottom: 10, padding: "3px 12px", borderRadius: 10, background: "rgba(0,0,0,.55)", color: "#fff", fontFamily: BN, fontSize: 18 }}>ছবি: {cr.author} · {cr.license}</div>}
    </div>
  );
};
const Tip: React.FC<{ d: number; icon?: string; t: string; kind?: "ok" | "warn" | "info"; style?: React.CSSProperties }> = ({ d, icon, t, kind = "info", style }) => {
  const I = (icon && ICONS[icon]) || (kind === "warn" ? TriangleAlert : Sparkles);
  const col = kind === "warn" ? C.red : kind === "ok" ? C.moss : C.brand; const bg = kind === "warn" ? C.rsoft : kind === "ok" ? C.msoft : C.soft;
  return <Rise d={d} style={style}><div style={{ display: "flex", gap: 18, alignItems: "center", padding: "18px 28px", borderRadius: 22, background: bg, border: `2px solid ${col}33` }}><I size={40} color={col} style={{ flex: "none" }} /><span style={{ fontFamily: BN, fontSize: 31, fontWeight: 600, color: C.ink, lineHeight: 1.35 }}>{t}</span></div></Rise>;
};

/* ---------- gauges ---------- */
const Thermo: React.FC<{ d: number; g: any }> = ({ d, g }) => {
  const f = useCurrentFrame(); const { fps } = useVideoConfig(); const k = ent(f, fps, d, 40);
  const min = g.min ?? 0, max = g.max ?? 100, H_ = 230; const y = (x: number) => H_ - ((x - min) / (max - min)) * H_;
  const cur = min + (g.v - min) * k;
  return (
    <div style={{ display: "flex", alignItems: "center", gap: 24 }}>
      <svg width={130} height={H_ + 70} viewBox={`-20 -10 130 ${H_ + 70}`}>
        <rect x={20} y={0} width={30} height={H_} rx={15} fill="#fff" stroke={C.line} strokeWidth={3} />
        {g.lo != null && <rect x={14} y={y(g.hi)} width={42} height={y(g.lo) - y(g.hi)} fill={C.moss} opacity={0.3} rx={6} />}
        <rect x={26} y={y(cur)} width={18} height={H_ - y(cur) + 20} rx={9} fill={C.red} />
        <circle cx={35} cy={H_ + 22} r={30} fill={C.red} />
        {[0, 0.5, 1].map((t, i) => <text key={i} x={62} y={H_ - t * H_ + 8} fontFamily={BN} fontSize={22} fill={C.mute}>{bnum(Math.round(min + (max - min) * t))}</text>)}
      </svg>
      <div><div style={{ fontFamily: BN, fontSize: 78, fontWeight: 800, color: C.ink, lineHeight: 1 }}>{g.text ?? bnum(Math.round(cur))}<span style={{ fontSize: 38 }}>{g.unit}</span></div>
        <div style={{ fontFamily: BN, fontSize: 28, color: C.mute, marginTop: 8 }}>{g.label}</div></div>
    </div>
  );
};
const Dial: React.FC<{ d: number; g: any }> = ({ d, g }) => {
  const f = useCurrentFrame(); const { fps } = useVideoConfig(); const k = ent(f, fps, d, 40);
  const R = 110, cx = 135, cy = 140; const mn = g.min ?? 0, mx = g.max ?? 100; const ang = (x: number) => Math.PI * (1 - (x - mn) / (mx - mn));
  const pt = (x: number, r = R) => [cx + r * Math.cos(ang(x)), cy - r * Math.sin(ang(x))];
  const arc = (a: number, b: number) => { const [x1, y1] = pt(a), [x2, y2] = pt(b); return `M${x1} ${y1} A${R} ${R} 0 0 1 ${x2} ${y2}`; };
  const cur = mn + (g.v - mn) * k; const [nx, ny] = pt(cur, R - 20);
  return (
    <div style={{ display: "flex", alignItems: "center", gap: 20 }}>
      <svg width={270} height={170}>
        <path d={arc(mn, mx)} stroke={C.line} strokeWidth={26} fill="none" strokeLinecap="round" />
        <path d={arc(g.lo, g.hi)} stroke={C.moss} strokeWidth={26} fill="none" />
        <line x1={cx} y1={cy} x2={nx} y2={ny} stroke={C.ink} strokeWidth={6} strokeLinecap="round" /><circle cx={cx} cy={cy} r={11} fill={C.ink} />
      </svg>
      <div><div style={{ fontFamily: BN, fontSize: 66, fontWeight: 800, color: C.ink, lineHeight: 1 }}>{g.text ?? bnum(Math.round(cur))}<span style={{ fontSize: 34 }}>{g.unit}</span></div>
        <div style={{ fontFamily: BN, fontSize: 27, color: C.mute, marginTop: 8 }}>{g.label}</div></div>
    </div>
  );
};
const Timer: React.FC<{ d: number; g: any }> = ({ d, g }) => {
  const f = useCurrentFrame(); const { fps } = useVideoConfig(); const k = ent(f, fps, d, 60); const R = 58, L = 2 * Math.PI * R;
  return (
    <div style={{ display: "flex", alignItems: "center", gap: 24 }}>
      <svg width={140} height={140}><circle cx={70} cy={70} r={R} stroke={C.line} strokeWidth={15} fill="none" /><circle cx={70} cy={70} r={R} stroke={C.brand} strokeWidth={15} fill="none" strokeDasharray={L} strokeDashoffset={L * (1 - k)} strokeLinecap="round" transform="rotate(-90 70 70)" /><Clock x={46} y={46} size={48} color={C.brand} /></svg>
      <div><div style={{ fontFamily: BN, fontSize: 66, fontWeight: 800, color: C.ink, lineHeight: 1 }}>{g.text}</div><div style={{ fontFamily: BN, fontSize: 27, color: C.mute, marginTop: 8 }}>{g.label}</div></div>
    </div>
  );
};
const Gauge: React.FC<{ d: number; g: any }> = ({ d, g }) => g.k === "thermo" ? <Thermo d={d} g={g} /> : g.k === "dial" ? <Dial d={d} g={g} /> : <Timer d={d} g={g} />;

/* ---------- scenes ---------- */
const SHero: React.FC<P> = (p) => {
  const { s, spec } = p;
  return (
    <AbsoluteFill>
      <Photo spec={spec} k={s.img} credit style={{ position: "absolute", inset: 0, borderRadius: 0 }} from={1.02} to={1.12} pos={s.pos} />
      <AbsoluteFill style={{ background: "linear-gradient(180deg, rgba(20,12,6,.35) 0%, rgba(20,12,6,0) 30%, rgba(20,12,6,.9) 100%)" }} />
      <div style={{ position: "absolute", left: 120, bottom: 190, right: 200 }}>
        <Rise d={6}><span style={{ display: "inline-block", padding: "10px 26px", borderRadius: 40, background: C.brand, color: "#fff", fontFamily: BN, fontSize: 32, fontWeight: 700 }}>{spec.course} · {spec.videoNo}</span></Rise>
        <div style={{ marginTop: 26 }}><H d={12} size={104} color="#fff">{Array.isArray(s.head) ? <>{s.head[0]}<span style={{ color: "#FFC58A" }}>{s.head[1]}</span></> : s.head}</H></div>
        <Rise d={30} style={{ marginTop: 22 }}><span style={{ fontFamily: BN, fontSize: 42, color: "#FFE9D2", fontWeight: 500 }}>{s.sub}</span></Rise>
      </div>
    </AbsoluteFill>
  );
};
const SPhotoCard: React.FC<P> = (p) => {
  const { s, spec } = p; const n = s.items.length;
  return (
    <AbsoluteFill>
      <Head h={s.head} />
      <Rise d={6} style={{ position: "absolute", left: 120, top: 270, width: 900, height: 590 }}><Photo spec={spec} k={s.img} pos={s.pos} style={{ width: 900, height: 590, border: "8px solid #fff", boxShadow: "0 26px 60px rgba(80,50,20,.2)" }} /></Rise>
      <div style={{ position: "absolute", left: 1070, right: 110, top: 280, display: "flex", flexDirection: "column", gap: 22 }}>
        {s.items.map((it: any, i: number) => { const I = ICONS[it.icon] || Check; return (
          <Rise key={i} d={v(p, 0.1 + (i / n) * 0.7)} y={24}><Card style={{ padding: "22px 26px", display: "flex", gap: 20, alignItems: "center", boxShadow: "none" }}>
            <div style={{ width: 70, height: 70, borderRadius: 20, background: it.warn ? C.rsoft : C.soft, display: "grid", placeItems: "center", flex: "none" }}><I size={38} color={it.warn ? C.red : C.brand} /></div>
            <div style={{ fontFamily: BN, fontSize: 34, color: C.ink, fontWeight: 700, lineHeight: 1.3 }}>{it.t}{it.s && <div style={{ fontWeight: 400, fontSize: 27, color: C.mute, marginTop: 4 }}>{it.s}</div>}</div></Card></Rise>); })}
      </div>
    </AbsoluteFill>
  );
};
const SChecklist: React.FC<P> = (p) => {
  const { s, spec } = p; const n = s.items.length;
  return (
    <AbsoluteFill>
      <Head h={s.head} />
      <Rise d={6} style={{ position: "absolute", left: 120, top: 270, width: 880, height: 580 }}><Photo spec={spec} k={s.img} style={{ width: 880, height: 580, border: "8px solid #fff", boxShadow: "0 26px 60px rgba(80,50,20,.2)" }} /></Rise>
      <div style={{ position: "absolute", left: 1050, right: 110, top: 270, display: "grid", gridTemplateColumns: "1fr", gap: 14 }}>
        {s.items.map((it: string, i: number) => (
          <Rise key={i} d={v(p, 0.08 + (i / n) * 0.8)} y={18}><div style={{ display: "flex", gap: 18, alignItems: "center", padding: "14px 22px", borderRadius: 18, background: C.paper, border: `1px solid ${C.line}` }}>
            <div style={{ width: 46, height: 46, borderRadius: 14, border: `3px solid ${C.moss}`, display: "grid", placeItems: "center", flex: "none" }}><Check size={30} color={C.moss} strokeWidth={4} /></div>
            <span style={{ fontFamily: BN, fontSize: 33, fontWeight: 700, color: C.ink }}>{it}</span></div></Rise>))}
      </div>
    </AbsoluteFill>
  );
};
const SStep: React.FC<P> = (p) => {
  const { s, spec } = p; const gs: any[] = s.gauges || [];
  return (
    <AbsoluteFill>
      <Head h={s.head} n={s.n} />
      <Rise d={8} style={{ position: "absolute", left: 120, top: 270, width: 1000, height: s.tip ? 540 : 600 }}><Photo spec={spec} k={s.img} pos={s.pos} style={{ width: 1000, height: s.tip ? 540 : 600, border: "8px solid #fff", boxShadow: "0 26px 60px rgba(80,50,20,.2)" }} />
        {s.cap && <div style={{ position: "absolute", left: 24, top: 24, padding: "8px 22px", borderRadius: 14, background: "rgba(30,21,16,.8)", color: "#fff", fontFamily: BN, fontSize: 30, fontWeight: 700 }}>{s.cap}</div>}</Rise>
      <div style={{ position: "absolute", left: 1170, right: 110, top: 270, display: "flex", flexDirection: "column", gap: 18 }}>
        {gs.map((g, i) => <Rise key={i} d={v(p, 0.12 + i * 0.22)}><Card style={{ padding: "20px 28px" }}><Gauge d={v(p, 0.12 + i * 0.22) + 6} g={g} /></Card></Rise>)}
      </div>
      {s.tip && <Tip d={v(p, 0.55)} icon={s.tipIcon} kind={s.tipKind} t={s.tip} style={{ position: "absolute", left: 120, right: 110, top: 830 }} />}
    </AbsoluteFill>
  );
};
const Fist: React.FC<{ kind: "wet" | "ok" | "dry"; d: number; label: string; sub: string; good?: boolean }> = ({ kind, d, label, sub, good }) => {
  const f = useCurrentFrame(); const { fps } = useVideoConfig(); const k = ent(f, fps, d, 22); const t = f - d;
  const drops = kind === "wet" ? 7 : kind === "ok" ? 2 : 0;
  return (
    <div style={{ opacity: k, transform: `translateY(${(1 - k) * 30}px)`, width: 520 }}>
      <Card style={{ padding: "24px 20px", textAlign: "center", border: good ? `4px solid ${C.moss}` : `1px solid ${C.line}`, background: good ? "#F5FBF5" : C.paper }}>
        <svg width={300} height={290} viewBox="0 0 300 300">
          {Array.from({ length: kind === "dry" ? 26 : 18 }, (_, i) => { const r = rnd(i + (kind === "wet" ? 3 : kind === "ok" ? 9 : 17)); const x = 70 + r() * 160, y = 50 + r() * 120, a = r() * 3.1; return <line key={i} x1={x} y1={y} x2={x + Math.cos(a) * 46} y2={y + Math.sin(a) * 26} stroke={kind === "dry" ? "#D9B36A" : "#B58A3C"} strokeWidth={kind === "dry" ? 5 : 7} strokeLinecap="round" />; })}
          <path d="M60 120 Q60 50 150 46 Q240 50 240 120 Q244 190 190 200 L110 200 Q56 190 60 120Z" fill="#E8B896" opacity={0.92} stroke="#B97E58" strokeWidth={4} />
          {[0, 1, 2, 3].map((i) => <path key={i} d={`M${100 + i * 34} 62 Q${104 + i * 34} 100 ${98 + i * 34} 130`} stroke="#B97E58" strokeWidth={4} fill="none" />)}
          {Array.from({ length: drops }, (_, i) => { const ph = ((t + i * 9) % 50) / 50; const x = kind === "wet" ? 100 + i * 20 : 120 + i * 60; return <path key={i} d={`M${x} ${205 + ph * 70} q-8 14 0 20 q8 -6 0 -20z`} fill="#4FA3D9" opacity={1 - ph * 0.6} />; })}
        </svg>
        <div style={{ fontFamily: BN, fontSize: 40, fontWeight: 800, color: good ? C.moss : C.ink }}>{label}</div>
        <div style={{ fontFamily: BN, fontSize: 28, color: C.mute, marginTop: 6 }}>{sub}</div>
        <div style={{ marginTop: 10 }}>{good ? <Check size={50} color={C.moss} strokeWidth={4} /> : <X size={50} color={C.red} strokeWidth={4} />}</div>
      </Card>
    </div>
  );
};
const SSqueeze: React.FC<P> = (p) => {
  const { s } = p;
  return (
    <AbsoluteFill>
      <Head h={s.head} n={s.n} />
      <div style={{ position: "absolute", left: 120, right: 120, top: 262, display: "flex", justifyContent: "space-between" }}>
        <Fist kind="wet" d={v(p, 0.12)} label="বেশি ভেজা" sub="ধারায় পানি পড়ে" />
        <Fist kind="ok" d={v(p, 0.35)} label="ঠিক আছে" sub="দু-এক ফোঁটা পানি" good />
        <Fist kind="dry" d={v(p, 0.6)} label="বেশি শুকনো" sub="চাপলে ভেঙে যায়" />
      </div>
      {s.tip && <Tip d={v(p, 0.8)} kind="ok" t={s.tip} style={{ position: "absolute", left: 120, right: 120, top: 850 }} />}
    </AbsoluteFill>
  );
};
const SLayers: React.FC<P> = (p) => {
  const { s } = p; const f = useCurrentFrame(); const { fps } = useVideoConfig();
  const L: any[] = s.layers; const bagX = 190, bagY = 262, bw = 440, bh = 560, lh = bh / L.length;
  const start = (i: number) => v(p, 0.1 + (i / L.length) * 0.65);
  const tied = ent(f, fps, v(p, 0.82), 20);
  return (
    <AbsoluteFill>
      <Head h={s.head} n={s.n} />
      <svg width={1920} height={1080} style={{ position: "absolute", inset: 0 }}>
        <defs><clipPath id="bagc"><rect x={bagX} y={bagY} width={bw} height={bh} rx={36} /></clipPath></defs>
        <rect x={bagX} y={bagY} width={bw} height={bh} rx={36} fill="#fff" stroke="#B9CBD3" strokeWidth={6} />
        <g clipPath="url(#bagc)">
          {L.map((l, i) => { const k = ent(f, fps, start(i), 22); const y = bagY + bh - (i + 1) * lh; const spawn = l.kind === "spawn"; const r = rnd(i + 5);
            return <g key={i} opacity={k} transform={`translate(0 ${(1 - k) * -50})`}>
              <rect x={bagX} y={y} width={bw} height={lh} fill={spawn ? "#F4F1EA" : "#E7C26E"} />
              {Array.from({ length: spawn ? 30 : 22 }, (_, j) => { const x = bagX + 14 + r() * (bw - 28), yy = y + 6 + r() * (lh - 12); return spawn ? <circle key={j} cx={x} cy={yy} r={7} fill="#fff" stroke="#D9D2C0" strokeWidth={2} /> : <line key={j} x1={x} y1={yy} x2={x + 30 + r() * 30} y2={yy + (r() - 0.5) * 16} stroke="#B98B2E" strokeWidth={5} strokeLinecap="round" />; })}
            </g>; })}
        </g>
        <rect x={bagX} y={bagY} width={bw} height={bh} rx={36} fill="none" stroke="#9FB6C0" strokeWidth={6} />
        <g opacity={tied} transform={`translate(${bagX + bw / 2} ${bagY - 4})`}><path d="M-40 0 Q0 -40 40 0" fill="none" stroke={C.red} strokeWidth={12} strokeLinecap="round" /><circle r={14} cy={-14} fill={C.red} /></g>
      </svg>
      <div style={{ position: "absolute", left: 720, right: 110, top: 262, display: "flex", flexDirection: "column-reverse", gap: 12, height: 560, justifyContent: "flex-start" }}>
        {L.map((l, i) => <Rise key={i} d={start(i)} y={16}><div style={{ display: "flex", alignItems: "center", gap: 20, padding: "10px 26px", borderRadius: 18, background: l.kind === "spawn" ? "#fff" : C.asoft, border: `2px solid ${l.kind === "spawn" ? C.line : "#E2C27A"}` }}>
          <div style={{ width: 40, height: 40, borderRadius: 20, background: l.kind === "spawn" ? "#fff" : "#E7C26E", border: `3px solid ${l.kind === "spawn" ? "#CFC7B2" : "#B98B2E"}`, flex: "none" }} />
          <span style={{ fontFamily: BN, fontSize: 32, fontWeight: 700, color: C.ink }}>{l.t}</span></div></Rise>)}
      </div>
      {s.tip && <Tip d={v(p, 0.84)} t={s.tip} style={{ position: "absolute", left: 120, right: 110, top: 868 }} />}
    </AbsoluteFill>
  );
};
const SMyc: React.FC<P> = (p) => {
  const { s } = p; const f = useCurrentFrame();
  const prog = interpolate(f, [LEAD + p.vo * 0.25, LEAD + p.vo * 0.85], [0, 1], { ...clamp, easing: Easing.inOut(Easing.cubic) });
  const bagX = 160, bagY = 262, bw = 520, bh = 640;
  const segs = React.useMemo(() => { const out: any[] = []; const r = rnd(7);
    for (let i = 0; i < 46; i++) { const x0 = bagX + 20 + r() * (bw - 40), y0 = bagY + 20 + r() * (bh - 40); let x = x0, y = y0, a = r() * 6.28; const pts = [[x, y]];
      for (let k = 0; k < 9; k++) { a += (r() - 0.5) * 1.1; x += Math.cos(a) * 34; y += Math.sin(a) * 34; pts.push([x, y]); }
      out.push({ pts, t0: r() * 0.55, w: 2 + r() * 3 }); } return out; }, []);
  const day = Math.round(prog * (s.days || 18));
  return (
    <AbsoluteFill>
      <Head h={s.head} n={s.n} />
      <svg width={1920} height={1080} style={{ position: "absolute", inset: 0 }}>
        <defs><clipPath id="bag2"><rect x={bagX} y={bagY} width={bw} height={bh} rx={40} /></clipPath></defs>
        <rect x={bagX} y={bagY} width={bw} height={bh} rx={40} fill="#D8B66C" />
        <g clipPath="url(#bag2)">
          {Array.from({ length: 70 }, (_, i) => { const r = rnd(i + 40); const x = bagX + r() * bw, y = bagY + r() * bh; return <line key={i} x1={x} y1={y} x2={x + 36} y2={y + (r() - 0.5) * 20} stroke="#B98B2E" strokeWidth={5} strokeLinecap="round" opacity={0.7} />; })}
          {segs.map((sg, i) => { const k = interpolate(prog, [sg.t0, Math.min(1, sg.t0 + 0.45)], [0, 1], clamp); const d = "M" + sg.pts.map((q: number[]) => q.join(" ")).join(" L"); return <g key={i}><path d={d} stroke="#fff" strokeWidth={sg.w * 3.2} fill="none" strokeLinecap="round" opacity={0.28 * k} pathLength={1} strokeDasharray="1" strokeDashoffset={1 - k} /><path d={d} stroke="#fff" strokeWidth={sg.w} fill="none" strokeLinecap="round" pathLength={1} strokeDasharray="1" strokeDashoffset={1 - k} /></g>; })}
          <rect x={bagX} y={bagY} width={bw} height={bh} fill="#fff" opacity={Math.max(0, prog - 0.6) * 1.1} />
        </g>
        <rect x={bagX} y={bagY} width={bw} height={bh} rx={40} fill="none" stroke="#9FB6C0" strokeWidth={6} />
      </svg>
      <div style={{ position: "absolute", left: 760, top: 262, right: 110, display: "flex", flexDirection: "column", gap: 18 }}>
        <Card style={{ padding: "20px 34px", display: "flex", alignItems: "center", gap: 28 }}>
          <Calendar size={64} color={C.brand} /><div><div style={{ fontFamily: BN, fontSize: 96, fontWeight: 800, color: C.ink, lineHeight: 1.1 }}>দিন {bnum(day)}</div><div style={{ fontFamily: BN, fontSize: 30, color: C.mute }}>{s.dayNote}</div></div>
        </Card>
        {(s.gauges || []).map((g: any, i: number) => <Rise key={i} d={v(p, 0.1 + i * 0.1)}><Card style={{ padding: "16px 30px" }}><Gauge d={v(p, 0.1) + 6} g={g} /></Card></Rise>)}
        {s.tip && <Tip d={v(p, 0.5)} kind={s.tipKind} t={s.tip} />}
      </div>
    </AbsoluteFill>
  );
};
const SCompare: React.FC<P> = (p) => {
  const { s, spec } = p;
  return (
    <AbsoluteFill>
      <Head h={s.head} />
      {[s.left, s.right].map((x: any, i: number) => (
        <Rise key={i} d={v(p, 0.1 + i * 0.3)} style={{ position: "absolute", left: 120 + i * 850, top: 270, width: 820 }}>
          <div style={{ position: "relative" }}><Photo spec={spec} k={x.img} pos={x.pos} style={{ width: 820, height: 450, border: `8px solid ${x.ok ? C.moss : C.red}` }} />
            <div style={{ position: "absolute", right: -18, top: -22, width: 76, height: 76, borderRadius: 38, background: x.ok ? C.moss : C.red, display: "grid", placeItems: "center", boxShadow: "0 10px 24px rgba(0,0,0,.25)" }}>{x.ok ? <Check size={48} color="#fff" strokeWidth={4} /> : <X size={48} color="#fff" strokeWidth={4} />}</div></div>
          <div style={{ fontFamily: BN, fontSize: 42, fontWeight: 800, color: x.ok ? C.moss : C.red, marginTop: 18 }}>{x.t}</div>
          <div style={{ fontFamily: BN, fontSize: 30, color: C.txt, marginTop: 4, lineHeight: 1.4 }}>{x.s}</div>
        </Rise>))}
      {s.tip && <Tip d={v(p, 0.75)} kind="warn" t={s.tip} style={{ position: "absolute", left: 120, right: 110, top: 880 }} />}
    </AbsoluteFill>
  );
};
const SStages: React.FC<P> = (p) => {
  const { s, spec } = p; const n = s.items.length; const w = (1680 - (n - 1) * 50) / n;
  return (
    <AbsoluteFill>
      <Head h={s.head} n={s.n} />
      <div style={{ position: "absolute", left: 120, top: 270, display: "flex", gap: 50 }}>
        {s.items.map((it: any, i: number) => (
          <Rise key={i} d={v(p, 0.1 + (i / n) * 0.7)} style={{ width: w }}>
            <Photo spec={spec} k={it.img} pos={it.pos} style={{ width: w, height: 380, border: "8px solid #fff", boxShadow: "0 22px 50px rgba(80,50,20,.18)" }} />
            <div style={{ display: "inline-block", marginTop: 18, padding: "6px 22px", borderRadius: 30, background: C.brand, color: "#fff", fontFamily: BN, fontSize: 30, fontWeight: 700 }}>{it.when}</div>
            <div style={{ fontFamily: BN, fontSize: 38, fontWeight: 800, color: C.ink, marginTop: 10 }}>{it.t}</div>
            <div style={{ fontFamily: BN, fontSize: 28, color: C.txt, marginTop: 4, lineHeight: 1.4 }}>{it.s}</div>
          </Rise>))}
      </div>
      {s.tip && <Tip d={v(p, 0.8)} kind={s.tipKind} t={s.tip} style={{ position: "absolute", left: 120, right: 110, top: 890 }} />}
    </AbsoluteFill>
  );
};
const SFlow: React.FC<P> = (p) => {
  const { s } = p; const n = s.items.length; const w = (1680 - (n - 1) * 70) / n;
  return (
    <AbsoluteFill>
      <Head h={s.head} n={s.n} />
      <div style={{ position: "absolute", left: 120, top: 300, display: "flex", gap: 70, alignItems: "stretch" }}>
        {s.items.map((it: any, i: number) => { const I = ICONS[it.icon] || Check; return (
          <Rise key={i} d={v(p, 0.08 + (i / n) * 0.75)} style={{ width: w, position: "relative" }}>
            <Card style={{ padding: "30px 24px", textAlign: "center", height: 430 }}>
              <div style={{ width: 96, height: 96, borderRadius: 28, background: C.soft, display: "grid", placeItems: "center", margin: "0 auto" }}><I size={52} color={C.brand} /></div>
              <div style={{ fontFamily: BN, fontSize: 24, fontWeight: 700, color: C.brand, marginTop: 14 }}>ধাপ {bnum(i + 1)}</div>
              <div style={{ fontFamily: BN, fontSize: n > 4 ? 32 : 38, fontWeight: 800, color: C.ink, marginTop: 6, lineHeight: 1.25 }}>{it.t}</div>
              {it.s && <div style={{ fontFamily: BN, fontSize: n > 4 ? 25 : 29, color: C.txt, marginTop: 10, lineHeight: 1.4 }}>{it.s}</div>}
            </Card>
            {i < n - 1 && <div style={{ position: "absolute", right: -58, top: 190, fontSize: 56, color: C.brand, fontFamily: BN, fontWeight: 800 }}>›</div>}
          </Rise>); })}
      </div>
      {s.tip && <Tip d={v(p, 0.8)} kind={s.tipKind} icon={s.tipIcon} t={s.tip} style={{ position: "absolute", left: 120, right: 110, top: 800 }} />}
    </AbsoluteFill>
  );
};
const SCalc: React.FC<P> = (p) => {
  const { s, spec } = p; const rows: any[] = s.rows; const n = rows.length;
  return (
    <AbsoluteFill>
      <Head h={s.head} n={s.n} />
      {s.img && <Rise d={6} style={{ position: "absolute", left: 120, top: 280, width: 640, height: 520 }}><Photo spec={spec} k={s.img} pos={s.pos} style={{ width: 640, height: 520, border: "8px solid #fff", boxShadow: "0 26px 60px rgba(80,50,20,.2)" }} /></Rise>}
      <div style={{ position: "absolute", left: s.img ? 800 : 300, right: s.img ? 110 : 300, top: 280, display: "flex", flexDirection: "column", gap: 14 }}>
        {rows.map((r, i) => (
          <Rise key={i} d={v(p, 0.08 + (i / (n + 1)) * 0.7)} y={18}><div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", padding: "16px 28px", borderRadius: 18, background: r.hl ? C.asoft : C.paper, border: `2px solid ${r.hl ? "#E2C27A" : C.line}` }}>
            <span style={{ fontFamily: BN, fontSize: 32, color: C.txt, fontWeight: 600 }}>{r.l}</span><span style={{ fontFamily: BN, fontSize: 38, color: C.ink, fontWeight: 800 }}>{r.v}</span></div></Rise>))}
        {s.result && <Rise d={v(p, 0.82)}><div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", padding: "20px 30px", borderRadius: 20, background: C.brand }}>
          <span style={{ fontFamily: BN, fontSize: 36, color: "#fff", fontWeight: 700 }}>{s.result.l}</span><span style={{ fontFamily: BN, fontSize: 50, color: "#fff", fontWeight: 800 }}>{s.result.v}</span></div></Rise>}
      </div>
      {s.tip && <Tip d={v(p, 0.88)} kind={s.tipKind} icon={s.tipIcon} t={s.tip} style={{ position: "absolute", left: 120, right: 110, top: 880 }} />}
    </AbsoluteFill>
  );
};
/* ---------- mark: a drawn SAMPLE document, camera zooms into numbered fields ---------- */
const SHEETW = 760, SHEETH = 900;
const FIELDS: Record<string, { x: number; y: number; w: number; h: number; l: string; v: string }> = {
  jela: { x: 40, y: 110, w: 330, h: 62, l: "জেলা", v: "নমুনা জেলা" },
  upozela: { x: 390, y: 110, w: 330, h: 62, l: "উপজেলা", v: "নমুনা উপজেলা" },
  mouza: { x: 40, y: 186, w: 330, h: 62, l: "মৌজা", v: "নমুনাপুর" },
  jl: { x: 390, y: 186, w: 330, h: 62, l: "জে.এল. নং", v: "১২৩" },
  khatian: { x: 40, y: 262, w: 330, h: 62, l: "খতিয়ান নং", v: "৪৫৬" },
  dhara: { x: 390, y: 262, w: 330, h: 62, l: "জরিপ (ধারা)", v: "আর.এস. (RS)" },
  owner: { x: 40, y: 344, w: 680, h: 96, l: "মালিকের নাম ও পিতা/স্বামী", v: "নমুনা মালিক — পিতা: নমুনা পিতা" },
  dag: { x: 40, y: 506, w: 150, h: 60, l: "", v: "৭৮৯" },
  class: { x: 190, y: 506, w: 220, h: 60, l: "", v: "ধানী" },
  area: { x: 410, y: 506, w: 170, h: 60, l: "", v: "৫০" },
  share: { x: 580, y: 506, w: 140, h: 60, l: "", v: "পূর্ণ" },
  remark: { x: 40, y: 700, w: 680, h: 110, l: "মন্তব্য / নামজারির নোট", v: "নামজারি মামলা নং ০১/২০২৫ (নমুনা)" },
};
const Sheet: React.FC<{ active: string | null }> = ({ active }) => (
  <div style={{ position: "absolute", left: 0, top: 0, width: SHEETW, height: SHEETH, background: "#FFFBEF", border: "3px solid #CBB98F", boxShadow: "0 20px 50px rgba(80,50,20,.25)", fontFamily: BN }}>
    <div style={{ position: "absolute", left: 0, right: 0, top: 22, textAlign: "center", fontSize: 40, fontWeight: 800, color: "#3B2A1A" }}>খতিয়ান — নমুনা (কাল্পনিক)</div>
    <div style={{ position: "absolute", left: 40, right: 40, top: 78, height: 3, background: "#CBB98F" }} />
    {Object.entries(FIELDS).filter(([k]) => !["dag", "class", "area", "share"].includes(k)).map(([k, f]) => (
      <div key={k} style={{ position: "absolute", left: f.x, top: f.y, width: f.w, height: f.h, border: "2px solid #D9C9A3", borderRadius: 8, padding: "6px 12px", background: "#FFFEF8" }}>
        <div style={{ fontSize: 18, color: "#8B7550", lineHeight: 1.1 }}>{f.l}</div><div style={{ fontSize: k === "owner" || k === "remark" ? 28 : 30, fontWeight: 700, color: "#2B1D14", lineHeight: 1.25 }}>{f.v}</div>
      </div>))}
    <div style={{ position: "absolute", left: 40, top: 454, width: 680, height: 44, display: "flex", background: "#EADFC2", border: "2px solid #D9C9A3", borderRadius: 8, fontSize: 22, fontWeight: 700, color: "#4A372A" }}>
      {[["দাগ নং", 150], ["জমির শ্রেণি", 220], ["পরিমাণ (শতাংশ)", 170], ["অংশ", 140]].map(([t, w]: any) => <div key={t} style={{ width: w, padding: "6px 12px" }}>{t}</div>)}
    </div>
    {[506, 580].map((y, ri) => <div key={y} style={{ position: "absolute", left: 40, top: y, width: 680, height: 60, display: "flex", border: "2px solid #D9C9A3", borderRadius: 8, background: "#FFFEF8", fontSize: 30, fontWeight: 700, color: "#2B1D14" }}>
      {(ri === 0 ? ["৭৮৯", "ধানী", "৫০", "পূর্ণ"] : ["৭৯০", "ভিটা", "১২", "পূর্ণ"]).map((t, i) => <div key={i} style={{ width: [150, 220, 170, 140][i], padding: "10px 12px" }}>{t}</div>)}
    </div>)}
    <div style={{ position: "absolute", right: 40, bottom: 28, fontSize: 20, color: "#9A8760" }}>সব নাম ও নম্বর কাল্পনিক — শেখার জন্য</div>
    {active && FIELDS[active] && <div style={{ position: "absolute", left: FIELDS[active].x - 8, top: FIELDS[active].y - 8, width: FIELDS[active].w + 16, height: FIELDS[active].h + 16, border: `6px solid ${C.brand}`, borderRadius: 16, boxShadow: `0 0 0 9999px rgba(40,25,10,.18)`, pointerEvents: "none" }} />}
  </div>
);
const SMark: React.FC<P> = (p) => {
  const { s } = p; const f = useCurrentFrame(); const { fps, durationInFrames } = useVideoConfig();
  const marks: any[] = s.marks; const sents = String(s.vo).split("।").map((x) => x.trim()).filter(Boolean);
  const tot = sents.join("").length || 1; let acc = 0; const starts = sents.map((t) => { const a = acc / tot; acc += t.length; return a; });
  const lead = s.lead ?? 1; const speech = p.vo || 1;
  const startF = marks.map((_, i) => LEAD + speech * (starts[Math.min(s.at ? s.at[i] : i + lead, starts.length - 1)] ?? 0.1) - 4);
  let idx = -1; startF.forEach((sf, i) => { if (f >= sf) idx = i; });
  const VW = 800, VH = 690, B = 0.75, Z = s.zoom ?? 1.55;
  const target = (i: number) => { if (i < 0) return { z: B, tx: (VW - SHEETW * B) / 2, ty: (VH - SHEETH * B) / 2 }; const fd = FIELDS[marks[i].f]; const cx = fd.x + fd.w / 2, cy = fd.y + fd.h / 2; return { z: Z, tx: Math.min(0, Math.max(VW - SHEETW * Z, VW / 2 - cx * Z)), ty: Math.min(0, Math.max(VH - SHEETH * Z, VH * 0.45 - cy * Z)) }; };
  const a = target(idx - 1), b = target(idx); const k = idx < 0 ? 1 : interpolate(f, [startF[idx], startF[idx] + 22], [0, 1], { ...clamp, easing: Easing.inOut(Easing.cubic) });
  const z = a.z + (b.z - a.z) * k, tx = a.tx + (b.tx - a.tx) * k, ty = a.ty + (b.ty - a.ty) * k;
  const pulse = 1 + 0.02 * Math.sin(f / 5);
  return (
    <AbsoluteFill>
      <Head h={s.head} />
      <div style={{ position: "absolute", left: 100, top: 270, width: VW, height: VH, overflow: "hidden", borderRadius: 26, background: "#EADFC8", border: `1px solid ${C.line}` }}>
        <div style={{ position: "absolute", left: 0, top: 0, transformOrigin: "0 0", transform: `translate(${tx}px, ${ty}px) scale(${z * pulse})` }}><Sheet active={idx >= 0 ? marks[idx].f : null} />
          {idx >= 0 && <div style={{ position: "absolute", left: FIELDS[marks[idx].f].x - 30, top: FIELDS[marks[idx].f].y - 30, width: 46, height: 46, borderRadius: 23, background: C.brand, color: "#fff", display: "grid", placeItems: "center", fontFamily: BN, fontSize: 30, fontWeight: 800, border: "3px solid #fff" }}>{bnum(idx + 1)}</div>}
        </div>
      </div>
      <div style={{ position: "absolute", left: 960, right: 100, top: 270, display: "flex", flexDirection: "column", gap: 8 }}>
        {marks.map((m, i) => { const on = i === idx, seen = i <= idx; return (
          <div key={i} style={{ opacity: seen ? 1 : 0.22, transform: `translateX(${seen ? 0 : 30}px)`, transition: "none" }}>
            <Card style={{ padding: "8px 22px", display: "flex", gap: 18, alignItems: "center", background: on ? C.asoft : C.paper, border: `2px solid ${on ? "#E2C27A" : C.line}`, boxShadow: "none" }}>
              <div style={{ width: 46, height: 46, borderRadius: 23, background: on ? C.brand : C.mute, color: "#fff", display: "grid", placeItems: "center", fontFamily: BN, fontSize: 28, fontWeight: 800, flex: "none" }}>{bnum(i + 1)}</div>
              <div><div style={{ fontFamily: BN, fontSize: 31, fontWeight: 800, color: C.ink, lineHeight: 1.2 }}>{m.t}</div><div style={{ fontFamily: BN, fontSize: 24, color: C.txt, lineHeight: 1.25 }}>{m.s}</div></div>
            </Card></div>); })}
      </div>
      {s.tip && idx >= marks.length - 1 && <Tip d={0} kind={s.tipKind} icon={s.tipIcon} t={s.tip} style={{ position: "absolute", left: 100, right: 100, top: 1010 - 30 }} />}
    </AbsoluteFill>
  );
};

const SRecap: React.FC<P> = (p) => {
  const { s } = p; const n = s.items.length;
  return (
    <AbsoluteFill>
      <Head h={["শিখলেন ", "যা"]} />
      <div style={{ position: "absolute", left: 120, right: 120, top: 280, display: "grid", gridTemplateColumns: "1fr 1fr", gap: 26 }}>
        {s.items.map((t: string, i: number) => <Rise key={i} d={v(p, 0.06 + (i / n) * 0.85)} y={20}><Card style={{ padding: "30px 30px", display: "flex", gap: 22, alignItems: "center", boxShadow: "none" }}>
          <div style={{ width: 60, height: 60, borderRadius: 30, background: C.moss, display: "grid", placeItems: "center", flex: "none" }}><Check size={36} color="#fff" strokeWidth={4} /></div>
          <span style={{ fontFamily: BN, fontSize: 38, fontWeight: 600, color: C.ink, lineHeight: 1.3 }}>{t}</span></Card></Rise>)}
      </div>
    </AbsoluteFill>
  );
};
const SOutro: React.FC<P> = (p) => {
  const { s, spec } = p; const f = useCurrentFrame(); const { fps } = useVideoConfig(); const k = pop(f, fps, 6);
  return (
    <AbsoluteFill style={{ alignItems: "center", justifyContent: "center" }}>
      <div style={{ textAlign: "center", width: 1500, marginTop: -30 }}>
        <div style={{ width: 140, height: 140, borderRadius: 70, background: C.brand, display: "grid", placeItems: "center", margin: "0 auto", transform: `scale(${k})` }}><Sprout size={80} color="#fff" /></div>
        <div style={{ marginTop: 30 }}><H d={10} size={66}>{s.head}</H></div>
        {s.next && <Rise d={24} style={{ marginTop: 24 }}><span style={{ display: "inline-block", padding: "14px 34px", borderRadius: 50, background: C.paper, border: `1px solid ${C.line}`, fontFamily: BN, fontSize: 34, color: C.ink, fontWeight: 700 }}>পরের ভিডিও → {s.next}</span></Rise>}
        <Rise d={34} style={{ marginTop: 26 }}><div style={{ fontFamily: BN, fontSize: 28, color: C.txt, lineHeight: 1.5 }}>{s.note}</div></Rise>
        <Rise d={44} style={{ marginTop: 16 }}><div style={{ fontFamily: BN, fontSize: 24, color: C.mute }}>{spec.disclose}</div></Rise>
        {spec.credits && <Rise d={50} style={{ marginTop: 10 }}><div style={{ fontFamily: BN, fontSize: 21, color: C.mute }}>ছবি-সূত্র (Wikimedia Commons): {Object.values(spec.credits).map((c) => `${c.author} (${c.license})`).join(" · ")}</div></Rise>}
      </div>
    </AbsoluteFill>
  );
};
const MAP: Record<string, React.FC<any>> = { hero: SHero, photoCard: SPhotoCard, checklist: SChecklist, step: SStep, squeeze: SSqueeze, layers: SLayers, myc: SMyc, compare: SCompare, stages: SStages, recap: SRecap, outro: SOutro, flow: SFlow, calc: SCalc, mark: SMark };

/* ---------- chrome ---------- */
const Bg: React.FC = () => <AbsoluteFill style={{ background: `radial-gradient(1200px 700px at 90% 0%, #F6DDB8 0%, transparent 60%), radial-gradient(900px 600px at 0% 100%, #EFD3BE 0%, transparent 65%), ${C.bg}` }} />;
const Header: React.FC<{ spec: Spec; starts: number[] }> = ({ spec, starts }) => {
  const f = useCurrentFrame(); const k = starts.filter((s) => f >= s).length; const tot = starts.length;
  if (f < starts[1] - 6) return null;
  return (
    <div style={{ position: "absolute", left: 0, right: 0, top: 0, height: 92, display: "flex", alignItems: "center", gap: 22, padding: "0 56px", background: "rgba(255,253,247,.94)", borderBottom: `1px solid ${C.line}` }}>
      <Img src={staticFile("brand/logo.png")} style={{ height: 50 }} />
      <div style={{ fontFamily: BN, fontSize: 28, fontWeight: 700, color: C.ink }}>{spec.course} <span style={{ color: C.brand }}>· {spec.videoNo}</span></div>
      <div style={{ marginLeft: "auto", fontFamily: BN, fontSize: 24, color: C.mute, padding: "6px 16px", borderRadius: 20, background: C.soft }}>এআই প্রশিক্ষক কণ্ঠ</div>
      <div style={{ position: "absolute", left: 0, bottom: 0, height: 4, width: `${(k / tot) * 100}%`, background: C.brand }} />
    </div>
  );
};
const Subs: React.FC<{ text: string; frames: number }> = ({ text, frames }) => {
  const f = useCurrentFrame();
  const parts = text.split(/(?<=[।?!])\s+/).filter(Boolean); const tot = parts.reduce((n, x) => n + x.length, 0);
  let acc = 0, cur = parts[0] || "";
  for (const x of parts) { const a = LEAD + (acc / tot) * frames; if (f >= a) cur = x; acc += x.length; }
  return <div style={{ position: "absolute", left: 140, right: 140, bottom: 40, textAlign: "center" }}><span style={{ display: "inline-block", padding: "12px 30px", borderRadius: 18, background: "rgba(30,21,16,.84)", color: "#fff", fontFamily: BN, fontSize: 34, fontWeight: 600, lineHeight: 1.4 }}>{cur}</span></div>;
};
const SceneWrap: React.FC<{ dur: number; children: React.ReactNode }> = ({ dur, children }) => {
  const f = useCurrentFrame(); const o = interpolate(f, [0, 8, dur - 8, dur], [0, 1, 1, 0], clamp);
  return <AbsoluteFill style={{ opacity: o }}>{children}</AbsoluteFill>;
};
export const UniqueVideo: React.FC<{ spec: Spec }> = ({ spec }) => {
  const starts: number[] = []; let t = 15;
  for (const s of spec.scenes) { starts.push(t); t += sceneLen(s); }
  return (
    <AbsoluteFill style={{ background: C.bg }}>
      <Bg />
      {spec.scenes.map((s, i) => {
        const C_ = MAP[s.type] || SHero; const dur = sceneLen(s);
        return (
          <Sequence key={i} from={starts[i]} durationInFrames={dur}>
            <SceneWrap dur={dur}>
              <Sequence from={LEAD}><Audio src={staticFile(`unique/${spec.folder}/${spec.id}/vo/${String(i + 1).padStart(2, "0")}.mp3`)} /></Sequence>
              <C_ s={s} spec={spec} vo={s.frames} />
              {s.type !== "outro" && s.type !== "recap" && <Subs text={s.vo} frames={s.frames} />}
            </SceneWrap>
          </Sequence>
        );
      })}
      <Header spec={spec} starts={starts} />
    </AbsoluteFill>
  );
};
