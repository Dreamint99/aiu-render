// GDS engine v2 parts (2026-12-15) — used by GdsEngine.tsx (16:9 lessons) and GdsShort.tsx (9:16 reels).
//  · TermWin   the lab window in the look of the chosen system (amadeus / galileo / sabre = the colours of sim/gds.js) with ONE scrolling
//              buffer: commands are typed key by key, Enter, the lab's REAL captured answer prints, the buffer scrolls like a terminal.
//              Token colours are the lab's own spans stored at capture time (rows[].sp) — never re-derived here, so video = lab.
//  · session   one continuous take: steps [{cmd, rows, say?, vo?, marks?, pause?}] (sign-in → e-ticket without a cut)
//  · fix       "ভুলের ক্লিনিক": wrong command → the lab's real error + Bangla tip → wrong part underlined → corrected command → success; diff strip
//  · receipt   the lab's e-ticket receipt image (already watermarked "NOT A REAL TICKET" by the lab) with numbered Bangla callouts
// Timing helpers (planSession / planFix / plusLen / voiceSegs) are mirrored in scripts/gds_common.py — change both together.
import React from "react";
import { AbsoluteFill, Audio, Img, Sequence, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig, Easing, delayRender, continueRender } from "remotion";
import { loadFont } from "@remotion/google-fonts/JetBrainsMono";
import { Check, X, CornerDownLeft, Target, Stethoscope, ArrowDown, Ticket, ShieldAlert } from "lucide-react";

const { fontFamily: MONO } = loadFont("normal", { weights: ["400", "700"], subsets: ["latin"] });
const BN = "Anek", EN = "Montserrat";
if (typeof document !== "undefined" && !(globalThis as any).__gdsPlusFonts) {
  (globalThis as any).__gdsPlusFonts = 1;
  for (const [n, u] of [["Anek", "fonts/AnekBangla.ttf"], ["Montserrat", "fonts/Montserrat.ttf"]]) {
    const h = delayRender(`font+ ${n}`);
    const f = new FontFace(n, `url(${staticFile(u)})`, { weight: "100 900" });
    f.load().then(() => { document.fonts.add(f); continueRender(h); }).catch(() => continueRender(h));
  }
}
const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const io = Easing.inOut(Easing.cubic);
const bn = (n: number | string) => String(n).replace(/\d/g, (d) => "০১২৩৪৫৬৭৮৯"[+d]);
const ent = (f: number, fps: number, d: number, dur = 20) => spring({ frame: f - d, fps, config: { damping: 200 }, durationInFrames: dur });
const pop = (f: number, fps: number, d: number) => Math.min(1, spring({ frame: f - d, fps, config: { damping: 12, mass: 0.6 } }));
export const LEAD = 12, TAIL = 16;

/* ---------- the three systems (colours copied from the lab's CSS in sim/gds.js) ---------- */
export type Theme = "amadeus" | "galileo" | "sabre";
export const SKIN: Record<Theme, { name: string; bg: string; fg: string; cmd: string; dim: string; bar: string; line: string; acc: string; err: string; office: string }> = {
  amadeus: { name: "Amadeus", bg: "#05140b", fg: "#9dfcb4", cmd: "#ffe08a", dim: "#6f9c7c", bar: "#0b2416", line: "#1d3d29", acc: "#3ddc84", err: "#ff8a8a", office: "OFFICE DACAUBLAB · 0001AA/SU" },
  galileo: { name: "Galileo", bg: "#06142e", fg: "#e6ecff", cmd: "#ffc35c", dim: "#8ea2cf", bar: "#0c2148", line: "#203a6e", acc: "#ffb020", err: "#ff8a8a", office: "PCC 7AUB · AGENT AB" },
  sabre: { name: "Sabre", bg: "#111214", fg: "#f2f2f2", cmd: "#7fd4ff", dim: "#9a9ea8", bar: "#1c1d21", line: "#33353b", acc: "#ff4d5e", err: "#ff8a8a", office: "PCC AUB1 · AGENT 1234" },
};
export const themeOf = (s: any, spec: any): Theme => (SKIN[(s && s.theme) as Theme] ? s.theme : SKIN[(spec && spec.theme) as Theme] ? spec.theme : "amadeus");
// .c-* classes of gds-explain.js paint()
const TOK: Record<string, React.CSSProperties> = {
  city: { color: "#7cc4ff", fontWeight: 600 }, date: { color: "#d8b4fe", fontWeight: 600 }, fl: { color: "#5eead4", fontWeight: 600 }, num: { color: "#fdba74", fontWeight: 700 },
  ok: { color: "#4ade80", fontWeight: 800 }, wait: { color: "#fbbf24", fontWeight: 800 }, bad: { color: "#ff7b7b", fontWeight: 800 }, money: { color: "#f9a8d4", fontWeight: 600 },
  loc: { color: "#fff", background: "rgba(255,255,255,.14)", borderRadius: 3, fontWeight: 800 },
};

/* ---------- data ---------- */
export type Row = { t: string; k?: string; sp?: [number, number, string][]; h?: string };
export type Mark = { line: number; find: string; label: string; at?: number };
export type Step = { cmd: string; rows?: Row[]; err?: boolean; mask?: boolean; say?: string; vo?: string; frames?: number; marks?: Mark[]; pause?: number; at?: number };
type Plan = { st: Step; t0: number; type0: number; typed: number; enter: number; shown: number; end: number; cps: number; lpf: number; marks: (Mark & { n: number; t: number })[] };
const isBox = (r: Row) => r.k === "tip" || r.k === "help" || r.k === "dim";

/* ---------- timing (mirrored in scripts/gds_common.py) ---------- */
function planStep(st: Step, t0: number): Plan {
  const n = st.cmd.length, cps = n > 34 ? 2 : 3, rows = st.rows || [], lpf = rows.length > 14 ? 2 : 3;
  const type0 = t0 + 8, typed = type0 + n * cps, enter = typed + 8, shown = enter + 6 + rows.length * lpf;
  const ms = st.marks || [];
  const marks = ms.map((m, i) => ({ ...m, n: i + 1, t: Math.max(shown + 6 + i * 12, Math.round(t0 + (st.frames || 0) * (m.at ?? 0.5 + (0.4 * i) / Math.max(1, ms.length)))) }));
  const need = (marks.length ? marks[marks.length - 1].t + 30 : shown + (st.pause ?? 24)) - t0;
  return { st, t0, type0, typed, enter, shown, end: t0 + Math.max(need, (st.frames || 0) + 10), cps, lpf, marks };
}
// session: steps with their own "vo" run one after another (scene "vo" = spoken intro before the first command);
// a session without step narration spreads its steps over the scene narration ("at" 0–1 = when a step starts).
export function planSession(s: any): { plans: Plan[]; end: number } {
  const steps: Step[] = s.steps || [], own = steps.some((x) => x.vo), vo = s.vo ? s.frames || 0 : 0;
  let c = own && s.vo ? LEAD + vo + 8 : LEAD + 6;
  const plans = steps.map((st, k) => {
    const want = own ? c : Math.round(LEAD + 6 + vo * (st.at ?? (0.9 * k) / Math.max(1, steps.length)));
    const p = planStep(st, Math.max(c, want)); c = p.end; return p;
  });
  return { plans, end: Math.max(c, LEAD + vo) };
}
export function planFix(s: any): { plans: Plan[]; end: number } {
  const vo = s.frames || 0;
  const a = planStep({ pause: 50, ...s.wrong }, LEAD + 6);
  const b = planStep({ pause: s.after ? 16 : 40, ...s.right }, Math.max(a.end, Math.round(LEAD + vo * (s.fixAt ?? 0.55))));
  const c = s.after ? planStep({ pause: 40, ...s.after }, b.end) : null;   // "after" = the command that failed, now accepted (ER again)
  return { plans: c ? [a, b, c] : [a, b], end: Math.max((c || b).end, LEAD + vo) };
}
export const PLUS_TYPES = ["session", "fix", "receipt"];
// full scene length incl. LEAD/TAIL/hold; null = not one of ours
export function plusLen(s: any): number | null {
  if (s.type === "session") return planSession(s).end + (s.hold || 0) + TAIL;
  if (s.type === "fix") return planFix(s).end + (s.hold || 0) + TAIL;
  if (s.type === "receipt" || s.type === "hook" || s.type === "cta") return LEAD + (s.frames || 0) + (s.hold || 0) + TAIL;
  return null;
}
// narration pieces of a scene, in voice-file order: {text, from (frames after the scene start), frames}
export function voiceSegs(s: any): { text: string; from: number; frames: number }[] {
  if (s.type === "session") {
    const { plans } = planSession(s);
    return [...(s.vo ? [{ text: s.vo, from: LEAD, frames: s.frames || 0 }] : []), ...plans.filter((p) => p.st.vo).map((p) => ({ text: p.st.vo as string, from: p.t0, frames: p.st.frames || 0 }))];
  }
  if (PLUS_TYPES.includes(s.type) || s.type === "hook" || s.type === "cta") return s.vo ? [{ text: s.vo, from: LEAD, frames: s.frames || 0 }] : [];
  return [{ text: s.vo || "", from: LEAD, frames: s.frames || 0 }];   // classic scenes: always exactly one voice file
}

/* ---------- the lab window ---------- */
export type Geo = { x: number; y: number; w: number; h: number };
const BAR = 54, TASKH = 56, INPUT = 70, STAT = 40, PADX = 26, PADY = 18;
type Item = { kind: "echo" | "row" | "gap"; t: number; top: number; h: number; step: number; row?: Row; line?: number };

export const TermWin: React.FC<{ geo: Geo; theme: Theme; task?: string; plans: Plan[]; maxFs?: number; signedOutUntil?: number; hl?: { step: number; a: number; b: number; t: number; color: string } | null; zoom?: number }> = ({ geo, theme, task, plans, maxFs = 26, signedOutUntil = 0, hl, zoom = 1.16 }) => {
  const f = useCurrentFrame(); const { fps } = useVideoConfig(); const K = SKIN[theme];
  const bodyW = geo.w, bodyH = geo.h - BAR - (task ? TASKH : 0) - INPUT - STAT;
  const L = React.useMemo(() => {
    const longest = Math.max(48, ...plans.flatMap((p) => [p.st.cmd.length + 1, ...(p.st.rows || []).filter((r) => !isBox(r)).map((r) => r.t.length + (r.k === "err" ? 2 : 0))]));
    const fs = Math.max(15, Math.min(maxFs, (bodyW - PADX * 2) / (longest * 0.6))), lh = Math.round(fs * 1.46), cw = fs * 0.6, tfs = Math.max(17, fs * 0.95);
    const cpl = Math.max(20, Math.floor((bodyW - PADX * 2 - 48) / (tfs * 0.5)));
    const items: Item[] = []; let top = 0;
    plans.forEach((p, i) => {
      items.push({ kind: "echo", t: p.enter, top, h: lh, step: i }); top += lh;
      let line = 0;
      (p.st.rows || []).forEach((row, j) => {
        const h = isBox(row) ? Math.ceil((row.t.length + (row.k === "dim" ? 0 : 6)) / cpl) * Math.round(tfs * 1.5) + (row.k === "dim" ? 6 : 30) : lh;
        items.push({ kind: "row", t: p.enter + 6 + j * p.lpf, top, h, step: i, row, line: isBox(row) ? -1 : line++ }); top += h;
      });
      items.push({ kind: "gap", t: p.shown, top, h: Math.round(lh * 0.45), step: i }); top += Math.round(lh * 0.45);
    });
    return { fs, lh, cw, tfs, items };
  }, [plans, bodyW, maxFs]);
  const { fs, lh, cw, tfs, items } = L;
  const visH = items.reduce((n, it) => n + it.h * interpolate(f, [it.t - 1, it.t + 3], [0, 1], clamp), 0);
  const scroll = Math.max(0, visH + PADY * 2 - bodyH);
  // what is being typed right now
  const ci = plans.findIndex((p) => f < p.enter); const cur = ci >= 0 ? plans[ci] : null;
  const typedN = cur ? Math.max(0, Math.min(cur.st.cmd.length, Math.floor((f - cur.type0) / cur.cps) + 1)) : 0;
  const typing = !!cur && f >= cur.type0;
  const shownTxt = cur && typing ? (cur.st.mask ? "•".repeat(typedN) : cur.st.cmd.slice(0, typedN)) : "";
  const lastEnter = [...plans].reverse().find((p) => f >= p.enter); const enterK = !!lastEnter && f < lastEnter.enter + 9;
  // camera: gentle push towards the newest mark of the step that is on screen
  const all = plans.flatMap((p, i) => p.marks.map((m) => ({ ...m, step: i, until: p.end - 8 })));
  const am = [...all].reverse().find((m) => f >= m.t - 4 && f < m.until + 12 && m.find);
  let z = 1, ox = bodyW / 2, oy = bodyH / 2;
  if (am) {
    const it = items.find((x) => x.kind === "row" && x.step === am.step && x.line === am.line);
    if (it) {
      const col = Math.max(0, (it.row as Row).t.indexOf(am.find));
      // grow to the right (line starts stay readable); move the origin only as far as needed to keep the mark inside the window
      const mx = PADX + (col + am.find.length) * cw + 30;
      ox = Math.max(0, Math.min(bodyW, (mx * zoom - (bodyW - 30)) / (zoom - 1))); oy = Math.max(0, Math.min(bodyH, PADY + it.top + lh / 2 - scroll));
      z = 1 + (zoom - 1) * Math.min(interpolate(f, [am.t - 4, am.t + 14], [0, 1], { ...clamp, easing: io }), interpolate(f, [am.until, am.until + 12], [1, 0], { ...clamp, easing: io }));
    }
  }
  const rowEl = (it: Item) => {
    const r = it.row as Row;
    if (isBox(r)) {
      if (r.k === "dim") return <div style={{ fontFamily: BN, fontSize: tfs, lineHeight: 1.5, color: K.dim, whiteSpace: "normal", width: bodyW - PADX * 2 }}>{r.t}</div>;
      const help = r.k === "help";
      return <div style={{ whiteSpace: "normal", width: bodyW - PADX * 2 - 8, height: it.h - 12, marginTop: 4, padding: "7px 16px", boxSizing: "border-box", borderRadius: 8, background: help ? "rgba(80,160,255,.13)" : "rgba(255,190,60,.12)", borderLeft: `4px solid ${help ? "#55a6ff" : "#ffbe3c"}`, fontFamily: BN, fontSize: tfs, lineHeight: 1.5, color: help ? "#dff3ff" : "#fff3d6" }}>
        <b style={{ color: help ? "#7cc4ff" : "#ffbe3c", marginRight: 10 }}>{r.h || "টিপ"}</b>{r.t}</div>;
    }
    const base: React.CSSProperties = r.k === "err" ? { color: K.err, fontWeight: 700 } : r.k === "ok" ? { color: "#4ade80" } : r.k === "warn" ? { color: "#fcd34d" } : {};
    const T = r.t, cls: string[] = new Array(T.length).fill(""), mk: number[] = new Array(T.length).fill(0);
    for (const [a, b, c] of r.sp || []) for (let i = a; i < b && i < T.length; i++) cls[i] = c;
    const ms = plans[it.step].marks.filter((m) => m.line === it.line && f >= m.t);
    for (const m of ms) { const a = m.find ? T.indexOf(m.find) : 0; if (a < 0) continue; for (let i = a; i < (m.find ? a + m.find.length : T.length); i++) mk[i] = m.n; }
    const out: React.ReactNode[] = []; let i = 0;
    while (i < T.length) {
      let j = i + 1; while (j < T.length && cls[j] === cls[i] && mk[j] === mk[i]) j++;
      const txt = T.slice(i, j), m = mk[i] ? ms.find((x) => x.n === mk[i]) : null;
      if (m) { const k = pop(f, fps, m.t), b = lh * 0.66; const last = j >= T.length || mk[j] !== mk[i];
        out.push(<span key={i} style={{ position: "relative", color: "#fff", fontWeight: 700, background: `rgba(245,158,11,${0.55 * k})`, boxShadow: `0 0 0 ${3 * k}px #F59E0B`, borderRadius: 3 }}>{txt}
          {last && <span style={{ position: "absolute", right: -b * 0.6, top: -b * 0.6, transform: `scale(${k})`, width: b, height: b, borderRadius: b, background: "#F59E0B", color: "#011835", fontFamily: BN, fontWeight: 800, fontSize: b * 0.7, lineHeight: `${b}px`, textAlign: "center", boxShadow: "0 2px 6px rgba(0,0,0,.5)" }}>{bn(m.n)}</span>}</span>);
      } else out.push(<span key={i} style={cls[i] ? TOK[cls[i]] : undefined}>{txt}</span>);
      i = j;
    }
    return <div style={{ fontFamily: /[ঀ-৿]/.test(T) ? `${MONO}, ${BN}` : MONO, height: lh, ...base }}>{r.k === "err" ? "✕ " : ""}{out.length ? out : " "}</div>;
  };
  const echoEl = (it: Item) => {
    const st = plans[it.step].st, c = st.mask ? "*".repeat(Math.max(4, st.cmd.length)) : st.cmd;
    if (hl && hl.step === it.step && f >= hl.t && !st.mask) {
      const k = interpolate(f, [hl.t, hl.t + 10], [0, 1], clamp);
      return <div style={{ color: K.cmd, fontWeight: 700, height: lh }}>&gt;{c.slice(0, hl.a)}<span style={{ color: "#fff", background: `rgba(255,90,90,${0.42 * k})`, borderBottom: `3px solid ${hl.color}`, borderRadius: 3 }}>{c.slice(hl.a, hl.b) || " "}</span>{c.slice(hl.b)}</div>;
    }
    return <div style={{ color: K.cmd, fontWeight: 700, height: lh }}>&gt;{c}</div>;
  };
  const signed = f >= signedOutUntil;
  const seg = (["amadeus", "galileo", "sabre"] as Theme[]);
  return (
    <div style={{ position: "absolute", left: geo.x, top: geo.y, width: geo.w, height: geo.h, borderRadius: 18, overflow: "hidden", background: K.bg, border: "1px solid #D6DBE8", boxShadow: "0 30px 80px rgba(16,24,64,.28)", display: "flex", flexDirection: "column" }}>
      {/* title bar = the lab's own bar */}
      <div style={{ height: BAR, flex: "none", display: "flex", alignItems: "center", gap: 14, padding: "0 18px", background: "#14151b", color: "#fff" }}>
        <div style={{ fontFamily: BN, fontSize: 24, fontWeight: 700 }}>টিকেটিং ল্যাব</div>
        <div style={{ fontFamily: BN, fontSize: 18, color: "#ffd27a", whiteSpace: "nowrap", overflow: "hidden" }}>শিক্ষামূলক GDS সিমুলেটর, আসল GDS নয়</div>
        <div style={{ marginLeft: "auto", display: "flex", border: "1px solid #3a3c47", borderRadius: 9, overflow: "hidden", flex: "none" }}>
          {seg.map((t) => <div key={t} style={{ padding: "5px 13px", fontFamily: EN, fontWeight: 700, fontSize: 16, background: t === theme ? "#fff" : "transparent", color: t === theme ? "#14151b" : "#c9cbd3" }}>{SKIN[t].name}</div>)}
        </div>
      </div>
      {task && <div style={{ height: TASKH, flex: "none", display: "flex", alignItems: "center", gap: 12, padding: "0 20px", background: "#F5F7FB", borderBottom: "1px solid #E4E8F1", fontFamily: BN, fontSize: 24, color: "#14151b", fontWeight: 600, whiteSpace: "nowrap", overflow: "hidden" }}><Target size={25} color="#0050ED" style={{ flex: "none" }} /> {task}</div>}
      <div style={{ position: "relative", flex: 1, overflow: "hidden", background: K.bg, backgroundImage: "repeating-linear-gradient(0deg,rgba(255,255,255,.018) 0 1px,transparent 1px 3px)" }}>
        <div style={{ position: "absolute", inset: 0, transformOrigin: `${ox}px ${oy}px`, transform: `scale(${z})` }}>
          <div style={{ position: "absolute", left: PADX, top: PADY - scroll, fontFamily: MONO, fontSize: fs, lineHeight: `${lh}px`, whiteSpace: "pre", color: K.fg }}>
            {items.map((it, i) => (it.kind !== "gap" && f >= it.t ? <div key={i} style={{ position: "absolute", left: 0, top: it.top, height: it.h }}>{it.kind === "echo" ? echoEl(it) : rowEl(it)}</div> : null))}
          </div>
        </div>
      </div>
      {/* command line */}
      <div style={{ height: INPUT, flex: "none", display: "flex", alignItems: "center", gap: 12, padding: "0 18px", background: K.bar, borderTop: `1px solid ${K.line}` }}>
        <span style={{ fontFamily: MONO, fontSize: 30, fontWeight: 700, color: K.acc }}>&gt;</span>
        <div style={{ flex: 1, height: 48, borderRadius: 9, border: `2px solid ${typing ? K.acc : K.line}`, background: "rgba(0,0,0,.28)", display: "flex", alignItems: "center", padding: "0 14px", fontFamily: MONO, fontSize: Math.min(28, (geo.w - 330) / (Math.max(20, shownTxt.length) * 0.62)), fontWeight: 700, color: "#fff", whiteSpace: "pre", overflow: "hidden" }}>
          {shownTxt}
          {Math.floor(f / 15) % 2 === 0 && <span style={{ width: 3, height: 30, background: K.acc, marginLeft: 2 }} />}
          {!typing && <span style={{ fontFamily: BN, fontSize: 21, fontWeight: 400, color: K.dim, marginLeft: 8 }}>{cur && cur.st.mask ? "পাসওয়ার্ড" : "কমান্ড লিখুন"}</span>}
        </div>
        {typing && cur && f < cur.typed + 2 && typedN > 0 && <div style={{ minWidth: 50, height: 48, borderRadius: 9, background: "#fff", color: "#14151b", display: "grid", placeItems: "center", fontFamily: MONO, fontSize: 26, fontWeight: 700, transform: `translateY(${(f - cur.type0) % cur.cps === 0 ? 3 : 0}px)` }}>{cur.st.mask ? "•" : cur.st.cmd[typedN - 1] === " " ? "␣" : cur.st.cmd[typedN - 1]}</div>}
        <div style={{ height: 48, padding: "0 14px", borderRadius: 9, background: enterK ? K.acc : "rgba(255,255,255,.1)", color: enterK ? "#111" : "#fff", display: "flex", alignItems: "center", gap: 8, fontFamily: EN, fontSize: 19, fontWeight: 800, transform: `translateY(${enterK ? 3 : 0}px)` }}><CornerDownLeft size={22} /> ENTER</div>
      </div>
      {/* status bar */}
      <div style={{ height: STAT, flex: "none", display: "flex", alignItems: "center", gap: 14, padding: "0 18px", background: "#14151b", color: "#c9cbd3", fontFamily: MONO, fontSize: 17, whiteSpace: "nowrap", overflow: "hidden" }}>
        <span style={{ color: signed ? K.acc : "#ff8a8a", fontFamily: signed ? MONO : `${MONO}, ${BN}` }}>{signed ? K.office : "SIGNED OUT · সাইন-ইন করুন"}</span>
        <span style={{ display: "flex", gap: 4 }}>{"ABCD".split("").map((a) => <span key={a} style={{ width: 24, height: 24, borderRadius: 5, display: "grid", placeItems: "center", fontSize: 15, fontWeight: 700, background: a === "A" ? "#fff" : "transparent", color: a === "A" ? "#14151b" : "#8a8d99", border: "1px solid #3a3c47" }}>{a}</span>)}</span>
        <span style={{ marginLeft: "auto", fontFamily: BN, fontSize: 18 }}>{K.name}-ধাঁচ · অনুশীলন</span>
      </div>
    </div>
  );
};

// key clicks + Enter for every typed command (thinned out for very long takes so the audio mix stays light)
export const TypeSfx: React.FC<{ plans: Plan[] }> = ({ plans }) => {
  const total = plans.reduce((n, p) => n + p.st.cmd.length, 0), stride = Math.max(1, Math.ceil(total / 140));
  return <>
    {plans.flatMap((p, k) => [
      ...Array.from({ length: Math.ceil(p.st.cmd.length / stride) }, (_, i) => <Sequence key={`${k}-${i}`} from={p.type0 + i * stride * p.cps} durationInFrames={6}><Audio src={staticFile("gdsfx/key.mp3")} volume={0.32} /></Sequence>),
      <Sequence key={`${k}-e`} from={p.enter} durationInFrames={10}><Audio src={staticFile("gdsfx/enter.mp3")} volume={0.42} /></Sequence>,
    ])}
  </>;
};
const signedOutUntil = (plans: Plan[], signin: boolean) => { if (!signin) return 0; const p = plans.find((x) => x.st.mask); return p ? p.shown : 0; };

/* ---------- 16:9 scenes ---------- */
type P = { s: any; spec: any; vo: number };
const WIN: Geo = { x: 64, y: 124, w: 1250, h: 790 };
const C = { ink: "#0B1430", mute: "#5B6382", line: "#E2E7F1", brand: "#0050ED", soft: "#E9F1FF", green: "#12936A", gsoft: "#E7F8F0", amber: "#F59E0B", red: "#D63C3C", rsoft: "#FDECEC", navy: "#011835" };
const Mixed: React.FC<{ t: string }> = ({ t }) => <>{t.split(/(\b[A-Z0-9]{2,}[A-Z0-9/*.¥-]*\b)/).map((x, i) => (i % 2 ? <span key={i} style={{ fontFamily: MONO, fontWeight: 700 }}>{x}</span> : <span key={i}>{x}</span>))}</>;
const Slide: React.FC<{ d: number; children: React.ReactNode; style?: React.CSSProperties }> = ({ d, children, style }) => {
  const f = useCurrentFrame(); const { fps } = useVideoConfig(); const k = ent(f, fps, d);
  return <div style={{ opacity: k, transform: `translateY(${(1 - k) * 22}px)`, ...style }}>{children}</div>;
};
const Callouts: React.FC<{ marks: (Mark & { n: number; t: number })[]; size?: number }> = ({ marks, size = 26 }) => {
  const f = useCurrentFrame();
  return <>{marks.map((m) => (f >= m.t ? (
    <Slide key={m.n} d={m.t}>
      <div style={{ display: "flex", gap: 14, alignItems: "flex-start", padding: "12px 16px", borderRadius: 16, background: "#fff", border: `2px solid ${C.amber}66` }}>
        <div style={{ width: size * 1.5, height: size * 1.5, borderRadius: size, background: C.amber, color: C.navy, display: "grid", placeItems: "center", fontFamily: BN, fontWeight: 800, fontSize: size * 0.92, flex: "none" }}>{bn(m.n)}</div>
        <span style={{ fontFamily: BN, fontSize: size, color: C.ink, lineHeight: 1.35, fontWeight: 600 }}><Mixed t={m.label} /></span>
      </div>
    </Slide>) : null))}</>;
};
// the step rail: Bangla caption chips for the steps that have "say"; the running step is lit, older ones tick off and slide away
export const StepRail: React.FC<{ plans: Plan[]; keep?: number; size?: number }> = ({ plans, keep = 4, size = 25 }) => {
  const f = useCurrentFrame();
  const said = plans.map((p, i) => ({ p, i })).filter((x) => x.p.st.say);
  const curK = said.reduce((k, x, j) => (f >= x.p.t0 ? j : k), -1);
  if (curK < 0) return null;
  const from = Math.max(0, curK - keep + 1);
  return <>{said.slice(from, curK + 1).map((x, j) => {
    const on = from + j === curK, st = x.p.st;
    return (
      <Slide key={x.i} d={x.p.t0}>
        <div style={{ display: "flex", gap: 14, alignItems: "center", padding: "12px 16px", borderRadius: 16, background: on ? "#fff" : "rgba(255,255,255,.6)", border: `2px solid ${on ? C.brand : C.line}`, boxShadow: on ? `0 14px 34px ${C.brand}2e` : "none" }}>
          <div style={{ width: size * 1.6, height: size * 1.6, borderRadius: size, background: on ? C.brand : C.gsoft, color: on ? "#fff" : C.green, display: "grid", placeItems: "center", fontFamily: BN, fontWeight: 800, fontSize: size * 0.9, flex: "none" }}>{on ? bn(from + j + 1) : <Check size={size} strokeWidth={3} />}</div>
          <div style={{ minWidth: 0 }}>
            <div style={{ fontFamily: BN, fontSize: size, fontWeight: 700, color: on ? C.ink : C.mute, lineHeight: 1.3 }}>{st.say}</div>
            {on && <div style={{ fontFamily: MONO, fontWeight: 700, fontSize: Math.min(size * 0.86, (size * 17) / Math.max(12, st.cmd.length * 0.6)), color: C.brand, marginTop: 2, whiteSpace: "nowrap" }}>{st.mask ? "••••••" : st.cmd}</div>}
          </div>
        </div>
      </Slide>);
  })}</>;
};

export const SSession: React.FC<P> = ({ s, spec }) => {
  const f = useCurrentFrame();
  const { plans } = React.useMemo(() => planSession(s), [s]);
  const cur = [...plans].reverse().find((p) => f >= p.t0);
  return (
    <AbsoluteFill>
      <TermWin geo={WIN} theme={themeOf(s, spec)} task={s.task} plans={plans} signedOutUntil={signedOutUntil(plans, !!(s.signin ?? plans.some((p) => p.st.mask)))} zoom={s.zoom} />
      <div style={{ position: "absolute", left: WIN.x + WIN.w + 34, right: 50, top: WIN.y, display: "flex", flexDirection: "column", gap: 12 }}>
        <StepRail plans={plans} keep={cur && cur.marks.length > 1 ? 2 : 4} />
        {cur && cur.st.err && f >= cur.shown && <Slide d={cur.shown}><div style={{ display: "flex", alignItems: "center", gap: 12, padding: "12px 16px", borderRadius: 16, background: C.rsoft, border: `2px solid ${C.red}55`, fontFamily: BN, fontSize: 25, fontWeight: 700, color: C.red }}><X size={28} strokeWidth={3} /> সিস্টেম কমান্ডটা নেয়নি</div></Slide>}
        {cur && <Callouts marks={cur.marks} />}
      </div>
      <TypeSfx plans={plans} />
    </AbsoluteFill>
  );
};
// one classic "term" scene shown in a system's own look (spec or scene "theme" + captured rows)
export const termAsSession = (s: any) => ({ ...s, type: "session", steps: [{ cmd: s.cmd, rows: s.rows, err: s.err, marks: s.marks, frames: s.frames || 0, pause: 40 }] });

// common prefix / suffix → the part of the command that changed
export function diff(a: string, b: string) {
  let p = 0; while (p < a.length && p < b.length && a[p] === b[p]) p++;
  let q = 0; while (q < a.length - p && q < b.length - p && a[a.length - 1 - q] === b[b.length - 1 - q]) q++;
  return { p, a: [p, a.length - q] as [number, number], b: [p, b.length - q] as [number, number] };
}
const DiffStrip: React.FC<{ wrong: string; right: string; t1: number; t2: number; why?: string; size?: number; wide?: number; after?: string; silent?: boolean }> = ({ wrong, right: right0, t1, t2, why, size = 30, wide = 500, after, silent }) => {
  const f = useCurrentFrame();
  // with "after" the mistake is a MISSING step: red = the command alone, green = first the missing entry, then the command
  const right = after ? `${right0}  →  ${after}` : right0;
  const d = after ? { a: [0, wrong.length] as [number, number], b: [0, right0.length] as [number, number] } : diff(wrong, right);
  const fs = Math.min(size, wide / (Math.max(wrong.length, right.length) * 0.6));
  const line = (txt: string, r: [number, number], ok: boolean) => (
    <div style={{ display: "flex", alignItems: "center", gap: 12, padding: "12px 14px", borderRadius: 14, background: ok ? C.gsoft : C.rsoft, border: `2px solid ${(ok ? C.green : C.red)}55` }}>
      <div style={{ width: 38, height: 38, borderRadius: 19, background: ok ? C.green : C.red, display: "grid", placeItems: "center", flex: "none" }}>{ok ? <Check size={24} color="#fff" strokeWidth={3.4} /> : <X size={24} color="#fff" strokeWidth={3.4} />}</div>
      <div style={{ fontFamily: MONO, fontWeight: 700, fontSize: fs, color: C.navy, whiteSpace: "pre" }}>{txt.slice(0, r[0])}<span style={{ background: ok ? "#B9EFD6" : "#FFC9C9", color: ok ? "#0B5E43" : "#B42318", borderRadius: 4, textDecoration: ok || after ? "none" : "line-through", padding: "0 2px" }}>{txt.slice(r[0], r[1]) || (ok ? "" : "␣")}</span>{txt.slice(r[1])}</div>
    </div>);
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
      {f >= t1 && <Slide d={t1}><div style={{ fontFamily: BN, fontSize: size * 0.73, fontWeight: 700, color: C.red, marginBottom: 4 }}>{silent ? "সিস্টেম নিয়েছে — কিন্তু ভুল" : "আগে (ভুল)"}</div>{line(wrong, d.a, false)}</Slide>}
      {f >= t2 && <Slide d={t2}><div style={{ display: "flex", justifyContent: "center", margin: "-2px 0" }}><ArrowDown size={30} color={C.mute} /></div><div style={{ fontFamily: BN, fontSize: size * 0.73, fontWeight: 700, color: C.green, marginBottom: 4 }}>পরে (ঠিক)</div>{line(right, d.b, true)}</Slide>}
      {why && f >= t2 + 14 && <Slide d={t2 + 14}><div style={{ padding: "12px 16px", borderRadius: 14, background: "#fff", border: `1px solid ${C.line}`, fontFamily: BN, fontSize: size * 0.84, fontWeight: 600, color: C.ink, lineHeight: 1.4 }}><Mixed t={why} /></div></Slide>}
    </div>);
};
export const SFix: React.FC<P> = ({ s, spec }) => {
  const { plans } = React.useMemo(() => planFix(s), [s]);
  const d = diff(s.wrong.cmd, s.right.cmd);
  return (
    <AbsoluteFill>
      <TermWin geo={WIN} theme={themeOf(s, spec)} task={s.task} plans={plans} hl={s.after ? null : { step: 0, a: d.a[0], b: Math.max(d.a[1], d.a[0] + 1), t: plans[0].shown + 6, color: "#ff5a5a" }} />
      <div style={{ position: "absolute", left: WIN.x + WIN.w + 34, right: 50, top: WIN.y, display: "flex", flexDirection: "column", gap: 14 }}>
        <Slide d={4}><div style={{ display: "flex", alignItems: "center", gap: 12, padding: "12px 18px", borderRadius: 16, background: C.navy, color: "#fff", fontFamily: BN, fontSize: 30, fontWeight: 800 }}><Stethoscope size={32} color="#7CF0B4" /> ভুলের ক্লিনিক{s.no ? <span style={{ marginLeft: "auto", fontSize: 22, fontWeight: 600, color: "#9fb4d6" }}>ভুল {bn(s.no)}</span> : null}</div></Slide>
        {s.head && <Slide d={8}><div style={{ fontFamily: BN, fontSize: 30, fontWeight: 800, color: C.ink, lineHeight: 1.3 }}>{s.head}</div></Slide>}
        <DiffStrip wrong={s.wrong.cmd} right={s.right.cmd} after={s.after && s.after.cmd} silent={!!s.wrong.silent} t1={plans[0].shown + 6} t2={plans[1].type0} why={s.why} />
      </div>
      <TypeSfx plans={plans} />
    </AbsoluteFill>
  );
};

/* e-ticket receipt: the lab's own canvas (captured as PNG). pins = places on that 1240-wide sheet */
const PINS: Record<string, [number, number]> = { name: [0.035, 0.185], pnr: [0.035, 0.225], ticket: [0.488, 0.185], issued: [0.488, 0.225], pay: [0.488, 0.262], flight: [0.035, 0.365], route: [0.4, 0.35], bag: [0.6, 0.39], fare: [0.035, 0.475], total: [0.035, 0.515], notreal: [0.69, 0.048] };
export const ReceiptCard: React.FC<{ s: any; w: number; d?: number; show?: number }> = ({ s, w, d = 4, show = 0.72 }) => {
  const f = useCurrentFrame(); const { fps } = useVideoConfig(); const k = ent(f, fps, d, 30);
  const ratio = (s.imgH || 1754) / (s.imgW || 1240), full = w * ratio, h = full * show;
  const pts: any[] = (s.points || []).filter((x: any) => x.pin && PINS[x.pin]);
  const vo = s.frames || 0;
  return (
    <div style={{ width: w, height: h, position: "relative", borderRadius: 16, overflow: "hidden", background: "#fff", border: "1px solid #D6DBE8", boxShadow: "0 30px 80px rgba(16,24,64,.25)", opacity: k, transform: `translateY(${(1 - k) * 40}px) rotate(${(1 - k) * -2}deg)` }}>
      {s.img ? <Img src={staticFile(s.img)} style={{ position: "absolute", left: 0, top: 0, width: w, height: full }} /> : null}
      {/* scan line once, like a printer check */}
      <div style={{ position: "absolute", left: 0, right: 0, top: interpolate(f, [d + 20, d + 70], [0, h], clamp), height: 4, background: "linear-gradient(90deg,transparent,#0050ED,transparent)", opacity: interpolate(f, [d + 20, d + 30, d + 60, d + 70], [0, 0.8, 0.8, 0], clamp) }} />
      {pts.map((x, i) => {
        const t = LEAD + vo * (x.at ?? 0.25 + (0.6 * i) / Math.max(1, pts.length)); const kk = pop(f, fps, t); const [px, py] = PINS[x.pin];
        return f >= t ? <div key={i} style={{ position: "absolute", left: px * w - 22, top: py * full - 22, transform: `scale(${kk})`, width: 44, height: 44, borderRadius: 22, background: C.amber, color: C.navy, display: "grid", placeItems: "center", fontFamily: BN, fontWeight: 800, fontSize: 26, boxShadow: "0 0 0 5px rgba(245,158,11,.3), 0 4px 10px rgba(0,0,0,.3)" }}>{bn((s.points || []).indexOf(x) + 1)}</div> : null;
      })}
      <div style={{ position: "absolute", left: 0, right: 0, bottom: 0, height: 70, background: "linear-gradient(180deg,rgba(255,255,255,0),#fff 70%)" }} />
    </div>);
};
export const SReceipt: React.FC<P> = ({ s }) => {
  const f = useCurrentFrame(); const vo = s.frames || 0; const pts: any[] = s.points || [];
  return (
    <AbsoluteFill>
      <div style={{ position: "absolute", left: 110, top: 128 }}><ReceiptCard s={s} w={770} /></div>
      <div style={{ position: "absolute", left: 940, right: 90, top: 140, display: "flex", flexDirection: "column", gap: 14 }}>
        <Slide d={6}><div style={{ display: "inline-flex", alignItems: "center", gap: 10, padding: "8px 18px", borderRadius: 30, background: C.soft, color: C.brand, fontFamily: BN, fontSize: 26, fontWeight: 700 }}><Ticket size={26} /> ই-টিকিট রসিদ (ITR)</div></Slide>
        <Slide d={10}><div style={{ fontFamily: BN, fontSize: 50, fontWeight: 800, color: C.ink, lineHeight: 1.25 }}>{s.head || "রসিদে কী কী থাকে"}</div></Slide>
        {pts.map((x, i) => { const t = LEAD + vo * (x.at ?? 0.25 + (0.6 * i) / Math.max(1, pts.length)); return f >= t ? (
          <Slide key={i} d={t}><div style={{ display: "flex", gap: 16, alignItems: "center", padding: "14px 18px", borderRadius: 16, background: "#fff", border: `1px solid ${C.line}` }}>
            <div style={{ width: 44, height: 44, borderRadius: 22, background: C.amber, color: C.navy, display: "grid", placeItems: "center", fontFamily: BN, fontWeight: 800, fontSize: 26, flex: "none" }}>{bn(i + 1)}</div>
            <div><div style={{ fontFamily: BN, fontSize: 30, fontWeight: 700, color: C.ink, lineHeight: 1.3 }}><Mixed t={x.t} /></div>{x.s && <div style={{ fontFamily: BN, fontSize: 24, color: C.mute, lineHeight: 1.35 }}><Mixed t={x.s} /></div>}</div>
          </div></Slide>) : null; })}
        <Slide d={LEAD + vo * 0.1}><div style={{ display: "flex", gap: 12, alignItems: "center", padding: "12px 16px", borderRadius: 14, background: C.rsoft, border: `2px solid ${C.red}44`, fontFamily: BN, fontSize: 24, fontWeight: 700, color: C.red }}><ShieldAlert size={28} style={{ flex: "none" }} /> অনুশীলনের রসিদ — আসল টিকিট নয়, ভ্রমণে ব্যবহার করা যায় না</div></Slide>
      </div>
    </AbsoluteFill>
  );
};
export const PLUS_MAP: Record<string, React.FC<any>> = { session: SSession, fix: SFix, receipt: SReceipt };
export { DiffStrip, Callouts, Mixed as MixedPlus, signedOutUntil, BN, EN, MONO, C as CPLUS };
export type { Plan };
