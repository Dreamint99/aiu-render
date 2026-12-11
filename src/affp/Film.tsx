// Affiliate film (AI University, 2026-12-11) — cinematic: letterbox, grain, light leaks, real three.js 3D (gold coin, chain link,
// network, lifetime tunnel, coin rain, coupon, wallet) + kinetic typography (Galada / Anek wide / Bebas / Tiro) instead of subtitles.
// Voice: free fish clone of Maksud (scripts/affp_make.py). Cloud: scripts/affp_cloud.py (aiu-render kind=affp comp=AffiliateFilm).
import React, { useMemo } from "react";
import { AbsoluteFill, Audio, Img, Sequence, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig, Easing, delayRender, continueRender } from "remotion";
import { ThreeCanvas } from "@remotion/three";
import { useThree } from "@react-three/fiber";
import * as THREE from "three";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";
import DURS from "./durs.json";
import SCRIPT from "./script.json";

const FPS = 30, W = 1920, H = 1080, LEAD = 10, TAIL = 16, XF = 12;
const EXTRA: Record<string, number> = { "01": 60, "02": 20, "03": 40, "04": 22, "05": 30, "06": 22, "07": 16, "08": 22, "09": 20, "10": 24, "11": 110 };
const GOLD = "#f5c451", GOLD2 = "#ffde8a", BLUE = "#3b82f6", SKY = "#7fb2ff", INK = "#01040d";
const P = (f: string) => staticFile(`affp/promo-v2/${f}`);
const D: Record<string, number> = DURS as any;
const LINES: { id: string; t: string }[] = (SCRIPT as any).lines;
export const SCENES = (() => { let at = 0; return LINES.map((l) => { const len = Math.round(D[l.id] * FPS) + LEAD + TAIL + (EXTRA[l.id] || 0); const s = { id: l.id, from: at, len }; at += len; return s; }); })();
export const totalFrames = () => SCENES.reduce((a, s) => a + s.len, 0) + XF;

// ---------- assets gate: fonts first (canvas textures draw with them) ----------
const FONTS: [string, string, string?][] = [["Anek", "fonts/AnekBangla.ttf", "100 800"], ["Galada", "fonts/Galada-Regular.ttf"], ["Bebas", "fonts/BebasNeue-Regular.ttf"], ["Tiro", "fonts/TiroBangla-Regular.ttf"]];
let gateOnce = false, gateDone = false, gateHandle: number | null = null; const gateWait: (() => void)[] = [];
function gate() {
  if (gateOnce || typeof document === "undefined") return; gateOnce = true;
  const h = delayRender("fonts", { timeoutInMilliseconds: 60000 });
  Promise.all(FONTS.map(([n, u, w]) => new FontFace(n, `url(${staticFile(u)})`, (w ? { weight: w, stretch: "75% 125%" } : {}) as any).load().then((ff) => document.fonts.add(ff)).catch(() => {})))
    .then(() => { gateDone = true; gateHandle = h; gateWait.splice(0).forEach((f) => f()); });
}

// ---------- helpers ----------
const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const EO = Easing.bezier(0.16, 1, 0.3, 1);
const ein = (f: number, a: number, b: number) => interpolate(f, [a, b], [0, 1], { ...clamp, easing: EO });
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const sp = (f: number, d = 12, s = 120) => spring({ frame: f, fps: FPS, config: { damping: d, stiffness: s } });

type Cam = { pos: [number, number, number]; look: [number, number, number]; fov: number };
function CamRig({ c }: { c: Cam }) { const { camera } = useThree() as any; camera.position.set(...c.pos); camera.fov = c.fov; camera.updateProjectionMatrix(); camera.lookAt(...c.look); return null; }
function proj(c: Cam, p: [number, number, number]) {
  const cam = new THREE.PerspectiveCamera(c.fov, W / H, 0.1, 300); cam.position.set(...c.pos); cam.lookAt(...c.look); cam.updateMatrixWorld(); cam.updateProjectionMatrix();
  const v = new THREE.Vector3(...p).project(cam); return { x: (v.x + 1) / 2 * W, y: (1 - v.y) / 2 * H, z: v.z };
}
function Env() {
  const { gl, scene } = useThree() as any;
  useMemo(() => { const pm = new THREE.PMREMGenerator(gl); scene.environment = pm.fromScene(new RoomEnvironment(), 0.04).texture; }, [gl, scene]);
  return null;
}
const cache: Record<string, THREE.Texture> = {};
function canvasTex(key: string, w: number, h: number, draw: (g: CanvasRenderingContext2D) => void) {
  if (cache[key]) return cache[key];
  const c = document.createElement("canvas"); c.width = w; c.height = h; draw(c.getContext("2d")!);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return (cache[key] = t);
}
const glowMap = () => canvasTex("glow", 256, 256, (g) => { const r = g.createRadialGradient(128, 128, 4, 128, 128, 128); r.addColorStop(0, "rgba(255,255,255,1)"); r.addColorStop(0.35, "rgba(255,255,255,.4)"); r.addColorStop(1, "rgba(255,255,255,0)"); g.fillStyle = r; g.fillRect(0, 0, 256, 256); });
const coinFace = () => canvasTex("coin", 512, 512, (g) => {
  const r = g.createRadialGradient(200, 180, 30, 256, 256, 256); r.addColorStop(0, "#fff1b8"); r.addColorStop(0.55, "#e9b43c"); r.addColorStop(1, "#9c6a12");
  g.fillStyle = r; g.beginPath(); g.arc(256, 256, 256, 0, 7); g.fill();
  g.strokeStyle = "rgba(120,72,6,.7)"; g.lineWidth = 14; g.beginPath(); g.arc(256, 256, 214, 0, 7); g.stroke();
  for (let i = 0; i < 72; i++) { const a = (i / 72) * Math.PI * 2; g.fillStyle = "rgba(120,72,6,.45)"; g.beginPath(); g.arc(256 + Math.cos(a) * 236, 256 + Math.sin(a) * 236, 5, 0, 7); g.fill(); }
  g.font = "800 300px Anek"; g.textAlign = "center"; g.textBaseline = "middle";
  g.fillStyle = "rgba(110,66,4,.9)"; g.fillText("৳", 262, 282); g.fillStyle = "#fff6d0"; g.fillText("৳", 252, 270);
});

// ---------- 3D pieces ----------
function Coin({ pos = [0, 0, 0], rot = [0, 0, 0], s = 1 }: any) {
  const face = coinFace();
  return (
    <group position={pos} rotation={rot} scale={s}>
      <mesh rotation={[Math.PI / 2, 0, 0]}><cylinderGeometry args={[1, 1, 0.16, 72, 1, true]} /><meshStandardMaterial color="#d9a02a" metalness={1} roughness={0.22} /></mesh>
      <mesh position={[0, 0, 0.081]}><circleGeometry args={[1, 72]} /><meshStandardMaterial map={face} metalness={0.85} roughness={0.28} /></mesh>
      <mesh position={[0, 0, -0.081]} rotation={[0, Math.PI, 0]}><circleGeometry args={[1, 72]} /><meshStandardMaterial map={face} metalness={0.85} roughness={0.28} /></mesh>
    </group>
  );
}
function Glow({ pos = [0, 0, 0], s = 3, c = SKY, o = 0.6 }: any) {
  return <sprite position={pos} scale={[s, s, 1]}><spriteMaterial map={glowMap()} color={c} transparent opacity={o} blending={THREE.AdditiveBlending} depthWrite={false} toneMapped={false} /></sprite>;
}
function Dust({ f, n = 420, c = "#ffd98a" }: any) {
  const geo = useMemo(() => {
    const a = new Float32Array(n * 3); let s = 11; const r = () => ((s = (s * 16807) % 2147483647) / 2147483647);
    for (let i = 0; i < n; i++) { a[i * 3] = (r() - 0.5) * 26; a[i * 3 + 1] = (r() - 0.5) * 14; a[i * 3 + 2] = -r() * 20 + 4; }
    const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.BufferAttribute(a, 3)); return g;
  }, [n]);
  return <points geometry={geo} rotation={[0, f * 0.001, 0]} position={[0, (f * 0.004) % 2, 0]}><pointsMaterial map={glowMap()} color={c} size={0.09} transparent opacity={0.75} blending={THREE.AdditiveBlending} depthWrite={false} toneMapped={false} /></points>;
}
function Stage({ cam, f, children, fog = ["#02061a", 8, 34], dust }: any) {
  return (
    <ThreeCanvas width={W} height={H} gl={{ antialias: true, alpha: true }} style={{ position: "absolute", inset: 0 }}>
      <CamRig c={cam} /><Env />
      <fog attach="fog" args={fog} />
      <ambientLight intensity={0.25} />
      <directionalLight position={[3, 5, 6]} intensity={2.2} color="#fff3d6" />
      <pointLight position={[-6, 2, 2]} intensity={60} color={BLUE} distance={20} />
      <pointLight position={[6, -2, 3]} intensity={40} color="#ffb347" distance={18} />
      <Dust f={f} c={dust || "#ffd98a"} />
      {children}
    </ThreeCanvas>
  );
}

// ---------- typography (kinetic, no subtitles) ----------
const F = { bn: "Anek, sans-serif", disp: "Galada, Anek, sans-serif", en: "Bebas, Anek, sans-serif", serif: "Tiro, Anek, serif" };
function Kin({ f, at = 0, text, font = F.bn, size = 90, color = "#fff", weight = 800, wide = 112, glow = "rgba(0,0,0,.6)", stagger = 4, style }: any) {
  const words = String(text).split(" ");
  return (
    <div style={{ display: "flex", flexWrap: "wrap", justifyContent: "center", gap: `0 ${size * 0.28}px`, perspective: 900, ...style }}>
      {words.map((w, i) => {
        const t = ein(f, at + i * stagger, at + i * stagger + 18);
        return <span key={i} style={{ display: "inline-block", fontFamily: font, fontSize: size, fontWeight: weight, color, lineHeight: 1.25, fontVariationSettings: `"wdth" ${wide}`,
          opacity: t, filter: `blur(${(1 - t) * 14}px)`, transform: `translateY(${(1 - t) * 40}px) rotateX(${(1 - t) * 70}deg) scale(${0.9 + 0.1 * t})`, textShadow: `0 0 40px ${glow}, 0 6px 24px rgba(0,0,0,.65)` }}>{w}</span>;
      })}
    </div>
  );
}
const Center = ({ top, children, style }: any) => <div style={{ position: "absolute", left: 0, right: 0, top, display: "flex", flexDirection: "column", alignItems: "center", ...style }}>{children}</div>;
function Ghost({ f, text, top = 330, size = 380, o = 0.13 }: any) { // huge outlined English word behind the scene
  return <div style={{ position: "absolute", left: 0, right: 0, top, textAlign: "center", fontFamily: F.en, fontSize: size, letterSpacing: 8, color: "transparent", WebkitTextStroke: "2px rgba(255,222,138,.55)", opacity: o * ein(f, 0, 30), transform: `translateX(${-f * 0.8}px)`, whiteSpace: "nowrap" }}>{text}</div>;
}
function Pill({ children, c = GOLD, style }: any) {
  return <div style={{ fontFamily: F.bn, fontWeight: 700, fontSize: 34, color: "#fff", padding: "12px 30px", borderRadius: 999, background: "rgba(10,16,40,.66)", border: `1.5px solid ${c}`, boxShadow: `0 0 34px ${c}55, inset 0 0 20px ${c}22`, whiteSpace: "nowrap", ...style }}>{children}</div>;
}

// ---------- scenes ----------
function S01({ f, len }: any) { // the link
  const t = f / len;
  const cam: Cam = { pos: [lerp(-0.6, 0.4, t), 0.2, lerp(6.6, 5.2, t)], look: [0, 0, 0], fov: 30 };
  const streak = interpolate(f, [24, 60], [-14, 14], clamp);
  return (
    <>
      <Stage cam={cam} f={f} dust="#8fb6ff">
        <group rotation={[0.3 + f * 0.004, f * 0.012, 0.5]} scale={0.82}>
          <mesh position={[-0.55, 0, 0]}><torusGeometry args={[0.85, 0.17, 32, 96]} /><meshStandardMaterial color="#9cc2ff" metalness={1} roughness={0.15} emissive={BLUE} emissiveIntensity={0.25} /></mesh>
          <mesh position={[0.55, 0, 0]} rotation={[Math.PI / 2, 0, 0]}><torusGeometry args={[0.85, 0.17, 32, 96]} /><meshStandardMaterial color={GOLD} metalness={1} roughness={0.18} emissive="#a66b00" emissiveIntensity={0.25} /></mesh>
        </group>
        <mesh position={[streak, 0.3, 1]} rotation={[0, 0, -0.18]}><planeGeometry args={[9, 0.05]} /><meshBasicMaterial color="#ffffff" transparent opacity={0.8} blending={THREE.AdditiveBlending} toneMapped={false} /></mesh>
        <Glow pos={[0, 0, -1]} s={7} c={BLUE} o={0.35} />
      </Stage>
      <Center top={180}><Kin f={f} at={LEAD} text="একটা লিংক।" font={F.disp} size={150} weight={400} color="#fff" glow="rgba(80,140,255,.8)" /></Center>
      <Center top={740}><Kin f={f} at={LEAD + 30} text="একটা শেয়ার।" font={F.disp} size={150} weight={400} color={GOLD2} glow="rgba(245,196,81,.8)" /></Center>
    </>
  );
}

function S02({ f, len }: any) { // one node → a network
  const N = 60;
  const nodes = useMemo(() => { const a: [number, number, number][] = []; for (let i = 0; i < N; i++) { const r = 1.4 + (i / N) * 5.2, th = i * 2.399; a.push([Math.cos(th) * r, Math.sin(th) * r * 0.55, -Math.sin(th * 0.7) * 1.5]); } return a; }, []);
  const shown = Math.floor(interpolate(f, [6, len * 0.7], [0, N], clamp));
  const lines = useMemo(() => { const g = new THREE.BufferGeometry(); const a = new Float32Array(N * 6); nodes.forEach((p, i) => { const q = i < 6 ? [0, 0, 0] : nodes[Math.floor(i / 3)]; a.set([...q, ...p], i * 6); }); g.setAttribute("position", new THREE.BufferAttribute(a, 3)); return g; }, [nodes]);
  lines.setDrawRange(0, shown * 2);
  const t = f / len;
  const cam: Cam = { pos: [Math.sin(t * 0.8) * 3, 1.2, lerp(7, 13, t)], look: [0, 0, 0], fov: 34 };
  return (
    <>
      <Stage cam={cam} f={f}>
        <mesh><sphereGeometry args={[0.32, 48, 48]} /><meshStandardMaterial color={GOLD} metalness={1} roughness={0.2} emissive="#ffae00" emissiveIntensity={0.6} /></mesh>
        <Glow s={4 + Math.sin(f / 5) * 0.4} c="#ffbf3f" o={0.7} />
        <lineSegments geometry={lines}><lineBasicMaterial color={SKY} transparent opacity={0.55} blending={THREE.AdditiveBlending} toneMapped={false} /></lineSegments>
        {nodes.slice(0, shown).map((p, i) => <group key={i} position={p}><mesh><sphereGeometry args={[0.09, 16, 16]} /><meshBasicMaterial color={i % 7 === 0 ? GOLD2 : "#cfe0ff"} toneMapped={false} /></mesh><Glow s={0.7} c={i % 7 === 0 ? GOLD : SKY} o={0.6} /></group>)}
      </Stage>
      <Center top={200}><Kin f={f} at={LEAD} text="সেখান থেকেই শুরু" size={64} weight={600} color="#cfe0ff" /></Center>
      <Center top={760}><Kin f={f} at={LEAD + 14} text="আপনার আয়" size={170} wide={125} color={GOLD2} glow="rgba(245,196,81,.75)" /></Center>
    </>
  );
}

function S03({ f, len }: any) { // gold coin title
  const s = sp(f - 4, 13, 90);
  const cam: Cam = { pos: [0, 0.2, 7.5], look: [0, 0.2, 0], fov: 30 };
  const flare = interpolate(f, [22, 32, 70], [0, 1, 0.2], clamp);
  return (
    <>
      <div style={{ position: "absolute", inset: 0, background: `radial-gradient(circle at 70% 45%, rgba(255,200,90,${0.45 * flare}), transparent 40%)` }} />
      <Ghost f={f} text="AFFILIATE  PROGRAM" top={250} />
      <Stage cam={cam} f={f}>
        <Coin pos={[2.4, 0.3, lerp(-8, 0, s)]} rot={[0.15, lerp(Math.PI * 5, 0.35, s) + Math.sin(f / 30) * 0.08, 0]} s={1.55} />
        <Glow pos={[2.4, 0.3, -0.6]} s={6} c="#ffb347" o={0.5 * s} />
      </Stage>
      <div style={{ position: "absolute", left: 150, top: 290, width: 980 }}>
        <Img src={P("logo-dark.png")} style={{ height: 64, opacity: ein(f, 6, 22) }} />
        <div style={{ height: 26 }} />
        <Kin f={f} at={LEAD} text="অ্যাফিলিয়েট" size={150} wide={125} style={{ justifyContent: "flex-start" }} />
        <Kin f={f} at={LEAD + 8} text="প্রোগ্রাম" size={150} wide={125} color={GOLD2} glow="rgba(245,196,81,.6)" style={{ justifyContent: "flex-start", marginTop: -20 }} />
        <Kin f={f} at={Math.round(len * 0.5)} text="যোগ দেওয়া একদম ফ্রি" font={F.disp} size={78} weight={400} color="#bcd4ff" style={{ justifyContent: "flex-start", marginTop: 18 }} />
      </div>
    </>
  );
}

const MARKS = ["আজ", "১ মাস", "৬ মাস", "১ বছর", "সারাজীবন"];
function S04({ f, len }: any) { // lifetime tunnel
  const t = f / len, z = lerp(6, -15, Math.pow(t, 0.9));
  const cam: Cam = { pos: [Math.sin(t * 2) * 0.3, 0.1, z], look: [0, 0, z - 6], fov: 52 };
  const helix = useMemo(() => { const pts: THREE.Vector3[] = []; for (let i = 0; i <= 400; i++) { const a = i / 400; pts.push(new THREE.Vector3(Math.cos(a * 30) * 1.2, Math.sin(a * 30) * 1.2, 4 - a * 26)); } return new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 600, 0.03, 8); }, []);
  return (
    <>
      <Stage cam={cam} f={f} fog={["#02061a", 4, 22]}>
        {Array.from({ length: 10 }).map((_, i) => <mesh key={i} position={[0, 0, 2 - i * 2.6]} rotation={[0, 0, i * 0.3]}><torusGeometry args={[2.3, 0.035, 12, 120]} /><meshBasicMaterial color={i % 2 ? SKY : GOLD} toneMapped={false} transparent opacity={0.85} /></mesh>)}
        <mesh geometry={helix}><meshBasicMaterial color={GOLD2} toneMapped={false} /></mesh>
      </Stage>
      {(() => { // one label at a time: a nearer mark hides the ones behind it (crossfade), so they never stack
        const P = MARKS.map((m, i) => { const p = proj(cam, [0, 2.75, 2 - i * 5.2]); const vis = p.z < 1 && p.y > 120 && p.y < 900; return { m, i, p, o: vis ? interpolate(p.y, [120, 260, 700, 900], [0, 1, 1, 0], clamp) : 0 }; });
        let carry = 1; [...P].sort((x, y) => x.p.y - y.p.y).forEach((q) => { const raw = q.o, ss = (a: number, b: number, x: number) => { const k = Math.min(1, Math.max(0, (x - a) / (b - a))); return k * k * (3 - 2 * k); }; q.o = ss(0.5, 0.9, raw) * carry; carry *= 1 - ss(0.2, 0.5, raw); });
        return P; })().map(({ m, i, p, o }) => {
        return <div key={m} style={{ position: "absolute", left: p.x, top: p.y, transform: `translate(-50%,-50%) scale(${Math.min(2.2, Math.max(0.4, 600 / Math.max(200, p.y - 0)))})`, opacity: o, fontFamily: i === 4 ? F.disp : F.bn, fontSize: 52, fontWeight: 800, color: i === 4 ? GOLD2 : "#dbe7ff", textShadow: "0 0 24px rgba(0,0,0,.8)" }}>{m}</div>; })}
      <Center top={760}><Kin f={f} at={LEAD} text="সারাজীবন আপনার শিক্ষার্থী" size={86} wide={118} color="#fff" glow="rgba(127,178,255,.7)" /></Center>
      <Center top={880}><Kin f={f} at={Math.round(len * 0.55)} text="আজ কিনুক, বা এক বছর পরে" font={F.serif} size={46} weight={400} color={GOLD2} /></Center>
    </>
  );
}

const ITEMS = ["কোর্স", "সাবস্ক্রিপশন", "এসএসসি প্যাক", "ভর্তি প্যাক"];
function S05({ f, len }: any) { // 30% + coin rain
  const cam: Cam = { pos: [0, 0, 10], look: [0, 0, 0], fov: 34 };
  const coins = useMemo(() => Array.from({ length: 26 }).map((_, i) => ({ x: ((i * 37) % 26) / 26 * 16 - 8, d: (i * 13) % 40, sp: 0.06 + ((i * 7) % 5) * 0.012, z: -2 - ((i * 5) % 6), r: i })), []);
  const big = sp(f - LEAD - 30, 10, 140);
  return (
    <>
      <Stage cam={cam} f={f}>
        {coins.map((c, i) => { const y = 7 - ((f + c.d * 3) * c.sp) % 16; return <Coin key={i} pos={[c.x, y, c.z]} rot={[f * 0.05 + c.r, f * 0.07 + c.r, 0]} s={0.36} />; })}
        <Glow pos={[0, -0.2, -1]} s={10} c="#ffb347" o={0.35 * big} />
      </Stage>
      <Center top={130}><Kin f={f} at={LEAD} text={ITEMS.join(" · ")} size={50} weight={600} color="#cfe0ff" stagger={6} /></Center>
      <div style={{ position: "absolute", left: 0, right: 0, top: 260, textAlign: "center", transform: `scale(${0.5 + 0.5 * big}) rotateX(${(1 - big) * 50}deg)`, opacity: Math.min(1, big) }}>
        <span style={{ fontFamily: F.bn, fontWeight: 800, fontSize: 380, lineHeight: 1, color: GOLD2, fontVariationSettings: '"wdth" 125', textShadow: "0 3px 0 #d49a22, 0 6px 0 #b67a12, 0 9px 0 #93600b, 0 12px 0 #6f4806, 0 30px 60px rgba(0,0,0,.7), 0 0 90px rgba(255,190,70,.5)" }}>৩০%</span>
      </div>
      <Center top={720}><Kin f={f} at={LEAD + 44} text="পর্যন্ত কমিশন — প্রতিটি বিক্রিতে" size={68} wide={115} color="#fff" glow="rgba(245,196,81,.5)" /></Center>
    </>
  );
}

function S06({ f, len }: any) { // coupon ticket + pool split
  const ticket = canvasTex("ticket", 1024, 460, (g) => {
    const gr = g.createLinearGradient(0, 0, 1024, 460); gr.addColorStop(0, "#ffe7a3"); gr.addColorStop(1, "#e3a52f"); g.fillStyle = gr;
    g.beginPath(); g.roundRect(0, 0, 1024, 460, 40); g.fill();
    g.fillStyle = "#01040d"; for (let y = 20; y < 460; y += 34) { g.beginPath(); g.arc(700, y, 7, 0, 7); g.fill(); }
    g.beginPath(); g.arc(700, 0, 34, 0, 7); g.arc(700, 460, 34, 0, 7); g.fill();
    g.fillStyle = "#3d2600"; g.font = "600 50px Anek"; g.fillText("কুপন কোড", 60, 110);
    g.font = "120px Bebas"; g.fillText("RAHIM20", 56, 250);
    g.font = "600 44px Anek"; g.fillText("আপনার নামে", 60, 360);
    g.save(); g.translate(870, 230); g.rotate(-Math.PI / 2); g.textAlign = "center"; g.font = "800 92px Anek"; g.fillText("২০% ছাড়", 0, 30); g.restore();
  });
  const fl = sp(f - LEAD, 12, 80);
  const cam: Cam = { pos: [0, 0.4, 8], look: [0, 0.4, 0], fov: 32 };
  const disc = Math.round(interpolate(f, [len * 0.45, len * 0.8], [10, 20], clamp));
  const sh = ein(f, len * 0.35, len * 0.35 + 18);
  return (
    <>
      <Ghost f={f} text="YOUR  COUPON" top={600} size={300} o={0.1} />
      <Stage cam={cam} f={f}>
        <mesh position={[0, 0.55, 0]} rotation={[lerp(-0.6, -0.08, fl), lerp(Math.PI, 0.12, fl) + Math.sin(f / 25) * 0.05, lerp(0.4, -0.04, fl)]}>
          <planeGeometry args={[4.4, 1.98]} /><meshStandardMaterial map={ticket} metalness={0.35} roughness={0.35} side={THREE.DoubleSide} />
        </mesh>
        <Glow pos={[0, 0.5, -1]} s={7} c="#ffb347" o={0.35} />
      </Stage>
      <Center top={105}><Kin f={f} at={LEAD} text="নিজের নামে কুপন" font={F.disp} size={96} weight={400} color="#fff" glow="rgba(245,196,81,.6)" /></Center>
      <div style={{ position: "absolute", left: 360, right: 360, top: 800, opacity: sh, transform: `translateY(${(1 - sh) * 30}px)` }}>
        <div style={{ display: "flex", height: 64, borderRadius: 20, overflow: "hidden", boxShadow: "0 0 40px rgba(245,196,81,.35)", border: "1.5px solid rgba(255,222,138,.6)" }}>
          <div style={{ width: `${(disc / 30) * 100}%`, background: "linear-gradient(90deg,#2563eb,#60a5fa)", display: "flex", alignItems: "center", justifyContent: "center", fontFamily: F.bn, fontWeight: 800, fontSize: 30, color: "#fff" }}>ক্রেতার ছাড় {disc === 10 ? "১০" : disc === 20 ? "২০" : String(disc).replace(/\d/g, (d) => "০১২৩৪৫৬৭৮৯"[+d])}%</div>
          <div style={{ flex: 1, background: "linear-gradient(90deg,#f5c451,#ffde8a)", display: "flex", alignItems: "center", justifyContent: "center", fontFamily: F.bn, fontWeight: 800, fontSize: 30, color: "#3d2600" }}>আপনার কমিশন</div>
        </div>
        <div style={{ textAlign: "center", fontFamily: F.serif, fontSize: 36, color: "#cfe0ff", marginTop: 18 }}>৩০% পুল থেকেই ছাড় — ক্রেতা খুশি, বিক্রি সহজ</div>
      </div>
    </>
  );
}

const ROWS = ["কে এল", "কে যোগ দিল", "কে কিনল", "কত আয় হলো"];
function S07({ f, len }: any) { // 7 days → wallet + transparent dashboard
  const cam: Cam = { pos: [0, 0.6, 9], look: [0, 0.2, 0], fov: 32 };
  const ring = ein(f, LEAD, LEAD + 60), half = Math.round(len * 0.42), pan = ein(f, half, half + 20);
  const coins = [0, 1, 2].map((i) => ein(f, LEAD + 40 + i * 10, LEAD + 66 + i * 10));
  return (
    <>
      <Stage cam={cam} f={f}>
        <group position={[2.6, -0.6, 0]} rotation={[0.25, -0.5 + Math.sin(f / 40) * 0.1, 0]}>
          <mesh><boxGeometry args={[2.6, 1.7, 0.5]} /><meshStandardMaterial color="#14213f" metalness={0.4} roughness={0.45} /></mesh>
          <mesh position={[0, 0.25, 0.26]}><boxGeometry args={[2.7, 0.7, 0.1]} /><meshStandardMaterial color="#0b1430" metalness={0.5} roughness={0.35} /></mesh>
          <mesh position={[0.95, 0.25, 0.32]}><sphereGeometry args={[0.12, 24, 24]} /><meshStandardMaterial color={GOLD} metalness={1} roughness={0.2} /></mesh>
        </group>
        {coins.map((c, i) => c > 0 && c < 1 && <Coin key={i} pos={[lerp(-1.5 + i, 2.6, c), lerp(2.5, -0.2, c) + Math.sin(c * Math.PI) * 1.2, lerp(1, 0.2, c)]} rot={[c * 6, c * 4, 0]} s={0.32} />)}
        <Glow pos={[2.6, -0.4, -0.5]} s={5} c="#ffb347" o={0.35} />
      </Stage>
      <div style={{ position: "absolute", left: 330, top: 250, width: 260, height: 260, opacity: 1 - pan * 0.0 }}>
        <svg viewBox="0 0 100 100" width="260" height="260" style={{ position: "absolute", inset: 0, transform: "rotate(-90deg)" }}>
          <circle cx="50" cy="50" r="44" fill="none" stroke="rgba(127,178,255,.2)" strokeWidth="6" />
          <circle cx="50" cy="50" r="44" fill="none" stroke={GOLD} strokeWidth="6" strokeLinecap="round" strokeDasharray={`${276 * ring} 300`} />
        </svg>
        <div style={{ position: "absolute", inset: 0, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", fontFamily: F.bn }}>
          <div style={{ fontSize: 96, fontWeight: 800, color: GOLD2, lineHeight: 1 }}>৭</div><div style={{ fontSize: 30, color: "#cfe0ff", fontWeight: 700 }}>দিন</div>
        </div>
      </div>
      <div style={{ position: "absolute", left: 160, top: 600, display: "flex", gap: 18, opacity: pan }}>
        {ROWS.map((r, i) => { const o = ein(f, half + 10 + i * 6, half + 26 + i * 6); return <div key={r} style={{ opacity: o, transform: `translateY(${(1 - o) * 30}px)` }}><Pill c={i === 3 ? GOLD : SKY}>{r}</Pill></div>; })}
      </div>
      <div style={{ opacity: 1 - pan }}><Center top={140}><Kin f={f} at={LEAD} text="কমিশন জমা হয় ওয়ালেটে" size={86} wide={118} color={GOLD2} glow="rgba(245,196,81,.6)" /></Center></div>
      <Center top={120}><Kin f={f} at={half + 4} text="সব হিসাব চোখের সামনে" size={78} wide={118} color="#fff" glow="rgba(127,178,255,.6)" /></Center>
      <div style={{ position: "absolute", left: 160, top: 720, opacity: ein(f, half + 40, half + 56), fontFamily: F.serif, fontSize: 40, color: GOLD2 }}>ড্যাশবোর্ডে আর অ্যাপে — একই অ্যাকাউন্টে</div>
    </>
  );
}

function S08({ f, len }: any) { // ৳1,000 → bKash / Nagad / bank
  const cam: Cam = { pos: [0, 1, 9], look: [0, 0, 0], fov: 32 };
  const fill = ein(f, LEAD, LEAD + 50), n = Math.floor(fill * 14);
  const doors = [["বিকাশ", "#e2136e"], ["নগদ", "#f7941d"], ["ব্যাংক", "#3b82f6"]];
  return (
    <>
      <Stage cam={cam} f={f}>
        {Array.from({ length: n }).map((_, i) => <group key={i} position={[-2.9, -1.9 + i * 0.17, 0]}><mesh><cylinderGeometry args={[0.9, 0.9, 0.15, 64]} /><meshStandardMaterial color="#e0a93a" metalness={1} roughness={0.25} /></mesh></group>)}
        <Glow pos={[-3.4, 0, -0.6]} s={5} c="#ffb347" o={0.4 * fill} />
      </Stage>
      <div style={{ position: "absolute", left: 1000, top: 250, transform: `scale(${sp(f - LEAD - 30, 11)})`, transformOrigin: "left center" }}>
        <div style={{ fontFamily: F.bn, fontSize: 40, color: "#cfe0ff", fontWeight: 600 }}>ওয়ালেটে জমা হলেই</div>
        <div style={{ fontFamily: F.bn, fontWeight: 800, fontSize: 170, color: GOLD2, lineHeight: 1.05, fontVariationSettings: '"wdth" 120', textShadow: "0 4px 0 #b67a12, 0 0 60px rgba(255,190,70,.5)" }}>৳১,০০০</div>
        <div style={{ fontFamily: F.disp, fontSize: 64, color: "#fff" }}>তুলে নিন</div>
      </div>
      <div style={{ position: "absolute", left: 1000, top: 700, display: "flex", gap: 24 }}>
        {doors.map(([d, c], i) => { const s = sp(f - LEAD - 56 - i * 8, 10, 160); return <div key={d} style={{ transform: `scale(${s})`, fontFamily: F.bn, fontWeight: 800, fontSize: 40, color: "#fff", padding: "16px 34px", borderRadius: 22, background: `linear-gradient(160deg, ${c}, ${c}99)`, boxShadow: `0 0 40px ${c}88, 0 14px 30px rgba(0,0,0,.5)` }}>{d}</div>; })}
      </div>
    </>
  );
}

const WHO = ["শিক্ষার্থী", "শিক্ষক", "কোচিং সেন্টার", "ফেসবুক পেজ", "ইউটিউবার"];
function S09({ f, len }: any) { // who it is for — constellation
  const t = f / len, R = 3.6;
  const cam: Cam = { pos: [Math.sin(t * 1.2) * 2.4, 1.8, 10], look: [0, 0.2, 0], fov: 34 };
  const pts = WHO.map((_, i) => { const a = (i / WHO.length) * Math.PI * 2 + f * 0.004; return [Math.cos(a) * R, Math.sin(a) * R * 0.5 + 0.2, Math.sin(a) * 1.6] as [number, number, number]; });
  const geo = useMemo(() => new THREE.BufferGeometry(), []);
  const arr = new Float32Array(WHO.length * 12); pts.forEach((p, i) => { const q = pts[(i + 1) % pts.length]; arr.set([...p, ...q, ...p, 0, 0.2, 0], i * 12); });
  geo.setAttribute("position", new THREE.BufferAttribute(arr, 3));
  return (
    <>
      <Stage cam={cam} f={f}>
        <lineSegments geometry={geo}><lineBasicMaterial color={SKY} transparent opacity={0.45} blending={THREE.AdditiveBlending} toneMapped={false} /></lineSegments>
        <Coin pos={[0, 0.2, 0]} rot={[0, f * 0.03, 0]} s={0.75} />
        {pts.map((p, i) => <group key={i} position={p}><mesh><sphereGeometry args={[0.16, 24, 24]} /><meshBasicMaterial color={i % 2 ? GOLD2 : "#cfe0ff"} toneMapped={false} /></mesh><Glow s={1.4} c={i % 2 ? GOLD : SKY} o={0.7} /></group>)}
      </Stage>
      {pts.map((p, i) => { const q = proj(cam, [p[0], p[1] + 0.6, p[2]]); const o = ein(f, LEAD + i * 12, LEAD + 18 + i * 12); return <div key={i} style={{ position: "absolute", left: q.x, top: q.y, transform: `translate(-50%,-100%) scale(${0.8 + 0.2 * o})`, opacity: o }}><Pill c={i % 2 ? GOLD : SKY}>{WHO[i]}</Pill></div>; })}
      <Center top={830}><Kin f={f} at={Math.round(len * 0.55)} text="যারা মানুষকে শিখতে সাহায্য করেন" font={F.disp} size={72} weight={400} color={GOLD2} glow="rgba(245,196,81,.5)" /></Center>
    </>
  );
}

function S10({ f, len }: any) { // honesty
  const cam: Cam = { pos: [0, 0, 9], look: [0, 0, 0], fov: 32 };
  return (
    <>
      <Stage cam={cam} f={f}><Glow pos={[0, 0, -3]} s={14} c="#2a4f9f" o={0.4} /></Stage>
      <Center top={300}><Kin f={f} at={LEAD} text="আয় নির্ভর করে কতজন সত্যি কেনেন তার ওপর" font={F.serif} size={64} weight={400} color="#e6eeff" stagger={3} style={{ maxWidth: 1400 }} /></Center>
      <div style={{ position: "absolute", left: 0, right: 0, top: 560, display: "flex", justifyContent: "center", gap: 40 }}>
        {["স্বচ্ছ নিয়ম", "ন্যায্য হিসাব"].map((x, i) => { const s = sp(f - Math.round(len * 0.5) - i * 8, 11); return <div key={x} style={{ transform: `scale(${s})`, fontFamily: F.bn, fontWeight: 800, fontSize: 64, color: GOLD2, padding: "18px 46px", borderRadius: 28, border: "2px solid rgba(255,222,138,.6)", background: "rgba(20,24,50,.55)", boxShadow: "0 0 50px rgba(245,196,81,.25)", fontVariationSettings: '"wdth" 115' }}>{x}</div>; })}
      </div>
    </>
  );
}

function S11({ f, len }: any) { // CTA
  const t = f / len;
  const cam: Cam = { pos: [Math.sin(t) * 1.2, 0.3, 9], look: [0, 0.2, 0], fov: 32 };
  const pop = sp(f - 4, 12);
  return (
    <>
      <Stage cam={cam} f={f}>
        <Coin pos={[0, 2.5, -3]} rot={[0.1, f * 0.02, 0]} s={1.1} />
        <Glow pos={[0, 2.5, -3.5]} s={6} c="#ffb347" o={0.5} />
      </Stage>
      <div style={{ position: "absolute", inset: 0, background: "radial-gradient(ellipse at 50% 62%, rgba(1,4,13,.78) 0%, rgba(1,4,13,.3) 45%, transparent 70%)" }} />
      <Center top={470}>
        <Kin f={f} at={4} text="আজই আপনার লিংক নিন" size={124} wide={122} color="#fff" glow="rgba(245,196,81,.55)" />
        <div style={{ marginTop: 30, transform: `scale(${pop})`, fontFamily: F.bn, fontWeight: 700, fontSize: 50, color: "#01040d", padding: "16px 48px", borderRadius: 999, background: `linear-gradient(180deg, ${GOLD2}, ${GOLD})`, boxShadow: "0 0 70px rgba(245,196,81,.7)" }}>aiuniversitybd.com/affiliate</div>
        <div style={{ marginTop: 26, opacity: ein(f, 30, 46), display: "flex", alignItems: "center", gap: 22 }}>
          <span style={{ fontFamily: F.disp, fontSize: 56, color: "#cfe0ff" }}>যোগ দিন — ফ্রি</span>
          <Img src={P("logo-dark.png")} style={{ height: 48 }} />
        </div>
      </Center>
    </>
  );
}

const MAP: Record<string, React.FC<any>> = { "01": S01, "02": S02, "03": S03, "04": S04, "05": S05, "06": S06, "07": S07, "08": S08, "09": S09, "10": S10, "11": S11 };
const SFX: Record<string, [string, number, number?][]> = {
  "01": [["rise", 0, 0.4], ["whoosh", 24]], "02": [["sparkle", 10]], "03": [["hit", 26, 0.45], ["whoosh2", 0]], "04": [["whoosh", 4]],
  "05": [["hit", 40, 0.45], ["sparkle", 50]], "06": [["whoosh2", 8], ["tap", 60]], "07": [["chime", 70]], "08": [["chime", 60], ["tap", 66], ["tap", 74], ["tap", 82]],
  "09": [["sparkle", 12]], "11": [["rise", 0, 0.35], ["hit", 6, 0.4]],
};

function SceneWrap({ s }: any) {
  const f = useCurrentFrame(), C = MAP[s.id];
  const o = Math.min(ein(f, 0, XF), 1 - interpolate(f, [s.len, s.len + XF], [0, 1], clamp));
  const zoom = 1 + interpolate(f, [s.len - 4, s.len + XF], [0, 0.05], clamp);
  return <AbsoluteFill style={{ opacity: o, transform: `scale(${zoom})` }}><C f={f} len={s.len} /></AbsoluteFill>;
}

export const Film: React.FC = () => {
  gate();
  const [ready, setReady] = React.useState(gateDone);
  React.useEffect(() => { if (!gateDone) gateWait.push(() => setReady(true)); else setReady(true); }, []);
  React.useEffect(() => { if (ready && gateHandle !== null) { const h = gateHandle; gateHandle = null; requestAnimationFrame(() => requestAnimationFrame(() => continueRender(h))); } }, [ready]);
  const f = useCurrentFrame(), { durationInFrames: T } = useVideoConfig();
  const bar = interpolate(f, [0, 40, T - 140, T - 100], [540, 100, 100, 0], clamp);
  const last = SCENES[SCENES.length - 1];
  return (
    <AbsoluteFill style={{ background: `radial-gradient(ellipse at 50% 40%, #0b1c4a 0%, #040a22 50%, ${INK} 100%)` }}>
      <Audio src={P("music.mp3")} volume={(fr) => interpolate(fr, [0, 20, T - 80, T - 4], [0, 0.26, 0.26, 0], clamp)} />
      {ready && SCENES.map((s) => (
        <Sequence key={s.id} from={s.from} durationInFrames={s.len + XF} name={"s" + s.id}>
          <SceneWrap s={s} />
          <Sequence from={LEAD + (s.id === "01" ? 20 : 0)}><Audio src={P(`vo/${s.id}.mp3`)} volume={1} /></Sequence>
          {(SFX[s.id] || []).map(([n, at, v], i) => <Sequence key={i} from={at}><Audio src={P(`sfx/${n}.mp3`)} volume={v ?? 0.3} /></Sequence>)}
        </Sequence>
      ))}
      {/* light leak */}
      <div style={{ position: "absolute", inset: 0, mixBlendMode: "screen", pointerEvents: "none", background: `radial-gradient(40% 50% at ${50 + Math.sin(f / 70) * 40}% ${30 + Math.cos(f / 90) * 20}%, rgba(255,150,60,.16), transparent 70%), radial-gradient(35% 45% at ${50 - Math.sin(f / 80) * 40}% 80%, rgba(60,120,255,.14), transparent 70%)` }} />
      {/* grain + vignette */}
      <div style={{ position: "absolute", inset: -40, backgroundImage: `url(${P("grain.png")})`, backgroundSize: "512px 512px", backgroundPosition: `${(f * 37) % 512}px ${(f * 53) % 512}px`, opacity: 0.08, mixBlendMode: "overlay", pointerEvents: "none" }} />
      <div style={{ position: "absolute", inset: 0, pointerEvents: "none", background: "radial-gradient(ellipse at 50% 50%, transparent 55%, rgba(0,0,0,.55) 100%)" }} />
      {/* letterbox (opens at the very start, stays cinematic, lifts for the call to action) */}
      <div style={{ position: "absolute", left: 0, right: 0, top: 0, height: f >= last.from ? interpolate(f, [last.from, last.from + 30], [100, 0], clamp) : bar, background: "#000" }} />
      <div style={{ position: "absolute", left: 0, right: 0, bottom: 0, height: f >= last.from ? interpolate(f, [last.from, last.from + 30], [100, 0], clamp) : bar, background: "#000" }} />
      <div style={{ position: "absolute", right: 60, bottom: 30, opacity: f > 50 && f < last.from ? 0.6 : 0 }}><Img src={P("logo-dark.png")} style={{ height: 34 }} /></div>
    </AbsoluteFill>
  );
};
