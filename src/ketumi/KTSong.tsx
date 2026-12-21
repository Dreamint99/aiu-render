// KeTumi song reel (1080x1920): "সিলেটি তো সহজ, তাই না? — কিতা খবর?" lyrics arrive as chat bubbles
// between two cartoon strangers (boy left, girl right). Timings: src/ketumi/song-lines.json (from faster-whisper
// word timestamps of public/ketumi/song/song.mp3, ElevenLabs Music via Vercel AI Gateway, 21 Dec 2026).
import React from "react";
import { AbsoluteFill, Audio, interpolate, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { C, HEAD, BODY, Sticker, Sky, clamp } from "./KeTumiReel";
import { Char } from "./KTDaily";
import SONG1 from "./song-lines.json";
import SONG2_ from "./song-lines2.json";
import SONG3_ from "./song-lines3.json";

type Ln = { t: number; spk: "m" | "f" | "b"; text: string; sung?: boolean };
type SongT = { audio: string; dur: number; bpm?: number; drops: number[]; tint?: string; theme?: string; title?: string; cta?: string; lines: Ln[] };
export const SONG2 = SONG2_ as SongT;
// one song per render tab: the top component sets these before its children render
let SONG = SONG1 as SongT;
let LINES = SONG.lines;
let BEAT = 60 / (SONG.bpm || 100);
export const SONG_FRAMES = Math.round(SONG1.dur * 30);
export const SONG2_FRAMES = Math.round(SONG2.dur * 30);
export const SONG3 = SONG3_ as SongT;
export const SONG3_FRAMES = Math.round(SONG3.dur * 30);

// football night stadium: striped pitch, lines, floodlights
const Pitch: React.FC = () => {
  const f = useCurrentFrame();
  const W = "rgba(255,255,255,.55)";
  return (
    <AbsoluteFill style={{ background: "linear-gradient(180deg,#05140c 0%,#0b3a1f 38%,#137a3c 100%)" }}>
      {Array.from({ length: 10 }).map((_, i) => (
        <div key={i} style={{ position: "absolute", left: 0, right: 0, top: 560 + i * 140, height: 140, background: i % 2 ? "rgba(255,255,255,.05)" : "transparent" }} />
      ))}
      <div style={{ position: "absolute", left: 60, right: 60, top: 1180, height: 6, background: W }} />
      <div style={{ position: "absolute", left: 540 - 210, top: 1183 - 210, width: 420, height: 420, borderRadius: "50%", border: `6px solid ${W}` }} />
      <div style={{ position: "absolute", left: 60, right: 60, top: 560, bottom: -20, border: `6px solid ${W}`, borderBottom: "none" }} />
      <div style={{ position: "absolute", left: 300, right: 300, top: 560, height: 200, border: `6px solid ${W}`, borderTop: "none" }} />
      {[0, 1].map((k) => (
        <div key={k} style={{ position: "absolute", top: -260, [k ? "right" : "left"]: -260, width: 900, height: 900, borderRadius: "50%",
          background: "radial-gradient(circle, rgba(255,250,215,.55), rgba(255,250,215,.12) 40%, transparent 70%)", opacity: 0.75 + 0.25 * Math.sin(f / 9 + k * 2) }} />
      ))}
      {Array.from({ length: 34 }).map((_, i) => (
        <div key={"c" + i} style={{ position: "absolute", left: (i * 97) % 1080, top: 380 + ((i * 53) % 150), width: 7, height: 7, borderRadius: 4,
          background: ["#ffd84a", "#ff6b9d", "#fff"][i % 3], opacity: 0.25 + 0.6 * Math.abs(Math.sin(f / 7 + i)) }} />
      ))}
    </AbsoluteFill>
  );
};

const Score: React.FC<{ now: number }> = ({ now }) => {
  const goals = LINES.filter((l) => l.t <= now && /^গোল\?/.test(l.text)).length;
  const min = Math.min(90, Math.floor((now / SONG.dur) * 90));
  return (
    <div style={{ position: "absolute", left: 0, right: 0, top: 168, display: "flex", justifyContent: "center" }}>
      <div style={{ display: "flex", alignItems: "center", gap: 18, padding: "8px 26px", borderRadius: 18, background: "rgba(8,20,14,.88)", border: "3px solid #ffd84a",
        fontFamily: HEAD, fontWeight: 800, fontSize: 38, color: "#fff" }}>
        <span>তুমি</span>
        <span style={{ background: "#ffd84a", color: C.ink, borderRadius: 10, padding: "0 14px" }}>{goals} - {goals}</span>
        <span>আমি</span>
        <span style={{ color: "#3fe0b0", fontSize: 32 }}>⏱ {min}'</span>
      </div>
    </div>
  );
};

const Hearts: React.FC<{ burst: number }> = ({ burst }) => {
  const f = useCurrentFrame();
  return (
    <AbsoluteFill style={{ pointerEvents: "none" }}>
      {Array.from({ length: 9 + Math.round(burst * 14) }, (_, i) => {
        const sp = 1.2 + (i % 4) * 0.5 + burst * 3;
        const y = 1900 - ((f * sp + i * 233) % 2100), x = 40 + ((i * 167) % 1000) + Math.sin((f + i * 30) / 22) * 34;
        return <div key={i} style={{ position: "absolute", left: x, top: y, fontSize: 34 + (i % 3) * 22, opacity: 0.18 + burst * 0.5, color: i % 3 ? "#ff7aa8" : "#fff" }}>♥</div>;
      })}
    </AbsoluteFill>
  );
};

// Gen-Z layer: emoji bursts per line, giant sticker word on every sung line, glitch flash on chorus drops
const EMO: [RegExp, string][] = [[/ব্যালন|ট্রফি/, "🏆"], [/পেনাল্টি|গোল/, "⚽"], [/হলুদ কার্ড/, "🟨"], [/রেড কার্ড/, "🟥"], [/অফসাইড/, "🚩"], [/ভিএআর|রিপ্লে/, "📺"], [/হুইসেল/, "📣"], [/রাজকীয়|Real/, "👑"], [/হাসি|হাসো/, "😊"], [/প্রেম|ভালোবাসা/, "💖"], [/শরম|shy/i, "🫣"], [/ধড়ফড়|racing/i, "💓"], [/জ্বল/, "🔥"], [/নিন্দ|রাইত/, "🌙"], [/Kiss|💋/, "💋"], [/চুপ/, "🤫"], [/বালা পাই|love/i, "💘"], [/miss|ফড়ের/i, "🥺"], [/How are you|খবর/, "👋"], [/হাত|hand/i, "🤝"], [/চান|চউখ/, "✨"], [/সহজ/, "😏"], [/^পান|লাল পান/, "🍃"], [/গান/, "🎶"], [/কান/, "👂"], [/টান/, "🧲"], [/মান/, "😤"], [/পরান/, "💗"], [/জান/, "😘"]];
const emoOf = (t: string) => (EMO.find(([r]) => r.test(t)) || [null, ""])[1];

const EmojiBurst: React.FC<{ now: number }> = ({ now }) => {
  const recent = LINES.filter((l) => now - l.t >= 0 && now - l.t < 1.6 && emoOf(l.text));
  return (
    <AbsoluteFill style={{ pointerEvents: "none" }}>
      {recent.flatMap((l, j) => {
        const k = (now - l.t) * 30, e = emoOf(l.text), right = l.spk === "f";
        return Array.from({ length: 4 }, (_, i) => {
          const x = (l.spk === "b" ? 500 : right ? 800 : 170) + Math.sin(i * 2.1 + j) * 70 + (i - 1.5) * 40;
          const y = 1560 - k * (6 + i * 1.6);
          const o = interpolate(k, [0, 4, 34, 48], [0, 1, 1, 0], clamp);
          return <div key={l.t + "-" + i} style={{ position: "absolute", left: x, top: y, fontSize: 70 + (i % 3) * 20, opacity: o, transform: `rotate(${Math.sin(k / 6 + i) * 18}deg) scale(${interpolate(k, [0, 6], [0.3, 1], clamp)})` }}>{e}</div>;
        });
      })}
    </AbsoluteFill>
  );
};

const BigWord: React.FC<{ now: number }> = ({ now }) => {
  const cur = [...LINES].reverse().find((l) => l.t <= now && l.sung);
  if (!cur) return null;
  const k = (now - cur.t) * 30;
  if (k > 34) return null;
  const word = cur.text.replace(/[!?,।.]/g, "").trim().split(/\s+/).pop() || "";
  const s = interpolate(k, [0, 5, 9], [2.2, 0.92, 1], clamp), o = interpolate(k, [0, 2, 26, 34], [0, 1, 1, 0], clamp);
  const idx = LINES.indexOf(cur);
  const left = idx % 2 === 0;
  return (
    <div style={{ position: "absolute", top: 1350, left: 0, right: 0, display: "flex", justifyContent: "center", transform: `scale(${s}) rotate(${left ? -6 : 5}deg)`, opacity: o, zIndex: 5 }}>
      <div style={{ fontFamily: HEAD, fontWeight: 800, fontSize: 150, lineHeight: 1.1, color: idx % 3 === 0 ? C.yel : idx % 3 === 1 ? "#ff7aa8" : C.mint, WebkitTextStroke: `10px ${C.ink}`, paintOrder: "stroke fill", textShadow: `10px 10px 0 ${C.ink}`, padding: "0 20px" } as React.CSSProperties}>{word}!</div>
    </div>
  );
};

const Drop: React.FC<{ now: number }> = ({ now }) => {
  const d = (SONG.drops as number[]).find((t) => now >= t && now - t < 0.5);
  if (d === undefined) return null;
  const k = (now - d) * 30;
  return (
    <AbsoluteFill style={{ pointerEvents: "none", zIndex: 9 }}>
      <AbsoluteFill style={{ background: "#fff", opacity: interpolate(k, [0, 6], [0.75, 0], clamp) }} />
      <AbsoluteFill style={{ background: "linear-gradient(90deg, rgba(255,0,120,.22), transparent 30%, transparent 70%, rgba(0,220,255,.22))", opacity: interpolate(k, [0, 14], [1, 0], clamp) }} />
    </AbsoluteFill>
  );
};

const Sparkles: React.FC = () => {
  const f = useCurrentFrame();
  return (
    <AbsoluteFill style={{ pointerEvents: "none" }}>
      {[[70, 200], [990, 230], [60, 1290], [1000, 1250], [540, 1330]].map(([x, y], i) => (
        <div key={i} style={{ position: "absolute", left: x, top: y, fontSize: 46 + (i % 2) * 20, color: i % 2 ? C.yel : "#fff", transform: `rotate(${f * (2 + i)}deg) scale(${0.7 + 0.3 * Math.abs(Math.sin(f / 9 + i))})` }}>✦</div>
      ))}
    </AbsoluteFill>
  );
};

const Bubble: React.FC<{ ln: Ln; k: number; active: boolean }> = ({ ln, k, active }) => {
  const s = interpolate(k, [0, 5, 9], [0.25, 1.07, 1], clamp);
  const right = ln.spk === "f";
  const both = ln.spk === "b";
  const latin = /^[\x00-\x7F]+$/.test(ln.text);
  const bg = both ? `linear-gradient(135deg, ${C.yel}, #ffb14a)` : right ? "linear-gradient(135deg,#ff5f9e,#8f5bff)" : "#2b2560";
  return (
    <div style={{ alignSelf: both ? "center" : right ? "flex-end" : "flex-start", maxWidth: "86%", transform: `scale(${s})`, transformOrigin: both ? "50% 100%" : right ? "100% 100%" : "0 100%", opacity: active ? 1 : 0.62, position: "relative" }}>
      <div style={{ background: bg, color: both ? C.ink : "#fff", borderRadius: 40, [right ? "borderBottomRightRadius" : "borderBottomLeftRadius"]: both ? 40 : 10, padding: ln.sung ? "18px 34px 24px" : "16px 32px 22px", fontFamily: latin ? BODY : HEAD, fontWeight: 800, fontSize: ln.sung ? 56 : 54, lineHeight: 1.22, boxShadow: active ? `0 0 0 5px rgba(255,216,74,${ln.sung ? 0.55 : 0.25}), 0 18px 40px rgba(0,0,0,.35)` : "none" }}>
        {ln.sung && <span style={{ marginRight: 14, opacity: 0.9 }}>♪</span>}
        {ln.text}
      </div>
    </div>
  );
};

const ChatPanel: React.FC<{ now: number }> = ({ now }) => {
  const f = useCurrentFrame();
  const shown = LINES.filter((l) => l.t <= now);
  const show = shown.slice(-5);
  const last = shown[shown.length - 1];
  const next = LINES.find((l) => l.t > now);
  const typing = next && next.t - now < 0.7 && (!last || next.t - last.t > 1.1) && next.spk !== "b";
  const kNew = last ? (now - last.t) * 30 : 99;
  const lift = interpolate(kNew, [0, 8], [70, 0], clamp);
  const status = typing ? "লিখছে…" : "● অনলাইন";
  return (
    <div style={{ position: "absolute", left: 46, right: 46, top: 250, height: 1010, borderRadius: 56, background: "linear-gradient(180deg,rgba(23,18,58,.94),rgba(12,9,32,.94))", border: "5px solid rgba(255,255,255,.16)", boxShadow: "0 40px 90px rgba(0,0,0,.5)", overflow: "hidden", display: "flex", flexDirection: "column" }}>
      <div style={{ height: 124, flex: "none", display: "flex", alignItems: "center", padding: "0 32px", gap: 22, borderBottom: "3px solid rgba(255,255,255,.08)" }}>
        <div style={{ width: 80, height: 80, borderRadius: 99, background: `linear-gradient(135deg, ${C.yel}, #ff7aa8)`, fontFamily: HEAD, fontSize: 52, fontWeight: 800, textAlign: "center", lineHeight: "80px", color: C.ink }}>?</div>
        <div>
          <div style={{ fontFamily: HEAD, fontSize: 48, fontWeight: 800, color: "#fff", lineHeight: 1.1 }}>অচেনা কেউ 💖</div>
          <div style={{ fontFamily: BODY, fontSize: 30, color: typing ? C.yel : C.mint, fontWeight: 700 }}>{status}</div>
        </div>
        <div style={{ marginLeft: "auto", fontSize: 48, opacity: 0.8, letterSpacing: 16 }}>📞🎥</div>
      </div>
      <div style={{ flex: 1, display: "flex", flexDirection: "column", justifyContent: "flex-end", gap: 22, padding: "20px 28px 30px", transform: `translateY(${lift}px)` }}>
        {show.map((l, i) => (
          <Bubble key={l.t + l.text} ln={l} k={(now - l.t) * 30} active={i === show.length - 1 || (l.sung === true && last?.sung === true && now - l.t < 8)} />
        ))}
        {typing && (
          <div style={{ alignSelf: next!.spk === "f" ? "flex-end" : "flex-start", background: next!.spk === "f" ? "#5b2f7a" : "#2b2560", borderRadius: 40, padding: "22px 34px", display: "flex", gap: 14 }}>
            {[0, 1, 2].map((d) => <div key={d} style={{ width: 20, height: 20, borderRadius: 99, background: "#fff", opacity: 0.35 + 0.65 * Math.abs(Math.sin((f - d * 4) / 5)) }} />)}
          </div>
        )}
      </div>
    </div>
  );
};

const TopBrand: React.FC = () => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: "absolute", top: 70, left: 0, right: 0, display: "flex", justifyContent: "center", alignItems: "center", gap: 22 }}>
      <div style={{ transform: `rotate(${-4 + Math.sin(f / 18) * 1.5}deg)` }}>
        <Sticker bg={C.yel} r={34} sh={8} style={{ padding: "4px 28px 12px", fontFamily: HEAD, fontSize: 68, fontWeight: 800, lineHeight: 1, whiteSpace: "nowrap" }}>কে তুমি?</Sticker>
      </div>
      <div style={{ background: C.ink, color: "#fff", borderRadius: 999, padding: "8px 30px 14px", fontFamily: HEAD, fontWeight: 800, fontSize: 46, border: "4px solid #fff" }}>ketumi.chat</div>
    </div>
  );
};

const Cta: React.FC<{ k: number }> = ({ k }) => {
  const f = useCurrentFrame();
  const a = interpolate(k, [0, 10, 16], [0, 1.08, 1], clamp), b = interpolate(k, [10, 22], [0, 1], clamp);
  return (
    <AbsoluteFill style={{ background: `rgba(15,10,45,${0.78 * interpolate(k, [0, 8], [0, 1], clamp)})`, alignItems: "center", paddingTop: 330 }}>
      <div style={{ transform: `scale(${a}) rotate(${-4 + Math.sin(f / 10) * 2}deg)` }}>
        <Sticker bg={C.yel} r={70} sh={18} style={{ padding: "26px 76px 40px", fontFamily: HEAD, fontSize: 170, fontWeight: 800, lineHeight: 1 }}>কে তুমি?</Sticker>
      </div>
      <div style={{ marginTop: 56, opacity: b, transform: `scale(${0.7 + b * 0.3})`, background: C.ink, color: "#fff", borderRadius: 999, padding: "20px 60px 28px", fontFamily: HEAD, fontWeight: 800, fontSize: 88, border: "6px solid #fff", boxShadow: `0 0 0 ${10 + Math.sin(f / 5) * 6}px rgba(255,216,74,.35)` }}>ketumi.chat</div>
      <div style={{ marginTop: 44, opacity: b, fontFamily: HEAD, fontWeight: 800, fontSize: 54, color: "#fff", textAlign: "center", lineHeight: 1.35, textShadow: `5px 5px 0 ${C.ink}` }}>
        {SONG.cta || "অচেনা কারো সাথে কিতা খবর কও 😉"}
        <br />ফ্রি · নাম লাগে না
      </div>
    </AbsoluteFill>
  );
};

export const KTSong: React.FC<{ song?: SongT }> = ({ song }) => {
  SONG = song || (SONG1 as SongT); LINES = SONG.lines; BEAT = 60 / (SONG.bpm || 100);
  const f = useCurrentFrame();
  const { durationInFrames } = useVideoConfig();
  const now = f / 30;
  const cur = [...LINES].reverse().find((l) => l.t <= now);
  const curEnd = (() => { const i = cur ? LINES.indexOf(cur) : -1; return i >= 0 && LINES[i + 1] ? LINES[i + 1].t : 1e9; })();
  const speaking = cur && now < Math.min(curEnd, cur.t + 3.2) ? cur.spk : null;
  const mouth = 0.45 + 0.55 * Math.abs(Math.sin(f / 2.6));
  const sungNow = cur?.sung === true;
  const beat = sungNow ? Math.abs(Math.sin((Math.PI * now) / BEAT)) : 0;
  const love = LINES.find((l) => /বালা পাই/.test(l.text));
  const burst = love ? interpolate(now, [love.t, love.t + 0.6, love.t + 4, love.t + 6], [0, 1, 1, 0], clamp) : 0;
  const ctaAt = durationInFrames - 4.2 * 30;
  const lastDrop = (SONG.drops as number[]).filter((t) => t <= now).pop();
  const drop = lastDrop !== undefined ? interpolate(now - lastDrop, [0, 0.4], [1, 0], clamp) : 0;
  return (
    <AbsoluteFill style={{ background: C.bg2 }}>
      <Audio src={staticFile(SONG.audio)} />
      <div style={{ position: "absolute", inset: 0, transform: `scale(${1 + beat * 0.006})`, filter: SONG.tint }}>
        {SONG.theme === "pitch" ? <Pitch /> : <Sky />}
      </div>
      <Hearts burst={burst} />
      <Sparkles />
      <div style={{ position: "absolute", inset: 0, transform: `translate(${drop * Math.sin(f * 3) * 14}px, ${drop * Math.cos(f * 2.3) * 10}px)` }}>
        <TopBrand />
        <ChatPanel now={now} />
        {SONG.theme === "pitch" && <Score now={now} />}
      </div>
      <BigWord now={now} />
      <EmojiBurst now={now} />
      <div style={{ position: "absolute", left: 10, bottom: -40, transform: `translateY(${-beat * 16}px) rotate(${speaking === "m" || speaking === "b" ? 2 : 0}deg)` }}>
        <Char who="m" size={420} t={10} talk={speaking === "m" || speaking === "b" ? mouth : 0} />
      </div>
      <div style={{ position: "absolute", right: 10, bottom: -40, transform: `translateY(${-beat * 16}px)` }}>
        <Char who="f" size={420} t={30} talk={speaking === "f" || speaking === "b" ? mouth : 0} />
      </div>
      <div style={{ position: "absolute", left: 0, right: 0, top: 1282, textAlign: "center", fontFamily: HEAD, fontWeight: 800, fontSize: 44, color: C.yel, textShadow: `4px 4px 0 ${C.ink}`, opacity: interpolate(f, [0, 10], [0, 1], clamp) }}>
        {SONG.title || "♪ সিলেটি তো সহজ, তাই না?"}
      </div>
      <Drop now={now} />
      {f >= ctaAt && <Cta k={f - ctaAt} />}
      <AbsoluteFill style={{ pointerEvents: "none", background: "radial-gradient(120% 90% at 50% 45%, transparent 60%, rgba(5,2,25,.55))" }} />
      <div style={{ position: "absolute", left: 0, top: 0, height: 10, width: `${(f / durationInFrames) * 100}%`, background: C.yel }} />
    </AbsoluteFill>
  );
};
