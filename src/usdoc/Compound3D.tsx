// Clay-model reconstruction of the Abbottabad compound (layout after the DIA diagram released May 2011; heights from it).
// Presets: reveal | walls | terrace | orbit | night. Labels are 3D points projected to the screen.
import React from "react";
import * as THREE from "three";
import { ThreeCanvas } from "@remotion/three";
import { useThree } from "@react-three/fiber";
import { AbsoluteFill } from "remotion";
import { AMBER, H, MONO, RED, SANS, Shot, W, io, lerp, ramp } from "./Engine";

type V3 = [number, number, number];
// plan in metres: x east, z south (y up). Outer wall polygon + per-edge heights (ft from the DIA diagram → m)
const OUTER: V3[] = [[-62, 0, 4], [58, 0, -30], [64, 0, -26], [28, 0, 20], [-48, 0, 22]];
const OUTER_H = [3.4, 4.0, 5.5, 3.7, 3.0];
const INNER: { a: V3; b: V3; h: number }[] = [
  { a: [-20, 0, -10], b: [-8, 0, 21.4], h: 3.7 },   // west yard | driveway
  { a: [-12, 0, -12], b: [-1, 0, 21], h: 3.7 },     // driveway | main court
  { a: [-1, 0, 12], b: [26, 0, 6], h: 3.7 },        // main court | guest-house court
  { a: [26, 0, 6], b: [36, 0, -8], h: 3.4 },        // court | east garden
];
type Box = { id: string; c: V3; s: V3; color?: string };
const BUILD: Box[] = [
  { id: "house1", c: [10, 1.6, -9], s: [17, 3.2, 12] },
  { id: "house2", c: [10, 4.8, -9], s: [17, 3.2, 12] },
  { id: "house3", c: [8.5, 7.9, -10], s: [10, 3.0, 8] },
  { id: "guest", c: [11, 1.6, 15], s: [20, 3.2, 6.5] },
  { id: "annex", c: [40, 1.5, -20], s: [7, 3.0, 7] },
  { id: "gatehouse", c: [-10, 1.4, 17], s: [6, 2.8, 5] },
];
// terrace privacy wall (2.1 m) on the 3rd-floor terrace, south and east edges of house2's roof
const PRIVACY: { a: V3; b: V3 }[] = [{ a: [1.5, 6.4, -3], b: [18.5, 6.4, -3] }, { a: [18.5, 6.4, -3], b: [18.5, 6.4, -15] }];
const NEIGH: Box[] = (() => {
  const r: Box[] = []; let seed = 7;
  const rnd = () => ((seed = (seed * 9301 + 49297) % 233280) / 233280);
  const spots: [number, number][] = [[-70, 45], [-40, 52], [-10, 50], [20, 48], [50, 42], [80, 30], [90, -5], [95, -40], [-85, -30], [-60, -50], [70, 60], [110, 20], [-100, 20], [10, 75], [45, 80], [-30, 85]];
  for (const [x, z] of spots) { const w = 9 + rnd() * 7, d = 8 + rnd() * 6, h = 3 + Math.round(rnd() * 2) * 3; r.push({ id: "n", c: [x, h / 2, z], s: [w, h, d] }); }
  return r;
})();

type Cam = { pos: V3; look: V3; fov: number };
const PRESETS: Record<string, Cam[]> = {
  reveal: [{ pos: [-160, 150, 200], look: [0, 0, 0], fov: 32 }, { pos: [-40, 85, 120], look: [4, 2, -2], fov: 32 }],
  orbit: [{ pos: [-90, 70, 90], look: [6, 3, -2], fov: 32 }, { pos: [40, 75, 115], look: [6, 3, -2], fov: 32 }],
  walls: [{ pos: [-2, 1.7, 46], look: [10, 5, 0], fov: 40 }, { pos: [16, 1.7, 40], look: [10, 5.5, 0], fov: 40 }],
  terrace: [{ pos: [55, 30, 35], look: [9, 7, -9], fov: 28 }, { pos: [40, 26, 42], look: [9, 7.5, -9], fov: 22 }],
  night: [{ pos: [-120, 110, 150], look: [4, 0, 0], fov: 30 }, { pos: [-70, 70, 105], look: [6, 3, -3], fov: 30 }],
  top: [{ pos: [0, 220, 2], look: [0, 0, 0], fov: 30 }, { pos: [0, 160, 1], look: [2, 0, -2], fov: 30 }],
};
function camAt(c: Cam[], t: number): Cam {
  if (c.length === 1) return c[0];
  const e = io(t);
  return { pos: c[0].pos.map((v, i) => lerp(v, c[1].pos[i], e)) as V3, look: c[0].look.map((v, i) => lerp(v, c[1].look[i], e)) as V3, fov: lerp(c[0].fov, c[1].fov, e) };
}
function Rig({ c }: { c: Cam }) {
  const { camera } = useThree() as any;
  camera.position.set(...c.pos); camera.fov = c.fov; camera.near = 0.5; camera.far = 2000; camera.updateProjectionMatrix(); camera.lookAt(...c.look);
  return null;
}
function project(c: Cam, p: V3) {
  const cam = new THREE.PerspectiveCamera(c.fov, W / H, 0.5, 2000); cam.position.set(...c.pos); cam.lookAt(...c.look); cam.updateMatrixWorld(); cam.updateProjectionMatrix();
  const v = new THREE.Vector3(...p).project(cam); return { x: (v.x + 1) / 2 * W, y: (1 - v.y) / 2 * H, z: v.z };
}

const Wall: React.FC<{ a: V3; b: V3; h: number; y0?: number; color: string; t?: number; grow?: number }> = ({ a, b, h, y0 = 0, color, t = 0.45, grow = 1 }) => {
  const dx = b[0] - a[0], dz = b[2] - a[2], L = Math.hypot(dx, dz), hh = Math.max(0.01, h * grow);
  return (
    <mesh position={[(a[0] + b[0]) / 2, y0 + hh / 2, (a[2] + b[2]) / 2]} rotation={[0, -Math.atan2(dz, dx), 0]} castShadow receiveShadow>
      <boxGeometry args={[L + t, hh, t]} />
      <meshStandardMaterial color={color} roughness={0.92} />
    </mesh>
  );
};

export const Compound3D: React.FC<{ id: string; s: Shot; f: number }> = ({ s, f }) => {
  const len = s.dur + (s.ovl || 0), t = Math.min(1, Math.max(0, f / len));
  const night = s.preset === "night" || s.night;
  const c = camAt(PRESETS[s.preset || "reveal"] || PRESETS.reveal, t);
  const grow = s.build ? ramp(f, 10, 10 + len * 0.45, io) : 1; // walls rise
  const hl: string[] = s.hl || [];
  const pulse = 0.5 + 0.5 * Math.sin(f / 30 * Math.PI * 1.4);
  const clay = night ? "#5d6883" : "#e6e1d6", wallC = night ? "#6b7690" : "#d9d2c3", ground = night ? "#1b222d" : "#b9b09f";
  const hc = (id: string, base: string) => (hl.includes(id) ? (night ? "#c98a2c" : AMBER) : base);
  const labels: { p: V3; text: string; at?: number; red?: boolean }[] = s.labels || [];
  return (
    <AbsoluteFill style={{ background: night ? "#05070a" : "#9c9483" }}>
      <ThreeCanvas width={W} height={H} gl={{ antialias: true }} shadows style={{ position: "absolute", inset: 0 }}>
        <Rig c={c} />
        <color attach="background" args={[night ? "#05070a" : "#a59d8c"]} />
        <fog attach="fog" args={[night ? "#070a0f" : "#a59d8c", 260, 620]} />
        <hemisphereLight args={[night ? "#6d84b8" : "#fffaf0", night ? "#121620" : "#6e6555", night ? 1.0 : 0.9]} />
        <directionalLight position={night ? [-80, 120, -60] : [-90, 140, 70]} intensity={night ? 1.25 : 1.6} color={night ? "#a9bde6" : "#fff3dc"} castShadow
          shadow-mapSize-width={2048} shadow-mapSize-height={2048} shadow-camera-left={-120} shadow-camera-right={120} shadow-camera-top={120} shadow-camera-bottom={-120} />
        <mesh rotation={[-Math.PI / 2, 0, 0]} receiveShadow><planeGeometry args={[900, 900]} /><meshStandardMaterial color={ground} roughness={1} /></mesh>
        {/* fields */}
        {[[-40, -55, 80, 30], [40, -75, 90, 28], [-120, 10, 40, 120], [130, -60, 60, 90]].map(([x, z, w, d], i) =>
          <mesh key={"fd" + i} rotation={[-Math.PI / 2, 0, 0.35]} position={[x, 0.02, z]} receiveShadow><planeGeometry args={[w, d]} /><meshStandardMaterial color={night ? "#171d25" : (i % 2 ? "#9da38a" : "#a9a68e")} roughness={1} /></mesh>)}
        {/* road */}
        <mesh rotation={[-Math.PI / 2, 0, -0.62]} position={[40, 0.03, 40]}><planeGeometry args={[260, 7]} /><meshStandardMaterial color={night ? "#141922" : "#cfc6b3"} roughness={1} /></mesh>
        {/* compound floor */}
        <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.04, 0]} receiveShadow>
          <shapeGeometry args={[new THREE.Shape(OUTER.map(([x, , z]) => new THREE.Vector2(x, -z)))]} />
          <meshStandardMaterial color={night ? "#1a1f27" : "#c4b9a5"} roughness={1} />
        </mesh>
        {OUTER.map((a, i) => <Wall key={"o" + i} a={a} b={OUTER[(i + 1) % OUTER.length]} h={OUTER_H[i]} color={hc("walls", wallC)} grow={grow} />)}
        {INNER.map((w, i) => <Wall key={"i" + i} a={w.a} b={w.b} h={w.h} color={hc("walls", wallC)} grow={grow} t={0.35} />)}
        {BUILD.map((b) => (
          <mesh key={b.id} position={[b.c[0], b.c[1] * (b.id.startsWith("house") || b.id === "guest" ? 1 : 1), b.c[2]]} castShadow receiveShadow
            scale={[1, s.build ? Math.max(0.01, ramp(f, 10 + len * 0.3, 10 + len * 0.65, io)) : 1, 1]}>
            <boxGeometry args={b.s} />
            <meshStandardMaterial color={hc(b.id, clay)} roughness={0.85} emissive={hl.includes(b.id) ? AMBER : "#000"} emissiveIntensity={hl.includes(b.id) ? 0.15 + 0.25 * pulse : 0} />
          </mesh>))}
        {PRIVACY.map((w, i) => <Wall key={"p" + i} a={w.a} b={w.b} h={2.1} y0={6.4} t={0.3} color={hc("privacy", wallC)} />)}
        {NEIGH.map((b, i) => <mesh key={"nb" + i} position={b.c} castShadow receiveShadow><boxGeometry args={b.s} /><meshStandardMaterial color={night ? "#343d4c" : "#d8d2c6"} roughness={0.9} /></mesh>)}
        {/* a person for scale, by the south wall */}
        {s.person ? <mesh position={[8, 0.9, 24]} castShadow><capsuleGeometry args={[0.25, 1.3, 4, 8]} /><meshStandardMaterial color={RED} /></mesh> : null}
        {night ? <pointLight position={[10, 3.5, -2]} intensity={14} distance={26} color="#ffb766" /> : null}
      </ThreeCanvas>
      {labels.map((l, i) => {
        const q = project(c, l.p), k = ramp(f, (l.at || 0.15) * len, (l.at || 0.15) * len + 20);
        if (q.z > 1) return null;
        return <div key={i} style={{ position: "absolute", left: q.x, top: q.y, opacity: k }}>
          <div style={{ position: "absolute", left: -5, top: -5, width: 10, height: 10, borderRadius: 9, background: l.red ? RED : AMBER }} />
          <div style={{ position: "absolute", left: -0.5, top: -70, width: 1, height: 64, background: "rgba(255,255,255,0.75)" }} />
          <div style={{ position: "absolute", left: 12, top: -92, whiteSpace: "nowrap", fontFamily: SANS, fontWeight: 600, fontSize: 26, color: "#fff", textShadow: "0 2px 12px rgba(0,0,0,0.9)" }}>{l.text}</div>
        </div>;
      })}
      {s.note ? <div style={{ position: "absolute", left: 110, bottom: 70, fontFamily: MONO, fontSize: 18, color: night ? "rgba(255,255,255,0.55)" : "rgba(20,20,20,0.6)", letterSpacing: 2 }}>{s.note}</div> : null}
    </AbsoluteFill>
  );
};
