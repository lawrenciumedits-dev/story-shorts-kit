import * as THREE from "three";
import { rng, mesh, box, ext } from "../../../../../toon/kit";
import { Mats, group, bake } from "./camp-kit";
import { palm, tree } from "./yard-plants";
const gable = (w: number, h: number, peak: number) => { const s = new THREE.Shape(); s.moveTo(-w / 2, 0); s.lineTo(w / 2, 0); s.lineTo(w / 2, h); s.lineTo(0, h + peak); s.lineTo(-w / 2, h); s.lineTo(-w / 2, 0); return s; };
export const town = (root: THREE.Object3D, M: Mats) => {
  const g = group(root), r = rng(23);
  const house = (x: number, z: number, w: number, h: number, i: number) => {
    const o = group(g, x, 0, z, Math.atan2(-x, 8 - z) * 0.6), d = 3, peak = w * 0.22;
    ext(o, M.t(["#ffc94a", "#f4ae38", "#ffe09a", "#f8b85c"][i % 4]), gable(w, h, peak), d, 0, 0, -d).castShadow = false;
    const len = Math.hypot(w / 2, peak) + 0.3, ang = Math.atan2(peak, w / 2);
    for (const s of [-1, 1]) { const sl = box(o, M.t(i % 2 ? "#e2523a" : "#c93f30"), len, 0.22, d + 0.5, s * (w / 4 + 0.08), h + peak / 2 + 0.08, -d / 2); sl.rotation.z = -s * ang; for (let k = -2; k <= 2; k++) { const t = box(o, M.t("#f07044"), len, 0.05, 0.09, s * (w / 4 + 0.08), h + peak / 2 + 0.22, -d / 2 + k * 0.65); t.rotation.z = -s * ang; } }
    box(o, M.t("#a83428"), 0.28, 0.2, d + 0.6, 0, h + peak + 0.18, -d / 2);
    for (let f = 0; 0.85 + f * 1.3 < h - 0.3; f++) for (let k = 0; k < 3; k++) {
      const px = -w / 2 + (w / 3) * (k + 0.5), py = 0.95 + f * 1.3;
      box(o, M.t("#fff8e8"), 0.55, 0.8, 0.08, px, py, 0.01); box(o, M.t("#1c6ac8", "#0c2a60"), 0.4, 0.64, 0.05, px, py, 0.05);
      for (const s of [-1, 1]) box(o, M.t("#2f9a58"), 0.2, 0.74, 0.06, px + s * 0.38, py, 0.05);
    }
  };
  house(-8.5, -17, 3.8, 3.0, 0); house(-3.6, -21, 4.2, 3.6, 1); house(2.0, -24, 4.0, 2.6, 2); house(7.0, -19, 4.4, 3.4, 3);
  house(-13, -24, 4.6, 3.6, 2); house(12.5, -23, 4.2, 3.0, 1); house(-15, -13, 4.2, 3.0, 3); house(14.5, -13, 4.0, 3.2, 0);
  house(-5, -34, 5, 4.4, 3); house(5.5, -35, 5, 4.6, 0); house(17, -33, 4.6, 3.6, 2); house(-18, -34, 4.6, 3.6, 1);
  palm(g, M, -6, -15, 4.6, 0.7, 3); palm(g, M, 4.6, -16, 5.2, -0.8, 5); palm(g, M, -1.2, -28, 5.5, 0.5, 8); palm(g, M, 10, -16, 4.2, 0.4, 9); palm(g, M, -11, -18, 5, -0.5, 12);
  tree(g, M, -5.4, -11, 0.9, 4, true); tree(g, M, 6.2, -12, 1.0, 7, true); tree(g, M, 0.4, -18, 1.0, 9); tree(g, M, -10, -10, 1.2, 14);
  for (let i = 0; i < 70; i++) { const a = -2.2 + r() * 4.4, d = 27 + r() * 22, x = Math.sin(a) * d * 1.1, z = -Math.cos(a) * d; if (Math.abs(x) < 7 && z > -38) continue; tree(g, M, x, z, 0.8 + r() * 0.7, i, i % 9 === 0); }
  for (const s of [-1, 1]) for (const z of [-7, -3, 2, 7, 12]) tree(g, M, s * (11 + r() * 2), z, 1.1 + r() * 0.3, z + s * 50);
  const dome = new THREE.SphereGeometry(1, 40, 14, 0, Math.PI * 2, 0, Math.PI / 2);
  const hill = (a: number, d: number, w: number, h: number, c: string) => { const m = mesh(g, dome, M.t(c), Math.sin(a) * d * 1.1, -0.3, -Math.cos(a) * d, false, false); m.scale.set(w, h, w * 0.62); m.rotation.y = -a; };
  for (let i = 0; i < 17; i++) hill(-2.8 + i * 0.35, 72 + (i % 3) * 4, 17 + r() * 7, 5 + r() * 5, ["#63b93c", "#8ccc44", "#4ba23a", "#77c040"][i % 4]);
  for (let i = 0; i < 14; i++) hill(-2.7 + i * 0.415, 116, 34 + r() * 10, 13 + r() * 9, i % 2 ? "#5aa9a0" : "#4c97ac");
  g.traverse((o) => { o.castShadow = false; });
  bake(g);
};
