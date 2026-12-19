// KeTumi.chat promo reel (1080x1920, 21 s) — animated "GIF-style" feature tour of the live site.
// Real phone screenshots: public/ketumi/_shots (scripts/ketumi_capture.mjs). Music/sfx: public/ketumi.
import React from "react";
import { AbsoluteFill, Audio, Img, Sequence, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig, Easing } from "remotion";

export const KETUMI_LEN = 630;
export const C = { bg1: "#3a2fd0", bg2: "#1d1784", ink: "#160f3d", yel: "#ffd84a", mint: "#3fe0b0", red: "#ff4d5e", cream: "#fff6dc", white: "#ffffff", lime: "#9be15d" };
export const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
export const ease = Easing.bezier(0.22, 1, 0.36, 1);
export const T = (f: number, a: number, b: number, x = 0, y = 1) => interpolate(f, [a, b], [x, y], { ...clamp, easing: ease });

if (typeof document !== "undefined") {
  for (const [fam, file] of [["Baloo", "BalooDa2.ttf"], ["Hind", "HindSiliguri-Bold.ttf"]]) {
    const ff = new FontFace(fam, `url(${staticFile("fonts/" + file)})`);
    ff.load().then(() => document.fonts.add(ff)).catch(() => {});
  }
}
export const HEAD = "Baloo, 'Baloo Da 2', sans-serif", BODY = "Hind, 'Hind Siliguri', sans-serif";

export const useSp = (start: number, damping = 12, stiffness = 140) => {
  const f = useCurrentFrame(); const { fps } = useVideoConfig();
  return spring({ frame: f - start, fps, config: { damping, stiffness } });
};

// ---------- background: night sky, moon, twinkling stars, drifting clouds ----------
export const Sky: React.FC = () => {
  const f = useCurrentFrame();
  return (
    <AbsoluteFill style={{ background: `radial-gradient(900px 900px at 30% ${25 + Math.sin(f / 60) * 3}%, #5a4ff0 0%, transparent 60%), linear-gradient(180deg, ${C.bg1}, ${C.bg2})` }}>
      {Array.from({ length: 46 }, (_, i) => {
        const x = (i * 173) % 1080, y = (i * 389) % 1920, tw = 0.35 + 0.65 * Math.abs(Math.sin(f / (14 + (i % 7) * 3) + i));
        const s = 4 + (i % 3) * 3;
        return <div key={i} style={{ position: "absolute", left: x, top: y, width: s, height: s, borderRadius: 9, background: i % 4 ? "#fff" : C.yel, opacity: tw * 0.8 }} />;
      })}
      <div style={{ position: "absolute", right: -120, top: 120 + Math.sin(f / 40) * 8, width: 360, height: 360, borderRadius: 999, background: "#fff3c4", boxShadow: "0 0 0 40px rgba(255,255,255,.06), 0 0 0 90px rgba(255,255,255,.04)", border: `8px solid ${C.ink}` }}>
        <div style={{ position: "absolute", left: 70, top: 90, width: 60, height: 60, borderRadius: 99, background: "#f1dc94" }} />
        <div style={{ position: "absolute", left: 150, top: 200, width: 40, height: 40, borderRadius: 99, background: "#f1dc94" }} />
      </div>
      {[0, 1].map((k) => (
        <div key={k} style={{ position: "absolute", left: ((k * 520 + f * (0.8 + k * 0.5)) % 1500) - 300, top: 1650 + k * 120, width: 380, height: 90, borderRadius: 90, background: "rgba(80,70,220,.55)" }} />
      ))}
    </AbsoluteFill>
  );
};

// ---------- sticker primitives (thick ink outline + offset shadow, like the site) ----------
export const Sticker: React.FC<{ bg: string; color?: string; style?: React.CSSProperties; children: React.ReactNode; r?: number; sh?: number }> = ({ bg, color = C.ink, style, children, r = 34, sh = 12 }) => (
  <div style={{ background: bg, color, border: `7px solid ${C.ink}`, borderRadius: r, boxShadow: `${sh}px ${sh}px 0 ${C.ink}`, ...style }}>{children}</div>
);

// lime blob mascot with blinking eyes
export const Blob: React.FC<{ size?: number; color?: string; mood?: "happy" | "wow" | "love"; t?: number }> = ({ size = 220, color = C.lime, mood = "happy", t = 0 }) => {
  const f = useCurrentFrame();
  const blink = (f + t) % 70 < 4 ? 0.15 : 1, bob = Math.sin((f + t) / 9) * 6;
  return (
    <svg width={size} height={size * 1.1} viewBox="0 0 200 220" style={{ transform: `translateY(${bob}px)`, overflow: "visible" }}>
      <path d="M100 18 C60 18 26 60 26 120 C26 180 60 205 100 205 C140 205 174 180 174 120 C174 60 140 18 100 18 Z" fill={color} stroke={C.ink} strokeWidth={8} />
      <path d="M100 18 C102 6 112 0 122 2" stroke={C.ink} strokeWidth={7} fill="none" strokeLinecap="round" />
      <ellipse cx={128} cy={2} rx={16} ry={9} fill={C.mint} stroke={C.ink} strokeWidth={5} transform="rotate(-20 128 2)" />
      {mood === "love" ? (
        <>
          <path d="M58 100 l14 -12 a10 10 0 0 1 14 14 l-14 14 l-14 -14 a10 10 0 0 1 0 -2z" fill={C.red} stroke={C.ink} strokeWidth={4} />
          <path d="M114 100 l14 -12 a10 10 0 0 1 14 14 l-14 14 l-14 -14 a10 10 0 0 1 0 -2z" fill={C.red} stroke={C.ink} strokeWidth={4} />
        </>
      ) : (
        <>
          <ellipse cx={72} cy={104} rx={20} ry={22 * blink} fill="#fff" stroke={C.ink} strokeWidth={5} />
          <ellipse cx={128} cy={104} rx={20} ry={22 * blink} fill="#fff" stroke={C.ink} strokeWidth={5} />
          <circle cx={76} cy={108} r={8 * blink} fill={C.ink} />
          <circle cx={132} cy={108} r={8 * blink} fill={C.ink} />
        </>
      )}
      {mood === "wow" ? <ellipse cx={100} cy={160} rx={14} ry={18} fill={C.ink} /> : <path d="M74 150 Q100 178 126 150" stroke={C.ink} strokeWidth={7} fill="none" strokeLinecap="round" />}
      <ellipse cx={52} cy={140} rx={12} ry={7} fill="#ff8fa3" opacity={0.7} />
      <ellipse cx={148} cy={140} rx={12} ry={7} fill="#ff8fa3" opacity={0.7} />
    </svg>
  );
};

// chat bubble that pops in
export const Bubble: React.FC<{ at: number; side: "l" | "r"; text: string; y: number; bg?: string }> = ({ at, side, text, y, bg }) => {
  const s = useSp(at, 11, 170);
  const f = useCurrentFrame();
  if (f < at) return null;
  return (
    <div style={{ position: "absolute", top: y, [side === "l" ? "left" : "right"]: 70, transform: `scale(${s})`, transformOrigin: side === "l" ? "0% 100%" : "100% 100%" }}>
      <Sticker bg={bg || (side === "l" ? C.cream : C.yel)} r={40} style={{ padding: "26px 42px", fontFamily: HEAD, fontSize: 64, fontWeight: 800, lineHeight: 1.15, borderBottomLeftRadius: side === "l" ? 6 : 40, borderBottomRightRadius: side === "r" ? 6 : 40 }}>{text}</Sticker>
    </div>
  );
};

// phone mockup holding a real screenshot
export const Phone: React.FC<{ src: string; w?: number; style?: React.CSSProperties; children?: React.ReactNode }> = ({ src, w = 640, style, children }) => {
  const h = w * (1688 / 780);
  return (
    <div style={{ position: "absolute", width: w + 36, height: h + 36, borderRadius: 72, background: C.ink, padding: 18, boxShadow: `18px 18px 0 rgba(10,6,40,.55)`, ...style }}>
      <div style={{ position: "relative", width: w, height: h, borderRadius: 56, overflow: "hidden", background: C.bg2 }}>
        <Img src={staticFile(src)} style={{ width: "100%", height: "100%", objectFit: "cover" }} />
        {children}
      </div>
      <div style={{ position: "absolute", top: 34, left: "50%", marginLeft: -70, width: 140, height: 34, borderRadius: 30, background: C.ink }} />
    </div>
  );
};

// ---------- scenes ----------
const S1Hook: React.FC = () => {
  const f = useCurrentFrame();
  const s = useSp(4, 9, 120), q = useSp(16, 7, 160);
  return (
    <AbsoluteFill>
      <div style={{ position: "absolute", left: 90, top: 520, transform: `scale(${s}) rotate(${-6 + Math.sin(f / 12) * 1.5}deg)`, transformOrigin: "30% 80%" }}>
        <Sticker bg={C.yel} r={70} sh={18} style={{ padding: "50px 90px 60px", fontFamily: HEAD, fontSize: 230, fontWeight: 800, lineHeight: 1 }}>কে তুমি</Sticker>
        <div style={{ position: "absolute", left: 120, bottom: -70, width: 0, height: 0, borderLeft: "40px solid transparent", borderRight: "60px solid transparent", borderTop: `80px solid ${C.ink}` }} />
      </div>
      <div style={{ position: "absolute", right: 110, top: 360, fontFamily: HEAD, fontSize: 320, fontWeight: 800, color: C.red, WebkitTextStroke: `18px ${C.ink}`, paintOrder: "stroke fill", transform: `scale(${q}) rotate(${12 + Math.sin(f / 7) * 6}deg)`, textShadow: `12px 12px 0 ${C.ink}` }}>?</div>
      <div style={{ position: "absolute", left: 140, top: 1080, transform: `translateY(${(1 - useSp(26)) * 500}px)` }}><Blob size={260} mood="wow" /></div>
      <div style={{ position: "absolute", right: 150, top: 1130, transform: `translateY(${(1 - useSp(34)) * 500}px)` }}><Blob size={230} color="#c58bff" mood="happy" t={20} /></div>
      <Bubble at={44} side="l" text="হাই!" y={1500} />
      <Bubble at={56} side="r" text="কে তুমি?" y={1500} bg={C.mint} />
    </AbsoluteFill>
  );
};

const S2Title: React.FC = () => {
  const a = useSp(2, 10, 160), b = useSp(22, 10, 160), c = useSp(44, 12, 140);
  return (
    <AbsoluteFill style={{ alignItems: "center", justifyContent: "center", textAlign: "center" }}>
      <div style={{ fontFamily: HEAD, fontWeight: 800, fontSize: 190, color: "#fff", lineHeight: 1.05, transform: `translateX(${(1 - a) * -1200}px) rotate(-3deg)`, textShadow: `10px 10px 0 ${C.ink}`, WebkitTextStroke: `14px ${C.ink}`, paintOrder: "stroke fill" }}>অচেনা মানুষ,</div>
      <div style={{ fontFamily: HEAD, fontWeight: 800, fontSize: 210, color: C.yel, lineHeight: 1.1, transform: `scale(${b}) rotate(2deg)`, textShadow: `12px 12px 0 ${C.ink}`, WebkitTextStroke: `16px ${C.ink}`, paintOrder: "stroke fill", marginTop: 10 }}>চেনা আড্ডা।</div>
      <div style={{ marginTop: 70, transform: `scale(${c})` }}>
        <Sticker bg={C.cream} r={60} style={{ padding: "22px 54px", fontFamily: BODY, fontSize: 56 }}>লিংক খুললেই কারো সাথে আড্ডা শুরু</Sticker>
      </div>
    </AbsoluteFill>
  );
};

const S3Tap: React.FC = () => {
  const f = useCurrentFrame();
  const up = useSp(0, 14, 110);
  const tapAt = 40, tap = T(f, tapAt, tapAt + 14);
  const fx = 0.52 * 640, fy = 0.615 * 640 * (1688 / 780);
  const fingerIn = T(f, 18, 38);
  return (
    <AbsoluteFill>
      <div style={{ position: "absolute", top: 90, width: "100%", textAlign: "center", fontFamily: HEAD, fontWeight: 800, fontSize: 96, color: "#fff", textShadow: `8px 8px 0 ${C.ink}`, opacity: T(f, 4, 16) }}>
        এক ট্যাপেই <span style={{ color: C.yel }}>আড্ডা</span>
      </div>
      <Phone src="ketumi/_shots/home.jpg" style={{ left: 202, top: 290 + (1 - up) * 1400, transform: `rotate(${(1 - up) * 8}deg) scale(${1 - T(f, 70, 95) * 0.06})` }}>
        {/* tap ripple */}
        {f > tapAt && <div style={{ position: "absolute", left: fx - 140 * tap, top: fy - 140 * tap, width: 280 * tap, height: 280 * tap, borderRadius: 999, border: `8px solid ${C.white}`, opacity: 1 - tap }} />}
        {/* finger */}
        <div style={{ position: "absolute", left: fx - 30 + (1 - fingerIn) * 300, top: fy + 10 + (1 - fingerIn) * 400 + (f > tapAt && f < tapAt + 8 ? 14 : 0), opacity: f < 95 ? 1 : 0 }}>
          <svg width={120} height={150} viewBox="0 0 120 150"><path d="M40 20 a14 14 0 0 1 28 0 v50 l30 6 a14 14 0 0 1 12 16 l-8 44 H44 L14 92 a12 12 0 0 1 18 -14 l8 8 Z" fill="#ffd9b8" stroke={C.ink} strokeWidth={7} strokeLinejoin="round" /></svg>
        </div>
      </Phone>
      <Bubble at={62} side="l" text="হাই! কে তুমি?" y={1220} />
      <Bubble at={80} side="r" text="আগে তুমি বলো" y={1400} />
      <Bubble at={98} side="l" text="রাত জাগা পাখি" y={1580} bg={C.mint} />
    </AbsoluteFill>
  );
};

const FEATS = [
  { shot: "wall", tag: "কে বলল?", line: "নাম ছাড়া মনের কথা", bg: C.yel },
  { shot: "box", tag: "কে পাঠাল?", line: "সিক্রেট লিংকে গোপন মেসেজ", bg: C.mint },
  { shot: "me", tag: "কে আমি?", line: "মজার ক্যারেক্টার সার্টিফিকেট", bg: "#c58bff" },
  { shot: "games", tag: "আড্ডায় গেম", line: "কাটাকুটি · চার গুটি · লুডো", bg: C.red },
];
const FEAT_LEN = 45;
const S4Feats: React.FC = () => {
  const f = useCurrentFrame();
  return (
    <AbsoluteFill>
      {FEATS.map((it, i) => {
        const st = i * FEAT_LEN, lf = f - st;
        if (lf < -10 || lf > FEAT_LEN + 12) return null;
        const inX = (1 - T(lf, -6, 8)) * 1200, outX = T(lf, FEAT_LEN - 6, FEAT_LEN + 6) * -1200;
        const chip = spring({ frame: lf - 6, fps: 30, config: { damping: 10, stiffness: 170 } });
        return (
          <AbsoluteFill key={i}>
            <div style={{ position: "absolute", top: 110, width: "100%", display: "flex", flexDirection: "column", alignItems: "center", gap: 26, opacity: lf < 0 ? 0 : 1 - T(lf, FEAT_LEN - 6, FEAT_LEN) }}>
              <div style={{ transform: `scale(${chip}) rotate(${i % 2 ? 3 : -3}deg)` }}>
                <Sticker bg={it.bg} r={50} sh={14} style={{ padding: "14px 60px 22px", fontFamily: HEAD, fontWeight: 800, fontSize: 120 }}>{it.tag}</Sticker>
              </div>
              <div style={{ fontFamily: BODY, fontSize: 62, color: "#fff", textShadow: `5px 5px 0 ${C.ink}`, opacity: T(lf, 10, 20) }}>{it.line}</div>
            </div>
            <Phone src={`ketumi/_shots/${it.shot}.jpg`} w={600} style={{ left: 222 + inX + outX, top: 470, transform: `rotate(${(i % 2 ? 2 : -2) + (1 - T(lf, 0, 16)) * 10}deg)` }} />
          </AbsoluteFill>
        );
      })}
      {/* step dots */}
      <div style={{ position: "absolute", bottom: 60, width: "100%", display: "flex", justifyContent: "center", gap: 22 }}>
        {FEATS.map((_, i) => <div key={i} style={{ width: Math.floor(f / FEAT_LEN) === i ? 70 : 26, height: 26, borderRadius: 20, background: Math.floor(f / FEAT_LEN) === i ? C.yel : "rgba(255,255,255,.45)", border: `4px solid ${C.ink}` }} />)}
      </div>
    </AbsoluteFill>
  );
};

const S5Stamps: React.FC = () => {
  const items = [["নাম নাই", C.yel, -8], ["নম্বর নাই", C.mint, 5], ["লগইন নাই", C.red, -4]] as const;
  return (
    <AbsoluteFill style={{ alignItems: "center", justifyContent: "center", gap: 70 }}>
      {items.map(([t, bg, rot], i) => {
        const s = useSp(i * 12, 8, 200);
        return (
          <div key={i} style={{ transform: `scale(${3 - 2 * s}) rotate(${rot}deg)`, opacity: Math.min(1, s * 2) }}>
            <Sticker bg={bg} r={40} sh={16} style={{ padding: "24px 80px 34px", fontFamily: HEAD, fontWeight: 800, fontSize: 150, color: C.ink }}>{t}</Sticker>
          </div>
        );
      })}
    </AbsoluteFill>
  );
};

const S6Cta: React.FC = () => {
  const f = useCurrentFrame();
  const a = useSp(0, 10, 140), b = useSp(14, 12, 150), c = useSp(28);
  const pulse = 1 + Math.sin(f / 5) * 0.03;
  return (
    <AbsoluteFill style={{ alignItems: "center" }}>
      <div style={{ marginTop: 300, transform: `scale(${a}) rotate(-4deg)` }}>
        <Sticker bg={C.yel} r={70} sh={18} style={{ padding: "40px 80px 50px", fontFamily: HEAD, fontWeight: 800, fontSize: 130, lineHeight: 1 }}>কে তুমি?</Sticker>
      </div>
      <div style={{ marginTop: 90, transform: `scale(${b * pulse})` }}>
        <Sticker bg={C.cream} r={50} sh={16} style={{ padding: "26px 70px 30px", fontFamily: "Montserrat, sans-serif", fontWeight: 800, fontSize: 118, letterSpacing: -2 }}>ketumi.chat</Sticker>
      </div>
      <div style={{ marginTop: 60, fontFamily: HEAD, fontWeight: 800, fontSize: 92, color: "#fff", textShadow: `8px 8px 0 ${C.ink}`, opacity: c, transform: `translateY(${(1 - c) * 40}px)` }}>
        এখনই কাউকে <span style={{ color: C.yel }}>হাই</span> বলো
      </div>
      <div style={{ position: "absolute", bottom: 210, display: "flex", gap: 60, alignItems: "flex-end" }}>
        <div style={{ transform: `translateY(${(1 - useSp(20)) * 600}px)` }}><Blob size={230} mood="love" /></div>
        <div style={{ transform: `translateY(${(1 - useSp(28)) * 600}px)` }}><Blob size={200} color="#c58bff" mood="happy" t={15} /></div>
        <div style={{ transform: `translateY(${(1 - useSp(36)) * 600}px)` }}><Blob size={210} color="#ff9a6b" mood="wow" t={30} /></div>
      </div>
    </AbsoluteFill>
  );
};

// ---------- timeline ----------
const SC = [
  { C: S1Hook, from: 0, len: 80 },
  { C: S2Title, from: 80, len: 85 },
  { C: S3Tap, from: 165, len: 135 },
  { C: S4Feats, from: 300, len: FEATS.length * FEAT_LEN },
  { C: S5Stamps, from: 480, len: 60 },
  { C: S6Cta, from: 540, len: 90 },
];
const SFX: [number, string, number][] = [
  [4, "pop", 0.8], [16, "pop", 0.6], [44, "msg", 0.6], [56, "msg", 0.6],
  [80, "whoosh", 0.6], [102, "pop", 0.7],
  [165, "whoosh", 0.6], [205, "click", 0.9], [227, "msg", 0.6], [245, "msg", 0.6], [263, "msg", 0.6],
  ...FEATS.map((_, i) => [300 + i * FEAT_LEN, "whoosh", 0.5] as [number, string, number]),
  [480, "boom", 0.5], [492, "boom", 0.5], [504, "boom", 0.5],
  [540, "pop", 0.8], [554, "pop", 0.8],
];

export const KeTumiReel: React.FC = () => {
  const f = useCurrentFrame();
  return (
    <AbsoluteFill style={{ background: C.bg2 }}>
      <Sky />
      {SC.map(({ C: Comp, from, len }, i) => (
        <Sequence key={i} from={from} durationInFrames={len}>
          <AbsoluteFill style={{ opacity: interpolate(f - from, [0, 6, len - 6, len], [0, 1, 1, i === SC.length - 1 ? 1 : 0], clamp) }}><Comp /></AbsoluteFill>
        </Sequence>
      ))}
      <Audio src={staticFile("ketumi/music.mp3")} volume={(fr) => interpolate(fr, [0, 10, KETUMI_LEN - 40, KETUMI_LEN], [0, 0.55, 0.55, 0], clamp)} />
      {SFX.map(([at, name, v], i) => (
        <Sequence key={"s" + i} from={at} durationInFrames={40}><Audio src={staticFile(`ketumi/${name}.mp3`)} volume={v} /></Sequence>
      ))}
    </AbsoluteFill>
  );
};
