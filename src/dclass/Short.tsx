// 9:16 Shorts for Case Unsealed films, composed natively for vertical (never a crop of the 16:9 film).
// Props { film } from public/usdoc/<id>/shorts/<sid>.json (scripts/dc_vshort.py): shots with absolute frames, VO clips,
// sfx, music beds, and word timings for the big captions. Shares the reconstructions in Hack.tsx.
import React from "react";
import { AbsoluteFill, Audio, Img, Sequence, continueRender, delayRender, staticFile, useCurrentFrame } from "remotion";
import { Crt, NetHops, Printer, loadHackFonts } from "./Hack";

const W = 1080, H = 1920, AMB = "#E8B04B";
const cl = (x: number, a = 0, b = 1) => Math.max(a, Math.min(b, x));
const io = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
const rp = (f: number, a: number, b: number) => cl((f - a) / (b - a));
const lp = (a: number, b: number, t: number) => a + (b - a) * t;
const S = (id: string, p: string) => staticFile(`usdoc/${id}/${p}`);

let asked = false;
function loadFonts() {
  if (asked || typeof document === "undefined") return; asked = true;
  const h = delayRender("short fonts", { timeoutInMilliseconds: 60000 });
  const F: [string, string, any?][] = [["InterV", "usdoc/_fonts/Inter.ttf", { weight: "100 900" }], ["PlexMono", "usdoc/_fonts/IBMPlexMono-Regular.ttf", { weight: "400" }],
    ["PlexMono", "usdoc/_fonts/IBMPlexMono-Medium.ttf", { weight: "500" }], ["DcStamp", "usdoc/_dc/Anton.ttf"], ["SourceSerif", "usdoc/_fonts/SourceSerif4.ttf", { weight: "200 900" }]];
  Promise.all(F.map(([n, u, d]) => new FontFace(n, `url(${staticFile(u)})`, d).load().then((ff) => document.fonts.add(ff)).catch(() => {}))).then(() => continueRender(h));
}

type Shot = { k: string; from: number; dur: number; [x: string]: any };
type Word = { w: string; s: number; e: number };
export type ShortFilm = { id: string; total: number; title?: string; shots: Shot[]; vo: { src: string; from: number }[]; sfx: { src: string; from: number; vol?: number; dur?: number; ss?: number }[];
  beds: { src: string; from: number; dur: number; vol: number; fin?: number; fout?: number }[]; words: Word[]; duck: [number, number][] };

const Photo: React.FC<{ id: string; s: Shot; f: number }> = ({ id, s, f }) => {
  const t = cl(f / Math.max(1, s.dur)), a = s.kb?.[0] || [1.05, 0.5, 0.5], b = s.kb?.[1] || [1.16, 0.5, 0.5], k = io(t);
  const z = lp(a[0], b[0], k), cx = lp(a[1], b[1], k), cy = lp(a[2], b[2], k);
  const sc = Math.max(W / s.iw, H / s.ih) * z, pw = s.iw * sc, ph = s.ih * sc;
  let x = W / 2 - cx * pw, y = H / 2 - cy * ph; x = Math.min(0, Math.max(W - pw, x)); y = Math.min(0, Math.max(H - ph, y));
  const dx = 2.5 * Math.sin(f / 51), dy = 2 * Math.sin(f / 63 + 1);
  const grade = s.grade === "bw" ? "grayscale(1) contrast(1.12) brightness(0.92)" : s.grade === "warm" ? "sepia(0.18) saturate(0.85) contrast(1.06) brightness(0.95)" : typeof s.grade === "string" && s.grade.includes("(") ? s.grade : "saturate(0.82) contrast(1.06) brightness(0.98)";
  if (s.fit === "print") { // whole photo as a framed print on a blurred copy of itself: no tight crop of faces
    const pw2 = W * 0.8 * z, ph2 = pw2 * s.ih / s.iw, top = (s.ptop ?? 330) - (ph2 - W * 0.8 * s.ih / s.iw) * cy;
    return <AbsoluteFill style={{ background: "#000", overflow: "hidden" }}>
      <Img src={S(id, s.img)} style={{ position: "absolute", inset: -60, width: W + 120, height: H + 120, objectFit: "cover", filter: "blur(44px) brightness(0.4) saturate(0.6)" }} />
      <Img src={S(id, s.img)} style={{ position: "absolute", left: (W - pw2) / 2 + dx, top: top + dy, width: pw2, height: ph2, filter: grade, boxShadow: "0 30px 80px rgba(0,0,0,0.7)", border: "10px solid #ece6da" }} />
    </AbsoluteFill>;
  }
  return <AbsoluteFill style={{ background: "#000", overflow: "hidden" }}>
    {s.blurfill ? <Img src={S(id, s.img)} style={{ position: "absolute", inset: -60, width: W + 120, height: H + 120, objectFit: "cover", filter: "blur(40px) brightness(0.45)" }} /> : null}
    <Img src={S(id, s.img)} style={{ position: "absolute", left: x + dx, top: y + dy, width: pw, height: ph, filter: grade }} />
  </AbsoluteFill>;
};

const Card: React.FC<{ id: string; s: Shot; f: number }> = ({ id, s, f }) => {
  const a = rp(f, 4, 22);
  return <AbsoluteFill style={{ background: "radial-gradient(ellipse at 50% 42%, #15120e 0%, #050505 75%)", alignItems: "center", justifyContent: "center" }}>
    <Img src={staticFile("usdoc/_fx/brand_seal.png")} style={{ width: 230, height: 230, opacity: a, transform: `scale(${lp(0.92, 1, io(a))})`, marginBottom: 54 }} />
    <div style={{ fontFamily: "InterV", fontWeight: 500, fontSize: 34, letterSpacing: 10, color: AMB, opacity: rp(f, 12, 30) }}>FULL FILM</div>
    <div style={{ fontFamily: "SourceSerif", fontWeight: 600, fontSize: 74, color: "#f3efe6", textAlign: "center", lineHeight: 1.12, marginTop: 20, padding: "0 90px", opacity: rp(f, 16, 36) }}>{s.line || "The Seventy-Five Cent Trail"}</div>
    <div style={{ fontFamily: "InterV", fontWeight: 600, fontSize: 36, letterSpacing: 6, color: "rgba(255,255,255,0.8)", marginTop: 44, opacity: rp(f, 24, 44) }}>THE CASE UNSEALED</div>
  </AbsoluteFill>;
};

const Body: React.FC<{ id: string; s: Shot }> = ({ id, s }) => {
  const f = useCurrentFrame();
  switch (s.k) {
    case "photo": return <Photo id={id} s={s} f={f} />;
    case "crt": return <Crt id={id} s={s} f={f} w={W} h={H} len={s.dur} />;
    case "printer": return <Printer id={id} s={s} f={f} w={W} h={H} len={s.dur} />;
    case "net": return <NetHops id={id} s={s} f={f} w={W} h={H} len={s.dur} />;
    case "card": return <Card id={id} s={s} f={f} />;
    default: return <AbsoluteFill style={{ background: "#000" }} />;
  }
};

/** big word captions: groups of up to 3 words (or ~16 chars), current word in amber, inside the Shorts safe area */
const Captions: React.FC<{ words: Word[]; y?: number }> = ({ words, y = 1180 }) => {
  const f = useCurrentFrame();
  const groups: Word[][] = []; let g: Word[] = [];
  words.forEach((w, i) => {
    const len = g.reduce((a, x) => a + x.w.length + 1, 0) + w.w.length;
    const gap = g.length ? w.s - g[g.length - 1].e : 0;
    if (g.length && (g.length >= 3 || len > 16 || gap > 12 || /[.!?,]$/.test(g[g.length - 1].w))) { groups.push(g); g = []; }
    g.push(w);
  });
  if (g.length) groups.push(g);
  const cur = groups.find((gr, i) => f >= gr[0].s - 2 && f < (groups[i + 1] ? Math.min(groups[i + 1][0].s - 2, gr[gr.length - 1].e + 18) : gr[gr.length - 1].e + 18));
  if (!cur) return null;
  const pop = rp(f, cur[0].s - 2, cur[0].s + 4);
  return <div style={{ position: "absolute", left: 70, right: 130, top: y, textAlign: "center", transform: `scale(${lp(0.9, 1, io(pop))})`, opacity: pop }}>
    {cur.map((w, i) => <span key={i} style={{ fontFamily: "DcStamp", fontSize: 104, lineHeight: 1.08, letterSpacing: 1.5, textTransform: "uppercase",
      color: f >= w.s && f < w.e + 4 ? AMB : "#fff", WebkitTextStroke: "3px rgba(0,0,0,0.85)", paintOrder: "stroke fill",
      textShadow: "0 6px 26px rgba(0,0,0,0.9)", marginRight: 22 } as any}>{w.w.replace(/[",]/g, "")}</span>)}
  </div>;
};

export const DcShort: React.FC<{ film: ShortFilm }> = ({ film }) => {
  loadFonts(); loadHackFonts();
  const f = useCurrentFrame(), id = film.id;
  const duckAt = (fr: number) => { for (const [a, b] of film.duck) { if (fr >= a - 8 && fr <= b + 12) return 0.32; } return 1; };
  const cur = film.shots.find((s) => f >= s.from && f < s.from + s.dur);
  const lab = cur && (cur.label || ["crt", "printer", "net"].includes(cur.k) ? cur.label || "RECONSTRUCTION" : "");
  return (
    <AbsoluteFill style={{ background: "#000" }}>
      {film.shots.map((s, i) => <Sequence key={i} from={s.from} durationInFrames={s.dur + (s.ovl || 0)} layout="none">
        <AbsoluteFill style={{ opacity: s.fin ? rp(f - s.from, 0, s.fin) : 1 }}><Body id={id} s={s} /></AbsoluteFill>
      </Sequence>)}
      {/* grade: grain + vignette + top/bottom shade for legibility */}
      <AbsoluteFill style={{ backgroundImage: `url(${staticFile("usdoc/_fx/grain.png")})`, backgroundPosition: `${(f * 137) % 512}px ${(f * 251) % 512}px`, opacity: 0.08, mixBlendMode: "overlay" }} />
      <AbsoluteFill style={{ background: "radial-gradient(ellipse at 50% 48%, rgba(0,0,0,0) 50%, rgba(0,0,0,0.55) 100%)" }} />
      <AbsoluteFill style={{ background: "linear-gradient(180deg, rgba(0,0,0,0.55) 0%, rgba(0,0,0,0) 18%, rgba(0,0,0,0) 55%, rgba(0,0,0,0.5) 72%, rgba(0,0,0,0) 90%)" }} />
      {cur?.k !== "card" ? <>
        {film.title ? <div style={{ position: "absolute", left: 70, right: 70, top: 210, display: "flex", alignItems: "center", gap: 18, opacity: rp(f, 0, 10) }}>
          <Img src={staticFile("usdoc/_fx/brand_seal.png")} style={{ width: 62, height: 62, opacity: 0.85 }} />
          <div style={{ fontFamily: "InterV", fontWeight: 700, fontSize: 34, letterSpacing: 5, color: "#fff", textTransform: "uppercase", textShadow: "0 2px 14px #000" }}>{film.title}</div>
        </div> : null}
        {lab ? <div style={{ position: "absolute", left: 72, top: 300, fontFamily: "InterV", fontSize: 24, letterSpacing: 6, color: "rgba(255,255,255,0.72)", textShadow: "0 1px 10px #000" }}>{lab}</div> : null}
        {cur?.credit ? <div style={{ position: "absolute", left: 72, top: lab ? 340 : 300, fontFamily: "InterV", fontSize: 21, color: "rgba(255,255,255,0.6)", textShadow: "0 1px 8px #000", maxWidth: 820 }}>{cur.credit}</div> : null}
        {cur?.loc ? <div style={{ position: "absolute", left: 72, top: 1060, fontFamily: "InterV", fontSize: 30, letterSpacing: 6, color: "rgba(255,255,255,0.9)", textTransform: "uppercase", textShadow: "0 2px 14px #000", opacity: rp(f - cur.from, 6, 20) }}>
          <span style={{ display: "inline-block", width: 12, height: 12, background: AMB, borderRadius: 9, marginRight: 16, verticalAlign: "middle" }} />{cur.loc}</div> : null}
        <Captions words={film.words} y={cur?.capY ?? (cur?.k === "printer" ? 1470 : cur?.k === "crt" ? 1390 : cur?.fit === "print" ? 1500 : 1180)} />
      </> : null}
      {film.vo.map((v, i) => <Sequence key={"v" + i} from={v.from} layout="none"><Audio src={S(id, v.src)} /></Sequence>)}
      {film.sfx.map((x, i) => <Sequence key={"s" + i} from={x.from} durationInFrames={x.dur || 600} layout="none"><Audio src={S(id, x.src)} startFrom={x.ss || 0} volume={x.vol ?? 0.4} /></Sequence>)}
      {film.beds.map((m, i) => <Sequence key={"m" + i} from={m.from} durationInFrames={m.dur} layout="none">
        <Audio src={S(id, m.src)} loop volume={(x) => m.vol * duckAt(m.from + x) * Math.min(1, x / (m.fin || 20), (m.dur - x) / (m.fout || 30))} />
      </Sequence>)}
    </AbsoluteFill>
  );
};
