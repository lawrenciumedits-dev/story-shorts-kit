import * as THREE from "three";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import { toon, flat } from "../../../../../toon/kit";
import { NOINK } from "../night";
export const noink = <T extends THREE.Object3D>(o: T) => { o.traverse((x) => x.layers.set(NOINK)); return o; };
export const group = (p: THREE.Object3D, x = 0, y = 0, z = 0, yaw = 0) => { const g = new THREE.Group(); g.position.set(x, y, z); g.rotation.y = yaw; p.add(g); return g; };
export const mats = () => {
  const c = new Map<string, THREE.Material>();
  const get = <T extends THREE.Material>(k: string, make: () => T) => { let m = c.get(k) as T | undefined; if (!m) c.set(k, (m = make())); return m; };
  return {
    t: (col: string, em?: string) => get("t" + col + em, () => toon(col, null, em ? { emissive: new THREE.Color(em) } : {})),
    f: (col: string) => get("f" + col, () => flat(col)),
  };
};
export type Mats = ReturnType<typeof mats>;
export const bake = (g: THREE.Group) => {
  g.updateMatrixWorld(true);
  const inv = g.matrixWorld.clone().invert(), bins = new Map<string, { m: THREE.Material; cast: boolean; recv: boolean; layer: number; geos: THREE.BufferGeometry[] }>(), done: THREE.Mesh[] = [];
  g.traverse((o) => {
    const me = o as THREE.Mesh;
    if (!me.isMesh || (me as unknown as THREE.InstancedMesh).isInstancedMesh) return;
    const m = me.material as THREE.Material;
    if (m.transparent) return;
    const k = [m.uuid, me.castShadow, me.receiveShadow, me.layers.mask].join();
    let b = bins.get(k); if (!b) bins.set(k, (b = { m, cast: me.castShadow, recv: me.receiveShadow, layer: me.layers.mask, geos: [] }));
    let geo = me.geometry.index ? me.geometry.toNonIndexed() : me.geometry.clone();
    for (const n of Object.keys(geo.attributes)) if (n !== "position" && n !== "normal" && n !== "uv") geo.deleteAttribute(n);
    geo.clearGroups(); geo.applyMatrix4(inv.clone().multiply(me.matrixWorld)); b.geos.push(geo); done.push(me);
  });
  done.forEach((m) => m.removeFromParent());
  bins.forEach((b) => {
    const me = new THREE.Mesh(mergeGeometries(b.geos, false), b.m); me.castShadow = b.cast; me.receiveShadow = b.recv; me.layers.mask = b.layer; g.add(me);
    b.geos.forEach((x) => x.dispose());
  });
  return g;
};
