// Reconstruction of Northwest Orient Flight 305, a Boeing 727-51 (N467US), built from primitives at real scale (metres):
// length 40.6, fuselage Ø 3.76, span 32.9, tail 10.4. Nose = +x, up = +y, right wing = +z.
// Presets: side | rear | stair | jump | front | profile (clay, daylight) | cabin (seat map from above) | top.
// Props: stair [at, d] (opens over that span, 0..1 of the shot) or open: 1; jumper: at (he steps off); bump: at (the stair
// springs back up, camera jolts); rain, clouds (default on at night); labels [{p:[x,y,z], text, at}]; seat: "18E"; note.
import React from "react";
import * as THREE from "three";
import { ThreeCanvas } from "@remotion/three";
import { useThree } from "@react-three/fiber";
import { AbsoluteFill } from "remotion";
import { AMBER, H, MONO, RED, SANS, Shot, W, io, lerp, ramp } from "./Engine";

type V3 = [number, number, number];
type Cam = { pos: V3; look: V3; fov: number };
const PRESETS: Record<string, Cam[]> = {
  side: [{ pos: [12, 5, 74], look: [-1, 1, 0], fov: 30 }, { pos: [0, 3, 64], look: [-3, 1, 0], fov: 30 }],
  rear: [{ pos: [-58, -9, 26], look: [-12, -0.5, 0], fov: 30 }, { pos: [-46, -7, 19], look: [-14, -1, 0], fov: 30 }],
  stair: [{ pos: [-34, -8.5, 11], look: [-19, -2.6, 0], fov: 30 }, { pos: [-31, -7.5, 9], look: [-19.5, -3, 0], fov: 28 }],
  jump: [{ pos: [-40, -9, 14], look: [-20, -3.5, 0], fov: 32 }, { pos: [-44, -16, 13], look: [-26, -12, 0], fov: 36 }],
  front: [{ pos: [80, 6, 30], look: [0, 0, 0], fov: 26 }, { pos: [55, 3, 22], look: [0, 0, 0], fov: 30 }],
  profile: [{ pos: [-4, 1.5, 66], look: [-3, 1.5, 0], fov: 34 }, { pos: [-9, 0.5, 46], look: [-10, 0.5, 0], fov: 34 }],
  cabin: [{ pos: [-2, 62, 0.5], look: [-2, 0, 0], fov: 32 }, { pos: [-10, 40, 0.3], look: [-10, 0, 0], fov: 32 }],
  top: [{ pos: [0, 95, 1], look: [0, 0, 0], fov: 30 }, { pos: [0, 80, 1], look: [-2, 0, 0], fov: 30 }],
};
function camAt(c: Cam[], t: number): Cam {
  if (c.length === 1) return c[0];
  const e = io(t);
  return { pos: c[0].pos.map((v, i) => lerp(v, c[1].pos[i], e)) as V3, look: c[0].look.map((v, i) => lerp(v, c[1].look[i], e)) as V3, fov: lerp(c[0].fov, c[1].fov, e) };
}
function Rig({ c }: { c: Cam }) {
  const { camera } = useThree() as any;
  camera.position.set(...c.pos); camera.fov = c.fov; camera.near = 0.3; camera.far = 3000; camera.updateProjectionMatrix(); camera.lookAt(...c.look);
  return null;
}
function project(c: Cam, p: V3) {
  const cam = new THREE.PerspectiveCamera(c.fov, W / H, 0.3, 3000); cam.position.set(...c.pos); cam.lookAt(...c.look); cam.updateMatrixWorld(); cam.updateProjectionMatrix();
  const v = new THREE.Vector3(...p).project(cam); return { x: (v.x + 1) / 2 * W, y: (1 - v.y) / 2 * H, z: v.z };
}
// deterministic pseudo-random
const rnd = (i: number) => { const x = Math.sin(i * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };

// ---------- geometry (built once) ----------
const FUSE = (() => {
  // lathe profile (radius, position along the body; tail at -21.3, nose at +19.3)
  const prof: [number, number][] = [[0.0, -21.3], [0.45, -21.0], [1.0, -19.6], [1.55, -17.4], [1.88, -14.5], [1.88, 13.5], [1.8, 15.6], [1.55, 17.2], [1.1, 18.4], [0.5, 19.1], [0.0, 19.35]];
  return new THREE.LatheGeometry(prof.map(([r, y]) => new THREE.Vector2(r, y)), 40);
})();
function slab(pts: [number, number][], depth: number) {
  const sh = new THREE.Shape(pts.map(([a, b]) => new THREE.Vector2(a, b)));
  const g = new THREE.ExtrudeGeometry(sh, { depth, bevelEnabled: false }); g.translate(0, 0, -depth / 2); return g;
}
// wing planform in (x, z): root chord x 3.2 → -5.4, tip at z 16.4, swept 32°
const WING_R = slab([[6.0, 0], [-2.6, 0], [-9.8, 16.4], [-7.4, 16.4]], 0.32);
const WING_L = slab([[6.0, 0], [-2.6, 0], [-9.8, -16.4], [-7.4, -16.4]], 0.32);
// fin in (x, y)
const FIN = slab([[-11.6, 1.4], [-19.6, 1.4], [-21.6, 10.3], [-19.0, 10.3]], 0.28);
const STAB_R = slab([[-18.6, 0], [-21.9, 0], [-24.0, 5.4], [-22.6, 5.4]], 0.18);
const STAB_L = slab([[-18.6, 0], [-21.9, 0], [-24.0, -5.4], [-22.6, -5.4]], 0.18);
// cabin seat map (727-51, Northwest 1971: first class 2+2, coach 3+3). Coach rows 7–20 sit behind the wing box.
type Seat = { id: string; x: number; z: number };
const SEATS: Seat[] = (() => {
  const r: Seat[] = [];
  for (let row = 1; row <= 4; row++) ["A", "B", "E", "F"].forEach((L, i) => r.push({ id: `${row}${L}`, x: 11.0 - (row - 1) * 1.0, z: [-1.15, -0.55, 0.55, 1.15][i] }));
  for (let row = 7; row <= 18; row++) ["A", "B", "C", "D", "E", "F"].forEach((L, i) => r.push({ id: `${row}${L}`, x: 5.5 - (row - 7) * 1.05, z: [-1.45, -0.98, -0.51, 0.51, 0.98, 1.45][i] }));
  return r;
})();

const Plane: React.FC<{ night: boolean; clay: boolean; stairA: number; f: number; xray: boolean; seat?: string; seatK: number }> = ({ night, clay, stairA, f, xray, seat, seatK }) => {
  const body = clay ? "#e6e1d6" : night ? "#b4bac6" : "#d9dbe0";
  const trim = clay ? "#d3ccbd" : night ? "#8b93a1" : "#b9bcc3";
  const tailC = clay ? "#d3ccbd" : night ? "#6f2a26" : "#b5352c"; // Northwest red tail
  const mat = (c: string, extra: any = {}) => <meshStandardMaterial color={c} roughness={clay ? 0.9 : 0.6} metalness={clay ? 0 : 0.12} transparent={xray} opacity={xray ? 0.18 : 1} depthWrite={!xray} {...extra} />;
  const blink = (period: number, phase = 0) => ((f + phase) % period) < 3 ? 1 : 0;
  return (
    <group>
      <mesh geometry={FUSE} rotation={[0, 0, -Math.PI / 2]} castShadow receiveShadow>{mat(body)}</mesh>
      {/* cabin window strip (lit from inside at night) */}
      {!clay && !xray ? [1, -1].map((s) => (
        <mesh key={s} position={[-0.5, 0.55, s * 1.86]}><boxGeometry args={[26, 0.32, 0.05]} /><meshStandardMaterial color={night ? "#ffcf8a" : "#2b2f36"} emissive={night ? "#ffb35c" : "#000"} emissiveIntensity={night ? 1.4 : 0} /></mesh>)) : null}
      {/* cockpit glass */}
      {!xray ? <mesh position={[17.4, 0.9, 0]} rotation={[0, 0, -0.5]}><boxGeometry args={[1.2, 0.5, 2.4]} /><meshStandardMaterial color="#1b2027" emissive={night ? "#22324a" : "#000"} emissiveIntensity={0.6} /></mesh> : null}
      <mesh geometry={WING_R} rotation={[Math.PI / 2, 0, 0]} position={[0, -1.15, 0]} castShadow>{mat(trim)}</mesh>
      <mesh geometry={WING_L} rotation={[Math.PI / 2, 0, 0]} position={[0, -1.15, 0]} castShadow>{mat(trim)}</mesh>
      <mesh geometry={FIN} castShadow>{mat(tailC)}</mesh>
      <mesh geometry={STAB_R} rotation={[Math.PI / 2, 0, 0]} position={[0, 10.2, 0]} castShadow>{mat(trim)}</mesh>
      <mesh geometry={STAB_L} rotation={[Math.PI / 2, 0, 0]} position={[0, 10.2, 0]} castShadow>{mat(trim)}</mesh>
      {/* three rear engines: two side pods and the centre intake on top */}
      {[1, -1].map((s) => (
        <group key={s} position={[-15.6, 1.0, s * 2.75]}>
          <mesh rotation={[0, 0, Math.PI / 2]} castShadow><cylinderGeometry args={[0.78, 0.68, 5.2, 24]} />{mat(trim)}</mesh>
          <mesh position={[1.2, 0, -s * 0.6]} rotation={[0, 0, 0]}><boxGeometry args={[2.2, 0.35, 1.2]} />{mat(trim)}</mesh>
        </group>))}
      <mesh position={[-12.2, 2.35, 0]} rotation={[0, 0, Math.PI / 2]}><cylinderGeometry args={[0.7, 0.7, 1.6, 24]} />{mat(trim)}</mesh>
      {/* aft ventral airstair, hinged at its forward edge under the tail */}
      <group position={[-16.4, -1.62, 0]} rotation={[0, 0, stairA]}>
        <mesh position={[-2.4, -0.12, 0]} castShadow><boxGeometry args={[4.8, 0.24, 1.05]} /><meshStandardMaterial color={clay ? (stairA > 0.02 ? AMBER : "#d3ccbd") : night ? "#9aa0aa" : "#c9ccd2"} roughness={0.6} metalness={0.3} /></mesh>
        {Array.from({ length: 9 }).map((_, i) => <mesh key={i} position={[-0.4 - i * 0.5, 0.02, 0]}><boxGeometry args={[0.06, 0.06, 1.0]} /><meshStandardMaterial color="#555b66" /></mesh>)}
      </group>
      {/* seat map (x-ray) */}
      {xray ? SEATS.map((st) => {
        const on = !!seat && (st.id === seat || st.id.replace(/[A-F]$/, "") === seat);
        return <mesh key={st.id} position={[st.x, -0.6, st.z]}><boxGeometry args={[0.55, 0.5, 0.42]} />
          <meshStandardMaterial color={on ? RED : "#c9c3b5"} emissive={on ? RED : "#000"} emissiveIntensity={on ? 0.6 * seatK : 0} /></mesh>;
      }) : null}
      {xray ? [[-8.6, -1.0], [-8.6, 1.0], [-10.6, -1.0]].map(([x, z], i) => <mesh key={"lav" + i} position={[x, -0.3, z]}><boxGeometry args={[1.6, 1.1, 1.3]} /><meshStandardMaterial color="#a39d90" /></mesh>) : null}
      {/* lights */}
      {night && !clay ? <>
        <mesh position={[-8.5, -1.15, 16.4]}><sphereGeometry args={[0.18, 8, 8]} /><meshBasicMaterial color="#3dff7a" /></mesh>
        <mesh position={[-8.5, -1.15, -16.4]}><sphereGeometry args={[0.18, 8, 8]} /><meshBasicMaterial color="#ff3b30" /></mesh>
        <mesh position={[0, 1.95, 0]}><sphereGeometry args={[0.22, 8, 8]} /><meshBasicMaterial color={blink(36) ? "#ff2a1a" : "#3a0a08"} /></mesh>
        <mesh position={[2, -1.95, 0]}><sphereGeometry args={[0.22, 8, 8]} /><meshBasicMaterial color={blink(36, 18) ? "#ff2a1a" : "#3a0a08"} /></mesh>
        <pointLight position={[0, 2.4, 0]} color="#ff2a1a" intensity={blink(36) ? 30 : 0} distance={14} />
        <pointLight position={[-17, -2.2, 0]} color="#ffd9a0" intensity={stairA > 0.05 ? 18 : 0} distance={9} />
      </> : null}
    </group>
  );
};

const Rain: React.FC<{ f: number; n?: number }> = ({ f, n = 420 }) => {
  const pos = new Float32Array(n * 6);
  for (let i = 0; i < n; i++) {
    const sp = 2.2 + rnd(i) * 1.2; // relative wind streaks rain almost horizontally past the jet
    const x = ((rnd(i + 1) * 160 - f * sp) % 160 + 160) % 160 - 110, y = rnd(i + 2) * 40 - 22, z = rnd(i + 3) * 70 - 35;
    pos.set([x, y, z, x + 2.4, y + 0.55, z], i * 6);
  }
  const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.BufferAttribute(pos, 3));
  return <lineSegments geometry={g}><lineBasicMaterial color="#9fb0c8" transparent opacity={0.28} /></lineSegments>;
};
const Clouds: React.FC<{ f: number; night: boolean }> = ({ f, night }) => (
  <>
    {Array.from({ length: 46 }).map((_, i) => {
      const band = i % 3 === 0 ? 1 : -1, sp = 0.35 + rnd(i + 9) * 0.25;
      const x = ((rnd(i) * 520 - f * sp) % 520 + 520) % 520 - 300;
      const y = band > 0 ? 18 + rnd(i + 4) * 22 : -16 - rnd(i + 4) * 30, z = rnd(i + 5) * 220 - 110;
      const s = 14 + rnd(i + 6) * 26;
      return <mesh key={i} position={[x, y, z]} scale={[s * 1.8, s * 0.35, s]}><sphereGeometry args={[1, 12, 8]} />
        <meshStandardMaterial color={night ? "#2a3446" : "#c9ced6"} transparent opacity={night ? 0.32 : 0.5} depthWrite={false} roughness={1} /></mesh>;
    })}
  </>
);

export const Jet3D: React.FC<{ id: string; s: Shot; f: number }> = ({ s, f }) => {
  const len = s.dur + (s.ovl || 0), t = Math.min(1, Math.max(0, f / len));
  const preset = s.preset || "side";
  const clay = preset === "profile" || preset === "cabin" || !!s.clay;
  const night = !clay && s.night !== false;
  let c = camAt(PRESETS[preset] || PRESETS.side, t);
  // stair angle: opens over [at, at+d]; after a jump the stair "bumps" back toward closed
  const st: [number, number] | undefined = s.stair;
  let open = s.open ? 1 : st ? ramp(f, st[0] * len, (st[0] + st[1]) * len, io) : 0;
  const bumpAt = s.bump !== undefined ? s.bump * len : -1;
  if (bumpAt >= 0 && f > bumpAt) open *= 1 - 0.85 * ramp(f, bumpAt, bumpAt + 6, io) + 0.15 * ramp(f, bumpAt + 6, bumpAt + 40, io);
  const stairA = open * 0.62; // ~35° down
  // camera jolt on the bump (the "oscillation" the crew felt)
  if (bumpAt >= 0 && f > bumpAt && f < bumpAt + 24) {
    const k = (1 - (f - bumpAt) / 24) * 0.35;
    c = { ...c, pos: [c.pos[0] + Math.sin(f * 2.7) * k, c.pos[1] + Math.cos(f * 3.1) * k, c.pos[2]] };
  }
  // the jumper: walks down the stair, then falls away aft and down
  const ja = s.jumper !== undefined ? s.jumper * len : -1;
  let jp: V3 | null = null;
  if (ja >= 0) {
    const tip = (L: number): V3 => [-16.4 - Math.cos(stairA) * L, -1.62 - Math.sin(stairA) * L + 0.7, 0];
    if (f < ja) jp = tip(1.2 + 2.6 * ramp(f, ja - 70, ja, io));
    else { const dt = (f - ja) / 30; const p0 = tip(3.8); jp = [p0[0] - 9 * dt * dt - 3 * dt, p0[1] - 4.9 * dt * dt * 1.6, p0[2] + 0.4 * dt]; }
  }
  const labels: { p: V3; text: string; at?: number; red?: boolean }[] = s.labels || [];
  const seatK = 0.5 + 0.5 * Math.sin(f / 30 * Math.PI * 1.4);
  const showRain = night && s.rain !== false, showClouds = !clay && s.clouds !== false;
  const bg = clay ? "#9c9483" : night ? "#04060a" : "#7d8a9c";
  return (
    <AbsoluteFill style={{ background: bg }}>
      <ThreeCanvas width={W} height={H} gl={{ antialias: true }} shadows style={{ position: "absolute", inset: 0 }}>
        <Rig c={c} />
        <color attach="background" args={[bg]} />
        <fog attach="fog" args={[clay ? "#a59d8c" : night ? "#05080d" : "#8e9aab", clay ? 200 : 60, clay ? 600 : 420]} />
        <hemisphereLight args={[clay ? "#fffaf0" : night ? "#5b6f96" : "#dfe8f5", clay ? "#6e6555" : night ? "#0b0e14" : "#56606e", clay ? 0.95 : night ? 1.1 : 0.9]} />
        {night ? <directionalLight position={[20, 40, -60]} intensity={0.9} color="#6f86b8" /> : null}
        <directionalLight position={clay ? [30, 80, 60] : night ? [-40, 60, 50] : [40, 90, 40]} intensity={clay ? 1.5 : night ? 1.2 : 1.4} color={night ? "#8ea6d6" : "#fff3dc"} castShadow />
        {clay ? <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, preset === "cabin" ? -1.2 : -9, 0]} receiveShadow><planeGeometry args={[600, 600]} /><meshStandardMaterial color="#b9b09f" roughness={1} /></mesh> : null}
        {/* the night below: a few farm lights through the cloud gaps */}
        {night ? Array.from({ length: 30 }).map((_, i) => <mesh key={"gl" + i} position={[((rnd(i + 40) * 900 - f * 0.12) % 900 + 900) % 900 - 450, -260, rnd(i + 41) * 600 - 300]}>
          <sphereGeometry args={[0.9, 6, 6]} /><meshBasicMaterial color="#ffcf8a" transparent opacity={0.5} /></mesh>) : null}
        <Plane night={night} clay={clay} stairA={stairA} f={f} xray={preset === "cabin"} seat={s.seat} seatK={seatK} />
        {jp ? <group position={jp} rotation={[0, 0, f > ja ? -(f - ja) / 18 : 0]}>
          <mesh castShadow><capsuleGeometry args={[0.24, 1.2, 4, 8]} /><meshStandardMaterial color={clay ? RED : "#1a1c20"} roughness={0.9} /></mesh>
          <mesh position={[0, 0.2, 0.35]}><boxGeometry args={[0.45, 0.6, 0.3]} /><meshStandardMaterial color={clay ? "#7b2a24" : "#2a2522"} /></mesh>
        </group> : null}
        {showClouds ? <Clouds f={f} night={night} /> : null}
        {showRain ? <Rain f={f} /> : null}
      </ThreeCanvas>
      {labels.map((l, i) => {
        const q = project(c, l.p), k = ramp(f, (l.at ?? 0.15) * len, (l.at ?? 0.15) * len + 20);
        if (q.z > 1) return null;
        return <div key={i} style={{ position: "absolute", left: q.x, top: q.y, opacity: k }}>
          <div style={{ position: "absolute", left: -5, top: -5, width: 10, height: 10, borderRadius: 9, background: l.red ? RED : AMBER }} />
          <div style={{ position: "absolute", left: -0.5, top: -70, width: 1, height: 64, background: "rgba(255,255,255,0.75)" }} />
          <div style={{ position: "absolute", left: 12, top: -92, whiteSpace: "nowrap", fontFamily: SANS, fontWeight: 600, fontSize: 26, color: "#fff", textShadow: "0 2px 12px rgba(0,0,0,0.9)" }}>{l.text}</div>
        </div>;
      })}
      {s.note ? <div style={{ position: "absolute", left: 110, bottom: 70, fontFamily: MONO, fontSize: 18, color: clay ? "rgba(20,20,20,0.6)" : "rgba(255,255,255,0.55)", letterSpacing: 2 }}>{s.note}</div> : null}
    </AbsoluteFill>
  );
};
