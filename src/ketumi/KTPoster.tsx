// KeTumi Instagram posters (1080x1350 stills, English). One brand frame, six layouts:
// quote · chat · meme · missing · thisor · feature. Props come from ketumi/ig.py (aiu-render), text by Gemini.
// Words wrapped in *stars* are highlighted. Fonts: Poppins ExtraBold / Anton (public/fonts).
import React from "react";
import { AbsoluteFill, Img, staticFile } from "remotion";
import { C } from "./KeTumiReel";
import { Char } from "./KTDaily";

if (typeof document !== "undefined") {
  for (const [fam, file, wt] of [["PopX", "Poppins-ExtraBold.ttf", "800"], ["PopS", "Poppins-SemiBold.ttf", "600"], ["Anton", "Anton-Regular.ttf", "400"]]) {
    const ff = new FontFace(fam, `url(${staticFile("fonts/" + file)})`, { weight: wt });
    ff.load().then(() => document.fonts.add(ff)).catch(() => {});
  }
}
// Latin first, Bangla falls back to Baloo Da 2 / Hind Siliguri (loaded by KeTumiReel)
const X = "PopX, Baloo, Poppins, sans-serif", S = "PopS, Hind, Poppins, sans-serif", A = "Anton, Baloo, Impact, sans-serif";

export type KTPosterProps = {
  kind: "quote" | "chat" | "meme" | "missing" | "thisor" | "feature";
  theme?: number;
  title?: string;                       // quote / feature headline / missing name
  sub?: string;                         // small line under the title
  rows?: { k: string; v: string }[];    // meme rows ("Nobody:" / "Me at 2AM:")
  msgs?: { me?: boolean; t: string }[]; // chat bubbles
  a?: string; b?: string;               // this-or-that
  lines?: string[];                     // missing details / feature bullets
  shot?: string;                        // feature screenshot (ketumi/_shots/<shot>.jpg)
  who?: "m" | "f";
  lang?: "en" | "bn";
};
const W = {
  en: { tag: "ANONYMOUS · FREE", cta: ["no name · no app", "just vibes ✨"], stranger: "Stranger", online: "● online", missing: "MISSING", urgent: "URGENT", found: "If found, say hi on ketumi.chat", soul: "My soulmate", or: "OR", vote: "Comment A or B 👇" },
  bn: { tag: "অ্যানোনিমাস · ফ্রি", cta: ["নাম লাগে না · অ্যাপ লাগে না", "শুধু আড্ডা ✨"], stranger: "অচেনা কেউ", online: "● অনলাইন", missing: "নিখোঁজ!", urgent: "জরুরি", found: "খুঁজে পেলে: ketumi.chat", soul: "মনের মানুষ", or: "নাকি", vote: "কমেন্টে বলো A না B 👇" },
};
let w = W.en;

const THEMES = [
  { bg: "#1d1784", bg2: "#3a2fd0", fg: "#fff", hi: C.yel },
  { bg: "#ffd84a", bg2: "#ffe98f", fg: C.ink, hi: "#3a2fd0" },
  { bg: "#0f0b2e", bg2: "#2a1f7a", fg: "#fff", hi: C.mint },
  { bg: "#ff4d5e", bg2: "#ff7a86", fg: "#fff", hi: C.yel },
  { bg: "#fff6dc", bg2: "#ffe9b8", fg: C.ink, hi: "#ff4d5e" },
];

// *word* → highlighted span
const Hi: React.FC<{ t: string; hi: string; mark?: boolean }> = ({ t, hi, mark }) => (
  <>{t.split(/(\*[^*]+\*)/).map((p, i) => p.startsWith("*") ? (
    <span key={i} style={mark ? { background: hi, color: C.ink, padding: "0 14px", borderRadius: 14, boxDecorationBreak: "clone", WebkitBoxDecorationBreak: "clone" } : { color: hi }}>{p.slice(1, -1)}</span>
  ) : <span key={i}>{p}</span>)}</>
);

const Grain: React.FC = () => (
  <AbsoluteFill style={{ opacity: 0.07, mixBlendMode: "overlay", backgroundImage: "url(\"data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='240' height='240'><filter id='n'><feTurbulence type='fractalNoise' baseFrequency='.85' numOctaves='3'/></filter><rect width='240' height='240' filter='url(%23n)'/></svg>\")" }} />
);

const Frame: React.FC<{ th: typeof THEMES[0]; children: React.ReactNode }> = ({ th, children }) => (
  <AbsoluteFill style={{ background: `radial-gradient(1100px 900px at 85% 0%, ${th.bg2} 0%, ${th.bg} 62%)`, color: th.fg, fontFamily: X, fontWeight: 800 }}>
    {/* soft dots */}
    {Array.from({ length: 22 }, (_, i) => (
      <div key={i} style={{ position: "absolute", left: (i * 211) % 1080, top: (i * 337) % 1350, width: 6 + (i % 3) * 4, height: 6 + (i % 3) * 4, borderRadius: 99, background: th.fg, opacity: 0.08 }} />
    ))}
    <Grain />
    {/* top bar */}
    <div style={{ position: "absolute", left: 64, right: 64, top: 52, display: "flex", alignItems: "center", gap: 18 }}>
      <div style={{ width: 64, height: 64, borderRadius: 99, background: C.yel, border: `5px solid ${C.ink}`, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 36, color: C.ink }}>?</div>
      <div style={{ fontFamily: S, fontSize: 32, opacity: 0.9 }}>@ketumichat</div>
      <div style={{ marginLeft: "auto", fontFamily: S, fontSize: 26, opacity: 0.55, letterSpacing: 3 }}>{w.tag}</div>
    </div>
    {children}
    {/* bottom CTA */}
    <div style={{ position: "absolute", left: 64, right: 64, bottom: 56, display: "flex", alignItems: "center" }}>
      <div style={{ background: C.ink, color: "#fff", borderRadius: 999, padding: "14px 40px 18px", fontSize: 44, border: `5px solid ${th.fg === "#fff" ? "#fff" : C.ink}` }}>ketumi.chat</div>
      <div style={{ marginLeft: 24, fontFamily: S, fontSize: 28, opacity: 0.75, lineHeight: 1.25 }}>{w.cta[0]}<br />{w.cta[1]}</div>
    </div>
  </AbsoluteFill>
);

const Quote: React.FC<{ p: KTPosterProps; th: typeof THEMES[0] }> = ({ p, th }) => {
  const t = p.title || "";
  const fs = t.length > 90 ? 76 : t.length > 60 ? 90 : t.length > 36 ? 108 : 128;
  return (
    <>
      <div style={{ position: "absolute", left: 64, top: 170, fontFamily: A, fontSize: 260, lineHeight: 1, color: th.hi, opacity: 0.9 }}>“</div>
      <div style={{ position: "absolute", left: 72, right: 72, top: 380, fontSize: fs, lineHeight: 1.22, letterSpacing: -2 }}><Hi t={t} hi={th.hi} mark={th.fg === "#fff"} /></div>
      {p.sub && <div style={{ position: "absolute", left: 72, right: 300, bottom: 190, fontFamily: S, fontSize: 36, opacity: 0.8 }}>{p.sub}</div>}
      <div style={{ position: "absolute", right: 20, bottom: 150 }}><Char who={p.who || "f"} size={300} t={30} /></div>
    </>
  );
};

const Chat: React.FC<{ p: KTPosterProps; th: typeof THEMES[0] }> = ({ p, th }) => (
  <>
    {p.title && <div style={{ position: "absolute", left: 72, right: 72, top: 150, fontSize: 64, lineHeight: 1.1, letterSpacing: -1 }}><Hi t={p.title} hi={th.hi} /></div>}
    <div style={{ position: "absolute", left: 90, right: 90, top: p.title ? 330 : 200, bottom: 200, background: "#fff", borderRadius: 48, border: `7px solid ${C.ink}`, boxShadow: `18px 18px 0 ${C.ink}`, overflow: "hidden", color: C.ink }}>
      <div style={{ display: "flex", alignItems: "center", gap: 18, padding: "24px 34px", background: "#f1efff", borderBottom: `4px solid ${C.ink}` }}>
        <div style={{ width: 58, height: 58, borderRadius: 99, background: C.ink, color: C.yel, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 34 }}>?</div>
        <div style={{ fontSize: 38 }}>{w.stranger}</div>
        <div style={{ marginLeft: "auto", fontFamily: S, fontSize: 28, color: "#13a37a" }}>{w.online}</div>
      </div>
      <div style={{ padding: "28px 34px", display: "flex", flexDirection: "column", gap: 18 }}>
        {(p.msgs || []).slice(0, 5).map((m, i, a) => (
          <div key={i} style={{ alignSelf: m.me ? "flex-end" : "flex-start", maxWidth: "80%", background: m.me ? "#3a2fd0" : "#eeeaf9", color: m.me ? "#fff" : C.ink, fontFamily: S, fontWeight: 600, fontSize: a.reduce((n, x) => n + x.t.length, 0) > 150 ? 33 : 38, lineHeight: 1.3, padding: "16px 28px", borderRadius: 34, borderBottomRightRadius: m.me ? 8 : 34, borderBottomLeftRadius: m.me ? 34 : 8 }}>{m.t}</div>
        ))}
      </div>
    </div>
  </>
);

const Meme: React.FC<{ p: KTPosterProps; th: typeof THEMES[0] }> = ({ p, th }) => (
  <>
    {p.title && <div style={{ position: "absolute", left: 72, right: 72, top: 150, fontSize: 60, lineHeight: 1.1, letterSpacing: -1 }}><Hi t={p.title} hi={th.hi} /></div>}
    <div style={{ position: "absolute", left: 72, right: 72, top: p.title ? 330 : 190, display: "flex", flexDirection: "column", gap: 30 }}>
      {(p.rows || []).slice(0, 3).map((r, i, a) => (
        <div key={i} style={{ fontSize: a.reduce((n, x) => n + x.k.length + x.v.length, 0) > 110 ? 50 : 62, lineHeight: 1.18, paddingRight: i === a.length - 1 ? 300 : 0 }}>
          <span style={{ color: th.hi }}>{r.k}</span> <br /><span style={{ fontFamily: S, fontSize: "0.86em" }}>{r.v}</span>
        </div>
      ))}
    </div>
    <div style={{ position: "absolute", right: 30, bottom: 150 }}><Char who={p.who || "m"} size={330} t={40} /></div>
  </>
);

const Missing: React.FC<{ p: KTPosterProps; th: typeof THEMES[0] }> = ({ p }) => (
  <div style={{ position: "absolute", left: 100, right: 100, top: 160, bottom: 190, background: "#fbf3df", border: `8px solid ${C.ink}`, boxShadow: `18px 18px 0 ${C.ink}`, transform: "rotate(-1.5deg)", padding: "34px 50px", color: C.ink }}>
    <div style={{ position: "absolute", left: "50%", top: -26, marginLeft: -70, width: 140, height: 46, background: "rgba(255,216,74,.9)", transform: "rotate(-4deg)" }} />
    <div style={{ fontFamily: A, fontSize: 170, color: C.red, textAlign: "center", lineHeight: 1, letterSpacing: 4 }}>{w.missing}</div>
    <div style={{ display: "flex", gap: 34, marginTop: 30 }}>
      <div style={{ width: 290, height: 360, border: `6px solid ${C.ink}`, background: (p.who || "f") === "m" ? "#bfe9ff" : "#ffd6e6", overflow: "hidden", display: "flex", justifyContent: "center", flexShrink: 0 }}>
        <div style={{ marginTop: 14 }}><Char who={p.who || "f"} size={290} t={30} /></div>
      </div>
      <div style={{ fontFamily: S, fontWeight: 600, fontSize: (p.lines || []).join("").length > 110 ? 33 : 38, lineHeight: 1.32, overflow: "hidden", maxHeight: 400 }}>
        <div style={{ fontFamily: X, fontSize: (p.title || "").length > 18 ? 40 : 48, marginBottom: 8, lineHeight: 1.15 }}>{p.title || w.soul}</div>
        {(p.lines || []).slice(0, 4).map((l, i) => <div key={i}>• {l}</div>)}
      </div>
    </div>
    <div style={{ position: "absolute", left: 50, right: 50, bottom: 40, borderTop: `5px dashed ${C.ink}`, paddingTop: 22, textAlign: "center", fontSize: 46 }}>{p.sub || w.found}</div>
    <div style={{ position: "absolute", right: 60, bottom: 170, transform: "rotate(-10deg)", background: "rgba(251,243,223,.85)", border: `8px solid ${C.red}`, color: C.red, fontFamily: A, fontSize: 72, padding: "0 26px", borderRadius: 14, letterSpacing: 3 }}>{w.urgent}</div>
  </div>
);

const ThisOr: React.FC<{ p: KTPosterProps; th: typeof THEMES[0] }> = ({ p, th }) => (
  <>
    <div style={{ position: "absolute", left: 72, right: 72, top: 160, fontSize: 76, lineHeight: 1.05, textAlign: "center", letterSpacing: -1 }}><Hi t={p.title || "This or *that*?"} hi={th.hi} /></div>
    {[p.a, p.b].map((t, i) => (
      <div key={i} style={{ position: "absolute", left: i ? 560 : 80, top: 400, width: 440, height: 560, background: i ? C.mint : C.yel, color: C.ink, border: `7px solid ${C.ink}`, borderRadius: 44, boxShadow: `14px 14px 0 ${C.ink}`, transform: `rotate(${i ? 2.5 : -2.5}deg)`, display: "flex", alignItems: "center", justifyContent: "center", textAlign: "center", padding: 34, fontSize: (t || "").length > 40 ? 48 : 60, lineHeight: 1.15 }}>{t}</div>
    ))}
    <div style={{ position: "absolute", left: 470, top: 610, width: 140, height: 140, borderRadius: 99, background: C.ink, color: "#fff", border: "6px solid #fff", display: "flex", alignItems: "center", justifyContent: "center", fontFamily: A, fontSize: w.or.length > 2 ? 44 : 60 }}>{w.or}</div>
    <div style={{ position: "absolute", left: 0, right: 0, top: 1020, textAlign: "center", fontFamily: S, fontSize: 36, opacity: 0.85 }}>{p.sub || w.vote}</div>
  </>
);

const Feature: React.FC<{ p: KTPosterProps; th: typeof THEMES[0] }> = ({ p, th }) => (
  <>
    <div style={{ position: "absolute", left: 72, width: 520, top: 170, fontSize: 82, lineHeight: 1.05, letterSpacing: -2 }}><Hi t={p.title || ""} hi={th.hi} /></div>
    <div style={{ position: "absolute", left: 72, width: 500, top: 560, display: "flex", flexDirection: "column", gap: 22, fontFamily: S, fontSize: 36, lineHeight: 1.25 }}>
      {(p.lines || []).slice(0, 4).map((l, i) => (
        <div key={i} style={{ display: "flex", gap: 16 }}><span style={{ color: th.hi }}>✦</span><span>{l}</span></div>
      ))}
    </div>
    <div style={{ position: "absolute", right: 60, top: 150, width: 400, height: 866, borderRadius: 64, background: C.ink, padding: 14, transform: "rotate(4deg)", boxShadow: "22px 22px 0 rgba(10,6,40,.45)" }}>
      <div style={{ width: "100%", height: "100%", borderRadius: 52, overflow: "hidden" }}>
        <Img src={staticFile(`ketumi/_shots/${p.shot || "home"}.jpg`)} style={{ width: "100%", height: "100%", objectFit: "cover", objectPosition: "top" }} />
      </div>
    </div>
  </>
);

export const KTPoster: React.FC<KTPosterProps> = (p) => {
  const th = THEMES[(p.theme ?? 0) % THEMES.length];
  w = W[p.lang || "en"] || W.en;
  const Body = { quote: Quote, chat: Chat, meme: Meme, missing: Missing, thisor: ThisOr, feature: Feature }[p.kind] || Quote;
  return <Frame th={th}><Body p={p} th={th} /></Frame>;
};
