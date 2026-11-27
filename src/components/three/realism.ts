import * as THREE from "three";

/**
 * Pot realism pass (added 2026-11-27). true = all of:
 *   · no shadow-acne ripple (shadow bias) and smoother texture filtering at a distance
 *   · soot darkening toward the fire, darker inside walls (no glowing inner rim), shading under the rim
 *   · handmade unevenness in the body and rim
 *   · handles sunk into the body · rougher hearth stones · a slightly darker, fired-clay tint
 * false = the look before this pass. Flip to revert.
 */
export const POT_REALISM: boolean = true;

const smooth = (a: number, b: number, x: number) => {
  const t = Math.min(1, Math.max(0, (x - a) / (b - a)));
  return t * t * (3 - 2 * t);
};


/**
 * LatheGeometry duplicates the first ring of vertices at 360° (u = 0 and u = 1). After recomputing normals those
 * twins get different normals, which shows as a vertical line down the pot. Average each pair so the join is smooth.
 */
function weldSeamNormals(geo: THREE.LatheGeometry, profileLength: number) {
  const n = geo.attributes.normal;
  const last = n.count - profileLength;
  const a = new THREE.Vector3();
  const b = new THREE.Vector3();
  for (let j = 0; j < profileLength; j++) {
    a.fromBufferAttribute(n, j);
    b.fromBufferAttribute(n, last + j);
    a.add(b).normalize();
    n.setXYZ(j, a.x, a.y, a.z);
    n.setXYZ(last + j, a.x, a.y, a.z);
  }
  n.needsUpdate = true;
}

/**
 * Handmade wobble + baked colour (soot, inner walls) on a lathe geometry.
 * `innerFrom` = first profile-point index that belongs to the inside wall.
 */
export function weatherLathe(geo: THREE.LatheGeometry, profileLength: number, innerFrom: number, rimY: number) {
  const p = geo.attributes.position;
  const colors = new Float32Array(p.count * 3);
  const v = new THREE.Vector3();
  const soot = new THREE.Color(0.2, 0.15, 0.13);
  const c = new THREE.Color();
  for (let i = 0; i < p.count; i++) {
    v.fromBufferAttribute(p, i);
    const idx = i % profileLength;
    const th = Math.atan2(v.z, v.x);
    // handmade: a gentle overall wobble, stronger irregularity at the rim
    const rimness = smooth(rimY - 0.2, rimY, v.y);
    const f = 1 + 0.006 * Math.sin(2 * th + 0.7 + v.y * 3) + rimness * (0.012 * Math.sin(3 * th + 1.3) + 0.007 * Math.sin(7 * th + 0.4));
    v.x *= f;
    v.z *= f;
    v.y += rimness * 0.01 * Math.sin(5 * th + 2.1);
    p.setXYZ(i, v.x, v.y, v.z);

    if (idx >= innerFrom) {
      c.setRGB(0.42, 0.36, 0.33); // inside wall: shadowed, not lit from within
    } else {
      // soot creeping up from the base, blotchy around the circumference
      const blot = 0.75 + 0.25 * Math.sin(4 * th + 0.9) * Math.sin(9 * th + 2.3);
      const s = smooth(0.75, 0.05, v.y) * blot * 1.15;
      // a soft shade just under the rim lip, where the lid's shadow and the curve meet
      const lip = smooth(rimY - 0.22, rimY - 0.06, v.y) * (1 - smooth(rimY - 0.06, rimY, v.y)) * 0.25;
      c.setRGB(1, 1, 1).lerp(soot, Math.min(0.85, s)).multiplyScalar(1 - lip);
    }
    colors.set([c.r, c.g, c.b], i * 3);
  }
  geo.setAttribute("color", new THREE.BufferAttribute(colors, 3));
  geo.computeVertexNormals();
  weldSeamNormals(geo, profileLength);
  return geo;
}

/** Lid: darker underside and edge, light handmade wobble. */
export function weatherLid(geo: THREE.LatheGeometry, profileLength: number, undersideFrom: number) {
  const p = geo.attributes.position;
  const colors = new Float32Array(p.count * 3);
  const v = new THREE.Vector3();
  for (let i = 0; i < p.count; i++) {
    v.fromBufferAttribute(p, i);
    const idx = i % profileLength;
    const th = Math.atan2(v.z, v.x);
    const f = 1 + 0.008 * Math.sin(3 * th + 1.3) + 0.004 * Math.sin(7 * th + 0.4);
    v.x *= f;
    v.z *= f;
    p.setXYZ(i, v.x, v.y, v.z);
    const k = idx >= undersideFrom ? 0.55 : idx === undersideFrom - 1 ? 0.8 : 1;
    colors.set([k, k * 0.97, k * 0.95], i * 3);
  }
  geo.setAttribute("color", new THREE.BufferAttribute(colors, 3));
  geo.computeVertexNormals();
  weldSeamNormals(geo, profileLength);
  return geo;
}

/** Rock surface detail: higher-frequency lumps on top of the base shape. */
export function roughenRock(v: THREE.Vector3, seed: number) {
  const n =
    0.045 * Math.sin(v.x * 9.3 + seed * 4) * Math.sin(v.y * 8.1 + seed) * Math.sin(v.z * 10.7 + seed * 2) +
    0.02 * Math.sin(v.x * 23 + seed) * Math.sin(v.y * 19 + seed * 3) * Math.sin(v.z * 27);
  return v.multiplyScalar(1 + n);
}
