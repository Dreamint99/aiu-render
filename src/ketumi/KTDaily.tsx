// KeTumi daily reels (1080x1920) — data-driven: two cartoon characters (ছেলে m / মেয়ে f) talk with real voices,
// one scene per voice line. Scene types: hook · chat · feature · notice · cta. Props come from ketumi/daily.py
// (aiu-render) — script by Gemini, voice by Fish Audio, per-frame mouth amplitude `amp`.
import React from "react";
import { AbsoluteFill, Audio, Img, OffthreadVideo, Sequence, interpolate, staticFile, useCurrentFrame, CalculateMetadataFunction } from "remotion";
import { C, HEAD, BODY, T, useSp, Sticker, Phone, clamp } from "./KeTumiReel";

export type KTScene = {
  type: "hook" | "chat" | "feature" | "notice" | "cta";
  spk: "m" | "f";
  say: string;          // spoken line (caption)
  show?: string;        // big on-screen text / chat bubble / feature label
  audio?: string;       // staticFile path of the voice
  dur: number;          // frames
  amp?: number[];       // per-frame mouth amplitude 0..1
  shot?: string;        // feature screenshot name (public/ketumi/_shots/<shot>.jpg)
  notice?: { name: string; lines: string[] };
};
export type KTProps = { id: string; music: string; musicStart?: number; theme: number; scenes: KTScene[]; lang?: "bn" | "en"; real?: { m: string[]; f: string[] } };
// UI strings per language (lang "en" = Instagram cut)
const STR = {
  bn: { stranger: "অচেনা কেউ", s1: "অচেনা ১", s2: "অচেনা ২", online: "● অনলাইন", missing: "নিখোঁজ!", name: "নাম", found: "খুঁজে পেলে: ketumi.chat", urgent: "জরুরি", who: "কে তুমি?", free: "ফ্রি · নাম লাগে না · অ্যাপ লাগে না", brand: "কে তুমি? · ketumi.chat", soul: "মনের মানুষ", typing: "লিখছে…", msg: "মেসেজ লেখো…", bait: "কমেন্টে লেখো STRANGER 👇", now: "এইমাত্র" },
  en: { stranger: "Stranger", s1: "Stranger 1", s2: "Stranger 2", online: "● online", missing: "MISSING!", name: "Name", found: "If found: ketumi.chat", urgent: "URGENT", who: "Who are you?", free: "Free · No name · No app", brand: "ketumi.chat", soul: "My soulmate", typing: "typing…", msg: "Message…", bait: "Comment STRANGER 👇", now: "now" },
};
let L = STR.bn;

const THEMES = [
  ["#3a2fd0", "#1d1784", "#5a4ff0"], // violet night
  ["#d02f7a", "#5c1450", "#ff6fae"], // pink crush
  ["#0f6e74", "#082f45", "#2fd3c0"], // teal late-night
  ["#e0632a", "#4a1636", "#ffb14a"], // sunset
];

export const ktMeta: CalculateMetadataFunction<KTProps> = ({ props }) => ({
  durationInFrames: Math.max(60, props.scenes.reduce((a, s) => a + s.dur, 0)),
});

const starts = (sc: KTScene[]) => sc.reduce<number[]>((a, s, i) => (a.push(i ? a[i - 1] + sc[i - 1].dur : 0), a), []);

// ---------------- background ----------------
const Bg: React.FC<{ theme: number }> = ({ theme }) => {
  const f = useCurrentFrame();
  const [a, b, glow] = THEMES[theme % THEMES.length];
  return (
    <AbsoluteFill style={{ background: `radial-gradient(1000px 900px at ${40 + Math.sin(f / 70) * 8}% 28%, ${glow} 0%, transparent 62%), linear-gradient(180deg, ${a}, ${b})` }}>
      {Array.from({ length: 34 }, (_, i) => {
        const x = (i * 211) % 1080, y = (i * 433) % 1300, tw = 0.3 + 0.7 * Math.abs(Math.sin(f / (16 + (i % 6) * 3) + i));
        return <div key={i} style={{ position: "absolute", left: x, top: y + 60, width: 6 + (i % 3) * 3, height: 6 + (i % 3) * 3, borderRadius: 9, background: i % 5 ? "#fff" : C.yel, opacity: tw * 0.7 }} />;
      })}
      {Array.from({ length: 7 }, (_, i) => {
        const y = 1900 - ((f * (1.4 + (i % 3) * 0.5) + i * 300) % 2100), x = 80 + ((i * 157) % 920) + Math.sin((f + i * 40) / 25) * 30;
        return <div key={"h" + i} style={{ position: "absolute", left: x, top: y, fontSize: 40 + (i % 3) * 18, opacity: 0.22, color: "#fff" }}>♥</div>;
      })}
      {/* floor glow behind characters */}
      <div style={{ position: "absolute", left: -100, right: -100, top: 1420, height: 700, borderRadius: "50% 50% 0 0", background: "rgba(10,6,40,.35)" }} />
    </AbsoluteFill>
  );
};

// ---------------- characters ----------------
const SKIN = "#c98a5e", SKIN_D = "#a86d45";
const Face: React.FC<{ talk: number; blink: number; girl: boolean }> = ({ talk, blink, girl }) => {
  const open = Math.min(1, talk);
  return (
    <>
      {/* eyes */}
      {[160, 240].map((x) => (
        <g key={x}>
          <ellipse cx={x} cy={238} rx={15} ry={19 * blink} fill={C.ink} />
          {blink > 0.5 && <circle cx={x + 5} cy={231} r={5} fill="#fff" />}
          {girl && blink > 0.5 && <path d={`M${x - 18} ${226} l-10 -8 M${x - 10} ${220} l-6 -10`} stroke={C.ink} strokeWidth={5} strokeLinecap="round" />}
        </g>
      ))}
      {/* brows */}
      <path d={`M140 ${200 - open * 6} Q160 ${190 - open * 8} 180 ${198 - open * 6}`} stroke={C.ink} strokeWidth={girl ? 6 : 9} fill="none" strokeLinecap="round" />
      <path d={`M220 ${198 - open * 6} Q240 ${190 - open * 8} 260 ${200 - open * 6}`} stroke={C.ink} strokeWidth={girl ? 6 : 9} fill="none" strokeLinecap="round" />
      {/* nose */}
      <path d="M200 255 Q192 275 204 280" stroke={SKIN_D} strokeWidth={6} fill="none" strokeLinecap="round" />
      {/* blush */}
      <ellipse cx={135} cy={285} rx={20} ry={11} fill="#ff7a93" opacity={0.55} />
      <ellipse cx={265} cy={285} rx={20} ry={11} fill="#ff7a93" opacity={0.55} />
      {/* mouth */}
      {open > 0.08 ? (
        <g>
          <ellipse cx={200} cy={310} rx={20 + open * 8} ry={5 + open * 20} fill="#5a1024" stroke={C.ink} strokeWidth={5} />
          <ellipse cx={200} cy={318 + open * 8} rx={11 + open * 4} ry={4 + open * 6} fill="#ff6b81" />
        </g>
      ) : (
        <path d="M176 304 Q200 324 224 304" stroke={girl ? "#b3264a" : C.ink} strokeWidth={girl ? 8 : 7} fill="none" strokeLinecap="round" />
      )}
    </>
  );
};

export const Char: React.FC<{ who: "m" | "f"; talk?: number; size?: number; t?: number; wave?: boolean }> = ({ who, talk = 0, size = 460, t = 0, wave }) => {
  const f = useCurrentFrame() + t;
  const blink = f % 84 < 4 ? 0.12 : 1;
  const girl = who === "f";
  const tilt = Math.sin(f / 22) * 2 + talk * Math.sin(f / 3) * 2.5 + (wave ? Math.sin(f / 5) * 5 : 0);
  return (
    <svg width={size} height={size * 1.3} viewBox="0 0 400 520" style={{ overflow: "visible" }}>
      <g transform={`translate(0 ${wave ? -Math.abs(Math.sin(f / 6)) * 26 : 0}) rotate(${tilt} 200 400)`}>
        {girl && <path d="M78 230 Q60 70 200 72 Q340 70 322 230 L350 480 Q200 510 50 480 Z" fill="#2a1640" stroke={C.ink} strokeWidth={8} />}
        {/* body */}
        <path d="M30 530 Q34 400 200 386 Q366 400 370 530 Z" fill={girl ? C.yel : C.mint} stroke={C.ink} strokeWidth={8} />
        {!girl && <path d="M150 392 Q200 440 250 392" stroke={C.ink} strokeWidth={7} fill="none" />}
        {girl && <path d="M160 392 Q200 425 240 392" stroke={C.ink} strokeWidth={6} fill="#fff6dc" />}
        <rect x={172} y={320} width={56} height={78} fill={SKIN_D} />
        {/* ears */}
        <circle cx={88} cy={248} r={22} fill={SKIN} stroke={C.ink} strokeWidth={6} />
        <circle cx={312} cy={248} r={22} fill={SKIN} stroke={C.ink} strokeWidth={6} />
        {girl && <><circle cx={84} cy={282} r={11} fill={C.mint} stroke={C.ink} strokeWidth={4} /><circle cx={316} cy={282} r={11} fill={C.mint} stroke={C.ink} strokeWidth={4} /></>}
        {/* head */}
        <ellipse cx={200} cy={235} rx={114} ry={128} fill={SKIN} stroke={C.ink} strokeWidth={8} />
        {girl ? (
          <path d="M86 215 Q92 92 200 96 Q308 92 314 215 Q296 150 238 140 Q210 175 150 160 Q112 170 86 215 Z" fill="#2a1640" stroke={C.ink} strokeWidth={7} />
        ) : (
          <path d="M86 225 Q70 95 196 88 Q300 80 318 170 Q324 210 314 228 Q300 160 252 156 Q240 128 196 140 Q150 120 132 168 Q110 172 86 225 Z" fill="#1b1230" stroke={C.ink} strokeWidth={7} />
        )}
        {girl && <path d="M300 120 q30 -20 40 10 q-20 25 -40 -10z" fill={C.red} stroke={C.ink} strokeWidth={5} />}
        <Face talk={talk} blink={blink} girl={girl} />
      </g>
</svg>
  );
};

// ---------------- captions (word-by-word highlight) ----------------
const Caption: React.FC<{ text: string; dur: number }> = ({ text, dur }) => {
  const f = useCurrentFrame();
  const words = text.split(/\s+/).filter(Boolean);
  const per = Math.max(4, (dur - 12) / Math.max(1, words.length));
  const pop = useSp(0, 14, 200);
  return (
    <div style={{ position: "absolute", left: 50, right: 50, top: 1150, textAlign: "center", transform: `scale(${0.85 + pop * 0.15})` }}>
      <span style={{ display: "inline", fontFamily: HEAD, fontWeight: 800, fontSize: 62, lineHeight: 1.35, WebkitBoxDecorationBreak: "clone", boxDecorationBreak: "clone", background: "rgba(16,10,50,.78)", padding: "6px 22px", borderRadius: 22 }}>
        {words.map((w, i) => (
          <span key={i} style={{ color: f >= i * per ? (f < (i + 1) * per + 6 ? C.yel : "#fff") : "rgba(255,255,255,.45)" }}>{w} </span>
        ))}
      </span>
    </div>
  );
};

// ---------------- scenes ----------------
const BigText: React.FC<{ text: string; y?: number }> = ({ text, y = -330 }) => {
  const f = useCurrentFrame();
  const lines = text.split(/\n|(?<=[,!?।])\s+/).filter(Boolean).slice(0, 3);
  return (
    <AbsoluteFill style={{ alignItems: "center", justifyContent: "center", top: y }}>
      {lines.map((l, i) => {
        const s = useSp(2 + i * 8, 10, 170);
        const fs = l.length > 16 ? 104 : l.length > 10 ? 128 : 158;
        return (
          <div key={i} style={{ transform: `scale(${s}) rotate(${(i % 2 ? 2.5 : -3) + Math.sin((f + i * 9) / 14)}deg)`, margin: "10px 0" }}>
            <Sticker bg={i % 2 ? C.mint : C.yel} r={46} sh={14} style={{ padding: "14px 50px 22px", fontFamily: HEAD, fontSize: fs, fontWeight: 800, lineHeight: 1.08, textAlign: "center", maxWidth: 960 }}>{l}</Sticker>
          </div>
        );
      })}
    </AbsoluteFill>
  );
};

// v2 (owner 20 Dec: "reels must look better"): real dark-mode chat app, sized to its messages (no empty box),
// typing dots before every new bubble, bubbles pop with overshoot, heart reaction on her messages.
const ChatPanel: React.FC<{ hist: { spk: "m" | "f"; text: string; at: number }[] }> = ({ hist }) => {
  const f = useCurrentFrame();
  const show = hist.slice(-4);
  const last = show[show.length - 1];
  const typing = last && f < last.at;
  return (
    <div style={{ position: "absolute", left: 56, right: 56, top: 250, borderRadius: 54, background: "linear-gradient(180deg,#17123a,#0c0920)", border: "5px solid rgba(255,255,255,.16)", boxShadow: "0 40px 90px rgba(0,0,0,.5)", overflow: "hidden" }}>
      <div style={{ height: 128, display: "flex", alignItems: "center", padding: "0 34px", gap: 22, borderBottom: "3px solid rgba(255,255,255,.08)" }}>
        <div style={{ width: 82, height: 82, borderRadius: 99, background: `linear-gradient(135deg, ${C.yel}, #ff7aa8)`, fontFamily: HEAD, fontSize: 54, fontWeight: 800, textAlign: "center", lineHeight: "80px", color: C.ink }}>?</div>
        <div>
          <div style={{ fontFamily: HEAD, fontSize: 50, fontWeight: 800, color: "#fff", lineHeight: 1.1 }}>{L.stranger}</div>
          <div style={{ fontFamily: BODY, fontSize: 32, color: typing ? C.yel : C.mint, fontWeight: 700 }}>{typing ? L.typing : L.online}</div>
        </div>
        <div style={{ marginLeft: "auto", fontSize: 52, opacity: 0.8, letterSpacing: 18 }}>📞🎥</div>
      </div>
      <div style={{ padding: "34px 30px 26px", display: "flex", flexDirection: "column", gap: 24, minHeight: 300 }}>
        {show.map((m, i) => {
          const k = f - m.at;
          if (k < 0) return null;
          const s = interpolate(k, [0, 5, 9], [0.2, 1.08, 1], clamp);
          const me = m.spk === "m";
          const heart = !me && i === show.length - 1 ? interpolate(k, [10, 16, 20], [0, 1.3, 1], clamp) : 0;
          return (
            <div key={i} style={{ alignSelf: me ? "flex-start" : "flex-end", maxWidth: "82%", transform: `scale(${s})`, transformOrigin: me ? "0 100%" : "100% 100%", position: "relative" }}>
              <div style={{ background: me ? "#2b2560" : "linear-gradient(135deg,#ff5f9e,#8f5bff)", borderRadius: 42, [me ? "borderBottomLeftRadius" : "borderBottomRightRadius"]: 10, padding: "20px 34px 26px", fontFamily: HEAD, fontWeight: 800, fontSize: 54, lineHeight: 1.22, color: "#fff" }}>{m.text}</div>
              {heart > 0 && <div style={{ position: "absolute", left: -26, bottom: -22, fontSize: 56, transform: `scale(${heart})`, background: "#0c0920", borderRadius: 99, padding: "2px 8px" }}>❤️</div>}
            </div>
          );
        })}
        {typing && (
          <div style={{ alignSelf: last.spk === "m" ? "flex-start" : "flex-end", background: last.spk === "m" ? "#2b2560" : "#5b2f7a", borderRadius: 40, padding: "22px 34px", display: "flex", gap: 14 }}>
            {[0, 1, 2].map((d) => <div key={d} style={{ width: 22, height: 22, borderRadius: 99, background: "#fff", opacity: 0.35 + 0.65 * Math.abs(Math.sin((f - d * 4) / 5)) }} />)}
          </div>
        )}
      </div>
      <div style={{ margin: "0 26px 28px", height: 96, borderRadius: 99, background: "rgba(255,255,255,.07)", display: "flex", alignItems: "center", padding: "0 34px", fontFamily: BODY, fontSize: 36, color: "rgba(255,255,255,.45)" }}>
        {L.msg}<span style={{ marginLeft: "auto", width: 70, height: 70, borderRadius: 99, background: `linear-gradient(135deg,#ff5f9e,#8f5bff)`, color: "#fff", fontSize: 38, textAlign: "center", lineHeight: "70px" }}>➤</span>
      </div>
    </div>
  );
};

const Feature: React.FC<{ shot: string; label: string }> = ({ shot, label }) => {
  const f = useCurrentFrame();
  const s = useSp(0, 13, 120), l = useSp(10, 10, 180);
  return (
    <AbsoluteFill>
      <div style={{ position: "absolute", left: 120, top: 270 + (1 - s) * 900, transform: `rotate(${-5 + Math.sin(f / 30) * 1.5}deg)` }}>
        <Phone src={`ketumi/_shots/${shot}.jpg`} w={400} />
      </div>
      <div style={{ position: "absolute", right: 50, top: 300, transform: `scale(${l}) rotate(6deg)`, transformOrigin: "100% 0" }}>
        <Sticker bg={C.yel} r={40} sh={12} style={{ padding: "16px 34px 22px", fontFamily: HEAD, fontWeight: 800, fontSize: 70, lineHeight: 1.1, maxWidth: 470, textAlign: "center" }}>{label}</Sticker>
      </div>
      <div style={{ position: "absolute", right: 140, top: 700, fontSize: 150, transform: `translateX(${Math.sin(f / 5) * 14}px) scale(${l})` }}>👈</div>
    </AbsoluteFill>
  );
};

const Notice: React.FC<{ who: "m" | "f"; name: string; lines: string[] }> = ({ who, name, lines }) => {
  const f = useCurrentFrame();
  const s = useSp(0, 12, 130), st = useSp(16, 8, 220);
  return (
    <div style={{ position: "absolute", left: 110, right: 110, top: 160 + (1 - s) * -900, height: 960, background: "#fbf3df", border: `8px solid ${C.ink}`, boxShadow: `16px 16px 0 ${C.ink}`, transform: `rotate(${-2 + Math.sin(f / 40)}deg)`, padding: "30px 44px" }}>
      <div style={{ position: "absolute", left: "50%", top: -26, marginLeft: -60, width: 120, height: 44, background: "rgba(255,216,74,.85)", transform: "rotate(-4deg)" }} />
      <div style={{ fontFamily: HEAD, fontWeight: 800, fontSize: 118, color: C.red, textAlign: "center", lineHeight: 1 }}>{L.missing}</div>
      <div style={{ display: "flex", gap: 30, marginTop: 26 }}>
        <div style={{ width: 300, height: 340, border: `6px solid ${C.ink}`, background: who === "m" ? "#bfe9ff" : "#ffd6e6", overflow: "hidden", display: "flex", justifyContent: "center", flexShrink: 0 }}>
          <div style={{ marginTop: 10 }}><Char who={who} size={290} t={30} /></div>
        </div>
        <div style={{ fontFamily: BODY, fontWeight: 700, fontSize: 40, lineHeight: 1.35, color: C.ink }}>
          <div style={{ fontFamily: HEAD, fontSize: 56, fontWeight: 800 }}>{L.name}: {name}</div>
          {lines.slice(0, 4).map((l, i) => <div key={i} style={{ opacity: T(f, 8 + i * 6, 16 + i * 6) }}>• {l}</div>)}
        </div>
      </div>
      <div style={{ marginTop: 30, fontFamily: HEAD, fontWeight: 800, fontSize: 50, color: C.ink, textAlign: "center", borderTop: `5px dashed ${C.ink}`, paddingTop: 20 }}>{L.found}</div>
      <div style={{ position: "absolute", right: 30, bottom: 160, transform: `scale(${2.4 - st * 1.4}) rotate(-14deg)`, opacity: st, border: `8px solid ${C.red}`, color: C.red, fontFamily: HEAD, fontWeight: 800, fontSize: 64, padding: "4px 24px", borderRadius: 14 }}>{L.urgent}</div>
    </div>
  );
};

const Cta: React.FC = () => {
  const f = useCurrentFrame();
  const a = useSp(0, 9, 140), b = useSp(12, 10, 170), c = useSp(24, 12, 160);
  return (
    <AbsoluteFill style={{ alignItems: "center", top: 230 }}>
      <div style={{ transform: `scale(${a}) rotate(${-4 + Math.sin(f / 10) * 2}deg)` }}>
        <Sticker bg={C.yel} r={70} sh={18} style={{ padding: "30px 80px 44px", fontFamily: HEAD, fontSize: L.who.length > 8 ? 130 : 190, fontWeight: 800, lineHeight: 1 }}>{L.who}</Sticker>
      </div>
      <div style={{ marginTop: 60, transform: `scale(${b})` }}>
        <div style={{ background: C.ink, color: "#fff", borderRadius: 999, padding: "22px 60px 30px", fontFamily: HEAD, fontWeight: 800, fontSize: 92, border: `6px solid #fff`, boxShadow: `0 0 0 ${10 + Math.sin(f / 5) * 6}px rgba(255,216,74,.35)` }}>ketumi.chat</div>
      </div>
      <div style={{ marginTop: 50, transform: `translateY(${(1 - c) * 80}px)`, opacity: c, fontFamily: HEAD, fontWeight: 800, fontSize: 54, color: "#fff", textAlign: "center", lineHeight: 1.35, textShadow: `5px 5px 0 ${C.ink}` }}>
        {L.free}
      </div>
      <div style={{ marginTop: 40, transform: `scale(${c * (1 + Math.sin(f / 4) * 0.04)})`, background: C.red, color: "#fff", borderRadius: 26, padding: "14px 40px 22px", fontFamily: HEAD, fontWeight: 800, fontSize: 64, border: `6px solid ${C.ink}`, boxShadow: `8px 8px 0 ${C.ink}` }}>{L.bait}</div>
    </AbsoluteFill>
  );
};

// every cut lands with a small zoom punch (and a white flash on the very first frame) — feels edited, not slideshow
const Punch: React.FC<{ first: boolean; children: React.ReactNode }> = ({ first, children }) => {
  const f = useCurrentFrame();
  const z = interpolate(f, [0, 7], [first ? 1.14 : 1.06, 1], { ...clamp });
  return (
    <AbsoluteFill style={{ transform: `scale(${z})` }}>
      {children}
      {first && <AbsoluteFill style={{ background: "#fff", opacity: interpolate(f, [0, 5], [0.85, 0], clamp) }} />}
    </AbsoluteFill>
  );
};

// TikTok-style: the hook title stays on top after the hook scene (people who join late still get the joke) + progress bar
const TopBar: React.FC<{ total: number; title: string; hookEnd: number; ctaAt: number }> = ({ total, title, hookEnd, ctaAt }) => {
  const f = useCurrentFrame();
  const t = interpolate(f, [hookEnd, hookEnd + 8], [0, 1], clamp) * interpolate(f, [ctaAt - 4, ctaAt], [1, 0], clamp);
  return (
    <>
      <div style={{ position: "absolute", left: 0, top: 0, height: 12, width: `${(f / total) * 100}%`, background: `linear-gradient(90deg, ${C.yel}, #ff5f9e)` }} />
      {title && t > 0 && (
        <div style={{ position: "absolute", left: 40, right: 40, top: 128, textAlign: "center", opacity: t, transform: `translateY(${(1 - t) * -30}px)` }}>
          <span style={{ fontFamily: HEAD, fontWeight: 800, fontSize: 56, color: "#fff", background: C.ink, padding: "8px 30px 14px", borderRadius: 20, boxShadow: `0 0 0 5px ${C.yel}` }}>{title.replace(/\n/g, " ")}</span>
        </div>
      )}
    </>
  );
};


// ---------------- REAL people mode (owner 20 Dec: "real strangers", like the IG two-strangers trend) ----------------
// free Mixkit stock clips (downloaded at render time by ketumi/daily.py) of a real girl (f) and boy (m) on their phones.
const RealShot: React.FC<{ src: string; at: number; dim?: number; blur?: number }> = ({ src, at, dim = 0, blur = 0 }) => {
  const f = useCurrentFrame();
  return (
    <AbsoluteFill style={{ overflow: "hidden" }}>
      <OffthreadVideo src={staticFile(src)} muted startFrom={at} style={{ width: "100%", height: "100%", objectFit: "cover", transform: `scale(${1.06 + f * 0.0006})`, filter: `contrast(1.06) saturate(1.12) brightness(${1 - dim}) blur(${blur}px)` }} />
      <AbsoluteFill style={{ background: "linear-gradient(180deg, rgba(0,0,0,.45) 0%, rgba(0,0,0,0) 22%, rgba(0,0,0,0) 50%, rgba(0,0,0,.55) 100%)" }} />
    </AbsoluteFill>
  );
};
const Tag: React.FC<{ t: string; c: string; style?: React.CSSProperties }> = ({ t, c, style }) => (
  <div style={{ position: "absolute", fontFamily: HEAD, fontWeight: 800, fontSize: 44, color: C.ink, background: c, padding: "4px 26px 10px", borderRadius: 999, border: `5px solid ${C.ink}`, ...style }}>{t}</div>
);
const Split: React.FC<{ f: string; m: string; at: number; dim?: number; tags?: boolean }> = ({ f: fs, m, at, dim = 0, tags = true }) => {
  const k = useSp(0, 14, 160);
  return (
    <AbsoluteFill>
      <div style={{ position: "absolute", left: 0, right: 0, top: 0, height: 960, overflow: "hidden", transform: `translateX(${(1 - k) * -1080}px)` }}><RealShot src={fs} at={at} dim={dim} /></div>
      <div style={{ position: "absolute", left: 0, right: 0, top: 960, height: 960, overflow: "hidden", transform: `translateX(${(1 - k) * 1080}px)` }}><RealShot src={m} at={at + 20} dim={dim} /></div>
      <div style={{ position: "absolute", left: 0, right: 0, top: 954, height: 12, background: C.yel }} />
      {tags && <Tag t={L.s1} c="#ff8fbd" style={{ left: 40, top: 150 }} />}
      {tags && <Tag t={L.s2} c={C.mint} style={{ right: 40, top: 1640 }} />}
    </AbsoluteFill>
  );
};
const RealChat: React.FC<{ hist: { spk: "m" | "f"; text: string; at: number }[] }> = ({ hist }) => {
  const f = useCurrentFrame();
  const show = hist.slice(-3);
  const last = show[show.length - 1];
  const typing = last && f < last.at;
  return (
    <div style={{ position: "absolute", left: 50, right: 50, top: 620, height: 480, display: "flex", flexDirection: "column", justifyContent: "flex-end", gap: 22 }}>
      {show.map((m, i) => {
        const k = f - m.at;
        if (k < 0) return null;
        const s = interpolate(k, [0, 5, 9], [0.2, 1.08, 1], clamp);
        const me = m.spk === "m";
        return (
          <div key={i} style={{ alignSelf: me ? "flex-start" : "flex-end", maxWidth: "84%", transform: `scale(${s})`, transformOrigin: me ? "0 100%" : "100% 100%" }}>
            <div style={{ background: me ? "rgba(30,26,70,.92)" : "linear-gradient(135deg,#ff5f9e,#8f5bff)", borderRadius: 42, [me ? "borderBottomLeftRadius" : "borderBottomRightRadius"]: 10, padding: "20px 34px 26px", fontFamily: HEAD, fontWeight: 800, fontSize: 56, lineHeight: 1.2, color: "#fff", boxShadow: "0 18px 40px rgba(0,0,0,.4)" }}>{m.text}</div>
          </div>
        );
      })}
      {typing && (
        <div style={{ alignSelf: last.spk === "m" ? "flex-start" : "flex-end", background: "rgba(30,26,70,.9)", borderRadius: 40, padding: "22px 34px", display: "flex", gap: 14 }}>
          {[0, 1, 2].map((d) => <div key={d} style={{ width: 22, height: 22, borderRadius: 99, background: "#fff", opacity: 0.35 + 0.65 * Math.abs(Math.sin((f - d * 4) / 5)) }} />)}
        </div>
      )}
    </div>
  );
};

// ---------------- stage ----------------
const Stage: React.FC<{ sc: KTScene; from: number; prevSpk?: string; isCta: boolean }> = ({ sc, from, isCta }) => {
  const f = useCurrentFrame(); // local to the scene sequence
  const talk = sc.amp ? sc.amp[Math.min(sc.amp.length - 1, Math.max(0, f))] || 0 : 0;
  const m = sc.spk === "m", fem = sc.spk === "f";
  const enter = T(f + from, 0, 14);
  const pos = (who: "m" | "f") => {
    const speaking = sc.spk === who;
    const lift = speaking ? -30 : 20;
    return { scale: speaking ? 1 : 0.86, y: lift, op: speaking ? 1 : 0.75 };
  };
  const pm = pos("m"), pf = pos("f");
  return (
    <>
      <div style={{ position: "absolute", left: -10, top: 1290 + pm.y + (1 - enter) * 600, transform: `scale(${pm.scale})`, transformOrigin: "50% 100%", opacity: pm.op, filter: m ? "none" : "saturate(.7)" }}>
        <Char who="m" talk={m ? talk : 0} size={480} wave={isCta} />
      </div>
      <div style={{ position: "absolute", right: -10, top: 1290 + pf.y + (1 - enter) * 600, transform: `scale(${pf.scale})`, transformOrigin: "50% 100%", opacity: pf.op, filter: fem ? "none" : "saturate(.7)" }}>
        <Char who="f" talk={fem ? talk : 0} size={480} t={17} wave={isCta} />
      </div>
    </>
  );
};

export const KTDaily: React.FC<KTProps> = ({ scenes, music, theme, musicStart = 0, lang = "bn", real }) => {
  L = STR[lang] || STR.bn;
  const st = starts(scenes);
  const total = scenes.reduce((a, s) => a + s.dur, 0);
  // chat history across consecutive chat scenes
  const hist: { spk: "m" | "f"; text: string; at: number }[][] = [];
  scenes.forEach((s, i) => {
    const prev = i && scenes[i - 1].type === "chat" ? hist[i - 1] : [];
    hist.push(s.type === "chat" ? [...prev.map((h) => ({ ...h, at: h.at - scenes[i - 1].dur })), { spk: s.spk, text: s.show || s.say, at: 14 }] : []);
  });
  return (
    <AbsoluteFill style={{ background: C.bg2 }}>
      {!real && <Bg theme={theme} />}
      {music && <Audio src={staticFile(music)} startFrom={musicStart} volume={(f) => interpolate(f, [0, 10, total - 25, total], [0, 0.055, 0.055, 0], clamp)} />}
      {scenes.map((s, i) => (
        <Sequence key={i} from={st[i]} durationInFrames={s.dur} layout="none">
          <Punch first={i === 0}>
            {real ? (() => {
              const clip = (w: "m" | "f", k: number) => real[w][k % real[w].length];
              const at = (i * 23) % 40;
              const split = i === 0 || s.type === "cta";
              return (
                <>
                  {split ? <Split f={clip("f", 0)} m={clip("m", 0)} at={at} dim={s.type === "cta" ? 0.45 : 0} tags={s.type !== "cta"} />
                    : <RealShot src={clip(s.spk, Math.floor(i / 2))} at={at} dim={s.type === "feature" ? 0.35 : 0} blur={s.type === "feature" ? 6 : 0} />}
                  {s.type === "hook" && <BigText text={s.show || s.say} y={i === 0 ? 0 : -330} />}
                  {s.type === "chat" && <RealChat hist={hist[i]} />}
                  {s.type === "feature" && <Feature shot={s.shot || "home"} label={s.show || ""} />}
                  {s.type === "notice" && <BigText text={s.notice?.name || s.show || s.say} />}
                  {s.type === "cta" && <Cta />}
                </>
              );
            })() : (
              <>
                {s.type === "hook" && <BigText text={s.show || s.say} />}
                {s.type === "chat" && <ChatPanel hist={hist[i]} />}
                {s.type === "feature" && <Feature shot={s.shot || "home"} label={s.show || ""} />}
                {s.type === "notice" && <Notice who={s.spk === "m" ? "f" : "m"} name={s.notice?.name || L.soul} lines={s.notice?.lines || []} />}
                {s.type === "cta" && <Cta />}
                <Stage sc={s} from={st[i]} isCta={s.type === "cta"} />
              </>
            )}
            {s.type !== "cta" && !(real && s.type === "chat") && <Caption text={s.say} dur={s.dur} />}
            {s.audio && <Audio src={staticFile(s.audio)} volume={1} />}
            <Audio src={staticFile(s.type === "notice" ? "ketumi/boom.mp3" : s.type === "chat" ? "ketumi/msg.mp3" : "ketumi/whoosh.mp3")} volume={0.35} />
          </Punch>
        </Sequence>
      ))}
      <TopBar total={total} title={scenes[0]?.show || ""} hookEnd={scenes[0]?.dur || 0} ctaAt={scenes[scenes.length - 1]?.type === "cta" ? st[scenes.length - 1] : total} />
      {/* corner brand */}
      <div style={{ position: "absolute", left: 40, top: 60, fontFamily: HEAD, fontWeight: 800, fontSize: 40, color: "#fff", background: "rgba(16,10,50,.55)", padding: "4px 22px 8px", borderRadius: 999 }}>{L.brand}</div>
    </AbsoluteFill>
  );
};
