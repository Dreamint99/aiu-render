// AI University — welcome / orientation video engine (2026-12-09). One long first lesson per exam program
// (SSC, HSC, medical, engineering, university admission): who it is for, what is inside (real counts on screen), how to study with
// notebook + NCTB book + video, exam facts from official sources, routine, app + web. No price anywhere.
// Look = the academy chalkboard (theme "academy", green) or the admission board (theme "admission", navy).
// Spec: src/welcome/specs/<id>.json, voiced/timed by scripts/welcome_make.py, rendered by scripts/welcome_cloud.py (aiu-render kind=welcome).
import React from "react";
import { AbsoluteFill, Audio, Img, Sequence, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig, Easing, delayRender, continueRender } from "remotion";
import * as L from "lucide-react";

const THEMES = {
  academy: { board: "#1F3A2E", board2: "#14261C", glow: "#2C4D3C", wood: "#7A5530", wood2: "#5A3D20", sub: "rgba(10,20,14,.8)" },
  admission: { board: "#17284A", board2: "#0D1830", glow: "#27457E", wood: "#3B4660", wood2: "#262E42", sub: "rgba(8,14,30,.82)" },
};
const C = { chalk: "#F4F1E8", dim: "rgba(244,241,232,.62)", faint: "rgba(244,241,232,.16)", yellow: "#FFE58A", pink: "#FF9EB5", blue: "#9AD0FF", green: "#A8E6A1", red: "#FF6B5B", orange: "#FFB46B" };
const COL: Record<string, string> = { y: C.yellow, p: C.pink, b: C.blue, g: C.green, r: C.red, o: C.orange, w: C.chalk };
const BN = "Anek", HAND = "Galada", SERIF = "Tiro";
if (typeof document !== "undefined") {
  for (const [n, u] of [["Anek", "fonts/AnekBangla.ttf"], ["Tiro", "fonts/TiroBangla-Regular.ttf"], ["Galada", "fonts/Galada-Regular.ttf"]]) {
    const h = delayRender(`font ${n}`);
    const f = new FontFace(n, `url(${staticFile(u)})`, { weight: "100 900" });
    f.load().then(() => { document.fonts.add(f); continueRender(h); }).catch(() => continueRender(h));
  }
}
const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const ease = Easing.bezier(0.16, 1, 0.3, 1);
const bn = (n: number | string) => String(n).replace(/\d/g, (d) => "০১২৩৪৫৬৭৮৯"[+d]);
const pop = (f: number, fps: number, d: number) => spring({ frame: f - d, fps, config: { damping: 14, mass: 0.6 } });
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;

export type Scene = { type: string; vo: string; frames: number; hold?: number; [k: string]: any };
export type Spec = { id: string; theme?: "academy" | "admission"; brand: string; program: string; scenes: Scene[] };
const LEAD = 12, TAIL = 20;
const sceneLen = (s: Scene) => LEAD + s.frames + (s.hold || 0) + TAIL;
export const welcomeLen = (spec: Spec) => spec.scenes.reduce((n, s) => n + sceneLen(s), 0) + 45;
type P = { s: Scene; spec: Spec; vo: number };
/** frame where item i of n appears: spread over the narration (a = start fraction, b = end fraction) */
const at = (p: P, i: number, n: number, a = 0.06, b = 0.78) => LEAD + p.vo * (a + (n > 1 ? (b - a) * (i / (n - 1)) : 0));
/** explicit timing: item.at (0..1 fraction of the narration) wins over the even spread */
const atx = (p: P, item: any, i: number, n: number, a?: number, b?: number) => (typeof item?.at === "number" ? LEAD + p.vo * item.at : at(p, i, n, a, b));

/* ---------- primitives ---------- */
const chalkShadow = "0 0 1px rgba(244,241,232,.9), 0 0 6px rgba(244,241,232,.22)";
const Write: React.FC<{ at: number; dur?: number; children: React.ReactNode; style?: React.CSSProperties }> = ({ at: a, dur = 18, children, style }) => {
  const f = useCurrentFrame(); const x = interpolate(f, [a, a + dur], [0, 100], { ...clamp, easing: Easing.inOut(Easing.quad) });
  return <div style={{ position: "relative", clipPath: `inset(-40px ${100 - x}% -40px -40px)`, textShadow: chalkShadow, ...style }}>{children}</div>;
};
const Fade: React.FC<{ at: number; children: React.ReactNode; style?: React.CSSProperties; y?: number }> = ({ at: a, children, style, y = 16 }) => {
  const f = useCurrentFrame(); const o = interpolate(f, [a, a + 12], [0, 1], { ...clamp, easing: ease });
  return <div style={{ opacity: o, transform: `translateY(${(1 - o) * y}px)`, ...style }}>{children}</div>;
};
// "[y:হলুদ] লেখা" — coloured parts
const T: React.FC<{ t: string; style?: React.CSSProperties }> = ({ t, style }) => (
  <span style={style}>{String(t ?? "").split(/(\[[a-z]:[^\]]+\])/).filter(Boolean).map((x, i) => {
    const m = x.match(/^\[([a-z]):([^\]]+)\]$/);
    return m ? <span key={i} style={{ color: COL[m[1]] || C.chalk, fontWeight: 700 }}>{m[2]}</span> : <span key={i}>{x}</span>;
  })}</span>
);
const plain = (t: string) => String(t ?? "").replace(/\[[a-z]:([^\]]+)\]/g, "$1");
const Head: React.FC<{ t: string; at?: number; size?: number }> = ({ t, at: a = 4, size = 58 }) => (
  <Write at={a} dur={18} style={{ fontFamily: HAND, fontSize: size, color: C.yellow, marginBottom: 26, lineHeight: 1.3 }}><T t={t} /></Write>
);
const ICON_ALIAS: Record<string, string> = { video: "PlayCircle", book: "BookOpen", books: "Library", mcq: "ListChecks", test: "ClipboardCheck", exam: "FileCheck2", guru: "Bot", ai: "Sparkles",
  notes: "NotebookPen", pen: "PenLine", phone: "Smartphone", bell: "Bell", chart: "ChartLine", calendar: "CalendarDays", clock: "Clock", target: "Target", repeat: "RefreshCcw",
  school: "School", grad: "GraduationCap", heart: "Heart", stetho: "Stethoscope", cog: "Cog", flask: "FlaskConical", atom: "Atom", sigma: "Sigma", leaf: "Leaf", globe: "Globe2",
  users: "Users", user: "User", star: "Star", check: "CheckCircle2", alert: "AlertTriangle", map: "MapPin", id: "IdCard", omr: "ScanLine", bulb: "Lightbulb", rocket: "Rocket",
  download: "Download", wifi: "WifiOff", resume: "History", plan: "ListTodo", search: "Search", qbank: "Database", trophy: "Trophy", coffee: "Coffee", moon: "Moon", sun: "Sun",
  layers: "Layers", eye: "Eye", ruler: "Ruler", brain: "Brain", hand: "Hand", building: "Building2", briefcase: "Briefcase", scale: "Scale", feather: "Feather", microscope: "Microscope" };
const Ico: React.FC<{ n?: string; s?: number; c?: string }> = ({ n, s = 56, c = C.chalk }) => {
  const name = ICON_ALIAS[n || ""] || n || "Circle"; const Cmp: any = (L as any)[name] || (L as any).Circle;
  return <Cmp size={s} color={c} strokeWidth={1.8} style={{ flex: "none", filter: "drop-shadow(0 0 4px rgba(244,241,232,.25))" }} />;
};
const Card: React.FC<{ children: React.ReactNode; style?: React.CSSProperties; c?: string }> = ({ children, style, c = C.faint }) => (
  <div style={{ border: `2px solid ${c}`, borderRadius: 22, background: "rgba(255,255,255,.035)", padding: "22px 26px", ...style }}>{children}</div>
);
const Box: React.FC<{ children: React.ReactNode; style?: React.CSSProperties }> = ({ children, style }) => (
  <div style={{ position: "absolute", left: 130, right: 130, top: 130, bottom: 165, display: "flex", flexDirection: "column", ...style }}>{children}</div>
);

/* ================= scenes ================= */
// title: big hand-written welcome
const STitle: React.FC<P> = (p) => {
  const f = useCurrentFrame(); const { fps } = useVideoConfig(); const s = p.s;
  const k = pop(f, fps, LEAD + 4);
  return (
    <AbsoluteFill style={{ alignItems: "center", justifyContent: "center", textAlign: "center" }}>
      <Fade at={LEAD}><div style={{ fontFamily: BN, fontSize: 34, color: C.dim, letterSpacing: 0 }}>{s.kicker}</div></Fade>
      <div style={{ transform: `scale(${0.85 + 0.15 * k})`, opacity: k }}>
        <Write at={LEAD + 6} dur={26} style={{ fontFamily: HAND, fontSize: 168, color: C.yellow, lineHeight: 1.25 }}>{s.title}</Write>
      </div>
      <Write at={LEAD + 34} dur={22} style={{ fontFamily: BN, fontWeight: 700, fontSize: 72, color: C.chalk, lineHeight: 1.3, maxWidth: 1500 }}><T t={s.sub} /></Write>
      {s.line && <Fade at={LEAD + p.vo * 0.55}><div style={{ fontFamily: BN, fontSize: 38, color: C.dim, marginTop: 30, maxWidth: 1300 }}><T t={s.line} /></div></Fade>}
      <div style={{ height: 6, width: interpolate(f, [LEAD + 50, LEAD + 80], [0, 520], { ...clamp, easing: ease }), background: C.yellow, borderRadius: 4, marginTop: 34, opacity: 0.8 }} />
    </AbsoluteFill>
  );
};

// who / cards: head + 2–6 cards with icon and text
const SCards: React.FC<P> = (p) => {
  const f = useCurrentFrame(); const { fps } = useVideoConfig(); const items: any[] = p.s.items || []; const n = items.length;
  const cols = n <= 3 ? n : n === 4 ? 2 : 3;
  return (
    <Box>
      <Head t={p.s.head} />
      <div style={{ display: "grid", gridTemplateColumns: `repeat(${cols}, 1fr)`, gap: 28, flex: 1, alignContent: "center" }}>
        {items.map((it, i) => {
          const a = atx(p, it, i, n); const k = pop(f, fps, a);
          return (
            <Card key={i} c={COL[it.c] ? COL[it.c] + "88" : C.faint} style={{ opacity: k, transform: `translateY(${(1 - k) * 30}px)`, display: "flex", gap: 28, alignItems: "flex-start", padding: "38px 36px", minHeight: 200 }}>
              <Ico n={it.icon} s={76} c={COL[it.c] || C.yellow} />
              <div>
                <div style={{ fontFamily: BN, fontWeight: 700, fontSize: 50, color: C.chalk, lineHeight: 1.3 }}><T t={it.t} /></div>
                {it.d && <div style={{ fontFamily: BN, fontSize: 36, color: C.dim, lineHeight: 1.4, marginTop: 10 }}><T t={it.d} /></div>}
              </div>
            </Card>
          );
        })}
      </div>
    </Box>
  );
};

// inside: feature tiles with a counting number (numbers are on screen only — the narration avoids them)
const SInside: React.FC<P> = (p) => {
  const f = useCurrentFrame(); const { fps } = useVideoConfig(); const items: any[] = p.s.items || []; const n = items.length;
  const cols = n <= 4 ? 2 : n <= 6 ? 3 : 4;
  return (
    <Box>
      <Head t={p.s.head} />
      <div style={{ display: "grid", gridTemplateColumns: `repeat(${cols}, 1fr)`, gap: 24, flex: 1, alignContent: "center" }}>
        {items.map((it, i) => {
          const a = atx(p, it, i, n); const k = pop(f, fps, a);
          const num = typeof it.n === "number" ? Math.round(it.n * interpolate(f, [a, a + 30], [0, 1], { ...clamp, easing: ease })) : null;
          return (
            <Card key={i} style={{ opacity: k, transform: `scale(${0.9 + 0.1 * k})`, display: "flex", flexDirection: "column", gap: 12, minHeight: 270, padding: "30px 32px" }}>
              <div style={{ display: "flex", alignItems: "center", gap: 16 }}>
                <Ico n={it.icon} s={64} c={COL[it.c] || C.yellow} />
                {num !== null && <div style={{ fontFamily: BN, fontWeight: 800, fontSize: 80, color: COL[it.c] || C.yellow }}>{bn(num.toLocaleString("en-IN"))}{it.plus ? "+" : ""}</div>}
              </div>
              <div style={{ fontFamily: BN, fontWeight: 700, fontSize: 42, color: C.chalk, lineHeight: 1.3 }}><T t={it.t} /></div>
              {it.d && <div style={{ fontFamily: BN, fontSize: 30, color: C.dim, lineHeight: 1.35 }}><T t={it.d} /></div>}
            </Card>
          );
        })}
      </div>
      {p.s.foot && <Fade at={LEAD + p.vo * 0.85}><div style={{ fontFamily: BN, fontSize: 32, color: C.dim, marginTop: 22, textAlign: "center" }}><T t={p.s.foot} /></div></Fade>}
    </Box>
  );
};

// shot: a REAL screenshot of the site/app in a browser or phone frame; the camera moves between points, numbered marks pop in
// cam: [{at, x, y, z}] (x/y = point of the image to centre, 0..1; z = zoom), marks: [{at, x, y, n?}], notes: [{at, t}] beside the frame
const SShot: React.FC<P> = (p) => {
  const f = useCurrentFrame(); const { fps } = useVideoConfig(); const s = p.s;
  const phone = s.frame === "phone";
  const FW = phone ? 380 : 1180, FH = phone ? 790 : 640;   // viewport inside the frame
  const IW = s.iw || (phone ? 780 : 1920), IH = s.ih || (phone ? 1688 : 1080);  // screenshot pixels
  const base = FW / IW;
  const cams: any[] = s.cam && s.cam.length ? s.cam : [{ at: 0, x: 0.5, y: phone ? 0.25 : 0.5, z: 1 }];
  const camAt = (fr: number) => {
    const ks = cams.map((c) => ({ ...c, t: LEAD + p.vo * (c.at || 0) }));
    if (fr <= ks[0].t) return ks[0];
    for (let i = 1; i < ks.length; i++) if (fr < ks[i].t) {
      const u = Easing.inOut(Easing.cubic)(interpolate(fr, [Math.max(ks[i - 1].t, ks[i].t - 36), ks[i].t], [0, 1], clamp));
      return { x: lerp(ks[i - 1].x, ks[i].x, u), y: lerp(ks[i - 1].y, ks[i].y, u), z: lerp(ks[i - 1].z || 1, ks[i].z || 1, u) };
    }
    return ks[ks.length - 1];
  };
  const c = camAt(f); const sc = base * (c.z || 1);
  // keep the image inside the viewport
  const tx = Math.min(0, Math.max(FW - IW * sc, FW / 2 - c.x * IW * sc)), ty = Math.min(0, Math.max(FH - IH * sc, FH / 2 - c.y * IH * sc));
  const k = pop(f, fps, LEAD - 6);
  const notes: any[] = s.notes || [], marks: any[] = s.marks || [];
  const frameW = FW + (phone ? 28 : 0), left = phone ? 250 : 110, top = phone ? 150 : 210;
  return (
    <AbsoluteFill>
      <div style={{ position: "absolute", left: 130, top: 112 }}><Head t={s.head} size={52} at={2} /></div>
      <div style={{ position: "absolute", left, top, width: frameW, opacity: k, transform: `translateY(${(1 - k) * 40}px)` }}>
        {phone ? (
          <div style={{ width: FW + 28, height: FH + 28, borderRadius: 58, background: "#0B0D12", padding: 14, boxShadow: "0 30px 80px rgba(0,0,0,.55), 0 0 0 3px #2a2f3a" }}>
            <div style={{ position: "relative", width: FW, height: FH, borderRadius: 44, overflow: "hidden", background: "#fff" }}>
              <Img src={staticFile(`welcome/_shots/${s.img}`)} style={{ position: "absolute", left: tx, top: ty, width: IW * sc, height: IH * sc }} />
              <Marks p={p} marks={marks} sc={sc} tx={tx} ty={ty} />
              <div style={{ position: "absolute", top: 10, left: "50%", transform: "translateX(-50%)", width: 120, height: 30, borderRadius: 18, background: "#0B0D12" }} />
            </div>
          </div>
        ) : (
          <div style={{ borderRadius: 18, overflow: "hidden", boxShadow: "0 30px 80px rgba(0,0,0,.55)", background: "#fff" }}>
            <div style={{ height: 46, background: "#E9E6DE", display: "flex", alignItems: "center", gap: 10, padding: "0 18px" }}>
              {["#FF6058", "#FFBD2E", "#28CA42"].map((x) => <div key={x} style={{ width: 14, height: 14, borderRadius: 7, background: x }} />)}
              <div style={{ marginLeft: 18, flex: 1, height: 30, borderRadius: 15, background: "#fff", fontFamily: BN, fontSize: 19, color: "#555", display: "flex", alignItems: "center", padding: "0 16px" }}>{s.url || "aiuniversitybd.com"}</div>
            </div>
            <div style={{ position: "relative", width: FW, height: FH, overflow: "hidden" }}>
              <Img src={staticFile(`welcome/_shots/${s.img}`)} style={{ position: "absolute", left: tx, top: ty, width: IW * sc, height: IH * sc }} />
              <Marks p={p} marks={marks} sc={sc} tx={tx} ty={ty} />
            </div>
          </div>
        )}
      </div>
      <div style={{ position: "absolute", left: left + frameW + 60, right: 110, top: phone ? 220 : 220, display: "flex", flexDirection: "column", gap: 24 }}>
        {notes.map((nt, i) => {
          const a = atx(p, nt, i, notes.length, 0.1, 0.8); const kk = pop(f, fps, a);
          return (
            <div key={i} style={{ opacity: kk, transform: `translateX(${(1 - kk) * 30}px)`, display: "flex", gap: 16, alignItems: "flex-start" }}>
              <div style={{ flex: "none", width: 58, height: 58, borderRadius: 29, background: "#FF6B35", color: "#fff", fontFamily: BN, fontWeight: 800, fontSize: 34, display: "flex", alignItems: "center", justifyContent: "center" }}>{bn(nt.n || i + 1)}</div>
              <div style={{ fontFamily: BN, fontSize: phone ? 40 : 36, color: C.chalk, lineHeight: 1.4 }}><T t={nt.t} /></div>
            </div>
          );
        })}
      </div>
    </AbsoluteFill>
  );
};
const Marks: React.FC<{ p: P; marks: any[]; sc: number; tx: number; ty: number }> = ({ p, marks, sc, tx, ty }) => {
  const f = useCurrentFrame(); const { fps } = useVideoConfig();
  const IW = p.s.iw || (p.s.frame === "phone" ? 780 : 1920), IH = p.s.ih || (p.s.frame === "phone" ? 1688 : 1080);
  return <>{marks.map((m, i) => {
    const a = atx(p, m, i, marks.length, 0.1, 0.8); const k = pop(f, fps, a);
    if (k <= 0.01) return null;
    const x = tx + m.x * IW * sc, y = ty + m.y * IH * sc;
    const ring = (f - a) % 50 / 50;
    return <div key={i} style={{ position: "absolute", left: x - 26, top: y - 26, width: 52, height: 52, transform: `scale(${k})` }}>
      <div style={{ position: "absolute", inset: -14 * ring, borderRadius: "50%", border: `3px solid rgba(255,107,53,${0.8 * (1 - ring)})` }} />
      {m.w && <div style={{ position: "absolute", left: 26 - (m.w * IW * sc) / 2, top: 26 - (m.h * IH * sc) / 2, width: m.w * IW * sc, height: m.h * IH * sc, border: "4px solid #FF6B35", borderRadius: 14, boxShadow: "0 0 0 9999px rgba(0,0,0,.18)" }} />}
      <div style={{ position: "absolute", inset: 0, borderRadius: "50%", background: "#FF6B35", color: "#fff", fontFamily: BN, fontWeight: 800, fontSize: 30, display: "flex", alignItems: "center", justifyContent: "center", boxShadow: "0 4px 14px rgba(0,0,0,.35)" }}>{bn(m.n || i + 1)}</div>
    </div>;
  })}</>;
};

// loop: the study method — steps in a row, chalk arrows, the current one glows
const SLoop: React.FC<P> = (p) => {
  const f = useCurrentFrame(); const { fps } = useVideoConfig(); const steps: any[] = p.s.steps || []; const n = steps.length;
  const ats = steps.map((st, i) => atx(p, st, i, n, 0.05, 0.85)); const cur = ats.filter((a) => f >= a).length - 1;
  const perRow = n <= 4 ? n : Math.ceil(n / 2);
  return (
    <Box>
      <Head t={p.s.head} />
      <div style={{ display: "grid", gridTemplateColumns: `repeat(${perRow}, 1fr)`, gap: "56px 40px", flex: 1, alignContent: "center" }}>
        {steps.map((st, i) => {
          const k = pop(f, fps, ats[i]); const on = i === cur;
          return (
            <div key={i} style={{ position: "relative", opacity: Math.max(0.0, k) * (i <= cur ? 1 : 0.35), transform: `translateY(${(1 - k) * 24}px) scale(${on ? 1.04 : 1})` }}>
              <Card c={on ? C.yellow : C.faint} style={{ textAlign: "center", padding: "26px 20px", background: on ? "rgba(255,229,138,.08)" : "rgba(255,255,255,.03)", minHeight: 290 }}>
                <div style={{ display: "flex", justifyContent: "center", alignItems: "center", gap: 12, marginBottom: 10 }}>
                  <div style={{ fontFamily: BN, fontWeight: 800, fontSize: 44, color: on ? C.yellow : C.dim }}>{bn(i + 1)}</div>
                  <Ico n={st.icon} s={72} c={on ? C.yellow : C.chalk} />
                </div>
                <div style={{ fontFamily: BN, fontWeight: 700, fontSize: 44, color: C.chalk, lineHeight: 1.25 }}><T t={st.t} /></div>
                {st.d && <div style={{ fontFamily: BN, fontSize: 30, color: C.dim, lineHeight: 1.35, marginTop: 8 }}><T t={st.d} /></div>}
              </Card>
              {i < n - 1 && (i + 1) % perRow !== 0 && <div style={{ position: "absolute", right: -36, top: "45%", fontFamily: BN, fontSize: 40, color: i < cur ? C.yellow : C.faint }}>→</div>}
            </div>
          );
        })}
      </div>
      {p.s.foot && <Fade at={LEAD + p.vo * 0.88}><div style={{ fontFamily: HAND, fontSize: 40, color: C.yellow, textAlign: "center", marginTop: 16 }}><T t={p.s.foot} /></div></Fade>}
    </Box>
  );
};

// books: a shelf of NCTB books (spines) with the count
const SPINE = ["#C0392B", "#2471A3", "#1E8449", "#B9770E", "#7D3C98", "#117A65", "#A04000", "#2E4053", "#922B21", "#1F618D", "#196F3D", "#9A7D0A"];
const SBooks: React.FC<P> = (p) => {
  const f = useCurrentFrame(); const { fps } = useVideoConfig(); const books: any[] = p.s.books || []; const n = books.length;
  const W = Math.min(150, Math.floor(1560 / Math.max(1, n)) - 14);
  return (
    <Box>
      <Head t={p.s.head} />
      <div style={{ flex: 1, display: "flex", alignItems: "flex-end", justifyContent: "center", gap: 14, paddingBottom: 30, borderBottom: `14px solid ${THEMES[p.spec.theme || "academy"].wood}` }}>
        {books.map((b, i) => {
          const a = at(p, i, n, 0.05, 0.6); const k = pop(f, fps, a); const h = 380 + ((i * 53) % 90);
          return (
            <div key={i} style={{ width: W, height: h, background: `linear-gradient(90deg, ${SPINE[i % SPINE.length]}, ${SPINE[i % SPINE.length]}cc 70%, rgba(0,0,0,.25))`, borderRadius: "8px 8px 3px 3px",
              transform: `translateY(${(1 - k) * -500}px)`, opacity: k > 0.02 ? 1 : 0, boxShadow: "inset -6px 0 10px rgba(0,0,0,.3), 0 8px 18px rgba(0,0,0,.35)", display: "flex", alignItems: "center", justifyContent: "center", position: "relative" }}>
              <div style={{ position: "absolute", top: 22, left: 0, right: 0, height: 4, background: "rgba(255,229,138,.7)" }} />
              <div style={{ writingMode: "vertical-rl", fontFamily: BN, fontWeight: 700, fontSize: Math.min(38, W * 0.38), color: "#fff", lineHeight: 1.1, maxHeight: h - 70, overflow: "hidden" }}>{b.t}</div>
              <div style={{ position: "absolute", bottom: 14, fontFamily: BN, fontSize: 18, color: "rgba(255,255,255,.8)" }}>NCTB</div>
            </div>
          );
        })}
      </div>
      {p.s.foot && <Fade at={LEAD + p.vo * 0.7}><div style={{ fontFamily: BN, fontSize: 32, color: C.chalk, textAlign: "center", marginTop: 26 }}><T t={p.s.foot} /></div></Fade>}
    </Box>
  );
};

// facts: rows of [label, value] with the official source under it
const SFacts: React.FC<P> = (p) => {
  const f = useCurrentFrame(); const rows: any[][] = p.s.rows || []; const n = rows.length;
  return (
    <Box>
      <Head t={p.s.head} />
      <div style={{ display: "flex", flexDirection: "column", gap: 0, flex: 1, justifyContent: "center" }}>
        {rows.map((r, i) => {
          const a = at(p, i, n, 0.05, 0.8); const o = interpolate(f, [a, a + 12], [0, 1], { ...clamp, easing: ease });
          return (
            <div key={i} style={{ display: "flex", gap: 30, alignItems: "baseline", padding: "16px 8px", borderBottom: `2px dashed ${C.faint}`, opacity: o, transform: `translateX(${(1 - o) * -30}px)` }}>
              <div style={{ width: 520, flex: "none", fontFamily: BN, fontWeight: 700, fontSize: 40, color: C.yellow, lineHeight: 1.3 }}><T t={r[0]} /></div>
              <div style={{ fontFamily: BN, fontSize: 40, color: C.chalk, lineHeight: 1.35 }}><T t={r[1]} /></div>
            </div>
          );
        })}
      </div>
      {p.s.src && <Fade at={LEAD + 20}><div style={{ fontFamily: BN, fontSize: 24, color: C.dim, marginTop: 18, display: "flex", gap: 10, alignItems: "center" }}><Ico n="check" s={26} c={C.green} /> সূত্র: {p.s.src}</div></Fade>}
    </Box>
  );
};

// dates: a vertical timeline — announced dates vs "সার্কুলার প্রকাশ হলে জানাবো"
const SDates: React.FC<P> = (p) => {
  const f = useCurrentFrame(); const { fps } = useVideoConfig(); const items: any[] = p.s.items || []; const n = items.length;
  return (
    <Box>
      <Head t={p.s.head} />
      <div style={{ position: "relative", flex: 1, display: "flex", flexDirection: "column", justifyContent: "center", gap: 22, paddingLeft: 70 }}>
        <div style={{ position: "absolute", left: 28, top: 20, width: 5, borderRadius: 3, background: C.faint, height: `${interpolate(f, [LEAD, LEAD + p.vo * 0.8], [0, 92], clamp)}%` }} />
        {items.map((it, i) => {
          const a = atx(p, it, i, n, 0.05, 0.8); const k = pop(f, fps, a); const ok = it.status !== "wait";
          return (
            <div key={i} style={{ position: "relative", opacity: k, transform: `translateX(${(1 - k) * 40}px)`, display: "flex", alignItems: "center", gap: 26 }}>
              <div style={{ position: "absolute", left: -56, width: 30, height: 30, borderRadius: 15, background: ok ? C.green : "transparent", border: `4px solid ${ok ? C.green : C.orange}` }} />
              <div style={{ width: 470, flex: "none", fontFamily: BN, fontWeight: 800, fontSize: 40, color: ok ? C.yellow : C.orange }}><T t={it.date} /></div>
              <div style={{ fontFamily: BN, fontSize: 36, color: C.chalk, lineHeight: 1.35 }}><T t={it.t} /></div>
            </div>
          );
        })}
      </div>
      {p.s.src && <Fade at={LEAD + 20}><div style={{ fontFamily: BN, fontSize: 24, color: C.dim, marginTop: 12, display: "flex", gap: 10, alignItems: "center" }}><Ico n="check" s={26} c={C.green} /> সূত্র: {p.s.src}</div></Fade>}
    </Box>
  );
};

// routine: a day plan (time blocks) or a week table
const SRoutine: React.FC<P> = (p) => {
  const f = useCurrentFrame(); const rows: any[] = p.s.rows || []; const n = rows.length;
  return (
    <Box>
      <Head t={p.s.head} />
      <div style={{ flex: 1, display: "flex", flexDirection: "column", justifyContent: "center", gap: 14 }}>
        {rows.map((r, i) => {
          const a = atx(p, r, i, n, 0.05, 0.82); const o = interpolate(f, [a, a + 12], [0, 1], { ...clamp, easing: ease });
          const w = interpolate(f, [a, a + 24], [0, 1], { ...clamp, easing: ease });
          return (
            <div key={i} style={{ display: "flex", alignItems: "center", gap: 26, opacity: o }}>
              <div style={{ width: 300, flex: "none", fontFamily: BN, fontWeight: 700, fontSize: 42, color: C.yellow, textAlign: "right" }}><T t={r.time} /></div>
              <div style={{ position: "relative", flex: 1, height: 92, borderRadius: 18, overflow: "hidden", background: "rgba(255,255,255,.04)", border: `2px solid ${C.faint}` }}>
                <div style={{ position: "absolute", inset: 0, width: `${w * 100}%`, background: `${COL[r.c] || C.blue}2e` }} />
                <div style={{ position: "absolute", inset: 0, display: "flex", alignItems: "center", gap: 16, padding: "0 22px" }}>
                  <Ico n={r.icon} s={50} c={COL[r.c] || C.blue} />
                  <div style={{ fontFamily: BN, fontSize: 40, color: C.chalk }}><T t={r.t} /></div>
                </div>
              </div>
            </div>
          );
        })}
      </div>
      {p.s.foot && <Fade at={LEAD + p.vo * 0.86}><div style={{ fontFamily: BN, fontSize: 28, color: C.dim, marginTop: 16, textAlign: "center" }}><T t={p.s.foot} /></div></Fade>}
    </Box>
  );
};

// app: real phone screenshot + store badges + bullet points
const PlayBadge: React.FC = () => (
  <div style={{ display: "flex", alignItems: "center", gap: 14, background: "#000", border: "2px solid #888", borderRadius: 14, padding: "10px 22px", height: 78, boxSizing: "border-box" }}>
    <svg viewBox="0 0 24 24" width="44" height="44"><path fill="#00d7fe" d="M3.6 1.8 13.4 12l-9.8 10.2c-.4-.2-.6-.7-.6-1.2V3c0-.5.2-1 .6-1.2Z" /><path fill="#ffce00" d="m16.7 8.7-3.3 3.3 3.3 3.3 3.8-2.1c.9-.5.9-1.9 0-2.4l-3.8-2.1Z" /><path fill="#00f076" d="M3.6 1.8c.3-.2.8-.2 1.2 0l11.9 6.9-3.3 3.3-9.8-10.2Z" /><path fill="#f63448" d="m13.4 12 3.3 3.3-11.9 6.9c-.4.2-.9.2-1.2 0L13.4 12Z" /></svg>
    <div style={{ color: "#fff", fontFamily: "Arial, sans-serif", lineHeight: 1 }}><div style={{ fontSize: 15, letterSpacing: 1 }}>GET IT ON</div><div style={{ fontSize: 34, fontWeight: 600 }}>Google Play</div></div>
  </div>
);
const SApp: React.FC<P> = (p) => {
  const f = useCurrentFrame(); const { fps } = useVideoConfig(); const s = p.s; const pts: any[] = s.points || [];
  const k = pop(f, fps, LEAD); const kb = pop(f, fps, LEAD + p.vo * (s.badgeAt ?? 0.55));
  const y = interpolate(f, [LEAD, LEAD + p.vo], [0, -(s.scroll ?? 0.25)], clamp);
  return (
    <AbsoluteFill>
      <div style={{ position: "absolute", left: 130, top: 112 }}><Head t={s.head} size={52} at={2} /></div>
      <div style={{ position: "absolute", left: 250, top: 190, width: 408, height: 798, borderRadius: 58, background: "#0B0D12", padding: 14, boxSizing: "border-box", boxShadow: "0 30px 80px rgba(0,0,0,.55), 0 0 0 3px #2a2f3a", opacity: k, transform: `translateY(${(1 - k) * 60}px) rotate(${(1 - k) * -6}deg)` }}>
        <div style={{ position: "relative", width: 380, height: 770, borderRadius: 44, overflow: "hidden", background: "#fff" }}>
          <Img src={staticFile(`welcome/_shots/${s.img}`)} style={{ position: "absolute", left: 0, top: `${y * 100}%`, width: 380 }} />
          <div style={{ position: "absolute", top: 10, left: "50%", transform: "translateX(-50%)", width: 120, height: 30, borderRadius: 18, background: "#0B0D12" }} />
        </div>
      </div>
      <div style={{ position: "absolute", left: 800, right: 120, top: 210, display: "flex", flexDirection: "column", gap: 22 }}>
        {pts.map((pt, i) => {
          const a = atx(p, pt, i, pts.length, 0.05, 0.5); const kk = pop(f, fps, a);
          return <div key={i} style={{ opacity: kk, transform: `translateX(${(1 - kk) * 30}px)`, display: "flex", gap: 18, alignItems: "center" }}>
            <Ico n={pt.icon} s={56} c={COL[pt.c] || C.yellow} /><div style={{ fontFamily: BN, fontSize: 42, color: C.chalk, lineHeight: 1.35 }}><T t={pt.t} /></div></div>;
        })}
        <div style={{ display: "flex", gap: 26, marginTop: 26, opacity: kb, transform: `scale(${0.85 + 0.15 * kb})`, transformOrigin: "left center" }}>
          <PlayBadge />
          <Img src={staticFile("welcome/_shots/app-store-badge-v1.svg")} style={{ height: 78 }} />
        </div>
        {s.url && <div style={{ opacity: kb, fontFamily: BN, fontSize: 30, color: C.dim, marginTop: 6 }}>{s.url}</div>}
      </div>
    </AbsoluteFill>
  );
};

// grow: "নিয়মিত নতুন ভিডিও যোগ হচ্ছে" — a grid of lesson tiles that keep lighting up
const SGrow: React.FC<P> = (p) => {
  const f = useCurrentFrame(); const s = p.s; const total = s.total || 60, live = Math.min(total, s.live || 20);
  const cols = 15, cells = Math.min(total, 90);
  const lit = Math.round(interpolate(f, [LEAD, LEAD + p.vo * 0.7], [0, Math.round((live / total) * cells)], clamp));
  const extra = f > LEAD + p.vo * 0.72 ? Math.floor((f - LEAD - p.vo * 0.72) / 14) : 0;
  return (
    <Box>
      <Head t={s.head} />
      <div style={{ flex: 1, display: "grid", gridTemplateColumns: `repeat(${cols}, 1fr)`, gap: 12, alignContent: "center" }}>
        {Array.from({ length: cells }, (_, i) => {
          const on = i < lit, next = !on && i < lit + extra;
          return <div key={i} style={{ height: 46, borderRadius: 10, border: `2px ${on ? "solid" : "dashed"} ${on ? C.green : next ? C.yellow : C.faint}`, background: on ? "rgba(168,230,161,.18)" : next ? "rgba(255,229,138,.12)" : "transparent",
            display: "flex", alignItems: "center", justifyContent: "center" }}>{on && <Ico n="video" s={22} c={C.green} />}</div>;
        })}
      </div>
      <div style={{ display: "flex", gap: 40, justifyContent: "center", marginTop: 22, fontFamily: BN, fontSize: 30, color: C.dim }}>
        <span><span style={{ color: C.green }}>■</span> {s.liveLabel || "এখন দেখা যাচ্ছে"}</span><span><span style={{ color: C.yellow }}>■</span> {s.nextLabel || "তৈরি হচ্ছে, নিয়মিত যোগ হবে"}</span>
      </div>
    </Box>
  );
};

// outro: encouragement + ইনশাআল্লাহ
const SOutro: React.FC<P> = (p) => {
  const f = useCurrentFrame(); const { fps } = useVideoConfig(); const s = p.s; const k = pop(f, fps, LEAD + p.vo * 0.5);
  return (
    <AbsoluteFill style={{ alignItems: "center", justifyContent: "center", textAlign: "center" }}>
      <Write at={LEAD + 4} dur={30} style={{ fontFamily: BN, fontWeight: 700, fontSize: 66, color: C.chalk, lineHeight: 1.35, maxWidth: 1500 }}><T t={s.t} /></Write>
      <div style={{ transform: `scale(${0.7 + 0.3 * k})`, opacity: k, marginTop: 34 }}>
        <div style={{ fontFamily: HAND, fontSize: 150, color: C.yellow, textShadow: chalkShadow, lineHeight: 1.3 }}>{s.big || "ইনশাআল্লাহ"}</div>
      </div>
      <Fade at={LEAD + p.vo * 0.7}>
        <div style={{ display: "flex", alignItems: "center", gap: 24, marginTop: 30, justifyContent: "center" }}>
          <Img src={staticFile("welcome/_brand/aiu-logo-dark.svg")} style={{ height: 64 }} />
          <div style={{ fontFamily: BN, fontSize: 38, color: C.dim }}>{s.url || "aiuniversitybd.com"}</div>
        </div>
      </Fade>
    </AbsoluteFill>
  );
};

const MAP: Record<string, React.FC<P>> = { title: STitle, cards: SCards, inside: SInside, shot: SShot, loop: SLoop, books: SBooks, facts: SFacts, dates: SDates, routine: SRoutine, app: SApp, grow: SGrow, outro: SOutro };
export const SCENES = Object.keys(MAP);

/* ---------- frame chrome ---------- */
const Chrome: React.FC<{ spec: Spec; starts: number[] }> = ({ spec, starts }) => {
  const f = useCurrentFrame(); const k = starts.filter((s) => f >= s).length;
  return (
    <>
      <div style={{ position: "absolute", left: 70, top: 46, display: "flex", alignItems: "center", gap: 18 }}>
        <Img src={staticFile("welcome/_brand/aiu-logo-dark.svg")} style={{ height: 40 }} />
        <div style={{ fontFamily: HAND, fontSize: 34, color: C.yellow }}>{spec.brand}</div>
        <div style={{ fontFamily: BN, fontSize: 26, color: C.dim }}>· {spec.program} · শুরুর পাঠ</div>
      </div>
      <div style={{ position: "absolute", right: 70, top: 62, display: "flex", gap: 9 }}>
        {starts.map((_, i) => <div key={i} style={{ width: 13, height: 13, borderRadius: "50%", background: i < k ? C.chalk : "transparent", border: `2px solid ${C.dim}`, opacity: i === k - 1 ? 1 : 0.6 }} />)}
      </div>
      <div style={{ position: "absolute", right: 70, bottom: 116, fontFamily: BN, fontSize: 20, color: C.dim }}>এআই শিক্ষক · এআই কণ্ঠ</div>
    </>
  );
};
const subChunks = (spec: Spec, starts: number[]) => spec.scenes.flatMap((s, i) => {
  const parts = s.vo.split(/(?<=[।?!,—])\s+/).reduce<string[]>((a, x) => { if (a.length && (a[a.length - 1].length < 26 || x.length < 10)) a[a.length - 1] += " " + x; else a.push(x); return a; }, []);
  const total = parts.reduce((n, x) => n + x.length, 0); let acc = 0; const b = starts[i] + LEAD;
  return parts.map((x) => { const from = b + (s.frames * acc) / total; acc += x.length; return { s: x, from, to: b + (s.frames * acc) / total }; });
});
const SceneFade: React.FC<{ len: number; children: React.ReactNode }> = ({ len, children }) => {
  const f = useCurrentFrame();
  const o = Math.min(interpolate(f, [0, 10], [0, 1], clamp), interpolate(f, [len - 12, len], [1, 0], clamp));
  return <AbsoluteFill style={{ opacity: o, filter: `blur(${(1 - o) * 3}px)` }}>{children}</AbsoluteFill>;
};
const SFX: Record<string, string> = { title: "swell", inside: "pop", shot: "whoosh", loop: "pop", books: "pop", dates: "whoosh", app: "chime", outro: "chime", grow: "swell" };

export const WelcomeVideo: React.FC<{ spec: Spec; noAudio?: boolean }> = ({ spec, noAudio }) => {
  const f = useCurrentFrame(); const TH = THEMES[spec.theme || "academy"];
  const lens = spec.scenes.map(sceneLen);
  const starts = lens.reduce<number[]>((a, _, i) => [...a, i ? a[i - 1] + lens[i - 1] : 15], []);
  const chunks = subChunks(spec, starts);
  const cur = chunks.find((x) => f >= x.from && f < x.to + 4);
  const total = welcomeLen(spec);
  const busy = (fr: number) => spec.scenes.some((s, i) => fr >= starts[i] + LEAD - 6 && fr <= starts[i] + LEAD + s.frames + 4);
  return (
    <AbsoluteFill style={{ background: TH.wood }}>
      <AbsoluteFill style={{ inset: 22, borderRadius: 10, background: `radial-gradient(120% 90% at 30% 20%, ${TH.glow} 0%, ${TH.board} 45%, ${TH.board2} 100%)`, boxShadow: `inset 0 0 0 4px ${TH.wood2}, inset 0 0 120px rgba(0,0,0,.45)` }} />
      <AbsoluteFill style={{ inset: 22, borderRadius: 10, opacity: 0.08, backgroundImage: "repeating-linear-gradient(115deg, rgba(255,255,255,.5) 0 1px, transparent 1px 7px), repeating-linear-gradient(25deg, rgba(255,255,255,.35) 0 1px, transparent 1px 11px)" }} />
      <div style={{ position: "absolute", left: 22, right: 22, bottom: 22, height: 26, background: `linear-gradient(${TH.wood}, ${TH.wood2})`, borderTop: "2px solid rgba(0,0,0,.25)" }}>
        <div style={{ position: "absolute", left: 300, top: -9, width: 90, height: 16, borderRadius: 4, background: "#F4F1E8" }} /><div style={{ position: "absolute", left: 420, top: -8, width: 60, height: 14, borderRadius: 4, background: C.yellow }} />
      </div>
      {spec.scenes.map((s, i) => {
        const Sc = MAP[s.type] || SCards; const len = lens[i];
        return (
          <Sequence key={i} from={starts[i]} durationInFrames={len}>
            <SceneFade len={len}><Sc s={s} spec={spec} vo={s.frames} /></SceneFade>
            {!noAudio && <Sequence from={LEAD}><Audio src={staticFile(`welcome/${spec.id}/vo/${String(i + 1).padStart(2, "0")}.mp3`)} /></Sequence>}
            {!noAudio && <Sequence from={0}><Audio src={staticFile(`aiu2/${SFX[s.type] || "whoosh"}.mp3`)} volume={0.2} /></Sequence>}
          </Sequence>
        );
      })}
      <Chrome spec={spec} starts={starts} />
      {cur && <div style={{ position: "absolute", left: 0, right: 0, bottom: 60, display: "flex", justifyContent: "center", opacity: interpolate(f, [cur.from, cur.from + 5, cur.to, cur.to + 4], [0, 1, 1, 0], clamp) }}><div style={{ maxWidth: 1500, padding: "8px 26px 12px", borderRadius: 12, background: TH.sub, fontFamily: BN, fontSize: 34, fontWeight: 500, color: "#fff", textAlign: "center", lineHeight: 1.35 }}>{cur.s.replace(/[।,]$/, "")}</div></div>}
      {!noAudio && <Audio src={staticFile("aiu2/music.mp3")} loop volume={(fr) => (busy(fr) ? 0.035 : 0.11) * interpolate(fr, [0, 30, total - 60, total], [0, 1, 1, 0], clamp)} />}
    </AbsoluteFill>
  );
};
