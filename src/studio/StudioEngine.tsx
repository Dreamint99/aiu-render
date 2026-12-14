// AI University — "ঘরে কাস্টম প্রোডাক্ট স্টুডিও" (product-studio) lesson engine (2026-12-14, v1).
// Real 3D (three.js via @remotion/three): a mug press that closes, heats and opens on the real result, white ceramic mugs with the
// customer's design (pale / bright / burnt / ghost / un-mirrored drawn on a canvas texture), and an FDM printer that builds a name
// stand LAYER BY LAYER from the real letter outlines (scan-line slices of the glyphs), with stringing / warping / first-layer faults.
// 2D scenes (quiz, cost, points, mirror, why) share the same light studio look. Brand: ink #14151B, white, orange only as accent.
// Scenes: hero · parts · buy · mirror · why · press · compare · print · fault · cost · quiz · points · homework · outro
// Layout: 1920×1080; content 0–930, subtitles in their own ink band 930–1080 (never over the picture).
import React, { useEffect, useMemo, useState } from "react";
import * as THREE from "three";
import { ThreeCanvas } from "@remotion/three";
import { useThree } from "@react-three/fiber";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";
import { FontLoader } from "three/examples/jsm/loaders/FontLoader.js";
import helvB from "three/examples/fonts/helvetiker_bold.typeface.json";
import { AbsoluteFill, Audio, Img, Sequence, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig, Easing, delayRender, continueRender } from "remotion";

export const W = 1920, H = 1080, CH = 930;
export const C = { ink: "#14151B", ink2: "#2A2C36", bg: "#F3F3F6", card: "#FFFFFF", line: "rgba(20,21,27,.10)", dim: "rgba(20,21,27,.62)", acc: "#F26A1B", good: "#1F9D55", bad: "#D93A2B", warn: "#C98A0B", blue: "#2F6FD0", pink: "#E8457A" };
const BN = "Anek", MONO = "JBMono";
const FONTS: Promise<any> = typeof document === "undefined" ? Promise.resolve() : Promise.all(
  ([["Anek", "fonts/AnekBangla.ttf", "100 900"], ["JBMono", "fonts/JetBrainsMono-Bold.ttf", "700"]] as const).map(([n, u, w]) => {
    const ff = new FontFace(n, `url(${staticFile(u)})`, { weight: w });
    return ff.load().then(() => { document.fonts.add(ff); }).catch(() => {});
  }));
let FONTS_OK = false; FONTS.then(() => { FONTS_OK = true; });
if (typeof document !== "undefined") { const h = delayRender("studio fonts"); FONTS.then(() => continueRender(h)); }
const useFonts = () => { const [ok, set] = useState(FONTS_OK); useEffect(() => { if (!ok) FONTS.then(() => set(true)); }, [ok]); return ok || FONTS_OK; };

const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const ease = Easing.bezier(0.16, 1, 0.3, 1), io = Easing.bezier(0.45, 0, 0.55, 1);
export const bn = (n: number | string) => String(n).replace(/\d/g, (d) => "০১২৩৪৫৬৭৮৯"[+d]);
const lerp = (a: number, b: number, k: number) => a + (b - a) * k;
const rnd = (i: number, k = 1) => { const a = Math.sin(i * 12.9898 + k * 78.233) * 43758.5453; return a - Math.floor(a); };

/* ---------- timing (same model as the other course engines) ---------- */
export type Seg = { c: string; sv?: string; f?: number; src?: string };
export type Scene = { type: string; seq: Seg[]; hold?: number; [k: string]: any };
export type Spec = { id: string; course: string; lessonNo: string; title: string; track?: string; next: string; scenes: Scene[] };
const LEAD = 12, TAIL = 16, GAP = 8;
const segF = (g: Seg) => g.f || Math.max(45, Math.round((g.c || "").length * 2.2));
const voLen = (s: Scene) => s.seq.reduce((n, g, i) => n + segF(g) + (i ? GAP : 0), 0);
const segStarts = (s: Scene) => s.seq.reduce<number[]>((a, g, i) => [...a, i ? a[i - 1] + segF(s.seq[i - 1]) + GAP : 0], []);
export const sceneLen = (s: Scene) => LEAD + voLen(s) + (s.hold || 0) + TAIL;
export const studioLen = (spec: Spec) => spec.scenes.reduce((n, s) => n + sceneLen(s), 0) + 30;
type P = { s: Scene; spec: Spec; len: number; st: number[] };
const at = (p: P, k: number, x = 0) => LEAD + (p.st[Math.max(0, Math.min(k, p.st.length - 1))] || 0) + segF(p.s.seq[Math.max(0, Math.min(k, p.s.seq.length - 1))]) * x;
const segNow = (p: P, f: number) => { let k = 0; p.st.forEach((s, i) => { if (f >= LEAD + s - 4) k = i; }); return k; };

/* ---------- 2D primitives ---------- */
const Fade: React.FC<{ at: number; children: React.ReactNode; style?: React.CSSProperties; y?: number; x?: number }> = ({ at: a, children, style, y = 22, x = 0 }) => {
  const f = useCurrentFrame(); const o = interpolate(f, [a, a + 14], [0, 1], { ...clamp, easing: ease });
  return <div style={{ opacity: o, transform: `translate(${(1 - o) * x}px, ${(1 - o) * y}px)`, ...style }}>{children}</div>;
};
const Pop: React.FC<{ at: number; children: React.ReactNode; style?: React.CSSProperties }> = ({ at: a, children, style }) => {
  const f = useCurrentFrame(); const { fps } = useVideoConfig(); const k = spring({ frame: f - a, fps, config: { damping: 13, mass: 0.6 } });
  return <div style={{ opacity: Math.min(1, k * 1.5), transform: `scale(${0.75 + 0.25 * k})`, ...style }}>{children}</div>;
};
const COL: Record<string, string> = { a: C.acc, g: C.good, r: C.bad, w: C.warn, b: C.blue, p: C.pink };
const Rich: React.FC<{ t: string }> = ({ t }) => (
  <>{String(t).split(/(\[[a-z]:[^\]]+\])/).filter(Boolean).map((x, i) => {
    const m = x.match(/^\[([a-z]):([^\]]+)\]$/);
    return m ? <span key={i} style={{ color: COL[m[1]] || C.acc, fontWeight: 700 }}>{m[2]}</span> : <span key={i}>{x}</span>;
  })}</>
);
const Kicker: React.FC<{ t: string }> = ({ t }) => (
  <div style={{ display: "inline-flex", alignItems: "center", gap: 12, fontFamily: BN, fontSize: 30, fontWeight: 600, color: C.dim, marginBottom: 10 }}>
    <span style={{ width: 6, height: 30, background: C.acc, borderRadius: 2 }} />{t}
  </div>
);
const Head: React.FC<{ t: string; a?: number; kicker?: string; size?: number }> = ({ t, a = 2, kicker, size = 60 }) => (
  <Fade at={a} style={{ marginBottom: 26 }}>
    {kicker && <Kicker t={kicker} />}
    <div style={{ fontFamily: BN, fontSize: size, fontWeight: 700, color: C.ink, lineHeight: 1.22 }}><Rich t={t} /></div>
  </Fade>
);
const Card: React.FC<{ children: React.ReactNode; style?: React.CSSProperties }> = ({ children, style }) => (
  <div style={{ background: C.card, border: `1.5px solid ${C.line}`, borderRadius: 24, boxShadow: "0 18px 40px rgba(20,21,27,.08)", ...style }}>{children}</div>
);
const Num: React.FC<{ n: number | string; c?: string; s?: number }> = ({ n, c = C.ink, s = 46 }) => (
  <div style={{ width: s, height: s, borderRadius: s, background: c, color: "#fff", fontFamily: BN, fontWeight: 800, fontSize: s * 0.55, display: "flex", alignItems: "center", justifyContent: "center", flex: "none", boxShadow: "0 4px 12px rgba(0,0,0,.18)" }}>{bn(n)}</div>
);

/* =====================================================================================
   3D: stage, camera rig (orbit around a target), environment light
   ===================================================================================== */
type V3 = [number, number, number];
export type Cam = { t?: V3; az?: number[]; el?: number[]; d?: number[]; fov?: number };
const pair = (x: number[] | undefined, d: number) => (x ? (x.length > 1 ? x : [x[0], x[0]]) : [d, d]);
export const camAt = (c: Cam, k: number) => {
  const e = io(Math.max(0, Math.min(1, k)));
  const [a0, a1] = pair(c.az, 20), [e0, e1] = pair(c.el, 18), [d0, d1] = pair(c.d, 40);
  const az = THREE.MathUtils.degToRad(lerp(a0, a1, e)), el = THREE.MathUtils.degToRad(lerp(e0, e1, e)), d = lerp(d0, d1, e);
  const t = new THREE.Vector3(...(c.t || [0, 0, 0]));
  const pos = new THREE.Vector3(t.x + d * Math.cos(el) * Math.sin(az), t.y + d * Math.sin(el), t.z + d * Math.cos(el) * Math.cos(az));
  return { pos, t, fov: c.fov || 32 };
};
export const project = (c: Cam, k: number, p: V3, w = W, h = CH) => {
  const { pos, t, fov } = camAt(c, k);
  const cam = new THREE.PerspectiveCamera(fov, w / h, 0.1, 2000); cam.position.copy(pos); cam.lookAt(t); cam.updateMatrixWorld(); cam.updateProjectionMatrix();
  const v = new THREE.Vector3(...p).project(cam); return { x: (v.x + 1) / 2 * w, y: (1 - v.y) / 2 * h };
};
const Rig: React.FC<{ c: Cam; k: number }> = ({ c, k }) => {
  const { camera } = useThree() as any; const { pos, t, fov } = camAt(c, k);
  camera.position.copy(pos); camera.fov = fov; camera.near = 0.1; camera.far = 2000; camera.updateProjectionMatrix(); camera.lookAt(t);
  return null;
};
const Env: React.FC = () => {
  const { gl, scene } = useThree() as any;
  useMemo(() => {
    const pm = new THREE.PMREMGenerator(gl); scene.environment = pm.fromScene(new RoomEnvironment(), 0.04).texture;
    gl.toneMapping = THREE.ACESFilmicToneMapping; gl.toneMappingExposure = 1.05; gl.outputColorSpace = THREE.SRGBColorSpace;
  }, [gl, scene]);
  return null;
};
const Stage: React.FC<{ cam: Cam; k: number; children: React.ReactNode; floor?: number; w?: number; left?: number }> = ({ cam, k, children, floor = 0, w = W, left = 0 }) => (
  <ThreeCanvas width={w} height={CH} gl={{ antialias: true, alpha: true, preserveDrawingBuffer: true }} shadows style={{ position: "absolute", left, top: 0 }}>
    <Env />
    <Rig c={cam} k={k} />
    <hemisphereLight args={["#ffffff", "#b9bcc8", 0.55]} />
    <directionalLight position={[30, 60, 40]} intensity={1.6} castShadow shadow-mapSize-width={2048} shadow-mapSize-height={2048}
      shadow-camera-left={-60} shadow-camera-right={60} shadow-camera-top={60} shadow-camera-bottom={-60} shadow-bias={-0.0004} />
    <directionalLight position={[-40, 25, -30]} intensity={0.5} />
    <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, floor, 0]} receiveShadow><planeGeometry args={[600, 600]} /><shadowMaterial opacity={0.16} /></mesh>
    {children}
  </ThreeCanvas>
);
const Backdrop: React.FC = () => (
  <AbsoluteFill style={{ height: CH, background: "radial-gradient(ellipse at 50% 38%, #FFFFFF 0%, #F1F1F5 55%, #E4E5EB 100%)" }} />
);

/* =====================================================================================
   Mug design (canvas): the order — a birthday mug for "রিমা"
   ===================================================================================== */
export type MugKind = "blank" | "good" | "pale" | "burnt" | "ghost" | "nomirror" | "light";
const DESIGN = new Map<string, THREE.CanvasTexture>();
const drawDesign = (ctx: CanvasRenderingContext2D, w: number, h: number) => {
  // confetti + balloons + text; everything inside the central 70 % (the wrap)
  const bal = [[0.12, 0.42, "#E8457A"], [0.2, 0.3, "#F2A21B"], [0.86, 0.36, "#2F9BD8"], [0.79, 0.26, "#8E5BD8"]] as const;
  for (let i = 0; i < 70; i++) { ctx.fillStyle = ["#E8457A", "#F2A21B", "#2F9BD8", "#1F9D55", "#8E5BD8"][i % 5]; ctx.save(); ctx.translate(rnd(i) * w, rnd(i, 3) * h); ctx.rotate(rnd(i, 5) * 3); ctx.fillRect(-7, -3, 14, 6); ctx.restore(); }
  for (const [x, y, c] of bal) {
    ctx.strokeStyle = "rgba(20,21,27,.45)"; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(x * w, y * h + 70); ctx.quadraticCurveTo(x * w + 20, y * h + 160, x * w - 6, y * h + 250); ctx.stroke();
    const g = ctx.createRadialGradient(x * w - 22, y * h - 26, 6, x * w, y * h, 80); g.addColorStop(0, "#fff"); g.addColorStop(0.25, c); g.addColorStop(1, c);
    ctx.fillStyle = g; ctx.beginPath(); ctx.ellipse(x * w, y * h, 58, 72, 0, 0, Math.PI * 2); ctx.fill();
  }
  ctx.textAlign = "center"; ctx.textBaseline = "middle";
  ctx.fillStyle = "#14151B"; ctx.font = `600 ${h * 0.12}px Anek`; ctx.fillText("শুভ জন্মদিন", w / 2, h * 0.3);
  const g = ctx.createLinearGradient(w * 0.3, 0, w * 0.7, 0); g.addColorStop(0, "#E8457A"); g.addColorStop(1, "#F26A1B");
  ctx.fillStyle = g; ctx.font = `800 ${h * 0.34}px Anek`; ctx.fillText("রিমা", w / 2, h * 0.6);
  ctx.fillStyle = "#14151B"; ctx.font = `700 ${h * 0.06}px JBMono`; ctx.fillText("HAPPY BIRTHDAY · 14.12", w / 2, h * 0.86);
};
export const designTexture = (kind: MugKind) => {
  if (DESIGN.has(kind)) return DESIGN.get(kind)!;
  const w = 2048, h = 860, cv = document.createElement("canvas"); cv.width = w; cv.height = h;
  const ctx = cv.getContext("2d")!;
  const art = document.createElement("canvas"); art.width = w; art.height = h; drawDesign(art.getContext("2d")!, w, h);
  if (kind !== "blank") {
    ctx.save();
    if (kind === "nomirror") { ctx.translate(w, 0); ctx.scale(-1, 1); }
    if (kind === "pale") { ctx.filter = "saturate(0.35) brightness(1.32) contrast(0.62)"; ctx.globalAlpha = 0.6; }
    if (kind === "light") { ctx.filter = "saturate(0.75) brightness(1.12)"; ctx.globalAlpha = 0.85; }
    if (kind === "burnt") ctx.filter = "sepia(0.55) saturate(1.25) brightness(0.78) blur(1.6px)";
    if (kind === "ghost") { ctx.globalAlpha = 0.42; ctx.drawImage(art, 16, 10); ctx.globalAlpha = 1; }
    ctx.drawImage(art, 0, 0); ctx.restore();
    if (kind === "pale") { const g = ctx.createLinearGradient(0, h * 0.55, 0, h); g.addColorStop(0, "rgba(255,255,255,0)"); g.addColorStop(1, "rgba(255,255,255,.75)"); ctx.globalCompositeOperation = "destination-out"; ctx.fillStyle = g; ctx.fillRect(0, 0, w, h); ctx.globalCompositeOperation = "source-over"; }
    if (kind === "burnt") { // brown, scorched edges + yellowed coating
      ctx.globalCompositeOperation = "source-atop";
      const g = ctx.createLinearGradient(0, 0, w, 0); g.addColorStop(0, "rgba(110,60,20,.55)"); g.addColorStop(0.18, "rgba(150,95,40,.12)"); g.addColorStop(0.82, "rgba(150,95,40,.12)"); g.addColorStop(1, "rgba(110,60,20,.55)");
      ctx.fillStyle = g; ctx.fillRect(0, 0, w, h); ctx.globalCompositeOperation = "source-over";
      ctx.fillStyle = "rgba(196,150,80,.16)"; ctx.fillRect(0, 0, w, h);
    }
  }
  const tex = new THREE.CanvasTexture(cv); tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 8; DESIGN.set(kind, tex); return tex;
};

/* ---------- mug (units: cm; 11 oz ≈ Ø8.2 × 9.6) ---------- */
const MUG_R = 4.1, MUG_H = 9.6;
const MUG_GEO = (() => {
  const p: [number, number][] = [[0, 0.35], [3.75, 0.35], [3.78, MUG_H - 0.05], [3.95, MUG_H + 0.02], [MUG_R, MUG_H - 0.08], [MUG_R, 0.5], [3.9, 0.02], [3.4, 0], [0, 0]];
  return new THREE.LatheGeometry(p.map(([r, y]) => new THREE.Vector2(r, y)), 96);
})();
const HANDLE_GEO = new THREE.TorusGeometry(2.6, 0.55, 24, 64, Math.PI * 1.12);
const WRAP_A = 2.9; // radians of print around the body (≈ 166°), centred on +z (front), handle at -x
const WRAP_GEO = new THREE.CylinderGeometry(MUG_R + 0.012, MUG_R + 0.012, 7.2, 128, 1, true, -WRAP_A / 2, WRAP_A);
export const Mug: React.FC<{ kind?: MugKind; reveal?: number; pos?: V3; rotY?: number; tint?: number }> = ({ kind = "good", reveal = 1, pos = [0, 0, 0], rotY = 0, tint = 0 }) => {
  const ok = useFonts();
  const tex = useMemo(() => (ok && kind !== "blank" ? designTexture(kind) : null), [ok, kind]);
  const body = useMemo(() => new THREE.MeshPhysicalMaterial({ color: "#FFFFFF", roughness: 0.18, clearcoat: 1, clearcoatRoughness: 0.08 }), []);
  body.color.set(tint ? new THREE.Color("#ffffff").lerp(new THREE.Color("#F0D9B0"), tint) : "#ffffff");
  return (
    <group position={pos} rotation={[0, rotY, 0]}>
      <mesh geometry={MUG_GEO} material={body} castShadow receiveShadow />
      <mesh geometry={HANDLE_GEO} material={body} position={[-MUG_R - 0.6, MUG_H / 2, 0]} rotation={[0, 0, Math.PI / 2 + 0.03]} castShadow />
      {tex && reveal > 0 && (
        <mesh geometry={WRAP_GEO} position={[0, MUG_H / 2 - 0.1, 0]}>
          <meshPhysicalMaterial map={tex} transparent opacity={reveal} roughness={0.18} clearcoat={1} clearcoatRoughness={0.08} depthWrite={false} />
        </mesh>
      )}
    </group>
  );
};

/* ---------- mug press (generic single-mug press, upright cradle) ---------- */
const LCD = (() => { if (typeof document === "undefined") return null as any; const cv = document.createElement("canvas"); cv.width = 512; cv.height = 256; return { cv, tex: new THREE.CanvasTexture(cv) }; })();
const drawLcd = (temp: number, secs: number, on: boolean) => {
  if (!LCD) return; const x = LCD.cv.getContext("2d")!;
  x.fillStyle = "#0E1014"; x.fillRect(0, 0, 512, 256);
  x.fillStyle = on ? "#FF5A36" : "#5B2A20"; x.font = "700 104px JBMono"; x.textAlign = "right"; x.textBaseline = "middle";
  x.fillText(String(Math.round(temp)).padStart(3, " "), 360, 74); x.font = "700 52px JBMono"; x.fillText("°C", 470, 84);
  x.fillStyle = on ? "#38E28A" : "#1F4A33"; x.font = "700 92px JBMono"; x.fillText(String(Math.max(0, Math.round(secs))).padStart(3, " "), 360, 186); x.font = "700 52px JBMono"; x.fillText("s", 450, 196);
  LCD.tex.colorSpace = THREE.SRGBColorSpace; LCD.tex.needsUpdate = true;
};
const SHELL_GEO = new THREE.CylinderGeometry(MUG_R + 0.35, MUG_R + 0.35, 8.4, 64, 1, true, 0, Math.PI);
const SHELL_OUT = new THREE.CylinderGeometry(MUG_R + 0.95, MUG_R + 0.95, 8.8, 64, 1, true, 0, Math.PI);
export const MugPress: React.FC<{ open: number; heat: number; temp: number; secs: number; mug?: React.ReactNode; on?: boolean; out?: number }> = ({ open, heat, temp, secs, mug, on = true, out = 0 }) => {
  useFonts(); drawLcd(temp, secs, on);
  const steel = <meshStandardMaterial color="#C9CDD4" metalness={0.85} roughness={0.28} />;
  const black = <meshStandardMaterial color="#1B1D24" metalness={0.3} roughness={0.55} />;
  const pad = <meshStandardMaterial color="#3A3C44" roughness={0.9} emissive="#FF4A12" emissiveIntensity={heat * 1.6} side={THREE.DoubleSide} />;
  const sw = -open * 1.85; // front clamp swings open around the hinge at x=+R
  return (
    <group>
      <mesh position={[0, 0.9, 0]} castShadow receiveShadow><boxGeometry args={[20, 1.8, 15]} />{black}</mesh>
      <mesh position={[-7, 2.6, 4.6]} castShadow><boxGeometry args={[5.6, 3.4, 4.2]} />{black}</mesh>
      {LCD && <mesh position={[-7, 2.9, 6.72]}><planeGeometry args={[4.4, 2.2]} /><meshBasicMaterial map={LCD.tex} toneMapped={false} /></mesh>}
      {[-8.4, -5.6].map((x, i) => <mesh key={i} position={[x, 1.55, 6.72]} rotation={[Math.PI / 2, 0, 0]}><cylinderGeometry args={[0.38, 0.38, 0.3, 24]} /><meshStandardMaterial color={i ? "#38E28A" : "#E8E8EC"} emissive={i ? "#38E28A" : "#000"} emissiveIntensity={i && on ? 0.8 : 0} /></mesh>)}
      <mesh position={[0, 7.5, -6.2]} castShadow><boxGeometry args={[3.4, 13.5, 3.4]} />{steel}</mesh>
      {/* back half shell (fixed) */}
      <group position={[2.5, 2.1 + 4.4, -0.2]}>
        <mesh geometry={SHELL_OUT} rotation={[0, Math.PI, 0]} castShadow>{steel}</mesh>
        <mesh geometry={SHELL_GEO} rotation={[0, Math.PI, 0]}>{pad}</mesh>
        {/* front half (clamp) on a hinge at +x */}
        <group position={[MUG_R + 0.95, 0, 0]} rotation={[0, sw, 0]}>
          <group position={[-(MUG_R + 0.95), 0, 0]}>
            <mesh geometry={SHELL_OUT} castShadow>{steel}</mesh>
            <mesh geometry={SHELL_GEO}>{pad}</mesh>
            <mesh position={[0, 0, MUG_R + 1.6]} rotation={[Math.PI / 2, 0, 0]}><cylinderGeometry args={[0.5, 0.5, 1.6, 20]} />{black}</mesh>
          </group>
        </group>
        {mug && <group position={[out * 1.5, -4.4 + 0.25 + Math.sin(out * Math.PI) * 2.5, out * 5]} rotation={[0, -out * 0.35, 0]}>{mug}</group>}
        {heat > 0.05 && <pointLight position={[0, 0, 0]} color="#FF6A2A" intensity={heat * 40} distance={18} />}
      </group>
      {/* pressure knob + lever on the column */}
      <mesh position={[0, 15, -6.2]} castShadow><cylinderGeometry args={[1.4, 1.4, 1.2, 32]} />{black}</mesh>
      <group position={[0, 13.4, -4.2]} rotation={[-(1 - open) * 0.9, 0, 0]}>
        <mesh position={[0, 0, 4.5]} rotation={[Math.PI / 2, 0, 0]} castShadow><cylinderGeometry args={[0.45, 0.45, 9, 20]} />{steel}</mesh>
        <mesh position={[0, 0, 9.4]} castShadow><sphereGeometry args={[1.15, 32, 20]} />{black}</mesh>
      </group>
    </group>
  );
};

/* =====================================================================================
   3D printer + name stand sliced from the real glyph outlines
   ===================================================================================== */
type Box = { x0: number; x1: number; z0: number; z1: number };
const FONT = new FontLoader().parse(helvB as any);
const BASE = { w: 10.8, d: 3.2, h: 0.4 }, LET = { size: 2.7, t: 0.6 }, DL = 0.1; // display layer = 1 mm (real 0.2 mm → 5 real layers each)
export const STAND = (() => {
  const shapes = FONT.generateShapes("RIMA", LET.size);
  const polys: THREE.Vector2[][] = [];
  shapes.forEach((sh) => { const ex = sh.extractPoints(10); polys.push(ex.shape, ...ex.holes); });
  let x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9;
  polys.flat().forEach((p) => { x0 = Math.min(x0, p.x); x1 = Math.max(x1, p.x); y0 = Math.min(y0, p.y); y1 = Math.max(y1, p.y); });
  const cx = (x0 + x1) / 2, lh = y1 - y0;
  const scan = (y: number) => {
    const xs: number[] = [];
    for (const poly of polys) for (let i = 0; i < poly.length; i++) {
      const a = poly[i], b = poly[(i + 1) % poly.length];
      if ((a.y <= y && b.y > y) || (b.y <= y && a.y > y)) xs.push(a.x + ((y - a.y) / (b.y - a.y)) * (b.x - a.x));
    }
    xs.sort((m, n) => m - n); const out: [number, number][] = [];
    for (let i = 0; i + 1 < xs.length; i += 2) out.push([xs[i] - cx, xs[i + 1] - cx]);
    return out;
  };
  const layers: Box[][] = [];
  const nBase = Math.round(BASE.h / DL), nLet = Math.round(lh / DL);
  for (let i = 0; i < nBase; i++) layers.push([{ x0: -BASE.w / 2, x1: BASE.w / 2, z0: -BASE.d / 2, z1: BASE.d / 2 }]);
  for (let i = 0; i < nLet; i++) layers.push(scan(y0 + (i + 0.5) * DL).map(([a, b]) => ({ x0: a, x1: b, z0: -LET.t / 2 - 0.2, z1: LET.t / 2 - 0.2 })));
  const vol = layers.reduce((n, L) => n + L.reduce((m, b) => m + (b.x1 - b.x0) * (b.z1 - b.z0) * DL, 0), 0); // cm³ solid
  return { layers, nBase, total: layers.length, height: layers.length * DL, vol, lh };
})();
const BOX = new THREE.BoxGeometry(1, 1, 1);
const PLA = (i: number, c: string) => { const col = new THREE.Color(c); col.offsetHSL(0, 0, (i % 2 ? -0.035 : 0.02)); return col; };
export const NameStand: React.FC<{ upto: number; color?: string; fault?: string; hot?: boolean; k?: number }> = ({ upto, color = C.pink, fault, hot = true, k = 1 }) => {
  const n = Math.floor(upto), part = upto - n;
  const mats = useMemo(() => STAND.layers.map((_, i) => { const c = fault === "fine" ? new THREE.Color(color) : fault === "coarse" ? (() => { const q = new THREE.Color(color); q.offsetHSL(0, 0, Math.floor(i / 2) % 2 ? -0.13 : 0.06); return q; })() : PLA(i, color);
    return new THREE.MeshStandardMaterial({ color: c, roughness: fault === "coarse" ? 0.8 : fault === "fine" ? 0.25 : 0.42, metalness: 0.02 }); }), [color, fault]);
  const hotM = useMemo(() => new THREE.MeshStandardMaterial({ color: "#FFB27A", emissive: "#FF7A2A", emissiveIntensity: 0.9 }), []);
  const out: React.ReactNode[] = [];
  const warp = fault === "warping" ? k : 0;
  for (let i = 0; i <= Math.min(n, STAND.total - 1); i++) {
    const L = STAND.layers[i]; const cur = i === n; if (cur && part <= 0) break;
    if (fault === "first-layer" && i > 3) break;
    if (fault === "clog" && i > STAND.total * (1 - 0.6 * k)) break;   // nozzle clogged: the print just stops
    const dx = fault === "shift" && i > STAND.total * 0.45 ? 1.6 * k : 0;            // layer shift: the top half slid sideways
    const ef = fault === "elephant" && i < 3 ? 0.55 * k * (1 - i / 3) : 0;            // elephant foot: first layers squashed outwards
    const thin = fault === "under" && i % 3 !== 0 ? 0.55 : 1;                         // under-extrusion: thin, gappy layers
    L.forEach((b, j) => {
      if (fault === "under" && rnd(i * 7 + j, 5) < 0.28 * k) return;
      let x0 = b.x0, x1 = b.x1;
      if (cur) { const span = L.reduce((m, q) => m + (q.x1 - q.x0), 0); let before = L.slice(0, j).reduce((m, q) => m + (q.x1 - q.x0), 0); const done = part * span - before; if (done <= 0) return; x1 = x0 + Math.min(x1 - x0, done); }
      const y = (i + 0.5) * DL;
      // warping: ends of the lower layers curl up
      const lift = (xx: number) => (warp && i < STAND.nBase + 4 ? Math.max(0, Math.abs(xx) - 2.6) ** 2 * 0.2 * warp * (1 - i / (STAND.nBase + 6)) : 0);
      if (warp && i < STAND.nBase + 4) {
        for (let s = 0; s < 12; s++) { const a = lerp(x0, x1, s / 12), c2 = lerp(x0, x1, (s + 1) / 12), m = (a + c2) / 2;
          out.push(<mesh key={`${i}-${j}-${s}`} geometry={BOX} material={cur && hot ? hotM : mats[i]} position={[m, y + lift(m), (b.z0 + b.z1) / 2]} scale={[c2 - a + 0.002, DL * 0.98, b.z1 - b.z0]} rotation={[0, 0, Math.sign(m) * Math.atan(lift(m) * 0.6)]} castShadow receiveShadow />); }
        return;
      }
      out.push(<mesh key={`${i}-${j}`} geometry={BOX} material={cur && hot ? hotM : mats[i]} position={[(x0 + x1) / 2 + dx, y, (b.z0 + b.z1) / 2]} scale={[x1 - x0 + ef * 2, DL * 0.98 * thin, (b.z1 - b.z0) * (fault === "under" ? 0.8 : 1) + ef * 2]} castShadow receiveShadow />);
    });
  }
  return <group position={fault === "first-layer" ? [0.9 * k, 0.05, 0.6 * k] : [0, 0, 0]} rotation={fault === "first-layer" ? [0, 0.35 * k, 0.04 * k] : [0, 0, 0]}>{out}</group>;
};
// thin PLA strings (stringing) between letters, spaghetti (failed first layer)
const Strings: React.FC<{ kind: "stringing" | "spaghetti"; color: string; k: number }> = ({ kind, color, k }) => {
  const geos = useMemo(() => {
    const g: THREE.TubeGeometry[] = [];
    if (kind === "stringing") {
      const xs = [-3.6, -1.5, 0.5, 2.6];
      for (let i = 0; i < 26; i++) { const a = xs[i % 3] + rnd(i) * 0.6, b = xs[i % 3 + 1] - rnd(i, 2) * 0.6, y = STAND.nBase * DL + 0.6 + rnd(i, 3) * (STAND.lh - 1);
        g.push(new THREE.TubeGeometry(new THREE.CatmullRomCurve3([new THREE.Vector3(a, y, 0.15), new THREE.Vector3((a + b) / 2, y - 0.25 - rnd(i, 4) * 0.5, 0.4 + rnd(i, 5) * 0.3), new THREE.Vector3(b, y + (rnd(i, 6) - 0.5) * 0.3, 0.15)]), 16, 0.03, 6)); }
    } else {
      for (let j = 0; j < 9; j++) { const pts: THREE.Vector3[] = []; let x = (rnd(j) - 0.5) * 4, y = 0.5 + rnd(j, 2) * 1.5, z = (rnd(j, 3) - 0.5) * 3;
        for (let i = 0; i < 26; i++) { x += (rnd(j * 40 + i, 7) - 0.5) * 1.3; y += (rnd(j * 40 + i, 8) - 0.45) * 0.5; z += (rnd(j * 40 + i, 9) - 0.5) * 1.2; pts.push(new THREE.Vector3(x, Math.max(0.1, y), z)); }
        g.push(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 120, 0.06, 6)); }
    }
    return g;
  }, [kind]);
  return <group>{geos.map((g, i) => <mesh key={i} geometry={g}><meshStandardMaterial color={color} roughness={0.5} transparent opacity={Math.min(1, k * 1.4)} /></mesh>)}</group>;
};
export const Printer: React.FC<{ upto: number; nozzleX: number; color?: string; fault?: string; k?: number; spin?: number }> = ({ upto, nozzleX, color = C.pink, fault, k = 1 }) => {
  const black = <meshStandardMaterial color="#1B1D24" metalness={0.35} roughness={0.5} />;
  const alu = <meshStandardMaterial color="#2C2F38" metalness={0.7} roughness={0.35} />;
  const zTop = Math.min(upto, STAND.total) * DL;
  const bedY = Math.sin(nozzleX * 1.7) * 0.6; // bed slinger moves in Y (here: z)
  const gantryY = 6.9 + 0.6 + zTop + 1.4;
  return (
    <group>
      <mesh position={[0, 2, 0]} castShadow receiveShadow><boxGeometry args={[34, 4, 34]} />{black}</mesh>
      <mesh position={[11, 2.3, 17.2]}><boxGeometry args={[7, 3, 0.4]} /><meshStandardMaterial color="#0E1014" emissive="#2F6FD0" emissiveIntensity={0.35} /></mesh>
      {/* bed */}
      <group position={[0, 4.9, bedY]}>
        <mesh position={[0, 1.4, 0]} castShadow receiveShadow><boxGeometry args={[23.5, 0.6, 23.5]} /><meshPhysicalMaterial color="#20232B" roughness={0.35} metalness={0.4} clearcoat={0.6} /></mesh>
        <group position={[0, 1.71, 0]}>
          <NameStand upto={upto} color={color} fault={fault} k={k} />
          {fault === "stringing" && <Strings kind="stringing" color={color} k={k} />}
          {fault === "first-layer" && <Strings kind="spaghetti" color={color} k={k} />}
        </group>
      </group>
      {/* uprights + top bar */}
      {[-17.5, 17.5].map((x) => <mesh key={x} position={[x, 22, -4]} castShadow><boxGeometry args={[2, 40, 4]} />{alu}</mesh>)}
      <mesh position={[0, 42.5, -4]} castShadow><boxGeometry args={[37, 2, 4]} />{alu}</mesh>
      {/* spool */}
      <group position={[0, 47.8, -4]} rotation={[0, 0, Math.PI / 2]}>
        <mesh castShadow><cylinderGeometry args={[4.6, 4.6, 6.4, 48]} /><meshStandardMaterial color={color} roughness={0.45} /></mesh>
        {[-3.3, 3.3].map((y) => <mesh key={y} position={[0, y, 0]}><cylinderGeometry args={[6, 6, 0.3, 48]} /><meshStandardMaterial color="#14151B" transparent opacity={0.85} /></mesh>)}
      </group>
      {/* X gantry + hotend carriage */}
      <group position={[0, gantryY, -4]}>
        <mesh castShadow><boxGeometry args={[35, 2, 2.4]} />{alu}</mesh>
        <group position={[nozzleX, -1.2, 4]}>
          <mesh castShadow><boxGeometry args={[5.6, 5.4, 3.6]} />{black}</mesh>
          <mesh position={[0, 0.4, 1.86]}><circleGeometry args={[1.3, 32]} /><meshStandardMaterial color="#3A3D47" /></mesh>
          <mesh position={[0, -3.3, 0]}><boxGeometry args={[2, 1.4, 2]} /><meshStandardMaterial color="#B9BEC8" metalness={0.8} roughness={0.3} /></mesh>
          <mesh position={[0, -4.3, 0]} rotation={[Math.PI, 0, 0]}><coneGeometry args={[0.55, 0.9, 24]} /><meshStandardMaterial color="#C99A3A" metalness={0.9} roughness={0.25} emissive="#FF5A1A" emissiveIntensity={0.25} /></mesh>
          <pointLight position={[0, -4.6, 0]} color="#FF8A3A" intensity={6} distance={5} />
        </group>
      </group>
    </group>
  );
};


/* =====================================================================================
   Flat (clamshell) heat press 38×38 + T-shirt with the design (DTF / sublimation)
   ===================================================================================== */
export type TeeKind = "blank" | "good" | "weak" | "crack" | "nomirror" | "faded";
const TEE_SHAPE = (() => {
  const sh = new THREE.Shape(); const pts: [number, number][] = [[-7, 17], [-3, 18.5], [0, 17], [3, 18.5], [7, 17], [17, 10], [13.5, 5.5], [10.5, 7.5], [10.5, -18], [-10.5, -18], [-10.5, 7.5], [-13.5, 5.5], [-17, 10]];
  pts.forEach(([x, y], i) => (i ? sh.lineTo(x, y) : sh.moveTo(x, y))); sh.closePath();
  const hole = new THREE.Path(); hole.absarc(0, 17.6, 2.6, 0, Math.PI, true); return sh;
})();
const TEE_GEO = new THREE.ExtrudeGeometry(TEE_SHAPE, { depth: 0.35, bevelEnabled: true, bevelThickness: 0.25, bevelSize: 0.3, bevelSegments: 3, curveSegments: 6 });
const TEEDES = new Map<string, THREE.CanvasTexture>();
const teeTexture = (kind: TeeKind) => {
  if (TEEDES.has(kind)) return TEEDES.get(kind)!;
  const w = 1024, h = 640, cv = document.createElement("canvas"); cv.width = w; cv.height = h; const ctx = cv.getContext("2d")!;
  const art = document.createElement("canvas"); art.width = w; art.height = h; const a = art.getContext("2d")!;
  a.textAlign = "center"; a.textBaseline = "middle";
  const g = a.createLinearGradient(0, 0, w, 0); g.addColorStop(0, "#E8457A"); g.addColorStop(1, "#F26A1B");
  a.fillStyle = g; a.beginPath(); a.arc(w / 2, h * 0.42, h * 0.3, 0, 7); a.fill();
  a.fillStyle = "#fff"; a.font = `800 ${h * 0.26}px Anek`; a.fillText("রিমা", w / 2, h * 0.43);
  a.fillStyle = "#14151B"; a.font = `700 ${h * 0.1}px JBMono`; a.fillText("BIRTHDAY SQUAD", w / 2, h * 0.86);
  ctx.save();
  if (kind === "nomirror") { ctx.translate(w, 0); ctx.scale(-1, 1); }
  if (kind === "weak") { ctx.globalAlpha = 0.8; }
  if (kind === "faded") { ctx.filter = "saturate(0.3) brightness(1.35) contrast(0.6)"; ctx.globalAlpha = 0.55; }
  if (kind !== "blank") ctx.drawImage(art, 0, 0);
  ctx.restore();
  if (kind === "weak") { ctx.globalCompositeOperation = "destination-out"; ctx.fillStyle = "rgba(0,0,0,.85)"; for (let i = 0; i < 26; i++) { ctx.beginPath(); const ang = rnd(i) * 6.28; ctx.ellipse(w / 2 + Math.cos(ang) * h * 0.31, h * 0.42 + Math.sin(ang) * h * 0.31, 26, 12, ang, 0, 7); ctx.fill(); } ctx.globalCompositeOperation = "source-over"; }
  if (kind === "crack") { ctx.strokeStyle = "rgba(255,255,255,.95)"; ctx.lineWidth = 3; for (let i = 0; i < 40; i++) { ctx.beginPath(); let x = w * (0.3 + rnd(i) * 0.4), y = h * (0.15 + rnd(i, 2) * 0.6); ctx.moveTo(x, y); for (let k = 0; k < 5; k++) { x += (rnd(i * 9 + k, 3) - 0.5) * 60; y += (rnd(i * 9 + k, 4) - 0.3) * 40; ctx.lineTo(x, y); } ctx.stroke(); } }
  const tex = new THREE.CanvasTexture(cv); tex.colorSpace = THREE.SRGBColorSpace; TEEDES.set(kind, tex); return tex;
};
export const Tee: React.FC<{ kind?: TeeKind; color?: string; reveal?: number; film?: number; pos?: V3 }> = ({ kind = "good", color = "#F7F7F9", reveal = 1, film = 0, pos = [0, 0, 0] }) => {
  const ok = useFonts(); const tex = useMemo(() => (ok && kind !== "blank" ? teeTexture(kind) : null), [ok, kind]);
  return (
    <group position={pos} rotation={[-Math.PI / 2, 0, 0]}>
      <mesh geometry={TEE_GEO} castShadow receiveShadow><meshStandardMaterial color={color} roughness={0.95} /></mesh>
      {tex && reveal > 0 && <mesh position={[0, 3, 0.62]}><planeGeometry args={[19, 11.9]} /><meshBasicMaterial map={tex} toneMapped={false} transparent opacity={reveal * 0.96} depthWrite={false} /></mesh>}
      {film > 0 && <group position={[0, 3 - 5 + 0, 0.66]} rotation={[-film * 1.2, 0, 0]}><mesh position={[0, 5, 0]}><planeGeometry args={[17.5, 11]} /><meshPhysicalMaterial color="#ffffff" transparent opacity={0.35} roughness={0.15} clearcoat={1} side={THREE.DoubleSide} /></mesh></group>}
    </group>
  );
};
const FLCD = (() => { if (typeof document === "undefined") return null as any; const cv = document.createElement("canvas"); cv.width = 512; cv.height = 256; return { cv, tex: new THREE.CanvasTexture(cv) }; })();
export const FlatPress: React.FC<{ open: number; heat: number; temp: number; secs: number; on?: boolean; shirt?: React.ReactNode }> = ({ open, heat, temp, secs, on = true, shirt }) => {
  useFonts();
  if (FLCD) { const x = FLCD.cv.getContext("2d")!; x.fillStyle = "#0E1014"; x.fillRect(0, 0, 512, 256); x.textAlign = "right"; x.textBaseline = "middle";
    x.fillStyle = on ? "#FF5A36" : "#5B2A20"; x.font = "700 104px JBMono"; x.fillText(String(Math.round(temp)), 360, 74); x.font = "700 52px JBMono"; x.fillText("°C", 470, 84);
    x.fillStyle = on ? "#38E28A" : "#1F4A33"; x.font = "700 92px JBMono"; x.fillText(String(Math.max(0, Math.round(secs))), 360, 186); x.font = "700 52px JBMono"; x.fillText("s", 450, 196);
    FLCD.tex.colorSpace = THREE.SRGBColorSpace; FLCD.tex.needsUpdate = true; }
  const black = <meshStandardMaterial color="#1B1D24" metalness={0.3} roughness={0.55} />;
  const steel = <meshStandardMaterial color="#C9CDD4" metalness={0.85} roughness={0.3} />;
  const ang = -open * 1.05; // upper platen swings up around the back hinge
  return (
    <group>
      <mesh position={[0, 1, 0]} castShadow receiveShadow><boxGeometry args={[46, 2, 52]} />{black}</mesh>
      <mesh position={[0, 2.6, 2]} castShadow receiveShadow><boxGeometry args={[40, 1.2, 40]} /><meshStandardMaterial color="#5A5D66" roughness={0.95} /></mesh>
      {shirt && <group position={[0, 3.3, 3]} scale={0.95}>{shirt}</group>}
      <mesh position={[0, 8, -22]} castShadow><boxGeometry args={[8, 12, 5]} />{steel}</mesh>
      <group position={[0, 9.5, -21]} rotation={[ang, 0, 0]}>
        <group position={[0, -5.4, 23]}>
          <mesh castShadow><boxGeometry args={[40, 2.4, 40]} />{steel}</mesh>
          <mesh position={[0, -1.25, 0]}><boxGeometry args={[39.4, 0.1, 39.4]} /><meshStandardMaterial color="#3A3C44" emissive="#FF4A12" emissiveIntensity={heat * 1.4} /></mesh>
          <mesh position={[0, 1.6, 21.5]} rotation={[0, 0, Math.PI / 2]} castShadow><cylinderGeometry args={[0.9, 0.9, 30, 20]} />{black}</mesh>
          {FLCD && <group position={[14, 2.4, 10]} rotation={[-Math.PI / 2 + 0.5, 0, 0]}><mesh position={[0, 0, -0.6]}><boxGeometry args={[9, 5, 1]} />{black}</mesh><mesh><planeGeometry args={[7.6, 3.8]} /><meshBasicMaterial map={FLCD.tex} toneMapped={false} /></mesh></group>}
        </group>
      </group>
      {heat > 0.05 && <pointLight position={[0, 4, 2]} color="#FF6A2A" intensity={heat * 60} distance={30} />}
    </group>
  );
};
/* =====================================================================================
   scenes
   ===================================================================================== */
const sceneK = (p: P, f: number) => interpolate(f, [0, p.len], [0, 1], clamp);
const Label3D: React.FC<{ x: number; y: number; n: number | string; name: string; desc?: string; a: number; side?: "l" | "r" }> = ({ x, y, n, name, desc, a, side = "r" }) => {
  const f = useCurrentFrame(); const o = interpolate(f, [a, a + 12], [0, 1], { ...clamp, easing: ease });
  const lx = side === "r" ? x + 70 : x - 70 - 380;
  return (
    <div style={{ position: "absolute", left: 0, top: 0, opacity: o }}>
      <svg width={W} height={CH} style={{ position: "absolute", left: 0, top: 0 }}><line x1={x} y1={y} x2={side === "r" ? x + 70 : x - 70} y2={y - 40} stroke={C.ink} strokeWidth={3} strokeDasharray={`${o * 120} 200`} /><circle cx={x} cy={y} r={8 + 4 * Math.sin(f / 6)} fill="none" stroke={C.acc} strokeWidth={3} /><circle cx={x} cy={y} r={5} fill={C.acc} /></svg>
      <div style={{ position: "absolute", left: lx, top: y - 40 - 34, width: 380, display: "flex", gap: 12, alignItems: "flex-start" }}>
        <Num n={n} s={44} />
        <div style={{ background: "rgba(255,255,255,.94)", borderRadius: 14, padding: "6px 14px", boxShadow: "0 8px 22px rgba(0,0,0,.10)" }}>
          <div style={{ fontFamily: BN, fontSize: 30, fontWeight: 700, color: C.ink, lineHeight: 1.25 }}>{name}</div>
          {desc && <div style={{ fontFamily: BN, fontSize: 23, color: C.dim, lineHeight: 1.35 }}>{desc}</div>}
        </div>
      </div>
    </div>
  );
};

const Model: React.FC<{ model: string; f: number; s: Scene }> = ({ model, f, s }) => {
  if (model === "press") return <group position={[-2.5, 0, 0]}><MugPress open={s.open ?? 0.15} heat={s.heat ?? 0} temp={s.temp ?? 190} secs={s.time ?? 180} on mug={<Mug kind="blank" />} /></group>;
  if (model === "printer") { const up = s.upto ?? STAND.total * 0.65; return <Printer upto={up} nozzleX={Math.sin(f / 9) * 4} />; }
  if (model === "mugs" && s.one) return <Mug kind="good" pos={[0, 0, 0]} rotY={-0.5 + Math.sin(f / 50) * 0.5} />;
  if (model === "tees" && s.one) return <group rotation={[0, Math.sin(f / 70) * 0.25, 0]}><Tee kind="good" pos={[0, 0.4, 0]} /></group>;
  if (model === "mugs") return <group>{[-11, 0, 11].map((x, i) => <Mug key={i} kind={(["pale", "good", "burnt"] as MugKind[])[i]} pos={[x, 0, 0]} rotY={-0.4 + Math.sin(f / 50 + i) * 0.25} />)}</group>;
  if (model === "flatpress") return <FlatPress open={s.open ?? 0.85} heat={s.heat ?? 0} temp={s.temp ?? 155} secs={s.time ?? 12} shirt={<Tee kind="blank" />} />;
  if (model === "tees") return <group>{[-22, 0, 22].map((x, i) => <Tee key={i} kind={(["weak", "good", "crack"] as TeeKind[])[i]} pos={[x, 0.4, 0]} />)}</group>;
  if (model === "studio") return (
    <group>
      <group position={[-16, 0, 0]} scale={0.95}><MugPress open={0.9} heat={0} temp={190} secs={180} on={false} /></group>
      <group position={[14, 0, -2]} scale={0.62}><Printer upto={STAND.total} nozzleX={4} /></group>
      <Mug kind="good" pos={[-1.5, 0, 12]} rotY={0.2 + f / 160} />
      <group position={[10, 0, 13]} rotation={[0, -0.3, 0]} scale={1.2}><NameStand upto={STAND.total} hot={false} /></group>
    </group>
  );
  return null;
};
const CAMS: Record<string, Cam> = {
  press: { t: [-1, 8, 0], az: [28, 8], el: [16, 10], d: [58, 46], fov: 30 },
  printer: { t: [0, 18, 0], az: [30, 12], el: [14, 10], d: [118, 96], fov: 30 },
  mugs: { t: [0, 4.6, 0], az: [0, 0], el: [10, 8], d: [62, 54], fov: 30 },
  studio: { t: [-17, 9, 4], az: [-14, 10], el: [18, 13], d: [96, 82], fov: 30 },
  flatpress: { t: [-10, 14, 0], az: [30, 14], el: [26, 20], d: [160, 140], fov: 30 },
  tees: { t: [0, 0, 0], az: [0, 0], el: [62, 56], d: [118, 106], fov: 30 },
};
// fixed label anchors per model (specs give only names/descs, in this order)
export const PRESETS: Record<string, { p: V3; side?: "l" | "r" }[]> = {
  press: [{ p: [0.2, 9, 3.2] }, { p: [-2.5, 13.4, 5] }, { p: [-2.5, 15.6, -6.2] }, { p: [-9.5, 2.9, 6.7] }, { p: [0, 4.5, 0] }],
  printer: [{ p: [4, 44, -4], side: "r" }, { p: [3, 9.5, 0], side: "r" }, { p: [-12, 10.9, -4], side: "l" }, { p: [-9, 6.6, 9], side: "l" }, { p: [11, 2.3, 17.2], side: "r" }],
  flatpress: [{ p: [0, 14, 2.5], side: "r" }, { p: [-15, 3.2, 16], side: "l" }, { p: [-10, 26.4, 20.3], side: "l" }, { p: [14, 21.8, 9.7], side: "r" }],
};
const PRESET_CAM: Record<string, Cam> = {
  press: { t: [-1, 8, 0], az: [34, 20], el: [18, 14], d: [56, 50], fov: 30 },
  printer: { t: [0, 24, 0], az: [30, 20], el: [8, 8], d: [128, 120], fov: 30 },
  flatpress: { t: [0, 13, 2], az: [34, 24], el: [22, 18], d: [140, 128], fov: 30 },
};

const Hero: React.FC<P> = (p) => {
  const { s, spec } = p; const f = useCurrentFrame(); const k = sceneK(p, f); const HB = CAMS[s.model || "studio"]; const HX = ({ printer: { t: [-17, 22, 0], m: 1.3 }, mugs: { t: [-21, 4.6, 0], m: 1.2 }, tees: { t: [-42, 0, 0], m: 1.2 } } as any)[s.model || ""];
  const cam = s.cam || (HX ? { ...HB, t: HX.t, d: HB.d.map((x: number) => x * HX.m) } : HB);
  return (
    <AbsoluteFill>
      <Backdrop />
      <Stage cam={cam} k={k}><Model model={s.model || "studio"} f={f} s={s} /></Stage>
      <AbsoluteFill style={{ height: CH, background: "linear-gradient(90deg, rgba(243,243,246,.97) 0%, rgba(243,243,246,.85) 34%, rgba(243,243,246,0) 56%)" }} />
      <div style={{ position: "absolute", left: 120, top: 210, width: 820 }}>
        <Fade at={4}><Kicker t={s.kicker || `${spec.course} · পাঠ ${bn(spec.lessonNo)}`} /></Fade>
        <Fade at={10}><div style={{ fontFamily: BN, fontSize: 76, fontWeight: 800, color: C.ink, lineHeight: 1.15 }}><Rich t={s.head || spec.title} /></div></Fade>
        {s.sub && <Fade at={22}><div style={{ fontFamily: BN, fontSize: 34, color: C.dim, marginTop: 22, lineHeight: 1.45 }}><Rich t={s.sub} /></div></Fade>}
        {s.chips && <Fade at={34} style={{ display: "flex", gap: 12, marginTop: 28, flexWrap: "wrap" }}>{s.chips.map((c: string, i: number) => <span key={i} style={{ fontFamily: BN, fontSize: 26, fontWeight: 600, padding: "8px 18px", borderRadius: 40, background: "#fff", border: `1.5px solid ${C.line}`, color: C.ink }}><Rich t={c} /></span>)}</Fade>}
      </div>
    </AbsoluteFill>
  );
};

const Parts: React.FC<P> = (p) => {
  const { s } = p; const f = useCurrentFrame(); const k = sceneK(p, f); const cam: Cam = s.cam || PRESET_CAM[s.model] || CAMS[s.model];
  const kk = Math.min(1, k * 1.0); const pre = PRESETS[s.model] || [];
  return (
    <AbsoluteFill>
      <Backdrop />
      <Stage cam={cam} k={kk}><Model model={s.model} f={f} s={{ open: s.model === "press" ? 0.55 : s.model === "flatpress" ? 0.45 : undefined, upto: s.model === "printer" ? 22 : undefined, ...s }} /></Stage>
      <div style={{ position: "absolute", left: 90, top: 60, width: 900 }}><Head t={s.head} kicker={s.kicker || "মেশিন চিনে নিই"} size={50} /></div>
      {(s.parts || []).slice(0, Math.max(pre.length, (s.parts || []).filter((x: any) => x.p).length)).map((pt0: any, i: number) => { const pt = { ...pre[i], ...pt0 }; if (!pt.p) return null; const q = project(cam, kk, pt.p); return <Label3D key={i} x={q.x} y={q.y} n={i + 1} name={pt.name} desc={pt.desc} a={at(p, pt.at ?? i + 1)} side={pt.side || (q.x > W * 0.62 ? "l" : "r")} />; })}
    </AbsoluteFill>
  );
};

const Buy: React.FC<P> = (p) => {
  const { s } = p; const f = useCurrentFrame(); const k = sceneK(p, f);
  return (
    <AbsoluteFill>
      <Backdrop />
      <Stage cam={(() => { const b = s.cam || CAMS[s.model]; const m = s.cam ? 1 : s.model === "printer" ? 1.9 : 1.45; return { ...b, t: s.model === "printer" && !s.cam ? [0, 22, 0] : b.t, d: (b.d || [40]).map((x: number) => x * m) }; })()} k={k} w={760}><Model model={s.model} f={f} s={s} /></Stage>
      <div style={{ position: "absolute", left: 800, right: 90, top: 70 }}>
        <Head t={s.head || "কোথায় কিনবেন, কত দাম"} kicker={s.kicker || "বাংলাদেশে কেনা"} size={50} />
        {(s.items || []).map((it: any, i: number) => (
          <Fade key={i} at={at(p, it.at ?? i)} x={30} y={0}>
            <Card style={{ display: "flex", alignItems: "center", gap: 20, padding: "16px 24px", marginBottom: 14 }}>
              <div style={{ flex: 1 }}><div style={{ fontFamily: BN, fontSize: 32, fontWeight: 700, color: C.ink }}>{it.name}</div>{it.note && <div style={{ fontFamily: BN, fontSize: 23, color: C.dim }}>{it.note}</div>}</div>
              <div style={{ fontFamily: BN, fontSize: 38, fontWeight: 800, color: C.ink, whiteSpace: "nowrap" }}>{it.price}</div>
            </Card>
          </Fade>
        ))}
        {s.note && <Fade at={at(p, p.s.seq.length - 1)}><div style={{ fontFamily: BN, fontSize: 24, color: C.dim, marginTop: 10, lineHeight: 1.45 }}><span style={{ color: C.acc, fontWeight: 700 }}>দাম বদলাতে পারে · </span>{s.note}</div></Fade>}
      </div>
    </AbsoluteFill>
  );
};

/* mirror: the printed sheet (mirrored) flips onto the mug and reads right */
const Mirror: React.FC<P> = (p) => {
  const { s } = p; const f = useCurrentFrame(); const ok = useFonts();
  const flip = interpolate(f, [at(p, 1), at(p, 1) + 50], [0, 180], { ...clamp, easing: io });
  const sheet = (mir: boolean) => (
    <div style={{ width: 620, height: 300, background: "#fff", borderRadius: 10, boxShadow: "0 20px 50px rgba(0,0,0,.15)", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", transform: mir ? "scaleX(-1)" : "none", border: `1px solid ${C.line}` }}>
      <div style={{ fontFamily: BN, fontSize: 44, fontWeight: 600, color: C.ink }}>শুভ জন্মদিন</div>
      <div style={{ fontFamily: BN, fontSize: 110, fontWeight: 800, color: C.pink, lineHeight: 1 }}>রিমা</div>
    </div>
  );
  return (
    <AbsoluteFill style={{ background: C.bg, height: CH }}>
      <div style={{ position: "absolute", left: 110, top: 70, width: 1700 }}><Head t={s.head} kicker={s.kicker || "মিরর — সবচেয়ে কমন ভুল"} size={52} /></div>
      {ok && <div style={{ position: "absolute", left: 160, top: 300, perspective: 1600 }}>
        <div style={{ transformStyle: "preserve-3d", transform: `rotateY(${flip}deg)`, position: "relative", width: 620, height: 300 }}>
          <div style={{ position: "absolute", backfaceVisibility: "hidden" }}>{sheet(true)}<div style={{ fontFamily: BN, fontSize: 26, color: C.dim, marginTop: 14 }}>প্রিন্টারে বের হওয়া কাগজ (উল্টো লেখা)</div></div>
          <div style={{ position: "absolute", backfaceVisibility: "hidden", transform: "rotateY(180deg)" }}>{sheet(true)}</div>
        </div>
      </div>}
      <Fade at={at(p, 2)} style={{ position: "absolute", left: 980, top: 290 }}>
        <div style={{ display: "flex", gap: 30 }}>
          {[["সঠিক: মিরর করে প্রিন্ট", true], ["ভুল: মিরর ছাড়া", false]].map(([t, good], i) => (
            <Card key={i} style={{ width: 380, padding: 20, textAlign: "center", borderColor: good ? C.good : C.bad }}>
              <div style={{ transform: good ? "none" : "scaleX(-1)", fontFamily: BN, fontSize: 82, fontWeight: 800, color: C.pink }}>রিমা</div>
              <div style={{ fontFamily: BN, fontSize: 28, fontWeight: 700, color: good ? C.good : C.bad, marginTop: 6 }}>{good ? "✓" : "✗"} {t as string}</div>
            </Card>
          ))}
        </div>
        {s.note && <div style={{ fontFamily: BN, fontSize: 30, color: C.ink, marginTop: 30, width: 800, lineHeight: 1.45 }}><Rich t={s.note} /></div>}
      </Fade>
    </AbsoluteFill>
  );
};

/* why: ink dots → heat turns them to gas → they enter the mug's polymer coating → cool = locked in */
const Why: React.FC<P> = (p) => {
  const { s } = p; const f = useCurrentFrame();
  const hot = interpolate(f, [at(p, 1), at(p, 1) + 40], [0, 1], clamp), go = interpolate(f, [at(p, 2), at(p, 2) + 90], [0, 1], clamp), cool = interpolate(f, [at(p, 3), at(p, 3) + 30], [0, 1], clamp);
  const cols = ["#E8457A", "#2F9BD8", "#F2A21B"];
  return (
    <AbsoluteFill style={{ background: C.bg, height: CH }}>
      <div style={{ position: "absolute", left: 110, top: 60, width: 1700 }}><Head t={s.head} kicker={s.kicker || "ভেতরে কী হয়"} size={50} /></div>
      <svg width={1700} height={620} style={{ position: "absolute", left: 110, top: 250 }}>
        <rect x={0} y={40} width={1700} height={70} rx={8} fill="#fff" stroke="#ccc" />
        <text x={20} y={30} fontFamily={BN} fontSize={28} fill={C.dim}>সাবলিমেশন কাগজ (কালি)</text>
        <rect x={0} y={360} width={1700} height={70} rx={4} fill={`rgb(${255 - hot * 20},${245 - hot * 60},${235 - hot * 90})`} stroke="#bbb" />
        <text x={20} y={470} fontFamily={BN} fontSize={28} fill={C.dim}>মগের পলিমার কোটিং</text>
        <rect x={0} y={430} width={1700} height={120} fill="#E9E9EE" /><text x={20} y={530} fontFamily={BN} fontSize={26} fill={C.dim}>সিরামিক</text>
        {Array.from({ length: 70 }, (_, i) => {
          const x = 20 + (i * 24.3) % 1660, y0 = 92, y1 = 375 + rnd(i) * 45; const k = Math.max(0, Math.min(1, go * 1.4 - rnd(i, 2) * 0.4));
          const y = lerp(y0, y1, k) + (k > 0 && k < 1 ? Math.sin(f / 4 + i) * 12 : 0); const r = k > 0 && k < 1 ? 8 + hot * 4 : 7;
          return <circle key={i} cx={x + (k > 0 && k < 1 ? Math.sin(f / 7 + i) * 10 : 0)} cy={y} r={r} fill={cols[i % 3]} opacity={k > 0 && k < 1 ? 0.55 : 0.95} />;
        })}
        {hot > 0 && Array.from({ length: 9 }, (_, i) => <path key={i} d={`M${100 + i * 190} 190 q20 -30 0 -60 q-20 -30 0 -60`} transform={`translate(0 ${120 - hot * 40})`} stroke="#FF6A2A" strokeWidth={4} fill="none" opacity={hot * (1 - cool) * 0.7} />)}
        {cool > 0 && <text x={1160} y={330} fontFamily={BN} fontSize={36} fontWeight={700} fill={C.blue} opacity={cool}>ঠান্ডা হলে রং আটকে যায় ✓</text>}
      </svg>
      {s.analogy && <Fade at={at(p, s.seq.length - 1)} style={{ position: "absolute", left: 110, right: 110, bottom: 30 }}><Card style={{ padding: "14px 24px" }}><div style={{ fontFamily: BN, fontSize: 30, color: C.ink }}><Rich t={s.analogy} /></div></Card></Fade>}
    </AbsoluteFill>
  );
};

/* press: open → close → heat & count down → open → the real result */
const Press: React.FC<P> = (p) => {
  const { s } = p; const f = useCurrentFrame(); const L = p.len;
  const tClose = L * 0.16, tHeat = L * 0.24, tOpen = L * 0.8;
  const open = f < tClose ? 1 : f < tClose + 18 ? 1 - interpolate(f, [tClose, tClose + 18], [0, 1], { ...clamp, easing: io }) : f < tOpen ? 0 : interpolate(f, [tOpen, tOpen + 22], [0, 1], { ...clamp, easing: io });
  const prog = interpolate(f, [tHeat, tOpen], [0, 1], clamp);
  const secsLeft = f < tHeat ? s.time : f < tOpen ? s.time * (1 - prog) : 0;
  const heat = f < tClose + 10 ? 0.25 : f < tOpen ? 0.55 + 0.45 * Math.min(1, (s.temp - 150) / 60) : Math.max(0, 0.6 - (f - tOpen) / 40);
  const reveal = interpolate(f, [tOpen + 14, tOpen + 40], [0, 1], clamp);
  const out = interpolate(f, [tOpen + 20, tOpen + 56], [0, 1], { ...clamp, easing: io });
  const cam: Cam = s.cam || { t: [0, 7.5, 0], az: [32, 18], el: [18, 12], d: [56, 50], fov: 30 };
  const k = f / L;
  const tone = s.result === "good" ? C.good : s.result === "pale" ? C.warn : C.bad;
  return (
    <AbsoluteFill>
      <Backdrop />
      <Stage cam={cam} k={k}><group position={[-2.5, 0, 0]}><MugPress open={open} heat={heat} temp={s.temp} secs={secsLeft} out={out} mug={<Mug kind={s.result} reveal={reveal} rotY={0} />} /></group></Stage>
      <div style={{ position: "absolute", left: 90, top: 60, width: 760 }}><Head t={s.head} kicker={s.kicker || "মগ প্রেস চালাই"} size={48} /></div>
      {/* HUD: settings + countdown ring */}
      <div style={{ position: "absolute", right: 90, top: 120, width: 420 }}>
        <Card style={{ padding: 26 }}>
          {[["তাপমাত্রা", `${bn(s.temp)}°C`], ["সময়", `${bn(s.time)} সেকেন্ড`], ["প্রেশার", s.pressure || "মিডিয়াম"]].map(([a, b], i) => (
            <div key={i} style={{ display: "flex", justifyContent: "space-between", fontFamily: BN, fontSize: 32, padding: "8px 0", borderBottom: i < 2 ? `1px solid ${C.line}` : "none" }}><span style={{ color: C.dim }}>{a}</span><b style={{ color: C.ink }}>{b}</b></div>
          ))}
          <svg width={368} height={210} style={{ marginTop: 14 }}>
            <circle cx={184} cy={105} r={86} fill="none" stroke="#ECECF0" strokeWidth={16} />
            <circle cx={184} cy={105} r={86} fill="none" stroke={C.acc} strokeWidth={16} strokeDasharray={`${prog * 540} 600`} transform="rotate(-90 184 105)" strokeLinecap="round" />
            <text x={184} y={118} textAnchor="middle" fontFamily={BN} fontWeight={800} fontSize={54} fill={C.ink}>{bn(Math.ceil(secsLeft))}</text>
            <text x={184} y={156} textAnchor="middle" fontFamily={BN} fontSize={24} fill={C.dim}>সেকেন্ড বাকি</text>
          </svg>
        </Card>
        {s.verdict && <Fade at={tOpen + 40}><div style={{ marginTop: 18, fontFamily: BN, fontSize: 36, fontWeight: 800, color: "#fff", background: tone, borderRadius: 16, padding: "12px 22px", textAlign: "center" }}><Rich t={s.verdict} /></div></Fade>}
      </div>
    </AbsoluteFill>
  );
};

/* compare: three mugs side by side (wrong / right / wrong) */
const Compare: React.FC<P> = (p) => {
  const { s } = p; const f = useCurrentFrame(); const k = sceneK(p, f);
  const st = !!s.stands; const mugs: any[] = s.stands || s.mugs || [];
  const xs = st ? (mugs.length === 2 ? [-13, 13] : [-25, 0, 25]) : mugs.length === 2 ? [-6.5, 6.5] : [-11.5, 0, 11.5];
  const cam: Cam = s.cam || (st ? { t: [0, 5, 0], az: [0, 0], el: [16, 13], d: [mugs.length === 2 ? 50 : 70, mugs.length === 2 ? 47 : 66], fov: 30 }
    : { t: [0, 4.7, 0], az: [0, 0], el: [9, 7], d: [mugs.length === 2 ? 46 : 60, mugs.length === 2 ? 42 : 55], fov: 30 });
  return (
    <AbsoluteFill>
      <Backdrop />
      <Stage cam={cam} k={k}>
        {mugs.map((m, i) => { const a = at(p, m.at ?? i); const o = interpolate(f, [a - 6, a + 10], [0, 1], clamp);
          return st ? <group key={i} position={[xs[i], (1 - o) * -3, 0]} rotation={[0, -0.35 + Math.sin(f / 70 + i) * 0.2, 0]} scale={0.3 + 0.7 * o}>
              <mesh position={[0, -0.31, 0]} receiveShadow><boxGeometry args={[22, 0.6, 12]} /><meshPhysicalMaterial color="#20232B" roughness={0.35} metalness={0.4} clearcoat={0.6} /></mesh>
              <NameStand upto={m.kind === "first-layer" ? 4 : STAND.total} hot={false} fault={m.kind === "good" ? undefined : m.kind} k={1} /></group>
            : <group key={i} position={[0, (1 - o) * -3, 0]} scale={0.3 + 0.7 * o}><Mug kind={m.kind} pos={[xs[i], 0, 0]} rotY={-0.25 + Math.sin(f / 60 + i) * 0.22} tint={m.kind === "burnt" ? 0.35 : 0} /></group>; })}
      </Stage>
      <div style={{ position: "absolute", left: 90, top: 50, right: 90 }}><Head t={s.head} kicker={s.kicker || "পাশাপাশি তুলনা"} size={48} /></div>
      {mugs.map((m, i) => { const q = project(cam, k, st ? [xs[i], -1, 7] : [xs[i], -0.4, 4]); const tone = m.tone === "g" ? C.good : m.tone === "w" ? C.warn : C.bad;
        return (
          <Fade key={i} at={at(p, m.at ?? i) + 6} style={{ position: "absolute", left: q.x - 220, top: Math.min(q.y + 20, CH - 210), width: 440, textAlign: "center" }}>
            <div style={{ display: "inline-block", fontFamily: BN, fontSize: 34, fontWeight: 800, color: "#fff", background: tone, borderRadius: 14, padding: "4px 20px" }}>{m.label}</div>
            <div style={{ fontFamily: BN, fontSize: 27, color: C.ink, marginTop: 8 }}><Rich t={m.set} /></div>
            {m.why && <div style={{ fontFamily: BN, fontSize: 23, color: C.dim, marginTop: 2, lineHeight: 1.35 }}>{m.why}</div>}
          </Fade>
        ); })}
    </AbsoluteFill>
  );
};

/* print: the printer builds the stand layer by layer; slicer panel on the right */
const Print: React.FC<P> = (p) => {
  const { s } = p; const f = useCurrentFrame(); const k = sceneK(p, f);
  const prog = interpolate(f, [8, p.len - 10], [s.from ?? 0, s.to ?? 1], { ...clamp, easing: (x) => x });
  const upto = prog * STAND.total; const n = Math.min(STAND.total - 1, Math.floor(upto));
  const L = STAND.layers[n] || []; const lx0 = L.length ? L[0].x0 : 0, lx1 = L.length ? L[L.length - 1].x1 : 0;
  const nozzleX = lerp(lx0, lx1, upto - Math.floor(upto));
  const cam: Cam = s.cam || { t: [0, 10, 0], az: [26, 6], el: [16, 9], d: [80, 40], fov: 30 };
  const real = Math.round((n + 1) * (DL * 10) / (s.layer || 0.2)); const realTotal = Math.round(STAND.height * 10 / (s.layer || 0.2));
  const sx = 34; // slicer drawing scale (px per cm)
  return (
    <AbsoluteFill>
      <Backdrop />
      <Stage cam={cam} k={k} w={s.panel === false ? W : 1340}><Printer upto={upto} nozzleX={nozzleX} fault={s.fault} k={1} /></Stage>
      <AbsoluteFill style={{ height: 260, background: "linear-gradient(180deg, rgba(243,243,246,.96) 0%, rgba(243,243,246,.88) 55%, rgba(243,243,246,0) 100%)" }} />
      <div style={{ position: "absolute", left: 80, top: 50, width: 1200 }}><Head t={s.head} kicker={s.kicker || "লেয়ার বাই লেয়ার"} size={46} /></div>
      {s.panel !== false && (
        <div style={{ position: "absolute", right: 60, top: 60, width: 500 }}>
          <Card style={{ padding: 22 }}>
            <div style={{ fontFamily: BN, fontSize: 26, color: C.dim }}>স্লাইসার: এই লেয়ারটা ওপর থেকে</div>
            <svg width={456} height={200} style={{ background: "#14151B", borderRadius: 12, marginTop: 10 }}>
              {Array.from({ length: 12 }, (_, i) => <line key={i} x1={i * 40} y1={0} x2={i * 40} y2={200} stroke="#252833" />)}
              <rect x={228 - BASE.w / 2 * sx * 1.1 / 1.1 * 0.83} y={100 - BASE.d / 2 * sx * 0.83} width={BASE.w * sx * 0.83} height={BASE.d * sx * 0.83} fill="none" stroke="#3A3E4C" strokeDasharray="6 6" />
              {L.map((b, i) => <rect key={i} x={228 + b.x0 * sx * 0.83} y={100 + b.z0 * sx * 0.83} width={(b.x1 - b.x0) * sx * 0.83} height={(b.z1 - b.z0) * sx * 0.83} fill={C.pink} opacity={0.9} />)}
              <circle cx={228 + nozzleX * sx * 0.83} cy={100} r={7} fill="#FFB27A" />
            </svg>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline", marginTop: 14 }}>
              <span style={{ fontFamily: BN, fontSize: 28, color: C.dim }}>লেয়ার</span>
              <span style={{ fontFamily: BN, fontSize: 46, fontWeight: 800, color: C.ink }}>{bn(Math.min(real, realTotal))} <span style={{ fontSize: 28, color: C.dim }}>/ {bn(realTotal)}</span></span>
            </div>
            <div style={{ height: 10, borderRadius: 6, background: "#ECECF0", marginTop: 6 }}><div style={{ width: `${(Math.min(1, prog) * 100).toFixed(1)}%`, height: 10, borderRadius: 6, background: C.acc }} /></div>
            {[["নজল", `${bn(s.nozzle ?? 210)}°C`], ["বেড", `${bn(s.bed ?? 60)}°C`], ["লেয়ার", `${bn(s.layer ?? 0.2)} মিমি`], ["গতি", `${bn(s.speed ?? 60)} মিমি/সে`]].map(([a, b], i) => (
              <div key={i} style={{ display: "flex", justifyContent: "space-between", fontFamily: BN, fontSize: 28, padding: "7px 0", borderTop: `1px solid ${C.line}`, marginTop: i ? 0 : 14 }}><span style={{ color: C.dim }}>{a}</span><b>{b}</b></div>
            ))}
          </Card>
        </div>
      )}
    </AbsoluteFill>
  );
};

/* fault: close-up of the stand with one fault per segment + cause / fix card */
const Fault: React.FC<P> = (p) => {
  const { s } = p; const f = useCurrentFrame(); const items: any[] = s.items || [];
  const k = segNow(p, f); const i = Math.max(0, Math.min(items.length - 1, k - (s.offset ?? 1))); const it = items[i];
  const a = at(p, i + (s.offset ?? 1)); const grow = interpolate(f, [a, a + 40], [0, 1], { ...clamp, easing: ease });
  const sw = 22 + Math.sin(f / 70) * 8 + (it?.kind === "warping" ? -6 : 0); const cam: Cam = { t: [0, 7.6, 0], az: [sw, sw], el: [it?.kind === "warping" ? 12 : 20, it?.kind === "warping" ? 12 : 20], d: [30, 30], fov: 30 };
  return (
    <AbsoluteFill>
      <Backdrop />
      <Stage cam={cam} k={0} w={1100}>
        <group position={[0, 4.9, 0]}>
          <mesh position={[0, 1.4, 0]} receiveShadow><boxGeometry args={[23.5, 0.6, 23.5]} /><meshPhysicalMaterial color="#20232B" roughness={0.35} metalness={0.4} clearcoat={0.6} /></mesh>
          <group position={[0, 1.71, 0]}>
            <NameStand upto={it?.kind === "first-layer" ? 4 : STAND.total} hot={false} fault={it?.kind} k={["under", "elephant", "shift", "clog"].includes(it?.kind) ? 1 : grow} />
            {it?.kind === "stringing" && <Strings kind="stringing" color={C.pink} k={grow} />}
            {it?.kind === "first-layer" && <Strings kind="spaghetti" color={C.pink} k={grow} />}
          </group>
        </group>
      </Stage>
      <div style={{ position: "absolute", left: 80, top: 50, width: 1000 }}><Head t={s.head} kicker={s.kicker || "কমন ভুল ও সমাধান"} size={46} /></div>
      <div style={{ position: "absolute", left: 1120, right: 70, top: 120 }}>
        {items.map((x, j) => { const on = j === i && f >= at(p, j + (s.offset ?? 1)) - 4; const seen = f >= at(p, j + (s.offset ?? 1)) - 4;
          return (
            <div key={j} style={{ opacity: seen ? (on ? 1 : 0.45) : 0, transition: "none", marginBottom: 16 }}>
              <Card style={{ padding: "16px 22px", borderColor: on ? C.acc : C.line, borderWidth: on ? 3 : 1.5 }}>
                <div style={{ display: "flex", gap: 14, alignItems: "center" }}><Num n={j + 1} c={on ? C.acc : C.ink} s={40} /><div style={{ fontFamily: BN, fontSize: 32, fontWeight: 800 }}>{x.name}</div></div>
                {on && <div style={{ fontFamily: BN, fontSize: 25, color: C.ink, marginTop: 10, lineHeight: 1.45 }}><span style={{ color: C.bad, fontWeight: 700 }}>কারণ: </span>{x.cause}<br /><span style={{ color: C.good, fontWeight: 700 }}>সমাধান: </span>{x.fix}</div>}
              </Card>
            </div>
          ); })}
      </div>
    </AbsoluteFill>
  );
};

const Cost: React.FC<P> = (p) => {
  const { s } = p; const f = useCurrentFrame(); const rows: any[] = s.rows || [];
  const total = rows.reduce((n, r) => n + r.v, 0);
  const cnt = (v: number, a: number) => Math.round(v * interpolate(f, [a, a + 24], [0, 1], { ...clamp, easing: ease }));
  return (
    <AbsoluteFill style={{ background: C.bg, height: CH }}>
      <div style={{ position: "absolute", left: 110, top: 60, width: 1700 }}><Head t={s.head} kicker={s.kicker || "খরচের হিসাব"} size={50} /></div>
      <Card style={{ position: "absolute", left: 110, top: 250, width: 900, padding: "20px 34px" }}>
        {rows.map((r, i) => (
          <Fade key={i} at={at(p, r.at ?? Math.min(i, p.s.seq.length - 2))} x={20} y={0}>
            <div style={{ display: "flex", justifyContent: "space-between", fontFamily: BN, fontSize: 32, padding: "10px 0", borderBottom: `1px dashed ${C.line}` }}><span>{r.n}{r.d && <span style={{ fontSize: 22, color: C.dim }}> · {r.d}</span>}</span>{r.v ? <b>৳{bn(cnt(r.v, at(p, r.at ?? Math.min(i, p.s.seq.length - 2))))}</b> : <b style={{ color: C.acc, fontSize: 26 }}>{/বিনামূল্যে|খরচ নেই/.test(r.d || "") ? "খরচ নেই" : "নিজে বসান"}</b>}</div>
          </Fade>
        ))}
        {total > 0 && <div style={{ display: "flex", justifyContent: "space-between", fontFamily: BN, fontSize: 40, fontWeight: 800, paddingTop: 14 }}><span>মোট খরচ</span><span>৳{bn(cnt(total, at(p, p.s.seq.length - 2)))}</span></div>}
      </Card>
      {!s.sell && s.note && <Pop at={at(p, p.s.seq.length - 1)} style={{ position: "absolute", left: 1080, top: 270, width: 720 }}>
        <Card style={{ padding: 30, borderColor: C.acc, borderWidth: 3 }}><div style={{ fontFamily: BN, fontSize: 30, color: C.ink, lineHeight: 1.5 }}><Rich t={s.note} /></div></Card>
      </Pop>}
      {s.sell && <Pop at={at(p, p.s.seq.length - 1)} style={{ position: "absolute", left: 1080, top: 270, width: 720 }}>
        <Card style={{ padding: 30, borderColor: C.good, borderWidth: 3 }}>
          <div style={{ fontFamily: BN, fontSize: 30, color: C.dim }}>বাজারে বিক্রি হচ্ছে</div>
          <div style={{ fontFamily: BN, fontSize: 64, fontWeight: 800, color: C.ink }}>{s.sell}</div>
          {s.profit && <div style={{ fontFamily: BN, fontSize: 32, color: C.good, fontWeight: 700, marginTop: 8 }}><Rich t={s.profit} /></div>}
          {s.note && <div style={{ fontFamily: BN, fontSize: 23, color: C.dim, marginTop: 14, lineHeight: 1.45 }}>{s.note}</div>}
        </Card>
      </Pop>}
    </AbsoluteFill>
  );
};

const Quiz: React.FC<P> = (p) => {
  const { s } = p; const f = useCurrentFrame(); const reveal = at(p, s.seq.length - 1);
  const holdA = at(p, 0, 1) + 4, cd = Math.max(0, Math.ceil((reveal - f) / 30));
  return (
    <AbsoluteFill style={{ background: C.ink, height: CH }}>
      <div style={{ position: "absolute", left: 130, top: 90, right: 130 }}>
        <Fade at={2}><div style={{ fontFamily: BN, fontSize: 32, color: C.acc, fontWeight: 700 }}>থামুন — আগে নিজে ভাবুন</div></Fade>
        <Fade at={8}><div style={{ fontFamily: BN, fontSize: 56, fontWeight: 700, color: "#fff", lineHeight: 1.3, margin: "14px 0 40px" }}><Rich t={s.q} /></div></Fade>
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 20 }}>
          {(s.o || []).map((o: string, i: number) => { const ok = f >= reveal && i === s.a, dim = f >= reveal && i !== s.a;
            return <Fade key={i} at={16 + i * 6}><div style={{ fontFamily: BN, fontSize: 36, color: "#fff", padding: "20px 26px", borderRadius: 18, background: ok ? C.good : "rgba(255,255,255,.08)", border: `2px solid ${ok ? C.good : "rgba(255,255,255,.18)"}`, opacity: dim ? 0.4 : 1, display: "flex", gap: 16 }}><b style={{ color: ok ? "#fff" : C.acc }}>{"কখগঘ"[i]}</b>{o}</div></Fade>; })}
        </div>
        {f < reveal && f > holdA && <div style={{ position: "absolute", right: 0, top: 0, width: 110, height: 110, borderRadius: 110, border: `6px solid ${C.acc}`, display: "flex", alignItems: "center", justifyContent: "center", fontFamily: BN, fontSize: 56, fontWeight: 800, color: "#fff" }}>{bn(cd)}</div>}
        {s.ex && <Fade at={reveal + 10}><div style={{ fontFamily: BN, fontSize: 32, color: "rgba(255,255,255,.85)", marginTop: 34, lineHeight: 1.45 }}><Rich t={s.ex} /></div></Fade>}
      </div>
    </AbsoluteFill>
  );
};

/* optional 3D model on the right of a card scene (points / steps / table): s.model */
const SideModel: React.FC<{ p: P }> = ({ p }) => {
  const { s } = p; const f = useCurrentFrame(); if (!s.model || !CAMS[s.model]) return null;
  const b = CAMS[s.model]; const m = ({ printer: 1.6, mugs: 0.62, tees: 0.78, press: 1.2, flatpress: 1.45, studio: 1.45 } as any)[s.model] ?? 1.3;
  const cam = { ...b, t: s.model === "printer" ? [0, 22, 0] as V3 : s.model === "tees" ? [0, 0, 2] as V3 : s.model === "flatpress" ? [0, 10, 2] as V3 : b.t, el: s.model === "tees" ? [48, 42] as any : b.el, d: (b.d || [40]).map((x: number) => x * m) };
  return <Stage cam={cam} k={sceneK(p, f)} w={780} left={W - 780}><Model model={s.model} f={f} s={{ ...s, one: true }} /></Stage>;
};
const sideR = (s: Scene) => (s.model && CAMS[s.model] ? 800 : 110);
const Points: React.FC<P> = (p) => {
  const { s } = p; const items: any[] = s.items || []; const two = items.length > 3 && !s.model;
  return (
    <AbsoluteFill style={{ background: C.bg, height: CH }}>
      {s.model && <><Backdrop /><SideModel p={p} /></>}
      <div style={{ position: "absolute", left: 110, top: 60, right: sideR(s) }}>
        <Head t={s.head} kicker={s.kicker} size={50} />
        <div style={{ display: "grid", gridTemplateColumns: two ? "1fr 1fr" : "1fr", gap: 18 }}>
          {items.map((it, i) => (
            <Fade key={i} at={at(p, it.at ?? i + (s.offset ?? 0))}>
              <Card style={{ padding: "18px 24px", display: "flex", gap: 18, alignItems: "flex-start" }}>
                <Num n={i + 1} c={it.c === "r" ? C.bad : it.c === "g" ? C.good : C.acc} s={44} />
                <div><div style={{ fontFamily: BN, fontSize: 33, fontWeight: 700, color: C.ink, lineHeight: 1.3 }}><Rich t={it.t} /></div>
                  {it.d && <div style={{ fontFamily: BN, fontSize: 25, color: C.dim, marginTop: 4, lineHeight: 1.4 }}><Rich t={it.d} /></div>}</div>
              </Card>
            </Fade>
          ))}
        </div>
      </div>
    </AbsoluteFill>
  );
};

const Outro: React.FC<P> = (p) => {
  const { s, spec } = p; const f = useCurrentFrame();
  return (
    <AbsoluteFill style={{ background: C.ink, height: CH }}>
      <div style={{ position: "absolute", left: 130, top: 120, width: 1100 }}>
        <Fade at={4}><div style={{ fontFamily: BN, fontSize: 32, color: C.acc, fontWeight: 700 }}>বাড়ির কাজ</div></Fade>
        {(s.items || []).map((t: string, i: number) => <Fade key={i} at={at(p, i) + 4}><div style={{ fontFamily: BN, fontSize: 38, color: "#fff", margin: "18px 0", display: "flex", gap: 18 }}><span style={{ color: C.acc }}>▸</span><Rich t={t} /></div></Fade>)}
        <Fade at={at(p, p.s.seq.length - 1)} style={{ marginTop: 50 }}>
          <div style={{ fontFamily: BN, fontSize: 28, color: "rgba(255,255,255,.6)" }}>পরের পাঠ</div>
          <div style={{ fontFamily: BN, fontSize: 48, fontWeight: 700, color: "#fff" }}>{spec.next}</div>
        </Fade>
      </div>
      <div style={{ position: "absolute", right: 130, top: 300, textAlign: "center", opacity: interpolate(f, [20, 40], [0, 1], clamp) }}>
        <Img src={staticFile("brand/logo-dark.png")} style={{ width: 380 }} />
        <div style={{ fontFamily: BN, fontSize: 30, color: "rgba(255,255,255,.75)", marginTop: 10 }}>শিখবে তুমি, দেখবে দেশ</div>
      </div>
    </AbsoluteFill>
  );
};


/* tee press: shirt on the platen → close → heat & count down → open → peel the film → result */
const TeePress: React.FC<P> = (p) => {
  const { s } = p; const f = useCurrentFrame(); const L = p.len;
  const tClose = L * 0.14, tHeat = L * 0.2, tOpen = L * 0.62, tPeel = L * 0.7;
  const open = f < tClose ? 0.85 : f < tClose + 20 ? 0.85 * (1 - interpolate(f, [tClose, tClose + 20], [0, 1], { ...clamp, easing: io })) : f < tOpen ? 0 : 0.85 * interpolate(f, [tOpen, tOpen + 24], [0, 1], { ...clamp, easing: io });
  const prog = interpolate(f, [tHeat, tOpen], [0, 1], clamp); const secsLeft = f < tHeat ? s.time : f < tOpen ? s.time * (1 - prog) : 0;
  const heat = f < tClose + 10 ? 0.2 : f < tOpen ? 0.5 + 0.5 * Math.min(1, (s.temp - 120) / 60) : Math.max(0, 0.5 - (f - tOpen) / 40);
  const film = s.film === false ? 0 : interpolate(f, [tPeel, tPeel + 40], [0, 1], { ...clamp, easing: io });
  const showFilm = s.film !== false && f < tPeel + 42;
  const cam: Cam = s.cam || { t: [-3, 7, 2], az: [24, 8], el: [52, 60], d: [150, 118], fov: 30 };
  const tone = s.result === "good" ? C.good : s.result === "weak" || s.result === "faded" ? C.warn : C.bad;
  return (
    <AbsoluteFill>
      <Backdrop />
      <Stage cam={cam} k={f / L}><FlatPress open={open} heat={heat} temp={s.temp} secs={secsLeft} shirt={<Tee kind={s.result} color={s.color || "#F7F7F9"} film={showFilm ? Math.max(0.001, film) : 0} />} /></Stage>
      <div style={{ position: "absolute", left: 90, top: 60, width: 760 }}><Head t={s.head} kicker={s.kicker || "হিট প্রেস চালাই"} size={46} /></div>
      <div style={{ position: "absolute", right: 90, top: 120, width: 420 }}>
        <Card style={{ padding: 26 }}>
          {[["তাপমাত্রা", `${bn(s.temp)}°C`], ["সময়", `${bn(s.time)} সেকেন্ড`], ["প্রেশার", s.pressure || "মিডিয়াম"], ...(s.peel ? [["ফিল্ম তোলা", s.peel]] : [])].map(([a, b], i, arr) => (
            <div key={i} style={{ display: "flex", justifyContent: "space-between", fontFamily: BN, fontSize: 30, padding: "8px 0", borderBottom: i < arr.length - 1 ? `1px solid ${C.line}` : "none" }}><span style={{ color: C.dim }}>{a}</span><b style={{ color: C.ink }}>{b}</b></div>
          ))}
          <svg width={368} height={200} style={{ marginTop: 10 }}>
            <circle cx={184} cy={100} r={82} fill="none" stroke="#ECECF0" strokeWidth={16} />
            <circle cx={184} cy={100} r={82} fill="none" stroke={C.acc} strokeWidth={16} strokeDasharray={`${prog * 515} 600`} transform="rotate(-90 184 100)" strokeLinecap="round" />
            <text x={184} y={113} textAnchor="middle" fontFamily={BN} fontWeight={800} fontSize={54} fill={C.ink}>{bn(Math.ceil(secsLeft))}</text>
            <text x={184} y={150} textAnchor="middle" fontFamily={BN} fontSize={24} fill={C.dim}>সেকেন্ড বাকি</text>
          </svg>
        </Card>
        {s.verdict && <Fade at={tPeel + 44}><div style={{ marginTop: 18, fontFamily: BN, fontSize: 34, fontWeight: 800, color: "#fff", background: tone, borderRadius: 16, padding: "12px 22px", textAlign: "center" }}><Rich t={s.verdict} /></div></Fade>}
      </div>
    </AbsoluteFill>
  );
};

/* tees: shirts side by side (results) */
const Tees: React.FC<P> = (p) => {
  const { s } = p; const f = useCurrentFrame(); const k = sceneK(p, f); const items: any[] = s.tees || [];
  const xs = items.length === 2 ? [-19, 19] : [-37, 0, 37];
  const cam: Cam = { t: [0, 0, 2], az: [0, 0], el: [66, 60], d: [items.length === 2 ? 100 : 140, items.length === 2 ? 94 : 132], fov: 30 };
  return (
    <AbsoluteFill>
      <Backdrop />
      <Stage cam={cam} k={k}>{items.map((m, i) => { const a = at(p, m.at ?? i); const o = interpolate(f, [a - 6, a + 10], [0, 1], clamp); return <group key={i} scale={0.4 + 0.6 * o}><Tee kind={m.kind} color={m.color || "#F7F7F9"} pos={[xs[i], 0.4, 0]} /></group>; })}</Stage>
      <div style={{ position: "absolute", left: 90, top: 50, right: 90 }}><Head t={s.head} kicker={s.kicker || "পাশাপাশি তুলনা"} size={46} /></div>
      {items.map((m, i) => { const q = project(cam, k, [xs[i], 0, 22]); const tone = m.tone === "g" ? C.good : m.tone === "w" ? C.warn : C.bad;
        return (<Fade key={i} at={at(p, m.at ?? i) + 6} style={{ position: "absolute", left: q.x - 230, top: Math.min(q.y, CH - 200), width: 460, textAlign: "center" }}>
          <div style={{ display: "inline-block", fontFamily: BN, fontSize: 32, fontWeight: 800, color: "#fff", background: tone, borderRadius: 14, padding: "4px 20px" }}>{m.label}</div>
          <div style={{ fontFamily: BN, fontSize: 26, color: C.ink, marginTop: 8 }}><Rich t={m.set || ""} /></div>
          {m.why && <div style={{ fontFamily: BN, fontSize: 22, color: C.dim, marginTop: 2, lineHeight: 1.35 }}>{m.why}</div>}
        </Fade>); })}
    </AbsoluteFill>
  );
};

/* steps: a numbered process, one card per segment */
const Steps: React.FC<P> = (p) => {
  const { s } = p; const f = useCurrentFrame(); const items: any[] = s.items || []; const off = s.offset ?? 0; const now = segNow(p, f) - off;
  const n = items.length, wide = n <= 4 && !s.model;
  return (
    <AbsoluteFill style={{ background: C.bg, height: CH }}>
      {s.model && <><Backdrop /><SideModel p={p} /></>}
      <div style={{ position: "absolute", left: 110, top: 60, right: sideR(s) }}><Head t={s.head} kicker={s.kicker || "ধাপে ধাপে"} size={50} /></div>
      <div style={{ position: "absolute", left: 110, right: sideR(s), top: s.model ? 220 : 250, display: "grid", gridTemplateColumns: wide ? `repeat(${n}, 1fr)` : "1fr 1fr", gap: 20 }}>
        {items.map((it, i) => { const a = at(p, Math.min(i + off, p.s.seq.length - 1)); const on = i === now;
          return (<Fade key={i} at={a} y={30}><Card style={{ padding: "20px 22px", minHeight: wide ? 300 : 0, borderColor: on ? C.acc : C.line, borderWidth: on ? 3 : 1.5, transform: on ? "translateY(-8px)" : "none" }}>
            <Num n={i + 1 + (s.start || 0)} c={on ? C.acc : C.ink} s={52} />
            <div style={{ fontFamily: BN, fontSize: wide ? 34 : 31, fontWeight: 800, color: C.ink, marginTop: 14, lineHeight: 1.25 }}><Rich t={it.t} /></div>
            {it.d && <div style={{ fontFamily: BN, fontSize: wide ? 25 : 23, color: C.dim, marginTop: 10, lineHeight: 1.45 }}><Rich t={it.d} /></div>}
          </Card></Fade>); })}
      </div>
    </AbsoluteFill>
  );
};

/* table: header + rows revealed with the segments */
const Table: React.FC<P> = (p) => {
  const { s } = p; const rows: any[][] = s.rows || []; const cols: string[] = s.cols || [];
  return (
    <AbsoluteFill style={{ background: C.bg, height: CH }}>
      {s.model && <><Backdrop /><SideModel p={p} /></>}
      <div style={{ position: "absolute", left: 110, top: 60, right: sideR(s) }}><Head t={s.head} kicker={s.kicker} size={48} /></div>
      <Card style={{ position: "absolute", left: 110, right: sideR(s), top: 240, padding: "10px 30px" }}>
        <div style={{ display: "grid", gridTemplateColumns: `1.3fr repeat(${Math.max(1, cols.length - 1)}, 1fr)`, fontFamily: BN, fontSize: 26, fontWeight: 700, color: C.dim, padding: "12px 0", borderBottom: `2px solid ${C.ink}` }}>{cols.map((c, i) => <div key={i}>{c}</div>)}</div>
        {rows.map((r, i) => (<Fade key={i} at={at(p, Math.min(i * (s.seq.length - 1) / Math.max(1, rows.length) | 0, s.seq.length - 1)) + i * 4} x={24} y={0}>
          <div style={{ display: "grid", gridTemplateColumns: `1.3fr repeat(${Math.max(1, cols.length - 1)}, 1fr)`, fontFamily: BN, fontSize: rows.length > 6 ? 26 : 30, color: C.ink, padding: "12px 0", borderBottom: `1px dashed ${C.line}` }}>{r.map((c, j) => <div key={j} style={{ fontWeight: j ? 600 : 700 }}><Rich t={String(c)} /></div>)}</div>
        </Fade>))}
        {s.note && <div style={{ fontFamily: BN, fontSize: 22, color: C.dim, padding: "12px 0 6px" }}><Rich t={s.note} /></div>}
      </Card>
    </AbsoluteFill>
  );
};

/* chat: a phone with a customer conversation (order, advance payment) */
const Chat: React.FC<P> = (p) => {
  const { s } = p; const f = useCurrentFrame(); const msgs: any[] = s.msgs || [];
  const shown = msgs.filter((m, i) => f >= at(p, Math.min(m.at ?? i, s.seq.length - 1)) + (m.at == null ? 0 : 0));
  return (
    <AbsoluteFill style={{ background: C.bg, height: CH }}>
      <div style={{ position: "absolute", left: 820, top: 90, right: 110 }}><Head t={s.head} kicker={s.kicker || "অর্ডার নেওয়া"} size={50} />
        {s.note && <Fade at={at(p, s.seq.length - 1)}><Card style={{ padding: "16px 22px", marginTop: 10 }}><div style={{ fontFamily: BN, fontSize: 28, color: C.ink, lineHeight: 1.45 }}><Rich t={s.note} /></div></Card></Fade>}
      </div>
      <div style={{ position: "absolute", left: 180, top: 40, width: 520, height: 860, borderRadius: 60, background: "#14151B", padding: 18, boxShadow: "0 30px 60px rgba(0,0,0,.25)" }}>
        <div style={{ width: "100%", height: "100%", borderRadius: 44, background: "#EEF0F4", overflow: "hidden", display: "flex", flexDirection: "column" }}>
          <div style={{ background: "#fff", padding: "40px 24px 16px", fontFamily: BN, fontSize: 26, fontWeight: 700, color: C.ink, borderBottom: `1px solid ${C.line}` }}>{s.who || "কাস্টমার"}<div style={{ fontSize: 18, color: C.dim, fontWeight: 400 }}>পেজের ইনবক্স</div></div>
          <div style={{ flex: 1, display: "flex", flexDirection: "column", justifyContent: "flex-end", gap: 10, padding: 18 }}>
            {shown.slice(-7).map((m, i) => (<Pop key={msgs.indexOf(m)} at={at(p, Math.min(m.at ?? msgs.indexOf(m), s.seq.length - 1))} style={{ alignSelf: m.from === "s" ? "flex-end" : "flex-start", maxWidth: "82%" }}>
              <div style={{ fontFamily: BN, fontSize: 23, lineHeight: 1.4, padding: "10px 16px", borderRadius: 20, background: m.from === "s" ? C.acc : "#fff", color: m.from === "s" ? "#fff" : C.ink, boxShadow: "0 2px 6px rgba(0,0,0,.06)" }}>{m.t}</div>
            </Pop>))}
          </div>
        </div>
      </div>
    </AbsoluteFill>
  );
};
const MAP: Record<string, React.FC<P>> = { hero: Hero, parts: Parts, buy: Buy, mirror: Mirror, why: Why, press: Press, compare: Compare, print: Print, fault: Fault, cost: Cost, quiz: Quiz, points: Points, outro: Outro, teepress: TeePress, tees: Tees, steps: Steps, table: Table, chat: Chat };

/* chrome: logo + lesson chip (top), subtitles in their own band (bottom) */
const Chrome: React.FC<{ spec: Spec; type: string }> = ({ spec, type }) => {
  const dark = type === "quiz" || type === "outro";
  return (
    <>
      {type !== "outro" && <Img src={staticFile(dark ? "brand/logo-dark.png" : "brand/logo.png")} style={{ position: "absolute", right: 46, top: 26, width: 128 }} />}
      {type !== "hero" && type !== "outro" && <div style={{ position: "absolute", right: 190, top: 40, fontFamily: BN, fontSize: 22, color: dark ? "rgba(255,255,255,.6)" : C.dim }}>পাঠ {bn(spec.lessonNo)} · {spec.title}</div>}
    </>
  );
};
const Sub: React.FC<P> = (p) => {
  const f = useCurrentFrame(); const k = segNow(p, f); const g: any = p.s.seq[k]; if (!g) return null;
  const a = LEAD + p.st[k], b = a + segF(g); const o = interpolate(f, [a - 2, a + 6, b, b + 6], [0, 1, 1, 0], clamp);
  return (
    <div style={{ position: "absolute", left: 0, right: 0, top: CH, height: H - CH, background: C.ink, display: "flex", alignItems: "center", justifyContent: "center", padding: "0 160px" }}>
      <div style={{ fontFamily: BN, fontSize: (g.sv || g.c).length > 150 ? 31 : (g.sv || g.c).length > 105 ? 35 : 40, fontWeight: 500, color: "#fff", textAlign: "center", lineHeight: 1.35, opacity: o }}>{g.sv || g.c}</div>
      <div style={{ position: "absolute", left: 0, top: 0, height: 4, width: `${((f / p.len) * 100).toFixed(2)}%`, background: C.acc }} />
    </div>
  );
};

type Chunk = { s: Scene; from: number; to: number };
export const StudioVideo: React.FC<{ spec: Spec }> = ({ spec }) => {
  let t = 15; const chunks: Chunk[] = spec.scenes.map((s) => { const a = t; t += sceneLen(s); return { s, from: a, to: t }; });
  return (
    <AbsoluteFill style={{ background: C.bg }}>
      {chunks.map(({ s, from, to }, i) => {
        const S = MAP[s.type]; const st = segStarts(s); const p: P = { s, spec, len: to - from, st };
        return (
          <Sequence key={i} from={from} durationInFrames={to - from}>
            <Wrap len={to - from}>{S ? <S {...p} /> : null}<Chrome spec={spec} type={s.type} /></Wrap>
            <Sub {...p} />
            {s.seq.map((g, k) => g.src ? <Sequence key={k} from={LEAD + st[k]}><Audio src={staticFile(`studio/${spec.id}/${g.src}`)} /></Sequence> : null)}
          </Sequence>
        );
      })}
      <AbsoluteFill style={{ top: CH, height: H - CH, background: C.ink, zIndex: -1 }} />
    </AbsoluteFill>
  );
};
const Wrap: React.FC<{ len: number; children: React.ReactNode }> = ({ len, children }) => {
  const f = useCurrentFrame(); const o = interpolate(f, [0, 8, len - 8, len], [0, 1, 1, 0], clamp);
  return <AbsoluteFill style={{ opacity: o, height: CH, overflow: "hidden" }}>{children}</AbsoluteFill>;
};
