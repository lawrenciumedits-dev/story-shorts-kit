import * as THREE from "three";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";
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
