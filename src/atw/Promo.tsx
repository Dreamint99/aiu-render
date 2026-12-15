// Air-ticketing FACEBOOK SALES promo (AI University, 2026-12-15) — Reels 9:16 (1080×1920). WITH price (owner asked: ads only).
// Everything important sits inside y 290…1560 so a centre 4:5 crop (feed) keeps it. Price = assets/pricing.js (৳1,999, regular ৳10,000).
import React from "react";
import { AbsoluteFill, Audio, Img, Sequence, interpolate, useCurrentFrame } from "remotion";
import { Building2, Globe, Store, Plane, BookOpen, Smartphone, Award, Calculator, FolderOpen, Timer, Briefcase, ArrowRight, Star } from "lucide-react";
import DURS from "./promo-durs.json";
import SCRIPT from "./promo.json";
import { Caret, Rise, Head, Tag, Chip, Card, Logo, Lab, Bg, Fonts, P, ein, sp, lerp, clamp, BN, MONO, INK, INK2, LINE, OR, MUT, FPS, setBase } from "./Film";

export const PID = "fbsale-v1";
const W = 1080, H = 1920, LEAD = 8, TAIL = 10, X = 60;
const EX: Record<string, number> = { p01: 6, p02: 6, p03: 20, p04: 10, p05: 8, p06: 6, p07: 8, p07b: 34, p08: 26, p09: 10, p10: 70 };
const D: Record<string, number> = DURS as any;
const LINES: { id: string; t: string }[] = (SCRIPT as any).lines;
const TXT: Record<string, string> = Object.fromEntries(LINES.map((l) => [l.id, l.t]));
const vf = (id: string) => Math.round(D[id] * FPS);
export const PSCENES = (() => { let at = 0; return LINES.map((l) => { const len = vf(l.id) + LEAD + TAIL + (EX[l.id] || 0); const s = { id: l.id, from: at, len }; at += len; return s; }); })();
export const promoFrames = () => PSCENES.reduce((a, s) => a + s.len, 0);
const cue = (id: string, sub: string, off = 0) => { const t = TXT[id], i = Math.max(0, t.indexOf(sub)); return Math.round(LEAD + (i / t.length) * vf(id)) + off; };

// spoken line as a caption (most Reels are watched muted)
function Cap({ id, f }: { id: string; f: number }) {
  const words = TXT[id].split(" "); const chunks: { s: string; at: number }[] = []; let cur: string[] = [], pos = 0, start = 0;
  words.forEach((w, i) => { if (!cur.length) start = pos; cur.push(w); pos += w.length + 1; if (/[।?,]$/.test(w) || cur.length >= 5 || i === words.length - 1) { chunks.push({ s: cur.join(" "), at: start }); cur = []; } });
  const len = TXT[id].length; let act = chunks[0];
  for (const c of chunks) if (f >= LEAD + (c.at / len) * vf(id)) act = c;
  const o = Math.min(ein(f, LEAD - 4, LEAD + 4), 1 - ein(f, LEAD + vf(id) + 6, LEAD + vf(id) + 14));
  return <div style={{ position: "absolute", left: 0, right: 0, top: 1474, display: "flex", justifyContent: "center", opacity: o }}><div style={{ fontFamily: BN, fontWeight: 600, fontSize: 40, color: "#fff", background: "rgba(0,0,0,.62)", borderRadius: 16, padding: "10px 26px", maxWidth: 960, textAlign: "center", lineHeight: 1.3 }}>{act.s.replace(/[,]$/, "")}</div></div>;
}
const Under = ({ f, at, w = 220 }: any) => <div style={{ height: 10, width: w * ein(f, at, at + 16), background: OR, borderRadius: 5, marginTop: 14 }} />;
function Row({ f, at, Icon, a, b }: any) {
  return <Card f={f} at={at} style={{ display: "flex", alignItems: "center", gap: 28, padding: "26px 32px", borderRadius: 26 }}>
    <div style={{ width: 84, height: 84, borderRadius: 22, background: "#fff", display: "flex", alignItems: "center", justifyContent: "center", flex: "none" }}><Icon size={46} color={INK} strokeWidth={2} /></div>
    <div><div style={{ fontFamily: BN, fontWeight: 700, fontSize: 48, color: "#fff", lineHeight: 1.2 }}>{a}</div>{b && <div style={{ fontFamily: BN, fontWeight: 500, fontSize: 32, color: MUT, marginTop: 4 }}>{b}</div>}</div>
  </Card>;
}

// p01 — hook
function P01({ f, len }: any) {
  const id = "p01", c2 = cue(id, "ইন্টারভিউতে"), c3 = cue(id, "জিডিএস");
  return (
    <AbsoluteFill>
      <div style={{ position: "absolute", left: -120, top: 880, opacity: 0.42, transform: "perspective(1800px) rotateX(14deg) rotateZ(-3deg)" }}><Lab clip="am-book" t={interpolate(f, [0, len], [3.6, 8.4], clamp)} crop={[0, 300, 1100, 640]} w={1300} bar={false} /></div>
      <div style={{ position: "absolute", inset: 0, background: `linear-gradient(180deg, ${INK} 34%, rgba(20,21,27,.2) 70%, ${INK} 96%)` }} />
      <div style={{ position: "absolute", left: X, right: X, top: 330 }}>
        <Head f={f} at={LEAD} size={104} caret={false}>ট্রাভেল এজেন্সিতে চাকরি চান?</Head>
        <Rise f={f} at={c2} style={{ marginTop: 44, fontFamily: BN, fontWeight: 600, fontSize: 58, color: MUT, lineHeight: 1.3 }}>ইন্টারভিউতে একটা প্রশ্ন আসবেই —</Rise>
        <div style={{ marginTop: 30, opacity: Math.min(1, sp(f - c3) * 1.5), transform: `scale(${0.7 + 0.3 * sp(f - c3, 11, 140)})`, transformOrigin: "left center", fontFamily: BN, fontWeight: 800, fontSize: 172, color: "#fff", lineHeight: 1.1, whiteSpace: "nowrap" }}>GDS পারেন?<Caret f={f} /></div>
      </div>
    </AbsoluteFill>
  );
}
// p02 — the idea + the course
function P02({ f }: any) {
  const id = "p02", c2 = cue(id, "শিখতে হয়"), c3 = cue(id, "সেই সুযোগ");
  return (
    <AbsoluteFill>
      <div style={{ position: "absolute", left: X, right: X, top: 310 }}>
        <div style={{ opacity: lerp(1, 0.45, ein(f, c2, c2 + 12)) }}><Head f={f} at={LEAD} size={84} caret={false}>বই পড়ে এটা শেখা যায় না।</Head></div>
        <Head f={f} at={c2} size={96} caret={false} style={{ marginTop: 34 }}>শিখতে হয় নিজের হাতে টাইপ করে</Head>
        <Under f={f} at={c2 + 14} w={420} />
      </div>
      <Card f={f} at={c3} style={{ position: "absolute", left: X, top: 860, width: W - 2 * X, overflow: "hidden", borderRadius: 32 }}>
        <div style={{ height: 340, overflow: "hidden" }}><Img src={P("shots/cover.jpg")} style={{ width: "100%", height: "100%", objectFit: "cover", transform: `scale(${1.05 + 0.06 * ein(f, c3, c3 + 160)})`, filter: "brightness(.85)" }} /></div>
        <div style={{ padding: "30px 36px 36px" }}>
          <Logo w={120} />
          <div style={{ fontFamily: BN, fontWeight: 600, fontSize: 40, color: MUT, marginTop: 18 }}>ট্রাভেল এজেন্সি</div>
          <div style={{ fontFamily: BN, fontWeight: 800, fontSize: 76, color: "#fff", lineHeight: 1.15 }}>এয়ার টিকেটিং মাস্টার কোর্স</div>
        </div>
      </Card>
    </AbsoluteFill>
  );
}
// p03 — the lab, live: search → seat → PNR → fare → ticket → e-ticket receipt
function P03({ f, len }: any) {
  const id = "p03", cAN = cue(id, "ফ্লাইট খুঁজুন"), cSS = cue(id, "সিট নিন"), cNM = cue(id, "পিএনআর"), cFX = cue(id, "ভাড়া"), cTT = cue(id, "টিকিট ইস্যু"), cRC = cue(id, "ই-টিকিট");
  const second = f >= cFX;
  const t = second ? interpolate(f, [cFX, cFX + 14, cTT, cTT + 20, len], [0.7, 3.0, 8.77, 11.4, 13.4], clamp) : interpolate(f, [0, cAN, cAN + 16, cSS, cSS + 14, cNM, cNM + 22, cFX - 1], [3.4, 3.83, 6.6, 7.19, 9.2, 9.41, 12.3, 20.9], clamp);
  const steps: [number, string, string][] = [[cAN, "AN14JANDACDXB", "ফ্লাইট খোঁজা"], [cSS, "SS1Y1", "সিট নেওয়া"], [cNM, "NM1RAHMAN/KARIM MR", "যাত্রীর নাম → PNR"], [cFX, "FXP", "ভাড়া বের করা"], [cTT, "TTP", "টিকিট ইস্যু"]];
  let act = -1; steps.forEach((s, i) => { if (f >= s[0]) act = i; });
  const r = sp(f - cRC, 15, 90);
  return (
    <AbsoluteFill>
      <div style={{ position: "absolute", left: X, top: 300 }}>
        <Tag f={f} at={2}>কোর্সের ভেতরেই</Tag>
        <Head f={f} at={LEAD} size={108} style={{ marginTop: 10 }}>টিকেটিং ল্যাব</Head>
      </div>
      <div style={{ position: "absolute", left: 40, top: 520 }}><Lab clip={second ? "am-ticket" : "am-book"} t={t} crop={[0, 300, 1040, 600]} w={1000} /></div>
      {act >= 0 && (
        <div key={act} style={{ position: "absolute", left: X, right: X, top: 1200, opacity: 1 - ein(f, cRC, cRC + 8) }}>
          <div style={{ fontFamily: BN, fontWeight: 600, fontSize: 36, color: MUT, display: "flex", alignItems: "center", gap: 14 }}><span style={{ fontFamily: MONO, fontWeight: 700, fontSize: 26, color: INK, background: OR, borderRadius: 10, padding: "4px 14px" }}>{act + 1}/5</span>{steps[act][2]}</div>
          <div style={{ marginTop: 14, background: "#07120c", border: "2px solid rgba(61,220,132,.45)", borderRadius: 22, padding: "22px 30px", fontFamily: MONO, fontWeight: 700, fontSize: steps[act][1].length > 14 ? 62 : 84, color: "#7CFFB2", whiteSpace: "nowrap", transform: `scale(${0.94 + 0.06 * sp(f - steps[act][0], 12, 160)})`, transformOrigin: "left center" }}>
            <span style={{ color: "#3DDC84", opacity: 0.7 }}>&gt; </span>{steps[act][1].slice(0, Math.max(1, Math.floor((f - steps[act][0]) / 1.1)))}<Caret f={f} h="0.9em" />
          </div>
        </div>
      )}
      {r > 0.01 && (
        <div style={{ position: "absolute", left: 190, top: lerp(1920, 540, Math.min(1, r)), width: 700, height: 830, borderRadius: 22, overflow: "hidden", boxShadow: "0 50px 140px rgba(0,0,0,.8)", transform: `rotate(${lerp(6, -2.5, Math.min(1, r))}deg)`, background: "#fff" }}>
          <Img src={P("shots/receipt.jpg")} style={{ width: "128%", marginLeft: "-4%", transform: `translateY(${-interpolate(f, [cRC + 30, len], [0, 90], clamp)}px)` }} />
        </div>
      )}
      {r > 0.01 && <Rise f={f} at={cRC + 14} style={{ position: "absolute", left: 0, right: 0, top: 1385, display: "flex", justifyContent: "center" }}><Chip f={f} at={cRC + 14} on style={{ fontSize: 36 }}>ই-টিকিট রসিদ পর্যন্ত</Chip></Rise>}
    </AbsoluteFill>
  );
}
// p04 — three systems
function P04({ f, len }: any) {
  const id = "p04";
  const rows: [string, string, number, number, number][] = [["Amadeus-ধাঁচ", "am-book", 7.0, 9.3, cue(id, "অ্যামাডিউস")], ["Galileo-ধাঁচ", "ga-book", 3.6, 6.6, cue(id, "গ্যালিলিও")], ["Sabre-ধাঁচ", "sa-book", 3.7, 6.8, cue(id, "সেবার")]];
  return (
    <AbsoluteFill>
      <div style={{ position: "absolute", left: X, top: 300 }}><Head f={f} at={LEAD} size={92}>তিন ধাঁচ, এক কোর্সে</Head></div>
      {rows.map(([name, clip, a, b, c], i) => (
        <Rise key={i} f={f} at={c} y={70} style={{ position: "absolute", left: 50, top: 470 + i * 318 }}>
          <div style={{ fontFamily: BN, fontWeight: 700, fontSize: 40, color: "#fff", display: "flex", alignItems: "center", gap: 14, marginBottom: 10 }}><span style={{ width: 10, height: 36, background: OR, borderRadius: 2 }} />{name}</div>
          <Lab clip={clip} t={interpolate(f, [c, len], [a, b], clamp)} crop={[0, 330, 1100, 270]} w={980} bar={false} radius={18} />
        </Rise>
      ))}
    </AbsoluteFill>
  );
}
// p05 — what is inside
function P05({ f }: any) {
  const id = "p05", c1 = cue(id, "একশো"), n = (v: number, at: number) => Math.round(v * ein(f, at, at + 26));
  const bnn = (x: number) => String(x).replace(/\d/g, (d) => "০১২৩৪৫৬৭৮৯"[+d]);
  const items: any[] = [[Calculator, "রিইস্যু ও রিফান্ডের কষা হিসাব", cue(id, "রিইস্যু")], [FolderOpen, "বাস্তব ধরনের কেস ফাইল", cue(id, "বাস্তব")], [Timer, "সময় ধরা পরীক্ষা", cue(id, "সময় ধরা")], [Briefcase, "ইন্টারভিউয়ের ৬০টি প্রশ্ন", cue(id, "ইন্টারভিউয়ের")]];
  return (
    <AbsoluteFill>
      <div style={{ position: "absolute", left: X, top: 300 }}><Tag f={f} at={2}>পুরো কোর্সে</Tag></div>
      <div style={{ position: "absolute", left: X, top: 350, display: "flex", gap: 90 }}>
        {[[16, "মডিউল", LEAD], [104, "পাঠ", c1]].map(([v, l, at]: any, i) => (
          <div key={i} style={{ opacity: ein(f, at, at + 10) }}>
            <div style={{ fontFamily: BN, fontWeight: 800, fontSize: 230, color: "#fff", lineHeight: 1.05 }}>{bnn(n(v, at))}</div>
            <div style={{ height: 10, width: 120, background: OR, borderRadius: 5 }} />
            <div style={{ fontFamily: BN, fontWeight: 600, fontSize: 52, color: MUT, marginTop: 10 }}>{l}</div>
          </div>
        ))}
      </div>
      <div style={{ position: "absolute", left: X, right: X, top: 790, display: "flex", flexDirection: "column", gap: 18 }}>
        {items.map(([I, a, at], i) => <Row key={i} f={f} at={at} Icon={I} a={a} />)}
      </div>
    </AbsoluteFill>
  );
}
// p06 — where the skill is used
function P06({ f }: any) {
  const id = "p06";
  const items: any[] = [[Building2, "ট্রাভেল এজেন্সি", "টিকেটিং ও রিজার্ভেশন ডেস্ক", cue(id, "ট্রাভেল এজেন্সিতে")], [Globe, "অনলাইন ট্রাভেল এজেন্সি", "OTA", cue(id, "অনলাইন")], [Plane, "হজ-উমরাহ ও প্রবাসী টিকেটিং", "", cue(id, "হজ")], [Store, "নিজের এজেন্সি", "", cue(id, "চাইলে")]];
  return (
    <AbsoluteFill>
      <div style={{ position: "absolute", left: X, right: X, top: 300 }}>
        <Tag f={f} at={2}>কোর্সটি করলে লাভ কী</Tag>
        <Head f={f} at={LEAD} size={84} style={{ marginTop: 16 }}>যেখানে টিকিট, সেখানেই এই দক্ষতা</Head>
      </div>
      <div style={{ position: "absolute", left: X, right: X, top: 690, display: "flex", flexDirection: "column", gap: 20 }}>
        {items.map(([I, a, b, at], i) => <Row key={i} f={f} at={at} Icon={I} a={a} b={b} />)}
      </div>
    </AbsoluteFill>
  );
}
// p07 — what comes with it
function P07({ f }: any) {
  const id = "p07", cz = cue(id, "পুরোটা");
  const items: any[] = [[null, "টিকিট গুরু", "এআই সহায়ক — যেকোনো প্রশ্ন", cue(id, "এআই সহায়ক")], [BookOpen, "GDS কমান্ড হ্যান্ডবুক", "সব কমান্ড এক জায়গায়", cue(id, "জিডিএস")], [Smartphone, "মোবাইল অ্যাপ", "ফোনেই পড়া ও ল্যাব", cue(id, "মোবাইল")], [Award, "সার্টিফিকেট", "চূড়ান্ত পরীক্ষায় পাস করলে", cue(id, "আর সার্টিফিকেট")]];
  return (
    <AbsoluteFill>
      <div style={{ position: "absolute", left: X, top: 300 }}><Tag f={f} at={2}>সঙ্গে পাচ্ছেন</Tag><Head f={f} at={LEAD} size={92} style={{ marginTop: 12 }}>শুধু ভিডিও নয়</Head></div>
      <div style={{ position: "absolute", left: X, top: 560, width: W - 2 * X, display: "grid", gridTemplateColumns: "1fr 1fr", gap: 22 }}>
        {items.map(([I, a, b, at], i) => (
          <Card key={i} f={f} at={at} style={{ padding: "30px 30px 34px", minHeight: 310, borderRadius: 28 }}>
            {I ? <div style={{ width: 96, height: 96, borderRadius: 24, background: "#fff", display: "flex", alignItems: "center", justifyContent: "center" }}><I size={52} color={INK} strokeWidth={2} /></div> : <Img src={P("shots/guru.jpg")} style={{ width: 96, height: 96, borderRadius: 48, border: `4px solid ${OR}`, objectFit: "cover" }} />}
            <div style={{ fontFamily: BN, fontWeight: 800, fontSize: 46, color: "#fff", marginTop: 24, lineHeight: 1.2 }}>{a}</div>
            <div style={{ fontFamily: BN, fontWeight: 500, fontSize: 30, color: MUT, marginTop: 8, lineHeight: 1.35 }}>{b}</div>
          </Card>
        ))}
      </div>
      <div style={{ position: "absolute", left: X, top: 1290, display: "flex", gap: 14 }}>
        {["পুরোটা বাংলায়", "ঘরে বসে", "নিজের সময়ে"].map((c, i) => <Chip key={i} f={f} at={cz + i * 8} on={i === 0} style={{ fontSize: 36 }}>{c}</Chip>)}
      </div>
    </AbsoluteFill>
  );
}
// p07b — real learner reviews (site /api/reviews, cid air-ticketing, checked 2026-12-15: 15 reviews, mean 4.73). Text is verbatim.
const Stars = ({ n, size = 34 }: any) => <span style={{ display: "inline-flex", gap: 4 }}>{[1, 2, 3, 4, 5].map((i) => <Star key={i} size={size} color={i <= n ? OR : "#4a4e5a"} fill={i <= n ? OR : "none"} strokeWidth={2} />)}</span>;
function P07b({ f }: any) {
  const id = "p07b", c1 = cue(id, "পনেরোটি"), c2 = cue(id, "গড়");
  const R: [string, number, string][] = [["Tasnia", 5, "Clear, simple, easy, smart & informative"], ["Tahmid", 5, "আমার কাছে ভাল লাগছে, আর আমি প্রতিদিন শিখছি।"], ["MD", 4, "খুব ভালো। শিখতে অনেক সহজ।"], ["AL-AQSA", 5, "অনেক কিছুই শিখতে পারছি"]];
  return (
    <AbsoluteFill>
      <div style={{ position: "absolute", left: X, top: 300 }}><Tag f={f} at={2}>যাঁরা শিখছেন, তাঁরা বলছেন</Tag></div>
      <div style={{ position: "absolute", left: X, top: 350, display: "flex", alignItems: "center", gap: 40 }}>
        <div style={{ fontFamily: BN, fontWeight: 800, fontSize: 220, color: "#fff", lineHeight: 1.05, opacity: ein(f, c2, c2 + 10), transform: `scale(${0.7 + 0.3 * sp(f - c2, 11, 150)})`, transformOrigin: "left center" }}>৪.৭</div>
        <div>
          <div style={{ opacity: ein(f, c2 + 6, c2 + 16) }}><Stars n={5} size={56} /></div>
          <Rise f={f} at={c1} style={{ fontFamily: BN, fontWeight: 700, fontSize: 50, color: "#fff", marginTop: 14 }}>১৫টি রিভিউর গড়</Rise>
          <Rise f={f} at={c1 + 6} style={{ fontFamily: BN, fontWeight: 500, fontSize: 30, color: MUT, marginTop: 2 }}>৫-এর মধ্যে · সাইটের রিভিউ থেকে হুবহু</Rise>
        </div>
      </div>
      <div style={{ position: "absolute", left: X, right: X, top: 660, display: "flex", flexDirection: "column", gap: 18 }}>
        {R.map(([name, n, t], i) => (
          <Card key={i} f={f} at={LEAD + 10 + i * 14} style={{ padding: "24px 30px", borderRadius: 24 }}>
            <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}><span style={{ fontFamily: BN, fontWeight: 700, fontSize: 34, color: MUT }}>{name}</span><Stars n={n} size={30} /></div>
            <div style={{ fontFamily: BN, fontWeight: 600, fontSize: 42, color: "#fff", marginTop: 10, lineHeight: 1.3 }}>“{t}”</div>
          </Card>
        ))}
      </div>
    </AbsoluteFill>
  );
}
// p08 — the price
function P08({ f }: any) {
  const id = "p08", c2 = cue(id, "এখন"), c3 = cue(id, "মাত্র");
  const pop = sp(f - c3, 10, 150);
  return (
    <AbsoluteFill>
      <div style={{ position: "absolute", left: X, right: X, top: 360, textAlign: "center" }}>
        <Rise f={f} at={LEAD} style={{ fontFamily: BN, fontWeight: 600, fontSize: 54, color: MUT }}>নিয়মিত মূল্য</Rise>
        <Rise f={f} at={LEAD + 6} style={{ position: "relative", display: "inline-block", marginTop: 6 }}>
          <div style={{ fontFamily: BN, fontWeight: 700, fontSize: 170, color: "#7d8290", lineHeight: 1.15 }}>৳১০,০০০</div>
          <div style={{ position: "absolute", left: "-3%", top: "52%", height: 12, width: `${106 * ein(f, c2 - 4, c2 + 12)}%`, background: OR, borderRadius: 6, transform: "rotate(-5deg)", transformOrigin: "left center" }} />
        </Rise>
        <Rise f={f} at={c2} style={{ fontFamily: BN, fontWeight: 700, fontSize: 64, color: "#fff", marginTop: 70 }}>এখন মাত্র</Rise>
        <div style={{ fontFamily: BN, fontWeight: 800, fontSize: 232, color: "#fff", lineHeight: 1.15, opacity: Math.min(1, pop * 1.6), transform: `scale(${0.55 + 0.45 * pop})`, whiteSpace: "nowrap" }}>৳১,৯৯৯</div>
        <div style={{ display: "flex", justifyContent: "center", marginTop: 26, opacity: ein(f, c3 + 16, c3 + 28), transform: `scale(${0.8 + 0.2 * sp(f - c3 - 16, 10, 160)})` }}>
          <div style={{ fontFamily: BN, fontWeight: 800, fontSize: 58, color: INK, background: OR, borderRadius: 999, padding: "10px 46px" }}>৮০% ছাড়</div>
        </div>
        <Rise f={f} at={c3 + 30} style={{ fontFamily: BN, fontWeight: 500, fontSize: 36, color: MUT, marginTop: 34 }}>পুরো কোর্স, ল্যাব আর হ্যান্ডবুকসহ</Rise>
      </div>
    </AbsoluteFill>
  );
}
// p09 — try first
function P09({ f }: any) {
  const id = "p09", c2 = cue(id, "আগে দেখুন");
  return (
    <AbsoluteFill>
      <div style={{ position: "absolute", left: X, right: X, top: 320 }}>
        <Tag f={f} at={2}>ঝুঁকি নেই</Tag>
        <Head f={f} at={LEAD} size={124} style={{ marginTop: 14 }}>শুরুর পাঠগুলো ফ্রি</Head>
        <Rise f={f} at={c2} style={{ fontFamily: BN, fontWeight: 600, fontSize: 56, color: MUT, marginTop: 30, lineHeight: 1.3 }}>আগে দেখুন। ভালো লাগলে তবেই কিনুন।</Rise>
      </div>
      <Rise f={f} at={LEAD + 10} y={120} style={{ position: "absolute", left: 330, top: 900 }}>
        <div style={{ width: 420, height: 560, borderRadius: "46px 46px 0 0", border: "10px solid #2a2d38", borderBottom: "none", overflow: "hidden", background: "#000", transform: "rotate(-3deg)", boxShadow: "0 40px 120px rgba(0,0,0,.7)" }}><Img src={P("shots/mob-lab.jpg")} style={{ width: "100%" }} /></div>
      </Rise>
    </AbsoluteFill>
  );
}
// p10 — call to action
function P10({ f }: any) {
  const id = "p10", c2 = cue(id, "এআই ইউনিভার্সিটি");
  const pulse = 1 + 0.025 * Math.sin(f / 7);
  return (
    <AbsoluteFill>
      <div style={{ position: "absolute", left: X, right: X, top: 330, textAlign: "center" }}>
        <Rise f={f} at={0}><Logo w={260} /></Rise>
        <Rise f={f} at={6} style={{ fontFamily: BN, fontWeight: 800, fontSize: 82, color: "#fff", marginTop: 50, lineHeight: 1.18 }}>এয়ার টিকেটিং মাস্টার কোর্স</Rise>
        <Rise f={f} at={12} style={{ marginTop: 44, display: "flex", alignItems: "baseline", justifyContent: "center", gap: 30 }}>
          <span style={{ fontFamily: BN, fontWeight: 600, fontSize: 64, color: "#7d8290", textDecoration: "line-through", textDecorationColor: OR, textDecorationThickness: 6 }}>৳১০,০০০</span>
          <span style={{ fontFamily: BN, fontWeight: 800, fontSize: 150, color: "#fff", lineHeight: 1 }}>৳১,৯৯৯</span>
        </Rise>
        <Rise f={f} at={LEAD + 4} style={{ marginTop: 56, display: "flex", justifyContent: "center" }}>
          <div style={{ fontFamily: BN, fontWeight: 800, fontSize: 60, color: INK, background: "#fff", borderRadius: 999, padding: "20px 56px", display: "flex", alignItems: "center", gap: 18, transform: `scale(${pulse})` }}>আজই শুরু করুন<ArrowRight size={54} color={OR} strokeWidth={3} /></div>
        </Rise>
        <Rise f={f} at={c2} style={{ fontFamily: MONO, fontWeight: 700, fontSize: 50, color: "#fff", marginTop: 50 }}>aiuniversitybd.com</Rise>
        <Rise f={f} at={c2 + 10} style={{ fontFamily: BN, fontWeight: 600, fontSize: 38, color: MUT, marginTop: 16 }}>শুরুর পাঠগুলো ফ্রি</Rise>
        <Rise f={f} at={c2 + 26} style={{ fontFamily: BN, fontWeight: 500, fontSize: 26, color: "#8b90a0", marginTop: 110, lineHeight: 1.5 }}>টিকেটিং ল্যাব শেখার সিমুলেটর, আসল GDS নয় · সার্টিফিকেট AI University-র নিজস্ব · চাকরির নিশ্চয়তা নয়</Rise>
      </div>
    </AbsoluteFill>
  );
}
const COMP: Record<string, React.FC<any>> = { p01: P01, p02: P02, p03: P03, p04: P04, p05: P05, p06: P06, p07: P07, p07b: P07b, p08: P08, p09: P09, p10: P10 };
function Local({ s }: any) {
  const f = useCurrentFrame(); const C = COMP[s.id];
  const o = Math.min(ein(f, 0, 7), 1 - ein(f, s.len - 6, s.len));
  return <AbsoluteFill style={{ opacity: s.id === "p10" ? ein(f, 0, 7) : o }}><C f={f} len={s.len} />{s.id !== "p10" && <Cap id={s.id} f={f} />}</AbsoluteFill>;
}
export const Promo: React.FC = () => {
  setBase(PID);
  const g = useCurrentFrame(), total = promoFrames();
  const mv = interpolate(g, [0, 20, total - 50, total - 4], [0, 0.075, 0.075, 0], clamp);
  const last = PSCENES[PSCENES.length - 1];
  return (
    <AbsoluteFill style={{ background: INK }}>
      <Fonts />
      <Bg g={g} />
      {PSCENES.map((s) => (
        <Sequence key={s.id} from={s.from} durationInFrames={s.len} name={s.id}>
          <Local s={s} />
          <Sequence from={LEAD}><Audio src={P(`vo/${s.id}.mp3`)} /></Sequence>
          {s.from > 0 && <Audio src={P("sfx/whoosh.mp3")} volume={0.09} />}
        </Sequence>
      ))}
      <Audio src={P("music.mp3")} loop volume={() => mv} />
      <Img src={P("grain.png")} style={{ position: "absolute", inset: 0, width: W, height: H, opacity: 0.05, mixBlendMode: "overlay", objectFit: "cover" }} />
      <div style={{ position: "absolute", left: X, top: 210, opacity: g > PSCENES[2].from && g < last.from ? 0.9 : 0 }}><Logo w={110} /></div>
    </AbsoluteFill>
  );
};
