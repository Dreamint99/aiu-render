// Visa course REEL (9:16, 1080×1920, ~42 s) for boosted posts — hook first, captions for muted viewing, NO price.
// Everything important sits inside y 300…1560 so Reels UI (top bar, caption, buttons) and a 4:5 feed crop never cut it.
// VO: scripts/vreel_make.py (free fish, Maksud). Render: python scripts/vwel_cloud.py reel-v1 (comp VisaReel, no publish).
import React from "react";
import { AbsoluteFill, Audio, Freeze, Img, OffthreadVideo, Sequence, interpolate, staticFile, useCurrentFrame } from "remotion";
import { Briefcase, GraduationCap, Plane, FileText, Mail, FilePenLine, Map, CalendarCheck, ListChecks, UserRound, BookOpen, Check, Landmark, MousePointerClick } from "lucide-react";
import { Rise, Head, Tag, Chip, Card, Bg, Fonts, ein, sp, lerp, bn, clamp, BN, MONO, INK, INK2, LINE, OR, MUT, Caret } from "./Film";
import DURS from "./visa-reel-durs.json";
import SCRIPT from "./visa-reel.json";

const RID = "reel-v1", FPS = 30, W = 1080, H = 1920, LEAD = 6, TAIL = 8, X = 70;
const EX: Record<string, number> = { r01: 14, r02: 16, r03: 10, r04: 14, r05: 12, r06: 10, r07: 60 };
const P = (f: string) => staticFile(`atw/${RID}/${f}`);
const D: Record<string, number> = DURS as any;
const LINES: { id: string; t: string }[] = (SCRIPT as any).lines;
const TXT: Record<string, string> = Object.fromEntries(LINES.map((l) => [l.id, l.t]));
const vf = (id: string) => Math.round((D[id] || 3) * FPS);
const mk = (ids: string[]) => { let at = 0; return LINES.filter((l) => ids.includes(l.id)).map((l) => { const len = vf(l.id) + LEAD + TAIL + (EX[l.id] || 0); const s = { id: l.id, from: at, len }; at += len; return s; }); };
const FULL = LINES.map((l) => l.id), SHORT = ["r01", "r02", "r03", "r07"];  // short cut ≈ 22 s
export const RSCENES = mk(FULL);
export const reelFrames = (short = false) => mk(short ? SHORT : FULL).reduce((a, s) => a + s.len, 0);
const cue = (id: string, sub: string, off = 0) => { const t = TXT[id], i = Math.max(0, t.indexOf(sub)); return Math.round(LEAD + (i / t.length) * vf(id)) + off; };

function Cap({ id, f }: { id: string; f: number }) {
  const words = TXT[id].split(" "); const ch: { s: string; at: number }[] = []; let cur: string[] = [], pos = 0, start = 0;
  words.forEach((w, i) => { if (!cur.length) start = pos; cur.push(w); pos += w.length + 1; if (/[।?,]$/.test(w) || cur.length >= 5 || i === words.length - 1) { ch.push({ s: cur.join(" "), at: start }); cur = []; } });
  const len = TXT[id].length; let act = ch[0];
  for (const c of ch) if (f >= LEAD + (c.at / len) * vf(id)) act = c;
  const o = Math.min(ein(f, LEAD - 4, LEAD + 4), 1 - ein(f, LEAD + vf(id) + 4, LEAD + vf(id) + 12));
  return <div style={{ position: "absolute", left: 0, right: 0, top: 1450, display: "flex", justifyContent: "center", opacity: o }}><div style={{ fontFamily: BN, fontWeight: 700, fontSize: 44, color: "#fff", background: "rgba(0,0,0,.66)", borderRadius: 18, padding: "12px 28px", maxWidth: 960, textAlign: "center", lineHeight: 1.3 }}>{act.s.replace(/[,]$/, "")}</div></div>;
}
function Logo({ w = 150, style }: any) { return <Img src={P("logo-dark.svg")} style={{ width: w, ...style }} />; }
function Clip({ name, f, w = 940, crop = [0, 0, 1920, 1080], d = 9, radius = 24 }: any) {
  const k = w / crop[2], h = crop[3] * k, t = (Math.max(0, f) / FPS) % (d - 0.1);
  return <div style={{ width: w, height: h, borderRadius: radius, overflow: "hidden", border: "2px solid rgba(255,255,255,.18)", boxShadow: "0 40px 120px rgba(0,0,0,.6)", position: "relative", background: "#0b0d12" }}><Freeze frame={Math.round(t * FPS)}><OffthreadVideo src={P(`rec/${name}.mp4`)} muted style={{ position: "absolute", width: 1920 * k, height: 1080 * k, left: -crop[0] * k, top: -crop[1] * k, maxWidth: "none" }} /></Freeze></div>;
}
function CvPage({ f, at = 0, scale = 1, style }: any) {
  const rows = [["b", 62], ["i", 40], ["e", 30], ["s", 0], ["i", 90], ["i", 84], ["i", 70], ["s", 0], ["e", 34], ["i", 88], ["i", 76], ["k", 46], ["s", 0], ["e", 28], ["i", 82], ["i", 60]] as [string, number][];
  return <div style={{ width: 520 * scale, height: 736 * scale, background: "#fff", borderRadius: 14 * scale, boxShadow: "0 50px 140px rgba(0,0,0,.6)", padding: `${46 * scale}px ${42 * scale}px`, boxSizing: "border-box", display: "flex", flexDirection: "column", gap: 13 * scale, ...style }}>
    {rows.map(([k, wd], i) => { const t = ein(f, at + i * 2, at + i * 2 + 10); if (k === "s") return <div key={i} style={{ height: 8 * scale }} />; const c = k === "b" ? INK : k === "e" ? "#1c4e9c" : k === "k" ? OR : "#d9dce3"; return <div key={i} style={{ height: (k === "b" ? 26 : k === "e" ? 12 : 9) * scale, width: `${wd * t}%`, background: c, borderRadius: 4 * scale }} />; })}
  </div>;
}
function Sc({ f, len, children }: any) { const o = Math.min(ein(f, 0, 6), 1 - ein(f, len - 6, len)); return <AbsoluteFill style={{ opacity: o, transform: `scale(${1.03 - 0.03 * ein(f, 0, 20)})` }}>{children}</AbsoluteFill>; }

function R01({ f }: any) {
  const q = sp(f - 10, 10, 130);
  return (
    <AbsoluteFill>
      <div style={{ position: "absolute", left: X, right: X, top: 300 }}><Head f={f} at={0} size={112} caret={false}>একটা সিভি বানাতে কত টাকা লাগে?</Head></div>
      <div style={{ position: "absolute", left: 300, top: 640, transform: `rotate(${lerp(9, 3, ein(f, 0, 30))}deg)` }}>
        <CvPage f={f} at={0} scale={0.92} />
        <div style={{ position: "absolute", right: -60, top: -70, width: 200, height: 200, borderRadius: 999, background: OR, display: "flex", alignItems: "center", justifyContent: "center", fontFamily: BN, fontWeight: 800, fontSize: 150, color: "#fff", transform: `scale(${Math.min(1.15, q)}) rotate(${(1 - Math.min(1, q)) * -40}deg)`, boxShadow: "0 30px 80px rgba(255,90,31,.5)" }}>?</div>
      </div>
    </AbsoluteFill>
  );
}
const TOOLS = [[FileText, "এআই সিভি · ৩ ডিজাইন"], [UserRound, "লিংকডইন"], [Mail, "প্রফেশনাল ইমেইল"], [FilePenLine, "কভার লেটার"], [GraduationCap, "SOP"], [BookOpen, "মোটিভেশন লেটার"], [Map, "ভ্রমণ পরিকল্পনা"], [CalendarCheck, "বুকিং প্ল্যান"], [ListChecks, "কাগজের তালিকা"]] as any[];
function R02({ f }: any) {
  const id = "r02", cB = cue(id, "বোনাস", -6), cc = sp(f - LEAD, 15, 100);
  return (
    <AbsoluteFill>
      <div style={{ position: "absolute", left: X, right: X, top: 300 }}><Head f={f} at={LEAD} size={84} caret={false}>সেই দামেই পুরো কোর্স</Head></div>
      <div style={{ position: "absolute", left: X, right: X, top: 440, display: "flex", gap: 30, alignItems: "center", opacity: Math.min(1, cc * 1.4), transform: `translateY(${(1 - Math.min(1, cc)) * 60}px)` }}>
        <Img src={P("shots/cover.jpg")} style={{ width: 400, height: 260, objectFit: "cover", borderRadius: 22, border: `2px solid ${OR}` }} />
        <div><div style={{ fontFamily: BN, fontWeight: 800, fontSize: 56, color: "#fff", lineHeight: 1.15 }}>নিজের ভিসা নিজে করুন</div><div style={{ fontFamily: BN, fontWeight: 600, fontSize: 34, color: MUT, marginTop: 8 }}>{bn(95)}টি ভিডিও পাঠ</div></div>
      </div>
      <Rise f={f} at={cB} style={{ position: "absolute", left: X, top: 770 }}><div style={{ fontFamily: BN, fontWeight: 800, fontSize: 70, color: "#fff" }}>+ বোনাস <span style={{ color: OR }}>{bn(14)}টি টুল</span></div></Rise>
      <div style={{ position: "absolute", left: X, right: X, top: 890, display: "grid", gridTemplateColumns: "1fr 1fr", gap: 16 }}>
        {TOOLS.map(([Ic, lab], i) => { const t = sp(f - cB - 2 - i * 3, 15, 150); return <div key={i} style={{ display: "flex", alignItems: "center", gap: 14, background: INK2, border: `1.5px solid ${LINE}`, borderRadius: 18, padding: "16px 18px", opacity: Math.min(1, t * 1.4), transform: `scale(${0.7 + 0.3 * Math.min(1, t)})` }}><Ic size={36} color={OR} /><span style={{ fontFamily: BN, fontWeight: 700, fontSize: 34, color: "#fff" }}>{lab}</span></div>; })}
      </div>
    </AbsoluteFill>
  );
}
function R03({ f }: any) {
  const id = "r03";
  const rows = [[Briefcase, `${bn(19)}টি দেশ`, "ওয়ার্ক পারমিট", cue(id, "ওয়ার্ক", -4)], [GraduationCap, `${bn(13)}টি দেশ`, "স্টুডেন্ট ভিসা", cue(id, "স্টুডেন্ট", -4)], [Plane, "শেঙেন থেকে ই-ভিসা", "ট্যুরিস্ট ভিসা", cue(id, "ট্যুরিস্ট", -4)]] as any[];
  return (
    <AbsoluteFill>
      <div style={{ position: "absolute", left: X, right: X, top: 310 }}><Head f={f} at={0} size={118} style={{ lineHeight: 1.08 }}>নিজের ভিসা নিজে করুন</Head></div>
      <div style={{ position: "absolute", left: X, right: X, top: 650, display: "flex", flexDirection: "column", gap: 28 }}>
        {rows.map(([Ic, a, b, at], i) => <Card key={i} f={f} at={at} style={{ display: "flex", alignItems: "center", gap: 30, padding: "30px 36px" }}><div style={{ width: 110, height: 110, borderRadius: 28, background: "#fff", display: "flex", alignItems: "center", justifyContent: "center", flex: "none" }}><Ic size={60} color={INK} /></div><div><div style={{ fontFamily: BN, fontWeight: 800, fontSize: 62, color: "#fff" }}>{a}</div><div style={{ fontFamily: BN, fontWeight: 600, fontSize: 38, color: MUT }}>{b}</div></div></Card>)}
      </div>
    </AbsoluteFill>
  );
}
function R04({ f }: any) {
  const id = "r04", cS = cue(id, "সার্বিয়ায়", -8);
  const S = [["২০২৩", 260], ["২০২৪", 1284], ["২০২৫", 3648], ["২০২৬*", 5247]] as [string, number][];
  return (
    <AbsoluteFill>
      <div style={{ position: "absolute", left: X, right: X, top: 300 }}><Tag f={f} at={0}>সরকারি হিসাব · OEP/BMET</Tag><Head f={f} at={LEAD} size={96} style={{ marginTop: 18 }}>সার্বিয়ায় বাংলাদেশি কর্মী</Head></div>
      <div style={{ position: "absolute", left: X, right: X, top: 620, display: "flex", flexDirection: "column", gap: 20 }}>
        {S.map(([y, v], i) => { const t = ein(f, cS + i * 8, cS + 30 + i * 8); return (
          <div key={i}><div style={{ display: "flex", justifyContent: "space-between", fontFamily: BN, fontWeight: 700, fontSize: 44, color: MUT }}><span>{y}</span><span style={{ color: i === 3 ? OR : "#fff", fontWeight: 800, fontSize: 60 }}>{bn(Math.round(v * t)).replace(/(\S)(\S{3})$/, "$1,$2")}</span></div>
            <div style={{ height: 50, background: "rgba(255,255,255,.07)", borderRadius: 12, marginTop: 10 }}><div style={{ width: `${(v / 5247) * 100 * t}%`, height: "100%", background: i === 3 ? OR : "#fff", borderRadius: 12 }} /></div></div>); })}
        <div style={{ fontFamily: BN, fontSize: 30, color: MUT }}>* ১ জানুয়ারি–১৬ ডিসেম্বর ২০২৬</div>
      </div>
    </AbsoluteFill>
  );
}
function R05({ f }: any) {
  const id = "r05";
  return (
    <AbsoluteFill>
      <div style={{ position: "absolute", left: X, right: X, top: 300 }}><Head f={f} at={0} size={96}>এআই লিখে দেবে</Head></div>
      <div style={{ position: "absolute", left: X, top: 470 }}><Clip name="rec-cv-styles" f={f} w={940} crop={[160, 0, 1600, 1080]} d={10} /></div>
      <div style={{ position: "absolute", left: X, right: X, top: 1150, display: "flex", flexWrap: "wrap", gap: 14 }}>
        {[["সিভি", "সিভি"], ["SOP", "এসওপি"], ["কভার লেটার", "কভার"], ["ভ্রমণ পরিকল্পনা", "ভ্রমণ"]].map(([l, k], i) => <Chip key={i} f={f} at={cue(id, k, -4)} on={i === 0} style={{ fontSize: 40, padding: "14px 30px" }}>{l}</Chip>)}
      </div>
    </AbsoluteFill>
  );
}
function R06({ f }: any) {
  const id = "r06", c2 = cue(id, "তবে", -4);
  return (
    <AbsoluteFill>
      <div style={{ position: "absolute", left: X, right: X, top: 360 }}>
        <Card f={f} at={0} style={{ padding: "40px 44px", display: "flex", alignItems: "center", gap: 30 }}><div style={{ width: 110, height: 110, borderRadius: 28, background: "#fff", display: "flex", alignItems: "center", justifyContent: "center", flex: "none" }}><Landmark size={60} color={INK} /></div><div style={{ fontFamily: BN, fontWeight: 800, fontSize: 60, color: "#fff", lineHeight: 1.2 }}>ভিসার সিদ্ধান্ত শুধু দূতাবাসের</div></Card>
        <div style={{ marginTop: 120 }}><Head f={f} at={c2} size={110}>ফাইলটা হবে আপনার নিজের হাতে গোছানো</Head></div>
      </div>
    </AbsoluteFill>
  );
}
function R07({ f, len }: any) {
  const id = "r07", c2 = cue(id, "এখনই", -4), pulse = 1 + 0.04 * Math.sin(f / 5);
  return (
    <AbsoluteFill style={{ alignItems: "center" }}>
      <div style={{ position: "absolute", top: 400, display: "flex", flexDirection: "column", alignItems: "center", textAlign: "center" }}>
        <Rise f={f} at={0}><Logo w={300} /></Rise>
        <Rise f={f} at={6} style={{ marginTop: 50 }}><div style={{ fontFamily: BN, fontWeight: 800, fontSize: 92, color: "#fff", lineHeight: 1.12 }}>নিজের ভিসা<br />নিজে করুন<Caret f={f} /></div></Rise>
        <div style={{ marginTop: 60, opacity: Math.min(1, sp(f - LEAD) * 1.4), transform: `scale(${0.8 + 0.2 * Math.min(1, sp(f - LEAD, 11, 140))})`, fontFamily: BN, fontWeight: 800, fontSize: 66, color: INK, background: "#fff", borderRadius: 24, padding: "18px 44px" }}>প্রথম ২০% পাঠ ফ্রি</div>
        <div style={{ marginTop: 50, opacity: ein(f, c2, c2 + 12), transform: `scale(${pulse})`, display: "flex", alignItems: "center", gap: 18, fontFamily: BN, fontWeight: 800, fontSize: 56, color: "#fff", background: OR, borderRadius: 999, padding: "22px 56px", boxShadow: "0 24px 70px rgba(255,90,31,.45)" }}><MousePointerClick size={56} color="#fff" />এখনই দেখুন</div>
        <div style={{ marginTop: 36, fontFamily: MONO, fontSize: 44, color: "#fff", opacity: ein(f, c2 + 6, c2 + 18) }}>aiuniversitybd.com</div>
        <div style={{ marginTop: 40, fontFamily: BN, fontSize: 28, color: MUT, maxWidth: 900 }}>এটি সরকারি বা দূতাবাসের কোর্স নয় · ভিসার নিশ্চয়তা কেউ দিতে পারে না</div>
      </div>
    </AbsoluteFill>
  );
}
const COMP: Record<string, React.FC<any>> = { r01: R01, r02: R02, r03: R03, r04: R04, r05: R05, r06: R06, r07: R07 };
function Local({ s }: any) { const f = useCurrentFrame(); const C = COMP[s.id]; return <Sc f={f} len={s.len}><C f={f} len={s.len} /><Cap id={s.id} f={f} /></Sc>; }

export const VisaReelShort: React.FC = () => <VisaReel short />;
export const VisaReel: React.FC<{ short?: boolean }> = ({ short }) => {
  const RSCENES = mk(short ? SHORT : FULL);
  const g = useCurrentFrame(), total = RSCENES.reduce((a, s) => a + s.len, 0);
  const mv = interpolate(g, [0, 20, total - 60, total - 4], [0.05, 0.07, 0.07, 0], clamp);
  return (
    <AbsoluteFill style={{ background: INK }}>
      <Fonts />
      <div style={{ position: "absolute", inset: 0, transform: "scale(1.78)", transformOrigin: "center" }}><Bg g={g} /></div>
      {RSCENES.map((s) => (
        <Sequence key={s.id} from={s.from} durationInFrames={s.len} name={s.id}>
          <Local s={s} />
          <Sequence from={LEAD}><Audio src={P(`vo/${s.id}.mp3`)} /></Sequence>
          {s.from > 0 && <Audio src={P("sfx/whoosh.mp3")} volume={0.1} />}
        </Sequence>
      ))}
      <Audio src={P("music.mp3")} loop volume={() => mv} />
      <Img src={P("grain.png")} style={{ position: "absolute", inset: 0, width: W, height: H, objectFit: "cover", opacity: 0.05, mixBlendMode: "overlay" }} />
      <div style={{ position: "absolute", left: 0, right: 0, top: 150, display: "flex", justifyContent: "center", opacity: g < RSCENES[RSCENES.length - 1].from ? 0.9 : 0 }}><Logo w={130} /></div>
    </AbsoluteFill>
  );
};
