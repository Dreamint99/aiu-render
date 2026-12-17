// Visa course WELCOME / promo film "নিজের ভিসা নিজে করুন" (AI University, 2026-12-17) — same style as the air-ticketing welcome.
// Brand C: ink, white, one orange accent. Hook: "a CV costs how much? — price later" (owner); NO price anywhere.
// Every number = OEP/BMET clearance (educator/work/_topics/visa-research/bmet-oep.md). Voice: scripts/vwel_make.py (free fish, Maksud).
// Render: scripts/vwel_cloud.py (aiu-render kind=atw comp=VisaWelcome, public atw/promo-v2 → R2 media/visa-self/promo-v2).
import React from "react";
import { AbsoluteFill, Audio, Freeze, Img, OffthreadVideo, Sequence, interpolate, staticFile, useCurrentFrame } from "remotion";
import { Briefcase, GraduationCap, Plane, FileText, Mail, FilePenLine, Map, CalendarCheck, ListChecks, UserRound as Linkedin, Bot, Smartphone, ShieldCheck, Check, X, Globe, Landmark, Search, BadgeCheck, Building2, Banknote, Luggage, PlaneLanding, IdCard, BookOpen } from "lucide-react";
import { Rise, Head, Tag, Chip, Card, Bg, Fonts, ein, sp, lerp, bn, clamp, BN, MONO, INK, INK2, LINE, OR, MUT, Caret } from "./Film";
import DURS from "./visa-durs.json";
import SCRIPT from "./visa-script.json";

export const VRID = "promo-v2";
const FPS = 30, W = 1920, H = 1080, LEAD = 10, TAIL = 14;
const EXTRA: Record<string, number> = { v01: 30, v02: 24, v03: 26, v04: 30, v05: 12, v06: 16, v07: 20, v08: 20, v09: 14, v10: 18, v11: 18, v12: 18, v13: 20, v14: 24, v15: 18, v16: 22, v17: 16, v18: 20, v19: 90 };
const P = (f: string) => staticFile(`atw/${VRID}/${f}`);
const D: Record<string, number> = DURS as any;
const LINES: { id: string; t: string }[] = (SCRIPT as any).lines;
const TXT: Record<string, string> = Object.fromEntries(LINES.map((l) => [l.id, l.t]));
const vf = (id: string) => Math.round((D[id] || 4) * FPS);
export const VSCENES = (() => { let at = 0; return LINES.map((l) => { const len = vf(l.id) + LEAD + TAIL + (EXTRA[l.id] || 0); const s = { id: l.id, from: at, len }; at += len; return s; }); })();
export const visaFrames = () => VSCENES.reduce((a, s) => a + s.len, 0);
const cue = (id: string, sub: string, off = 0) => { const t = TXT[id], i = Math.max(0, t.indexOf(sub)); return Math.round(LEAD + (i / t.length) * vf(id)) + off; };
const grp = (n: number) => { const s = String(n); if (s.length <= 3) return bn(s); const h = s.slice(0, -3), t = s.slice(-3); return bn(h.replace(/\B(?=(\d{2})+(?!\d))/g, ",") + "," + t); };

function Logo({ w = 150, style }: any) { return <Img src={P("logo-dark.svg")} style={{ width: w, ...style }} />; }
// a short screen clip shown on a loop inside a browser frame
const DUR: Record<string, number> = { "rec-cv-wizard": 10, "rec-cv-styles": 10, "rec-linkedin": 10, "rec-email": 9.9, "rec-sop": 9.2, "rec-itinerary": 9.2, "rec-checklist": 10, "l-portugal": 5, "l-saudi": 5, "l-sop": 5, "l-visa-12": 8, "l-visa-80": 8, "l-visa-89": 8, "l-visa-91": 8, "l-visa-59": 8 };
function Clip({ name, f, w = 1100, url = "aiuniversitybd.com/visa-tools", rate = 1, crop = [0, 0, 1920, 1080], bar = true, radius = 22, style }: any) {
  const d = DUR[name] || 8, k = w / crop[2], h = crop[3] * k, t = ((Math.max(0, f) / FPS) * rate) % (d - 0.1);
  return (
    <div style={{ width: w, borderRadius: radius, overflow: "hidden", background: "#0b0d12", border: "1.5px solid rgba(255,255,255,.16)", boxShadow: "0 50px 140px rgba(0,0,0,.65)", ...style }}>
      {bar && <div style={{ height: 46, background: "#20222c", display: "flex", alignItems: "center", gap: 9, padding: "0 18px" }}>{[0, 1, 2].map((i) => <span key={i} style={{ width: 12, height: 12, borderRadius: 9, background: "#5b5f6b" }} />)}<span style={{ marginLeft: 16, fontFamily: MONO, fontSize: 18, color: "#b9bdc9", background: INK, borderRadius: 999, padding: "5px 20px" }}>{url}</span></div>}
      <div style={{ width: w, height: h, position: "relative", overflow: "hidden" }}>
        <Freeze frame={Math.round(t * FPS)}><OffthreadVideo src={P(`rec/${name}.mp4`)} muted style={{ position: "absolute", width: 1920 * k, height: 1080 * k, left: -crop[0] * k, top: -crop[1] * k, maxWidth: "none" }} /></Freeze>
      </div>
    </div>
  );
}
function Shot({ src, w = 520, h = 340, f, at = 0, style, hot }: any) {
  const t = sp(f - at, 16, 90);
  return <div style={{ width: w, height: h, borderRadius: 20, overflow: "hidden", border: `2px solid ${hot ? OR : "rgba(255,255,255,.16)"}`, boxShadow: "0 30px 90px rgba(0,0,0,.55)", background: "#fff", opacity: Math.min(1, t * 1.5), transform: `translateY(${(1 - Math.min(1, t)) * 60}px)`, ...style }}><Img src={P(`shots/${src}`)} style={{ width: "100%", height: "100%", objectFit: "cover", objectPosition: "top" }} /></div>;
}
function Icon({ Ic, on = true, size = 96 }: any) { return <div style={{ width: size, height: size, borderRadius: size * 0.26, background: on ? "#fff" : "rgba(255,255,255,.08)", display: "flex", alignItems: "center", justifyContent: "center", flex: "none" }}><Ic size={size * 0.54} color={on ? INK : MUT} strokeWidth={2} /></div>; }
function Sc({ f, len, children }: any) { const o = Math.min(ein(f, 0, 9), 1 - ein(f, len - 8, len)); return <AbsoluteFill style={{ opacity: o, transform: `scale(${1.025 - 0.025 * ein(f, 0, 24)})` }}>{children}</AbsoluteFill>; }
function Phone({ src, h = 820, style }: any) { return <div style={{ height: h, aspectRatio: "390/844", borderRadius: 52, padding: 12, background: "#0a0b0f", border: "2px solid rgba(255,255,255,.22)", boxShadow: "0 60px 150px rgba(0,0,0,.7)", boxSizing: "border-box", ...style }}><Img src={P(`shots/${src}`)} style={{ width: "100%", height: "100%", objectFit: "cover", objectPosition: "top", borderRadius: 40 }} /></div>; }

// the CV page that builds itself (hook)
function CvPage({ f, at = 0, scale = 1, style }: any) {
  const rows = [["b", 62], ["i", 40], ["e", 30], ["s", 0], ["i", 90], ["i", 84], ["i", 70], ["s", 0], ["e", 34], ["i", 88], ["i", 76], ["k", 46], ["s", 0], ["e", 28], ["i", 82], ["i", 60]] as [string, number][];
  return (
    <div style={{ width: 520 * scale, height: 736 * scale, background: "#fff", borderRadius: 14 * scale, boxShadow: "0 50px 140px rgba(0,0,0,.6)", padding: `${46 * scale}px ${42 * scale}px`, boxSizing: "border-box", display: "flex", flexDirection: "column", gap: 13 * scale, ...style }}>
      {rows.map(([k, wd], i) => { const t = ein(f, at + i * 3, at + i * 3 + 12); if (k === "s") return <div key={i} style={{ height: 8 * scale }} />;
        const c = k === "b" ? INK : k === "e" ? "#1c4e9c" : k === "k" ? OR : "#d9dce3", hh = (k === "b" ? 26 : k === "e" ? 12 : 9) * scale;
        return <div key={i} style={{ height: hh, width: `${wd * t}%`, background: c, borderRadius: 4 * scale }} />; })}
    </div>
  );
}

// ---------------- scenes ----------------
function V01({ f }: any) {
  const id = "v01", cP = cue(id, "দামটা"), cL = cue(id, "পরে বলব", -4);
  const q = sp(f - LEAD - 8, 10, 120), stamp = sp(f - cL, 11, 160);
  return (
    <AbsoluteFill>
      <div style={{ position: "absolute", left: 150, top: 250, width: 900 }}>
        <Tag f={f} at={2}>একটা প্রশ্ন</Tag>
        <Head f={f} at={LEAD} size={104} caret={false} style={{ marginTop: 26 }}>একটা সিভি বানাতে কত খরচ?</Head>
        <Rise f={f} at={cP} style={{ marginTop: 60 }}><div style={{ fontFamily: BN, fontWeight: 700, fontSize: 52, color: MUT }}>দামটা এখন বলছি না…</div></Rise>
      </div>
      <div style={{ position: "absolute", left: 1230, top: 170, transform: `rotate(${lerp(8, 3, ein(f, 0, 40))}deg)` }}>
        <CvPage f={f} at={4} />
        <div style={{ position: "absolute", right: -70, top: -60, width: 170, height: 170, borderRadius: 999, background: OR, display: "flex", alignItems: "center", justifyContent: "center", fontFamily: BN, fontWeight: 800, fontSize: 120, color: "#fff", transform: `scale(${Math.min(1.15, q)}) rotate(${(1 - Math.min(1, q)) * -40}deg)`, boxShadow: "0 30px 80px rgba(255,90,31,.45)" }}>?</div>
        <div style={{ position: "absolute", left: -40, bottom: 80, opacity: Math.min(1, stamp * 1.4), transform: `scale(${lerp(1.8, 1, Math.min(1, stamp))}) rotate(-8deg)`, fontFamily: BN, fontWeight: 800, fontSize: 58, color: OR, border: `6px solid ${OR}`, borderRadius: 20, padding: "8px 30px", background: "rgba(20,21,27,.88)" }}>পরে বলব</div>
      </div>
    </AbsoluteFill>
  );
}
const TOOLS = [[FileText, "সিভি"], [FileText, "ইউরোপাস সিভি"], [FileText, "ক্লাসিক সিভি"], [Linkedin, "লিংকডইন"], [Mail, "ইমেইল"], [FilePenLine, "কভার লেটার"], [FilePenLine, "ভিজিট কভার"], [GraduationCap, "SOP"], [BookOpen, "মোটিভেশন"], [FileText, "গ্যাপ ব্যাখ্যা"], [Mail, "ইউনিভার্সিটি ইমেইল"], [Map, "ভ্রমণ পরিকল্পনা"], [CalendarCheck, "বুকিং প্ল্যান"], [ListChecks, "কাগজের তালিকা"]] as any[];
function V02({ f }: any) {
  const id = "v02", cC = cue(id, "পুরো একটা কোর্স", -6), cB = cue(id, "বোনাস", -6), cG = cue(id, "চলুন", -4);
  const cv = ein(f, 0, 30), eq = sp(f - cC + 6, 14, 120);
  return (
    <AbsoluteFill>
      <div style={{ position: "absolute", left: 120, top: 210, opacity: 1 - 0.45 * ein(f, cB, cB + 20) }}><CvPage f={f} at={-60} scale={0.62} style={{ transform: `rotate(${lerp(3, -4, cv)}deg)` }} /><div style={{ fontFamily: BN, fontWeight: 700, fontSize: 40, color: MUT, marginTop: 30, textAlign: "center" }}>একটা সিভির দামে</div></div>
      <div style={{ position: "absolute", left: 500, top: 400, fontFamily: BN, fontWeight: 800, fontSize: 160, color: OR, opacity: Math.min(1, eq), transform: `scale(${Math.min(1.1, eq)})` }}>=</div>
      <Card f={f} at={cC} hot style={{ position: "absolute", left: 680, top: 150, width: 560, padding: 0, overflow: "hidden" }}>
        <Img src={P("shots/cover.jpg")} style={{ width: "100%", height: 300, objectFit: "cover" }} />
        <div style={{ padding: "26px 32px 34px" }}><div style={{ fontFamily: BN, fontWeight: 600, fontSize: 28, color: MUT }}>পুরো কোর্স</div><div style={{ fontFamily: BN, fontWeight: 800, fontSize: 58, color: "#fff", lineHeight: 1.15 }}>নিজের ভিসা নিজে করুন</div><div style={{ fontFamily: BN, fontWeight: 600, fontSize: 32, color: MUT, marginTop: 10 }}>৯৫টি ভিডিও পাঠ</div></div>
      </Card>
      <div style={{ position: "absolute", left: 1300, top: 120, width: 520 }}>
        <Rise f={f} at={cB}><div style={{ fontFamily: BN, fontWeight: 800, fontSize: 56, color: "#fff" }}>+ বোনাস <span style={{ color: OR }}>{bn(14)}টি টুল</span></div></Rise>
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12, marginTop: 24 }}>
          {TOOLS.map(([Ic, lab], i) => { const t = sp(f - cB - 4 - i * 3, 15, 140); return (
            <div key={i} style={{ display: "flex", alignItems: "center", gap: 12, background: INK2, border: `1.5px solid ${LINE}`, borderRadius: 16, padding: "10px 14px", opacity: Math.min(1, t * 1.4), transform: `scale(${0.7 + 0.3 * Math.min(1, t)})` }}>
              <Ic size={28} color={OR} strokeWidth={2} /><span style={{ fontFamily: BN, fontWeight: 700, fontSize: 26, color: "#fff", whiteSpace: "nowrap" }}>{lab}</span></div>); })}
        </div>
      </div>
      <Rise f={f} at={cG} style={{ position: "absolute", left: 0, right: 0, bottom: 60, display: "flex", justifyContent: "center" }}><Chip f={f} at={cG} on style={{ fontSize: 40, padding: "14px 44px" }}>আগে কোর্সটা নিয়ে বলি</Chip></Rise>
    </AbsoluteFill>
  );
}
function V03({ f, len }: any) {
  const id = "v03", c1 = cue(id, "এআই ইউনিভার্সিটির"), c2 = cue(id, "স্বাগতম"), k = ein(f, 0, len);
  return (
    <AbsoluteFill>
      <div style={{ position: "absolute", right: 0, top: 0, width: 980, height: H, overflow: "hidden", clipPath: `polygon(${lerp(40, 18, ein(f, 0, 30))}% 0, 100% 0, 100% 100%, 0 100%)`, opacity: ein(f, 0, 20) }}>
        <Img src={P("shots/cover.jpg")} style={{ width: "100%", height: "100%", objectFit: "cover", transform: `scale(${1.08 + 0.08 * k})`, filter: "brightness(.85)" }} />
        <div style={{ position: "absolute", inset: 0, background: `linear-gradient(90deg, ${INK} 0%, rgba(20,21,27,.35) 45%, rgba(20,21,27,.05) 100%)` }} />
      </div>
      <div style={{ position: "absolute", left: 130, top: 160 }}>
        <Rise f={f} at={2}><Logo w={170} /></Rise>
        <Tag f={f} at={LEAD} style={{ marginTop: 70 }}>আসসালামু আলাইকুম</Tag>
        <div style={{ marginTop: 26 }}>
          <Head f={f} at={c1} size={138} caret={false} style={{ lineHeight: 1.08 }}>নিজের ভিসা</Head>
          <Head f={f} at={c1 + 10} size={138} style={{ lineHeight: 1.08 }}>নিজে করুন</Head>
        </div>
        <Rise f={f} at={c2} style={{ marginTop: 56 }}><div style={{ fontFamily: BN, fontWeight: 700, fontSize: 46, color: INK, background: "#fff", borderRadius: 999, padding: "12px 40px", display: "inline-block" }}>আপনাকে স্বাগতম</div></Rise>
      </div>
    </AbsoluteFill>
  );
}
function V04({ f }: any) {
  const id = "v04", c1 = cue(id, "সাত লাখ", -10), cS = cue(id, "সার্বিয়ায়", -6);
  const n = Math.round(707397 * ein(f, c1, c1 + 44));
  const S = [["২০২৩", 260], ["২০২৪", 1284], ["২০২৫", 3648], ["২০২৬*", 5247]] as [string, number][];
  return (
    <AbsoluteFill style={{ padding: "110px 130px" }}>
      <Tag f={f} at={2}>সরকারি হিসাব · OEP/BMET ছাড়পত্র</Tag>
      <div style={{ display: "flex", gap: 90, marginTop: 50, alignItems: "flex-start" }}>
        <div style={{ flex: 1 }}>
          <div style={{ fontFamily: BN, fontWeight: 800, fontSize: 200, color: "#fff", lineHeight: 1 }}>{grp(n)}</div>
          <div style={{ width: 160 * ein(f, c1 + 10, c1 + 40), height: 10, background: OR, borderRadius: 5, marginTop: 18 }} />
          <div style={{ fontFamily: BN, fontWeight: 700, fontSize: 50, color: MUT, marginTop: 14, lineHeight: 1.3 }}>কর্মী বিদেশে গেছেন<br />২০২৬ সালে (১৬ ডিসেম্বর পর্যন্ত)</div>
        </div>
        <Card f={f} at={cS} style={{ width: 720, padding: "40px 44px", boxSizing: "border-box" }}>
          <div style={{ fontFamily: BN, fontWeight: 800, fontSize: 52, color: "#fff" }}>সার্বিয়া<Caret f={f} /></div>
          <div style={{ fontFamily: BN, fontWeight: 600, fontSize: 28, color: MUT, marginTop: 4 }}>নতুন খুলছে যে দেশগুলো</div>
          <div style={{ display: "flex", flexDirection: "column", gap: 18, marginTop: 34 }}>
            {S.map(([y, v], i) => { const t = ein(f, cS + 10 + i * 10, cS + 40 + i * 10); return (
              <div key={i} style={{ display: "flex", alignItems: "center", gap: 18 }}>
                <span style={{ width: 120, fontFamily: BN, fontWeight: 700, fontSize: 32, color: MUT }}>{y}</span>
                <div style={{ flex: 1, height: 44, background: "rgba(255,255,255,.06)", borderRadius: 10 }}><div style={{ width: `${(v / 5247) * 100 * t}%`, height: "100%", background: i === 3 ? OR : "#fff", borderRadius: 10 }} /></div>
                <span style={{ width: 130, textAlign: "right", fontFamily: BN, fontWeight: 800, fontSize: 36, color: "#fff" }}>{grp(Math.round(v * t))}</span>
              </div>); })}
          </div>
          <div style={{ fontFamily: BN, fontSize: 24, color: MUT, marginTop: 22 }}>* ১ জানুয়ারি–১৬ ডিসেম্বর ২০২৬</div>
        </Card>
      </div>
    </AbsoluteFill>
  );
}
function V05({ f }: any) {
  const id = "v05";
  const items = [[Briefcase, "কাজের জন্য", "ওয়ার্ক পারমিট", cue(id, "কাজ")], [GraduationCap, "পড়াশোনার জন্য", "স্টুডেন্ট ভিসা", cue(id, "পড়াশোনা")], [Plane, "ভ্রমণের জন্য", "ট্যুরিস্ট ভিসা", cue(id, "ভ্রমণের")]] as any[];
  const cz = cue(id, "লাইসেন্সপ্রাপ্ত", -4);
  return (
    <AbsoluteFill style={{ padding: "120px 130px" }}>
      <Tag f={f} at={2}>কোর্সটা কাদের জন্য</Tag>
      <Head f={f} at={LEAD} size={76} style={{ marginTop: 22 }}>যাঁরা প্রতিটা ধাপ নিজে বুঝতে চান</Head>
      <div style={{ display: "flex", gap: 40, marginTop: 70 }}>
        {items.map(([Ic, a, b, at], i) => (
          <Card key={i} f={f} at={at} style={{ flex: 1, padding: "48px 44px", height: 380, boxSizing: "border-box" }}>
            <Icon Ic={Ic} />
            <div style={{ fontFamily: BN, fontWeight: 800, fontSize: 58, color: "#fff", marginTop: 40 }}>{a}</div>
            <div style={{ fontFamily: BN, fontWeight: 600, fontSize: 34, color: MUT, marginTop: 8 }}>{b}</div>
            <div style={{ width: lerp(0, 120, ein(f, at + 10, at + 34)), height: 6, background: OR, borderRadius: 3, marginTop: 26 }} />
          </Card>
        ))}
      </div>
      <Rise f={f} at={cz} style={{ marginTop: 50, display: "flex", justifyContent: "center" }}><Chip f={f} at={cz} on style={{ fontSize: 36, padding: "14px 40px" }}>লাইসেন্সপ্রাপ্ত এজেন্সির সঙ্গে কাজ করলেও কাজে লাগে</Chip></Rise>
    </AbsoluteFill>
  );
}
function Num({ f, at, n, label }: any) {
  const v = Math.round(n * ein(f, at, at + 34)), t = sp(f - at, 15, 90);
  return <div style={{ opacity: Math.min(1, t * 1.6), transform: `translateY(${(1 - t) * 70}px)` }}><div style={{ fontFamily: BN, fontWeight: 800, fontSize: 290, color: "#fff", lineHeight: 1 }}>{bn(v)}</div><div style={{ width: 150 * ein(f, at + 8, at + 36), height: 10, background: OR, borderRadius: 5, marginTop: 14 }} /><div style={{ fontFamily: BN, fontWeight: 700, fontSize: 66, color: MUT, marginTop: 4 }}>{label}</div></div>;
}
function V06({ f }: any) {
  const id = "v06", c3 = cue(id, "প্রতিটা পাঠের");
  return (
    <AbsoluteFill style={{ padding: "120px 160px" }}>
      <Tag f={f} at={2}>পুরো কোর্সে</Tag>
      <div style={{ display: "flex", gap: 180, marginTop: 50 }}>
        <Num f={f} at={cue(id, "ছয়টি", -6)} n={6} label="অংশ" />
        <Num f={f} at={cue(id, "পঁচানব্বইটি", -6)} n={95} label="ভিডিও পাঠ" />
      </div>
      <div style={{ display: "flex", gap: 22, marginTop: 70 }}>
        <Chip f={f} at={c3}>প্রতিটা পাঠে লেখা পাতা</Chip><Chip f={f} at={cue(id, "সরকারি")}>সরকারি ও দূতাবাসের সূত্র</Chip><Chip f={f} at={cue(id, "সরকারি") + 10} on>২০২৬ সালের তথ্য</Chip>
      </div>
    </AbsoluteFill>
  );
}
function V07({ f }: any) {
  const id = "v07";
  const M = [["শুরু: ভিসার ধরন ও কাগজ", "শুরুতে", "৪"], ["ওয়ার্ক পারমিট", "ওয়ার্ক পারমিট", "২৯"], ["স্টুডেন্ট ভিসা", "স্টুডেন্ট", "২৫"], ["ভিসা সেন্টার ও ফি — লাইভ স্ক্রিন", "ভিসা সেন্টার", "৮"], ["ট্যুরিস্ট, বিজনেস ও ই-ভিসা", "ট্যুরিস্ট", "২৩"], ["এয়ারপোর্ট ও যাত্রা", "এয়ারপোর্ট", "৬"]];
  const cw = 520, ch = 190, gx = 46, x0 = 134, y0 = 300;
  const pos = (i: number) => { const r = Math.floor(i / 3), c = r === 0 ? i % 3 : 2 - (i % 3); return [x0 + c * (cw + gx), y0 + r * (ch + 110)]; };
  const ats = M.map((m) => cue(id, m[1], -4)), cur = ats.filter((a) => f >= a).length - 1;
  const pts = M.map((_, i) => { const [x, y] = pos(i); return [x + cw / 2, y + ch / 2]; });
  const path = pts.map((p, i) => `${i ? "L" : "M"} ${p[0]} ${p[1]}`).join(" ");
  let total = 0; const seg = pts.map((p, i) => { if (i) total += Math.hypot(p[0] - pts[i - 1][0], p[1] - pts[i - 1][1]); return total; });
  const prog = interpolate(f, ats, seg, clamp);
  return (
    <AbsoluteFill>
      <div style={{ position: "absolute", left: 134, top: 110 }}><Tag f={f} at={2}>যা যা শিখবেন</Tag><Head f={f} at={6} size={72} style={{ marginTop: 14 }}>কাগজ গোছানো থেকে এয়ারপোর্ট পর্যন্ত</Head></div>
      <svg width={W} height={H} style={{ position: "absolute", inset: 0 }}>
        <path d={path} fill="none" stroke="rgba(255,255,255,.12)" strokeWidth={4} strokeDasharray="4 14" strokeLinecap="round" />
        <path d={path} fill="none" stroke={OR} strokeWidth={5} strokeDasharray={`${prog} ${total + 10}`} strokeLinecap="round" />
      </svg>
      {M.map((m, i) => { const [x, y] = pos(i), on = i <= cur, c = i === cur, t = sp(f - ats[i] + 4, 15, 120); return (
        <div key={i} style={{ position: "absolute", left: x, top: y, width: cw, height: ch, background: c ? "#fff" : on ? INK2 : "rgba(28,30,39,.55)", border: `1.5px solid ${on ? "rgba(255,255,255,.28)" : LINE}`, borderRadius: 26, padding: "24px 28px", boxSizing: "border-box", opacity: 0.35 + 0.65 * Math.min(1, t), transform: `scale(${0.95 + 0.05 * Math.min(1, t)})`, boxShadow: c ? "0 24px 70px rgba(0,0,0,.5)" : "none" }}>
          <div style={{ display: "flex", alignItems: "center", gap: 16 }}><span style={{ fontFamily: BN, fontWeight: 800, fontSize: 36, color: "#fff", background: c ? OR : on ? "rgba(255,255,255,.14)" : "rgba(255,255,255,.08)", width: 58, height: 58, borderRadius: 16, display: "flex", alignItems: "center", justifyContent: "center" }}>{bn(i + 1)}</span><span style={{ fontFamily: BN, fontWeight: 600, fontSize: 28, color: c ? "#5b5f6b" : MUT }}>{m[2]}টি পাঠ</span></div>
          <div style={{ fontFamily: BN, fontWeight: 800, fontSize: 38, lineHeight: 1.2, color: c ? INK : on ? "#fff" : MUT, marginTop: 16 }}>{m[0]}</div>
        </div>); })}
    </AbsoluteFill>
  );
}
const WP = ["সৌদি আরব", "কাতার", "সিঙ্গাপুর", "মালয়েশিয়া", "কুয়েত", "আমিরাত", "দক্ষিণ কোরিয়া", "জাপান", "ইতালি", "রোমানিয়া", "ক্রোয়েশিয়া", "যুক্তরাজ্য", "সার্বিয়া", "উত্তর মেসিডোনিয়া", "মলদোভা", "পর্তুগাল", "গ্রিস", "জর্ডান", "মালদ্বীপ"];
function V08({ f, len }: any) {
  const id = "v08", c0 = cue(id, "সৌদি", -8), cN = cue(id, "প্রতিটা দেশের", -6);
  return (
    <AbsoluteFill>
      <div style={{ position: "absolute", left: 110, top: 90, width: 820 }}>
        <Tag f={f} at={2}><Briefcase size={30} color={MUT} />ওয়ার্ক পারমিট</Tag>
        <Head f={f} at={LEAD} size={76} style={{ marginTop: 16 }}>{`${bn(19)}টি দেশ, আলাদা পাঠে`}</Head>
        <div style={{ display: "flex", flexWrap: "wrap", gap: 12, marginTop: 40 }}>
          {WP.map((c, i) => <Chip key={i} f={f} at={c0 + i * 4} on={[0, 12, 15].includes(i)} style={{ fontSize: 30, padding: "10px 22px" }}>{c}</Chip>)}
        </div>
        <Rise f={f} at={cN} style={{ marginTop: 40 }}><div style={{ display: "inline-flex", alignItems: "center", gap: 14, fontFamily: BN, fontWeight: 700, fontSize: 36, color: INK, background: "#fff", borderRadius: 18, padding: "12px 26px" }}><BadgeCheck size={36} color={OR} />প্রতিটা দেশের সরকারি সংখ্যা, ২০২৩–২০২৬</div></Rise>
      </div>
      <div style={{ position: "absolute", left: 990, top: 210, transform: `perspective(2400px) rotateY(${lerp(-12, -5, ein(f, 0, len))}deg)`, transformOrigin: "left center" }}>
        <Clip name="l-visa-12" f={f} w={860} url="aiuniversitybd.com/course/visa-self" />
        <div style={{ marginTop: 26 }}><Clip name="l-visa-80" f={f - 60} w={640} bar={false} radius={18} /></div>
      </div>
    </AbsoluteFill>
  );
}
function Big({ f, at, Ic, title, sub, hot }: any) {
  return <Card f={f} at={at} hot={hot} style={{ flex: 1, padding: "44px 40px", minHeight: 470, boxSizing: "border-box" }}><Icon Ic={Ic} size={90} /><div style={{ fontFamily: BN, fontWeight: 800, fontSize: 52, color: "#fff", lineHeight: 1.2, marginTop: 36 }}>{title}</div><div style={{ fontFamily: BN, fontWeight: 500, fontSize: 30, color: MUT, lineHeight: 1.45, marginTop: 16 }}>{sub}</div></Card>;
}
function V09({ f }: any) {
  const id = "v09";
  return (
    <AbsoluteFill style={{ padding: "120px 120px" }}>
      <Tag f={f} at={2}>ওয়ার্ক পারমিটে আরও</Tag>
      <div style={{ display: "flex", gap: 34, marginTop: 60 }}>
        <Big f={f} at={cue(id, "আসল", -4)} Ic={Search} title="আসল চাকরির অফার চেনা" sub="ডিমান্ড লেটার আর ভিসা নিজে যাচাই" />
        <Big f={f} at={cue(id, "বিএমইটি", -4)} Ic={IdCard} title="BMET ছাড়পত্র ও স্মার্ট কার্ড" sub="আমি প্রবাসী, কল্যাণ বোর্ড, ধাপে ধাপে" />
        <Big f={f} at={cue(id, "মধ্যপ্রাচ্যে", -4)} Ic={Globe} hot title="মধ্যপ্রাচ্য থেকে ইউরোপ" sub="সৌদি, আমিরাত, কাতার, কুয়েতে থেকেই আবেদনের পথ" />
      </div>
    </AbsoluteFill>
  );
}
const ST = ["যুক্তরাজ্য", "যুক্তরাষ্ট্র", "কানাডা", "অস্ট্রেলিয়া", "জার্মানি", "ইতালি", "মালয়েশিয়া", "জাপান", "দক্ষিণ কোরিয়া", "চীন", "হাঙ্গেরি", "তুরস্ক", "নর্ডিক · আয়ারল্যান্ড · নিউজিল্যান্ড"];
const STP = [["খরচের পুরো হিসাব", "খরচের"], ["স্কলারশিপ", "স্কলারশিপ"], ["SOP লেখা", "এসওপি"], ["ব্যাংকের প্রমাণ", "ব্যাংকের"], ["ইন্টারভিউ", "ইন্টারভিউ"], ["রিফিউজাল হলে কী করবেন", "রিফিউজাল"]];
function V10({ f }: any) {
  const id = "v10", c0 = cue(id, "তেরোটি", -6);
  return (
    <AbsoluteFill>
      <div style={{ position: "absolute", left: 110, top: 90, width: 1000 }}>
        <Tag f={f} at={2}><GraduationCap size={30} color={MUT} />স্টুডেন্ট ভিসা</Tag>
        <Head f={f} at={LEAD} size={76} style={{ marginTop: 16 }}>{`${bn(13)}টি দেশ, ধাপে ধাপে`}</Head>
        <div style={{ display: "flex", flexWrap: "wrap", gap: 12, marginTop: 36 }}>{ST.map((c, i) => <Chip key={i} f={f} at={c0 + i * 3} style={{ fontSize: 30, padding: "10px 22px" }}>{c}</Chip>)}</div>
        <div style={{ marginTop: 40 }}><Clip name="l-sop" f={f} w={700} url="aiuniversitybd.com/course/visa-self" /></div>
      </div>
      <div style={{ position: "absolute", left: 1200, top: 210, width: 620, display: "flex", flexDirection: "column", gap: 16 }}>
        {STP.map(([lab, key], i) => { const a = cue(id, key, -4), t = ein(f, a, a + 14); return (
          <div key={i} style={{ display: "flex", alignItems: "center", gap: 20, fontFamily: BN, fontWeight: 700, fontSize: 42, color: "#fff", background: INK2, border: `1.5px solid ${t > 0.5 ? "rgba(255,255,255,.28)" : LINE}`, borderRadius: 20, padding: "16px 22px", opacity: 0.25 + 0.75 * t, transform: `translateX(${(1 - t) * 40}px)` }}>
            <span style={{ width: 46, height: 46, borderRadius: 14, background: t > 0.5 ? OR : "rgba(255,255,255,.1)", display: "flex", alignItems: "center", justifyContent: "center", flex: "none" }}><Check size={30} color="#fff" strokeWidth={3} /></span>{lab}</div>); })}
      </div>
    </AbsoluteFill>
  );
}
function V11({ f, len }: any) {
  const id = "v11", cF = cue(id, "কোন ফি", -4), cX = cue(id, "ভুয়া", -4);
  const second = f > cF;
  return (
    <AbsoluteFill>
      <div style={{ position: "absolute", left: 110, top: 110, width: 640 }}>
        <Tag f={f} at={2}>লাইভ স্ক্রিনে</Tag>
        <Head f={f} at={LEAD} size={74} style={{ marginTop: 16 }}>ভিসা সেন্টার আর ফি</Head>
        <div style={{ display: "flex", flexDirection: "column", gap: 18, marginTop: 50 }}>
          {[[Building2, "কোন দেশের ভিসা কোথায় জমা", cue(id, "কোন দেশের", -4)], [Banknote, "কোন ফি অফিসিয়াল", cF], [ShieldCheck, "ভুয়া সাইট চেনা", cX]].map(([Ic, lab, at]: any, i) => <Rise key={i} f={f} at={at} style={{ display: "flex", alignItems: "center", gap: 22 }}><Icon Ic={Ic} size={78} /><span style={{ fontFamily: BN, fontWeight: 700, fontSize: 42, color: "#fff" }}>{lab}</span></Rise>)}
        </div>
        <Rise f={f} at={cX + 20} style={{ marginTop: 40, fontFamily: BN, fontWeight: 600, fontSize: 30, color: MUT }}>অফিসিয়াল পাবলিক পাতার স্ক্রিনশট · তারিখসহ</Rise>
      </div>
      <div style={{ position: "absolute", left: 800, top: 170, transform: `perspective(2600px) rotateY(${lerp(-9, -3, ein(f, 0, len))}deg)`, transformOrigin: "left center" }}>
        <Clip name={second ? "l-visa-91" : "l-visa-89"} f={second ? f - cF : f} w={1040} url="aiuniversitybd.com/course/visa-self" />
      </div>
    </AbsoluteFill>
  );
}
const TR = ["শেঙেন", "যুক্তরাজ্য", "যুক্তরাষ্ট্র", "থাইল্যান্ড", "মালয়েশিয়া", "সিঙ্গাপুর", "জাপান", "তুরস্ক", "নেপাল · মালদ্বীপ · ভুটান"];
function V12({ f }: any) {
  const id = "v12", c0 = cue(id, "শেঙেন", -6), cA = cue(id, "এয়ারপোর্টে", -6);
  return (
    <AbsoluteFill>
      <div style={{ position: "absolute", left: 110, top: 100, width: 900 }}>
        <Tag f={f} at={2}><Plane size={30} color={MUT} />ট্যুরিস্ট, বিজনেস ও ই-ভিসা</Tag>
        <Head f={f} at={LEAD} size={74} style={{ marginTop: 16 }}>ভালো ফাইল কাকে বলে</Head>
        <div style={{ display: "flex", flexWrap: "wrap", gap: 12, marginTop: 36 }}>{TR.map((c, i) => <Chip key={i} f={f} at={c0 + i * 4} on={i === 0} style={{ fontSize: 30, padding: "10px 22px" }}>{c}</Chip>)}</div>
        <Card f={f} at={cA} style={{ marginTop: 50, padding: "30px 36px" }}>
          <div style={{ fontFamily: BN, fontWeight: 800, fontSize: 44, color: "#fff" }}>শেষে এয়ারপোর্ট</div>
          <div style={{ display: "flex", gap: 30, marginTop: 22 }}>{[[PlaneLanding, "ইমিগ্রেশন"], [Banknote, "বিদেশি মুদ্রা"], [Luggage, "ব্যাগেজ"]].map(([Ic, l]: any, i) => <div key={i} style={{ display: "flex", alignItems: "center", gap: 14, fontFamily: BN, fontWeight: 700, fontSize: 34, color: "#fff" }}><Ic size={40} color={OR} />{l}</div>)}</div>
        </Card>
      </div>
      <div style={{ position: "absolute", left: 1080, top: 220 }}><Clip name="l-visa-59" f={f} w={760} url="aiuniversitybd.com/course/visa-self" /><div style={{ marginTop: 24 }}><Clip name="l-portugal" f={f - 40} w={560} bar={false} radius={18} /></div></div>
    </AbsoluteFill>
  );
}
function V13({ f }: any) {
  const id = "v13", cC = cue(id, "কোড", -6), cP = cue(id, "প্রবাসী ইনফো", -8);
  const checks = ["৭,০৭,৩৯৭", "৫,২৪৭", "৭৪,৬২৬", "১৫,৪০২", "৭,৫৫,১৯৩"];
  return (
    <AbsoluteFill style={{ padding: "120px 130px" }}>
      <Tag f={f} at={2}>সৎ ডেটা</Tag>
      <Head f={f} at={LEAD} size={90} style={{ marginTop: 18 }}>কোনো সংখ্যা আন্দাজে নয়</Head>
      <div style={{ display: "flex", gap: 50, marginTop: 60 }}>
        <Card f={f} at={cC} style={{ flex: 1, padding: "36px 40px" }}>
          <div style={{ fontFamily: MONO, fontSize: 26, color: MUT }}>check(lesson) vs OEP</div>
          <div style={{ display: "flex", flexDirection: "column", gap: 14, marginTop: 22 }}>
            {checks.map((c, i) => { const a = cC + 10 + i * 8, t = ein(f, a, a + 10); return <div key={i} style={{ display: "flex", alignItems: "center", gap: 18, opacity: 0.2 + 0.8 * t }}><span style={{ fontFamily: BN, fontWeight: 800, fontSize: 44, color: "#fff", width: 260 }}>{c}</span><span style={{ flex: 1, height: 3, background: "rgba(255,255,255,.12)" }} /><span style={{ width: 46, height: 46, borderRadius: 14, background: t > 0.6 ? "#3DDC84" : "rgba(255,255,255,.1)", display: "flex", alignItems: "center", justifyContent: "center" }}><Check size={30} color={INK} strokeWidth={3.2} /></span></div>; })}
          </div>
        </Card>
        <Card f={f} at={cP} hot style={{ width: 640, padding: "44px 46px", boxSizing: "border-box" }}>
          <Icon Ic={Globe} size={96} />
          <div style={{ fontFamily: BN, fontWeight: 800, fontSize: 64, color: "#fff", marginTop: 30 }}>প্রবাসী ইনফো</div>
          <div style={{ fontFamily: MONO, fontSize: 36, color: OR, marginTop: 6 }}>probashiinfo.com</div>
          <div style={{ fontFamily: BN, fontWeight: 500, fontSize: 30, color: MUT, marginTop: 18, lineHeight: 1.45 }}>BMET-এর সর্বশেষ সংখ্যা, এজেন্সি লাইসেন্স ও ভিসা যাচাই</div>
        </Card>
      </div>
    </AbsoluteFill>
  );
}
function V14({ f, len }: any) {
  const id = "v14", cA = cue(id, "এআই লিখে", -6), c3 = cue(id, "তিনটা ডিজাইনে", -6), cD = cue(id, "পিডিএফ", -4);
  return (
    <AbsoluteFill>
      <div style={{ position: "absolute", left: 110, top: 90, width: 620 }}>
        <Tag f={f} at={2}>বোনাস টুল · ১</Tag>
        <Head f={f} at={LEAD} size={86} style={{ marginTop: 16 }}>সিভি মেকার</Head>
        <div style={{ display: "flex", flexDirection: "column", gap: 16, marginTop: 40 }}>
          {[["তথ্য দিন, এআই লিখে দেয়", cA], ["এক পাতা, ATS-বান্ধব", cA + 20], ["তিনটা ডিজাইন", c3], ["PDF · JPG · PNG", cD]].map(([l, a]: any, i) => <Rise key={i} f={f} at={a}><div style={{ display: "inline-flex", alignItems: "center", gap: 16, fontFamily: BN, fontWeight: 700, fontSize: 40, color: "#fff" }}><Check size={36} color={OR} strokeWidth={3} />{l}</div></Rise>)}
        </div>
      </div>
      <div style={{ position: "absolute", left: 780, top: 120, transform: `perspective(2400px) rotateY(${lerp(-10, -4, ein(f, 0, len))}deg)`, transformOrigin: "left center" }}>
        <Clip name={f < c3 ? "rec-cv-wizard" : "rec-cv-styles"} f={f < c3 ? f : f - c3} w={1060} />
      </div>
      <div style={{ position: "absolute", left: 800, top: 780, display: "flex", gap: 20 }}>{["02-cv-modern.jpg", "03-cv-europe.jpg", "04-cv-classic.jpg"].map((s, i) => <Shot key={i} src={s} f={f} at={c3 + i * 8} w={300} h={210} hot={i === 1} />)}</div>
    </AbsoluteFill>
  );
}
function V15({ f }: any) {
  const id = "v15";
  const X = [["rec-linkedin", "লিংকডইন প্রোফাইল", Linkedin, cue(id, "লিংকডইন", -6)], ["rec-email", "প্রফেশনাল ইমেইল", Mail, cue(id, "ইমেইল", -6)], ["08-cover-job.jpg", "কভার লেটার", FilePenLine, cue(id, "কভার", -6)]] as any[];
  return (
    <AbsoluteFill style={{ padding: "100px 90px" }}>
      <div style={{ paddingLeft: 30 }}><Tag f={f} at={2}>চাকরির আবেদনের জন্য</Tag></div>
      <div style={{ display: "flex", gap: 30, marginTop: 50 }}>
        {X.map(([src, lab, Ic, at], i) => { const t = sp(f - at, 16, 90); return (
          <div key={i} style={{ flex: 1, opacity: 0.2 + 0.8 * Math.min(1, t), transform: `translateY(${(1 - Math.min(1, t)) * 70}px)` }}>
            {src.endsWith(".jpg") ? <Shot src={src} f={f} at={at} w={556} h={600} /> : <Clip name={src} f={f - at} w={556} crop={[300, 0, 1320, 1080]} bar={false} radius={20} />}
            <div style={{ display: "flex", alignItems: "center", gap: 16, fontFamily: BN, fontWeight: 800, fontSize: 46, color: "#fff", marginTop: 28 }}><Ic size={44} color={OR} />{lab}</div>
          </div>); })}
      </div>
    </AbsoluteFill>
  );
}
function V16({ f }: any) {
  const id = "v16";
  const X = [["rec-sop", "SOP", cue(id, "এসওপি", -6)], ["10-motivation.jpg", "মোটিভেশন লেটার", cue(id, "মোটিভেশন", -6)], ["rec-itinerary", "ভ্রমণ পরিকল্পনা", cue(id, "দিনভিত্তিক", -6)], ["14-bookplan.jpg", "বুকিং প্ল্যান", cue(id, "বুকিং", -6)], ["rec-checklist", "কাগজের তালিকা", cue(id, "কাগজের", -6)]] as any[];
  return (
    <AbsoluteFill style={{ padding: "90px 80px" }}>
      <div style={{ paddingLeft: 30 }}><Tag f={f} at={2}>পড়াশোনা আর ভ্রমণের জন্য</Tag></div>
      <div style={{ display: "flex", gap: 22, marginTop: 46 }}>
        {X.map(([src, lab, at], i) => { const t = sp(f - at, 16, 90); return (
          <div key={i} style={{ flex: 1, opacity: 0.18 + 0.82 * Math.min(1, t), transform: `translateY(${(1 - Math.min(1, t)) * 70}px)` }}>
            {src.endsWith(".jpg") ? <Shot src={src} f={f} at={at} w={330} h={640} /> : <Clip name={src} f={f - at} w={330} crop={[560, 0, 800, 1080]} bar={false} radius={20} rate={0.8} />}
            <div style={{ fontFamily: BN, fontWeight: 800, fontSize: 38, color: "#fff", marginTop: 24 }}>{lab}</div>
          </div>); })}
      </div>
      <Rise f={f} at={cue(id, "টিক দিয়ে")} style={{ marginTop: 34, display: "flex", justifyContent: "center" }}><Chip f={f} at={cue(id, "টিক দিয়ে")} style={{ fontSize: 32 }}>সব ফলাফল ইংরেজিতে, নিজের আসল তথ্য দিয়ে ঠিক করে নিন</Chip></Rise>
    </AbsoluteFill>
  );
}
function V17({ f, len }: any) {
  const id = "v17", cA = cue(id, "মোবাইল অ্যাপেও", -10), k = ein(f, 0, len), ring = sp(f - LEAD, 14, 90), b = sp(f - cA, 16, 80);
  return (
    <AbsoluteFill>
      <Card f={f} at={LEAD} style={{ position: "absolute", left: 120, top: 180, width: 860, padding: 46, boxSizing: "border-box" }}>
        <div style={{ display: "flex", alignItems: "center", gap: 30 }}>
          <div style={{ width: 200, height: 200, borderRadius: 999, padding: 7, background: OR, transform: `scale(${0.7 + 0.3 * Math.min(1, ring)})`, flex: "none" }}><Img src={P("shots/guru.jpg")} style={{ width: "100%", height: "100%", borderRadius: 999, objectFit: "cover", border: `6px solid ${INK2}`, boxSizing: "border-box" }} /></div>
          <div><div style={{ display: "inline-flex", alignItems: "center", gap: 10, fontFamily: BN, fontWeight: 600, fontSize: 28, color: MUT }}><Bot size={32} color={MUT} />এআই সহায়ক</div><div style={{ fontFamily: BN, fontWeight: 800, fontSize: 84, color: "#fff", lineHeight: 1.1 }}>ভিসা বন্ধু</div></div>
        </div>
        <Rise f={f} at={cue(id, "যেকোনো")} style={{ marginTop: 44 }}><div style={{ fontFamily: BN, fontWeight: 600, fontSize: 38, color: INK, background: "#fff", borderRadius: "26px 26px 26px 6px", padding: "20px 30px", display: "inline-block" }}>যেকোনো প্রশ্ন, বাংলায়</div></Rise>
      </Card>
      <div style={{ position: "absolute", left: 1080, top: 130 - k * 20, opacity: Math.min(1, b * 1.5), transform: `translateY(${(1 - Math.min(1, b)) * 120}px) rotate(-5deg)` }}><Phone src="app-course.jpg" h={780} /></div>
      <div style={{ position: "absolute", left: 1420, top: 110 + k * 20, opacity: Math.min(1, b * 1.5), transform: `translateY(${(1 - Math.min(1, b)) * 140}px) rotate(4deg)` }}><Phone src="app-guru.jpg" h={840} /></div>
      <Rise f={f} at={cA + 6} style={{ position: "absolute", left: 120, top: 860 }}><div style={{ display: "flex", alignItems: "center", gap: 16, fontFamily: BN, fontWeight: 700, fontSize: 44, color: "#fff" }}><Smartphone size={44} color={OR} />পুরো কোর্স মোবাইল অ্যাপেও</div></Rise>
    </AbsoluteFill>
  );
}
function V18({ f }: any) {
  const id = "v18";
  const rows = [["ভিসার সিদ্ধান্ত শুধু দূতাবাসের", "ভিসার সিদ্ধান্ত"], ["কেউ নিশ্চয়তা দিতে পারে না — আমরাও না", "কেউ ভিসার"], ["এটা সরকারি বা দূতাবাসের কোর্স নয়", "এটা সরকারি"], ["কোনো ভুয়া কাগজ বা বুকিং আমরা বানাই না", "আর কোনো"]];
  return (
    <AbsoluteFill style={{ padding: "120px 150px" }}>
      <Tag f={f} at={2}>একটা কথা পরিষ্কার বলে রাখি</Tag>
      <div style={{ marginTop: 54, display: "flex", flexDirection: "column", gap: 26 }}>
        {rows.map(([lab, key], i) => { const a = cue(id, key, -4), t = ein(f, a, a + 18); return (
          <div key={i} style={{ display: "flex", alignItems: "center", gap: 28, opacity: t, transform: `translateX(${(1 - t) * -40}px)`, background: INK2, border: `1.5px solid ${LINE}`, borderRadius: 24, padding: "28px 34px" }}>
            <span style={{ width: 56, height: 56, borderRadius: 16, background: i === 0 ? "#fff" : "rgba(255,255,255,.1)", display: "flex", alignItems: "center", justifyContent: "center", flex: "none" }}>{i === 0 ? <Landmark size={34} color={INK} /> : <X size={34} color="#fff" strokeWidth={2.6} />}</span>
            <span style={{ fontFamily: BN, fontWeight: 700, fontSize: 50, color: "#fff", lineHeight: 1.25 }}>{lab}</span>
          </div>); })}
      </div>
    </AbsoluteFill>
  );
}
function V19({ f, len }: any) {
  const id = "v19", c2 = cue(id, "চলুন", -4), c3 = cue(id, "আপনার যাত্রা", -4), end = vf(id) + LEAD + 8;
  const l = sp(f - end, 15, 80), o1 = 1 - ein(f, end - 6, end + 6);
  return (
    <AbsoluteFill style={{ alignItems: "center", justifyContent: "center" }}>
      <div style={{ opacity: o1, textAlign: "center", position: "absolute", display: "flex", flexDirection: "column", alignItems: "center" }}>
        <div style={{ display: "flex", alignItems: "center", gap: 30, fontFamily: BN, fontWeight: 800, fontSize: 70, color: "#fff" }}>
          <Rise f={f} at={LEAD}>একটা সিভির দামে</Rise><Rise f={f} at={LEAD + 12} style={{ color: OR }}>=</Rise><Rise f={f} at={LEAD + 18}>পুরো কোর্স + {bn(14)}টি টুল</Rise>
        </div>
        <Head f={f} at={c2} size={120} style={{ justifyContent: "center", marginTop: 50 }}>চলুন, প্রথম পাঠ শুরু করি</Head>
        <Rise f={f} at={c3} style={{ marginTop: 40, fontFamily: BN, fontWeight: 600, fontSize: 54, color: MUT, display: "flex", alignItems: "center", gap: 20, justifyContent: "center" }}><Plane size={52} color={OR} />আপনার যাত্রা শুভ হোক</Rise>
      </div>
      <div style={{ opacity: Math.min(1, l * 1.4), transform: `scale(${0.86 + 0.14 * Math.min(1, l)})`, textAlign: "center", position: "absolute" }}>
        <Logo w={420} />
        <div style={{ fontFamily: BN, fontWeight: 700, fontSize: 56, color: "#fff", marginTop: 44 }}>নিজের ভিসা নিজে করুন</div>
        <div style={{ fontFamily: MONO, fontSize: 34, color: MUT, marginTop: 18 }}>aiuniversitybd.com</div>
        <div style={{ fontFamily: BN, fontSize: 26, color: MUT, marginTop: 34, opacity: 0.85 }}>এটি সরকারি বা দূতাবাসের কোর্স নয় · ভিসার সিদ্ধান্ত শুধু দূতাবাসের</div>
      </div>
    </AbsoluteFill>
  );
}
const COMP: Record<string, React.FC<any>> = { v01: V01, v02: V02, v03: V03, v04: V04, v05: V05, v06: V06, v07: V07, v08: V08, v09: V09, v10: V10, v11: V11, v12: V12, v13: V13, v14: V14, v15: V15, v16: V16, v17: V17, v18: V18, v19: V19 };
function Local({ s }: any) { const f = useCurrentFrame(); const C = COMP[s.id]; return <Sc f={f} len={s.len}><C f={f} len={s.len} /></Sc>; }

export const VisaFilm: React.FC = () => {
  const g = useCurrentFrame(), total = visaFrames();
  const mv = interpolate(g, [0, 40, total - 110, total - 6], [0, 0.06, 0.06, 0], clamp);
  return (
    <AbsoluteFill style={{ background: INK }}>
      <Fonts />
      <Bg g={g} />
      {VSCENES.map((s) => (
        <Sequence key={s.id} from={s.from} durationInFrames={s.len} name={s.id}>
          <Local s={s} />
          <Sequence from={LEAD}><Audio src={P(`vo/${s.id}.mp3`)} /></Sequence>
          {s.from > 0 && <Audio src={P("sfx/whoosh.mp3")} volume={0.09} />}
        </Sequence>
      ))}
      <Audio src={P("music.mp3")} loop volume={() => mv} />
      <Img src={P("grain.png")} style={{ position: "absolute", inset: 0, width: W, height: H, opacity: 0.05, mixBlendMode: "overlay" }} />
      <div style={{ position: "absolute", right: 56, top: 44, opacity: g > VSCENES[2].from + 60 && g < VSCENES[VSCENES.length - 1].from ? 0.9 : 0 }}><Logo w={104} /></div>
      <div style={{ position: "absolute", left: 0, right: 0, bottom: 14, textAlign: "center", fontFamily: BN, fontSize: 20, color: "rgba(255,255,255,.45)", opacity: g > VSCENES[2].from ? 1 : 0 }}>এটি সরকারি বা দূতাবাসের কোর্স নয় — ভিসার সিদ্ধান্ত শুধু দূতাবাসের</div>
    </AbsoluteFill>
  );
};
