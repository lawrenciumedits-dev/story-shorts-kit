import * as THREE from "three";
import { rng } from "../../../../../engine/paint";
import { softTex } from "../../../../../real/scene";
import { K } from "../../../../actor";
import { ActorState } from "../../../../types";
import { Set3 } from "./common";
import { GAPS, WIN } from "./barn-shell";
export const MOON = new THREE.Vector3(-0.52, 0.56, -0.65).normalize();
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
  float x = vQ.x * 2.0; // -1..1 across
  float across = exp(-x * x * 3.2) * smoothstep(1.0, 0.7, abs(x));
  float streak = 0.55 + 0.6 * n1(x * 4.0 + uSeed + uTime * 0.11) + 0.25 * n1(x * 11.0 - uSeed - uTime * 0.19);
  float along = smoothstep(0.0, 0.06, vQ.y) * (1.0 - smoothstep(0.35, 1.0, vQ.y));
  float floorFade = smoothstep(0.02, 0.45, vW.y);
  gl_FragColor = vec4(vec3(0.11, 0.22, 0.50) * across * streak * along * floorFade * uK, 1.0); }`;
export const moonbeams = (scene: THREE.Scene) => {
  const geo = new THREE.PlaneGeometry(1, 1, 1, 24); geo.translate(0, 0.5, 0);
  const dir = MOON.clone().negate();
  const beams: { a: THREE.Vector3; b: THREE.Vector3; u: Record<string, THREE.IUniform>; k: number }[] = [];
  const beam = (a: THREE.Vector3, w0: number, w1: number, k: number) => {
    const reach = a.x < 0.6 ? Math.max(1.4, (0.4 - a.x) / dir.x) : 7;
    const b = a.clone().addScaledVector(dir, Math.min(reach, a.y / -dir.y));
    const u = { uA: { value: a }, uB: { value: b }, uW0: { value: w0 }, uW1: { value: w1 }, uTime: { value: 0 }, uK: { value: k }, uSeed: { value: beams.length * 7.3 } };
    const me = new THREE.Mesh(geo, new THREE.ShaderMaterial({ uniforms: u, vertexShader: VERT, fragmentShader: FRAG, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide }));
    me.frustumCulled = false; scene.add(me); beams.push({ a, b, u, k });
  };
  const wx = (WIN.x0 + WIN.x1) / 2, wy = (WIN.y0 + WIN.y1) / 2;
  beam(new THREE.Vector3(wx, wy, -3.34), 0.5, 1.1, 0.4);
  beam(new THREE.Vector3(wx + 0.13, wy + 0.1, -3.34), 0.14, 0.3, 0.35);
  for (const g of GAPS) beam(new THREE.Vector3(...g.p), 0.11, 0.34, 0.3 * g.k);
  for (const [y, z, k] of [[3.7, -2.4, 0.32], [2.3, -1.5, 0.2], [3.4, -0.3, 0.22]]) beam(new THREE.Vector3(-2.68, y, z), 0.16, 0.46, k);
  const r = rng(5), mote = softTex("rgba(190,215,255,1)", "rgba(150,190,255,0)"), warm = softTex("rgba(255,205,130,1)", "rgba(255,190,100,0)");
  const dust = Array.from({ length: 230 }, (_, i) => {
    const lamp = i >= 180, s = new THREE.Sprite(new THREE.SpriteMaterial({ map: lamp ? warm : mote, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, opacity: 0.5 }));
    s.scale.setScalar(0.008 + r() * r() * 0.022); scene.add(s);
    const b = beams[r() < 0.45 ? 0 : Math.floor(r() * beams.length)];
    const p = lamp ? new THREE.Vector3(-0.9 + r() * 2.1, 1.3 + r() * 2.2, -1.6 + r() * 1.3) : b.a.clone().lerp(b.b, 0.08 + r() * 0.65).add(new THREE.Vector3((r() - 0.5) * 0.5, (r() - 0.5) * 0.4, (r() - 0.5) * 0.3));
    return { s, p, a: r() * 6.28, v: 0.4 + r(), o: 0.3 + r() * 0.6 };
  });
  return (T: number) => {
    for (const b of beams) { b.u.uTime.value = T; b.u.uK.value = b.k * (1 + 0.07 * Math.sin(T * 0.9 + (b.u.uSeed.value as number))); }
    for (const { s, p, a, v, o } of dust) {
      const ph = (((T * v * 0.09 + a / 6.28) % 1) + 1) % 1;
      s.position.set(p.x + (ph - 0.5) * 0.3 + 0.04 * Math.sin(T * v + a), p.y - (ph - 0.5) * 0.3 + 0.03 * Math.sin(T * 0.8 * v + a * 2), p.z + 0.03 * Math.sin(T * 0.6 + a));
      s.material.opacity = o * Math.sin(Math.PI * ph) * (0.7 + 0.3 * Math.sin(T * 2.4 * v + a));
    }
  };
};
export const barnShadows = (lean: number, fall: number) => {
  const c = document.createElement("canvas"); c.width = 768; c.height = 1152;
  const m = c.getContext("2d")!; m.fillStyle = "#000"; m.fillRect(0, 0, c.width, c.height);
  const map = new THREE.CanvasTexture(c);
  const viewProj = new THREE.Matrix4().set(1 / 6, 0, 0, 0, 0, 0, -1 / 9, 0, 0, 0, 0, 0, 0, 0, 0, 1);
  const ppm = c.width / 12, px = (x: number, z: number) => [(x + 6) * ppm, (z + 9) * ppm];
  const draw: Set3["shade"] = (list: { a: ActorState; actor: Parameters<Set3["shade"]>[0][number]["actor"] }[]) => {
    m.setTransform(1, 0, 0, 1, 0, 0); m.filter = "none"; m.globalAlpha = 1; m.fillStyle = "#000"; m.fillRect(0, 0, c.width, c.height);
    for (const { a, actor } of list) {
      const s = K * (a.s ?? 1), ry = actor.card.rotation.y, lift = Math.max(0, (a.y ?? 0.022) - 0.022), res = actor.canvas.width / (actor.box[2] - actor.box[0]);
      const u0 = actor.box[0], v0 = actor.box[1], du = s * Math.cos(ry), dz = -s * Math.sin(ry);
      const [ox, oy] = px(a.x + u0 * du - (v0 * s - lift) * lean, a.z + u0 * dz + (-v0 * s + lift) * fall);
      m.setTransform((du * ppm) / res, (dz * ppm) / res, (-s * lean * ppm) / res, (-s * fall * ppm) / res, ox, oy);
      m.filter = "brightness(0) invert(1) blur(3px)"; m.globalAlpha = lift > 0.4 ? 0.5 : 0.85;
      m.drawImage(actor.canvas, 0, 0);
      m.setTransform(1, 0, 0, 1, 0, 0); m.filter = "none"; m.globalAlpha = 1 / (1 + lift * 2.5);
      const [fx, fz] = px(a.x, a.z), rr = 0.24 * ppm, gr = m.createRadialGradient(0, 0, 0, 0, 0, rr);
      gr.addColorStop(0, "#fff"); gr.addColorStop(0.5, "rgba(255,255,255,0.8)"); gr.addColorStop(1, "rgba(255,255,255,0)");
      m.save(); m.translate(fx, fz); m.scale(1.1, 0.5); m.fillStyle = gr; m.fillRect(-rr, -rr, 2 * rr, 2 * rr); m.restore();
    }
    map.needsUpdate = true;
  };
  return { map, viewProj, draw };
};
