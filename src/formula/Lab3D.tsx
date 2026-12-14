// AI University — অর্গানিক ফর্মুলা ল্যাব: real 3D lab objects (three.js via @remotion/three), 2026-12-14.
// Everything is procedural (no downloaded models): shampoo bottle (lathe) that turns to glass and gives up its ingredients into
// numbered vials, a surfactant molecule, a micelle that wraps an oil drop on a hair and rinses it away, a hair cuticle that a
// cationic conditioner smooths, two cream jars (with / without preservative), soap bars, a triglyceride + 3 NaOH → 3 soap +
// glycerin reaction, oil bottles, a kitchen scale with pours, and two beakers (lye into water ✓ / water onto lye ✗).
// Camera + positions are pure functions, so the 2D overlay (numbered marks) projects the same points the 3D scene draws.
import React, { useMemo } from "react";
import * as THREE from "three";
import { ThreeCanvas } from "@remotion/three";
import { useThree } from "@react-three/fiber";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
import { interpolate, Easing } from "remotion";

export type V3 = [number, number, number];
export type Cam = { az?: number[]; el?: number[]; dist?: number[]; target?: V3; fov?: number };
const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const io = Easing.bezier(0.45, 0, 0.55, 1), out = Easing.bezier(0.16, 1, 0.3, 1);
export const ramp = (f: number, a: number, b: number, e = io) => interpolate(f, [a, Math.max(a + 1, b)], [0, 1], { ...clamp, easing: e });
const lerp = (a: number, b: number, k: number) => a + (b - a) * k;
export const rnd = (i: number, k = 1) => { const a = Math.sin(i * 12.9898 + k * 78.233) * 43758.5453; return a - Math.floor(a); };

/* ---------- camera ---------- */
export const camAt = (c: Cam, k: number) => {
  const az = c.az || [0, 0], el = c.el || [12, 12], d = c.dist || [24, 24], t = c.target || [0, 3, 0];
  const A = THREE.MathUtils.degToRad(lerp(az[0], az[az.length - 1], k)), E = THREE.MathUtils.degToRad(lerp(el[0], el[el.length - 1], k)), D = lerp(d[0], d[d.length - 1], k);
  const pos = new THREE.Vector3(t[0] + D * Math.cos(E) * Math.sin(A), t[1] + D * Math.sin(E), t[2] + D * Math.cos(E) * Math.cos(A));
  return { pos, t: new THREE.Vector3(...t), fov: c.fov || 30 };
};
/** world point → pixel inside a canvas of w×h (same math as the rig) */
export const projector = (c: Cam, k: number, w: number, h: number) => {
  const { pos, t, fov } = camAt(c, k);
  const cam = new THREE.PerspectiveCamera(fov, w / h, 0.1, 2000); cam.position.copy(pos); cam.lookAt(t); cam.updateMatrixWorld(); cam.updateProjectionMatrix();
  return (p: V3) => { const v = new THREE.Vector3(...p).project(cam); return [((v.x + 1) / 2) * w, ((1 - v.y) / 2) * h] as [number, number]; };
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
export const Stage: React.FC<{ cam: Cam; k: number; w: number; h: number; left: number; top?: number; floor?: number; children: React.ReactNode }> = ({ cam, k, w, h, left, top = 0, floor = 0, children }) => (
  <ThreeCanvas width={w} height={h} gl={{ antialias: true, alpha: true, preserveDrawingBuffer: true }} shadows style={{ position: "absolute", left, top, WebkitMaskImage: "linear-gradient(90deg, transparent 0, #000 170px)", maskImage: "linear-gradient(90deg, transparent 0, #000 170px)" }}>
    <Env />
    <Rig c={cam} k={k} />
    <hemisphereLight args={["#ffffff", "#b9bcc8", 0.55]} />
    <directionalLight position={[20, 40, 30]} intensity={1.5} castShadow shadow-mapSize-width={1024} shadow-mapSize-height={1024}
      shadow-camera-left={-30} shadow-camera-right={30} shadow-camera-top={30} shadow-camera-bottom={-30} shadow-bias={-0.0005} />
    <directionalLight position={[-30, 18, -20]} intensity={0.5} />
    {floor !== null && <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, floor, 0]} receiveShadow><planeGeometry args={[300, 300]} /><shadowMaterial opacity={0.14} /></mesh>}
    {children}
  </ThreeCanvas>
);

/* ---------- materials ---------- */
const glassM = (o = 0.16, tint = "#ffffff") => new THREE.MeshPhysicalMaterial({ color: tint, roughness: 0.04, metalness: 0, transparent: true, opacity: o, clearcoat: 1, clearcoatRoughness: 0.03, side: THREE.DoubleSide, depthWrite: false, envMapIntensity: 1.4 });
const M = (color: string, o: Partial<THREE.MeshPhysicalMaterialParameters> = {}) => new THREE.MeshPhysicalMaterial({ color, roughness: 0.35, metalness: 0, clearcoat: 0.4, ...o });
const useM = (key: string, mk: () => THREE.Material) => useMemo(mk, [key]); // eslint-disable-line react-hooks/exhaustive-deps

/* ---------- bottle ---------- */
const BOTTLE = [[0, 0], [1.9, 0], [2.12, 0.18], [2.22, 0.6], [2.22, 7.1], [2.05, 7.9], [1.45, 8.55], [0.95, 8.85], [0.95, 9.4], [0, 9.4]].map(([x, y]) => new THREE.Vector2(x, y));
const LIQ = (lvl: number) => [[0, 0.12], [1.98, 0.12], [2.08, 0.6], [2.08, Math.min(7.0, lvl)], [0, Math.min(7.0, lvl)]].map(([x, y]) => new THREE.Vector2(x, y));
const labelTex = (title: string, sub: string, col: string) => {
  const cv = document.createElement("canvas"); cv.width = 1024; cv.height = 512; const x = cv.getContext("2d")!;
  x.fillStyle = "#ffffff"; x.fillRect(0, 0, 1024, 512);
  x.fillStyle = col; x.fillRect(0, 0, 1024, 26); x.fillRect(0, 486, 1024, 26);
  x.fillStyle = "#14151B"; x.textAlign = "center"; x.font = "700 84px Anek"; x.fillText(title, 512, 230);
  x.font = "500 44px Anek"; x.fillStyle = "rgba(20,21,27,.6)"; x.fillText(sub, 512, 310);
  x.fillStyle = "#FF5A1F"; x.fillRect(470, 360, 84, 10);
  const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t;
};
export const Bottle: React.FC<{ pos?: V3; rot?: number; glass?: number; level?: number; liquid?: string; body?: string; label?: [string, string]; scale?: number; tilt?: number }> = ({ pos = [0, 0, 0], rot = 0, glass = 0, level = 6.6, liquid = "#7FC8EA", body = "#E9EEF6", label = ["নমুনা শ্যাম্পু", "aiu ফর্মুলা ল্যাব"], scale = 1, tilt = 0 }) => {
  const shell = useMemo(() => new THREE.LatheGeometry(BOTTLE, 64), []);
  const liq = useMemo(() => new THREE.LatheGeometry(LIQ(level), 48), [level]);
  const tex = useMemo(() => (typeof document === "undefined" ? null : labelTex(label[0], label[1], liquid)), [label[0], label[1], liquid]); // eslint-disable-line
  const solid = useM("bt" + body, () => M(body, { roughness: 0.25, clearcoat: 1, transparent: true }));
  (solid as any).opacity = 1 - glass; (solid as any).depthWrite = glass < 0.5;
  const gm = useM("btg", () => glassM(0.2));
  (gm as any).opacity = 0.08 + 0.18 * glass;
  const lm = useM("lq" + liquid, () => M(liquid, { roughness: 0.1, transparent: true, opacity: 0.85, clearcoat: 1 }));
  return (
    <group position={pos} rotation={[0, rot, tilt]} scale={scale}>
      <mesh geometry={shell} material={solid} castShadow={glass < 0.5} />
      <mesh geometry={shell} material={gm} />
      {glass > 0.02 && <mesh geometry={liq} material={lm} renderOrder={-1} />}
      <mesh position={[0, 10.0, 0]} castShadow><cylinderGeometry args={[1.02, 1.02, 1.2, 40]} /><meshPhysicalMaterial color="#14151B" roughness={0.3} clearcoat={0.6} transparent opacity={1 - glass * 0.7} /></mesh>
      <mesh position={[0, 10.75, 0]}><cylinderGeometry args={[0.55, 0.75, 0.32, 32]} /><meshPhysicalMaterial color="#FF5A1F" roughness={0.35} transparent opacity={1 - glass * 0.7} /></mesh>
      {tex && <mesh position={[0, 4.1, 0]}><cylinderGeometry args={[2.235, 2.235, 3.8, 64, 1, true, -Math.PI * 0.42, Math.PI * 0.84]} /><meshStandardMaterial map={tex} roughness={0.5} transparent opacity={1 - glass} side={THREE.FrontSide} /></mesh>}
    </group>
  );
};

/* ---------- bubbles / particles ---------- */
export const Bubbles: React.FC<{ f: number; n?: number; box?: [number, number, number]; base?: V3; size?: number }> = ({ f, n = 14, box = [10, 12, 6], base = [0, 0, 0], size = 0.5 }) => {
  const m = useM("bub", () => new THREE.MeshPhysicalMaterial({ color: "#ffffff", roughness: 0, transparent: true, opacity: 0.22, clearcoat: 1, iridescence: 1, iridescenceIOR: 1.3, depthWrite: false, envMapIntensity: 2 }));
  return (<>{Array.from({ length: n }, (_, i) => {
    const sp = 0.025 + rnd(i, 3) * 0.035, y = ((rnd(i, 2) * box[1] + f * sp) % box[1]);
    const x = (rnd(i) - 0.5) * box[0] + Math.sin((f + i * 40) / 45) * 0.5, z = (rnd(i, 4) - 0.5) * box[2];
    return <mesh key={i} position={[base[0] + x, base[1] + y, base[2] + z]} material={m} renderOrder={3}><sphereGeometry args={[size * (0.5 + rnd(i, 5)), 24, 16]} /></mesh>;
  })}</>);
};

/* ---------- XRAY: bottle → numbered vials ---------- */
export const vialPos = (i: number, n: number): V3 => { const t = n === 1 ? 0.5 : i / (n - 1); return [lerp(-10.5, 10.5, t), 0, 5.2 - 1.6 * Math.pow(2 * t - 1, 2)]; };
export const XrayScene: React.FC<{ f: number; glassAt: number; items: { c: string; at: number }[] }> = ({ f, glassAt, items }) => {
  const g = ramp(f, glassAt, glassAt + 40);
  const vm = useM("vial", () => glassM(0.22));
  return (
    <>
      <group position={[0, 0, -4.5]} scale={0.9}><Bottle rot={Math.sin(f / 120) * 0.35} glass={g} level={6.6 - 3.5 * ramp(f, items[0]?.at ?? 0, (items[items.length - 1]?.at ?? 0) + 30)} /></group>
      {items.map((it, i) => {
        const p = vialPos(i, items.length), k = ramp(f, it.at, it.at + 34, out), show = ramp(f, it.at - 12, it.at);
        const start = new THREE.Vector3(0, 4.2, -4.5), end = new THREE.Vector3(p[0], 1.5, p[2]);
        const b = start.clone().lerp(end, k); b.y += Math.sin(k * Math.PI) * 4.5;
        const fill = ramp(f, it.at + 26, it.at + 46);
        return (
          <group key={i}>
            <group position={p} scale={0.35 + 0.65 * show}>
              <mesh material={vm} position={[0, 1.6, 0]}><cylinderGeometry args={[0.95, 0.95, 3.2, 40, 1, true]} /></mesh>
              <mesh material={vm} position={[0, 0.02, 0]}><cylinderGeometry args={[0.95, 0.95, 0.06, 40]} /></mesh>
              {fill > 0.01 && <mesh position={[0, 0.1 + 1.1 * fill, 0]}><cylinderGeometry args={[0.86, 0.86, 2.2 * fill, 40]} /><meshPhysicalMaterial color={it.c} roughness={0.12} clearcoat={1} transparent opacity={0.88} /></mesh>}
            </group>
            {k > 0.001 && k < 0.999 && <mesh position={b.toArray() as V3}><sphereGeometry args={[0.7, 32, 24]} /><meshPhysicalMaterial color={it.c} roughness={0.1} clearcoat={1} emissive={it.c} emissiveIntensity={0.25} /></mesh>}
          </group>
        );
      })}
    </>
  );
};

/* ---------- molecules ---------- */
const Atom: React.FC<{ p: V3; r: number; c: string; e?: number; o?: number }> = ({ p, r, c, e = 0, o = 1 }) => (
  <mesh position={p} castShadow><sphereGeometry args={[r, 28, 20]} /><meshPhysicalMaterial color={c} roughness={0.28} clearcoat={0.8} emissive={c} emissiveIntensity={e} transparent={o < 1} opacity={o} /></mesh>
);
const Bond: React.FC<{ a: V3; b: V3; r?: number; c?: string; o?: number }> = ({ a, b, r = 0.1, c = "#9CA0AE", o = 1 }) => {
  const A = new THREE.Vector3(...a), B = new THREE.Vector3(...b), mid = A.clone().add(B).multiplyScalar(0.5), len = A.distanceTo(B);
  const q = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), B.clone().sub(A).normalize());
  return <mesh position={mid.toArray() as V3} quaternion={q}><cylinderGeometry args={[r, r, len, 12]} /><meshStandardMaterial color={c} roughness={0.4} transparent={o < 1} opacity={o} /></mesh>;
};
export const CARB = "#3A3D48", HYD = "#F4F4F7", OXY = "#E5484D", SUL = "#F2C94C", SOD = "#8A6CF0";
/** zigzag carbon chain from p0 along dir, n carbons */
export const chainPts = (p0: V3, dir: V3, n: number, step = 0.78): V3[] => {
  const d = new THREE.Vector3(...dir).normalize(), up = Math.abs(d.y) > 0.9 ? new THREE.Vector3(1, 0, 0) : new THREE.Vector3(0, 1, 0);
  const side = new THREE.Vector3().crossVectors(d, up).normalize().cross(d).normalize();
  return Array.from({ length: n }, (_, i) => new THREE.Vector3(...p0).addScaledVector(d, i * step * 0.86).addScaledVector(side, i % 2 ? 0.32 : -0.32).toArray() as V3);
};
const Chain: React.FC<{ pts: V3[]; o?: number; h?: boolean }> = ({ pts, o = 1, h = true }) => (
  <>{pts.map((p, i) => (
    <group key={i}>
      <Atom p={p} r={0.34} c={CARB} o={o} />
      {i > 0 && <Bond a={pts[i - 1]} b={p} o={o} />}
      {h && <Atom p={[p[0], p[1] + (i % 2 ? 0.62 : -0.62), p[2] + 0.35]} r={0.17} c={HYD} o={o} />}
      {h && <Atom p={[p[0], p[1] + (i % 2 ? 0.62 : -0.62), p[2] - 0.35]} r={0.17} c={HYD} o={o} />}
    </group>
  ))}</>
);
/** SLES-like surfactant: sulfate head (right) + 12-carbon tail (left) + Na⁺ */
export const SURF = { head: [4.3, 0, 0] as V3, tail: [-1.0, 0, 0] as V3 };
export const SurfMolecule: React.FC<{ f: number; glowHead?: number; glowTail?: number }> = ({ f, glowHead = 0, glowTail = 0 }) => {
  const pts = chainPts([3.4, 0, 0], [-1, 0, 0], 12);
  return (
    <group rotation={[f * 0.006, Math.sin(f / 90) * 0.35, 0]}>
      <Chain pts={pts} />
      <Bond a={pts[0]} b={[4.3, 0, 0]} r={0.12} />
      <Atom p={[4.3, 0, 0]} r={0.5} c={SUL} e={0.45 * glowHead} />
      {[[5.0, 0.55, 0], [4.6, -0.6, 0.45], [4.5, 0.1, -0.75], [3.95, -0.45, -0.4]].map((p, i) => <group key={i}><Bond a={[4.3, 0, 0]} b={p as V3} r={0.09} /><Atom p={p as V3} r={0.34} c={OXY} e={0.45 * glowHead} /></group>)}
      <Atom p={[6.2, -0.4 + Math.sin(f / 40) * 0.25, 0.6]} r={0.46} c={SOD} o={0.85} />
      {glowTail > 0.02 && <mesh position={[-0.9, 0, 0]} rotation={[0, 0, Math.PI / 2]}><capsuleGeometry args={[1.05, 8.6, 8, 24]} /><meshBasicMaterial color="#F2B134" transparent opacity={0.16 * glowTail} depthWrite={false} /></mesh>}
      {glowHead > 0.02 && <mesh position={[4.6, 0, 0]}><sphereGeometry args={[1.5, 28, 20]} /><meshBasicMaterial color="#4DB6E8" transparent opacity={0.18 * glowHead} depthWrite={false} /></mesh>}
    </group>
  );
};

/* ---------- MICELLE: surfactants wrap an oil drop on a hair, then rinse it away ---------- */
const fib = (i: number, n: number) => { const y = 1 - (2 * (i + 0.5)) / n, r = Math.sqrt(1 - y * y), t = i * 2.399963; return new THREE.Vector3(Math.cos(t) * r, y, Math.sin(t) * r); };
export const micelleCenter = (f: number, lift: number): V3 => { const k = ramp(f, lift, lift + 90); return [k * 7, -0.6 + k * 5.2, k * -1]; };
export const MicelleScene: React.FC<{ f: number; come: number; done: number; lift: number }> = ({ f, come, done, lift }) => {
  const N = 46, c = new THREE.Vector3(...micelleCenter(f, lift));
  const oil = useM("oil", () => M("#F2C14E", { roughness: 0.08, clearcoat: 1, transparent: true, opacity: 0.92, emissive: "#B07A10", emissiveIntensity: 0.12 }));
  const head = useM("mh", () => M("#4DB6E8", { roughness: 0.2, clearcoat: 1 }));
  const tail = useM("mt", () => M("#F2B134", { roughness: 0.4 }));
  const hair = useM("hair", () => M("#5A3B26", { roughness: 0.55, clearcoat: 0.3 }));
  const wm = useM("wat", () => new THREE.MeshPhysicalMaterial({ color: "#9ED8F5", transparent: true, opacity: 0.35, roughness: 0.05, depthWrite: false }));
  return (
    <>
      <mesh rotation={[0, 0, Math.PI / 2]} position={[0, -2.75, 0]} material={hair} castShadow><cylinderGeometry args={[1.05, 1.05, 34, 48]} /></mesh>
      <mesh position={c.toArray() as V3} material={oil} scale={[1, 0.86 + 0.14 * ramp(f, done - 20, done + 20), 1]}><sphereGeometry args={[1.55, 48, 32]} /></mesh>
      {Array.from({ length: N }, (_, i) => {
        const d = fib(i, N), t0 = lerp(come, done, rnd(i, 7) * 0.85), k = ramp(f, t0, t0 + 40, out);
        const from = new THREE.Vector3((rnd(i) - 0.5) * 26, (rnd(i, 2) - 0.2) * 12, (rnd(i, 3) - 0.5) * 12);
        const drift = new THREE.Vector3(Math.sin((f + i * 17) / 50), Math.cos((f + i * 11) / 60), 0).multiplyScalar(0.6);
        const hp = from.clone().add(drift).lerp(c.clone().addScaledVector(d, 2.95), k);
        const dir = d.clone().lerp(new THREE.Vector3(rnd(i, 4) - 0.5, rnd(i, 5) - 0.5, rnd(i, 6) - 0.5).normalize(), 1 - k).normalize();
        const tp = hp.clone().addScaledVector(dir, -0.85);
        const q = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir);
        return (
          <group key={i}>
            <mesh position={hp.toArray() as V3} material={head}><sphereGeometry args={[0.36, 18, 14]} /></mesh>
            <mesh position={tp.toArray() as V3} quaternion={q} material={tail}><capsuleGeometry args={[0.12, 1.1, 4, 8]} /></mesh>
          </group>
        );
      })}
      {Array.from({ length: 26 }, (_, i) => {
        const x = ((rnd(i) * 40 + f * (0.08 + rnd(i, 2) * 0.06)) % 40) - 20;
        return <mesh key={"w" + i} position={[x, -1.2 + rnd(i, 3) * 8, (rnd(i, 4) - 0.5) * 8]} material={wm}><sphereGeometry args={[0.16 + rnd(i, 5) * 0.12, 12, 10]} /></mesh>;
      })}
    </>
  );
};

/* ---------- CUTICLE: lifted scales (−) smoothed by a cationic polymer (+) ---------- */
export const CUT = { n: 11, len: 2.2, x0: -11 };
export const polyLand = (j: number): V3 => [CUT.x0 + 1.6 + j * 2.75, 2.12, (rnd(j, 9) - 0.5) * 1.6];
export const CuticleScene: React.FC<{ f: number; dep: number; done: number }> = ({ f, dep, done }) => {
  const smooth = ramp(f, dep + 30, done + 30);
  const core = useM("hc", () => M("#6B4630", { roughness: 0.6, clearcoat: 0.25 }));
  const sc = useM("hs", () => M("#7C5238", { roughness: 0.45, clearcoat: 0.5, side: THREE.DoubleSide }));
  const pm = useM("pm", () => M("#3E7BFA", { roughness: 0.2, clearcoat: 1, emissive: "#1D4ED8", emissiveIntensity: 0.25 }));
  return (
    <group rotation={[0.18, -0.25, 0]}>
      <mesh rotation={[0, 0, Math.PI / 2]} material={core}><cylinderGeometry args={[1.85, 1.85, 26, 48]} /></mesh>
      {Array.from({ length: CUT.n }, (_, i) => {
        const lift = lerp(0.75 + rnd(i) * 0.4, 0.06, smooth);
        return <mesh key={i} position={[CUT.x0 + i * CUT.len + 1, 0, 0]} rotation={[0, 0, -Math.PI / 2]} material={sc}><cylinderGeometry args={[1.9, 1.9 + lift, CUT.len * 1.25, 48, 1, true]} /></mesh>;
      })}
      {Array.from({ length: 8 }, (_, j) => {
        const t0 = lerp(dep, done, j / 8), k = ramp(f, t0, t0 + 50, out), land = new THREE.Vector3(...polyLand(j));
        return <group key={j}>{Array.from({ length: 9 }, (_, b) => {
          const from = land.clone().add(new THREE.Vector3(-3 + b * 0.55, 9 + b * 0.25, 1));
          const to = land.clone().add(new THREE.Vector3((b - 4) * 0.5, 0.1 + 0.25 * Math.sin(b), Math.cos(b * 1.3) * 0.5));
          const p = from.lerp(to, k); p.y += Math.sin(k * Math.PI) * 1.2;
          return <mesh key={b} position={p.toArray() as V3} material={pm}><sphereGeometry args={[0.27, 14, 10]} /></mesh>;
        })}</group>;
      })}
    </group>
  );
};

/* ---------- JARS: preservative or not ---------- */
const JAR = [[0, 0], [2.3, 0], [2.5, 0.25], [2.5, 3.6], [2.3, 3.8], [0, 3.8]].map(([x, y]) => new THREE.Vector2(x, y));
export const jarX = (side: 0 | 1) => (side ? 3.6 : -3.6);
export const JarsScene: React.FC<{ f: number; grow: number; growEnd: number }> = ({ f, grow, growEnd }) => {
  const g = useMemo(() => new THREE.LatheGeometry(JAR, 56), []);
  const gm = useM("jar", () => glassM(0.2));
  const cream = useM("cream", () => M("#F3E6D2", { roughness: 0.5, clearcoat: 0.3 }));
  const mold = useM("mold", () => M("#6E8B5A", { roughness: 0.9 }));
  const mold2 = useM("mold2", () => M("#3F4A3A", { roughness: 0.95 }));
  return (
    <group rotation={[0, Math.sin(f / 160) * 0.15, 0]}>
      {[0, 1].map((s) => (
        <group key={s} position={[jarX(s as 0 | 1), 0, 0]}>
          <mesh position={[0, 1.55, 0]} material={cream}><cylinderGeometry args={[2.28, 2.28, 2.9, 48]} /></mesh>
          <mesh geometry={g} material={gm} />
          {s === 0 && Array.from({ length: 22 }, (_, i) => {
            const k = ramp(f, lerp(grow, growEnd, rnd(i, 3)), lerp(grow, growEnd, rnd(i, 3)) + 60), a = rnd(i) * Math.PI * 2, r = Math.sqrt(rnd(i, 2)) * 1.9;
            return k > 0.01 ? <mesh key={i} position={[Math.cos(a) * r, 3.0, Math.sin(a) * r]} scale={[k, k * 0.35, k]} material={i % 3 ? mold : mold2}><sphereGeometry args={[0.28 + rnd(i, 4) * 0.3, 14, 10]} /></mesh> : null;
          })}
        </group>
      ))}
    </group>
  );
};

/* ---------- SOAP bars ---------- */
export const SoapBars: React.FC<{ f: number }> = ({ f }) => {
  const geo = useMemo(() => new RoundedBoxGeometry(5.2, 1.7, 3.3, 5, 0.55), []);
  const cols = ["#F4E7D0", "#CFE6C8", "#E2D8F0"];
  return (
    <group rotation={[0, f * 0.006, 0]}>
      {cols.map((c, i) => (
        <mesh key={i} geometry={geo} position={[i === 2 ? 0.4 : (i - 0.5) * 1.2, 0.85 + i * 1.75, i === 1 ? 0.3 : 0]} rotation={[0, i * 0.5 - 0.4, 0]} castShadow>
          <meshPhysicalMaterial color={c} roughness={0.55} clearcoat={0.25} sheen={0.4} />
        </mesh>
      ))}
      <mesh position={[0, -0.02, 0]} receiveShadow><cylinderGeometry args={[6.5, 6.5, 0.04, 64]} /><meshPhysicalMaterial color="#C9A77C" roughness={0.7} /></mesh>
    </group>
  );
};

/* ---------- REACTION: triglyceride + 3 NaOH → 3 soap + glycerin ---------- */
export const RX = { back: (i: number): V3 => [-2.2, 2.2 - i * 2.2, 0], tailStart: (i: number): V3 => [-0.6, 2.2 - i * 2.2, 0] };
export const ReactionScene: React.FC<{ f: number; come: number; split: number }> = ({ f, come, split }) => {
  const k1 = ramp(f, come, come + 45, out), k2 = ramp(f, split, split + 55, out);
  const glow = ramp(f, split + 40, split + 70);
  return (
    <group rotation={[0, Math.sin(f / 120) * 0.25, 0]}>
      {[0, 1, 2].map((i) => {
        const b = RX.back(i), ts = RX.tailStart(i), off: V3 = [k2 * 2.4, (i - 1) * -k2 * 0.9, 0];
        const pts = chainPts([ts[0] + 1.0 + off[0], ts[1] + off[1], 0], [1, 0, 0], 10);
        const naFrom: V3 = [9 + i, 7 - i * 0.3, 2], naTo: V3 = [ts[0] + 0.1, ts[1] + 0.9, 0.6];
        const na = new THREE.Vector3(...naFrom).lerp(new THREE.Vector3(...naTo), k1).lerp(new THREE.Vector3(pts[0][0] - 0.8, pts[0][1] + 0.8, 0.6), k2);
        const oh = new THREE.Vector3(...naFrom).add(new THREE.Vector3(0.8, 0.2, 0)).lerp(new THREE.Vector3(ts[0] + 0.1, ts[1] - 0.6, 0.6), k1).lerp(new THREE.Vector3(b[0] - 1.1, b[1] - 0.2, 0.4), k2);
        const ester = new THREE.Vector3(ts[0] + 0.15, ts[1], 0).lerp(new THREE.Vector3(pts[0][0] - 0.7, pts[0][1], 0), k2);
        return (
          <group key={i}>
            <Atom p={b} r={0.42} c={CARB} e={0.5 * glow} />
            {i > 0 && <Bond a={RX.back(i - 1)} b={b} r={0.13} />}
            <Atom p={[b[0] - 0.6, b[1] + 0.5, -0.4]} r={0.17} c={HYD} />
            <Atom p={ester.toArray() as V3} r={0.36} c={OXY} />
            <Atom p={[ester.x + 0.35, ester.y + 0.62, 0.2]} r={0.3} c={OXY} />
            {k2 < 0.05 && <Bond a={b} b={ester.toArray() as V3} r={0.1} />}
            <Bond a={ester.toArray() as V3} b={pts[0]} r={0.1} />
            <Chain pts={pts} h={false} />
            <Atom p={na.toArray() as V3} r={0.5} c={SOD} e={0.3 * k1} />
            <Atom p={oh.toArray() as V3} r={0.36} c={OXY} />
            <Atom p={[oh.x - 0.4, oh.y - 0.35, oh.z + 0.25]} r={0.18} c={HYD} />
            {glow > 0.02 && <mesh position={[b[0] - 0.4, b[1], 0]}><sphereGeometry args={[1.25, 20, 16]} /><meshBasicMaterial color="#19A7A0" transparent opacity={0.14 * glow} depthWrite={false} /></mesh>}
          </group>
        );
      })}
    </group>
  );
};

/* ---------- OIL bottles ---------- */
const OILB = [[0, 0], [1.5, 0], [1.6, 0.2], [1.6, 5.6], [1.2, 6.6], [0.55, 7.2], [0.55, 8.1], [0, 8.1]].map(([x, y]) => new THREE.Vector2(x, y));
const OILL = [[0, 0.1], [1.48, 0.1], [1.5, 0.3], [1.5, 5.2], [0, 5.2]].map(([x, y]) => new THREE.Vector2(x, y));
export const oilX = (i: number) => (i - 1) * 4.6;
export const OilBottle: React.FC<{ c: string; pos?: V3; rot?: [number, number, number]; s?: number }> = ({ c, pos = [0, 0, 0], rot = [0, 0, 0], s = 1 }) => {
  const g = useMemo(() => new THREE.LatheGeometry(OILB, 56), []), l = useMemo(() => new THREE.LatheGeometry(OILL, 48), []);
  const gm = useM("oilg", () => glassM(0.22)), lm = useM("oill" + c, () => M(c, { roughness: 0.05, clearcoat: 1, transparent: true, opacity: 0.9 }));
  return (
    <group position={pos} rotation={rot} scale={s}>
      <mesh geometry={l} material={lm} renderOrder={-1} />
      <mesh geometry={g} material={gm} />
      <mesh position={[0, 8.4, 0]}><cylinderGeometry args={[0.62, 0.62, 0.6, 32]} /><meshPhysicalMaterial color="#14151B" roughness={0.3} /></mesh>
    </group>
  );
};
export const OilsScene: React.FC<{ f: number; items: { c: string; at: number }[] }> = ({ f, items }) => (
  <>{items.map((it, i) => { const k = ramp(f, it.at, it.at + 30, out); return <group key={i} position={[oilX(i), (1 - k) * 4, 0]} scale={0.001 + k}><OilBottle c={it.c} rot={[0, f * 0.004 + i, 0]} /></group>; })}</>
);

/* ---------- SCALE with three pours ---------- */
export const SCALE_DISPLAY: V3 = [0, 0.75, 3.05];
const BOWL = [[0, 0], [2.2, 0.05], [3.6, 0.8], [4.4, 2.3], [4.5, 2.6], [4.38, 2.6], [4.28, 2.3], [3.5, 0.9], [2.1, 0.18], [0, 0.13]].map(([x, y]) => new THREE.Vector2(x, y));
export const ScaleScene: React.FC<{ f: number; pours: { c: string; at: number; end: number; g: number }[] }> = ({ f, pours }) => {
  const bowl = useMemo(() => new THREE.LatheGeometry(BOWL, 64), []);
  const steel = useM("steel", () => new THREE.MeshPhysicalMaterial({ color: "#D9DDE4", metalness: 1, roughness: 0.18, side: THREE.DoubleSide }));
  const total = pours.reduce((n, p) => n + p.g * ramp(f, p.at + 20, p.end), 0), full = pours.reduce((n, p) => n + p.g, 0) || 1;
  const cur = pours.reduce((c, p, i) => (f >= p.at - 30 ? i : c), -1), P = pours[Math.max(0, cur)];
  const pk = P ? ramp(f, P.at - 30, P.at, out) * (1 - ramp(f, P.end, P.end + 30)) : 0;
  const lvl = 0.3 + 1.7 * (total / full);
  const oil = P ? P.c : "#E0A030";
  return (
    <>
      <mesh position={[0, 0.5, 0]} castShadow><boxGeometry args={[9.4, 1.0, 6.2]} /><meshPhysicalMaterial color="#14151B" roughness={0.35} clearcoat={0.6} /></mesh>
      <mesh position={[0, 1.08, 0]}><cylinderGeometry args={[3.6, 3.6, 0.16, 64]} /><meshPhysicalMaterial color="#C7CCD4" metalness={0.9} roughness={0.25} /></mesh>
      <mesh position={[0, 0.62, 3.11]}><planeGeometry args={[4.2, 0.62]} /><meshBasicMaterial color="#0B1F14" /></mesh>
      <group position={[0, 1.16, 0]}>
        <mesh geometry={bowl} material={steel} castShadow />
        {total > 0.5 && <mesh position={[0, lvl * 0.5, 0]}><cylinderGeometry args={[2.1 + lvl * 0.95, 2.1, lvl, 56]} /><meshPhysicalMaterial color={oil} roughness={0.05} clearcoat={1} transparent opacity={0.92} /></mesh>}
      </group>
      {P && pk > 0.01 && (
        <>
          <OilBottle c={P.c} s={0.8} pos={[4.4 - 0.6 * pk, 9.0, 0]} rot={[0, 0, lerp(0.2, 2.05, pk)]} />
          {f > P.at && f < P.end && <mesh position={[0.4, 5.4, 0]}><cylinderGeometry args={[0.13, 0.2, 6.6, 12]} /><meshPhysicalMaterial color={P.c} roughness={0.05} clearcoat={1} transparent opacity={0.85} /></mesh>}
        </>
      )}
    </>
  );
};

/* ---------- BEAKERS: lye into water ✓ / water onto lye ✗ ---------- */
const BEAK = [[0, 0], [2.6, 0], [2.7, 0.15], [2.7, 6.0], [3.0, 6.3], [2.95, 6.4], [2.6, 6.1], [0, 6.1]].map(([x, y]) => new THREE.Vector2(x, y));
export const beakX = (s: 0 | 1) => (s ? 4.6 : -4.6);
export const BeakersScene: React.FC<{ f: number; good: number; bad: number; showBad?: boolean }> = ({ f, good, bad, showBad = true }) => {
  const g = useMemo(() => new THREE.LatheGeometry(BEAK, 56), []);
  const gm = useM("bk", () => glassM(0.2));
  const wat = useM("bw", () => M("#7FC8EA", { roughness: 0.05, clearcoat: 1, transparent: true, opacity: 0.55, depthWrite: false }));
  const cry = useM("cry", () => M("#FFFFFF", { roughness: 0.3, clearcoat: 1 }));
  const steam = useM("steam", () => new THREE.MeshBasicMaterial({ color: "#ffffff", transparent: true, opacity: 0.35, depthWrite: false }));
  const red = useM("red", () => M("#E5484D", { roughness: 0.2, emissive: "#E5484D", emissiveIntensity: 0.5, transparent: true, opacity: 0.9 }));
  const L = beakX(0), R = beakX(1);
  const pourB = ramp(f, bad, bad + 30), splash = f - (bad + 26);
  return (
    <>
      {/* left: crystals fall into water, dissolve, warm steam */}
      <group position={[L, 0, 0]}>
        <mesh position={[0, 2.0, 0]} material={wat}><cylinderGeometry args={[2.55, 2.55, 3.8, 48]} /></mesh>
        <mesh geometry={g} material={gm} />
        {Array.from({ length: 30 }, (_, i) => {
          const t0 = good + i * 3, k = f - t0; if (k < 0) return null;
          const y = Math.max(1.0, 10 - 0.012 * k * k - 0.05 * k), s = Math.max(0, 1 - Math.max(0, k - 50) / 60);
          return s > 0 ? <mesh key={i} position={[(rnd(i) - 0.5) * 1.6, y, (rnd(i, 2) - 0.5) * 1.6]} rotation={[rnd(i, 3) * 3, rnd(i, 4) * 3, 0]} scale={s} material={cry}><boxGeometry args={[0.32, 0.32, 0.32]} /></mesh> : null;
        })}
        {Array.from({ length: 16 }, (_, i) => {
          const k = f - good - 50 - i * 9; if (k < 0) return null; const kk = (k % 140) / 140;
          return <mesh key={"s" + i} position={[(rnd(i, 5) - 0.5) * 2 + Math.sin(kk * 6 + i) * 0.5, 4.4 + kk * 6, (rnd(i, 6) - 0.5)]} scale={0.4 + kk * 1.3} material={steam}><sphereGeometry args={[0.5, 14, 10]} /></mesh>;
        })}
      </group>
      {/* right: water poured onto dry lye → spatter */}
      {showBad && <group position={[R, 0, 0]}>
        {Array.from({ length: 26 }, (_, i) => <mesh key={i} position={[(rnd(i) - 0.5) * 3, 0.35 + rnd(i, 2) * 0.4, (rnd(i, 3) - 0.5) * 3]} rotation={[rnd(i, 4) * 3, rnd(i, 5) * 3, 0]} material={cry}><boxGeometry args={[0.34, 0.34, 0.34]} /></mesh>)}
        <mesh geometry={g} material={gm} />
        {pourB > 0.01 && f < bad + 70 && <mesh position={[0, 6.5, 0]}><cylinderGeometry args={[0.15, 0.22, 11, 12]} /><meshPhysicalMaterial color="#7FC8EA" transparent opacity={0.7} /></mesh>}
        {splash > 0 && Array.from({ length: 36 }, (_, i) => {
          const a = rnd(i) * Math.PI * 2, sp = 0.09 + rnd(i, 2) * 0.12, up = 0.22 + rnd(i, 3) * 0.2, t = Math.min(splash, 60);
          const x = Math.cos(a) * sp * t, z = Math.sin(a) * sp * t, y = 1 + up * t - 0.006 * t * t;
          return y > 0 ? <mesh key={"sp" + i} position={[x, y, z]} material={red} scale={1 - t / 90}><sphereGeometry args={[0.2, 10, 8]} /></mesh> : null;
        })}
      </group>}
    </>
  );
};

/* =====================================================================================
   v2 (2026-12-14, full course): bench of tools, cold-process pot → mould, oil infusion in a water bath,
   emulsion (with / without emulsifier), pH strip test, curing rack, two-phase cream making, product line-up,
   amber dropper bottles, cream jar.
   ===================================================================================== */
const wood = (c = "#C9A77C") => M(c, { roughness: 0.75, clearcoat: 0.1 });
const steelM = () => new THREE.MeshPhysicalMaterial({ color: "#D9DDE4", metalness: 1, roughness: 0.2, side: THREE.DoubleSide });
export const PH_COLS = ["#E5484D", "#EC5F45", "#F2994A", "#F2B34A", "#F2C94C", "#C9D65A", "#8FD16B", "#6FCF97", "#3FB8AF", "#2F9BD6", "#3F7FD8", "#5B5BD6", "#7347D4", "#8A3FD1", "#6E2FA8"];
export const phColor = (ph: number) => PH_COLS[Math.max(0, Math.min(14, Math.round(ph)))];

/* amber dropper bottle */
const AMB = [[0, 0], [1.25, 0], [1.35, 0.15], [1.35, 3.6], [1.05, 4.3], [0.5, 4.6], [0.5, 5.1], [0, 5.1]].map(([x, y]) => new THREE.Vector2(x, y));
const AMBL = (k: number) => [[0, 0.1], [1.22, 0.1], [1.25, 0.25], [1.25, 0.25 + 3.2 * k], [0, 0.25 + 3.2 * k]].map(([x, y]) => new THREE.Vector2(x, y));
export const AmberBottle: React.FC<{ pos?: V3; rot?: [number, number, number]; s?: number; fill?: number; oil?: string }> = ({ pos = [0, 0, 0], rot = [0, 0, 0], s = 1, fill = 0.85, oil = "#E7B43A" }) => {
  const g = useMemo(() => new THREE.LatheGeometry(AMB, 48), []);
  const l = useMemo(() => new THREE.LatheGeometry(AMBL(Math.max(0.02, fill)), 40), [Math.round(fill * 40)]); // eslint-disable-line
  const am = useM("amb", () => new THREE.MeshPhysicalMaterial({ color: "#9A4A12", roughness: 0.08, transmission: 0, transparent: true, opacity: 0.62, clearcoat: 1, side: THREE.DoubleSide, depthWrite: false }));
  const lm = useM("ambl" + oil, () => M(oil, { roughness: 0.05, clearcoat: 1, transparent: true, opacity: 0.9 }));
  return (
    <group position={pos} rotation={rot} scale={s}>
      {fill > 0.02 && <mesh geometry={l} material={lm} renderOrder={-1} />}
      <mesh geometry={g} material={am} castShadow />
      <mesh position={[0, 5.35, 0]}><cylinderGeometry args={[0.62, 0.62, 0.55, 28]} /><meshPhysicalMaterial color="#14151B" roughness={0.35} /></mesh>
      <mesh position={[0, 6.2, 0]}><capsuleGeometry args={[0.42, 0.9, 6, 16]} /><meshPhysicalMaterial color="#1E1F26" roughness={0.6} /></mesh>
    </group>
  );
};

/* cream jar (open) with a swirl */
export const CreamJar: React.FC<{ pos?: V3; s?: number; cream?: string; f?: number; scoop?: number }> = ({ pos = [0, 0, 0], s = 1, cream = "#F3E6D2", f = 0, scoop = 0 }) => {
  const g = useMemo(() => new THREE.LatheGeometry(JAR, 56), []);
  const gm = useM("jar2", () => glassM(0.24));
  const cm = useM("cr" + cream, () => M(cream === "#F3E6D2" ? "#EFDDBF" : cream, { roughness: 0.45, clearcoat: 0.35, sheen: 0.5 }));
  return (
    <group position={pos} scale={s}>
      <mesh position={[0, 1.6, 0]} material={cm}><cylinderGeometry args={[2.28, 2.28, 3.0, 48]} /></mesh>
      {Array.from({ length: 3 }, (_, i) => <mesh key={i} position={[0, 3.15 + i * 0.28, 0]} rotation={[Math.PI / 2, 0, f * 0.01 + i]} material={cm}><torusGeometry args={[1.6 - i * 0.5, 0.32 - i * 0.06, 12, 40]} /></mesh>)}
      <mesh geometry={g} material={gm} />
      <mesh position={[3.4, 0.35, -2.6]} rotation={[0.1, 0.4, 0.15]}><cylinderGeometry args={[2.6, 2.6, 0.7, 48]} /><meshPhysicalMaterial color="#14151B" roughness={0.3} clearcoat={0.7} /></mesh>
      {scoop > 0.01 && <group position={[-1.2 - scoop * 0.6, 3.4 + scoop * 2.6, 0.4]} rotation={[0, 0, 0.5]}>
        <mesh><boxGeometry args={[0.6, 4.2, 0.12]} /><meshPhysicalMaterial color="#E9EEF6" roughness={0.3} /></mesh>
        <mesh position={[0, -2.1, 0.15]} material={cm}><sphereGeometry args={[0.6, 20, 14]} /></mesh>
      </group>}
    </group>
  );
};

/* ---------- BENCH: 7 tools, numbered in this order ---------- */
export const BENCH: V3[] = [[-9, 3.2, 1.5], [-3.6, 6.0, -1.2], [1.4, 10.5, -2], [5.2, 7.6, -0.6], [9.2, 3.0, 1.6], [-6.4, 2.6, 5.2], [4.2, 2.8, 5.0]];
export const BenchScene: React.FC<{ f: number; items: { at: number }[] }> = ({ f, items }) => {
  const st = useM("st2", steelM), wm = useM("wd", () => wood("#D8BE97"));
  const pop = (i: number) => (items[i] ? 0.001 + ramp(f, items[i].at - 6, items[i].at + 18, out) : 1);
  return (
    <group rotation={[0, Math.sin(f / 200) * 0.12, 0]}>
      <mesh position={[0, -0.25, 1.5]} material={wm} receiveShadow><boxGeometry args={[26, 0.5, 12]} /></mesh>
      {/* 1 scale */}
      <group position={[-9, 0, 1.5]} scale={pop(0)}>
        <mesh position={[0, 0.45, 0]} castShadow><boxGeometry args={[5, 0.9, 4.2]} /><meshPhysicalMaterial color="#14151B" roughness={0.35} clearcoat={0.6} /></mesh>
        <mesh position={[0, 0.98, -0.3]}><boxGeometry args={[4.2, 0.12, 3.2]} /><meshPhysicalMaterial color="#C7CCD4" metalness={0.9} roughness={0.25} /></mesh>
        <mesh position={[0, 0.5, 2.11]}><planeGeometry args={[2.6, 0.5]} /><meshBasicMaterial color="#0E2A1C" /></mesh>
      </group>
      {/* 2 stainless / PP jug */}
      <group position={[-3.6, 0, -1.2]} scale={pop(1)}>
        <mesh position={[0, 2.6, 0]} material={st} castShadow><cylinderGeometry args={[2.2, 1.9, 5.2, 48, 1, true]} /></mesh>
        <mesh position={[0, 0.05, 0]} material={st}><cylinderGeometry args={[1.9, 1.9, 0.1, 48]} /></mesh>
        <mesh position={[2.5, 3.2, 0]} rotation={[0, 0, Math.PI / 2]} material={st}><torusGeometry args={[1.1, 0.18, 10, 24, Math.PI]} /></mesh>
      </group>
      {/* 3 stick blender */}
      <group position={[1.4, 0, -2]} scale={pop(2)} rotation={[0, 0, 0.12]}>
        <mesh position={[0, 0.7, 0]} material={st}><sphereGeometry args={[1.0, 32, 16, 0, Math.PI * 2, 0, Math.PI / 2]} /></mesh>
        <mesh position={[0, 3.6, 0]} material={st}><cylinderGeometry args={[0.3, 0.3, 5.4, 20]} /></mesh>
        <mesh position={[0, 8.3, 0]} castShadow><capsuleGeometry args={[0.85, 3.6, 8, 24]} /><meshPhysicalMaterial color="#F4F4F7" roughness={0.3} clearcoat={0.8} /></mesh>
        <mesh position={[0, 9.2, 0.82]}><boxGeometry args={[0.5, 1.0, 0.1]} /><meshPhysicalMaterial color="#FF5A1F" roughness={0.4} /></mesh>
      </group>
      {/* 4 thermometer */}
      <group position={[5.2, 0.3, -0.6]} rotation={[0, 0, -0.35]} scale={pop(3)}>
        <mesh position={[0, 3.6, 0]}><cylinderGeometry args={[0.16, 0.16, 7, 14]} /><meshPhysicalMaterial color="#E9EEF6" roughness={0.1} transparent opacity={0.7} /></mesh>
        <mesh position={[0, 0.3, 0]}><sphereGeometry args={[0.3, 16, 12]} /><meshPhysicalMaterial color="#E5484D" roughness={0.2} /></mesh>
        <mesh position={[0, 7.4, 0]}><cylinderGeometry args={[0.5, 0.5, 0.9, 20]} /><meshPhysicalMaterial color="#14151B" /></mesh>
      </group>
      {/* 5 pH strips */}
      <group position={[9.2, 0, 1.6]} scale={pop(4)}>
        <mesh position={[0, 0.9, 0]} castShadow><boxGeometry args={[2.4, 1.8, 1.4]} /><meshPhysicalMaterial color="#F4F4F7" roughness={0.5} /></mesh>
        <mesh position={[0, 1.7, 0.72]}><planeGeometry args={[2.0, 0.2]} /><meshBasicMaterial color="#FF5A1F" /></mesh>
        {[0, 1, 2].map((i) => <group key={i} position={[-0.6 + i * 0.6, 2.3 + i * 0.25, 0]} rotation={[0, 0, -0.2 + i * 0.2]}>
          <mesh><boxGeometry args={[0.28, 2.6, 0.04]} /><meshStandardMaterial color="#ffffff" /></mesh>
          {[0, 1, 2, 3].map((j) => <mesh key={j} position={[0, 0.8 + j * 0.32, 0.03]}><boxGeometry args={[0.26, 0.24, 0.02]} /><meshStandardMaterial color={PH_COLS[(i * 4 + j * 3 + 3) % 15]} /></mesh>)}
        </group>)}
      </group>
      {/* 6 goggles + gloves */}
      <group position={[-6.4, 0, 5.2]} scale={pop(5)}>
        <mesh position={[-0.9, 0.9, 0]} rotation={[0, 0, 0]}><sphereGeometry args={[0.95, 24, 16]} /><meshPhysicalMaterial color="#BFE3F2" roughness={0.05} transparent opacity={0.55} clearcoat={1} /></mesh>
        <mesh position={[0.9, 0.9, 0]}><sphereGeometry args={[0.95, 24, 16]} /><meshPhysicalMaterial color="#BFE3F2" roughness={0.05} transparent opacity={0.55} clearcoat={1} /></mesh>
        <mesh position={[0, 0.9, -0.2]} rotation={[Math.PI / 2, 0, 0]}><torusGeometry args={[2.0, 0.16, 10, 40, Math.PI]} /><meshPhysicalMaterial color="#14151B" /></mesh>
        <group position={[3.4, 0.25, 0.4]} rotation={[-Math.PI / 2, 0, 0.3]}>
          <mesh><boxGeometry args={[1.9, 2.2, 0.5]} /><meshPhysicalMaterial color="#5B5BD6" roughness={0.6} /></mesh>
          {[-0.7, -0.23, 0.23, 0.7].map((x, i) => <mesh key={i} position={[x, 1.85, 0]}><capsuleGeometry args={[0.22, 1.1, 4, 10]} /><meshPhysicalMaterial color="#5B5BD6" roughness={0.6} /></mesh>)}
          <mesh position={[-1.25, 0.3, 0]} rotation={[0, 0, 0.9]}><capsuleGeometry args={[0.24, 0.9, 4, 10]} /><meshPhysicalMaterial color="#5B5BD6" roughness={0.6} /></mesh>
        </group>
      </group>
      {/* 7 silicone loaf mould */}
      <group position={[4.2, 0, 5.0]} scale={pop(6)}>
        <mesh position={[0, 0.9, 0]} castShadow><boxGeometry args={[6, 1.8, 2.6]} /><meshPhysicalMaterial color="#F28C6B" roughness={0.7} /></mesh>
        <mesh position={[0, 1.55, 0]}><boxGeometry args={[5.4, 0.6, 2.0]} /><meshPhysicalMaterial color="#C9634A" roughness={0.8} /></mesh>
      </group>
    </group>
  );
};

/* ---------- POT: oils + lye solution, stick blender to trace, pour into a mould ---------- */
export const POT = { pot: [-3.5, 6.2, 0] as V3, blender: [-2.8, 11.2, 0] as V3, mould: [6.2, 3.4, 0] as V3 };
export const PotScene: React.FC<{ f: number; blend: number; trace: number; pour: number; batter?: string }> = ({ f, blend, trace, pour, batter = "#F1E4C8" }) => {
  const st = useM("st3", steelM);
  const kb = ramp(f, blend - 20, blend + 10, out), kt = ramp(f, blend + 10, trace + 20), kp = ramp(f, pour, pour + 30, out), fill = ramp(f, pour + 25, pour + 120);
  const blending = f > blend && f < trace + 40;
  const col = new THREE.Color("#E9C46A").lerp(new THREE.Color(batter), kt);
  const bm = useM("bat", () => M("#E9C46A", { roughness: 0.35, clearcoat: 0.5, transparent: true }));
  (bm as any).color = col; (bm as any).opacity = 0.82 + 0.18 * kt;
  const lvl = 3.2 * (1 - 0.55 * fill);
  return (
    <>
      <group position={[-3.5, 0, 0]} rotation={[0, 0, kp * -0.55 * (1 - ramp(f, pour + 130, pour + 160))]}>
        <mesh position={[0, 2.6, 0]} material={st} castShadow><cylinderGeometry args={[3.2, 3.0, 5.2, 56, 1, true]} /></mesh>
        <mesh position={[0, 0.05, 0]} material={st}><cylinderGeometry args={[3.0, 3.0, 0.1, 56]} /></mesh>
        <mesh position={[0, 0.1 + lvl / 2, 0]} material={bm}><cylinderGeometry args={[3.08, 3.0, lvl, 56]} /></mesh>
        {kt > 0.5 && [0, 1, 2].map((i) => <mesh key={i} position={[Math.sin(i * 2.1) * 1.2, 0.18 + lvl, Math.cos(i * 2.1) * 1.0]} rotation={[Math.PI / 2, 0, i]} material={bm}><torusGeometry args={[0.6 + i * 0.35, 0.09 * (kt - 0.5) * 2, 8, 30]} /></mesh>)}
      </group>
      {kb > 0.01 && fill < 0.05 && <group position={[-2.8 + (blending ? Math.sin(f / 4) * 0.25 : 0), 13 - kb * 9.5 + (1 - ramp(f, trace + 20, trace + 50)) * 0 + ramp(f, trace + 20, trace + 50) * 9, 0]}>
        <mesh position={[0, 0.7, 0]} material={st}><sphereGeometry args={[0.9, 28, 14, 0, Math.PI * 2, 0, Math.PI / 2]} /></mesh>
        <mesh position={[0, 3.4, 0]} material={st}><cylinderGeometry args={[0.26, 0.26, 5, 18]} /></mesh>
        <mesh position={[0, 7.6, 0]}><capsuleGeometry args={[0.8, 3.2, 8, 24]} /><meshPhysicalMaterial color="#F4F4F7" roughness={0.3} clearcoat={0.8} /></mesh>
      </group>}
      {kp > 0.3 && f < pour + 130 && <mesh position={[1.4, 4.8, 0]} rotation={[0, 0, -0.5]}><cylinderGeometry args={[0.28, 0.42, 3.4, 14]} /><meshPhysicalMaterial color={batter} roughness={0.35} /></mesh>}
      <group position={[6.2, 0, 0]}>
        <mesh position={[0, 1.3, 0]} castShadow><boxGeometry args={[7, 2.6, 3.4]} /><meshPhysicalMaterial color="#F28C6B" roughness={0.7} transparent opacity={0.92} /></mesh>
        <mesh position={[0, 2.62, 0]}><boxGeometry args={[6.3, 0.04, 2.7]} /><meshPhysicalMaterial color="#B85A43" roughness={0.8} /></mesh>
        {fill > 0.01 && <mesh position={[0, 2.64, 0]}><boxGeometry args={[6.2, 0.06, 2.6]} /><meshPhysicalMaterial color={batter} roughness={0.4} transparent opacity={Math.min(1, fill * 1.5)} /></mesh>}
      </group>
    </>
  );
};

/* ---------- INFUSE: herbs in oil, jar in a water bath, then into amber bottles ---------- */
export const INF = { bath: [-3, 2.4, 3.6] as V3, jar: [-3, 8.6, 0] as V3, bottles: [6.4, 7.6, 0] as V3 };
export const InfuseScene: React.FC<{ f: number; heat: number; bottle: number; herb?: string; oil?: string }> = ({ f, heat, bottle, herb = "#4E7A3A", oil = "#E7B43A" }) => {
  const st = useM("st4", steelM), gm = useM("ijar", () => glassM(0.22));
  const wat = useM("iw", () => M("#9ED8F5", { roughness: 0.05, clearcoat: 1, transparent: true, opacity: 0.5, depthWrite: false }));
  const om = useM("io" + oil, () => M(oil, { roughness: 0.05, clearcoat: 1, transparent: true, opacity: 0.8, depthWrite: false }));
  const hm = useM("ih" + herb, () => M(herb, { roughness: 0.6, side: THREE.DoubleSide }));
  const steam = useM("ist", () => new THREE.MeshBasicMaterial({ color: "#ffffff", transparent: true, opacity: 0.3, depthWrite: false }));
  const hk = ramp(f, heat, heat + 60), bk = ramp(f, bottle, bottle + 70);
  const g = useMemo(() => new THREE.LatheGeometry(JAR.map((p) => new THREE.Vector2(p.x * 0.9, p.y * 1.5)), 48), []);
  return (
    <>
      <group position={[-3, 0, 0]}>
        <mesh position={[0, 2.3, 0]} material={st} castShadow><cylinderGeometry args={[4.4, 4.1, 4.6, 56, 1, true]} /></mesh>
        <mesh position={[0, 0.05, 0]} material={st}><cylinderGeometry args={[4.1, 4.1, 0.1, 56]} /></mesh>
        <mesh position={[0, 1.7, 0]} material={wat}><cylinderGeometry args={[4.3, 4.05, 3.3, 56]} /></mesh>
        <mesh position={[5.0, 3.9, 0]} rotation={[0, 0, Math.PI / 2]}><cylinderGeometry args={[0.3, 0.3, 3.2, 14]} /><meshPhysicalMaterial color="#14151B" roughness={0.4} /></mesh>
        <group position={[0, 0.6, 0]}>
          <mesh position={[0, 2.6, 0]} material={om}><cylinderGeometry args={[1.95, 1.95, 4.6, 40]} /></mesh>
          <mesh geometry={g} material={gm} />
          {Array.from({ length: 16 }, (_, i) => {
            const a = rnd(i) * Math.PI * 2 + f * (0.004 + 0.006 * hk), r = 0.4 + rnd(i, 2) * 1.3, y = 0.8 + rnd(i, 3) * 3.6 + Math.sin(f / 50 + i) * 0.15 * hk;
            return <mesh key={i} position={[Math.cos(a) * r, y, Math.sin(a) * r]} rotation={[rnd(i, 4) * 3, a, rnd(i, 5) * 3]} scale={[1, 0.18, 0.55]} material={hm}><sphereGeometry args={[0.5, 12, 8]} /></mesh>;
          })}
        </group>
        {Array.from({ length: 14 }, (_, i) => {
          const k = f - heat - i * 10; if (k < 0) return null; const kk = (k % 150) / 150;
          return <mesh key={"s" + i} position={[(rnd(i, 6) - 0.5) * 6 + Math.sin(kk * 6 + i) * 0.5, 4.8 + kk * 6, (rnd(i, 7) - 0.5) * 3]} scale={(0.4 + kk * 1.2) * hk} material={steam}><sphereGeometry args={[0.55, 12, 9]} /></mesh>;
        })}
      </group>
      {bk > 0.01 && [0, 1].map((i) => <AmberBottle key={i} pos={[5.4 + i * 3.0, 0, i ? 0.8 : -0.6]} s={0.001 + ramp(f, bottle + i * 15, bottle + i * 15 + 25, out) * 1.1} fill={ramp(f, bottle + 30 + i * 15, bottle + 90 + i * 15) * 0.85} oil={oil} />)}
    </>
  );
};

/* ---------- EMULSION: left = oil + water only (separates), right = with emulsifier (turns into cream) ---------- */
export const EMU = { left: [-4.6, 8.4, 0] as V3, right: [4.6, 8.4, 0] as V3 };
export const EmulsionScene: React.FC<{ f: number; shake: number; emul: number; cream?: string }> = ({ f, shake, emul, cream = "#F6F0E6" }) => {
  const g = useMemo(() => new THREE.LatheGeometry(BEAK, 56), []);
  const gm = useM("ebk", () => glassM(0.2));
  const wat = useM("ew", () => M("#9ED8F5", { roughness: 0.05, clearcoat: 1, transparent: true, opacity: 0.55, depthWrite: false }));
  const oil = useM("eo", () => M("#F2C14E", { roughness: 0.05, clearcoat: 1, transparent: true, opacity: 0.85, depthWrite: false }));
  const drop = useM("ed", () => M("#F2C14E", { roughness: 0.1, clearcoat: 1 }));
  const em = useM("eh", () => M("#4DB6E8", { roughness: 0.2, clearcoat: 1 }));
  const ks = ramp(f, shake, shake + 40), sep = ramp(f, shake + 80, shake + 200), ke = ramp(f, emul, emul + 40), kc = ramp(f, emul + 40, emul + 130);
  const crM = useM("ecr", () => M(cream, { roughness: 0.4, clearcoat: 0.4, transparent: true }));
  (crM as any).opacity = kc;
  const wob = (s: number) => (f > shake && f < shake + 80 ? Math.sin(f / 2.2 + s) * 0.12 : 0);
  const mix = ks * (1 - sep); // left: mixed then separated again
  return (
    <>
      {[0, 1].map((side) => {
        const right = side === 1, m = right ? Math.max(ks, 0) : mix;
        return (
          <group key={side} position={[right ? 4.6 : -4.6, 0, 0]} rotation={[0, 0, wob(side)]}>
            {(!right || kc < 0.98) && <mesh position={[0, 1.5 + (right ? 0 : 0), 0]} material={wat}><cylinderGeometry args={[2.55, 2.55, 2.8, 48]} /></mesh>}
            {(!right || kc < 0.98) && (1 - m) > 0.02 && <mesh position={[0, 3.3, 0]} material={oil} scale={[1, Math.max(0.02, 1 - m), 1]}><cylinderGeometry args={[2.55, 2.55, 1.0, 48]} /></mesh>}
            {Array.from({ length: 26 }, (_, i) => {
              const a = rnd(i + side * 50) * Math.PI * 2, r = Math.sqrt(rnd(i, 2)) * 2.1, y = 0.5 + rnd(i, 3) * 3.4 + Math.sin(f / 30 + i) * 0.1;
              const s = m * (right ? lerp(0.34, 0.16, ke) : 0.42 * (0.6 + rnd(i, 4)));
              return s > 0.02 ? <mesh key={i} position={[Math.cos(a) * r, y, Math.sin(a) * r]} scale={s} material={drop}><sphereGeometry args={[1, 14, 10]} /></mesh> : null;
            })}
            {right && ke > 0.01 && kc < 0.95 && Array.from({ length: 18 }, (_, i) => {
              const a = rnd(i, 8) * Math.PI * 2, r = Math.sqrt(rnd(i, 9)) * 2.0;
              const y = lerp(9, 0.8 + rnd(i, 10) * 3.2, ramp(f, emul + i * 2, emul + 30 + i * 2, out));
              return <mesh key={"e" + i} position={[Math.cos(a) * r, y, Math.sin(a) * r]} material={em}><sphereGeometry args={[0.2, 10, 8]} /></mesh>;
            })}
            {right && kc > 0.01 && <mesh position={[0, 2.05, 0]} material={crM}><cylinderGeometry args={[2.58, 2.58, 3.9, 48]} /></mesh>}
            <mesh geometry={g} material={gm} />
          </group>
        );
      })}
    </>
  );
};

/* ---------- STRIP: dip a pH strip, read the colour on the chart ---------- */
export const chartPos = (v: number): V3 => [lerp(-1, 11.6, v / 14), 8.2, -2];
export const StripScene: React.FC<{ f: number; dip: number; read: number; ph: number; liquid?: string }> = ({ f, dip, read, ph, liquid = "#8CC9E8" }) => {
  const g = useMemo(() => new THREE.LatheGeometry(BEAK, 56), []);
  const gm = useM("sbk", () => glassM(0.2));
  const lm = useM("sl" + liquid, () => M(liquid, { roughness: 0.1, clearcoat: 1, transparent: true, opacity: 0.85 }));
  const kd = ramp(f, dip, dip + 25, out), ku = ramp(f, dip + 45, dip + 70, out), kr = ramp(f, read, read + 40, out);
  const col = new THREE.Color("#F2E6A6").lerp(new THREE.Color(phColor(ph)), ramp(f, dip + 30, dip + 60));
  const pad = useM("pad", () => new THREE.MeshStandardMaterial({ color: "#F2E6A6" })); (pad as any).color = col;
  const base = new THREE.Vector3(-5, 11 - 6 * kd + 6 * ku, 0), tgt = new THREE.Vector3(...chartPos(ph)).add(new THREE.Vector3(0, -1.25, 1.0));
  const sp = base.lerp(tgt, kr);
  return (
    <>
      <group position={[-5, 0, 0]}>
        <mesh position={[0, 2.0, 0]} material={lm}><cylinderGeometry args={[2.55, 2.55, 3.8, 48]} /></mesh>
        <mesh geometry={g} material={gm} />
      </group>
      <group position={sp.toArray() as V3} rotation={[0, 0, Math.PI * kr]}>
        <mesh position={[0, 2.2, 0]}><boxGeometry args={[0.55, 5.2, 0.05]} /><meshStandardMaterial color="#ffffff" /></mesh>
        <mesh position={[0, 0.0, 0.05]} material={pad}><boxGeometry args={[0.52, 0.6, 0.04]} /></mesh>
      </group>
      <group>
        {PH_COLS.map((c, i) => { const p = chartPos(i); return <mesh key={i} position={p}><boxGeometry args={[0.78, 1.1, 0.25]} /><meshStandardMaterial color={c} roughness={0.5} /></mesh>; })}
        <mesh position={[5.3, 8.2, -2.3]}><boxGeometry args={[13.6, 1.8, 0.2]} /><meshStandardMaterial color="#ffffff" roughness={0.6} /></mesh>
      </group>
    </>
  );
};

/* ---------- RACK: bars curing on a wooden rack ---------- */
export const RackScene: React.FC<{ f: number; from: number; to: number; color?: string }> = ({ f, from, to, color = "#F4E7D0" }) => {
  const geo = useMemo(() => new RoundedBoxGeometry(3.0, 1.2, 2.0, 4, 0.3), []);
  const wm = useM("rk", () => wood("#B98B5A"));
  const k = ramp(f, from, to);
  const bm = useM("rb" + color, () => M(color, { roughness: 0.3, clearcoat: 0.6, sheen: 0.4 })); (bm as any).roughness = 0.3 + 0.5 * k; (bm as any).clearcoat = 0.6 * (1 - k);
  return (
    <group rotation={[0, -0.25 + Math.sin(f / 180) * 0.08, 0]}>
      {[0, 1].map((r) => <group key={r} position={[0, r * 4.2, -r * 1.2]}>
        {[-1.6, 0, 1.6].map((z, i) => <mesh key={i} position={[0, 0, z]} material={wm} castShadow><boxGeometry args={[18, 0.3, 0.6]} /></mesh>)}
        {Array.from({ length: 5 }, (_, i) => <mesh key={i} geometry={geo} material={bm} position={[-7 + i * 3.5, 0.75, 0]} scale={[1 - 0.04 * k, 1 - 0.05 * k, 1 - 0.04 * k]} castShadow />)}
      </group>)}
      {[-8.8, 8.8].map((x, i) => <mesh key={i} position={[x, 2.2, -0.6]} material={wm}><boxGeometry args={[0.5, 6.4, 4.4]} /></mesh>)}
    </group>
  );
};

/* ---------- PHASES: water phase + oil phase heated, combined, blended into a cream ---------- */
export const PHA = { water: [-5, 8.6, 0] as V3, oil: [5, 8.6, 0] as V3, cream: [0, 9.4, 0] as V3 };
export const PhasesScene: React.FC<{ f: number; heat: number; join: number; blend: number; cream?: string }> = ({ f, heat, join, blend, cream = "#F6F0E6" }) => {
  const g = useMemo(() => new THREE.LatheGeometry(BEAK, 56), []);
  const gm = useM("pbk", () => glassM(0.2));
  const wat = useM("pw", () => M("#BFE3F2", { roughness: 0.05, clearcoat: 1, transparent: true, opacity: 0.6, depthWrite: false }));
  const oil = useM("po", () => M("#F2D27A", { roughness: 0.05, clearcoat: 1, transparent: true, opacity: 0.85, depthWrite: false }));
  const wax = useM("pwx", () => M("#FFFDF5", { roughness: 0.5 }));
  const cr = useM("pcr" + cream, () => M(cream, { roughness: 0.4, clearcoat: 0.4, sheen: 0.4 }));
  const hot = useM("hp", () => M("#2A2C36", { roughness: 0.4, clearcoat: 0.6 }));
  const glow = useM("hg", () => new THREE.MeshBasicMaterial({ color: "#FF5A1F", transparent: true, opacity: 0.6 }));
  const kh = ramp(f, heat, heat + 70), melt = ramp(f, heat + 20, heat + 110), kj = ramp(f, join, join + 50, out), kb = ramp(f, blend, blend + 90);
  const tilt = kj * (1 - ramp(f, join + 70, join + 100)), back = ramp(f, join + 90, join + 140);
  return (
    <>
      {[-5, 5].map((x, i) => <group key={i} position={[x, -0.6, 0]}>
        <mesh position={[0, 0.3, 0]} material={hot}><boxGeometry args={[6.6, 0.6, 6.6]} /></mesh>
        <mesh position={[0, 0.62, 0]} rotation={[-Math.PI / 2, 0, 0]} material={glow} scale={kh}><ringGeometry args={[1.6, 2.4, 40]} /></mesh>
      </group>)}
      {/* water phase (receives) */}
      <group position={[-5 + kj * 3.5, 0.1, 0]}>
        <mesh position={[0, 1.6 + kj * 0.4, 0]} material={kb > 0.4 ? cr : wat}><cylinderGeometry args={[2.55, 2.55, 3.0 + kj * 0.9, 48]} /></mesh>
        <mesh geometry={g} material={gm} />
      </group>
      {/* oil phase (pours) */}
      <group position={[5 - kj * 3.2 * (1 - back), 0.1 + kj * 4.5 * (1 - back), 0]} rotation={[0, 0, tilt * 1.7]}>
        {(1 - kj) > 0.03 && <mesh position={[0, 1.0, 0]} material={oil} scale={[1, Math.max(0.05, 1 - kj), 1]}><cylinderGeometry args={[2.55, 2.55, 1.8, 48]} /></mesh>}
        {Array.from({ length: 12 }, (_, i) => <mesh key={i} position={[(rnd(i) - 0.5) * 3.4, 0.4 + rnd(i, 2) * 1.2, (rnd(i, 3) - 0.5) * 3.4]} scale={0.001 + (1 - melt)} material={wax}><sphereGeometry args={[0.32, 10, 8]} /></mesh>)}
        <mesh geometry={g} material={gm} />
      </group>
      {kb > 0.01 && kb < 0.98 && <group position={[-1.5 + Math.sin(f / 4) * 0.2, 4 + 0 * kb, 0]}>
        <mesh position={[0, 0.7, 0]}><sphereGeometry args={[0.8, 24, 12, 0, Math.PI * 2, 0, Math.PI / 2]} /><meshPhysicalMaterial color="#D9DDE4" metalness={1} roughness={0.2} side={THREE.DoubleSide} /></mesh>
        <mesh position={[0, 3.3, 0]}><cylinderGeometry args={[0.24, 0.24, 5, 16]} /><meshPhysicalMaterial color="#D9DDE4" metalness={1} roughness={0.2} /></mesh>
        <mesh position={[0, 7.4, 0]}><capsuleGeometry args={[0.75, 3, 8, 20]} /><meshPhysicalMaterial color="#F4F4F7" roughness={0.3} clearcoat={0.8} /></mesh>
      </group>}
    </>
  );
};

/* ---------- LINEUP: the four products of the course ---------- */
export const LINE: V3[] = [[-8.2, 11.6, 0], [-2.6, 8.2, 0.8], [2.8, 6.0, 0.8], [8.0, 4.6, 0]];
export const LineupScene: React.FC<{ f: number; items?: { at: number }[]; labels?: [string, string][] }> = ({ f, items = [], labels }) => {
  const pop = (i: number) => (items[i] ? 0.001 + ramp(f, items[i].at - 6, items[i].at + 18, out) : 1);
  const L = labels || [["হার্বাল শ্যাম্পু", "aiu ফর্মুলা ল্যাব"]];
  return (
    <group rotation={[0, Math.sin(f / 160) * 0.18, 0]}>
      <group position={[-8.2, 0, 0]} scale={pop(0)}><Bottle scale={1} rot={0.15} label={L[0]} /></group>
      <group position={[-2.6, 0, 0.8]} scale={pop(1)}><AmberBottle s={1.35} /></group>
      <group position={[2.8, 0, 0.8]} scale={pop(2)}><CreamJar s={1.05} f={f} /></group>
      <group position={[8.0, 0, 0]} scale={pop(3)}><SoapBars f={0} /></group>
    </group>
  );
};

/* hero helpers */
export const HeroOil: React.FC<{ f: number }> = ({ f }) => (
  <group rotation={[0, Math.sin(f / 120) * 0.35, 0]}>
    <AmberBottle pos={[-2.6, 0, 0]} s={1.6} />
    <AmberBottle pos={[2.4, 0, -1.2]} s={1.25} fill={0.6} />
    <OilBottle c="#F3E3A0" pos={[0.2, 0, 3.0]} s={0.75} />
    {Array.from({ length: 9 }, (_, i) => <mesh key={i} position={[-6 + rnd(i) * 12, 0.25, 3 + rnd(i, 2) * 3]} rotation={[0, rnd(i, 3) * 6, 0]} scale={[1, 0.15, 0.5]}><sphereGeometry args={[0.6, 12, 8]} /><meshPhysicalMaterial color={i % 2 ? "#4E7A3A" : "#6E9E4A"} roughness={0.6} /></mesh>)}
  </group>
);
export const HeroCream: React.FC<{ f: number }> = ({ f }) => (
  <group rotation={[0, Math.sin(f / 140) * 0.3, 0]}>
    <CreamJar s={1.6} f={f} scoop={0.5 + 0.5 * Math.sin(f / 60)} />
  </group>
);
