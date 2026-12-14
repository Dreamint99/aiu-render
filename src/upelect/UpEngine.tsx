// AI University — "ইউপি নির্বাচন: চেয়ারম্যান-মেম্বারের নিয়ম, ক্ষমতা ও দায়িত্ব" lesson video engine (2026-12-14), forked from src/upelect/GovEngine.tsx.
// Extra scenes: law (section card), split (যোগ্যতা/অযোগ্যতা), structure (UP diagram), powers, case (fictional check), secret.
// A "screen recording" of REAL screenshots of official public government pages (captured by scripts/govsvc_capture.mjs — public
// pages only, nothing typed or submitted there): browser window, URL typed into the address bar, cursor that moves and clicks,
// camera that zooms to numbered marks with a spotlight, Bangla label strip, demo-data overlays (clearly fake, "উদাহরণ" tag),
// masks for anything personal. Plus step checklist, fee table, document list, warning, quiz, recap and outro scenes.
// Every frame carries the line "এটি সরকারি অ্যাপ/সাইট নয় …"; browser scenes show the screenshot date + site.
// Spec: src/upelect/specs/<id>.json (written by scripts/govsvc_specs.py, timed by scripts/govsvc_make.py).
import React from "react";
import { AbsoluteFill, Audio, Img, Sequence, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig, Easing, delayRender, continueRender } from "remotion";
import * as Lucide from "lucide-react";

export const C = { bg0: "#020F24", bg1: "#062B5A", ink: "#0B1430", txt: "#1C2440", mute: "#5B6382", line: "#E2E7F1", brand: "#0050ED", brand2: "#3D8BFF",
  soft: "#EAF1FF", gold: "#FFB21E", goldSoft: "#FFF4DA", green: "#0E9F6E", gsoft: "#E4F7EF", red: "#E5484D", rsoft: "#FDECEC", white: "#FFFFFF" };
const BN = "Anek", EN = "Montserrat";
if (typeof document !== "undefined") {
  for (const [n, u] of [["Anek", "fonts/AnekBangla.ttf"], ["Montserrat", "fonts/Montserrat.ttf"]]) {
    const h = delayRender(`font ${n}`);
    const f = new FontFace(n, `url(${staticFile(u)})`, { weight: "100 900" });
    f.load().then(() => { document.fonts.add(f); continueRender(h); }).catch(() => continueRender(h));
  }
}
const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const ease = Easing.bezier(0.16, 1, 0.3, 1);
const inout = Easing.bezier(0.65, 0, 0.35, 1);
export const bn = (n: number | string) => String(n).replace(/\d/g, (d) => "০১২৩৪৫৬৭৮৯"[+d]);
const ent = (f: number, fps: number, d: number, dur = 22) => spring({ frame: f - d, fps, config: { damping: 200 }, durationInFrames: dur });
const pop = (f: number, fps: number, d: number) => spring({ frame: f - d, fps, config: { damping: 12, mass: 0.6 } });
const isBn = (s: string) => /[ঀ-৿]/.test(s || "");
const fam = (s: string) => (isBn(s) ? BN : EN);
const MON = ["জানুয়ারি", "ফেব্রুয়ারি", "মার্চ", "এপ্রিল", "মে", "জুন", "জুলাই", "আগস্ট", "সেপ্টেম্বর", "অক্টোবর", "নভেম্বর", "ডিসেম্বর"];
export const bnDate = (iso: string) => { const [y, m, d] = (iso || "").split("-").map(Number); return y ? `${bn(d)} ${MON[m - 1]} ${bn(y)}` : ""; };
export const DISCLAIMER = "এটি সরকারি কোর্স নয়, শিক্ষামূলক উদ্দেশ্যে তৈরি — অফিসিয়াল তথ্যের জন্য আইন ও নির্বাচন কমিশনের সাইট দেখুন";

export const Icon: React.FC<{ name?: string; size?: number; color?: string; sw?: number }> = ({ name, size = 30, color = C.brand, sw = 2 }) => {
  const key = String(name || "circle-check").split("-").map((x) => x[0].toUpperCase() + x.slice(1)).join("");
  const I: any = (Lucide as any)[key] || (Lucide as any)[key + "Icon"] || Lucide.CircleCheck;
  return <I size={size} color={color} strokeWidth={sw} />;
};

export type Box = [number, number, number, number];
export type Mark = { n?: number; box: Box; label: string; at: number; click?: boolean; zoom?: number };
export type Fill = { box: Box; text: string; at: number };
export type Scene = { type: string; vo: string; frames: number; hold?: number; [k: string]: any };
export type Spec = { id: string; course: string; lessonNo: string; title: string; next?: string; site: string; act?: string; shotDate: string; sources: { t: string; url: string }[]; scenes: Scene[] };
export const LEAD = 12, TAIL = 18;
export const sceneLen = (s: Scene) => LEAD + s.frames + (s.hold || 0) + TAIL;
export const upLen = (spec: Spec) => spec.scenes.reduce((n, s) => n + sceneLen(s), 15) + 30;
type P = { s: Scene; spec: Spec; vo: number };
const v = (p: P, x: number) => LEAD + p.vo * x;

/* ---------- small pieces ---------- */
const Rise: React.FC<{ d: number; children: React.ReactNode; style?: React.CSSProperties; y?: number }> = ({ d, children, style, y = 34 }) => {
  const f = useCurrentFrame(); const { fps } = useVideoConfig(); const s = ent(f, fps, d);
  return <div style={{ opacity: s, transform: `translateY(${(1 - s) * y}px)`, ...style }}>{children}</div>;
};
const Panel: React.FC<{ children: React.ReactNode; style?: React.CSSProperties }> = ({ children, style }) => (
  <div style={{ position: "absolute", left: 120, right: 120, top: 120, bottom: 120, background: C.white, borderRadius: 30, boxShadow: "0 40px 100px rgba(0,0,0,.35)", padding: "54px 72px", display: "flex", flexDirection: "column", ...style }}>{children}</div>
);
const Kicker: React.FC<{ t: string; color?: string; icon?: string }> = ({ t, color = C.brand, icon }) => (
  <Rise d={2}><span style={{ display: "inline-flex", alignItems: "center", gap: 10, padding: "8px 20px", borderRadius: 40, background: color + "18", color, fontFamily: BN, fontSize: 28, fontWeight: 700 }}>{icon && <Icon name={icon} size={28} color={color} />}{t}</span></Rise>
);
const Head: React.FC<{ t: string; size?: number; color?: string; d?: number }> = ({ t, size = 56, color = C.ink, d = 6 }) => (
  <Rise d={d} style={{ marginTop: 18, marginBottom: 30 }}><div style={{ fontFamily: BN, fontSize: size, fontWeight: 800, color, lineHeight: 1.28 }}>{t}</div></Rise>
);
const SrcLine: React.FC<{ src?: string; date?: string; dark?: boolean }> = ({ src, date, dark }) => !src ? null : (
  <div style={{ marginTop: "auto", paddingTop: 18, display: "flex", alignItems: "center", gap: 12, fontFamily: BN, fontSize: 23, color: dark ? "#B8C6E6" : C.mute }}>
    <Icon name="link" size={22} color={dark ? "#B8C6E6" : C.mute} /> সূত্র: <span style={{ fontFamily: EN, fontWeight: 600 }}>{src}</span>{date && <> · দেখা হয়েছে {bnDate(date)}</>}
  </div>
);

/* ---------- the browser "screen recording" ---------- */
const VW = 1440;                                   // capture viewport width (css px)
const WIN = { x: 110, y: 96, w: 1700, h: 860 };    // browser window on the canvas
const BAR = 64;                                    // tab + address bar height
const CW = WIN.w, CH = WIN.h - BAR;
const S0 = CW / VW;                                // css px → canvas px at zoom 1
type Cam = { z: number; cx: number; cy: number };
function camFor(m: Mark | null, H: number): Cam {
  if (!m) return { z: 1, cx: VW / 2, cy: CH / S0 / 2 };
  const [x, y, w, h] = m.box;
  const z = m.zoom ?? Math.max(1.15, Math.min(2.1, Math.min((CW * 0.55) / (w * S0), (CH * 0.42) / (h * S0))));
  return { z, cx: x + w / 2, cy: y + h / 2 };
}
function fit(c: Cam, H: number): Cam {
  const hw = VW / 2 / c.z, hh = CH / S0 / 2 / c.z;
  return { z: c.z, cx: Math.min(Math.max(c.cx, hw), VW - hw), cy: Math.max(hh, Math.min(c.cy, Math.max(hh, H - hh))) };
}
const lerp = (a: number, b: number, k: number) => a + (b - a) * k;

export const SBrowser: React.FC<P> = (p) => {
  const { s, spec } = p; const f = useCurrentFrame(); const { fps } = useVideoConfig();
  const H: number = s.H || 900;
  const marks: Mark[] = (s.marks || []).map((m: Mark, i: number) => ({ n: i + 1, ...m }));
  const fills: Fill[] = s.fills || [];
  const url: string = s.url || "";
  // window + url typing + page load
  const winIn = ent(f, fps, 0, 20);
  const typeEnd = 6 + Math.min(34, url.length * 0.7);
  const typed = url.slice(0, Math.round(url.length * interpolate(f, [6, typeEnd], [0, 1], clamp)));
  const load = interpolate(f, [typeEnd + 2, typeEnd + 16], [0, 1], clamp);
  // camera: which mark is active
  const T = marks.map((m) => v(p, m.at));
  let idx = -1; for (let i = 0; i < T.length; i++) if (f >= T[i]) idx = i;
  const back = s.zoomOut !== false && marks.length > 0 && f > v(p, 0.97);  // zoom back to overview at the very end
  const tgt = (i: number) => fit(i < 0 ? camFor(null, H) : camFor(marks[i], H), H);
  const prev = tgt(idx - 1), cur = back ? tgt(-1) : tgt(idx);
  const k = interpolate(f, [back ? v(p, 0.97) : idx >= 0 ? T[idx] : 0, (back ? v(p, 0.97) : idx >= 0 ? T[idx] : 0) + 22], [0, 1], { ...clamp, easing: inout });
  const cam: Cam = idx < 0 && !back ? cur : { z: lerp(prev.z, cur.z, k), cx: lerp(prev.cx, cur.cx, k), cy: lerp(prev.cy, cur.cy, k) };
  const sc = S0 * cam.z;
  const ox = CW / 2 - cam.cx * sc, oy = CH / 2 - cam.cy * sc;
  const toScr = (bx: number, by: number) => ({ x: ox + bx * sc, y: oy + by * sc });
  const m = idx >= 0 && !back ? marks[idx] : null;
  const mo = m ? interpolate(f, [T[idx] + 14, T[idx] + 24], [0, 1], clamp) : 0;
  // cursor: glides from the previous mark (or the middle) to the active mark
  const cpos = (i: number) => (i < 0 ? { x: CW * 0.55, y: CH * 0.6 } : (() => { const b = marks[i].box; return toScr(b[0] + Math.min(b[2] * 0.5, 60), b[1] + b[3] * 0.55); })());
  const cA = cpos(idx - 1), cB = cpos(idx);
  const ck = idx >= 0 ? interpolate(f, [T[idx] + 4, T[idx] + 26], [0, 1], { ...clamp, easing: inout }) : 0;
  const cx = lerp(cA.x, cB.x, ck), cy = lerp(cA.y, cB.y, ck);
  const clickAt = m && m.click ? T[idx] + 28 : -999;
  const ripple = interpolate(f, [clickAt, clickAt + 14], [1, 0], clamp);
  const img = staticFile(`upelect/${spec.id}/shots/${s.img}`);
  const host = (url.match(/^https?:\/\/([^/]+)/) || [])[1] || spec.site;
  return (
    <AbsoluteFill>
      <div style={{ position: "absolute", left: WIN.x, top: WIN.y, width: WIN.w, height: WIN.h, borderRadius: 18, overflow: "hidden", background: "#fff", boxShadow: "0 50px 120px rgba(0,0,0,.55), 0 0 0 1px rgba(255,255,255,.08)", opacity: winIn, transform: `translateY(${(1 - winIn) * 40}px) scale(${0.97 + 0.03 * winIn})` }}>
        {/* chrome */}
        <div style={{ height: BAR, background: "#EEF1F6", borderBottom: "1px solid #D9DEE8", display: "flex", alignItems: "center", gap: 16, padding: "0 20px" }}>
          <div style={{ display: "flex", gap: 9 }}>{["#FF5F57", "#FEBC2E", "#28C840"].map((c) => <span key={c} style={{ width: 14, height: 14, borderRadius: 7, background: c }} />)}</div>
          <div style={{ color: "#8A93A8", display: "flex", gap: 14 }}><Icon name="arrow-left" size={22} color="#8A93A8" /><Icon name="arrow-right" size={22} color="#C0C6D2" /><Icon name="rotate-cw" size={20} color="#8A93A8" /></div>
          <div style={{ flex: 1, height: 42, borderRadius: 22, background: "#fff", border: "1px solid #D5DBE6", display: "flex", alignItems: "center", gap: 10, padding: "0 18px", fontFamily: EN, fontSize: 21, color: "#3A4256" }}>
            <Icon name="lock" size={18} color={C.green} />
            <span>{typed.replace(/^https?:\/\//, "").split(host).length > 1 && typed.length >= url.length * 0.99
              ? <>{typed.replace(/^https?:\/\//, "").split(host)[0]}<b style={{ color: C.ink, background: C.goldSoft, borderRadius: 6, padding: "0 4px" }}>{host}</b>{typed.replace(/^https?:\/\//, "").split(host).slice(1).join(host)}</>
              : typed.replace(/^https?:\/\//, "")}</span>
            {f < typeEnd + 2 && <span style={{ width: 2, height: 24, background: C.ink, opacity: Math.floor(f / 7) % 2 ? 1 : 0.15 }} />}
          </div>
          <div style={{ display: "flex", alignItems: "center", gap: 8, padding: "6px 14px", borderRadius: 18, background: "#fff", border: "1px solid #D5DBE6", fontFamily: BN, fontSize: 19, color: C.mute }}>
            <Icon name="camera" size={18} color={C.mute} /> স্ক্রিনশট: {bnDate(spec.shotDate)}
          </div>
        </div>
        {load < 1 && <div style={{ position: "absolute", left: 0, top: BAR - 3, height: 3, width: `${load * 100}%`, background: C.brand }} />}
        {/* page */}
        <div style={{ position: "absolute", left: 0, top: BAR, width: CW, height: CH, overflow: "hidden", background: "#fff" }}>
          <div style={{ position: "absolute", left: ox, top: oy, width: VW * sc, height: H * sc, opacity: load }}>
            <Img src={img} style={{ width: "100%", height: "100%", display: "block" }} />
            {(s.masks || []).map((b: Box, i: number) => <div key={i} style={{ position: "absolute", left: b[0] * sc, top: b[1] * sc, width: b[2] * sc, height: b[3] * sc, background: "repeating-linear-gradient(135deg,#C9CFDB 0 10px,#DDE2EB 10px 20px)", borderRadius: 6 }} />)}
            {fills.map((fl, i) => { const t0 = v(p, fl.at); const n = Math.round(fl.text.length * interpolate(f, [t0, t0 + Math.max(14, fl.text.length * 1.3)], [0, 1], clamp)); if (f < t0) return null;
              return <div key={i} style={{ position: "absolute", left: fl.box[0] * sc, top: fl.box[1] * sc, width: fl.box[2] * sc, height: fl.box[3] * sc, display: "flex", alignItems: "center", gap: 6 * sc, padding: `0 ${8 * sc}px`, background: "rgba(255,244,218,.96)", border: `${1.5 * sc}px dashed ${C.gold}`, borderRadius: 4 * sc, fontFamily: fam(fl.text), fontSize: Math.min(15, fl.box[3] * 0.55) * sc, color: "#1C2440", overflow: "hidden", whiteSpace: "nowrap" }}>
                <span style={{ flex: "none", fontFamily: BN, fontSize: 10 * sc, fontWeight: 700, color: "#fff", background: C.gold, borderRadius: 3 * sc, padding: `0 ${4 * sc}px` }}>উদাহরণ</span>{fl.text.slice(0, n)}</div>; })}
          </div>
          {/* spotlight + ring + number badge on the active mark */}
          {m && (() => { const a = toScr(m.box[0] - 8, m.box[1] - 8); const w = (m.box[2] + 16) * sc, h = (m.box[3] + 16) * sc;
            return <>
              <svg width={CW} height={CH} style={{ position: "absolute", inset: 0, opacity: mo * 0.9 }}>
                <defs><mask id="hole"><rect width={CW} height={CH} fill="#fff" /><rect x={a.x} y={a.y} width={w} height={h} rx={12} fill="#000" /></mask></defs>
                <rect width={CW} height={CH} fill="rgba(2,15,36,.42)" mask="url(#hole)" />
              </svg>
              <div style={{ position: "absolute", left: a.x, top: a.y, width: w, height: h, borderRadius: 12, border: `4px solid ${C.gold}`, boxShadow: `0 0 0 ${6 + 4 * Math.sin(f / 6)}px ${C.gold}33`, opacity: mo }} />
              <div style={{ position: "absolute", left: a.x - 26, top: a.y - 26, width: 52, height: 52, borderRadius: 26, background: C.gold, color: C.ink, display: "grid", placeItems: "center", fontFamily: BN, fontSize: 30, fontWeight: 800, boxShadow: "0 6px 16px rgba(0,0,0,.3)", transform: `scale(${pop(f, fps, T[idx] + 14)})` }}>{bn(m.n || idx + 1)}</div>
            </>; })()}
          {/* cursor */}
          {idx >= 0 && !back && <div style={{ position: "absolute", left: cx, top: cy, zIndex: 9 }}>
            {ripple > 0 && <div style={{ position: "absolute", left: -28, top: -28, width: 56, height: 56, borderRadius: 28, border: `3px solid ${C.brand}`, opacity: ripple, transform: `scale(${1.7 - ripple * 0.7})` }} />}
            <svg width="34" height="38" viewBox="0 0 30 34" style={{ position: "absolute", left: -3, top: -2, filter: "drop-shadow(0 3px 4px rgba(0,0,0,.35))", transform: `scale(${clickAt > 0 && f >= clickAt && f < clickAt + 5 ? 0.86 : 1})` }}><path d="M3 2 L3 26 L9 20 L13 30 L18 28 L14 18 L22 18 Z" fill="#fff" stroke="#111" strokeWidth="2" strokeLinejoin="round" /></svg>
          </div>}
        </div>
      </div>
      {/* label strip under the window */}
      {m && <div style={{ position: "absolute", left: WIN.x + 40, right: WIN.x + 40, top: WIN.y + WIN.h - 120, display: "flex", justifyContent: "center", opacity: mo, transform: `translateY(${(1 - mo) * 18}px)` }}>
        <div style={{ display: "flex", alignItems: "center", gap: 18, maxWidth: 1400, padding: "16px 30px 18px 18px", borderRadius: 20, background: "rgba(2,15,36,.93)", boxShadow: "0 20px 50px rgba(0,0,0,.4)", border: `2px solid ${C.gold}` }}>
          <span style={{ flex: "none", width: 54, height: 54, borderRadius: 27, background: C.gold, color: C.ink, display: "grid", placeItems: "center", fontFamily: BN, fontSize: 30, fontWeight: 800 }}>{bn(m.n || idx + 1)}</span>
          <span style={{ fontFamily: BN, fontSize: 38, fontWeight: 600, color: "#fff", lineHeight: 1.35 }}>{m.label}</span>
        </div>
      </div>}
    </AbsoluteFill>
  );
};

/* ---------- other scenes ---------- */
const STitle: React.FC<P> = ({ spec, s }) => {
  const f = useCurrentFrame(); const { fps } = useVideoConfig();
  return (
    <AbsoluteFill>
      <div style={{ position: "absolute", right: 120, top: 210, width: 640, height: 520, transform: `rotate(-4deg) translateY(${(1 - ent(f, fps, 8, 30)) * 60}px)`, opacity: ent(f, fps, 8, 30) }}>
        {s.img && <div style={{ position: "absolute", inset: 0, borderRadius: 18, overflow: "hidden", boxShadow: "0 40px 90px rgba(0,0,0,.55)", border: "1px solid rgba(255,255,255,.15)" }}>
          <div style={{ height: 40, background: "#EEF1F6", display: "flex", alignItems: "center", gap: 7, padding: "0 14px" }}>{["#FF5F57", "#FEBC2E", "#28C840"].map((c) => <span key={c} style={{ width: 10, height: 10, borderRadius: 5, background: c }} />)}
            <span style={{ marginLeft: 12, fontFamily: EN, fontSize: 15, color: "#555" }}>{spec.site}</span></div>
          <Img src={staticFile(`upelect/${spec.id}/shots/${s.img}`)} style={{ width: "100%", display: "block" }} /></div>}
      </div>
      <div style={{ position: "absolute", left: 130, top: 220, width: 980 }}>
        <Rise d={2}><span style={{ display: "inline-flex", alignItems: "center", gap: 10, padding: "10px 22px", borderRadius: 40, background: "rgba(255,178,30,.14)", color: C.gold, fontFamily: BN, fontSize: 30, fontWeight: 700 }}><Icon name="landmark" size={30} color={C.gold} /> পাঠ {bn(spec.lessonNo)}</span></Rise>
        <Rise d={8} style={{ marginTop: 28 }}><div style={{ fontFamily: BN, fontSize: 86, fontWeight: 800, color: "#fff", lineHeight: 1.22 }}>{spec.title}</div></Rise>
        <Rise d={16} style={{ marginTop: 26 }}><div style={{ fontFamily: BN, fontSize: 34, color: "#B8C6E6" }}>{spec.course}</div></Rise>
        <Rise d={24} style={{ marginTop: 40 }}><div style={{ display: "inline-flex", alignItems: "center", gap: 12, padding: "14px 22px", borderRadius: 16, background: "rgba(255,255,255,.07)", border: "1px solid rgba(255,255,255,.14)", fontFamily: BN, fontSize: 27, color: "#DCE6FA" }}>
          <Icon name="shield-check" size={28} color={C.green} /> সূত্র: <b style={{ fontFamily: BN, color: "#fff" }}>{spec.act || spec.site}</b></div></Rise>
      </div>
    </AbsoluteFill>
  );
};

const SSteps: React.FC<P> = (p) => {
  const f = useCurrentFrame(); const { fps } = useVideoConfig(); const it: { t: string; d?: string; icon?: string }[] = p.s.items || [];
  return (
    <Panel>
      <Kicker t={p.s.kicker || "ধাপে ধাপে"} icon="list-checks" />
      <Head t={p.s.head} />
      <div style={{ display: "flex", flexDirection: "column", gap: it.length > 5 ? 14 : 22 }}>
        {it.map((x, i) => { const at = v(p, 0.04 + (0.8 * i) / Math.max(1, it.length)); const o = interpolate(f, [at, at + 10], [0, 1], clamp); const done = f > at + 16;
          return <div key={i} style={{ display: "flex", alignItems: "center", gap: 24, opacity: 0.25 + 0.75 * o, transform: `translateX(${(1 - o) * 24}px)` }}>
            <div style={{ flex: "none", width: 64, height: 64, borderRadius: 32, background: done ? C.green : C.soft, display: "grid", placeItems: "center", transform: `scale(${done ? Math.min(1.08, pop(f, fps, at + 16)) : 1})` }}>
              {done ? <Icon name="check" size={36} color="#fff" sw={3} /> : <span style={{ fontFamily: BN, fontSize: 30, fontWeight: 800, color: C.brand }}>{bn(i + 1)}</span>}</div>
            <div style={{ flex: "none", width: 56, height: 56, borderRadius: 14, background: C.soft, display: "grid", placeItems: "center" }}><Icon name={x.icon || "circle-dot"} size={30} /></div>
            <div><div style={{ fontFamily: BN, fontSize: it.length > 5 ? 34 : 38, fontWeight: 700, color: C.ink, lineHeight: 1.3 }}>{x.t}</div>{x.d && <div style={{ fontFamily: BN, fontSize: 26, color: C.mute, lineHeight: 1.4 }}>{x.d}</div>}</div>
          </div>; })}
      </div>
      <SrcLine src={p.s.src} date={p.spec.shotDate} />
    </Panel>
  );
};

const SFees: React.FC<P> = (p) => {
  const f = useCurrentFrame(); const cols: string[] = p.s.cols || []; const rows: string[][] = p.s.rows || [];
  const hi: number = p.s.hiRow ?? -1;
  return (
    <Panel>
      <Kicker t={p.s.kicker || "অফিসিয়াল ফি"} icon="receipt" color={C.green} />
      <Head t={p.s.head} size={46} />
      <div style={{ flex: "none", borderRadius: 18, overflow: "hidden", border: `2px solid ${C.line}` }}>
        <div style={{ display: "grid", gridTemplateColumns: `1.6fr ${cols.slice(1).map(() => "1fr").join(" ")}`, background: C.ink }}>
          {cols.map((c, i) => <div key={i} style={{ padding: "16px 22px", fontFamily: BN, fontSize: 27, fontWeight: 700, color: "#fff", textAlign: i ? "center" : "left" }}>{c}</div>)}
        </div>
        {rows.map((r, ri) => { const at = v(p, 0.05 + (0.75 * ri) / Math.max(1, rows.length)); const o = interpolate(f, [at, at + 10], [0, 1], clamp); const h = ri === hi && f > v(p, p.s.hiAt ?? 0.85);
          return <div key={ri} style={{ display: "grid", gridTemplateColumns: `1.6fr ${cols.slice(1).map(() => "1fr").join(" ")}`, background: h ? C.goldSoft : ri % 2 ? "#F7F9FD" : "#fff", opacity: o, borderTop: `1px solid ${C.line}`, outline: h ? `3px solid ${C.gold}` : "none", outlineOffset: -3 }}>
            {r.map((c, i) => <div key={i} style={{ padding: rows.length > 4 ? "10px 22px" : "13px 22px", fontFamily: BN, fontSize: i ? 30 : 27, fontWeight: i ? 700 : 500, color: i ? C.ink : C.txt, textAlign: i ? "center" : "left" }}>{c}</div>)}
          </div>; })}
      </div>
      {p.s.note && <Rise d={v(p, 0.82)} style={{ marginTop: 18 }}><div style={{ fontFamily: BN, fontSize: p.s.note.length > 160 ? 21 : 25, color: C.mute, lineHeight: 1.45 }}>{p.s.note}</div></Rise>}
      <SrcLine src={p.s.src} date={p.spec.shotDate} />
    </Panel>
  );
};

const SDocs: React.FC<P> = (p) => {
  const f = useCurrentFrame(); const { fps } = useVideoConfig(); const it: { t: string; icon?: string; d?: string }[] = p.s.items || [];
  const cols = it.length > 6 ? 3 : 2;
  return (
    <Panel>
      <Kicker t={p.s.kicker || "যা যা লাগবে"} icon="folder-open" color={C.brand} />
      <Head t={p.s.head} size={50} />
      <div style={{ display: "grid", gridTemplateColumns: `repeat(${cols}, 1fr)`, gap: 20 }}>
        {it.map((x, i) => { const at = v(p, 0.04 + (0.8 * i) / Math.max(1, it.length)); const o = ent(f, fps, at);
          return <div key={i} style={{ display: "flex", alignItems: "center", gap: 18, padding: "18px 22px", borderRadius: 18, background: "#F7F9FD", border: `1.5px solid ${C.line}`, opacity: o, transform: `translateY(${(1 - o) * 20}px)` }}>
            <div style={{ flex: "none", width: 60, height: 60, borderRadius: 16, background: C.soft, display: "grid", placeItems: "center" }}><Icon name={x.icon || "file-text"} size={32} /></div>
            <div><div style={{ fontFamily: BN, fontSize: 29, fontWeight: 700, color: C.ink, lineHeight: 1.3 }}>{x.t}</div>{x.d && <div style={{ fontFamily: BN, fontSize: 23, color: C.mute }}>{x.d}</div>}</div>
          </div>; })}
      </div>
      <SrcLine src={p.s.src} date={p.spec.shotDate} />
    </Panel>
  );
};

const SWarn: React.FC<P> = (p) => {
  const f = useCurrentFrame(); const { fps } = useVideoConfig(); const it: { t: string; fix?: string }[] = p.s.items || [];
  const fraud = p.s.kind === "fraud";
  return (
    <Panel style={{ background: "#FFFDFB", border: `4px solid ${C.red}` }}>
      <Kicker t={p.s.kicker || (fraud ? "প্রতারণা থেকে সাবধান" : "সাধারণ ভুল")} icon="triangle-alert" color={C.red} />
      <Head t={p.s.head} size={50} />
      <div style={{ display: "flex", flexDirection: "column", gap: 18 }}>
        {it.map((x, i) => { const at = v(p, 0.05 + (0.78 * i) / Math.max(1, it.length)); const o = ent(f, fps, at);
          return <div key={i} style={{ display: "flex", gap: 20, alignItems: "flex-start", opacity: o, transform: `translateX(${(1 - o) * -24}px)` }}>
            <div style={{ flex: "none", width: 52, height: 52, borderRadius: 26, background: C.rsoft, display: "grid", placeItems: "center", transform: `scale(${Math.min(1, pop(f, fps, at))})` }}><Icon name="x" size={30} color={C.red} sw={3} /></div>
            <div><div style={{ fontFamily: BN, fontSize: 33, fontWeight: 700, color: C.ink, lineHeight: 1.35 }}>{x.t}</div>
              {x.fix && <div style={{ display: "flex", gap: 10, alignItems: "center", marginTop: 6, fontFamily: BN, fontSize: 27, color: C.green }}><Icon name="circle-check" size={26} color={C.green} />{x.fix}</div>}</div>
          </div>; })}
      </div>
      <SrcLine src={p.s.src} date={p.spec.shotDate} />
    </Panel>
  );
};

const SQuiz: React.FC<P> = (p) => {
  const f = useCurrentFrame(); const { fps } = useVideoConfig(); const ans = p.s.type === "quizA"; const o: string[] = p.s.o || [];
  const hold = p.s.hold || 0; const left = Math.max(0, Math.ceil((LEAD + p.vo + hold - f) / fps));
  return (
    <Panel>
      <div style={{ display: "flex", alignItems: "center" }}><Kicker t={ans ? "উত্তর" : "নিজে যাচাই করুন"} icon={ans ? "circle-check" : "circle-help"} color={ans ? C.green : C.brand} />
        {!ans && hold > 0 && f > LEAD + p.vo && <div style={{ marginLeft: "auto", width: 86, height: 86, borderRadius: 43, border: `6px solid ${C.gold}`, display: "grid", placeItems: "center", fontFamily: BN, fontSize: 40, fontWeight: 800, color: C.ink }}>{bn(left)}</div>}</div>
      <Head t={p.s.q} size={46} />
      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 20 }}>
        {o.map((x, i) => { const at = ans ? 0 : v(p, 0.2 + 0.15 * i); const e = ent(f, fps, at); const ok = ans && i === p.s.a; const bad = ans && i !== p.s.a;
          return <div key={i} style={{ display: "flex", gap: 18, alignItems: "center", padding: "22px 26px", borderRadius: 18, border: `3px solid ${ok ? C.green : C.line}`, background: ok ? C.gsoft : "#fff", opacity: e * (bad ? 0.45 : 1) }}>
            <span style={{ flex: "none", width: 50, height: 50, borderRadius: 25, background: ok ? C.green : C.soft, color: ok ? "#fff" : C.brand, display: "grid", placeItems: "center", fontFamily: BN, fontSize: 28, fontWeight: 800 }}>{"কখগঘ"[i]}</span>
            <span style={{ fontFamily: BN, fontSize: 32, fontWeight: 600, color: C.ink, lineHeight: 1.3 }}>{x}</span></div>; })}
      </div>
      {ans && p.s.ex && <Rise d={10} style={{ marginTop: 26 }}><div style={{ display: "flex", gap: 14, padding: "18px 24px", borderRadius: 16, background: C.goldSoft, fontFamily: BN, fontSize: 29, color: C.ink, lineHeight: 1.45 }}><Icon name="lightbulb" size={30} color="#B7791F" />{p.s.ex}</div></Rise>}
    </Panel>
  );
};

const SRecap: React.FC<P> = (p) => {
  const f = useCurrentFrame(); const { fps } = useVideoConfig(); const it: string[] = p.s.items || [];
  return (
    <Panel>
      <Kicker t="মনে রাখুন" icon="bookmark-check" color={C.green} />
      <Head t={p.s.head || "আজ যা শিখলাম"} />
      <div style={{ display: "grid", gridTemplateColumns: it.length > 3 ? "1fr 1fr" : "1fr", gap: 20 }}>
        {it.map((x, i) => { const at = v(p, 0.05 + (0.8 * i) / Math.max(1, it.length)); const o = ent(f, fps, at);
          return <div key={i} style={{ display: "flex", gap: 16, alignItems: "center", padding: "20px 24px", borderRadius: 18, background: C.gsoft, opacity: o, transform: `scale(${0.96 + 0.04 * o})` }}>
            <Icon name="circle-check" size={34} color={C.green} /><span style={{ fontFamily: BN, fontSize: 31, fontWeight: 600, color: C.ink, lineHeight: 1.35 }}>{x}</span></div>; })}
      </div>
    </Panel>
  );
};

const SOutro: React.FC<P> = ({ spec, s }) => {
  const f = useCurrentFrame(); const { fps } = useVideoConfig();
  return (
    <AbsoluteFill style={{ alignItems: "center", justifyContent: "center", flexDirection: "column" }}>
      <Rise d={2}><Img src={staticFile("upelect/_brand/aiu-logo-dark.svg")} style={{ height: 90 }} /></Rise>
      {spec.next && <Rise d={10} style={{ marginTop: 40 }}><div style={{ fontFamily: BN, fontSize: 36, color: "#B8C6E6", textAlign: "center" }}>পরের পাঠ</div>
        <div style={{ fontFamily: BN, fontSize: 56, fontWeight: 800, color: "#fff", textAlign: "center", marginTop: 8 }}>{spec.next}</div></Rise>}
      <Rise d={18} style={{ marginTop: 50 }}><div style={{ padding: "22px 34px", borderRadius: 20, background: "rgba(255,255,255,.06)", border: "1px solid rgba(255,255,255,.14)", maxWidth: 1400 }}>
        <div style={{ fontFamily: BN, fontSize: 28, color: C.gold, fontWeight: 700, marginBottom: 10 }}>অফিসিয়াল সূত্র</div>
        {(spec.sources || []).slice(0, 4).map((x, i) => <div key={i} style={{ fontFamily: BN, fontSize: 25, color: "#DCE6FA", lineHeight: 1.6 }}>• {x.t}: <span style={{ fontFamily: EN }}>{x.url.replace(/^https?:\/\//, "")}</span></div>)}
        <div style={{ fontFamily: BN, fontSize: 23, color: "#9FB0D6", marginTop: 10 }}>আইন ও বিধিমালা দেখা হয়েছে {bnDate(spec.shotDate)} — নিয়ম বদলাতে পারে; মনোনয়ন বা যেকোনো সিদ্ধান্তের আগে নির্বাচন কমিশনের সর্বশেষ বিধিমালা ও রিটার্নিং অফিসারের নির্দেশনা মিলিয়ে নিন।</div>
      </div></Rise>
      {s.vo && null}
      <div style={{ opacity: ent(f, fps, 30) }} />
    </AbsoluteFill>
  );
};


/* ---------- ইউপি কোর্সের নতুন দৃশ্য (2026-12-14) ---------- */
const Chip: React.FC<{ t: string; color?: string; bg?: string; size?: number }> = ({ t, color = C.brand, bg, size = 22 }) => (
  <span style={{ display: "inline-flex", alignItems: "center", gap: 6, padding: "4px 12px", borderRadius: 10, background: bg || color + "16", color, fontFamily: BN, fontSize: size, fontWeight: 700, whiteSpace: "nowrap" }}>
    <Icon name="scale" size={size - 2} color={color} />{t}</span>
);
const stepAt = (p: P, i: number, n: number, a = 0.06, span = 0.78) => v(p, a + (span * i) / Math.max(1, n));

// law: an official section shown as a "law book" card — section badge, act name, clauses one by one (plain words + optional original wording)
const SLaw: React.FC<P> = (p) => {
  const f = useCurrentFrame(); const { fps } = useVideoConfig(); const it: { k?: string; t: string; law?: string; bad?: boolean }[] = p.s.items || [];
  const many = it.length > 5; const cur = it.reduce((a, _, i) => (f >= stepAt(p, i, it.length) ? i : a), -1);
  return (
    <Panel style={{ padding: "46px 64px", background: "#FFFDF8" }}>
      <div style={{ display: "flex", alignItems: "center", gap: 26 }}>
        <div style={{ flex: "none", transform: `scale(${Math.min(1, pop(f, fps, 2))})`, minWidth: 150, padding: "0 16px", height: 150, borderRadius: 24, background: C.ink, color: C.gold, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", boxShadow: "0 14px 30px rgba(11,20,48,.3)" }}>
          <span style={{ fontFamily: BN, fontSize: 26, color: "#B8C6E6" }}>ধারা</span>
          <span style={{ fontFamily: BN, fontSize: String(p.s.sec || "").length > 8 ? 34 : String(p.s.sec || "").length > 5 ? 42 : 54, fontWeight: 800, lineHeight: 1.1, whiteSpace: "nowrap" }}>{p.s.sec}</span>
        </div>
        <div style={{ flex: 1 }}>
          <Rise d={4}><div style={{ fontFamily: BN, fontSize: 25, color: C.mute, display: "flex", alignItems: "center", gap: 10 }}><Icon name="book-open" size={26} color={C.mute} />{p.s.act || p.spec.act}</div></Rise>
          <Rise d={8}><div style={{ fontFamily: BN, fontSize: 50, fontWeight: 800, color: C.ink, lineHeight: 1.25, marginTop: 6 }}>{p.s.head}</div></Rise>
        </div>
      </div>
      <div style={{ marginTop: 26, display: "grid", gridTemplateColumns: many ? "1fr 1fr" : "1fr", gap: many ? "12px 26px" : 16 }}>
        {it.map((x, i) => { const at = stepAt(p, i, it.length); const o = ent(f, fps, at); const on = i === cur; const col = x.bad ? C.red : C.brand;
          return <div key={i} style={{ display: "flex", gap: 18, alignItems: "flex-start", padding: many ? "12px 18px" : "16px 22px", borderRadius: 16, background: on ? (x.bad ? C.rsoft : C.soft) : "#fff", border: `2px solid ${on ? (x.bad ? C.red : C.gold) : C.line}`, opacity: 0.2 + 0.8 * o, transform: `translateY(${(1 - o) * 18}px)` }}>
            <span style={{ flex: "none", width: many ? 44 : 52, height: many ? 44 : 52, borderRadius: 12, background: col, color: "#fff", display: "grid", placeItems: "center", fontFamily: BN, fontSize: many ? 24 : 28, fontWeight: 800 }}>{x.k || bn(i + 1)}</span>
            <div style={{ minWidth: 0 }}>
              <div style={{ fontFamily: BN, fontSize: many ? 28 : 34, fontWeight: 700, color: C.ink, lineHeight: 1.32 }}>{x.t}</div>
              {x.law && <div style={{ fontFamily: BN, fontSize: many ? 20 : 23, color: C.mute, lineHeight: 1.4, marginTop: 4, fontStyle: "italic" }}>আইনের ভাষায়: “{x.law}”</div>}
            </div>
          </div>; })}
      </div>
      <SrcLine src={p.s.src} date={p.spec.shotDate} />
    </Panel>
  );
};

// split: two columns — ✓ যা লাগবে / ✗ যা থাকলে চলবে না
const SSplit: React.FC<P> = (p) => {
  const f = useCurrentFrame(); const { fps } = useVideoConfig();
  const L: { t: string; items: string[] } = p.s.left || { t: "", items: [] }, R: { t: string; items: string[] } = p.s.right || { t: "", items: [] };
  const col = (side: { t: string; items: string[] }, good: boolean, a: number, span: number) => (
    <div style={{ flex: 1, borderRadius: 24, background: good ? C.gsoft : C.rsoft, padding: "26px 28px", border: `3px solid ${good ? C.green : C.red}` }}>
      <div style={{ display: "flex", alignItems: "center", gap: 14, fontFamily: BN, fontSize: 36, fontWeight: 800, color: good ? C.green : C.red }}>
        <span style={{ width: 54, height: 54, borderRadius: 27, background: good ? C.green : C.red, display: "grid", placeItems: "center" }}><Icon name={good ? "check" : "x"} size={34} color="#fff" sw={3} /></span>{side.t}</div>
      <div style={{ display: "flex", flexDirection: "column", gap: 12, marginTop: 20 }}>
        {side.items.map((x, i) => { const o = ent(f, fps, v(p, a + (span * i) / Math.max(1, side.items.length)));
          return <div key={i} style={{ display: "flex", gap: 12, alignItems: "flex-start", opacity: o, transform: `translateX(${(1 - o) * (good ? -20 : 20)}px)` }}>
            <Icon name={good ? "circle-check" : "circle-x"} size={30} color={good ? C.green : C.red} />
            <span style={{ fontFamily: BN, fontSize: side.items.length > 6 ? 26 : 30, fontWeight: 600, color: C.ink, lineHeight: 1.35 }}>{x}</span></div>; })}
      </div>
    </div>
  );
  return (
    <Panel style={{ padding: "44px 60px" }}>
      <Kicker t={p.s.kicker || "এক নজরে"} icon="columns-2" />
      <Head t={p.s.head} size={48} />
      <div style={{ display: "flex", gap: 30, alignItems: "stretch" }}>{col(L, true, 0.04, 0.36)}{col(R, false, 0.44, 0.44)}</div>
      <SrcLine src={p.s.src} date={p.spec.shotDate} />
    </Panel>
  );
};

// structure: ১ চেয়ারম্যান · ৯ ওয়ার্ডের ৯ সাধারণ সদস্য · সংরক্ষিত আসনের ৩ নারী সদস্য (ধারা ৩, ১০)
const SStructure: React.FC<P> = (p) => {
  const f = useCurrentFrame(); const { fps } = useVideoConfig();
  const lab = { chair: "চেয়ারম্যান", chairD: "পুরো ইউনিয়নের ভোটারদের ভোটে", general: "সাধারণ আসনের সদস্য", reserved: "সংরক্ষিত আসনের নারী সদস্য", ...(p.s.labels || {}) };
  const a = (x: number) => ent(f, fps, v(p, x));
  const hi: string = p.s.hi || "";
  const glow = (k: string) => (hi === k ? `0 0 0 6px ${C.gold}, 0 18px 40px rgba(0,0,0,.18)` : "0 10px 26px rgba(11,20,48,.12)");
  return (
    <Panel style={{ padding: "40px 60px", background: "#F7F9FD" }}>
      <Kicker t={p.s.kicker || "ইউনিয়ন পরিষদের গঠন"} icon="landmark" />
      <Head t={p.s.head} size={44} />
      <div style={{ display: "flex", justifyContent: "center", opacity: a(0.04), transform: `scale(${0.9 + 0.1 * a(0.04)})` }}>
        <div style={{ display: "flex", alignItems: "center", gap: 18, padding: "18px 34px", borderRadius: 22, background: C.ink, color: "#fff", boxShadow: glow("chair") }}>
          <span style={{ width: 66, height: 66, borderRadius: 33, background: C.gold, display: "grid", placeItems: "center" }}><Icon name="user-round-check" size={38} color={C.ink} /></span>
          <div><div style={{ fontFamily: BN, fontSize: 40, fontWeight: 800 }}>১ জন {lab.chair}</div><div style={{ fontFamily: BN, fontSize: 24, color: "#B8C6E6" }}>{lab.chairD}</div></div>
        </div>
      </div>
      <div style={{ fontFamily: BN, fontSize: 27, fontWeight: 700, color: C.brand, margin: "26px 0 12px", opacity: a(0.2) }}>৯টি ওয়ার্ড — প্রতি ওয়ার্ডে ১ জন {lab.general}</div>
      <div style={{ display: "grid", gridTemplateColumns: "repeat(9, 1fr)", gap: 12 }}>
        {Array.from({ length: 9 }, (_, i) => { const o = a(0.2 + 0.035 * i);
          return <div key={i} style={{ borderRadius: 16, background: "#fff", border: `2px solid ${C.brand}55`, padding: "14px 6px", textAlign: "center", opacity: o, transform: `translateY(${(1 - o) * 26}px)`, boxShadow: glow("general") }}>
            <Icon name="user" size={36} color={C.brand} /><div style={{ fontFamily: BN, fontSize: 24, fontWeight: 700, color: C.ink, marginTop: 4 }}>ওয়ার্ড {bn(i + 1)}</div></div>; })}
      </div>
      <div style={{ fontFamily: BN, fontSize: 27, fontWeight: 700, color: "#B4235A", margin: "26px 0 12px", opacity: a(0.58) }}>সংরক্ষিত আসনের জন্য ইউনিয়ন ৩ ভাগে — প্রতি ভাগে ১ জন {lab.reserved}</div>
      <div style={{ display: "flex", gap: 22, justifyContent: "center" }}>
        {[0, 1, 2].map((i) => { const o = a(0.58 + 0.05 * i);
          return <div key={i} style={{ flex: 1, maxWidth: 420, display: "flex", alignItems: "center", gap: 14, borderRadius: 18, background: "#FFF0F6", border: "2px solid #E0679A", padding: "14px 20px", opacity: o, transform: `scale(${0.92 + 0.08 * o})`, boxShadow: glow("reserved") }}>
            <Icon name="user-round" size={36} color="#B4235A" /><span style={{ fontFamily: BN, fontSize: 26, fontWeight: 700, color: C.ink }}>সংরক্ষিত আসন {bn(i + 1)}</span></div>; })}
      </div>
      <div style={{ marginTop: 24, display: "flex", justifyContent: "center", opacity: a(0.82) }}>
        <div style={{ padding: "12px 28px", borderRadius: 16, background: C.goldSoft, border: `2px solid ${C.gold}`, fontFamily: BN, fontSize: 30, fontWeight: 800, color: C.ink }}>{p.s.total || "১ চেয়ারম্যান + ৯ সাধারণ সদস্য + ৩ সংরক্ষিত নারী সদস্য"}</div>
      </div>
      <SrcLine src={p.s.src} date={p.spec.shotDate} />
    </Panel>
  );
};

// powers: cards with icon, title, short line and the law section chip
const SPowers: React.FC<P> = (p) => {
  const f = useCurrentFrame(); const { fps } = useVideoConfig(); const it: { t: string; d?: string; icon?: string; sec?: string }[] = p.s.items || [];
  const cols = it.length > 4 ? 3 : 2; const cur = it.reduce((a, _, i) => (f >= stepAt(p, i, it.length) ? i : a), -1);
  return (
    <Panel style={{ padding: "42px 58px" }}>
      <div style={{ display: "flex", alignItems: "center", gap: 16 }}><Kicker t={p.s.kicker || "ক্ষমতা ও দায়িত্ব"} icon={p.s.icon || "shield-check"} color={p.s.color === "rose" ? "#B4235A" : C.brand} />
        {p.s.who && <Rise d={4}><span style={{ fontFamily: BN, fontSize: 28, fontWeight: 700, color: C.mute }}>· {p.s.who}</span></Rise>}</div>
      <Head t={p.s.head} size={46} />
      <div style={{ display: "grid", gridTemplateColumns: `repeat(${cols}, 1fr)`, gap: 18 }}>
        {it.map((x, i) => { const at = stepAt(p, i, it.length); const o = ent(f, fps, at); const on = i === cur;
          return <div key={i} style={{ position: "relative", display: "flex", gap: 16, alignItems: "flex-start", padding: cols === 3 ? "16px 18px" : "20px 24px", borderRadius: 18, background: on ? C.soft : "#fff", border: `2px solid ${on ? C.gold : C.line}`, opacity: 0.18 + 0.82 * o, transform: `translateY(${(1 - o) * 22}px) scale(${on ? 1.02 : 1})` }}>
            <div style={{ flex: "none", width: 58, height: 58, borderRadius: 16, background: on ? C.brand : C.soft, display: "grid", placeItems: "center" }}><Icon name={x.icon || "circle-check"} size={32} color={on ? "#fff" : C.brand} /></div>
            <div style={{ minWidth: 0 }}>
              <div style={{ fontFamily: BN, fontSize: cols === 3 ? 27 : 31, fontWeight: 700, color: C.ink, lineHeight: 1.3 }}>{x.t}</div>
              {x.d && <div style={{ fontFamily: BN, fontSize: cols === 3 ? 21 : 24, color: C.mute, lineHeight: 1.4, marginTop: 4 }}>{x.d}</div>}
              {x.sec && <div style={{ marginTop: 8 }}><Chip t={`ধারা ${x.sec}`} size={19} /></div>}
            </div>
          </div>; })}
      </div>
      <SrcLine src={p.s.src} date={p.spec.shotDate} />
    </Panel>
  );
};

// case: a clearly FICTIONAL person checked against the rules, one condition at a time
const SCase: React.FC<P> = (p) => {
  const f = useCurrentFrame(); const { fps } = useVideoConfig(); const per = p.s.person || {}; const ck: { q: string; ok: boolean; sec?: string; why?: string }[] = p.s.checks || [];
  const vAt = v(p, p.s.verdictAt ?? 0.86); const vo = ent(f, fps, vAt); const good = p.s.verdict?.ok;
  return (
    <Panel style={{ padding: "42px 58px", flexDirection: "row", gap: 40 }}>
      <div style={{ flex: "none", width: 420, display: "flex", flexDirection: "column" }}>
        <Kicker t="উদাহরণ দিয়ে বুঝি" icon="user-search" color="#B7791F" />
        <Rise d={6} style={{ marginTop: 22 }}><div style={{ borderRadius: 24, background: C.goldSoft, border: `2px dashed ${C.gold}`, padding: "26px 26px" }}>
          <div style={{ width: 110, height: 110, borderRadius: 55, background: "#fff", display: "grid", placeItems: "center", border: `3px solid ${C.gold}` }}><Icon name="user" size={64} color="#B7791F" /></div>
          <div style={{ fontFamily: BN, fontSize: 38, fontWeight: 800, color: C.ink, marginTop: 16 }}>{per.name}</div>
          <div style={{ fontFamily: BN, fontSize: 25, color: C.txt, lineHeight: 1.45, marginTop: 8 }}>{per.about}</div>
          <div style={{ marginTop: 16, display: "inline-flex", padding: "5px 14px", borderRadius: 10, background: C.gold, color: C.ink, fontFamily: BN, fontSize: 21, fontWeight: 800 }}>কাল্পনিক চরিত্র</div>
        </div></Rise>
      </div>
      <div style={{ flex: 1, display: "flex", flexDirection: "column", gap: 14, paddingTop: 70 }}>
        {ck.map((c, i) => { const at = stepAt(p, i, ck.length, 0.08, 0.7); const o = ent(f, fps, at); const res = interpolate(f, [at + 18, at + 28], [0, 1], clamp);
          return <div key={i} style={{ display: "flex", alignItems: "center", gap: 18, padding: "14px 20px", borderRadius: 16, background: res > 0.5 ? (c.ok ? C.gsoft : C.rsoft) : "#F7F9FD", border: `2px solid ${res > 0.5 ? (c.ok ? C.green : C.red) : C.line}`, opacity: 0.15 + 0.85 * o }}>
            <div style={{ flex: 1 }}>
              <div style={{ fontFamily: BN, fontSize: 29, fontWeight: 700, color: C.ink, lineHeight: 1.3 }}>{c.q}</div>
              {(c.why || c.sec) && <div style={{ display: "flex", gap: 10, alignItems: "center", marginTop: 6, opacity: res }}>{c.sec && <Chip t={`ধারা ${c.sec}`} size={18} />}{c.why && <span style={{ fontFamily: BN, fontSize: 22, color: C.mute }}>{c.why}</span>}</div>}
            </div>
            <div style={{ flex: "none", width: 56, height: 56, borderRadius: 28, background: c.ok ? C.green : C.red, display: "grid", placeItems: "center", transform: `scale(${res})` }}><Icon name={c.ok ? "check" : "x"} size={34} color="#fff" sw={3} /></div>
          </div>; })}
        {p.s.verdict && <div style={{ marginTop: "auto", display: "flex", alignItems: "center", gap: 16, padding: "18px 24px", borderRadius: 18, background: good ? C.green : C.red, color: "#fff", opacity: vo, transform: `scale(${0.9 + 0.1 * vo})` }}>
          <Icon name={good ? "badge-check" : "ban"} size={40} color="#fff" /><span style={{ fontFamily: BN, fontSize: 32, fontWeight: 800, lineHeight: 1.3 }}>{p.s.verdict.t}</span></div>}
      </div>
    </Panel>
  );
};

// secret: one memory key (ছোট বাক্য/প্রথম অক্ষর) + 2–4 lines that unpack it
const SSecret: React.FC<P> = (p) => {
  const f = useCurrentFrame(); const { fps } = useVideoConfig(); const it: string[] = p.s.items || [];
  const k = ent(f, fps, 4, 30);
  return (
    <AbsoluteFill style={{ alignItems: "center", justifyContent: "center" }}>
      <div style={{ width: 1500, borderRadius: 34, background: "linear-gradient(160deg,#122A55 0%,#081A3A 100%)", border: `3px solid ${C.gold}`, padding: "50px 70px", boxShadow: "0 40px 100px rgba(0,0,0,.5)" }}>
        <div style={{ display: "flex", alignItems: "center", gap: 16 }}>
          <span style={{ width: 70, height: 70, borderRadius: 35, background: C.gold, display: "grid", placeItems: "center", transform: `rotate(${(1 - k) * -90}deg) scale(${k})` }}><Icon name="key-round" size={40} color={C.ink} /></span>
          <span style={{ fontFamily: BN, fontSize: 34, fontWeight: 700, color: C.gold }}>{p.s.kicker || "মনে রাখার চাবি"}</span>
        </div>
        <Rise d={10} style={{ marginTop: 26 }}><div style={{ fontFamily: BN, fontSize: 64, fontWeight: 800, color: "#fff", lineHeight: 1.3 }}>{p.s.key}</div></Rise>
        <div style={{ marginTop: 30, display: "flex", flexDirection: "column", gap: 14 }}>
          {it.map((x, i) => { const o = ent(f, fps, stepAt(p, i, it.length, 0.25, 0.6));
            return <div key={i} style={{ display: "flex", gap: 14, alignItems: "center", opacity: o, transform: `translateX(${(1 - o) * 30}px)` }}>
              <Icon name="sparkles" size={30} color={C.gold} /><span style={{ fontFamily: BN, fontSize: 34, color: "#DCE6FA", lineHeight: 1.35 }}>{x}</span></div>; })}
        </div>
      </div>
    </AbsoluteFill>
  );
};

const MAP: Record<string, React.FC<P>> = { law: SLaw, split: SSplit, structure: SStructure, powers: SPowers, case: SCase, secret: SSecret,  title: STitle, browser: SBrowser, steps: SSteps, fees: SFees, docs: SDocs, warn: SWarn, quizQ: SQuiz, quizA: SQuiz, recap: SRecap, outro: SOutro };
const SFX: Record<string, string> = { law: "pop", split: "pop", structure: "pop", powers: "pop", case: "chime", secret: "chime",  browser: "whoosh", steps: "pop", fees: "pop", docs: "pop", warn: "hit", quizQ: "chime", quizA: "chime", recap: "pop", outro: "swell" };

const SceneFade: React.FC<{ len: number; children: React.ReactNode }> = ({ len, children }) => {
  const f = useCurrentFrame(); const o = interpolate(f, [0, 10, len - 10, len], [0, 1, 1, 0], clamp);
  return <AbsoluteFill style={{ opacity: o }}>{children}</AbsoluteFill>;
};

export const UpVideo: React.FC<{ spec: Spec; noAudio?: boolean }> = ({ spec, noAudio }) => {
  const f = useCurrentFrame();
  const lens = spec.scenes.map(sceneLen);
  const starts = lens.reduce<number[]>((a, _, i) => [...a, i ? a[i - 1] + lens[i - 1] : 15], []);
  const total = upLen(spec);
  const busy = (fr: number) => spec.scenes.some((s, i) => fr >= starts[i] + LEAD - 6 && fr <= starts[i] + LEAD + s.frames + 4);
  return (
    <AbsoluteFill style={{ background: `radial-gradient(120% 100% at 20% 0%, ${C.bg1} 0%, ${C.bg0} 62%)` }}>
      <AbsoluteFill style={{ opacity: 0.07, backgroundImage: "linear-gradient(rgba(255,255,255,.6) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,.6) 1px, transparent 1px)", backgroundSize: "64px 64px" }} />
      {spec.scenes.map((s, i) => {
        const Sc = MAP[s.type] || SSteps; const len = lens[i];
        return (
          <Sequence key={i} from={starts[i]} durationInFrames={len}>
            <SceneFade len={len}><Sc s={s} spec={spec} vo={s.frames} /></SceneFade>
            {!noAudio && <Sequence from={LEAD}><Audio src={staticFile(`upelect/${spec.id}/vo/${String(i + 1).padStart(2, "0")}.mp3`)} /></Sequence>}
            {!noAudio && <Sequence from={0}><Audio src={staticFile(`aiu2/${i === 0 ? "swell" : SFX[s.type] || "whoosh"}.mp3`)} volume={0.18} /></Sequence>}
            {!noAudio && s.type === "browser" && (s.marks || []).filter((m: Mark) => m.click).map((m: Mark, j: number) => (
              <Sequence key={j} from={Math.round(LEAD + s.frames * m.at + 28)}><Audio src={staticFile("aiu2/pop.mp3")} volume={0.35} /></Sequence>))}
          </Sequence>
        );
      })}
      {/* top bar: logo · lesson · site */}
      <div style={{ position: "absolute", left: 110, right: 110, top: 26, height: 50, display: "flex", alignItems: "center", gap: 20 }}>
        <Img src={staticFile("upelect/_brand/aiu-logo-dark.svg")} style={{ height: 34 }} />
        <span style={{ width: 2, height: 30, background: "rgba(255,255,255,.2)" }} />
        <span style={{ fontFamily: BN, fontSize: 24, color: "#B8C6E6", whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis", maxWidth: 1100 }}>পাঠ {bn(spec.lessonNo)} · {spec.title}</span>
        <span style={{ marginLeft: "auto", display: "inline-flex", alignItems: "center", gap: 8, padding: "6px 16px", borderRadius: 20, background: "rgba(14,159,110,.16)", fontFamily: EN, fontSize: 20, fontWeight: 600, color: "#7FE3BC" }}><Icon name="shield-check" size={20} color="#7FE3BC" />{spec.site}</span>
      </div>
      {/* the line Google Play + the owner require on every screen */}
      <div style={{ position: "absolute", left: 0, right: 0, bottom: 34, display: "flex", justifyContent: "center" }}>
        <div style={{ display: "inline-flex", alignItems: "center", gap: 10, padding: "6px 18px", borderRadius: 14, background: "rgba(2,15,36,.7)", fontFamily: BN, fontSize: 22, color: "#C9D5F0" }}>
          <Icon name="info" size={20} color={C.gold} />{DISCLAIMER}</div>
      </div>
      {!noAudio && <Audio src={staticFile("aiu2/music.mp3")} volume={(fr) => (busy(fr) ? 0.035 : 0.1) * interpolate(fr, [0, 30, total - 60, total], [0, 1, 1, 0], clamp)} />}
    </AbsoluteFill>
  );
};
