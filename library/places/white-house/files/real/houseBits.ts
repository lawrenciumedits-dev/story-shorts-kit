import * as THREE from "three";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";
import { rng } from "../../../../engine/paint";
import { put, rod, cyl } from "../../../../real/scene";
import { V3, tex, std } from "./seaUtil";
type Opt = Parameters<typeof put>[4];
export const slab = (p: THREE.Object3D, m: THREE.Material, w: number, h: number, d: number, pos: V3, o: Opt = {}, tile = 1) => {
  const g = new THREE.BoxGeometry(w, h, d), uv = g.attributes.uv as THREE.BufferAttribute;
  const dims = [[d, h], [d, h], [w, d], [w, d], [w, h], [w, h]];
  const off = [[pos[2], pos[1]], [pos[2], pos[1]], [pos[0], pos[2]], [pos[0], pos[2]], [pos[0], pos[1]], [pos[0], pos[1]]];
  for (let f = 0; f < 6; f++) for (let i = f * 4; i < f * 4 + 4; i++) uv.setXY(i, (off[f][0] - dims[f][0] / 2 + uv.getX(i) * dims[f][0]) / tile, (off[f][1] - dims[f][1] / 2 + uv.getY(i) * dims[f][1]) / tile);
  return put(p, g, m, pos, o);
};
export const group = (p: THREE.Object3D, x = 0, y = 0, z = 0) => { const g = new THREE.Group(); g.position.set(x, y, z); p.add(g); return g; };
export const flat = (color: string, k = 1) => new THREE.MeshBasicMaterial({ color: new THREE.Color(color).multiplyScalar(k), toneMapped: false });
export const clapboard = (base: string, seed: number) => tex(512, 512, (g, r) => {
  g.fillStyle = base; g.fillRect(0, 0, 512, 512);
  const h = 512 / 6;
  for (let i = 0; i < 6; i++) {
    g.fillStyle = `rgba(${r() < 0.5 ? "90,80,60" : "255,255,255"},${0.03 + r() * 0.05})`; g.fillRect(0, i * h, 512, h);
    const gr = g.createLinearGradient(0, i * h, 0, i * h + 16); gr.addColorStop(0, "rgba(40,35,55,0.45)"); gr.addColorStop(1, "rgba(40,35,55,0)");
    g.fillStyle = gr; g.fillRect(0, i * h, 512, 16); g.fillStyle = "rgba(255,255,255,0.45)"; g.fillRect(0, (i + 1) * h - 4, 512, 3);
  }
  for (let i = 0; i < 500; i++) { g.fillStyle = "rgba(90,75,55,0.10)"; g.fillRect(r() * 512, r() * 512, 3 + r() * 26, 1); }
}, seed, true);
export const boards = (base: string, seed: number, upright = false) => tex(512, 512, (g, r) => {
  g.fillStyle = base; g.fillRect(0, 0, 512, 512);
  if (upright) { g.translate(512, 0); g.rotate(Math.PI / 2); }
  const h = 512 / 6;
  for (let i = 0; i < 6; i++) {
    g.fillStyle = `rgba(${r() < 0.5 ? "0,0,0" : "255,230,190"},${0.05 + r() * 0.14})`; g.fillRect(0, i * h, 512, h);
    for (let k = 0; k < 40; k++) { g.fillStyle = `rgba(70,40,15,${0.08 + r() * 0.14})`; g.fillRect(r() * 512, i * h + r() * h, 20 + r() * 110, 1 + r() * 2); }
    g.fillStyle = "rgba(35,20,8,0.55)"; g.fillRect(0, i * h, 512, 3); g.fillRect((r() * 480) | 0, i * h, 3, h);
    g.fillStyle = "rgba(255,240,210,0.25)"; g.fillRect(0, i * h + 3, 512, 2);
  }
}, seed, true);
export const speckle = (base: string, dark: string, light: string, seed: number, n = 5000, len = 5) => tex(512, 512, (g, r) => {
  g.fillStyle = base; g.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 40; i++) { const x = r() * 512, y = r() * 512, s = 30 + r() * 90, gr = g.createRadialGradient(x, y, 0, x, y, s); gr.addColorStop(0, r() < 0.5 ? dark : light); gr.addColorStop(1, "rgba(0,0,0,0)"); g.globalAlpha = 0.25; g.fillStyle = gr; g.fillRect(x - s, y - s, 2 * s, 2 * s); }
  g.globalAlpha = 0.5;
  for (let i = 0; i < n; i++) { g.fillStyle = r() < 0.5 ? dark : light; g.fillRect(r() * 512, r() * 512, 1 + r() * 3, 1 + r() * len); }
  g.globalAlpha = 1;
}, seed, true);
export const plaster = (base: string, seed: number) => tex(512, 512, (g, r) => {
  g.fillStyle = base; g.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 2600; i++) { g.fillStyle = r() < 0.5 ? "rgba(120,80,30,0.07)" : "rgba(255,255,255,0.12)"; g.fillRect(r() * 508, r() * 508, 1 + r() * 4, 1 + r() * 3); }
}, seed, true);
const blobGeo = (seed: number) => {
  const g = new THREE.IcosahedronGeometry(1, 3), p = g.attributes.position as THREE.BufferAttribute;
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i), y = p.getY(i), z = p.getZ(i), k = 1 + 0.13 * Math.sin(x * 7 + seed) * Math.sin(y * 8 + seed * 2) * Math.sin(z * 9) + 0.07 * Math.sin(x * 17 + y * 13 + z * 15);
    p.setXYZ(i, x * k, y * k, z * k);
  }
  g.computeVertexNormals();
  return g;
};
const BLOBS = [1, 4, 9].map(blobGeo);
export const leafMats = (cols: string[]) => cols.map((c) => std(c, { roughness: 1, flatShading: true }));
export const crown = (p: THREE.Object3D, mats: THREE.Material[], at: V3, r: number, seed: number, cast = true) => {
  const R = rng(seed);
  put(p, BLOBS[seed % 3], mats[0], at, { cast }).scale.setScalar(r * 0.8);
  for (let i = 0; i < 9; i++) {
    const a = R() * Math.PI * 2, b = R() * 2 - 0.7, k = r * (0.34 + R() * 0.24);
    put(p, BLOBS[i % 3], mats[i % mats.length], [at[0] + Math.cos(a) * r * 0.7, at[1] + b * r * 0.5, at[2] + Math.sin(a) * r * 0.7], { cast, ry: R() * 6 }).scale.setScalar(k);
  }
};
export const tree = (p: THREE.Object3D, mats: THREE.Material[], bark: THREE.Material, x: number, z: number, h: number, r: number, seed: number) => {
  cyl(p, bark, h * 0.035, h * 0.065, h * 0.75, [x, h * 0.37, z], {}, 10);
  rod(p, bark, [x, h * 0.5, z], [x + r * 0.55, h * 0.72, z], h * 0.022); rod(p, bark, [x, h * 0.46, z], [x - r * 0.5, h * 0.66, z + 0.1], h * 0.02);
  crown(p, mats, [x, h, z], r, seed);
};
export const flowers = (p: THREE.Object3D, leaf: THREE.Material, x0: number, x1: number, z: number, seed: number, y = 0) => {
  const R = rng(seed), cols = ["#ff6f61", "#ffd23f", "#ffffff", "#e85fa8", "#8a7bff"].map((c) => std(c, { roughness: 0.7, emissive: c, emissiveIntensity: 0.06 }));
  const head = new THREE.SphereGeometry(0.035, 8, 6);
  for (let x = x0; x <= x1; x += 0.13) {
    const h = 0.13 + R() * 0.14, zz = z + (R() - 0.5) * 0.22;
    put(p, BLOBS[0], leaf, [x, y + 0.06, zz], {}).scale.set(0.1, 0.09, 0.1);
    put(p, head, cols[Math.floor(R() * cols.length)], [x + (R() - 0.5) * 0.08, y + h, zz]);
  }
};
export const tufts = (p: THREE.Object3D, color: string, n: number, x0: number, x1: number, z0: number, z1: number, seed: number, skip: (x: number, z: number) => boolean = () => false) => {
  const R = rng(seed), m = new THREE.InstancedMesh(new THREE.ConeGeometry(0.012, 0.11, 4), std(color, { roughness: 1 }), n), d = new THREE.Object3D();
  let k = 0;
  for (let i = 0; i < n; i++) {
    const x = x0 + R() * (x1 - x0), z = z0 + R() * (z1 - z0), s = 0.6 + R() * 0.8;
    d.position.set(x, 0.045 * s, z); d.rotation.set((R() - 0.5) * 0.6, R() * 6, (R() - 0.5) * 0.6); d.scale.setScalar(s); d.updateMatrix();
    if (!skip(x, z)) m.setMatrixAt(k++, d.matrix);
  }
  m.count = k; m.receiveShadow = true; p.add(m);
};
export const picket = (p: THREE.Object3D, m: THREE.Material, a: [number, number], b: [number, number]) => {
  const len = Math.hypot(b[0] - a[0], b[1] - a[1]), n = Math.round(len / 0.17), ry = -Math.atan2(b[1] - a[1], b[0] - a[0]);
  for (let i = 0; i <= n; i++) {
    const k = i / n, x = a[0] + (b[0] - a[0]) * k, z = a[1] + (b[1] - a[1]) * k, post = i % 9 === 0 || i === n;
    slab(p, m, post ? 0.11 : 0.08, post ? 0.95 : 0.76, post ? 0.11 : 0.025, [x, post ? 0.475 : 0.4, z], { ry });
    const tip = put(p, new THREE.ConeGeometry(post ? 0.08 : 0.056, 0.09, 4), m, [x, post ? 0.99 : 0.82, z], { ry: ry + Math.PI / 4 });
    if (!post) tip.scale.z = 0.35;
  }
  for (const y of [0.22, 0.6]) slab(p, m, len, 0.07, 0.03, [(a[0] + b[0]) / 2, y, (a[1] + b[1]) / 2], { ry });
};
export const windowUnit = (p: THREE.Object3D, o: { glass: THREE.Material; frame: THREE.Material; shutter?: THREE.Material }, x: number, y: number, z: number, w: number, h: number) => {
  slab(p, o.glass, w, h, 0.02, [x, y, z + 0.005], { cast: false });
  for (const dx of [-w / 2, 0, w / 2]) slab(p, o.frame, dx ? 0.09 : 0.04, h + 0.06, 0.06, [x + dx, y, z + 0.03]);
  for (const dy of [-h / 2, 0, h / 2]) slab(p, o.frame, w + 0.06, dy ? 0.09 : 0.04, 0.065, [x, y + dy, z + 0.032]);
  slab(p, o.frame, w + 0.24, 0.07, 0.15, [x, y - h / 2 - 0.07, z + 0.07]);
  slab(p, o.frame, w + 0.2, 0.09, 0.09, [x, y + h / 2 + 0.09, z + 0.045]);
  if (o.shutter) for (const s of [-1, 1]) {
    const sx = x + s * (w / 2 + w * 0.26 + 0.07);
    slab(p, o.shutter, w * 0.5, h + 0.08, 0.04, [sx, y, z + 0.025]);
    for (let i = 0; i < 9; i++) slab(p, o.shutter, w * 0.4, 0.035, 0.03, [sx, y - h / 2 + 0.14 + (i * (h - 0.24)) / 8, z + 0.055], { rx: 0.5 });
  }
};
export const roomEnv = (gl: THREE.WebGLRenderer) => {
  const pm = new THREE.PMREMGenerator(gl), old = gl.getRenderTarget(), t = pm.fromScene(new RoomEnvironment(), 0.04).texture;
  gl.setRenderTarget(old); pm.dispose();
  return t;
};
export const sunLight = (scene: THREE.Scene) => {
  const l = new THREE.DirectionalLight("#ffffff", 2);
  l.castShadow = true; l.shadow.mapSize.set(2048, 2048); l.shadow.bias = -0.0004; l.shadow.normalBias = 0.025; l.shadow.radius = 4;
  scene.add(l, l.target);
  return l;
};
export const aimSun = (l: THREE.DirectionalLight, d: V3, lo: V3, hi: V3) => {
  const c = new THREE.Vector3((lo[0] + hi[0]) / 2, (lo[1] + hi[1]) / 2, (lo[2] + hi[2]) / 2);
  l.target.position.copy(c); l.position.copy(c).addScaledVector(new THREE.Vector3(...d).normalize(), 30);
  const view = new THREE.Matrix4().lookAt(l.position, c, new THREE.Vector3(0, 1, 0)).setPosition(l.position).invert(), b = new THREE.Box3();
  for (const x of [lo[0], hi[0]]) for (const y of [lo[1], hi[1]]) for (const z of [lo[2], hi[2]]) b.expandByPoint(new THREE.Vector3(x, y, z).applyMatrix4(view));
  const s = l.shadow.camera;
  s.left = b.min.x; s.right = b.max.x; s.bottom = b.min.y; s.top = b.max.y; s.near = Math.max(0.5, -b.max.z - 2); s.far = -b.min.z + 2; s.updateProjectionMatrix();
  l.target.updateMatrixWorld(); l.updateMatrixWorld();
};
