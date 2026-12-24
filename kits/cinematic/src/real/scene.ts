// Picture 1 with realistic light: a stone house seen at an angle, its blue door, a wet cobbled lane running away
// behind to a church tower, under a broken evening sky.
import * as THREE from "three";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import { rng } from "../engine/paint";
import { RealScene } from "./pipeline";
import { stoneMaps, woodMaps, wetMaps, Maps } from "./textures";

export const SUN = new THREE.Vector3(-0.68, 0.34, -0.66).normalize();
export const CAM = { pos: new THREE.Vector3(0, 0.8, 3.9), pitch: Math.atan(100 / 1844), roll: (2.4 * Math.PI) / 180, fov: 55 };

type V3 = [number, number, number];
const WATER_Y = 0.012;

// ------------------------------------------------------------------ noise
const h3 = (x: number, y: number, z: number) => { const s = Math.sin(x * 127.1 + y * 311.7 + z * 74.7) * 43758.5453; return s - Math.floor(s); };
const n3 = (x: number, y: number, z: number) => {
  const x0 = Math.floor(x), y0 = Math.floor(y), z0 = Math.floor(z), s = (t: number) => t * t * (3 - 2 * t), l = (a: number, b: number, t: number) => a + (b - a) * t;
  const tx = s(x - x0), ty = s(y - y0), tz = s(z - z0);
  const c = (i: number, j: number, k: number) => h3(x0 + i, y0 + j, z0 + k);
  return l(l(l(c(0, 0, 0), c(1, 0, 0), tx), l(c(0, 1, 0), c(1, 1, 0), tx), ty), l(l(c(0, 0, 1), c(1, 0, 1), tx), l(c(0, 1, 1), c(1, 1, 1), tx), ty), tz);
};
export const n2 = (x: number, z: number) => n3(x, 0.37, z);

/** bevelled block with a roughened, chipped surface */
export const chipped = (w: number, h: number, d: number, bevel: number, amp: number, seed: number, seg = 7) => {
  const g = new RoundedBoxGeometry(w, h, d, seg, Math.min(bevel, w / 2.2, h / 2.2, d / 2.2));
  const p = g.attributes.position as THREE.BufferAttribute, n = g.attributes.normal as THREE.BufferAttribute;
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i), y = p.getY(i), z = p.getZ(i);
    const k = (n3(x * 9 + seed, y * 9, z * 9) - 0.5) * 2 * amp + (n3(x * 23 + seed, y * 23, z * 23) - 0.5) * amp * 0.8 - Math.max(0, n3(x * 5, y * 5 + seed, z * 5) - 0.68) * amp * 4;
    p.setXYZ(i, x + n.getX(i) * k, y + n.getY(i) * k, z + n.getZ(i) * k);
  }
  g.computeVertexNormals();
  return g;
};

export const put = (p: THREE.Object3D, geo: THREE.BufferGeometry, m: THREE.Material, pos: V3, o: { cast?: boolean; ry?: number; rx?: number; rz?: number } = {}) => {
  const me = new THREE.Mesh(geo, m);
  me.position.set(...pos); me.rotation.set(o.rx ?? 0, o.ry ?? 0, o.rz ?? 0);
  me.castShadow = o.cast ?? true; me.receiveShadow = true; p.add(me);
  return me;
};
export const box = (p: THREE.Object3D, m: THREE.Material, w: number, h: number, d: number, pos: V3, o: Parameters<typeof put>[4] = {}) =>
  put(p, new RoundedBoxGeometry(w, h, d, 2, Math.min(0.02, w / 3, h / 3, d / 3)), m, pos, o);
export const cyl = (p: THREE.Object3D, m: THREE.Material, r0: number, r1: number, h: number, pos: V3, o: Parameters<typeof put>[4] = {}, seg = 24) =>
  put(p, new THREE.CylinderGeometry(r0, r1, h, seg), m, pos, o);
export const rod = (p: THREE.Object3D, m: THREE.Material, a: V3, b: V3, r: number) => {
  const va = new THREE.Vector3(...a), d = new THREE.Vector3(...b).sub(va);
  const o = put(p, new THREE.CylinderGeometry(r, r, d.length(), 10), m, va.clone().addScaledVector(d, 0.5).toArray() as V3);
  o.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.normalize());
  return o;
};

export const pbr = (color: string, maps: Maps | null, o: THREE.MeshStandardMaterialParameters = {}) =>
  new THREE.MeshStandardMaterial({ color, map: maps?.map ?? null, normalMap: maps?.normalMap ?? null, roughness: 0.9, metalness: 0, ...o });

export const softTex = (inner: string, outer: string) => {
  const c = document.createElement("canvas"); c.width = c.height = 128;
  const g = c.getContext("2d")!, gr = g.createRadialGradient(64, 64, 0, 64, 64, 64);
  gr.addColorStop(0, inner); gr.addColorStop(1, outer); g.fillStyle = gr; g.fillRect(0, 0, 128, 128);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
};

// ------------------------------------------------------------------ sky
const SKY_FRAG = `uniform float uFill; uniform float uNight; uniform vec3 uTint; uniform float uTime; uniform vec3 sunDir; varying vec3 vP;
float hash(vec2 p){ p = fract(p * vec2(123.34, 345.45)); p += dot(p, p + 34.345); return fract(p.x * p.y); }
float noise(vec2 p){ vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f);
  return mix(mix(hash(i), hash(i + vec2(1, 0)), f.x), mix(hash(i + vec2(0, 1)), hash(i + vec2(1, 1)), f.x), f.y); }
float fbm(vec2 p){ float a = 0.5, s = 0.0; for (int i = 0; i < 6; i++) { s += a * noise(p); p = mat2(1.7, 1.2, -1.2, 1.7) * p + 3.1; a *= 0.52; } return s; }
void main(){
  vec3 d = normalize(vP);
  float h = max(d.y, 0.0);
  float near = max(dot(normalize(vec3(d.x, 0.0, d.z)), normalize(vec3(sunDir.x, 0.0, sunDir.z))), 0.0);
  float s = max(dot(d, sunDir), 0.0);
  vec3 horizon = mix(vec3(0.52, 0.50, 0.60), vec3(1.55, 0.80, 0.30), pow(near, 2.0));
  vec3 c = mix(horizon, vec3(0.20, 0.36, 0.72), smoothstep(0.0, 0.22, h));
  c = mix(c, vec3(0.04, 0.11, 0.36), smoothstep(0.2, 0.75, h));
  c += vec3(1.3, 0.72, 0.28) * pow(s, 12.0) * 0.7 + vec3(3.0, 2.2, 1.2) * pow(s, 700.0);
  // broken clouds on a flat layer overhead
  vec2 q = d.xz / (d.y + 0.10) * vec2(0.85, 1.5) + vec2(0.011, 0.004) * uTime;
  vec2 w = q + vec2(fbm(q * 1.3 + 7.0), fbm(q * 1.3 + 19.0)) * 0.9;
  float n = fbm(w * 1.15);
  float cover = smoothstep(0.47, 0.70, n) * smoothstep(0.015, 0.08, d.y);
  float toSun = fbm((w + normalize(sunDir.xz - d.xz) * 0.16) * 1.15);
  float edge = clamp((n - toSun) * 5.0 + 0.35, 0.0, 1.0);
  vec3 lit = mix(vec3(0.95, 0.72, 0.68), vec3(2.0, 1.15, 0.45), pow(near, 1.5));
  vec3 shade = mix(vec3(0.16, 0.18, 0.34), vec3(0.45, 0.24, 0.26), pow(near, 3.0));
  vec3 cloud = mix(shade, lit, edge * (1.0 - smoothstep(0.66, 0.95, n) * 0.6));
  c = mix(c, cloud, cover * 0.95);
  if (uFill > 0.0) { // carry the cloud cover on up to the top of the frame
    float hi = fbm(d.xz * vec2(5.0, 8.0) / (d.y * 0.5 + 0.7) + 4.0);
    c = mix(c, mix(vec3(0.55, 0.50, 0.75), vec3(1.2, 0.95, 0.95), smoothstep(0.45, 0.75, hi)), smoothstep(0.34, 0.68, hi) * smoothstep(0.12, 0.45, d.y) * 0.85 * uFill);
  }
  if (d.y < 0.0) c = mix(c, vec3(0.16, 0.12, 0.11), smoothstep(0.0, -0.15, d.y));
  vec3 o = c * uTint;
  if (uNight > 0.0) { // stars and a low moon
    vec3 p = d * 170.0; vec3 id = floor(p);
    float h1 = hash(id.xy + id.z * 17.31), star = step(0.982, h1) * smoothstep(0.32, 0.05, length(fract(p) - 0.5));
    float clear = (1.0 - cover * 0.85) * smoothstep(0.0, 0.06, d.y);
    o += uNight * clear * star * vec3(0.8, 0.9, 1.25) * (0.5 + 2.5 * fract(h1 * 91.7));
    float m = distance(d, normalize(vec3(-0.2, 0.085, -0.97)));
    o += uNight * (vec3(0.9, 1.05, 1.35) * smoothstep(0.022, 0.0185, m) * (0.82 + 0.18 * noise(d.xy * 260.0)) + vec3(0.10, 0.15, 0.3) * exp(-m * 11.0));
  }
  gl_FragColor = vec4(o, 1.0);
}`;
export const skyMesh = (sunDir = SUN) => {
  const m = new THREE.ShaderMaterial({ side: THREE.BackSide, depthWrite: false, fog: false, toneMapped: false, uniforms: { sunDir: { value: sunDir }, uTime: { value: 0 }, uTint: { value: new THREE.Vector3(1, 1, 1) }, uFill: { value: 0 }, uNight: { value: 0 } },
    vertexShader: "varying vec3 vP; void main(){ vP = position; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }", fragmentShader: SKY_FRAG });
  const s = new THREE.Mesh(new THREE.SphereGeometry(90, 64, 48), m);
  s.renderOrder = -10; s.name = "sky"; s.frustumCulled = false;
  return s;
};

// ------------------------------------------------------------------ house wall
// wall frame: u runs along the wall from its far corner toward the camera, v is out toward the lane, y up
const DIR = new THREE.Vector3(0.5, 0, 0.866).normalize();
const WALL_X = (z: number) => 1.40 + (DIR.x / DIR.z) * z;
const FAR_Z = -2.35, NEAR_Z = 0.9, EAVE = 3.25;
const wallGroup = () => {
  const g = new THREE.Group();
  g.position.set(WALL_X(FAR_Z), 0, FAR_Z);
  g.rotation.y = Math.atan2(-DIR.z, DIR.x); // local +x -> DIR, local +z -> toward the lane
  return g;
};
/** distance along the wall of world depth z */
const U = (z: number) => (z - FAR_Z) / DIR.z;

const house = (root: THREE.Object3D) => {
  const w = wallGroup(); root.add(w);
  const r = rng(11);
  const stone = [stoneMaps(3), stoneMaps(8), stoneMaps(13)];
  const tints = ["#c9b79d", "#b9a58c", "#d3c2a6", "#a8957f", "#c2a98b"];
  const mats = tints.flatMap((c) => stone.map((s) => pbr(c, s, { normalScale: new THREE.Vector2(1.3, 1.3), roughness: 0.86 })));
  const L = U(NEAR_Z);
  const du0 = U(-1.52), du1 = U(-0.50), DH = 2.16; // door opening
  // mortar, deep behind the faces so the joints throw shadows
  const mortar = pbr("#6e5f55", stoneMaps(21), { roughness: 1 });
  box(w, mortar, du0 - 0.12, EAVE, 0.3, [(du0 - 0.12) / 2, EAVE / 2, -0.22]);
  box(w, mortar, L - du1 - 0.12, EAVE, 0.3, [du1 + 0.12 + (L - du1 - 0.12) / 2, EAVE / 2, -0.22]);
  box(w, mortar, du1 - du0 + 0.3, EAVE - DH, 0.3, [(du0 + du1) / 2, DH + (EAVE - DH) / 2, -0.22]);
  let y = 0;
  for (let j = 0; y < EAVE - 0.05; j++) {
    const ch = Math.min(0.24 + r() * 0.08, EAVE - y);
    let u = 0, first = true;
    while (u < L - 0.02) {
      let len = first && j % 2 ? 0.22 : 0.34 + r() * 0.34;
      first = false; len = Math.min(len, L - u);
      const a = u, b = u + len; u = b;
      const parts: [number, number][] = [];
      const f0 = du0 - 0.16, f1 = du1 + 0.16;
      if (y < DH + 0.2 && a < f1 && b > f0) { if (f0 - a > 0.08) parts.push([a, f0]); if (b - f1 > 0.08) parts.push([f1, b]); }
      else parts.push([a, b]);
      for (const [p, q] of parts) {
        const depth = 0.16 + r() * 0.035;
        put(w, chipped(q - p - 0.022, ch - 0.022, depth, 0.028, 0.009, r() * 99), mats[Math.floor(r() * mats.length)], [(p + q) / 2, y + ch / 2, -0.08 + (depth - 0.16) / 2]);
      }
    }
    y += ch;
  }
  // corner quoins at the far end
  for (let j = 0; j < 11; j++) put(w, chipped(j % 2 ? 0.34 : 0.22, 0.27, 0.34, 0.035, 0.01, j), mats[(j * 4) % mats.length], [j % 2 ? 0.12 : 0.07, 0.15 + j * 0.29, -0.12]);
  // door frame, lintel, step
  const dressed = pbr("#dccbae", stoneMaps(31), { roughness: 0.78, normalScale: new THREE.Vector2(0.8, 0.8) });
  for (const u of [du0 - 0.085, du1 + 0.085]) for (let i = 0; i < 5; i++) put(w, chipped(0.17, DH / 5 - 0.012, 0.27, 0.02, 0.006, i + u * 7), dressed, [u, (i + 0.5) * (DH / 5), -0.05]);
  put(w, chipped(du1 - du0 + 0.5, 0.21, 0.3, 0.025, 0.007, 5), dressed, [(du0 + du1) / 2, DH + 0.105, -0.035]);
  put(w, chipped(du1 - du0 + 0.56, 0.11, 0.5, 0.035, 0.008, 9, 10), dressed, [(du0 + du1) / 2, 0.05, 0.08]);
  // the door: planked leaf with four moulded panels, set back
  const paintW = woodMaps(41, [46, 112, 178]), dark = woodMaps(47, [30, 76, 128]);
  const leaf = pbr("#ffffff", paintW, { roughness: 1, roughnessMap: paintW.roughnessMap, normalScale: new THREE.Vector2(0.3, 0.3), envMapIntensity: 0.32 });
  const sunk = pbr("#ffffff", dark, { roughness: 1, roughnessMap: dark.roughnessMap });
  const dw = du1 - du0, cu = (du0 + du1) / 2, y0 = 0.1, dh = DH - y0;
  box(w, pbr("#0e1420", null), dw + 0.02, dh, 0.02, [cu, y0 + dh / 2, -0.2]);
  const hinge = new THREE.Group(); hinge.position.set(du0, 0, -0.165); hinge.name = "doorhinge"; w.add(hinge);
  const lf = new THREE.Group(); lf.position.set(-du0, 0, 0.165); lf.name = "doorleaf"; hinge.add(lf); // children keep wall coordinates
  for (let i = 0; i < 5; i++) box(lf, leaf, dw / 5 - 0.006, dh - 0.01, 0.05, [du0 + (i + 0.5) * (dw / 5), y0 + dh / 2, -0.165]);
  for (const i of [0, 1]) for (const [py, ph] of [[y0 + 0.41, 0.54], [y0 + 1.47, 0.98]] as const) {
    const px = cu + (i - 0.5) * (dw / 2 - 0.03), pw = dw / 2 - 0.14;
    box(lf, sunk, pw, ph, 0.02, [px, py, -0.137]);
    for (const s of [-1, 1]) { box(lf, leaf, pw + 0.07, 0.045, 0.05, [px, py + (s * ph) / 2, -0.12]); box(lf, leaf, 0.045, ph + 0.02, 0.05, [px + (s * pw) / 2, py, -0.12]); }
    box(lf, leaf, pw - 0.1, ph - 0.1, 0.035, [px, py, -0.125]);
  }
  const brass = new THREE.MeshPhysicalMaterial({ color: "#d9a441", metalness: 1, roughness: 0.22, clearcoat: 0.6, clearcoatRoughness: 0.2, envMapIntensity: 3.0, emissive: "#3a2204" });
  const ku = du1 - 0.13;
  cyl(lf, brass, 0.052, 0.058, 0.02, [ku, 1.0, -0.13], { rx: Math.PI / 2 }, 32);
  cyl(lf, brass, 0.014, 0.014, 0.06, [ku, 1.0, -0.095], { rx: Math.PI / 2 }, 12);
  put(lf, new THREE.SphereGeometry(0.043, 32, 24), brass, [ku, 1.0, -0.055]);
  box(lf, brass, 0.3, 0.075, 0.03, [cu, 1.04, -0.12]);
  box(lf, pbr("#100a06", null), 0.22, 0.018, 0.012, [cu, 1.04, -0.1]);
  // eaves and tiled roof edge
  const tile = [pbr("#a8503a", stoneMaps(51), { roughness: 0.62 }), pbr("#8f3f30", stoneMaps(52), { roughness: 0.7 }), pbr("#b96544", stoneMaps(53), { roughness: 0.6 })];
  const timber = pbr("#6b4a34", woodMaps(57, [150, 110, 80]));
  box(w, timber, L + 0.2, 0.09, 0.3, [L / 2, EAVE + 0.02, 0.02]);
  const tg = new THREE.CylinderGeometry(0.075, 0.085, 0.42, 14, 1, false);
  for (let row = 0; row < 3; row++) for (let i = 0; i < L / 0.15 + 1; i++)
    put(w, tg, tile[(i * 2 + row) % 3], [i * 0.15, EAVE + 0.11 + row * 0.19, 0.17 - row * 0.3], { rx: 1.02 });
  // gable end wall facing the far street
  box(w, pbr("#b3a08a", stoneMaps(61), { normalScale: new THREE.Vector2(2, 2) }), 0.14, EAVE, 1.8, [0.0, EAVE / 2, -1.15]);

  // warm lantern beside the door
  const iron = pbr("#1c1a1c", null, { metalness: 0.8, roughness: 0.4 });
  const lu = du0 - 0.3, ly = 1.86;
  box(w, iron, 0.09, 0.2, 0.025, [lu, ly + 0.06, 0.012]);
  rod(w, iron, [lu, ly + 0.12, 0.02], [lu, ly + 0.2, 0.19], 0.012);
  cyl(w, iron, 0.02, 0.09, 0.07, [lu, ly + 0.14, 0.19]);
  cyl(w, iron, 0.055, 0.04, 0.03, [lu, ly - 0.09, 0.19]);
  cyl(w, new THREE.MeshBasicMaterial({ color: new THREE.Color(5.0, 2.6, 0.8), toneMapped: false }), 0.052, 0.04, 0.17, [lu, ly + 0.02, 0.19], { cast: false }, 6).name = "flame";
  for (let i = 0; i < 6; i++) { const a = (i / 6) * Math.PI * 2; rod(w, iron, [lu + Math.cos(a) * 0.043, ly - 0.08, 0.19 + Math.sin(a) * 0.043], [lu + Math.cos(a) * 0.058, ly + 0.11, 0.19 + Math.sin(a) * 0.058], 0.0045); }
  const lamp = new THREE.PointLight("#ff9a3a", 2.4, 3.6, 2); lamp.position.set(lu, ly, 0.27); lamp.name = "lamp"; w.add(lamp);
  const halo = new THREE.Sprite(new THREE.SpriteMaterial({ map: softTex("rgba(255,170,70,0.55)", "rgba(255,120,30,0)"), blending: THREE.AdditiveBlending, depthWrite: false, transparent: true }));
  halo.position.set(lu, ly + 0.01, 0.26); halo.scale.setScalar(0.62); halo.name = "halo"; w.add(halo);

  // hanging sign: a brass key on a dark board, big and close at the upper right
  const su = U(-0.38), sy = 2.36;
  rod(w, iron, [su, sy + 0.24, 0], [su, sy + 0.24, 0.56], 0.016);
  rod(w, iron, [su, sy + 0.5, 0], [su, sy + 0.25, 0.4], 0.009);
  const swingSign = new THREE.Group(); swingSign.position.set(su, sy + 0.24, 0.34); swingSign.name = "signpivot"; w.add(swingSign); // turns about the bar
  for (const x of [-0.16, 0.16]) { const du = x * Math.cos(Math.PI / 2 - 0.55), dv = -x * Math.sin(Math.PI / 2 - 0.55); rod(swingSign, iron, [0, 0, dv], [du, -0.1, dv], 0.005); }
  const sign = new THREE.Group(); sign.position.set(0, -0.27, 0); sign.rotation.y = Math.PI / 2 - 0.55; swingSign.add(sign);
  box(sign, pbr("#20545a", woodMaps(63, [190, 190, 190])), 0.42, 0.34, 0.035, [0, 0, 0]);
  const gilt = pbr("#8a6526", null, { metalness: 0.55, roughness: 0.7, envMapIntensity: 0.5 });
  for (const s of [-1, 1]) { box(sign, gilt, 0.44, 0.018, 0.045, [0, s * 0.17, 0]); box(sign, gilt, 0.018, 0.35, 0.045, [s * 0.21, 0, 0]); }
  put(sign, new THREE.TorusGeometry(0.058, 0.02, 14, 32), brass, [-0.085, 0, 0.035]);
  box(sign, brass, 0.19, 0.035, 0.025, [0.06, 0, 0.035]);
  for (const x of [0.1, 0.14]) box(sign, brass, 0.026, 0.055, 0.025, [x, -0.035, 0.035]);

  // window with shutters and flower box further along, and ivy on the far corner
  const wu = 0.42;
  box(w, pbr("#1a2438", null, { roughness: 0.08, metalness: 0.6, envMapIntensity: 1.6 }), 0.42, 0.6, 0.02, [wu, 1.48, 0.012]);
  for (const [bw, bh, x, yy] of [[0.52, 0.06, wu, 1.81], [0.56, 0.08, wu, 1.14], [0.05, 0.62, wu - 0.23, 1.48], [0.05, 0.62, wu + 0.23, 1.48], [0.025, 0.6, wu, 1.48], [0.42, 0.025, wu, 1.52]] as const) box(w, dressed, bw, bh, 0.07, [x, yy, 0.025]);
  const shut = pbr("#ffffff", woodMaps(71, [70, 128, 110]));
  for (const s of [-1, 1]) { // a framed shutter with louvres
    const x = wu + s * 0.342;
    box(w, shut, 0.112, 0.62, 0.018, [x, 1.48, 0.036]);
    for (const e of [-1, 1]) { box(w, shut, 0.02, 0.62, 0.04, [x + e * 0.046, 1.48, 0.052]); box(w, shut, 0.112, 0.035, 0.04, [x, 1.48 + e * 0.292, 0.052]); }
    for (let i = 0; i < 9; i++) box(w, shut, 0.076, 0.034, 0.016, [x, 1.25 + i * 0.0575, 0.052], { rx: 0.6 });
    for (const y of [1.3, 1.66]) box(w, iron, 0.075, 0.016, 0.012, [x + s * 0.012, y, 0.076]);
  }
  box(w, timber, 0.56, 0.11, 0.13, [wu, 1.05, 0.08]);
  for (let i = 0; i < 70; i++) put(w, new THREE.IcosahedronGeometry(0.022 + r() * 0.02, 0), pbr(["#4e6b2c", "#6c8a36", "#c3402f", "#4e6b2c"][i % 4], null), [wu - 0.26 + r() * 0.52, 1.12 + r() * 0.09, 0.09 + r() * 0.07]);
  const leafGeo = new THREE.IcosahedronGeometry(1, 0);
  const leaves = ["#3f5a26", "#5a7a30", "#728c38"].map((c) => pbr(c, null, { roughness: 0.6 }));
  for (let i = 0; i < 260; i++) {
    const h = r() * 2.9, u = r() * r() * (0.12 + h * 0.08);
    const l = put(w, leafGeo, leaves[i % 3], [u - 0.02, h, 0.015 + r() * 0.06], { rx: r() * 3, ry: r() * 3, rz: r() * 3 });
    l.scale.set(0.028 + r() * 0.022, 0.008, 0.024 + r() * 0.02);
  }
};

// ------------------------------------------------------------------ ground
const PUDDLES: [number, number, number, number][] = [ // x, z, radius x, radius z
  [-1.3, 0.3, 0.42, 0.6], [-1.05, -1.5, 0.55, 0.9], [-0.5, -4.2, 0.6, 1.3], [-1.9, 0.0, 0.5, 0.7],
];
const wetness = (x: number, z: number) => {
  let m = 0;
  for (const [px, pz, rx, rz] of PUDDLES) {
    const d = Math.hypot((x - px) / rx, (z - pz) / rz) + (n2(x * 4.3, z * 4.3) - 0.5) * 0.9 + (n2(x * 11, z * 11) - 0.5) * 0.3;
    m = Math.max(m, Math.min(1, Math.max(0, (1.1 - d) * 2.6)));
  }
  return m;
};

const inFlags = (x: number, z: number, pad: number) => Math.hypot((x + 0.22) / (1.15 + pad), (z - 0.95) / (1.0 + pad)) < 1;

const WATER_VERT = `uniform mat4 texMatrix; varying vec4 vP; varying vec3 vW;
#include <common>
#include <shadowmap_pars_vertex>
void main(){ vec4 worldPosition = modelMatrix * vec4(position, 1.0); vW = worldPosition.xyz; vP = texMatrix * worldPosition;
  vec3 transformedNormal = normalize(normalMatrix * normal);
  #include <shadowmap_vertex>
  gl_Position = projectionMatrix * viewMatrix * worldPosition; }`;
const WATER_FRAG = `uniform float uTime; uniform sampler2D tMirror; uniform sampler2D tMask; uniform vec4 bounds; varying vec4 vP; varying vec3 vW;
#include <common>
#include <packing>
#include <lights_pars_begin>
#include <shadowmap_pars_fragment>
#include <shadowmask_pars_fragment>
void main(){
  float a = texture2D(tMask, (vW.xz - bounds.xy) / bounds.zw).r;
  if (a < 0.02) discard;
  vec2 rip = vec2(sin(vW.x * 23.0 + vW.z * 9.0 + uTime * 2.1) + sin(vW.z * 41.0 - vW.x * 17.0 - uTime * 2.7), sin(vW.z * 29.0 + vW.x * 13.0 + uTime * 1.7)) * 0.0019;
  vec3 refl = texture2D(tMirror, vP.xy / vP.w + rip).rgb;
  vec3 view = normalize(cameraPosition - vW);
  float f = 0.38 + 0.62 * pow(1.0 - clamp(view.y, 0.0, 1.0), 3.0);
  vec3 mud = vec3(0.028, 0.022, 0.022);
  vec3 c = mix(mud, refl, f) * mix(0.55, 1.0, getShadowMask());
  gl_FragColor = vec4(c, smoothstep(0.02, 0.45, a));
}`;

const ground = (root: THREE.Object3D) => {
  const r = rng(23);
  const wet = [wetMaps(81), wetMaps(85), wetMaps(89)];
  // earth between the stones
  const base = wetMaps(93);
  base.map.repeat.set(70, 70); base.normalMap.repeat.set(70, 70);
  put(root, new THREE.PlaneGeometry(90, 90).rotateX(-Math.PI / 2), pbr("#765c4a", base, { roughness: 0.55, envMapIntensity: 0.5 }), [0, -0.012, -30], { cast: false });

  const tints = ["#b9a598", "#c6b09c", "#a89a97", "#bfab9d", "#b29b8c"].map((c) => new THREE.Color(c));
  const variants = [0, 1, 2].map((v) => chipped(1, 0.7, 1, 0.3, 0.025, v * 31, 7));
  const mats = variants.map((_, v) => pbr("#ffffff", wet[v], { roughness: 1, roughnessMap: wet[v].roughnessMap, envMapIntensity: 0.55, normalScale: new THREE.Vector2(0.16, 0.16) }));
  const inst = variants.map((g, v) => { const m = new THREE.InstancedMesh(g, mats[v], 1500); m.castShadow = true; m.receiveShadow = true; m.count = 0; root.add(m); return m; });
  const d = new THREE.Object3D();
  const S = 0.15; // stone pitch
  for (let row = 0, z = 2.3; z > -7.5; row++, z -= S * 0.86) {
    for (let x = -3.4 + (row % 2) * S * 0.5; x < 2.0; x += S * (1.0 + (r() - 0.5) * 0.14)) {
      if (x > WALL_X(z) - 0.02 && z > FAR_Z && z < NEAR_Z + 0.4) continue;
      const v = Math.floor(r() * 3), m = inst[v];
      if (m.count >= 1500 || inFlags(x, z, 0)) continue;
      const w = wetness(x, z), sx = S * (0.8 + r() * r() * 0.36), sz = S * (0.7 + r() * 0.22), hh = 0.036 + r() * 0.006;
      d.position.set(x + (r() - 0.5) * 0.018, 0.009 + r() * 0.002 - w * 0.03, z + (r() - 0.5) * 0.018);
      d.rotation.set((r() - 0.5) * 0.09, (r() - 0.5) * 0.9, (r() - 0.5) * 0.09);
      d.scale.set(sx, hh, sz); d.updateMatrix();
      m.setMatrixAt(m.count, d.matrix);
      m.setColorAt(m.count, tints[Math.floor(r() * 5)].clone().multiplyScalar((0.88 + r() * 0.26) * (1 - w * 0.45)));
      m.count++;
    }
  }
  // a few worn flagstones where the man stands to the left: one flat stretch, so the shadows read as shapes
  const flag = [0, 1, 2].map((v) => pbr(["#bba696", "#ae9a8e", "#c4b09e"][v], wet[v], { roughness: 1, roughnessMap: wet[v].roughnessMap, envMapIntensity: 0.55, normalScale: new THREE.Vector2(0.12, 0.12) }));
  const slabs = [0, 1, 2].map((v) => chipped(0.318, 0.05, 0.245, 0.014, 0.0035, v * 17, 10));
  for (let row = 0, z = -0.02; z < 2.0; row++, z += 0.256) for (let x = -1.5 + (row % 2) * 0.17; x < 1.1; x += 0.33) {
    if (!inFlags(x, z, 0.12)) continue;
    put(root, slabs[(row * 2 + Math.round(x * 9) + 90) % 3], flag[(row + Math.round(x * 13) + 90) % 3], [x + (r() - 0.5) * 0.02, -0.002 - wetness(x, z) * 0.02 + r() * 0.0015, z], { ry: (r() - 0.5) * 0.12 }).scale.set(0.95 + r() * 0.07, 1, 0.95 + r() * 0.07);
  }
  // farther lane: a flat paved sheet with painted normals is enough
  const far = stoneMaps(97);
  for (const t of [far.map, far.normalMap]) t.repeat.set(8, 40);
  put(root, new THREE.PlaneGeometry(7, 34).rotateX(-Math.PI / 2), pbr("#8a7466", far, { roughness: 0.5, envMapIntensity: 0.7 }), [-1.6, -0.006, -24.4], { cast: false });
  // grit, leaves and grass at the wall foot
  const pebble = new THREE.IcosahedronGeometry(1, 1);
  for (let i = 0; i < 60; i++) {
    const x = -2.2 + r() * 4, z = -1.5 + r() * 3.6;
    if (wetness(x, z) > 0.3) continue;
    const p = put(root, pebble, pbr(["#6a5548", "#a58c74", "#4e4440"][i % 3], null, { roughness: 0.6 }), [x, 0.03, z]);
    p.scale.setScalar(0.006 + r() * r() * 0.02); p.scale.y *= 0.6;
  }
  const blade = new THREE.ConeGeometry(0.008, 1, 4); blade.translate(0, 0.5, 0);
  const greens = ["#566b28", "#78893a", "#4a5e28"].map((c) => pbr(c, null, { roughness: 0.55 }));
  const tufts: [number, number][] = [];
  for (let u = 0.2; u < U(NEAR_Z); u += 0.28 + r() * 0.3) { const z = FAR_Z + u * DIR.z; if (z > -1.6 && z < -0.45) continue; tufts.push([WALL_X(z) - 0.06, z]); }
  tufts.push([-0.98, 1.55], [-1.25, 0.25], [1.05, 1.35]);
  for (const [x, z] of tufts) for (let i = 0; i < 14; i++) {
    const b = put(root, blade, greens[i % 3], [x + (r() - 0.5) * 0.09, 0, z + (r() - 0.5) * 0.09], { rz: (r() - 0.5) * 1.1, rx: (r() - 0.5) * 0.8 });
    b.scale.y = 0.05 + r() * 0.1;
  }
  // puddles
  return waterPlane(root, new THREE.Vector4(-3.5, -7, 6, 10), wetness, WATER_Y);
};

/** mirror-water over `bounds` (x0, z0, width, depth), shown where wet(x, z) > 0 */
export const waterPlane = (root: THREE.Object3D, bounds: THREE.Vector4, wet: (x: number, z: number) => number, y: number) => {
  const mask = document.createElement("canvas"); mask.width = 480; mask.height = 800;
  const mg = mask.getContext("2d")!, img = mg.createImageData(480, 800);
  for (let j = 0; j < 800; j++) for (let i = 0; i < 480; i++) {
    const v = wet(bounds.x + ((i + 0.5) / 480) * bounds.z, bounds.y + ((j + 0.5) / 800) * bounds.w) * 255;
    img.data.set([v, v, v, 255], (j * 480 + i) * 4);
  }
  mg.putImageData(img, 0, 0);
  const tMask = new THREE.CanvasTexture(mask); tMask.flipY = false;
  const uniforms = { ...THREE.UniformsUtils.clone(THREE.UniformsLib.lights), uTime: { value: 0 }, tMirror: { value: null as THREE.Texture | null }, texMatrix: { value: new THREE.Matrix4() }, tMask: { value: tMask }, bounds: { value: bounds } };
  const wm = new THREE.ShaderMaterial({ uniforms, vertexShader: WATER_VERT, fragmentShader: WATER_FRAG, lights: true, transparent: true });
  const water = new THREE.Mesh(new THREE.PlaneGeometry(bounds.z, bounds.w).rotateX(-Math.PI / 2), wm);
  water.position.set(bounds.x + bounds.z / 2, y, bounds.y + bounds.w / 2);
  water.receiveShadow = true; water.renderOrder = 1; root.add(water);
  return { water, uniforms };
};

// ------------------------------------------------------------------ the street behind
const street = (root: THREE.Object3D) => {
  const r = rng(77);
  const walls = ["#d8b48c", "#c99a80", "#e0c9a2", "#b9a6a0", "#cf9170", "#d9bd94"];
  const rough = stoneMaps(101);
  const glass = pbr("#24304a", null, { roughness: 0.06, metalness: 0.7, envMapIntensity: 1.8 });
  const warm = new THREE.MeshBasicMaterial({ color: new THREE.Color(2.4, 1.3, 0.45), toneMapped: false });
  warm.name = "warmwin";
  const trim = pbr("#e8dcc4", null);
  const house = (x: number, z: number, ry: number, w: number, h: number, depth: number, i: number) => {
    const g = new THREE.Group(); g.position.set(x, 0, z); g.rotation.y = ry; root.add(g);
    box(g, pbr(walls[i % 6], rough, { normalScale: new THREE.Vector2(0.6, 0.6) }), w, h, depth, [0, h / 2, 0]);
    // pitched roof, ridge along the frontage, with rows of tiles
    const rise = depth * 0.34, half = depth / 2 + 0.18, len = Math.hypot(half, rise), a = Math.atan2(rise, half);
    const roof = pbr(["#8c4536", "#5f5660", "#9c5638"][i % 3], rough, { roughness: 0.6 });
    for (const s of [-1, 1]) {
      box(g, roof, w + 0.24, 0.09, len, [0, h + rise / 2, (s * half) / 2], { rx: s * a });
      for (let k = 0; k < 7; k++) { const t = (k + 0.5) / 7; box(g, roof, w + 0.26, 0.04, 0.06, [0, h + rise * (1 - t) + 0.055, s * half * t], { rx: s * a }); }
    }
    const gable = new THREE.Shape(); gable.moveTo(-depth / 2, 0); gable.lineTo(depth / 2, 0); gable.lineTo(0, rise * 0.94); gable.closePath();
    for (const s of [-1, 1]) put(g, new THREE.ShapeGeometry(gable), pbr(walls[i % 6], null, { side: THREE.DoubleSide }), [(s * w) / 2, h, 0], { ry: Math.PI / 2 });
    box(g, pbr("#8a5a48", rough), 0.3, 0.75, 0.3, [w * 0.27, h + rise * 0.8, -0.1]);
    cyl(g, pbr("#a85a40", null), 0.07, 0.08, 0.2, [w * 0.27, h + rise * 0.8 + 0.46, -0.1]);
    const cols = Math.max(2, Math.floor(w / 0.85)), shutter = pbr(["#3f6f62", "#8c4a3e", "#46668c"][i % 3], null);
    for (let j = 0; 0.55 + j * 0.95 < h - 0.45; j++) for (let c = 0; c < cols; c++) {
      const wx = (c + 0.5) * (w / cols) - w / 2, wy = 0.75 + j * 0.95, z0 = depth / 2;
      if (j === 0 && c === 0) { box(g, pbr("#5a3a2a", null), 0.46, 1.0, 0.06, [wx, 0.5, z0]); continue; }
      box(g, trim, 0.4, 0.52, 0.05, [wx, wy, z0 + 0.01]);
      box(g, r() < 0.16 ? warm : glass, 0.32, 0.44, 0.05, [wx, wy, z0 + 0.025]);
      box(g, trim, 0.02, 0.44, 0.02, [wx, wy, z0 + 0.06]); box(g, trim, 0.32, 0.02, 0.02, [wx, wy, z0 + 0.06]);
      box(g, trim, 0.46, 0.05, 0.11, [wx, wy - 0.29, z0 + 0.03]);
      for (const s of [-1, 1]) box(g, shutter, 0.15, 0.5, 0.035, [wx + s * 0.29, wy, z0 + 0.03]);
    }
  };
  // right of the lane, set back behind our house
  house(1.0, -5.6, -0.9, 2.6, 2.7, 1.9, 0);
  house(0.25, -9.4, -1.15, 3.0, 3.2, 1.9, 2);
  house(0.2, -13.8, -1.25, 3.4, 2.5, 1.9, 4);
  house(0.1, -18.5, -1.3, 3.2, 3.4, 1.9, 1);
  // left of the lane
  house(-3.9, -8.2, 1.05, 2.7, 2.3, 1.8, 3);
  house(-3.9, -12.2, 1.2, 3.0, 3.1, 1.8, 5);
  house(-4.1, -16.8, 1.3, 3.4, 2.4, 1.8, 1);
  house(-4.6, -21.8, 1.3, 3.4, 3.6, 1.8, 0);
  house(-3.6, -31, 0.3, 4, 3.4, 2, 2);
  house(1.4, -34, -0.2, 4.5, 3.8, 2, 3);
  // church tower closing the view
  const tower = new THREE.Group(); tower.position.set(-2.2, 0, -29); tower.rotation.y = 0.35; root.add(tower);
  const ts = pbr("#c9ac8a", rough, { normalScale: new THREE.Vector2(1.5, 1.5) });
  box(tower, ts, 2.1, 8.2, 2.1, [0, 4.1, 0]);
  for (const y of [3.2, 5.9, 8.2]) box(tower, trim, 2.3, 0.18, 2.3, [0, y, 0]);
  for (const x of [-0.4, 0.4]) { box(tower, pbr("#241c20", null), 0.36, 1.1, 0.1, [x, 7.0, 1.04]); cyl(tower, pbr("#241c20", null), 0.18, 0.18, 0.1, [x, 7.55, 1.04], { rx: Math.PI / 2 }); }
  cyl(tower, trim, 0.56, 0.56, 0.1, [0, 4.6, 1.06], { rx: Math.PI / 2 });
  cyl(tower, pbr("#2a2024", null), 0.46, 0.46, 0.06, [0, 4.6, 1.11], { rx: Math.PI / 2 });
  put(tower, new THREE.ConeGeometry(1.55, 4.2, 4), pbr("#55505e", rough, { roughness: 0.45 }), [0, 10.4, 0], { ry: Math.PI / 4 });
  rod(tower, pbr("#d9a441", null, { metalness: 1, roughness: 0.25 }), [0, 12.4, 0], [0, 13.3, 0], 0.04);
  // washing line across the lane
  const line = new THREE.QuadraticBezierCurve3(new THREE.Vector3(-3.9, 3.75, -7.6), new THREE.Vector3(-1.6, 2.95, -7.3), new THREE.Vector3(0.6, 3.6, -7.0));
  put(root, new THREE.TubeGeometry(line, 40, 0.012, 6), pbr("#4a3a30", null), [0, 0, 0]);
  ["#e8e2d6", "#b8463a", "#e8e2d6", "#4a6c9c", "#e0b04a", "#e8e2d6"].forEach((c, i) => {
    const p = line.getPoint(0.14 + i * 0.145), w = 0.36 + r() * 0.18, h = 0.45 + r() * 0.35;
    const geo = new THREE.PlaneGeometry(w, h, 10, 6);
    const pos = geo.attributes.position as THREE.BufferAttribute;
    for (let k = 0; k < pos.count; k++) { const v = 0.5 - pos.getY(k) / h; pos.setZ(k, Math.sin(pos.getX(k) * 22 + i) * 0.035 * v + v * 0.08); }
    geo.computeVertexNormals(); geo.translate(0, -h / 2, 0); // hangs from the line, so it can sway
    const cloth = put(root, geo, pbr(c, null, { side: THREE.DoubleSide, roughness: 0.8 }), [p.x, p.y, p.z]); cloth.name = "cloth"; cloth.userData.i = i;
  });
  // lane-side clutter: barrels, pots, a low wall
  const oak = pbr("#8a6040", woodMaps(111, [200, 160, 120]));
  for (const [x, z] of [[-1.85, -3.9], [-2.2, -4.45], [-0.1, -5.2]] as const) {
    cyl(root, oak, 0.2, 0.2, 0.55, [x, 0.28, z]);
    for (const y of [0.1, 0.46]) cyl(root, pbr("#2a2426", null, { metalness: 0.7, roughness: 0.4 }), 0.208, 0.208, 0.04, [x, y, z]);
  }
  for (let i = 0; i < 12; i++) put(root, chipped(0.34, 0.42 + r() * 0.08, 0.5, 0.06, 0.015, i), pbr(i % 2 ? "#b09a82" : "#9c8872", stoneMaps(115)), [-2.95 - i * 0.02, 0.22, -0.6 - i * 0.5]);
  // trees behind the far roofs
  const leafy = new THREE.IcosahedronGeometry(1, 2);
  for (const [x, z, s] of [[-9, -24, 1.8], [-7.6, -28, 2.2], [3.5, -27, 2.0], [-5.6, -36, 2.4], [-11, -18, 1.3], [-6.4, -6.5, 0.9]] as const) {
    cyl(root, oak, 0.1 * s, 0.16 * s, 1.9 * s, [x, 0.95 * s, z]);
    for (let i = 0; i < 26; i++) { const b = put(root, leafy, pbr(["#5c6a2c", "#7a7c30", "#48582a"][i % 3], rough), [x + (r() - 0.5) * 1.5 * s, (1.7 + r() * 1.1) * s, z + (r() - 0.5) * s]); b.scale.setScalar((0.2 + r() * 0.24) * s); }
  }
  // chimney smoke
  box(root, pbr("#8a5a48", rough), 0.26, 1.0, 0.26, [-2.85, 2.45, -8.2]);
  const puff = softTex("rgba(150,124,134,0.9)", "rgba(150,124,134,0)");
  for (const [x, y, z] of [[-2.85, 3.15, -8.2], [-0.5, 3.4, -10.5], [-3.8, 3.2, -17]] as const) for (let i = 0; i < 8; i++) {
    const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: puff, transparent: true, depthWrite: false, opacity: 0.95 - i * 0.09 }));
    s.position.set(x + i * i * 0.035 + i * 0.08, y + i * 0.3, z); s.scale.setScalar(0.4 + i * 0.2); s.name = "smoke"; s.userData = { x, y, i }; root.add(s);
  }
  // distant hills
  const hill = pbr("#4a4c66", null, { roughness: 1 });
  for (const [x, s] of [[-22, 9], [-9, 7], [6, 8], [19, 10]] as const) { const m = put(root, new THREE.SphereGeometry(1, 40, 20), hill, [x, -1.5, -53], { cast: false }); m.scale.set(s * 1.8, s * 0.55, 3); }
};

// ------------------------------------------------------------------ near lamp post (left edge)
const lampPost = (root: THREE.Object3D) => {
  const iron = pbr("#1d2026", null, { metalness: 0.7, roughness: 0.32 });
  const x = -0.70, z = 1.55, first = root.children.length;
  const gilt = new THREE.MeshStandardMaterial({ color: "#d9a441", metalness: 1, roughness: 0.25, envMapIntensity: 2.5, emissive: "#4a2a06" });
  const glow = new THREE.MeshBasicMaterial({ color: new THREE.Color(1.5, 0.75, 0.22), toneMapped: false }); glow.name = "warmwin";
  rod(root, glow, [x - 0.036, 0.44, z - 0.012], [x - 0.025, 1.84, z - 0.012], 0.0042);
  rod(root, glow, [x - 0.012, 0.44, z + 0.038], [x - 0.008, 1.84, z + 0.026], 0.0016);
  cyl(root, iron, 0.075, 0.1, 0.14, [x, 0.07, z]);
  cyl(root, iron, 0.045, 0.06, 0.3, [x, 0.29, z]);
  cyl(root, iron, 0.027, 0.04, 1.45, [x, 1.13, z]);
  for (const y of [0.44, 0.9, 1.82]) put(root, new THREE.TorusGeometry(0.04, 0.012, 10, 24), gilt, [x, y, z], { rx: Math.PI / 2 });
  cyl(root, iron, 0.085, 0.035, 0.06, [x, 1.88, z]);
  cyl(root, new THREE.MeshPhysicalMaterial({ color: "#f2c67a", roughness: 0.08, metalness: 0.2, emissive: "#8a4a10", emissiveIntensity: 0.9, envMapIntensity: 1.6 }), 0.12, 0.078, 0.22, [x, 2.02, z], {}, 6);
  for (let i = 0; i < 6; i++) { const a = (i / 6) * Math.PI * 2; rod(root, iron, [x + Math.cos(a) * 0.08, 1.91, z + Math.sin(a) * 0.08], [x + Math.cos(a) * 0.122, 2.13, z + Math.sin(a) * 0.122], 0.008); }
  cyl(root, iron, 0.02, 0.17, 0.12, [x, 2.19, z], {}, 6);
  put(root, new THREE.SphereGeometry(0.028, 16, 12), iron, [x, 2.28, z]);
  // no shadow from the post: it would cross the calendar's shadow, which carries the story
  for (const o of root.children.slice(first)) { o.castShadow = false; o.position.y -= 0.14; } // sunk a little: the lantern stays in frame
};

export const buildScene = (gl: THREE.WebGLRenderer): RealScene => {
  const scene = new THREE.Scene();
  // sky as background and as the light it casts on everything
  const skyOnly = new THREE.Scene(); skyOnly.add(skyMesh());
  const pmrem = new THREE.PMREMGenerator(gl);
  scene.environment = pmrem.fromScene(skyOnly, 0, 0.1, 200).texture;
  scene.environmentIntensity = 0.2;
  scene.add(skyMesh());

  const sun = new THREE.DirectionalLight("#ffb863", 10.5);
  const focus = new THREE.Vector3(0, 0.6, -1.2);
  sun.position.copy(focus).addScaledVector(SUN, 14); sun.target.position.copy(focus);
  sun.castShadow = true; sun.shadow.mapSize.set(4096, 4096);
  // fit the shadow camera tightly round everything near: the lane, the house front and the characters
  const view = new THREE.Matrix4().lookAt(sun.position, focus, new THREE.Vector3(0, 1, 0)).setPosition(sun.position).invert();
  const b = new THREE.Box3();
  for (const x of [-3.4, 2.8]) for (const y of [0, 3.9]) for (const z of [-5.5, 2.3]) b.expandByPoint(new THREE.Vector3(x, y, z).applyMatrix4(view));
  const c = sun.shadow.camera;
  c.left = b.min.x; c.right = b.max.x; c.bottom = b.min.y; c.top = b.max.y; c.near = Math.max(0.5, -b.max.z - 4); c.far = -b.min.z + 2; c.updateProjectionMatrix();
  sun.shadow.bias = -0.00015; sun.shadow.normalBias = 0.008; sun.shadow.radius = 4;
  const fill = new THREE.HemisphereLight("#6f8cff", "#43304a", 0.45);
  scene.add(sun, sun.target, fill);

  house(scene);
  const { water, uniforms } = ground(scene);
  street(scene);
  const post = new THREE.Group(); post.name = "post"; scene.add(post); lampPost(post);

  const hidden: THREE.Object3D[] = [];
  const still = new THREE.PerspectiveCamera(CAM.fov, 1080 / 1920, 0.1, 300);
  still.position.copy(CAM.pos); still.rotation.set(CAM.pitch, 0, CAM.roll, "YXZ"); still.updateMatrixWorld();
  const shadows = { map: new THREE.Texture(), viewProj: new THREE.Matrix4() };

  // dust turning in the sunbeam
  const r = rng(5), mote = softTex("rgba(255,215,150,1)", "rgba(255,200,120,0)");
  for (let i = 0; i < 90; i++) {
    const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: mote, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, opacity: 0.25 + r() * 0.5 }));
    s.position.set(-1.6 + r() * 2.4, 0.3 + r() * 2.2, -1.8 + r() * 1.6); s.scale.setScalar(0.006 + r() * r() * 0.018); s.name = "dust"; s.userData = { p: s.position.clone(), a: r() * 6.28, v: 0.5 + r(), o: (s.material as THREE.SpriteMaterial).opacity }; scene.add(s);
  }
  return { scene, focus: { near: 2.7, far: 4.7 }, water, waterY: WATER_Y, mirrorUniforms: uniforms, hidden, shadows, sunDir: SUN, exposure: 0.92 };
};
