"use client";

import { useMemo, useRef } from "react";
import * as THREE from "three";
import { useFrame } from "@react-three/fiber";
import { mergeVertices } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import { coalFragment, coalVertex, flameFragment, flameVertex } from "@/shaders/fire";
import { POT_REALISM, roughenRock } from "./realism";
import { emberFragment, emberVertex } from "@/shaders/steam";

/** Height at which the pot sits on the hearth stones. */
export const HEARTH_H = 0.62;

/** One clock uniform shared by every fire material (advanced once per frame in <Fire />). */
const fireTime = { value: 0 };

/**
 * A traditional three-stone wood fire (the village "poyyi") under the matka:
 * three hearth stones carry the pot; split logs feed the fire between them;
 * shader flames, glowing coals, rising sparks and a flickering light do the rest.
 */
export default function Fire() {
  useFrame(({ clock }) => {
    fireTime.value = clock.elapsedTime;
  });
  return (
    <group>
      <Stones />
      <Logs />
      <Glow />
      <Flames />
      <Sparks />
      <FireLight />
    </group>
  );
}

function rock(seed: number) {
  // high-res sphere with welded vertices → smooth normals (no visible facets)
  const base = new THREE.IcosahedronGeometry(1, 6);
  base.deleteAttribute("uv"); // uv/normal seams would stop vertices from welding
  base.deleteAttribute("normal");
  const g = mergeVertices(base);
  const p = g.attributes.position;
  const v = new THREE.Vector3();
  for (let i = 0; i < p.count; i++) {
    v.fromBufferAttribute(p, i);
    const n = Math.sin(v.x * 3.1 + seed) * Math.cos(v.y * 2.7 + seed * 2) * Math.sin(v.z * 3.7 + seed * 3);
    v.multiplyScalar(1 + n * 0.16);
    if (POT_REALISM) roughenRock(v, seed); // rock-like lumps instead of a smooth blob
    p.setXYZ(i, v.x, v.y, v.z);
  }
  g.computeVertexNormals();
  return g;
}

function Stones() {
  const stones = useMemo(
    () =>
      [0, 1, 2].map((i) => {
        const a = (i / 3) * Math.PI * 2 + 0.5;
        return { geo: rock(i * 1.7 + 0.3), pos: [Math.cos(a) * 0.84, (HEARTH_H + 0.14) / 2, Math.sin(a) * 0.84] as const, rot: a };
      }),
    [],
  );
  return (
    <>
      {stones.map((s, i) => (
        <mesh key={i} geometry={s.geo} position={s.pos} rotation={[0.2, s.rot, 0.1]} scale={[0.36, (HEARTH_H + 0.14) / 2, 0.32]} castShadow receiveShadow>
          <meshStandardMaterial color="#3a302a" roughness={0.95} />
        </mesh>
      ))}
    </>
  );
}

function coalMaterial(glow: number, base: string) {
  return new THREE.ShaderMaterial({
    vertexShader: coalVertex,
    fragmentShader: coalFragment,
    uniforms: { uTime: fireTime, uGlow: { value: glow }, uBase: { value: new THREE.Color(base) } },
  });
}

function Logs() {
  const { logMat, coalMat, coals } = useMemo(() => {
    const coals = Array.from({ length: 14 }, (_, i) => {
      const a = i * 2.39;
      const r = 0.12 + ((i * 37) % 10) / 22;
      return { pos: [Math.cos(a) * r, 0.02, Math.sin(a) * r] as const, s: 0.07 + ((i * 13) % 5) * 0.015, geo: rock(i) };
    });
    return { logMat: coalMaterial(0.55, "#2a1a10"), coalMat: coalMaterial(1, "#1a0d08"), coals };
  }, []);
  // logs radiate from the centre, poking out between the stones
  const logs = [0, 1, 2].map((i) => (i / 3) * Math.PI * 2 + 0.5 + Math.PI / 3);
  return (
    <group>
      {logs.map((a, i) => (
        <mesh key={i} position={[Math.cos(a) * 0.55, 0.07 + i * 0.03, Math.sin(a) * 0.55]} rotation={[0, -a, Math.PI / 2 - 0.12]} material={logMat} castShadow>
          <cylinderGeometry args={[0.065, 0.08, 1.15, 10]} />
        </mesh>
      ))}
      {coals.map((c, i) => (
        <mesh key={`c${i}`} geometry={c.geo} position={c.pos} scale={[c.s, c.s * 0.6, c.s]} material={coalMat} />
      ))}
    </group>
  );
}

/** Soft radiant halo behind the fire — what the eye reads as heat and bloom. */
function Glow() {
  const ref = useRef<THREE.Mesh>(null);
  const mat = useMemo(
    () =>
      new THREE.ShaderMaterial({
        uniforms: { uTime: fireTime },
        vertexShader: `varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }`,
        fragmentShader: `uniform float uTime; varying vec2 vUv;
          void main(){
            vec2 p = (vUv - vec2(0.5, 0.3)) * vec2(1.0, 1.4);
            float f = 0.85 + 0.1 * sin(uTime * 7.0) + 0.05 * sin(uTime * 17.0);
            float a = exp(-dot(p, p) * 9.0) * 0.55 * f;
            gl_FragColor = vec4(vec3(1.0, 0.42, 0.08) * a, a);
          }`,
        transparent: true,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
        toneMapped: false,
      }),
    [],
  );
  useFrame(({ camera }) => {
    if (ref.current) ref.current.rotation.y = Math.atan2(camera.position.x, camera.position.z);
  });
  return (
    <mesh ref={ref} position={[0, 0.9, -0.4]} material={mat} renderOrder={1}>
      <planeGeometry args={[4.2, 3.2]} />
    </mesh>
  );
}

/** Flame sheets — cylindrically billboarded so the fire reads as volumetric from any angle. */
function Flames() {
  const group = useRef<THREE.Group>(null);
  const sheets = useMemo(
    () => [
      // body of the fire under the pot
      { x: 0, z: 0, w: 1.7, h: 1.5, seed: 0.13, i: 1.0 },
      { x: -0.3, z: 0.15, w: 1.1, h: 1.2, seed: 0.41, i: 0.95 },
      { x: 0.32, z: -0.1, w: 1.15, h: 1.3, seed: 0.77, i: 0.95 },
      { x: 0.0, z: 0.1, w: 0.8, h: 0.9, seed: 0.58, i: 0.95 }, // bright core
      // tongues escaping up around the pot's belly (the pot occludes their middles)
      { x: -0.86, z: -0.3, w: 0.56, h: 1.35, seed: 0.29, i: 0.95, y0: HEARTH_H + 0.3 }, // base hidden behind the pot's widest part
      { x: 0.86, z: -0.3, w: 0.54, h: 1.25, seed: 0.93, i: 0.95, y0: HEARTH_H + 0.3 },
    ],
    [],
  );
  const mats = useMemo(
    () =>
      sheets.map(
        (s) =>
          new THREE.ShaderMaterial({
            vertexShader: flameVertex,
            fragmentShader: flameFragment,
            uniforms: { uTime: fireTime, uSeed: { value: s.seed }, uIntensity: { value: s.i } },
            transparent: true,
            depthWrite: false,
            blending: THREE.AdditiveBlending,
            side: THREE.DoubleSide,
            toneMapped: false,
          }),
      ),
    [sheets],
  );
  useFrame(({ camera }) => {
    group.current?.children.forEach((c) => {
      // face the camera around the vertical axis only
      c.rotation.y = Math.atan2(camera.position.x - c.position.x, camera.position.z - c.position.z);
    });
  });
  return (
    <group ref={group}>
      {sheets.map((s, i) => (
        <mesh key={i} position={[s.x, s.h / 2 + ("y0" in s ? (s.y0 as number) : -0.15), s.z]} material={mats[i]} renderOrder={2}>
          <planeGeometry args={[s.w, s.h]} />
        </mesh>
      ))}
    </group>
  );
}

function Sparks() {
  const mat = useRef<THREE.ShaderMaterial>(null);
  const geo = useMemo(() => {
    const n = 70;
    const pos = new Float32Array(n * 3);
    const seed = new Float32Array(n);
    for (let i = 0; i < n; i++) {
      const a = i * 2.39996;
      const r = 0.7 + (((i * 7919) % 97) / 97) * 0.55; // escape around the pot's belly
      pos.set([Math.cos(a) * r, 0.1, Math.sin(a) * r], i * 3);
      seed[i] = ((i * 4801) % 1000) / 1000;
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute("position", new THREE.BufferAttribute(pos, 3));
    g.setAttribute("aSeed", new THREE.BufferAttribute(seed, 1));
    return g;
  }, []);
  useFrame(({ clock }) => {
    if (mat.current) mat.current.uniforms.uTime.value = clock.elapsedTime * 2.2; // sparks rise faster than room embers
  });
  return (
    <points geometry={geo}>
      <shaderMaterial ref={mat} vertexShader={emberVertex} fragmentShader={emberFragment} uniforms={{ uTime: { value: 0 } }} transparent depthWrite={false} blending={THREE.AdditiveBlending} />
    </points>
  );
}

/** Two offset lights with layered-sine flicker light the pot's belly and the stones from below. */
function FireLight() {
  const a = useRef<THREE.PointLight>(null);
  const b = useRef<THREE.PointLight>(null);
  useFrame(({ clock }) => {
    const t = clock.elapsedTime;
    const f = 0.75 + 0.15 * Math.sin(t * 9.1) + 0.1 * Math.sin(t * 23.7 + 1.3) + 0.08 * Math.sin(t * 4.3);
    if (a.current) a.current.intensity = 18 * f;
    if (b.current) {
      b.current.intensity = 9 * (1.6 - f);
      b.current.position.x = 0.25 * Math.sin(t * 3.1);
    }
  });
  return (
    <>
      <pointLight ref={a} position={[0, 0.35, 0.2]} color="#ff7a1a" distance={5} decay={2} />
      <pointLight ref={b} position={[0.2, 0.2, -0.2]} color="#ffb347" distance={4} decay={2} />
    </>
  );
}
