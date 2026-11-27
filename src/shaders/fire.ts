/**
 * Wood-fire shaders.
 * Flames: camera-facing sheets with domain-warped fbm scrolling upward, a teardrop mask that narrows
 * with height, and a blackbody-ish colour ramp (deep red → orange → yellow → white core). Additive.
 * Coals: unlit shader for logs/embers — dark char with glowing cracks that breathe.
 */
const noise = /* glsl */ `
  float hash(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
  float noise(vec2 p){
    vec2 i = floor(p), f = fract(p);
    f = f * f * (3.0 - 2.0 * f);
    return mix(mix(hash(i), hash(i + vec2(1.0, 0.0)), f.x),
               mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), f.x), f.y);
  }
  float fbm(vec2 p){
    float v = 0.0, a = 0.5;
    for (int i = 0; i < 5; i++){ v += a * noise(p); p = p * 2.02 + 13.7; a *= 0.5; }
    return v;
  }
`;

export const flameVertex = /* glsl */ `
  varying vec2 vUv;
  void main(){
    vUv = uv;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

export const flameFragment = /* glsl */ `
  uniform float uTime;
  uniform float uSeed;
  uniform float uIntensity;
  varying vec2 vUv;
  ${noise}

  void main(){
    vec2 uv = vUv;
    float t = uTime * 1.15 + uSeed * 17.0;
    float h = uv.y;

    // turbulent upward advection
    vec2 q = vec2(fbm(uv * vec2(3.0, 2.2) + vec2(uSeed * 7.0, -t * 1.3)),
                  fbm(uv * vec2(3.0, 2.2) + vec2(5.2 + uSeed, -t * 1.6)));
    float n = fbm(uv * vec2(4.5, 3.2) + q * 1.8 + vec2(0.0, -t * 2.2));

    // licking sideways more as it rises
    float x = (uv.x - 0.5) * 2.0 + (q.x - 0.5) * 0.9 * h;

    // teardrop: wide at the base, tapering into tongues
    float width = mix(0.95, 0.08, pow(h, 0.75));
    float shape = 1.0 - smoothstep(width * 0.45, width, abs(x));

    // erode the body with noise; tongues break off near the top
    float body = shape * smoothstep(1.05, 0.15, h + (1.0 - n) * 0.85);
    float heat = clamp(body * 1.75 - h * 0.25, 0.0, 1.0);

    vec3 col = mix(vec3(0.35, 0.02, 0.0), vec3(0.95, 0.22, 0.02), smoothstep(0.05, 0.35, heat));
    col = mix(col, vec3(1.0, 0.55, 0.08), smoothstep(0.35, 0.62, heat));
    col = mix(col, vec3(1.0, 0.86, 0.45), smoothstep(0.62, 0.85, heat));
    col = mix(col, vec3(1.0, 0.97, 0.85), smoothstep(0.88, 1.0, heat));

    // soft root (no hard edge at the base of the sheet) and soft sides
    float root = smoothstep(0.0, 0.2, h);
    float sides = smoothstep(0.0, 0.12, uv.x) * smoothstep(1.0, 0.88, uv.x);
    float alpha = smoothstep(0.04, 0.3, heat) * root * sides * uIntensity;
    gl_FragColor = vec4(col * alpha * 1.4, alpha);
  }
`;

export const coalVertex = /* glsl */ `
  varying vec3 vPos;
  varying vec3 vNormal;
  void main(){
    vPos = (modelMatrix * vec4(position, 1.0)).xyz;
    vNormal = normalize(normalMatrix * normal);
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

export const coalFragment = /* glsl */ `
  uniform float uTime;
  uniform float uGlow;     // 0 = cold charred wood, 1 = fully glowing ember
  uniform vec3 uBase;
  varying vec3 vPos;
  varying vec3 vNormal;
  ${noise}

  void main(){
    float light = 0.35 + 0.65 * max(dot(vNormal, normalize(vec3(0.3, 0.8, 0.5))), 0.0);
    vec2 p = vPos.xz * 6.0 + vPos.y * 4.0;
    float cracks = smoothstep(0.55, 0.85, fbm(p + uTime * 0.05));
    float breathe = 0.65 + 0.35 * sin(uTime * 2.3 + fbm(p * 0.5) * 6.28);
    // glow strongest underneath / toward the fire's heart (low y)
    float under = smoothstep(0.35, -0.1, vPos.y);
    vec3 ember = mix(vec3(0.9, 0.18, 0.02), vec3(1.0, 0.6, 0.15), cracks);
    vec3 col = uBase * light + ember * cracks * breathe * uGlow * (0.4 + under);
    gl_FragColor = vec4(col, 1.0);
  }
`;
