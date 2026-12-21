// KeTumi landscape song video (1920x1080): "বাংলা তো সহজ, তাই না?" — illustrated couple scenes (Ken Burns + crossfade),
// floating petals/hearts, karaoke lyric line, big word cards for the Q&A wordplay, KeTumi brand + end CTA.
import React from "react";
import { AbsoluteFill, Audio, Img, interpolate, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { C, HEAD, BODY, Sticker, clamp } from "./KeTumiReel";
import SONG_ from "./song-lines4.json";

type Ln = { t: number; spk: "m" | "f" | "b"; text: string; sung?: boolean };
export type SongH = { audio: string; dur: number; title: string; cta: string; scenes: { t: number; img: string }[]; lines: Ln[]; accent?: string; vertical?: boolean; cards?: { t: number; end: number; say: string; mean: string }[]; tail?: number; ctaAt?: number };
// one song per render tab: KTSongH sets these before its children render
let SONG = SONG_ as SongH;
let LINES = SONG.lines;
let V = false;
export const SONGH_FRAMES = Math.round((SONG_ as SongH).dur * 30);
let PINK = "#ff9ccc", BLUE = "#bfe3ff", GOLD = "#ffd84a";

const Scenes: React.FC<{ now: number }> = ({ now }) => {
  const S = SONG.scenes;
  return (
    <AbsoluteFill>
      {S.map((s, i) => {
        const end = S[i + 1] ? S[i + 1].t : SONG.dur + 2;
        if (now < s.t - 1.2 || now > end + 1.2) return null;
        const op = interpolate(now, [s.t - 1.2, s.t], [0, 1], clamp);
        const p = (now - s.t + 1.2) / (end - s.t + 2.4);
        const sc = 1.05 + 0.12 * p;
        const dx = (i % 2 ? -1 : 1) * 40 * (p - 0.5), dy = (i % 3 === 0 ? -1 : 1) * 18 * (p - 0.5);
        return (
          <AbsoluteFill key={i} style={{ opacity: i === 0 ? 1 : op }}>
            <Img src={staticFile(s.img)} style={{ width: "100%", height: "100%", objectFit: "cover", transform: `translate(${dx}px,${dy}px) scale(${sc})` }} />
          </AbsoluteFill>
        );
      })}
    </AbsoluteFill>
  );
};

const Floaters: React.FC = () => {
  const f = useCurrentFrame();
  const items = ["💗", "🌸", "✨", "💕", "🌸", "✨"];
  return (
    <AbsoluteFill style={{ pointerEvents: "none" }}>
      {Array.from({ length: 22 }).map((_, i) => {
        const speed = 0.55 + ((i * 37) % 10) / 14;
        const H = V ? 1920 : 1080, W = V ? 1080 : 1920;
        const y = H + 40 - ((f * speed + i * 173) % (H + 220));
        const x = ((i * 271) % W) + Math.sin((f + i * 40) / 40) * 40;
        return <div key={i} style={{ position: "absolute", left: x, top: y, fontSize: 26 + ((i * 13) % 26), opacity: 0.55, transform: `rotate(${Math.sin((f + i * 9) / 30) * 25}deg)` }}>{items[i % items.length]}</div>;
      })}
    </AbsoluteFill>
  );
};

// Q&A word cards: an English question line and the short Bangla answer that follows
const WordCard: React.FC<{ now: number }> = ({ now }) => {
  const i = LINES.findIndex((l, k) => l.t <= now && (!LINES[k + 1] || LINES[k + 1].t > now));
  if (i < 0) return null;
  const l = LINES[i];
  const isQ = (x?: Ln) => !!x && !x.sung && x.spk === "f" && /^[A-Za-z' ]+\??$/.test(x.text.replace(/[.…]/g, "").trim());
  const isA = (x?: Ln) => !!x && !x.sung && x.spk === "m" && x.text.replace(/[।.…!?]/g, "").trim().length <= 8;
  let q: Ln | undefined, a: Ln | undefined;
  if (isQ(l)) q = l;
  else if (isA(l) && isQ(LINES[i - 1])) { q = LINES[i - 1]; a = l; }
  if (!q) return null;
  const end = (a ? LINES[i + 1]?.t : LINES[i + 2]?.t) ?? now + 2;
  const k = now - q.t, ka = a ? now - a.t : -1;
  const out = interpolate(now, [end - 0.25, end], [1, 0], clamp);
  const pop = (x: number) => interpolate(x, [0, 0.15, 0.3], [0.4, 1.12, 1], clamp);
  return (
    <AbsoluteFill style={{ alignItems: "center", justifyContent: "flex-end", opacity: out, paddingBottom: V ? (a ? 430 : 560) : a ? 40 : 150 }}>
      <div style={{ transform: `scale(${pop(k)})`, background: "rgba(20,10,40,.72)", border: `4px solid ${PINK}`, borderRadius: 999, padding: "10px 54px 16px", fontFamily: HEAD, fontWeight: 800, fontSize: V ? 76 : 70, color: "#fff" }}>
        {q.text.replace(/[.…]/g, "")}
      </div>
      {a && (
        <div style={{ marginTop: 26, transform: `scale(${pop(ka)}) rotate(-3deg)` }}>
          <Sticker bg={GOLD} r={46} sh={12} style={{ padding: "6px 70px 26px", fontFamily: HEAD, fontWeight: 800, fontSize: V ? 150 : 120, lineHeight: 1.1 }}>{a.text.replace(/[।.…]/g, "")}</Sticker>
        </div>
      )}
    </AbsoluteFill>
  );
};

// "what she says" → "what it means" decoder card (girls' song)
const Decoder: React.FC<{ now: number }> = ({ now }) => {
  const f = useCurrentFrame();
  const c = (SONG.cards || []).find((x) => now >= x.t && now < x.end);
  if (!c) return null;
  const k = now - c.t;
  const pop = (x: number) => interpolate(x, [0, 0.15, 0.3], [0.3, 1.1, 1], clamp);
  const scan = interpolate(k, [0.35, 1.0], [0, 100], clamp);
  const showMean = k > 1.0;
  const out = interpolate(now, [c.end - 0.25, c.end], [1, 0], clamp);
  const shake = showMean ? Math.sin(f * 2.2) * interpolate(k, [1.0, 1.4], [6, 0], clamp) : 0;
  return (
    <AbsoluteFill style={{ alignItems: "center", justifyContent: "flex-end", paddingBottom: V ? 660 : 170, opacity: out }}>
      <div style={{ transform: `scale(${pop(k)}) rotate(2deg)`, background: "#fff", color: C.ink, borderRadius: 40, padding: "10px 44px 18px", fontFamily: HEAD, fontWeight: 800, fontSize: V ? 64 : 56,
        border: `6px solid ${C.ink}`, boxShadow: `10px 10px 0 ${PINK}` }}>
        <span style={{ fontSize: V ? 34 : 30, color: "#b4236b", display: "block", marginBottom: -6 }}>সে বলে 💅</span>{c.say}
      </div>
      <div style={{ marginTop: 22, width: V ? 560 : 520, height: 16, borderRadius: 9, background: "rgba(255,255,255,.25)", overflow: "hidden", opacity: showMean ? 0 : 1 }}>
        <div style={{ width: `${scan}%`, height: "100%", background: `linear-gradient(90deg, ${PINK}, ${GOLD})` }} />
      </div>
      <div style={{ marginTop: -4, fontFamily: HEAD, fontWeight: 800, fontSize: 30, color: "#fff", opacity: showMean ? 0 : 1, textShadow: "0 2px 8px #000" }}>অনুবাদ হচ্ছে... 🔍</div>
      {showMean && (
        <div style={{ marginTop: -40, transform: `scale(${pop(k - 1.0)}) rotate(-3deg) translateX(${shake}px)` }}>
          <Sticker bg={GOLD} r={40} sh={12} style={{ padding: "6px 48px 20px", fontFamily: HEAD, fontWeight: 800, fontSize: V ? 76 : 64, lineHeight: 1.15, textAlign: "center" }}>
            <span style={{ fontSize: V ? 34 : 30, display: "block", marginBottom: -4 }}>আসল মানে 👀</span>{c.mean}
          </Sticker>
        </div>
      )}
    </AbsoluteFill>
  );
};

const Lyric: React.FC<{ now: number }> = ({ now }) => {
  const i = LINES.findIndex((l, k) => l.t <= now && (!LINES[k + 1] || LINES[k + 1].t > now));
  if (i < 0) return null;
  const l = LINES[i];
  const short = (x?: Ln) => !!x && !x.sung && (/^[A-Za-z' ]+\??$/.test(x.text.trim()) || (x.spk === "m" && x.text.replace(/[।.…!?]/g, "").trim().length <= 8));
  if (short(l)) return null;
  const end = LINES[i + 1]?.t ?? l.t + 4;
  if (now > end - 0.05 || now - l.t > 7) return null;
  const dur = Math.max(0.8, Math.min(end - l.t, l.sung ? 4.5 : 2.2) * 0.85);
  const p = interpolate(now - l.t, [0, dur], [0, 1], clamp);
  const chars = [...l.text];
  const shown = Math.ceil(chars.length * p);
  const col = l.spk === "f" ? PINK : l.spk === "m" ? BLUE : GOLD;
  const fin = interpolate(now - l.t, [0, 0.25], [0, 1], clamp);
  return (
    <div style={{ position: "absolute", left: V ? 60 : 120, right: V ? 60 : 120, bottom: V ? 400 : 70, textAlign: "center", opacity: fin, transform: `translateY(${(1 - fin) * 20}px)` }}>
      <div style={{ display: "inline-block", fontFamily: HEAD, fontWeight: 800, fontSize: V ? (l.sung ? 78 : 68) : l.sung ? 74 : 64, lineHeight: 1.3, color: "#fff",
        textShadow: "0 3px 18px rgba(0,0,0,.85), 0 0 2px #000" }}>
        <span style={{ color: col, marginRight: 14 }}>{l.sung ? "♪" : l.spk === "f" ? "💗" : l.spk === "m" ? "💙" : "💞"}</span>
        <span style={{ color: col }}>{chars.slice(0, shown).join("")}</span>
        <span style={{ opacity: 0.45 }}>{chars.slice(shown).join("")}</span>
      </div>
    </div>
  );
};

const Brand: React.FC = () => (
  <div style={{ position: "absolute", left: V ? 0 : 50, right: V ? 0 : undefined, top: V ? 150 : 40, display: "flex", alignItems: "center", justifyContent: "center", gap: 18 }}>
    <Sticker bg={C.yel} r={26} sh={7} style={{ padding: "2px 26px 10px", fontFamily: HEAD, fontWeight: 800, fontSize: 46, transform: "rotate(-4deg)", borderWidth: 5 }}>কে তুমি?</Sticker>
    <div style={{ background: C.ink, color: "#fff", borderRadius: 999, padding: "6px 26px 10px", fontFamily: HEAD, fontWeight: 800, fontSize: 36, border: "4px solid #fff" }}>ketumi.chat</div>
  </div>
);

const Cta: React.FC<{ k: number }> = ({ k }) => {
  const f = useCurrentFrame();
  const a = interpolate(k, [0, 10, 16], [0, 1.08, 1], clamp), b = interpolate(k, [10, 22], [0, 1], clamp);
  return (
    <AbsoluteFill style={{ background: `rgba(20,8,40,${0.7 * interpolate(k, [0, 10], [0, 1], clamp)})`, alignItems: "center", justifyContent: "center" }}>
      <div style={{ transform: `scale(${a}) rotate(${-3 + Math.sin(f / 10) * 2}deg)` }}>
        <Sticker bg={C.yel} r={60} sh={16} style={{ padding: "16px 70px 34px", fontFamily: HEAD, fontSize: 150, fontWeight: 800, lineHeight: 1 }}>কে তুমি?</Sticker>
      </div>
      <div style={{ marginTop: 40, opacity: b, background: C.ink, color: "#fff", borderRadius: 999, padding: "14px 56px 22px", fontFamily: HEAD, fontWeight: 800, fontSize: 76, border: "6px solid #fff", boxShadow: `0 0 0 ${10 + Math.sin(f / 5) * 6}px rgba(255,216,74,.35)` }}>ketumi.chat</div>
      <div style={{ marginTop: 34, opacity: b, fontFamily: HEAD, fontWeight: 800, fontSize: 50, color: "#fff", textAlign: "center", textShadow: "0 3px 14px #000" }}>
        {SONG.cta}<br />ফ্রি · নাম লাগে না
      </div>
    </AbsoluteFill>
  );
};

export const KTSongH: React.FC<{ song?: SongH }> = ({ song }) => {
  SONG = song || (SONG_ as SongH); LINES = SONG.lines; PINK = SONG.accent || "#ff9ccc";
  V = useVideoConfig().height > useVideoConfig().width;
  const f = useCurrentFrame();
  const { durationInFrames } = useVideoConfig();
  const now = f / 30;
  const ctaAt = SONG.ctaAt ? Math.round(SONG.ctaAt * 30) : durationInFrames - 6 * 30;
  return (
    <AbsoluteFill style={{ background: "#120826" }}>
      <Audio src={staticFile(SONG.audio)} />
      <Scenes now={now} />
      <AbsoluteFill style={{ background: V ? "linear-gradient(180deg, rgba(10,4,25,.55) 0%, transparent 20%, transparent 50%, rgba(10,4,25,.85) 78%, rgba(10,4,25,.9) 100%)" : "linear-gradient(180deg, rgba(10,4,25,.35) 0%, transparent 22%, transparent 58%, rgba(10,4,25,.82) 100%)" }} />
      <Floaters />
      <Brand />
      <div style={{ position: "absolute", right: V ? 0 : 56, left: V ? 0 : undefined, textAlign: "center", top: V ? 250 : 52, fontFamily: HEAD, fontWeight: 800, fontSize: 40, color: GOLD, textShadow: "0 3px 12px #000" }}>{SONG.title}</div>
      <WordCard now={now} />
      <Decoder now={now} />
      <Lyric now={now} />
      {f >= ctaAt && <Cta k={f - ctaAt} />}
      <div style={{ position: "absolute", left: 0, bottom: 0, height: 6, width: `${(f / durationInFrames) * 100}%`, background: PINK }} />
    </AbsoluteFill>
  );
};
