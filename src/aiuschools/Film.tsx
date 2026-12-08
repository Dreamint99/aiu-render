// AI University — "ছয়টি স্কুল, এক ক্যাম্পাস" launch film for the new school UI (v6). 42 s, 16:9 + 9:16 from one timeline.
// Data: ai-university/assets/campus-data.js (names, colours, ledes, learning paths). Real screens: public/aiuschools/crop
// (captured logged out from the v6 test build, prices hidden — work/schools/capture.mjs). Audio: Dr Mahmood VO
// (eleven-v4-turbo via OpenRouter), ElevenLabs music_v1 score, SFX reused from the brand TVC. No prices, no numbers we can't prove.
import React from "react";
import { AbsoluteFill, Audio, Img, Sequence, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig, Easing, continueRender, delayRender } from "remotion";
import VOD from "./vodur.json";

export const FPS = 30;
const A = (p: string) => staticFile("aiuschools/" + p);
const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const ease = Easing.bezier(0.16, 1, 0.3, 1);
const inOut = Easing.bezier(0.65, 0, 0.35, 1);
const ent = (f: number, d: number, len = 18) => interpolate(f, [d, d + len], [0, 1], { ...clamp, easing: ease });
const BN = "Anek", EN = "Montserrat";
const INK = "#14151B", OR = "#FF5A1F", PAPER = "#F6F4EF";
const vod = VOD as Record<string, number>;

export const SCHOOLS = [
  { id: "ai", bn: "এআই ও ডিজিটাল স্কিল স্কুল", en: "SCHOOL OF AI & DIGITAL SKILLS", color: "#2F6BD8", lede: "কম্পিউটারের শুরু থেকে এআই দিয়ে কাজ, কোড, ডিজাইন আর অনলাইনে আয়।" },
  { id: "career", bn: "ক্যারিয়ার স্কুল", en: "CAREER SCHOOL", color: "#0E7C86", lede: "চাকরির প্রস্তুতি আর হাতে-কলমে পেশা — ল্যাবে নিজে করে শিখুন।" },
  { id: "lang", bn: "ইংলিশ ও ভাষা স্কুল", en: "SCHOOL OF ENGLISH & LANGUAGES", color: "#C2333D", lede: "বলতে পারা ইংরেজি, IELTS আর বিদেশে কাজের ভাষা।" },
  { id: "academy", bn: "একাডেমি", en: "AIU ACADEMY", color: "#1F5E3B", lede: "এসএসসির পুরো সিলেবাস আর ভর্তি প্রস্তুতি, পাশে এআই শিক্ষক।" },
  { id: "kids", bn: "কিডস স্কুল", en: "AIU KIDS", color: "#E8830C", lede: "৩ থেকে ১২ বছর: খেলতে খেলতে বর্ণ, শব্দ, অঙ্ক আর কোডিং।" },
  { id: "life", bn: "জীবন দক্ষতা স্কুল", en: "SCHOOL OF LIFE SKILLS", color: "#A0522D", lede: "স্বাস্থ্য, কৃষি, আইন, সংসার, বিজ্ঞান আর ৫ মিনিটের পকেট কোর্স।" },
];
const BN_DIG = "০১২৩৪৫৬৭৮৯";
const bn = (n: number) => String(n).replace(/\d/g, (d) => BN_DIG[+d]);

// ---------- timeline (frames) ----------
const T = { hook: 0, campus: 120, schools: 258, per: 66, path: 654, devices: 840, logo: 990, end: 1140, total: 1260 };
const VO: [string, number][] = [
  ["01", 14], ["02", 132],
  ...SCHOOLS.map((_, i) => [String(i + 3).padStart(2, "0"), T.schools + i * T.per + 6] as [string, number]),
  ["09", T.path + 10], ["10", T.devices + 8], ["11", T.logo + 12],
];
const SFX: [string, number, number][] = [
  ["rise", 70, 0.5], ["hit", T.campus, 0.75],
  ...SCHOOLS.map((_, i) => [i % 2 ? "whoosh2" : "whoosh", T.schools + i * T.per - 6, 0.45] as [string, number, number]),
  ["whoosh", T.path - 6, 0.45], ["whoosh2", T.devices - 6, 0.45], ["rise", T.logo - 50, 0.45], ["hit", T.logo, 0.6], ["sparkle", T.logo + 10, 0.5], ["chime", T.end + 50, 0.4],
];
export const totalFrames = () => T.total;

// ---------- fonts ----------
const FONTS: [string, string][] = [["Anek", "fonts/AnekBangla.ttf"], ["Montserrat", "fonts/Montserrat.ttf"]];
const useFonts = () => {
  const [h] = React.useState(() => delayRender("fonts"));
  React.useEffect(() => {
    Promise.all(FONTS.map(([n, u]) => new FontFace(n, `url(${staticFile(u)})`, { weight: "100 900" }).load().then((f) => { document.fonts.add(f); }).catch(() => {}))).then(() => continueRender(h));
  }, [h]);
};
const useV = () => { const { width: W, height: H } = useVideoConfig(); return { v: H > W, W, H }; };

// ---------- pieces ----------
const Grain: React.FC = () => {
  const f = useCurrentFrame();
  return <AbsoluteFill style={{ backgroundImage: `url(${A("grain.png")})`, backgroundPosition: `${(f * 37) % 200}px ${(f * 53) % 200}px`, opacity: 0.07, mixBlendMode: "overlay", pointerEvents: "none" }} />;
};
// word-by-word rise from a mask (Bangla-safe: no letter-spacing, whole words)
const Rise: React.FC<{ text: string; f: number; d: number; size: number; color?: string; weight?: number; step?: number; align?: "left" | "center" }> = ({ text, f, d, size, color = "#fff", weight = 700, step = 4, align = "left" }) => (
  <div style={{ display: "flex", flexWrap: "wrap", justifyContent: align === "center" ? "center" : "flex-start", columnGap: size * 0.26, fontFamily: BN, fontWeight: weight, fontSize: size, lineHeight: 1.22, color }}>
    {text.split(" ").map((w, i) => {
      const p = ent(f, d + i * step, 20);
      return (
        <span key={i} style={{ display: "inline-block", overflow: "hidden", paddingBottom: size * 0.12, marginBottom: -size * 0.12 }}>
          <span style={{ display: "inline-block", transform: `translateY(${(1 - p) * 105}%)`, opacity: Math.min(1, p * 2) }}>{w}</span>
        </span>
      );
    })}
  </div>
);
const Caret: React.FC<{ f: number; h: number; on?: boolean }> = ({ f, h, on = true }) => (
  <span style={{ display: "inline-block", width: h * 0.12, height: h, background: OR, marginLeft: h * 0.12, verticalAlign: "middle", opacity: on ? (Math.floor(f / 15) % 2 ? 0.25 : 1) : 0 }} />
);
const Logo: React.FC<{ f: number; d: number; w: number }> = ({ f, d, w }) => {
  const p = ent(f, d, 26);
  const sweep = interpolate(f, [d + 12, d + 44], [-30, 130], clamp);
  return (
    <div style={{ position: "relative", width: w, height: (w * 332) / 640, opacity: p, transform: `scale(${0.86 + 0.14 * p})`, filter: `blur(${(1 - p) * 10}px)` }}>
      <Img src={A("logo-dark.png")} style={{ width: "100%", height: "100%" }} />
      <div style={{ position: "absolute", inset: 0, background: `linear-gradient(105deg, transparent ${sweep - 12}%, rgba(255,255,255,.8) ${sweep}%, transparent ${sweep + 12}%)`, mixBlendMode: "overlay", WebkitMaskImage: `url(${A("logo-dark.png")})`, WebkitMaskSize: "100% 100%" }} />
    </div>
  );
};
const Browser: React.FC<{ src: string; url: string; w: number; h: number; pan: number; imgW?: number }> = ({ src, url, w, h, pan }) => (
  <div style={{ width: w, height: h, borderRadius: 18, overflow: "hidden", background: "#fff", boxShadow: "0 40px 90px rgba(0,0,0,.35), 0 0 0 1px rgba(0,0,0,.08)" }}>
    <div style={{ height: 44, background: "#EEECE7", display: "flex", alignItems: "center", gap: 9, padding: "0 18px" }}>
      {["#FF5F57", "#FEBC2E", "#28C840"].map((c) => <span key={c} style={{ width: 13, height: 13, borderRadius: 7, background: c }} />)}
      <div style={{ marginLeft: 18, flex: 1, height: 26, borderRadius: 13, background: "#fff", fontFamily: EN, fontSize: 14, color: "#555", display: "flex", alignItems: "center", paddingLeft: 14 }}>{url}</div>
    </div>
    <div style={{ height: h - 44, overflow: "hidden" }}>
      <Img src={src} style={{ width: "100%", display: "block", transform: `translateY(${-pan}px)` }} />
    </div>
  </div>
);
const Phone: React.FC<{ src: string; w: number; pan: number }> = ({ src, w, pan }) => {
  const h = w * 2.08;
  return (
    <div style={{ width: w, height: h, borderRadius: w * 0.14, background: "#0B0C10", padding: w * 0.035, boxShadow: "0 40px 90px rgba(0,0,0,.45), inset 0 0 0 2px #2A2C33" }}>
      <div style={{ width: "100%", height: "100%", borderRadius: w * 0.11, overflow: "hidden", background: "#fff", position: "relative" }}>
        <Img src={src} style={{ width: "100%", display: "block", transform: `translateY(${-pan}px)` }} />
        <div style={{ position: "absolute", top: w * 0.03, left: "50%", width: w * 0.28, height: w * 0.075, marginLeft: -w * 0.14, borderRadius: w, background: "#0B0C10" }} />
      </div>
    </div>
  );
};

// ---------- A. hook ----------
const Hook: React.FC = () => {
  const f = useCurrentFrame();
  const { v } = useV();
  const glow = interpolate(f, [0, 120], [0.15, 0.4], clamp);
  return (
    <AbsoluteFill style={{ background: INK, justifyContent: "center", padding: v ? "0 90px" : "0 220px" }}>
      <AbsoluteFill style={{ background: `radial-gradient(circle at ${30 + f * 0.2}% 40%, rgba(255,90,31,${glow * 0.35}), transparent 55%)` }} />
      <AbsoluteFill style={{ backgroundImage: "linear-gradient(rgba(255,255,255,.035) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,.035) 1px, transparent 1px)", backgroundSize: "80px 80px", transform: `translateY(${-f * 0.4}px)` }} />
      <div style={{ position: "relative" }}>
        <Rise text="শেখার জন্য এখন আর" f={f} d={12} size={v ? 92 : 104} color="rgba(255,255,255,.62)" weight={500} />
        <div style={{ display: "flex", alignItems: "flex-end", flexWrap: "wrap" }}>
          <Rise text="বড় শহরে যেতে হবে না" f={f} d={34} size={v ? 118 : 132} />
          <span style={{ marginBottom: v ? 26 : 30 }}><Caret f={f} h={v ? 104 : 116} on={f > 50} /></span>
        </div>
      </div>
    </AbsoluteFill>
  );
};

// ---------- B. campus: six columns rise into one building ----------
const Campus: React.FC = () => {
  const f = useCurrentFrame();
  const { v, W, H } = useV();
  const L = T.schools - T.campus;
  const colW = v ? 120 : 132, gap = v ? 22 : 34, colH = v ? 620 : 470;
  const bw = 6 * colW + 5 * gap;
  const push = interpolate(f, [L - 22, L], [1, 3.2], { ...clamp, easing: Easing.in(Easing.cubic) });
  const fade = interpolate(f, [L - 10, L], [1, 0], clamp);
  const roof = ent(f, 34, 26);
  const baseY = v ? H * 0.58 : H * 0.66;
  return (
    <AbsoluteFill style={{ background: INK, opacity: fade }}>
      <AbsoluteFill style={{ background: `radial-gradient(ellipse at 50% ${v ? 45 : 60}%, rgba(255,255,255,.09), transparent 60%)` }} />
      <AbsoluteFill style={{ transform: `scale(${push})`, transformOrigin: `${W / 2 - bw / 2 + colW / 2}px ${baseY - colH / 2}px` }}>
        {/* pediment */}
        <svg width={W} height={H} style={{ position: "absolute", inset: 0 }}>
          <path d={`M ${W / 2 - bw / 2 - 40} ${baseY - colH - 24} L ${W / 2} ${baseY - colH - (v ? 210 : 170)} L ${W / 2 + bw / 2 + 40} ${baseY - colH - 24} Z`} fill="none" stroke="rgba(255,255,255,.85)" strokeWidth={4} strokeDasharray={2400} strokeDashoffset={(1 - roof) * 2400} />
          <rect x={W / 2 - bw / 2 - 40} y={baseY - colH - 24} width={(bw + 80) * roof} height={10} fill="rgba(255,255,255,.85)" />
          <rect x={W / 2 - bw / 2 - 70} y={baseY + 6} width={(bw + 140) * ent(f, 4, 30)} height={12} fill="rgba(255,255,255,.7)" />
          <rect x={W / 2 - bw / 2 - 110} y={baseY + 28} width={(bw + 220) * ent(f, 8, 30)} height={12} fill="rgba(255,255,255,.45)" />
        </svg>
        <div style={{ position: "absolute", left: W / 2 - (v ? 105 : 95), top: baseY - colH - (v ? 175 : 140), width: v ? 210 : 190 }}><Logo f={f} d={44} w={v ? 210 : 190} /></div>
        {SCHOOLS.map((s, i) => {
          const p = spring({ frame: f - 6 - i * 4, fps: FPS, config: { damping: 16, stiffness: 90 } });
          return (
            <div key={s.id} style={{ position: "absolute", left: W / 2 - bw / 2 + i * (colW + gap), top: baseY - colH * p, width: colW, height: colH * p, borderRadius: "8px 8px 0 0", overflow: "hidden", background: `linear-gradient(180deg, ${s.color}, ${s.color}CC 70%, ${s.color}88)`, boxShadow: `0 0 50px ${s.color}55` }}>
              <div style={{ position: "absolute", inset: 0, backgroundImage: "repeating-linear-gradient(90deg, rgba(255,255,255,.14) 0 6px, transparent 6px 26px)" }} />
            </div>
          );
        })}
      </AbsoluteFill>
      <div style={{ position: "absolute", left: 0, right: 0, top: v ? H * 0.66 : H * 0.79, display: "flex", justifyContent: "center", fontFamily: BN, fontWeight: 700, fontSize: v ? 76 : 70, color: "#fff", opacity: ent(f, 14, 18) * fade }}>
        <Rise text="ছয়টি স্কুল, এক ক্যাম্পাস" f={f} d={14} size={v ? 76 : 70} align="center" />
      </div>
    </AbsoluteFill>
  );
};

// ---------- C. one school ----------
const School: React.FC<{ i: number }> = ({ i }) => {
  const f = useCurrentFrame();
  const { v, W, H } = useV();
  const s = SCHOOLS[i];
  const L = T.per;
  const wipe = interpolate(f, [0, 12], [0, 1], { ...clamp, easing: inOut });
  const kb = 1.12 - 0.08 * (f / L);
  const panelW = v ? W : W * 0.47;
  const panelH = v ? H * 0.5 : H;
  const bw = v ? 540 : 640, bh = v ? 320 : 470;
  const pan = interpolate(f, [8, L], [0, v ? 160 : 190], clamp);
  return (
    <AbsoluteFill style={{ background: INK, clipPath: `inset(0 ${(1 - wipe) * 100}% 0 0)` }}>
      {/* photo */}
      <div style={{ position: "absolute", left: v ? 0 : W * 0.4, top: 0, width: v ? W : W * 0.6, height: v ? H * 0.5 : H, overflow: "hidden" }}>
        <Img src={A(`img/${s.id}.jpg`)} style={{ width: "100%", height: "100%", objectFit: "cover", transform: `scale(${kb}) translateX(${(f / L) * -20}px)` }} />
        <AbsoluteFill style={{ background: v ? `linear-gradient(0deg, ${s.color} 0%, transparent 35%)` : `linear-gradient(90deg, ${s.color} 0%, ${s.color}00 30%)` }} />
      </div>
      {/* colour panel */}
      <div style={{ position: "absolute", left: 0, top: v ? H * 0.5 : 0, width: panelW, height: panelH, background: s.color, padding: v ? "60px 80px" : "0 70px 0 110px", display: "flex", flexDirection: "column", justifyContent: v ? "flex-start" : "center" }}>
        <div style={{ fontFamily: EN, fontWeight: 700, fontSize: v ? 26 : 22, letterSpacing: 4, color: "rgba(255,255,255,.75)", opacity: ent(f, 6, 14) }}>{s.en}</div>
        <div style={{ height: v ? 20 : 18 }} />
        <Rise text={s.bn} f={f} d={8} size={v ? 86 : (s.bn.length > 14 ? 84 : 104)} step={3} />
        <div style={{ height: v ? 26 : 26 }} />
        <div style={{ fontFamily: BN, fontWeight: 500, fontSize: v ? 40 : 34, lineHeight: 1.4, color: "rgba(255,255,255,.9)", opacity: ent(f, 20, 16), transform: `translateY(${(1 - ent(f, 20, 16)) * 18}px)`, maxWidth: v ? 900 : 720 }}>{s.lede}</div>
      </div>
      {/* real page */}
      <div style={{ position: "absolute", left: v ? W - bw - 50 : W - bw - 70, top: v ? H - bh - 80 : H - bh - 60, opacity: ent(f, 16, 16), transform: `translateY(${(1 - ent(f, 16, 20)) * 60}px) rotate(${v ? -2 : -1.5}deg)` }}>
        <Browser src={A(`crop/d-${s.id}.jpg`)} url={`aiuniversitybd.com/school/${s.id}`} w={bw} h={bh} pan={pan} />
      </div>
      {/* 6 ticks */}
      <div style={{ position: "absolute", left: v ? 80 : 110, bottom: v ? 70 : 70, display: "flex", gap: 10 }}>
        {SCHOOLS.map((x, j) => <span key={x.id} style={{ width: j === i ? 64 : 22, height: 8, borderRadius: 4, background: j === i ? "#fff" : "rgba(255,255,255,.35)" }} />)}
        <span style={{ marginLeft: 14, fontFamily: BN, fontWeight: 600, fontSize: v ? 30 : 26, color: "rgba(255,255,255,.85)", marginTop: -12 }}>{bn(i + 1)}/{bn(6)}</span>
      </div>
    </AbsoluteFill>
  );
};

// ---------- D. learning path on the real career page ----------
const PATH: [string, string][] = [["শুরু", "হাতে-কলমে দক্ষতা"], ["মাঝারি", "টেকনিশিয়ান"], ["অ্যাডভান্সড", "চাকরি ও পেশা"]];
const Path: React.FC = () => {
  const f = useCurrentFrame();
  const { v, W, H } = useV();
  const L = T.devices - T.path;
  const col = "#0E7C86";
  const bw = v ? 960 : 1060, bh = v ? 760 : 820;
  const pan = interpolate(f, [10, L], [0, v ? 900 : 1050], { ...clamp, easing: inOut });
  const aiAt = 112;
  return (
    <AbsoluteFill style={{ background: PAPER }}>
      <div style={{ position: "absolute", left: v ? (W - bw) / 2 : 90, top: v ? 820 : (H - bh) / 2 + 20, transform: `translateY(${(1 - ent(f, 0, 22)) * 80}px)` }}>
        <Browser src={A("crop/d-career.jpg")} url="aiuniversitybd.com/school/career" w={bw} h={bh} pan={pan} />
      </div>
      <div style={{ position: "absolute", left: v ? 70 : 1190, top: v ? 110 : 150, width: v ? W - 140 : 680 }}>
        <Rise text="ধাপে ধাপে শেখার পথ" f={f} d={6} size={v ? 80 : 64} color={INK} />
        <div style={{ marginTop: v ? 30 : 40, display: "flex", flexDirection: "column", gap: v ? 16 : 22 }}>
          {PATH.map(([a, b], k) => {
            const p = ent(f, 30 + k * 16, 18);
            return (
              <div key={a} style={{ display: "flex", alignItems: "center", gap: 18, opacity: p, transform: `translateX(${(1 - p) * 40}px)` }}>
                <span style={{ flex: "none", width: v ? 54 : 58, height: v ? 54 : 58, borderRadius: 30, background: col, color: "#fff", fontFamily: BN, fontWeight: 700, fontSize: v ? 28 : 30, display: "flex", alignItems: "center", justifyContent: "center" }}>{bn(k + 1)}</span>
                <span style={{ fontFamily: BN, lineHeight: 1.25 }}>
                  <span style={{ display: "block", fontSize: v ? 24 : 26, fontWeight: 600, color: col }}>{a}</span>
                  <span style={{ display: "block", fontSize: v ? 30 : 36, fontWeight: 700, color: INK }}>{b}</span>
                </span>
              </div>
            );
          })}
        </div>
        <div style={{ marginTop: v ? 40 : 48, display: "inline-flex", alignItems: "center", gap: 16, padding: v ? "20px 30px" : "22px 32px", borderRadius: 60, background: INK, color: "#fff", fontFamily: BN, fontWeight: 600, fontSize: v ? 34 : 34, opacity: ent(f, aiAt, 14), transform: `scale(${0.8 + 0.2 * spring({ frame: f - aiAt, fps: FPS, config: { damping: 12 } })})` }}>
          <span style={{ width: 22, height: 22, borderRadius: 11, background: OR, boxShadow: `0 0 0 ${6 + 4 * Math.sin(f / 5)}px rgba(255,90,31,.25)` }} />
          প্রতিটি কোর্সে এআই সহায়ক
        </div>
      </div>
    </AbsoluteFill>
  );
};

// ---------- E. phone + computer ----------
const Devices: React.FC = () => {
  const f = useCurrentFrame();
  const { v, W, H } = useV();
  const L = T.logo - T.devices;
  const lw = v ? 900 : 1100, lh = lw * 0.6;
  const pw = v ? 380 : 330;
  const panL = interpolate(f, [6, L], [0, 1500], { ...clamp, easing: inOut });
  const panP = interpolate(f, [6, L], [0, 1900], { ...clamp, easing: inOut });
  const pIn = ent(f, 14, 22);
  return (
    <AbsoluteFill style={{ background: INK }}>
      <AbsoluteFill style={{ background: "radial-gradient(ellipse at 50% 60%, rgba(255,255,255,.1), transparent 60%)" }} />
      <div style={{ position: "absolute", left: 0, right: 0, top: v ? 150 : 70, display: "flex", justifyContent: "center" }}>
        <Rise text="ফোনে হোক বা কম্পিউটারে" f={f} d={8} size={v ? 78 : 70} align="center" />
      </div>
      {/* laptop */}
      <div style={{ position: "absolute", left: v ? (W - lw) / 2 : 260, top: v ? 480 : 200, opacity: ent(f, 0, 18), transform: `translateY(${(1 - ent(f, 0, 24)) * 60}px)` }}>
        <div style={{ width: lw, height: lh, borderRadius: "22px 22px 0 0", background: "#0B0C10", padding: 18, boxShadow: "0 50px 100px rgba(0,0,0,.5), inset 0 0 0 2px #2A2C33" }}>
          <div style={{ width: "100%", height: "100%", overflow: "hidden", borderRadius: 6, background: "#fff" }}>
            <Img src={A("crop/d-home.jpg")} style={{ width: "100%", display: "block", transform: `translateY(${-panL * (lw / 1920)}px)` }} />
          </div>
        </div>
        <div style={{ width: lw * 1.12, height: 26, marginLeft: -lw * 0.06, borderRadius: "0 0 26px 26px", background: "linear-gradient(#C9CCD3, #8D9099)" }} />
      </div>
      {/* phone */}
      <div style={{ position: "absolute", left: v ? W - pw - 60 : 1350, top: v ? 820 : 230, opacity: pIn, transform: `translateY(${(1 - pIn) * 120}px) rotate(${v ? 4 : 3}deg)` }}>
        <Phone src={A("crop/m-home.jpg")} w={pw} pan={panP * (pw / 1030)} />
      </div>
      <div style={{ position: "absolute", left: 0, right: 0, bottom: v ? 100 : 46, display: "flex", justifyContent: "center", opacity: ent(f, 60, 18) }}>
        <div style={{ fontFamily: BN, fontWeight: 600, fontSize: v ? 54 : 46, color: "#fff" }}>ক্লাস তোমার <span style={{ color: OR }}>হাতের মুঠোয়</span></div>
      </div>
    </AbsoluteFill>
  );
};

// ---------- F. logo + slogan ----------
const Finale: React.FC = () => {
  const f = useCurrentFrame();
  const { v, W, H } = useV();
  const conv = interpolate(f, [0, 26], [0, 1], { ...clamp, easing: inOut });
  return (
    <AbsoluteFill style={{ background: INK, justifyContent: "center", alignItems: "center" }}>
      {SCHOOLS.map((s, i) => {
        const x0 = (i - 2.5) * (v ? 160 : 260);
        const x = x0 * (1 - conv);
        const h = (v ? 900 : 700) * (1 - conv) + 6;
        return <div key={s.id} style={{ position: "absolute", left: W / 2 + x - 40, top: H / 2 - h / 2, width: 80 * (1 - conv) + 4, height: h, background: s.color, opacity: 1 - interpolate(f, [22, 30], [0, 1], clamp), borderRadius: 6 }} />;
      })}
      <div style={{ position: "absolute", left: W / 2 - 3, top: H / 2 - 60, width: 6, height: 120, background: OR, opacity: interpolate(f, [20, 26, 34], [0, 1, 0], clamp) }} />
      <AbsoluteFill style={{ background: `radial-gradient(circle at 50% 45%, rgba(255,90,31,${0.22 * ent(f, 22, 30)}), transparent 55%)` }} />
      <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: v ? 70 : 50 }}>
        <Logo f={f} d={24} w={v ? 560 : 520} />
        <Rise text="শিখবে তুমি, দেখবে দেশ" f={f} d={60} size={v ? 96 : 92} align="center" step={6} />
      </div>
    </AbsoluteFill>
  );
};

// ---------- G. end card ----------
const End: React.FC = () => {
  const f = useCurrentFrame();
  const { v } = useV();
  const p2 = ent(f, 4, 18), p3 = ent(f, 18, 20);
  return (
    <AbsoluteFill style={{ background: INK, justifyContent: "center", alignItems: "center", flexDirection: "column" }}>
      <Img src={A("logo-dark.png")} style={{ width: v ? 400 : 360 }} />
      <div style={{ fontFamily: EN, fontWeight: 600, fontSize: v ? 54 : 50, color: "#fff", marginTop: 20, opacity: p2, transform: `translateY(${(1 - p2) * 20}px)` }}>aiuniversitybd.com</div>
      <div style={{ fontFamily: BN, fontWeight: 700, fontSize: v ? 46 : 40, color: "#fff", marginTop: v ? 44 : 34, opacity: p3 }}>Google Play ও App Store থেকে অ্যাপ নামান</div>
      {/* official store badges, unchanged artwork, same height */}
      <div style={{ display: "flex", alignItems: "center", gap: v ? 26 : 30, marginTop: v ? 30 : 24, opacity: ent(f, 30, 14) }}>
        <Img src={A("badges/google-play.png")} style={{ height: v ? 92 : 80, width: "auto" }} />
        <Img src={A("badges/app-store.svg")} style={{ height: v ? 92 : 80, width: "auto" }} />
      </div>
      <div style={{ display: "flex", gap: 10, marginTop: v ? 60 : 46, opacity: p3 }}>
        {SCHOOLS.map((s) => <span key={s.id} style={{ width: 46, height: 8, borderRadius: 4, background: s.color }} />)}
      </div>
    </AbsoluteFill>
  );
};

// ---------- film ----------
export const Film: React.FC = () => {
  useFonts();
  const vo = VO.map(([k, at]) => ({ k, at, len: Math.round((vod[k] ?? 2) * FPS) }));
  const vol = (fr: number) => {
    const under = vo.some((x) => fr >= x.at - 6 && fr <= x.at + x.len + 4);
    const fadeOut = interpolate(fr, [T.total - 40, T.total], [1, 0], clamp);
    return (under ? 0.3 : 0.6) * fadeOut;
  };
  return (
    <AbsoluteFill style={{ background: INK }}>
      <Sequence from={T.hook} durationInFrames={T.campus}><Hook /></Sequence>
      <Sequence from={T.campus} durationInFrames={T.schools - T.campus}><Campus /></Sequence>
      {SCHOOLS.map((s, i) => <Sequence key={s.id} from={T.schools + i * T.per} durationInFrames={i === 5 ? T.per : T.per + 12}><School i={i} /></Sequence>)}
      <Sequence from={T.path} durationInFrames={T.devices - T.path}><Path /></Sequence>
      <Sequence from={T.devices} durationInFrames={T.logo - T.devices}><Devices /></Sequence>
      <Sequence from={T.logo} durationInFrames={T.end - T.logo}><Finale /></Sequence>
      <Sequence from={T.end} durationInFrames={T.total - T.end}><End /></Sequence>
      <Grain />
      <Audio src={A("music/launch.mp3")} volume={vol} />
      {vo.map((x) => <Sequence key={x.k} from={x.at} durationInFrames={x.len + 10}><Audio src={A(`vo/${x.k}.mp3`)} volume={1} /></Sequence>)}
      {SFX.map(([n, at, g], i) => <Sequence key={i} from={Math.max(0, at)} durationInFrames={90}><Audio src={A(`sfx/${n}.mp3`)} volume={g} /></Sequence>)}
    </AbsoluteFill>
  );
};
