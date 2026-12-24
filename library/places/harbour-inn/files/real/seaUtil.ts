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
export const glowMat = (color: string, k: number) => new THREE.MeshBasicMaterial({ color: new THREE.Color(color).multiplyScalar(k), toneMapped: false });
export const masonry = (seed: number, base: [number, number, number], mortar: string, cols: number, rows: number) => tex(512, 512, (g, r) => {
  g.fillStyle = mortar; g.fillRect(0, 0, 512, 512);
  const bw = 512 / cols, bh = 512 / rows;
  for (let j = 0; j < rows; j++) for (let i = -1; i < cols; i++) {
    const x = (i + (j % 2) * 0.5) * bw, k = 0.72 + r() * 0.5;
    const col = `rgb(${base[0] * k | 0},${base[1] * k | 0},${base[2] * k * (0.9 + r() * 0.2) | 0})`;
    for (const dx of i < 0 ? [0, 512] : [0]) { g.fillStyle = col; g.fillRect(x + dx + 2, j * bh + 2, bw - 4, bh - 4); }
  }
  for (let i = 0; i < 2600; i++) { g.fillStyle = r() < 0.5 ? "rgba(0,0,0,0.16)" : "rgba(255,235,210,0.10)"; g.fillRect(r() * 512, r() * 512, 1 + r() * 4, 1 + r() * 3); }
  for (let i = 0; i < 40; i++) { const x = r() * 512, y = r() * 400, gr = g.createLinearGradient(0, y, 0, y + 110); gr.addColorStop(0, "rgba(20,14,10,0.22)"); gr.addColorStop(1, "rgba(20,14,10,0)"); g.fillStyle = gr; g.fillRect(x, y, 6 + r() * 22, 110); }
}, seed, true);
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
