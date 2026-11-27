"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import * as THREE from "three";
import { Canvas, useFrame } from "@react-three/fiber";
import { ContactShadows, Environment, Lightformer } from "@react-three/drei";
import { createBarkTexture, createClayTexture, createRingsTexture, loadPhotoClay } from "./clayTexture";
import { steamVertex, steamFragment, emberVertex, emberFragment } from "@/shaders/steam";
import { scrollState } from "@/lib/scrollState";
import Fire, { HEARTH_H } from "./Fire";
import { POT_REALISM, weatherLathe, weatherLid } from "./realism";

/**
 * What the matka sits on. "fire" = three-stone wood fire with shader flames (added 2026-11-27);
 * "slab" = the original sawn wooden log slab. Flip this one constant to revert.
 */
export const HEAT_SOURCE: "fire" | "slab" = "fire";

/**
 * Does the lid ride along with the pot's idle spin?
 * false (added 2026-11-27) = lid lives outside the spinning group and always lifts up-and-back-left,
 *   away from the camera, so it can never come between the viewer and the pot.
 * true = the previous behaviour (lid attached to the spinning pot; could swing toward the camera). Flip to revert.
 */
export const LID_FOLLOWS_SPIN: boolean = false;

/**
 * Pot / lid surface. "photo" (added 2026-11-27) = the supplied terracotta photo (pot-texture.jpg) as colour + bump map.
 * "procedural" = the previous canvas-generated smoke-fired clay. Flip to revert.
 */
export const POT_TEXTURE: "photo" | "procedural" = "photo";

/**
 * Scroll-performance mode (added 2026-11-28, after profiling showed the 3D canvas made the whole page GPU-bound).
 * true = (1) rendering pauses completely while the hero is off-screen, resumes when it returns;
 *        (2) lighter while visible: pixel ratio capped at 1.25, 1024 shadow map, rice grains don't cast shadows,
 *            floor contact-shadow rendered once instead of every frame.
 * false = previous behaviour (always rendering, dpr up to 1.75, 2048 shadows, grain shadows, live contact shadow).
 */
export const PERF_MODE: boolean = true;
/** Slight darkening of the photo clay (≈15–18%) so it reads as fired, not freshly thrown. "#ffffff" = untinted. */
const POT_TINT = POT_TEXTURE === "photo" ? (POT_REALISM ? "#c6b5aa" : "#d4c9c3") : "#ffffff";
const BUMP = POT_REALISM ? 0.45 : 0.7;

const smooth = (a: number, b: number, x: number) => {
  const t = Math.min(1, Math.max(0, (x - a) / (b - a)));
  return t * t * (3 - 2 * t);
};

/* ---------- Geometry (units ≈ decimetres). Modelled on AM AHA's real serving: ----------
   a squat, dark clay handi with two lugs, a flat lid with a knob, on a sawn log slab. */
const SLAB_H = 0.3;
const potProfile = [
  [0.0, 0.0], [0.62, 0.0], [0.72, 0.02], [0.92, 0.14], [1.08, 0.36], [1.12, 0.52], [1.08, 0.7],
  [0.99, 0.84], [0.95, 0.9], [0.97, 0.95], [1.03, 0.99], [1.02, 1.03], [0.95, 1.03], [0.9, 0.98], [0.88, 0.7],
].map(([x, y]) => new THREE.Vector2(x, y));

const lidProfile = [
  [0.0, 0.25], [0.09, 0.25], [0.11, 0.22], [0.1, 0.15], [0.16, 0.13], [0.6, 0.08], [1.02, 0.03],
  [1.07, 0.0], [1.06, -0.03], [0.9, -0.02], [0.4, 0.05], [0.0, 0.08],
].map(([x, y]) => new THREE.Vector2(x, y));

/**
 * Pot silhouette smoothing (added 2026-11-27). true = a centripetal Catmull-Rom curve (no overshoot) through the
 * hand-placed profile points, sampled moderately (~4×), plus more slices around → no visible flat edges.
 * false = the original 15/12-point profile (faceted silhouette). Flip to revert.
 */
export const POT_SMOOTHING: boolean = true;

/** Spline outer and inner parts separately at `split`, so we still know where the inside wall starts. */
function smoothProfile(points: THREE.Vector2[], split: number, nOuter: number, nInner: number) {
  if (!POT_SMOOTHING) return { pts: points, innerFrom: split + 1 };
  const sample = (pts: THREE.Vector2[], n: number) =>
    new THREE.CatmullRomCurve3(pts.map((p) => new THREE.Vector3(p.x, p.y, 0)), false, "centripetal")
      .getSpacedPoints(n)
      .map((v) => new THREE.Vector2(Math.max(0, v.x), v.y));
  const outer = sample(points.slice(0, split + 1), nOuter);
  const inner = sample(points.slice(split), nInner).slice(1);
  return { pts: [...outer, ...inner], innerFrom: outer.length };
}

const POT_SMOOTH = smoothProfile(potProfile, 11, 48, 10);
const LID_SMOOTH = smoothProfile(lidProfile, 7, 32, 12);
const POT_SEGMENTS = POT_SMOOTHING ? 192 : 128;
const LID_SEGMENTS = POT_SMOOTHING ? 144 : 96;

function Slab() {
  const mats = useMemo(() => {
    const bark = createBarkTexture();
    bark.repeat.set(3, 1);
    const rings = createRingsTexture();
    return [
      new THREE.MeshStandardMaterial({ map: bark, roughness: 0.95 }),
      new THREE.MeshStandardMaterial({ map: rings, roughness: 0.8 }),
      new THREE.MeshStandardMaterial({ color: "#2c190e", roughness: 1 }),
    ];
  }, []);
  return (
    <mesh position={[0, SLAB_H / 2, 0]} material={mats} castShadow receiveShadow>
      <cylinderGeometry args={[1.32, 1.36, SLAB_H, 72, 1]} />
    </mesh>
  );
}

function Pot({ clay, bump }: { clay: THREE.Texture; bump?: THREE.Texture }) {
  const geo = useMemo(() => {
    const g = new THREE.LatheGeometry(POT_SMOOTH.pts, POT_SEGMENTS);
    // samples from POT_SMOOTH.innerFrom on are the inside wall; rim top sits at y ≈ 1.03
    return POT_REALISM ? weatherLathe(g, POT_SMOOTH.pts.length, POT_SMOOTH.innerFrom, 1.03) : g;
  }, []);
  return (
    <group>
      <mesh geometry={geo} castShadow receiveShadow>
        <meshPhysicalMaterial map={clay} color={POT_TINT} vertexColors={POT_REALISM} bumpMap={bump} bumpScale={BUMP} roughness={POT_REALISM ? 0.86 : 0.78} sheen={POT_REALISM ? 0.2 : 0.35} sheenColor="#c08a64" sheenRoughness={0.7} side={THREE.DoubleSide} />
      </mesh>
      {/* lug handles */}
      {[1, -1].map((s) => (
        <mesh key={s} position={[s * (POT_REALISM ? 1.0 : 1.06), 0.74, 0]} rotation={[0, 0, s * 0.25]} scale={POT_REALISM ? [0.6, 0.4, 1.2] : [0.7, 0.42, 1.25]} castShadow>
          <sphereGeometry args={[0.15, 20, 12]} />
          <meshPhysicalMaterial map={clay} color={POT_REALISM ? "#a8968b" : POT_TINT} bumpMap={bump} bumpScale={BUMP} roughness={POT_REALISM ? 0.9 : 0.8} />
        </mesh>
      ))}
    </group>
  );
}

/** Pulao surface: instanced grains (white with saffron streaks), fried onion, cashews, mint and a boiled egg. */
function Pulao() {
  const grains = useRef<THREE.InstancedMesh>(null);
  const nuts = useRef<THREE.InstancedMesh>(null);
  const count = 6500;
  const nutCount = 14;
  const grainGeo = useMemo(() => {
    const g = new THREE.CapsuleGeometry(0.008, 0.05, 2, 5);
    g.rotateZ(Math.PI / 2);
    return g;
  }, []);
  const nutGeo = useMemo(() => new THREE.TorusGeometry(0.045, 0.022, 8, 16, Math.PI * 1.15), []);
  useEffect(() => {
    const m = grains.current;
    const n = nuts.current;
    if (!m || !n) return;
    const o = new THREE.Object3D();
    const col = new THREE.Color();
    const rice = ["#fbf5e6", "#f7eed8", "#f3e3bd", "#fbf5e6", "#f0d48e", "#e6b04f"];
    const surface = (r: number) => 0.86 + Math.sqrt(Math.max(0, 1 - (r / 0.92) ** 2)) * 0.07;
    for (let i = 0; i < count; i++) {
      const r = Math.sqrt(Math.random()) * 0.88;
      const th = Math.random() * Math.PI * 2;
      o.position.set(Math.cos(th) * r, surface(r) + Math.random() * 0.025, Math.sin(th) * r);
      o.rotation.set((Math.random() - 0.5) * 0.8, Math.random() * 6.28, (Math.random() - 0.5) * 0.8);
      const roll = Math.random();
      const onion = roll < 0.06;
      o.scale.set(onion ? 1.6 : 1, onion ? 1.4 : 1, onion ? 1.4 : 1);
      o.updateMatrix();
      m.setMatrixAt(i, o.matrix);
      if (onion) col.set(Math.random() > 0.5 ? "#7a3a12" : "#9c5420");
      else if (roll < 0.08) col.set("#2f6b2a");
      else col.set(rice[Math.floor(Math.random() * rice.length)]);
      m.setColorAt(i, col);
    }
    for (let i = 0; i < nutCount; i++) {
      const r = 0.2 + Math.random() * 0.6;
      const th = Math.random() * Math.PI * 2;
      o.position.set(Math.cos(th) * r, surface(r) + 0.03, Math.sin(th) * r);
      o.rotation.set(-Math.PI / 2 + (Math.random() - 0.5) * 0.6, 0, Math.random() * 6.28);
      o.scale.setScalar(1);
      o.updateMatrix();
      n.setMatrixAt(i, o.matrix);
    }
    m.instanceMatrix.needsUpdate = true;
    n.instanceMatrix.needsUpdate = true;
    if (m.instanceColor) m.instanceColor.needsUpdate = true;
  }, []);
  return (
    <group>
      <mesh position={[0, 0.86, 0]} scale={[0.9, 0.07, 0.9]}>
        <sphereGeometry args={[1, 48, 16, 0, Math.PI * 2, 0, Math.PI / 2]} />
        <meshStandardMaterial color="#e9d6a8" roughness={0.75} />
      </mesh>
      <instancedMesh ref={grains} args={[grainGeo, undefined, count]} castShadow={!PERF_MODE} receiveShadow>
        <meshStandardMaterial roughness={0.42} />
      </instancedMesh>
      <instancedMesh ref={nuts} args={[nutGeo, undefined, nutCount]} castShadow={!PERF_MODE}>
        <meshStandardMaterial color="#d8a467" roughness={0.5} />
      </instancedMesh>
      {/* boiled egg, centred like the restaurant's plating */}
      <mesh position={[0, 0.96, 0]} scale={[0.15, 0.09, 0.2]} rotation={[0.15, 0.4, 0]} castShadow>
        <sphereGeometry args={[1, 40, 24]} />
        <meshPhysicalMaterial color="#fbf8f1" roughness={0.3} clearcoat={0.4} />
      </mesh>
    </group>
  );
}

function Lid({ clay, bump, followsSpin }: { clay: THREE.Texture; bump?: THREE.Texture; followsSpin: boolean }) {
  const ref = useRef<THREE.Group>(null);
  const geo = useMemo(() => {
    const g = new THREE.LatheGeometry(LID_SMOOTH.pts, LID_SEGMENTS);
    // samples from LID_SMOOTH.innerFrom on are the underside
    return POT_REALISM ? weatherLid(g, LID_SMOOTH.pts.length, LID_SMOOTH.innerFrom) : g;
  }, []);
  useFrame(() => {
    const g = ref.current;
    if (!g) return;
    const lift = smooth(0.18, 0.5, scrollState.matka);
    if (followsSpin) {
      // original: lifted up and to the pot's local right (direction turns with the idle spin)
      g.position.set(lift * 1.25, 1.03 + lift * 1.5, lift * 0.15);
      g.rotation.set(lift * 0.35, 0, -lift * 1.05);
    } else {
      // fixed in world space: up and back-left. The camera only ever orbits toward +x / +z during the story,
      // so this path always moves the lid away from the viewer, showing its underside like a hand lifting it.
      g.position.set(-lift * 1.2, 1.03 + lift * 1.5, -lift * 0.55);
      g.rotation.set(lift * 0.3, 0, lift * 1.05);
    }
  });
  return (
    <group ref={ref}>
      <mesh geometry={geo} castShadow>
        <meshPhysicalMaterial map={clay} color={POT_TINT} vertexColors={POT_REALISM} bumpMap={bump} bumpScale={BUMP} roughness={POT_REALISM ? 0.86 : 0.8} side={THREE.DoubleSide} />
      </mesh>
    </group>
  );
}

function Steam() {
  const mats = useRef<THREE.ShaderMaterial[]>([]);
  const plumes = useMemo(
    () => [
      { pos: [0, 2.45, 0], rot: 0, scale: [2.0, 2.6, 1], seed: 0.1 },
      { pos: [0.2, 2.5, 0.1], rot: 0.9, scale: [1.7, 2.4, 1], seed: 0.47 },
      { pos: [-0.25, 2.4, -0.1], rot: -0.8, scale: [1.8, 2.2, 1], seed: 0.83 },
    ],
    [],
  );
  useFrame(({ clock }) => {
    const idle = 0.25; // a whisper escapes even while sealed
    const intensity = idle + smooth(0.2, 0.55, scrollState.matka) * 1.1;
    mats.current.forEach((m) => {
      m.uniforms.uTime.value = clock.elapsedTime;
      m.uniforms.uIntensity.value = intensity;
    });
  });
  return (
    <group>
      {plumes.map((p, i) => (
        <mesh key={i} position={p.pos as [number, number, number]} rotation={[0, p.rot, 0]} scale={p.scale as [number, number, number]}>
          <planeGeometry args={[1, 1, 1, 1]} />
          <shaderMaterial
            ref={(m) => {
              if (m) mats.current[i] = m;
            }}
            vertexShader={steamVertex}
            fragmentShader={steamFragment}
            uniforms={{ uTime: { value: 0 }, uIntensity: { value: 0.3 }, uSeed: { value: p.seed } }}
            transparent
            depthWrite={false}
            side={THREE.DoubleSide}
          />
        </mesh>
      ))}
    </group>
  );
}

function createEmberGeometry() {
  const n = 140;
  const pos = new Float32Array(n * 3);
  const seed = new Float32Array(n);
  for (let i = 0; i < n; i++) {
    pos[i * 3] = (Math.random() - 0.5) * 7;
    pos[i * 3 + 1] = -0.4 + Math.random() * 0.6;
    pos[i * 3 + 2] = (Math.random() - 0.5) * 4 - 0.5;
    seed[i] = Math.random();
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.BufferAttribute(pos, 3));
  g.setAttribute("aSeed", new THREE.BufferAttribute(seed, 1));
  return g;
}

function Embers() {
  const mat = useRef<THREE.ShaderMaterial>(null);
  const geo = useMemo(() => createEmberGeometry(), []);
  useFrame(({ clock }) => {
    if (mat.current) mat.current.uniforms.uTime.value = clock.elapsedTime;
  });
  return (
    <points geometry={geo}>
      <shaderMaterial
        ref={mat}
        vertexShader={emberVertex}
        fragmentShader={emberFragment}
        uniforms={{ uTime: { value: 0 } }}
        transparent
        depthWrite={false}
        blending={THREE.AdditiveBlending}
      />
    </points>
  );
}

/** Camera choreography: wide hero → push in over the rim as the lid lifts → settle. Pointer adds parallax. */
function Rig() {
  const look = useMemo(() => new THREE.Vector3(), []);
  const ptr = useRef({ x: 0, y: 0 });
  useFrame(({ camera, size }) => {
    const e = scrollState.intro; // eased by GSAP in the hero entrance
    const p = scrollState.matka;
    ptr.current.x += (scrollState.pointer.x - ptr.current.x) * 0.04;
    ptr.current.y += (scrollState.pointer.y - ptr.current.y) * 0.04;

    const push = smooth(0.1, 0.6, p);
    const settle = smooth(0.65, 1, p);
    // widen the lens on portrait screens (instead of pulling back into the fog)
    const fov = 32 * Math.min(2, Math.max(1, 1.3 / (size.width / size.height)));
    const cam = camera as THREE.PerspectiveCamera;
    if (Math.abs(cam.fov - fov) > 0.01) {
      cam.fov = fov;
      cam.updateProjectionMatrix();
    }
    const radius = THREE.MathUtils.lerp(7.2, 9.5, 1 - e) - push * 2.6 + settle * 0.9;
    const height = 2.2 + push * 1.6 - settle * 0.6;
    const angle = -0.25 + p * 0.9 + ptr.current.x * 0.15;

    camera.position.set(Math.sin(angle) * radius, height + ptr.current.y * 0.3, Math.cos(angle) * radius);
    look.set(0, 0.95 + push * 0.35, 0);
    camera.lookAt(look);
  });
  return null;
}

function Matka() {
  const photo = POT_TEXTURE === "photo";
  const clay = useMemo(() => {
    const t = photo ? loadPhotoClay() : createClayTexture();
    if (POT_REALISM) {
      t.anisotropy = 16; // crisper at grazing angles, less shimmer
    }
    return t;
  }, [photo]);
  const bump = photo ? clay : undefined;
  const group = useRef<THREE.Group>(null);
  useFrame(({ clock }) => {
    // slow idle spin + the entrance turn: starts ~60° round and eases to face the viewer
    if (group.current) group.current.rotation.y = clock.elapsedTime * 0.06 - (1 - scrollState.intro) * 1.05;
  });
  const fire = HEAT_SOURCE === "fire";
  return (
    <group position={[0, -0.15, 0]} scale={1.08}>
      {/* the fire stays still (its flames billboard to the camera); only the pot turns */}
      {fire && <Fire />}
      <group ref={group}>
        {!fire && <Slab />}
        <group position={[0, fire ? HEARTH_H : SLAB_H, 0]}>
          <Pot clay={clay} bump={bump} />
          <Pulao />
          {LID_FOLLOWS_SPIN && <Lid clay={clay} bump={bump} followsSpin />}
        </group>
      </group>
      {/* lid outside the spinning group: same height, but immune to the idle spin */}
      {!LID_FOLLOWS_SPIN && (
        <group position={[0, fire ? HEARTH_H : SLAB_H, 0]}>
          <Lid clay={clay} bump={bump} followsSpin={false} />
        </group>
      )}
    </group>
  );
}

export default function MatkaScene() {
  // (1) pause the render loop entirely while the hero is scrolled out of view
  const wrap = useRef<HTMLDivElement>(null);
  const [onScreen, setOnScreen] = useState(true);
  useEffect(() => {
    if (!PERF_MODE || !wrap.current) return;
    const io = new IntersectionObserver(([e]) => setOnScreen(e.isIntersecting), { rootMargin: "120px 0px" });
    io.observe(wrap.current);
    return () => io.disconnect();
  }, []);

  return (
    <div ref={wrap} className="h-full w-full">
    <Canvas
      frameloop={PERF_MODE && !onScreen ? "never" : "always"}
      shadows
      dpr={PERF_MODE ? [1, 1.25] : [1, 1.75]}
      camera={{ fov: 32, position: [0, 2.5, 9.5], near: 0.1, far: 60 }}
      gl={{ antialias: true, alpha: true, powerPreference: "high-performance" }}
      onCreated={({ gl }) => {
        gl.toneMapping = THREE.ACESFilmicToneMapping;
        gl.toneMappingExposure = 1.05;
        // tell the page loader the 3D stage is up (two frames later, once something has drawn)
        requestAnimationFrame(() => requestAnimationFrame(() => window.dispatchEvent(new Event("amaha:scene-ready"))));
      }}
    >
      <fog attach="fog" args={["#1a0807", 9, 20]} />

      {/* warm key from the hearth side, cool teal rim echoing the logo accent */}
      <spotLight
        position={[4, 6, 4]}
        angle={0.45}
        penumbra={0.9}
        intensity={160}
        color="#ffb070"
        castShadow
        shadow-mapSize={POT_REALISM && !PERF_MODE ? [2048, 2048] : [1024, 1024]}
        // bias removes the "fingerprint" shadow-acne ripples on the curved pot
        shadow-bias={POT_REALISM ? -0.0004 : 0}
        shadow-normalBias={POT_REALISM ? 0.035 : 0}
      />
      <pointLight position={[-4, 2.5, -3]} intensity={30} color="#088c76" />
      <pointLight position={[0, 0.3, 2.5]} intensity={6} color="#cf5527" />
      <ambientLight intensity={0.08} />

      <Environment resolution={128}>
        <Lightformer form="rect" intensity={2.5} color="#ffcf9a" position={[3, 3, 3]} scale={[4, 2, 1]} />
        <Lightformer form="rect" intensity={0.8} color="#b3803e" position={[-4, 1, 2]} scale={[3, 3, 1]} />
        <Lightformer form="ring" intensity={0.6} color="#088c76" position={[-3, 2, -4]} scale={2} />
      </Environment>

      <Matka />
      <Steam />
      <Embers />
      <ContactShadows position={[0, -0.1, 0]} opacity={0.75} scale={8} blur={2.6} far={3} color="#000" frames={PERF_MODE ? 1 : Infinity} />
      <Rig />
    </Canvas>
    </div>
  );
}
