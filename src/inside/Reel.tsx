// Inside Human — vertical 3D anatomy reels. One engine; each reel is data in reels.json (camera, glowing organ, effect per line).
// Meshes: BodyParts3D 4.0 (CC BY 4.0, © DBCLS) from public/hbody/_anat. Voices and word timing come from scripts/inside_make.py.
import React, { useEffect, useMemo, useState } from "react";
import { AbsoluteFill, Audio, Sequence, cancelRender, continueRender, delayRender, interpolate, random, staticFile, useCurrentFrame } from "remotion";
import { ThreeCanvas } from "@remotion/three";
import { useThree } from "@react-three/fiber";
import * as THREE from "three";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";

type Line = { t: string; at?: number[]; r?: number; az?: number; el?: number; on?: string[]; fx?: string; co2?: boolean; path?: string; stat?: [string, string]; start: number; len: number; vo: number; file: string; words: [string, number][] };
export type Spec = { id: string; sets: string[]; hide: string[]; bg: [string, string]; beat?: boolean; timer?: number; note?: string; lines: Line[]; total: number };
type Group = { key: string; geo: THREE.BufferGeometry; c: string; o: number; ghost: boolean; box: number[][] };

if (typeof document !== "undefined") {
  const h = delayRender("font");
  new FontFace("Montserrat", `url(${staticFile("hbody/_anat/Montserrat.ttf")})`, { weight: "100 900" }).load().then((x) => { (document as any).fonts.add(x); continueRender(h); }).catch(cancelRender);
}

const W = 1080, H = 1920, FOV = 35;
const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const sm = (x: number) => { const k = Math.min(1, Math.max(0, x)); return k * k * k * (k * (6 * k - 15) + 10); };
const COL: Record<string, string> = { heart: "#7d1016", artery: "#a5141b", vein: "#430812", tree: "#b95d4a", trachea: "#bb6f56", bronchus: "#b8614a", larynx: "#b2755e", pharynx: "#a1483c", diaphragm: "#8d2b25", stomach: "#ae4131", esophagus: "#b35943", small: "#ba5d45", large: "#913d2c", pancreas: "#b86f3f", bile: "#645329", mouth: "#ad413a", frontal: "#b66856", parietal: "#b26353", temporal: "#ae5f4f", occipital: "#b36655", cerebellum: "#a65346", stem: "#ba6f53", inner: "#ba7866" };

/* ---------- meshes ---------- */
const loadSet = async (set: string): Promise<Group[]> => {
  const meta = await (await fetch(staticFile(`hbody/_anat/${set}.json`))).json();
  const buf = await (await fetch(staticFile(`hbody/_anat/${set}.bin`))).arrayBuffer();
  const by: Record<string, THREE.BufferGeometry[]> = {};
  for (const p of meta.parts) {
    const g = new THREE.BufferGeometry();
    g.setAttribute("position", new THREE.BufferAttribute(new Float32Array(buf, p.pos, p.vc * 3), 3));
    g.setAttribute("normal", new THREE.BufferAttribute(new Int16Array(buf, p.nor, p.vc * 3), 3, true));
    g.setIndex(new THREE.BufferAttribute(new Uint32Array(buf, p.idx, p.ic), 1));
    (by[p.g] ||= []).push(g);
  }
  return Object.entries(by).map(([key, l]) => { const m = meta.groups[key]; return { key, geo: l.length > 1 ? (mergeGeometries(l, false) as THREE.BufferGeometry) : l[0], c: COL[key] ?? m.c, o: m.o, ghost: m.ghost, box: m.box }; });
};
const useSets = (sets: string[]) => {
  const [d, setD] = useState<Group[] | null>(null);
  const [h] = useState(() => delayRender("anatomy", { timeoutInMilliseconds: 90000 }));
  useEffect(() => { Promise.all(sets.map(loadSet)).then((x) => { setD(x.flat()); continueRender(h); }).catch(cancelRender); }, []);
  return d;
};

const NOISE = `
float h3(vec3 p){p=fract(p*.3183099+.1);p*=17.;return fract(p.x*p.y*p.z*(p.x+p.y+p.z));}
float n3(vec3 x){vec3 i=floor(x),f=fract(x);f=f*f*(3.-2.*f);return mix(mix(mix(h3(i),h3(i+vec3(1,0,0)),f.x),mix(h3(i+vec3(0,1,0)),h3(i+vec3(1,1,0)),f.x),f.y),mix(mix(h3(i+vec3(0,0,1)),h3(i+vec3(1,0,1)),f.x),mix(h3(i+vec3(0,1,1)),h3(i+vec3(1,1,1)),f.x),f.y),f.z);}`;
/** wet tissue: clearcoat, fine mottling, thin vessels on the surface, bright rim */
const tissue = (color: string) => {
  const m = new THREE.MeshPhysicalMaterial({ color, roughness: 0.5, metalness: 0, clearcoat: 0.6, clearcoatRoughness: 0.2, envMapIntensity: 0.32, side: THREE.DoubleSide });
  const u = { uGlow: { value: 0 }, uRim: { value: new THREE.Color(color).lerp(new THREE.Color("#ff9d84"), 0.35) }, uVein: { value: 1 } };
  m.userData.u = u;
  m.onBeforeCompile = (s) => {
    Object.assign(s.uniforms, u);
    s.vertexShader = s.vertexShader.replace("#include <common>", "#include <common>\nvarying vec3 vP;").replace("#include <begin_vertex>", "#include <begin_vertex>\nvP=position;");
    s.fragmentShader = s.fragmentShader.replace("#include <common>", "#include <common>\nvarying vec3 vP;uniform float uGlow;uniform vec3 uRim;uniform float uVein;" + NOISE)
      .replace("#include <color_fragment>", `#include <color_fragment>
        float a1=n3(vP*150.),a2=n3(vP*520.);float w=n3(vP*70.+vec3(a1*1.6));float vv=1.-smoothstep(.0,.035,abs(w-.5));
        diffuseColor.rgb*=.80+.28*a1+.16*a2;diffuseColor.rgb=mix(diffuseColor.rgb,diffuseColor.rgb*vec3(.55,.22,.24),vv*.55*uVein);`)
      .replace("#include <emissivemap_fragment>", `#include <emissivemap_fragment>
        float fr=pow(1.-abs(dot(normalize(vViewPosition),normal)),2.6);totalEmissiveRadiance+=uRim*fr*(.3+uGlow*.7)+diffuse*uGlow*.3;`);
  };
  return m;
};
/** x-ray shell for bones and skull */
const ghostMat = () => new THREE.ShaderMaterial({
  transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.FrontSide, uniforms: { c: { value: new THREE.Color("#8fc7ff") }, o: { value: 1 } },
  vertexShader: "varying vec3 n,v;void main(){vec4 p=modelViewMatrix*vec4(position,1.);n=normalize(normalMatrix*normal);v=normalize(-p.xyz);gl_Position=projectionMatrix*p;}",
  fragmentShader: "varying vec3 n,v;uniform vec3 c;uniform float o;void main(){float f=pow(1.-abs(dot(normalize(n),normalize(v))),2.2);gl_FragColor=vec4(c,(f*.5+.012)*o);}",
});

const Mesh: React.FC<{ g: Group; op: number; glow: number; scale?: number[]; pivot?: number[]; dy?: number; rot?: number }> = ({ g, op, glow, scale = [1, 1, 1], pivot = [0, 0, 0], dy = 0, rot = 0 }) => {
  const mat = useMemo(() => (g.ghost ? ghostMat() : tissue(g.c)), []);
  if (g.ghost) (mat as THREE.ShaderMaterial).uniforms.o.value = op;
  else { const m = mat as THREE.MeshPhysicalMaterial; m.userData.u.uGlow.value = glow; m.transparent = op < 0.99; m.opacity = op; m.depthWrite = op > 0.5; }
  if (op < 0.01) return null;
  return <group position={[pivot[0], pivot[1] + dy, pivot[2]]} scale={scale as any} rotation={[0, rot, 0]}><mesh geometry={g.geo} material={mat} position={[-pivot[0], -pivot[1], -pivot[2]]} renderOrder={g.ghost ? 3 : op < 0.99 ? 2 : 0} /></group>;
};

let glowTex: THREE.Texture | null = null;
const getGlow = () => { if (!glowTex) { const c = document.createElement("canvas"); c.width = c.height = 128; const x = c.getContext("2d")!, g = x.createRadialGradient(64, 64, 0, 64, 64, 64); g.addColorStop(0, "rgba(255,255,255,1)"); g.addColorStop(0.18, "rgba(255,255,255,.75)"); g.addColorStop(0.45, "rgba(255,255,255,.18)"); g.addColorStop(1, "rgba(255,255,255,0)"); x.fillStyle = g; x.fillRect(0, 0, 128, 128); glowTex = new THREE.CanvasTexture(c); } return glowTex; };
const Glow: React.FC<{ p: number[] | THREE.Vector3; s: number; c: string; o?: number }> = ({ p, s, c, o = 1 }) => {
  const m = useMemo(() => new THREE.SpriteMaterial({ map: getGlow(), blending: THREE.AdditiveBlending, depthTest: false, depthWrite: false, transparent: true }), []);
  m.color.set(c); m.opacity = Math.max(0, Math.min(1, o)); const v = p as any;
  return <sprite material={m} position={v.isVector3 ? v : new THREE.Vector3(...(p as [number, number, number]))} scale={[s, s, s]} renderOrder={10} />;
};

/* ---------- motion ---------- */
const BEAT = 30;
const beatAt = (f: number) => { const p = (((f % BEAT) + BEAT) % BEAT) / BEAT; return Math.exp(-Math.pow((p - 0.16) / 0.085, 2)) + 0.35 * Math.exp(-Math.pow((p - 0.42) / 0.07, 2)); };

const PATHS: Record<string, number[][]> = {
  mouth: [[0, 1.53, 0.085], [0, 1.532, 0.06], [0, 1.53, 0.035], [0, 1.515, 0.01]],
  stomach: [[0.03, 1.2, 0.01], [0.065, 1.21, 0.025], [0.08, 1.175, 0.045], [0.05, 1.14, 0.06], [0.01, 1.135, 0.055], [0.045, 1.15, 0.05], [0.07, 1.18, 0.035], [0.04, 1.145, 0.055], [-0.01, 1.135, 0.045]],
  small: [[-0.035, 1.12, 0.03], [-0.045, 1.08, 0.03], [0.02, 1.07, 0.03], [0.08, 1.06, 0.045], [0.03, 1.035, 0.065], [-0.05, 1.03, 0.055], [-0.02, 1.0, 0.07], [0.07, 1.0, 0.06], [0.05, 0.96, 0.065], [-0.03, 0.965, 0.07], [0.0, 0.925, 0.06], [-0.06, 0.94, 0.04], [-0.085, 0.955, 0.03]],
  large: [[-0.1, 0.95, 0.03], [-0.108, 1.0, 0.02], [-0.105, 1.06, 0.015], [-0.085, 1.09, 0.045], [-0.03, 1.06, 0.075], [0.03, 1.065, 0.075], [0.085, 1.115, 0.02], [0.105, 1.08, -0.01], [0.105, 1.0, 0.0], [0.09, 0.945, 0.02], [0.045, 0.925, 0.0], [0.01, 0.91, -0.045], [0, 0.86, -0.065]],
};
const usePaths = (gs: Group[] | null) => useMemo(() => {
  const o: Record<string, THREE.CatmullRomCurve3> = {}; const mk = (a: number[][]) => new THREE.CatmullRomCurve3(a.map((p) => new THREE.Vector3(...(p as [number, number, number]))));
  for (const [k, a] of Object.entries(PATHS)) o[k] = mk(a);
  const e = gs?.find((g) => g.key === "esophagus");
  if (e) { const p = e.geo.getAttribute("position"), [lo, hi] = [e.box[0][1], e.box[1][1]], N = 9, b = Array.from({ length: N }, () => [0, 0, 0, 0]); for (let i = 0; i < p.count; i++) { const k = Math.max(0, Math.min(N - 1, Math.floor(((hi - p.getY(i)) / (hi - lo)) * N))); b[k][0] += p.getX(i); b[k][1] += p.getY(i); b[k][2] += p.getZ(i); b[k][3]++; } o.esophagus = mk([[0, 1.5, 0.0], ...b.filter((x) => x[3]).map((x) => [x[0] / x[3], x[1] / x[3], x[2] / x[3]])]); }
  return o;
}, [gs]);

/* ---------- inside a blood vessel ---------- */
const VC = new THREE.CatmullRomCurve3([[0, 0, 0], [0.3, 0.1, -2], [-0.3, 0.2, -4], [0.2, -0.2, -6], [0.5, 0.1, -8], [0, 0.2, -10], [-0.3, 0, -12]].map((p) => new THREE.Vector3(...(p as [number, number, number]))));
const Vessel: React.FC<{ f: number; co2?: boolean }> = ({ f, co2 }) => {
  const tube = useMemo(() => new THREE.TubeGeometry(VC, 260, 0.62, 48), []);
  const wall = useMemo(() => new THREE.ShaderMaterial({ side: THREE.BackSide, uniforms: { t: { value: 0 }, a: { value: new THREE.Color("#c2283a") }, b: { value: new THREE.Color("#2a0208") } },
    vertexShader: "varying vec3 p;varying vec2 u;varying float d;varying vec3 n,v;void main(){p=position;u=uv;vec4 m=modelViewMatrix*vec4(position,1.);d=-m.z;n=normalize(normalMatrix*normal);v=normalize(-m.xyz);gl_Position=projectionMatrix*m;}",
    fragmentShader: "varying vec3 p;varying vec2 u;varying float d;varying vec3 n,v;uniform vec3 a,b;" + NOISE + "void main(){float c=n3(vec3(u.x*90.,sin(u.y*6.283)*5.,cos(u.y*6.283)*5.));float e=n3(p*16.);float cell=smoothstep(.25,.75,c)*.6+e*.4;float fr=pow(1.-abs(dot(n,v)),1.4);vec3 col=mix(b,a,cell*.75+.15);col+=vec3(1.,.42,.32)*pow(cell,4.)*.25*fr;float fog=exp(-d*.42);gl_FragColor=vec4(mix(vec3(.55,.09,.1)*.55,col,fog),1.);}" }), []);
  const rbc = useMemo(() => new THREE.LatheGeometry([[0.0001, -0.008], [0.03, -0.011], [0.055, -0.022], [0.078, -0.031], [0.096, -0.024], [0.105, 0], [0.096, 0.024], [0.078, 0.031], [0.055, 0.022], [0.03, 0.011], [0.0001, 0.008]].map((q) => new THREE.Vector2(q[0], q[1])), 28), []);
  const mat = useMemo(() => new THREE.MeshPhysicalMaterial({ color: co2 ? "#4a0714" : "#94060f", roughness: 0.55, clearcoat: 0.25, clearcoatRoughness: 0.35, side: THREE.DoubleSide, envMapIntensity: 0.25 }), []);
  const n = 95, cam = 0.03 + f * 0.0016;
  const cells = Array.from({ length: n }, (_, i) => { const u = (random("vu" + i) + f * (0.0032 + random("vs" + i) * 0.0016) + beatAt(f) * 0.002) % 1, a = random("va" + i) * 6.283, r = 0.12 + Math.sqrt(random("vr" + i)) * 0.36, c = VC.getPointAt(Math.min(0.999, u)); return { p: [c.x + Math.cos(a) * r, c.y + Math.sin(a) * r, c.z] as [number, number, number], q: [random("q1" + i) * 6 + f * 0.03, random("q2" + i) * 6 + f * 0.022, 0] as [number, number, number], near: Math.abs(u - cam) < 0.022 }; });
  return (<>
    <mesh geometry={tube} material={wall} />
    {cells.map((c, i) => !c.near && <mesh key={i} geometry={rbc} material={mat} position={c.p} rotation={c.q} />)}
    {co2 && Array.from({ length: 46 }, (_, i) => { const u = (random("cu" + i) + f * 0.0035) % 1, a = random("ca" + i) * 6.283, c = VC.getPointAt(u), r = 0.1 + random("cr" + i) * 0.4, on = interpolate(f, [i * 1.6, i * 1.6 + 12], [0, 1], clamp); return Math.abs(u - cam) < 0.03 ? null : <Glow key={i} p={[c.x + Math.cos(a) * r, c.y + Math.sin(a) * r, c.z]} s={0.17} c="#b9ff5a" o={0.85 * on} />; })}
  </>);
};

/* ---------- camera ---------- */
const keyOf = (l: Line) => ({ at: new THREE.Vector3(...((l.at ?? [0, 0, 0]) as [number, number, number])), r: l.r ?? 1, az: l.az ?? 0, el: l.el ?? 0 });
const camera = (lines: Line[], i: number, f: number) => {
  const l = lines[i], lf = f - l.start;
  if (l.fx === "vessel") { const u = 0.03 + lf * 0.0016, p = VC.getPointAt(u), t = VC.getPointAt(Math.min(0.99, u + 0.09)); return { pos: p, target: t, fov: 68, roll: Math.sin(lf / 40) * 0.12 }; }
  const b = keyOf(l), prev = i > 0 && lines[i - 1].fx !== "vessel" ? keyOf(lines[i - 1]) : null, k = prev ? sm(lf / 26) : 1;
  const a = prev ?? { ...b, r: b.r * 1.12 };
  const drift = (x: number) => x * 0.17, az = prev ? THREE.MathUtils.lerp(a.az + drift(lines[i - 1].len + lf), b.az + drift(lf), k) : b.az + drift(lf);
  const r = prev ? THREE.MathUtils.lerp(a.r, b.r * (1 - 0.0006 * lf), k) : b.r * interpolate(lf, [0, 34], [1.16, 1], { ...clamp, easing: (x) => 1 - Math.pow(1 - x, 3) }) * (1 - 0.0006 * lf);
  const el = THREE.MathUtils.degToRad(THREE.MathUtils.lerp(a.el, b.el, k)), z = THREE.MathUtils.degToRad(az), t = a.at.clone().lerp(b.at, k); t.y -= r * 0.055;
  return { pos: new THREE.Vector3(Math.sin(z) * Math.cos(el), Math.sin(el), Math.cos(z) * Math.cos(el)).multiplyScalar(r).add(t), target: t, fov: FOV, roll: 0 };
};
const Rig: React.FC<{ c: ReturnType<typeof camera> }> = ({ c }) => {
  const { camera: k, gl, scene } = useThree();
  useMemo(() => { const p = new THREE.PMREMGenerator(gl); scene.environment = p.fromScene(new RoomEnvironment(), 0.04).texture; gl.toneMapping = THREE.ACESFilmicToneMapping; gl.toneMappingExposure = 0.95; }, []);
  const cam = k as THREE.PerspectiveCamera; cam.position.copy(c.pos); cam.up.set(Math.sin(c.roll), Math.cos(c.roll), 0); cam.lookAt(c.target); cam.fov = c.fov; cam.near = 0.01; cam.far = 30; cam.updateProjectionMatrix();
  return null;
};

/* ---------- the 3D scene ---------- */
const Stage: React.FC<{ spec: Spec; f: number; i: number }> = ({ spec, f, i }) => {
  const gs = useSets(spec.sets), paths = usePaths(gs);
  if (!gs) return null;
  const l = spec.lines[i], p = spec.lines[i - 1], lf = f - l.start, k = sm(lf / 14), c = camera(spec.lines, i, f), vessel = l.fx === "vessel";
  const level = (x: Line | undefined, g: Group) => (!x || x.fx === "vessel" ? null : g.ghost ? 1 : x.on?.includes(g.key) ? 1 : 0.28);
  const heart = spec.beat ? beatAt(f) : 0;
  // lung volume through the breath-hold reel
  let vol = 0, dia = 0;
  if (spec.timer) { const z = spec.lines[spec.lines.length - 1]; vol = sm(f / 55); if (l.fx === "spasm") { const q = lf % 24; dia = q < 9 ? Math.sin((q / 9) * Math.PI) : 0; } if (f >= z.start) { const q = f - z.start; vol = 1 - sm(q / 26) + sm((q - 28) / 26) * 1.15 - sm((q - 66) / 40) * 0.8; } }
  const v3 = (a: number[]) => new THREE.Vector3(...(a as [number, number, number]));
  return (
    <ThreeCanvas width={W} height={H} gl={{ antialias: true, alpha: true, preserveDrawingBuffer: true }} style={{ position: "absolute", inset: 0 }}>
      <Rig c={c} />
      {vessel && <fog attach="fog" args={["#4d0d0e", 0.6, 6.5]} />}
      <ambientLight intensity={0.22} />
      <directionalLight position={c.pos.clone().add(new THREE.Vector3(0.5, 0.9, 0.2))} intensity={vessel ? 1.4 : 2.1} color="#fff1e6" />
      <directionalLight position={c.target.clone().multiplyScalar(2).sub(c.pos).add(new THREE.Vector3(-0.6, 0.4, 0))} intensity={1.7} color={spec.id === "bite" ? "#ffb066" : "#6fb4ff"} />
      {vessel ? <Vessel f={lf} co2={l.co2} /> : gs.filter((g) => !spec.hide.includes(g.key)).map((g, n) => {
        const b = level(l, g)!, a = level(p, g) ?? b, op = (g.ghost ? 1 : 1) * THREE.MathUtils.lerp(a, b, k), on = l.on?.includes(g.key);
        let scale = [1, 1, 1], pivot = [0, 0, 0], dy = 0, rot = 0, glow = on ? 0.35 * k : 0;
        if (g.key === "heart") { scale = [1 - 0.075 * heart, 1 - 0.045 * heart, 1 - 0.075 * heart]; pivot = [0.012, 1.33, 0.02]; rot = heart * 0.07; glow = 0.2 + heart * 0.75; }
        if (g.key === "artery") { glow = (on ? 0.5 : 0.1) + 0.6 * beatAt(f - 4); }
        if (["tree", "bronchus"].includes(g.key)) { const s = 1 + 0.15 * vol + dia * 0.012; scale = [s, 1 + 0.1 * vol, s]; pivot = [0, 1.37, -0.01]; }
        if (g.key === "diaphragm") { dy = -0.022 * vol - dia * 0.016; pivot = [0, 1.12, 0.01]; scale = [1, 1 - 0.16 * vol - dia * 0.1, 1]; if (l.fx === "spasm") glow = 0.3 + dia * 1.1; }
        if (l.fx === "alarm" && g.key === "stem") glow = 0.7 + 0.6 * Math.sin(lf / 3.4);
        if (["stomach", "small", "large", "esophagus"].includes(g.key) && on) { const s = 1 + 0.022 * Math.sin(lf / 6 + n); scale = [s, 1 + 0.012 * Math.sin(lf / 7), s]; pivot = g.box[0].map((x, q) => (x + g.box[1][q]) / 2); }
        return <Mesh key={g.key + n} g={g} op={g.key === "small" && l.path === "large" ? Math.min(op, 0.16 + (1 - k)) : op} glow={glow} scale={scale} pivot={pivot} dy={dy} rot={rot} />;
      })}
      {l.fx === "spark" && (() => { const q = (lf % BEAT) / BEAT, e = Math.exp(-q * 5); return <><Glow p={[-0.008, 1.326, 0.034]} s={0.05 + e * 0.05} c="#8fe3ff" o={0.4 + e * 0.6} />{Array.from({ length: 13 }, (_, n) => { const a = n * 0.62 - 1.6, d = q * 1.25; return <Glow key={n} p={[-0.008 + (0.052 + 0.03 * Math.sin(n * 2.1)) * d, 1.326 - (0.058 + 0.018 * Math.cos(a)) * d + Math.sin(n * 1.7) * 0.022 * d, 0.045 + 0.028 * Math.sin(n + 1) * d]} s={0.014} c="#bdf0ff" o={1.1 - q} />; })}</>; })()}
      {l.path && paths[l.path] && Array.from({ length: 9 }, (_, n) => { const u = Math.min(1, Math.max(0, sm(lf / (l.len - 4)) - n * 0.012)); return <Glow key={n} p={paths[l.path!].getPoint(u)} s={(n ? 0.03 : 0.062) * (1 - n * 0.07)} c={n ? "#ffb03b" : "#fff0b8"} o={n ? 0.55 - n * 0.05 : 1} />; })}
      {l.fx === "o2" && Array.from({ length: 60 }, (_, n) => { const a = random("oa" + n) * 6.283, s = n % 2 ? 1 : -1, d = Math.sqrt(random("or" + n)); return <Glow key={n} p={[s * 0.066 + Math.cos(a + lf / 50) * 0.045 * d, 1.31 + Math.sin(a + lf / 50) * 0.085 * d, (random("oz" + n) - 0.5) * 0.12]} s={0.013} c="#7fd8ff" o={0.75 * k * (0.6 + 0.4 * Math.sin(lf / 6 + n))} />; })}
      {l.fx === "alarm" && [0, 1, 2].map((n) => { const q = ((lf / 26 + n / 3) % 1); return <Glow key={n} p={v3([0, 1.58, -0.022])} s={0.06 + q * 0.28} c="#ff4a3a" o={(1 - q) * 0.5} />; })}
    </ThreeCanvas>
  );
};

/* ---------- overlays ---------- */
const Dust: React.FC<{ f: number }> = ({ f }) => <>{Array.from({ length: 34 }, (_, i) => { const z = random("dz" + i); return <div key={i} style={{ position: "absolute", left: (random("dx" + i) * W + Math.sin(f / 60 + i) * 30) % W, top: H - ((random("dy" + i) * H + f * (0.5 + z)) % H), width: 3 + z * 7, height: 3 + z * 7, borderRadius: 9, background: "#ffe0d0", opacity: 0.1 + z * 0.18, filter: `blur(${z * 3}px)` }} />; })}</>;
/** two or three words at a time, spoken word in yellow; kept clear of the Shorts buttons */
const Words: React.FC<{ l: Line; f: number }> = ({ l, f }) => {
  const groups: [string, number][][] = []; let cur: [string, number][] = [];
  for (const w of l.words) { cur.push(w); if (cur.length === 3 || /[.,!?]$/.test(w[0]) || cur.map((x) => x[0]).join(" ").length > 15) { groups.push(cur); cur = []; } } if (cur.length) groups.push(cur);
  let g = groups[0]; for (const x of groups) if (f >= x[0][1] - 2) g = x; if (f > l.vo + 10) return null;
  const pop = interpolate(f - g[0][1] + 2, [0, 5], [0.86, 1], clamp);
  return <div style={{ position: "absolute", left: 60, right: 60, top: 1310, textAlign: "center", transform: `scale(${pop})`, fontFamily: "Montserrat", fontWeight: 900, fontSize: 88, lineHeight: 1.12, color: "#fff", WebkitTextStroke: "14px rgba(5,4,8,.92)", paintOrder: "stroke fill" }}>
    {g.map((w, i) => <span key={i} style={{ color: f >= w[1] - 1 && (i === g.length - 1 || f < g[i + 1][1] - 1) ? "#ffd23c" : "#fff" }}>{w[0].replace(/\.\.\.$/, "").toUpperCase()}{i < g.length - 1 ? " " : ""}</span>)}</div>;
};
const Stat: React.FC<{ s: [string, string]; f: number; len: number }> = ({ s, f, len }) => { const a = interpolate(f, [8, 18, len - 8, len], [0, 1, 1, 0], clamp); return <div style={{ position: "absolute", top: 250, width: "100%", textAlign: "center", opacity: a, transform: `translateY(${(1 - a) * 26}px)`, fontFamily: "Montserrat", color: "#fff", textShadow: "0 6px 30px rgba(0,0,0,.7)" }}><div style={{ fontWeight: 900, fontSize: 150, lineHeight: 1, letterSpacing: -4 }}>{s[0]}</div><div style={{ fontWeight: 600, fontSize: 46, opacity: 0.85, marginTop: 12 }}>{s[1]}</div></div>; };

export const InsideReel: React.FC<{ spec: Spec }> = ({ spec }) => {
  const f = useCurrentFrame(), A = (x: string) => staticFile(`inside/${spec.id}/${x}`);
  let i = 0; spec.lines.forEach((l, n) => { if (f >= l.start) i = n; }); const l = spec.lines[i]; if (!l) return null;
  const lf = f - l.start, last = spec.lines[spec.lines.length - 1], t0 = spec.timer ? spec.lines[0].len - 14 : 0, sec = Math.max(0, (Math.min(f, last.start) - t0) / 30);
  const cut = l.fx === "vessel" || spec.lines[i - 1]?.fx === "vessel", red = l.fx === "alarm" ? 0.16 + 0.12 * Math.sin(lf / 3.4) : l.fx === "spasm" ? 0.16 : 0;
  return (
    <AbsoluteFill style={{ background: `radial-gradient(circle at 50% 40%, ${spec.bg[0]}, ${spec.bg[1]} 72%)` }}>
      {l.fx === "vessel" && <AbsoluteFill style={{ background: "#4d0d0e" }} />}
      <Stage spec={spec} f={f} i={i} />
      <Dust f={f} /><AbsoluteFill style={{ background: "linear-gradient(rgba(4,3,8,.6), rgba(4,3,8,0) 27%)" }} />
      <AbsoluteFill style={{ background: "radial-gradient(ellipse at 50% 44%, rgba(0,0,0,0) 50%, rgba(0,0,0,.62) 100%)" }} />
      {red > 0 && <AbsoluteFill style={{ boxShadow: `inset 0 0 260px 60px rgba(255,40,30,${red * 2})` }} />}
      {cut && <AbsoluteFill style={{ background: "#fff", opacity: interpolate(lf, [0, 7], [0.55, 0], clamp) }} />}
      <div style={{ position: "absolute", top: 150, width: "100%", textAlign: "center", fontFamily: "Montserrat", fontWeight: 700, fontSize: 32, color: "#fff", opacity: 0.55 }}>Inside Human</div>
      {spec.timer && f >= t0 && <div style={{ position: "absolute", top: 230, width: "100%", textAlign: "center", fontFamily: "Montserrat", color: f >= last.start ? "#7dffb0" : "#fff", textShadow: "0 6px 30px rgba(0,0,0,.7)" }}><div style={{ fontWeight: 900, fontSize: 190, lineHeight: 1, fontVariantNumeric: "tabular-nums" }}>{sec.toFixed(1)}</div><div style={{ fontWeight: 600, fontSize: 42, opacity: 0.8, marginTop: 8 }}>seconds</div></div>}
      {l.stat && <Stat s={l.stat} f={lf} len={l.len} />}
      <Words l={l} f={lf} />
      {spec.note && <div style={{ position: "absolute", top: 1560, width: "100%", textAlign: "center", fontFamily: "Montserrat", fontWeight: 600, fontSize: 34, color: "#fff", opacity: 0.7 }}>{spec.note}</div>}
      {spec.lines.map((x, n) => <Sequence key={n} from={x.start} durationInFrames={x.len}><Audio src={A(x.file)} />{n > 0 && <Audio src={A("whoosh.mp3")} volume={0.22} />}{x.fx === "vessel" && <Audio src={A("boom.mp3")} volume={0.4} />}</Sequence>)}
      <Audio loop src={A(spec.timer ? "drone.mp3" : "music.mp3")} volume={(q) => (spec.timer ? 0.3 : 0.14) * interpolate(q, [0, 10, spec.total - 12, spec.total], [0.3, 1, 1, 0.3], clamp)} />
      {(spec.beat || spec.timer) && Array.from({ length: Math.floor(spec.total / BEAT) }, (_, n) => <Sequence key={n} from={n * BEAT} durationInFrames={BEAT}><Audio src={A("heart.mp3")} volume={spec.beat ? 0.55 : 0.14 + 0.4 * Math.min(1, (n * BEAT) / spec.total)} /></Sequence>)}
      {spec.timer && <Sequence from={Math.max(0, last.start - 112)} durationInFrames={112}><Audio src={A("riser.mp3")} volume={0.35} /></Sequence>}
    </AbsoluteFill>
  );
};
