import * as THREE from "three";
import { clamp01 } from "./seaUtil";
const dir = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z).normalize();
export const MOON = dir(-0.19, 0.36, -0.91);
type Key = {
  zen: number[]; mid: number[]; hor: number[]; glow: number[]; cloudLit: number[]; cloudShade: number[];
  cover: number; stars: number; moon: number; disc: number[]; sun: THREE.Vector3;
  key: string; keyK: number; keyDir: THREE.Vector3; rim: string; rimK: number; hemiSky: string; hemiGnd: string; hemiK: number;
  fog: number[]; deep: number[]; env: number; exposure: number; spec: number[]; lantern: number; foam: number[];
};
export const KEYS: Key[] = [
  {
    zen: [0.003, 0.008, 0.035], mid: [0.010, 0.028, 0.105], hor: [0.045, 0.095, 0.22], glow: [0.07, 0.13, 0.27],
    cloudLit: [0.10, 0.16, 0.32], cloudShade: [0.008, 0.016, 0.055], cover: 0.45, stars: 1, moon: 1, disc: [0, 0, 0], sun: dir(0.42, -0.1, -0.9),
    key: "#8fadff", keyK: 2.3, keyDir: dir(-0.45, 0.62, 0.64), rim: "#a9c4ff", rimK: 2.2, hemiSky: "#4c66b8", hemiGnd: "#141a30", hemiK: 1.0,
    fog: [0.035, 0.072, 0.17], deep: [0.003, 0.010, 0.028], env: 0.9, exposure: 1.15, spec: [1.0, 1.3, 2.0], lantern: 1, foam: [0.16, 0.22, 0.36],
  },
  {
    zen: [0.016, 0.030, 0.082], mid: [0.050, 0.080, 0.165], hor: [0.16, 0.19, 0.27], glow: [0.55, 0.45, 0.40],
    cloudLit: [0.20, 0.21, 0.29], cloudShade: [0.035, 0.048, 0.095], cover: 0.55, stars: 0.5, moon: 0.55, disc: [0, 0, 0], sun: dir(0.34, -0.03, -0.94),
    key: "#aebde6", keyK: 2.5, keyDir: dir(-0.45, 0.55, 0.7), rim: "#d8c4c0", rimK: 1.5, hemiSky: "#6f80b4", hemiGnd: "#262736", hemiK: 1.1,
    fog: [0.12, 0.15, 0.23], deep: [0.008, 0.017, 0.034], env: 0.8, exposure: 1.02, spec: [0.7, 0.7, 0.8], lantern: 0.85, foam: [0.28, 0.32, 0.42],
  },
  {
    zen: [0.05, 0.14, 0.42], mid: [0.30, 0.34, 0.66], hor: [1.00, 0.48, 0.42], glow: [1.9, 0.90, 0.26],
    cloudLit: [1.7, 0.78, 0.46], cloudShade: [0.34, 0.20, 0.36], cover: 0.55, stars: 0, moon: 0, disc: [9, 5.0, 1.7], sun: dir(0.19, 0.085, -0.98),
    key: "#ffb877", keyK: 6.0, keyDir: dir(-0.58, 0.42, 0.68), rim: "#ff9a52", rimK: 5.0, hemiSky: "#8f9be0", hemiGnd: "#5a3830", hemiK: 1.0,
    fog: [0.72, 0.38, 0.32], deep: [0.028, 0.040, 0.072], env: 0.55, exposure: 0.92, spec: [6, 3.2, 1.2], lantern: 0.3, foam: [1.0, 0.72, 0.62],
  },
];
const mixAny = (a: unknown, b: unknown, k: number): unknown => {
  if (typeof a === "number") return a + ((b as number) - a) * k;
  if (Array.isArray(a)) return a.map((v, i) => v + ((b as number[])[i] - v) * k);
  if (a instanceof THREE.Vector3) return a.clone().lerp(b as THREE.Vector3, k).normalize();
  return "#" + new THREE.Color(a as string).lerp(new THREE.Color(b as string), k).getHexString();
};
export const lightAt = (sky: number): Key => {
  const s = Math.max(0, Math.min(2, sky)), i = Math.min(1, Math.floor(s)), k = clamp01(s - i);
  return Object.fromEntries(Object.entries(KEYS[i]).map(([n, v]) => [n, mixAny(v, KEYS[i + 1][n as keyof Key], k)])) as Key;
};
const FRAG = `uniform vec3 zen, mid, hor, glow, cloudLit, cloudShade, disc, sunDir, moonDir; uniform float cover, stars, moon, uTime, uEnv; varying vec3 vD;
float hash(vec2 p){ p = fract(p * vec2(123.34, 345.45)); p += dot(p, p + 34.345); return fract(p.x * p.y); }
float noise(vec2 p){ vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f);
  return mix(mix(hash(i), hash(i + vec2(1, 0)), f.x), mix(hash(i + vec2(0, 1)), hash(i + vec2(1, 1)), f.x), f.y); }
float fbm(vec2 p){ float a = 0.5, s = 0.0; for (int i = 0; i < 6; i++) { s += a * noise(p); p = mat2(1.7, 1.2, -1.2, 1.7) * p + 3.1; a *= 0.52; } return s; }
void main(){
  vec3 d = normalize(vD);
  float h = max(d.y, 0.0);
  float near = max(dot(normalize(vec3(d.x, 0.0, d.z)), normalize(vec3(sunDir.x, 0.0, sunDir.z))), 0.0);
  vec3 horizon = mix(hor, glow, pow(near, 5.0));
  vec3 c = mix(horizon, mid, smoothstep(0.0, 0.2, h));
  c = mix(c, zen, smoothstep(0.18, 0.75, h));
  c += glow * pow(max(dot(d, sunDir), 0.0), 24.0) * 0.35;
  vec2 q = d.xz / (h + 0.09) * vec2(0.8, 1.6) + vec2(0.006, 0.002) * uTime;
  vec2 w = q + vec2(fbm(q * 1.3 + 7.0), fbm(q * 1.3 + 19.0)) * 0.9;
  float n = fbm(w * 1.05);
  float cl = smoothstep(0.74 - cover * 0.5, 0.92 - cover * 0.45, n) * smoothstep(0.01, 0.09, d.y);
  vec3 toward = moon > 0.5 ? moonDir : sunDir;
  float edge = clamp((n - fbm((w + normalize(toward.xz - d.xz) * 0.16) * 1.05)) * 4.5 + 0.4, 0.0, 1.0);
  vec3 lit = mix(cloudLit, glow * 1.05, pow(near, 4.0) * step(0.0001, disc.x));
  c = mix(c, mix(cloudShade, lit, edge * (1.0 - smoothstep(0.66, 0.95, n) * 0.55)), cl * 0.92);
  float clear = (1.0 - cl * 0.9) * smoothstep(0.0, 0.07, d.y);
  if (stars > 0.0) {
    vec3 p = d * 190.0; vec3 id = floor(p);
    float h1 = hash(id.xy + id.z * 17.31), st = step(0.980, h1) * smoothstep(0.34, 0.05, length(fract(p) - 0.5));
    c += stars * clear * st * vec3(0.8, 0.9, 1.25) * (0.3 + 1.8 * fract(h1 * 91.7) * fract(h1 * 91.7)) * uEnv;
  }
  if (moon > 0.0) {
    float m = distance(d, moonDir);
    float crater = noise(d.xy * 210.0) * 0.6 + noise(d.xy * 520.0) * 0.4;
    c += moon * (1.0 - cl * 0.55) * (vec3(1.5, 1.7, 2.1) * smoothstep(0.0235, 0.0210, m) * (0.62 + 0.55 * crater) * (0.35 + 0.65 * uEnv) + vec3(0.07, 0.12, 0.26) * exp(-m * 14.0));
  }
  float sd = distance(d, sunDir);
  c += disc * (smoothstep(0.026, 0.021, sd) * uEnv + exp(-sd * 26.0) * 0.12) * (1.0 - cl * 0.6);
  if (d.y < 0.0) c = mix(horizon, horizon * 0.35, smoothstep(0.0, -0.25, d.y)); // below the horizon: the colour of far water
  gl_FragColor = vec4(c, 1.0);
}`;
const VERT = "varying vec3 vD; void main(){ vD = position; gl_Position = projectionMatrix * viewMatrix * vec4(position + cameraPosition, 1.0); }";
export const seaSky = () => {
  const v3 = () => ({ value: new THREE.Vector3() });
  const uniforms = { zen: v3(), mid: v3(), hor: v3(), glow: v3(), cloudLit: v3(), cloudShade: v3(), disc: v3(), sunDir: { value: new THREE.Vector3(0, 0, -1) }, moonDir: { value: MOON },
    cover: { value: 0.5 }, stars: { value: 0 }, moon: { value: 0 }, uTime: { value: 0 }, uEnv: { value: 1 } };
  const material = new THREE.ShaderMaterial({ side: THREE.BackSide, depthWrite: false, fog: false, toneMapped: false, uniforms, vertexShader: VERT, fragmentShader: FRAG });
  const mesh = new THREE.Mesh(new THREE.SphereGeometry(230, 64, 48), material);
  mesh.renderOrder = -10; mesh.frustumCulled = false;
  const set = (k: Key, T: number) => {
    for (const n of ["zen", "mid", "hor", "glow", "cloudLit", "cloudShade", "disc"] as const) uniforms[n].value.fromArray(k[n]);
    uniforms.sunDir.value.copy(k.sun); uniforms.cover.value = k.cover; uniforms.stars.value = k.stars; uniforms.moon.value = k.moon; uniforms.uTime.value = T;
  };
  return { mesh, uniforms, set };
};
export const envMaps = (gl: THREE.WebGLRenderer) => {
  const sky = seaSky(), scene = new THREE.Scene(); scene.add(sky.mesh);
  sky.uniforms.uEnv.value = 0.15;
  const pmrem = new THREE.PMREMGenerator(gl), cache = new Map<number, THREE.Texture>();
  return (v: number) => {
    const key = Math.round(Math.max(0, Math.min(2, v)) * 10);
    let t = cache.get(key);
    if (!t) { sky.set(lightAt(key / 10), 0); const old = gl.getRenderTarget(); cache.set(key, (t = pmrem.fromScene(scene, 0, 0.1, 300).texture)); gl.setRenderTarget(old); }
    return t;
  };
};
