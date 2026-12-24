import * as THREE from "three";
import { pbr } from "../../../../../real/scene";
import { rng } from "../../../../../engine/paint";
export const farTown = (scene: THREE.Scene, lit: THREE.Material) => {
  const r = rng(131), N = 80;
  const inst = (geo: THREE.BufferGeometry, m: THREE.Material, n: number) => { const x = new THREE.InstancedMesh(geo, m, n); x.castShadow = false; x.receiveShadow = false; x.count = 0; scene.add(x); return x; };
  const walls = inst(new THREE.BoxGeometry(1, 1, 1), pbr("#ffffff", null, { roughness: 0.9 }), N);
  const tri = new THREE.Shape(); tri.moveTo(-0.58, 0); tri.lineTo(0.58, 0); tri.lineTo(0, 1); tri.closePath();
  const prism = new THREE.ExtrudeGeometry(tri, { depth: 1.08, bevelEnabled: false }); prism.translate(0, 0, -0.54);
  const roofs = inst(prism, pbr("#ffffff", null, { roughness: 0.7 }), N);
  const chim = inst(new THREE.BoxGeometry(0.28, 0.7, 0.28), pbr("#8a5a48", null), N);
  const dark = inst(new THREE.BoxGeometry(0.34, 0.46, 0.04), pbr("#24304a", null, { roughness: 0.15, metalness: 0.6 }), N * 8);
  const warm = inst(dark.geometry, lit, N);
  const leaf = inst(new THREE.IcosahedronGeometry(1, 2), pbr("#ffffff", null, { roughness: 0.95 }), 320);
  const d = new THREE.Object3D(), c = new THREE.Color();
  const add = (m: THREE.InstancedMesh, col?: string) => { d.updateMatrix(); m.setMatrixAt(m.count, d.matrix); if (col) m.setColorAt(m.count, c.set(col)); m.count++; };
  const house = (x: number, z: number) => {
    const w = 1.8 + r() * 1.4, h = 1.6 + r() * 1.5, dp = 1.6 + r() * 0.8, ry = (r() - 0.5) * 0.9 + (r() < 0.3 ? Math.PI / 2 : 0);
    d.rotation.set(0, ry, 0); d.position.set(x, h / 2, z); d.scale.set(w, h, dp); add(walls, ["#d9b48c", "#c99a80", "#e0c9a2", "#b9a6a0"][Math.floor(r() * 4)]);
    d.position.y = h; d.scale.set(w, 0.6 + r() * 0.4, dp); add(roofs, ["#a04c3a", "#665c66", "#b0603c"][Math.floor(r() * 3)]);
    d.scale.set(1, 1, 1); d.position.set(x + Math.cos(ry) * w * 0.22, h + 0.55, z - Math.sin(ry) * w * 0.22); add(chim);
    for (const face of [0, Math.PI]) for (let j = 0; 0.7 + j * 0.9 < h - 0.3; j++) for (const k of [-0.25, 0.25]) {
      const a = ry + face, out = dp / 2 + 0.01;
      d.rotation.set(0, a, 0); d.position.set(x + Math.sin(a) * out + Math.cos(a) * k * w, 0.7 + j * 0.9, z + Math.cos(a) * out - Math.sin(a) * k * w);
      add(r() < 0.04 && warm.count < N ? warm : dark);
    }
  };
  const tree = (x: number, z: number) => { const s = 0.7 + r() * 0.8; for (let i = 0; i < 6 && leaf.count < 320; i++) { d.rotation.set(r() * 3, r() * 3, 0); d.position.set(x + (r() - 0.5) * s, s * (0.55 + r() * 0.9), z + (r() - 0.5) * s); d.scale.setScalar(s * (0.35 + r() * 0.3)); add(leaf, ["#66762e", "#8a8a34", "#4e622a"][i % 3]); } };
  for (let row = 0; row < 6; row++) for (let col = 0; col < 4; col++) { const x = 5 + col * 3.4 + (row % 2) * 1.4 + (r() - 0.5), z = -11 - row * 5 + (r() - 0.5) * 1.6; if (r() < 0.2) tree(x, z); else house(x, z); }
  for (let row = 0; row < 6; row++) for (let col = 0; col < 4; col++) { const x = -8 - col * 3.6 - (row % 2), z = -9 - row * 5.5 + (r() - 0.5) * 2; if (r() < 0.2) tree(x, z); else house(x, z); }
  for (let i = 0; i < 6; i++) house(-5 + i * 2.1, -27 - (i % 2) * 3);
  for (const [x, z] of [[11.5, -3], [12.5, 2.5], [-12, -1], [-13, 5], [13, 8], [-12.5, 11]] as const) house(x, z);
  for (let i = 0; i < 18; i++) tree(-14 + r() * 28, -36 - r() * 8);
};
