// School Partner film (AI University, 2026-12-11) — real three.js 3D (phones, book, blocks, panels) + Bangla DOM overlays.
// Voice: free fish clone of Maksud (scripts/schoolp_make.py → public/schoolp/main/vo, src/schoolp/durs.json).
// Local: npx remotion studio src/schoolp/index.ts · Cloud: scripts/schoolp_cloud.py (aiu-render kind=schoolp comp=SchoolPartner).
import React, { useMemo } from "react";
import { AbsoluteFill, Audio, Sequence, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig, Easing, delayRender, continueRender } from "remotion";
import { ThreeCanvas } from "@remotion/three";
import { useThree } from "@react-three/fiber";
import * as THREE from "three";
import DURS from "./durs.json";
import SCRIPT from "./script.json";

const FPS = 30, W = 1920, H = 1080, LEAD = 8, TAIL = 16, XF = 10, END = 84;
const NAVY = "#011835", BLUE = "#0050ed", SKY = "#5e97ff", GOLD = "#f5b83d", GREEN = "#22c55e";
const P = (f: string) => staticFile(`schoolp/promo-v1/${f}`);
const D: Record<string, number> = DURS as any;
const LINES: { id: string; t: string }[] = (SCRIPT as any).lines;

export const SCENES = (() => {
  let at = 0;
  return LINES.map((l) => {
    const len = Math.round(D[l.id] * FPS) + LEAD + TAIL + (l.id === "12" ? END : 0);
    const s = { id: l.id, t: l.t, from: at, len };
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

const TEX_FILES = ["img/flow-page-v1.webp", "img/flow-scan-result-v1.webp", "img/academy.webp", "img/library.webp", "img/tests.webp", "img/kids.webp",
  "img/vf40.jpg", "img/vf150.jpg", "img/vf210.jpg", "img/banner.webp"];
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

function Panel({ file, w = 3.2, pos = [0, 0, 0], rot = [0, 0, 0], edge = SKY, glow = 0.4, opacity = 1 }: any) {
  const t = useTex(file), h = w * 9 / 16;
  return (
    <group position={pos} rotation={rot}>
      <mesh position={[0, 0, -0.03]}><boxGeometry args={[w + 0.09, h + 0.09, 0.05]} /><meshStandardMaterial color="#0c1730" metalness={0.6} roughness={0.35} emissive={edge} emissiveIntensity={glow * 0.35} /></mesh>
      <mesh>{<planeGeometry args={[w, h]} />}{t && <meshBasicMaterial map={t} toneMapped={false} transparent opacity={opacity} />}</mesh>
    </group>
  );
}

function Floor({ y = -1.7, op = 0.32 }) {
  const grid = useMemo(() => { const g = new THREE.GridHelper(60, 60, SKY, "#1c3f86"); (g.material as any).transparent = true; (g.material as any).opacity = op; return g; }, [op]);
  return (
    <group>
      <primitive object={grid} position={[0, y, 0]} />
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, y - 0.01, 0]}><planeGeometry args={[80, 80]} /><meshStandardMaterial color="#03122e" roughness={0.9} /></mesh>
    </group>
  );
}

function Dust({ f, n = 260 }: { f: number; n?: number }) {
  const geo = useMemo(() => {
    const a = new Float32Array(n * 3); let s = 7;
    const r = () => ((s = (s * 16807) % 2147483647) / 2147483647);
    for (let i = 0; i < n; i++) { a[i * 3] = (r() - 0.5) * 22; a[i * 3 + 1] = (r() - 0.3) * 9; a[i * 3 + 2] = (r() - 0.8) * 16; }
    const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.BufferAttribute(a, 3)); return g;
  }, [n]);
  return <points geometry={geo} rotation={[0, f * 0.0015, 0]} position={[0, Math.sin(f / 90) * 0.15, 0]}><pointsMaterial color="#9cc0ff" size={0.035} transparent opacity={0.7} blending={THREE.AdditiveBlending} depthWrite={false} toneMapped={false} /></points>;
}

function Lights({ warm = false }) {
  return (
    <>
      <ambientLight intensity={warm ? 0.35 : 0.55} />
      <directionalLight position={[4, 6, 6]} intensity={warm ? 1.2 : 1.6} color={warm ? "#ffd9a0" : "#ffffff"} />
      <pointLight position={[-5, 2, 3]} intensity={30} color={BLUE} distance={18} />
      <pointLight position={[5, -1, 2]} intensity={14} color={GOLD} distance={14} />
    </>
  );
}

function Stage({ cam, f, warm, children, floor = true }: any) {
  return (
    <ThreeCanvas width={W} height={H} gl={{ antialias: true, alpha: true }} style={{ position: "absolute", inset: 0 }}>
      <CamRig c={cam} />
      <fog attach="fog" args={["#020f2b", 9, 30]} />
      <Lights warm={warm} />
      {floor && <Floor />}
      <Dust f={f} />
      {children}
    </ThreeCanvas>
  );
}

// ---------- 2D pieces ----------
const T: React.CSSProperties = { fontFamily: "Anek, 'Noto Sans Bengali', sans-serif", color: "#fff" };
function Head({ f, a = 6, children, size = 78, y = 120, x, align = "center", color = "#fff" }: any) {
  const t = ein(f, a, a + 16);
  return (
    <div style={{ ...T, position: "absolute", top: y, left: x ?? 0, right: x == null ? 0 : undefined, textAlign: align, fontSize: size, fontWeight: 800, lineHeight: 1.18, color,
      opacity: t, transform: `translateY(${(1 - t) * 36}px)`, textShadow: "0 6px 30px rgba(0,10,40,.65)", fontVariationSettings: '"wdth" 110' }}>{children}</div>
  );
}
function Sub({ f, len, text }: { f: number; len: number; text: string }) {
  const o = ein(f, 4, 14) * (1 - ein(f, len - 6, len));
  return (
    <div style={{ position: "absolute", left: 0, right: 0, bottom: 54, display: "flex", justifyContent: "center", opacity: o }}>
      <div style={{ ...T, fontSize: 34, fontWeight: 500, padding: "12px 28px", borderRadius: 16, background: "rgba(1,14,40,.72)", border: "1px solid rgba(120,160,255,.25)", maxWidth: 1500, textAlign: "center", lineHeight: 1.35 }}>{text}</div>
    </div>
  );
}
function Chip({ children, c = SKY, style }: any) {
  return <div style={{ ...T, display: "inline-flex", alignItems: "center", gap: 12, fontSize: 30, fontWeight: 700, padding: "12px 26px", borderRadius: 999, background: "rgba(8,30,80,.78)", border: `2px solid ${c}`, boxShadow: `0 0 30px ${c}55`, ...style }}>{children}</div>;
}
function Label({ x, y, o, k, name, c }: any) {
  return (
    <div style={{ position: "absolute", left: x, top: y, transform: `translate(-50%,-100%) translateY(${(1 - o) * 20}px)`, opacity: o, textAlign: "center", ...T }}>
      <div style={{ fontSize: 46, fontWeight: 800, color: c, textShadow: `0 0 24px ${c}88` }}>{k}</div>
      <div style={{ fontSize: 28, fontWeight: 600, whiteSpace: "nowrap", background: "rgba(1,14,40,.7)", padding: "4px 14px", borderRadius: 10 }}>{name}</div>
    </div>
  );
}

// ---------- scenes ----------
function S01({ f, len }: any) { // hook: open book at night, a glowing question
  const t = f / len;
  const cam: Cam = { pos: [lerp(0.6, 0, t), lerp(2.4, 1.6, t), lerp(8.4, 6.2, t)], look: [0, -0.3, 0], fov: 32 };
  const left = useTex("img/flow-page-v1.webp");
  const pageGeo = useMemo(() => { const g = new THREE.PlaneGeometry(1.62, 2.12, 24, 1); const p = g.attributes.position; for (let i = 0; i < p.count; i++) { const x = p.getX(i); p.setZ(i, Math.sin((x + 0.81) / 1.62 * Math.PI) * 0.08); } return g; }, []);
  const q = spring({ frame: f - 30, fps: FPS, config: { damping: 9 } }), wob = Math.sin(f / 7) * 6;
  return (
    <>
      <Stage cam={cam} f={f} warm>
        <pointLight position={[-1.5, 2.4, 1.5]} intensity={18 + Math.sin(f / 4) * 1.2} color="#ffb85c" distance={7} />
        <group rotation={[-1.15, 0, 0]} position={[0, -0.9, 0]}>
          <mesh position={[0, 0, -0.07]}><boxGeometry args={[3.5, 2.36, 0.1]} /><meshStandardMaterial color="#123a8c" roughness={0.6} /></mesh>
          <mesh geometry={pageGeo} position={[-0.83, 0, 0]}><meshStandardMaterial color="#f4ecd8" roughness={0.95} side={THREE.DoubleSide} /></mesh>
          <mesh geometry={pageGeo} position={[0.83, 0, 0]}>{left && <meshStandardMaterial map={left} roughness={0.9} side={THREE.DoubleSide} />}</mesh>
        </group>
      </Stage>
      <div style={{ position: "absolute", left: 0, right: 0, top: 150, textAlign: "center", ...T, fontSize: 260, fontWeight: 800, color: GOLD,
        transform: `scale(${q}) rotate(${wob}deg)`, opacity: Math.min(1, q), textShadow: `0 0 60px ${GOLD}, 0 0 120px #ff9b2f88` }}>?</div>
      <Head f={f} a={4} y={70} size={64}>সন্ধ্যায় পড়তে বসেছে… <span style={{ color: GOLD }}>অঙ্কটা আটকে গেল</span></Head>
      <Head f={f} a={Math.round(len * 0.55)} y={820} size={70}>এখন জিজ্ঞেস করবে কাকে?</Head>
    </>
  );
}

function S02({ f, len }: any) { // the answer is in the phone
  const t = ein(f, 0, 40);
  const cam: Cam = { pos: [0, 0.3, 8], look: [0, 0.1, 0], fov: 32 };
  const flare = interpolate(f, [26, 38, 70], [0, 1, 0.25], clamp);
  return (
    <>
      <div style={{ position: "absolute", inset: 0, background: `radial-gradient(circle at 50% 48%, rgba(94,151,255,${0.55 * flare}), transparent 45%)` }} />
      <Stage cam={cam} f={f}>
        <Phone screen="img/academy.webp" pos={[0, lerp(-1.4, 0.05, t), lerp(-14, 0, t)]} rot={[lerp(0.5, -0.05, t), lerp(Math.PI * 2.2, 0.18, t), 0]} scale={1.05} glow={flare} />
      </Stage>
      <Head f={f} a={22} y={70} size={70}>উত্তর এখন <span style={{ color: SKY }}>হাতের ফোনেই</span></Head>
    </>
  );
}

function S03({ f, len }: any) { // reveal: program title + fan of phones
  const t = ein(f, 0, 30), fan = ein(f, 14, 46);
  const cam: Cam = { pos: [0.6, 0.4, 9.2], look: [1.2, 0.1, 0], fov: 32 };
  const stamp = spring({ frame: f - 40, fps: FPS, config: { damping: 11, stiffness: 160 } });
  return (
    <>
      <Stage cam={cam} f={f}>
        <Phone screen="img/library.webp" pos={[lerp(3, 2.1, fan), 0, -1.2]} rot={[0, lerp(-0.2, 0.42, fan), lerp(0, 0.12, fan)]} scale={0.95} />
        <Phone screen="img/tests.webp" pos={[lerp(3, 4.6, fan), 0, -1.2]} rot={[0, lerp(-0.2, -0.5, fan), lerp(0, -0.12, fan)]} scale={0.95} />
        <Phone screen="img/academy.webp" pos={[lerp(0, 3.35, t), 0.05, lerp(0, 0.4, t)]} rot={[-0.05, lerp(0.18, -0.12, t) + Math.sin(f / 40) * 0.04, 0]} scale={1.08} glow={0.3} />
      </Stage>
      <div style={{ position: "absolute", left: 130, top: 250, width: 900, opacity: ein(f, 10, 26), transform: `translateX(${(1 - ein(f, 10, 30)) * -60}px)` }}>
        <img src={P("logo-dark.png")} style={{ height: 70, marginBottom: 34 }} />
        <div style={{ ...T, fontSize: 104, fontWeight: 800, lineHeight: 1.05, textShadow: `0 4px 0 #0b2f7a, 0 8px 0 #082560, 0 14px 40px rgba(0,0,0,.6)` }}>স্কুল পার্টনার<br />প্রোগ্রাম</div>
        <div style={{ ...T, fontSize: 46, fontWeight: 600, marginTop: 26, color: "#cfe0ff" }}>আপনার স্কুলে ডিজিটাল ক্লাসরুম</div>
        <div style={{ display: "inline-block", marginTop: 30, transform: `scale(${stamp}) rotate(-4deg)`, ...T, fontSize: 54, fontWeight: 800, color: NAVY,
          background: `linear-gradient(180deg,#ffd979,${GOLD})`, padding: "12px 34px", borderRadius: 18, boxShadow: `0 0 50px ${GOLD}99, 0 10px 0 #b67a12` }}>সম্পূর্ণ ফ্রি</div>
      </div>
    </>
  );
}

const TIERS = [
  { k: "১–৫", n: "কিডস", c: "#f59e0b" }, { k: "৬–৮", n: "একাডেমি", c: "#22c55e" }, { k: "৯–১০", n: "মিশন এসএসসি", c: "#38bdf8" },
  { k: "১১–১২", n: "এইচএসসি", c: "#a78bfa" }, { k: "ভর্তি", n: "ভর্তি প্রস্তুতি", c: "#f43f5e" },
];
function S04({ f, len }: any) { // staircase of classes
  const t = f / len;
  const cam: Cam = { pos: [lerp(-2.2, 1.6, t), lerp(3.4, 2.6, t), 11], look: [0, 0.2, 0], fov: 34 };
  const blocks = TIERS.map((b, i) => {
    const s = spring({ frame: f - 8 - i * 9, fps: FPS, config: { damping: 13 } });
    const h = 0.7 + i * 0.6, x = -4 + i * 2;
    return { ...b, i, s, h, x };
  });
  return (
    <>
      <Stage cam={cam} f={f}>
        {blocks.map((b) => (
          <group key={b.i} position={[b.x, -1.7 + (b.h * b.s) / 2, 0]} scale={[1, Math.max(0.001, b.s), 1]}>
            <mesh><boxGeometry args={[1.6, b.h, 1.6]} /><meshStandardMaterial color={b.c} roughness={0.35} metalness={0.15} emissive={b.c} emissiveIntensity={0.18} /></mesh>
            <mesh position={[0, b.h / 2 + 0.006, 0]} rotation={[-Math.PI / 2, 0, 0]}><planeGeometry args={[1.6, 1.6]} /><meshBasicMaterial color="#ffffff" transparent opacity={0.18} toneMapped={false} /></mesh>
          </group>
        ))}
      </Stage>
      {blocks.map((b) => { const p = proj(cam, [b.x, -1.7 + b.h * b.s + 0.15, 0]); return <Label key={b.i} x={p.x} y={p.y} o={ein(f, 18 + b.i * 9, 30 + b.i * 9)} k={b.k} name={b.n} c={b.c} />; })}
      <Head f={f} a={2} y={60} size={66}>প্রথম থেকে দ্বাদশ শ্রেণি, <span style={{ color: GOLD }}>সাথে ভর্তি প্রস্তুতি</span></Head>
    </>
  );
}

function S05({ f, len }: any) { // scan: page → phone → lesson
  const pageT = useTex("img/flow-page-v1.webp");
  const cam: Cam = { pos: [0, 3.6, 6.4], look: [0, -0.6, 0], fov: 34 };
  const rise = ein(f, 0, 22), sweep = interpolate(f, [16, 52], [-1, 1], clamp), mix = ein(f, 54, 64);
  const ok = spring({ frame: f - 62, fps: FPS, config: { damping: 10 } });
  return (
    <>
      <Stage cam={cam} f={f}>
        <mesh rotation={[-Math.PI / 2, 0, 0.12]} position={[-1.3, -1.66, -0.7]}><planeGeometry args={[2.6, 3.4]} />{pageT && <meshStandardMaterial map={pageT} roughness={0.9} />}</mesh>
        <mesh rotation={[-Math.PI / 2, 0, 0.12]} position={[-1.3 + Math.sin(0.12) * sweep * 1.6, -1.6, -0.7 + sweep * 1.6]} ><planeGeometry args={[2.7, 0.04]} /><meshBasicMaterial color="#4ade80" toneMapped={false} transparent opacity={sweep > -1 && mix < 1 ? 0.95 : 0} /></mesh>
        <Phone screen="img/flow-page-v1.webp" screen2="img/flow-scan-result-v1.webp" mix={mix} pos={[1.7, lerp(-2.6, 0.05, rise), 1.2]} rot={[-0.55, -0.32, 0.06]} scale={1.05} glow={mix * 0.6} />
      </Stage>
      <div style={{ position: "absolute", left: 760, top: 470, transform: `scale(${ok})`, opacity: Math.min(1, ok), ...T }}>
        <Chip c={GREEN}><span style={{ color: GREEN, fontSize: 40 }}>✓</span> অধ্যায় পাওয়া গেছে</Chip>
      </div>
      <Head f={f} a={2} y={60} size={68}>বইয়ের পাতার ছবি তুললেই <span style={{ color: "#4ade80" }}>খুলে যায় পাঠ</span></Head>
    </>
  );
}

function S06({ f, len }: any) { // video classes carousel
  const r = interpolate(f, [0, len], [0.55, -0.35]);
  const cam: Cam = { pos: [0, 0.5, 10.5], look: [0, 0.1, 0], fov: 32 };
  const files = ["img/vf40.jpg", "img/vf150.jpg", "img/vf210.jpg"];
  const R = 6.4;
  return (
    <>
      <Stage cam={cam} f={f}>
        <group position={[0, 0.05, -R + 0.6]} rotation={[0, r, 0]}>
          {files.map((fl, i) => { const a = (i - 1) * 0.6; return <Panel key={i} file={fl} w={3.7} pos={[Math.sin(a) * R, 0, Math.cos(a) * R]} rot={[0, a, 0]} glow={0.5} />; })}
        </group>
      </Stage>
      <Head f={f} a={2} y={60} size={66}>বোর্ডে এঁকে বোঝানো <span style={{ color: SKY }}>ছোট ভিডিও ক্লাস</span></Head>
      <div style={{ position: "absolute", left: 0, right: 0, top: 790, textAlign: "center", opacity: ein(f, 20, 34) }}><Chip c={GOLD}>এনসিটিবি বইয়ের অধ্যায় ধরে</Chip></div>
    </>
  );
}

function S07({ f, len }: any) { // AI teacher + khata check
  const cam: Cam = { pos: [0, 0.4, 9], look: [0, 0, 0], fov: 32 };
  const q = "ত্বরণ মানে কী?", a = "সময়ের সাথে বেগ যে হারে বাড়ে বা কমে, সেটাই ত্বরণ। একক মিটার/সেকেন্ড²।";
  const qn = Math.floor(interpolate(f, [8, 26], [0, q.length], clamp)), an = Math.floor(interpolate(f, [34, 80], [0, a.length], clamp));
  const k = ein(f, Math.round(len * 0.45), Math.round(len * 0.45) + 18);
  const marks = [["ক", "১/১"], ["খ", "২/২"], ["গ", "২/৩"], ["ঘ", "৩/৪"]];
  const card: React.CSSProperties = { position: "absolute", top: 250, width: 720, borderRadius: 34, padding: 34, boxShadow: "0 40px 80px rgba(0,0,0,.55), 0 0 0 1px rgba(255,255,255,.08)" };
  return (
    <>
      <Stage cam={cam} f={f} />
      <div style={{ position: "absolute", inset: 0, perspective: 1600 }}>
        <div style={{ ...card, left: 150, background: "linear-gradient(180deg,#0f2552,#0a1a3c)", transform: `rotateY(${lerp(28, 14, ein(f, 0, 30))}deg) translateY(${Math.sin(f / 30) * 8}px)`, opacity: ein(f, 0, 14) }}>
          <div style={{ ...T, fontSize: 30, fontWeight: 700, color: SKY, marginBottom: 22 }}>🤖 এআই শিক্ষক · পদার্থবিজ্ঞান</div>
          <div style={{ display: "flex", justifyContent: "flex-end" }}><div style={{ ...T, fontSize: 36, background: BLUE, padding: "14px 24px", borderRadius: "22px 22px 6px 22px" }}>{q.slice(0, qn) || " "}</div></div>
          {an > 0 && <div style={{ ...T, fontSize: 34, lineHeight: 1.45, marginTop: 22, background: "rgba(255,255,255,.08)", padding: "16px 24px", borderRadius: "22px 22px 22px 6px" }}>{a.slice(0, an)}</div>}
        </div>
        <div style={{ ...card, right: 150, background: "#fbf7ec", transform: `rotateY(${lerp(-40, -14, k)}deg) translateX(${(1 - k) * 200}px) translateY(${Math.sin(f / 33) * 8}px)`, opacity: k }}>
          <div style={{ ...T, color: NAVY, fontSize: 30, fontWeight: 700, marginBottom: 14 }}>📝 খাতা চেক · সৃজনশীল</div>
          {[0, 1, 2, 3, 4, 5].map((i) => <div key={i} style={{ height: 3, background: "#c9d6ef", margin: "26px 0", width: `${88 - (i % 3) * 14}%` }} />)}
          <div style={{ display: "flex", gap: 14, marginTop: 10 }}>
            {marks.map(([m, s], i) => { const p = spring({ frame: f - Math.round(len * 0.45) - 16 - i * 6, fps: FPS, config: { damping: 9 } }); return (
              <div key={m} style={{ ...T, color: "#c81e1e", border: "3px solid #c81e1e", borderRadius: 14, padding: "6px 14px", fontSize: 30, fontWeight: 800, transform: `scale(${p}) rotate(-6deg)` }}>{m} {s}</div>); })}
          </div>
          <div style={{ ...T, color: "#c81e1e", fontSize: 64, fontWeight: 800, position: "absolute", right: 36, top: 70, transform: `scale(${spring({ frame: f - Math.round(len * 0.45) - 44, fps: FPS, config: { damping: 8 } })}) rotate(-10deg)` }}>৮/১০</div>
        </div>
      </div>
      <Head f={f} a={2} y={60} size={64}>না বুঝলে <span style={{ color: SKY }}>এআই শিক্ষক</span> · খাতার ছবিতেই <span style={{ color: GOLD }}>নম্বর</span></Head>
    </>
  );
}

function S08({ f, len }: any) { // question bank + progress
  const t = f / len;
  const cam: Cam = { pos: [lerp(-1, 0.6, t), 1.6, 9.4], look: [0, 0, 0], fov: 32 };
  const hs = [0.8, 1.2, 1.0, 1.7, 2.1, 2.6];
  return (
    <>
      <Stage cam={cam} f={f}>
        {hs.map((h, i) => { const s = spring({ frame: f - 10 - i * 5, fps: FPS, config: { damping: 14 } }); return (
          <mesh key={i} position={[-4.2 + i * 0.85, -1.7 + (h * s) / 2, 0.4]} scale={[1, Math.max(0.001, s), 1]}><boxGeometry args={[0.55, h, 0.55]} /><meshStandardMaterial color={i === 5 ? GREEN : SKY} emissive={i === 5 ? GREEN : BLUE} emissiveIntensity={0.3} roughness={0.3} /></mesh>); })}
        <Phone screen="img/tests.webp" pos={[2.6, 0, 0.2]} rot={[-0.04, -0.35 + Math.sin(f / 35) * 0.05, 0.02]} scale={1.05} glow={0.3} />
      </Stage>
      <div style={{ position: "absolute", left: 220, top: 230, display: "flex", flexDirection: "column", gap: 18 }}>
        {["প্রশ্নব্যাংক", "মডেল টেস্ট", "প্রগ্রেস রিপোর্ট"].map((x, i) => <div key={x} style={{ opacity: ein(f, 12 + i * 10, 24 + i * 10), transform: `translateX(${(1 - ein(f, 12 + i * 10, 24 + i * 10)) * -40}px)` }}><Chip c={[SKY, GOLD, GREEN][i]}>{x}</Chip></div>)}
      </div>
      <Head f={f} a={Math.round(len * 0.5)} y={60} size={60}>কোথায় দুর্বল, ধরা পড়ে <span style={{ color: GREEN }}>পরীক্ষার আগেই</span></Head>
    </>
  );
}

function S09({ f, len }: any) { // teachers
  const t = f / len;
  const cam: Cam = { pos: [lerp(1.4, -0.6, t), 0.8, lerp(10, 8.6, t)], look: [0, 0.4, 0], fov: 32 };
  const half = Math.round(len * 0.55), q = ein(f, half, half + 18);
  return (
    <>
      <Stage cam={cam} f={f}>
        <Panel file="img/vf150.jpg" w={5.2} pos={[0, 0.85, -1]} rot={[0, -0.12, 0]} glow={0.6} edge={GOLD} />
      </Stage>
      <div style={{ position: "absolute", left: 0, right: 0, top: 770, display: "flex", justifyContent: "center", gap: 22, opacity: 1 - q }}>
        {["একাডেমির সব ক্লাস", "এআই ও ডিজিটাল দক্ষতা", "প্রশ্নব্যাংক থেকে প্রশ্ন"].map((x, i) => <div key={x} style={{ opacity: ein(f, 14 + i * 9, 26 + i * 9), transform: `translateY(${(1 - ein(f, 14 + i * 9, 26 + i * 9)) * 30}px)` }}><Chip c={GOLD}>{x}</Chip></div>)}
      </div>
      <Head f={f} a={2} y={50} size={64}><span style={{ color: GOLD }}>শিক্ষকরাও</span> পান সব ক্লাস আর প্রশিক্ষণ</Head>
      <div style={{ position: "absolute", left: 0, right: 0, top: 765, textAlign: "center", opacity: q, transform: `translateY(${(1 - q) * 24}px)`, ...T, fontSize: 50, fontWeight: 700 }}>
        শিক্ষকের জায়গা কেউ নেয় না — <span style={{ color: SKY }}>এটা ক্লাসের পরে পড়ার সঙ্গী</span>
      </div>
    </>
  );
}

const STEPS = ["আবেদন", "যাচাই", "অনুমোদন", "শিক্ষার্থীর তালিকা"];
function S10({ f, len }: any) { // 4 steps → 1 year free
  const cam: Cam = { pos: [0, 4.4, 9.5], look: [0, -1, -1], fov: 34 };
  const prog = interpolate(f, [8, len * 0.62], [0, 3], clamp);
  const tiles = STEPS.map((n, i) => ({ n, i, x: -4.5 + i * 3, z: -i * 0.6 }));
  const seg = Math.min(2, Math.floor(prog)), fr = prog - seg, a = tiles[seg], b = tiles[Math.min(3, seg + 1)];
  const ox = lerp(a.x, b.x, fr), oz = lerp(a.z, b.z, fr), oy = -1.2 + Math.abs(Math.sin(fr * Math.PI)) * 0.9;
  const fin = spring({ frame: f - Math.round(len * 0.66), fps: FPS, config: { damping: 11 } });
  return (
    <>
      <Stage cam={cam} f={f}>
        {tiles.map((t) => { const lit = prog >= t.i - 0.05; return (
          <mesh key={t.i} position={[t.x, -1.6, t.z]}><boxGeometry args={[2.3, 0.18, 1.5]} /><meshStandardMaterial color={lit ? "#1d4ed8" : "#132447"} emissive={lit ? SKY : "#000000"} emissiveIntensity={lit ? 0.55 : 0} roughness={0.3} /></mesh>); })}
        <mesh position={[ox, oy, oz]}><sphereGeometry args={[0.26, 32, 32]} /><meshBasicMaterial color={GOLD} toneMapped={false} /></mesh>
        <pointLight position={[ox, oy + 0.3, oz]} intensity={10} color={GOLD} distance={5} />
      </Stage>
      {tiles.map((t) => { const p = proj(cam, [t.x, -1.45, t.z]); const o = ein(f, 4 + t.i * 6, 16 + t.i * 6); return (
        <div key={t.i} style={{ position: "absolute", left: p.x, top: p.y - 26, transform: "translate(-50%,-100%)", opacity: o, ...T, textAlign: "center", textShadow: "0 3px 14px #000" }}>
          <div style={{ fontSize: 40, fontWeight: 800, color: prog >= t.i - 0.05 ? GOLD : "#8fa8d8" }}>{bn(t.i + 1)}</div>
          <div style={{ fontSize: 32, fontWeight: 700, whiteSpace: "nowrap" }}>{t.n}</div>
        </div>); })}
      <div style={{ position: "absolute", left: 0, right: 0, top: 150, display: "flex", justifyContent: "center", opacity: Math.min(1, fin), transform: `scale(${0.6 + 0.4 * fin})` }}>
        <div style={{ ...T, textAlign: "center", padding: "34px 70px", borderRadius: 34, background: "linear-gradient(160deg,#0b3aa8,#011835)", border: `3px solid ${GOLD}`, boxShadow: `0 0 80px ${GOLD}77` }}>
          <div style={{ fontSize: 40, fontWeight: 600, color: "#cfe0ff" }}>তালিকার সবাই পায়</div>
          <div style={{ fontSize: 104, fontWeight: 800, color: GOLD, lineHeight: 1.1 }}>১ বছর ফ্রি অ্যাক্সেস</div>
        </div>
      </div>
      <div style={{ opacity: 1 - Math.min(1, fin) }}><Head f={f} a={2} y={60} size={62}>চার ধাপে শুরু</Head></div>
    </>
  );
}

function S11({ f, len }: any) { // gate banner + QR join
  const t = f / len;
  const cam: Cam = { pos: [lerp(-0.8, 0.2, t), 0.3, lerp(10.4, 8.2, t)], look: [0, 0.45, 0], fov: 32 };
  const ph = ein(f, Math.round(len * 0.42), Math.round(len * 0.42) + 20);
  const join = spring({ frame: f - Math.round(len * 0.7), fps: FPS, config: { damping: 10 } });
  return (
    <>
      <Stage cam={cam} f={f}>
        <Panel file="img/banner.webp" w={6.4} pos={[-0.4, 0.1, -1.5]} rot={[0, 0.1, 0]} glow={0.2} />
      </Stage>
      <div style={{ position: "absolute", right: 210, top: 330, transform: `translateY(${(1 - ph) * 500}px) rotate(-6deg)`, opacity: ph }}>
        <div style={{ width: 300, padding: 26, borderRadius: 40, background: "#0b1020", boxShadow: "0 40px 90px rgba(0,0,0,.6), 0 0 0 2px #2a3550" }}>
          <div style={{ background: "#fff", borderRadius: 18, padding: 16, position: "relative", overflow: "hidden" }}>
            <img src={P("img/qr.png")} style={{ width: "100%", display: "block" }} />
            <div style={{ position: "absolute", left: 0, right: 0, height: 4, background: "#22c55e", boxShadow: "0 0 18px #22c55e", top: `${(Math.sin(f / 6) * 0.5 + 0.5) * 100}%` }} />
          </div>
          <div style={{ ...T, textAlign: "center", fontSize: 26, marginTop: 14, color: "#cfe0ff" }}>কিউআর স্ক্যান</div>
        </div>
      </div>
      <div style={{ position: "absolute", right: 170, top: 250, transform: `scale(${join})`, opacity: Math.min(1, join) }}><Chip c={GREEN}><span style={{ color: GREEN }}>✓</span> শিক্ষার্থী যোগ দিল</Chip></div>
      <Head f={f} a={2} y={60} size={62}>স্কুলের নাম আর <span style={{ color: GOLD }}>কিউআর কোডসহ ব্যানার</span></Head>
    </>
  );
}

function S12({ f, len }: any) { // CTA
  const cam: Cam = { pos: [0, 0.6, 10], look: [0, 0.2, 0], fov: 32 };
  const o = (i: number) => f / 120 + (i * Math.PI * 2) / 3;
  const scr = ["img/kids.webp", "img/academy.webp", "img/tests.webp"];
  const pop = spring({ frame: f - 6, fps: FPS, config: { damping: 12 } });
  return (
    <>
      <Stage cam={cam} f={f}>
        {scr.map((s, i) => <Phone key={i} screen={s} pos={[Math.sin(o(i)) * 6.2, 0.1, Math.cos(o(i)) * 1.6 - 3]} rot={[0, -Math.sin(o(i)) * 0.6, 0]} scale={0.9} />)}
      </Stage>
      <div style={{ position: "absolute", inset: 0, background: "radial-gradient(ellipse at 50% 50%, rgba(1,14,40,.86) 0%, rgba(1,14,40,.55) 38%, transparent 62%)" }} />
      <div style={{ position: "absolute", left: 0, right: 0, top: 200, textAlign: "center", transform: `scale(${0.85 + 0.15 * pop})`, opacity: Math.min(1, pop) }}>
        <img src={P("logo-dark.png")} style={{ height: 84 }} />
        <div style={{ ...T, fontSize: 112, fontWeight: 800, marginTop: 26, textShadow: `0 6px 0 #0b2f7a, 0 18px 50px rgba(0,0,0,.6)` }}>আজই আবেদন করুন</div>
        <div style={{ display: "inline-block", marginTop: 30, ...T, fontSize: 52, fontWeight: 700, padding: "16px 44px", borderRadius: 999, background: BLUE, boxShadow: `0 0 60px ${BLUE}, 0 0 0 3px #8db4ff inset`, fontFamily: "Anek, sans-serif" }}>aiuniversitybd.com/school-partner</div>
        <div style={{ ...T, fontSize: 36, fontWeight: 600, marginTop: 34, color: "#cfe0ff", opacity: ein(f, 20, 34) }}>কোনো ফি নেই · কোনো লুকানো খরচ নেই</div>
        <div style={{ ...T, fontSize: 32, fontWeight: 600, marginTop: 14, color: GOLD, opacity: ein(f, 30, 44) }}>স্কুল · মাদ্রাসা · কলেজ — গ্রাম থেকে শহর</div>
      </div>
    </>
  );
}

const MAP: Record<string, React.FC<any>> = { "01": S01, "02": S02, "03": S03, "04": S04, "05": S05, "06": S06, "07": S07, "08": S08, "09": S09, "10": S10, "11": S11, "12": S12 };
const SFX: Record<string, [string, number]> = { "02": ["whoosh2", 14], "03": ["rise", 0], "05": ["tap", 52], "07": ["sparkle", 30], "10": ["chime", -1], "11": ["whoosh", 0], "12": ["hit", 4] };

function SceneWrap({ s }: any) {
  const f = useCurrentFrame(), C = MAP[s.id];
  const o = Math.min(ein(f, 0, XF), 1 - interpolate(f, [s.len, s.len + XF], [0, 1], clamp));
  const vo = s.id === "12" ? null : null;
  return (
    <AbsoluteFill style={{ opacity: o }}>
      <C f={f} len={s.len} />
      {s.id !== "12" && <Sub f={f} len={s.len} text={s.t} />}
      {vo}
    </AbsoluteFill>
  );
}

export const Film: React.FC = () => {
  useFonts(); preloadTex();
  const [ready, setReady] = React.useState(texDone);
  React.useEffect(() => { if (!texDone) texWait.push(() => setReady(true)); else setReady(true); }, []);
  React.useEffect(() => { if (ready && texHandle !== null) { const h = texHandle; texHandle = null; requestAnimationFrame(() => requestAnimationFrame(() => continueRender(h))); } }, [ready]);
  const f = useCurrentFrame(), { durationInFrames } = useVideoConfig();
  return (
    <AbsoluteFill style={{ background: `radial-gradient(ellipse at 50% 35%, #0a2a6e 0%, #031437 45%, #010a1e 100%)` }}>
      <Audio src={P("music.mp3")} volume={(fr) => interpolate(fr, [0, 30, durationInFrames - 75, durationInFrames - 5], [0, 0.17, 0.17, 0], clamp)} />
      {ready && SCENES.map((s) => (
        <Sequence key={s.id} from={s.from} durationInFrames={s.len + XF} name={"s" + s.id}>
          <SceneWrap s={s} />
          <Sequence from={LEAD}><Audio src={P(`vo/${s.id}.mp3`)} volume={1} /></Sequence>
          {SFX[s.id] && <Sequence from={SFX[s.id][1] < 0 ? Math.round(s.len * 0.66) : SFX[s.id][1]}><Audio src={P(`sfx/${SFX[s.id][0]}.mp3`)} volume={0.35} /></Sequence>}
        </Sequence>
      ))}
      <div style={{ position: "absolute", left: 50, top: 40, opacity: f > 20 && f < SCENES[11].from ? 0.85 : 0 }}><img src={P("logo-dark.png")} style={{ height: 40 }} /></div>
      <div style={{ position: "absolute", inset: 0, pointerEvents: "none", background: "radial-gradient(ellipse at 50% 50%, transparent 60%, rgba(0,0,0,.45) 100%)" }} />
    </AbsoluteFill>
  );
};
