/** Rising-steam shader: domain-warped fbm plume, masked to a soft column, intensity driven by lid lift. */
export const steamVertex = /* glsl */ `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

export const steamFragment = /* glsl */ `
  uniform float uTime;
  uniform float uIntensity;
  uniform float uSeed;
  varying vec2 vUv;

  float hash(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
  float noise(vec2 p){
    vec2 i = floor(p), f = fract(p);
    f = f * f * (3.0 - 2.0 * f);
    return mix(mix(hash(i), hash(i + vec2(1.0, 0.0)), f.x),
               mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), f.x), f.y);
  }
  float fbm(vec2 p){
    float v = 0.0, a = 0.5;
    for (int i = 0; i < 5; i++){ v += a * noise(p); p = p * 2.03 + 17.0; a *= 0.5; }
    return v;
  }

  void main(){
    vec2 uv = vUv;
    float t = uTime * 0.35 + uSeed * 10.0;
    // sway the column as it rises
    uv.x += (fbm(vec2(uv.y * 2.0 - t * 0.6, uSeed)) - 0.5) * 0.45 * uv.y;
    vec2 q = vec2(fbm(uv * 3.0 + vec2(0.0, -t)), fbm(uv * 3.0 + vec2(5.2, -t * 1.2)));
    float n = fbm(uv * vec2(2.5, 3.5) + q * 1.6 + vec2(0.0, -t * 1.4));

    float column = smoothstep(0.42, 0.0, abs(uv.x - 0.5) - uv.y * 0.12);
    float fadeIn = smoothstep(0.0, 0.18, vUv.y);
    float fadeOut = 1.0 - smoothstep(0.45, 1.0, vUv.y);
    float a = smoothstep(0.38, 0.85, n) * column * fadeIn * fadeOut * uIntensity;

    vec3 warm = vec3(1.0, 0.93, 0.82);
    gl_FragColor = vec4(warm, a * 0.6);
  }
`;

/** Embers: additive points drifting upward with flicker. */
export const emberVertex = /* glsl */ `
  uniform float uTime;
  attribute float aSeed;
  varying float vAlpha;
  void main(){
    vec3 p = position;
    float life = fract(uTime * (0.06 + aSeed * 0.05) + aSeed);
    p.y += life * 4.0;
    p.x += sin(uTime * 0.7 + aSeed * 40.0) * 0.25 * life;
    vAlpha = sin(life * 3.14159) * (0.5 + 0.5 * sin(uTime * 6.0 + aSeed * 90.0));
    vec4 mv = modelViewMatrix * vec4(p, 1.0);
    gl_PointSize = (2.0 + aSeed * 5.0) * (5.0 / -mv.z);
    gl_Position = projectionMatrix * mv;
  }
`;

export const emberFragment = /* glsl */ `
  varying float vAlpha;
  void main(){
    float d = length(gl_PointCoord - 0.5);
    float a = smoothstep(0.5, 0.0, d) * vAlpha;
    gl_FragColor = vec4(1.0, 0.55, 0.2, a);
  }
`;
