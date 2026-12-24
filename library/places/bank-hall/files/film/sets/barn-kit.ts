import * as THREE from "three";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import { rng } from "../../../../../engine/paint";
export type P3 = [number, number, number];
export const std = (color: string, map: THREE.Texture | null = null, o: THREE.MeshStandardMaterialParameters = {}) =>
  new THREE.MeshStandardMaterial({ color, map, bumpMap: map, bumpScale: 1.4, roughness: 0.9, metalness: 0, ...o });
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
