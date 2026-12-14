// AI University — "PLC ভার্চুয়াল ফ্যাক্টরি ল্যাব" lesson video engine (scripts/plc_make.py → plc_cloud.py).
// Not a slideshow: a 3D control panel the camera flies through (numbered parts), schematics with current flowing,
// ladder rungs that light up as buttons are pressed, a 3D motor that reverses when two phases swap.
// Scenes: intro · part · circuit · power · ladder · motor · points · ask · recap · outro. Brand: aiu| logo, ink #14151B, white, orange accent.
import React, { useLayoutEffect } from "react";
import { AbsoluteFill, Audio, Img, Sequence, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig, Easing, delayRender, continueRender } from "remotion";
import { ThreeCanvas } from "@remotion/three";
import { useThree } from "@react-three/fiber";
import * as THREE from "three";

export const C = { ink: "#14151B", txt: "#23242E", mute: "#5B5E6B", line: "#E4E4EA", bg: "#F6F6F8", acc: "#F97316", accs: "#FFF1E6",
  ok: "#12936A", oks: "#E7F8F0", bad: "#D9342B", wire: "#F59E0B", blue: "#2563EB" };
const BN = "Anek";
if (typeof document !== "undefined") {
  const h = delayRender("font Anek");
  const f = new FontFace("Anek", `url(${staticFile("fonts/AnekBangla.ttf")})`, { weight: "100 900" });
  f.load().then(() => { document.fonts.add(f); continueRender(h); }).catch(() => continueRender(h));
}
const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const ease = Easing.bezier(0.16, 1, 0.3, 1);
export const bn = (n: number | string) => String(n).replace(/\d/g, (d) => "০১২৩৪৫৬৭৮৯"[+d]);

export type Scene = { type: string; vo: string; sub?: string; frames: number; hold?: number; [k: string]: any };
export type Spec = { id: string; course: string; module: string; lessonNo: string; title: string; next?: string; lab?: string; scenes: Scene[] };
export const LEAD = 12, TAIL = 18, REVEAL = 75;
export const sceneLen = (s: Scene) => LEAD + s.frames + (s.hold || 0) + (s.type === "ask" ? REVEAL : 0) + TAIL;
export const plcLen = (spec: Spec) => spec.scenes.reduce((n, s) => n + sceneLen(s), 15) + 30;
type P = { s: Scene; spec: Spec; f: number; len: number };
/** 0..1 progress through the spoken part of a scene */
const prog = (p: P) => interpolate(p.f, [LEAD, LEAD + Math.max(1, p.s.frames)], [0, 1], clamp);

const Rise: React.FC<{ d: number; children: React.ReactNode; style?: React.CSSProperties }> = ({ d, children, style }) => {
  const f = useCurrentFrame(); const { fps } = useVideoConfig();
  const s = spring({ frame: f - d, fps, config: { damping: 200 }, durationInFrames: 24 });
  return <div style={{ opacity: s, transform: `translateY(${(1 - s) * 34}px)`, ...style }}>{children}</div>;
};
const Badge: React.FC<{ n: number; size?: number; bg?: string }> = ({ n, size = 54, bg = C.acc }) => (
  <div style={{ width: size, height: size, borderRadius: size, background: bg, color: "#fff", display: "grid", placeItems: "center", fontFamily: BN, fontWeight: 800, fontSize: size * 0.52, boxShadow: "0 6px 18px rgba(0,0,0,.25)", flex: "none" }}>{bn(n)}</div>
);

/* ================= 3D control panel ================= */
type Comp = { id: string; kind: string; x: number; y: number; w: number; h: number; d: number; col: string };
const PANEL: Comp[] = [
  { id: "SUP", kind: "sup", x: -2.45, y: 1.75, w: 0.9, h: 0.55, d: 0.2, col: "#d8dbe0" },
  { id: "Q1", kind: "mpcb", x: -1.45, y: 1.5, w: 0.62, h: 0.95, d: 0.42, col: "#2b2e36" },
  { id: "F1", kind: "mcb", x: -0.72, y: 1.5, w: 0.4, h: 0.9, d: 0.38, col: "#f2f3f5" },
  { id: "PS1", kind: "smps", x: 0.12, y: 1.5, w: 0.75, h: 0.9, d: 0.45, col: "#c9ccd2" },
  { id: "PLC1", kind: "plc", x: 1.85, y: 1.55, w: 1.7, h: 0.95, d: 0.45, col: "#e9ebef" },
  { id: "KM1", kind: "km", x: -1.45, y: 0.22, w: 0.62, h: 1.0, d: 0.5, col: "#eceef1" },
  { id: "F2", kind: "ol", x: -1.45, y: -0.92, w: 0.62, h: 0.7, d: 0.42, col: "#dfe2e6" },
  { id: "U1", kind: "vfd", x: 0.1, y: -0.15, w: 0.95, h: 1.45, d: 0.5, col: "#30343d" },
  { id: "X2", kind: "tb", x: -1.45, y: -1.9, w: 0.9, h: 0.4, d: 0.2, col: "#c7a64a" },
  { id: "S0", kind: "pbr", x: 1.15, y: -0.6, w: 0.36, h: 0.48, d: 0.25, col: "#20232a" },
  { id: "S1", kind: "pbg", x: 1.65, y: -0.6, w: 0.36, h: 0.48, d: 0.25, col: "#20232a" },
  { id: "ES", kind: "es", x: 2.2, y: -0.6, w: 0.42, h: 0.5, d: 0.25, col: "#f4c430" },
  { id: "H1", kind: "lg", x: 1.15, y: -1.4, w: 0.36, h: 0.42, d: 0.22, col: "#20232a" },
  { id: "H2", kind: "ly", x: 1.65, y: -1.4, w: 0.36, h: 0.42, d: 0.22, col: "#20232a" },
];
/* where the camera goes for each focus key: [target x,y,z, distance, yaw] */
const FOCUS: Record<string, [number, number, number, number, number]> = {
  panel: [0, 0, 0.2, 7.6, -0.25], all: [2.0, -0.3, 0.6, 11.5, -0.35], mcb: [-0.72, 1.5, 0.3, 2.6, -0.3], mpcb: [-1.45, 1.5, 0.3, 2.7, -0.3],
  km: [-1.45, 0.22, 0.3, 2.8, -0.3], ol: [-1.45, -0.92, 0.3, 2.6, -0.3], plc: [1.85, 1.55, 0.3, 3.4, 0.2], smps: [0.12, 1.5, 0.3, 2.7, 0.2],
  vfd: [0.1, -0.15, 0.3, 3.2, 0.25], pb: [1.65, -0.9, 0.3, 3.0, 0.25], lamp: [1.4, -1.4, 0.3, 2.4, 0.25], motor: [5.2, -1.6, 0.8, 4.2, -0.5],
  km_ol: [-1.45, -0.35, 0.3, 3.8, -0.3],
};
const MOTOR = new THREE.Vector3(5.2, -1.75, 0.8);

const CamRig: React.FC<{ pos: THREE.Vector3; tgt: THREE.Vector3 }> = ({ pos, tgt }) => {
  const { camera } = useThree();
  useLayoutEffect(() => { camera.position.copy(pos); camera.lookAt(tgt); camera.updateProjectionMatrix(); });
  return null;
};
function camAt(a: string, b: string, t: number, orbit: number) {
  const A = FOCUS[a] || FOCUS.panel, B = FOCUS[b] || FOCUS.panel, k = ease(Math.max(0, Math.min(1, t)));
  const L = (i: number) => A[i] + (B[i] - A[i]) * k;
  const tgt = new THREE.Vector3(L(0), L(1), L(2)), dist = L(3), yaw = L(4) + orbit, pitch = 0.12;
  const pos = new THREE.Vector3(tgt.x + dist * Math.sin(yaw) * Math.cos(pitch), tgt.y + dist * Math.sin(pitch), tgt.z + dist * Math.cos(yaw) * Math.cos(pitch));
  return { pos, tgt };
}
/** screen position (px in a W×H canvas) of a 3D point for the same camera */
function project(v: THREE.Vector3, pos: THREE.Vector3, tgt: THREE.Vector3, W: number, H: number) {
  const cam = new THREE.PerspectiveCamera(36, W / H, 0.1, 200); cam.position.copy(pos); cam.lookAt(tgt); cam.updateMatrixWorld(); cam.updateProjectionMatrix();
  const p = v.clone().project(cam); return { x: (p.x * 0.5 + 0.5) * W, y: (-p.y * 0.5 + 0.5) * H, vis: p.z < 1 };
}
const M: React.FC<{ c: string; m?: number; r?: number; e?: string; ei?: number }> = ({ c, m = 0.1, r = 0.55, e, ei = 0 }) =>
  <meshStandardMaterial color={c} metalness={m} roughness={r} emissive={e || "#000"} emissiveIntensity={ei} />;

const Part: React.FC<{ c: Comp; on: Record<string, number>; hi: boolean }> = ({ c, on, hi }) => {
  const z = c.d / 2, lit = on[c.id] || 0;
  const screws = (n: number, y: number) => Array.from({ length: n }, (_, i) => (
    <mesh key={`${y}${i}`} position={[-c.w / 2 + (c.w / (n + 1)) * (i + 1), y, c.d + 0.005]} rotation={[Math.PI / 2, 0, 0]}>
      <cylinderGeometry args={[0.045, 0.045, 0.03, 16]} /><M c="#9aa0a8" m={0.8} r={0.3} />
    </mesh>));
  return (
    <group position={[c.x, c.y, 0]}>
      <mesh position={[0, 0, z]}><boxGeometry args={[c.w, c.h, c.d]} /><M c={c.col} r={0.6} e={hi ? C.acc : undefined} ei={hi ? 0.18 : 0} /></mesh>
      {["mpcb", "mcb", "km", "ol"].includes(c.kind) && <>{screws(c.kind === "mcb" ? 2 : 3, c.h / 2 - 0.1)}{screws(c.kind === "mcb" ? 2 : 3, -c.h / 2 + 0.1)}</>}
      {c.kind === "mcb" && <mesh position={[0, 0.05, c.d + 0.04]}><boxGeometry args={[0.12, 0.2, 0.08]} /><M c="#1d4ed8" /></mesh>}
      {c.kind === "mpcb" && <mesh position={[0, 0.05, c.d + 0.03]} rotation={[0, 0, 0.5]}><boxGeometry args={[0.1, 0.3, 0.06]} /><M c="#d9342b" /></mesh>}
      {c.kind === "km" && <mesh position={[0, 0.05, c.d + 0.02 - lit * 0.03]}><boxGeometry args={[0.3, 0.22, 0.05]} /><M c="#b8bec7" /></mesh>}
      {c.kind === "ol" && <><mesh position={[0.14, -0.1, c.d + 0.03]} rotation={[Math.PI / 2, 0, 0]}><cylinderGeometry args={[0.06, 0.06, 0.06, 20]} /><M c="#2563eb" /></mesh>
        <mesh position={[-0.14, -0.1, c.d + 0.02]}><boxGeometry args={[0.12, 0.06, 0.03]} /><M c={lit ? "#f59e0b" : "#9ca3af"} e={lit ? "#f59e0b" : undefined} ei={lit} /></mesh></>}
      {c.kind === "plc" && <>{Array.from({ length: 8 }, (_, i) => <mesh key={i} position={[-0.6 + i * 0.12, 0.28, c.d + 0.01]}><boxGeometry args={[0.06, 0.04, 0.02]} /><M c={on["X" + i] ? "#22c55e" : "#3f4652"} e={on["X" + i] ? "#22c55e" : undefined} ei={on["X" + i] ? 1.2 : 0} /></mesh>)}
        {Array.from({ length: 4 }, (_, i) => <mesh key={"y" + i} position={[-0.6 + i * 0.12, -0.22, c.d + 0.01]}><boxGeometry args={[0.06, 0.04, 0.02]} /><M c={on["Y" + i] ? "#f97316" : "#3f4652"} e={on["Y" + i] ? "#f97316" : undefined} ei={on["Y" + i] ? 1.2 : 0} /></mesh>)}
        <mesh position={[0.5, 0.02, c.d + 0.005]}><boxGeometry args={[0.5, 0.2, 0.01]} /><M c="#1f6f43" /></mesh></>}
      {c.kind === "vfd" && <><mesh position={[0, 0.35, c.d + 0.005]}><boxGeometry args={[0.6, 0.25, 0.01]} /><M c="#0b2a1a" e="#22c55e" ei={lit ? 0.35 : 0.08} /></mesh>
        {[0, 1, 2, 3].map((i) => <mesh key={i} position={[-0.22 + i * 0.15, 0.0, c.d + 0.02]}><boxGeometry args={[0.1, 0.07, 0.03]} /><M c="#4b5563" /></mesh>)}</>}
      {(c.kind === "pbr" || c.kind === "pbg") && <mesh position={[0, 0.02, c.d + 0.05 - lit * 0.03]} rotation={[Math.PI / 2, 0, 0]}><cylinderGeometry args={[0.12, 0.12, 0.08, 28]} /><M c={c.kind === "pbr" ? "#dc2626" : "#16a34a"} /></mesh>}
      {c.kind === "es" && <mesh position={[0, 0.02, c.d + 0.07]} rotation={[Math.PI / 2, 0, 0]}><cylinderGeometry args={[0.17, 0.13, 0.12, 28]} /><M c="#dc2626" /></mesh>}
      {(c.kind === "lg" || c.kind === "ly") && <mesh position={[0, 0.02, c.d + 0.04]} rotation={[Math.PI / 2, 0, 0]}><cylinderGeometry args={[0.12, 0.12, 0.07, 28]} />
        <M c={c.kind === "lg" ? (lit ? "#4ade80" : "#14532d") : (lit ? "#fbbf24" : "#713f12")} e={c.kind === "lg" ? "#22c55e" : "#f59e0b"} ei={lit ? 2.2 : 0} /></mesh>}
    </group>
  );
};
/* wires: orthogonal polylines, a bright pulse runs along energised ones */
const WIRES: { pts: [number, number][]; col: string; key: string }[] = [
  { key: "pw", col: "#7c4a1d", pts: [[-2.45, 1.48], [-2.45, 1.0], [-1.45, 1.0], [-1.45, 0.72]] },
  { key: "pw", col: "#7c4a1d", pts: [[-1.45, -0.28], [-1.45, -0.57]] },
  { key: "pw", col: "#7c4a1d", pts: [[-1.45, -1.27], [-1.45, -1.7]] },
  { key: "ctl", col: "#d9342b", pts: [[-0.72, 1.05], [-0.72, 0.6], [0.75, 0.6], [0.75, -0.6], [1.15, -0.6]] },
  { key: "ctl", col: "#d9342b", pts: [[1.15, -0.85], [1.15, -1.0], [1.65, -1.0], [1.65, -0.85]] },
  { key: "ctl", col: "#d9342b", pts: [[1.65, -0.35], [1.65, 0.0], [-1.0, 0.0], [-1.0, 0.22]] },
  { key: "ctl", col: "#d9342b", pts: [[1.4, -1.6], [1.4, -1.75], [-0.9, -1.75], [-0.9, -0.92]] },
  { key: "dc", col: "#2563eb", pts: [[0.12, 1.05], [0.12, 0.95], [1.1, 0.95], [1.1, 1.08]] },
];
const Wire: React.FC<{ w: typeof WIRES[0]; live: boolean; f: number; i: number }> = ({ w, live, f, i }) => {
  const segs = w.pts.slice(1).map((p, k) => [w.pts[k], p] as const);
  const total = segs.reduce((n, [a, b]) => n + Math.hypot(b[0] - a[0], b[1] - a[1]), 0);
  const at = (d: number) => { for (const [a, b] of segs) { const l = Math.hypot(b[0] - a[0], b[1] - a[1]); if (d <= l) return [a[0] + (b[0] - a[0]) * d / l, a[1] + (b[1] - a[1]) * d / l]; d -= l; } return w.pts[w.pts.length - 1]; };
  const z = 0.56 + (i % 3) * 0.02;
  return (
    <group>
      {segs.map(([a, b], k) => { const l = Math.hypot(b[0] - a[0], b[1] - a[1]); const ang = Math.atan2(b[1] - a[1], b[0] - a[0]);
        return <mesh key={k} position={[(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, z]} rotation={[0, 0, ang]}><boxGeometry args={[l + 0.03, 0.035, 0.035]} /><M c={w.col} r={0.5} /></mesh>; })}
      {live && [0, 0.33, 0.66].map((o, k) => { const [x, y] = at((((f / 40 + o) % 1) * total)); return <mesh key={k} position={[x, y, z + 0.03]}><sphereGeometry args={[0.04, 12, 12]} /><meshBasicMaterial color="#fff7cc" /></mesh>; })}
    </group>
  );
};
const Motor: React.FC<{ spin: number; hum?: number }> = ({ spin, hum = 0 }) => (
  <group position={MOTOR.toArray() as any}>
    <group position={[0, hum * Math.sin(spin * 40) * 0.01, 0]}>
      <mesh rotation={[0, 0, Math.PI / 2]}><cylinderGeometry args={[0.62, 0.62, 1.5, 44]} /><M c="#244a86" m={0.5} r={0.35} /></mesh>
      {Array.from({ length: 9 }, (_, i) => <mesh key={i} position={[-0.6 + i * 0.15, 0, 0]} rotation={[0, 0, Math.PI / 2]}><cylinderGeometry args={[0.68, 0.68, 0.05, 44]} /><M c="#1f3f73" m={0.5} r={0.4} /></mesh>)}
      <mesh position={[0, 0.75, 0]}><boxGeometry args={[0.45, 0.22, 0.38]} /><M c="#1f3f73" /></mesh>
      <mesh position={[0, -0.7, 0]}><boxGeometry args={[1.3, 0.12, 0.9]} /><M c="#334155" /></mesh>
      <group position={[0.95, 0, 0]} rotation={[spin, 0, 0]}>
        <mesh rotation={[0, 0, Math.PI / 2]}><cylinderGeometry args={[0.07, 0.07, 0.5, 16]} /><M c="#cbd5e1" m={0.9} r={0.2} /></mesh>
        <mesh position={[0.2, 0.0, 0]} rotation={[0, 0, Math.PI / 2]}><cylinderGeometry args={[0.32, 0.32, 0.12, 6]} /><M c="#f97316" /></mesh>
        <mesh position={[0.27, 0.22, 0]}><boxGeometry args={[0.05, 0.12, 0.05]} /><M c="#14151B" /></mesh>
      </group>
    </group>
  </group>
);
/** the whole 3D world; `on` = component states (lamps lit, buttons pressed, PLC LEDs), `live` = wire groups with current */
const Factory: React.FC<{ f: number; from: string; to: string; t: number; orbit: number; on: Record<string, number>; live: string[]; spin: number; hum?: number; hi?: string[]; W: number; H: number }> =
  ({ f, from, to, t, orbit, on, live, spin, hum, hi = [], W, H }) => {
    const { pos, tgt } = camAt(from, to, t, orbit);
    return (
      <ThreeCanvas width={W} height={H} camera={{ fov: 36, near: 0.1, far: 200, position: [0, 0, 10] }} gl={{ antialias: true }}>
        <CamRig pos={pos} tgt={tgt} />
        <color attach="background" args={["#dfe3e8"]} />
        <ambientLight intensity={0.75} />
        <directionalLight position={[4, 6, 8]} intensity={1.5} />
        <directionalLight position={[-6, 2, 4]} intensity={0.45} color="#ffe2c4" />
        <mesh position={[0.1, 0, -0.06]}><boxGeometry args={[6.9, 4.9, 0.1]} /><M c="#eceef1" r={0.85} /></mesh>
        {[[-3.5, 0], [3.65, 0]].map(([x], i) => <mesh key={i} position={[x, 0, 0.35]}><boxGeometry args={[0.12, 5.1, 0.8]} /><M c="#c4c9d0" /></mesh>)}
        {[1.5, 0.22, -0.92].map((y, i) => <mesh key={i} position={[-0.4, y, 0.02]}><boxGeometry args={[5.6, 0.32, 0.04]} /><M c="#aab1ba" m={0.6} r={0.35} /></mesh>)}
        <mesh position={[3, -2.9, 0]} rotation={[-Math.PI / 2, 0, 0]}><planeGeometry args={[30, 14]} /><M c="#b9bec6" r={0.95} /></mesh>
        {PANEL.map((c) => <Part key={c.id} c={c} on={on} hi={hi.includes(c.id)} />)}
        {WIRES.map((w, i) => <Wire key={i} w={w} i={i} f={f} live={live.includes(w.key)} />)}
        <mesh position={[3.35, -1.85, 0.6]} rotation={[0, 0, -0.15]}><boxGeometry args={[1.6, 0.09, 0.09]} /><M c="#111" /></mesh>
        <Motor spin={spin} hum={hum} />
        {/* conveyor beside the motor */}
        <mesh position={[8.2, -1.25, 0.8]}><boxGeometry args={[4.4, 0.18, 1.1]} /><M c="#2a2d33" r={0.8} /></mesh>
        {[0, 1, 2].map((i) => <mesh key={i} position={[6.6 + ((i * 1.4 + spin * 0.25) % 4.2), -1.0, 0.8]}><boxGeometry args={[0.55, 0.38, 0.5]} /><M c="#c69c6d" r={0.9} /></mesh>)}
      </ThreeCanvas>
    );
  };

/* ================= scene components ================= */
const W3 = 1920, H3 = 830; // 3D area under the top bar, above the subtitle band
const Frame3D: React.FC<{ children: React.ReactNode }> = ({ children }) => <div style={{ position: "absolute", left: 0, top: 96, width: W3, height: H3, overflow: "hidden" }}>{children}</div>;

const Intro: React.FC<P> = (p) => {
  const t = p.f / Math.max(1, p.len);
  return (<>
    <Frame3D><Factory f={p.f} W={W3} H={H3} from="all" to="panel" t={t * 1.4} orbit={-0.25 + t * 0.4} on={{ H1: 1, KM1: 1 }} live={["pw", "ctl"]} spin={p.f * 0.5} /></Frame3D>
    <div style={{ position: "absolute", left: 90, top: 170, width: 900, padding: "34px 40px", background: "rgba(20,21,27,.86)", borderRadius: 28, color: "#fff" }}>
      <Rise d={4}><div style={{ fontFamily: BN, fontSize: 30, color: "#ffb37a", fontWeight: 700 }}>{p.spec.module} · পাঠ {bn(p.spec.lessonNo)}</div></Rise>
      <Rise d={10}><div style={{ fontFamily: BN, fontSize: 64, fontWeight: 800, lineHeight: 1.25, marginTop: 10 }}>{p.spec.title}</div></Rise>
      <Rise d={18}><div style={{ fontFamily: BN, fontSize: 30, marginTop: 16, color: "#d6d8df" }}>{p.s.tag || "ভার্চুয়াল ল্যাবে নিজে হাতে করে শিখুন"}</div></Rise>
    </div>
  </>);
};

const PartScene: React.FC<P> = (p) => {
  const pts: { n?: number; t: string; at?: number; mark?: [number, number, number] }[] = p.s.points || [];
  const t = interpolate(p.f, [0, 40], [0, 1], clamp);
  const { pos, tgt } = camAt(p.s.from || "panel", p.s.focus || "panel", t, Math.sin(p.f / 90) * 0.06);
  const on: Record<string, number> = { ...(p.s.on || {}) };
  return (<>
    <Frame3D>
      <Factory f={p.f} W={W3} H={H3} from={p.s.from || "panel"} to={p.s.focus || "panel"} t={t} orbit={Math.sin(p.f / 90) * 0.06} on={on} live={p.s.live || []} spin={(p.s.spin ?? 0) * p.f * 0.5} hi={p.s.hi || []} />
      {pts.map((q, i) => { if (!q.mark) return null; const show = prog(p) >= (q.at ?? i / pts.length) - 0.02; const s = project(new THREE.Vector3(...q.mark), pos, tgt, W3, H3);
        if (!show || !s.vis) return null;
        return <div key={i} style={{ position: "absolute", left: s.x - 27, top: s.y - 27, transform: `scale(${interpolate(prog(p), [(q.at ?? 0), (q.at ?? 0) + 0.03], [0.4, 1], clamp)})` }}><Badge n={q.n ?? i + 1} /></div>; })}
    </Frame3D>
    <div style={{ position: "absolute", right: 60, top: 140, width: 640, display: "flex", flexDirection: "column", gap: 16 }}>
      <Rise d={4}><div style={{ fontFamily: BN, fontSize: 46, fontWeight: 800, color: "#fff", background: C.ink, padding: "16px 26px", borderRadius: 20 }}>{p.s.head}</div></Rise>
      {pts.map((q, i) => { const a = q.at ?? i / pts.length; const vis = prog(p) >= a - 0.02; const op = interpolate(prog(p), [a - 0.02, a + 0.04], [0, 1], clamp);
        return vis ? <div key={i} style={{ opacity: op, transform: `translateX(${(1 - op) * 40}px)`, display: "flex", gap: 16, alignItems: "center", background: "rgba(255,255,255,.95)", borderRadius: 18, padding: "14px 20px", boxShadow: "0 8px 22px rgba(0,0,0,.12)" }}>
          <Badge n={q.n ?? i + 1} size={46} /><div style={{ fontFamily: BN, fontSize: 32, color: C.txt, lineHeight: 1.35 }}>{q.t}</div></div> : null; })}
    </div>
  </>);
};

/* DOL control schematic: L rail left, N rail right; phases press S1 → latch → release → stop */
const Contact: React.FC<{ x: number; y: number; nc?: boolean; closed: boolean; label: string; sub?: string; push?: boolean; pressed?: boolean; live?: boolean }> = ({ x, y, nc, closed, label, sub, push, pressed, live }) => {
  const col = live ? C.acc : C.ink;
  return (<g>
    <line x1={x} y1={y} x2={x + 40} y2={y} stroke={col} strokeWidth={6} />
    <line x1={x + 110} y1={y} x2={x + 150} y2={y} stroke={col} strokeWidth={6} />
    <line x1={x + 40} y1={y} x2={x + 112} y2={closed ? y : y - 34} stroke={col} strokeWidth={7} strokeLinecap="round" />
    {nc && <line x1={x + 98} y1={y - 26} x2={x + 112} y2={y + 12} stroke={col} strokeWidth={4} />}
    {push && <><line x1={x + 76} y1={y - 70 + (pressed ? 18 : 0)} x2={x + 76} y2={y - 22 + (pressed ? 18 : 0)} stroke={C.mute} strokeWidth={4} strokeDasharray="6 6" />
      <rect x={x + 56} y={y - 84 + (pressed ? 18 : 0)} width={40} height={14} rx={7} fill={pressed ? C.acc : C.mute} /></>}
    <text x={x + 75} y={y + 50} textAnchor="middle" fontFamily={BN} fontSize={30} fontWeight={800} fill={C.ink}>{label}</text>
    {sub && <text x={x + 75} y={y + 84} textAnchor="middle" fontFamily={BN} fontSize={24} fill={C.mute}>{sub}</text>}
  </g>);
};
const Flow: React.FC<{ d: string; on: boolean; f: number }> = ({ d, on, f }) => on ? <path d={d} fill="none" stroke="#FFE08A" strokeWidth={6} strokeDasharray="14 22" strokeDashoffset={-f * 4} strokeLinecap="round" /> : null;

function dolPhase(t: number, keys: number[]) { // keys = fractions where: press S1, release S1, press S0, release S0, trip
  const [a, b, c, d, e] = keys;
  const s1 = t >= a && t < b, s0 = t >= c && t < d, trip = e !== undefined && t >= e;
  const latch = (t >= a && t < c) || (t >= d && false);
  const coil = !trip && !s0 && (s1 || latch);
  return { s1, s0, trip, coil, latchClosed: coil };
}
const Circuit: React.FC<P> = (p) => {
  const t = prog(p); const ph = dolPhase(t, p.s.keys || [0.22, 0.42, 0.72, 0.85]);
  const y1 = 340, y2 = 520, y3 = 650; const L = 180, R = 1740;
  const steps: { at: number; text: string }[] = p.s.steps || [];
  const cur = [...steps].reverse().find((s) => t >= s.at);
  const live = ph.coil;
  return (
    <AbsoluteFill style={{ background: "#fff" }}>
      <svg width={1920} height={1080} style={{ position: "absolute", left: 0, top: 0 }}>
        <defs><pattern id="g" width="40" height="40" patternUnits="userSpaceOnUse"><path d="M40 0H0V40" fill="none" stroke="#eef0f4" strokeWidth={2} /></pattern></defs>
        <rect x={0} y={96} width={1920} height={850} fill="url(#g)" />
        <line x1={L} y1={250} x2={L} y2={y3 + 60} stroke={live ? C.acc : C.ink} strokeWidth={8} />
        <line x1={R} y1={250} x2={R} y2={y3 + 60} stroke={live ? C.acc : C.ink} strokeWidth={8} />
        <text x={L} y={238} textAnchor="middle" fontFamily={BN} fontSize={40} fontWeight={800} fill={C.bad}>L</text>
        <text x={R} y={238} textAnchor="middle" fontFamily={BN} fontSize={40} fontWeight={800} fill={C.blue}>N</text>
        {/* rung 1: OL NC → S0 NC → S1 NO (‖ KM 13-14) → coil */}
        <line x1={L} y1={y1} x2={250} y2={y1} stroke={live ? C.acc : C.ink} strokeWidth={6} />
        <Contact x={250} y={y1} nc closed={!ph.trip} label="F2 95-96" sub="ওভারলোড NC" live={live} />
        <line x1={400} y1={y1} x2={470} y2={y1} stroke={live ? C.acc : C.ink} strokeWidth={6} />
        <Contact x={470} y={y1} nc closed={!ph.s0} label="S0 11-12" sub="স্টপ NC" push pressed={ph.s0} live={live} />
        <line x1={620} y1={y1} x2={720} y2={y1} stroke={live ? C.acc : C.ink} strokeWidth={6} />
        <Contact x={720} y={y1} closed={ph.s1} label="S1 13-14" sub="স্টার্ট NO" push pressed={ph.s1} live={live && ph.s1} />
        <line x1={870} y1={y1} x2={1300} y2={y1} stroke={live ? C.acc : C.ink} strokeWidth={6} />
        {/* latch branch */}
        <line x1={690} y1={y1} x2={690} y2={y2} stroke={live && ph.latchClosed ? C.acc : C.ink} strokeWidth={6} />
        <line x1={690} y1={y2} x2={720} y2={y2} stroke={live && ph.latchClosed ? C.acc : C.ink} strokeWidth={6} />
        <Contact x={720} y={y2} closed={ph.latchClosed} label="KM1 13-14" sub="ল্যাচ (অক্সিলিয়ারি NO)" live={live && ph.latchClosed} />
        <line x1={870} y1={y2} x2={900} y2={y2} stroke={live && ph.latchClosed ? C.acc : C.ink} strokeWidth={6} />
        <line x1={900} y1={y2} x2={900} y2={y1} stroke={live && ph.latchClosed ? C.acc : C.ink} strokeWidth={6} />
        {/* coil */}
        <circle cx={1360} cy={y1} r={58} fill={ph.coil ? C.accs : "#fff"} stroke={ph.coil ? C.acc : C.ink} strokeWidth={7} />
        <text x={1360} y={y1 + 12} textAnchor="middle" fontFamily={BN} fontSize={34} fontWeight={800} fill={C.ink}>KM1</text>
        <text x={1360} y={y1 + 104} textAnchor="middle" fontFamily={BN} fontSize={26} fill={C.mute}>কয়েল A1–A2</text>
        <line x1={1418} y1={y1} x2={R} y2={y1} stroke={live ? C.acc : C.ink} strokeWidth={6} />
        {/* rung 3: run lamp parallel with the coil */}
        <line x1={1240} y1={y1} x2={1240} y2={y3} stroke={live ? C.acc : C.ink} strokeWidth={6} />
        <line x1={1240} y1={y3} x2={1310} y2={y3} stroke={live ? C.acc : C.ink} strokeWidth={6} />
        <circle cx={1360} cy={y3} r={46} fill={ph.coil ? "#4ade80" : "#e5e7eb"} stroke={C.ink} strokeWidth={6} />
        <path d={`M ${1328} ${y3 - 32} L ${1392} ${y3 + 32} M ${1392} ${y3 - 32} L ${1328} ${y3 + 32}`} stroke={C.ink} strokeWidth={5} />
        <text x={1360} y={y3 + 90} textAnchor="middle" fontFamily={BN} fontSize={26} fill={C.mute}>H1 রান বাতি</text>
        <line x1={1406} y1={y3} x2={R} y2={y3} stroke={live ? C.acc : C.ink} strokeWidth={6} />
        <Flow on={live} f={p.f} d={`M ${L} ${y1} H 690 ${ph.s1 ? `H 900` : `V ${y2} H 900 V ${y1}`} H ${R}`} />
        <Flow on={live} f={p.f} d={`M 1240 ${y1} V ${y3} H ${R}`} />
      </svg>
      {cur && <div style={{ position: "absolute", left: 180, right: 180, top: 800, display: "flex", justifyContent: "center" }}>
        <div key={cur.text} style={{ fontFamily: BN, fontSize: 38, fontWeight: 700, color: "#fff", background: C.ink, borderRadius: 18, padding: "14px 30px" }}>{cur.text}</div></div>}
      <div style={{ position: "absolute", left: 180, top: 120, fontFamily: BN, fontSize: 44, fontWeight: 800, color: C.ink }}>{p.s.head || "কন্ট্রোল সার্কিট"}</div>
    </AbsoluteFill>
  );
};

/* PLC ladder rung with live power flow: (X0 ‖ Y0) · X1 · /X2 → Y0 */
const Ladder: React.FC<P> = (p) => {
  const t = prog(p); const ph = dolPhase(t, p.s.keys || [0.25, 0.45, 0.72, 0.85]);
  const X0 = ph.s1, X1 = !ph.s0, X2 = false, Y0 = ph.coil;
  const steps: { at: number; text: string }[] = p.s.steps || []; const cur = [...steps].reverse().find((s) => t >= s.at);
  const y = 380, y2 = 560, L = 220, R = 1700;
  const seg = (on: boolean) => (on ? C.ok : "#9aa0aa");
  const p1 = X0 || Y0, p2 = p1 && X1, p3 = p2 && !X2;
  const LC: React.FC<{ x: number; yy: number; a: string; nc?: boolean; on: boolean; pass: boolean; note: string }> = ({ x, yy, a, nc, on, pass, note }) => (<g>
    <line x1={x} y1={yy - 40} x2={x} y2={yy + 40} stroke={seg(pass)} strokeWidth={8} /><line x1={x + 50} y1={yy - 40} x2={x + 50} y2={yy + 40} stroke={seg(pass)} strokeWidth={8} />
    {nc && <line x1={x - 6} y1={yy + 40} x2={x + 56} y2={yy - 40} stroke={seg(pass)} strokeWidth={6} />}
    <text x={x + 25} y={yy - 60} textAnchor="middle" fontFamily={BN} fontSize={38} fontWeight={800} fill={C.ink}>{a}</text>
    <text x={x + 25} y={yy + 86} textAnchor="middle" fontFamily={BN} fontSize={26} fill={C.mute}>{note}</text>
    <rect x={x + 8} y={yy - 28} width={34} height={56} rx={6} fill={on ? "#bbf7d0" : "transparent"} />
  </g>);
  return (
    <AbsoluteFill style={{ background: "#0f1720" }}>
      <div style={{ position: "absolute", left: 200, top: 120, fontFamily: BN, fontSize: 44, fontWeight: 800, color: "#fff" }}>{p.s.head || "ল্যাডার প্রোগ্রাম"}</div>
      <svg width={1920} height={1080} style={{ position: "absolute", left: 0, top: 0 }}>
        <line x1={L} y1={250} x2={L} y2={700} stroke={C.ok} strokeWidth={10} /><line x1={R} y1={250} x2={R} y2={700} stroke="#9aa0aa" strokeWidth={10} />
        <line x1={L} y1={y} x2={400} y2={y} stroke={C.ok} strokeWidth={6} />
        <LC x={400} yy={y} a="X0" on={X0} pass={p1 && X0} note="স্টার্ট" />
        <line x1={L + 120} y1={y} x2={L + 120} y2={y2} stroke={C.ok} strokeWidth={6} /><line x1={L + 120} y1={y2} x2={400} y2={y2} stroke={C.ok} strokeWidth={6} />
        <LC x={400} yy={y2} a="Y0" on={Y0} pass={Y0} note="ল্যাচ" />
        <line x1={450} y1={y2} x2={560} y2={y2} stroke={seg(Y0)} strokeWidth={6} /><line x1={560} y1={y2} x2={560} y2={y} stroke={seg(Y0)} strokeWidth={6} />
        <line x1={450} y1={y} x2={700} y2={y} stroke={seg(p1)} strokeWidth={6} />
        <LC x={700} yy={y} a="X1" on={X1} pass={p2} note="স্টপ (হার্ডওয়্যারে NC)" />
        <line x1={750} y1={y} x2={1000} y2={y} stroke={seg(p2)} strokeWidth={6} />
        <LC x={1000} yy={y} a="X2" nc on={X2} pass={p3} note="ওভারলোড ট্রিপ" />
        <line x1={1050} y1={y} x2={1360} y2={y} stroke={seg(p3)} strokeWidth={6} />
        <path d={`M 1380 ${y - 46} Q 1350 ${y} 1380 ${y + 46} M 1460 ${y - 46} Q 1490 ${y} 1460 ${y + 46}`} fill="none" stroke={seg(Y0)} strokeWidth={8} />
        <text x={1420} y={y - 70} textAnchor="middle" fontFamily={BN} fontSize={38} fontWeight={800} fill="#fff">Y0</text>
        <text x={1420} y={y + 92} textAnchor="middle" fontFamily={BN} fontSize={26} fill="#cbd5e1">মোটরের কন্টাক্টর</text>
        <line x1={1480} y1={y} x2={R} y2={y} stroke={seg(Y0)} strokeWidth={6} />
        {[["X0", X0], ["X1", X1], ["X2", X2], ["Y0", Y0]].map(([a, v], i) => (<g key={i}>
          <rect x={560 + i * 210} y={760} width={180} height={70} rx={16} fill={v ? "#14532d" : "#1f2937"} stroke={v ? "#22c55e" : "#374151"} strokeWidth={3} />
          <text x={650 + i * 210} y={808} textAnchor="middle" fontFamily={BN} fontSize={34} fontWeight={800} fill="#fff">{a as string} = {v ? "১" : "০"}</text></g>))}
      </svg>
      {cur && <div style={{ position: "absolute", left: 0, right: 0, top: 650, display: "flex", justifyContent: "center" }}><div style={{ fontFamily: BN, fontSize: 36, fontWeight: 700, color: C.ink, background: "#fff", borderRadius: 16, padding: "12px 28px" }}>{cur.text}</div></div>}
    </AbsoluteFill>
  );
};

/* 3-phase power circuit: L1-L3 → MPCB → contactor → overload → motor; `swap` flips two phases and the motor reverses */
const Power: React.FC<P> = (p) => {
  const t = prog(p); const swap = p.s.swap !== undefined && t >= p.s.swap; const single = p.s.single !== undefined && t >= p.s.single; const trip = p.s.trip !== undefined && t >= p.s.trip;
  const run = t >= (p.s.runAt ?? 0.15) && !trip;
  const dir = swap ? -1 : 1; const spin = run && !single ? p.f * 0.45 * dir : (single && !trip ? Math.sin(p.f) * 0.02 : 0);
  const cols = ["#7c4a1d", "#111827", "#6b7280"]; const xs = [300, 380, 460];
  const steps: { at: number; text: string }[] = p.s.steps || []; const cur = [...steps].reverse().find((s) => t >= s.at);
  const box = (y: number, label: string, sub: string) => (<g><rect x={250} y={y} width={260} height={110} rx={14} fill="#f3f4f6" stroke={C.ink} strokeWidth={4} />
    <text x={540} y={y + 50} fontFamily={BN} fontSize={34} fontWeight={800} fill={C.ink}>{label}</text><text x={540} y={y + 90} fontFamily={BN} fontSize={26} fill={C.mute}>{sub}</text></g>);
  return (
    <AbsoluteFill style={{ background: "#fff" }}>
      <div style={{ position: "absolute", left: 180, top: 120, fontFamily: BN, fontSize: 44, fontWeight: 800, color: C.ink }}>{p.s.head || "পাওয়ার সার্কিট"}</div>
      <svg width={1000} height={1080} style={{ position: "absolute", left: 0, top: 0 }}>
        {xs.map((x, i) => <text key={i} x={x} y={215} textAnchor="middle" fontFamily={BN} fontSize={32} fontWeight={800} fill={cols[i]}>L{bn(i + 1)}</text>)}
        {box(300, "Q1 MPCB", "1-2 · 3-4 · 5-6")}{box(470, "KM1 কন্টাক্টর", run ? "মেইন কন্টাক্ট বন্ধ" : "খোলা")}{box(640, "F2 ওভারলোড", trip ? "ট্রিপ করেছে!" : "1-2 · 3-4 · 5-6")}
        {xs.map((x, i) => { const tx = swap && i < 2 ? xs[1 - i] : x; return (<g key={i}>
          <line x1={x} y1={230} x2={x} y2={760} stroke={single && i === 2 ? "#e5e7eb" : cols[i]} strokeWidth={8} strokeDasharray={single && i === 2 ? "10 14" : undefined} />
          <path d={`M ${x} 760 C ${x} 800, ${tx} 800, ${tx} 840`} stroke={cols[i]} strokeWidth={8} fill="none" />
          {run && !(single && i === 2) && <line x1={x} y1={230} x2={x} y2={760} stroke="#FFE08A" strokeWidth={5} strokeDasharray="12 26" strokeDashoffset={-p.f * 4 - i * 9} />}
        </g>); })}
        {["U", "V", "W"].map((u, i) => <g key={u}><circle cx={xs[i]} cy={860} r={26} fill="#fff" stroke={C.ink} strokeWidth={4} /><text x={xs[i]} y={871} textAnchor="middle" fontFamily={BN} fontSize={28} fontWeight={800}>{u}</text></g>)}
      </svg>
      <div style={{ position: "absolute", left: 900, top: 150, width: 980, height: 620, borderRadius: 30, overflow: "hidden", background: "#dfe3e8" }}>
        <ThreeCanvas width={980} height={620} camera={{ fov: 32, position: [7.6, 1.8, 6.4] }}>
          <CamRig pos={new THREE.Vector3(MOTOR.x + 3.2, MOTOR.y + 1.6, MOTOR.z + 4.2)} tgt={new THREE.Vector3(MOTOR.x + 0.3, MOTOR.y, MOTOR.z)} />
          <ambientLight intensity={0.8} /><directionalLight position={[8, 6, 8]} intensity={1.6} />
          <mesh position={[MOTOR.x, MOTOR.y - 0.78, MOTOR.z]} rotation={[-Math.PI / 2, 0, 0]}><planeGeometry args={[12, 12]} /><M c="#b9bec6" r={0.95} /></mesh>
          <Motor spin={spin} hum={single ? 1 : 0} />
        </ThreeCanvas>
        {run && !single && <svg width={220} height={220} viewBox="-110 -110 220 220" style={{ position: "absolute", right: 40, top: 40, transform: `rotate(${p.f * 6 * dir}deg)` }}>
          <path d="M 0 -80 A 80 80 0 1 1 -69 40" fill="none" stroke={swap ? C.blue : C.ok} strokeWidth={14} strokeLinecap="round" />
          <polygon points={dir > 0 ? "-69,40 -98,20 -50,8" : "0,-80 -30,-104 -30,-56"} fill={swap ? C.blue : C.ok} /></svg>}
        <div style={{ position: "absolute", left: 30, top: 26, fontFamily: BN, fontSize: 34, fontWeight: 800, color: "#fff", background: single ? C.bad : run ? (swap ? C.blue : C.ok) : C.mute, padding: "10px 22px", borderRadius: 14 }}>
          {trip ? "ওভারলোড ট্রিপ — মোটর বন্ধ" : single ? "গুনগুন করছে — ঘুরছে না" : run ? (swap ? "⟲ উল্টো দিকে ঘুরছে" : "⟳ সামনের দিকে ঘুরছে") : "বন্ধ"}</div>
      </div>
      {cur && <div style={{ position: "absolute", left: 900, width: 980, top: 792, display: "flex", justifyContent: "center" }}><div style={{ fontFamily: BN, fontSize: 34, fontWeight: 700, color: "#fff", background: C.ink, borderRadius: 16, padding: "12px 26px" }}>{cur.text}</div></div>}
    </AbsoluteFill>
  );
};

const Points: React.FC<P> = (p) => {
  const items: { t: string; ok?: boolean; bad?: boolean }[] = p.s.items || [];
  return (
    <AbsoluteFill style={{ background: C.bg }}>
      <div style={{ position: "absolute", left: 160, top: 140, right: 160 }}>
        <Rise d={2}><div style={{ fontFamily: BN, fontSize: 56, fontWeight: 800, color: C.ink }}>{p.s.head}</div></Rise>
        <div style={{ display: "grid", gridTemplateColumns: items.length > 4 ? "1fr 1fr" : "1fr", gap: 22, marginTop: 40 }}>
          {items.map((it, i) => { const a = i / Math.max(1, items.length); const op = interpolate(prog(p), [a, a + 0.05], [0, 1], clamp);
            return <div key={i} style={{ opacity: op, transform: `translateY(${(1 - op) * 26}px)`, display: "flex", gap: 20, alignItems: "center", background: "#fff", borderRadius: 22, padding: "20px 26px", borderLeft: `10px solid ${it.bad ? C.bad : it.ok ? C.ok : C.acc}`, boxShadow: "0 8px 24px rgba(20,21,27,.08)" }}>
              <div style={{ fontFamily: BN, fontSize: 40, fontWeight: 800, color: it.bad ? C.bad : it.ok ? C.ok : C.acc }}>{it.bad ? "✕" : it.ok ? "✓" : bn(i + 1)}</div>
              <div style={{ fontFamily: BN, fontSize: 36, color: C.txt, lineHeight: 1.35 }}>{it.t}</div></div>; })}
        </div>
      </div>
    </AbsoluteFill>
  );
};

const Ask: React.FC<P> = (p) => {
  const { fps } = useVideoConfig(); const hold = p.s.hold || 0; const end = LEAD + p.s.frames + hold;
  const ans = p.f >= end; const left = Math.max(0, Math.ceil((end - p.f) / fps));
  const o: string[] = p.s.o || [];
  return (
    <AbsoluteFill style={{ background: C.ink }}>
      <div style={{ position: "absolute", left: 160, right: 160, top: 150 }}>
        <div style={{ display: "flex", alignItems: "center", gap: 20 }}>
          <div style={{ fontFamily: BN, fontSize: 34, fontWeight: 800, color: C.ink, background: C.acc, borderRadius: 14, padding: "8px 22px" }}>একটু থামুন — ভাবুন</div>
          {!ans && p.f > LEAD + p.s.frames && <div style={{ marginLeft: "auto", width: 96, height: 96, borderRadius: 48, border: `7px solid ${C.acc}`, display: "grid", placeItems: "center", fontFamily: BN, fontSize: 46, fontWeight: 800, color: "#fff" }}>{bn(left)}</div>}
        </div>
        <Rise d={4}><div style={{ fontFamily: BN, fontSize: 58, fontWeight: 800, color: "#fff", lineHeight: 1.3, marginTop: 30 }}>{p.s.q}</div></Rise>
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 20, marginTop: 40 }}>
          {o.map((x, i) => <Rise key={i} d={10 + i * 5}><div style={{ fontFamily: BN, fontSize: 36, color: ans && i === p.s.a ? C.ink : "#fff", background: ans && i === p.s.a ? "#86efac" : "rgba(255,255,255,.08)", border: `3px solid ${ans && i === p.s.a ? "#22c55e" : "rgba(255,255,255,.18)"}`, borderRadius: 20, padding: "20px 26px" }}>
            <b>{"কখগঘ"[i]}.</b> {x}</div></Rise>)}
        </div>
        {ans && p.s.why && <Rise d={end + 6}><div style={{ fontFamily: BN, fontSize: 34, color: "#d6d8df", marginTop: 30, lineHeight: 1.4 }}>✓ {p.s.why}</div></Rise>}
      </div>
    </AbsoluteFill>
  );
};

const Recap: React.FC<P> = (p) => {
  const items: string[] = p.s.items || [];
  return (
    <AbsoluteFill style={{ background: "#fff" }}>
      <div style={{ position: "absolute", left: 160, right: 160, top: 140 }}>
        <Rise d={2}><div style={{ fontFamily: BN, fontSize: 56, fontWeight: 800, color: C.ink }}>আজ যা শিখলাম</div></Rise>
        {items.map((x, i) => <Rise key={i} d={10 + i * 8}><div style={{ display: "flex", gap: 18, alignItems: "center", marginTop: 22, fontFamily: BN, fontSize: 38, color: C.txt }}><Badge n={i + 1} size={50} />{x}</div></Rise>)}
        {p.s.homework && <Rise d={12 + items.length * 8}><div style={{ marginTop: 44, background: C.accs, borderRadius: 24, padding: "24px 30px", fontFamily: BN, fontSize: 36, color: C.ink, lineHeight: 1.4 }}>
          <b>বাড়ির কাজ:</b> {p.s.homework}</div></Rise>}
      </div>
    </AbsoluteFill>
  );
};

const Outro: React.FC<P> = (p) => (
  <AbsoluteFill style={{ background: C.ink, alignItems: "center", justifyContent: "center", textAlign: "center" }}>
    <Rise d={2}><Img src={staticFile("plc/_brand/aiu-logo-dark.svg")} style={{ height: 110 }} /></Rise>
    <Rise d={8}><div style={{ fontFamily: BN, fontSize: 40, color: "#d6d8df", marginTop: 26 }}>AI University of Bangladesh</div></Rise>
    <Rise d={14}><div style={{ fontFamily: BN, fontSize: 52, fontWeight: 800, color: "#fff", marginTop: 26 }}>{p.s.head || "এবার ভার্চুয়াল ল্যাবে নিজে করুন"}</div></Rise>
    <Rise d={20}><div style={{ fontFamily: BN, fontSize: 40, color: C.ink, background: C.acc, borderRadius: 18, padding: "14px 32px", marginTop: 30, fontWeight: 800 }}>aiuniversitybd.com/plc-lab</div></Rise>
    {p.spec.next && <Rise d={26}><div style={{ fontFamily: BN, fontSize: 32, color: "#aeb2bd", marginTop: 34 }}>পরের পাঠ: {p.spec.next}</div></Rise>}
    <Rise d={30}><div style={{ fontFamily: BN, fontSize: 34, color: "#ffb37a", marginTop: 40 }}>শিখবে তুমি, দেখবে দেশ</div></Rise>
  </AbsoluteFill>
);

/** course cover / guru still: the 3D panel alone, everything running */
export const PlcCover: React.FC<{ view?: string }> = ({ view = "all" }) => {
  const f = useCurrentFrame();
  return <AbsoluteFill style={{ background: "#dfe3e8" }}><Factory f={f + 20} W={1920} H={1080} from={view} to={view} t={1} orbit={view === "all" ? 0.12 : 0.05} on={{ H1: 1, KM1: 1, X0: 1, X1: 1, Y0: 1 }} live={["pw", "ctl", "dc"]} spin={f * 0.5 + 0.7} /></AbsoluteFill>;
};
const SCENES: Record<string, React.FC<P>> = { intro: Intro, part: PartScene, circuit: Circuit, ladder: Ladder, power: Power, points: Points, ask: Ask, recap: Recap, outro: Outro };
const SFX: Record<string, string> = { ask: "chime", recap: "pop", outro: "swell" };

/* subtitles: the scene's text, split into sentences, each shown for a share of the voice time by its length */
const Subs: React.FC<{ s: Scene; f: number }> = ({ s, f }) => {
  if (s.type === "outro") return null;
  const text = (s.sub || s.vo || "").trim(); if (!text) return null;
  const parts = text.split(/(?<=[।?!])\s+/).flatMap((x) => (x.length > 90 ? x.split(/(?<=,)\s+/) : [x])).filter(Boolean);
  const tot = parts.reduce((n, x) => n + x.length, 0); let acc = 0; const rel = (f - LEAD) / Math.max(1, s.frames);
  if (rel < 0 || rel > 1.02) return null;
  let cur = parts[parts.length - 1];
  for (const x of parts) { acc += x.length; if (rel <= acc / tot) { cur = x; break; } }
  return (
    <div style={{ position: "absolute", left: 0, right: 0, bottom: 0, height: 150, background: "rgba(20,21,27,.94)", display: "flex", alignItems: "center", justifyContent: "center", padding: "0 120px" }}>
      <div style={{ fontFamily: BN, fontSize: 46, fontWeight: 600, color: "#fff", textAlign: "center", lineHeight: 1.3 }}>{cur}</div>
    </div>
  );
};

export const PlcVideo: React.FC<{ spec: Spec; noAudio?: boolean }> = ({ spec, noAudio }) => {
  const frame = useCurrentFrame();
  const lens = spec.scenes.map(sceneLen); const starts = lens.map((_, i) => lens.slice(0, i).reduce((a, b) => a + b, 15));
  const total = plcLen(spec);
  const busy = (fr: number) => spec.scenes.some((s, i) => fr >= starts[i] + LEAD - 6 && fr <= starts[i] + LEAD + s.frames + 4);
  return (
    <AbsoluteFill style={{ background: "#fff", fontFamily: BN }}>
      {spec.scenes.map((s, i) => {
        const Comp = SCENES[s.type] || Points;
        return (
          <Sequence key={i} from={starts[i]} durationInFrames={lens[i]}>
            <SceneWrap s={s} spec={spec} len={lens[i]} Comp={Comp} />
            {!noAudio && <Sequence from={LEAD}><Audio src={staticFile(`plc/${spec.id}/vo/${String(i + 1).padStart(2, "0")}.mp3`)} /></Sequence>}
            {!noAudio && <Audio src={staticFile(`aiu2/${i === 0 ? "swell" : SFX[s.type] || "whoosh"}.mp3`)} volume={0.16} />}
          </Sequence>
        );
      })}
      <div style={{ position: "absolute", left: 0, right: 0, top: 0, height: 96, background: C.ink, display: "flex", alignItems: "center", padding: "0 48px", gap: 24 }}>
        <Img src={staticFile("plc/_brand/aiu-logo-dark.svg")} style={{ height: 40 }} />
        <div style={{ fontFamily: BN, fontSize: 28, color: "#d6d8df" }}>{spec.course}</div>
        <div style={{ marginLeft: "auto", fontFamily: BN, fontSize: 28, color: "#ffb37a" }}>পাঠ {bn(spec.lessonNo)} · {spec.title}</div>
      </div>
      {!noAudio && <Audio src={staticFile("aiu2/music.mp3")} volume={(fr) => (busy(fr) ? 0.03 : 0.09) * interpolate(fr, [0, 30, total - 60, total], [0, 1, 1, 0], clamp)} />}
      <div style={{ display: "none" }}>{frame}</div>
    </AbsoluteFill>
  );
};
const SceneWrap: React.FC<{ s: Scene; spec: Spec; len: number; Comp: React.FC<P> }> = ({ s, spec, len, Comp }) => {
  const f = useCurrentFrame();
  const op = interpolate(f, [0, 10, len - 10, len], [0, 1, 1, 0], clamp);
  return (<AbsoluteFill style={{ opacity: op }}><Comp s={s} spec={spec} f={f} len={len} /><Subs s={s} f={f} /></AbsoluteFill>);
};
