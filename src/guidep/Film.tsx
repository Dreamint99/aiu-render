// AI University guides promo film (2026-12-13) — three.js 3D books, guide pages, phones + Bangla overlays.
// Voice: free fish clone (academy reference) — scripts/guidep_make.py → public/guidep/promo-v1/vo, src/guidep/durs.json.
// Local stills: node scripts/guidep_stills.mjs · Cloud: scripts/guidep_cloud.py (aiu-render kind=guidep comp=GuidesPromo).
import React, { useMemo } from "react";
import { AbsoluteFill, Audio, Sequence, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig, Easing, delayRender, continueRender } from "remotion";
import { ThreeCanvas } from "@remotion/three";
import { useThree } from "@react-three/fiber";
import * as THREE from "three";
import DURS from "./durs.json";
import SCRIPT from "./script.json";

const FPS = 30, W = 1920, H = 1080, LEAD = 8, TAIL = 16, XF = 10, END = 84;
const NAVY = "#011835", BLUE = "#0050ed", SKY = "#5e97ff", GOLD = "#f5b83d", GREEN = "#22c55e";
const P = (f: string) => staticFile(`guidep/promo-v1/${f}`);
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
const TEX_FILES = [...COVERS.map((c) => `img/cv-${c}.webp`), "img/pg-lesson.webp", "img/pg-tips.webp", "img/pg-marked.webp", "img/pg-mcq.webp", "img/pg-cq.webp", "img/pg-map.webp",
  "img/scan-view.webp", "img/vid-rot.webp", "img/ph-hub.jpg", "img/ph-read.jpg", "img/ph-book.jpg", "img/ph-pdf.jpg", "img/lap-read.jpg", "img/vid-30.jpg"];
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

// ---------- scenes ----------
function S01({ f, len }: any) { // hook: heavy pile of plain guides, money + time flying away
  const t = f / len;
  const cam: Cam = { pos: [lerp(1.2, -0.4, t), lerp(2.2, 1.6, t), lerp(9, 7.4, t)], look: [0, -0.6, 0], fov: 32 };
  const pile = [0, 1, 2, 3, 4, 5, 6];
  return (
    <>
      <Stage cam={cam} f={f} warm>
        <pointLight position={[-1.5, 2.6, 2]} intensity={16} color="#ffb85c" distance={8} />
        {pile.map((i) => { const s = spring({ frame: f - i * 4, fps: FPS, config: { damping: 12 } }); return (
          <mesh key={i} position={[Math.sin(i * 2.1) * 0.12, -1.55 + i * 0.27 + (1 - s) * 3, 0]} rotation={[0, i * 0.37, 0]}>
            <boxGeometry args={[1.9, 0.25, 2.6]} /><meshStandardMaterial color={["#5b4636", "#3b4a5a", "#6a2f2f", "#3f5a3a", "#55415e", "#7a6a3a", "#304a6a"][i]} roughness={0.8} />
          </mesh>); })}
      </Stage>
      {["টাকা", "সময়", "টাকা", "সময়", "টাকা"].map((x, i) => { const a = ein(f, 14 + i * 7, 60 + i * 7); return (
        <div key={i} style={{ position: "absolute", left: 560 + i * 190, top: 640 - a * 300 - (i % 2) * 40, ...T, fontSize: 64, fontWeight: 800, color: x === "টাকা" ? GOLD : "#ff7b6b", opacity: a * (1 - ein(f, 60 + i * 7, 80 + i * 7)), transform: `rotate(${(i - 2) * 12 + a * 30}deg)`, textShadow: "0 0 30px rgba(0,0,0,.6)" }}>{x}</div>); })}
      <Head f={f} a={4} y={80} size={70}>ভালো গাইড খুঁজতে খুঁজতে…</Head>
      <Head f={f} a={Math.round(len * 0.45)} y={820} size={74}><span style={{ color: GOLD }}>সময় যায়, টাকাও যায়</span></Head>
    </>
  );
}

function S02({ f, len }: any) { // reveal: real covers fly into an arc + FREE stamp
  const cam: Cam = { pos: [0, 0.2, 9.6], look: [0, 0.05, 0], fov: 32 };
  const n = COVERS.length;
  const stamp = spring({ frame: f - Math.round(len * 0.5), fps: FPS, config: { damping: 10, stiffness: 170 } });
  return (
    <>
      <Stage cam={cam} f={f}>
        {COVERS.map((c, i) => {
          const s = spring({ frame: f - 2 - i * 3, fps: FPS, config: { damping: 15 } });
          const a = (i - (n - 1) / 2) * 0.235 + Math.sin(f / 70) * 0.05, R = 6.2;
          return <Book key={c} cover={c} pos={[Math.sin(a) * R * s, -0.55 + Math.abs(i - (n - 1) / 2) * 0.05 + (1 - s) * -4, Math.cos(a) * R - R - 1.2 + (1 - s) * -6]} rot={[0, -a * 0.9 + (1 - s) * 3, 0]} scale={1.45} />;
        })}
      </Stage>
      <div style={{ position: "absolute", left: 0, right: 0, top: 70, textAlign: "center", opacity: ein(f, 8, 22) }}>
        <img src={P("logo-dark.png")} style={{ height: 64 }} />
        <div style={{ ...T, fontSize: 96, fontWeight: 800, marginTop: 14, textShadow: "0 6px 0 #0b2f7a, 0 16px 44px rgba(0,0,0,.6)" }}>এসে গেছে <span style={{ color: GOLD }}>AI University গাইড</span></div>
      </div>
      <div style={{ position: "absolute", left: 0, right: 0, top: 820, display: "flex", justifyContent: "center", opacity: Math.min(1, stamp) }}>
        <div style={{ transform: `scale(${stamp}) rotate(-4deg)`, ...T, fontSize: 70, fontWeight: 800, color: NAVY, background: `linear-gradient(180deg,#ffd979,${GOLD})`, padding: "12px 46px", borderRadius: 22, boxShadow: `0 0 60px ${GOLD}aa, 0 10px 0 #b67a12` }}>পুরোপুরি ফ্রি</div>
      </div>
    </>
  );
}

const CLASSES = [
  { k: "৬ষ্ঠ", c: "#22c55e", now: false }, { k: "৭ম", c: "#14b8a6", now: false }, { k: "৮ম", c: "#38bdf8", now: false },
  { k: "৯ম–১০ম", c: GOLD, now: true, n: "এসএসসি" }, { k: "একাদশ–দ্বাদশ", c: "#a78bfa", now: false, n: "এইচএসসি" },
];
function S03({ f, len }: any) { // staircase of classes, books on top
  const t = f / len;
  const cam: Cam = { pos: [lerp(-2.4, 1.4, t), lerp(3.2, 2.5, t), 11.5], look: [0, 0.3, 0], fov: 34 };
  const blocks = CLASSES.map((b, i) => ({ ...b, i, s: spring({ frame: f - 6 - i * 8, fps: FPS, config: { damping: 13 } }), h: 0.5 + i * 0.4, x: -4.4 + i * 2.2 }));
  return (
    <>
      <Stage cam={cam} f={f}>
        {blocks.map((b) => (
          <group key={b.i}>
            <group position={[b.x, -1.7 + (b.h * b.s) / 2, 0]} scale={[1, Math.max(0.001, b.s), 1]}>
              <mesh><boxGeometry args={[1.8, b.h, 1.6]} /><meshStandardMaterial color={b.c} roughness={0.35} metalness={0.15} emissive={b.c} emissiveIntensity={b.now ? 0.45 : 0.12} transparent opacity={b.now ? 1 : 0.78} /></mesh>
            </group>
            {b.now && <Book cover="chemistry" pos={[b.x, -1.7 + b.h * b.s + 0.62, 0.1]} rot={[0, -0.35 + Math.sin(f / 30) * 0.15, 0]} scale={0.78 * b.s} glow={0.7} />}
          </group>
        ))}
      </Stage>
      {blocks.map((b) => { const p = proj(cam, [b.x, -1.7 + b.h * b.s + (b.now ? 1.5 : 0.15), 0]); const o = ein(f, 16 + b.i * 8, 28 + b.i * 8); return (
        <div key={b.i} style={{ position: "absolute", left: p.x, top: p.y, transform: `translate(-50%,-100%) translateY(${(1 - o) * 20}px)`, opacity: o, textAlign: "center", ...T }}>
          <div style={{ fontSize: 44, fontWeight: 800, color: b.c, textShadow: `0 0 24px ${b.c}88`, whiteSpace: "nowrap" }}>{b.k}</div>
          {b.n && <div style={{ fontSize: 26, fontWeight: 600, color: "#dbe6ff" }}>{b.n}</div>}
          <div style={{ display: "inline-block", marginTop: 6, fontSize: 24, fontWeight: 700, padding: "4px 14px", borderRadius: 999, background: b.now ? GREEN : "rgba(255,255,255,.12)", color: b.now ? "#052e16" : "#cfe0ff" }}>{b.now ? "এখনই পড়ো" : "আসছে"}</div>
        </div>); })}
      <Head f={f} a={2} y={40} size={62}>সব শ্রেণির গাইড, <span style={{ color: GOLD }}>ধাপে ধাপে</span></Head>
    </>
  );
}

const INSIDE = [["সহজ ব্যাখ্যা", SKY], ["সমাধান করা উদাহরণ", GREEN], ["মনে রাখার কৌশল", GOLD], ["কোথায় সবাই ভুল করে", "#ff7b6b"]];
function S04({ f, len }: any) { // open book, pages
  const t = f / len;
  const cam: Cam = { pos: [lerp(2.4, 1.2, t), lerp(3.6, 2.6, t), lerp(7.6, 6.4, t)], look: [1.3, -0.3, 0], fov: 34 };
  const open = ein(f, 0, 26);
  return (
    <>
      <Stage cam={cam} f={f}>
        <OpenBook left="img/pg-lesson.webp" right="img/pg-tips.webp" pos={[1.6, -0.35 + (1 - open) * -2, 0]} rot={[-1.05 + open * 0.2, 0, -0.06]} scale={1.3} flip={interpolate(f, [len * 0.5, len * 0.75], [0, 1], clamp)} />
      </Stage>
      <div style={{ position: "absolute", left: 110, top: 260, display: "flex", flexDirection: "column", gap: 22 }}>
        {INSIDE.map(([x, c], i) => <Pill key={x} c={c} o={ein(f, 14 + i * 14, 26 + i * 14)}>{x}</Pill>)}
      </div>
      <Head f={f} a={2} y={60} size={62}>প্রতিটি পাঠ <span style={{ color: SKY }}>খুলে বোঝানো</span></Head>
    </>
  );
}

function S05({ f, len }: any) { // MCQ / CQ / model test — three pages fan out
  const cam: Cam = { pos: [0, 0.3, 9], look: [0, 0, 0], fov: 32 };
  const items = [["img/pg-mcq.webp", "বোর্ড ধাঁচের MCQ", SKY], ["img/pg-cq.webp", "সৃজনশীলের নমুনা উত্তর", GOLD], ["img/pg-map.webp", "সময় ধরে মডেল টেস্ট", GREEN]];
  return (
    <>
      <Stage cam={cam} f={f}>
        {items.map(([fl], i) => { const s = spring({ frame: f - 4 - i * Math.round(len * 0.22), fps: FPS, config: { damping: 14 } }); const x = (i - 1) * 3.1; return (
          <Sheet key={i} file={fl} w={2.5} pos={[x * s, -0.25 + (1 - s) * -3, -0.4 - Math.abs(i - 1) * 0.5]} rot={[0, -(i - 1) * 0.32 + Math.sin(f / 50 + i) * 0.03, (i - 1) * -0.03]} opacity={Math.min(1, s * 1.4)} />); })}
      </Stage>
      {items.map(([, n, c], i) => { const o = ein(f, 14 + i * Math.round(len * 0.22), 26 + i * Math.round(len * 0.22)); const p = proj(cam, [(i - 1) * 3.1, 1.62, -0.4 - Math.abs(i - 1) * 0.5]); return (
        <div key={i} style={{ position: "absolute", left: p.x, top: p.y, transform: "translate(-50%,-100%)", opacity: o }}><Chip c={c as string}>{n}</Chip></div>); })}
      <Head f={f} a={2} y={40} size={58}>উত্তর আর ব্যাখ্যাসহ <span style={{ color: GOLD }}>প্রশ্ন আর প্র্যাকটিস</span></Head>
    </>
  );
}

function S06({ f, len }: any) { // marked textbook hard page
  const t = f / len;
  const cam: Cam = { pos: [lerp(-1.4, -0.6, t), lerp(0.3, 0.1, t), lerp(10.2, 8.8, t)], look: [-0.9, -0.05, 0], fov: 32 };
  const hl = ein(f, 18, 50);
  return (
    <>
      <Stage cam={cam} f={f} warm>
        <Sheet file="img/pg-marked.webp" w={2.35} pos={[0.2, -0.25, 0]} rot={[-0.08, -0.18, 0.02]} curl={0.08} />
        <mesh position={[0.05 + (hl - 0.5) * 0.16, 0.1, 0.06]} rotation={[-0.08, -0.18, 0.02]}><planeGeometry args={[1.95 * hl, 0.13]} /><meshBasicMaterial color="#ffd400" transparent opacity={0.38} toneMapped={false} /></mesh>
      </Stage>
      <div style={{ position: "absolute", left: 120, top: 300, display: "flex", flexDirection: "column", gap: 22 }}>
        {[["আসল পাঠ্যবইয়ের পাতা", SKY], ["গুরুত্বপূর্ণ লাইনে দাগ", GOLD], ["পাশে সহজ ব্যাখ্যা", GREEN]].map(([x, c], i) => <Pill key={x} c={c} o={ein(f, 20 + i * 12, 32 + i * 12)}>{x}</Pill>)}
      </div>
      <Head f={f} a={2} y={60} size={62}>কঠিন পাতা? <span style={{ color: GOLD }}>দাগ দিয়ে বোঝানো</span></Head>
    </>
  );
}

function S07({ f, len }: any) { // HERO: scan the QR beside a lesson → video class plays
  const pageY = -1.65;
  const k1 = ein(f, 0, 30);                                   // camera settles over the page
  const rise = ein(f, 26, 56);                                // phone rises over the QR
  const scan = interpolate(f, [56, 92], [0, 1], clamp);       // scan line sweep
  const found = spring({ frame: f - 92, fps: FPS, config: { damping: 10 } });
  const turn = ein(f, 104, 134);                              // phone turns landscape, comes to camera
  const mix = ein(f, 120, 136);
  const cam: Cam = { pos: [lerp(0.4, 0.2, k1), lerp(5.4, 3.2, k1) + turn * -2.4, lerp(4.6, 5.4, k1) + turn * 1.2], look: [lerp(0, 0.4, k1), lerp(-1.4, -0.8, k1) + turn * 0.9, 0], fov: 34 };
  const qr: [number, number, number] = [-0.02, pageY + 0.02, -1.47];
  const php: [number, number, number] = [lerp(lerp(1.6, -0.02, rise), 0.4, turn), lerp(lerp(-3.4, -0.35, rise), 0.2, turn), lerp(lerp(0.5, -1.47, rise), 1.2, turn)];
  const phr: [number, number, number] = [lerp(-Math.PI / 2 + 0.06, 0, turn), 0, lerp(0, Math.PI / 2, turn)];
  const qp = proj(cam, qr), pp = proj(cam, [php[0], php[1] + 0.2, php[2]]);
  const play = ein(f, 140, 150), pulse = 1 + Math.sin(f / 5) * 0.06;
  return (
    <>
      <Stage cam={cam} f={f}>
        <Sheet file="img/pg-lesson.webp" w={3.4} pos={[-0.25, pageY, -0.1]} rot={[-Math.PI / 2, 0, 0.05]} curl={0.03} />
        <mesh position={[qr[0], pageY + 0.03, qr[2]]} rotation={[-Math.PI / 2, 0, 0]}><ringGeometry args={[0.28, 0.33, 48]} /><meshBasicMaterial color={GREEN} transparent opacity={(1 - turn) * (0.4 + Math.sin(f / 4) * 0.3) * ein(f, 20, 30)} toneMapped={false} /></mesh>
        <Phone screen="img/scan-view.webp" screen2="img/vid-rot.webp" mix={mix} pos={php} rot={phr} scale={lerp(0.85, 1.55, turn)} glow={found * 0.6 + mix * 0.3} />
      </Stage>
      {scan > 0 && scan < 1 && <div style={{ position: "absolute", left: pp.x - 90, width: 180, top: pp.y - 150 + scan * 260, height: 5, background: GREEN, boxShadow: `0 0 24px ${GREEN}` }} />}
      <div style={{ position: "absolute", left: qp.x + 180, top: qp.y - 260, transform: `scale(${found})`, opacity: Math.min(1, found) * (1 - turn) }}>
        <Chip c={GREEN}><span style={{ color: GREEN, fontSize: 40 }}>✓</span> পাঠ পাওয়া গেছে</Chip>
      </div>
      <div style={{ position: "absolute", left: 0, right: 0, top: 470, display: "flex", justifyContent: "center", opacity: play * (1 - ein(f, 175, 190)) }}>
        <div style={{ width: 130, height: 130, borderRadius: "50%", background: "rgba(255,255,255,.92)", display: "grid", placeItems: "center", transform: `scale(${pulse})`, boxShadow: "0 0 60px rgba(255,255,255,.6)" }}>
          <div style={{ width: 0, height: 0, borderTop: "28px solid transparent", borderBottom: "28px solid transparent", borderLeft: `46px solid ${BLUE}`, marginLeft: 12 }} />
        </div>
      </div>
      <div style={{ position: "absolute", left: 0, right: 0, top: 840, display: "flex", justifyContent: "center", opacity: ein(f, 150, 166) }}><Chip c={GOLD}>▶ সেই পাঠের ভিডিও ক্লাস</Chip></div>
      <Head f={f} a={2} y={56} size={64}>পাঠের পাশে <span style={{ color: GREEN }}>QR কোড</span> — স্ক্যান করো</Head>
    </>
  );
}

function S08({ f, len }: any) { // three ways: PDF · website · app
  const cam: Cam = { pos: [0, 0.6, 11], look: [0, 0.2, 0], fov: 32 };
  const a = (i: number) => spring({ frame: f - 4 - i * 12, fps: FPS, config: { damping: 14 } });
  const dl = (f % 40) / 40;
  return (
    <>
      <Stage cam={cam} f={f}>
        <group position={[-4.4, -0.1 + (1 - a(0)) * -3, 0]} rotation={[0, 0.35 + Math.sin(f / 40) * 0.08, 0]}><Book cover="chemistry" scale={1.25} glow={0.4} /></group>
        <group position={[0, 0.35 + (1 - a(1)) * -3, -0.6]}>
          <Panel file="img/lap-read.jpg" w={3.9} ar={1.6} rot={[-0.06, 0, 0]} glow={0.5} />
          <mesh position={[0, -1.36, 0.55]} rotation={[1.35, 0, 0]}><boxGeometry args={[4.2, 2.4, 0.08]} /><meshStandardMaterial color="#1c2233" metalness={0.7} roughness={0.3} /></mesh>
        </group>
        <Phone screen="img/ph-book.jpg" pos={[4.3, 0.05 + (1 - a(2)) * -3, 0.2]} rot={[-0.04, -0.38 + Math.sin(f / 36) * 0.06, 0.03]} scale={1.05} glow={0.25} />
      </Stage>
      {[["ফ্রি PDF ডাউনলোড", GOLD, -4.4], ["ওয়েবসাইটে পড়ো", SKY, 0], ["অ্যাপে পড়ো", GREEN, 4.3]].map(([n, c, x], i) => { const p = proj(cam, [x as number, 1.85, 0]); return (
        <div key={i} style={{ position: "absolute", left: p.x, top: p.y, transform: "translate(-50%,-100%)", opacity: ein(f, 14 + i * 12, 26 + i * 12) }}><Chip c={c as string}>{n}</Chip></div>); })}
      {(() => { const p = proj(cam, [-3.1, 1.1, 0]); return <div style={{ position: "absolute", left: p.x - 24, top: p.y - 80 + dl * 60, ...T, fontSize: 60, color: GOLD, opacity: Math.sin(dl * Math.PI) * ein(f, 20, 30), textShadow: `0 0 24px ${GOLD}` }}>⬇</div>; })()}
      <Head f={f} a={2} y={36} size={58}>যেভাবে খুশি পড়ো — <span style={{ color: GOLD }}>লগইন ছাড়াই</span></Head>
    </>
  );
}

function S09({ f, len }: any) { // free account extras
  const t = f / len;
  const cam: Cam = { pos: [lerp(-1, 0.6, t), 0.8, 9.4], look: [0, 0.1, 0], fov: 32 };
  return (
    <>
      <Stage cam={cam} f={f}>
        <Phone screen="img/ph-read.jpg" pos={[2.0, -0.05, 0.9]} rot={[-0.04, -0.4 + Math.sin(f / 35) * 0.05, 0.02]} scale={1.15} glow={0.3} />
        <Phone screen="img/ph-hub.jpg" pos={[4.0, -0.1, -0.6]} rot={[-0.04, -0.55, 0.04]} scale={1.0} />
      </Stage>
      <div style={{ position: "absolute", left: 170, top: 250, display: "flex", flexDirection: "column", gap: 20 }}>
        {[["পড়ার প্ল্যান ও রুটিন", SKY], ["লাইভ MCQ টেস্ট", GOLD], ["ফ্ল্যাশকার্ড", "#a78bfa"], ["প্রগ্রেস — ওয়েব ও অ্যাপে একসাথে", GREEN]].map(([x, c], i) => <Pill key={x} c={c} o={ein(f, 10 + i * 12, 22 + i * 12)}>{x}</Pill>)}
      </div>
      <Head f={f} a={2} y={60} size={62}><span style={{ color: SKY }}>ফ্রি অ্যাকাউন্টে</span> আরও বেশি</Head>
    </>
  );
}

function S10({ f, len }: any) { // CTA
  const cam: Cam = { pos: [0, 0.6, 11], look: [0, 0.1, 0], fov: 32 };
  const pop = spring({ frame: f - 6, fps: FPS, config: { damping: 12 } });
  const mid = Math.round(len * 0.42);
  return (
    <>
      <Stage cam={cam} f={f}>
        {COVERS.slice(0, 8).map((c, i) => { const a = f / 140 + (i * Math.PI * 2) / 8; return <Book key={c} cover={c} pos={[Math.sin(a) * 6.4, -0.2 + Math.sin(a * 2) * 0.3, Math.cos(a) * 2 - 3.4]} rot={[0, -Math.sin(a) * 0.7 + Math.PI * 0.0, 0]} scale={0.85} />; })}
      </Stage>
      <div style={{ position: "absolute", inset: 0, background: "radial-gradient(ellipse at 50% 50%, rgba(1,14,40,.9) 0%, rgba(1,14,40,.6) 40%, transparent 66%)" }} />
      <div style={{ position: "absolute", left: 0, right: 0, top: 170, textAlign: "center", transform: `scale(${0.85 + 0.15 * pop})`, opacity: Math.min(1, pop) }}>
        <img src={P("logo-dark.png")} style={{ height: 80 }} />
        <div style={{ ...T, fontSize: 50, fontWeight: 600, marginTop: 26, color: "#cfe0ff" }}>এনসিটিবি ২০২৬ বই ধরে · প্রতিটি উত্তর যাচাই করা</div>
        <div style={{ ...T, fontSize: 112, fontWeight: 800, marginTop: 18, textShadow: "0 6px 0 #0b2f7a, 0 18px 50px rgba(0,0,0,.6)", opacity: ein(f, mid - 20, mid) }}>গাইড পড়ো <span style={{ color: GOLD }}>ফ্রিতে</span></div>
        <div style={{ display: "inline-block", marginTop: 30, ...T, fontSize: 56, fontWeight: 700, padding: "16px 48px", borderRadius: 999, background: BLUE, boxShadow: `0 0 60px ${BLUE}, 0 0 0 3px #8db4ff inset`, opacity: ein(f, mid, mid + 14) }}>aiuniversitybd.com/guides</div>
        <div style={{ ...T, fontSize: 34, fontWeight: 600, marginTop: 30, color: GOLD, opacity: ein(f, mid + 14, mid + 30) }}>ওয়েবসাইট · Android ও iPhone অ্যাপ</div>
      </div>
    </>
  );
}

const MAP: Record<string, React.FC<any>> = { "01": S01, "02": S02, "03": S03, "04": S04, "05": S05, "06": S06, "07": S07, "08": S08, "09": S09, "10": S10 };
const SFX: Record<string, [string, number]> = { "02": ["rise", 0], "04": ["whoosh2", 4], "07": ["tap", 92], "08": ["whoosh", 2], "10": ["hit", 4] };

function SceneWrap({ s }: any) {
  const f = useCurrentFrame(), C = MAP[s.id];
  const o = Math.min(ein(f, 0, XF), 1 - interpolate(f, [s.len, s.len + XF], [0, 1], clamp));
  return (
    <AbsoluteFill style={{ opacity: o }}>
      <C f={f} len={s.len} />
      {s.id !== "10" && <Sub f={f} len={s.len} text={s.t} />}
    </AbsoluteFill>
  );
}

export const Film: React.FC = () => {
  useFonts(); preloadTex();
  const [ready, setReady] = React.useState(texDone);
  React.useEffect(() => { if (!texDone) texWait.push(() => setReady(true)); else setReady(true); }, []);
  React.useEffect(() => { if (ready && texHandle !== null) { const h = texHandle; texHandle = null; requestAnimationFrame(() => requestAnimationFrame(() => continueRender(h))); } }, [ready]);
  const f = useCurrentFrame(), { durationInFrames } = useVideoConfig();
  const last = SCENES[SCENES.length - 1];
  return (
    <AbsoluteFill style={{ background: `radial-gradient(ellipse at 50% 35%, #0a2a6e 0%, #031437 45%, #010a1e 100%)` }}>
      <Audio src={P("music.mp3")} volume={(fr) => interpolate(fr, [0, 30, durationInFrames - 75, durationInFrames - 5], [0, 0.17, 0.17, 0], clamp)} />
      {ready && SCENES.map((s) => (
        <Sequence key={s.id} from={s.from} durationInFrames={s.len + XF} name={"s" + s.id}>
          <SceneWrap s={s} />
          <Sequence from={LEAD}><Audio src={P(`vo/${s.id}.mp3`)} volume={1} /></Sequence>
          {SFX[s.id] && <Sequence from={SFX[s.id][1]}><Audio src={P(`sfx/${SFX[s.id][0]}.mp3`)} volume={0.35} /></Sequence>}
        </Sequence>
      ))}
      <div style={{ position: "absolute", left: 50, top: 40, opacity: f > 20 && f < last.from && (f < SCENES[1].from || f > SCENES[2].from) ? 0.85 : 0 }}><img src={P("logo-dark.png")} style={{ height: 40 }} /></div>
      <div style={{ position: "absolute", inset: 0, pointerEvents: "none", background: "radial-gradient(ellipse at 50% 50%, transparent 60%, rgba(0,0,0,.45) 100%)" }} />
    </AbsoluteFill>
  );
};
