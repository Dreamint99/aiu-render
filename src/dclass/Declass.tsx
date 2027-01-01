// Declassified layer for Case Unsealed films (style spec: work/dclass/SPEC.md).
// Renders the usdoc engine film underneath (all its shot kinds, audio, grain, seal) and draws the dc_* shot kinds and the
// overlays (ink stamps, document ticker) on top. The usdoc engine itself is untouched.
import React from "react";
import { AbsoluteFill, Img, Sequence, continueRender, delayRender, interpolate, staticFile, useCurrentFrame } from "remotion";
import { Crt, NetHops, Printer } from "./Hack";
import { A, AMBER, FPS, Film, H, INK, MONO, PAPER, RED, SANS, SERIF, Shot, UsDoc, W, coverPlace, eo, io, kbAt, lerp, ramp } from "../usdoc/Engine";

const TYPE = "DcType", STAMPF = "DcStamp";
const INKRED = "#b3241c", MANILA = "#c8a465", MANILA_D = "#a9853f";
const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const HIDE_SEAL = ["dc_open", "dc_title", "dc_chapter"];

let fontsAsked = false;
function loadDcFonts() {
  if (fontsAsked || typeof document === "undefined") return; fontsAsked = true;
  const h = delayRender("dclass fonts", { timeoutInMilliseconds: 60000 });
  Promise.all([[TYPE, "usdoc/_dc/SpecialElite.ttf"], [STAMPF, "usdoc/_dc/Anton.ttf"]].map(([n, u]) =>
    new FontFace(n, `url(${staticFile(u)})`).load().then((ff) => document.fonts.add(ff)).catch(() => {}))).then(() => continueRender(h));
}

// ---------------- shared pieces ----------------
const Desk: React.FC<{ children?: React.ReactNode }> = ({ children }) => (
  <AbsoluteFill style={{ background: "radial-gradient(ellipse at 50% 42%, #2b2721 0%, #15130f 68%, #0a0908 100%)", overflow: "hidden" }}>
    <AbsoluteFill style={{ backgroundImage: `url(${staticFile("usdoc/_fx/grain.png")})`, opacity: 0.18, mixBlendMode: "overlay" }} />
    {children}
  </AbsoluteFill>
);
const Vignette: React.FC = () => <AbsoluteFill style={{ background: "radial-gradient(ellipse at 50% 50%, rgba(0,0,0,0) 55%, rgba(0,0,0,0.55) 100%)", pointerEvents: "none" }} />;
const Grain: React.FC<{ f: number }> = ({ f }) => (
  <AbsoluteFill style={{ backgroundImage: `url(${staticFile("usdoc/_fx/grain.png")})`, backgroundPosition: `${(f * 137) % 512}px ${(f * 251) % 512}px`, opacity: 0.07, mixBlendMode: "overlay", pointerEvents: "none" }} />
);

/** ink stamp: slams in at frame `at` (scale 1.5 → 1, a small shake of the paper is left to the parent) */
export const InkStamp: React.FC<{ text: string; f: number; at: number; size?: number; rot?: number; col?: string; strike?: number }> = ({ text, f, at, size = 64, rot = -8, col, strike }) => {
  if (f < at) return null;
  const k = ramp(f, at, at + 5, eo), c = col === "blue" ? "#2a4f9a" : col === "black" ? "#1d1b18" : INKRED;
  return (
    <div style={{ transform: `translate(-50%,-50%) rotate(${rot}deg) scale(${lerp(1.55, 1, k)})`, opacity: Math.min(1, k * 1.6) * 0.86, position: "absolute", left: 0, top: 0, whiteSpace: "nowrap",
      WebkitMaskImage: `url(${staticFile("usdoc/_fx/grain.png")})`, WebkitMaskSize: "300px 300px", maskImage: `url(${staticFile("usdoc/_fx/grain.png")})`, maskSize: "300px 300px" } as any}>
      <div style={{ border: `${Math.max(3, size * 0.07)}px solid ${c}`, padding: `${size * 0.12}px ${size * 0.32}px`, outline: `${Math.max(1.5, size * 0.025)}px solid ${c}`, outlineOffset: -size * 0.16,
        fontFamily: STAMPF, fontSize: size, letterSpacing: size * 0.08, color: c, lineHeight: 1, position: "relative" }}>
        {text}
        {strike !== undefined && f >= strike ? <div style={{ position: "absolute", left: -10, width: `calc(${ramp(f, strike, strike + 6) * 100}% + 20px)`, top: "46%", height: size * 0.09, background: c }} /> : null}
      </div>
    </div>
  );
};

/** a black redaction bar that can peel away (tape pulled to the right) */
const Bar: React.FC<{ f: number; peelAt?: number; style: React.CSSProperties }> = ({ f, peelAt, style }) => {
  const p = peelAt === undefined ? 0 : ramp(f, peelAt, peelAt + 14, io);
  if (p >= 1) return null;
  return <div style={{ position: "absolute", background: "#0d0d0c", boxShadow: p > 0 ? `0 ${6 * p}px ${10 * p}px rgba(0,0,0,0.35)` : "none",
    transformOrigin: "100% 50%", transform: `scaleX(${1 - p}) translateY(${-4 * Math.sin(p * Math.PI)}px) rotate(${1.2 * p}deg)`, ...style }} />;
};

/** folder tab label pinned top-left (next to the seal) */
const Tab: React.FC<{ text: string; f: number }> = ({ text, f }) => (
  <div style={{ position: "absolute", left: 130, top: 46, opacity: ramp(f, 4, 18), transform: `translateY(${(1 - ramp(f, 4, 20)) * -12}px)` }}>
    <div style={{ background: MANILA, color: "#2a2014", fontFamily: TYPE, fontSize: 24, padding: "9px 22px 7px", borderRadius: "8px 8px 0 0", boxShadow: "0 6px 18px rgba(0,0,0,0.5)", letterSpacing: 1 }}>{text}</div>
  </div>
);
const Ref: React.FC<{ text: string; f: number }> = ({ text, f }) => (
  <div style={{ position: "absolute", left: 110, bottom: 46, opacity: 0.6 * ramp(f, 10, 26), fontFamily: MONO, fontSize: 17, letterSpacing: 2, color: "rgba(243,239,230,0.85)", textShadow: "0 1px 8px #000" }}>{text}</div>
);

// ---------------- dc_open ----------------
const DcOpen: React.FC<{ s: Shot; f: number; film: any }> = ({ s, f, film }) => {
  const d = s.dur, z = 1 + 0.05 * io(Math.min(1, f / d)), shake = f >= 63 && f < 68 ? Math.sin(f * 9) * 3 : 0;
  const sub: string = s.sub || "", n = Math.floor(Math.max(0, Math.min(sub.length, (f - 84) / 1.1)));
  const fx = W / 2 - 560, fy = H / 2 - 340;
  return (
    <Desk>
      <AbsoluteFill style={{ transform: `scale(${z}) translate(${shake}px, ${shake * 0.6}px)`, opacity: ramp(f, 0, 14) * (1 - ramp(f, d - 16, d - 1, io)) }}>
        {/* folder back + tab */}
        <div style={{ position: "absolute", left: fx + 40, top: fy - 50, width: 330, height: 70, background: MANILA_D, borderRadius: "14px 14px 0 0" }} />
        <div style={{ position: "absolute", left: fx + 70, top: fy - 38, fontFamily: TYPE, fontSize: 28, color: "#2a2014" }}>{film.case || "CASE FILE"}</div>
        <div style={{ position: "absolute", left: fx, top: fy, width: 1120, height: 680, background: `linear-gradient(160deg, ${MANILA} 0%, #b8934f 100%)`, boxShadow: "0 40px 100px rgba(0,0,0,0.7)", borderRadius: 6 }}>
          <AbsoluteFill style={{ backgroundImage: `url(${staticFile("usdoc/_fx/grain.png")})`, opacity: 0.25, mixBlendMode: "multiply" }} />
          <div style={{ position: "absolute", left: 80, top: 70, fontFamily: TYPE, fontSize: 30, color: "#3a2c18", lineHeight: 1.7 }}>
            <div>SUBJECT: {film.case || ""}</div><div>FILE: {s.ref || film.id?.toUpperCase()}</div><div>COPY 1 OF 1</div>
          </div>
          <div style={{ position: "absolute", left: 560, top: 300 }}><InkStamp text="TOP SECRET" f={f} at={27} size={110} rot={-6} strike={63} /></div>
          <div style={{ position: "absolute", left: 560, top: 420 }}><InkStamp text="DECLASSIFIED" f={f} at={63} size={150} rot={-11} /></div>
          <div style={{ position: "absolute", left: 80, bottom: 60, fontFamily: TYPE, fontSize: 30, color: "#2a2014" }}>{sub.slice(0, n)}{n < sub.length && f >= 84 ? "▌" : ""}</div>
        </div>
      </AbsoluteFill>
      <Vignette />
    </Desk>
  );
};

// ---------------- dc_title ----------------
const DcTitle: React.FC<{ s: Shot; f: number }> = ({ s, f }) => {
  const d = s.dur, out = 1 - ramp(f, d - 26, d - 2, io), z = 1 + 0.03 * (f / d);
  return (
    <AbsoluteFill style={{ background: INK, alignItems: "center", justifyContent: "center", opacity: out }}>
      <div style={{ transform: `scale(${z})`, display: "flex", flexDirection: "column", alignItems: "center" }}>
        <div style={{ position: "relative", padding: "0 30px" }}>
          <div style={{ fontFamily: SERIF, fontSize: s.size || 140, fontWeight: 300, letterSpacing: (s.size || 140) * 0.16, color: "#f3efe6", whiteSpace: "nowrap", opacity: ramp(f, 4, 10) }}>{s.title}</div>
          <Bar f={f} peelAt={14} style={{ left: 0, right: 0, top: "12%", bottom: "10%" }} />
        </div>
        <div style={{ width: 160 * ramp(f, 30, 60, io), height: 2, background: RED, margin: "34px 0 30px" }} />
        <div style={{ fontFamily: SANS, fontSize: 26, letterSpacing: 6, color: "rgba(243,239,230,0.7)", textTransform: "uppercase", opacity: ramp(f, 40, 70), maxWidth: 1500, textAlign: "center", lineHeight: 1.5 }}>{s.sub}</div>
      </div>
    </AbsoluteFill>
  );
};

// ---------------- dc_chapter ----------------
const DcChapter: React.FC<{ s: Shot; f: number }> = ({ s, f }) => {
  const d = s.dur, out = 1 - ramp(f, d - 22, d - 2, io), sl = ramp(f, 2, 22, eo);
  return (
    <AbsoluteFill style={{ background: INK, opacity: out }}>
      <div style={{ position: "absolute", left: 300, top: 330, transform: `translateX(${(1 - sl) * -120}px)`, opacity: sl }}>
        <div style={{ display: "inline-block", background: MANILA, color: "#2a2014", fontFamily: TYPE, fontSize: 34, padding: "14px 34px 10px", borderRadius: "12px 12px 0 0" }}>{s.n}</div>
        <div style={{ width: 1320, height: 10, background: MANILA, opacity: 0.9 }} />
      </div>
      <div style={{ position: "absolute", left: 300, top: 470, fontFamily: SERIF, fontSize: 104, fontWeight: 400, color: "#f3efe6", opacity: ramp(f, 14, 44), transform: `translateY(${(1 - ramp(f, 14, 50)) * 16}px)` }}>{s.title}</div>
      <div style={{ position: "absolute", left: 300, top: 620, fontFamily: MONO, fontSize: 20, letterSpacing: 5, color: "rgba(243,239,230,0.45)", opacity: ramp(f, 30, 60) }}>{s.sub || "DECLASSIFIED · CASE UNSEALED"}</div>
    </AbsoluteFill>
  );
};

// ---------------- dc_doc ----------------
const TypedPage: React.FC<{ s: Shot; w: number; h: number; sc: number; f: number; len: number }> = ({ s, w, h, sc, f, len }) => {
  const lines: string[] = s.lines || [], head: string[] = s.head || [];
  const total = head.join("").length + lines.join("").length, typeEnd = Math.max(18, Math.min(75, len * 0.3));
  const cpf = s.typeon === false ? 1e9 : total / typeEnd;
  let shown = Math.floor(f * cpf);
  const take = (str: string) => { const k = Math.max(0, Math.min(str.length, shown)); shown -= str.length; return k; };
  const reds: any[] = s.red || [], hls: any[] = s.hl || [];
  return (
    <div style={{ width: w, height: h, background: PAPER, padding: 72 * sc, boxSizing: "border-box", fontFamily: TYPE, color: "#22201c", position: "relative" }}>
      <AbsoluteFill style={{ backgroundImage: `url(${staticFile("usdoc/_fx/grain.png")})`, opacity: 0.22, mixBlendMode: "multiply" }} />
      {head.map((l, i) => { const k = take(l); return <div key={i} style={{ fontSize: (i === 0 ? 25 : 21) * sc, textAlign: "center", marginBottom: 8 * sc, letterSpacing: 1 * sc, textDecoration: i === 0 ? "underline" : "none" }}>{l.slice(0, k)}</div>; })}
      <div style={{ height: 34 * sc }} />
      {lines.map((l, i) => {
        const k = take(l), hl = hls.find((x) => x.line === i), p = hl ? 100 * ramp(f, hl.at * len, (hl.at + (hl.d || 0.12)) * len, io) : 0;
        const rl = reds.filter((r) => r.line === i), words = l.split(" ");
        let pos = 0;
        return <div key={i} style={{ fontSize: 27 * sc, lineHeight: 1.55, marginBottom: 16 * sc, whiteSpace: "pre-wrap", position: "relative" }}>
          <span style={{ backgroundImage: `linear-gradient(90deg, rgba(245,197,66,0.6) ${p}%, rgba(245,197,66,0) ${p}%)`, boxDecorationBreak: "clone", WebkitBoxDecorationBreak: "clone", padding: `0 ${3 * sc}px` } as any}>
            {words.map((wd, j) => {
              const st = pos; pos += wd.length + 1; const vis = Math.max(0, Math.min(wd.length + 1, k - st));
              const r = rl.find((x) => !x.word || (j >= x.word[0] && j < x.word[1]));
              const txt = (wd + (j < words.length - 1 ? " " : "")).slice(0, vis);
              if (!r) return <span key={j}>{txt}</span>;
              return <span key={j} style={{ position: "relative" }}>{wd + (j < words.length - 1 ? " " : "")}
                {/* the redacted words are set (invisible under the bar) so the bar has their width */}
                <Bar f={f} peelAt={r.peel !== undefined ? r.peel * len : undefined} style={{ left: -2 * sc, right: j < words.length - 1 ? 4 * sc : -2 * sc, top: 2 * sc, bottom: 0 }} /></span>;
            })}
          </span>
        </div>;
      })}
    </div>
  );
};

const DcDoc: React.FC<{ id: string; s: Shot; f: number }> = ({ id, s, f }) => {
  const len = s.dur + (s.ovl || 0), t = Math.min(1, Math.max(0, f / len));
  const [z, cx, cy] = kbAt(s.kb || [[1, 0.5, 0.42], [1.18, 0.5, 0.38]], t);
  const typed = !s.src, pw0 = typed ? 900 : s.w!, ph0 = typed ? 1165 : s.h!;
  const base = Math.min(1500 / pw0, 1000 / ph0), sc = base * z, pw = pw0 * sc, ph = ph0 * sc;
  const x = W / 2 - cx * pw, y = H / 2 - cy * ph;
  const slide = s.slide || "up", k = slide === "none" ? 1 : ramp(f, 0, 16, eo);
  const dx = slide === "left" ? (1 - k) * -260 : 0, dy = slide === "up" ? (1 - k) * 90 : 0;
  const stamps: any[] = s.stamps || [], firstStamp = stamps.length ? Math.min(...stamps.map((x) => x.at * len)) : 1e9;
  const shake = f >= firstStamp && f < firstStamp + 5 ? Math.sin(f * 8) * 2.5 : 0;
  return (
    <Desk>
      <div style={{ position: "absolute", left: x + dx + shake, top: y + dy, width: pw, height: ph, transform: `rotate(${s.rot ?? -0.6}deg)`, opacity: Math.min(1, k * 1.4) }}>
        {/* folder behind the page */}
        {s.tab ? <div style={{ position: "absolute", left: -26 * sc, top: -20 * sc, width: pw + 40 * sc, height: ph + 34 * sc, background: MANILA_D, borderRadius: 6, boxShadow: "0 40px 90px rgba(0,0,0,0.6)" }} /> : null}
        <div style={{ position: "absolute", inset: 0, boxShadow: "0 40px 90px rgba(0,0,0,0.7), 0 8px 20px rgba(0,0,0,0.5)" }}>
          {typed ? <TypedPage s={s} w={pw} h={ph} sc={sc} f={f} len={len} /> :
            <Img src={A(id, s.src!)} style={{ width: pw, height: ph, display: "block", filter: "sepia(0.2) contrast(1.06) brightness(0.98)" }} />}
          {!typed ? (s.hl || []).filter((h: any) => h.r).map((h: any, i: number) => {
            const p = ramp(f, h.at * len, (h.at + (h.d || 0.12)) * len, io), [x0, y0, x1, y1] = h.r;
            return <div key={"h" + i} style={{ position: "absolute", left: x0 * pw, top: y0 * ph, width: (x1 - x0) * pw * p, height: (y1 - y0) * ph, background: "rgba(245,197,66,0.55)", mixBlendMode: "multiply", borderRadius: 3 }} />;
          }) : null}
          {!typed ? (s.red || []).filter((r: any) => r.r).map((r: any, i: number) => {
            const [x0, y0, x1, y1] = r.r;
            return <Bar key={"r" + i} f={f} peelAt={r.peel !== undefined ? r.peel * len : undefined} style={{ left: x0 * pw, top: y0 * ph, width: (x1 - x0) * pw, height: (y1 - y0) * ph }} />;
          }) : null}
          {stamps.map((st: any, i: number) => (
            <div key={"s" + i} style={{ position: "absolute", left: st.x * pw, top: st.y * ph }}>
              <InkStamp text={st.text} f={f} at={st.at * len} size={(st.size || 54) * sc * 1.25} rot={st.rot ?? -8} col={st.col} />
            </div>))}
        </div>
      </div>
      <Vignette />
      {s.tab ? <Tab text={s.tab} f={f} /> : null}
      {s.ref ? <Ref text={s.ref} f={f} /> : null}
    </Desk>
  );
};

// ---------------- dc_print ----------------
const PaperClip: React.FC<{ x: number; y: number; s?: number }> = ({ x, y, s = 1 }) => (
  <svg width={60 * s} height={150 * s} viewBox="0 0 60 150" style={{ position: "absolute", left: x, top: y, filter: "drop-shadow(0 4px 4px rgba(0,0,0,0.5))" }}>
    <path d="M20 100 V25 a15 15 0 0 1 30 0 V115 a22 22 0 0 1 -44 0 V40" fill="none" stroke="#c9ccd1" strokeWidth={5} strokeLinecap="round" />
    <path d="M20 100 V25 a15 15 0 0 1 30 0 V115 a22 22 0 0 1 -44 0 V40" fill="none" stroke="#fff" strokeOpacity={0.5} strokeWidth={1.5} strokeLinecap="round" />
  </svg>
);
const DcPrint: React.FC<{ id: string; s: Shot; f: number }> = ({ id, s, f }) => {
  const len = s.dur + (s.ovl || 0), t = Math.min(1, Math.max(0, f / len));
  const [z, cx, cy] = kbAt(s.kb || [[1, 0.5, 0.5], [1.12, 0.5, 0.45]], t);
  const mw = 1080, mh = 660, ps = Math.min(mw / s.w!, mh / s.h!), iw = s.w! * ps, ih = s.h! * ps;
  const cw = iw + 90, ch = ih + 90 + (s.cap ? 90 : 0);
  const k = ramp(f, 0, 16, eo), stamps: any[] = s.stamps || [];
  // the whole caption must fit the paper strip: smaller type first, two lines if that is not enough
  const capFit = (cw - 104) / (0.61 * Math.max(1, (s.cap || "").length)), capPx = Math.max(20, Math.min(30, capFit)), capWrap = capFit < 20;
  return (
    <AbsoluteFill style={{ background: "#0d0f11", overflow: "hidden" }}>
      <Img src={A(id, s.src!)} style={{ position: "absolute", inset: -80, width: W + 160, height: H + 160, objectFit: "cover", filter: "blur(40px) brightness(0.28) saturate(0.5)" }} />
      <AbsoluteFill style={{ transform: `scale(${z}) translate(${(0.5 - cx) * 300}px, ${(0.5 - cy) * 200}px)` }}>
        <div style={{ position: "absolute", left: W / 2 - cw / 2, top: H / 2 - ch / 2 + (1 - k) * 70, width: cw, height: ch, transform: `rotate(${s.rot ?? -1.5}deg)`, opacity: Math.min(1, k * 1.4),
          background: `linear-gradient(160deg, ${MANILA} 0%, #b8934f 100%)`, boxShadow: "0 40px 100px rgba(0,0,0,0.7)", borderRadius: 5 }}>
          <AbsoluteFill style={{ backgroundImage: `url(${staticFile("usdoc/_fx/grain.png")})`, opacity: 0.25, mixBlendMode: "multiply" }} />
          <div style={{ position: "absolute", left: 45, top: 45, width: iw, height: ih, background: "#f2efe8", padding: 10, boxSizing: "content-box", transform: "rotate(0.8deg)", boxShadow: "0 10px 30px rgba(0,0,0,0.45)" }}>
            <Img src={A(id, s.src!)} style={{ width: iw, height: ih, display: "block", filter: s.grade === "none" ? "none" : "contrast(1.06) saturate(0.82) sepia(0.12) brightness(0.96)" }} />
          </div>
          <PaperClip x={70} y={10} />
          {s.cap ? <div style={{ position: "absolute", left: 32, bottom: capWrap ? 16 : 30, right: 32, background: "#efe9dc", padding: "10px 20px 8px", fontFamily: TYPE, fontSize: capPx, lineHeight: 1.25, color: "#22201c", boxShadow: "0 3px 8px rgba(0,0,0,0.3)", whiteSpace: capWrap ? "normal" : "nowrap", overflow: "hidden" }}>
            {(s.cap as string).slice(0, Math.floor(Math.max(0, (f - 14) / 1.2)))}</div> : null}
          {stamps.map((st: any, i: number) => (
            <div key={i} style={{ position: "absolute", left: st.x * cw, top: st.y * ch }}><InkStamp text={st.text} f={f} at={st.at * len} size={st.size || 70} rot={st.rot ?? -8} col={st.col} /></div>))}
        </div>
      </AbsoluteFill>
      <Vignette />
      {s.tab ? <Tab text={s.tab} f={f} /> : null}
    </AbsoluteFill>
  );
};

// ---------------- dc_org ----------------
const DcOrg: React.FC<{ id: string; s: Shot; f: number }> = ({ id, s, f }) => {
  const len = s.dur + (s.ovl || 0), nodes: any[] = s.nodes || [], edges: any[] = s.edges || [];
  const pos: Record<string, any> = {}; nodes.forEach((n) => (pos[n.id] = n));
  const NW = 410, NH = 124, z = 1 + 0.035 * io(Math.min(1, f / len));
  const fa = s.focus ? (s.focusAt ?? 0.6) * len : 1e9, dim = s.focus ? ramp(f, fa, fa + 20) : 0;
  return (
    <AbsoluteFill style={{ background: "radial-gradient(ellipse at 50% 45%, #13171b 0%, #08090b 75%)", overflow: "hidden" }}>
      <AbsoluteFill style={{ backgroundImage: "linear-gradient(rgba(255,255,255,0.03) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.03) 1px, transparent 1px)", backgroundSize: "60px 60px" }} />
      <div style={{ position: "absolute", left: 130, top: 56, fontFamily: SANS, fontSize: 20, letterSpacing: 7, color: AMBER, opacity: ramp(f, 2, 18) }}>{s.title}</div>
      <AbsoluteFill style={{ transform: `scale(${z})` }}>
        <svg width={W} height={H} style={{ position: "absolute", inset: 0 }}>
          {edges.map((e, i) => {
            const a = pos[e[0]], b = pos[e[1]]; if (!a || !b) return null;
            const st = Math.max(a.at, b.at) * len + 6, p = ramp(f, st, st + 22, io);
            const x0 = a.x * W, y0 = a.y * H + NH / 2, x1 = b.x * W, y1 = b.y * H - NH / 2;
            const up = y1 < y0; const ya = up ? a.y * H : y0, yb = up ? b.y * H : y1; // side-by-side nodes: horizontal link
            const d = Math.abs(a.y - b.y) < 0.08 ? `M${x0 + (x1 > x0 ? NW / 2 : -NW / 2)},${a.y * H} L${x1 + (x1 > x0 ? -NW / 2 : NW / 2)},${b.y * H}` : `M${x0},${ya} V${(ya + yb) / 2} H${x1} V${yb}`;
            const on = s.focus && (e[0] === s.focus || e[1] === s.focus);
            return <path key={i} d={d} fill="none" stroke={on && dim > 0 ? RED : "rgba(232,176,75,0.7)"} strokeWidth={2} strokeDasharray={e[2]?.dash ? "8 8" : undefined}
              pathLength={1} style={{ strokeDasharray: e[2]?.dash ? "0.012 0.012" : `${p} 1`, opacity: e[2]?.dash ? p : 1 }} />;
          })}
        </svg>
        {nodes.map((n) => {
          const a = ramp(f, n.at * len, n.at * len + 16), on = s.focus === n.id, red = n.red || (on && dim > 0);
          const op = a * (s.focus && !on ? 1 - 0.55 * dim : 1);
          return <div key={n.id} style={{ position: "absolute", left: n.x * W - NW / 2, top: n.y * H - NH / 2 + (1 - a) * 14, width: NW, minHeight: NH, opacity: op,
            background: "rgba(20,23,26,0.92)", border: `1.5px solid ${red ? RED : "rgba(232,176,75,0.55)"}`, boxShadow: red ? `0 0 ${30 * (on ? dim : 1)}px rgba(217,70,59,0.35)` : "0 10px 30px rgba(0,0,0,0.5)",
            display: "flex", alignItems: "center", padding: "12px 18px", boxSizing: "border-box", gap: 16 }}>
            {n.src ? <Img src={A(id, n.src)} style={{ width: 88, height: 88, objectFit: "cover", borderRadius: 4, filter: "grayscale(0.85) contrast(1.1)", flexShrink: 0 }} /> : null}
            <div style={{ minWidth: 0, position: "relative" }}>
              <div style={{ fontFamily: SANS, fontWeight: 600, fontSize: n.name.length > 26 ? 24 : 28, color: "#f3efe6", lineHeight: 1.15, position: "relative" }}>{n.name}
                {n.redact ? <Bar f={f} peelAt={n.peel !== undefined ? n.peel * len : undefined} style={{ left: -4, right: -4, top: 2, bottom: 2 }} /> : null}</div>
              <div style={{ fontFamily: SANS, fontSize: 19, color: "rgba(243,239,230,0.66)", marginTop: 5, lineHeight: 1.25 }}>{n.role}</div>
            </div>
          </div>;
        })}
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

// ---------------- dc_recon ----------------
type Ring = [number, number][];
const geoCache: Record<string, any> = {};
function useGeo(id: string, name?: string) {
  const key = id + "/" + name, [, force] = React.useState(0);
  const [h] = React.useState(() => (!name || geoCache[key] ? null : delayRender("dc geo " + key, { timeoutInMilliseconds: 60000 })));
  React.useEffect(() => {
    if (!name) return;
    if (geoCache[key]) { if (h !== null) continueRender(h); return; }
    fetch(staticFile(`usdoc/${id}/geo/${name}.json`)).then((r) => r.json()).then((j) => { geoCache[key] = j; force((x) => x + 1); if (h !== null) continueRender(h); });
  }, [key]);
  return name ? geoCache[key] : null;
}
function fmtDeg(v: number, lat: boolean) { const h = lat ? (v >= 0 ? "N" : "S") : (v >= 0 ? "E" : "W"); return `${Math.abs(v).toFixed(Math.abs(v) % 1 ? 1 : 0)}°${h}`; }
const DcRecon: React.FC<{ id: string; s: Shot; f: number }> = ({ id, s, f }) => {
  const len = s.dur + (s.ovl || 0), t = Math.min(1, Math.max(0, f / len));
  const geo = useGeo(id, s.ocean ? s.geo || "world" : undefined);
  let body: React.ReactNode = null, zoomTxt = "";
  if (!s.ocean && s.src) {
    const [z, cx, cy] = kbAt(s.kb || [[1, 0.5, 0.5], [1.8, 0.5, 0.5]], t), p = coverPlace(s.w!, s.h!, W, H, z, cx, cy);
    zoomTxt = `ZOOM ×${z.toFixed(2)}`;
    body = <>
      <Img src={A(id, s.src)} style={{ position: "absolute", left: p.x, top: p.y, width: p.w, height: p.h, filter: s.grade || "grayscale(0.7) contrast(1.15) brightness(0.92) sepia(0.15) hue-rotate(40deg)" }} />
      {(s.boxes || []).map((b: any, i: number) => {
        const [x0, y0, x1, y1] = b.r, k = ramp(f, b.at * len, b.at * len + 14, eo);
        const L = p.x + x0 * p.w, T = p.y + y0 * p.h, BW = (x1 - x0) * p.w, BH = (y1 - y0) * p.h;
        return <div key={i} style={{ position: "absolute", left: L - (1 - k) * 30, top: T - (1 - k) * 30, width: BW + (1 - k) * 60, height: BH + (1 - k) * 60, border: `2px solid ${RED}`, opacity: k, boxShadow: "0 0 12px rgba(217,70,59,0.5)" }}>
          {b.label ? <div style={{ position: "absolute", left: -2, top: -34, background: RED, color: "#fff", fontFamily: MONO, fontSize: 18, padding: "3px 10px", letterSpacing: 2, whiteSpace: "nowrap" }}>{b.label}</div> : null}
        </div>;
      })}
    </>;
  } else {
    const [lon, lat] = s.ll || [0, 0], sp = s.span || [40, 4];
    const span = Math.exp(lerp(Math.log(sp[0]), Math.log(sp[1]), io(t))), ppd = W / span, K = Math.cos((lat * Math.PI) / 180);
    const P = (a: number, b: number): [number, number] => [W / 2 + (a - lon) * ppd * K, H / 2 - (b - lat) * ppd];
    const steps = [30, 10, 5, 2, 1, 0.5, 0.25, 0.1, 0.05], step = steps.find((x) => span / x >= 5) || 0.05;
    const lines: React.ReactNode[] = [];
    for (let g = Math.ceil((lon - span) / step) * step; g <= lon + span; g += step) { const [x] = P(g, lat); if (x < -10 || x > W + 10) continue;
      lines.push(<line key={"x" + g} x1={x} y1={0} x2={x} y2={H} stroke="rgba(120,180,200,0.16)" />, <text key={"tx" + g} x={x + 6} y={H - 20} fill="rgba(160,200,215,0.5)" fontFamily={MONO} fontSize={15}>{fmtDeg(((g + 540) % 360) - 180, false)}</text>); }
    for (let g = Math.ceil((lat - span) / step) * step; g <= lat + span; g += step) { const [, y] = P(lon, g); if (y < -10 || y > H + 10) continue;
      lines.push(<line key={"y" + g} x1={0} y1={y} x2={W} y2={y} stroke="rgba(120,180,200,0.16)" />, <text key={"ty" + g} x={14} y={y - 6} fill="rgba(160,200,215,0.5)" fontFamily={MONO} fontSize={15}>{fmtDeg(g, true)}</text>); }
    const land: string[] = [];
    if (geo) for (const c of geo) for (const ring of c.rings as Ring[]) {
      let off = 0, d = "", minx = 1e9, maxx = -1e9;
      ring.forEach(([a, b], i) => { if (i && Math.abs(a - ring[i - 1][0]) > 180) off += a < ring[i - 1][0] ? 360 : -360; let aa = a + off; if (aa - lon > 180) aa -= 360; if (aa - lon < -180) aa += 360; const [x, y] = P(aa, b); minx = Math.min(minx, x); maxx = Math.max(maxx, x); d += (i ? "L" : "M") + x.toFixed(1) + "," + y.toFixed(1); });
      if (maxx > -200 && minx < W + 200) land.push(d + "Z");
    }
    zoomTxt = `FIELD ${span.toFixed(span < 1 ? 2 : 1)}°`;
    const pulse = (f % 40) / 40;
    body = <>
      <AbsoluteFill style={{ background: "radial-gradient(ellipse at 50% 50%, #0d1d27 0%, #060d12 80%)" }} />
      <svg width={W} height={H} style={{ position: "absolute", inset: 0 }}>
        {land.map((d, i) => <path key={i} d={d} fill="#1b2125" stroke="rgba(200,210,215,0.35)" strokeWidth={1} />)}
        {lines}
        <circle cx={W / 2} cy={H / 2} r={10} fill={RED} />
        <circle cx={W / 2} cy={H / 2} r={10 + 60 * pulse} fill="none" stroke={RED} strokeWidth={2} opacity={1 - pulse} />
      </svg>
    </>;
  }
  const sec = (s.tc0 || 0) + f / FPS, tc = `${String(Math.floor(sec / 3600 + 13) % 24).padStart(2, "0")}:${String(Math.floor(sec / 60) % 60).padStart(2, "0")}:${String(Math.floor(sec % 60)).padStart(2, "0")}Z`;
  const scan = ((f * 7) % (H + 200)) - 100, br = 70;
  const corner = (x: number, y: number, sx: number, sy: number) => <div style={{ position: "absolute", left: x - (sx < 0 ? br : 0), top: y - (sy < 0 ? br : 0), width: br, height: br,
    borderLeft: sx > 0 ? "2px solid rgba(235,240,230,0.8)" : undefined, borderRight: sx < 0 ? "2px solid rgba(235,240,230,0.8)" : undefined, borderTop: sy > 0 ? "2px solid rgba(235,240,230,0.8)" : undefined, borderBottom: sy < 0 ? "2px solid rgba(235,240,230,0.8)" : undefined }} />;
  const hud = { fontFamily: MONO, fontSize: 19, letterSpacing: 3, color: "rgba(235,240,230,0.82)", textShadow: "0 1px 6px #000", position: "absolute" as const };
  return (
    <AbsoluteFill style={{ background: "#000", overflow: "hidden" }}>
      {body}
      <AbsoluteFill style={{ backgroundImage: "linear-gradient(rgba(255,255,255,0.05) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.05) 1px, transparent 1px)", backgroundSize: "120px 120px" }} />
      <AbsoluteFill style={{ background: "repeating-linear-gradient(0deg, rgba(0,0,0,0.16) 0px, rgba(0,0,0,0.16) 1px, transparent 1px, transparent 3px)" }} />
      <div style={{ position: "absolute", left: 0, right: 0, top: scan, height: 90, background: "linear-gradient(180deg, rgba(200,255,220,0) 0%, rgba(200,255,220,0.07) 80%, rgba(220,255,230,0.18) 100%)" }} />
      {corner(W / 2 - 150, H / 2 - 150, 1, 1)}{corner(W / 2 + 150, H / 2 - 150, -1, 1)}{corner(W / 2 - 150, H / 2 + 150, 1, -1)}{corner(W / 2 + 150, H / 2 + 150, -1, -1)}
      <div style={{ position: "absolute", left: W / 2 - 22, top: H / 2, width: 44, height: 1.5, background: "rgba(235,240,230,0.8)" }} />
      <div style={{ position: "absolute", left: W / 2, top: H / 2 - 22, width: 1.5, height: 44, background: "rgba(235,240,230,0.8)" }} />
      <div style={{ ...hud, left: 130, top: 56 }}><span style={{ color: RED, opacity: Math.floor(f / 15) % 2 ? 1 : 0.3 }}>●</span> {s.sensor || "RECON"}</div>
      <div style={{ ...hud, right: 90, top: 56, textAlign: "right" }}>{s.date ? s.date + "  " : ""}{tc}</div>
      <div style={{ ...hud, left: 110, bottom: 50 }}>{s.coords || ""}</div>
      <div style={{ ...hud, right: 90, bottom: 90, textAlign: "right" }}>{zoomTxt}</div>
    </AbsoluteFill>
  );
};

// ---------------- dc_count ----------------
const DcCount: React.FC<{ s: Shot; f: number }> = ({ s, f }) => {
  const p = ramp(f, 6, Math.min(90, s.dur * 0.6), io), val = (s.pre || "") + Math.round((s.n || 0) * p).toLocaleString("en-US") + (s.post || "");
  return (
    <Desk>
      {Array.from({ length: 7 }).map((_, i) => {
        const ph = ((f * 1.3 + i * 11) % 77) / 77, rot = -6 + i * 2.2 + Math.sin(ph * Math.PI) * 6;
        return <div key={i} style={{ position: "absolute", left: W / 2 - 330 + i * 18 - ph * 60, top: H / 2 - 420 + i * 8, width: 660, height: 860, background: PAPER, opacity: 0.12 + 0.03 * i,
          transform: `rotate(${rot}deg) translateY(${-ph * 30}px)`, boxShadow: "0 20px 50px rgba(0,0,0,0.6)" }} />;
      })}
      <AbsoluteFill style={{ background: "rgba(8,7,6,0.55)" }} />
      <AbsoluteFill style={{ alignItems: "center", justifyContent: "center" }}>
        {s.unit ? <div style={{ fontFamily: SANS, fontSize: 24, letterSpacing: 9, color: AMBER, marginBottom: 10, opacity: ramp(f, 0, 16) }}>{s.unit}</div> : null}
        <div style={{ fontFamily: SERIF, fontSize: s.size || 200, fontWeight: 300, color: s.red ? RED : "#f3efe6", fontVariantNumeric: "tabular-nums", opacity: ramp(f, 0, 14) }}>{val}</div>
        <div style={{ width: 90, height: 2, background: RED, margin: "24px 0", opacity: ramp(f, 18, 36) }} />
        <div style={{ fontFamily: SANS, fontSize: 30, color: "rgba(243,239,230,0.8)", maxWidth: 1250, textAlign: "center", lineHeight: 1.4, opacity: ramp(f, 22, 46) }}>{s.sub}</div>
        {s.srcl ? <div style={{ position: "absolute", bottom: 60, fontFamily: SANS, fontSize: 16, letterSpacing: 2, color: "rgba(243,239,230,0.45)", textTransform: "uppercase" }}>{s.srcl}</div> : null}
      </AbsoluteFill>
      <Vignette />
    </Desk>
  );
};

// ---------------- dc_files ----------------
const DcFiles: React.FC<{ s: Shot; f: number }> = ({ s, f }) => {
  const len = s.dur + (s.ovl || 0), tabs: string[] = s.tabs || [], pick = s.pick ?? 0, n = tabs.length;
  const lift = ramp(f, len * 0.3, len * 0.3 + 18, eo), stAt = len * 0.3 + 22, gap = Math.min(110, 640 / Math.max(1, n));
  const z = 1 + 0.06 * io(Math.min(1, f / len));
  return (
    <Desk>
      <div style={{ position: "absolute", left: 130, top: 56, fontFamily: SANS, fontSize: 20, letterSpacing: 7, color: AMBER, opacity: ramp(f, 2, 18), zIndex: 5 }}>{s.title}</div>
      <AbsoluteFill style={{ transform: `scale(${z})`, transformOrigin: `50% ${30 + (pick / Math.max(1, n)) * 60}%` }}>
        {tabs.map((tb, i) => {
          const y = 230 + i * gap, isP = i === pick, a = ramp(f, i * 3, i * 3 + 14), tx = 300 + ((i * 3) % 4) * 260;
          const up = isP ? -lift * 70 : 0;
          return <div key={i} style={{ position: "absolute", left: 200, top: y + up + (1 - a) * 40, width: 1520, height: 600, opacity: a, zIndex: i }}>
            <div style={{ position: "absolute", left: tx - 200, top: 0, padding: "10px 26px 6px", background: isP ? MANILA : MANILA_D, borderRadius: "10px 10px 0 0", fontFamily: TYPE, fontSize: 25, color: "#2a2014", whiteSpace: "nowrap",
              boxShadow: isP && lift > 0 ? "0 -6px 20px rgba(0,0,0,0.5)" : "none" }}>{tb}</div>
            <div style={{ position: "absolute", left: 0, top: 44, width: 1520, height: 560, background: `linear-gradient(180deg, ${isP ? MANILA : MANILA_D} 0%, #7d6232 100%)`, borderTop: "1px solid rgba(255,240,200,0.35)", boxShadow: "0 -10px 30px rgba(0,0,0,0.55)" }} />
            {isP ? <div style={{ position: "absolute", left: tx + 380, top: 150 }}><InkStamp text={s.stamp || "DECLASSIFIED"} f={f} at={stAt} size={88} rot={-7} /></div> : null}
          </div>;
        })}
      </AbsoluteFill>
      <Vignette />
    </Desk>
  );
};

// ---------------- dc_bars ----------------
const DcBars: React.FC<{ s: Shot; f: number }> = ({ s, f }) => {
  const len = s.dur + (s.ovl || 0), bars: [string, number][] = s.bars || [], mx = Math.max(...bars.map((b) => b[1]), 1);
  const rowH = Math.min(110, 640 / Math.max(1, bars.length)), y0 = H / 2 - (rowH * bars.length) / 2 + 20, bw = 1050;
  return (
    <AbsoluteFill style={{ background: INK }}>
      <div style={{ position: "absolute", left: 130, top: 90, fontFamily: SANS, fontSize: 22, letterSpacing: 7, color: AMBER, opacity: ramp(f, 2, 18) }}>{s.title}</div>
      {s.unit ? <div style={{ position: "absolute", left: 130, top: 132, fontFamily: SANS, fontSize: 20, color: "rgba(243,239,230,0.5)", opacity: ramp(f, 6, 22) }}>{s.unit}</div> : null}
      {bars.map(([lab, v], i) => {
        const st = 10 + i * Math.min(16, (len * 0.5) / bars.length), p = ramp(f, st, st + 30, io), hi = s.hi === i;
        return <div key={i} style={{ position: "absolute", left: 130, top: y0 + i * rowH, width: W - 260, height: rowH, display: "flex", alignItems: "center", opacity: ramp(f, st - 6, st + 8) }}>
          <div style={{ width: 470, fontFamily: SANS, fontSize: 28, color: hi ? "#fff" : "rgba(243,239,230,0.85)", fontWeight: hi ? 600 : 400, paddingRight: 30, textAlign: "right", lineHeight: 1.15 }}>{lab}</div>
          <div style={{ width: (v / mx) * bw * p, height: rowH * 0.52, background: hi ? RED : "rgba(232,176,75,0.85)" }} />
          <div style={{ marginLeft: 18, fontFamily: MONO, fontSize: 28, color: hi ? RED : "#f3efe6", opacity: ramp(f, st + 18, st + 30) }}>{(s.pre || "") + (Math.round(v * p * 10) / 10).toLocaleString("en-US") + (s.post || "")}</div>
        </div>;
      })}
      {s.src ? <div style={{ position: "absolute", left: 130, bottom: 60, fontFamily: SANS, fontSize: 16, letterSpacing: 2, color: "rgba(243,239,230,0.42)", textTransform: "uppercase" }}>Source: {s.src}</div> : null}
    </AbsoluteFill>
  );
};

// ---------------- overlays (any shot) ----------------
const Ticker: React.FC<{ v: number; prev: number; total: number; f: number }> = ({ v, prev, total, f }) => {
  const p = ramp(f, 6, 22, io), cur = Math.round(lerp(+prev, +v, p)), pad = (x: number) => String(x).padStart(3, "0");
  return <div style={{ position: "absolute", right: 90, top: 46, fontFamily: MONO, fontSize: 19, letterSpacing: 3, color: "rgba(243,239,230,0.85)", textShadow: "0 1px 8px #000", opacity: ramp(f, 0, 12),
    background: "rgba(10,10,10,0.45)", padding: "7px 14px", border: "1px solid rgba(232,176,75,0.35)" }}>
    <span style={{ color: AMBER }}>■</span> DOCUMENTS {pad(cur)}{total ? ` / ${pad(total)}` : ""}</div>;
};

const DcShot: React.FC<{ id: string; s: Shot; film: any }> = ({ id, s, film }) => {
  const f = useCurrentFrame();
  switch (s.k) {
    case "dc_open": return <DcOpen s={s} f={f} film={film} />;
    case "dc_title": return <DcTitle s={s} f={f} />;
    case "dc_chapter": return <DcChapter s={s} f={f} />;
    case "dc_doc": return <DcDoc id={id} s={s} f={f} />;
    case "dc_print": return <DcPrint id={id} s={s} f={f} />;
    case "dc_org": return <DcOrg id={id} s={s} f={f} />;
    case "dc_recon": return <DcRecon id={id} s={s} f={f} />;
    case "dc_count": return <DcCount s={s} f={f} />;
    case "dc_files": return <DcFiles s={s} f={f} />;
    case "dc_bars": return <DcBars s={s} f={f} />;
    case "dc_crt": return <Crt id={id} s={s} f={f} w={W} h={H} len={s.dur + (s.ovl || 0)} />;
    case "dc_printer": return <Printer id={id} s={s} f={f} w={W} h={H} len={s.dur + (s.ovl || 0)} />;
    case "dc_net": return <NetHops id={id} s={s} f={f} w={W} h={H} len={s.dur + (s.ovl || 0)} />;
    default: return null;
  }
};

/** engine-style overlays for dc shots (label, credit, lower third, loc, caption) + grain + seal */
const DcOverlays: React.FC<{ s: Shot; seal: boolean; sealIn: boolean; sealOut: boolean; global: number }> = ({ s, seal, sealIn, sealOut, global }) => {
  const f = useCurrentFrame(), d = s.dur + (s.ovl || 0), lab = ramp(f, 4, 20) * (1 - ramp(f, d - 10, d));
  const ltA = ramp(f, 14, 32) * (1 - ramp(f, Math.min(d - 8, 150), Math.min(d, 168)));
  const sa = seal && global + f >= 90 ? 0.72 * (sealIn ? ramp(f, 0, 15) : 1) * (sealOut ? 1 - ramp(f, s.dur - 15, s.dur) : 1) : 0;
  return (
    <AbsoluteFill style={{ pointerEvents: "none" }}>
      <Grain f={f} />
      {s.lt ? <div style={{ position: "absolute", left: 110, bottom: 120, opacity: ltA }}>
        <div style={{ width: 46, height: 2, background: AMBER, marginBottom: 16 }} />
        <div style={{ fontFamily: SANS, fontWeight: 600, fontSize: 38, color: "#fff", textShadow: "0 2px 18px rgba(0,0,0,0.8)" }}>{s.lt[0]}</div>
        <div style={{ fontFamily: SANS, fontSize: 24, color: "rgba(255,255,255,0.72)", marginTop: 6, textShadow: "0 2px 14px rgba(0,0,0,0.8)" }}>{s.lt[1]}</div></div> : null}
      {s.loc ? <div style={{ position: "absolute", left: 110, bottom: 96, opacity: lab, fontFamily: SANS, fontSize: 22, letterSpacing: 6, color: "rgba(255,255,255,0.85)", textTransform: "uppercase", textShadow: "0 2px 14px rgba(0,0,0,0.9)" }}>
        <span style={{ display: "inline-block", width: 8, height: 8, background: AMBER, borderRadius: 9, marginRight: 14, verticalAlign: "middle" }} />{s.loc}</div> : null}
      {s.label ? <div style={{ position: "absolute", right: 90, top: s.cnt !== undefined ? 98 : 70, opacity: lab * 0.8, fontFamily: SANS, fontSize: 16, letterSpacing: 4, color: "rgba(255,255,255,0.75)", textTransform: "uppercase", textShadow: "0 1px 10px rgba(0,0,0,0.9)" }}>{s.label}</div> : null}
      {s.credit ? <div style={{ position: "absolute", right: 90, bottom: 52, opacity: lab * 0.62, fontFamily: SANS, fontSize: 15, letterSpacing: 1, color: "rgba(255,255,255,0.8)", textShadow: "0 1px 8px rgba(0,0,0,0.95)", maxWidth: 1100, textAlign: "right" }}>{s.credit}</div> : null}
      {s.cap ? (s.k !== "dc_print" ? <div style={{ position: "absolute", left: 0, right: 0, bottom: 150, textAlign: "center", opacity: lab, fontFamily: SERIF, fontStyle: "italic", fontSize: 40, color: "#f3efe6", textShadow: "0 2px 20px rgba(0,0,0,0.95)" }}>{s.cap}</div> : null) : null}
      {sa > 0 ? <Img src={staticFile("usdoc/_fx/brand_seal.png")} style={{ position: "absolute", left: 50, top: 42, width: 58, height: 58, opacity: sa, filter: "drop-shadow(0 2px 8px rgba(0,0,0,0.8))" }} /> : null}
    </AbsoluteFill>
  );
};
const AnyOverlay: React.FC<{ s: Shot; prevCnt: number; total: number }> = ({ s, prevCnt, total }) => {
  const f = useCurrentFrame(), d = s.dur + (s.ovl || 0), ds = s.dstamp;
  return (
    <AbsoluteFill style={{ pointerEvents: "none", opacity: 1 - ramp(f, d - 8, d) }}>
      {s.cnt !== undefined ? <Ticker v={s.cnt} prev={prevCnt} total={total} f={f} /> : null}
      {ds ? <div style={{ position: "absolute", left: (ds.x ?? 0.7) * W, top: (ds.y ?? 0.3) * H }}><InkStamp text={ds.text} f={f} at={(ds.at ?? 0.2) * d} size={ds.size || 120} rot={ds.rot ?? -8} col={ds.col} /></div> : null}
    </AbsoluteFill>
  );
};
const Fade: React.FC<{ fin: number; fout: number; len: number; children: React.ReactNode }> = ({ fin, fout, len, children }) => {
  const f = useCurrentFrame(), o = (fin ? ramp(f, 0, fin, io) : 1) * (fout ? 1 - ramp(f, len - fout, len, io) : 1);
  return <AbsoluteFill style={{ opacity: o }}>{children}</AbsoluteFill>;
};

export const Declass: React.FC<{ film: Film }> = ({ film }) => {
  loadDcFonts();
  const id = film.id, shots = film.shots, total = (film as any).docs_total || 0;
  const isDc = (s?: Shot) => !!s && s.k.startsWith("dc_");
  const hides = (s?: Shot) => !s || HIDE_SEAL.includes(s.k) || ["title", "card", "end", "brand"].includes(s.k);
  let lastCnt = 0;
  const prevCnts = shots.map((s) => { const p = lastCnt; if (s.cnt !== undefined) lastCnt = s.cnt; return p; });
  return (
    <AbsoluteFill style={{ background: "#000", filter: (film as any).lift || undefined }}>
      <UsDoc film={film} />
      {shots.map((s, i) => {
        if (!isDc(s)) return null;
        const len = s.dur + (s.ovl || 0), nx = shots[i + 1];
        const fout = nx && !isDc(nx) && nx.fin ? Math.min(len, s.ovl || nx.fin) : 0; // dissolve into an engine shot underneath
        return (
          <Sequence key={"dc" + i} from={s.from} durationInFrames={Math.max(1, len)} layout="none">
            <Fade fin={s.fin || 0} fout={fout} len={len}>
              <DcShot id={id} s={s} film={film} />
              <DcOverlays s={s} seal={!HIDE_SEAL.includes(s.k)} sealIn={hides(shots[i - 1])} sealOut={hides(nx)} global={s.from} />
            </Fade>
          </Sequence>
        );
      })}
      {shots.map((s, i) => (s.cnt !== undefined || s.dstamp) ? (
        <Sequence key={"ov" + i} from={s.from} durationInFrames={Math.max(1, s.dur + (s.ovl || 0))} layout="none">
          <AnyOverlay s={s} prevCnt={prevCnts[i]} total={total} />
        </Sequence>) : null)}
    </AbsoluteFill>
  );
};
