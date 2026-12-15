// GdsShort — 9:16 (1080×1920) reels for the air-ticketing course, 20–45 s: ONE hook line, ONE lab block (session or fix, optionally a
// receipt), a CTA card with the aiu| logo. No price anywhere (owner rule: promos never show a price).
// Spec = the lesson spec shape with "format": "short":
//   {"id","format":"short","theme":"amadeus|galileo|sabre","hook":["plain ","coloured"],"scenes":[
//     {"type":"hook","vo":"…"}, {"type":"session"|"fix"|"receipt", …}, {"type":"cta","head":"…","sub":"…","url":"aiuniversitybd.com/gds-lab","vo":"…"}]}
// Voice files, timing and capture are the same as the 16:9 engine (scripts/gds_make.py, gds_capture.mjs).
import React from "react";
import { AbsoluteFill, Audio, Img, Sequence, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig, Easing } from "remotion";
import { Stethoscope, X, ArrowRight } from "lucide-react";
import { TermWin, TypeSfx, StepRail, Callouts, DiffStrip, ReceiptCard, planSession, planFix, plusLen, voiceSegs, themeOf, diff, signedOutUntil, SKIN, LEAD, BN, EN, MONO } from "./GdsPlus";

const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const bnum = (n: number | string) => String(n).replace(/\d/g, (d) => "০১২৩৪৫৬৭৮৯"[+d]);
const INK = "#0A1022", BRAND = "#3B82F6";
const WIN = { x: 30, y: 388, w: 1020, h: 850 };
export const shortLen = (spec: any) => (spec.scenes || []).reduce((n: number, s: any) => n + (plusLen(s) ?? LEAD + (s.frames || 0) + 16), 0) + 20;

const Hook: React.FC<{ spec: any; big?: boolean }> = ({ spec, big }) => {
  const h: string[] = Array.isArray(spec.hook) ? spec.hook : [spec.hook || "", ""];
  const n = (h[0] + (h[1] || "")).length, fs = big ? Math.min(104, 1900 / Math.sqrt(n + 6)) : Math.min(62, 1560 / Math.max(18, n * 0.62));
  return <div style={{ fontFamily: BN, fontWeight: 800, fontSize: fs, lineHeight: 1.22, color: "#fff", textAlign: big ? "center" : "left" }}>{h[0]}<span style={{ color: "#FFD27A" }}>{h[1]}</span></div>;
};
const Rise: React.FC<{ d: number; children: React.ReactNode; style?: React.CSSProperties }> = ({ d, children, style }) => {
  const f = useCurrentFrame(); const { fps } = useVideoConfig(); const k = spring({ frame: f - d, fps, config: { damping: 200 }, durationInFrames: 20 });
  return <div style={{ opacity: k, transform: `translateY(${(1 - k) * 36}px)`, ...style }}>{children}</div>;
};

const ShHook: React.FC<{ s: any; spec: any }> = ({ spec, s }) => {
  const f = useCurrentFrame(); const { fps } = useVideoConfig(); const k = spring({ frame: f - 3, fps, config: { damping: 14, mass: 0.7 } });
  return (
    <AbsoluteFill style={{ alignItems: "center", justifyContent: "center", padding: "0 70px" }}>
      <div style={{ transform: `scale(${0.86 + 0.14 * k})`, opacity: Math.min(1, k * 1.4) }}><Hook spec={spec} big /></div>
      {s.sub && <Rise d={14} style={{ marginTop: 40 }}><div style={{ fontFamily: BN, fontSize: 44, fontWeight: 600, color: "#B9C6E4", textAlign: "center", lineHeight: 1.35 }}>{s.sub}</div></Rise>}
    </AbsoluteFill>
  );
};
const Top: React.FC<{ spec: any }> = ({ spec }) => <div style={{ position: "absolute", left: 44, right: 44, top: 196 }}><Rise d={2}><Hook spec={spec} /></Rise></div>;

const ShSession: React.FC<{ s: any; spec: any }> = ({ s, spec }) => {
  const f = useCurrentFrame(); const { plans } = React.useMemo(() => planSession(s), [s]);
  const cur = [...plans].reverse().find((p) => f >= p.t0);
  return (
    <AbsoluteFill>
      <Top spec={spec} />
      <TermWin geo={WIN} theme={themeOf(s, spec)} plans={plans} maxFs={23} signedOutUntil={signedOutUntil(plans, !!(s.signin ?? plans.some((p) => p.st.mask)))} zoom={s.zoom ?? 1.22} />
      <div style={{ position: "absolute", left: 44, right: 44, top: WIN.y + WIN.h + 26, display: "flex", flexDirection: "column", gap: 14 }}>
        <StepRail plans={plans} keep={1} size={36} />
        {cur && cur.st.err && f >= cur.shown && <div style={{ display: "flex", alignItems: "center", gap: 12, padding: "14px 18px", borderRadius: 16, background: "#FDECEC", fontFamily: BN, fontSize: 34, fontWeight: 700, color: "#D63C3C" }}><X size={36} strokeWidth={3} /> সিস্টেম কমান্ডটা নেয়নি</div>}
        {cur && <Callouts marks={cur.marks.slice(-2)} size={32} />}
      </div>
      <TypeSfx plans={plans} />
    </AbsoluteFill>
  );
};
const ShFix: React.FC<{ s: any; spec: any }> = ({ s, spec }) => {
  const { plans } = React.useMemo(() => planFix(s), [s]); const d = diff(s.wrong.cmd, s.right.cmd);
  return (
    <AbsoluteFill>
      <Top spec={spec} />
      <TermWin geo={{ ...WIN, h: 700 }} theme={themeOf(s, spec)} plans={plans} maxFs={23} hl={s.after ? null : { step: 0, a: d.a[0], b: Math.max(d.a[1], d.a[0] + 1), t: plans[0].shown + 6, color: "#ff5a5a" }} />
      <div style={{ position: "absolute", left: 44, right: 44, top: WIN.y + 700 + 24, display: "flex", flexDirection: "column", gap: 12 }}>
        <Rise d={4}><div style={{ display: "inline-flex", alignItems: "center", gap: 12, padding: "10px 20px", borderRadius: 30, background: "#fff", color: INK, fontFamily: BN, fontSize: 32, fontWeight: 800 }}><Stethoscope size={34} color="#12936A" /> ভুলের ক্লিনিক</div></Rise>
        <DiffStrip wrong={s.wrong.cmd} right={s.right.cmd} after={s.after && s.after.cmd} silent={!!s.wrong.silent} t1={plans[0].shown + 6} t2={plans[1].type0} why={s.why} size={40} wide={840} />
      </div>
      <TypeSfx plans={plans} />
    </AbsoluteFill>
  );
};
const ShReceipt: React.FC<{ s: any; spec: any }> = ({ s, spec }) => {
  const f = useCurrentFrame(); const vo = s.frames || 0; const pts: any[] = s.points || [];
  return (
    <AbsoluteFill>
      <Top spec={spec} />
      <div style={{ position: "absolute", left: 90, top: 388 }}><ReceiptCard s={s} w={900} show={0.6} /></div>
      <div style={{ position: "absolute", left: 44, right: 44, top: 388 + 900 * 1.4145 * 0.6 + 26, display: "flex", flexDirection: "column", gap: 12 }}>
        {pts.slice(0, 3).map((x, i) => { const t = LEAD + vo * (x.at ?? 0.25 + (0.6 * i) / Math.max(1, pts.length)); return f >= t ? (
          <Rise key={i} d={t}><div style={{ display: "flex", gap: 16, alignItems: "center", padding: "12px 18px", borderRadius: 16, background: "#fff" }}>
            <div style={{ width: 50, height: 50, borderRadius: 25, background: "#F59E0B", color: INK, display: "grid", placeItems: "center", fontFamily: BN, fontWeight: 800, fontSize: 30, flex: "none" }}>{bnum(i + 1)}</div>
            <div style={{ fontFamily: BN, fontSize: 34, fontWeight: 700, color: INK, lineHeight: 1.3 }}>{x.t}</div></div></Rise>) : null; })}
      </div>
    </AbsoluteFill>
  );
};
const ShCta: React.FC<{ s: any; spec: any }> = ({ s }) => {
  const f = useCurrentFrame(); const { fps } = useVideoConfig(); const k = spring({ frame: f - 4, fps, config: { damping: 13, mass: 0.7 } });
  return (
    <AbsoluteFill style={{ alignItems: "center", justifyContent: "center", padding: "0 70px" }}>
      <div style={{ width: "100%", borderRadius: 44, background: "#fff", padding: "70px 56px 64px", display: "flex", flexDirection: "column", alignItems: "center", gap: 30, transform: `scale(${0.9 + 0.1 * Math.min(1, k)})`, opacity: Math.min(1, k * 1.5), boxShadow: "0 40px 120px rgba(0,0,0,.45)" }}>
        <Img src={staticFile("brand/logo.png")} style={{ height: 120 }} />
        <div style={{ fontFamily: BN, fontSize: 76, fontWeight: 800, color: INK, textAlign: "center", lineHeight: 1.22 }}>{s.head || "নিজে হাতে চালিয়ে শিখুন"}</div>
        {s.sub && <div style={{ fontFamily: BN, fontSize: 42, fontWeight: 500, color: "#4B5675", textAlign: "center", lineHeight: 1.4 }}>{s.sub}</div>}
        <Rise d={18}><div style={{ display: "flex", alignItems: "center", gap: 14, padding: "20px 34px", borderRadius: 60, background: "#0050ED", color: "#fff", fontFamily: EN, fontWeight: 800, fontSize: 38 }}>{s.url || "aiuniversitybd.com/gds-lab"} <ArrowRight size={40} strokeWidth={3} /></div></Rise>
        <div style={{ fontFamily: BN, fontSize: 28, color: "#7A84A3", textAlign: "center" }}>শিক্ষামূলক সিমুলেটর — আসল GDS নয়</div>
      </div>
    </AbsoluteFill>
  );
};
const MAP: Record<string, React.FC<any>> = { hook: ShHook, session: ShSession, fix: ShFix, receipt: ShReceipt, cta: ShCta };

export const GdsShort: React.FC<{ spec: any }> = ({ spec }) => {
  const f = useCurrentFrame();
  const scenes: any[] = spec.scenes || [];
  const lens = scenes.map((s) => plusLen(s) ?? LEAD + (s.frames || 0) + 16);
  const starts = lens.reduce<number[]>((a, _, i) => [...a, i ? a[i - 1] + lens[i - 1] : 8], []);
  let n = 0; const voices = scenes.flatMap((s, i) => voiceSegs(s).map((g) => ({ ...g, scene: i, at: starts[i] + g.from, file: ++n })));
  const chunks = voices.flatMap((g) => {
    if (!g.text) return [];
    const parts = g.text.split(/(?<=[।?!,—])\s+/).reduce<string[]>((a, x) => { if (a.length && (a[a.length - 1].length < 16 || x.length < 8)) a[a.length - 1] += " " + x; else a.push(x); return a; }, []);
    const total = parts.reduce((m, x) => m + x.length, 0); let acc = 0;
    return parts.map((x) => { const from = g.at + (g.frames * acc) / total; acc += x.length; return { s: x, from, to: g.at + (g.frames * acc) / total }; });
  });
  const cur = chunks.find((x) => f >= x.from && f < x.to + 4);
  const total = shortLen(spec), K = SKIN[themeOf(null, spec)];
  const busy = (fr: number) => voices.some((g) => fr >= g.at - 6 && fr <= g.at + g.frames + 4);
  const onCta = scenes.some((s, i) => s.type === "cta" && f >= starts[i]);
  return (
    <AbsoluteFill style={{ background: INK }}>
      <AbsoluteFill style={{ background: `radial-gradient(900px 700px at 80% 0%, ${BRAND}40, transparent 70%), radial-gradient(900px 800px at 0% 100%, ${K.acc}26, transparent 70%)` }} />
      <AbsoluteFill style={{ backgroundImage: "linear-gradient(rgba(255,255,255,.05) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,.05) 1px, transparent 1px)", backgroundSize: "72px 72px" }} />
      {!onCta && <div style={{ position: "absolute", left: 44, right: 44, top: 78, display: "flex", alignItems: "center" }}>
        <Img src={staticFile("brand/logo-dark.png")} style={{ height: 66 }} />
        <div style={{ marginLeft: "auto", padding: "8px 20px", borderRadius: 30, border: "2px solid rgba(255,255,255,.25)", fontFamily: BN, fontSize: 28, fontWeight: 700, color: "#fff" }}>এয়ার টিকেটিং · {K.name}</div>
      </div>}
      {scenes.map((s, i) => {
        const S = MAP[s.type]; if (!S) return null; const len = lens[i];
        return (
          <Sequence key={i} from={starts[i]} durationInFrames={len}>
            <Fade len={len}><S s={s} spec={spec} /></Fade>
            {voices.filter((g) => g.scene === i && g.text).map((g) => <Sequence key={g.file} from={g.from}><Audio src={staticFile(`gds/${spec.id}/vo/${String(g.file).padStart(2, "0")}.mp3`)} /></Sequence>)}
            <Sequence from={0}><Audio src={staticFile(`aiu2/${i === 0 ? "swell" : s.type === "cta" ? "chime" : "whoosh"}.mp3`)} volume={0.3} /></Sequence>
          </Sequence>
        );
      })}
      {cur && !onCta && <div style={{ position: "absolute", left: 50, right: 50, bottom: 236, display: "flex", justifyContent: "center", opacity: interpolate(f, [cur.from, cur.from + 4, cur.to, cur.to + 4], [0, 1, 1, 0], clamp) }}>
        <div style={{ padding: "12px 28px 16px", borderRadius: 18, background: "rgba(0,0,0,.72)", fontFamily: BN, fontSize: 44, fontWeight: 600, color: "#fff", textAlign: "center", lineHeight: 1.35 }}>{cur.s.replace(/[।,]$/, "")}</div></div>}
      <div style={{ position: "absolute", left: 0, right: 0, bottom: 150, textAlign: "center", fontFamily: BN, fontSize: 24, color: "rgba(255,255,255,.55)" }}>এআই প্রশিক্ষক · এআই কণ্ঠ · শিক্ষামূলক সিমুলেটর</div>
      <Audio src={staticFile("aiu2/music.mp3")} volume={(fr) => (busy(fr) ? 0.06 : 0.16) * interpolate(fr, [0, 20, total - 40, total], [0, 1, 1, 0], clamp)} />
    </AbsoluteFill>
  );
};
const Fade: React.FC<{ len: number; children: React.ReactNode }> = ({ len, children }) => {
  const f = useCurrentFrame();
  const o = Math.min(interpolate(f, [0, 10], [0, 1], { ...clamp, easing: Easing.out(Easing.cubic) }), interpolate(f, [len - 8, len], [1, 0], clamp));
  return <AbsoluteFill style={{ opacity: o }}>{children}</AbsoluteFill>;
};
void MONO;
