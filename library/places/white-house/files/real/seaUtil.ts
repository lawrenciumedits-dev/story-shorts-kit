import * as THREE from "three";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import { rng } from "../../../../engine/paint";
export type V3 = [number, number, number];
export const clamp01 = (x: number) => Math.max(0, Math.min(1, x));
export const tex = (w: number, h: number, draw: (g: CanvasRenderingContext2D, r: () => number) => void, seed = 1, repeat = false) => {
  const c = document.createElement("canvas"); c.width = w; c.height = h;
  draw(c.getContext("2d")!, rng(seed));
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 16;
  if (repeat) t.wrapS = t.wrapT = THREE.RepeatWrapping;
  return t;
};
export const std = (color: string, o: THREE.MeshStandardMaterialParameters = {}) =>
  new THREE.MeshStandardMaterial({ color, roughness: 0.85, metalness: 0, ...o });
export const extrude = (s: THREE.Shape, depth: number, curveSegments = 14) =>
  new THREE.ExtrudeGeometry(s, { depth, curveSegments, bevelEnabled: true, bevelSegments: 1, bevelSize: 0, bevelThickness: 0 });
export const bake = (root: THREE.Object3D, skip: (o: THREE.Object3D) => boolean = () => false) => {
  root.updateMatrixWorld(true);
  const inv = root.matrixWorld.clone().invert();
  const lists = new Map<string, { m: THREE.Material; cast: boolean; geos: THREE.BufferGeometry[]; meshes: THREE.Mesh[] }>();
  const walk = (o: THREE.Object3D) => {
    if (o.userData.live || skip(o)) return;
    const me = o as THREE.Mesh;
    if (me.isMesh && !(me as unknown as THREE.InstancedMesh).isInstancedMesh && !Array.isArray(me.material) && me.visible && !me.children.length) {
      const m = me.material as THREE.Material, key = m.uuid + me.castShadow;
      let l = lists.get(key); if (!l) lists.set(key, (l = { m, cast: me.castShadow, geos: [], meshes: [] }));
      let g = me.geometry.index ? me.geometry.toNonIndexed() : me.geometry.clone();
      for (const n of Object.keys(g.attributes)) if (n !== "position" && n !== "normal" && n !== "uv") g.deleteAttribute(n);
      if (!g.attributes.uv) g.setAttribute("uv", new THREE.BufferAttribute(new Float32Array(g.attributes.position.count * 2), 2));
      g.clearGroups(); g.applyMatrix4(inv.clone().multiply(me.matrixWorld));
      l.geos.push(g); l.meshes.push(me);
    }
    [...o.children].forEach(walk);
  };
  walk(root);
  for (const l of lists.values()) {
    if (l.geos.length < 2) continue;
    const g = mergeGeometries(l.geos, false); if (!g) continue;
    l.meshes.forEach((m) => m.removeFromParent());
    const me = new THREE.Mesh(g, l.m); me.castShadow = l.cast; me.receiveShadow = true; root.add(me);
  }
};
