// shared looks for the Inside Human reels: wet tissue, soft glow, noise, heart beat
import React, { useMemo } from "react";
import * as THREE from "three";

export const NOISE = `
float h3(vec3 p){p=fract(p*.3183099+.1);p*=17.;return fract(p.x*p.y*p.z*(p.x+p.y+p.z));}
float n3(vec3 x){vec3 i=floor(x),f=fract(x);f=f*f*(3.-2.*f);return mix(mix(mix(h3(i),h3(i+vec3(1,0,0)),f.x),mix(h3(i+vec3(0,1,0)),h3(i+vec3(1,1,0)),f.x),f.y),mix(mix(h3(i+vec3(0,0,1)),h3(i+vec3(1,0,1)),f.x),mix(h3(i+vec3(0,1,1)),h3(i+vec3(1,1,1)),f.x),f.y),f.z);}`;
/** wet tissue: clearcoat, fine mottling, thin vessels on the surface, bright rim */
export const tissue = (color: string, k = 1, soft = 0) => {
  const m = new THREE.MeshPhysicalMaterial({ color, roughness: 0.5, metalness: 0, clearcoat: 0.6, clearcoatRoughness: 0.2, envMapIntensity: 0.32, side: THREE.DoubleSide });
  const u = { uGlow: { value: 0 }, uRim: { value: new THREE.Color(color).lerp(new THREE.Color("#ff9d84"), 0.35) }, uVein: { value: 1 - soft }, uK: { value: k } };
  m.userData.u = u;
  m.onBeforeCompile = (s) => {
    Object.assign(s.uniforms, u);
    s.vertexShader = s.vertexShader.replace("#include <common>", "#include <common>\nvarying vec3 vP;").replace("#include <begin_vertex>", "#include <begin_vertex>\nvP=position;");
    s.fragmentShader = s.fragmentShader.replace("#include <common>", "#include <common>\nvarying vec3 vP;uniform float uGlow;uniform vec3 uRim;uniform float uVein;uniform float uK;" + NOISE)
      .replace("#include <color_fragment>", `#include <color_fragment>
        float a1=n3(vP*150.*uK),a2=n3(vP*520.*uK);float w=n3(vP*70.*uK+vec3(a1*1.6));float vv=1.-smoothstep(.0,.035,abs(w-.5));
        diffuseColor.rgb*=.80+.28*a1+.16*a2;diffuseColor.rgb=mix(diffuseColor.rgb,diffuseColor.rgb*vec3(.55,.22,.24),vv*.55*uVein);`)
      .replace("#include <emissivemap_fragment>", `#include <emissivemap_fragment>
        float fr=pow(1.-abs(dot(normalize(vViewPosition),normal)),2.6);totalEmissiveRadiance+=uRim*fr*(.3+uGlow*.7)+diffuse*uGlow*.3;`);
  };
  return m;
};

let glowTex: THREE.Texture | null = null;
const getGlow = () => { if (!glowTex) { const c = document.createElement("canvas"); c.width = c.height = 128; const x = c.getContext("2d")!, g = x.createRadialGradient(64, 64, 0, 64, 64, 64); g.addColorStop(0, "rgba(255,255,255,1)"); g.addColorStop(0.18, "rgba(255,255,255,.75)"); g.addColorStop(0.45, "rgba(255,255,255,.18)"); g.addColorStop(1, "rgba(255,255,255,0)"); x.fillStyle = g; x.fillRect(0, 0, 128, 128); glowTex = new THREE.CanvasTexture(c); } return glowTex; };
export const Glow: React.FC<{ p: number[] | THREE.Vector3; s: number; c: string; o?: number }> = ({ p, s, c, o = 1 }) => {
  const m = useMemo(() => new THREE.SpriteMaterial({ map: getGlow(), blending: THREE.AdditiveBlending, depthTest: false, depthWrite: false, transparent: true, fog: false }), []);
  m.color.set(c); m.opacity = Math.max(0, Math.min(1, o)); const v = p as any;
  return <sprite material={m} position={v.isVector3 ? v : new THREE.Vector3(...(p as [number, number, number]))} scale={[s, s, s]} renderOrder={10} />;
};


/** heart beat 0..1; the length of one beat in frames can be set per reel */
export const beatAt = (f: number, n = 30) => { const p = (((f % n) + n) % n) / n; return Math.exp(-Math.pow((p - 0.16) / 0.085, 2)) + 0.35 * Math.exp(-Math.pow((p - 0.42) / 0.07, 2)); };
export const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
export const sm = (x: number) => { const k = Math.min(1, Math.max(0, x)); return k * k * k * (k * (6 * k - 15) + 10); };
