import * as THREE from "three";
import { rng } from "../../../../../engine/paint";
import { softTex } from "../../../../../real/scene";
import { WINZ } from "./bank-shell";
export const SUN = new THREE.Vector3(-0.76, 0.5, 0.4).normalize();
const VERT = `uniform vec3 uA; uniform vec3 uB; uniform float uW0; uniform float uW1; varying vec2 vQ; varying vec3 vW;
void main(){
  vec3 d = uB - uA; vec3 p = uA + d * position.y;
  vec3 side = normalize(cross(d, cameraPosition - p));
  p += side * position.x * mix(uW0, uW1, position.y);
  vQ = position.xy; vW = p;
  gl_Position = projectionMatrix * viewMatrix * vec4(p, 1.0); }`;
const FRAG = `uniform float uTime; uniform float uK; uniform float uSeed; varying vec2 vQ; varying vec3 vW;
float h(float n){ return fract(sin(n) * 43758.5453); }
float n1(float x){ float i = floor(x), f = fract(x); return mix(h(i), h(i + 1.0), f * f * (3.0 - 2.0 * f)); }
void main(){
  float x = vQ.x * 2.0;
  float across = exp(-x * x * 3.0) * smoothstep(1.0, 0.7, abs(x));
  float streak = 0.5 + 0.65 * n1(x * 4.0 + uSeed + uTime * 0.12) + 0.25 * n1(x * 11.0 - uSeed - uTime * 0.2);
  float along = smoothstep(0.0, 0.08, vQ.y) * (1.0 - smoothstep(0.55, 1.0, vQ.y));
  gl_FragColor = vec4(vec3(0.62, 0.36, 0.2) * across * streak * along * smoothstep(0.02, 0.5, vW.y) * uK, 1.0); }`;
export const sunShafts = (scene: THREE.Scene) => {
  const geo = new THREE.PlaneGeometry(1, 1, 1, 24); geo.translate(0, 0.5, 0);
  const beams: { a: THREE.Vector3; b: THREE.Vector3; u: Record<string, THREE.IUniform>; k: number }[] = [];
  const r = rng(5);
  for (const z of WINZ) for (const [dz, y, w, k] of [[-0.3, 3.95, 0.22, 0.75], [0.25, 3.3, 0.36, 0.5], [0.0, 2.4, 0.16, 0.55]]) {
    const a = new THREE.Vector3(-4.75, y, z + dz), b = a.clone().addScaledVector(SUN, -y / SUN.y);
    const u = { uA: { value: a }, uB: { value: b }, uW0: { value: w }, uW1: { value: w * 2.4 }, uTime: { value: 0 }, uK: { value: k }, uSeed: { value: beams.length * 7.3 } };
    const me = new THREE.Mesh(geo, new THREE.ShaderMaterial({ uniforms: u, vertexShader: VERT, fragmentShader: FRAG, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide }));
    me.frustumCulled = false; scene.add(me); beams.push({ a, b, u, k });
  }
  const mote = softTex("rgba(255,225,190,1)", "rgba(255,200,150,0)");
  const dust = Array.from({ length: 220 }, () => {
    const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: mote, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending }));
    s.scale.setScalar(0.008 + r() * r() * 0.022); scene.add(s);
    const b = beams[Math.floor(r() * 9)];
    const p = b.a.clone().lerp(b.b, 0.25 + r() * 0.65).add(new THREE.Vector3((r() - 0.5) * 0.6, (r() - 0.5) * 0.5, (r() - 0.5) * 0.5));
    return { s, p, a: r() * 6.28, v: 0.4 + r(), o: 0.3 + r() * 0.6 };
  });
  return (T: number) => {
    for (const b of beams) { b.u.uTime.value = T; b.u.uK.value = b.k * (1 + 0.1 * Math.sin(T * 0.9 + (b.u.uSeed.value as number))); }
    for (const { s, p, a, v, o } of dust) {
      const ph = (((T * v * 0.09 + a / 6.28) % 1) + 1) % 1;
      s.position.set(p.x + (ph - 0.5) * 0.3 + 0.04 * Math.sin(T * v + a), p.y - (ph - 0.5) * 0.25 + 0.03 * Math.sin(T * 0.8 * v + a * 2), p.z + 0.03 * Math.sin(T * 0.6 + a));
      s.material.opacity = o * Math.sin(Math.PI * ph) * (0.7 + 0.3 * Math.sin(T * 2.4 * v + a));
    }
  };
};
export const polish = (scene: THREE.Scene) => {
  const uniforms = { tMirror: { value: null as THREE.Texture | null }, texMatrix: { value: new THREE.Matrix4() } };
  const water = new THREE.Mesh(new THREE.PlaneGeometry(10, 11.4).rotateX(-Math.PI / 2), new THREE.ShaderMaterial({
    uniforms, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
    vertexShader: "uniform mat4 texMatrix; varying vec4 vM; varying vec3 vW; void main(){ vec4 w = modelMatrix * vec4(position, 1.0); vW = w.xyz; vM = texMatrix * w; gl_Position = projectionMatrix * viewMatrix * w; }",
    fragmentShader: `uniform sampler2D tMirror; varying vec4 vM; varying vec3 vW;
    void main(){
      vec2 uv = vM.xy / vM.w; vec3 c = vec3(0.0);
      for (int i = 0; i < 16; i++) { float t = sqrt((float(i) + 0.5) / 16.0), a = float(i) * 2.39996; c += texture2D(tMirror, uv + vec2(cos(a) * 1.0, sin(a) * 0.56) * t * 0.009).rgb; }
      float f = pow(1.0 - clamp(normalize(cameraPosition - vW).y, 0.0, 1.0), 3.0);
      gl_FragColor = vec4(min(c / 16.0, vec3(2.0)) * (0.05 + 0.4 * f), 1.0); }`,
  }));
  water.position.set(0.1, 0.003, 2.3); water.renderOrder = -1; scene.add(water);
  return { water, uniforms };
};
