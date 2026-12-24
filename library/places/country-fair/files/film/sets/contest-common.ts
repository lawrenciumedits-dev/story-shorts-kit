import * as THREE from "three";
import { n2, pbr, put } from "../../../../../real/scene";
import { woodMaps } from "../../../../../real/textures";
export const earth = (x: number, z: number) => {
  const a = Math.hypot((x + 0.1) / 2.3, (z - 0.5) / 2.0), b = Math.hypot((x + 1.4) / 2.6, (z + 2.3) / 1.9);
  const d = Math.min(a, b) + (n2(x * 1.7, z * 1.7) - 0.5) * 0.7 + (n2(x * 6, z * 6) - 0.5) * 0.3;
  return Math.min(1, Math.max(0, (1.15 - d) * 2.2));
};
const PUDDLES: [number, number, number, number][] = [[-1.15, 0.75, 0.27, 0.4], [1.05, 1.35, 0.34, 0.22], [2.55, 0.5, 0.3, 0.45], [-2.3, 0.0, 0.45, 0.32]];
export const wetness = (x: number, z: number) => {
  let m = 0;
  for (const [px, pz, rx, rz] of PUDDLES) {
    const d = Math.hypot((x - px) / rx, (z - pz) / rz) + (n2(x * 4.3, z * 4.3) - 0.5) * 0.9 + (n2(x * 12, z * 12) - 0.5) * 0.35;
    m = Math.max(m, Math.min(1, Math.max(0, (1.08 - d) * 2.6)));
  }
  return m;
};
export const timberMats = () => {
  const n = new THREE.Vector2(1.2, 1.2);
  return {
    plank: [[176, 122, 74], [160, 108, 66], [190, 138, 86]].map((c, i) => pbr("#ffffff", woodMaps(301 + i * 3, c as [number, number, number]), { roughness: 0.7, normalScale: n })),
    frame: pbr("#ffffff", woodMaps(317, [112, 74, 48]), { roughness: 0.75, normalScale: n }),
  };
};
export const plank = (p: THREE.Object3D, m: THREE.Material, len: number, thick: number, depth: number, x: number, top: number, z: number) =>
  put(p, new THREE.BoxGeometry(depth, thick, len), m, [x, top - thick / 2, z], { ry: Math.PI / 2 });
