// Air-ticketing course WELCOME film (AI University, 2026-12-15). Brand C: ink #14151B, white, one orange caret accent.
// Real lab screen recordings (public/atw/<id>/rec, captured from the live /gds-lab) are time-remapped with <Freeze>.
// Voice: free fish clone of the course narrator (scripts/atw_make.py). Cloud: scripts/atw_cloud.py (aiu-render kind=atw).
// No price anywhere. No "new / coming" wording (owner): every module is shown as part of the course.
import React, { useEffect, useState } from "react";
import { AbsoluteFill, Audio, Freeze, Img, OffthreadVideo, Sequence, interpolate, spring, staticFile, useCurrentFrame, Easing, delayRender, continueRender } from "remotion";
import { Plane, Building2, Globe, Store, PlayCircle, Keyboard, ListChecks, FolderOpen, Timer, Award, BookOpen, Smartphone, Bot, Check, Users, FileText, Briefcase, Calculator } from "lucide-react";
import DURS from "./durs.json";
import SCRIPT from "./script.json";

export const RID = "welcome-v1";
const FPS = 30, W = 1920, H = 1080, LEAD = 10, TAIL = 14;
const EXTRA: Record<string, number> = { "01": 24, "02": 10, "03": 30, "04": 10, "05": 16, "06": 14, "07": 12, "08": 12, "09": 40, "10": 30, "11": 16, "12": 16, "13": 12, "13b": 12, "14": 14, "14b": 10, "15": 20, "16": 80 };
const INK = "#14151B", INK2 = "#1C1E27", LINE = "rgba(255,255,255,.10)", OR = "#FF5A1F", MUT = "#A4A9B6", GRN = "#3DDC84";
let BASE = RID;
export const setBase = (b: string) => { BASE = b; };
const P = (f: string) => staticFile(`atw/${BASE}/${f}`);
const D: Record<string, number> = DURS as any;
const LINES: { id: string; t: string }[] = (SCRIPT as any).lines;
const TXT: Record<string, string> = Object.fromEntries(LINES.map((l) => [l.id, l.t]));
const vf = (id: string) => Math.round(D[id] * FPS);
export const SCENES = (() => { let at = 0; return LINES.map((l) => { const len = vf(l.id) + LEAD + TAIL + (EXTRA[l.id] || 0); const s = { id: l.id, from: at, len }; at += len; return s; }); })();
export const totalFrames = () => SCENES.reduce((a, s) => a + s.len, 0);
// frame (inside the scene) at which the narrator reaches `sub` — estimated from its position in the text
const cue = (id: string, sub: string, off = 0) => { const t = TXT[id], i = Math.max(0, t.indexOf(sub)); return Math.round(LEAD + (i / t.length) * vf(id)) + off; };

const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const EO = Easing.bezier(0.16, 1, 0.3, 1);
const ein = (f: number, a: number, b: number) => interpolate(f, [a, b], [0, 1], { ...clamp, easing: EO });
const sp = (f: number, d = 14, s = 110) => spring({ frame: f, fps: FPS, config: { damping: d, stiffness: s } });
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const bn = (n: number | string) => String(n).replace(/\d/g, (d) => "০১২৩৪৫৬৭৮৯"[+d]);
const BN = "Anek, 'Anek Bangla', sans-serif", MONO = "JBMono, 'JetBrains Mono', monospace";

// ---------------- shared pieces ----------------
function Caret({ f, h = "0.92em", w = "0.13em", solid = false }: any) {
  const on = solid || Math.floor(f / 15) % 2 === 0;
  return <span style={{ display: "inline-block", width: w, height: h, background: OR, marginLeft: "0.14em", verticalAlign: "-0.08em", opacity: on ? 1 : 0.15, borderRadius: 3 }} />;
}
function Rise({ f, at = 0, d = 18, y = 46, children, style }: any) {
  const t = ein(f, at, at + d);
  return <div style={{ opacity: t, transform: `translateY(${(1 - t) * y}px)`, ...style }}>{children}</div>;
}
function Head({ f, at = 0, children, size = 84, caret = true, style }: any) {
  const words = String(children).split(" ");
  return (
    <div style={{ fontFamily: BN, fontWeight: 800, fontSize: size, lineHeight: 1.18, color: "#fff", display: "flex", flexWrap: "wrap", gap: `0 ${size * 0.26}px`, ...style }}>
      {words.map((w, i) => { const t = ein(f, at + i * 3, at + i * 3 + 16); return <span key={i} style={{ display: "inline-block", opacity: t, transform: `translateY(${(1 - t) * size * 0.5}px)` }}>{w}{caret && i === words.length - 1 ? <Caret f={f} /> : null}</span>; })}
    </div>
  );
}
function Tag({ f, at = 0, children, style }: any) {
  const t = ein(f, at, at + 14);
  return <div style={{ display: "inline-flex", alignItems: "center", gap: 12, fontFamily: BN, fontWeight: 600, fontSize: 30, color: MUT, opacity: t, transform: `translateX(${(1 - t) * -24}px)`, ...style }}><span style={{ width: 10, height: 30, background: OR, borderRadius: 2 }} />{children}</div>;
}
function Chip({ f, at = 0, children, on = false, style }: any) {
  const t = sp(f - at);
  return <div style={{ fontFamily: BN, fontWeight: 600, fontSize: 30, color: on ? INK : "#fff", background: on ? "#fff" : "rgba(255,255,255,.06)", border: `1.5px solid ${on ? "#fff" : LINE}`, borderRadius: 999, padding: "12px 28px", opacity: Math.min(1, t * 1.4), transform: `scale(${0.8 + 0.2 * t})`, whiteSpace: "nowrap", ...style }}>{children}</div>;
}
function Card({ f, at = 0, children, style, hot = false }: any) {
  const t = sp(f - at, 16, 100);
  return <div style={{ background: INK2, border: `1.5px solid ${hot ? OR : LINE}`, borderRadius: 28, boxShadow: "0 30px 80px rgba(0,0,0,.45)", opacity: Math.min(1, t * 1.5), transform: `translateY(${(1 - t) * 60}px) scale(${0.94 + 0.06 * t})`, ...style }}>{children}</div>;
}
function Logo({ w = 150, style }: any) { return <Img src={P("logo-dark.svg")} style={{ width: w, ...style }} />; }

// the real lab recording inside a browser frame. `t` = source second to show; crop = [x,y,w,h] in the 1920×1080 recording
function Lab({ clip, t, crop = [0, 0, 1920, 1080], w = 1280, url = "aiuniversitybd.com/gds-lab", bar = true, style, radius = 22 }: any) {
  const k = w / crop[2], h = crop[3] * k, fr = Math.max(0, Math.round(t * FPS));
  return (
    <div style={{ width: w, borderRadius: radius, overflow: "hidden", background: "#0b0d12", border: "1.5px solid rgba(255,255,255,.16)", boxShadow: "0 50px 140px rgba(0,0,0,.65), 0 0 0 1px rgba(0,0,0,.4)", ...style }}>
      {bar && (
        <div style={{ height: 50, background: "#20222c", display: "flex", alignItems: "center", gap: 9, padding: "0 20px" }}>
          {["#5b5f6b", "#5b5f6b", "#5b5f6b"].map((c, i) => <span key={i} style={{ width: 13, height: 13, borderRadius: 9, background: c }} />)}
          <span style={{ marginLeft: 18, fontFamily: MONO, fontSize: 19, color: "#b9bdc9", background: "#14151B", borderRadius: 999, padding: "6px 22px" }}>{url}</span>
        </div>
      )}
      <div style={{ width: w, height: h, position: "relative", overflow: "hidden" }}>
        <Freeze frame={fr}>
          <OffthreadVideo src={P(`rec/${clip}.mp4`)} muted style={{ position: "absolute", width: 1920 * k, height: 1080 * k, left: -crop[0] * k, top: -crop[1] * k, maxWidth: "none" }} />
        </Freeze>
      </div>
    </div>
  );
}
const lc = (a: number[], b: number[], t: number) => a.map((v, i) => lerp(v, b[i], t));
const T_TERM = [0, 272, 1380, 690];   // terminal + command line of the recording

// persistent background: ink, soft light, dot grid, two slow flight arcs, grain
function Bg({ g }: { g: number }) {
  const dash = 2400, off = dash - ((g * 2.2) % (dash * 2));
  return (
    <AbsoluteFill style={{ background: INK }}>
      <div style={{ position: "absolute", inset: 0, background: `radial-gradient(1200px 700px at ${50 + Math.sin(g / 260) * 16}% ${28 + Math.cos(g / 310) * 8}%, rgba(255,255,255,.075), transparent 70%)` }} />
      <div style={{ position: "absolute", inset: 0, backgroundImage: "radial-gradient(rgba(255,255,255,.085) 1.6px, transparent 1.7px)", backgroundSize: "54px 54px", backgroundPosition: `${-(g * 0.12) % 54}px ${-(g * 0.05) % 54}px`, maskImage: "radial-gradient(ellipse at 50% 50%, #000 30%, transparent 85%)", WebkitMaskImage: "radial-gradient(ellipse at 50% 50%, #000 30%, transparent 85%)" }} />
      <svg viewBox="0 0 1920 1080" preserveAspectRatio="none" style={{ position: "absolute", inset: 0, width: "100%", height: "100%" }}>
        <path d="M -80 860 Q 900 120 2000 640" fill="none" stroke="rgba(255,255,255,.07)" strokeWidth={2} />
        <path d="M -80 860 Q 900 120 2000 640" fill="none" stroke={OR} strokeOpacity={0.5} strokeWidth={2.5} strokeDasharray={`90 ${dash * 2}`} strokeDashoffset={off} strokeLinecap="round" />
        <path d="M -60 300 Q 1100 1180 2000 380" fill="none" stroke="rgba(255,255,255,.05)" strokeWidth={2} />
      </svg>
      <div style={{ position: "absolute", inset: 0, background: "radial-gradient(ellipse at 50% 50%, transparent 55%, rgba(0,0,0,.5) 100%)" }} />
    </AbsoluteFill>
  );
}
function Sc({ f, len, children }: any) {
  const o = Math.min(ein(f, 0, 9), 1 - ein(f, len - 8, len));
  return <AbsoluteFill style={{ opacity: o, transform: `scale(${1.025 - 0.025 * ein(f, 0, 24)})` }}>{children}</AbsoluteFill>;
}

// ---------------- scenes ----------------
// 01 — cold open: one command, real availability
function S01({ f, len }: any) {
  const id = "01", cA = cue(id, "কয়েকটা"), cB = cue(id, "আর স্ক্রিনে");
  const t = interpolate(f, [0, cA, cB + 10, len], [3.55, 4.4, 6.4, 7.0], clamp);   // typing AN14JANDACDXB → flights
  const z = ein(f, cB - 6, cB + 40);
  const crop = lc([0, 560, 900, 400], [0, 300, 1380, 640], z);
  return (
    <AbsoluteFill style={{ alignItems: "center", justifyContent: "center" }}>
      <div style={{ marginTop: 130, transform: `perspective(2400px) rotateX(${lerp(7, 0, z)}deg) scale(${lerp(1.04, 1, z)})` }}><Lab clip="am-book" t={t} crop={crop} w={1640} /></div>
      <div style={{ position: "absolute", left: 140, top: 44, display: "flex", gap: 34, alignItems: "baseline" }}>
        <Head f={f} at={LEAD} size={76} caret={false}>একটা কমান্ড।</Head>
        <Head f={f} at={cA} size={76}>কয়েকটা অক্ষর।</Head>
      </div>
      <Rise f={f} at={cB + 12} style={{ position: "absolute", right: 150, bottom: 36 }}><Chip f={f} at={cB + 12} on>ঢাকা → দুবাই · সব ফ্লাইট</Chip></Rise>
    </AbsoluteFill>
  );
}
// 02 — this is the daily desk job
function S02({ f, len }: any) {
  const id = "02", c2 = cue(id, "এই কোর্সে");
  const t = interpolate(f, [0, len], [7.0, 12.4], clamp);   // SS1Y1, NM1…
  return (
    <AbsoluteFill>
      <div style={{ position: "absolute", left: 130, top: 250, width: 720 }}>
        <Tag f={f} at={4}>ট্রাভেল এজেন্সির ডেস্ক</Tag>
        <Head f={f} at={LEAD} size={80} caret={false} style={{ marginTop: 26 }}>প্রতিদিন ঠিক এই কাজটাই হয়।</Head>
        <Head f={f} at={c2} size={62} style={{ marginTop: 44, color: "#fff" }}>আপনি শিখবেন, নিজের হাতে</Head>
      </div>
      <div style={{ position: "absolute", left: 900, top: 190, transform: `perspective(2200px) rotateY(${lerp(-16, -9, ein(f, 0, len))}deg) rotateX(3deg)`, transformOrigin: "left center" }}>
        <Lab clip="am-book" t={t} crop={[0, 300, 1100, 640]} w={1000} />
      </div>
    </AbsoluteFill>
  );
}
// 03 — title
function S03({ f, len }: any) {
  const id = "03", c1 = cue(id, "এআই ইউনিভার্সিটির"), c2 = cue(id, "স্বাগতম");
  const k = ein(f, 0, len);
  return (
    <AbsoluteFill>
      <div style={{ position: "absolute", right: 0, top: 0, width: 900, height: H, overflow: "hidden", clipPath: `polygon(${lerp(40, 18, ein(f, 0, 30))}% 0, 100% 0, 100% 100%, 0 100%)`, opacity: ein(f, 0, 20) }}>
        <Img src={P("shots/cover.jpg")} style={{ width: "100%", height: "100%", objectFit: "cover", transform: `scale(${1.08 + 0.08 * k})`, filter: "saturate(.9) brightness(.8)" }} />
        <div style={{ position: "absolute", inset: 0, background: `linear-gradient(90deg, ${INK} 0%, rgba(20,21,27,.35) 45%, rgba(20,21,27,.1) 100%)` }} />
      </div>
      <div style={{ position: "absolute", left: 130, top: 150 }}>
        <Rise f={f} at={2}><Logo w={170} /></Rise>
        <Tag f={f} at={LEAD} style={{ marginTop: 70 }}>আসসালামু আলাইকুম</Tag>
        <div style={{ marginTop: 26 }}>
          <Head f={f} at={c1} size={66} caret={false} style={{ color: MUT, fontWeight: 600 }}>ট্রাভেল এজেন্সি</Head>
          <Head f={f} at={c1 + 8} size={128} caret={false} style={{ lineHeight: 1.1 }}>এয়ার টিকেটিং</Head>
          <Head f={f} at={c1 + 16} size={128} style={{ lineHeight: 1.1 }}>মাস্টার কোর্স</Head>
        </div>
        <Rise f={f} at={c2} style={{ marginTop: 50 }}><div style={{ fontFamily: BN, fontWeight: 700, fontSize: 46, color: INK, background: "#fff", borderRadius: 999, padding: "12px 40px", display: "inline-block" }}>আপনাকে স্বাগতম</div></Rise>
      </div>
    </AbsoluteFill>
  );
}
// 04 — who it is for
function S04({ f }: any) {
  const id = "04";
  const items = [[Building2, "ট্রাভেল এজেন্সিতে", "টিকেটিংয়ের কাজ", cue(id, "ট্রাভেল এজেন্সি")], [Globe, "অনলাইন ট্রাভেল", "এজেন্সি (OTA)", cue(id, "অনলাইন")], [Store, "নিজের এজেন্সি", "দাঁড় করানো", cue(id, "নিজের এজেন্সি")]] as any[];
  const cz = cue(id, "শুরু হবে");
  return (
    <AbsoluteFill style={{ padding: "120px 130px" }}>
      <Tag f={f} at={2}>কোর্সটা কাদের জন্য</Tag>
      <Head f={f} at={LEAD} size={78} style={{ marginTop: 22 }}>যাঁরা এই পেশায় আসতে চান</Head>
      <div style={{ display: "flex", gap: 40, marginTop: 80 }}>
        {items.map(([Ic, a, b, at], i) => (
          <Card key={i} f={f} at={at} style={{ flex: 1, padding: "50px 44px", height: 400 }}>
            <div style={{ width: 96, height: 96, borderRadius: 24, background: "#fff", display: "flex", alignItems: "center", justifyContent: "center" }}><Ic size={52} color={INK} strokeWidth={2} /></div>
            <div style={{ fontFamily: BN, fontWeight: 800, fontSize: 54, color: "#fff", marginTop: 44, lineHeight: 1.22 }}>{a}<br />{b}</div>
            <div style={{ width: lerp(0, 120, ein(f, at + 10, at + 34)), height: 6, background: OR, borderRadius: 3, marginTop: 30 }} />
          </Card>
        ))}
      </div>
      <Rise f={f} at={cz} style={{ marginTop: 56, display: "flex", justifyContent: "center" }}><Chip f={f} at={cz} on style={{ fontSize: 38, padding: "14px 40px" }}>শুরু একদম গোড়া থেকে</Chip></Rise>
    </AbsoluteFill>
  );
}
// 05 — numbers
function Num({ f, at, n, label }: any) {
  const v = Math.round(n * ein(f, at, at + 34)), t = sp(f - at, 15, 90);
  return (
    <div style={{ opacity: Math.min(1, t * 1.6), transform: `translateY(${(1 - t) * 70}px)` }}>
      <div style={{ fontFamily: BN, fontWeight: 800, fontSize: 290, color: "#fff", lineHeight: 1 }}>{bn(v)}</div>
      <div style={{ width: 150 * ein(f, at + 8, at + 36), height: 10, background: OR, borderRadius: 5, marginTop: 14 }} />
      <div style={{ fontFamily: BN, fontWeight: 700, fontSize: 70, color: MUT, marginTop: 4 }}>{label}</div>
    </div>
  );
}
function S05({ f }: any) {
  const id = "05", c3 = cue(id, "ভিডিও");
  return (
    <AbsoluteFill style={{ padding: "110px 150px" }}>
      <Tag f={f} at={2}>পুরো কোর্সে</Tag>
      <div style={{ display: "flex", gap: 150, marginTop: 50 }}>
        <Num f={f} at={cue(id, "ষোলোটি", -6)} n={16} label="মডিউল" />
        <Num f={f} at={cue(id, "একশো", -6)} n={104} label="পাঠ" />
        <Num f={f} at={c3 - 4} n={3} label="GDS-ধাঁচ" />
      </div>
      <div style={{ display: "flex", gap: 22, marginTop: 70 }}>
        <Chip f={f} at={c3}>ভিডিও পাঠ</Chip><Chip f={f} at={cue(id, "হাতে-কলমে")}>হাতে-কলমে অনুশীলন</Chip><Chip f={f} at={cue(id, "কুইজ")}>কুইজ</Chip>
      </div>
    </AbsoluteFill>
  );
}
// 06 — the path, modules 1–9 (titles from the course outline)
function S06({ f, len }: any) {
  const id = "06";
  const M = [["কোড ও GDS-এর ভিত", "শুরুতে"], ["ফ্লাইট খোঁজা ও সিট বিক্রি", "ফ্লাইট খোঁজা"], ["PNR তৈরি ও ব্যবস্থাপনা", "পিএনআর"], ["ভাড়া ও ফেয়ার রুল", "ভাড়া আর"], ["টিকিট · ভয়েড · রিফান্ড · রিইস্যু", "টিকিট ইস্যু"], ["ভিসা ও ট্রাভেল ডকুমেন্ট", "ভিসা"], ["OTA: অনলাইন ট্রাভেল এজেন্সি", "অনলাইন ট্রাভেল"], ["এজেন্সি পরিচালনা ও আইন", "এজেন্সি চালানোর"], ["মক টেস্ট ও ক্যারিয়ার", "নিয়মকানুন"]];
  const cw = 520, ch = 150, gx = 46, gy = 40, x0 = 134, y0 = 270;
  const pos = (i: number) => { const r = Math.floor(i / 3), c = r % 2 === 0 ? i % 3 : 2 - (i % 3); return [x0 + c * (cw + gx), y0 + r * (ch + gy + 46)]; };
  const ats = M.map((m, i) => cue(id, m[1]) + (i === 8 ? 16 : 0));
  const cur = ats.filter((a) => f >= a).length - 1;
  const pts = M.map((_, i) => { const [x, y] = pos(i); return [x + cw / 2, y + ch / 2]; });
  const path = pts.map((p, i) => `${i ? "L" : "M"} ${p[0]} ${p[1]}`).join(" ");
  let total = 0; const seg = pts.map((p, i) => { if (i) total += Math.hypot(p[0] - pts[i - 1][0], p[1] - pts[i - 1][1]); return total; });
  const prog = interpolate(f, ats, seg, clamp);
  return (
    <AbsoluteFill>
      <div style={{ position: "absolute", left: 134, top: 96 }}><Tag f={f} at={2}>যা যা শিখবেন</Tag><Head f={f} at={6} size={72} style={{ marginTop: 14 }}>কোড চেনা থেকে নিজের এজেন্সি</Head></div>
      <svg width={W} height={H} style={{ position: "absolute", inset: 0 }}>
        <path d={path} fill="none" stroke="rgba(255,255,255,.12)" strokeWidth={4} strokeDasharray="4 14" strokeLinecap="round" />
        <path d={path} fill="none" stroke={OR} strokeWidth={5} strokeDasharray={`${prog} ${total + 10}`} strokeLinecap="round" />
      </svg>
      {M.map((m, i) => {
        const [x, y] = pos(i), on = i <= cur, t = sp(f - ats[i] + 4, 15, 120);
        return (
          <div key={i} style={{ position: "absolute", left: x, top: y, width: cw, height: ch, background: on ? (i === cur ? "#fff" : INK2) : "rgba(28,30,39,.55)", border: `1.5px solid ${on ? "rgba(255,255,255,.28)" : LINE}`, borderRadius: 24, display: "flex", alignItems: "center", gap: 22, padding: "0 28px", boxSizing: "border-box", opacity: 0.35 + 0.65 * Math.min(1, t), transform: `scale(${0.95 + 0.05 * Math.min(1, t)})`, boxShadow: i === cur ? "0 24px 70px rgba(0,0,0,.5)" : "none" }}>
            <div style={{ fontFamily: BN, fontWeight: 800, fontSize: 44, color: i === cur ? "#fff" : on ? INK : MUT, background: i === cur ? OR : on ? "#fff" : "rgba(255,255,255,.08)", width: 72, height: 72, borderRadius: 20, display: "flex", alignItems: "center", justifyContent: "center", flex: "none" }}>{bn(i + 1)}</div>
            <div style={{ fontFamily: BN, fontWeight: 700, fontSize: 35, lineHeight: 1.22, color: i === cur ? INK : on ? "#fff" : MUT }}>{m[0]}</div>
          </div>
        );
      })}
    </AbsoluteFill>
  );
}
// 07 — Sabre + Galileo tracks, fare workbook, case files (modules 10–13)
function Big({ f, at, no, Ic, title, sub, stat, hot }: any) {
  return (
    <Card f={f} at={at} hot={hot} style={{ flex: 1, padding: "40px 40px 38px", minHeight: 610, boxSizing: "border-box", display: "flex", flexDirection: "column" }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
        <div style={{ fontFamily: BN, fontWeight: 600, fontSize: 28, color: MUT }}>মডিউল {bn(no)}</div>
        <Ic size={46} color="#fff" strokeWidth={1.8} />
      </div>
      <div style={{ fontFamily: BN, fontWeight: 800, fontSize: 56, color: "#fff", lineHeight: 1.18, marginTop: 34 }}>{title}</div>
      <div style={{ fontFamily: BN, fontWeight: 500, fontSize: 30, color: MUT, lineHeight: 1.4, marginTop: 18 }}>{sub}</div>
      {stat && <div style={{ marginTop: "auto", fontFamily: BN, fontWeight: 800, fontSize: 36, whiteSpace: "nowrap", color: INK, background: "#fff", borderRadius: 18, padding: "10px 22px", alignSelf: "flex-start", opacity: ein(f, at + 14, at + 30) }}>{stat}</div>}
    </Card>
  );
}
function S07({ f }: any) {
  const id = "07";
  return (
    <AbsoluteFill style={{ padding: "110px 110px" }}>
      <Tag f={f} at={2}>শুধু Amadeus নয়</Tag>
      <Head f={f} at={LEAD} size={76} style={{ marginTop: 18 }}>তিন সিস্টেম, হিসাব আর বাস্তব কেস</Head>
      <div style={{ display: "flex", gap: 30, marginTop: 64 }}>
        <Big f={f} at={cue(id, "সেবার")} no={10} Ic={Keyboard} title="Sabre ট্র্যাক" sub="সাইন-ইন থেকে টিকিট" />
        <Big f={f} at={cue(id, "গ্যালিলিওর")} no={11} Ic={Keyboard} title="Galileo ট্র্যাক" sub="সাইন-ইন থেকে টিকিট" />
        <Big f={f} at={cue(id, "আছে ভাড়ার")} no={12} Ic={Calculator} title="ভাড়ার হিসাব ওয়ার্কবুক" sub="রুল, রিইস্যু, রিফান্ড" stat="১৬টি কষা উদাহরণ" hot />
        <Big f={f} at={cue(id, "আর ছয়টি")} no={13} Ic={FolderOpen} title="কেস ফাইল" sub="শুরু থেকে শেষ, যাত্রীর গল্প ধরে" stat="৬টি কেস" />
      </div>
    </AbsoluteFill>
  );
}
// 08 — agency desk + job kit (modules 14–15)
function S08({ f }: any) {
  const id = "08";
  const A = [["গ্রুপ বুকিং", "গ্রুপ বুকিং"], ["BSP রিপোর্ট", "বিএসপি"], ["ADM", "এডিএম"]], B = [["৬০টি ইন্টারভিউ প্রশ্ন", "ইন্টারভিউয়ের"], ["সিভির নমুনা", "সিভির"], ["প্রথম ৯০ দিনের গাইড", "প্রথম নব্বই"]];
  const Col = ({ at, no, Ic, title, rows }: any) => (
    <Card f={f} at={at} style={{ flex: 1, padding: "46px 50px", minHeight: 600, boxSizing: "border-box" }}>
      <div style={{ display: "flex", alignItems: "center", gap: 22 }}>
        <div style={{ width: 84, height: 84, borderRadius: 22, background: "#fff", display: "flex", alignItems: "center", justifyContent: "center" }}><Ic size={46} color={INK} /></div>
        <div><div style={{ fontFamily: BN, fontWeight: 600, fontSize: 28, color: MUT }}>মডিউল {bn(no)}</div><div style={{ fontFamily: BN, fontWeight: 800, fontSize: 56, color: "#fff", lineHeight: 1.15 }}>{title}</div></div>
      </div>
      <div style={{ marginTop: 44, display: "flex", flexDirection: "column", gap: 20 }}>
        {rows.map(([lab, key]: any, i: number) => { const a = cue(id, key), t = ein(f, a, a + 16); return (
          <div key={i} style={{ display: "flex", alignItems: "center", gap: 20, fontFamily: BN, fontWeight: 700, fontSize: 46, color: "#fff", opacity: 0.25 + 0.75 * t, transform: `translateX(${(1 - t) * 30}px)` }}>
            <span style={{ width: 46, height: 46, borderRadius: 14, background: t > 0.5 ? OR : "rgba(255,255,255,.1)", display: "flex", alignItems: "center", justifyContent: "center" }}><Check size={30} color="#fff" strokeWidth={3} /></span>{lab}
          </div>); })}
      </div>
    </Card>
  );
  return (
    <AbsoluteFill style={{ padding: "120px 130px" }}>
      <Tag f={f} at={2}>অফিসের বাস্তব কাজ, আর চাকরির প্রস্তুতি</Tag>
      <div style={{ display: "flex", gap: 44, marginTop: 50 }}>
        <Col at={LEAD} no={14} Ic={Users} title="এজেন্সির ডেস্কে প্রতিদিন" rows={A} />
        <Col at={cue(id, "আর চাকরির")} no={15} Ic={Briefcase} title="চাকরির কিট" rows={B} />
      </div>
    </AbsoluteFill>
  );
}
// 09 — the lab: sign-in → first PNR (real recording, synced step list)
const BOOK = [["এক ট্যাপে সাইন-ইন", 1.6], ["ফ্লাইট খোঁজা", 3.9], ["সিট নেওয়া", 7.2], ["যাত্রীর নাম", 9.5], ["ফোন নম্বর", 12.6], ["সেভ", 19.9]] as [string, number][];
function Steps({ f, items, at }: { f: number; items: [string, number][]; at: (sec: number) => number }) {
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
      {items.map(([lab, sec], i) => { const a = at(sec), on = f >= a, t = ein(f, a, a + 12), nxt = i + 1 < items.length ? at(items[i + 1][1]) : 1e9, cur = on && f < nxt; return (
        <div key={i} style={{ display: "flex", alignItems: "center", gap: 18, fontFamily: BN, fontWeight: 700, fontSize: 36, color: on ? "#fff" : "#6c7180", background: cur ? "rgba(255,255,255,.09)" : "transparent", border: `1.5px solid ${cur ? "rgba(255,255,255,.3)" : "transparent"}`, borderRadius: 18, padding: "10px 18px", transform: `translateX(${cur ? 8 : 0}px)` }}>
          <span style={{ width: 44, height: 44, borderRadius: 13, flex: "none", background: on ? (cur ? OR : "#fff") : "rgba(255,255,255,.08)", display: "flex", alignItems: "center", justifyContent: "center", transform: `scale(${0.85 + 0.15 * t})` }}>{on && !cur ? <Check size={28} color={INK} strokeWidth={3.2} /> : <span style={{ fontSize: 26, color: cur ? "#fff" : "#6c7180" }}>{bn(i + 1)}</span>}</span>{lab}
        </div>); })}
    </div>
  );
}
function S09({ f, len }: any) {
  const id = "09", cGo = cue(id, "এক ট্যাপে", -8), cEnd = cue(id, "আপনার প্রথম", -4);
  const map = (sec: number) => interpolate(sec, [0.9, 22.2], [cGo, cEnd], clamp);
  const t = interpolate(f, [0, cGo, cEnd, len], [0.9, 0.9, 22.2, 24.6], clamp);
  const zin = ein(f, 0, 30), done = ein(f, cEnd + 4, cEnd + 22);
  return (
    <AbsoluteFill>
      <div style={{ position: "absolute", left: 96, top: 46, width: 500 }}>
        <Tag f={f} at={2}>কোর্সের সবচেয়ে বড় শক্তি</Tag>
        <Head f={f} at={cue(id, "টিকেটিং ল্যাব", -6)} size={80} style={{ marginTop: 10, flexWrap: "nowrap" }}>টিকেটিং ল্যাব</Head>
        <Rise f={f} at={cue(id, "ব্রাউজারেই")} style={{ marginTop: 10, marginBottom: 14 }}><Chip f={f} at={cue(id, "ব্রাউজারেই")}>ব্রাউজারেই চলে</Chip></Rise>
        <Steps f={f} items={BOOK} at={map} />
        <div style={{ marginTop: 26, opacity: done, transform: `scale(${0.9 + 0.1 * done})`, transformOrigin: "left center", fontFamily: BN, fontWeight: 800, fontSize: 44, color: INK, background: "#fff", borderRadius: 20, padding: "14px 28px", display: "inline-flex", alignItems: "center", gap: 14 }}><Check size={38} color={OR} strokeWidth={3.4} />প্রথম PNR তৈরি</div>
      </div>
      <div style={{ position: "absolute", left: 630, top: 190, transform: `perspective(2600px) rotateY(${lerp(-10, -2.5, zin)}deg) scale(${lerp(0.94, 1, zin)})`, transformOrigin: "left center" }}>
        <Lab clip="am-book" t={t} crop={T_TERM} w={1210} />
      </div>
    </AbsoluteFill>
  );
}
// 10 — price → pay → ticket → e-ticket receipt; void/refund/reissue
const TKT = [["ভাড়া বের করা", 0.9], ["পেমেন্ট", 5.3], ["টিকিট ইস্যু", 8.8], ["ই-টিকিট রসিদ", 11.9]] as [string, number][];
function S10({ f, len }: any) {
  const id = "10", cR = cue(id, "আর হাতে", 4), cV = cue(id, "ভয়েড", -4);
  const map = (sec: number) => interpolate(sec, [0.4, 12.6], [LEAD, cR], clamp);
  const t = interpolate(f, [0, LEAD, cR, cR + 30], [0.4, 0.4, 12.6, 14.2], clamp);
  const r = sp(f - cR - 6, 17, 70), v = ein(f, cV, cV + 20);
  const tv = interpolate(f, [cV, len], [0.4, 7.6], clamp);
  return (
    <AbsoluteFill>
      <div style={{ position: "absolute", left: 96, top: 96, width: 470 }}>
        <Tag f={f} at={2}>ল্যাবে, নিজের হাতে</Tag>
        <Head f={f} at={LEAD} size={74} style={{ marginTop: 14, marginBottom: 34 }}>টিকিট ইস্যু</Head>
        <Steps f={f} items={TKT} at={map} />
        <div style={{ marginTop: 36, display: "flex", flexWrap: "wrap", gap: 14, opacity: v }}>
          {["ভয়েড", "রিফান্ড", "রিইস্যু"].map((x, i) => <Chip key={i} f={f} at={cV + i * 6} on>{x}</Chip>)}
        </div>
      </div>
      <div style={{ position: "absolute", left: 610, top: 170, opacity: 1 - 0.5 * Math.min(1, r) * (1 - v), transform: `perspective(2600px) rotateY(-3deg) scale(${lerp(1, 0.94, Math.min(1, r))})`, transformOrigin: "left center" }}>
        {f < cV ? <Lab clip="am-ticket" t={t} crop={[0, 272, 1240, 690]} w={1100} /> : <Lab clip="am-void" t={tv} crop={[0, 272, 1240, 690]} w={1100} />}
      </div>
      <div style={{ position: "absolute", left: lerp(1560, 1250, Math.min(1, r)) + v * 60, top: 90, width: 610, height: 900, borderRadius: 18, overflow: "hidden", boxShadow: "0 60px 150px rgba(0,0,0,.7)", opacity: Math.min(1, r * 1.6), transform: `perspective(2000px) rotateY(${lerp(-38, -8, Math.min(1, r))}deg) rotateZ(${lerp(6, 1.5, Math.min(1, r))}deg) scale(${lerp(0.7, 1, Math.min(1, r)) - v * 0.06})`, background: "#fff" }}>
        <Img src={P("shots/receipt.jpg")} style={{ width: "128%", marginLeft: "-3%", maxWidth: "none", transform: `translateY(${-interpolate(f, [cR + 60, len], [0, 150], clamp)}px)` }} />
      </div>
    </AbsoluteFill>
  );
}
// 11 — one job, three systems (three real recordings side by side)
function S11({ f, len }: any) {
  const id = "11";
  const cols = [["Amadeus-ধাঁচ", "am-book", cue(id, "অ্যামাডিউস", -6), [3.6, 10.6]], ["Galileo-ধাঁচ", "ga-book", cue(id, "গ্যালিলিও", -6), [0.5, 9.6]], ["Sabre-ধাঁচ", "sa-book", cue(id, "সেবার", -6), [0.5, 9.8]]] as any[];
  return (
    <AbsoluteFill style={{ padding: "96px 70px" }}>
      <div style={{ paddingLeft: 40 }}><Tag f={f} at={2}>একই কাজ</Tag><Head f={f} at={LEAD} size={84} style={{ marginTop: 14 }}>তিন ধাঁচে শিখবেন</Head></div>
      <div style={{ display: "flex", gap: 26, marginTop: 56 }}>
        {cols.map(([lab, clip, at, [a, b]], i) => { const t = sp(f - at, 16, 90), on = f >= at; return (
          <div key={i} style={{ flex: 1, opacity: 0.25 + 0.75 * Math.min(1, t), transform: `translateY(${(1 - Math.min(1, t)) * 50}px)` }}>
            <div style={{ fontFamily: BN, fontWeight: 800, fontSize: 46, color: on ? "#fff" : MUT, marginBottom: 18, display: "flex", alignItems: "center", gap: 14 }}><span style={{ width: 12, height: 40, background: on ? OR : "rgba(255,255,255,.2)", borderRadius: 3 }} />{lab}</div>
            <Lab clip={clip} t={interpolate(f, [at, len], [a, b], clamp)} crop={[0, 286, 800, 660]} w={576} bar={false} radius={18} />
          </div>); })}
      </div>
      <Rise f={f} at={cue(id, "অফিসে")} style={{ marginTop: 40, display: "flex", justifyContent: "center" }}><Chip f={f} at={cue(id, "অফিসে")} style={{ fontSize: 34 }}>অফিসে যে সিস্টেমই থাকুক, কমান্ডগুলো চেনা থাকবে</Chip></Rise>
    </AbsoluteFill>
  );
}
// 12 — lab extras (four real panels)
function S12({ f }: any) {
  const id = "12";
  const X = [["case", "গ্রাহক কেস", "প্রতিবার নতুন যাত্রী", cue(id, "গ্রাহক কেস", -6)], ["exam", "সময় ধরা পরীক্ষা", "৩ ধাপ · পাস করলে অনুশীলন সনদ", cue(id, "তিন ধাপের", -6)], ["chal", "দৈনিক চ্যালেঞ্জ", "প্রতিদিন নতুন কেস", cue(id, "প্রতিদিন", -6)], ["path", "৭ দিনের পথ", "নতুনদের জন্য", cue(id, "আর নতুনদের", -6)]] as any[];
  const cur = X.filter((x) => f >= x[3]).length - 1;
  return (
    <AbsoluteFill style={{ padding: "84px 90px" }}>
      <div style={{ paddingLeft: 20 }}><Tag f={f} at={2}>ল্যাবে আরও যা আছে</Tag></div>
      <div style={{ display: "flex", gap: 30, marginTop: 36, alignItems: "flex-start" }}>
        {X.map(([img, a, b, at], i) => { const t = sp(f - at, 16, 90), on = i === cur; return (
          <div key={i} style={{ flex: 1, opacity: 0.2 + 0.8 * Math.min(1, t), transform: `translateY(${(1 - Math.min(1, t)) * 70 - (on ? 16 : 0)}px) perspective(1800px) rotateX(${(1 - Math.min(1, t)) * 12}deg)` }}>
            <div style={{ height: 620, borderRadius: 22, overflow: "hidden", border: `2px solid ${on ? OR : "rgba(255,255,255,.14)"}`, boxShadow: on ? "0 40px 110px rgba(0,0,0,.6)" : "0 20px 60px rgba(0,0,0,.35)", background: "#0d1220" }}>
              <Img src={P(`shots/tab-${img}.jpg`)} style={{ width: "100%", transform: `scale(${1 + 0.03 * ein(f, at, at + 160)})`, transformOrigin: "top center" }} />
            </div>
            <div style={{ fontFamily: BN, fontWeight: 800, fontSize: 44, color: "#fff", marginTop: 26 }}>{a}{on ? <Caret f={f} /> : null}</div>
            <div style={{ fontFamily: BN, fontWeight: 500, fontSize: 28, color: MUT, marginTop: 6 }}>{b}</div>
          </div>); })}
      </div>
    </AbsoluteFill>
  );
}
// 13 — AI helper, handbook, certificate
function S13({ f }: any) {
  const id = "13", cG = cue(id, "এআই সহায়ক", -8), cQ = cue(id, "যেকোনো প্রশ্ন"), cB = cue(id, "সঙ্গে আছে", -4), cC = cue(id, "আর কোর্স শেষে", -4);
  const ring = sp(f - cG, 14, 90);
  return (
    <AbsoluteFill style={{ padding: "110px 120px" }}>
      <Tag f={f} at={2}>আটকে গেলে, পাশে আছে</Tag>
      <div style={{ display: "flex", gap: 40, marginTop: 50 }}>
        <Card f={f} at={cG} style={{ flex: 1.25, padding: 46, minHeight: 600, boxSizing: "border-box" }}>
          <div style={{ display: "flex", alignItems: "center", gap: 30 }}>
            <div style={{ width: 190, height: 190, borderRadius: 999, padding: 7, background: OR, transform: `scale(${0.7 + 0.3 * Math.min(1, ring)})`, flex: "none" }}><Img src={P("shots/guru.jpg")} style={{ width: "100%", height: "100%", borderRadius: 999, objectFit: "cover", border: `6px solid ${INK2}`, boxSizing: "border-box" }} /></div>
            <div>
              <div style={{ display: "inline-flex", alignItems: "center", gap: 10, fontFamily: BN, fontWeight: 600, fontSize: 28, color: MUT }}><Bot size={32} color={MUT} />এআই সহায়ক</div>
              <div style={{ fontFamily: BN, fontWeight: 800, fontSize: 84, color: "#fff", lineHeight: 1.1 }}>টিকিট গুরু</div>
            </div>
          </div>
          <Rise f={f} at={cQ} style={{ marginTop: 46 }}><div style={{ fontFamily: BN, fontWeight: 600, fontSize: 38, color: INK, background: "#fff", borderRadius: "26px 26px 26px 6px", padding: "20px 30px", display: "inline-block" }}>যেকোনো প্রশ্ন, বাংলায়</div></Rise>
          <Rise f={f} at={cue(id, "স্ক্রিনশট")} style={{ marginTop: 18 }}><div style={{ fontFamily: BN, fontWeight: 600, fontSize: 38, color: "#fff", background: "rgba(255,255,255,.09)", border: `1.5px solid ${LINE}`, borderRadius: "26px 26px 26px 6px", padding: "20px 30px", display: "inline-block" }}>স্ক্রিনশট দিয়েও জিজ্ঞেস করা যায়</div></Rise>
        </Card>
        <div style={{ flex: 1, display: "flex", flexDirection: "column", gap: 40 }}>
          <Card f={f} at={cB} style={{ padding: "40px 44px", flex: 1 }}>
            <BookOpen size={54} color="#fff" strokeWidth={1.8} />
            <div style={{ fontFamily: BN, fontWeight: 800, fontSize: 54, color: "#fff", marginTop: 20, lineHeight: 1.18 }}>GDS কমান্ড হ্যান্ডবুক</div>
            <div style={{ fontFamily: BN, fontWeight: 500, fontSize: 30, color: MUT, marginTop: 10 }}>Amadeus · Sabre · Galileo — সব কমান্ড এক জায়গায়</div>
          </Card>
          <Card f={f} at={cC} style={{ padding: "40px 44px", flex: 1 }}>
            <Award size={54} color="#fff" strokeWidth={1.8} />
            <div style={{ fontFamily: BN, fontWeight: 800, fontSize: 54, color: "#fff", marginTop: 20 }}>সার্টিফিকেট</div>
            <div style={{ fontFamily: BN, fontWeight: 500, fontSize: 30, color: MUT, marginTop: 10 }}>কোর্স শেষে, চূড়ান্ত পরীক্ষায় পাস করলে</div>
          </Card>
        </div>
      </div>
    </AbsoluteFill>
  );
}
// 13b — the mobile app
function Phone({ src, style, h = 860 }: any) {
  return <div style={{ height: h, aspectRatio: "390/844", borderRadius: 54, padding: 12, background: "#0a0b0f", border: "2px solid rgba(255,255,255,.22)", boxShadow: "0 60px 150px rgba(0,0,0,.7)", boxSizing: "border-box", ...style }}><Img src={src} style={{ width: "100%", height: "100%", objectFit: "cover", objectPosition: "top", borderRadius: 42 }} /></div>;
}
function S13b({ f, len }: any) {
  const id = "13b", k = ein(f, 0, len), a = sp(f - 4, 16, 80), b = sp(f - cue(id, "এমনকি", -6), 16, 80);
  const chips = [["ভিডিও", "ভিডিও"], ["পাঠ", "পাঠ,"], ["কুইজ", "কুইজ"], ["টিকেটিং ল্যাব", "এমনকি"]];
  return (
    <AbsoluteFill>
      <div style={{ position: "absolute", left: 130, top: 190, width: 800 }}>
        <Tag f={f} at={2}><Smartphone size={30} color={MUT} />মোবাইল অ্যাপ</Tag>
        <Head f={f} at={LEAD} size={92} style={{ marginTop: 18 }}>পুরো কোর্স, আপনার পকেটে</Head>
        <div style={{ display: "flex", flexWrap: "wrap", gap: 16, marginTop: 50 }}>{chips.map(([lab, key], i) => <Chip key={i} f={f} at={cue(id, key)} on={i === 3} style={{ fontSize: 36 }}>{lab}</Chip>)}</div>
        <Rise f={f} at={cue(id, "বাসে")} style={{ marginTop: 50, fontFamily: BN, fontWeight: 600, fontSize: 44, color: MUT }}>বাসে, অফিসে, বাসায় — যেখানে খুশি শিখুন</Rise>
      </div>
      <div style={{ position: "absolute", left: 1010, top: 130 - k * 26, opacity: Math.min(1, a * 1.5), transform: `translateY(${(1 - Math.min(1, a)) * 120}px) rotate(-5deg)` }}><Phone src={P("shots/app-gds-call.jpg")} h={800} /></div>
      <div style={{ position: "absolute", left: 1350, top: 110 + k * 22, opacity: Math.min(1, b * 1.5), transform: `translateY(${(1 - Math.min(1, b)) * 140}px) rotate(4deg)` }}><Phone src={P("shots/mob-lab.jpg")} h={880} /></div>
    </AbsoluteFill>
  );
}
// 14 — how you learn (the loop)
function S14({ f }: any) {
  const id = "14";
  const st = [[PlayCircle, "ভিডিও দেখুন", "প্রথমে পাঠের"], [Keyboard, "ল্যাবে টাইপ করুন", "তারপর সেই"], [ListChecks, "কুইজ দিন", "মডিউল শেষে"], [FolderOpen, "কেস ফাইল", "কেস ফাইল"], [Timer, "চূড়ান্ত পরীক্ষা", "সব শেষে"], [Award, "সার্টিফিকেট", "আর সার্টিফিকেট"]] as any[];
  const ats = st.map((s) => cue(id, s[2], -4)), cur = ats.filter((a) => f >= a).length - 1;
  const x0 = 150, gap = 300, y = 520, prog = interpolate(f, ats, st.map((_, i) => i * gap), clamp);
  return (
    <AbsoluteFill>
      <div style={{ position: "absolute", left: 130, top: 130 }}><Tag f={f} at={2}>শেখার পদ্ধতি</Tag><Head f={f} at={LEAD} size={92} style={{ marginTop: 16 }}>কীভাবে শিখবেন</Head></div>
      <div style={{ position: "absolute", left: x0 + 70, top: y + 67, width: gap * 5, height: 6, background: "rgba(255,255,255,.12)", borderRadius: 3 }} />
      <div style={{ position: "absolute", left: x0 + 70, top: y + 67, width: prog, height: 6, background: OR, borderRadius: 3 }} />
      {st.map(([Ic, lab], i) => { const on = i <= cur, c = i === cur, t = sp(f - ats[i], 13, 130); return (
        <div key={i} style={{ position: "absolute", left: x0 + i * gap - 80, top: y, width: 300, textAlign: "center" }}>
          <div style={{ width: 140, height: 140, margin: "0 auto", borderRadius: 40, background: c ? OR : on ? "#fff" : INK2, border: `2px solid ${on ? "transparent" : LINE}`, display: "flex", alignItems: "center", justifyContent: "center", transform: `scale(${on ? 0.86 + 0.14 * Math.min(1.1, t) + (c ? 0.08 : 0) : 0.86})`, boxShadow: c ? "0 24px 70px rgba(255,90,31,.35)" : "none" }}><Ic size={68} color={c ? "#fff" : on ? INK : "#6c7180"} strokeWidth={1.9} /></div>
          <div style={{ fontFamily: BN, fontWeight: 600, fontSize: 28, color: MUT, marginTop: 26 }}>ধাপ {bn(i + 1)}</div>
          <div style={{ fontFamily: BN, fontWeight: 800, fontSize: 40, color: on ? "#fff" : "#6c7180", marginTop: 4, lineHeight: 1.2 }}>{lab}</div>
          {i === 4 && <div style={{ fontFamily: BN, fontWeight: 600, fontSize: 28, color: MUT, marginTop: 6, opacity: on ? 1 : 0 }}>৩০টি প্রশ্ন</div>}
        </div>); })}
    </AbsoluteFill>
  );
}
// 14b — habits
function S14b({ f }: any) {
  const id = "14b";
  const rows = [["প্রতিদিন অল্প অল্প করে এগোন", LEAD], ["যেখানে থামবেন, সেখান থেকেই আবার শুরু", cue(id, "যেখানে")], ["শুধু দেখলে হবে না", cue(id, "আর মনে")]] as any[];
  const cz = cue(id, "হাত চালাতে", -4);
  return (
    <AbsoluteFill style={{ padding: "150px 150px" }}>
      <Tag f={f} at={2}>তিনটা ছোট পরামর্শ</Tag>
      <div style={{ marginTop: 50, display: "flex", flexDirection: "column", gap: 34 }}>
        {rows.map(([lab, at]: any, i: number) => <Rise key={i} f={f} at={at} style={{ display: "flex", alignItems: "center", gap: 30 }}><span style={{ fontFamily: BN, fontWeight: 800, fontSize: 60, color: INK, background: "#fff", width: 92, height: 92, borderRadius: 26, display: "flex", alignItems: "center", justifyContent: "center", flex: "none" }}>{bn(i + 1)}</span><span style={{ fontFamily: BN, fontWeight: 700, fontSize: 66, color: "#fff" }}>{lab}</span></Rise>)}
      </div>
      <div style={{ marginTop: 70 }}><Head f={f} at={cz} size={112}>হাত চালাতে হবে ল্যাবে</Head></div>
    </AbsoluteFill>
  );
}
// 15 — honesty
function S15({ f }: any) {
  const id = "15";
  const rows = [["ল্যাবটা শেখার সিমুলেটর — আসল GDS নয়", "ল্যাবটা"], ["ফ্লাইট আর ভাড়া কাল্পনিক", "এখানকার"], ["সার্টিফিকেট আমাদের নিজস্ব — IATA বা কোনো GDS কোম্পানির নয়", "সার্টিফিকেটটা"], ["চাকরির নিশ্চয়তা কেউ দিতে পারে না", "আর চাকরির"]];
  const cz = cue(id, "তবে দক্ষতাটা", -4);
  return (
    <AbsoluteFill style={{ padding: "110px 150px" }}>
      <Tag f={f} at={2}>একটা কথা পরিষ্কার বলে রাখি</Tag>
      <div style={{ marginTop: 54, display: "flex", flexDirection: "column", gap: 26 }}>
        {rows.map(([lab, key], i) => { const a = cue(id, key, -4), t = ein(f, a, a + 18); return (
          <div key={i} style={{ display: "flex", alignItems: "center", gap: 28, opacity: t, transform: `translateX(${(1 - t) * -40}px)`, background: INK2, border: `1.5px solid ${LINE}`, borderRadius: 24, padding: "26px 34px" }}>
            <span style={{ width: 12, height: 56, background: "#fff", borderRadius: 3, flex: "none" }} />
            <span style={{ fontFamily: BN, fontWeight: 700, fontSize: 48, color: "#fff", lineHeight: 1.25 }}>{lab}</span>
          </div>); })}
      </div>
      <div style={{ marginTop: 56 }}><Head f={f} at={cz} size={96}>তবে দক্ষতাটা হবে আপনার নিজের</Head></div>
    </AbsoluteFill>
  );
}
// 16 — outro
function S16({ f, len }: any) {
  const id = "16", c2 = cue(id, "আপনার টিকেটিং"), end = vf(id) + LEAD + 8;
  const l = sp(f - end, 15, 80);
  const o1 = 1 - ein(f, end - 6, end + 6);
  return (
    <AbsoluteFill style={{ alignItems: "center", justifyContent: "center" }}>
      <div style={{ opacity: o1, textAlign: "center", position: "absolute" }}>
        <Head f={f} at={LEAD} size={120} style={{ justifyContent: "center" }}>চলুন, প্রথম পাঠ শুরু করি</Head>
        <Rise f={f} at={c2} style={{ marginTop: 40, fontFamily: BN, fontWeight: 600, fontSize: 54, color: MUT, display: "flex", alignItems: "center", gap: 20, justifyContent: "center" }}><Plane size={52} color={OR} />আপনার টিকেটিং যাত্রা শুভ হোক</Rise>
      </div>
      <div style={{ opacity: Math.min(1, l * 1.4), transform: `scale(${0.86 + 0.14 * Math.min(1, l)})`, textAlign: "center", position: "absolute" }}>
        <Logo w={420} />
        <div style={{ fontFamily: BN, fontWeight: 700, fontSize: 46, color: "#fff", marginTop: 44 }}>ট্রাভেল এজেন্সি এয়ার টিকেটিং মাস্টার কোর্স</div>
        <div style={{ fontFamily: MONO, fontSize: 34, color: MUT, marginTop: 18 }}>aiuniversitybd.com</div>
      </div>
    </AbsoluteFill>
  );
}
const COMP: Record<string, React.FC<any>> = { "01": S01, "02": S02, "03": S03, "04": S04, "05": S05, "06": S06, "07": S07, "08": S08, "09": S09, "10": S10, "11": S11, "12": S12, "13": S13, "13b": S13b, "14": S14, "14b": S14b, "15": S15, "16": S16 };

function Fonts() {
  const [h] = useState(() => delayRender("fonts", { timeoutInMilliseconds: 60000 }));
  useEffect(() => {
    const L: [string, string, any][] = [["Anek", "fonts/AnekBangla.ttf", { weight: "100 800", stretch: "75% 125%" }], ["JBMono", "fonts/JetBrainsMono-Regular.ttf", { weight: "400" }], ["JBMono", "fonts/JetBrainsMono-Bold.ttf", { weight: "700" }]];
    Promise.all(L.map(([n, u, d]) => new FontFace(n, `url(${staticFile(u)})`, d).load().then((ff) => (document as any).fonts.add(ff)).catch(() => {}))).then(() => continueRender(h));
  }, [h]);
  return null;
}
function Local({ s }: any) { const f = useCurrentFrame(); const C = COMP[s.id]; return <Sc f={f} len={s.len}><C f={f} len={s.len} /></Sc>; }

export const Film: React.FC = () => {
  setBase(RID);
  const g = useCurrentFrame(), total = totalFrames();
  const mv = interpolate(g, [0, 40, total - 110, total - 6], [0, 0.06, 0.06, 0], clamp);
  return (
    <AbsoluteFill style={{ background: INK }}>
      <Fonts />
      <Bg g={g} />
      {SCENES.map((s) => (
        <Sequence key={s.id} from={s.from} durationInFrames={s.len} name={`S${s.id}`}>
          <Local s={s} />
          <Sequence from={LEAD}><Audio src={P(`vo/${s.id}.mp3`)} /></Sequence>
          {s.from > 0 && <Audio src={P("sfx/whoosh.mp3")} volume={0.09} />}
        </Sequence>
      ))}
      <Audio src={P("music.mp3")} loop volume={() => mv} />
      <Img src={P("grain.png")} style={{ position: "absolute", inset: 0, width: W, height: H, opacity: 0.05, mixBlendMode: "overlay" }} />
      <div style={{ position: "absolute", right: 56, top: 44, opacity: g > SCENES[3].from && g < SCENES[SCENES.length - 1].from ? 0.9 : 0 }}><Logo w={104} /></div>
    </AbsoluteFill>
  );
};

export { Caret, Rise, Head, Tag, Chip, Card, Logo, Lab, Bg, Fonts, P, ein, sp, lerp, bn, clamp, lc, BN, MONO, INK, INK2, LINE, OR, MUT, T_TERM, FPS };
