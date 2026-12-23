// ভূতের বাংলা — story 1 "শেষ খেয়া". Everything on screen is drawn in code (SVG); voices, timing and lip-sync come from props.json.
import React from "react";
import { AbsoluteFill, Audio, Easing, Sequence, continueRender, delayRender, interpolate, random, staticFile, useCurrentFrame } from "remotion";

type Scene = { id: string; who?: "N" | "W" | "M"; text?: string; start: number; len: number; vo?: number; amp?: number[] };
export type Spec = { id: string; scenes: Scene[]; total: number };

const W = 1920, H = 1080, INK = "#0b0f1a";
const A = (f: string) => staticFile(`bhoot/kheya/${f}`);
const ease = Easing.inOut(Easing.cubic);
const lerp = (f: number, a: number, b: number, x: number, y: number) => interpolate(f, [a, b], [x, y], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: ease });

if (typeof document !== "undefined") {
  const h = delayRender("Atma font");
  new FontFace("AtmaB", `url(${A("Atma-Bold.ttf")})`).load().then((f) => { (document as any).fonts.add(f); continueRender(h); }).catch(() => continueRender(h));
}

/* ---------- characters (feet at 0,0, about 330 tall) ---------- */
const blinkAt = (f: number, seed: number) => ((f + seed * 37) % 97 < 4 ? 0.1 : 1);

const Karim: React.FC<{ f: number; mouth?: number; fear?: number; row?: number; oar?: boolean; lamp?: boolean; look?: number }> = ({ f, mouth = 0, fear = 0, row = 0, oar, lamp, look = -1 }) => {
  const skin = "#9a6242", dark = "#7a4a30", br = Math.sin(f / 16) * 1.6, sh = fear > 0.6 ? Math.sin(f * 1.9) * 1.3 * fear : 0, eye = blinkAt(f, 1) * (1 + fear * 0.45);
  const hx = -62 + row * 22, hy = -176 + Math.abs(row) * 6;
  return (
    <g transform={`translate(${sh},0)`} stroke={INK} strokeWidth={3.5} strokeLinejoin="round" strokeLinecap="round">
      {oar && <g transform={`translate(${hx},${hy}) rotate(${14 + row * 9})`}><rect x={-5} y={-90} width={10} height={330} rx={5} fill="#7b5634" /><path d="M-15,225 Q0,205 15,225 L13,312 Q0,326 -13,312Z" fill="#8d6640" /></g>}
      <ellipse cx={-24} cy={-7} rx={24} ry={9} fill={skin} /><ellipse cx={20} cy={-7} rx={24} ry={9} fill={skin} />
      <path d="M-45,-160 L45,-160 Q58,-80 52,-16 Q4,-6 -52,-16 Q-56,-80 -45,-160Z" fill="#2f5f73" />
      {[-30, -10, 10, 30].map((x) => <path key={x} d={`M${x},-156 Q${x * 1.2},-80 ${x * 1.15},-14`} stroke="#8fc0c4" strokeWidth={2} opacity={0.6} fill="none" />)}
      {[-130, -98, -66, -36].map((y) => <path key={y} d={`M-50,${y} Q0,${y + 7} 50,${y}`} stroke="#8fc0c4" strokeWidth={2} opacity={0.5} fill="none" />)}
      <path d="M-14,-158 Q-4,-120 -16,-92 M-6,-158 Q6,-130 4,-104" stroke={INK} fill="none" strokeWidth={2.5} />
      <g transform={`translate(0,${br})`}>
        {/* back arm */}
        <path d={oar ? `M36,-228 Q30,-178 ${hx + 8},${hy + 34}` : "M38,-228 Q60,-190 50,-148"} stroke={INK} strokeWidth={26} fill="none" /><path d={oar ? `M36,-228 Q30,-178 ${hx + 8},${hy + 34}` : "M38,-228 Q60,-190 50,-148"} stroke={dark} strokeWidth={19} fill="none" />
        <path d="M-12,-262 L14,-262 L16,-240 L-14,-240Z" fill={dark} />
        <path d="M-44,-236 Q-22,-250 -14,-246 Q0,-226 14,-246 Q24,-250 44,-236 L47,-154 Q0,-144 -47,-154Z" fill="#d9d3c0" />
        <path d="M-20,-190 Q-6,-184 6,-190 M10,-170 Q24,-166 34,-172" stroke="#a49d88" strokeWidth={2.5} fill="none" />
        {/* gamcha */}
        <path d="M14,-250 Q40,-250 46,-234 L52,-172 L26,-166 L20,-224Z" fill="#b5302b" /><path d="M24,-240 L34,-170 M36,-242 L45,-172" stroke="#f0c45c" strokeWidth={2.4} />
        {/* front arm */}
        <path d={oar ? `M-36,-226 Q-66,-206 ${hx},${hy}` : lamp ? "M-38,-226 Q-70,-196 -88,-214" : "M-38,-226 Q-58,-190 -48,-148"} stroke={INK} strokeWidth={26} fill="none" /><path d={oar ? `M-36,-226 Q-66,-206 ${hx},${hy}` : lamp ? "M-38,-226 Q-70,-196 -88,-214" : "M-38,-226 Q-58,-190 -48,-148"} stroke={skin} strokeWidth={19} fill="none" />
        {lamp && <g transform={`translate(-90,-204) rotate(${Math.sin(f / 14) * 5})`}><Lamp f={f} /></g>}
        {/* head */}
        <g transform={`translate(${look * 3},${-292 + fear * -2}) rotate(${Math.sin(f / 30) * 1.5})`}>
          <ellipse cx={39 * -look} cy={3} rx={8} ry={12} fill={skin} />
          <path d="M-38,-8 Q-40,-46 0,-48 Q40,-46 38,-8 Q38,36 0,42 Q-38,36 -38,-8Z" fill={skin} />
          <path d="M-32,14 Q-28,42 0,42 Q28,42 32,14 Q20,28 0,28 Q-20,28 -32,14Z" fill="#6b4634" opacity={0.45} stroke="none" />
          <path d="M-41,-10 Q-46,-56 0,-60 Q46,-56 41,-10 Q36,-32 20,-36 Q0,-28 -22,-37 Q-36,-32 -41,-10Z" fill="#4b4a50" />
          <path d="M-30,-50 Q-10,-44 14,-52" stroke="#8a8a92" strokeWidth={2.5} fill="none" />
          <g transform={`translate(${look * 5},0)`}>
            {[-15, 15].map((x) => <g key={x} transform={`translate(${x},-8)`}><ellipse rx={10} ry={Math.max(0.8, 10 * eye)} fill="#fbf6e8" strokeWidth={2.6} />{eye > 0.3 && <circle cx={look * 2.6} cy={1} r={4.4 - fear * 1.7} fill="#17110d" stroke="none" />}</g>)}
            <path d={`M-27,${-22 - fear * 5} Q-16,${-29 - fear * 3} -5,${-22 - fear * 9}`} fill="none" stroke="#33323a" strokeWidth={5} /><path d={`M27,${-22 - fear * 5} Q16,${-29 - fear * 3} 5,${-22 - fear * 9}`} fill="none" stroke="#33323a" strokeWidth={5} />
            <path d="M-1,-4 Q-9,8 0,10" fill="none" strokeWidth={2.8} />
            <ellipse cx={0} cy={25} rx={9 + fear * 1.5} ry={1.4 + mouth * 9 + fear * 2} fill="#3a1214" strokeWidth={2.4} />
            <path d="M-19,20 Q-10,10 0,15 Q10,10 19,20 Q8,20 0,18.500 Q-8,20 -19,20Z" fill="#55535a" strokeWidth={2} />
            <path d="M-24,4 q-4,4 -3,9 M24,4 q4,4 3,9" fill="none" strokeWidth={1.8} opacity={0.6} />
          </g>
          {fear > 0.5 && [[-30, -22, 0], [30, -26, 20], [-34, 2, 38]].map(([x, y, o]) => { const t = ((f + o) % 50) / 50; return <path key={o} d={`M${x},${y + t * 26} q-4,7 0,9 q4,-2 0,-9Z`} fill="#bfe6ff" stroke="none" opacity={1 - t} />; })}
        </g>
      </g>
    </g>
  );
};

const Lamp: React.FC<{ f: number }> = ({ f }) => {
  const k = 0.88 + 0.12 * Math.sin(f / 2.3) * Math.sin(f / 5.1);
  return (
    <g stroke={INK} strokeWidth={3}>
      <circle cx={0} cy={34} r={120} fill="url(#lampGlow)" stroke="none" opacity={k} />
      <path d="M-13,16 Q0,-22 13,16" fill="none" /><rect x={-12} y={12} width={24} height={8} rx={2} fill="#6c5a35" />
      <path d="M-13,20 Q-19,36 -13,52 L13,52 Q19,36 13,20Z" fill="#ffd98a" fillOpacity={0.85} /><path d={`M0,${26 - k * 4} Q8,40 0,48 Q-8,40 0,${26 - k * 4}Z`} fill="#ff8a1f" stroke="none" />
      <rect x={-15} y={52} width={30} height={11} rx={3} fill="#6c5a35" />
    </g>
  );
};

const Meye: React.FC<{ f: number; mouth?: number; soft?: number; reach?: number; look?: number; lift?: number }> = ({ f, mouth = 0, soft = 0, reach = 0, look = 1, lift = 1 }) => {
  const sw = Math.sin(f / 22) * 4, eye = blinkAt(f, 3) * lift, skin = soft > 0.5 ? "#cfa98f" : "#b9b7bd", sari = "#eef0f2";
  return (
    <g stroke={INK} strokeWidth={3.5} strokeLinejoin="round" strokeLinecap="round">
      <path d={`M-38,-318 Q-66,-220 ${-58 + sw},-104 Q-30,-88 -16,-120 L20,-120 Q34,-90 ${58 + sw},-108 Q64,-226 38,-318Z`} fill="#0d0c14" />
      <path d={`M-34,-238 Q0,-252 34,-238 Q44,-160 ${66 + sw},-8 Q0,10 ${-66 + sw},-8 Q-44,-160 -34,-238Z`} fill={sari} />
      <path d={`M${-65 + sw},-22 Q0,-4 ${65 + sw},-22 L${66 + sw},-8 Q0,10 ${-66 + sw},-8Z`} fill="#b51f2a" />
      <path d="M-12,-150 Q-24,-80 -30,-24 M6,-150 Q4,-80 2,-18 M22,-150 Q34,-80 40,-24" fill="none" stroke="#b9c0c9" strokeWidth={2.6} />
      <path d="M-34,-238 Q-8,-232 34,-160 L38,-146 Q-6,-176 -40,-196Z" fill="#f8f9fa" /><path d="M-36,-226 Q-2,-214 36,-150" fill="none" stroke="#b51f2a" strokeWidth={7} />
      {/* arms */}
      <path d="M-32,-224 Q-50,-176 -30,-140" stroke={INK} strokeWidth={21} fill="none" /><path d="M-32,-224 Q-50,-176 -30,-140" stroke={skin} strokeWidth={14.500} fill="none" />
      {(() => { const d = `M32,-224 Q${50 + reach * 14},${-176 - reach * 24} ${30 + reach * 82},${-140 - reach * 62}`; return <><path d={d} stroke={INK} strokeWidth={21} fill="none" /><path d={d} stroke={skin} strokeWidth={14.5} fill="none" /><path d={`M${22 + reach * 60},${-150 - reach * 46} l8,10`} stroke="#c62a35" strokeWidth={4} /></>; })()}
      <path d="M-9,-262 L9,-262 L11,-240 L-11,-240Z" fill={skin} />
      <g transform={`translate(${look * 2},-288) rotate(${Math.sin(f / 34) * 1.2 + (1 - lift) * 6})`}>
        <path d="M-33,-8 Q-34,-42 0,-44 Q34,-42 33,-8 Q32,26 0,38 Q-32,26 -33,-8Z" fill={skin} />
        <g transform={`translate(${look * 4},0)`}>
          {[-13, 13].map((x) => <g key={x} transform={`translate(${x},-4)`}><path d={`M-10,1 Q0,${-10 * eye} 10,1 Q0,${8 * eye} -10,1Z`} fill={soft > 0.5 ? "#fff" : "#f4f6ff"} strokeWidth={2.8} />{eye > 0.3 && <circle cx={look * 1.6} cy={0} r={soft > 0.5 ? 4.6 : 2.3} fill="#0a0a10" stroke="none" />}<path d="M-9,7 Q0,12 9,7" fill="none" stroke="#5a4a5e" strokeWidth={2.4} opacity={0.7 - soft * 0.5} /></g>)}
          <path d={`M-23,${-17 - soft * 1} Q-13,-22 -4,${-17 - soft * 5}`} fill="none" stroke="#1a1520" strokeWidth={3.4} /><path d={`M23,${-17 - soft * 1} Q13,-22 4,${-17 - soft * 5}`} fill="none" stroke="#1a1520" strokeWidth={3.4} />
          <path d="M1,0 Q7,9 0,11" fill="none" strokeWidth={2.2} />
          <path d={`M-8,21 Q0,${18 - mouth * 3} 8,21 Q0,${25 + mouth * 11} -8,21Z`} fill="#6d1b26" strokeWidth={2.2} />
          {soft > 0.5 && [-15, 15].map((x, i) => { const t = ((f + i * 23) % 60) / 60; return <path key={x} d={`M${x},${6 + t * 24} q-3.500,6 0,8 q3.500,-2 0,-8Z`} fill="#dff3ff" stroke="#8fbcd6" strokeWidth={1} opacity={1 - t * 0.6} />; })}
        </g>
        <path d={`M2,-47 Q-34,-50 -40,-6 Q-44,40 ${-44 + sw / 2},84 Q-30,60 -27,20 Q-24,-18 2,-40 Q26,-18 29,10 Q32,50 ${44 + sw / 2},84 Q46,40 41,-6 Q36,-50 2,-47Z`} fill="#0d0c14" />
        {soft < 0.5 && <path d={`M-4,-42 Q-26,-24 -20,30 Q-26,56 ${-30 + sw / 2},80 Q-44,30 -36,-14Z`} fill="#0d0c14" stroke="none" />}
      </g>
    </g>
  );
};

/* ---------- boat (waterline at y=0) ---------- */
const HullBack = () => <path d="M-430,-104 Q-250,-34 0,-30 Q260,-34 440,-124 Q300,-10 0,-8 Q-300,-8 -430,-104Z" fill="#2a1a12" stroke={INK} strokeWidth={4} />;
const HullFront = () => (
  <g stroke={INK} strokeWidth={4} strokeLinejoin="round">
    <path d="M-430,-104 Q-280,-16 0,-12 Q290,-16 440,-124 Q350,34 0,38 Q-340,34 -430,-104Z" fill="#5b3a24" />
    <path d="M-380,-56 Q-220,14 0,16 Q240,12 392,-66" fill="none" stroke="#7c5335" strokeWidth={5} /><path d="M-330,-14 Q-180,30 0,31 Q200,28 340,-22" fill="none" stroke="#3b2416" strokeWidth={4} />
    {[-300, -180, -60, 60, 180, 300].map((x) => <circle key={x} cx={x} cy={8 - (x * x) / 3600} r={3.4} fill="#c79a5a" stroke="none" />)}
  </g>
);
const Hood = () => (
  <g stroke={INK} strokeWidth={4}>
    <path d="M-120,-22 Q-128,-168 0,-172 Q124,-168 118,-22Z" fill="#8a6a3a" /><path d="M-120,-22 Q-128,-168 -34,-168 Q-72,-120 -66,-22Z" fill="#1a120c" />
    {[-40, -10, 20, 50, 80].map((x) => <path key={x} d={`M${x},-22 Q${x - 4},-120 ${x - 14},-168`} stroke="#5f4522" strokeWidth={3} fill="none" />)}
    {[-60, -95, -130].map((y) => <path key={y} d={`M-64,${y} Q30,${y - 6} ${118 - (y + 60) * -0.18},${y}`} stroke="#b08d52" strokeWidth={2.5} fill="none" />)}
  </g>
);
type BoatP = { f: number; karim?: boolean; meye?: boolean; k?: any; m?: any; rowing?: number; ghost?: number };
const Boat: React.FC<BoatP> = ({ f, karim = true, meye = true, k = {}, m = {}, rowing = 1, ghost = 1 }) => {
  const row = Math.sin(f / 15) * rowing;
  return (
    <g>
      <HullBack />
      {meye && <g transform="translate(-235,-18) scale(.86)"><Meye f={f} {...m} /></g>}
      <Hood />
      <g transform={`translate(-132,-150) rotate(${Math.sin(f / 19) * 6})`}><Lamp f={f} /></g>
      {karim ? <g transform="translate(265,-26) scale(.92)" opacity={ghost}><Karim f={f} oar row={row} {...k} /></g>
        : <g transform={`translate(${265 + (-62 + row * 22) * 0.92},${-26 + (-176 + Math.abs(row) * 6) * 0.92}) rotate(${14 + row * 9}) scale(.92)`} stroke={INK} strokeWidth={3.5}><rect x={-5} y={-90} width={10} height={330} rx={5} fill="#7b5634" /><path d="M-15,225 Q0,205 15,225 L13,312 Q0,326 -13,312Z" fill="#8d6640" /></g>}
      <HullFront />
    </g>
  );
};

/* ---------- world ---------- */
const Defs = () => (
  <defs>
    <radialGradient id="lampGlow"><stop offset="0" stopColor="#ffc25a" stopOpacity={0.75} /><stop offset="0.35" stopColor="#ff9a2e" stopOpacity={0.28} /><stop offset="1" stopColor="#ff8a1f" stopOpacity={0} /></radialGradient>
    <radialGradient id="moonGlow"><stop offset="0" stopColor="#dfe9ff" stopOpacity={0.7} /><stop offset="0.3" stopColor="#9db9ec" stopOpacity={0.25} /><stop offset="1" stopColor="#7d9bd6" stopOpacity={0} /></radialGradient>
    <linearGradient id="fogG" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stopColor="#a9bfd6" stopOpacity={0} /><stop offset="0.5" stopColor="#a9bfd6" stopOpacity={0.5} /><stop offset="1" stopColor="#a9bfd6" stopOpacity={0} /></linearGradient>
  </defs>
);
const Palm: React.FC<{ x: number; y: number; s: number; c: string; f: number }> = ({ x, y, s, c, f }) => {
  const w = Math.sin(f / 26 + x) * 3;
  return <g transform={`translate(${x},${y}) scale(${s})`} fill={c} stroke="none"><path d="M-9,0 Q4,-120 16,-250 L28,-250 Q18,-120 12,0Z" />{[-170, -135, -100, -60, -25, 5, 30].map((a) => <path key={a} transform={`translate(22,-250) rotate(${a + w})`} d="M0,0 Q60,-26 128,18 Q62,2 0,8Z" />)}</g>;
};
const HZ = 600;
type Mood = "night" | "storm" | "dawn";
const SKY: Record<Mood, [string, string, string, string, string]> = { night: ["#070d1f", "#1c3557", "#16304a", "#060d1a", "#0b1626"], storm: ["#05070d", "#1d2733", "#18232e", "#05080d", "#080c12"], dawn: ["#1a2347", "#d98a5c", "#8f5f5a", "#141b33", "#1d2038"] };

const Trees: React.FC<{ f: number; c: string; far: string; dx: number }> = React.memo(({ f, c, far, dx }) => (
  <g>
    <g transform={`translate(${dx * 0.35},0)`} fill={far}>
      <path d={`M-300,${HZ} ` + Array.from({ length: 34 }, (_, i) => `Q${-300 + i * 80 + 40},${HZ - 60 - random("t" + i) * 90} ${-300 + (i + 1) * 80},${HZ - 24 - random("u" + i) * 26}`).join(" ") + ` L2500,${HZ}Z`} />
      {[80, 430, 900, 1290, 1720, 2050].map((x, i) => <Palm key={x} x={x} y={HZ - 20} s={0.5 + random("p" + i) * 0.25} c={far} f={f} />)}
    </g>
    <g transform={`translate(${dx * 0.7},0)`} fill={c}>
      <path d={`M-300,${HZ + 8} ` + Array.from({ length: 22 }, (_, i) => `Q${-300 + i * 130 + 65},${HZ - 20 - random("v" + i) * 70} ${-300 + (i + 1) * 130},${HZ - 8}`).join(" ") + ` L2700,${HZ + 8}Z`} />
      <Palm x={250} y={HZ} s={1} c={c} f={f} /><Palm x={1560} y={HZ} s={0.88} c={c} f={f} /><Palm x={1665} y={HZ} s={1.12} c={c} f={f} />
      <path d={`M560,${HZ} L560,${HZ - 52} L530,${HZ - 48} L612,${HZ - 104} L694,${HZ - 48} L664,${HZ - 52} L664,${HZ}Z`} /><rect x={600} y={HZ - 38} width={16} height={20} fill="#ffb84d" opacity={0.55 + 0.12 * Math.sin(f / 7)} />
    </g>
  </g>
));

const World: React.FC<{ f: number; mood?: Mood; dx?: number; moon?: boolean; children?: React.ReactNode; refl?: React.ReactNode }> = ({ f, mood = "night", dx = 0, moon = true, children, refl }) => {
  const [s0, s1, w0, w1, tr] = SKY[mood];
  return (
    <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`} style={{ position: "absolute", overflow: "visible" }}>
      <Defs />
      <defs>
        <linearGradient id={"sky" + mood} x1="0" x2="0" y1="0" y2="1"><stop offset="0" stopColor={s0} /><stop offset="1" stopColor={s1} /></linearGradient>
        <linearGradient id={"wat" + mood} x1="0" x2="0" y1="0" y2="1"><stop offset="0" stopColor={w0} /><stop offset="1" stopColor={w1} /></linearGradient>
      </defs>
      <rect x={-600} y={-700} width={3200} height={HZ + 702} fill={`url(#sky${mood})`} />
      {moon && <g transform={`translate(${1320 + dx * 0.1},190)`}><circle r={330} fill="url(#moonGlow)" /><circle r={64} fill="#f1f3e6" /><circle cx={-18} cy={-12} r={12} fill="#d3d8cd" /><circle cx={20} cy={18} r={8} fill="#d3d8cd" /></g>}
      {[0, 1, 2, 3].map((i) => <ellipse key={i} cx={((i * 640 + f * (0.5 + i * 0.15)) % 2700) - 350} cy={120 + i * 74} rx={330} ry={34} fill={mood === "dawn" ? "#f3b48c" : "#0a1326"} opacity={0.42} style={{ filter: "blur(14px)" }} />)}
      <Trees f={f} c={tr} far={mood === "dawn" ? "#59465a" : mood === "storm" ? "#121a24" : "#14283f"} dx={dx} />
      <rect x={-600} y={HZ} width={3200} height={1300} fill={`url(#wat${mood})`} />
      {moon && Array.from({ length: 16 }, (_, i) => <rect key={i} x={1320 - 60 - i * 3 + Math.sin(f / 13 + i * 1.7) * 18} y={HZ + 14 + i * 26} width={120 + i * 6} height={4 + i * 0.3} rx={3} fill="#dfe9ff" opacity={0.3 - i * 0.014} />)}
      {refl}
      {Array.from({ length: 46 }, (_, i) => { const y = HZ + 10 + Math.pow(random("wy" + i), 1.4) * 470, sp = 0.4 + (y - HZ) / 260; return <rect key={i} x={((random("wx" + i) * 2500 + f * sp + dx * (y - HZ) / 300) % 2500 + 2500) % 2500 - 300} y={y + Math.sin(f / 20 + i) * 2} width={60 + (y - HZ) * 0.35} height={2.4 + (y - HZ) / 170} rx={2} fill={mood === "dawn" ? "#ffd0a0" : "#8fb4dd"} opacity={0.17} />; })}
      {children}
    </svg>
  );
};

/** Mirror of the boat in the water. `noKarim` keeps the clue on screen from the first river shot. */
const Reflection: React.FC<BoatP & { x: number; y: number; s?: number; o?: number }> = ({ x, y, s = 1, o = 0.5, ...b }) => {
  const f = b.f;
  return <g transform={`translate(${x},${y + 8}) scale(${s},${-s * 0.86}) skewX(${Math.sin(f / 21) * 2.2})`} opacity={o} style={{ filter: "blur(1.6px) brightness(.72) saturate(.8)" }}><Boat {...b} /></g>;
};
const Ripples: React.FC<{ f: number; x: number; y: number; s?: number }> = ({ f, x, y, s = 1 }) => (
  <g transform={`translate(${x},${y}) scale(${s})`} fill="none" stroke="#b9d3f0">{[0, 1, 2].map((i) => { const t = ((f / 60 + i / 3) % 1); return <ellipse key={i} rx={400 + t * 170} ry={22 + t * 30} cy={14} strokeWidth={3} opacity={0.32 * (1 - t)} />; })}</g>
);

const Rain: React.FC<{ f: number; n?: number; o?: number; slant?: number }> = ({ f, n = 130, o = 0.4, slant = 90 }) => (
  <svg width={W} height={H} style={{ position: "absolute", opacity: o }}>{Array.from({ length: n }, (_, i) => { const z = 0.5 + random("rz" + i), t = (random("rt" + i) + (f * z) / 24) % 1, x = random("rx" + i) * (W + 300), y = t * (H + 200) - 120, l = 46 * z; return <line key={i} x1={x - t * slant} y1={y} x2={x - t * slant - (slant * l) / H} y2={y + l} stroke="#cfe2fa" strokeWidth={1.6 * z} opacity={0.35 + 0.4 * random("ro" + i)} />; })}</svg>
);
const Fog: React.FC<{ f: number; y?: number; o?: number }> = ({ f, y = 520, o = 0.6 }) => (
  <>{[0, 1, 2].map((i) => <div key={i} style={{ position: "absolute", left: -500 + Math.sin(f / 90 + i * 2) * 160 + i * 120, top: y + i * 70, width: 2700, height: 190, opacity: o * (0.55 - i * 0.1), background: "radial-gradient(closest-side, rgba(176,200,224,.75), rgba(176,200,224,0))", filter: "blur(12px)" }} />)}</>
);
const Bolt: React.FC<{ f: number; at: number }> = ({ f, at }) => { const d = f - at; const o = d < 0 || d > 16 ? 0 : [0.9, 0.5, 0.15, 0.8, 0.6, 0.4, 0.3, 0.22, 0.16, 0.12, 0.1, 0.08, 0.06, 0.04, 0.03, 0.02, 0][d]; return <AbsoluteFill style={{ background: "#dbe8ff", opacity: o, mixBlendMode: "screen" }} />; };
const Vig: React.FC<{ k?: number }> = ({ k = 0.55 }) => <AbsoluteFill style={{ background: `radial-gradient(ellipse at 50% 46%, rgba(0,0,0,0) 45%, rgba(2,4,10,${k}) 100%)` }} />;
const Tone: React.FC<{ c: string; warm?: [number, number, number, number] }> = ({ c, warm }) => (<><AbsoluteFill style={{ background: c, mixBlendMode: "multiply" }} />{warm && <AbsoluteFill style={{ background: `radial-gradient(circle ${warm[2]}px at ${warm[0]}px ${warm[1]}px, rgba(255,160,60,${warm[3]}), rgba(255,140,40,0))`, mixBlendMode: "screen" }} />}</>);
/** Camera: z = zoom, (x,y) = world point held at the screen centre. */
const Cam: React.FC<{ x: number; y: number; z: number; r?: number; children: React.ReactNode }> = ({ x, y, z, r = 0, children }) => (
  <AbsoluteFill style={{ transformOrigin: "0 0", transform: `translate(${W / 2}px,${H / 2}px) rotate(${r}deg) scale(${z}) translate(${-x}px,${-y}px)` }}>{children}</AbsoluteFill>
);

const Ghat: React.FC<{ f: number }> = ({ f }) => (
  <g stroke={INK} strokeWidth={4} strokeLinejoin="round">
    <path d="M-700,560 Q-100,560 330,640 Q520,700 600,800 Q420,900 -700,1000Z" fill="#1d2b2a" />
    {[0, 1, 2, 3].map((i) => <path key={i} d={`M${250 + i * 74},${664 + i * 38} l210,0 l26,34 l-262,0Z`} fill={["#59616b", "#4e5660", "#444c56", "#39414b"][i]} />)}
    {Array.from({ length: 26 }, (_, i) => { const x = -200 + random("g" + i) * 560, y = 640 + random("h" + i) * 60, w = Math.sin(f / 18 + i) * 6; return <path key={i} d={`M${x},${y} q${-6 + w},-26 ${-14 + w},-44 M${x},${y} q${2 + w},-30 ${4 + w},-56 M${x},${y} q${8 + w},-22 ${18 + w},-40`} stroke="#2f4a3d" strokeWidth={5} fill="none" />; })}
    {/* banyan */}
    <path d="M60,650 Q100,420 40,250 Q-20,120 -160,60 L330,40 Q230,180 210,320 Q196,480 262,656 Q160,630 60,650Z" fill="#17201f" />
    {[70, 120, 180, 240, 300, 350].map((x, i) => <path key={x} d={`M${x},120 Q${x + 12 + Math.sin(f / 24 + i) * 6},260 ${x + 4 + Math.sin(f / 24 + i) * 12},${330 + (i % 3) * 70}`} stroke="#1c2927" strokeWidth={6} fill="none" />)}
    {Array.from({ length: 13 }, (_, i) => <ellipse key={i} cx={-160 + i * 52} cy={60 + Math.sin(i * 1.7) * 46} rx={96} ry={66} fill={i % 2 ? "#13231f" : "#182c26"} stroke="none" />)}
  </g>
);

/* ---------- scenes ---------- */
const S: React.FC<{ s: Scene }> = ({ s }) => {
  const f = useCurrentFrame(), n = s.len, p = f / n, a = s.amp?.[f - 8] ?? 0, bob = Math.sin(f / 22) * 5;
  const tilt = Math.sin(f / 27) * 1.1;
  switch (s.id) {
    case "01": return (<>
      <Cam x={lerp(f, 0, n, 960, 1010)} y={lerp(f, 0, n, 540, 560)} z={lerp(f, 0, n, 1, 1.22)}>
        <World f={f} refl={<Reflection f={f} x={1020} y={770 + bob} s={0.9} meye={false} karim={false} rowing={0} o={0.42} />}>
          <Ripples f={f} x={1020} y={770} s={0.9} /><Ghat f={f} />
          <path d={`M650,${700 + bob} Q560,760 470,690`} fill="none" stroke="#b9a070" strokeWidth={5} /><rect x={458} y={640} width={18} height={70} rx={4} fill="#4b3522" stroke={INK} strokeWidth={3} />
          <g transform={`translate(1020,${770 + bob}) rotate(${tilt}) scale(.9)`}><Boat f={f} meye={false} rowing={0.15} k={{ look: p > 0.72 ? -1 : 1, fear: p > 0.78 ? 0.55 : 0, oar: true }} /></g>
        </World>
      </Cam><Fog f={f} y={560} o={0.55} /><Rain f={f} /><Tone c="#a9b9da" /><Bolt f={f} at={Math.floor(n * 0.7)} /></>);
    case "02": return (<>
      <Cam x={lerp(f, 0, n, 640, 480)} y={lerp(f, 0, n, 560, 540)} z={lerp(f, 0, n, 1.25, 1.9)}>
        <World f={f} moon={false}><Ghat f={f} /><g transform="translate(440,690) scale(.62)" style={{ filter: `brightness(${lerp(f, 0, n, 0.12, 0.6)})` }}><circle cx={0} cy={-160} r={260} fill="url(#moonGlow)" opacity={0.7} /><Meye f={f} lift={0} /></g></World>
      </Cam><Fog f={f} y={470} o={0.95} /><Fog f={f + 200} y={650} o={0.8} /><Rain f={f} /><Tone c="#8fa6d0" /></>);
    case "title": return <Title f={f} />;
    case "03": return (<>
      <Cam x={lerp(f, 0, n, 470, 440)} y={lerp(f, 0, n * 0.9, 640, 520)} z={lerp(f, 0, n, 1.9, 2.5)}>
        <World f={f} moon={false}><Ghat f={f} /><g transform="translate(440,690) scale(.72)"><circle cx={0} cy={-170} r={300} fill="url(#moonGlow)" opacity={0.75} /><Meye f={f} lift={lerp(f, n * 0.6, n * 0.75, 0.25, 1)} /></g></World>
      </Cam><Fog f={f} y={700} o={0.7} />
      {/* the rain bends around her: her sari stays dry */}
      <div style={{ position: "absolute", inset: 0, WebkitMaskImage: "radial-gradient(ellipse 330px 600px at 50% 58%, transparent 78%, #000 100%)", maskImage: "radial-gradient(ellipse 330px 600px at 50% 58%, transparent 78%, #000 100%)" }}><Rain f={f} n={190} o={0.6} slant={40} /></div>
      <Tone c="#a3b4d8" /></>);
    case "04": case "08": { const fear = s.id === "08" ? 1 : 0.6; const z = s.id === "08" ? lerp(f, 0, n, 1, 1.22) : lerp(f, 0, n, 1, 1.07); return (<>
      <Cam x={1050} y={520} z={1.35} ><World f={f} dx={-f * 0.6} /></Cam><AbsoluteFill style={{ backdropFilter: "blur(9px)", background: "rgba(5,10,24,.35)" }} />
      <Cam x={960} y={540} z={z} r={s.id === "08" ? Math.sin(f / 9) * 0.5 : 0}><svg width={W} height={H} style={{ position: "absolute", overflow: "visible" }}><Defs /><g transform="translate(1010,1830) scale(4.6)"><Karim f={f} mouth={a} fear={fear} oar row={0} /></g></svg></Cam>
      <Rain f={f} o={s.id === "04" ? 0.4 : 0.15} /><Tone c={s.id === "08" ? "#8ea6d6" : "#b3bfe0"} warm={[430, 640, 760, 0.3 + 0.03 * Math.sin(f / 3)]} /></>); }
    case "05": return (<>
      <Cam x={900} y={520} z={1.5}><World f={f} moon={false} /></Cam><AbsoluteFill style={{ backdropFilter: "blur(9px)", background: "rgba(3,7,18,.5)" }} />
      <Cam x={960} y={540} z={lerp(f, 0, n, 1, 1.2)}><svg width={W} height={H} style={{ position: "absolute", overflow: "visible" }}><Defs /><circle cx={940} cy={480} r={620} fill="url(#moonGlow)" opacity={0.45} /><g transform="translate(930,1880) scale(4.8)"><Meye f={f} mouth={a} lift={lerp(f, 4, 26, 0, 1.15)} /></g></svg></Cam>
      <Fog f={f} y={820} o={0.8} /><Rain f={f} o={0.25} /><Tone c="#93a9d6" /></>);
    case "06": { const x = lerp(f, 0, n, 1240, 900), y = 740 + bob; return (<>
      <Cam x={lerp(f, 0, n, 1000, 1080)} y={lerp(f, 0, n, 560, 620)} z={lerp(f, 0, n, 1, 1.35)}>
        <World f={f} dx={f * 0.9} refl={<Reflection f={f} x={x} y={y} o={0.5} karim={false} />}><Ripples f={f} x={x} y={y} /><g transform={`translate(${x},${y}) rotate(${tilt})`}><Boat f={f} k={{ fear: p > 0.7 ? 1 : 0.25, look: -1 }} /></g></World>
      </Cam><Fog f={f} y={540} o={0.6} /><Tone c="#a9badc" /></>); }
    case "07": { const y = 560 + bob * 0.6; const t1 = n * 0.27, t2 = n * 0.52, t3 = n * 0.72;
      const cx = f < t2 ? lerp(f, t1 - 8, t1 + 16, 960, 740) : lerp(f, t2 - 4, t3, 740, 1215), z = f < t2 ? lerp(f, 0, t1 + 16, 1.1, 1.75) : lerp(f, t2, n, 1.75, 2.1);
      return (<>
      <Cam x={cx} y={lerp(f, 0, t1, 640, 745)} z={z} r={Math.sin(f / 40) * 0.8}>
        <svg width={W} height={H} style={{ position: "absolute", overflow: "visible" }}><Defs />
          <defs><linearGradient id="deep" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stopColor="#1d3f5f" /><stop offset="1" stopColor="#050c18" /></linearGradient></defs>
          <rect x={-900} y={-600} width={3800} height={2600} fill="url(#deep)" />
          <circle cx={960} cy={1010} r={420} fill="url(#moonGlow)" opacity={0.7} /><Reflection f={f} x={960} y={y} o={0.9} karim={false} m={{ lift: 1 }} />
          {Array.from({ length: 40 }, (_, i) => <rect key={i} x={((random("qx" + i) * 2600 + f * 1.1) % 2600) - 340} y={y + 40 + random("qy" + i) * 560} width={90 + random("qw" + i) * 150} height={3.4} rx={2} fill="#bcd6f2" opacity={0.2} />)}
          <g transform={`translate(960,${y})`}><HullFront /></g>
          <ellipse cx={1200} cy={y + 190} rx={96 + Math.sin(f / 6) * 4} ry={160} fill="none" stroke="#ff4a4a" strokeWidth={5} strokeDasharray="16 13" strokeDashoffset={-f} opacity={lerp(f, t3 + 4, t3 + 16, 0, 0.95)} />
        </svg>
      </Cam><Tone c="#b4c4e6" /><AbsoluteFill style={{ background: "#7a0010", mixBlendMode: "screen", opacity: lerp(f, t3, t3 + 5, 0, 0.45) * lerp(f, t3 + 5, t3 + 30, 1, 0.25) }} /></>); }
    case "09": { const sink = lerp(f, n * 0.25, n, 0, 1); return (<>
      <Cam x={960 + Math.sin(f / 3) * 5} y={600 + Math.cos(f / 4) * 6} z={lerp(f, 0, n, 1.08, 1.3)} r={Math.sin(f / 15) * 2.4}>
        <World f={f * 2.4} mood="storm" moon={false}>
          <g transform={`translate(960,${740 + sink * 230 + Math.sin(f / 8) * 14}) rotate(${-8 - sink * 34})`}><Boat f={f} k={{ fear: 1, mouth: 0.8 }} m={{ soft: 1, lift: 1.2 }} rowing={2} /></g>
          {[0, 1, 2].map((r) => <path key={r} d={`M-600,1500 L-600,${800 + r * 90} ` + Array.from({ length: 17 }, (_, i) => `Q${-600 + i * 200 + 100 + Math.sin(f / 9 + r) * 40},${730 + r * 90 + Math.sin(f / 7 + i * 1.3 + r) * 46} ${-600 + (i + 1) * 200},${800 + r * 90 + Math.cos(f / 8 + i) * 16}`).join(" ") + " L2900,1500Z"} fill={["#22384a", "#182a39", "#0e1b27"][r]} stroke="#8fb0c8" strokeWidth={4} strokeOpacity={0.35} opacity={0.96} />)}
        </World>
      </Cam><Rain f={f * 1.4} n={240} o={0.75} slant={420} /><Tone c="#a7b0b8" /><Bolt f={f} at={10} /><Bolt f={f} at={Math.floor(n * 0.55)} />
      <AbsoluteFill style={{ boxShadow: "inset 0 0 260px 120px rgba(210,225,240,.22)" }} /></>); }
    case "10": return (<>
      <Cam x={960} y={lerp(f, 0, n, 600, 560)} z={lerp(f, 0, n, 1.25, 1)}>
        <World f={f} dx={-f * 0.5} refl={<Reflection f={f} x={960} y={745 + bob} karim={false} meye={false} o={0.45} />}>
          {[2, 1].map((i) => <g key={i} transform={`translate(${960 + i * lerp(f, 0, n, 0, 300)},${745 - i * 34}) scale(${1 - i * 0.16})`} opacity={0.26 / i}><Boat f={f - i * 12} meye={false} ghost={0.8} /></g>)}
          <Ripples f={f} x={960} y={745} /><g transform={`translate(960,${745 + bob}) rotate(${tilt})`}><Boat f={f} meye={false} ghost={lerp(f, n * 0.45, n * 0.85, 1, 0.34)} k={{ fear: 0.2 }} /></g>
        </World>
      </Cam><Fog f={f} y={520} o={0.95} /><Tone c="#a5b6dc" /></>);
    case "11": return (<>
      <Cam x={960} y={500} z={1.3}><World f={f} mood="dawn" moon={false} dx={f * 0.4} /></Cam><AbsoluteFill style={{ backdropFilter: "blur(6px)", background: `rgba(255,170,110,${lerp(f, 0, n, 0.04, 0.2)})` }} />
      <Cam x={960} y={540} z={lerp(f, 0, n, 1, 1.12)}><svg width={W} height={H} style={{ position: "absolute", overflow: "visible" }}><Defs />
        <g transform="translate(640,1230) scale(3)"><Meye f={f} mouth={a} soft={1} reach={lerp(f, n * 0.3, n * 0.62, 0, 1)} /></g>
        <g transform="translate(1330,1240) scale(3)" opacity={lerp(f, n * 0.75, n, 1, 0.55)}><Karim f={f} fear={lerp(f, 0, n * 0.5, 0.5, 0)} look={-1} lamp={false} /></g></svg></Cam>
      <Tone c="#ffe3cf" warm={[960, 560, 900, lerp(f, 0, n, 0.12, 0.34)]} />
      {Array.from({ length: 26 }, (_, i) => <div key={i} style={{ position: "absolute", left: random("dx" + i) * W, top: H - ((random("dy" + i) * H + f * (0.8 + random("ds" + i))) % H), width: 7, height: 7, borderRadius: 9, background: "#ffe2a8", opacity: 0.55 * lerp(f, 10, 50, 0, 1), boxShadow: "0 0 14px 4px rgba(255,200,110,.6)" }} />)}
      <AbsoluteFill style={{ background: "#fff3e0", opacity: lerp(f, n - 26, n, 0, 0.9) }} /></>);
    case "12": return (<>
      <Cam x={lerp(f, 0, n, 700, 620)} y={lerp(f, 0, n, 600, 620)} z={lerp(f, 0, n, 1.1, 1.45)}>
        <World f={f} refl={<g transform="translate(840,672) scale(.62,-.56)" opacity={lerp(f, n * 0.5, n * 0.75, 0, 0.85)} style={{ filter: "blur(1.4px) brightness(.85)" }}><Meye f={f} /></g>}><Ghat f={f} /><g transform="translate(470,600)"><Lamp f={f} /></g></World>
      </Cam><Fog f={f} y={540} o={0.9} /><Fog f={f + 90} y={760} o={0.5} /><Rain f={f} o={0.25} /><Tone c="#97abd4" /></>);
    default: return <End f={f} />;
  }
};

const glow = "0 0 34px rgba(200,20,20,.75), 0 6px 0 #2a0507, 0 10px 24px rgba(0,0,0,.8)";
const Title: React.FC<{ f: number }> = ({ f }) => (<>
  <Cam x={960} y={560} z={1 + f / 900}><World f={f} dx={f} /></Cam><Fog f={f} y={430} o={1} /><Tone c="#5a6f9c" />
  <AbsoluteFill style={{ alignItems: "center", justifyContent: "center", opacity: lerp(f, 2, 14, 0, 1) * lerp(f, 72, 83, 1, 0) }}>
    <div style={{ fontFamily: "AtmaB", fontSize: 250, lineHeight: 1.25, color: "#ff3b30", textShadow: glow, transform: `scale(${lerp(f, 0, 84, 1.12, 1)})` }}>শেষ খেয়া</div>
    <div style={{ fontFamily: "Hind Siliguri", fontWeight: 600, fontSize: 46, color: "#e9eefc", marginTop: 4 }}>ভূতের বাংলা · গল্প ১</div>
  </AbsoluteFill></>);
const End: React.FC<{ f: number }> = ({ f }) => (<>
  <Cam x={960} y={540} z={1.05}><World f={f} dx={f * 0.5} /></Cam><Fog f={f} y={500} o={0.9} /><Tone c="#55699a" />
  <AbsoluteFill style={{ alignItems: "center", justifyContent: "center", opacity: lerp(f, 4, 20, 0, 1) }}>
    <div style={{ fontFamily: "AtmaB", fontSize: 200, lineHeight: 1.25, color: "#ff3b30", textShadow: glow }}>ভূতের বাংলা</div>
    <div style={{ fontFamily: "Hind Siliguri", fontWeight: 700, fontSize: 54, color: "#fff", marginTop: 10 }}>তোমার এলাকার ভূতের গল্পটা কমেন্টে লেখো</div>
  </AbsoluteFill>
  <div style={{ position: "absolute", bottom: 44, width: "100%", textAlign: "center", fontFamily: "Poppins", fontSize: 22, color: "#b9c6e2", opacity: 0.8 }}>Music: Kevin MacLeod (incompetech.com), CC BY 3.0</div></>);

/** One sentence at a time, timed by its share of the letters. */
const Caption: React.FC<{ s: Scene }> = ({ s }) => {
  const f = useCurrentFrame() - 8; if (!s.text || !s.vo) return null;
  const parts = (s.text.match(/[^।!?]+[।!?]*/g) || [s.text]).map((x) => x.trim()).filter(Boolean);
  const tot = parts.reduce((a, x) => a + x.length, 0); let c = 0, cur = "";
  for (const x of parts) { if (f >= (c / tot) * s.vo - 2) cur = x; c += x.length; }
  if (f < -2 || f > s.vo + 12) return null;
  return <div style={{ position: "absolute", bottom: 58, left: 140, right: 140, textAlign: "center" }}><span style={{ fontFamily: "Hind Siliguri", fontWeight: 700, fontSize: 58, lineHeight: 1.35, color: s.who === "W" ? "#ffd9dc" : s.who === "M" ? "#ffe08a" : "#fff", WebkitTextStroke: "10px rgba(4,7,16,.92)", paintOrder: "stroke fill" }}>{cur}</span></div>;
};

const Fade: React.FC<{ len: number; children: React.ReactNode }> = ({ len, children }) => { const f = useCurrentFrame(); return <AbsoluteFill style={{ background: "#03060d" }}><AbsoluteFill style={{ filter: "brightness(1.22) contrast(1.04)", opacity: interpolate(f, [0, 7, len - 5, len], [0, 1, 1, 0.12], { extrapolateRight: "clamp" }) }}>{children}</AbsoluteFill></AbsoluteFill>; };

export const Kheya: React.FC<{ spec: Spec }> = ({ spec }) => {
  const at = (id: string) => spec.scenes.find((s) => s.id === id) ?? { id, start: 0, len: 1 };
  const T = spec.total, talk = (f: number) => spec.scenes.some((s) => s.vo && f > s.start + 2 && f < s.start + 12 + s.vo);
  const s7 = at("07"), s9 = at("09"), s11 = at("11");
  const Hit: React.FC<{ from: number; src: string; v: number; len?: number }> = ({ from, src, v, len = 210 }) => <Sequence from={Math.max(0, Math.round(from))} durationInFrames={len}><Audio src={A(src)} volume={(f) => v * interpolate(f, [len - 20, len], [1, 0], { extrapolateLeft: "clamp" })} /></Sequence>;
  return (
    <AbsoluteFill style={{ background: "#000" }}>
      {spec.scenes.map((s) => <Sequence key={s.id} from={s.start} durationInFrames={s.len}><Fade len={s.len}><S s={s} /><Vig />{s.text && <Caption s={s} />}</Fade>{s.vo && <Sequence from={8}><Audio src={A(`${s.id}.mp3`)} /></Sequence>}</Sequence>)}
      {T > 300 && <>
        <Audio loop src={A("rain.mp3")} volume={(f) => interpolate(f, [0, 20, at("06").start, at("06").start + 60, s9.start, s9.start + 8, s9.start + s9.len, s9.start + s9.len + 20], [0, 0.3, 0.3, 0.07, 0.07, 0.55, 0.55, 0.05], { extrapolateRight: "clamp" })} />
        <Sequence durationInFrames={s11.start + 10}><Audio src={A("fog.mp3")} volume={(f) => interpolate(f, [0, 40, s11.start - 30, s11.start + 10], [0, 1, 1, 0], { extrapolateRight: "clamp" }) * (talk(f) ? 0.26 : 0.42)} /></Sequence>
        <Sequence from={s11.start - 10}><Audio src={A("sad.mp3")} volume={(f) => interpolate(f, [0, 30, T - s11.start - 50, T - s11.start], [0, 0.42, 0.42, 0], { extrapolateRight: "clamp" })} /></Sequence>
        <Sequence from={at("06").start} durationInFrames={at("06").len + s7.len}><Audio src={A("water.mp3")} volume={0.35} /></Sequence>
        <Hit from={at("01").len * 0.7} src="thunder.mp3" v={0.6} /><Hit from={at("title").start} src="boom.mp3" v={0.7} len={84} />
        <Hit from={s7.start + s7.len * 0.72 - 110} src="riser.mp3" v={0.35} len={112} /><Hit from={s7.start + s7.len * 0.72} src="boom.mp3" v={0.85} len={88} />
        {[0, 1, 2, 3].map((i) => <Hit key={i} from={at("08").start - 20 + i * 34} src="heart.mp3" v={0.8} len={40} />)}
        <Hit from={s9.start + 8} src="thunder.mp3" v={0.7} len={s9.len} />
      </>}
    </AbsoluteFill>
  );
};
