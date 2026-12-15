// AI University guides promo v2 (2026-12-15) — real screen recordings of /guides (demo learner mocked in the browser,
// work/guidep2/capture.mjs) in device frames + three.js books/QR scan + Bangla overlays. One composition per shape:
// GuidesPromo2 (1920×1080) and GuidesPromo2V (1080×1920 reel). Voice: free fish Maksud clone (scripts/guidep2_make.py).
import React, { useMemo } from "react";
import { AbsoluteFill, Audio, Sequence, Img, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig, Easing, delayRender, continueRender } from "remotion";
import { ThreeCanvas } from "@remotion/three";
import { NoReactInternals } from "remotion/no-react";
import { useThree } from "@react-three/fiber";
import * as THREE from "three";
import DURS from "./durs.json";
import SCRIPT from "./script.json";
import RECS from "./recs.json";

const FPS = 30, LEAD = 8, TAIL = 16, XF = 10, END = 96;
let W = 1920, H = 1080, V = false; // set from the composition size on every render
const NAVY = "#011835", BLUE = "#0050ed", SKY = "#5e97ff", GOLD = "#f5b83d", GREEN = "#22c55e";
const P = (f: string) => staticFile(`guidep2/promo-v1/${f}`);
const D: Record<string, number> = DURS as any;
const LINES: { id: string; t: string; s?: string; x?: number }[] = (SCRIPT as any).lines;

export const SCENES = (() => {
  let at = 0;
  return LINES.map((l) => {
    const len = Math.round(D[l.id] * FPS) + LEAD + TAIL + (l.x || 0) + (l.id === "10" ? END : 0);
    const s = { id: l.id, t: l.s || l.t, from: at, len };
    at += len;
    return s;
  });
})();
export const totalFrames = () => SCENES.reduce((a, s) => a + s.len, 0) + XF;

// ---------- fonts ----------
let fontOnce = false;
function useFonts() {
  if (!fontOnce && typeof document !== "undefined") {
    fontOnce = true;
    const h = delayRender("fonts");
    const ff = new FontFace("Anek", `url(${staticFile("fonts/AnekBangla.ttf")})`, { weight: "100 800", stretch: "75% 125%" } as any);
    ff.load().then(() => { document.fonts.add(ff); continueRender(h); }).catch(() => continueRender(h));
  }
}

// ---------- helpers ----------
const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const EO = Easing.bezier(0.16, 1, 0.3, 1);
const ein = (f: number, a: number, b: number) => interpolate(f, [a, b], [0, 1], { ...clamp, easing: EO });
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const bn = (s: string | number) => String(s).replace(/\d/g, (d) => "০১২৩৪৫৬৭৮৯"[+d]);

const COVERS = ["physics", "chemistry", "biology", "accounting", "math", "english-1", "bangla-2", "ict", "bgs", "agriculture", "geography", "economics"];
const UI = ["tick", "mcq-ok", "card-front", "card-back", "progress", "routine", "timer"];
const BP = [9, 10, 11, 12, 13, 14, 16, 20];
const AF = ["scan", "khata", "solve", "exam", "adm", "ssc", "guides", "jobs", "boighor", "app-guru", "app-library", "app-academy", "app-home-guest", "app-tests"]; // academy-free promo (Film4)
const TEX_FILES = [...COVERS.map((c) => `img/cv-${c}.webp`), "img/pg-lesson.webp", "img/scan-view.webp", ...AF.map((n) => `img/af-${n}.webp`), ...UI.map((u) => `img/ui-${u}.png`), ...BP.map((n) => `img/bp-${n}.webp`)];
const texCache: Record<string, THREE.Texture> = {};
let texOnce = false, texDone = false, texHandle: number | null = null;
const texWait: (() => void)[] = [];
function preloadTex() { // one delayRender for every texture, so a frame is never captured before its pictures exist
  if (texOnce || typeof document === "undefined") return;
  texOnce = true;
  const h = delayRender("textures", { timeoutInMilliseconds: 90000 });
  let left = TEX_FILES.length;
  for (const file of TEX_FILES) new THREE.TextureLoader().load(P(file), (x) => {
    x.colorSpace = THREE.SRGBColorSpace; x.anisotropy = 8; texCache[file] = x; if (--left === 0) done();
  }, undefined, (e) => { console.error("texture failed", file, e); if (--left === 0) done(); });
  function done() { texDone = true; texHandle = h; texWait.splice(0).forEach((fn) => fn()); }
}
function useTex(file: string) { return texCache[file] || null; }

function rrShape(w: number, h: number, r: number) {
  const s = new THREE.Shape(), x = -w / 2, y = -h / 2;
  s.moveTo(x + r, y); s.lineTo(x + w - r, y); s.quadraticCurveTo(x + w, y, x + w, y + r);
  s.lineTo(x + w, y + h - r); s.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
  s.lineTo(x + r, y + h); s.quadraticCurveTo(x, y + h, x, y + h - r);
  s.lineTo(x, y + r); s.quadraticCurveTo(x, y, x + r, y);
  return s;
}
function uvFit(g: THREE.BufferGeometry, w: number, h: number) {
  const p = g.attributes.position, uv = new Float32Array(p.count * 2);
  for (let i = 0; i < p.count; i++) { uv[i * 2] = p.getX(i) / w + 0.5; uv[i * 2 + 1] = p.getY(i) / h + 0.5; }
  g.setAttribute("uv", new THREE.BufferAttribute(uv, 2));
  return g;
}

let glowTex: THREE.Texture | null = null;
function glowMap() { // soft radial glow behind phones (a hard plane read as a flat blue card)
  if (glowTex) return glowTex;
  const c = document.createElement("canvas"); c.width = c.height = 256;
  const g = c.getContext("2d")!, r = g.createRadialGradient(128, 128, 10, 128, 128, 128);
  r.addColorStop(0, "rgba(255,255,255,1)"); r.addColorStop(0.45, "rgba(255,255,255,.35)"); r.addColorStop(1, "rgba(255,255,255,0)");
  g.fillStyle = r; g.fillRect(0, 0, 256, 256);
  glowTex = new THREE.CanvasTexture(c); return glowTex;
}

// camera used by both the canvas and the 2D label projection
type Cam = { pos: [number, number, number]; look: [number, number, number]; fov: number };
function CamRig({ c }: { c: Cam }) {
  const { camera } = useThree() as any;
  camera.position.set(...c.pos); camera.fov = c.fov; camera.updateProjectionMatrix(); camera.lookAt(...c.look);
  return null;
}
function proj(c: Cam, p: [number, number, number]) {
  const cam = new THREE.PerspectiveCamera(c.fov, W / H, 0.1, 200);
  cam.position.set(...c.pos); cam.lookAt(...c.look); cam.updateMatrixWorld(); cam.updateProjectionMatrix();
  const v = new THREE.Vector3(...p).project(cam);
  return { x: (v.x + 1) / 2 * W, y: (1 - v.y) / 2 * H };
}

// ---------- 3D pieces ----------
const PW = 1.06, PH = 2.26, SW = 0.97, SH = 2.12;
function Phone({ screen, screen2, mix = 0, pos = [0, 0, 0], rot = [0, 0, 0], scale = 1, glow: gl = 0 }: any) {
  const glow = gl;
  const t1 = useTex(screen), t2 = useTex(screen2 || screen);
  const body = useMemo(() => {
    const g = new THREE.ExtrudeGeometry(rrShape(PW, PH, 0.14), { depth: 0.07, bevelEnabled: true, bevelThickness: 0.025, bevelSize: 0.025, bevelSegments: 5, curveSegments: 18 });
    g.translate(0, 0, -0.035); return g;
  }, []);
  const scr = useMemo(() => uvFit(new THREE.ShapeGeometry(rrShape(SW, SH, 0.1), 18), SW, SH), []);
  return (
    <group position={pos} rotation={rot} scale={scale}>
      <mesh geometry={body}><meshStandardMaterial color="#0b1020" metalness={0.75} roughness={0.28} /></mesh>
      <mesh geometry={scr} position={[0, 0, 0.063]}>{t1 && <meshBasicMaterial map={t1} toneMapped={false} />}</mesh>
      {screen2 && mix > 0 && <mesh geometry={scr} position={[0, 0, 0.064]}>{t2 && <meshBasicMaterial map={t2} toneMapped={false} transparent opacity={mix} />}</mesh>}
      <mesh geometry={scr} position={[0, 0, 0.066]}><meshBasicMaterial color="#ffffff" transparent opacity={0.05 + glow * 0.12} toneMapped={false} blending={THREE.AdditiveBlending} /></mesh>
      <mesh position={[0, 0, -0.07]}><planeGeometry args={[PW * 2.6, PH * 1.7]} /><meshBasicMaterial map={glowMap()} color={SKY} transparent opacity={0.35 + glow * 0.5} toneMapped={false} blending={THREE.AdditiveBlending} depthWrite={false} /></mesh>
    </group>
  );
}

function Panel({ file, w = 3.2, ar = 16 / 9, pos = [0, 0, 0], rot = [0, 0, 0], edge = SKY, glow = 0.4, opacity = 1 }: any) {
  const t = useTex(file), h = w / ar;
  return (
    <group position={pos} rotation={rot}>
      <mesh position={[0, 0, -0.03]}><boxGeometry args={[w + 0.09, h + 0.09, 0.05]} /><meshStandardMaterial color="#0c1730" metalness={0.6} roughness={0.35} emissive={edge} emissiveIntensity={glow * 0.35} /></mesh>
      <mesh>{<planeGeometry args={[w, h]} />}{t && <meshBasicMaterial map={t} toneMapped={false} transparent opacity={opacity} />}</mesh>
    </group>
  );
}

export const LightCtx = React.createContext(false);
function Floor({ y = -1.7, op = 0.32, light = false }) {
  const grid = useMemo(() => { const g = new THREE.GridHelper(60, 60, light ? "#E4E4DF" : SKY, light ? "#ECECE8" : "#1c3f86"); (g.material as any).transparent = true; (g.material as any).opacity = light ? 0 : op; return g; }, [op, light]);
  return (
    <group>
      <primitive object={grid} position={[0, y, 0]} />
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, y - 0.01, 0]}><planeGeometry args={[80, 80]} /><meshStandardMaterial color={light ? "#F4F4F1" : "#03122e"} roughness={0.9} /></mesh>
    </group>
  );
}

function Dust({ f, n = 260, light = false }: { f: number; n?: number; light?: boolean }) {
  const geo = useMemo(() => {
    const a = new Float32Array(n * 3); let s = 7;
    const r = () => ((s = (s * 16807) % 2147483647) / 2147483647);
    for (let i = 0; i < n; i++) { a[i * 3] = (r() - 0.5) * 22; a[i * 3 + 1] = (r() - 0.3) * 9; a[i * 3 + 2] = (r() - 0.8) * 16; }
    const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.BufferAttribute(a, 3)); return g;
  }, [n]);
  return <points geometry={geo} rotation={[0, f * 0.0015, 0]} position={[0, Math.sin(f / 90) * 0.15, 0]}><pointsMaterial color={light ? "#14151B" : "#9cc0ff"} size={0.03} transparent opacity={light ? 0.12 : 0.7} blending={light ? THREE.NormalBlending : THREE.AdditiveBlending} depthWrite={false} toneMapped={false} /></points>;
}

function Lights({ warm = false, light = false }) {
  return (
    <>
      <ambientLight intensity={light ? 1.1 : warm ? 0.35 : 0.55} />
      <directionalLight position={[4, 6, 6]} intensity={warm ? 1.2 : 1.6} color={warm ? "#ffd9a0" : "#ffffff"} />
      <pointLight position={[-5, 2, 3]} intensity={30} color={BLUE} distance={18} />
      <pointLight position={[5, -1, 2]} intensity={14} color={GOLD} distance={14} />
    </>
  );
}

function Stage({ cam, f, warm, children, floor = true }: any) {
  const light = React.useContext(LightCtx);
  return (
    <ThreeCanvas width={W} height={H} gl={{ antialias: true, alpha: true }} style={{ position: "absolute", inset: 0 }}>
      <CamRig c={cam} />
      <fog attach="fog" args={[light ? "#FFFFFF" : "#020f2b", 12, 34]} />
      <Lights warm={warm} light={light} />
      {floor && <Floor light={light} />}
      <Dust f={f} light={light} />
      {children}
    </ThreeCanvas>
  );
}

// ---------- 2D pieces ----------
const T: React.CSSProperties = { fontFamily: "Anek, 'Noto Sans Bengali', sans-serif", color: "#fff" };
function Head({ f, a = 6, children, size = 78, y = 120, x, align = "center", color = "#fff" }: any) {
  const t = ein(f, a, a + 16);
  return (
    <div style={{ ...T, position: "absolute", top: y, left: x ?? 0, right: x == null ? 0 : undefined, padding: x == null ? "0 60px" : 0, textAlign: align, fontSize: size, fontWeight: 800, lineHeight: 1.18, color,
      opacity: t, transform: `translateY(${(1 - t) * 36}px)`, textShadow: "0 6px 30px rgba(0,10,40,.65)", fontVariationSettings: '"wdth" 110' }}>{children}</div>
  );
}
function Sub({ f, len, text }: { f: number; len: number; text: string }) {
  const light = React.useContext(LightCtx);
  const o = ein(f, 4, 14) * (1 - ein(f, len - 6, len));
  return (
    <div style={{ position: "absolute", left: 0, right: 0, bottom: V ? 150 : 46, display: "flex", justifyContent: "center", opacity: o }}>
      <div style={{ ...T, fontSize: V ? 40 : 34, fontWeight: 500, padding: "12px 28px", borderRadius: 16, background: light ? "#14151B" : "rgba(1,14,40,.78)", color: "#fff", borderRadius: light ? 999 : 16, padding: light ? "12px 34px" : "12px 28px", boxShadow: "none", border: light ? "none" : "1px solid rgba(120,160,255,.25)", maxWidth: V ? 940 : 1500, textAlign: "center", lineHeight: 1.35 }}>{text}</div>
    </div>
  );
}
function Chip({ children, c = SKY, style }: any) {
  const light = React.useContext(LightCtx);
  return <div style={{ ...T, display: "inline-flex", alignItems: "center", gap: 12, fontSize: 30, fontWeight: 700, padding: "12px 26px", borderRadius: 999, background: light ? "#ffffff" : "rgba(8,30,80,.78)", color: light ? "#14151B" : "#fff", border: light ? "1.5px solid #E4E4DF" : `2px solid ${c}`, boxShadow: light ? "0 6px 18px rgba(20,21,27,.07)" : `0 0 30px ${c}55`, ...style }}>{children}</div>;
}
function Label({ x, y, o, k, name, c }: any) {
  return (
    <div style={{ position: "absolute", left: x, top: y, transform: `translate(-50%,-100%) translateY(${(1 - o) * 20}px)`, opacity: o, textAlign: "center", ...T }}>
      <div style={{ fontSize: 46, fontWeight: 800, color: c, textShadow: `0 0 24px ${c}88` }}>{k}</div>
      <div style={{ fontSize: 28, fontWeight: 600, whiteSpace: "nowrap", background: "rgba(1,14,40,.7)", padding: "4px 14px", borderRadius: 10 }}>{name}</div>
    </div>
  );
}

// ---------- guide pieces ----------
const PAPER = "#f3eee2";
function Book({ cover, pos = [0, 0, 0], rot = [0, 0, 0], scale = 1, w = 1.1, d = 0.16, glow = 0 }: any) {
  const t = useTex(`img/cv-${cover}.webp`), h = w * 2246 / 1588;
  const mats = useMemo(() => {
    const page = new THREE.MeshStandardMaterial({ color: PAPER, roughness: 0.95 });
    const spine = new THREE.MeshStandardMaterial({ color: "#1a1d2a", roughness: 0.5, metalness: 0.2 });
    const front = new THREE.MeshStandardMaterial({ map: t || undefined, roughness: 0.45, metalness: 0.05 });
    const back = new THREE.MeshStandardMaterial({ color: "#11131c", roughness: 0.6 });
    return [page, spine, page, page, front, back];
  }, [t]);
  return (
    <group position={pos} rotation={rot} scale={scale}>
      <mesh material={mats}><boxGeometry args={[w, h, d]} /></mesh>
      {glow > 0 && <mesh position={[0, 0, -0.12]}><planeGeometry args={[w * 2.8, h * 2]} /><meshBasicMaterial map={glowMap()} color={GOLD} transparent opacity={glow * 0.6} toneMapped={false} blending={THREE.AdditiveBlending} depthWrite={false} /></mesh>}
    </group>
  );
}
function Sheet({ file, w = 2.2, pos = [0, 0, 0], rot = [0, 0, 0], curl = 0.05, opacity = 1 }: any) { // one printed guide page (A4)
  const t = useTex(file), h = w * 1287 / 909;
  const g = useMemo(() => { const g = new THREE.PlaneGeometry(w, h, 24, 1); const p = g.attributes.position; for (let i = 0; i < p.count; i++) { const x = p.getX(i); p.setZ(i, Math.sin((x / w + 0.5) * Math.PI) * curl); } return g; }, [w, h, curl]);
  return (
    <group position={pos} rotation={rot}>
      <mesh geometry={g}>{t ? <meshStandardMaterial map={t} roughness={0.85} side={THREE.DoubleSide} transparent opacity={opacity} /> : <meshStandardMaterial color={PAPER} />}</mesh>
      <mesh position={[0.04, -0.05, -0.02]}><planeGeometry args={[w, h]} /><meshBasicMaterial color="#000000" transparent opacity={0.28 * opacity} depthWrite={false} /></mesh>
    </group>
  );
}
function OpenBook({ left, right, pos = [0, 0, 0], rot = [0, 0, 0], scale = 1, flip = 0 }: any) {
  const lt = useTex(left), rt = useTex(right), w = 1.5, h = w * 1287 / 909;
  const pg = useMemo(() => { const g = new THREE.PlaneGeometry(w, h, 20, 1); const p = g.attributes.position; for (let i = 0; i < p.count; i++) { const x = p.getX(i); p.setZ(i, Math.sin((x / w + 0.5) * Math.PI) * 0.06); } return g; }, []);
  return (
    <group position={pos} rotation={rot} scale={scale}>
      <mesh position={[0, 0, -0.06]}><boxGeometry args={[w * 2 + 0.16, h + 0.12, 0.08]} /><meshStandardMaterial color="#0d3a2f" roughness={0.55} /></mesh>
      <mesh geometry={pg} position={[-w / 2 - 0.01, 0, 0]} rotation={[0, 0.06, 0]}>{lt && <meshStandardMaterial map={lt} roughness={0.9} side={THREE.DoubleSide} />}</mesh>
      <mesh geometry={pg} position={[w / 2 + 0.01, 0, 0]} rotation={[0, -0.06, 0]}>{rt && <meshStandardMaterial map={rt} roughness={0.9} side={THREE.DoubleSide} />}</mesh>
      {flip > 0 && flip < 1 && <group position={[0, 0, 0.02]} rotation={[0, -Math.PI * flip, 0]}><mesh position={[w / 2, 0, 0]}><planeGeometry args={[w, h]} /><meshStandardMaterial color={PAPER} roughness={0.9} side={THREE.DoubleSide} /></mesh></group>}
    </group>
  );
}
const Pill = ({ c, children, o = 1, dy = 0, style }: any) => <div style={{ opacity: o, transform: `translateX(${(1 - o) * -40}px) translateY(${dy}px)`, ...style }}><Chip c={c}>{children}</Chip></div>;

// ---------- real recordings as 3D screen textures ----------
const recLen = (rec: string) => Math.round((RECS as any)[rec] * FPS);
function RecMat({ rec, lf }: { rec: string; lf: number }) { // own loader: the canvas is redrawn before the frame may be captured
  const mat = React.useRef<THREE.MeshBasicMaterial>(null);
  const { advance } = useThree() as any;
  const url = NoReactInternals.getOffthreadVideoSource({ src: P(`rec/${rec}.mp4`), currentTime: lf / FPS, transparent: false, toneMapped: false });
  React.useLayoutEffect(() => {
    const h = delayRender("rec " + rec + " " + lf, { timeoutInMilliseconds: 90000 });
    let dead = false, done = false;
    const fin = () => { if (!done) { done = true; continueRender(h); } };
    new THREE.TextureLoader().loadAsync(url).then((tx) => {
      if (dead) { tx.dispose(); return; }
      tx.colorSpace = THREE.SRGBColorSpace;
      const m = mat.current;
      if (m) { const old = m.map; m.map = tx; m.color.set("#ffffff"); m.needsUpdate = true; if (old) old.dispose(); }
      advance(performance.now());
      requestAnimationFrame(() => requestAnimationFrame(fin));
    }).catch((e) => { console.error("rec texture", rec, e); fin(); });
    return () => { dead = true; fin(); };
  }, [url]);
  return <meshBasicMaterial ref={mat} toneMapped={false} color="#0b1020" />;
}
// the recording frame shown at scene frame f: holds the first frame before `play`, the last after the end
function Rec({ rec, f, play = 0, rate = 1 }: any) {
  const lf = Math.max(0, Math.min(recLen(rec) - 2, Math.round((f - play) * rate)));
  return <RecMat rec={rec} lf={lf} />;
}
const fit = (rec: string, frames: number) => Math.max(1, recLen(rec) / Math.max(30, frames));

function Phone3D({ rec, img, f, play = 6, rate = 1, pos = [0, 0, 0], rot = [0, 0, 0], scale = 1, glow = 0.3, gc = SKY, light = false }: any) {
  const t = useTex(img || "");
  const body = useMemo(() => { const g = new THREE.ExtrudeGeometry(rrShape(PW, PH, 0.14), { depth: 0.07, bevelEnabled: true, bevelThickness: 0.025, bevelSize: 0.025, bevelSegments: 5, curveSegments: 18 }); g.translate(0, 0, -0.035); return g; }, []);
  const scr = useMemo(() => uvFit(new THREE.ShapeGeometry(rrShape(SW, SH, 0.1), 18), SW, SH), []);
  return (
    <group position={pos} rotation={rot} scale={scale}>
      <mesh geometry={body}><meshStandardMaterial color="#0b1020" metalness={0.8} roughness={0.25} /></mesh>
      <mesh geometry={scr} position={[0, 0, 0.063]}>{rec ? <Rec rec={rec} f={f} play={play} rate={rate} /> : t && <meshBasicMaterial map={t} toneMapped={false} />}</mesh>
      <mesh geometry={scr} position={[0, 0, 0.066]}><meshBasicMaterial color="#ffffff" transparent opacity={0.05} toneMapped={false} blending={THREE.AdditiveBlending} /></mesh>
      {light ? <mesh position={[0.25, -PH / 2 - 0.06, 0.15]} rotation={[-Math.PI / 2 + 0.25, 0, 0]}><planeGeometry args={[PW * 2.2, 0.7]} /><meshBasicMaterial map={glowMap()} color="#000000" transparent opacity={0.28} toneMapped={false} depthWrite={false} /></mesh>
        : <mesh position={[0, 0, -0.08]}><planeGeometry args={[PW * 2.8, PH * 1.8]} /><meshBasicMaterial map={glowMap()} color={gc} transparent opacity={0.25 + glow * 0.6} toneMapped={false} blending={THREE.AdditiveBlending} depthWrite={false} /></mesh>}
    </group>
  );
}
function Laptop3D({ rec, f, play = 6, rate = 1, pos = [0, 0, 0], rot = [0, 0, 0], scale = 1, open = 1, light = false }: any) {
  const w = 3.6, h = w / 1.6;
  return (
    <group position={pos} rotation={rot} scale={scale}>
      <group rotation={[(1 - open) * 1.45 - 0.08, 0, 0]}>
        <mesh position={[0, h / 2 + 0.05, -0.04]}><boxGeometry args={[w + 0.18, h + 0.2, 0.06]} /><meshStandardMaterial color="#141a2b" metalness={0.75} roughness={0.3} /></mesh>
        <mesh position={[0, h / 2 + 0.05, 0]}><planeGeometry args={[w, h]} /><Rec rec={rec} f={f} play={play} rate={rate} /></mesh>
        {!light && <mesh position={[0, h / 2 + 0.05, -0.1]}><planeGeometry args={[w * 2.4, h * 2.2]} /><meshBasicMaterial map={glowMap()} color={SKY} transparent opacity={0.35} toneMapped={false} blending={THREE.AdditiveBlending} depthWrite={false} /></mesh>}
      </group>
      <mesh position={[0, -0.03, 1.25]}><boxGeometry args={[w + 0.4, 0.07, 2.5]} /><meshStandardMaterial color={light ? "#d9d9d4" : "#b9c3d8"} metalness={light ? 0.5 : 0.85} roughness={0.28} /></mesh>
      {light && <mesh position={[0, -0.08, 1.3]} rotation={[-Math.PI / 2, 0, 0]}><planeGeometry args={[w * 1.5, 3.4]} /><meshBasicMaterial map={glowMap()} color="#000000" transparent opacity={0.22} toneMapped={false} depthWrite={false} /></mesh>}
      <mesh position={[0, 0.006, 1.05]} rotation={[-Math.PI / 2, 0, 0]}><planeGeometry args={[w - 0.2, 1.4]} /><meshStandardMaterial color="#1b2234" roughness={0.6} /></mesh>
    </group>
  );
}
// a real UI piece from the site, as a floating glass card
function Card3D({ file, w = 2, ar = 2, pos = [0, 0, 0], rot = [0, 0, 0], o = 1, gc = SKY }: any) {
  const t = useTex(file), h = w / ar;
  return (
    <group position={pos} rotation={rot}>
      <mesh position={[0, 0, -0.03]}><planeGeometry args={[w * 1.9, h * 2.2]} /><meshBasicMaterial map={glowMap()} color={gc} transparent opacity={0.55 * o} toneMapped={false} blending={THREE.AdditiveBlending} depthWrite={false} /></mesh>
      <mesh position={[0, 0, -0.012]}><planeGeometry args={[w + 0.06, h + 0.06]} /><meshBasicMaterial color={gc} transparent opacity={0.9 * o} toneMapped={false} /></mesh>
      <mesh><planeGeometry args={[w, h]} />{t && <meshBasicMaterial map={t} toneMapped={false} transparent opacity={o} />}</mesh>
    </group>
  );
}
const arOf = (u: string) => ({ tick: 972 / 228, "mcq-ok": 1086 / 180, "card-front": 1086 / 654, "card-back": 1086 / 654, progress: 972 / 633, routine: 1086 / 1023, timer: 1062 / 201 } as any)[u];
// the guide as a real book: cover swings open on the spine, pages inside
function HingeBook({ cover, left, right, open = 0, flip = 0, flipTex, pos = [0, 0, 0], rot = [0, 0, 0], scale = 1, glow = 0 }: any) {
  const w = 1.5, h = w * 1.414, ct = useTex(`img/cv-${cover}.webp`), lt = useTex(left), rt = useTex(right), ft = useTex(flipTex || right);
  return (
    <group position={pos} rotation={rot} scale={scale}>
      <mesh position={[w / 2, 0, -0.09]}><boxGeometry args={[w, h, 0.16]} /><meshStandardMaterial color={PAPER} roughness={0.9} /></mesh>
      <mesh position={[w / 2, 0, -0.005]}><planeGeometry args={[w * 0.97, h * 0.97]} />{rt && <meshStandardMaterial map={rt} roughness={0.85} />}</mesh>
      {flip > 0 && flip < 1 && <group rotation={[0, -Math.PI * flip, 0]}><mesh position={[w / 2, 0, 0.004]}><planeGeometry args={[w * 0.97, h * 0.97]} />{ft && <meshStandardMaterial map={ft} roughness={0.85} side={THREE.DoubleSide} />}</mesh></group>}
      <group rotation={[0, -Math.PI * 0.97 * open, 0]}>
        <mesh position={[w / 2, 0, 0.012]}><boxGeometry args={[w, h, 0.02]} /><meshStandardMaterial color="#0d3a2f" roughness={0.5} /></mesh>
        <mesh position={[w / 2, 0, 0.0225]}><planeGeometry args={[w, h]} />{ct && <meshStandardMaterial map={ct} roughness={0.4} />}</mesh>
        <mesh position={[w / 2, 0, 0.001]} rotation={[0, Math.PI, 0]}><planeGeometry args={[w * 0.97, h * 0.97]} />{lt && <meshStandardMaterial map={lt} roughness={0.85} />}</mesh>
      </group>
      {glow > 0 && <mesh position={[w / 2, 0, 0.3]}><planeGeometry args={[w * 3.2, h * 2.4]} /><meshBasicMaterial map={glowMap()} color={GOLD} transparent opacity={glow} toneMapped={false} blending={THREE.AdditiveBlending} depthWrite={false} /></mesh>}
    </group>
  );
}
const burstGeo = (() => { let g: THREE.BufferGeometry | null = null; return () => { if (g) return g; const n = 40, a = new Float32Array(n * 3); let s = 11; const r = () => ((s = (s * 16807) % 2147483647) / 2147483647); for (let i = 0; i < n; i++) { const th = r() * Math.PI * 2, ph = r() * Math.PI, sp = 0.6 + r(); a[i * 3] = Math.cos(th) * Math.sin(ph) * sp; a[i * 3 + 1] = Math.cos(ph) * sp; a[i * 3 + 2] = Math.sin(th) * Math.sin(ph) * sp * 0.5; } g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.BufferAttribute(a, 3)); return g; }; })();
function Burst({ f, at, pos, c = GOLD }: any) { // particle pop
  const k = (f - at) / 26; if (k <= 0 || k >= 1) return null;
  const e = 1 - Math.pow(1 - k, 3);
  return <points geometry={burstGeo()} position={pos} scale={0.2 + e * 1.6}><pointsMaterial color={c} size={0.09} transparent opacity={1 - k} blending={THREE.AdditiveBlending} depthWrite={false} toneMapped={false} /></points>;
}
// cinematic camera: eased path + a little hand-held drift
function cam3(pos: number[], look: number[], fov: number, f: number, a = 0.03): Cam { return { pos: [pos[0] + Math.sin(f / 13) * a, pos[1] + Math.sin(f / 17 + 1) * a * 0.7, pos[2]], look: look as any, fov }; }
const Lbl = ({ cam, p, o = 1, c, children, dy = 0 }: any) => { const q = proj(cam, p); return <div style={{ position: "absolute", left: q.x, top: q.y + dy, transform: `translate(-50%,-50%) scale(${0.85 + 0.15 * o})`, opacity: o, zIndex: 9 }}><Chip c={c} style={{ whiteSpace: "nowrap" }}>{children}</Chip></div>; };

// ---------- scenes ----------
function S01({ f, len }: any) { // hook: fly through floating guides, the question slams in
  const t = ein(f, 0, len);
  const cam = cam3([0, 0.2, lerp(16, 7, t)], [0, 0, -10], V ? 58 : 38, f, 0.05);
  const words: [string, string][] = [["তুমি কি", "#fff"], ["SSC", GOLD], ["বা", "#fff"], ["HSC", SKY], ["পরীক্ষার্থী?", "#fff"]];
  const lines = V ? [[0, 1], [2, 3], [4]] : [[0, 1, 2, 3], [4]];
  const slam = spring({ frame: f - 31, fps: FPS, config: { damping: 9, stiffness: 200 } });
  const sh = f > 31 && f < 42 ? Math.sin(f * 3) * (42 - f) * 1.6 : 0;
  return (
    <>
      <Stage cam={cam} f={f} floor={false}>
        {Array.from({ length: 22 }).map((_, i) => { const c = COVERS[i % COVERS.length], a = i * 2.39; const r = 2.6 + (i % 4) * 1.1;
          return <Book key={i} cover={c} pos={[Math.cos(a) * r * (V ? 0.75 : 1.3), Math.sin(a) * r * 0.75, 8 - i * 1.6]} rot={[Math.sin(a) * 0.5, a + f / 60, Math.cos(a) * 0.3]} scale={0.7} />; })}
      </Stage>
      <div style={{ position: "absolute", inset: 0, background: "radial-gradient(ellipse at 50% 50%, rgba(1,12,36,.82) 0%, rgba(1,12,36,.3) 50%, transparent 75%)" }} />
      <div style={{ position: "absolute", inset: 0, display: "flex", flexDirection: "column", justifyContent: "center", alignItems: "center", transform: `translate(${sh}px,${sh * 0.6}px)` }}>
        {lines.map((ln, li) => (
          <div key={li} style={{ display: "flex", gap: 34, alignItems: "baseline" }}>
            {ln.map((wi) => { const last = wi === 4; const s = last ? slam : spring({ frame: f - 3 - wi * 6, fps: FPS, config: { damping: 11, stiffness: 160 } }); const [w, c] = words[wi]; const big = c !== "#fff";
              return <div key={wi} style={{ ...T, fontSize: (V ? 132 : 128) * (big ? 1.18 : 1) * (last ? 1.12 : 1), fontWeight: 800, color: c, lineHeight: 1.25, opacity: Math.min(1, s * 1.4), transform: last ? `scale(${2.4 - 1.4 * s})` : `translateY(${(1 - s) * 70}px) rotateX(${(1 - s) * 60}deg)`, textShadow: big ? `0 0 40px ${c}88, 0 8px 0 #0b2f7a` : "0 8px 0 #0b2f7a, 0 18px 50px rgba(0,0,0,.6)", fontVariationSettings: '"wdth" 112' }}>{w}</div>; })}
          </div>
        ))}
      </div>
    </>
  );
}

function S02({ f, len, noWait }: any) { // the guide book flies in and opens; free stamp; "how? wait a minute"
  const fly = ein(f, 0, 40), open = ein(f, 46, 96);
  const cam = cam3([lerp(2.2, 0.75, fly), lerp(1.4, 0.0, fly), lerp(10, V ? 9.6 : 7.4, ein(f, 0, len * 0.6))], [0.75 * open, -0.25, 0], V ? 52 : 34, f, 0.02);
  const stamp = spring({ frame: f - Math.round(len * 0.42), fps: FPS, config: { damping: 10, stiffness: 170 } });
  const wait = noWait ? 0 : ein(f, Math.round(len * 0.7), Math.round(len * 0.7) + 12);
  const ring = interpolate(f, [len * 0.7, len], [0, 1], clamp);
  return (
    <>
      <Stage cam={cam} f={f}>
        {COVERS.filter((c) => c !== "chemistry").map((c, i) => { const s = spring({ frame: f - 30 - i * 3, fps: FPS, config: { damping: 16 } }); const a = (i - 5) * 0.32; return <Book key={c} cover={c} pos={[Math.sin(a) * 7 * s + 0.75, -0.2, Math.cos(a) * 7 - 9.5]} rot={[0, -a, 0]} scale={1.2} />; })}
        <HingeBook cover="chemistry" left="img/bp-9.webp" right="img/bp-11.webp" open={open} pos={[lerp(4, 0, fly), lerp(-3, 0.05, fly), lerp(-6, 0, fly)]} rot={[lerp(0.8, 0.08, fly), lerp(-2.6, -0.18 + open * 0.18, fly), lerp(0.4, 0, fly)]} scale={V ? 1.15 : 1.0} glow={ein(f, 60, 90) * (1 - ein(f, 110, 150)) * 0.9} />
        <Burst f={f} at={88} pos={[0.75, 0, 0.5]} />
      </Stage>
      <div style={{ position: "absolute", left: 0, right: 0, top: V ? 200 : 40, textAlign: "center", opacity: ein(f, 50, 64) * (1 - wait * 0.85) }}>
        <div style={{ ...T, fontSize: V ? 70 : 60, fontWeight: 700, color: "#dbe6ff" }}>একদম নতুন ধরনের</div>
        <div style={{ ...T, fontSize: V ? 100 : 92, fontWeight: 800, lineHeight: 1.12, textShadow: "0 6px 0 #0b2f7a, 0 16px 44px rgba(0,0,0,.6)", transform: `translateY(${(1 - ein(f, 58, 72)) * 30}px)`, opacity: ein(f, 58, 72) }}>মডার্ন <span style={{ color: GOLD }}>ডিজিটাল গাইড</span></div>
      </div>
      <div style={{ position: "absolute", left: 0, right: 0, top: V ? 1360 : 760, display: "flex", justifyContent: "center", opacity: Math.min(1, stamp) * (1 - wait) }}>
        <div style={{ transform: `scale(${2 - Math.min(1, stamp)}) rotate(-4deg)`, ...T, fontSize: 76, fontWeight: 800, color: NAVY, background: `linear-gradient(180deg,#ffd979,${GOLD})`, padding: "12px 50px", borderRadius: 22, boxShadow: `0 0 60px ${GOLD}aa, 0 10px 0 #b67a12` }}>সম্পূর্ণ বিনামূল্যে</div>
      </div>
      {wait > 0 && <AbsoluteFill style={{ background: `rgba(1,10,30,${wait * 0.8})`, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", opacity: wait }}>
        <svg width={V ? 300 : 240} height={V ? 300 : 240} viewBox="0 0 100 100" style={{ marginBottom: 16 }}>
          <circle cx="50" cy="54" r="38" fill="none" stroke="rgba(255,255,255,.18)" strokeWidth="7" />
          <circle cx="50" cy="54" r="38" fill="none" stroke={GOLD} strokeWidth="7" strokeLinecap="round" strokeDasharray={`${ring * 238.8} 238.8`} transform="rotate(-90 50 54)" style={{ filter: `drop-shadow(0 0 6px ${GOLD})` }} />
          <rect x="44" y="6" width="12" height="8" rx="2" fill={GOLD} />
          <line x1="50" y1="54" x2={50 + Math.sin(ring * Math.PI * 2) * 26} y2={54 - Math.cos(ring * Math.PI * 2) * 26} stroke="#fff" strokeWidth="4" strokeLinecap="round" />
        </svg>
        <div style={{ ...T, fontSize: V ? 120 : 110, fontWeight: 800, color: GOLD, textShadow: `0 0 40px ${GOLD}66`, transform: `scale(${0.8 + 0.2 * wait})` }}>কীভাবে?</div>
        <div style={{ ...T, fontSize: V ? 66 : 58, fontWeight: 700, marginTop: 6 }}>এক মিনিট দাঁড়াও…</div>
      </AbsoluteFill>}
    </>
  );
}

function S03({ f, len }: any) { // web (laptop) · app (phone) · PDF (printed page + download)
  const b = [4, Math.round(len * 0.3), Math.round(len * 0.52)];
  const back = ein(f, 0, len * 0.42);
  const cam = cam3([lerp(0, 0.4, back), lerp(1.6, 1.2, back), lerp(4.2, V ? 11.5 : 9.6, back)], [0, lerp(1.3, 0.7, back), 0], V ? 56 : 34, f, 0.03);
  const ap = (i: number) => spring({ frame: f - b[i], fps: FPS, config: { damping: 15 } });
  const lap: [number, number, number] = V ? [0, 1.6, -0.6] : [0, 0, -0.6];
  const ph: [number, number, number] = V ? [1.5, -1.6, 0.9] : [4.0, 0.9, 0.4];
  const pdf: [number, number, number] = V ? [-1.5, -1.6, 0.6] : [-4.0, 0.95, 0.2];
  const dl = (f % 34) / 34;
  return (
    <>
      <Stage cam={cam} f={f}>
        <Laptop3D rec="d-ch" f={f} play={10} rate={fit("d-ch", len - 12)} pos={lap} rot={[0, 0, 0]} open={ein(f, 0, 24)} />
        <Phone3D rec="hub" f={f} play={b[1]} rate={fit("hub", len - b[1])} pos={[ph[0], ph[1] + (1 - ap(1)) * -5, ph[2]]} rot={[-0.05, -0.35, 0.02]} scale={1.05} gc={GREEN} />
        <group position={[pdf[0], pdf[1] + (1 - ap(2)) * -5, pdf[2]]} rotation={[-0.05, 0.38, -0.03]}>
          <Sheet file="img/bp-11.webp" w={1.75} curl={0.06} />
          <mesh position={[0, 1.55 - dl * 1.2, 0.3]} rotation={[0, 0, Math.PI]}><coneGeometry args={[0.22, 0.34, 24]} /><meshStandardMaterial color={GOLD} emissive={GOLD} emissiveIntensity={0.8 * Math.sin(dl * Math.PI)} transparent opacity={Math.sin(dl * Math.PI) * ein(f, b[2] + 8, b[2] + 16)} /></mesh>
        </group>
      </Stage>
      <Lbl cam={cam} p={[lap[0], lap[1] + 2.75, lap[2]]} o={ein(f, 8, 20)} c={SKY}>🌐 ওয়েবসাইটে</Lbl>
      <Lbl cam={cam} p={[ph[0], ph[1] + 1.45, ph[2]]} o={ein(f, b[1] + 8, b[1] + 20)} c={GREEN}>📱 অ্যাপে</Lbl>
      <Lbl cam={cam} p={[pdf[0], pdf[1] + 1.55, pdf[2]]} o={ein(f, b[2] + 8, b[2] + 20)} c={GOLD}>⬇ PDF — ইন্টারনেট ছাড়াই</Lbl>
    </>
  );
}

function S04({ f, len }: any) { // HERO: stuck → scan the lesson QR → the lesson video comes out of the screen
  const pageY = -1.65;
  const k1 = ein(f, 0, 30), rise = ein(f, 30, 60), scan = interpolate(f, [60, 96], [0, 1], clamp);
  const found = spring({ frame: f - 96, fps: FPS, config: { damping: 10 } });
  const turn = ein(f, 106, 134), out = ein(f, 140, 182), vz = V ? 1.25 : 1;
  const cam: Cam = cam3([lerp(0.6, 0.2, k1), lerp(5.6, 3.0, k1) + turn * -2.2, (lerp(4.4, 5.2, k1) + turn * 1.6) * vz], [lerp(0, 0.3, k1), lerp(-1.4, -0.8, k1) + turn * 0.95, 0], V ? 50 : 34, f, 0.02);
  const qr: [number, number, number] = [-0.55, pageY + 0.02, -0.55];
  const php: [number, number, number] = [lerp(lerp(2.2, qr[0], rise), 0.3, turn), lerp(lerp(-3.4, pageY + 1.25, rise), 0.25, turn), lerp(lerp(0.8, qr[2], rise), 0.8, turn)];
  const phr: [number, number, number] = [lerp(-Math.PI / 2 + 0.05, 0, turn), 0, lerp(0, Math.PI / 2, turn)];
  const qp = proj(cam, qr), pp = proj(cam, [php[0], php[1], php[2]]);
  const stuck = ein(f, 10, 22) * (1 - ein(f, 58, 70));
  // the video plane leaves the phone screen and grows toward the camera
  const vw = lerp(2.0, V ? 2.3 : 2.9, out), vp: [number, number, number] = [0.3, lerp(0.25, 0.5, out), lerp(0.88, 1.5, out)];
  return (
    <>
      <Stage cam={cam} f={f}>
        <Sheet file="img/bp-10.webp" w={3.2} pos={[-0.2, pageY, -0.4]} rot={[-Math.PI / 2, 0, 0.04]} curl={0.02} />
        <mesh position={[qr[0], pageY + 0.03, qr[2]]} rotation={[-Math.PI / 2, 0, 0]}><ringGeometry args={[0.2, 0.25, 48]} /><meshBasicMaterial color={GREEN} transparent opacity={(1 - turn) * (0.4 + Math.sin(f / 4) * 0.3) * ein(f, 14, 24)} toneMapped={false} /></mesh>
        {scan > 0 && scan < 1 && <mesh position={[qr[0], pageY + 0.06, qr[2] - 0.3 + scan * 0.6]} rotation={[-Math.PI / 2, 0, 0]}><planeGeometry args={[0.7, 0.025]} /><meshBasicMaterial color={GREEN} toneMapped={false} /></mesh>}
        <Phone3D img="img/scan-view.webp" rec={turn > 0.5 ? "lesson" : undefined} f={f} play={130} pos={php} rot={phr} scale={lerp(0.85, 1.3, turn)} glow={found * 0.6} gc={GREEN} />
        <Burst f={f} at={96} pos={[qr[0], pageY + 0.4, qr[2]]} c={GREEN} />
        {out > 0 && <group position={vp}>
          <mesh position={[0, 0, -0.02]}><planeGeometry args={[vw * 1.6, vw * 0.9]} /><meshBasicMaterial map={glowMap()} color={GOLD} transparent opacity={0.7 * out} toneMapped={false} blending={THREE.AdditiveBlending} depthWrite={false} /></mesh>
          <mesh position={[0, 0, -0.01]}><planeGeometry args={[vw + 0.05, vw * 0.5625 + 0.05]} /><meshBasicMaterial color={GOLD} toneMapped={false} /></mesh>
          <mesh><planeGeometry args={[vw, vw * 0.5625]} /><Rec rec="lesson" f={f} play={130} /></mesh>
        </group>}
      </Stage>
      <div style={{ position: "absolute", left: qp.x, top: qp.y - (V ? 300 : 220), transform: `translateX(-50%) scale(${0.8 + stuck * 0.2})`, opacity: stuck }}><Chip c="#ff7b6b">🤔 এই অংশে আটকে গেছো?</Chip></div>
      <div style={{ position: "absolute", left: pp.x, top: pp.y - (V ? 380 : 300), transform: `translateX(-50%) scale(${found})`, opacity: Math.min(1, found) * (1 - turn) }}><Chip c={GREEN}><span style={{ color: GREEN, fontSize: 40 }}>✓</span> পাঠ পাওয়া গেছে</Chip></div>
      <div style={{ position: "absolute", left: 0, right: 0, top: V ? 1430 : 70, display: "flex", justifyContent: "center", opacity: ein(f, 176, 190) }}><Chip c={GOLD}>▶ অনেক পাঠে ভিডিও ক্লাসসহ</Chip></div>
      <div style={{ opacity: 1 - out }}><Head f={f} a={2} y={V ? 150 : 44} size={V ? 66 : 62}>পাঠের পাশে <span style={{ color: GREEN }}>QR কোড</span> — স্ক্যান করো</Head></div>
    </>
  );
}

// several phones in an arc; the camera travels from one to the next with the narration,
// and the matching real UI card floats out of the focused phone
function Arc({ f, len, items, head }: any) {
  const n = items.length;
  const at = items.map((it: any) => Math.round(it.at * len));
  const act = at.reduce((a: number, x: number, i: number) => (f >= x ? i : a), 0);
  const gap = V ? 2.3 : 3.1;
  const xs = items.map((_: any, i: number) => (i - (n - 1) / 2) * gap);
  let cx = xs[0];
  for (let i = 1; i < n; i++) cx = lerp(cx, xs[i], ein(f, at[i] - 4, at[i] + 18));
  const cam = cam3([cx * 0.75, 0.5, V ? 9.4 : 7.6], [cx * 0.85, 0.15, 0], V ? 54 : 34, f, 0.025);
  return (
    <>
      <Stage cam={cam} f={f}>
        {items.map((it: any, i: number) => {
          const s = spring({ frame: f - 2 - i * 5, fps: FPS, config: { damping: 15 } });
          const foc = i === act ? (i === 0 ? 1 : ein(f, at[i], at[i] + 14)) : 0;
          return <Phone3D key={it.rec} rec={it.rec} f={f} play={6} rate={fit(it.rec, len - 10)} pos={[xs[i], -0.1 + (1 - s) * -5, -Math.abs(i - act) * 0.5]} rot={[-0.03, (cx - xs[i]) * 0.12, 0]} scale={V ? 1.3 : 1.28} glow={foc * 0.8} gc={it.c} />;
        })}
        {items.map((it: any, i: number) => {
          if (!it.ui) return null;
          const k = ein(f, at[i] + 10, at[i] + 30), gone = i < act ? ein(f, at[i + 1], at[i + 1] + 10) : 0;
          if (k <= 0 || gone >= 1) return null;
          const w = it.w || 1.9;
          return <Card3D key={i} file={`img/ui-${it.ui}.png`} w={w} ar={arOf(it.ui)} o={k * (1 - gone)} gc={it.c} pos={[xs[i] + lerp(0, (V ? 0.35 : 1.25), k), lerp(0, it.y ?? -0.55, k), lerp(0.1, 1.3, k)]} rot={[0, lerp(0, -0.28, k), lerp(0.1, -0.03, k)]} />;
        })}
        {items.map((it: any, i: number) => <Burst key={i} f={f} at={at[i] + 24} pos={[xs[i] + (V ? 0.35 : 1.25), it.y ?? -0.55, 1.4]} c={it.c} />)}
      </Stage>
      {items.map((it: any, i: number) => <Lbl key={i} cam={cam} p={[xs[i], (V ? 1.85 : 1.75), 0]} o={i === act ? (i === 0 ? ein(f, 8, 20) : ein(f, at[i], at[i] + 12)) : (V ? 0 : 0.45) * ein(f, 8, 20)} c={it.c}>{it.label}</Lbl>)}
      <Head f={f} a={2} y={V ? 150 : 34} size={V ? 66 : 58}>{head}</Head>
    </>
  );
}
const S05 = ({ f, len }: any) => <Arc f={f} len={len} head={<><span style={{ color: SKY }}>ফ্রি অ্যাকাউন্টে</span> নিজের পড়ার ঘর</>} items={[
  { rec: "routine", ui: "routine", w: 1.6, y: -0.3, label: "🗓 রুটিন ও লক্ষ্য", c: SKY, at: 0 }, { rec: "tick", ui: "tick", label: "✓ পাঠ শেষের টিক", c: GREEN, at: 0.4 }, { rec: "progress", ui: "progress", w: 1.7, label: "📈 কতটা এগোলে", c: GOLD, at: 0.65 }]} />;

function S06({ f, len }: any) { // live MCQ → right answer pops out; then a real flashcard flips in 3D
  const sw = Math.round(len * 0.5), wh = ein(f, sw - 6, sw + 10);
  const cam = cam3([lerp(-0.4, V ? 0.2 : 2.6, wh), 0.4, V ? 9.6 : 7.4], [lerp(-0.6, V ? 0.2 : 2.9, wh), 0.1, 0], V ? 54 : 34, f, 0.025);
  const pop = ein(f, 40, 60), flip = interpolate(f, [sw + 30, sw + 52, sw + 90, sw + 112], [0, 1, 1, 2], { ...clamp, easing: Easing.inOut(Easing.cubic) });
  const mp: [number, number, number] = V ? [0, -0.2, -0.3] : [-1.2, -0.1, 0];
  const cp: [number, number, number] = V ? [0, -0.3, 1.4] : [3.4, 0.1, 0.4];
  return (
    <>
      <Stage cam={cam} f={f}>
        <Phone3D rec="mcq" f={f} play={6} rate={fit("mcq", len - 10)} pos={[mp[0], mp[1], mp[2] - (V ? wh * 2 : 0)]} rot={[-0.03, 0.18, 0]} scale={V ? 1.25 : 1.15} glow={0.5 * (1 - wh)} gc={GOLD} />
        {pop > 0 && <Card3D file="img/ui-mcq-ok.png" w={2.3} ar={arOf("mcq-ok")} o={pop * (1 - wh)} gc={GREEN} pos={[mp[0] + lerp(0, V ? 0.2 : 1.5, pop), mp[1] + lerp(0, 0.6, pop), lerp(0.1, 1.2, pop)]} rot={[0, -0.2 * pop, 0.03]} />}
        <Burst f={f} at={58} pos={[mp[0] + (V ? 0.2 : 1.5), mp[1] + 0.6, 1.3]} c={GREEN} />
        <group position={[cp[0], cp[1] + (1 - wh) * (V ? -6 : 0), cp[2]]} rotation={[0.08, Math.PI * flip + Math.sin(f / 30) * 0.08, 0.04]} scale={V ? 1.0 : 1.2}>
          <Card3D file="img/ui-card-front.png" w={2.6} ar={arOf("card-front")} o={wh} gc="#a78bfa" />
          <group rotation={[0, Math.PI, 0]} position={[0, 0, -0.04]}><Card3D file="img/ui-card-back.png" w={2.6} ar={arOf("card-back")} o={wh} gc="#a78bfa" /></group>
        </group>
        {!V && <Phone3D rec="cards" f={f} play={6} rate={fit("cards", len - 10)} pos={[5.6, -0.2, -1.4]} rot={[-0.03, -0.45, 0]} scale={1.0} gc="#a78bfa" />}
      </Stage>
      <Lbl cam={cam} p={[mp[0], mp[1] + 1.95, mp[2]]} o={ein(f, 8, 20) * (1 - wh)} c={GOLD}>⚡ লাইভ MCQ টেস্ট</Lbl>
      <Lbl cam={cam} p={[cp[0], cp[1] + 1.25, cp[2]]} o={ein(f, sw + 10, sw + 22)} c="#a78bfa">🃏 ফ্ল্যাশকার্ড — চাপ দিলেই উল্টে যায়</Lbl>
      <Head f={f} a={2} y={V ? 150 : 34} size={V ? 66 : 58}>প্র্যাকটিস, <span style={{ color: GOLD }}>সাথে সাথে ফল</span></Head>
    </>
  );
}
const S07 = ({ f, len }: any) => <Arc f={f} len={len} head={<>নোট আর <span style={{ color: GREEN }}>মডেল টেস্ট</span></>} items={[
  { rec: "notes", label: "📝 লাইন বেছে নোট", c: "#ffd400", at: 0 }, { rec: "model", ui: "timer", w: 2.3, y: 1.1, label: "⏱ সময় ধরে মডেল টেস্ট", c: GREEN, at: 0.42 }]} />;

function S08({ f, len }: any) { // book mode: the guide opens and pages turn, next to the real book-mode screen
  const cam = cam3([lerp(-0.4, 0.5, ein(f, 0, len)), 0.3, V ? 8.2 : 7.2], [V ? 0 : 0.6, 0, 0], V ? 54 : 34, f, 0.02);
  const open = ein(f, 4, 34), fl = (f - 36) / 28, pg = Math.max(0, Math.floor(fl)), fk = fl - pg;
  const pages = ["img/bp-11.webp", "img/bp-12.webp", "img/bp-13.webp", "img/bp-14.webp", "img/bp-16.webp", "img/bp-20.webp"];
  const cl = (i: number) => pages[Math.max(0, Math.min(pages.length - 1, i))];
  return (
    <>
      <Stage cam={cam} f={f}>
        <HingeBook cover="chemistry" left={fl > 0 && pg > 0 ? cl(pg - 1) : "img/bp-9.webp"} right={fl > 0 ? cl(pg + 1) : cl(0)} flipTex={cl(pg)} open={open} flip={fl > 0 && pg < pages.length - 1 ? Easing.inOut(Easing.cubic)(fk) : 0} pos={V ? [-0.75, 1.4, 0] : [-1.4, -0.1, 0]} rot={[-0.12, 0.2, 0]} scale={V ? 1.05 : 1.1} />
        <Phone3D rec="bookmode" f={f} play={6} rate={fit("bookmode", len - 10)} pos={V ? [0.6, -2.0, 1.4] : [3.4, -0.05, 0.6]} rot={[-0.03, -0.35, 0]} scale={V ? 1.05 : 1.1} glow={0.4} gc={GOLD} />
      </Stage>
      <Head f={f} a={2} y={V ? 150 : 40} size={V ? 66 : 62}><span style={{ color: GOLD }}>বই মোড</span> — ছাপা বইয়ের মতো</Head>
    </>
  );
}

function S09({ f, len }: any) { // fly through a tunnel of guides → all free, always updated
  const t = ein(f, 0, len * 0.8);
  const cam = cam3([0, 0, lerp(14, -10, t)], [0, 0, lerp(4, -30, t)], V ? 62 : 44, f, 0.04);
  const st = (i: number) => ein(f, Math.round(len * (0.32 + i * 0.12)), Math.round(len * (0.32 + i * 0.12)) + 14);
  return (
    <>
      <Stage cam={cam} f={f} floor={false}>
        {Array.from({ length: 48 }).map((_, i) => { const a = i * 0.785 + f / 90, z = 10 - i * 1.1, r = V ? 2.3 : 3.2;
          return <Book key={i} cover={COVERS[i % COVERS.length]} pos={[Math.cos(a) * r * (V ? 0.8 : 1.4), Math.sin(a) * r, z]} rot={[0, a, a * 0.2]} scale={0.8} />; })}
      </Stage>
      <div style={{ position: "absolute", inset: 0, background: "radial-gradient(ellipse at 50% 50%, rgba(1,10,30,.75) 0%, rgba(1,10,30,.2) 40%, transparent 70%)" }} />
      <div style={{ position: "absolute", left: 0, right: 0, top: V ? 760 : 360, textAlign: "center" }}>
        <div style={{ ...T, fontSize: V ? 140 : 150, fontWeight: 800, lineHeight: 1.1, opacity: ein(f, 6, 20), transform: `scale(${0.7 + 0.3 * ein(f, 6, 26)})`, textShadow: "0 8px 0 #0b2f7a, 0 18px 60px rgba(0,0,0,.7)" }}>সব গাইড <span style={{ color: GOLD }}>ফ্রি</span></div>
        <div style={{ display: "flex", flexWrap: "wrap", justifyContent: "center", gap: 22, marginTop: 36, padding: "0 60px" }}>
          {[["↻ নিয়মিত আপডেট", GREEN], ["SSC — ১৬টি বিষয়", SKY], ["HSC — ICT", "#a78bfa"], ["আরও আসছে…", GOLD]].map(([x, c], i) => (
            <div key={x} style={{ opacity: st(i), transform: `translateY(${(1 - st(i)) * 40}px)` }}><Chip c={c}>{x}</Chip></div>))}
        </div>
      </div>
    </>
  );
}

function S10({ f, len }: any) { // CTA: real site on phone + laptop, app or website, share
  const cam = cam3([Math.sin(f / 90) * 0.8, 0.6, V ? 16 : 12], [0, V ? -1.2 : -0.6, 0], V ? 52 : 34, f, 0.015);
  const pop = spring({ frame: f - 6, fps: FPS, config: { damping: 12 } });
  const sh = Math.round(len * 0.38);
  const card = (o: number) => ({ opacity: o, transform: `translateY(${(1 - o) * 30}px)` });
  return (
    <>
      <Stage cam={cam} f={f}>
        <Laptop3D rec="d-ch" f={f} play={0} pos={V ? [-0.9, -5.3, -2] : [-4.6, -2.6, -2]} rot={[0, 0.4, 0]} scale={V ? 0.75 : 0.9} />
        <Phone3D rec="hub" f={f} play={0} pos={V ? [2.0, -4.6, 0] : [4.8, -1.6, 0]} rot={[-0.03, -0.4, 0]} scale={V ? 1.15 : 1.2} gc={GREEN} />
        {COVERS.slice(0, 8).map((c, i) => { const a = f / 140 + (i * Math.PI * 2) / 8; return <Book key={c} cover={c} pos={[Math.sin(a) * (V ? 4 : 7), 2.4 + Math.sin(a * 2) * 0.3, Math.cos(a) * 2 - 5]} rot={[0, -Math.sin(a) * 0.7, 0]} scale={0.8} />; })}
      </Stage>
      <div style={{ position: "absolute", inset: 0, background: "radial-gradient(ellipse at 50% 38%, rgba(1,14,40,.9) 0%, rgba(1,14,40,.55) 40%, transparent 70%)" }} />
      <div style={{ position: "absolute", left: 0, right: 0, top: V ? 300 : 90, textAlign: "center", transform: `scale(${0.85 + 0.15 * pop})`, opacity: Math.min(1, pop), padding: "0 50px" }}>
        <img src={P("logo-dark.png")} style={{ height: V ? 84 : 66 }} />
        <div style={{ ...T, fontSize: V ? 92 : 90, fontWeight: 800, marginTop: 18, lineHeight: 1.2, textShadow: "0 6px 0 #0b2f7a, 0 18px 50px rgba(0,0,0,.6)" }}>গাইড শুরু করো <span style={{ color: GOLD }}>আজই</span></div>
        <div style={{ display: "flex", flexDirection: V ? "column" : "row", gap: 22, justifyContent: "center", alignItems: "center", marginTop: 30 }}>
          <div style={{ ...card(ein(f, 16, 30)), ...T, fontSize: V ? 46 : 42, fontWeight: 700, padding: "14px 38px", borderRadius: 999, background: BLUE, boxShadow: `0 0 50px ${BLUE}, 0 0 0 3px #8db4ff inset` }}>🌐 aiuniversitybd.com/guides</div>
          <div style={{ ...card(ein(f, 26, 40)), ...T, fontSize: V ? 46 : 42, fontWeight: 700, padding: "14px 38px", borderRadius: 999, background: "rgba(34,197,94,.16)", border: `3px solid ${GREEN}` }}>📱 অ্যাপ — Android ও iPhone</div>
        </div>
        <div style={{ ...card(ein(f, sh, sh + 16)), marginTop: V ? 60 : 40, display: "inline-flex", flexDirection: "column", alignItems: "center", gap: 10, padding: "18px 44px", borderRadius: 28, background: "rgba(1,14,40,.7)", border: `2px solid ${GOLD}88` }}>
          <div style={{ ...T, fontSize: V ? 52 : 46, fontWeight: 800, color: GOLD }}>↗ বন্ধুদের সাথে শেয়ার করো</div>
          <div style={{ ...T, fontSize: V ? 34 : 30, fontWeight: 500, color: "#dbe6ff" }}>ওরাও যেন পিছিয়ে না পড়ে</div>
        </div>
      </div>
    </>
  );
}

const MAP: Record<string, React.FC<any>> = { "01": S01, "02": S02, "03": S03, "04": S04, "05": S05, "06": S06, "07": S07, "08": S08, "09": S09, "10": S10 };
const SFX: Record<string, [string, number][]> = { "01": [["whoosh2", 0], ["hit", 31]], "02": [["whoosh", 0], ["rise", 40], ["sparkle", 88], ["hit", 105], ["chime", 182]], "03": [["whoosh2", 0], ["whoosh", 60]],
  "04": [["whoosh", 0], ["tap", 96], ["sparkle", 100], ["rise", 140]], "05": [["whoosh2", 0], ["sparkle", 30], ["whoosh", 92], ["sparkle", 116], ["whoosh", 150], ["sparkle", 175]],
  "06": [["whoosh", 0], ["sparkle", 58], ["whoosh2", 128], ["tap", 162]], "07": [["whoosh2", 0], ["whoosh", 96], ["sparkle", 120]], "08": [["whoosh", 0], ["whoosh2", 40], ["whoosh2", 68], ["whoosh2", 96]], "09": [["rise", 0], ["sparkle", 90]], "10": [["hit", 4], ["chime", 120]] };

// whip cut: the scene arrives and leaves with a fast slide + horizontal motion blur
function SceneWrap({ s }: any) {
  const f = useCurrentFrame(), C = MAP[s.id];
  const inK = 1 - ein(f, 0, XF), outK = interpolate(f, [s.len, s.len + XF], [0, 1], { ...clamp, easing: Easing.in(Easing.cubic) });
  const dx = inK * W * 0.22 - outK * W * 0.22, blur = (inK + outK) * 46;
  const o = Math.min(1 - inK * 0.7, 1 - outK * 0.7);
  const id = "mb" + s.id;
  return (
    <AbsoluteFill style={{ opacity: o }}>
      <svg width="0" height="0" style={{ position: "absolute" }}><filter id={id} x="-10%" y="0" width="120%" height="100%"><feGaussianBlur stdDeviation={`${blur} 0`} /></filter></svg>
      <AbsoluteFill style={{ transform: `translateX(${dx}px)`, filter: blur > 0.5 ? `url(#${id})` : undefined }}>
        <C f={f} len={s.len} />
      </AbsoluteFill>
      {s.id !== "10" && s.id !== "01" && <Sub f={f} len={s.len} text={s.t} />}
    </AbsoluteFill>
  );
}

// shared with Film3 (v3 cinematic cut): sizes, fonts, textures, and the 3D scenes
export function useStage() {
  const cfg = useVideoConfig(); W = cfg.width; H = cfg.height; V = H > W;
  useFonts(); preloadTex();
  const [ready, setReady] = React.useState(texDone);
  React.useEffect(() => { if (!texDone) texWait.push(() => setReady(true)); else setReady(true); }, []);
  React.useEffect(() => { if (ready && texHandle !== null) { const h = texHandle; texHandle = null; requestAnimationFrame(() => requestAnimationFrame(() => continueRender(h))); } }, [ready]);
  return ready;
}
export const SC: Record<string, React.FC<any>> = { S02, S04, S05, S06, S07, S08, S10 };
export { Sub, Head, Chip, T, ein, clamp, lerp, P, GOLD, SKY, GREEN, NAVY, BLUE, XF, FPS, Phone3D, Laptop3D, Stage, cam3, Lbl, Book, COVERS, Burst, fit };

export const Film: React.FC = () => {
  const cfg = useVideoConfig();
  const ready = useStage();
  const f = useCurrentFrame(), { durationInFrames } = cfg;
  const last = SCENES[SCENES.length - 1];
  const leak = SCENES.reduce((m, s) => Math.max(m, 1 - Math.min(1, Math.abs(f - s.from - XF / 2) / 10)), 0);
  return (
    <AbsoluteFill style={{ background: `radial-gradient(ellipse at 50% 35%, #0a2a6e 0%, #031437 45%, #010a1e 100%)` }}>
      <Audio src={P("music.mp3")} volume={(fr) => interpolate(fr, [0, 30, durationInFrames - 75, durationInFrames - 5], [0, 0.18, 0.18, 0], clamp)} />
      {ready && SCENES.map((s) => (
        <Sequence key={s.id} from={s.from} durationInFrames={s.len + XF} name={"s" + s.id}>
          <SceneWrap s={s} />
          <Sequence from={LEAD}><Audio src={P(`vo/${s.id}.mp3`)} volume={1} /></Sequence>
          {(SFX[s.id] || []).map(([n, at], i) => <Sequence key={i} from={at}><Audio src={P(`sfx/${n}.mp3`)} volume={n === "hit" ? 0.4 : 0.28} /></Sequence>)}
        </Sequence>
      ))}
      <div style={{ position: "absolute", inset: 0, pointerEvents: "none", mixBlendMode: "screen", opacity: leak * 0.55, background: `radial-gradient(ellipse at ${20 + (f % 60)}% 30%, rgba(255,190,90,.9) 0%, rgba(255,120,40,.35) 30%, transparent 60%)` }} />
      <div style={{ position: "absolute", left: V ? 0 : 50, right: V ? 0 : undefined, textAlign: V ? "center" : "left", top: V ? 60 : 40, opacity: f > SCENES[2].from && f < last.from ? 0.85 : 0 }}><img src={P("logo-dark.png")} style={{ height: V ? 48 : 40 }} /></div>
      <div style={{ position: "absolute", inset: -40, backgroundImage: `url(${P("grain.png")})`, backgroundSize: "512px 512px", backgroundPosition: `${(f * 37) % 512}px ${(f * 53) % 512}px`, opacity: 0.07, mixBlendMode: "overlay", pointerEvents: "none" }} />
      <div style={{ position: "absolute", inset: 0, pointerEvents: "none", background: "radial-gradient(ellipse at 50% 50%, transparent 58%, rgba(0,0,0,.5) 100%)" }} />
    </AbsoluteFill>
  );
};
