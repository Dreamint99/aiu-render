// AI University — "নিজের ভিসা নিজে করুন" course video engine (2026-12-16). Own entry (src/visa/index.ts, cloud.ts) — Root.tsx untouched.
// Brand C: ink #14151B canvas, white cards, signal orange only for the caret/progress/"now". Anek Bangla, no letter-spacing.
// Scenes: title (boarding pass + routes) · map (3-part course map) · part (one part in detail) · person (experience + AI)
//         split (what we give / what nobody can promise) · hub (what decides a visa) · warn · tool (CV maker preview) · steps · recap · outro.
// Every frame: "এটি সরকারি বা দূতাবাসের কোর্স নয় …" — no prices, no guarantees, no logos except aiu|.
import React from "react";
import { AbsoluteFill, Audio, Img, Sequence, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig, Easing, delayRender, continueRender } from "remotion";
import * as Lucide from "lucide-react";

export const C = { ink: "#14151B", ink2: "#1E2029", ink3: "#2A2D38", txt: "#2B2E3A", mute: "#6B7080", line: "#E6E7EC", paper: "#FFFFFF", soft: "#F5F5F7",
  or: "#FF5A1F", orSoft: "#FFEDE5", green: "#0E9F6E", gsoft: "#E4F7EF", red: "#E5484D", rsoft: "#FDECEC", blue: "#2563EB", bsoft: "#E8F0FF", teal: "#0F9BA8", tsoft: "#E2F6F8" };
const PART = [{ c: "#FF5A1F", s: "#FFEDE5" }, { c: "#2563EB", s: "#E8F0FF" }, { c: "#0E9F6E", s: "#E4F7EF" }];
const BN = "Anek", EN = "Montserrat";
if (typeof document !== "undefined") {
  for (const [n, u] of [["Anek", "fonts/AnekBangla.ttf"], ["Montserrat", "fonts/Montserrat.ttf"]]) {
    const h = delayRender(`font ${n}`);
    const f = new FontFace(n, `url(${staticFile(u)})`, { weight: "100 900", stretch: "75% 125%" } as any);
    f.load().then(() => { document.fonts.add(f); continueRender(h); }).catch(() => continueRender(h));
  }
}
const WIDE: React.CSSProperties = { fontVariationSettings: '"wdth" 115' };
const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const inout = Easing.bezier(0.65, 0, 0.35, 1);
export const bn = (n: number | string) => String(n).replace(/\d/g, (d) => "০১২৩৪৫৬৭৮৯"[+d]);
const ent = (f: number, fps: number, d: number, dur = 22) => spring({ frame: f - d, fps, config: { damping: 200 }, durationInFrames: dur });
const pop = (f: number, fps: number, d: number) => spring({ frame: f - d, fps, config: { damping: 12, mass: 0.6 } });
export const DISCLAIMER = "এটি সরকারি বা দূতাবাসের কোর্স নয় · ভিসা দেওয়ার সিদ্ধান্ত শুধু সংশ্লিষ্ট দূতাবাসের";

export const Icon: React.FC<{ name?: string; size?: number; color?: string; sw?: number }> = ({ name, size = 30, color = C.ink, sw = 2 }) => {
  const key = String(name || "circle-check").split("-").map((x) => x[0].toUpperCase() + x.slice(1)).join("");
  const I: any = (Lucide as any)[key] || (Lucide as any)[key + "Icon"] || Lucide.CircleCheck;
  return <I size={size} color={color} strokeWidth={sw} />;
};

export type Scene = { type: string; vo: string; frames: number; hold?: number; [k: string]: any };
export type Spec = { id: string; course: string; lessonNo: string; title: string; next?: string; checked: string; sources: { t: string; url: string }[]; scenes: Scene[] };
export const LEAD = 12, TAIL = 18;
export const sceneLen = (s: Scene) => LEAD + s.frames + (s.hold || 0) + TAIL;
export const visaLen = (spec: Spec) => spec.scenes.reduce((n, s) => n + sceneLen(s), 15) + 30;
type P = { s: Scene; spec: Spec; vo: number };
const v = (p: P, x: number) => LEAD + p.vo * x;
const stepAt = (p: P, i: number, n: number, a = 0.06, span = 0.78) => v(p, a + (span * i) / Math.max(1, n));

/* ---------- pieces ---------- */
const Rise: React.FC<{ d: number; children: React.ReactNode; style?: React.CSSProperties; y?: number }> = ({ d, children, style, y = 30 }) => {
  const f = useCurrentFrame(); const { fps } = useVideoConfig(); const s = ent(f, fps, d);
  return <div style={{ opacity: s, transform: `translateY(${(1 - s) * y}px)`, ...style }}>{children}</div>;
};
const Panel: React.FC<{ children: React.ReactNode; style?: React.CSSProperties }> = ({ children, style }) => (
  <div style={{ position: "absolute", left: 110, right: 110, top: 112, bottom: 104, background: C.paper, borderRadius: 32, boxShadow: "0 40px 100px rgba(0,0,0,.45)", padding: "50px 66px", display: "flex", flexDirection: "column", ...style }}>{children}</div>
);
const Kicker: React.FC<{ t: string; color?: string; icon?: string }> = ({ t, color = C.ink, icon }) => (
  <Rise d={2}><span style={{ display: "inline-flex", alignItems: "center", gap: 10, padding: "8px 20px", borderRadius: 40, background: color === C.ink ? C.soft : color + "1A", color, fontFamily: BN, fontSize: 27, fontWeight: 700 }}>
    {icon && <Icon name={icon} size={27} color={color} />}{t}</span></Rise>
);
const Head: React.FC<{ t: string; size?: number; color?: string; d?: number }> = ({ t, size = 54, color = C.ink, d = 6 }) => (
  <Rise d={d} style={{ marginTop: 16, marginBottom: 28 }}><div style={{ fontFamily: BN, fontSize: size, fontWeight: 700, color, lineHeight: 1.28, ...WIDE }}>{t}</div></Rise>
);
const Caret: React.FC<{ h?: number }> = ({ h = 56 }) => { const f = useCurrentFrame(); return <span style={{ display: "inline-block", width: Math.max(6, h * 0.12), height: h, background: C.or, borderRadius: 3, marginLeft: 10, verticalAlign: "middle", opacity: Math.floor(f / 16) % 2 ? 1 : 0.25 }} />; };

/* ---------- title: boarding pass + three routes out of Dhaka ---------- */
const STitle: React.FC<P> = (p) => {
  const { spec, s } = p; const f = useCurrentFrame(); const { fps } = useVideoConfig();
  const dests: { t: string; icon: string }[] = s.dests || [];
  const O = { x: 1250, y: 880 };
  const D = [{ x: 1730, y: 470 }, { x: 1560, y: 250 }, { x: 1300, y: 420 }];
  return (
    <AbsoluteFill>
      <svg width={1920} height={1080} style={{ position: "absolute", inset: 0 }}>
        {dests.map((_, i) => { const d = D[i % 3]; const cx = d.x - 40 + (d.x < O.x ? 120 : 0), cy = O.y - 40;
          const k = interpolate(f, [20 + i * 14, 70 + i * 14], [0, 1], { ...clamp, easing: inout }); const len = 1400;
          return <path key={i} d={`M${O.x},${O.y} Q${cx},${cy} ${d.x},${d.y}`} fill="none" stroke={PART[i % 3].c} strokeWidth={5} strokeDasharray={`${len * k} ${len}`} strokeLinecap="round" opacity={0.9} />; })}
      </svg>
      {/* origin */}
      <div style={{ position: "absolute", left: O.x - 13, top: O.y - 22, display: "flex", alignItems: "center", gap: 12, opacity: ent(f, fps, 10) }}>
        <span style={{ width: 26, height: 26, borderRadius: 13, background: "#fff", boxShadow: `0 0 0 ${8 + 4 * Math.sin(f / 7)}px rgba(255,255,255,.12)` }} />
        <span style={{ fontFamily: EN, fontSize: 30, fontWeight: 700, color: "#fff" }}>DAC</span><span style={{ fontFamily: BN, fontSize: 26, color: "#A8ACBA" }}>ঢাকা</span>
      </div>
      {dests.map((d, i) => { const q = D[i % 3]; const o = pop(f, fps, 62 + i * 14);
        return <div key={i} style={{ position: "absolute", left: q.x - 110, top: q.y - 37 - 50, width: 220, display: "flex", flexDirection: "column-reverse", alignItems: "center", gap: 8, transform: `scale(${Math.min(1, o)})`, opacity: Math.min(1, o) }}>
          <span style={{ width: 74, height: 74, borderRadius: 37, background: PART[i % 3].c, display: "grid", placeItems: "center", boxShadow: "0 12px 30px rgba(0,0,0,.4)" }}><Icon name={d.icon} size={40} color="#fff" /></span>
          <span style={{ fontFamily: BN, fontSize: 30, fontWeight: 700, color: "#fff", whiteSpace: "nowrap" }}>{d.t}</span></div>; })}
      {/* headline */}
      <div style={{ position: "absolute", left: 130, top: 190, width: 1000 }}>
        <Rise d={2}><span style={{ display: "inline-flex", alignItems: "center", gap: 10, padding: "10px 22px", borderRadius: 40, background: "rgba(255,90,31,.14)", color: C.or, fontFamily: BN, fontSize: 30, fontWeight: 700 }}><Icon name="plane-takeoff" size={30} color={C.or} /> {s.kicker || "শুরুর পাঠ"}</span></Rise>
        <Rise d={8} style={{ marginTop: 28 }}><div style={{ fontFamily: BN, fontSize: 104, fontWeight: 700, color: "#fff", lineHeight: 1.15, ...WIDE }}>{spec.course}<Caret h={92} /></div></Rise>
        <Rise d={16} style={{ marginTop: 26 }}>{String(s.sub || "").split("\n").map((l: string, i: number) => <div key={i} style={{ fontFamily: BN, fontSize: 36, color: "#C9CCD6", lineHeight: 1.45 }}>{l}</div>)}</Rise>
      </div>
      {/* boarding pass */}
      <div style={{ position: "absolute", left: 130, top: 760, width: 900, height: 180, borderRadius: 26, background: "#fff", display: "flex", overflow: "hidden", boxShadow: "0 30px 70px rgba(0,0,0,.45)", opacity: ent(f, fps, 26), transform: `translateY(${(1 - ent(f, fps, 26)) * 40}px)` }}>
        <div style={{ flex: 1, padding: "26px 34px", display: "flex", flexDirection: "column", justifyContent: "space-between" }}>
          <div style={{ display: "flex", gap: 46 }}>
            {(s.pass || []).map((x: { k: string; t: string }, i: number) => <div key={i}><div style={{ fontFamily: BN, fontSize: 22, color: C.mute }}>{x.k}</div><div style={{ fontFamily: BN, fontSize: 32, fontWeight: 700, color: C.ink }}>{x.t}</div></div>)}
          </div>
          <div style={{ display: "flex", gap: 3, height: 34, opacity: 0.85 }}>{Array.from({ length: 70 }, (_, i) => <span key={i} style={{ width: [2, 4, 1, 3][(i * 7) % 4], background: C.ink }} />)}</div>
        </div>
        <div style={{ width: 0, borderLeft: "3px dashed #D6D8DF", margin: "16px 0" }} />
        <div style={{ width: 210, display: "grid", placeItems: "center", background: C.orSoft }}><Icon name="plane" size={84} color={C.or} /></div>
      </div>
    </AbsoluteFill>
  );
};

/* ---------- map: three parts of the course ---------- */
const SMap: React.FC<P> = (p) => {
  const f = useCurrentFrame(); const { fps } = useVideoConfig(); const it: { t: string; d?: string; icon: string; items: string[] }[] = p.s.parts || [];
  const cur = it.reduce((a, _, i) => (f >= stepAt(p, i, it.length, 0.12, 0.72) ? i : a), -1);
  return (
    <Panel style={{ background: C.soft }}>
      <Kicker t={p.s.kicker || "কোর্সের মানচিত্র"} icon="map" />
      <Head t={p.s.head} size={50} />
      <div style={{ display: "flex", gap: 28, flex: 1 }}>
        {it.map((x, i) => { const o = ent(f, fps, stepAt(p, i, it.length, 0.02, 0.18)); const on = i === cur; const pc = PART[i % 3];
          return <div key={i} style={{ flex: 1, borderRadius: 26, background: "#fff", border: `3px solid ${on ? pc.c : C.line}`, padding: "28px 28px", display: "flex", flexDirection: "column", opacity: o, transform: `translateY(${(1 - o) * 40 - (on ? 10 : 0)}px)`, boxShadow: on ? `0 24px 50px ${pc.c}33` : "0 8px 20px rgba(0,0,0,.06)" }}>
            <div style={{ display: "flex", alignItems: "center", gap: 16 }}>
              <span style={{ width: 76, height: 76, borderRadius: 22, background: pc.c, display: "grid", placeItems: "center" }}><Icon name={x.icon} size={42} color="#fff" /></span>
              <span style={{ fontFamily: BN, fontSize: 28, fontWeight: 700, color: pc.c }}>পর্ব {bn(i + 1)}</span>
            </div>
            <div style={{ fontFamily: BN, fontSize: 40, fontWeight: 700, color: C.ink, marginTop: 18, lineHeight: 1.25, ...WIDE }}>{x.t}</div>
            {x.d && <div style={{ fontFamily: BN, fontSize: 24, color: C.mute, marginTop: 6, lineHeight: 1.4 }}>{x.d}</div>}
            <div style={{ display: "flex", flexDirection: "column", gap: 16, marginTop: 24 }}>
              {x.items.map((y, j) => { const k = interpolate(f, [stepAt(p, i, it.length, 0.12, 0.72) + 6 + j * 8, stepAt(p, i, it.length, 0.12, 0.72) + 16 + j * 8], [0, 1], clamp);
                return <div key={j} style={{ display: "flex", gap: 12, alignItems: "flex-start", opacity: 0.35 + 0.65 * Math.max(k, cur > i ? 1 : 0) }}>
                  <span style={{ flex: "none", marginTop: 8, width: 12, height: 12, borderRadius: 6, background: pc.c }} />
                  <span style={{ fontFamily: BN, fontSize: 29, fontWeight: 600, color: C.txt, lineHeight: 1.35 }}>{y}</span></div>; })}
            </div>
          </div>; })}
      </div>
    </Panel>
  );
};

/* ---------- part: one part in detail (topics + example chips) ---------- */
const SPart: React.FC<P> = (p) => {
  const f = useCurrentFrame(); const { fps } = useVideoConfig(); const n: number = p.s.n || 1; const pc = PART[(n - 1) % 3];
  const it: { t: string; d?: string; icon?: string }[] = p.s.items || []; const chips: string[] = p.s.chips || [];
  const k = ent(f, fps, 2, 30);
  return (
    <Panel style={{ flexDirection: "row", gap: 50, padding: "46px 60px" }}>
      <div style={{ flex: "none", width: 470, borderRadius: 28, background: pc.c, padding: "40px 38px", display: "flex", flexDirection: "column", transform: `translateX(${(1 - k) * -60}px)`, opacity: k }}>
        <div style={{ fontFamily: BN, fontSize: 34, fontWeight: 700, color: "rgba(255,255,255,.85)" }}>পর্ব {bn(n)}</div>
        <div style={{ marginTop: 22, width: 120, height: 120, borderRadius: 34, background: "rgba(255,255,255,.18)", display: "grid", placeItems: "center" }}><Icon name={p.s.icon} size={70} color="#fff" /></div>
        <div style={{ fontFamily: BN, fontSize: 54, fontWeight: 700, color: "#fff", marginTop: 22, lineHeight: 1.2, ...WIDE }}>{p.s.head}</div>
        {p.s.sub && <div style={{ fontFamily: BN, fontSize: 27, color: "rgba(255,255,255,.88)", marginTop: 14, lineHeight: 1.45 }}>{p.s.sub}</div>}
        {chips.length > 0 && <div style={{ marginTop: "auto" }}>
          <div style={{ fontFamily: BN, fontSize: 22, color: "rgba(255,255,255,.85)", marginBottom: 10, opacity: ent(f, fps, v(p, 0.6)) }}>{p.s.chipsHead || "যেসব দেশ নিয়ে আলোচনা হবে (উদাহরণ)"}</div>
          <div style={{ display: "flex", flexWrap: "wrap", gap: 10 }}>
            {chips.map((c, i) => { const o = pop(f, fps, v(p, 0.62 + 0.25 * i / chips.length));
              return <span key={i} style={{ padding: "6px 15px", borderRadius: 30, background: "#fff", color: C.ink, fontFamily: BN, fontSize: 23, fontWeight: 600, transform: `scale(${Math.min(1, o)})`, opacity: Math.min(1, o) }}>{c}</span>; })}
          </div></div>}
      </div>
      <div style={{ flex: 1, display: "flex", flexDirection: "column", minWidth: 0 }}>
        <Kicker t={p.s.kicker || "এই পর্বে যা থাকবে"} icon="list-checks" color={pc.c} />
        <div style={{ display: "flex", flexDirection: "column", gap: it.length > 5 ? 12 : 18, marginTop: 24 }}>
          {it.map((x, i) => { const at = stepAt(p, i, it.length, 0.05, chips.length ? 0.55 : 0.8); const o = ent(f, fps, at);
            return <div key={i} style={{ display: "flex", alignItems: "center", gap: 20, padding: it.length > 5 ? "10px 18px" : "14px 20px", borderRadius: 18, background: C.soft, opacity: 0.15 + 0.85 * o, transform: `translateX(${(1 - o) * 30}px)` }}>
              <span style={{ flex: "none", width: 56, height: 56, borderRadius: 16, background: pc.s, display: "grid", placeItems: "center" }}><Icon name={x.icon || "circle-dot"} size={30} color={pc.c} /></span>
              <div style={{ minWidth: 0 }}><div style={{ fontFamily: BN, fontSize: it.length > 5 ? 30 : 33, fontWeight: 700, color: C.ink, lineHeight: 1.3 }}>{x.t}</div>
                {x.d && <div style={{ fontFamily: BN, fontSize: 23, color: C.mute, lineHeight: 1.4 }}>{x.d}</div>}</div>
            </div>; })}
        </div>
      </div>
    </Panel>
  );
};

/* ---------- person: experience + AI = course ---------- */
const SPerson: React.FC<P> = (p) => {
  const f = useCurrentFrame(); const { fps } = useVideoConfig();
  const L = p.s.left || {}, R = p.s.right || {};
  const merge = interpolate(f, [v(p, 0.55), v(p, 0.7)], [0, 1], { ...clamp, easing: inout });
  const bub = (x: any, side: number, col: string, icon: string) => {
    const o = ent(f, fps, side < 0 ? v(p, 0.04) : v(p, 0.3));
    return <div style={{ position: "absolute", top: 330, left: 960 + side * (300 - 85 * merge) - 230, width: 460, height: 460, borderRadius: 230, background: col + "22", border: `4px solid ${col}`, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", padding: 64, opacity: o, transform: `scale(${0.85 + 0.15 * o})` }}>
      <Icon name={icon} size={70} color={col} />
      <div style={{ fontFamily: BN, fontSize: 40, fontWeight: 700, color: "#fff", marginTop: 16, textAlign: "center", lineHeight: 1.25 }}>{x.t}</div>
      <div style={{ fontFamily: BN, fontSize: 26, color: "#C9CCD6", marginTop: 10, textAlign: "center", lineHeight: 1.4 }}>{x.d}</div>
    </div>;
  };
  const r = ent(f, fps, v(p, 0.74));
  return (
    <AbsoluteFill>
      <div style={{ position: "absolute", left: 0, right: 0, top: 150, textAlign: "center" }}><Rise d={2}><div style={{ fontFamily: BN, fontSize: 58, fontWeight: 700, color: "#fff", ...WIDE }}>{p.s.head}</div></Rise></div>
      {bub(L, -1, C.or, L.icon || "briefcase")}
      {bub(R, 1, "#6E8BFF", R.icon || "sparkles")}
      <div style={{ position: "absolute", left: 0, right: 0, bottom: 120, display: "flex", justifyContent: "center", opacity: r, transform: `translateY(${(1 - r) * 30}px)` }}>
        <div style={{ display: "flex", alignItems: "center", gap: 16, padding: "18px 34px", borderRadius: 20, background: "#fff", fontFamily: BN, fontSize: 36, fontWeight: 700, color: C.ink }}><Icon name="graduation-cap" size={40} color={C.or} />{p.s.result}</div>
      </div>
    </AbsoluteFill>
  );
};

/* ---------- split: what the course gives vs what nobody can promise ---------- */
const SSplit: React.FC<P> = (p) => {
  const f = useCurrentFrame(); const { fps } = useVideoConfig();
  const L: { t: string; items: string[] } = p.s.left || { t: "", items: [] }, R: { t: string; items: string[] } = p.s.right || { t: "", items: [] };
  const col = (side: { t: string; items: string[] }, good: boolean, a: number, span: number) => (
    <div style={{ flex: 1, borderRadius: 24, background: good ? C.gsoft : C.rsoft, padding: "26px 28px", border: `3px solid ${good ? C.green : C.red}` }}>
      <div style={{ display: "flex", alignItems: "center", gap: 14, fontFamily: BN, fontSize: 34, fontWeight: 700, color: good ? C.green : C.red }}>
        <span style={{ width: 54, height: 54, borderRadius: 27, background: good ? C.green : C.red, display: "grid", placeItems: "center" }}><Icon name={good ? "check" : "x"} size={34} color="#fff" sw={3} /></span>{side.t}</div>
      <div style={{ display: "flex", flexDirection: "column", gap: 14, marginTop: 20 }}>
        {side.items.map((x, i) => { const o = ent(f, fps, v(p, a + (span * i) / Math.max(1, side.items.length)));
          return <div key={i} style={{ display: "flex", gap: 12, alignItems: "flex-start", opacity: o, transform: `translateX(${(1 - o) * (good ? -20 : 20)}px)` }}>
            <Icon name={good ? "circle-check" : "circle-x"} size={30} color={good ? C.green : C.red} />
            <span style={{ fontFamily: BN, fontSize: 29, fontWeight: 600, color: C.ink, lineHeight: 1.35 }}>{x}</span></div>; })}
      </div>
    </div>
  );
  return (
    <Panel style={{ padding: "44px 60px" }}>
      <Kicker t={p.s.kicker || "সৎ কথা"} icon="scale" />
      <Head t={p.s.head} size={48} />
      <div style={{ display: "flex", gap: 30, alignItems: "stretch" }}>{col(L, true, 0.04, 0.4)}{col(R, false, 0.48, 0.42)}</div>
    </Panel>
  );
};

/* ---------- hub: what decides a visa (factors around the embassy's decision) ---------- */
const SHub: React.FC<P> = (p) => {
  const f = useCurrentFrame(); const { fps } = useVideoConfig(); const it: { t: string; icon: string }[] = p.s.items || [];
  const cx = 960, cy = 590, R = 330;
  const c = pop(f, fps, 4);
  return (
    <AbsoluteFill>
      <div style={{ position: "absolute", left: 0, right: 0, top: 128, textAlign: "center" }}><Rise d={2}><div style={{ fontFamily: BN, fontSize: 52, fontWeight: 700, color: "#fff", ...WIDE }}>{p.s.head}</div></Rise></div>
      <svg width={1920} height={1080} style={{ position: "absolute", inset: 0 }}>
        {it.map((_, i) => { const a = -Math.PI / 2 + (2 * Math.PI * i) / it.length; const o = interpolate(f, [stepAt(p, i, it.length, 0.1, 0.7), stepAt(p, i, it.length, 0.1, 0.7) + 12], [0, 1], clamp);
          return <line key={i} x1={cx} y1={cy} x2={cx + Math.cos(a) * R * o} y2={cy + Math.sin(a) * R * 0.78 * o} stroke="rgba(255,255,255,.25)" strokeWidth={3} strokeDasharray="8 10" />; })}
      </svg>
      <div style={{ position: "absolute", left: cx - 170, top: cy - 120, width: 340, height: 240, borderRadius: 30, background: C.or, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", transform: `scale(${Math.min(1, c)})`, boxShadow: "0 30px 70px rgba(255,90,31,.35)" }}>
        <Icon name="landmark" size={64} color={C.ink} />
        <div style={{ fontFamily: BN, fontSize: 34, fontWeight: 700, color: C.ink, textAlign: "center", marginTop: 10, lineHeight: 1.25 }}>{p.s.center || "দূতাবাসের সিদ্ধান্ত"}</div>
      </div>
      {it.map((x, i) => { const a = -Math.PI / 2 + (2 * Math.PI * i) / it.length; const at = stepAt(p, i, it.length, 0.1, 0.7); const o = pop(f, fps, at + 8);
        const x0 = cx + Math.cos(a) * R * 1.12, y0 = cy + Math.sin(a) * R * 0.86;
        return <div key={i} style={{ position: "absolute", left: x0 - 170, top: y0 - 44, width: 340, display: "flex", alignItems: "center", gap: 14, padding: "14px 20px", borderRadius: 20, background: "#fff", transform: `scale(${Math.min(1, o)})`, opacity: Math.min(1, o), boxShadow: "0 16px 40px rgba(0,0,0,.35)" }}>
          <span style={{ flex: "none", width: 52, height: 52, borderRadius: 16, background: C.orSoft, display: "grid", placeItems: "center" }}><Icon name={x.icon} size={30} color={C.or} /></span>
          <span style={{ fontFamily: BN, fontSize: 27, fontWeight: 700, color: C.ink, lineHeight: 1.25 }}>{x.t}</span></div>; })}
    </AbsoluteFill>
  );
};

/* ---------- warn ---------- */
const SWarn: React.FC<P> = (p) => {
  const f = useCurrentFrame(); const { fps } = useVideoConfig(); const it: { t: string; fix?: string }[] = p.s.items || [];
  return (
    <Panel style={{ border: `4px solid ${C.red}` }}>
      <Kicker t={p.s.kicker || "সাবধান"} icon="triangle-alert" color={C.red} />
      <Head t={p.s.head} size={50} />
      <div style={{ display: "flex", flexDirection: "column", gap: it.length <= 3 ? 34 : 20, flex: 1, justifyContent: "center", paddingBottom: 30 }}>
        {it.map((x, i) => { const at = stepAt(p, i, it.length, 0.05, 0.78); const o = ent(f, fps, at);
          return <div key={i} style={{ display: "flex", gap: 20, alignItems: "flex-start", opacity: o, transform: `translateX(${(1 - o) * -24}px)` }}>
            <div style={{ flex: "none", width: 52, height: 52, borderRadius: 26, background: C.rsoft, display: "grid", placeItems: "center", transform: `scale(${Math.min(1, pop(f, fps, at))})` }}><Icon name="x" size={30} color={C.red} sw={3} /></div>
            <div><div style={{ fontFamily: BN, fontSize: 33, fontWeight: 700, color: C.ink, lineHeight: 1.35 }}>{x.t}</div>
              {x.fix && <div style={{ display: "flex", gap: 10, alignItems: "center", marginTop: 6, fontFamily: BN, fontSize: 27, color: C.green }}><Icon name="circle-check" size={26} color={C.green} />{x.fix}</div>}</div>
          </div>; })}
      </div>
    </Panel>
  );
};

/* ---------- tool: CV maker preview — fields type in, CV builds on the right ---------- */
const STool: React.FC<P> = (p) => {
  const f = useCurrentFrame(); const { fps } = useVideoConfig(); const fields: { k: string; t: string }[] = p.s.fields || [];
  const typeAt = (i: number) => v(p, 0.08 + (0.6 * i) / Math.max(1, fields.length));
  const typed = (i: number) => { const t = fields[i].t; const n = Math.round(t.length * interpolate(f, [typeAt(i), typeAt(i) + Math.max(12, t.length * 1.1)], [0, 1], clamp)); return t.slice(0, n); };
  const done = ent(f, fps, v(p, 0.74));
  return (
    <Panel style={{ padding: "42px 58px" }}>
      <div style={{ display: "flex", alignItems: "center", gap: 16 }}>
        <Kicker t={p.s.kicker || "বোনাস টুল"} icon="wand-sparkles" color={C.or} />
        <Rise d={4}><span style={{ padding: "6px 16px", borderRadius: 12, background: C.ink, color: "#fff", fontFamily: BN, fontSize: 23, fontWeight: 700 }}>{p.s.badge || "শীঘ্রই আসছে"}</span></Rise>
      </div>
      <Head t={p.s.head} size={46} />
      <div style={{ display: "flex", gap: 40, flex: 1, minHeight: 0 }}>
        <div style={{ flex: 1, display: "flex", flexDirection: "column", gap: 14 }}>
          {fields.map((x, i) => { const on = f >= typeAt(i) && f < typeAt(i + 1);
            return <div key={i} style={{ display: "flex", alignItems: "center", gap: 18, opacity: f >= typeAt(i) - 6 ? 1 : 0.35 }}>
              <div style={{ flex: "none", width: 200, fontFamily: BN, fontSize: 25, fontWeight: 600, color: C.mute }}>{x.k}</div>
              <div style={{ flex: 1, height: 64, borderRadius: 14, border: `2px solid ${on ? C.or : C.line}`, display: "flex", alignItems: "center", padding: "0 20px", fontFamily: BN, fontSize: 28, color: C.ink, background: "#fff" }}>
                {typed(i)}{on && <span style={{ width: 3, height: 30, background: C.or, marginLeft: 4, opacity: Math.floor(f / 8) % 2 ? 1 : 0.2 }} />}</div></div>; })}
          <div style={{ marginTop: 8, alignSelf: "flex-start", display: "flex", alignItems: "center", gap: 12, padding: "14px 26px", borderRadius: 40, background: C.ink, color: "#fff", fontFamily: BN, fontSize: 28, fontWeight: 700, transform: `scale(${1 - 0.06 * interpolate(f, [v(p, 0.7), v(p, 0.72), v(p, 0.74)], [0, 1, 0], clamp)})` }}><Icon name="file-down" size={30} color="#fff" />{p.s.btn || "সিভি তৈরি করুন"}</div>
        </div>
        {/* CV preview (Europass-like layout, our own drawing — no logo) */}
        <div style={{ flex: "none", width: 560, borderRadius: 18, background: "#fff", boxShadow: "0 20px 50px rgba(0,0,0,.18)", border: `1px solid ${C.line}`, padding: "28px 30px", display: "flex", flexDirection: "column", gap: 14, transform: `translateY(${(1 - done) * 10}px)` }}>
          <div style={{ display: "flex", gap: 18, alignItems: "center" }}>
            <div style={{ width: 92, height: 92, borderRadius: 46, background: C.soft, display: "grid", placeItems: "center" }}><Icon name="user" size={50} color={C.mute} /></div>
            <div><div style={{ fontFamily: BN, fontSize: 32, fontWeight: 700, color: C.ink }}>{fields[0] ? typed(0) || "…" : ""}</div><div style={{ fontFamily: BN, fontSize: 22, color: C.mute }}>{fields[1] ? typed(1) : ""}</div></div>
          </div>
          {[2, 3, 4].map((i) => fields[i] && <div key={i}>
            <div style={{ fontFamily: BN, fontSize: 21, fontWeight: 700, color: C.blue, borderBottom: `2px solid ${C.bsoft}`, paddingBottom: 4 }}>{fields[i].k}</div>
            <div style={{ fontFamily: BN, fontSize: 23, color: C.txt, marginTop: 6, lineHeight: 1.4 }}>{typed(i)}</div>
            <div style={{ display: "flex", flexDirection: "column", gap: 6, marginTop: 8 }}>{[0.9, 0.7].map((w, j) => <span key={j} style={{ height: 8, width: `${w * 100}%`, borderRadius: 4, background: C.soft }} />)}</div>
          </div>)}
          <div style={{ marginTop: "auto", alignSelf: "flex-end", display: "flex", alignItems: "center", gap: 8, padding: "6px 14px", borderRadius: 10, background: C.gsoft, color: C.green, fontFamily: BN, fontSize: 22, fontWeight: 700, opacity: done }}><Icon name="circle-check" size={22} color={C.green} />PDF তৈরি</div>
        </div>
      </div>
      {p.s.note && <Rise d={v(p, 0.8)} style={{ marginTop: 16 }}><div style={{ fontFamily: BN, fontSize: 23, color: C.mute, lineHeight: 1.4 }}>{p.s.note}</div></Rise>}
    </Panel>
  );
};

/* ---------- steps / recap ---------- */
const SSteps: React.FC<P> = (p) => {
  const f = useCurrentFrame(); const { fps } = useVideoConfig(); const it: { t: string; d?: string; icon?: string }[] = p.s.items || [];
  return (
    <Panel>
      <Kicker t={p.s.kicker || "ধাপে ধাপে"} icon="list-checks" />
      <Head t={p.s.head} />
      <div style={{ display: "flex", flexDirection: "column", gap: it.length > 5 ? 14 : 22 }}>
        {it.map((x, i) => { const at = stepAt(p, i, it.length, 0.04, 0.8); const o = interpolate(f, [at, at + 10], [0, 1], clamp); const done = f > at + 16;
          return <div key={i} style={{ display: "flex", alignItems: "center", gap: 24, opacity: 0.25 + 0.75 * o, transform: `translateX(${(1 - o) * 24}px)` }}>
            <div style={{ flex: "none", width: 62, height: 62, borderRadius: 31, background: done ? C.ink : C.soft, display: "grid", placeItems: "center", transform: `scale(${done ? Math.min(1.08, pop(f, fps, at + 16)) : 1})` }}>
              {done ? <Icon name="check" size={34} color="#fff" sw={3} /> : <span style={{ fontFamily: BN, fontSize: 30, fontWeight: 700, color: C.ink }}>{bn(i + 1)}</span>}</div>
            <div style={{ flex: "none", width: 56, height: 56, borderRadius: 14, background: C.orSoft, display: "grid", placeItems: "center" }}><Icon name={x.icon || "circle-dot"} size={30} color={C.or} /></div>
            <div><div style={{ fontFamily: BN, fontSize: it.length > 5 ? 33 : 37, fontWeight: 700, color: C.ink, lineHeight: 1.3 }}>{x.t}</div>{x.d && <div style={{ fontFamily: BN, fontSize: 25, color: C.mute, lineHeight: 1.4 }}>{x.d}</div>}</div>
          </div>; })}
      </div>
    </Panel>
  );
};
const SRecap: React.FC<P> = (p) => {
  const f = useCurrentFrame(); const { fps } = useVideoConfig(); const it: string[] = p.s.items || [];
  return (
    <Panel>
      <Kicker t={p.s.kicker || "মনে রাখুন"} icon="bookmark-check" color={C.green} />
      <Head t={p.s.head || "আজ যা জানলাম"} />
      <div style={{ flex: 1, display: "flex", flexDirection: "column", justifyContent: "center", paddingBottom: 30 }}><div style={{ display: "grid", gridTemplateColumns: it.length > 3 ? "1fr 1fr" : "1fr", gap: 24 }}>
        {it.map((x, i) => { const o = ent(f, fps, stepAt(p, i, it.length, 0.05, 0.8));
          return <div key={i} style={{ display: "flex", gap: 16, alignItems: "center", padding: "20px 24px", borderRadius: 18, background: C.gsoft, opacity: o, transform: `scale(${0.96 + 0.04 * o})` }}>
            <Icon name="circle-check" size={34} color={C.green} /><span style={{ fontFamily: BN, fontSize: 33, fontWeight: 600, color: C.ink, lineHeight: 1.35 }}>{x}</span></div>; })}
      </div></div>
    </Panel>
  );
};

const SOutro: React.FC<P> = ({ spec, s }) => (
  <AbsoluteFill style={{ alignItems: "center", justifyContent: "center", flexDirection: "column" }}>
    <Rise d={2}><Img src={staticFile("visa/_brand/aiu-logo-dark.svg")} style={{ height: 96 }} /></Rise>
    {s.line && <Rise d={8} style={{ marginTop: 34 }}><div style={{ fontFamily: BN, fontSize: 46, fontWeight: 700, color: "#fff", textAlign: "center", lineHeight: 1.3, ...WIDE }}>{s.line}</div></Rise>}
    {spec.next && <Rise d={14} style={{ marginTop: 30 }}><div style={{ fontFamily: BN, fontSize: 30, color: "#A8ACBA", textAlign: "center" }}>পরের পাঠ</div>
      <div style={{ fontFamily: BN, fontSize: 44, fontWeight: 700, color: C.or, textAlign: "center", marginTop: 6 }}>{spec.next}</div></Rise>}
    {(spec.sources || []).length > 0 && <Rise d={22} style={{ marginTop: 44 }}><div style={{ padding: "18px 30px", borderRadius: 18, background: "rgba(255,255,255,.05)", border: "1px solid rgba(255,255,255,.12)", maxWidth: 1640 }}>
      <div style={{ fontFamily: BN, fontSize: 24, color: C.or, fontWeight: 700, marginBottom: 6 }}>অফিসিয়াল সূত্র (দেখা হয়েছে {bn(spec.checked.split("-").reverse().join("/"))})</div>
      {spec.sources.slice(0, 4).map((x, i) => <div key={i} style={{ fontFamily: BN, fontSize: 20, color: "#C9CCD6", lineHeight: 1.55, whiteSpace: "nowrap" }}>• {x.t}: <span style={{ fontFamily: EN }}>{x.url.replace(/^https?:\/\//, "")}</span></div>)}
    </div></Rise>}
  </AbsoluteFill>
);


/* ================= data scenes (v2, 2026-12-17) ================= */
const fmt = (n: number, dec = 0) => bn(n.toLocaleString("en-IN", { minimumFractionDigits: dec, maximumFractionDigits: dec }));
const countUp = (f: number, at: number, to: number, dur = 26) => to * Easing.out(Easing.cubic)(interpolate(f, [at, at + dur], [0, 1], clamp));
const SrcLine: React.FC<{ t?: string; d: number; dark?: boolean }> = ({ t, d, dark }) => t ? <Rise d={d} style={{ marginTop: "auto", paddingTop: 14 }}>
  <div style={{ display: "flex", alignItems: "center", gap: 10, fontFamily: BN, fontSize: 22, color: dark ? "#A8ACBA" : C.mute }}><Icon name="file-text" size={22} color={dark ? "#A8ACBA" : C.mute} />সূত্র: {t}</div></Rise> : null;

/* bars: rows [{label, value, note?, hi?}] — horizontal bars grow one by one, value counts up */
const SBars: React.FC<P> = (p) => {
  const f = useCurrentFrame(); const rows: { label: string; value: number; note?: string; hi?: boolean }[] = p.s.rows || [];
  const max = p.s.max || Math.max(...rows.map((r) => r.value), 1); const dec = p.s.dec ?? (rows.some((r) => r.value % 1) ? 1 : 0); const unit = p.s.unit || "";
  const many = rows.length > 6; const few = rows.length <= 4; const h = many ? 50 : few ? 84 : 64;
  return (
    <Panel style={{ padding: "40px 60px" }}>
      <Kicker t={p.s.kicker || "সংখ্যায় দেখি"} icon="chart-bar" color={C.blue} />
      <Head t={p.s.head} size={46} />
      <div style={{ display: "flex", flexDirection: "column", gap: many ? 10 : few ? 26 : 16, flex: 1, justifyContent: "center" }}>
        {rows.map((r, i) => { const at = stepAt(p, i, rows.length, 0.05, 0.7); const g = Easing.out(Easing.cubic)(interpolate(f, [at, at + 24], [0, 1], clamp));
          const col = r.hi ? C.or : p.s.color === "red" ? C.red : C.ink;
          return <div key={i} style={{ display: "flex", alignItems: "center", gap: 20, opacity: interpolate(f, [at - 6, at], [0.25, 1], clamp) }}>
            <div style={{ flex: "none", width: 330, fontFamily: BN, fontSize: many ? 27 : few ? 36 : 31, fontWeight: 700, color: C.ink, textAlign: "right", lineHeight: 1.15 }}>{r.label}</div>
            <div style={{ flex: 1, height: h, borderRadius: 12, background: C.soft, position: "relative", overflow: "hidden" }}>
              <div style={{ position: "absolute", left: 0, top: 0, bottom: 0, width: `${(100 * r.value * g) / max}%`, background: col, borderRadius: 12 }} />
            </div>
            <div style={{ flex: "none", width: 230, fontFamily: BN, fontSize: many ? 29 : few ? 40 : 34, fontWeight: 700, color: r.hi ? C.or : C.ink }}>{fmt(countUp(f, at, r.value), dec)}{unit}
              {r.note && <div style={{ fontSize: 19, fontWeight: 500, color: C.mute }}>{r.note}</div>}</div>
          </div>; })}
      </div>
      <SrcLine t={p.s.source} d={v(p, 0.75)} />
    </Panel>
  );
};

/* table: cols [..], rows [[..]], hi = row index — rows reveal in order */
const STable: React.FC<P> = (p) => {
  const f = useCurrentFrame(); const { fps } = useVideoConfig(); const cols: string[] = p.s.cols || []; const rows: string[][] = p.s.rows || [];
  const n = rows.length; const fs = n > 9 ? 21 : n > 6 ? 25 : n <= 3 ? 36 : 29; const pad = n > 9 ? "4px 20px" : n > 6 ? "10px 20px" : n <= 3 ? "26px 26px" : "14px 20px";
  const cell = (c: string) => /^\d[\d,]*(\.\d+)?%?$/.test(String(c).trim()) ? (String(c).includes(",") || String(c).includes(".") || String(c).includes("%") ? bn(c) : fmt(+c)) : bn(c); const tmpl = cols.map((_, i) => (i === 0 ? "1.3fr" : "1fr")).join(" ");
  return (
    <Panel style={{ padding: "40px 56px" }}>
      <Kicker t={p.s.kicker || "এক নজরে"} icon="table-2" color={C.teal} />
      <Head t={p.s.head} size={n > 9 ? 38 : 44} />
      <div style={{ flex: 1, display: "flex", flexDirection: "column", justifyContent: "center" }}><div style={{ borderRadius: 18, overflow: "hidden", border: `2px solid ${C.line}` }}>
        <div style={{ display: "grid", gridTemplateColumns: tmpl, background: C.ink }}>{cols.map((c, i) => <div key={i} style={{ padding: n > 9 ? "8px 20px" : "14px 20px", fontFamily: BN, fontSize: rows.length <= 3 ? 28 : 24, fontWeight: 700, color: "#fff" }}>{c}</div>)}</div>
        {rows.map((r, i) => { const o = ent(f, fps, stepAt(p, i, rows.length, 0.05, 0.75)); const hi = p.s.hi === i;
          return <div key={i} style={{ display: "grid", gridTemplateColumns: tmpl, background: hi ? C.orSoft : i % 2 ? C.soft : "#fff", opacity: o, transform: `translateY(${(1 - o) * 14}px)` }}>
            {r.map((c, j) => <div key={j} style={{ padding: pad, fontFamily: BN, fontSize: fs, fontWeight: j === 0 ? 700 : 500, color: C.ink, lineHeight: 1.3 }}>{cell(c)}</div>)}</div>; })}
      </div></div>
      <SrcLine t={p.s.source} d={v(p, 0.8)} />
    </Panel>
  );
};

/* stat: 1–3 big numbers counting up on the dark canvas */
const SStat: React.FC<P> = (p) => {
  const f = useCurrentFrame(); const { fps } = useVideoConfig(); const it: { value: number; pre?: string; suf?: string; label: string; dec?: number }[] = p.s.items || [];
  return (
    <AbsoluteFill style={{ alignItems: "center", justifyContent: "center", flexDirection: "column", padding: "0 110px" }}>
      <Rise d={2}><div style={{ fontFamily: BN, fontSize: 50, fontWeight: 700, color: "#fff", textAlign: "center", lineHeight: 1.3, ...WIDE }}>{p.s.head}</div></Rise>
      <div style={{ display: "flex", gap: 40, marginTop: 56 }}>
        {it.map((x, i) => { const at = stepAt(p, i, it.length, 0.08, 0.55); const o = pop(f, fps, at);
          return <div key={i} style={{ width: it.length > 2 ? 500 : 620, padding: "36px 30px", borderRadius: 30, background: i === 0 ? C.or : "rgba(255,255,255,.07)", border: "2px solid rgba(255,255,255,.12)", textAlign: "center", transform: `scale(${Math.min(1, o)})`, opacity: Math.min(1, o) }}>
            <div style={{ fontFamily: BN, fontSize: Math.min(it.length > 2 ? 84 : 104, Math.floor((it.length > 2 ? 440 : 560) / Math.max(4, ((x.pre || "") + fmt(x.value, x.dec ?? (x.value % 1 ? 1 : 0)) + (x.suf || "")).length * 0.8))), fontWeight: 800, whiteSpace: "nowrap", color: i === 0 ? C.ink : "#fff", lineHeight: 1.05, ...WIDE }}>{x.pre || ""}{fmt(countUp(f, at, x.value, 34), x.dec ?? (x.value % 1 ? 1 : 0))}{x.suf || ""}</div>
            <div style={{ fontFamily: BN, fontSize: 30, fontWeight: 600, color: i === 0 ? C.ink : "#C9CCD6", marginTop: 14, lineHeight: 1.3 }}>{x.label}</div></div>; })}
      </div>
      {p.s.source && <Rise d={v(p, 0.7)} style={{ marginTop: 40 }}><div style={{ fontFamily: BN, fontSize: 23, color: "#A8ACBA" }}>সূত্র: {p.s.source}</div></Rise>}
    </AbsoluteFill>
  );
};

/* routes: Dhaka on the left, destinations on the right, line width = share */
const SRoutes: React.FC<P> = (p) => {
  const f = useCurrentFrame(); const { fps } = useVideoConfig(); const it: { name: string; value: number; label?: string }[] = p.s.items || [];
  const max = Math.max(...it.map((x) => x.value), 1); const ox = 420, oy = 600; const top = 210, bot = 960;
  const y = (i: number) => (it.length === 1 ? (top + bot) / 2 : top + ((bot - top) * i) / (it.length - 1));
  return (
    <AbsoluteFill>
      <div style={{ position: "absolute", left: 110, top: 112 }}><Rise d={2}><div style={{ fontFamily: BN, fontSize: 48, fontWeight: 700, color: "#fff", ...WIDE }}>{p.s.head}</div></Rise></div>
      <svg width={1920} height={1080} style={{ position: "absolute", inset: 0 }}>
        {it.map((x, i) => { const at = stepAt(p, i, it.length, 0.08, 0.7); const g = interpolate(f, [at, at + 22], [0, 1], clamp); const tx = 1180, ty = y(i);
          const d = `M ${ox} ${oy} C ${ox + 300} ${oy}, ${tx - 320} ${ty}, ${tx} ${ty}`; const w = 3 + 26 * (x.value / max);
          return <path key={i} d={d} fill="none" stroke={i === 0 ? C.or : "rgba(255,255,255,.55)"} strokeWidth={w} strokeLinecap="round" pathLength={1} strokeDasharray="1 1" strokeDashoffset={1 - g} opacity={0.9} />; })}
      </svg>
      <div style={{ position: "absolute", left: ox - 150, top: oy - 70, width: 230, height: 140, borderRadius: 26, background: "#fff", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", transform: `scale(${Math.min(1, pop(f, fps, 4))})` }}>
        <Icon name="plane-takeoff" size={44} color={C.or} /><div style={{ fontFamily: BN, fontSize: 34, fontWeight: 700, color: C.ink }}>{p.s.from || "বাংলাদেশ"}</div></div>
      {it.map((x, i) => { const at = stepAt(p, i, it.length, 0.08, 0.7) + 18; const o = ent(f, fps, at);
        return <div key={i} style={{ position: "absolute", left: 1200, top: y(i) - 34, display: "flex", alignItems: "center", gap: 18, opacity: o, transform: `translateX(${(1 - o) * 20}px)` }}>
          <span style={{ fontFamily: BN, fontSize: 34, fontWeight: 700, color: i === 0 ? C.or : "#fff", minWidth: 250 }}>{x.name}</span>
          <span style={{ fontFamily: BN, fontSize: 32, fontWeight: 700, color: "#fff" }}>{x.label || fmt(countUp(f, at, x.value))}</span></div>; })}
      {p.s.source && <div style={{ position: "absolute", left: 110, bottom: 86, fontFamily: BN, fontSize: 22, color: "#A8ACBA" }}>সূত্র: {p.s.source}</div>}
    </AbsoluteFill>
  );
};

/* myth: wrong idea gets struck, the fact rises */
const SMyth: React.FC<P> = (p) => {
  const f = useCurrentFrame(); const { fps } = useVideoConfig(); const strike = interpolate(f, [v(p, 0.3), v(p, 0.38)], [0, 1], clamp); const fo = ent(f, fps, v(p, 0.4));
  return (
    <Panel style={{ justifyContent: "center" }}>
      <Kicker t={p.s.kicker || "ভুল ধারণা বনাম আসল কথা"} icon="lightbulb" color={C.or} />
      <div style={{ marginTop: 30, padding: "28px 34px", borderRadius: 24, background: C.rsoft, position: "relative" }}>
        <div style={{ display: "flex", gap: 16, alignItems: "center", fontFamily: BN, fontSize: 26, fontWeight: 700, color: C.red }}><Icon name="circle-x" size={30} color={C.red} />অনেকে ভাবেন</div>
        <div style={{ fontFamily: BN, fontSize: 40, fontWeight: 700, color: C.ink, marginTop: 10, lineHeight: 1.35, position: "relative", display: "inline-block" }}>{p.s.myth}
          <span style={{ position: "absolute", left: 0, top: "52%", height: 5, width: `${strike * 100}%`, background: C.red, borderRadius: 3 }} /></div>
      </div>
      <div style={{ marginTop: 26, padding: "28px 34px", borderRadius: 24, background: C.gsoft, opacity: fo, transform: `translateY(${(1 - fo) * 24}px)` }}>
        <div style={{ display: "flex", gap: 16, alignItems: "center", fontFamily: BN, fontSize: 26, fontWeight: 700, color: C.green }}><Icon name="circle-check" size={30} color={C.green} />আসল কথা</div>
        <div style={{ fontFamily: BN, fontSize: 38, fontWeight: 700, color: C.ink, marginTop: 10, lineHeight: 1.4 }}>{p.s.fact}</div>
      </div>
    </Panel>
  );
};

/* cards: 2–4 side-by-side cards (countries, visa types, options) */
const SCards: React.FC<P> = (p) => {
  const f = useCurrentFrame(); const { fps } = useVideoConfig(); const it: { t: string; icon?: string; tag?: string; lines?: string[]; good?: boolean }[] = p.s.items || [];
  return (
    <Panel style={{ padding: "40px 54px" }}>
      <Kicker t={p.s.kicker || "তুলনা"} icon="layout-grid" />
      <Head t={p.s.head} size={46} />
      <div style={{ display: "grid", gridTemplateColumns: `repeat(${Math.min(4, it.length)}, 1fr)`, gap: 22, flex: 1, minHeight: 0 }}>
        {it.map((x, i) => { const o = pop(f, fps, stepAt(p, i, it.length, 0.05, 0.75)); const col = x.good === false ? C.red : x.good ? C.green : [C.or, C.blue, C.teal, C.green][i % 4];
          return <div key={i} style={{ borderRadius: 24, border: `3px solid ${col}`, padding: "24px 24px", background: "#fff", transform: `scale(${Math.min(1, o)})`, opacity: Math.min(1, o), display: "flex", flexDirection: "column", gap: 12 }}>
            <div style={{ display: "flex", alignItems: "center", gap: 12 }}><span style={{ width: 56, height: 56, borderRadius: 16, background: col + "1A", display: "grid", placeItems: "center" }}><Icon name={x.icon || "globe"} size={32} color={col} /></span>
              <span style={{ fontFamily: BN, fontSize: 32, fontWeight: 700, color: C.ink, lineHeight: 1.2 }}>{x.t}</span></div>
            {x.tag && <span style={{ alignSelf: "flex-start", padding: "4px 14px", borderRadius: 12, background: col, color: "#fff", fontFamily: BN, fontSize: 22, fontWeight: 700 }}>{x.tag}</span>}
            {(x.lines || []).map((l, j) => <div key={j} style={{ display: "flex", gap: 10, alignItems: "flex-start", fontFamily: BN, fontSize: 25, color: C.txt, lineHeight: 1.35 }}><span style={{ marginTop: 12, flex: "none", width: 8, height: 8, borderRadius: 4, background: col }} />{l}</div>)}
          </div>; })}
      </div>
      <SrcLine t={p.s.source} d={v(p, 0.8)} />
    </Panel>
  );
};

/* site: a real public page screenshot (visa/<id>/img/<file>) with a pointer ring on it */
const SSite: React.FC<P> = (p) => {
  const f = useCurrentFrame(); const { fps } = useVideoConfig(); const o = ent(f, fps, 4); const marks: { x: number; y: number; t: string }[] = p.s.marks || [];
  const z = interpolate(f, [v(p, 0.2), v(p, 0.5)], [1, p.s.zoom || 1], clamp);
  return (
    <AbsoluteFill>
      <div style={{ position: "absolute", left: 110, top: 104 }}><Rise d={2}><div style={{ fontFamily: BN, fontSize: 42, fontWeight: 700, color: "#fff", ...WIDE }}>{p.s.head}</div></Rise></div>
      <div style={{ position: "absolute", left: 160, right: 160, top: 180, bottom: 110, borderRadius: 20, overflow: "hidden", background: "#fff", opacity: o, boxShadow: "0 40px 90px rgba(0,0,0,.5)" }}>
        <div style={{ height: 46, background: C.soft, display: "flex", alignItems: "center", gap: 10, padding: "0 18px", fontFamily: EN, fontSize: 20, color: C.mute }}><Icon name="lock" size={18} color={C.green} />{p.s.url}</div>
        <div style={{ position: "absolute", top: 46, left: 0, right: 0, bottom: 0, overflow: "hidden" }}>
          <div style={{ transformOrigin: `${(marks[0]?.x ?? 0.5) * 100}% ${(marks[0]?.y ?? 0.3) * 100}%`, transform: `scale(${z})`, width: "100%" }}>
            {p.s.img && <Img src={staticFile(`visa/${p.spec.id}/img/${p.s.img}`)} style={{ width: "100%", display: "block" }} />}
            {marks.map((m, i) => { const at = stepAt(p, i, marks.length, 0.25, 0.6); const r = pop(f, fps, at);
              return <div key={i} style={{ position: "absolute", left: `${m.x * 100}%`, top: `${m.y * 100}%`, transform: `translate(-50%,-50%) scale(${Math.min(1, r)})`, opacity: Math.min(1, r) }}>
                <div style={{ width: 90, height: 90, borderRadius: 45, border: `6px solid ${C.or}`, boxShadow: "0 0 0 8px rgba(255,90,31,.25)" }} />
                <div style={{ position: "absolute", left: 100, top: 14, whiteSpace: "nowrap", padding: "8px 16px", borderRadius: 12, background: C.ink, color: "#fff", fontFamily: BN, fontSize: 26, fontWeight: 700 }}>{bn(i + 1)}. {m.t}</div></div>; })}
          </div>
        </div>
      </div>
    </AbsoluteFill>
  );
};

const MAP: Record<string, React.FC<P>> = { bars: SBars, table: STable, stat: SStat, routes: SRoutes, myth: SMyth, cards: SCards, site: SSite, title: STitle, map: SMap, part: SPart, person: SPerson, split: SSplit, hub: SHub, warn: SWarn, tool: STool, steps: SSteps, recap: SRecap, outro: SOutro };
const SFX: Record<string, string> = { bars: "pop", table: "pop", stat: "chime", routes: "whoosh", myth: "pop", cards: "pop", site: "whoosh", map: "pop", part: "whoosh", person: "chime", split: "pop", hub: "chime", warn: "pop", tool: "pop", steps: "pop", recap: "chime", outro: "swell" };
const DARK = new Set(["title", "person", "hub", "outro", "stat", "routes", "site"]);

const SceneFade: React.FC<{ len: number; children: React.ReactNode }> = ({ len, children }) => {
  const f = useCurrentFrame(); const o = interpolate(f, [0, 10, len - 10, len], [0, 1, 1, 0], clamp);
  return <AbsoluteFill style={{ opacity: o }}>{children}</AbsoluteFill>;
};

export const VisaVideo: React.FC<{ spec: Spec; noAudio?: boolean }> = ({ spec, noAudio }) => {
  const f = useCurrentFrame();
  const lens = spec.scenes.map(sceneLen);
  const starts = lens.reduce<number[]>((a, _, i) => [...a, i ? a[i - 1] + lens[i - 1] : 15], []);
  const total = visaLen(spec);
  const busy = (fr: number) => spec.scenes.some((s, i) => fr >= starts[i] + LEAD - 6 && fr <= starts[i] + LEAD + s.frames + 4);
  const si = Math.max(0, starts.reduce((a, st, i) => (f >= st ? i : a), 0));
  return (
    <AbsoluteFill style={{ background: `radial-gradient(110% 90% at 85% 10%, ${C.ink3} 0%, ${C.ink} 60%)` }}>
      {/* faint world grid of dots */}
      <AbsoluteFill style={{ opacity: 0.1, backgroundImage: "radial-gradient(rgba(255,255,255,.9) 1.4px, transparent 1.6px)", backgroundSize: "34px 34px", transform: `translateX(${-(f * 0.15) % 34}px)` }} />
      {spec.scenes.map((s, i) => {
        const Sc = MAP[s.type] || SSteps; const len = lens[i];
        return (
          <Sequence key={i} from={starts[i]} durationInFrames={len}>
            <SceneFade len={len}><Sc s={s} spec={spec} vo={s.frames} /></SceneFade>
            {!noAudio && <Sequence from={LEAD}><Audio src={staticFile(`visa/${spec.id}/vo/${String(i + 1).padStart(2, "0")}.mp3`)} /></Sequence>}
            {!noAudio && <Sequence from={0}><Audio src={staticFile(`visa/_brand/${i === 0 ? "swell" : SFX[s.type] || "whoosh"}.mp3`)} volume={0.16} /></Sequence>}
          </Sequence>
        );
      })}
      {/* top bar */}
      <div style={{ position: "absolute", left: 110, right: 110, top: 28, height: 50, display: "flex", alignItems: "center", gap: 20 }}>
        <Img src={staticFile("visa/_brand/aiu-logo-dark.svg")} style={{ height: 34 }} />
        <span style={{ width: 2, height: 30, background: "rgba(255,255,255,.2)" }} />
        <span style={{ fontFamily: BN, fontSize: 24, color: "#A8ACBA", whiteSpace: "nowrap" }}>পাঠ {bn(spec.lessonNo)} · {spec.title}</span>
        <div style={{ marginLeft: "auto", width: 260, height: 6, borderRadius: 3, background: "rgba(255,255,255,.12)", overflow: "hidden" }}><div style={{ width: `${(100 * f) / total}%`, height: "100%", background: C.or }} /></div>
      </div>
      {/* the line required on every screen */}
      <div style={{ position: "absolute", left: 0, right: 0, bottom: 30, display: "flex", justifyContent: "center" }}>
        <div style={{ display: "inline-flex", alignItems: "center", gap: 10, padding: "6px 18px", borderRadius: 14, background: DARK.has(spec.scenes[si]?.type) ? "rgba(255,255,255,.06)" : "rgba(20,21,27,.75)", fontFamily: BN, fontSize: 22, color: "#C9CCD6" }}>
          <Icon name="info" size={20} color={C.or} />{DISCLAIMER}</div>
      </div>
      {!noAudio && <Audio src={staticFile("visa/_brand/music.mp3")} volume={(fr) => (busy(fr) ? 0.035 : 0.1) * interpolate(fr, [0, 30, total - 60, total], [0, 1, 1, 0], clamp)} />}
    </AbsoluteFill>
  );
};
