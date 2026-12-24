import * as THREE from "three";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";
import { rng } from "../../../../engine/paint";
import { put } from "../../../../real/scene";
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
