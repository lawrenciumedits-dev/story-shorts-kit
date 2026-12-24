import * as THREE from "three";
import { rng, mesh, box, cyl, ball, canvasTex, toon, G } from "../../../../../toon/kit";
import { Mats, group, bake } from "./camp-kit";
const smear = (seed: number) => canvasTex(256, 256, (g: G) => {
  const r = rng(seed);
  g.fillStyle = "#fdf8ee"; g.fillRect(0, 0, 256, 256);
  g.strokeStyle = "#4a9ae0"; g.lineWidth = 12; g.beginPath(); g.arc(128, 128, 112, 0, 7); g.stroke();
  g.lineCap = "round";
  for (let i = 0; i < 4; i++) {
    g.strokeStyle = ["#d8381c", "#c8641a", "#e8a814", "#8a3c18"][(i + seed) % 4]; g.lineWidth = 10 + r() * 18;
    const x = 60 + r() * 130, y = 60 + r() * 130; g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + (r() - 0.5) * 130, y + (r() - 0.5) * 130, x + (r() - 0.5) * 90, y + (r() - 0.5) * 90); g.stroke();
  }
  for (let i = 0; i < 26; i++) { g.fillStyle = ["#4cb42c", "#8a4a1c", "#f0b428"][i % 3]; g.beginPath(); g.arc(50 + r() * 156, 50 + r() * 156, 3 + r() * 6, 0, 7); g.fill(); }
});
export const dirtyPlates = (root: THREE.Object3D, M: Mats, Z: number) => {
  const base = group(root), tiers = [group(root), group(root), group(root)];
  const china = [M.t("#fdf8ee", "#1c1810"), M.t("#e8eef8", "#141820")], tops = [1, 2, 3, 4].map((s) => toon("#ffffff", smear(s))), steel = M.t("#c4c8d8");
  const sauce = [M.t("#d8381c"), M.t("#c8741a")];
  const r = rng(71);
  const plate = (p: THREE.Object3D, x: number, y: number, z: number, R: number, tz: number, tx: number) => {
    const g = group(p, x, y, z); g.rotation.set(tx, r() * 7, tz);
    cyl(g, china[r() < 0.7 ? 0 : 1], R, R * 0.72, 0.024, 0, 0, 0, 30);
    mesh(g, new THREE.CircleGeometry(R * 0.985, 30).rotateX(-Math.PI / 2), tops[Math.floor(r() * 4)], 0, 0.0128, 0);
    if (r() < 0.3) { const a = r() * 7, d = ball(g, sauce[r() < 0.5 ? 0 : 1], 0.022, Math.cos(a) * R * 0.95, -0.004, Math.sin(a) * R * 0.95); d.scale.set(1, 0.9 + r(), 1); }
    return g;
  };
  const leftovers = (g: THREE.Object3D, R: number, kind: number) => {
    const fork = group(g, R * 0.15, 0.025, -R * 0.2, r() * 7);
    box(fork, steel, R * 1.7, 0.01, 0.022, R * 0.25, 0.01, 0); box(fork, steel, 0.04, 0.01, 0.07, R * 1.15, 0.01, 0);
    for (let i = -1; i <= 1; i++) box(fork, steel, 0.07, 0.01, 0.012, R * 1.15 + 0.05, 0.01, i * 0.027);
    if (kind % 3 === 0) { const m = ball(g, M.t("#e8902a"), R * 0.36, -R * 0.2, 0.06, R * 0.15); m.scale.set(1.3, 0.75, 1); cyl(g, M.t("#fff4de"), 0.016, 0.016, R * 0.8, R * 0.28, 0.06, R * 0.15, 8).rotation.z = Math.PI / 2; for (const s of [-1, 1]) ball(g, M.t("#fff4de"), 0.024, R * 0.68, 0.06, R * 0.15 + s * 0.015); }
    else if (kind % 3 === 1) { const s = new THREE.Shape(); s.absarc(0, 0, R * 0.45, 0.55, Math.PI * 2 - 0.1, false); s.absarc(R * 0.5, R * 0.14, R * 0.2, 2.9, 4.6, true); const m = mesh(g, new THREE.ExtrudeGeometry(s, { depth: 0.035, bevelEnabled: false }).rotateX(-Math.PI / 2), M.t("#f0b85c"), -R * 0.15, 0.016, R * 0.1); m.rotation.y = r() * 7; }
    else for (let i = 0; i < 9; i++) ball(g, M.t(i % 3 ? "#4cb42c" : "#ff7a14"), 0.02, (r() - 0.5) * R, 0.03, (r() - 0.5) * R);
  };
  const tower = (x: number, y: number, z: number, n: number, R = 0.17, into?: THREE.Group, from = 0) => {
    const lx = (r() - 0.5) * 0.34, lz = (r() - 0.5) * 0.1, step = 0.034;
    for (let i = from; i < n; i++) {
      const t = i / Math.max(1, n - 1), p = into ?? tiers[Math.min(2, Math.floor((i / n) * 3))];
      const g = plate(p, x + lx * t * t * n * 0.03 + (r() - 0.5) * 0.035, y + 0.014 + i * step, z + lz * t * n * 0.02 + (r() - 0.5) * 0.03, R * (0.9 + r() * 0.16), -lx * t * 0.35 + (r() - 0.5) * 0.09, (r() - 0.5) * 0.09);
      if (i === n - 1 || (into === undefined && (i === Math.floor(n / 3) - 1 || i === Math.floor((n * 2) / 3) - 1))) leftovers(g, R, Math.floor(r() * 3));
      else if (r() < 0.12) { const f = box(g, steel, R * 2.5, 0.012, 0.022, R * 0.25, 0.019, 0); f.rotation.y = r() * 7; }
    }
  };
  tower(-0.45, 0.62, 0.12, 4, 0.18, base);
  tower(-0.45, 0.62, 0.12, 13, 0.18, undefined, 4);
  tower(-0.64, 0.62, -0.34, 20); tower(0.63, 0.62, -0.38, 16); tower(0.7, 0.62, -0.02, 6, 0.13); tower(0.12, 0.62, 0.55, 4, 0.14); tower(-0.3, 0.62, -0.42, 7, 0.14);
  tower(-1.3, 0, 0.45, 27, 0.2); tower(1.36, 0, 0.4, 23, 0.2); tower(-1.8, 0, -1.1, 40, 0.21); tower(1.9, 0, -0.95, 36, 0.21); tower(-0.95, 0, 1.15, 9); tower(1.0, 0, 1.2, 6); tower(-2.5, 0, 0.3, 24, 0.2); tower(2.5, 0, 0.5, 26, 0.2); tower(-3.2, 0, -0.9, 34, 0.2); tower(3.2, 0, -0.7, 30, 0.2); tower(-0.3, 0, 1.6, 3); tower(0.45, 0, 1.45, 2);
  tower(-0.98, 0.945, Z + 0.42, 22); tower(-2.0, 0.945, Z + 0.45, 14, 0.15); tower(-3.25, 0.945, Z + 0.4, 26); tower(0.2, 0.945, Z + 0.45, 7, 0.15); tower(-4.3, 0.945, Z + 0.4, 18); tower(3.6, 0.945, Z + 0.4, 24); tower(4.4, 0.945, Z + 0.4, 15); tower(2.3, 0.945, Z + 0.45, 12, 0.12);
  tower(-0.2, 1.48, Z + 0.17, 8, 0.11); tower(0.16, 1.48, Z + 0.17, 5, 0.11);
  tower(-3.2, 3.0, Z + 0.22, 13); tower(-2.65, 3.0, Z + 0.22, 7, 0.15); tower(3.05, 3.0, Z + 0.22, 10); tower(3.62, 3.0, Z + 0.22, 15, 0.15);
  tower(-1.6, 4.53, Z + 0.2, 9); tower(1.5, 4.53, Z + 0.2, 11); tower(-3.6, 4.53, Z + 0.2, 7); tower(3.75, 4.53, Z + 0.2, 8);
  tower(1.55, 2.29, Z + 0.36, 17); tower(2.0, 2.29, Z + 0.36, 8, 0.15);
  tower(-0.82, 3.34, Z + 0.17, 4, 0.13); tower(0.35, 3.34, Z + 0.17, 6, 0.13);
  [base, ...tiers].forEach((g) => bake(g));
  return (k: number) => tiers.forEach((g, i) => (g.visible = k > [0.15, 0.5, 0.85][i]));
};
