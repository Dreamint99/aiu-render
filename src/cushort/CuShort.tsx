// Case Unsealed month Shorts: native 9:16. Props { film } from public/cushort/<sid>/props.json (scripts/cu_short.py).
// Shots: photo (cover) · print (whole picture, framed) · doc (paper window, zoom) · clip (pre-cut 1080x1920) · stat · quote · card.
// Safe area: hook y 190–400, picture focus 400–1180, captions 1230–1450 (YouTube UI covers the bottom and right edge).
import React from "react";
import { AbsoluteFill, Audio, Composition, Img, OffthreadVideo, Sequence, continueRender, delayRender, staticFile, useCurrentFrame } from "remotion";

const W = 1080, H = 1920, AMB = "#F2B33D";
const cl = (x: number, a = 0, b = 1) => Math.max(a, Math.min(b, x));
const io = (t: number) => (t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2);
const out = (t: number) => 1 - Math.pow(1 - t, 3);
const rp = (f: number, a: number, b: number) => cl((f - a) / (b - a));
const lp = (a: number, b: number, t: number) => a + (b - a) * t;
const S = (id: string, p: string) => staticFile(`cushort/${id}/${p}`);

let asked = false;
function loadFonts() {
  if (asked || typeof document === "undefined") return; asked = true;
  const h = delayRender("fonts", { timeoutInMilliseconds: 60000 });
  const F: [string, string, any?][] = [["InterV", "usdoc/_fonts/Inter.ttf", { weight: "100 900" }], ["CuAnton", "usdoc/_dc/Anton.ttf"], ["CuType", "usdoc/_dc/SpecialElite.ttf"]];
  Promise.all(F.map(([n, u, d]) => new FontFace(n, `url(${staticFile(u)})`, d).load().then((ff) => document.fonts.add(ff)))).then(() => continueRender(h));
}

type Shot = { k: string; from: number; dur: number; [x: string]: any };
type Word = { w: string; s: number; e: number };
type Film = { id: string; total: number; hook: string; shots: Shot[]; vo: { src: string; from: number }[]; sfx: any[]; beds: any[]; words: Word[] };

const GRADE: Record<string, string> = { bw: "grayscale(1) contrast(1.15) brightness(0.95)", warm: "sepia(0.25) saturate(0.85) contrast(1.06)", night: "brightness(0.5) contrast(1.15) saturate(0.6) hue-rotate(-8deg)", std: "saturate(0.85) contrast(1.08) brightness(0.98)" };
const Blur: React.FC<{ id: string; img: string; b?: number }> = ({ id, img, b = 0.34 }) => (
  <Img src={S(id, img)} style={{ position: "absolute", left: -80, top: -80, width: W + 160, height: H + 160, objectFit: "cover", filter: `blur(38px) brightness(${b}) saturate(0.7)` }} />
);

const Photo: React.FC<{ id: string; s: Shot; f: number }> = ({ id, s, f }) => {
  const t = io(cl(f / Math.max(1, s.dur))), [a, b] = s.kb;
  const z = lp(a[0], b[0], t), cx = lp(a[1], b[1], t), cy = lp(a[2], b[2], t);
  const sc = Math.max(W / s.iw, H / s.ih) * z * lp(1.07, 1, out(rp(f, 0, 9))), pw = s.iw * sc, ph = s.ih * sc;
  const x = Math.min(0, Math.max(W - pw, W / 2 - cx * pw)), y = Math.min(0, Math.max(H - ph, H * 0.42 - cy * ph));
  return <AbsoluteFill style={{ background: "#000", overflow: "hidden" }}><Img src={S(id, s.img)} style={{ position: "absolute", left: x, top: y, width: pw, height: ph, filter: GRADE[s.grade || "std"] }} /></AbsoluteFill>;
};

const Print: React.FC<{ id: string; s: Shot; f: number }> = ({ id, s, f }) => {
  const base = Math.min((W * 0.86) / s.iw, 740 / s.ih), z = (s.z || 1) * lp(1, 1.07, cl(f / s.dur)) * lp(1.1, 1, out(rp(f, 0, 9)));
  const pw = s.iw * base, ph = s.ih * base, rot = (s.i % 2 ? 1 : -1) * 1.1;
  return <AbsoluteFill style={{ background: "#000", overflow: "hidden" }}><Blur id={id} img={s.img} />
    <Img src={S(id, s.img)} style={{ position: "absolute", left: (W - pw) / 2 - 12, top: 815 - ph / 2 - 12, width: pw, height: ph, border: "12px solid #efe9dc", boxShadow: "0 34px 90px rgba(0,0,0,0.75)", filter: GRADE[s.grade || "std"], transform: `scale(${z}) rotate(${rot}deg)` }} />
  </AbsoluteFill>;
};

const Doc: React.FC<{ id: string; s: Shot; f: number }> = ({ id, s, f }) => {
  const t = io(cl(f / Math.max(1, s.dur * 0.8))), [a, b] = s.kb, ww = 930, wh = 800;
  const z = lp(a[0], b[0], t), cx = lp(a[1], b[1], t), cy = lp(a[2], b[2], t), pw = ww * z, ph = pw * s.ih / s.iw;
  const x = Math.min(0, Math.max(ww - pw, ww / 2 - cx * pw)), y = Math.min(0, Math.max(wh - ph, wh / 2 - cy * ph));
  return <AbsoluteFill style={{ background: "#14110c", overflow: "hidden" }}><Blur id={id} img={s.img} b={0.22} />
    <div style={{ position: "absolute", left: (W - ww) / 2, top: 400, width: ww, height: wh, overflow: "hidden", background: "#fff", boxShadow: "0 34px 90px rgba(0,0,0,0.8)", transform: `rotate(${s.i % 2 ? 0.8 : -0.8}deg) scale(${lp(1.06, 1, out(rp(f, 0, 9)))})` }}>
      <Img src={S(id, s.img)} style={{ position: "absolute", left: x, top: y, width: pw, height: ph, filter: "sepia(0.22) contrast(1.05) brightness(0.96)" }} />
      <div style={{ position: "absolute", inset: 0, boxShadow: "inset 0 0 120px rgba(80,50,10,0.35)" }} />
    </div>
  </AbsoluteFill>;
};

const fit = (t: string, max: number, per: number, width = 940) => Math.min(max, width / (Math.max(...t.split("\n").map((l) => l.length)) * per));
const Stat: React.FC<{ id: string; s: Shot; f: number }> = ({ id, s, f }) => {
  const p = out(rp(f, 0, 8));
  return <AbsoluteFill style={{ background: "#0b0a08", overflow: "hidden" }}>{s.img ? <Blur id={id} img={s.img} b={0.55} /> : null}
    <AbsoluteFill style={{ background: "radial-gradient(ellipse at 50% 42%, rgba(0,0,0,0.25), rgba(0,0,0,0.6) 80%)" }} />
    <div style={{ position: "absolute", left: 50, right: 50, top: 480, height: 640, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", transform: `scale(${lp(1.25, 1, p) * lp(1, 1.05, cl(f / s.dur))})`, opacity: p }}>
      <div style={{ fontFamily: "CuAnton", fontSize: fit(s.big, s.big.includes("\n") ? 240 : 320, 0.47), lineHeight: 1.12, color: AMB, textAlign: "center", whiteSpace: "pre", textShadow: "0 10px 50px rgba(0,0,0,0.8)" }}>{s.big}</div>
      {s.sub ? <div style={{ fontFamily: "InterV", fontWeight: 700, fontSize: 46, lineHeight: 1.25, color: "#fff", textAlign: "center", marginTop: 26, maxWidth: 860, opacity: rp(f, 5, 14) }}>{s.sub}</div> : null}
    </div>
  </AbsoluteFill>;
};

const Quote: React.FC<{ id: string; s: Shot; f: number }> = ({ id, s, f }) => {
  const n = Math.round(s.big.length * cl(f / Math.min(s.dur * 0.55, s.big.length * 1.3))), p = out(rp(f, 0, 9)), fs = s.big.length > 90 ? 54 : s.big.length > 45 ? 66 : 82;
  return <AbsoluteFill style={{ background: "#0b0a08", overflow: "hidden" }}>{s.img ? <Blur id={id} img={s.img} b={0.5} /> : null}
    <div style={{ position: "absolute", left: 80, width: 920, top: 800, transform: `translateY(-50%) rotate(-1deg) scale(${lp(1.1, 1, p)})`, opacity: p, background: "linear-gradient(180deg,#f0e8d6,#e2d6bc)", padding: "70px 60px 56px", boxSizing: "border-box", boxShadow: "0 34px 90px rgba(0,0,0,0.8)" }}>
      <div style={{ fontFamily: "CuType", fontSize: fs, lineHeight: 1.28, color: "#1b1712", position: "relative" }}><span>{s.big.slice(0, n)}</span><span style={{ opacity: 0 }}>{s.big.slice(n)}</span></div>
      {s.sub ? <div style={{ fontFamily: "InterV", fontWeight: 600, fontSize: 28, color: "#7b2d1d", marginTop: 34, letterSpacing: 1 }}>{s.sub}</div> : null}
    </div>
  </AbsoluteFill>;
};

const Card: React.FC<{ s: Shot; f: number }> = ({ s, f }) => (
  <AbsoluteFill style={{ background: "radial-gradient(ellipse at 50% 42%, #1d1810 0%, #050505 75%)", alignItems: "center", justifyContent: "center" }}>
    <Img src={staticFile("usdoc/_fx/brand_seal.png")} style={{ width: 250, height: 250, transform: `scale(${lp(0.8, 1, out(rp(f, 0, 12)))})`, marginTop: -260, marginBottom: 46 }} />
    <div style={{ fontFamily: "InterV", fontWeight: 700, fontSize: 36, letterSpacing: 8, color: AMB, opacity: rp(f, 2, 10) }}>FULL CASE FILM</div>
    <div style={{ fontFamily: "CuAnton", fontSize: 84, color: "#fff", textAlign: "center", lineHeight: 1.18, marginTop: 22, padding: "0 80px", textTransform: "uppercase", opacity: rp(f, 4, 13) }}>{s.line}</div>
    <div style={{ fontFamily: "InterV", fontWeight: 600, fontSize: 36, color: "rgba(255,255,255,0.8)", marginTop: 36, opacity: rp(f, 6, 16) }}>on The Case Unsealed</div>
  </AbsoluteFill>
);

const Captions: React.FC<{ words: Word[] }> = ({ words }) => {
  const f = useCurrentFrame(), groups: Word[][] = []; let g: Word[] = [];
  words.forEach((w) => {
    const len = g.reduce((a, x) => a + x.w.length + 1, 0) + w.w.length;
    if (g.length && (g.length >= 3 || len > 17 || w.s - g[g.length - 1].e > 12 || /[.!?,:]$/.test(g[g.length - 1].w))) { groups.push(g); g = []; }
    g.push(w);
  });
  if (g.length) groups.push(g);
  const cur = groups.find((gr, i) => f >= gr[0].s - 2 && f < Math.min(groups[i + 1] ? groups[i + 1][0].s - 2 : 1e9, gr[gr.length - 1].e + 16));
  if (!cur) return null;
  const p = out(rp(f, cur[0].s - 2, cur[0].s + 3)), txt = cur.map((w) => w.w).join(" ");
  return <div style={{ position: "absolute", left: 60, right: 110, top: 1235, textAlign: "center", transform: `scale(${lp(0.88, 1, p)})` }}>
    {cur.map((w, i) => <span key={i} style={{ fontFamily: "CuAnton", fontSize: fit(txt, 108, 0.5, 880), lineHeight: 1.2, letterSpacing: 1, textTransform: "uppercase", color: f >= w.s - 1 && (i === cur.length - 1 || f < cur[i + 1].s - 1) ? AMB : "#fff",
      WebkitTextStroke: "10px rgba(0,0,0,0.9)", paintOrder: "stroke fill", textShadow: "0 8px 26px rgba(0,0,0,0.85)", marginRight: i < cur.length - 1 ? 22 : 0, display: "inline-block" } as any}>{w.w.replace(/["“”,.:;]+$|^["“”]/g, "")}</span>)}
  </div>;
};

const Hook: React.FC<{ t: string; f: number }> = ({ t, f }) => (
  <div style={{ position: "absolute", left: 60, right: 60, top: 196, textAlign: "center", transform: `scale(${lp(1.12, 1, out(rp(f, 0, 8)))})` }}>
    {t.split("/").map((ln, i) => <div key={i} style={{ fontFamily: "CuAnton", fontSize: fit(ln.replace(/\*/g, ""), 84, 0.47), lineHeight: 1.2, color: "#fff", letterSpacing: 0.5, textTransform: "uppercase", WebkitTextStroke: "9px rgba(0,0,0,0.9)", paintOrder: "stroke fill", textShadow: "0 6px 24px rgba(0,0,0,0.9)", whiteSpace: "pre" } as any}>
      {ln.trim().split("*").map((x, j) => <span key={j} style={{ color: j % 2 ? AMB : "#fff" }}>{x}</span>)}</div>)}
  </div>
);

export const CuShort: React.FC<{ film: Film }> = ({ film }) => {
  loadFonts();
  const f = useCurrentFrame(), id = film.id, cur = film.shots.find((s) => f >= s.from && f < s.from + s.dur), lf = cur ? f - cur.from : 0;
  const v0 = film.words[0]?.s ?? 0, v1 = film.words[film.words.length - 1]?.e ?? 0;
  const body = (s: Shot) => { const C: any = { photo: Photo, print: Print, doc: Doc, stat: Stat, quote: Quote, card: Card }[s.k]; return C ? <C id={id} s={s} f={f - s.from} /> : <OffthreadVideo muted src={S(id, s.src)} style={{ width: W, height: H, transform: `scale(${lp(1.06, 1, out(rp(f - s.from, 0, 9)))})` }} />; };
  return <AbsoluteFill style={{ background: "#000" }}>
    {film.shots.map((s, i) => <Sequence key={i} from={s.from} durationInFrames={s.dur} layout="none">{cur === s ? body(s) : null}</Sequence>)}
    {cur && cur.from > 0 && lf < 4 ? <AbsoluteFill style={{ background: "#fff", opacity: 0.16 * (1 - lf / 4) }} /> : null}
    <AbsoluteFill style={{ backgroundImage: `url(${staticFile("usdoc/_fx/grain.png")})`, backgroundPosition: `${(f * 137) % 512}px ${(f * 251) % 512}px`, opacity: 0.05, mixBlendMode: "overlay" }} />
    {cur?.k !== "card" ? <>
      <AbsoluteFill style={{ background: "linear-gradient(180deg, rgba(0,0,0,0.72) 0%, rgba(0,0,0,0.35) 20%, rgba(0,0,0,0) 30%, rgba(0,0,0,0) 56%, rgba(0,0,0,0.55) 70%, rgba(0,0,0,0.35) 100%)" }} />
      <Hook t={film.hook} f={f} />
      {cur?.loc ? <div style={{ position: "absolute", left: 0, right: 0, textAlign: "center", top: 1172, fontFamily: "InterV", fontWeight: 700, fontSize: 32, letterSpacing: 2, color: "#fff", textShadow: "0 2px 12px #000, 0 0 4px #000", opacity: rp(lf, 3, 12) }}>{cur.loc}</div> : null}
      {cur?.credit ? <div style={{ position: "absolute", left: 40, right: 40, textAlign: "center", top: 158, fontFamily: "InterV", fontSize: 20, color: "rgba(255,255,255,0.62)", textShadow: "0 1px 6px #000", whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>{cur.credit}</div> : null}
      <Captions words={film.words} />
    </> : null}
    {film.vo.map((v, i) => <Sequence key={"v" + i} from={v.from} layout="none"><Audio src={S(id, v.src)} /></Sequence>)}
    {film.sfx.map((x, i) => <Sequence key={"s" + i} from={x.from} durationInFrames={x.dur || 90} layout="none"><Audio src={S(id, x.src)} volume={x.vol} /></Sequence>)}
    {film.beds.map((m, i) => <Sequence key={"m" + i} from={m.from} durationInFrames={m.dur} layout="none">
      <Audio src={S(id, m.src)} loop startFrom={m.ss || 0} volume={(x) => m.vol * (x + m.from > v0 - 4 && x + m.from < v1 + 6 ? 1 : 1.7) * Math.min(1, (x + 8) / 16, (m.dur - x) / 24)} /></Sequence>)}
  </AbsoluteFill>;
};

const EMPTY: any = { id: "x", total: 300, hook: "", shots: [], vo: [], sfx: [], beds: [], words: [] };
export const CuRoot: React.FC = () => <Composition id="CuShort" component={CuShort as any} fps={30} width={W} height={H} durationInFrames={300} defaultProps={{ film: EMPTY }}
  calculateMetadata={({ props }: any) => ({ durationInFrames: Math.max(30, props.film.total) })} />;
