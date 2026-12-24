import * as THREE from "three";
import { rng, mesh, cyl, ball, tube } from "../../../../../toon/kit";
import { Mats, group } from "./camp-kit";
const blade = (p: THREE.Object3D, m: THREE.Material, rib: THREE.Material, len: number, w: number, rise: number, yaw: number, droop: number) => {
  const N = 14, pos: number[] = [], idx: number[] = [], mid: [number, number, number][] = [];
  for (let i = 0; i <= N; i++) {
    const t = i / N, x = len * t * Math.cos(rise) , y = len * t * Math.sin(rise) - droop * len * t * t, hw = w * Math.sin(Math.PI * Math.min(1, 0.08 + t * 0.92)) * (i % 4 === 3 ? 0.82 : 1);
    pos.push(x, y - 0.02, -hw, x, y + 0.015, 0, x, y - 0.02, hw); mid.push([x, y + 0.02, 0]);
    if (i < N) { const a = i * 3, b = a + 3; idx.push(a, b, a + 1, a + 1, b, b + 1, a + 1, b + 1, a + 2, a + 2, b + 1, b + 2); }
  }
  const geo = new THREE.BufferGeometry(); geo.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3)); geo.setIndex(idx); geo.computeVertexNormals();
  geo.setAttribute("uv", new THREE.Float32BufferAttribute(new Array((pos.length / 3) * 2).fill(0), 2));
  const g = group(p, 0, 0, 0, yaw);
  m.side = THREE.DoubleSide; mesh(g, geo, m); tube(g, rib, mid, 0.012 * Math.max(0.6, len));
};
export const banana = (p: THREE.Object3D, M: Mats, x: number, z: number, s: number, seed: number) => {
  const r = rng(seed), g = group(p, x, 0, z), rib = M.t("#c8e870");
  for (const [dx, dz, k] of [[0, 0, 1], [0.34, 0.1, 0.62], [-0.28, 0.16, 0.45]]) {
    const H = 1.5 * s * k, st = group(g, dx * s, 0, dz * s);
    cyl(st, M.t("#8cb83c"), 0.06 * s * k, 0.12 * s * k, H, 0, H / 2, 0, 14);
    const top = group(st, 0, H - 0.05, 0);
    for (let i = 0; i < 7; i++) blade(top, M.t(["#3fae3b", "#62c641", "#2f9438"][i % 3]), rib, (1.0 + r() * 0.45) * s * k, 0.24 * s * k, 0.5 + r() * 0.75, (i / 7) * Math.PI * 2 + r() * 0.4, 0.35 + r() * 0.3);
    blade(top, M.t("#9ad84a"), rib, 0.9 * s * k, 0.13 * s * k, 1.45, r() * 6, 0.05);
  }
  cyl(g, M.t("#8a5636"), 0.01, 0.01, 0.3 * s, 0.12 * s, 1.35 * s, 0.2 * s, 6);
  for (let i = 0; i < 12; i++) { const a = (i % 4) * 0.8 - 1.2, b = ball(g, M.t("#ffd23c"), 0.035 * s, 0.12 * s + Math.sin(a) * 0.07 * s, (1.33 - Math.floor(i / 4) * 0.09) * s, 0.2 * s + Math.cos(a) * 0.07 * s); b.scale.set(0.9, 1.9, 0.9); }
  const bud = ball(g, M.t("#a8305c"), 0.07 * s, 0.12 * s, 1.0 * s, 0.2 * s); bud.scale.set(0.9, 1.5, 0.9);
};
export const bamboo = (p: THREE.Object3D, M: Mats, x: number, z: number, n: number, h: number, seed: number) => {
  const r = rng(seed), g = group(p, x, 0, z), rib = M.t("#8cc438");
  for (let i = 0; i < n; i++) {
    const bx = (r() - 0.5) * 0.8, bz = (r() - 0.5) * 0.5, H = h * (0.65 + r() * 0.35), lean = bx * 0.25 + (r() - 0.5) * 0.08, st = group(g, bx, 0, bz);
    st.rotation.z = -lean;
    const m = M.t(i % 2 ? "#a8cc3c" : "#8cb834");
    cyl(st, m, 0.03, 0.04, H, 0, H / 2, 0, 10);
    for (let y = 0.3; y < H; y += 0.38) cyl(st, M.t("#d8e870"), 0.045, 0.045, 0.025, 0, y, 0, 10);
    for (let j = 0; j < 9; j++) { const t = group(st, 0, H * (0.55 + 0.45 * (j / 9)) , 0); blade(t, M.t(j % 2 ? "#4cae3a" : "#6cc83c"), rib, 0.35 + r() * 0.3, 0.055, 0.15 + r() * 0.5, r() * 6.3, 0.5); }
  }
};
export const bush = (p: THREE.Object3D, M: Mats, x: number, z: number, w: number, h: number, d: number, seed: number, flower?: string) => {
  const r = rng(seed), g = group(p, x, 0, z), cols = ["#2f9438", "#3fae3b", "#55bc3c"];
  const core = ball(g, M.t(cols[0]), 1, 0, h * 0.42, 0); core.scale.set(w * 0.4, h * 0.42, d * 0.36);
  for (let i = 0; i < 90; i++) {
    const a = r() * Math.PI * 2, u = r(), q = Math.sqrt(1 - (u * u) * 0.9);
    const b = ball(g, M.t(cols[Math.floor(r() * 3)]), 0.085 * Math.min(1.4, w) , Math.cos(a) * q * w * 0.41, 0.1 + u * (h - 0.2), Math.sin(a) * q * d * 0.38);
    b.scale.set(1, 0.85, 0.7);
  }
  if (flower) for (let i = 0; i < 16; i++) { const a = r() * 2.6 + 0.27, u = 0.15 + r() * 0.75, q = Math.sqrt(1 - u * u * 0.8); ball(g, M.t(flower), 0.04, Math.cos(a) * q * w * 0.47, u * h, Math.sin(a) * q * d * 0.47); }
};
export const palm = (p: THREE.Object3D, M: Mats, x: number, z: number, h: number, lean: number, seed: number) => {
  const r = rng(seed), g = group(p, x, 0, z), trunk = M.t("#a8743c"), ring = M.t("#8a5a2c");
  const at = (t: number): [number, number, number] => [lean * t * t, h * t, 0];
  tube(g, trunk, [at(0), at(0.3), at(0.65), at(1)], 0.13);
  for (let t = 0.08; t < 1; t += 0.11) { const [px, py] = at(t); mesh(g, new THREE.TorusGeometry(0.135, 0.02, 6, 20).rotateX(Math.PI / 2), ring, px, py, 0); }
  const top = group(g, ...at(1));
  for (let i = 0; i < 9; i++) blade(top, M.t(i % 2 ? "#3fae3b" : "#2f9438"), M.t("#8cc438"), 1.6 + r() * 0.7, 0.26, 0.25 + r() * 0.6, (i / 9) * 6.28 + r() * 0.3, 0.55);
  for (let i = 0; i < 3; i++) ball(top, M.t("#8a5636"), 0.12, Math.cos(i * 2.1) * 0.13, -0.1, Math.sin(i * 2.1) * 0.13);
};
export const tree = (p: THREE.Object3D, M: Mats, x: number, z: number, s: number, seed: number, red = false) => {
  const r = rng(seed), g = group(p, x, 0, z);
  cyl(g, M.t("#8a5636"), 0.13 * s, 0.22 * s, 2.0 * s, 0, 1.0 * s, 0, 10);
  for (const [dx, dy, rr] of [[0, 2.7, 1.15], [-0.95, 2.2, 0.8], [0.95, 2.3, 0.85], [0.2, 3.6, 0.75]]) ball(g, M.t(["#3fae3b", "#62c641", "#2f9438"][Math.floor(r() * 3)]), rr * s, dx * s, dy * s, (r() - 0.5) * 0.4);
  if (red) for (let i = 0; i < 38; i++) { const a = r() * 6.3, u = r(); const b = ball(g, M.t(i % 3 ? "#f0402c" : "#ff7a2c"), (0.14 + r() * 0.12) * s, Math.cos(a) * u * 1.6 * s, (2.2 + r() * 2.0) * s, 0.95 * s + Math.sin(a) * 0.2); b.scale.set(1.3, 0.7, 1); }
};
