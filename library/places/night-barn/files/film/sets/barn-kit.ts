import * as THREE from "three";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import { rng } from "../../../../../engine/paint";
import { boardTex, strawTex } from "./barn-art";
export type P3 = [number, number, number];
export const std = (color: string, map: THREE.Texture | null = null, o: THREE.MeshStandardMaterialParameters = {}) =>
  new THREE.MeshStandardMaterial({ color, map, bumpMap: map, bumpScale: 1.4, roughness: 0.9, metalness: 0, ...o });
export const materials = () => {
  const boards = ([[100, 78, 60], [82, 66, 54], [114, 90, 68], [74, 60, 50], [94, 82, 70]] as [number, number, number][]).map((c, i) => std("#ffffff", boardTex(101 + i, c)));
  const straw = strawTex();
  return {
    boards,
    timber: std("#ffffff", boardTex(120, [96, 62, 38])),
    crate: std("#ffffff", boardTex(121, [150, 108, 66])),
    straw: std("#f2e2a0", straw, { bumpScale: 3, roughness: 1 }),
    strand: std("#caa456", null, { roughness: 0.85 }),
    iron: std("#2a2628", null, { metalness: 0.7, roughness: 0.45 }),
    steel: std("#9aa0a8", null, { metalness: 0.8, roughness: 0.35 }),
    brass: std("#d9a441", null, { metalness: 0.85, roughness: 0.28, emissive: "#3a2404" }),
    leather: std("#6a3820", null, { roughness: 0.55 }),
    rope: std("#b39362", straw, { roughness: 1 }),
    twine: std("#4a2f18"),
  };
};
export type Mats = ReturnType<typeof materials>;
export class Bag {
  private map = new Map<THREE.Material, THREE.BufferGeometry[]>();
  add(m: THREE.Material, geo: THREE.BufferGeometry, pos: P3 = [0, 0, 0], rot: P3 = [0, 0, 0], scale: P3 = [1, 1, 1]) {
    const g = geo.index ? geo.toNonIndexed() : geo.clone();
    g.clearGroups();
    g.applyMatrix4(new THREE.Matrix4().compose(new THREE.Vector3(...pos), new THREE.Quaternion().setFromEuler(new THREE.Euler(...rot)), new THREE.Vector3(...scale)));
    let l = this.map.get(m); if (!l) this.map.set(m, (l = [])); l.push(g);
  }
  box(m: THREE.Material, w: number, h: number, d: number, pos: P3, rot: P3 = [0, 0, 0], bevel = 0.008) {
    this.add(m, new RoundedBoxGeometry(w, h, d, 1, Math.min(bevel, w / 3, h / 3, d / 3)), pos, rot);
  }
  board(m: THREE.Material, w: number, h: number, d: number, pos: P3, rot: P3, seed: number) {
    const r = rng(seed + 7), g = new RoundedBoxGeometry(w, h, d, 1, Math.min(0.007, w / 3, h / 3, d / 3)), uv = g.attributes.uv as THREE.BufferAttribute;
    const du = r(), dv = r();
    for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) * 0.7 + du, uv.getY(i) * Math.min(1, Math.max(0.25, Math.max(w, h) / 4)) + dv);
    this.add(m, g, pos, rot);
  }
  cyl(m: THREE.Material, r0: number, r1: number, h: number, pos: P3, rot: P3 = [0, 0, 0], seg = 16) { this.add(m, new THREE.CylinderGeometry(r0, r1, h, seg), pos, rot); }
  rod(m: THREE.Material, a: P3, b: P3, r: number, seg = 8) {
    const va = new THREE.Vector3(...a), d = new THREE.Vector3(...b).sub(va), g = new THREE.CylinderGeometry(r, r, d.length(), seg);
    const e = new THREE.Euler().setFromQuaternion(new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.clone().normalize()));
    this.add(m, g, va.addScaledVector(d, 0.5).toArray() as P3, [e.x, e.y, e.z]);
  }
  flush(parent: THREE.Object3D, cast = true) {
    this.map.forEach((list, m) => { const me = new THREE.Mesh(mergeGeometries(list), m); me.castShadow = cast; me.receiveShadow = true; parent.add(me); });
    this.map.clear();
  }
}
export const strands = (parent: THREE.Object3D, m: THREE.Material, n: number, seed: number, at: (r: () => number, d: THREE.Object3D) => void) => {
  const r = rng(seed), me = new THREE.InstancedMesh(new THREE.BoxGeometry(1, 0.004, 0.005), m, n), d = new THREE.Object3D(), c = new THREE.Color();
  for (let i = 0; i < n; i++) { d.position.set(0, 0, 0); d.rotation.set(0, 0, 0); d.scale.set(1, 1, 1); at(r, d); d.updateMatrix(); me.setMatrixAt(i, d.matrix); me.setColorAt(i, c.setScalar(0.55 + r() * 0.75)); }
  me.receiveShadow = true; me.frustumCulled = false; parent.add(me);
};
