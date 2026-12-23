// Physical reconstructions for dc-koch (and later films): a 1980s CRT terminal in a dark room, a dot-matrix printer
// printing an intruder's session, and a network map that follows a connection hop by hop.
// Every component is size-agnostic (w × h), so the 16:9 film (Declass) and the 9:16 Shorts (DcShort) share them.
import React from "react";
import { AbsoluteFill, Audio, Img, Sequence, continueRender, delayRender, staticFile } from "remotion";

export const FPSH = 30;
const AMB = "#E8B04B", REDC = "#D9463B";
export const VT = "VT323", PLEX = "PlexMono", INTER = "InterV";
const cl = (x: number, a = 0, b = 1) => Math.max(a, Math.min(b, x));
const io = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
const eo = (t: number) => 1 - Math.pow(1 - t, 3);
const rp = (f: number, a: number, b: number, e = (x: number) => x) => e(cl((f - a) / (b - a)));
const lp = (a: number, b: number, t: number) => a + (b - a) * t;
const rnd = (i: number) => { const x = Math.sin(i * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
const AU = (id: string, n: string) => staticFile(`usdoc/${id}/audio/${n}.mp3`);

let vtAsked = false;
export function loadHackFonts() {
  if (vtAsked || typeof document === "undefined") return; vtAsked = true;
  const h = delayRender("hack fonts", { timeoutInMilliseconds: 60000 });
  new FontFace(VT, `url(${staticFile("usdoc/_dc/VT323.ttf")})`).load().then((ff) => { document.fonts.add(ff); continueRender(h); }).catch(() => continueRender(h));
}

/** camera: kb = [[z,cx,cy],[z,cx,cy]] (normalised stage coords) + a slow handheld drift */
function cam(kb: number[][] | undefined, t: number, f: number, w: number, h: number, drift = 1) {
  const a = kb?.[0] || [1, 0.5, 0.5], b = kb?.[1] || a, k = io(cl(t));
  const z = lp(a[0], b[0], k), cx = lp(a[1], b[1], k), cy = lp(a[2], b[2], k);
  const dx = drift * (3.2 * Math.sin(f / 53) + 1.6 * Math.sin(f / 23 + 2)), dy = drift * (2.4 * Math.sin(f / 67 + 1) + 1.1 * Math.sin(f / 31));
  return { z, tf: `translate(${w / 2 + dx}px, ${h / 2 + dy}px) scale(${z}) translate(${-cx * w}px, ${-cy * h}px)` };
}

/** per-character reveal times for a typed line (human cadence, deterministic) */
function charTimes(t: string, at: number, cps: number, seed: number) {
  const out: number[] = []; let c = at;
  for (let i = 0; i < t.length; i++) {
    out.push(c);
    const r = rnd(seed * 97 + i), ch = t[i];
    c += (1 / cps) * (0.45 + 1.15 * r) * (ch === " " ? 1.5 : 1) * (r > 0.94 ? 3.2 : 1);
  }
  return { times: out, end: c };
}

/** CSS matrix3d mapping the rectangle (0,0)-(w,h) onto quad q = [TL, TR, BR, BL] (px) */
function quadMatrix(w: number, h: number, q: number[][]) {
  const src = [[0, 0], [w, 0], [w, h], [0, h]], A: number[][] = [], B: number[] = [];
  for (let i = 0; i < 4; i++) {
    const [x, y] = src[i], [u, v] = q[i];
    A.push([x, y, 1, 0, 0, 0, -u * x, -u * y]); B.push(u);
    A.push([0, 0, 0, x, y, 1, -v * x, -v * y]); B.push(v);
  }
  // gaussian elimination
  for (let c = 0; c < 8; c++) {
    let p = c; for (let r = c + 1; r < 8; r++) if (Math.abs(A[r][c]) > Math.abs(A[p][c])) p = r;
    [A[c], A[p]] = [A[p], A[c]]; [B[c], B[p]] = [B[p], B[c]];
    for (let r = 0; r < 8; r++) if (r !== c) { const k = A[r][c] / A[c][c]; for (let j = c; j < 8; j++) A[r][j] -= k * A[c][j]; B[r] -= k * B[c]; }
  }
  const [a, b, c, d, e, f, g, hh] = B.map((x, i) => x / A[i][i]);
  return `matrix3d(${a},${d},0,${g},${b},${e},0,${hh},0,0,1,0,${c},${f},0,1)`;
}

/** terminal mode on a real photo: the screen quad of the photo gets live phosphor text (s.src, s.w, s.h, s.quad normalised) */
const PhotoTerminal: React.FC<{ id: string; s: any; f: number; fx: number; w: number; h: number }> = ({ id, s, f, fx, w, h }) => {
  const sc = Math.max(w / s.w, h / s.h) * (s.fill || 1), pw = s.w * sc, ph = s.h * sc, ox = (w - pw) * (s.ax ?? 0.5), oy = (h - ph) * (s.ay ?? 0.5);
  const q = (s.quad as number[][]).map(([x, y]) => [ox + x * pw, oy + y * ph]);
  const SW = 1000, SH = 700, glowA = 0.5 + 0.06 * Math.sin(f / 9);
  const cx = (q[0][0] + q[2][0]) / 2, cy = (q[0][1] + q[2][1]) / 2, R = Math.hypot(q[2][0] - q[0][0], q[2][1] - q[0][1]);
  return <>
    <Img src={staticFile(`usdoc/${id}/${s.src}`)} style={{ position: "absolute", left: ox, top: oy, width: pw, height: ph, filter: `brightness(${s.bright ?? 0.62}) contrast(1.1) saturate(0.75) sepia(0.12)` }} />
    {/* the screen's light falling on the bezel, case and keys */}
    <div style={{ position: "absolute", left: cx - R * 1.3, top: cy - R * 0.9, width: R * 2.6, height: R * 2.4, background: `radial-gradient(ellipse at 50% 40%, rgba(110,255,160,${0.20 * glowA}) 0%, rgba(110,255,160,${0.07 * glowA}) 35%, rgba(0,0,0,0) 65%)`, mixBlendMode: "screen" }} />
    <div style={{ position: "absolute", left: 0, top: 0, width: SW, height: SH, transformOrigin: "0 0", transform: quadMatrix(SW, SH, q) }}>
      <Screen lines={s.lines || []} hl={s.hl} f={fx} sw={SW} sh={SH} rows={s.rows || 15} phos={s.phos} />
    </div>
    <div style={{ position: "absolute", inset: 0, background: "radial-gradient(ellipse at 45% 40%, rgba(0,0,0,0) 40%, rgba(0,0,0,0.5) 100%)" }} />
  </>;
};

export type CrtLine = { t: string; at: number; cps?: number; c?: "dim" | "hi" | "amber" | "red"; snd?: boolean };
type Hl = { line: number; from: number; to: number; at: number; c?: string };

/** the screen itself (phosphor text, scanlines, curvature). sw × sh px */
const Screen: React.FC<{ lines: CrtLine[]; hl?: Hl[]; f: number; sw: number; sh: number; rows?: number; phos?: string; cursor?: boolean }> = ({ lines, hl = [], f, sw, sh, rows = 15, phos = "#9CFFB4", cursor = true }) => {
  const sec = f / FPSH, fs = sh / (rows * 1.18), lh = fs * 1.18;
  const shown: { txt: string; full: string; c?: string; i: number; typing: boolean }[] = [];
  lines.forEach((L, i) => {
    if (sec < L.at) return;
    if (!L.cps) { shown.push({ txt: L.t, full: L.t, c: L.c, i, typing: false }); return; }
    const { times, end } = charTimes(L.t, L.at, L.cps, i + 1);
    const n = times.filter((x) => x <= sec).length;
    shown.push({ txt: L.t.slice(0, n), full: L.t, c: L.c, i, typing: sec < end });
  });
  const vis = shown.slice(-rows), flick = 0.965 + 0.035 * rnd(Math.floor(f / 2)), roll = ((f * 2.2) % (sh * 1.6)) - sh * 0.3;
  const col = (c?: string) => (c === "dim" ? "rgba(156,255,180,0.55)" : c === "amber" ? "#FFC46B" : c === "red" ? "#FF8A7A" : c === "hi" ? "#D8FFE2" : phos);
  const last = vis[vis.length - 1], blink = Math.floor(f / 16) % 2 === 0;
  return (
    <div style={{ position: "absolute", inset: 0, overflow: "hidden", borderRadius: sh * 0.07, background: "radial-gradient(ellipse at 50% 45%, #0b1f14 0%, #06120b 60%, #020604 100%)" }}>
      <div style={{ position: "absolute", left: sw * 0.06, top: sh * 0.07, right: sw * 0.05, opacity: flick, fontFamily: VT, fontSize: fs, lineHeight: `${lh}px`, whiteSpace: "pre", fontVariantLigatures: "none", fontFeatureSettings: '"liga" 0, "clig" 0' } as any}>
        {vis.map((L) => {
          const hs = hl.filter((x) => x.line === L.i && sec >= x.at);
          let body: React.ReactNode = L.txt;
          if (hs.length) {
            const x = hs[0], a = L.txt.slice(0, x.from), m = L.txt.slice(x.from, x.to), z = L.txt.slice(x.to);
            body = <>{a}<span style={{ background: x.c || col(L.c), color: "#041008", textShadow: "none", boxShadow: `0 0 ${fs * 0.5}px ${x.c || col(L.c)}` }}>{m}</span>{z}</>;
          }
          const isLast = L === last;
          return <div key={L.i} style={{ color: col(L.c), textShadow: `0 0 ${fs * 0.22}px ${col(L.c)}, 0 0 ${fs * 0.7}px rgba(60,255,130,0.28)` }}>
            {body}{isLast && cursor && (L.typing || blink) ? <span style={{ background: col(L.c), boxShadow: `0 0 ${fs * 0.4}px ${col(L.c)}` }}>{" "}</span> : null}
          </div>;
        })}
      </div>
      {/* scanlines, rolling refresh bar, glass curvature + reflection */}
      <div style={{ position: "absolute", inset: 0, background: `repeating-linear-gradient(0deg, rgba(0,0,0,0.28) 0px, rgba(0,0,0,0.28) ${Math.max(1, sh / 380)}px, transparent ${Math.max(1, sh / 380)}px, transparent ${Math.max(2, sh / 190)}px)` }} />
      <div style={{ position: "absolute", left: 0, right: 0, top: roll, height: sh * 0.25, background: "linear-gradient(180deg, rgba(160,255,190,0) 0%, rgba(160,255,190,0.035) 70%, rgba(160,255,190,0) 100%)" }} />
      <div style={{ position: "absolute", inset: 0, borderRadius: sh * 0.07, boxShadow: `inset 0 0 ${sh * 0.16}px rgba(0,0,0,0.95), inset 0 0 ${sh * 0.04}px rgba(0,0,0,0.9)` }} />
      <div style={{ position: "absolute", left: "-10%", top: "-30%", width: "70%", height: "75%", background: "radial-gradient(ellipse at 40% 40%, rgba(255,255,255,0.07) 0%, rgba(255,255,255,0) 60%)", transform: "rotate(-12deg)" }} />
    </div>
  );
};

/** typing / tone audio for a set of lines */
const LineAudio: React.FC<{ id: string; lines: CrtLine[]; vol?: number; src?: string }> = ({ id, lines, vol = 0.32, src = "k_typing" }) => (
  <>{lines.map((L, i) => {
    if (!L.cps || L.snd === false) return null;
    const { end } = charTimes(L.t, L.at, L.cps, i + 1), d = Math.max(4, Math.round((end - L.at) * FPSH));
    return <Sequence key={i} from={Math.round(L.at * FPSH)} durationInFrames={d} layout="none">
      <Audio src={AU(id, src)} startFrom={Math.round(rnd(i + 5) * 20 * FPSH)} volume={(x) => vol * Math.min(1, x / 3, (d - x) / 4)} />
    </Sequence>;
  })}</>
);

/** a whole dark room with a terminal on a desk. s: { lines, hl, kb, phos, rows, room (ambience vol), mode: "room"|"close" } */
export const Crt: React.FC<{ id: string; s: any; f: number; w: number; h: number; len: number }> = ({ id, s, f, w, h, len }) => {
  loadHackFonts();
  const t = f / Math.max(1, len), { z, tf } = cam(s.kb, t, f, w, h, s.drift ?? 1);
  const portrait = h > w;
  const MW = portrait ? w * 0.92 : Math.min(w * 0.46, h * 0.82), MH = MW * 0.78, mx = (w - MW) / 2, my = portrait ? h * 0.3 : h * 0.16;
  const t0 = Math.round((s.t0 || 0) * FPSH), fx = f + t0;
  const sw = MW * 0.8, sh = MH * 0.74, sx = mx + (MW - sw) / 2, sy = my + MH * 0.1;
  const dof = cl((z - 1.15) * 2.4, 0, 6), glowA = 0.22 + 0.04 * Math.sin(f / 9);
  const kbY = my + MH + (portrait ? h * 0.12 : h * 0.1);
  return (
    <AbsoluteFill style={{ background: "#040505", overflow: "hidden" }}>
      {s.src ? <div style={{ position: "absolute", left: 0, top: 0, width: w, height: h, transformOrigin: "0 0", transform: tf }}><PhotoTerminal id={id} s={s} f={f} fx={fx} w={w} h={h} /></div> :
      <div style={{ position: "absolute", left: 0, top: 0, width: w, height: h, transformOrigin: "0 0", transform: tf }}>
        {/* back wall: cool window light through blinds, falling off into the dark */}
        <div style={{ position: "absolute", inset: 0, filter: `blur(${dof}px)`, background: "linear-gradient(180deg, #0c1013 0%, #090b0c 55%, #050606 100%)" }}>
          <div style={{ position: "absolute", left: portrait ? -w * 0.2 : -w * 0.05, top: -h * 0.05, width: w * 0.5, height: h * 0.75, opacity: 0.55,
            background: "repeating-linear-gradient(172deg, rgba(150,175,200,0.11) 0px, rgba(150,175,200,0.11) 22px, transparent 22px, transparent 52px)",
            WebkitMaskImage: "radial-gradient(ellipse at 40% 40%, #000 0%, transparent 70%)", maskImage: "radial-gradient(ellipse at 40% 40%, #000 0%, transparent 70%)", filter: "blur(3px)" } as any} />
          <div style={{ position: "absolute", left: w * 0.5 - w * 0.6, top: my - h * 0.2, width: w * 1.2, height: h * 0.9, background: `radial-gradient(ellipse at 50% 45%, rgba(70,255,140,${glowA * 0.35}) 0%, rgba(70,255,140,0) 55%)` }} />
        </div>
        {/* desk */}
        <div style={{ position: "absolute", left: 0, right: 0, top: my + MH * 0.96, bottom: 0, filter: `blur(${dof * 0.6}px)`,
          background: "linear-gradient(180deg, #17130f 0%, #0d0b09 60%, #070605 100%)" }}>
          <div style={{ position: "absolute", left: w * 0.15, right: w * 0.15, top: 0, height: h * 0.25, background: `radial-gradient(ellipse at 50% 0%, rgba(90,255,150,${glowA * 0.5}) 0%, rgba(90,255,150,0) 70%)` }} />
        </div>
        {/* monitor body */}
        <div style={{ position: "absolute", left: mx, top: my, width: MW, height: MH, borderRadius: MW * 0.05,
          background: "linear-gradient(170deg, #3d3a34 0%, #2a2824 45%, #171613 100%)", boxShadow: `0 ${MH * 0.08}px ${MH * 0.15}px rgba(0,0,0,0.85), inset 0 2px 1px rgba(255,255,255,0.08)` }}>
          <div style={{ position: "absolute", left: MW * 0.06, top: MH * 0.05, right: MW * 0.06, bottom: MH * 0.12, borderRadius: MW * 0.035, background: "#0b0b0a", boxShadow: "inset 0 6px 18px rgba(0,0,0,0.95), 0 1px 0 rgba(255,255,255,0.06)" }} />
          <div style={{ position: "absolute", right: MW * 0.08, bottom: MH * 0.035, width: MW * 0.012, height: MW * 0.012, borderRadius: 99, background: "#7dff9e", boxShadow: "0 0 8px #3f6" }} />
          <div style={{ position: "absolute", left: MW * 0.08, bottom: MH * 0.03, fontFamily: INTER, fontSize: MW * 0.016, letterSpacing: MW * 0.004, color: "rgba(220,215,200,0.32)" }}>digital</div>
        </div>
        <div style={{ position: "absolute", left: sx, top: sy, width: sw, height: sh }}>
          <Screen lines={s.lines || []} hl={s.hl} f={fx} sw={sw} sh={sh} rows={s.rows || 15} phos={s.phos} />
        </div>
        {/* keyboard, foreground, out of focus */}
        <div style={{ position: "absolute", left: w * 0.5 - MW * 0.62, top: kbY, width: MW * 1.24, height: MW * 0.22, borderRadius: MW * 0.02, filter: `blur(${2.5 + dof * 0.4}px)`,
          background: "linear-gradient(180deg, #2b2925 0%, #161512 100%)", boxShadow: "0 -2px 0 rgba(255,255,255,0.05)", transform: "perspective(900px) rotateX(38deg)" }}>
          {Array.from({ length: 4 }).map((_, r) => <div key={r} style={{ display: "flex", gap: MW * 0.006, position: "absolute", left: MW * (0.04 + r * 0.012), top: MW * (0.025 + r * 0.045) }}>
            {Array.from({ length: 15 }).map((__, c) => <div key={c} style={{ width: MW * 0.068, height: MW * 0.036, borderRadius: 4, background: `rgba(${120 + 30 * rnd(r * 15 + c)},${115 + 25 * rnd(r * 15 + c)},100,0.16)`, boxShadow: `0 -1px 0 rgba(120,255,160,${glowA * 0.4})` }} />)}
          </div>)}
        </div>
      </div>}
      {s.room ? <Audio src={AU(id, "k_room")} loop volume={(x) => s.room * Math.min(1, x / 20, (len - x) / 20)} /> : null}
      <LineAudio id={id} lines={(s.lines || []).map((L: CrtLine) => (L.at * FPSH >= t0 ? { ...L, at: L.at - t0 / FPSH } : { ...L, snd: false }))} vol={s.tvol ?? 0.3} />
    </AbsoluteFill>
  );
};

/** dot-matrix printer printing lines onto green-bar fanfold paper. s: { lines:[{t,at}], kb, cps } */
export const Printer: React.FC<{ id: string; s: any; f: number; w: number; h: number; len: number }> = ({ id, s, f, w, h, len }) => {
  const t = f / Math.max(1, len), { z, tf } = cam(s.kb, t, f, w, h, s.drift ?? 1), sec = f / FPSH;
  const portrait = h > w, PW = portrait ? w * 0.9 : w * 0.5, px = (w - PW) / 2, slotY = portrait ? h * 0.68 : h * 0.72;
  const fs = PW / (portrait ? 30 : 36), lh = fs * 1.55, perLine = s.lineDur || 0.42;
  const lines: { t: string; at: number }[] = s.lines || [];
  const done = lines.filter((L) => sec >= L.at), cur = done[done.length - 1];
  // paper feed: after each line prints, the paper steps up one line (motor step); line k sits (F - k) lines above the platen
  const feed = lines.reduce((acc, L) => acc + rp(sec, L.at + perLine, L.at + perLine + 0.12, io), 0);
  const contH = slotY + h * 0.2, platen = contH - lh * 1.15;
  const headP = cur ? cl((sec - cur.at) / perLine) : 1, printing = cur && sec < cur.at + perLine;
  const dof = cl((z - 1.2) * 2.2, 0, 5);
  return (
    <AbsoluteFill style={{ background: "#060505", overflow: "hidden" }}>
      <div style={{ position: "absolute", left: 0, top: 0, width: w, height: h, transformOrigin: "0 0", transform: tf }}>
        <div style={{ position: "absolute", inset: 0, filter: `blur(${dof}px)`, background: "radial-gradient(ellipse at 30% 20%, #2a241d 0%, #130f0c 50%, #070606 100%)" }} />
        {/* paper: rises out of the slot, tilting away from us */}
        <div style={{ position: "absolute", left: px, width: PW, top: -h * 0.2, height: slotY + h * 0.2, overflow: "hidden", transformOrigin: "50% 100%", transform: "perspective(1400px) rotateX(14deg)" }}>
          <div style={{ position: "absolute", left: 0, right: 0, bottom: 0, top: 0, background: "#e9e5d8",
            backgroundImage: `repeating-linear-gradient(0deg, rgba(110,160,120,0.20) 0px, rgba(110,160,120,0.20) ${lh * 3}px, transparent ${lh * 3}px, transparent ${lh * 6}px)`,
            backgroundPosition: `0 ${feed * lh}px`, boxShadow: "inset 0 0 60px rgba(60,40,20,0.35)" }}>
            {/* tractor holes */}
            {[0, 1].map((side) => <div key={side} style={{ position: "absolute", top: 0, bottom: 0, [side ? "right" : "left"]: PW * 0.012, width: PW * 0.03,
              backgroundImage: `radial-gradient(circle, #1a1612 ${PW * 0.007}px, transparent ${PW * 0.0075}px)`, backgroundSize: `${PW * 0.03}px ${lh}px`, backgroundPosition: `0 ${feed * lh}px` } as any} />)}
            <div style={{ position: "absolute", top: 0, bottom: 0, left: PW * 0.055, width: 1, background: "rgba(0,0,0,0.12)" }} />
            <div style={{ position: "absolute", top: 0, bottom: 0, right: PW * 0.055, width: 1, background: "rgba(0,0,0,0.12)" }} />
            {/* printed lines */}
            {done.map((L, i) => {
              const k = lines.indexOf(L), y = platen - (feed - k) * lh - fs;
              const n = L === cur ? Math.floor(L.t.length * headP) : L.t.length;
              return <div key={k} style={{ position: "absolute", left: PW * 0.09, top: y, fontFamily: PLEX, fontWeight: 500, fontSize: fs, letterSpacing: fs * 0.04, whiteSpace: "pre",
                color: "rgba(28,26,36,0.86)", filter: "blur(0.35px)",
                WebkitMaskImage: `radial-gradient(circle, #000 ${fs * 0.055}px, rgba(0,0,0,0.35) ${fs * 0.075}px, transparent ${fs * 0.085}px)`, WebkitMaskSize: `${fs * 0.13}px ${fs * 0.13}px` } as any}>{L.t.slice(0, n)}</div>;
            })}
            <div style={{ position: "absolute", inset: 0, background: "linear-gradient(90deg, rgba(40,30,20,0.28) 0%, rgba(0,0,0,0) 18%, rgba(0,0,0,0) 70%, rgba(40,30,20,0.38) 100%)" }} />
            <div style={{ position: "absolute", inset: 0, backgroundImage: `url(${staticFile("usdoc/_fx/grain.png")})`, opacity: 0.35, mixBlendMode: "multiply" }} />
            <div style={{ position: "absolute", left: 0, right: 0, top: 0, height: "62%", background: "linear-gradient(180deg, rgba(6,5,5,1) 0%, rgba(6,5,5,0.6) 45%, rgba(6,5,5,0) 100%)" }} />
          </div>
        </div>
        {/* printer body + moving head */}
        <div style={{ position: "absolute", left: px - PW * 0.12, width: PW * 1.24, top: slotY - h * 0.005, height: h * 0.4, borderRadius: PW * 0.02,
          background: "linear-gradient(180deg, #8d8677 0%, #5e584d 18%, #3a362f 60%, #1e1c18 100%)", boxShadow: "0 -6px 18px rgba(0,0,0,0.6), inset 0 2px 1px rgba(255,255,255,0.25)" }}>
          <div style={{ position: "absolute", left: PW * 0.1, right: PW * 0.1, top: h * 0.012, height: h * 0.012, background: "#0c0b0a", borderRadius: 3 }} />
          <div style={{ position: "absolute", top: -h * 0.004, left: PW * (0.12 + 0.94 * (printing ? headP : 0.98)), width: PW * 0.07, height: h * 0.03, borderRadius: 4,
            background: "linear-gradient(180deg, #2b2925, #111)", boxShadow: "0 2px 6px rgba(0,0,0,0.8)" }} />
          <div style={{ position: "absolute", right: PW * 0.06, top: h * 0.05, display: "flex", gap: 10 }}>
            {["#7dff9e", printing ? "#ffcf6b" : "#3a3020"].map((c, i) => <div key={i} style={{ width: PW * 0.012, height: PW * 0.012, borderRadius: 99, background: c, boxShadow: `0 0 6px ${c}` }} />)}
          </div>
        </div>
        {/* warm lamp from top-left */}
        <div style={{ position: "absolute", inset: 0, background: "radial-gradient(ellipse at 25% 10%, rgba(255,210,150,0.10) 0%, rgba(0,0,0,0) 55%)", mixBlendMode: "screen" }} />
      </div>
      {lines.map((L, i) => <Sequence key={i} from={Math.round(L.at * FPSH)} durationInFrames={Math.round(perLine * FPSH) + 5} layout="none">
        <Audio src={AU(id, "k_printer")} startFrom={Math.round((1 + rnd(i) * 14) * FPSH)} volume={(x) => (s.pvol ?? 0.45) * Math.min(1, x / 2, (perLine * FPSH + 5 - x) / 3)} />
      </Sequence>)}
      {s.room ? <Audio src={AU(id, "k_room")} loop volume={(x) => s.room * Math.min(1, x / 20, (len - x) / 20)} /> : null}
    </AbsoluteFill>
  );
};

type Node = { ll: [number, number]; name: string; sub?: string; at: number; red?: boolean; dy?: number; dx?: number };
const geoMem: Record<string, any> = {};
function useWorld(id: string) {
  const [, force] = React.useState(0);
  const [hd] = React.useState(() => (geoMem[id] ? null : delayRender("hack geo", { timeoutInMilliseconds: 60000 })));
  React.useEffect(() => {
    if (geoMem[id]) { if (hd !== null) continueRender(hd); return; }
    fetch(staticFile(`usdoc/${id}/geo/world.json`)).then((r) => r.json()).then((j) => { geoMem[id] = j; force((x) => x + 1); if (hd !== null) continueRender(hd); });
  }, [id]);
  return geoMem[id];
}

/** network trace map: hops light one by one, the line draws itself, a packet runs along it, a trace log types alongside.
 *  s: { nodes:[{ll,name,sub,at}], cams:[{at, ll:[lon,lat], span}], log:true, title } */
export const NetHops: React.FC<{ id: string; s: any; f: number; w: number; h: number; len: number }> = ({ id, s, f, w, h, len }) => {
  loadHackFonts();
  const geo = useWorld(id), sec = f / FPSH, portrait = h > w;
  const nodes: Node[] = s.nodes || [];
  const cams: { at: number; ll: [number, number]; span: number }[] = s.cams || [{ at: 0, ll: [-30, 42], span: 140 }];
  let ci = 0; while (ci < cams.length - 1 && sec >= cams[ci + 1].at) ci++;
  const A0 = cams[ci], B0 = cams[Math.min(ci + 1, cams.length - 1)];
  // camera holds on A0, then moves to B0 during the last `mv` seconds before B0.at (B0.at = arrival time)
  const mv = Math.max(0.01, Math.min(B0.at - A0.at, s.camMove || 2.4));
  const c = ci < cams.length - 1 ? io(cl((sec - (B0.at - mv)) / mv)) : 0;
  // big zooms: widen before panning (zoom out) or pan before zooming in, so the frame never sits on empty land mid-move
  const big = Math.max(A0.span, B0.span) / Math.min(A0.span, B0.span) > 2.5, out = B0.span > A0.span;
  const cs = big ? (out ? io(cl(c / 0.6)) : io(cl((c - 0.4) / 0.6))) : c, cp = big ? (out ? io(cl((c - 0.3) / 0.7)) : io(cl(c / 0.7))) : c;
  const lon = lp(A0.ll[0], B0.ll[0], cp), lat = lp(A0.ll[1], B0.ll[1], cp), span = Math.max(s.minSpan ?? 9, Math.exp(lp(Math.log(A0.span), Math.log(B0.span), cs)));
  const drift = 0.0006 * span * Math.sin(f / 70);
  const ppd = (portrait ? h : w) / span, K = Math.cos((lat * Math.PI) / 180);
  const P = (a: number, b: number): [number, number] => [w / 2 + (a - lon - drift * 40) * ppd * K, h / 2 - (b - lat) * ppd];
  const land: string[] = [];
  if (geo) for (const cc of geo) for (const ring of cc.rings as [number, number][][]) {
    let d = "", minx = 1e9, maxx = -1e9, miny = 1e9, maxy = -1e9;
    ring.forEach(([a, b], i) => { const [x, y] = P(a, b); minx = Math.min(minx, x); maxx = Math.max(maxx, x); miny = Math.min(miny, y); maxy = Math.max(maxy, y); d += (i ? "L" : "M") + x.toFixed(1) + "," + y.toFixed(1); });
    if (maxx > -50 && minx < w + 50 && maxy > -50 && miny < h + 50) land.push(d + "Z");
  }
  const gstep = span > 60 ? 15 : span > 20 ? 5 : 1, grid: any[] = [];
  for (let g = Math.floor((lon - span) / gstep) * gstep; g <= lon + span; g += gstep) { const [x] = P(g, lat); grid.push(<line key={"gx" + g} x1={x} x2={x} y1={0} y2={h} stroke="rgba(150,190,210,0.10)" strokeWidth={1} />); }
  for (let g = Math.floor((lat - span) / gstep) * gstep; g <= lat + span; g += gstep) { const [, y] = P(lon, g); grid.push(<line key={"gy" + g} x1={0} x2={w} y1={y} y2={y} stroke="rgba(150,190,210,0.10)" strokeWidth={1} />); }
  const pts = nodes.map((n) => P(n.ll[0], n.ll[1]));
  // label de-clutter: a label that would sit on top of an earlier visible one moves up a line
  const LH = portrait ? 80 : 70, lift: number[] = [];
  nodes.forEach((n, i) => {
    let dy = 0; const x = pts[i][0] + (n.dx || 0), y0 = pts[i][1] + (n.dy || 0);
    for (let pass = 0; pass < 4; pass++) {
      const hit = nodes.some((m, j) => j < i && sec >= m.at - 0.15 && m.name && Math.abs(pts[j][0] + (m.dx || 0) - x) < 260 && Math.abs(pts[j][1] + (m.dy || 0) + (lift[j] || 0) - (y0 + dy)) < LH);
      if (!hit) break; dy -= LH;
    }
    lift[i] = dy;
  });
  const arc = (a: [number, number], b: [number, number]) => { const mx = (a[0] + b[0]) / 2, my = (a[1] + b[1]) / 2, dd = Math.hypot(b[0] - a[0], b[1] - a[1]); return { mx, my: my - dd * 0.18 }; };
  const qp = (a: [number, number], m: { mx: number; my: number }, b: [number, number], t: number): [number, number] => [(1 - t) * (1 - t) * a[0] + 2 * (1 - t) * t * m.mx + t * t * b[0], (1 - t) * (1 - t) * a[1] + 2 * (1 - t) * t * m.my + t * t * b[1]];
  const D = s.draw || 1.1;
  const pulse = (f % 45) / 45;
  const logOn = s.log !== false, logX = portrait ? w * 0.06 : w * 0.6, logY = portrait ? (s.logY ?? h * 0.2) : h * 0.62;
  return (
    <AbsoluteFill style={{ background: "#0a1720", overflow: "hidden" }}>
      <AbsoluteFill style={{ background: "radial-gradient(ellipse at 50% 45%, #17303d 0%, #0d1d27 70%, #08121a 100%)" }} />
      <svg width={w} height={h} style={{ position: "absolute", inset: 0 }}>
        <defs><filter id="glw"><feGaussianBlur stdDeviation="3" /></filter></defs>
        {grid}
        {land.map((d, i) => <path key={i} d={d} fill="#3a4c55" stroke="rgba(225,235,240,0.7)" strokeWidth={1.4} />)}
        {nodes.map((n, i) => {
          if (!i) return null;
          const a = pts[i - 1], b = pts[i], m = arc(a, b), k = rp(sec, n.at - D, n.at, io);
          if (k <= 0) return null;
          const N = 40, path = Array.from({ length: N + 1 }, (_, j) => qp(a, m, b, (j / N) * k)).map((p, j) => (j ? "L" : "M") + p[0].toFixed(1) + "," + p[1].toFixed(1)).join("");
          const live = i === nodes.filter((x) => sec >= x.at - D).length - 1;
          const pk = live ? qp(a, m, b, k) : qp(a, m, b, (sec * 0.6 + i * 0.37) % 1);
          return <g key={i}>
            <path d={path} fill="none" stroke={AMB} strokeWidth={live ? 3 : 2} opacity={live ? 0.95 : 0.55} filter={live ? undefined : undefined} />
            <path d={path} fill="none" stroke={AMB} strokeWidth={8} opacity={0.12} filter="url(#glw)" />
            <circle cx={pk[0]} cy={pk[1]} r={live ? 6 : 3.5} fill="#fff4d6" opacity={live ? 1 : 0.7} />
          </g>;
        })}
        {nodes.map((n, i) => {
          const k = rp(sec, n.at - 0.15, n.at + 0.35, eo); if (k <= 0) return null;
          const [x0, y0] = pts[i], x = x0 + (n.dx || 0), y = y0 + (n.dy || 0) + (lift[i] || 0), col = n.red ? REDC : AMB, isLast = i === nodes.filter((q) => sec >= q.at).length - 1;
          return <g key={"n" + i} opacity={k}>
            <circle cx={x0} cy={y0} r={10} fill={col} stroke="#fff" strokeWidth={2} />
            {isLast ? <circle cx={x0} cy={y0} r={8 + 46 * pulse} fill="none" stroke={col} strokeWidth={2} opacity={1 - pulse} /> : null}
            <text x={x + 16} y={y - 10} fill="#f3efe6" fontFamily={INTER} fontWeight={700} fontSize={portrait ? 44 : 38} letterSpacing={2} stroke="#06090c" strokeWidth={5} paintOrder="stroke" style={{ textTransform: "uppercase" } as any}>{n.name}</text>
            {n.sub ? <text x={x + 16} y={y + (portrait ? 34 : 30)} fill="#ffc25e" fontFamily={PLEX} fontWeight={600} fontSize={portrait ? 30 : 26} letterSpacing={1} stroke="#06090c" strokeWidth={4} paintOrder="stroke">{n.sub}</text> : null}
          </g>;
        })}
      </svg>
      <AbsoluteFill style={{ background: "repeating-linear-gradient(0deg, rgba(0,0,0,0.07) 0px, rgba(0,0,0,0.07) 1px, transparent 1px, transparent 3px)" }} />
      {logOn ? <div style={{ position: "absolute", left: logX, top: logY, fontFamily: PLEX, fontWeight: 600, fontSize: portrait ? 32 : 28, lineHeight: 1.45, color: "#f1f3ee", textShadow: "0 1px 8px #000",
        background: "rgba(3,8,11,0.82)", padding: portrait ? "20px 26px" : "18px 26px", borderLeft: `4px solid ${AMB}` }}>
        <div style={{ color: AMB, letterSpacing: 3, fontSize: portrait ? 24 : 22, marginBottom: 8 }}>{s.title || "CONNECTION TRACE"}</div>
        {nodes.map((n, i) => {
          if (sec < n.at) return null;
          const txt = `${String(i + 1).padStart(2, "0")}  ${n.name.toUpperCase().padEnd(portrait ? 11 : 13)} ${n.sub || ""}`, k = Math.floor(rp(sec, n.at, n.at + 0.6) * txt.length);
          return <div key={i} style={{ whiteSpace: "pre", color: n.red ? "#ff9b8f" : undefined }}>{txt.slice(0, k)}</div>;
        })}
      </div> : null}
      {nodes.map((n, i) => <Sequence key={i} from={Math.max(0, Math.round(n.at * FPSH) - 2)} durationInFrames={14} layout="none">
        <Audio src={AU(id, "k_relays")} startFrom={Math.round((2 + rnd(i + 3) * 15) * FPSH)} volume={(x) => (s.cvol ?? 0.5) * Math.min(1, (14 - x) / 5)} />
      </Sequence>)}
    </AbsoluteFill>
  );
};
