// Microscopic scenes for the Inside Human reels (all procedural): <Micro m f/> draws one, microCam() films it.
// m.kind picks the scene, m.cam one of three angles, m.stage where the little story is, f is the frame inside the line.
import React, { useMemo } from "react";
import { random } from "remotion";
import * as THREE from "three";
import { Glow, NOISE, beatAt, sm, tissue } from "./mat";

export type M = { kind: string; cam: number; stage: number; tint: string; len: number };
type P3 = [number, number, number];
const V = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z);
const R = (s: string | number) => random("ih" + s);
const TAU = Math.PI * 2;

/* ---------- helpers ---------- */
const wet = (color: string, o: { op?: number; glow?: string; gi?: number; rough?: number } = {}) => new THREE.MeshPhysicalMaterial({ color, roughness: o.rough ?? 0.45, clearcoat: 0.55, clearcoatRoughness: 0.25, envMapIntensity: 0.35, transparent: (o.op ?? 1) < 1, opacity: o.op ?? 1, depthWrite: (o.op ?? 1) > 0.6, emissive: o.glow ?? "#000", emissiveIntensity: o.gi ?? 0.5, side: THREE.DoubleSide });
const useWet = (c: string, o?: Parameters<typeof wet>[1]) => useMemo(() => wet(c, o), []);
type Item = { p: P3 | THREE.Vector3; s?: number | P3; r?: P3; q?: THREE.Quaternion; c?: string };
/** many copies of one shape, placed again on every frame */
const Many: React.FC<{ geo: THREE.BufferGeometry; mat: THREE.Material; items: Item[] }> = ({ geo, mat, items }) => {
  const mesh = useMemo(() => { const m = new THREE.InstancedMesh(geo, mat, items.length); m.frustumCulled = false; return m; }, []);
  const o = useMemo(() => new THREE.Object3D(), []), col = useMemo(() => new THREE.Color(), []);
  items.forEach((t, i) => {
    const p = t.p as any; if (p.isVector3) o.position.copy(p); else o.position.set(p[0], p[1], p[2]);
    if (t.q) o.quaternion.copy(t.q); else o.rotation.set(...((t.r ?? [0, 0, 0]) as P3));
    const s = t.s ?? 1; if (typeof s === "number") o.scale.setScalar(Math.max(1e-4, s)); else o.scale.set(...s);
    o.updateMatrix(); mesh.setMatrixAt(i, o.matrix); if (t.c) mesh.setColorAt(i, col.set(t.c));
  });
  mesh.instanceMatrix.needsUpdate = true; if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true;
  return <primitive object={mesh} />;
};
const ball = (d = 16) => new THREE.SphereGeometry(1, d, Math.round(d * 0.75));
const useBall = (d = 16) => useMemo(() => ball(d), [d]);
const rbcGeo = () => new THREE.LatheGeometry([[0.0001, -0.08], [0.3, -0.11], [0.55, -0.22], [0.78, -0.31], [0.96, -0.24], [1.05, 0], [0.96, 0.24], [0.78, 0.31], [0.55, 0.22], [0.3, 0.11], [0.0001, 0.08]].map((q) => new THREE.Vector2(q[0], q[1])), 30);
const smooth = (a: number[][]) => new THREE.SplineCurve(a.map((q) => new THREE.Vector2(q[0], q[1]))).getPoints(60).map((q) => new THREE.Vector2(Math.max(0.0001, q.x), q.y));
const between = (a: THREE.Vector3, b: THREE.Vector3) => ({ p: a.clone().add(b).multiplyScalar(0.5), q: new THREE.Quaternion().setFromUnitVectors(V(0, 1, 0), b.clone().sub(a).normalize()), l: a.distanceTo(b) });
/** living blob: a sphere whose surface keeps flowing */
const blobMat = (color: string, amp: number, freq: number, op = 1) => {
  const m = tissue(color, 0.012, 0.6); m.transparent = op < 1; m.opacity = op; const t = { value: 0 }, old = m.onBeforeCompile; m.userData.t = t;
  m.onBeforeCompile = (s, r) => {
    old.call(m, s, r); s.uniforms.uT = t;
    s.vertexShader = s.vertexShader.replace("#include <common>", "#include <common>\nuniform float uT;" + NOISE + `float dsp(vec3 p){return (n3(p*${freq.toFixed(2)}+vec3(uT,uT*.7,-uT*.5))-.5)*${amp.toFixed(3)}+(n3(p*${(freq * 2.7).toFixed(2)}-vec3(uT*.8))-.5)*${(amp * 0.35).toFixed(3)};}`)
      .replace("#include <beginnormal_vertex>", "vec3 nn=normalize(position);vec3 tg=normalize(cross(nn,abs(nn.y)<.9?vec3(0,1,0):vec3(1,0,0)));vec3 bt=cross(nn,tg);float ee=.03;vec3 p0=nn*(1.+dsp(nn));vec3 pa=normalize(nn+tg*ee);vec3 pb=normalize(nn+bt*ee);pa*=1.+dsp(pa);pb*=1.+dsp(pb);vec3 objectNormal=normalize(cross(pa-p0,pb-p0));")
      .replace("#include <begin_vertex>", "vec3 transformed=p0;vP=position*20.;").replace("vP=position;", "");
  };
  return m;
};
const Blob: React.FC<{ p: P3; s: number | P3; c: string; f: number; amp?: number; freq?: number; op?: number; glow?: number; d?: number; speed?: number }> = ({ p, s, c, f, amp = 0.35, freq = 2, op = 1, glow = 0.15, d = 72, speed = 0.02 }) => {
  const m = useMemo(() => blobMat(c, amp, freq, op), []), g = useMemo(() => ball(d), []); m.userData.t.value = f * speed; m.userData.u.uGlow.value = glow;
  return <mesh geometry={g} material={m} position={p} scale={s as any} />;
};
const curve = (a: number[][]) => new THREE.CatmullRomCurve3(a.map((q) => V(q[0], q[1], q[2])));
const Pipe: React.FC<{ c: THREE.Curve<THREE.Vector3>; r: number; m: THREE.Material; n?: number; k?: number }> = ({ c, r, m, n = 80, k = 10 }) => { const g = useMemo(() => new THREE.TubeGeometry(c as any, n, r, k), []); return <mesh geometry={g} material={m} />; };
const Drift: React.FC<{ n: number; f: number; box: P3; c?: string; at?: P3; s?: number; id: string; v?: number }> = ({ n, f, box, c = "#a3101a", at = [0, 0, 0], s = 0.5, id, v = 0.01 }) => {
  const g = useMemo(rbcGeo, []), m = useWet(c, { rough: 0.55 });
  return <Many geo={g} mat={m} items={Array.from({ length: n }, (_, i) => ({ p: [at[0] + (((R(id + "x" + i) + f * v * (0.5 + R(id + "v" + i))) % 1) - 0.5) * box[0], at[1] + (R(id + "y" + i) - 0.5) * box[1] + Math.sin(f / 40 + i) * 0.1, at[2] + (R(id + "z" + i) - 0.5) * box[2]] as P3, s: s * (0.9 + R(id + "s" + i) * 0.2), r: [R(id + "a" + i) * 6 + f * 0.012, R(id + "b" + i) * 6 + f * 0.009, 0] as P3 }))} />;
};

/* ---------- inside a blood vessel ---------- */
const VC = curve([[0, 0, 0], [0.3, 0.1, -2], [-0.3, 0.2, -4], [0.2, -0.2, -6], [0.5, 0.1, -8], [0, 0.2, -10], [-0.3, 0, -12]]);
const TINT: Record<string, [string, number][]> = { co2: [["#b9ff5a", 46]], gold: [["#ffb52e", 60]], sugar: [["#ffffff", 90]], o2: [["#7fd8ff", 50]], mix: [["#ffffff", 50], ["#4dc3ff", 26]] };
const Vessel: React.FC<{ f: number; tint: string }> = ({ f, tint }) => {
  const tube = useMemo(() => new THREE.TubeGeometry(VC, 260, 0.62, 48), []);
  const wall = useMemo(() => new THREE.ShaderMaterial({ side: THREE.BackSide, uniforms: { a: { value: new THREE.Color("#c2283a") }, b: { value: new THREE.Color("#2a0208") } },
    vertexShader: "varying vec3 p;varying vec2 u;varying float d;varying vec3 n,v;void main(){p=position;u=uv;vec4 m=modelViewMatrix*vec4(position,1.);d=-m.z;n=normalize(normalMatrix*normal);v=normalize(-m.xyz);gl_Position=projectionMatrix*m;}",
    fragmentShader: "varying vec3 p;varying vec2 u;varying float d;varying vec3 n,v;uniform vec3 a,b;" + NOISE + "void main(){float c=n3(vec3(u.x*90.,sin(u.y*6.283)*5.,cos(u.y*6.283)*5.));float e=n3(p*16.);float cell=smoothstep(.25,.75,c)*.6+e*.4;float fr=pow(1.-abs(dot(n,v)),1.4);vec3 col=mix(b,a,cell*.75+.15);col+=vec3(1.,.42,.32)*pow(cell,4.)*.25*fr;float fog=exp(-d*.42);gl_FragColor=vec4(mix(vec3(.55,.09,.1)*.55,col,fog),1.);}" }), []);
  const rbc = useMemo(rbcGeo, []), mat = useWet(tint === "co2" ? "#4a0714" : "#94060f", { rough: 0.55 }), fast = tint === "gold" ? 1.7 : 1, cam = 0.03 + f * 0.0016;
  const at = (u: number, a: number, r: number) => { const c = VC.getPointAt(Math.min(0.999, u)); return [c.x + Math.cos(a) * r, c.y + Math.sin(a) * r, c.z] as P3; };
  return (<>
    <mesh geometry={tube} material={wall} />
    <Many geo={rbc} mat={mat} items={Array.from({ length: 95 }, (_, i) => { const u = (R("u" + i) + f * fast * (0.0032 + R("s" + i) * 0.0016) + beatAt(f) * 0.002) % 1; return { p: at(u, R("a" + i) * TAU, 0.12 + Math.sqrt(R("r" + i)) * 0.36), r: [R("q" + i) * 6 + f * 0.03, R("w" + i) * 6 + f * 0.022, 0] as P3, s: Math.abs(u - cam) < 0.022 ? 0 : 0.1 }; })} />
    {(TINT[tint] ?? []).flatMap(([c, n], k) => Array.from({ length: n }, (_, i) => { const u = (R(k + "c" + i) + f * fast * 0.0035) % 1; return Math.abs(u - cam) < 0.03 ? null : <Glow key={k + "-" + i} p={at(u, R(k + "d" + i) * TAU, 0.1 + R(k + "e" + i) * 0.4)} s={k ? 0.2 : tint === "sugar" || tint === "mix" ? 0.1 : 0.16} c={c} o={0.85 * sm((f - i * 0.7) / 12)} />; }))}
  </>);
};

/* ---------- kinesin walking on a microtubule ---------- */
const STEP = 17, SL = 1.15;
const kx = (f: number) => (f / STEP) * SL;
const Kinesin: React.FC<{ f: number }> = ({ f }) => {
  const b = useBall(14), big = useBall(40), tub = useMemo(() => wet("#ffffff", { rough: 0.6 }), []), foot = useWet("#ff8a3c", { glow: "#5a2000" }), leg = useWet("#ffb268", { glow: "#4a2200" }), stalk = useWet("#ffd9a0"), cargo = useMemo(() => tissue("#5a7fd6", 0.05, 0.4), []), bead = useWet("#9fc0ff", { op: 0.9 }), cyl = useMemo(() => new THREE.CylinderGeometry(1, 1, 1, 10), []);
  const x = kx(f), n = Math.floor(f / STEP), u = sm((f / STEP - n) * 1.25), x0 = Math.floor(x / 0.5) * 0.5 - 7;
  const lo = (n - 1) * SL, mv = V(lo + u * 2 * SL, 1.42 + Math.sin(u * Math.PI) * 0.62, (n % 2 ? 0.34 : -0.34) * (1 - 0.0 * u) + Math.sin(u * Math.PI) * (n % 2 ? 0.35 : -0.35)), st = V(n * SL, 1.42, n % 2 ? -0.34 : 0.34);
  const hip = V(lo + SL * (0.5 + u) , 2.55 + Math.sin(u * Math.PI) * 0.12, 0), top = hip.clone().add(V(-0.55 + Math.sin(f / 19) * 0.12, 2.7, Math.sin(f / 23) * 0.2)), cg = top.clone().add(V(-0.2, 2.0, 0));
  const limb = (a: THREE.Vector3, c: THREE.Vector3, r: number) => { const t = between(a, c); return { p: t.p, q: t.q, s: [r, t.l, r] as P3 }; };
  return (<>
    <Many geo={b} mat={tub} items={Array.from({ length: 31 * 13 }, (_, i) => { const k = i % 13, c = Math.floor(i / 13), a = (k / 13) * TAU, xx = x0 + c * 0.5 + k * 0.04; return { p: [xx, Math.cos(a) * 1.02, Math.sin(a) * 1.02] as P3, s: [0.27, 0.27, 0.27] as P3, c: (Math.round(xx / 0.5) & 1) ? "#2f8f86" : "#6cc7ae" }; })} />
    <Many geo={b} mat={foot} items={[{ p: mv, s: [0.44, 0.34, 0.34] as P3 }, { p: st, s: [0.44, 0.34, 0.34] as P3 }, { p: mv.clone().add(V(0.22, 0.2, 0)), s: 0.22 }, { p: st.clone().add(V(0.22, 0.2, 0)), s: 0.22 }, { p: hip, s: 0.2 }, { p: top, s: 0.24 }]} />
    <Many geo={cyl} mat={leg} items={[limb(mv, hip, 0.085), limb(st, hip, 0.085)]} />
    <Many geo={b} mat={stalk} items={Array.from({ length: 44 }, (_, i) => { const k = Math.floor(i / 2) / 21, a = k * 14 + (i % 2) * Math.PI; return { p: hip.clone().lerp(top, k).add(V(Math.cos(a) * 0.1, 0, Math.sin(a) * 0.1)), s: 0.12 }; })} />
    <mesh geometry={big} material={cargo} position={cg} scale={[1.95, 1.9, 1.95]} rotation={[0, 0, Math.sin(f / 17) * 0.08]} />
    <Many geo={b} mat={bead} items={Array.from({ length: 70 }, (_, i) => { const y = 1 - (2 * (i + 0.5)) / 70, r = Math.sqrt(1 - y * y), a = i * 2.39996; return { p: [cg.x + Math.cos(a) * r * 1.98, cg.y + y * 1.94, cg.z + Math.sin(a) * r * 1.98] as P3, s: 0.13 }; })} />
    {Array.from({ length: 26 }, (_, i) => <Glow key={i} p={[x + (R("k" + i) - 0.5) * 14, -2 + R("l" + i) * 9 + Math.sin(f / 30 + i) * 0.3, -3 - R("m" + i) * 5]} s={0.3 + R("n" + i) * 0.9} c="#5a86ff" o={0.35} />)}
    <Glow p={st.clone().add(V(0, -0.1, 0))} s={1.5} c="#ffb14a" o={0.5 * Math.exp(-((f % STEP) / 5))} />
  </>);
};

/* ---------- DNA ---------- */
const DNA: React.FC<{ f: number }> = ({ f }) => {
  const b = useBall(14), cyl = useMemo(() => new THREE.CylinderGeometry(1, 1, 1, 8), []), bb = useMemo(() => wet("#ffffff", { rough: 0.4 }), []), rung = useMemo(() => wet("#ffffff", { rough: 0.5 }), []), N = 86, C = ["#ff7a59", "#ffd05a", "#58d3a2", "#5aa8ff"];
  const strands = [[0, 0, 0, 0], [-6, 1.5, -7, 1.1], [6.5, -1, -9, 2.4]], beads: Item[] = [], rungs: Item[] = [];
  strands.forEach(([sx, sy, sz, ph], s) => { for (let i = 0; i < N; i++) { const y = (i - N / 2) * 0.3, a = y * 0.62 + f * 0.02 + ph, p = (q: number) => V(sx + Math.cos(q) * 1.25, sy + y, sz + Math.sin(q) * 1.25), A = p(a), B = p(a + 2.5), mid = A.clone().lerp(B, 0.5); beads.push({ p: A, s: 0.27, c: "#3f8fe0" }, { p: B, s: 0.27, c: "#e0668f" }); if (i % 2 === 0) { const k = Math.floor(R("dn" + s + i) * 4), u = between(A, mid), w = between(mid, B); rungs.push({ p: u.p, q: u.q, s: [0.1, u.l, 0.1], c: C[k] }, { p: w.p, q: w.q, s: [0.1, w.l, 0.1], c: C[(k + 2) % 4] }); } } });
  return <><Many geo={b} mat={bb} items={beads} /><Many geo={cyl} mat={rung} items={rungs} />{Array.from({ length: 34 }, (_, i) => <Glow key={i} p={[(R("p" + i) - 0.5) * 14, (((R("q" + i) + f * 0.0012) % 1) - 0.5) * 18, -2 - R("r" + i) * 8]} s={0.15 + R("s" + i) * 0.5} c="#7cc4ff" o={0.4} />)}</>;
};

/* ---------- white blood cell hunting ---------- */
const Hunter: React.FC<{ f: number; stage: number; len: number }> = ({ f, stage, len }) => {
  const cap = useMemo(() => new THREE.CapsuleGeometry(0.2, 0.62, 6, 14), []), germ = useWet("#79c23a", { glow: "#1c3a00", gi: 0.8 }), nuc = useWet("#6a3fa0", { op: 0.85 }), b = useBall(20);
  const eat = stage === 1 ? sm((f - 6) / (len * 0.6)) : stage === 2 ? 1 : 0, cx = stage === 0 ? -1.5 + f * 0.012 : -0.6 + eat * 1.0;
  const n = stage === 2 ? 5 : 4;
  return (<>
    <Drift n={20} f={f} id="hb" box={[16, 13, 5]} at={[0, 0, -5]} s={0.85} v={0.0012} />
    <Drift n={5} f={f} id="hf" box={[14, 11, 1]} at={[0, 0, 2.6]} s={0.7} v={0.0012} />
    <Many geo={b} mat={nuc} items={[[-0.5, 0.35], [0.1, 0.55], [0.45, 0.0], [-0.2, -0.45]].map(([x, y], i) => ({ p: [cx + x * 0.9, y, 0.1 + Math.sin(f / 20 + i) * 0.06] as P3, s: [0.42, 0.36, 0.36] as P3 }))} />
    <Blob p={[cx, 0, 0]} s={[1.75 + 0.3 * Math.sin(f / 12) * (stage === 0 ? 0.4 : 0) + eat * 0.25, 1.6, 1.5]} c="#dfb6c4" f={f} amp={0.5} freq={1.5} op={0.66} glow={0.35} speed={0.03} />
    {stage < 2 && [0, 1, 2].map((i) => { const a = (i - 1) * 0.55, l = 1.2 + 0.35 * Math.sin(f / 9 + i * 2) + eat * 0.5; return <Blob key={i} p={[cx + 1.15 + Math.cos(a) * l * 0.35, Math.sin(a) * (1.3 - eat * 0.5), 0.1]} s={[l * 0.75, 0.42, 0.42]} c="#e3bcc8" f={f + i * 40} amp={0.22} freq={1.4} op={0.62} glow={0.35} d={40} speed={0.04} />; })}
    <Many geo={cap} mat={germ} items={Array.from({ length: n }, (_, i) => { const free = V(2.5 + (i % 2) * 0.85 + f * (stage === 0 ? 0.012 : 0), (i - (n - 1) / 2) * 0.85 + Math.sin(f / 9 + i * 2) * 0.14, 0.2 + (i % 3) * 0.2), ina = V(cx + Math.cos(i * 2.1) * 0.65, Math.sin(i * 2.1) * 0.65, 0.75), k = stage === 2 ? 1 : sm(eat * 1.7 - i * 0.22); return { p: free.lerp(ina, k), r: [0, 0, 1.2 + i * 0.9 + Math.sin(f / 7 + i) * 0.25] as P3, s: (1 - 0.35 * k) * (stage === 2 ? 1 - 0.55 * sm(f / len) : 1) }; })} />
    {stage === 0 && Array.from({ length: 30 }, (_, i) => { const u = (R("t" + i) + f * 0.006) % 1; return <Glow key={i} p={[2.4 + f * 0.012 - u * 2.6, (R("tt" + i) - 0.5) * 2.6 * (0.4 + u), 0.7]} s={0.17} c="#b8ff5e" o={(1 - u) * 0.75} />; })}
  </>);
};

/* ---------- a cut closing ---------- */
const Clot: React.FC<{ f: number; stage: number; len: number }> = ({ f, stage, len }) => {
  const b = useBall(12), wall = useMemo(() => tissue("#c4524e", 0.016), []), rbc = useMemo(rbcGeo, []), red = useWet(stage === 5 ? "#5e1010" : "#a3101a", { rough: 0.6 }), plt = useWet("#f0d9a8", { glow: "#4a3300", gi: 0.5 }), cyl = useMemo(() => new THREE.CylinderGeometry(1, 1, 1, 6), []), fib = useWet("#fff0cf", { glow: "#7a5a20", gi: 0.6 });
  const g = useMemo(() => new THREE.SphereGeometry(1, 20, 14), []), k = sm(f / (len * 0.75)), tot = stage + k;
  const cells = useMemo(() => { const o: Item[] = []; for (let i = 0; i < 430; i++) { const x = (R("wx" + i) - 0.5) * 15, z = (R("wz" + i) - 0.5) * 8; if (Math.hypot(x / 1.45, z / 1.1) < 1.12) continue; const e = Math.max(0, 1.9 - Math.hypot(x / 1.45, z / 1.1)); o.push({ p: [x, -1.7 + e * 0.34, z], s: [0.72, 0.3, 0.6], r: [0, R("wr" + i) * 6, 0] }); } return o; }, []);
  const pits = Array.from({ length: 60 }, (_, i) => { const a = i * 2.39996, r = Math.sqrt(i / 60) * 1.35, t = sm((tot - 1) * 1.5 - R("pd" + i) * 0.5), from = V((R("pf" + i) - 0.5) * 12, 2 + R("pg" + i) * 3.5, (R("ph" + i) - 0.5) * 4); return { p: from.lerp(V(Math.cos(a) * r, -1.75 + (1.35 - r) * 0.42 + (i % 3) * 0.12, Math.sin(a) * r * 0.8), stage === 0 ? 0 : t), t }; });
  const spikes = tot >= 2 ? sm((tot - 2) * 2) : 0;
  return (<>
    <Many geo={g} mat={wall} items={cells} />
    <mesh position={[0, -2.6, 0]} rotation={[-Math.PI / 2, 0, 0]}><circleGeometry args={[2.1, 40]} /><meshBasicMaterial color="#16030a" /></mesh>
    <Drift n={stage >= 4 ? 12 : 24} f={f} id="cl" box={[17, 5, 5]} at={[0, 2.6, -1]} s={0.52} v={0.0045} />
    {stage <= 1 && <Many geo={rbc} mat={red} items={Array.from({ length: 10 }, (_, i) => { const u = (i / 10 + f * 0.012) % 1; return { p: [(R("lx" + i) - 0.5) * (2.6 - u * 1.4), 2.4 - u * 5.2, (R("lz" + i) - 0.5) * 1.3] as P3, r: [i + f * 0.05, i * 2, f * 0.03] as P3, s: 0.42 }; })} />}
    <Many geo={b} mat={plt} items={pits.map((q, i) => ({ p: q.p, s: stage === 0 ? 0.13 : 0.2 + 0.03 * Math.sin(f / 6 + i) }))} />
    <Many geo={cyl} mat={plt} items={pits.flatMap((q, i) => [0, 1, 2, 3].map((j) => { const d = V(R("sa" + i + j) - 0.5, R("sb" + i + j) - 0.3, R("sc" + i + j) - 0.5).normalize(), t = between(q.p, q.p.clone().add(d.multiplyScalar(0.5 * spikes + 0.001))); return { p: t.p, q: t.q, s: [0.035 * spikes, t.l, 0.035 * spikes] as P3 }; }))} />
    <Many geo={cyl} mat={fib} items={Array.from({ length: 100 }, (_, i) => { const t = sm((tot - 3) * 2.1 - R("fd" + i) * 0.9), a = R("fa" + i) * TAU, h = -1.6 + R("fh" + i) * 0.75, A = V(Math.cos(a) * 2.1, h - 0.1, Math.sin(a) * 1.6), B = V(Math.cos(a + 2 + R("fb" + i) * 2) * 2.1, h + (R("fc" + i) - 0.5) * 0.5, Math.sin(a + 2 + R("fb" + i) * 2) * 1.6), u = between(A, A.clone().lerp(B, Math.max(0.002, t))); return { p: u.p, q: u.q, s: [0.017 * Math.min(1, t * 5), u.l, 0.017 * Math.min(1, t * 5)] as P3 }; })} />
    <Many geo={rbc} mat={red} items={Array.from({ length: 22 }, (_, i) => { const t = sm((tot - 4) * 1.9 - R("rd" + i) * 0.7), a = i * 2.4, r = Math.sqrt(i / 22) * 1.6; return { p: V((R("rf" + i) - 0.5) * 11, 5, 0).lerp(V(Math.cos(a) * r, -1.05 + (1.6 - r) * 0.3, Math.sin(a) * r * 0.8), t), r: [a, i, 0.4] as P3, s: stage >= 4 ? 0.42 * (stage === 5 ? 1 - 0.15 * k : 1) : 0 }; })} />
  </>);
};

/* ---------- neurons ---------- */
const SOMA: P3[] = [[0, 0, 0], [5.2, 3.4, -4], [-5, 4.2, -5], [4.6, -4.6, -3.4], [-4.6, -4.2, -4.4], [0.6, 8, -8]];
const NEURO = SOMA.map((s, n) => Array.from({ length: n ? 6 : 9 }, (_, j) => { const a = (j / (n ? 6 : 9)) * TAU + R("na" + n + j) * 0.5, L = 2.6 + R("nl" + n + j) * 2.4, p = [V(...s)]; let d = V(Math.cos(a), Math.sin(a), (R("nz" + n + j) - 0.5) * 0.9).normalize(); for (let k = 1; k <= 5; k++) { d = d.clone().add(V(R("q" + n + j + k) - 0.5, R("w" + n + j + k) - 0.5, R("e" + n + j + k) - 0.5).multiplyScalar(0.75)).normalize(); p.push(p[p.length - 1].clone().add(d.clone().multiplyScalar(L / 3.4))); } return new THREE.CatmullRomCurve3(p); }));
const taper = (c: THREE.CatmullRomCurve3, r0: number, r1: number) => { const g = new THREE.TubeGeometry(c, 40, 1, 8), p = g.getAttribute("position"), v = new THREE.Vector3(); for (let i = 0; i <= 40; i++) { const o = c.getPointAt(i / 40), r = r1 + (r0 - r1) * Math.pow(1 - i / 40, 2.2); for (let j = 0; j <= 8; j++) { const q = i * 9 + j; v.fromBufferAttribute(p as any, q).sub(o).multiplyScalar(r).add(o); p.setXYZ(q, v.x, v.y, v.z); } } return g; };
const Neuron: React.FC<{ f: number }> = ({ f }) => {
  const m = useMemo(() => { const t = tissue("#5b6fd8", 0.03, 0.5); t.emissive.set("#1b2a7a"); t.emissiveIntensity = 0.55; return t; }, []), g = useMemo(() => NEURO.map((a) => a.flatMap((c, j) => { const o = [taper(c, 0.36, 0.035)]; for (const u of [0.45, 0.7]) { const p = c.getPointAt(u), d = V(R("b1" + j + u) - 0.5, R("b2" + j + u) - 0.5, R("b3" + j + u) - 0.5).normalize(); o.push(taper(new THREE.CatmullRomCurve3([p, p.clone().add(d.clone().multiplyScalar(0.7)), p.clone().add(d.clone().multiplyScalar(1.3)).add(V(R("b4" + j) - 0.5, R("b5" + j) - 0.5, 0))]), 0.07, 0.02)); } return o; })), []);
  const fire = (f % 40) / 40;
  return (<>
    {SOMA.map((s, n) => <React.Fragment key={n}><Blob p={s} s={0.78} c="#6f83ea" f={n * 50} amp={0.4} freq={1.6} glow={0.4 + (n ? 0 : 0.8 * Math.exp(-fire * 6))} d={40} speed={0} />{g[n].map((q, j) => <mesh key={j} geometry={q} material={m} />)}</React.Fragment>)}
    <Glow p={[0, 0, 0.3]} s={2.6 + 2 * Math.exp(-fire * 5)} c="#ffd98a" o={0.25 + 0.75 * Math.exp(-fire * 5)} />
    {NEURO.flatMap((a, n) => a.map((c, j) => { const u = n ? (f / 34 + R("fu" + n + j)) % 1 : fire * 1.15; return u > 1 ? null : [0, 1, 2].map((t) => <Glow key={n + "-" + j + "-" + t} p={c.getPointAt(Math.max(0, Math.min(1, u - t * 0.03)))} s={(n ? 0.42 : 0.62) * (1 - t * 0.24)} c={t ? "#ff9d3c" : "#fff0b8"} o={(1 - u * 0.4) * (1 - t * 0.3)} />); }))}
  </>);
};

/* ---------- synapse: messages jump the gap; adenosine and caffeine fight for a seat ---------- */
const Synapse: React.FC<{ f: number; stage: number }> = ({ f, stage }) => {
  const b = useBall(14), cup = useMemo(() => new THREE.TorusGeometry(0.34, 0.13, 10, 22), []), rec = useWet("#7fe0c0", { glow: "#0c4a3a" }), mol = useMemo(() => wet("#ffffff", { rough: 0.35, glow: "#222", gi: 0.3 }), []), stem = useMemo(() => new THREE.CylinderGeometry(0.75, 1.5, 5, 32), []), sm1 = useMemo(() => tissue("#6f7fe0", 0.012, 0.4), []), sm2 = useMemo(() => tissue("#c05f95", 0.012, 0.4), []), ves = useWet("#ffd98a", { op: 0.85 });
  const BLUE = "#4aa8ff", OR = "#ff8a2b", seat = (i: number) => V(-2 + i, -1.1 + 0.16 * (1 - Math.pow((i - 2) / 2, 2)), 0.95), mols: Item[] = [], tri = (p: THREE.Vector3, c: string, s: number, a: number) => { for (let j = 0; j < 3; j++) mols.push({ p: p.clone().add(V(Math.cos(a + (j * TAU) / 3) * 0.13 * s, Math.sin(a + (j * TAU) / 3) * 0.13 * s, 0)), s: 0.13 * s, c }); };
  for (let i = 0; i < 26; i++) { const u = (R("mu" + i) + f * 0.009) % 1, orange = stage === 2 && i % 2 === 0, c = stage === 0 ? "#ffd05a" : orange ? OR : BLUE, stop = stage === 2 && !orange ? 0.62 : 1; tri(V((R("mx" + i) - 0.5) * 4.6 + Math.sin(f / 14 + i) * 0.12, 1.0 - Math.min(u, stop) * 1.75 + (stage === 2 && !orange && u > stop ? (u - stop) * 1.2 : 0), 0.9 + (R("mz" + i) - 0.5) * 0.9), c, 1, f * 0.03 + i); }
  for (let i = 0; i < 5; i++) { const t = stage === 0 ? 0.5 + 0.5 * Math.sin(f / 7 + i * 1.7) : sm((f - 6 - i * 7) / 12); tri(seat(i).add(V(0, 0.62 * (1 - t) + 0.05, 0.12)), stage === 0 ? "#ffd05a" : stage === 2 ? OR : BLUE, 1.25 * (0.4 + 0.6 * t), 0.5); }
  return (<>
    <mesh geometry={stem} material={sm1} position={[0, 5.2, 0]} /><Blob p={[0, 2.75, 0]} s={[2.9, 1.75, 1.9]} c="#7c8cec" f={f} amp={0.12} freq={1.6} glow={0.3} speed={0.006} />
    <Blob p={[0, -3.0, 0]} s={[3.6, 1.9, 2.1]} c="#c9689e" f={f + 90} amp={0.12} freq={1.6} glow={0.2 + (stage === 0 ? 0.6 * Math.max(0, Math.sin(f / 7)) : 0)} speed={0.006} /><mesh geometry={stem} material={sm2} position={[0, -6.4, 0]} rotation={[Math.PI, 0, 0]} />
    <Many geo={cup} mat={rec} items={Array.from({ length: 5 }, (_, i) => ({ p: seat(i), r: [Math.PI / 2 - 0.5, 0, 0] as P3 }))} />
    <Many geo={b} mat={ves} items={Array.from({ length: 9 }, (_, i) => ({ p: [(i % 5) * 0.95 - 1.9 + (i > 4 ? 0.45 : 0), 1.55 + (i > 4 ? 0.75 : 0) + Math.sin(f / 16 + i) * 0.06, 1.55 - (i > 4 ? 0.1 : 0) - Math.abs((i % 5) - 2) * 0.22] as P3, s: 0.27 }))} />
    <Many geo={b} mat={mol} items={mols} />
    {stage === 0 && [0, 1, 2, 3, 4].map((i) => <Glow key={i} p={seat(i)} s={1.1} c="#ffb84a" o={0.5 * Math.max(0, Math.sin(f / 7 + i * 1.7))} />)}
  </>);
};

/* ---------- skin with hairs ---------- */
const skinY = (x: number, z: number) => 0.09 * Math.sin(x * 2.1 + z) + 0.07 * Math.sin(z * 2.7 - x * 1.3) + 0.035 * Math.sin(x * 6 + z * 5);
const HAIRS = Array.from({ length: 58 }, (_, i) => ({ x: ((i % 9) - 4) * 1.35 + (R("hx" + i) - 0.5) * 0.8, z: 2.4 - Math.floor(i / 9) * 1.5 + (R("hz" + i) - 0.5) * 0.7, l: 1.5 + R("hl" + i) * 0.9, a: (R("ha" + i) - 0.5) * 0.5 }));
const Hair: React.FC<{ f: number; stage: number; len: number }> = ({ f, stage, len }) => {
  const up = stage === 0 ? 0 : stage === 2 ? 1 : sm((f - 8) / (len * 0.55));
  const geo = useMemo(() => new THREE.PlaneGeometry(18, 15, 150, 125).rotateX(-Math.PI / 2).translate(0, 0, -3), []), mat = useMemo(() => tissue("#9c5a3e", 0.05, 0.75), []);
  const strand = useMemo(() => taper(new THREE.CatmullRomCurve3([V(0, -0.1, 0), V(0.02, 0.35, 0), V(0.12, 0.75, 0), V(0.34, 1.1, 0)]), 0.055, 0.008), []), hm = useWet("#2a1810", { rough: 0.35 });
  const p = geo.getAttribute("position") as THREE.BufferAttribute; for (let i = 0; i < p.count; i++) { const x = p.getX(i), z = p.getZ(i); let y = skinY(x, z); if (up > 0.01) for (const h of HAIRS) { const d = (x - h.x) ** 2 + (z - h.z) ** 2; if (d < 0.9) y += up * 0.4 * Math.exp(-d * 6.5); } p.setY(i, y); } p.needsUpdate = true; geo.computeVertexNormals();
  return <><mesh geometry={geo} material={mat} /><Many geo={strand} mat={hm} items={HAIRS.map((h, i) => ({ p: [h.x, skinY(h.x, h.z) + up * 0.36, h.z] as P3, r: [h.a, h.a, -1.18 * (1 - up) - 0.05 + Math.sin(f / 15 + i) * 0.025 + (stage === 1 ? Math.sin(f * 1.4 + i) * 0.03 : 0)] as P3, s: h.l }))} /></>;
};
const Flakes: React.FC<{ f: number }> = ({ f }) => {
  const g = useMemo(() => { const s = new THREE.SphereGeometry(1, 22, 10), p = s.getAttribute("position"); for (let i = 0; i < p.count; i++) { const x = p.getX(i), z = p.getZ(i), a = Math.atan2(z, x), w = 1 + 0.07 * Math.sin(a * 3 + 1) + 0.06 * Math.sin(a * 5); p.setXYZ(i, x * w, p.getY(i) * 0.09 + 0.16 * x * x - 0.08 * z * z, z * w); } s.computeVertexNormals(); return s; }, []), m = useMemo(() => { const t = tissue("#ffffff", 0.03, 0.8); t.clearcoat = 0.15; t.roughness = 0.75; return t; }, []), C = ["#a86a4c", "#b87a5a", "#97593e", "#c48a68"];
  const base: Item[] = Array.from({ length: 330 }, (_, i) => { const l = i % 3, k = Math.floor(i / 3), x = ((k % 11) - 5) * 1.45 + (l % 2) * 0.7 + (R("bx" + i) - 0.5) * 0.3, z = 2 - Math.floor(k / 11) * 1.3 + l * 0.3; return { p: [x, -0.6 + l * 0.17 + R("by" + i) * 0.1 + ((f * 0.0025) % 0.17), z], s: 0.98, r: [(R("br" + i) - 0.5) * 0.24, R("bt" + i) * 6, (R("bu" + i) - 0.5) * 0.24], c: C[i % 4] }; });
  const fly: Item[] = Array.from({ length: 34 }, (_, i) => { const u = (R("fl" + i) + f * 0.0042) % 1; return { p: [(R("fx" + i) - 0.5) * 10 + u * 1.6, -0.2 + u * u * 7.5, 2 - R("fz" + i) * 8 + Math.sin(f / 20 + i) * 0.2], s: 0.72 * Math.min(1, u * 8), r: [u * 5 + i, i, u * 4], c: C[i % 4] }; });
  return <Many geo={g} mat={m} items={[...base, ...fly]} />;
};

/* ---------- muscle fibre: thick filaments with hooks pull the thin ones ---------- */
const Fiber: React.FC<{ f: number }> = ({ f }) => {
  const cyl = useMemo(() => new THREE.CylinderGeometry(1, 1, 1, 12).rotateZ(Math.PI / 2), []), b = useBall(10), thick = useWet("#a3262c"), thin = useWet("#4f8fd0"), head = useWet("#ff9a4a", { glow: "#5a2200" }), arm = useMemo(() => new THREE.CylinderGeometry(1, 1, 1, 6), []), pull = (f % 24) / 24, slide = Math.floor(f / 24) * 0.42 + sm(pull * 1.6) * 0.42;
  const rows = [[0, 0], [2.3, -1.2], [-2.3, -1.2], [4.5, -2.6], [-4.5, -2.6]], heads: Item[] = [], necks: Item[] = [], beads: Item[] = [];
  rows.forEach(([y, z], r) => { for (let i = 0; i < 20; i++) for (const s of [1, -1]) { const x = (i - 9.5) * 0.92 + (s > 0 ? 0.3 : 0), ph = (pull + R("mh" + r + i + s) * 0.25) % 1, tilt = 0.38 - 0.76 * sm(ph * 1.6), A = V(x, y + s * 0.3, z + 0.12), B = V(x + tilt, y + s * (0.86 - 0.16 * (ph > 0.75 ? Math.sin((ph - 0.75) * 4 * Math.PI) : 0)), z + 0.2), t = between(A, B); heads.push({ p: B, s: [0.21, 0.15, 0.16] }); necks.push({ p: t.p, q: t.q, s: [0.06, t.l, 0.06] }); } for (const s of [1.15, -1.15]) for (let i = 0; i < 62; i++) { const x = ((i * 0.32 - slide) % 19.84 + 19.84) % 19.84 - 9.92; beads.push({ p: [x, y + s + Math.sin(i * 0.55) * 0.05, z + 0.2 + Math.cos(i * 0.55) * 0.07], s: 0.19 }); } });
  return <><Many geo={cyl} mat={thick} items={rows.map(([y, z]) => ({ p: [0, y, z] as P3, s: [20, 0.32, 0.32] as P3 }))} /><Many geo={b} mat={thin} items={beads} /><Many geo={arm} mat={head} items={necks} /><Many geo={b} mat={head} items={heads} />{Array.from({ length: 12 }, (_, i) => <Glow key={i} p={[(R("gx" + i) - 0.5) * 9, (R("gy" + i) - 0.5) * 6, 0.6]} s={0.9} c="#ffb35a" o={0.6 * Math.exp(-(((f + i * 7) % 24) / 6))} />)}</>;
};

/* ---------- gut wall ---------- */
const VILLI = Array.from({ length: 96 }, (_, i) => ({ x: ((i % 12) - 5.5) * 1.15 + (R("vx" + i) - 0.5) * 0.45 + (Math.floor(i / 12) % 2) * 0.5, z: 2.4 - Math.floor(i / 12) * 1.15 + (R("vz" + i) - 0.5) * 0.4, h: 0.85 + R("vh" + i) * 0.35 }));
const Villi: React.FC<{ f: number; stage: number }> = ({ f, stage }) => {
  const g = useMemo(() => { const q = new THREE.LatheGeometry(smooth([[0.78, 0], [0.7, 0.5], [0.58, 1.2], [0.42, 2.0], [0.24, 2.6], [0.0001, 2.85]]), 30), v = q.getAttribute("position"); for (let i = 0; i < v.count; i++) { const y = v.getY(i), a = Math.atan2(v.getZ(i), v.getX(i)), w = 1 + 0.13 * Math.sin(a * 5 + y * 2.2) + 0.07 * Math.sin(y * 9); v.setXYZ(i, v.getX(i) * w, y, v.getZ(i) * w * 0.5); } q.computeVertexNormals(); return q; }, []), m = useMemo(() => tissue("#a8447e", 0.05, 1), []), floor = useMemo(() => tissue("#5a1f4a", 0.03, 1), []);
  return (<>
    <mesh material={floor} rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, -3]}><planeGeometry args={[26, 20]} /></mesh>
    <Many geo={g} mat={m} items={VILLI.map((v, i) => ({ p: [v.x, -0.2, v.z] as P3, s: [1, v.h, 1] as P3, r: [Math.sin(f / 24 + v.z) * 0.09, R("vt" + i) * 1.6 - 0.8, Math.sin(f / 20 + v.x * 0.7 + v.z * 0.4) * 0.15] as P3 }))} />
    {Array.from({ length: stage ? 64 : 34 }, (_, i) => { const u = (R("nu" + i) + f * 0.0045) % 1, v = VILLI[i % 96], sink = stage ? sm((u - 0.45) * 2.4) : 0, y = 3.6 + Math.sin(f / 16 + i) * 0.25 + R("ny" + i) * 1.4; return <Glow key={i} p={[THREE.MathUtils.lerp(-7 + u * 14, v.x, sink), THREE.MathUtils.lerp(y, 1.9 - Math.max(0, u - 0.86) * 9, sink), THREE.MathUtils.lerp(2 - R("nz" + i) * 7, v.z + 0.3, sink)]} s={0.36} c={i % 3 ? "#ffd566" : "#a8f07a"} o={0.9 * Math.min(1, (1 - u) * 6, u * 8)} />; })}
  </>);
};

/* ---------- air sacs ---------- */
const SACS = Array.from({ length: 34 }, (_, i) => { const y = 1 - (2 * (i + 0.5)) / 34, r = Math.sqrt(1 - y * y), a = i * 2.39996; return V(Math.cos(a) * r * 1.75, y * 1.95 - 0.5, Math.sin(a) * r * 1.6); });
const Alveoli: React.FC<{ f: number; stage: number }> = ({ f, stage }) => {
  const b = useBall(26), sac = useMemo(() => tissue("#d98a86", 0.02, 0.6), []), duct = useMemo(() => tissue("#c9807a", 0.03, 0.5), []), red = useWet("#b0121e", { rough: 0.5 }), blue = useWet("#5e0f22", { rough: 0.5 }), br = 0.5 - 0.5 * Math.cos(f / 15), k = 0.86 + 0.2 * br;
  const caps = useMemo(() => Array.from({ length: 15 }, (_, i) => { const a = (i / 15) * TAU, tw = 1.1; return curve(Array.from({ length: 8 }, (_, j) => { const y = 2.2 - j * 0.72, w = Math.sqrt(Math.max(0.12, 1 - ((y + 0.5) / 3.1) ** 2)) * 2.75; return [Math.cos(a + j * 0.16 * tw * (i % 2 ? 1 : -1)) * w, y, Math.sin(a + j * 0.16 * tw * (i % 2 ? 1 : -1)) * w * 0.94]; })); }), []);
  const pod = (x: number, y: number, z: number, s: number, key: string) => <group key={key} position={[x, y, z]} scale={s}>
    <Many geo={b} mat={sac} items={SACS.map((p, i) => ({ p: p.clone().multiplyScalar(k), s: (0.86 + 0.12 * R("sc" + i)) * k }))} />
    <group scale={[k, k, k]}>{caps.map((c, i) => <Pipe key={i} c={c} r={0.085} m={i % 2 ? red : blue} n={40} k={7} />)}</group>
    <mesh material={duct} position={[0, 3.6, 0]}><cylinderGeometry args={[0.62, 0.8, 3.4, 26]} /></mesh></group>;
  return <>{pod(0, 0, 0, 1, "a")}{pod(-5.2, 1.6, -5, 0.95, "b")}{pod(5.4, -1.4, -5.5, 1, "c")}{Array.from({ length: stage ? 60 : 16 }, (_, i) => { const u = (R("ou" + i) + f * 0.011) % 1, a = R("oa" + i) * TAU, r = u < 0.4 ? 0.2 : 0.2 + (u - 0.4) * 5; return <Glow key={i} p={[Math.cos(a) * r, u < 0.4 ? 5 - u * 11 : 0.6 - (R("oy" + i) - 0.3) * (u - 0.4) * 5, Math.sin(a) * r * 0.5 + 1.7]} s={0.3} c="#8fe0ff" o={Math.min(1, (1 - u) * 4)} />; })}</>;
};

/* ---------- kidney filter ---------- */
const Filter: React.FC<{ f: number }> = ({ f }) => {
  const c = useMemo(() => { const p: number[][] = [[-1.2, 6, 0], [-0.8, 3.4, 0]]; for (let i = 0; i < 46; i++) { const t = i / 46, a = i * 1.35, e = Math.acos(1 - 2 * ((i * 0.618) % 1)), r = 1.35 + 0.55 * R("fr" + i); p.push([Math.sin(e) * Math.cos(a) * r, Math.cos(e) * r * 1.05, Math.sin(e) * Math.sin(a) * r + 0.2 * t]); } p.push([0.8, 3.4, 0], [1.3, 6, 0]); return curve(p); }, []);
  const m = useMemo(() => tissue("#b0202a", 0.05), []), cup = useMemo(() => { const g = tissue("#d9a87a", 0.02, 0.6); g.transparent = true; g.opacity = 0.26; g.depthWrite = false; return g; }, []);
  return (<>
    <Pipe c={c} r={0.3} m={m} n={620} k={12} />
    <mesh material={cup} renderOrder={2}><sphereGeometry args={[2.9, 48, 36, 0, TAU, 0.5, Math.PI - 0.95]} /></mesh>
    <mesh material={cup} position={[0, -4.6, 0]} renderOrder={2}><cylinderGeometry args={[1.1, 0.7, 4, 30, 1, true]} /></mesh>
    {Array.from({ length: 26 }, (_, i) => <Glow key={"b" + i} p={c.getPointAt((i / 26 + f * 0.0011) % 1).add(V(0, 0, 0.3))} s={0.5} c="#ff6a5a" o={0.65} />)}
    {Array.from({ length: 60 }, (_, i) => { const u = (R("ku" + i) + f * 0.008) % 1, a = R("ka" + i) * TAU, r = 1.9 + Math.min(u, 0.35) * 2, d = Math.max(0, u - 0.35); return <Glow key={i} p={[Math.cos(a) * r * (1 - d * 1.15), Math.sin(a) * r * (1 - d) * 0.8 - d * 8.5, 1.2 - d]} s={0.26} c="#ffd84a" o={Math.min(1, u * 6, (1 - u) * 5)} />; })}
  </>);
};

/* ---------- stomach wall, slime and acid ---------- */
const Acid: React.FC<{ f: number; stage: number }> = ({ f, stage }) => {
  const wall = useMemo(() => tissue("#8c2f2a", 0.03), []), b = useBall(18), slime = useMemo(() => new THREE.MeshPhysicalMaterial({ color: "#7fb83a", roughness: 0.2, clearcoat: 0.5, transparent: true, opacity: 0.17, depthWrite: false, envMapIntensity: 0.3 }), []), sg = useMemo(() => new THREE.PlaneGeometry(18, 12, 90, 50).rotateX(-Math.PI / 2), []), hole = stage ? sm((f - 6) / 40) : 0;
  const p = sg.getAttribute("position") as THREE.BufferAttribute; for (let i = 0; i < p.count; i++) { const x = p.getX(i), z = p.getZ(i); p.setY(i, 0.22 * Math.sin(x * 1.3 + f / 22) + 0.16 * Math.sin(z * 1.7 - f / 27 + x) - hole * 2.1 * Math.exp(-(x * x + (z - 1) ** 2) * 0.55)); } p.needsUpdate = true; sg.computeVertexNormals();
  return (<>
    <Many geo={b} mat={wall} items={Array.from({ length: 190 }, (_, i) => { const x = ((i % 19) - 9) * 0.92 + (Math.floor(i / 19) % 2) * 0.46, z = 3.4 - Math.floor(i / 19) * 0.95, d = Math.exp(-(x * x + (z - 1) ** 2) * 0.5); return { p: [x, -2.1 - hole * 1.4 * d + 0.06 * Math.sin(f / 18 + i), z] as P3, s: [0.6, 0.85, 0.6] as P3 }; })} />
    <mesh geometry={sg} material={slime} position={[0, -0.35, 0]} renderOrder={3} /><mesh geometry={sg} material={slime} position={[0, -0.8, 0]} renderOrder={2} />
    {Array.from({ length: 95 }, (_, i) => { const u = (R("au" + i) + f * 0.01) % 1, x = (R("ax" + i) - 0.5) * 11, z = 2.6 - R("az" + i) * 5, into = hole * Math.exp(-(x * x) * 0.35), y = 4.4 - u * 4.4 - into * u * 2.2; return <Glow key={i} p={[x * (1 - into * u * 0.6), y + Math.abs(Math.sin(f / 9 + i)) * 0.2 * (1 - into), z]} s={0.42} c={i % 3 ? "#d8ff3e" : "#ffe04a"} o={0.85 * Math.min(1, u * 5, into > 0.3 ? 1 : (1 - u) * 6)} />; })}
    {hole > 0 && <Glow p={[0, -2, 1.4]} s={3.6} c="#ff3a12" o={0.5 * hole * (0.8 + 0.2 * Math.sin(f / 4))} />}
  </>);
};

/* ---------- knuckle joint ---------- */
const Joint: React.FC<{ f: number; stage: number; len: number }> = ({ f, stage, len }) => {
  const k = sm(f / (len * 0.6)), gap = stage === 0 ? 0 : stage === 1 ? k : stage === 2 ? 1 : 1 - k, pop = stage === 2 ? sm((f - 10) / 5) : 0, bone = useMemo(() => tissue("#cdbb98", 0.03, 0.85), []), cart = useMemo(() => tissue("#a9c9d6", 0.02, 0.9), []), fluid = useMemo(() => new THREE.MeshPhysicalMaterial({ color: "#8fd0ea", roughness: 0.1, clearcoat: 1, transparent: true, opacity: 0.24, depthWrite: false, side: THREE.DoubleSide }), []), bub = useMemo(() => new THREE.MeshPhysicalMaterial({ color: "#eaf8ff", roughness: 0.03, clearcoat: 1, transparent: true, opacity: 0.55, envMapIntensity: 1.6 }), []), b = useBall(40);
  const shaft = useMemo(() => new THREE.LatheGeometry(smooth([[0.0001, 0], [0.9, 0.06], [1.5, 0.4], [1.62, 0.95], [1.35, 1.7], [0.98, 2.7], [0.9, 7]]), 64), []), base = useMemo(() => new THREE.LatheGeometry(smooth([[0.0001, -0.32], [0.7, -0.25], [1.3, 0.02], [1.62, 0.2], [1.6, -0.5], [1.25, -1.4], [0.95, -2.4], [0.9, -7]]), 64), []), d = 0.34 + gap * 0.5;
  bone.side = THREE.DoubleSide;
  return (<>
    <mesh geometry={shaft} material={bone} position={[0, d, 0]} /><mesh geometry={base} material={bone} position={[0, -d, 0]} />
    <mesh geometry={b} material={cart} position={[0, d + 0.78, 0]} scale={[1.55, 0.86, 1.55]} />
    <mesh geometry={b} material={fluid} position={[0, 0, 0]} scale={[2.3 - gap * 0.35, 1.75 + gap * 0.2, 2.3 - gap * 0.35]} renderOrder={4} />
    {pop > 0 && <><mesh geometry={b} material={bub} position={[0, 0.05, 1.5]} scale={[0.85 * pop, 0.6 * pop, 0.5 * pop]} renderOrder={5} /><Glow p={[0, 0, 1.9]} s={1 + 7 * sm((f - 10) / 14)} c="#d8f4ff" o={Math.max(0, 1 - (f - 10) / 18)} /></>}
    {Array.from({ length: 34 }, (_, i) => { const a = R("ja" + i) * TAU + f / 90, r = 1.5 + R("jr" + i) * 0.7; return <Glow key={i} p={[Math.cos(a) * r, (R("jy" + i) - 0.5) * 1.5, Math.sin(a) * r]} s={0.17 + (stage >= 2 ? 0.12 : 0)} c="#a8e6ff" o={0.6} />; })}
  </>);
};

/* ---------- pick + film ---------- */
export const Micro: React.FC<{ m: M; f: number }> = ({ m, f }) => {
  // every line gets a fresh scene, and time never starts at zero so nothing begins frozen
  const k = m.kind, key = `${k}${m.stage}${m.tint}`;
  switch (k) {
    case "kinesin": return <Kinesin key={key} f={f + 60 + m.cam * 40} />;
    case "dna": return <DNA key={key} f={f + m.cam * 60} />;
    case "hunter": return <Hunter key={key} f={f} stage={m.stage} len={m.len} />;
    case "clot": return <Clot key={key} f={f} stage={m.stage} len={m.len} />;
    case "neuron": return <Neuron key={key} f={f + 34} />;
    case "synapse": return <Synapse key={key} f={f} stage={m.stage} />;
    case "hair": return <Hair key={key} f={f} stage={m.stage} len={m.len} />;
    case "flakes": return <Flakes key={key} f={f + 40 * m.cam} />;
    case "fiber": return <Fiber key={key} f={f} />;
    case "villi": return <Villi key={key} f={f + 50 * m.cam} stage={m.stage} />;
    case "alveoli": return <Alveoli key={key} f={f + 20 * m.cam} stage={m.stage} />;
    case "filter": return <Filter key={key} f={f + 40 * m.cam} />;
    case "acid": return <Acid key={key} f={f} stage={m.stage} />;
    case "joint": return <Joint key={key} f={f} stage={m.stage} len={m.len} />;
    default: return <Vessel key={key} f={f} tint={m.tint} />;
  }
};
// [azimuth, elevation, distance, target x, y, z] per angle; the subject sits a little above the words
const CAMS: Record<string, number[][]> = {
  kinesin: [[24, 8, 17, 0, 2.6, 0], [52, 2, 10, 0, 1.7, 0], [-34, 14, 20, 0, 3.0, 0]],
  dna: [[0, 0, 13, 0, 0, 0], [28, 24, 8, 0, 0.4, 0], [-30, -20, 18, 0, 0, -2]],
  hunter: [[0, 6, 21, 0.9, -0.4, 0], [30, 14, 16, 0.5, -0.3, 0], [-26, 26, 19, 1.3, -0.4, 0]],
  clot: [[0, 34, 14, 0, -0.9, 0], [18, 28, 11, 0, -1.0, 0], [-18, 40, 10, 0, -1, 0]],
  neuron: [[0, 0, 15, 0, -0.4, 0], [30, 14, 9, 0, 0, 0], [-34, -12, 12, 0.6, 0, -1]],
  synapse: [[0, 3, 15, 0, 0, 0], [12, 10, 9.5, 0, -0.3, 0], [-16, 0, 11, 0, 0, 0]],
  hair: [[0, 20, 11.5, 0, 0.4, 0], [26, 11, 7, 0.4, 0.5, 0.8], [-22, 34, 13, 0, 0, -0.5]],
  flakes: [[0, 24, 12, 0, 0.9, 0], [24, 12, 8.5, 0, 0.8, 0], [0, 40, 12, 0, 0, 0]],
  fiber: [[-26, 14, 13, 0, 0, 0], [22, -6, 7.5, 0, 0.3, 0], [0, 0, 12, 0, 0, 0]],
  villi: [[0, 24, 12.5, 0, 1.3, 0], [22, 13, 8, 0.3, 1.9, 0.4], [-24, 34, 13, 0, 1, -1]],
  alveoli: [[0, 4, 16, 0, 0.5, 0], [24, 10, 11, 0, 0.2, 0], [-30, -10, 9, 0.2, -0.2, 0.4]],
  filter: [[0, 4, 16, 0, -0.6, 0], [28, 12, 11, 0, -1.2, 0], [0, 0, 14, 0, 0, 0]],
  acid: [[0, 12, 14, 0, 0.1, 0], [16, 20, 10.5, 0, -0.8, 0.4], [0, 0, 12, 0, 0, 0]],
  joint: [[14, 8, 14, 0, -0.2, 0], [0, 4, 11, 0, 0, 0], [0, 0, 12, 0, 0, 0]],
};
export const microCam = (m: M, f: number) => {
  if (m.kind === "vessel" || !CAMS[m.kind]) { const u = 0.03 + f * 0.0016, p = VC.getPointAt(u), t = VC.getPointAt(Math.min(0.99, u + 0.09)); return { pos: p, target: t, fov: 68, roll: Math.sin(f / 40) * 0.12 }; }
  const c = CAMS[m.kind][m.cam] ?? CAMS[m.kind][0], e = 1 - Math.pow(1 - Math.min(1, f / 30), 3), d = c[2] * (1.14 - 0.14 * e) * (1 - 0.0006 * f), a = THREE.MathUtils.degToRad(c[0] + f * 0.16 - 6), q = THREE.MathUtils.degToRad(c[1]);
  const t = V(c[3] + (m.kind === "kinesin" ? kx(f + 60 + m.cam * 40) : m.kind === "hunter" && m.stage === 0 ? f * 0.012 : 0), c[4] - d * 0.055, c[5]);
  return { pos: V(Math.sin(a) * Math.cos(q), Math.sin(q), Math.cos(a) * Math.cos(q)).multiplyScalar(d).add(t), target: t, fov: 36, roll: 0 };
};
