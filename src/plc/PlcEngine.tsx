// AI University — PLC Virtual Factory Lab lesson video engine (test/minimal version).
// Spec arrives as --props; voice files live in public/plc/<id>/vo/NN.mp3 (temporary release tar).
// Scenes: intro · panel3d · ladder · outro. Brand: aiu| + orange caret, ink #14151B, white canvas.
import React from "react";
import {
  AbsoluteFill, Audio, Img, Sequence, interpolate, spring, staticFile,
  useCurrentFrame, useVideoConfig, Easing, delayRender, continueRender,
} from "remotion";
import { ThreeCanvas } from "@remotion/three";

const C = {
  bg: "#FFFFFF", ink: "#14151B", txt: "#23242E", mute: "#5B5E6B",
  line: "#E4E4EA", orange: "#F97316", soft: "#FFF3E8", green: "#12936A",
  gsoft: "#E7F8F0", panel: "#1B1D26", wire: "#F59E0B",
};
const BN = "Anek";
if (typeof document !== "undefined") {
  const h = delayRender("font Anek");
  const f = new FontFace("Anek", `url(${staticFile("fonts/AnekBangla.ttf")})`, { weight: "100 900" });
  f.load().then(() => { document.fonts.add(f); continueRender(h); }).catch(() => continueRender(h));
}
const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const ease = Easing.bezier(0.16, 1, 0.3, 1);

export type Scene = { type: string; vo: string; frames: number; hold?: number; [k: string]: any };
export type Spec = { id: string; course: string; module: string; lessonNo: string; title: string; next: string; scenes: Scene[] };
const LEAD = 12, TAIL = 16;
const sceneLen = (s: Scene) => LEAD + s.frames + (s.hold || 0) + TAIL;
export const plcLen = (spec: Spec) => Math.max(60, spec.scenes.reduce((n, s) => n + sceneLen(s), 0) + 30);
type P = { s: Scene; spec: Spec; vo: number };

const Rise: React.FC<{ d: number; children: React.ReactNode; style?: React.CSSProperties }> = ({ d, children, style }) => {
  const f = useCurrentFrame(); const { fps } = useVideoConfig();
  const s = spring({ frame: f - d, fps, config: { damping: 200 }, durationInFrames: 26 });
  return <div style={{ opacity: s, transform: `translateY(${(1 - s) * 36}px)`, ...style }}>{children}</div>;
};
const Head: React.FC<{ children: React.ReactNode; top?: number }> = ({ children, top = 150 }) => (
  <div style={{ position: "absolute", left: 130, right: 130, top }}>
    <Rise d={4}><div style={{ fontFamily: BN, fontSize: 62, fontWeight: 800, color: C.ink, lineHeight: 1.3 }}>{children}</div></Rise>
  </div>
);

/* ---------- 3D motor + control panel (Three.js, software GL on the runner) ---------- */
const Motor3D: React.FC<{ frame: number }> = ({ frame }) => {
  const rot = frame * 0.045;
  const fan = frame * 0.35;
  const lampOn = Math.sin(frame / 14) > -0.2;
  return (
    <ThreeCanvas width={1080} height={720} camera={{ position: [4.6, 2.6, 6.4], fov: 42 }}>
      <ambientLight intensity={0.85} />
      <directionalLight position={[5, 8, 6]} intensity={1.6} />
      <directionalLight position={[-6, 3, -4]} intensity={0.5} color="#ffd9b0" />
      <group rotation={[0, rot, 0]} position={[-0.9, -0.2, 0]}>
        {/* motor body */}
        <mesh rotation={[0, 0, Math.PI / 2]}>
          <cylinderGeometry args={[1.05, 1.05, 2.5, 40]} />
          <meshStandardMaterial color="#2B4C7E" metalness={0.55} roughness={0.35} />
        </mesh>
        {/* cooling fins */}
        {[-0.9, -0.55, -0.2, 0.15, 0.5, 0.85].map((x, i) => (
          <mesh key={i} position={[x, 0, 0]} rotation={[0, 0, Math.PI / 2]}>
            <cylinderGeometry args={[1.18, 1.18, 0.09, 40]} />
            <meshStandardMaterial color="#1E3A5F" metalness={0.5} roughness={0.4} />
          </mesh>
        ))}
        {/* shaft + spinning fan */}
        <mesh position={[1.55, 0, 0]} rotation={[0, 0, Math.PI / 2]}>
          <cylinderGeometry args={[0.16, 0.16, 0.8, 24]} />
          <meshStandardMaterial color="#C7CCD6" metalness={0.85} roughness={0.25} />
        </mesh>
        <group position={[1.98, 0, 0]} rotation={[fan, 0, 0]}>
          {[0, 1, 2, 3].map((i) => (
            <mesh key={i} rotation={[(i * Math.PI) / 2, 0, 0]} position={[0, 0.42, 0]}>
              <boxGeometry args={[0.07, 0.85, 0.3]} />
              <meshStandardMaterial color="#F97316" metalness={0.3} roughness={0.45} />
            </mesh>
          ))}
        </group>
        {/* feet */}
        {[-0.8, 0.8].map((x, i) => (
          <mesh key={i} position={[x, -1.25, 0]}>
            <boxGeometry args={[0.45, 0.5, 1.5]} />
            <meshStandardMaterial color="#14151B" metalness={0.4} roughness={0.6} />
          </mesh>
        ))}
      </group>
      {/* control panel */}
      <group position={[2.35, 0.15, -0.4]} rotation={[0, -0.35, 0]}>
        <mesh>
          <boxGeometry args={[1.5, 2.3, 0.42]} />
          <meshStandardMaterial color="#23242E" metalness={0.35} roughness={0.5} />
        </mesh>
        <mesh position={[0, 0.72, 0.23]}>
          <boxGeometry args={[1.1, 0.62, 0.04]} />
          <meshStandardMaterial color="#0E2A1F" emissive="#12936A" emissiveIntensity={lampOn ? 0.55 : 0.15} />
        </mesh>
        {[-0.38, 0, 0.38].map((x, i) => (
          <mesh key={i} position={[x, -0.05, 0.26]} rotation={[Math.PI / 2, 0, 0]}>
            <cylinderGeometry args={[0.13, 0.13, 0.1, 24]} />
            <meshStandardMaterial
              color={i === 0 ? "#12936A" : i === 1 ? "#D63C3C" : "#F59E0B"}
              emissive={i === 0 ? "#12936A" : i === 1 ? "#D63C3C" : "#F59E0B"}
              emissiveIntensity={i === 0 && lampOn ? 0.9 : 0.25}
            />
          </mesh>
        ))}
        <mesh position={[0, -0.72, 0.23]}>
          <boxGeometry args={[1.1, 0.34, 0.04]} />
          <meshStandardMaterial color="#F97316" emissive="#F97316" emissiveIntensity={0.35} />
        </mesh>
      </group>
    </ThreeCanvas>
  );
};

/* ---------- scenes ---------- */
const SIntro: React.FC<P> = ({ spec }) => {
  const f = useCurrentFrame(); const { fps } = useVideoConfig();
  const pop = spring({ frame: f - 6, fps, config: { damping: 11, mass: 0.7 } });
  return (
    <AbsoluteFill style={{ alignItems: "center", justifyContent: "center" }}>
      <div style={{ transform: `scale(${0.7 + pop * 0.3})`, opacity: pop, fontFamily: BN, fontSize: 190, fontWeight: 800, color: C.ink, lineHeight: 1 }}>
        aiu<span style={{ color: C.orange }}>|</span>
      </div>
      <Rise d={22} style={{ marginTop: 34 }}>
        <div style={{ fontFamily: BN, fontSize: 46, fontWeight: 700, color: C.txt }}>শিখবে তুমি, দেখবে দেশ</div>
      </Rise>
      <Rise d={38} style={{ marginTop: 54 }}>
        <div style={{ padding: "14px 34px", borderRadius: 999, background: C.soft, color: C.orange, fontFamily: BN, fontSize: 34, fontWeight: 800 }}>
          {spec.course}
        </div>
      </Rise>
    </AbsoluteFill>
  );
};

const SPanel3D: React.FC<P> = () => {
  const f = useCurrentFrame();
  return (
    <AbsoluteFill>
      <Head>মোটর আর কন্ট্রোল প্যানেল, <span style={{ color: C.orange }}>3D-তে ঘুরিয়ে দেখো</span></Head>
      <div style={{ position: "absolute", left: 420, top: 270, width: 1080, height: 720 }}>
        <Motor3D frame={f} />
      </div>
      <Rise d={50} style={{ position: "absolute", left: 130, top: 420, width: 300 }}>
        <div style={{ padding: "24px 28px", borderRadius: 22, background: C.gsoft, fontFamily: BN, fontSize: 32, fontWeight: 700, color: C.ink, lineHeight: 1.4 }}>
          সবুজ বাতি জ্বলছে মানে মোটর চলছে
        </div>
      </Rise>
    </AbsoluteFill>
  );
};

const SLadder: React.FC<P> = ({ s }) => {
  const f = useCurrentFrame();
  const rows: { label: string; on: boolean }[] = s.rows || [
    { label: "স্টার্ট বোতাম", on: true },
    { label: "কন্টাক্টর কয়েল", on: true },
    { label: "মোটর", on: true },
  ];
  const flow = interpolate(f, [30, 150], [0, 1], clamp);
  return (
    <AbsoluteFill>
      <Head>একই কাজ, এবার <span style={{ color: C.orange }}>PLC ল্যাডারে</span></Head>
      <div style={{ position: "absolute", left: 200, right: 200, top: 320, padding: "44px 54px", borderRadius: 28, background: C.panel }}>
        {rows.map((r, i) => {
          const on = flow > i / rows.length;
          return (
            <Rise key={i} d={18 + i * 26}>
              <div style={{ display: "flex", alignItems: "center", gap: 26, marginTop: i ? 40 : 0 }}>
                <div style={{ width: 34, height: 34, borderRadius: 17, background: on ? C.green : "#3A3D4D", flex: "none" }} />
                <div style={{ height: 8, flex: 1, borderRadius: 4, background: on ? C.wire : "#3A3D4D" }} />
                <div style={{ fontFamily: BN, fontSize: 40, fontWeight: 800, color: "#FFFFFF", minWidth: 420 }}>{r.label}</div>
                <div style={{ fontFamily: BN, fontSize: 32, fontWeight: 700, color: on ? "#7CF0B4" : "#8B92AD", minWidth: 110 }}>
                  {on ? "চালু" : "বন্ধ"}
                </div>
              </div>
            </Rise>
          );
        })}
      </div>
    </AbsoluteFill>
  );
};

const SOutro: React.FC<P> = ({ spec }) => (
  <AbsoluteFill style={{ alignItems: "center", justifyContent: "center" }}>
    <Rise d={6}>
      <div style={{ fontFamily: BN, fontSize: 120, fontWeight: 800, color: C.ink, lineHeight: 1 }}>
        aiu<span style={{ color: C.orange }}>|</span>
      </div>
    </Rise>
    <Rise d={20} style={{ marginTop: 30 }}>
      <div style={{ fontFamily: BN, fontSize: 52, fontWeight: 800, color: C.txt }}>AI University of Bangladesh</div>
    </Rise>
    <Rise d={34} style={{ marginTop: 18 }}>
      <div style={{ fontFamily: BN, fontSize: 40, fontWeight: 700, color: C.orange }}>শিখবে তুমি, দেখবে দেশ</div>
    </Rise>
    {spec.next ? (
      <Rise d={52} style={{ marginTop: 48 }}>
        <div style={{ fontFamily: BN, fontSize: 34, color: C.mute }}>পরের পাঠ: {spec.next}</div>
      </Rise>
    ) : null}
  </AbsoluteFill>
);

const MAP: Record<string, React.FC<P>> = { intro: SIntro, panel3d: SPanel3D, ladder: SLadder, outro: SOutro };

/* ---------- frame chrome ---------- */
const Header: React.FC<{ spec: Spec; starts: number[] }> = ({ spec, starts }) => {
  const f = useCurrentFrame(); const k = starts.filter((x) => f >= x).length;
  return (
    <div style={{ position: "absolute", left: 0, right: 0, top: 0, height: 92, display: "flex", alignItems: "center", gap: 22, padding: "0 54px", background: "rgba(255,255,255,.94)", borderBottom: `1px solid ${C.line}` }}>
      <Img src={staticFile("brand/logo.png")} style={{ height: 50 }} />
      <div style={{ width: 1, height: 34, background: C.line }} />
      <div style={{ fontFamily: BN, fontSize: 27, fontWeight: 700, color: C.ink }}>{spec.course}</div>
      <div style={{ marginLeft: "auto", display: "flex", gap: 6, width: 360 }}>
        {starts.map((_, i) => (
          <div key={i} style={{ flex: 1, height: 8, borderRadius: 4, background: i < k - 1 ? `${C.orange}88` : i === k - 1 ? C.orange : C.line }} />
        ))}
      </div>
    </div>
  );
};
const subChunks = (spec: Spec, starts: number[]) =>
  spec.scenes.flatMap((s, i) => {
    const parts = s.vo.split(/(?<=[।?!,—])\s+/).reduce<string[]>((a, x) => {
      if (a.length && (a[a.length - 1].length < 24 || x.length < 10)) a[a.length - 1] += " " + x;
      else a.push(x);
      return a;
    }, []);
    const total = parts.reduce((n, x) => n + x.length, 0) || 1;
    let acc = 0; const b = starts[i] + LEAD;
    return parts.map((x) => {
      const from = b + (s.frames * acc) / total; acc += x.length;
      return { s: x, from, to: b + (s.frames * acc) / total };
    });
  });

export const PlcVideo: React.FC<{ spec: Spec }> = ({ spec }) => {
  const f = useCurrentFrame();
  const lens = spec.scenes.map(sceneLen);
  const starts = lens.reduce<number[]>((a, _, i) => [...a, i ? a[i - 1] + lens[i - 1] : 15], []);
  const chunks = subChunks(spec, starts);
  const cur = chunks.find((x) => f >= x.from && f < x.to + 4);
  return (
    <AbsoluteFill style={{ background: C.bg }}>
      <AbsoluteFill style={{ background: `radial-gradient(1000px 600px at 88% 0%, ${C.orange}14, transparent 70%)` }} />
      {spec.scenes.map((s, i) => {
        const S = MAP[s.type] || SIntro; const len = lens[i];
        return (
          <Sequence key={i} from={starts[i]} durationInFrames={len}>
            <Fade len={len}><S s={s} spec={spec} vo={s.frames} /></Fade>
            <Sequence from={LEAD}>
              <Audio src={staticFile(`plc/${spec.id}/vo/${String(i + 1).padStart(2, "0")}.mp3`)} />
            </Sequence>
          </Sequence>
        );
      })}
      <Header spec={spec} starts={starts} />
      {cur && (
        <div style={{ position: "absolute", left: 0, right: 0, bottom: 34, display: "flex", justifyContent: "center", opacity: interpolate(f, [cur.from, cur.from + 5, cur.to, cur.to + 4], [0, 1, 1, 0], clamp) }}>
          <div style={{ maxWidth: 1500, padding: "10px 30px 14px", borderRadius: 14, background: "rgba(20,21,27,.9)", fontFamily: BN, fontSize: 38, fontWeight: 500, color: "#fff", textAlign: "center", lineHeight: 1.35 }}>
            {cur.s.replace(/[।,]$/, "")}
          </div>
        </div>
      )}
    </AbsoluteFill>
  );
};
const Fade: React.FC<{ len: number; children: React.ReactNode }> = ({ len, children }) => {
  const f = useCurrentFrame();
  const o = Math.min(
    interpolate(f, [0, 12], [0, 1], { ...clamp, easing: ease }),
    interpolate(f, [len - 10, len], [1, 0], clamp),
  );
  return <AbsoluteFill style={{ opacity: o }}>{children}</AbsoluteFill>;
};
