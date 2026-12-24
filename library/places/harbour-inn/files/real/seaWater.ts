import * as THREE from "three";
export const SEA_Y = -1.5;
const SWELL = `
float swell(vec2 p, float t){
  return 0.050 * sin(dot(p, vec2(0.62, 0.47)) + t * 1.25) + 0.034 * sin(dot(p, vec2(-0.38, 1.05)) + t * 1.7) + 0.018 * sin(dot(p, vec2(1.9, 0.6)) - t * 2.3);
}`;
const VERT = `uniform mat4 texMatrix; uniform float uTime; varying vec4 vP; varying vec3 vW; ${SWELL}
void main(){
  vec4 w = modelMatrix * vec4(position, 1.0);
  vP = texMatrix * w;
  w.y += swell(w.xz, uTime) * (1.0 - smoothstep(30.0, 90.0, length(w.xz)));
  vW = w.xyz;
  gl_Position = projectionMatrix * viewMatrix * w;
}`;
const FRAG = `uniform float uTime, uWake, uRoll, fogNear, fogFar; uniform sampler2D tMirror; uniform vec3 sunDir, spec, deep, fogCol, foamCol; uniform vec4 hull; varying vec4 vP; varying vec3 vW;
float hash(vec2 p){ p = fract(p * vec2(123.34, 345.45)); p += dot(p, p + 34.345); return fract(p.x * p.y); }
vec3 noised(vec2 p){ // value and gradient
  vec2 i = floor(p), f = fract(p), u = f * f * (3.0 - 2.0 * f), du = 6.0 * f * (1.0 - f);
  float a = hash(i), b = hash(i + vec2(1, 0)), c = hash(i + vec2(0, 1)), d = hash(i + vec2(1, 1));
  return vec3(a + (b - a) * u.x + (c - a) * u.y + (a - b - c + d) * u.x * u.y, du * (vec2(b - a, c - a) + (a - b - c + d) * u.yx));
}
float halfW(float x){
  if (x > hull.w) { float u = clamp((x - hull.w) / (hull.y - hull.w), 0.0, 1.0); return hull.z * pow(max(0.0, 1.0 - u * u), 0.75); }
  if (x < hull.x + 3.0) { float u = clamp((hull.x + 3.0 - x) / 3.0, 0.0, 1.0); return hull.z * (0.45 + 0.55 * sqrt(max(0.0, 1.0 - u * u))); }
  return hull.z;
}
void main(){
  vec3 toCam = cameraPosition - vW; float dist = length(toCam); vec3 V = toCam / dist;
  vec2 p = vW.xz; vec2 g = vec2(0.0);
  float a = 0.075, f = 0.55; mat2 R = mat2(0.80, 0.60, -0.60, 0.80); mat2 M = mat2(1.0, 0.0, 0.0, 1.0);
  for (int i = 0; i < 6; i++) { // five octaves of moving ripples, calmer with distance so they never shimmer
    float fade = 1.0 / (1.0 + pow(dist * f * 0.022, 2.0));
    vec3 n = noised(M * p * f * vec2(0.75, 1.15) + uTime * vec2(0.32, 0.21) * (1.0 + float(i) * 0.45) + float(i) * 17.3);
    g += (n.yz * vec2(0.75, 1.15)) * M * a * f * fade;
    a *= 0.56; f *= 1.95; M = R * M;
  }
  vec3 N = normalize(vec3(-g.x, 1.0, -g.y));
  vec2 uv = vP.xy / vP.w + vec2(g.x * 0.10, g.y * 0.22) / (1.0 + dist * 0.035);
  vec3 refl = texture2D(tMirror, clamp(uv, 0.001, 0.999)).rgb;
  float fres = 0.10 + 0.90 * pow(1.0 - clamp(dot(N, V), 0.0, 1.0), 4.0);
  vec3 body = deep * (1.0 + 1.6 * max(0.0, g.x * 1.5 - g.y * 2.0));
  vec3 c = mix(body, refl * 0.92, clamp(fres, 0.0, 1.0));
  vec3 Rv = reflect(-V, normalize(vec3(-g.x * 1.7, 1.0, -g.y * 1.7)));
  float rs = max(dot(Rv, sunDir), 0.0);
  float sparkle = 0.35 + 1.3 * smoothstep(0.45, 0.8, noised(p * 3.1 + uTime * vec2(0.9, -0.7)).x);
  c += spec * (pow(rs, 420.0) * 0.9 + pow(rs, 60.0) * 0.07) * sparkle;
  // foam along the hull, churned white behind the paddles, the wake trailing to the stern
  vec2 q = vec2(p.x, p.y);
  float inX = smoothstep(hull.x - 0.8, hull.x, q.x) * (1.0 - smoothstep(hull.y - 0.2, hull.y + 0.7, q.x));
  float e = abs(q.y) - halfW(clamp(q.x, hull.x, hull.y)) * 0.93;
  float lace = noised(q * vec2(2.6, 3.4) + vec2(uTime * (0.4 + 2.2 * uWake), 0.0)).x * 0.65 + noised(q * 8.0 + vec2(uTime * (0.9 + 3.0 * uWake), 3.0)).x * 0.35;
  float foam = inX * (1.0 - smoothstep(0.05, 0.75 + 0.35 * uWake, e)) * (0.55 + 0.45 * uWake);
  float back = hull.x - q.x;
  float behind = smoothstep(-0.3, 0.6, back) * exp(-max(back, 0.0) / 22.0);
  float spread = 2.0 + max(back, 0.0) * 0.22;
  foam += uWake * behind * ((1.0 - smoothstep(0.2, 1.0, abs(abs(q.y) - spread))) * 0.85 + (1.0 - smoothstep(0.4, spread, abs(q.y))) * 0.55);
  float pad = smoothstep(3.4, 1.0, abs(q.x - 3.4)) * smoothstep(2.0, 0.1, abs(abs(q.y) - 3.7));
  foam += uWake * pad;
  foam = smoothstep(0.62 - 0.5 * clamp(foam, 0.0, 1.0), 0.95 - 0.3 * clamp(foam, 0.0, 1.0), lace) * step(0.02, foam) * clamp(foam * 1.6, 0.0, 1.0);
  c = mix(c, foamCol, foam * 0.9);
  c = mix(c, fogCol, smoothstep(fogNear, fogFar, dist) * 0.9);
  gl_FragColor = vec4(c, 1.0);
}`;
export const seaWater = (hull: THREE.Vector4) => {
  const RINGS = 150, SEG = 240, pos: number[] = [], idx: number[] = [];
  for (let i = 0; i <= RINGS; i++) {
    const r = i === 0 ? 0 : 0.6 * Math.pow(480, (i - 1) / (RINGS - 1));
    for (let j = 0; j <= SEG; j++) { const a = (j / SEG) * Math.PI * 2; pos.push(Math.cos(a) * r, 0, Math.sin(a) * r); }
  }
  for (let i = 0; i < RINGS; i++) for (let j = 0; j < SEG; j++) { const a = i * (SEG + 1) + j, b = a + SEG + 1; idx.push(a, a + 1, b, a + 1, b + 1, b); }
  const geo = new THREE.BufferGeometry(); geo.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3)); geo.setIndex(idx);
  const v3 = () => ({ value: new THREE.Vector3() });
  const uniforms = { uTime: { value: 0 }, uWake: { value: 1 }, uRoll: { value: 0 }, fogNear: { value: 30 }, fogFar: { value: 260 }, tMirror: { value: null as THREE.Texture | null }, texMatrix: { value: new THREE.Matrix4() },
    sunDir: { value: new THREE.Vector3(0, 0.2, -1) }, spec: v3(), deep: v3(), fogCol: v3(), foamCol: v3(), hull: { value: hull } };
  const water = new THREE.Mesh(geo, new THREE.ShaderMaterial({ uniforms, vertexShader: VERT, fragmentShader: FRAG, side: THREE.DoubleSide }));
  water.position.y = SEA_Y; water.frustumCulled = false; water.renderOrder = 1;
  return { water, uniforms };
};
