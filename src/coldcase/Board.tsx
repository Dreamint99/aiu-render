// Cold Case Board — the detective's evidence wall, layered on the usdoc engine (src/usdoc is NOT edited).
// Board shots (k: board | ccb | evbag | suspect | clues) are drawn here; every other shot kind is drawn by UsDoc underneath.
// Props are the usdoc film timeline (scripts/coldcase_make.py → public/usdoc/<id>/props.json).
import React from "react";
import { AbsoluteFill, Img, Sequence, continueRender, delayRender, staticFile, useCurrentFrame } from "remotion";
import { UsDoc, Film, Shot, A, AMBER, RED, INK, SERIF, SANS, MONO, ramp, io, eo, lerp, W, H, FPS } from "../usdoc/Engine";

export const MARKER = "CCMarker", HAND = "CCHand", TYPE = "CCType";
const BW = 3600, BH = 2000; // board size in board px
const STRING = "#c0141e", PAPER = "#efe9da", CARD = "#f3eedf", MANILA = "#d9bf86";
export const CB_KINDS = ["board", "ccb", "evbag", "suspect", "clues"];

let fontsAsked = false;
function loadFonts() {
  if (fontsAsked || typeof document === "undefined") return; fontsAsked = true;
  const h = delayRender("coldcase fonts", { timeoutInMilliseconds: 60000 });
  const F: [string, string, any?][] = [[MARKER, "coldcase/_fonts/PermanentMarker-Regular.ttf"], [HAND, "coldcase/_fonts/Caveat-VF.ttf", { weight: "400 700" }], [TYPE, "coldcase/_fonts/SpecialElite-Regular.ttf"]];
  Promise.all(F.map(([n, u, d]) => new FontFace(n, `url(${staticFile(u)})`, d).load().then((ff) => document.fonts.add(ff)).catch(() => {}))).then(() => continueRender(h));
}
const CX = (p: string) => staticFile(`coldcase/_fx/${p}`);

type Cam = [number, number, number];
function camAt(c: Cam[], t: number): Cam {
  if (!c || !c.length) return [BW / 2, BH / 2, 0.5];
  if (c.length === 1) return c[0];
  const seg = Math.min(c.length - 2, Math.floor(t * (c.length - 1))), lt = io(Math.min(1, t * (c.length - 1) - seg));
  const z = Math.exp(lerp(Math.log(c[seg][2]), Math.log(c[seg + 1][2]), lt));
  return [lerp(c[seg][0], c[seg + 1][0], lt), lerp(c[seg][1], c[seg + 1][1], lt), z];
}

// ---------------- items ----------------
export type Item = {
  id: string; k: string; x: number; y: number; w: number; rot?: number; at?: number | null; src?: string; iw?: number; ih?: number;
  title?: string; lines?: string[]; cap?: string; stamp?: { t: string; at?: number | null; col?: string }; pin?: string; grade?: string;
  bars?: [string, number, boolean?][]; unit?: string; marks?: [string, string][]; focus?: number; ink?: string; size?: number; dim?: boolean;
};
export function itemH(it: Item): number {
  const w = it.w;
  switch (it.k) {
    case "photo": case "doc": return w * ((it.ih || 3) / (it.iw || 4)) + (it.k === "photo" ? w * 0.08 : 0);
    case "polaroid": return (w * 0.88) * ((it.ih || 1) / (it.iw || 1)) * 0 + w * 1.18;
    case "card": return w * 0.6;
    case "note": return w;
    case "tag": return w * 0.16;
    case "chart": return w * 0.72;
    case "strip": return 240;
    default: return w * 0.6;
  }
}
const pinPoint = (it: Item): [number, number] => [it.x, it.y - itemH(it) / 2 + Math.min(26, it.w * 0.05)];
const GRADE: Record<string, string> = {
  archive: "contrast(1.05) saturate(0.7) sepia(0.18) brightness(0.95)", bw: "grayscale(1) contrast(1.1)", none: "none",
  cool: "contrast(1.06) saturate(0.7) hue-rotate(-6deg)",
};

const Pin: React.FC<{ x: number; y: number; col?: string; s?: number }> = ({ x, y, col, s = 1 }) => {
  if (col === "none") return null;
  const c = col === "blue" ? "#2d5fa8" : col === "yellow" ? "#e2b22a" : col === "white" ? "#e8e4da" : "#c81d25";
  const r = 15 * s;
  return <div style={{ position: "absolute", left: x - r, top: y - r, width: 2 * r, height: 2 * r, borderRadius: 99,
    background: `radial-gradient(circle at 35% 30%, rgba(255,255,255,0.85) 0 12%, ${c} 30%, rgba(0,0,0,0.55) 100%)`,
    boxShadow: `${6 * s}px ${10 * s}px ${10 * s}px rgba(0,0,0,0.55)` }} />;
};

const StampMark: React.FC<{ t: string; col?: string; p: number; size: number }> = ({ t, col, p, size }) => {
  const c = col || RED, sc = 2.1 - 1.1 * eo(Math.min(1, p)), a = Math.min(1, p * 3);
  return <div style={{ position: "absolute", left: "50%", top: "52%", transform: `translate(-50%,-50%) rotate(-12deg) scale(${sc})`, opacity: a * 0.92,
    border: `${size * 0.09}px solid ${c}`, padding: `${size * 0.12}px ${size * 0.32}px`, color: c, fontFamily: SANS, fontWeight: 900, fontSize: size,
    letterSpacing: size * 0.08, whiteSpace: "nowrap", mixBlendMode: "multiply", textTransform: "uppercase", lineHeight: 1,
    maskImage: `url(${CX("ink.png")})`, WebkitMaskImage: `url(${CX("ink.png")})`, maskSize: "cover", WebkitMaskSize: "cover" }}>{t}</div>;
};

const ItemBody: React.FC<{ id: string; it: Item; f: number; len: number }> = ({ id, it, f, len }) => {
  const w = it.w, h = itemH(it);
  const shadow = "0 18px 30px rgba(0,0,0,0.55), 0 4px 8px rgba(0,0,0,0.5)";
  const base: React.CSSProperties = { position: "absolute", left: 0, top: 0, width: w, height: h, boxShadow: shadow };
  switch (it.k) {
    case "photo": {
      const pad = w * 0.04;
      return <div style={{ ...base, background: "#ece7dc", padding: pad, boxSizing: "border-box" }}>
        <Img src={A(id, it.src!)} style={{ width: w - 2 * pad, height: h - 2 * pad, objectFit: "cover", display: "block", filter: GRADE[it.grade || "archive"] || it.grade }} />
        {it.cap ? <div style={{ position: "absolute", left: 0, right: 0, bottom: -w * 0.11, textAlign: "center", fontFamily: HAND, fontWeight: 700, fontSize: w * 0.085, color: "#f3eedf", textShadow: "0 2px 6px #000" }}>{it.cap}</div> : null}
      </div>;
    }
    case "doc":
      return <div style={{ ...base }}><Img src={A(id, it.src!)} style={{ width: w, height: h, display: "block", filter: "sepia(0.2) contrast(1.05) brightness(0.97)" }} /></div>;
    case "polaroid": {
      const pad = w * 0.06, ih = w - 2 * pad;
      return <div style={{ ...base, background: "#f1eee6", padding: pad, boxSizing: "border-box" }}>
        {it.src ? <Img src={A(id, it.src)} style={{ width: ih, height: ih, objectFit: "cover", display: "block", filter: GRADE[it.grade || "archive"] || it.grade }} />
          : <Silhouette w={ih} />}
        <div style={{ marginTop: w * 0.035, textAlign: "center", fontFamily: HAND, fontWeight: 700, fontSize: w * (it.size || 0.1), color: "#1d2a4a", lineHeight: 1.05 }}>{it.cap}</div>
      </div>;
    }
    case "card": {
      const fs = w * (it.size || 0.055);
      return <div style={{ ...base, background: CARD, backgroundImage: `linear-gradient(rgba(70,110,170,0.28) 1px, transparent 1px)`, backgroundSize: `100% ${fs * 1.55}px`, backgroundPosition: `0 ${w * 0.17}px`, padding: `${w * 0.05}px ${w * 0.07}px`, boxSizing: "border-box" }}>
        <div style={{ position: "absolute", left: 0, right: 0, top: w * 0.15, height: 2, background: "rgba(200,40,40,0.6)" }} />
        {it.title ? <div style={{ fontFamily: TYPE, fontSize: fs * 1.25, color: "#1b1a17", letterSpacing: 1, marginBottom: w * 0.05, whiteSpace: "nowrap" }}>{it.title}</div> : null}
        {(it.lines || []).map((l, i) => <div key={i} style={{ fontFamily: it.ink ? HAND : TYPE, fontWeight: it.ink ? 700 : 400, fontSize: it.ink ? fs * 1.3 : fs, color: it.ink || "#2a2824", lineHeight: 1.55, whiteSpace: "nowrap" }}>{l}</div>)}
      </div>;
    }
    case "note":
      return <div style={{ ...base, background: "linear-gradient(160deg, #f3dc5e 0%, #e9c943 100%)", padding: w * 0.09, boxSizing: "border-box", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", textAlign: "center",
        fontFamily: MARKER, fontSize: w * (it.size || 0.12), color: "#1a1a1a", lineHeight: 1.15 }}>{(it.lines || [it.title]).map((l, i) => <div key={i}>{l}</div>)}</div>;
    case "tag":
      return <div style={{ ...base, background: "#121212", display: "flex", alignItems: "center", justifyContent: "center", fontFamily: SANS, fontWeight: 700, fontSize: h * 0.52, letterSpacing: h * 0.12, color: "#f2f2f2", borderRadius: 4,
        textShadow: "0 -1px 0 rgba(255,255,255,0.35), 0 1px 0 rgba(0,0,0,0.9)", whiteSpace: "nowrap" }}>{it.title}</div>;
    case "chart": return <ChartCard it={it} f={f} />;
    case "strip": return <StripCard it={it} f={f} />;
    default: return null;
  }
};

const Silhouette: React.FC<{ w: number }> = ({ w }) => (
  <div style={{ width: w, height: w, background: "linear-gradient(#3a3d42, #1d1f22)", position: "relative", overflow: "hidden" }}>
    <div style={{ position: "absolute", left: w * 0.32, top: w * 0.16, width: w * 0.36, height: w * 0.42, borderRadius: "50%", background: "#0c0d0f" }} />
    <div style={{ position: "absolute", left: w * 0.14, top: w * 0.6, width: w * 0.72, height: w * 0.6, borderRadius: "45% 45% 0 0", background: "#0c0d0f" }} />
    <div style={{ position: "absolute", left: 0, right: 0, top: w * 0.2, textAlign: "center", fontFamily: SERIF, fontSize: w * 0.34, color: "rgba(240,235,225,0.75)" }}>?</div>
  </div>
);

/** bar chart on graph paper; bars grow in from the item's appear time */
const ChartCard: React.FC<{ it: Item; f: number }> = ({ it, f }) => {
  const w = it.w, h = itemH(it), bars = it.bars || [], mx = Math.max(...bars.map((b) => b[1]), 1);
  const t0 = it.at == null ? -999 : it.at * FPS;
  const gx = w * 0.1, gy = h * 0.22, gw = w * 0.82, gh = h * 0.56, bw = gw / Math.max(1, bars.length);
  return <div style={{ position: "absolute", left: 0, top: 0, width: w, height: h, background: "#f2efe6", boxShadow: "0 18px 30px rgba(0,0,0,0.55)",
    backgroundImage: "linear-gradient(rgba(60,120,170,0.18) 1px, transparent 1px), linear-gradient(90deg, rgba(60,120,170,0.18) 1px, transparent 1px)", backgroundSize: `${w / 30}px ${w / 30}px` }}>
    <div style={{ position: "absolute", left: gx, top: h * 0.05, fontFamily: TYPE, fontSize: w * 0.045, color: "#1b1a17", whiteSpace: "nowrap" }}>{it.title}</div>
    <div style={{ position: "absolute", left: gx, top: gy + gh, width: gw, height: 3, background: "#222" }} />
    {bars.map(([lab, v, hi], i) => {
      const p = ramp(f, t0 + 10 + i * 6, t0 + 34 + i * 6, io), bh = (v / mx) * gh * p;
      return <React.Fragment key={i}>
        <div style={{ position: "absolute", left: gx + i * bw + bw * 0.18, top: gy + gh - bh, width: bw * 0.64, height: bh, background: hi ? "rgba(192,20,30,0.82)" : "rgba(40,40,40,0.7)" }} />
        <div style={{ position: "absolute", left: gx + i * bw, width: bw, top: gy + gh - bh - w * 0.06, textAlign: "center", fontFamily: MARKER, fontSize: w * 0.04, color: hi ? "#b3121c" : "#222", opacity: p }}>{v}{it.unit || ""}</div>
        <div style={{ position: "absolute", left: gx + i * bw - bw * 0.1, width: bw * 1.2, top: gy + gh + w * 0.015, textAlign: "center", fontFamily: HAND, fontWeight: 700, fontSize: w * 0.036, color: "#222", lineHeight: 1 }}>{lab}</div>
      </React.Fragment>;
    })}
  </div>;
};

/** a paper timeline strip: marks [date, label]; focus index circled in red */
const StripCard: React.FC<{ it: Item; f: number }> = ({ it, f }) => {
  const w = it.w, h = itemH(it), m = it.marks || [], n = m.length, t0 = it.at == null ? -999 : it.at * FPS;
  const x = (i: number) => w * 0.06 + (n > 1 ? (i / (n - 1)) * w * 0.88 : w * 0.44);
  return <div style={{ position: "absolute", left: 0, top: 0, width: w, height: h, background: PAPER, boxShadow: "0 14px 24px rgba(0,0,0,0.5)" }}>
    <div style={{ position: "absolute", left: w * 0.04, right: w * 0.04, top: h * 0.5, height: 3, background: "#2a2824" }} />
    {m.map(([d, l], i) => {
      const a = ramp(f, t0 + 6 + i * 5, t0 + 20 + i * 5), on = it.focus === i;
      return <div key={i} style={{ position: "absolute", left: x(i), top: 0, height: h, opacity: a }}>
        <div style={{ position: "absolute", left: -6, top: h * 0.5 - 6, width: 12, height: 12, borderRadius: 9, background: on ? "#b3121c" : "#2a2824" }} />
        <div style={{ position: "absolute", left: -150, width: 300, top: h * 0.1, textAlign: "center", fontFamily: TYPE, fontSize: h * 0.2, color: on ? "#b3121c" : "#1b1a17" }}>{d}</div>
        <div style={{ position: "absolute", left: -150, width: 300, top: h * 0.6, textAlign: "center", fontFamily: HAND, fontWeight: 700, fontSize: h * 0.2, color: "#1d2a4a", lineHeight: 1 }}>{l}</div>
        {on ? <div style={{ position: "absolute", left: -w * 0.045, top: h * 0.05, width: w * 0.09, height: h * 0.9, border: "4px solid #b3121c", borderRadius: "50%", transform: "rotate(-4deg)" }} /> : null}
      </div>;
    })}
  </div>;
};

// ---------------- the board shot ----------------
const BoardShot: React.FC<{ id: string; s: Shot; f: number }> = ({ id, s, f }) => {
  const len = s.dur + (s.ovl || 0), t = Math.min(1, Math.max(0, f / len));
  const [cx, cy, z] = camAt(s.cam, t);
  const items: Item[] = s.items || [], byId: Record<string, Item> = {};
  for (const it of items) byId[it.id] = it;
  const appear = (it: Item) => (it.at == null ? 1 : ramp(f, it.at * FPS, it.at * FPS + 12, eo));
  const tx = W / 2 - cx * z, ty = H / 2 - cy * z;
  const focus: string[] = s.focus ? (Array.isArray(s.focus) ? s.focus : [s.focus]) : [];
  return (
    <AbsoluteFill style={{ background: "#050505", overflow: "hidden" }}>
      <div style={{ position: "absolute", left: 0, top: 0, width: BW, height: BH, transformOrigin: "0 0", transform: `translate(${tx}px, ${ty}px) scale(${z})` }}>
        {/* frame + cork */}
        <div style={{ position: "absolute", left: -70, top: -70, width: BW + 140, height: BH + 140, background: "linear-gradient(135deg, #3a2414, #22150b 60%, #2c1c10)", boxShadow: "0 0 0 2px #120b05, inset 0 0 40px rgba(0,0,0,0.8)" }} />
        <Img src={CX("cork.jpg")} style={{ position: "absolute", left: 0, top: 0, width: BW, height: BH, objectFit: "cover", filter: "brightness(0.62) saturate(0.85)" }} />
        <div style={{ position: "absolute", left: 0, top: 0, width: BW, height: BH, boxShadow: "inset 0 0 60px rgba(0,0,0,0.85)" }} />
        {items.map((it) => {
          const a = appear(it); if (a <= 0) return null;
          const h = itemH(it), dim = (focus.length && !focus.includes(it.id)) || it.dim;
          const sp = it.stamp, sa = sp ? (sp.at == null ? 1 : ramp(f, sp.at * FPS, sp.at * FPS + 7, io)) : 0;
          return <div key={it.id} style={{ position: "absolute", left: it.x - it.w / 2, top: it.y - h / 2, width: it.w, height: h,
            transform: `translateY(${(1 - a) * -40}px) rotate(${it.rot ?? 0}deg) scale(${1 + (1 - a) * 0.12})`, opacity: a,
            filter: dim ? "brightness(0.45) saturate(0.6)" : undefined, transition: "none" }}>
            <ItemBody id={id} it={it} f={f} len={len} />
            {sp && sa > 0 ? <StampMark t={sp.t} col={sp.col} p={sa} size={Math.min(it.w * 0.13, 70)} /> : null}
          </div>;
        })}
        <svg width={BW} height={BH} style={{ position: "absolute", left: 0, top: 0, overflow: "visible" }}>
          <defs><filter id="sh" x="-5%" y="-5%" width="110%" height="110%"><feDropShadow dx="5" dy="9" stdDeviation="4" floodColor="#000" floodOpacity="0.6" /></filter></defs>
          {(s.strings || []).map((st: any, i: number) => {
            const A1 = byId[st.a], B1 = byId[st.b]; if (!A1 || !B1) return null;
            const ready = Math.min(appear(A1), appear(B1)); if (ready < 1) return null;
            const [x1, y1] = pinPoint(A1), [x2, y2] = pinPoint(B1), d = Math.hypot(x2 - x1, y2 - y1);
            const p = st.at == null ? 1 : ramp(f, st.at * FPS, st.at * FPS + Math.max(14, d / 40), io);
            const mx = (x1 + x2) / 2, my = (y1 + y2) / 2 + d * 0.06, L = d * 1.02;
            return <path key={i} d={`M${x1},${y1} Q${mx},${my} ${x2},${y2}`} fill="none" stroke={st.col || STRING} strokeWidth={st.wd || 5} strokeLinecap="round"
              strokeDasharray={L} strokeDashoffset={L * (1 - p)} filter="url(#sh)" opacity={0.95} />;
          })}
        </svg>
        {items.map((it) => {
          const a = appear(it); if (a < 0.6 || ["tag", "strip"].includes(it.k) && !it.pin) return null;
          const [px, py] = pinPoint(it);
          return <Pin key={"p" + it.id} x={px} y={py + (1 - a) * -40} col={it.pin} s={Math.max(0.8, Math.min(1.6, it.w / 420))} />;
        })}
      </div>
      {/* desk-lamp light: warm pool in the middle, dark falloff */}
      <AbsoluteFill style={{ background: "radial-gradient(ellipse 62% 70% at 50% 46%, rgba(255,190,110,0.10) 0%, rgba(0,0,0,0) 45%, rgba(0,0,0,0.72) 100%)", mixBlendMode: "normal" }} />
      {s.clue ? <ClueHud c={s.clue} f={f} /> : null}
      {s.note ? <div style={{ position: "absolute", left: 110, bottom: 96, fontFamily: SANS, fontSize: 22, letterSpacing: 6, color: "rgba(255,255,255,0.85)", textTransform: "uppercase", textShadow: "0 2px 14px rgba(0,0,0,0.9)", opacity: ramp(f, 6, 22) }}>
        <span style={{ display: "inline-block", width: 8, height: 8, background: AMBER, borderRadius: 9, marginRight: 14, verticalAlign: "middle" }} />{s.note}</div> : null}
    </AbsoluteFill>
  );
};

/** clue counter: CLUES 04/10 with segments; c = {n, of, at?(s, when segment n fills), label?} */
const ClueHud: React.FC<{ c: any; f: number }> = ({ c, f }) => {
  const at = c.at == null ? -999 : c.at * FPS, p = ramp(f, at, at + 10, eo), cur = p >= 0.5 ? c.n : c.n - 1;
  const flash = c.at == null ? 0 : Math.max(0, 1 - Math.abs(f - at - 6) / 14);
  return <div style={{ position: "absolute", right: 60, top: 48, textAlign: "right", opacity: ramp(f, 2, 16), background: "rgba(6,6,6,0.72)", padding: "14px 22px 16px", borderRadius: 6, boxShadow: "0 10px 30px rgba(0,0,0,0.6)", border: "1px solid rgba(232,176,75,0.25)" }}>
    <div style={{ fontFamily: SANS, fontSize: 15, letterSpacing: 6, color: "rgba(243,239,230,0.6)" }}>CLUES</div>
    <div style={{ fontFamily: MONO, fontSize: 40, color: "#f3efe6", marginTop: 4, textShadow: `0 0 ${18 * flash}px rgba(232,176,75,${flash})` }}>{String(Math.max(0, cur)).padStart(2, "0")}<span style={{ color: "rgba(243,239,230,0.4)" }}> / {String(c.of).padStart(2, "0")}</span></div>
    <div style={{ display: "flex", gap: 5, justifyContent: "flex-end", marginTop: 10 }}>
      {Array.from({ length: c.of }).map((_, i) => <div key={i} style={{ width: 20, height: 7, background: i < c.n - 1 ? AMBER : i === c.n - 1 ? `rgba(232,176,75,${c.at == null ? 1 : p})` : "rgba(243,239,230,0.18)" }} />)}
    </div>
    {c.label ? <div style={{ fontFamily: SANS, fontSize: 18, letterSpacing: 3, color: AMBER, marginTop: 12, textTransform: "uppercase", opacity: c.at == null ? 1 : ramp(f, at + 6, at + 20) }}>{c.label}</div> : null}
  </div>;
};

// ---------------- full-screen board pieces ----------------
const CorkBg: React.FC<{ dim?: number }> = ({ dim = 0.5 }) => <>
  <Img src={CX("cork.jpg")} style={{ position: "absolute", left: -40, top: -40, width: W + 80, height: H + 80, objectFit: "cover", filter: `brightness(${dim}) saturate(0.85)` }} />
  <AbsoluteFill style={{ background: "radial-gradient(ellipse 60% 70% at 50% 45%, rgba(0,0,0,0) 0%, rgba(0,0,0,0.78) 100%)" }} />
</>;

/** series opener: COLD CASE BOARD + case file line */
const Opener: React.FC<{ s: Shot; f: number }> = ({ s, f }) => {
  const len = s.dur, z = 1 + 0.05 * (f / len), out = 1 - ramp(f, len - 20, len - 2, io), line = ramp(f, 26, 60, io);
  return <AbsoluteFill style={{ background: "#000", overflow: "hidden", opacity: out }}>
    <AbsoluteFill style={{ transform: `scale(${z})` }}><CorkBg dim={0.42} /></AbsoluteFill>
    <AbsoluteFill style={{ alignItems: "center", justifyContent: "center" }}>
      <div style={{ fontFamily: SANS, fontSize: 20, letterSpacing: 12, color: AMBER, opacity: ramp(f, 4, 22) }}>CASE UNSEALED PRESENTS</div>
      <div style={{ marginTop: 34, background: "#121212", padding: "22px 46px", transform: `rotate(-1.5deg) translateY(${(1 - ramp(f, 8, 22, eo)) * -40}px)`, opacity: ramp(f, 8, 18), boxShadow: "0 20px 40px rgba(0,0,0,0.7)" }}>
        <div style={{ fontFamily: SANS, fontWeight: 800, fontSize: 104, letterSpacing: 22, color: "#f2f2f2", textShadow: "0 -2px 0 rgba(255,255,255,0.3), 0 2px 0 #000", whiteSpace: "nowrap" }}>COLD CASE BOARD</div>
      </div>
      <svg width={900} height={30} style={{ marginTop: 26 }}><path d="M10,10 Q450,30 890,10" stroke={STRING} strokeWidth={5} fill="none" strokeDasharray={900} strokeDashoffset={900 * (1 - line)} /></svg>
      <div style={{ marginTop: 26, fontFamily: TYPE, fontSize: 36, color: "#efe9da", letterSpacing: 3, opacity: ramp(f, 40, 60) }}>{s.file}</div>
      <div style={{ marginTop: 14, fontFamily: SANS, fontSize: 22, letterSpacing: 6, color: "rgba(243,239,230,0.6)", textTransform: "uppercase", opacity: ramp(f, 50, 70) }}>{s.sub}</div>
    </AbsoluteFill>
  </AbsoluteFill>;
};

/** evidence bag close-up: s.src image inside a sealed bag with a typed label (ev = {item, case, date, desc}) */
const EvBag: React.FC<{ id: string; s: Shot; f: number }> = ({ id, s, f }) => {
  const len = s.dur + (s.ovl || 0), t = Math.min(1, f / len), z = (s.z0 || 1.0) + (s.z1 ?? 0.08) * io(t), ev = s.ev || {};
  const bw = 900, bh = 1000, iw = s.iw || 4, ih = s.ih || 3, box = 720, sc = Math.min(box / iw, 560 / ih), pw = iw * sc, ph = ih * sc;
  const rows: [string, string][] = [["ITEM", ev.item], ["CASE", ev.case], ["DATE", ev.date], ["DESCRIPTION", ev.desc]].filter((r) => r[1]) as [string, string][];
  return <AbsoluteFill style={{ background: "radial-gradient(ellipse at 45% 40%, #2b2d30 0%, #131416 70%, #08090a 100%)", overflow: "hidden" }}>
    <AbsoluteFill style={{ backgroundImage: "repeating-linear-gradient(115deg, rgba(255,255,255,0.018) 0 2px, transparent 2px 9px)" }} />
    <div style={{ position: "absolute", left: W / 2 - bw / 2 - 260, top: H / 2 - bh / 2 + 20, width: bw, height: bh, transform: `scale(${z}) rotate(${s.rot ?? -3}deg)`, transformOrigin: "50% 50%" }}>
      <div style={{ position: "absolute", inset: 0, borderRadius: 18, background: "rgba(225,232,238,0.10)", border: "2px solid rgba(255,255,255,0.22)", boxShadow: "0 40px 90px rgba(0,0,0,0.7)" }} />
      <div style={{ position: "absolute", left: 0, right: 0, top: 34, height: 16, background: "linear-gradient(#d23a3a, #8e1d1d)", opacity: 0.9 }} />
      <div style={{ position: "absolute", left: 0, right: 0, top: 58, height: 5, background: "rgba(255,255,255,0.25)" }} />
      <div style={{ position: "absolute", left: bw / 2 - pw / 2, top: 110 + (560 - ph) / 2, width: pw, height: ph, boxShadow: "0 10px 30px rgba(0,0,0,0.5)" }}>
        {s.src ? <Img src={A(id, s.src)} style={{ width: pw, height: ph, display: "block", filter: (GRADE[s.grade || "archive"] || s.grade) + " brightness(0.92)" }} /> : null}
      </div>
      {/* plastic sheen */}
      <div style={{ position: "absolute", inset: 0, borderRadius: 18, background: `linear-gradient(${120 + t * 12}deg, rgba(255,255,255,0) 30%, rgba(255,255,255,0.16) 42%, rgba(255,255,255,0) 52%, rgba(255,255,255,0.07) 70%, rgba(255,255,255,0) 80%)` }} />
      <div style={{ position: "absolute", left: 60, right: 60, bottom: 50, height: 250, background: "#f4f1ea", padding: "18px 26px", boxSizing: "border-box", boxShadow: "0 4px 10px rgba(0,0,0,0.3)" }}>
        <div style={{ fontFamily: SANS, fontWeight: 900, fontSize: 30, letterSpacing: 10, color: RED, borderBottom: `3px solid ${RED}`, paddingBottom: 8 }}>EVIDENCE</div>
        {rows.map(([k, v], i) => <div key={k} style={{ display: "flex", marginTop: 10, opacity: ramp(f, 10 + i * 8, 24 + i * 8) }}>
          <div style={{ width: 190, fontFamily: SANS, fontSize: 16, letterSpacing: 3, color: "#555", paddingTop: 5 }}>{k}</div>
          <div style={{ fontFamily: TYPE, fontSize: 25, color: "#1b1a17", whiteSpace: "nowrap" }}>{v}</div></div>)}
      </div>
    </div>
    <div style={{ position: "absolute", left: 1290, top: 300, width: 520 }}>
      <div style={{ fontFamily: SANS, fontSize: 16, letterSpacing: 6, color: AMBER, opacity: ramp(f, 6, 22) }}>{s.head || "EXHIBIT"}</div>
      <div style={{ width: 46 * ramp(f, 8, 30), height: 2, background: AMBER, margin: "16px 0 26px" }} />
      <div style={{ fontFamily: SERIF, fontSize: 54, lineHeight: 1.18, color: "#f3efe6", opacity: ramp(f, 14, 36), transform: `translateY(${(1 - ramp(f, 14, 40)) * 12}px)` }}>{s.title}</div>
      {s.sub ? <div style={{ fontFamily: SANS, fontSize: 24, lineHeight: 1.45, color: "rgba(243,239,230,0.66)", marginTop: 22, opacity: ramp(f, 24, 46) }}>{s.sub}</div> : null}
    </div>
  </AbsoluteFill>;
};

/** suspect card in a manila file: photo (or silhouette) + rows; stamp slams at stampAt (0..1 of shot) */
const Suspect: React.FC<{ id: string; s: Shot; f: number }> = ({ id, s, f }) => {
  const len = s.dur + (s.ovl || 0), t = Math.min(1, f / len), z = 1 + 0.05 * io(t);
  const rows: [string, string][] = s.rows || [], sa = s.stamp2 ? ramp(f, (s.stampAt ?? 0.6) * len, (s.stampAt ?? 0.6) * len + 7, io) : 0;
  return <AbsoluteFill style={{ background: "#000", overflow: "hidden" }}>
    <CorkBg dim={0.32} />
    <div style={{ position: "absolute", left: 230, top: 150, width: 1460, height: 790, transform: `scale(${z}) rotate(-1deg)`, transformOrigin: "50% 50%" }}>
      <div style={{ position: "absolute", left: 60, top: -46, width: 360, height: 70, background: MANILA, borderRadius: "14px 14px 0 0" }} />
      <div style={{ position: "absolute", inset: 0, background: MANILA, boxShadow: "0 40px 90px rgba(0,0,0,0.75)", backgroundImage: "linear-gradient(rgba(0,0,0,0.03), rgba(0,0,0,0.08))" }} />
      <div style={{ position: "absolute", left: 80, top: -30, fontFamily: TYPE, fontSize: 30, color: "#3a2a10" }}>{s.file || "SUSPECT FILE"}</div>
      <div style={{ position: "absolute", left: 70, top: 70, width: 520, height: 640, background: "#ece7dc", padding: 18, boxSizing: "border-box", transform: "rotate(-2deg)", boxShadow: "0 16px 30px rgba(0,0,0,0.45)" }}>
        {s.src ? <Img src={A(id, s.src)} style={{ width: 484, height: 604, objectFit: "cover", objectPosition: s.pos || "50% 30%", filter: GRADE[s.grade || "bw"] || s.grade }} /> : <Silhouette w={484} />}
      </div>
      <Pin x={330} y={86} col="red" s={1.3} />
      <div style={{ position: "absolute", left: 680, top: 80, right: 70 }}>
        <div style={{ fontFamily: SANS, fontSize: 18, letterSpacing: 6, color: "#6b4f1d", opacity: ramp(f, 4, 18) }}>{s.kicker || "PERSON OF INTEREST"}</div>
        <div style={{ fontFamily: TYPE, fontSize: 64, color: "#1b1a17", marginTop: 16, lineHeight: 1.05, opacity: ramp(f, 8, 24) }}>{s.name}</div>
        <div style={{ width: 600, height: 2, background: "rgba(60,40,10,0.45)", margin: "26px 0 18px" }} />
        {rows.map(([k, v], i) => <div key={i} style={{ display: "flex", marginBottom: 16, opacity: ramp(f, 16 + i * 8, 30 + i * 8) }}>
          <div style={{ width: 210, fontFamily: SANS, fontSize: 18, letterSpacing: 3, color: "#6b4f1d", paddingTop: 6 }}>{k}</div>
          <div style={{ flex: 1, fontFamily: TYPE, fontSize: 30, color: "#1b1a17", lineHeight: 1.25 }}>{v}</div></div>)}
      </div>
      {s.stamp2 && sa > 0 ? <div style={{ position: "absolute", left: 640, top: 470, width: 700, height: 260 }}><StampMark t={s.stamp2} col={s.stampCol} p={sa} size={92} /></div> : null}
    </div>
  </AbsoluteFill>;
};

/** full-screen clue tally: rows of clue cards; the last one is new (typed, ticked) and the counter steps up */
const Clues: React.FC<{ s: Shot; f: number }> = ({ s, f }) => {
  const list: string[] = s.list || [], n = list.length, of = s.of || n, newAt = 18;
  const flash = Math.max(0, 1 - Math.abs(f - newAt - 18) / 18);
  return <AbsoluteFill style={{ background: "#000", overflow: "hidden" }}>
    <CorkBg dim={0.3} />
    <div style={{ position: "absolute", left: 170, top: 150, width: 1000 }}>
      {list.map((l, i) => {
        const isNew = i === n - 1, a = isNew ? ramp(f, newAt, newAt + 12, eo) : 1, typed = isNew ? Math.floor(Math.max(0, Math.min(l.length, (f - newAt - 8) / 1.1))) : l.length;
        const show = isNew ? l.slice(0, typed) : l;
        return <div key={i} style={{ display: "flex", alignItems: "center", height: Math.min(104, 780 / Math.max(n, 1)), marginBottom: 12, opacity: (isNew ? a : 0.72), transform: `translateX(${(1 - a) * -30}px) rotate(${(i % 2 ? 0.6 : -0.5)}deg)` }}>
          <div style={{ width: 64, fontFamily: MONO, fontSize: 30, color: isNew ? AMBER : "rgba(243,239,230,0.55)" }}>{String(i + 1).padStart(2, "0")}</div>
          <div style={{ background: CARD, padding: "14px 26px", fontFamily: TYPE, fontSize: Math.min(44, 560 / Math.max(n, 1) + 14), color: "#1b1a17", boxShadow: "0 10px 20px rgba(0,0,0,0.5)", whiteSpace: "nowrap" }}>{show}</div>
          {(!isNew || f > newAt + 8 + l.length * 1.1 + 4) ? <div style={{ marginLeft: 22, fontFamily: MARKER, fontSize: 46, color: "#d8262f" }}>✓</div> : null}
        </div>;
      })}
    </div>
    <div style={{ position: "absolute", right: 170, top: 330, textAlign: "right" }}>
      <div style={{ fontFamily: SANS, fontSize: 22, letterSpacing: 8, color: "rgba(243,239,230,0.6)" }}>CLUES ON THE BOARD</div>
      <div style={{ fontFamily: SERIF, fontWeight: 300, fontSize: 210, color: "#f3efe6", lineHeight: 1, marginTop: 16, textShadow: `0 0 ${40 * flash}px rgba(232,176,75,${0.8 * flash})` }}>
        {String(f >= newAt + 18 ? n : n - 1).padStart(2, "0")}<span style={{ fontSize: 90, color: "rgba(243,239,230,0.35)" }}>/{of}</span></div>
      <div style={{ display: "flex", gap: 8, justifyContent: "flex-end", marginTop: 22 }}>
        {Array.from({ length: of }).map((_, i) => <div key={i} style={{ width: 34, height: 10, background: i < n - 1 || (i === n - 1 && f >= newAt + 18) ? AMBER : "rgba(243,239,230,0.18)" }} />)}
      </div>
      {s.sub ? <div style={{ fontFamily: SANS, fontSize: 24, letterSpacing: 4, color: AMBER, marginTop: 26, textTransform: "uppercase", opacity: ramp(f, newAt + 20, newAt + 36) }}>{s.sub}</div> : null}
    </div>
  </AbsoluteFill>;
};

const CBView: React.FC<{ id: string; s: Shot }> = ({ id, s }) => {
  const f = useCurrentFrame();
  switch (s.k) {
    case "board": return <BoardShot id={id} s={s} f={f} />;
    case "ccb": return <Opener s={s} f={f} />;
    case "evbag": return <EvBag id={id} s={s} f={f} />;
    case "suspect": return <Suspect id={id} s={s} f={f} />;
    case "clues": return <Clues s={s} f={f} />;
    default: return null;
  }
};

/** board-layer finish: fade in / out (dissolve over the next usdoc shot), grain, seal bug, label/credit/lower third */
const Layer: React.FC<{ id: string; s: Shot; film: Film }> = ({ id, s, film }) => {
  const f = useCurrentFrame(), len = s.dur + (s.ovl || 0);
  const o = (s.fin ? ramp(f, 0, s.fin, io) : 1) * (s.ovl ? 1 - ramp(f, s.dur, len, io) : 1) * (s.fout ? 1 - ramp(f, len - s.fout, len, io) : 1);
  const ox = ((s.from + f) * 137) % 512, oy = ((s.from + f) * 251) % 512;
  const lab = ramp(f, 4, 20) * (1 - ramp(f, s.dur - 10, s.dur));
  const ltA = ramp(f, 14, 32) * (1 - ramp(f, Math.min(s.dur - 8, 150), Math.min(s.dur, 168)));
  const seal = s.k !== "ccb" && (film as any).brand !== false && s.from + f >= 90;
  return <AbsoluteFill style={{ opacity: o }}>
    <CBView id={id} s={s} />
    <AbsoluteFill style={{ backgroundImage: `url(${staticFile("usdoc/_fx/grain.png")})`, backgroundPosition: `${ox}px ${oy}px`, opacity: 0.08, mixBlendMode: "overlay" }} />
    {seal ? <Img src={staticFile("usdoc/_fx/brand_seal.png")} style={{ position: "absolute", left: 50, top: 42, width: 58, height: 58, opacity: 0.72, filter: "drop-shadow(0 2px 8px rgba(0,0,0,0.8))" }} /> : null}
    {s.label ? <div style={{ position: "absolute", right: 90, top: 70, opacity: lab * 0.8, fontFamily: SANS, fontSize: 16, letterSpacing: 4, color: "rgba(255,255,255,0.75)", textTransform: "uppercase", textShadow: "0 1px 10px rgba(0,0,0,0.9)" }}>{s.label}</div> : null}
    {s.credit ? <div style={{ position: "absolute", right: 90, bottom: 52, opacity: lab * 0.62, fontFamily: SANS, fontSize: 15, letterSpacing: 1, color: "rgba(255,255,255,0.8)", textShadow: "0 1px 8px rgba(0,0,0,0.95)" }}>{s.credit}</div> : null}
    {s.lt ? <div style={{ position: "absolute", left: 110, bottom: 120, opacity: ltA }}>
      <div style={{ width: 46, height: 2, background: AMBER, marginBottom: 16 }} />
      <div style={{ fontFamily: SANS, fontWeight: 600, fontSize: 38, color: "#fff", textShadow: "0 2px 18px rgba(0,0,0,0.8)" }}>{s.lt[0]}</div>
      <div style={{ fontFamily: SANS, fontSize: 24, color: "rgba(255,255,255,0.72)", marginTop: 6, textShadow: "0 2px 14px rgba(0,0,0,0.8)" }}>{s.lt[1]}</div></div> : null}
  </AbsoluteFill>;
};

export const ColdCase: React.FC<{ film: Film }> = ({ film }) => {
  loadFonts();
  return (
    <AbsoluteFill style={{ background: "#000" }}>
      <UsDoc film={film} />
      {film.shots.map((s, i) => CB_KINDS.includes(s.k) ? (
        <Sequence key={"cb" + i} from={s.from} durationInFrames={Math.max(1, s.dur + (s.ovl || 0))} layout="none">
          <Layer id={film.id} s={s} film={film} />
        </Sequence>) : null)}
    </AbsoluteFill>
  );
};
