import * as THREE from "three";
import { box, pbr } from "../../../../../real/scene";
import { rng } from "../../../../../engine/paint";
import { stoneMaps } from "../../../../../real/textures";
import { group } from "./common";
export const backOfHouse = (wall: THREE.Object3D) => {
  const g = group(wall), stone = pbr("#a8957f", stoneMaps(61), { roughness: 0.95, normalScale: new THREE.Vector2(2, 2) }), roof = pbr("#94452f", null, { roughness: 0.65 }), ridge = pbr("#a8553a", null, { roughness: 0.6 });
  box(g, stone, 3.55, 3.2, 1.6, [1.93, 1.6, -1.18]);
  const slope = (v0: number, y0: number, v1: number, y1: number) => {
    const len = Math.hypot(v1 - v0, y1 - y0), a = Math.atan2(y1 - y0, v0 - v1);
    box(g, roof, 3.85, 0.09, len, [1.87, (y0 + y1) / 2, (v0 + v1) / 2], { rx: a });
    for (let i = 0; i < 24; i++) box(g, ridge, 0.075, 0.05, len, [0.03 + i * 0.16, (y0 + y1) / 2 + 0.06, (v0 + v1) / 2], { rx: a });
  };
  slope(-0.42, 3.56, -1.25, 4.1); slope(-2.15, 3.2, -1.25, 4.1);
  box(g, ridge, 3.9, 0.12, 0.14, [1.87, 4.15, -1.25]);
  box(g, pbr("#8a5a48", null), 0.34, 0.8, 0.34, [0.9, 4.2, -1.45]);
  for (const y of [1.0, 2.3]) { box(g, pbr("#dccbae", null), 0.06, 0.6, 0.5, [3.72, y, -1.15]); box(g, pbr("#24304a", null, { metalness: 0.6, roughness: 0.12 }), 0.07, 0.5, 0.4, [3.725, y, -1.15]); }
  g.traverse((o) => { o.castShadow = false; });
};
export const farTown = (scene: THREE.Scene, lit: THREE.Material) => {
  const r = rng(131), N = 70;
  const inst = (geo: THREE.BufferGeometry, m: THREE.Material, n: number) => { const x = new THREE.InstancedMesh(geo, m, n); x.castShadow = false; x.receiveShadow = false; x.count = 0; scene.add(x); return x; };
  const walls = inst(new THREE.BoxGeometry(1, 1, 1), pbr("#ffffff", null, { roughness: 0.9 }), N);
  const tri = new THREE.Shape(); tri.moveTo(-0.58, 0); tri.lineTo(0.58, 0); tri.lineTo(0, 1); tri.closePath();
  const prism = new THREE.ExtrudeGeometry(tri, { depth: 1.08, bevelEnabled: false }); prism.translate(0, 0, -0.54);
  const roofs = inst(prism, pbr("#ffffff", null, { roughness: 0.7 }), N);
  const chim = inst(new THREE.BoxGeometry(0.28, 0.7, 0.28), pbr("#8a5a48", null), N);
  const dark = inst(new THREE.BoxGeometry(0.34, 0.46, 0.04), pbr("#24304a", null, { roughness: 0.15, metalness: 0.6 }), N * 8);
  const warm = inst(dark.geometry, lit, N);
  const leaf = inst(new THREE.IcosahedronGeometry(1, 2), pbr("#ffffff", null, { roughness: 0.95 }), 260);
  const d = new THREE.Object3D(), c = new THREE.Color();
  const add = (m: THREE.InstancedMesh, col?: string) => { d.updateMatrix(); m.setMatrixAt(m.count, d.matrix); if (col) m.setColorAt(m.count, c.set(col)); m.count++; };
  const house = (x: number, z: number) => {
    const w = 1.8 + r() * 1.4, h = 1.6 + r() * 1.5, dp = 1.6 + r() * 0.8, ry = (r() - 0.5) * 0.9 + (r() < 0.3 ? Math.PI / 2 : 0);
    d.rotation.set(0, ry, 0); d.position.set(x, h / 2, z); d.scale.set(w, h, dp); add(walls, ["#c9a98c", "#b9947e", "#d0bb96", "#a8948e"][Math.floor(r() * 4)]);
    d.position.y = h; d.scale.set(w, 0.6 + r() * 0.4, dp); add(roofs, ["#8c4536", "#5f5660", "#9c5638"][Math.floor(r() * 3)]);
    d.scale.set(1, 1, 1); d.position.set(x + Math.cos(ry) * w * 0.22, h + 0.55, z - Math.sin(ry) * w * 0.22); add(chim);
    for (const face of [0, Math.PI]) for (let j = 0; 0.7 + j * 0.9 < h - 0.3; j++) for (const k of [-0.25, 0.25]) {
      const a = ry + face, out = dp / 2 + 0.01;
      d.rotation.set(0, a, 0); d.position.set(x + Math.sin(a) * out + Math.cos(a) * k * w, 0.7 + j * 0.9, z + Math.cos(a) * out - Math.sin(a) * k * w);
      add(r() < 0.04 && warm.count < N ? warm : dark);
    }
  };
  const tree = (x: number, z: number) => { const s = 0.7 + r() * 0.8; for (let i = 0; i < 6 && leaf.count < 260; i++) { d.rotation.set(r() * 3, r() * 3, 0); d.position.set(x + (r() - 0.5) * s, s * (0.55 + r() * 0.9), z + (r() - 0.5) * s); d.scale.setScalar(s * (0.35 + r() * 0.3)); add(leaf, ["#59682c", "#75762f", "#46562a"][i % 3]); } };
  for (let row = 0; row < 7; row++) for (let col = 0; col < 6; col++) {
    const x = 6.8 + col * 3.4 + (row % 2) * 1.4 + (r() - 0.5), z = 1 - row * 5 + (r() - 0.5) * 1.6;
    if (x < 6 && z > -12 && z < -2) continue;
    if (r() < 0.2) tree(x, z); else house(x, z);
  }
  for (let row = 0; row < 6; row++) for (let col = 0; col < 3; col++) { const x = -10.5 - col * 3.6 - (row % 2), z = -4 - row * 6 + (r() - 0.5) * 2; if (r() < 0.3) tree(x, z); else house(x, z); }
  for (let i = 0; i < 14; i++) tree(2.6 + r() * 14, -38 - r() * 8);
};
