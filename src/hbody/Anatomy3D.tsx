// Real 3D anatomy for HBodyEngine `anatomy` scenes — BodyParts3D 4.0 meshes (CC BY 4.0, © DBCLS), cut into small
// sets by scripts/anat_build.mjs → public/hbody/_anat/<set>.{json,bin}. Parts are where the model says they are,
// so labels never drift. Camera orbits slowly; the legend item being spoken glows, the rest dims.
import React, { useEffect, useMemo, useState } from "react";
import { continueRender, delayRender, cancelRender, interpolate, staticFile, useCurrentFrame, useVideoConfig, Easing } from "remotion";
import { ThreeCanvas } from "@remotion/three";
import { useThree } from "@react-three/fiber";
import * as THREE from "three";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";

export type AnatGroup = { c: string; o: number; ghost: boolean; n: number; anchor: number[]; box: number[][] };
export type AnatMeta = {
  set: string; center: number[]; size: number; box: number[][]; credit: string; groups: Record<string, AnatGroup>;
  parts: { id: string; name: string; g: string; vc: number; ic: number; pos: number; nor: number; idx: number }[];
};
type Loaded = { meta: AnatMeta; geos: Record<string, THREE.BufferGeometry> };

const cache = new Map<string, Promise<Loaded>>();
const load = (set: string) => {
  if (!cache.has(set)) cache.set(set, (async () => {
    const meta: AnatMeta = await (await fetch(staticFile(`hbody/_anat/${set}.json`))).json();
    const buf = await (await fetch(staticFile(`hbody/_anat/${set}.bin`))).arrayBuffer();
    const byG: Record<string, THREE.BufferGeometry[]> = {};
    for (const p of meta.parts) {
      const g = new THREE.BufferGeometry();
      g.setAttribute("position", new THREE.BufferAttribute(new Float32Array(buf, p.pos, p.vc * 3), 3));
      g.setAttribute("normal", new THREE.BufferAttribute(new Int16Array(buf, p.nor, p.vc * 3), 3, true));
      g.setIndex(new THREE.BufferAttribute(new Uint32Array(buf, p.idx, p.ic), 1));
      (byG[p.g] ||= []).push(g);
    }
    const geos: Record<string, THREE.BufferGeometry> = {};
    for (const [k, list] of Object.entries(byG)) geos[k] = list.length === 1 ? list[0] : (mergeGeometries(list, false) as THREE.BufferGeometry);
    return { meta, geos };
  })());
  return cache.get(set)!;
};

export const useAnat = (set: string) => {
  const [d, setD] = useState<Loaded | null>(null);
  const [h] = useState(() => delayRender(`anatomy ${set}`, { timeoutInMilliseconds: 60000 }));
  useEffect(() => { load(set).then((x) => { setD(x); continueRender(h); }).catch((e) => cancelRender(e)); }, [set, h]);
  return d;
};

export type AnatCam = { az?: number[]; el?: number[] | number; dist?: number[] | number; focus?: string; fov?: number };
const ease = Easing.bezier(0.45, 0, 0.55, 1);
const arr = (x: number[] | number | undefined, d: number) => (Array.isArray(x) ? x : [x ?? d, x ?? d]);

/** camera at frame f of a scene `len` frames long — shared by the 3D canvas and the 2D label overlay */
export const camAt = (meta: AnatMeta, cam: AnatCam, f: number, len: number, aspect: number) => {
  const k = interpolate(f, [0, Math.max(1, len)], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: ease });
  const [a0, a1] = arr(cam.az as any, 0), [e0, e1] = arr(cam.el, 6), [d0, d1] = arr(cam.dist, 1.25);
  const az = THREE.MathUtils.degToRad(a0 + (a1 - a0) * k), el = THREE.MathUtils.degToRad(e0 + (e1 - e0) * k);
  const fg = cam.focus && meta.groups[cam.focus];
  const target = new THREE.Vector3(...(fg ? fg.box[0].map((x, i) => (x + fg.box[1][i]) / 2) : meta.center) as [number, number, number]);
  // fit the box's bounding sphere, so no orbit angle cuts the model (dist 1 = just fits, <1 = closer)
  const b = fg ? fg.box : meta.box;
  const half = Math.hypot(...b[1].map((x, i) => x - b[0][i])) / 2 * (fg ? 1.25 : 1);
  const fov = cam.fov ?? 30;
  const r = (half / Math.sin(THREE.MathUtils.degToRad(fov / 2))) * (d0 + (d1 - d0) * k) / Math.min(1, aspect);
  const pos = new THREE.Vector3(Math.sin(az) * Math.cos(el), Math.sin(el), Math.cos(az) * Math.cos(el)).multiplyScalar(r).add(target);
  return { pos, target, fov };
};

const Rig: React.FC<{ pos: THREE.Vector3; target: THREE.Vector3; fov: number }> = ({ pos, target, fov }) => {
  const { camera } = useThree();
  camera.position.copy(pos); camera.up.set(0, 1, 0); camera.lookAt(target);
  const c = camera as THREE.PerspectiveCamera; c.fov = fov; c.near = 0.005; c.far = 20; c.updateProjectionMatrix();
  return null;
};

/** project each group's anchor to canvas pixels (+ an approximate on-screen radius from its box) */
export const project = (meta: AnatMeta, cam: { pos: THREE.Vector3; target: THREE.Vector3; fov: number }, w: number, h: number) => {
  const pc = new THREE.PerspectiveCamera(cam.fov, w / h, 0.005, 20);
  pc.position.copy(cam.pos); pc.up.set(0, 1, 0); pc.lookAt(cam.target); pc.updateMatrixWorld(); pc.updateProjectionMatrix();
  const out: Record<string, { x: number; y: number; r: number }> = {};
  for (const [k, g] of Object.entries(meta.groups)) {
    const v = new THREE.Vector3(...(g.anchor as [number, number, number])).project(pc);
    const d = pc.position.distanceTo(new THREE.Vector3(...(g.anchor as [number, number, number])));
    const ext = Math.max(...g.box[1].map((x, i) => x - g.box[0][i]));
    const px = (Math.min(ext, 0.06) / 2 / (d * Math.tan(THREE.MathUtils.degToRad(cam.fov / 2)))) * (h / 2);
    out[k] = { x: (v.x + 1) / 2 * w, y: (1 - v.y) / 2 * h, r: Math.max(38, Math.min(120, px * 1.25)) };
  }
  return out;
};

const Part: React.FC<{ geo: THREE.BufferGeometry; g: AnatGroup; glow: number; dim: number }> = ({ geo, g, glow, dim }) => {
  const mat = useMemo(() => new THREE.MeshStandardMaterial({ roughness: 0.5, metalness: 0.05, side: THREE.DoubleSide }), []);
  const col = new THREE.Color(g.c);
  mat.color.copy(col);
  mat.emissive.copy(col).multiplyScalar(0.55 * glow);
  const o = g.ghost ? g.o : g.o * dim;
  mat.transparent = o < 0.999; mat.opacity = o; mat.depthWrite = o >= 0.999;
  return <mesh geometry={geo} material={mat} renderOrder={g.ghost ? 2 : o < 0.999 ? 1 : 0} />;
};

/** the 3D view itself; `active` = group key being talked about (glows, others dim to `dimTo`) */
export const AnatomyView: React.FC<{ set: string; cam: AnatCam; len: number; w: number; h: number; active?: string | null; since?: number; dimTo?: number;
  children?: (pts: Record<string, { x: number; y: number; r: number }>, meta: AnatMeta) => React.ReactNode }> = ({ set, cam, len, w, h, active, since = 0, dimTo = 0.3, children }) => {
  const f = useCurrentFrame();
  const d = useAnat(set);
  if (!d) return null;
  const c = camAt(d.meta, cam, f, len, w / h);
  const k = active ? interpolate(f, [since, since + 12], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }) : 0;
  const pulse = 0.55 + 0.45 * Math.sin((f / 30) * Math.PI * 1.6);
  return (
    <>
      <ThreeCanvas width={w} height={h} gl={{ antialias: true, alpha: true }} style={{ position: "absolute", inset: 0 }}>
        <Rig {...c} />
        <ambientLight intensity={0.55} />
        <hemisphereLight args={["#dbe8ff", "#24101a", 0.75]} />
        <directionalLight position={[c.pos.x + 0.6, c.pos.y + 0.9, c.pos.z + 0.5]} intensity={1.5} />
        <directionalLight position={[c.target.x - (c.pos.x - c.target.x), c.target.y + 0.3, c.target.z - (c.pos.z - c.target.z)]} intensity={0.9} color="#7fe3d4" />
        {Object.entries(d.geos).map(([g, geo]) => {
          const on = active === g;
          return <Part key={g} geo={geo} g={d.meta.groups[g]} glow={on ? k * pulse : 0} dim={active && !on ? 1 - (1 - dimTo) * k : 1} />;
        })}
      </ThreeCanvas>
      {children ? children(project(d.meta, c, w, h), d.meta) : null}
    </>
  );
};
