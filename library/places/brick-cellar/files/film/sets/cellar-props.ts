import * as THREE from "three";
import { rng, canvasTex, toon, flat, mesh, box, cyl, ball, contact } from "../../../../../toon/kit";
import { group, noink } from "./set-kit";
export const cellarProps = (root: THREE.Object3D) => {
  const r = rng(51);
  const wood = toon("#96603c"), woodL = toon("#b47c4c"), woodD = toon("#5c3830"), iron = toon("#443440"), sack = toon("#c4a070"), sackD = toon("#a88458");
  const cream = toon("#e8d4ac"), ochre = toon("#c08c44"), sage = toon("#7c8c68"), terra = toon("#a86048"), tin = toon("#98949c", null, { side: THREE.DoubleSide });
  for (const z of [-0.93, -0.775, -0.62]) box(root, woodL, 1.7, 0.055, 0.145, -1.15, 0.4225, z);
  for (const x of [-1.92, -1.15, -0.38]) { for (const z of [-0.94, -0.61]) box(root, woodD, 0.07, 0.4, 0.07, x, 0.2, z); box(root, woodD, 0.06, 0.06, 0.36, x, 0.15, -0.775); }
  contact(root, -1.15, 0.008, -0.775, 2.1, 0.8, 0.55, "24,8,30");
  const blanket = (x: number, m: THREE.Material, stripeM: THREE.Material) => {
    for (let i = 0; i < 2; i++) box(root, m, 0.42 - i * 0.03, 0.07, 0.36, x, 0.485 + i * 0.072, -0.775);
    box(root, stripeM, 0.05, 0.148, 0.366, x - 0.1, 0.522, -0.775);
    cyl(root, m, 0.035, 0.035, 0.42, x, 0.52, -0.6, 14).rotation.z = Math.PI / 2;
  };
  blanket(-1.7, sage, cream); blanket(-0.55, ochre, terra);
  const bag = (x: number, y: number, z: number, turn: number, m: THREE.Material) => {
    const g = group(root, x, y, z); g.rotation.y = turn;
    ball(g, m, 0.14, 0, 0, 0).scale.set(1.55, 0.72, 1.0); ball(g, m, 0.04, 0.23, 0.01, 0).scale.set(1, 0.7, 1.3);
    box(g, woodD, 0.012, 0.1, 0.16, 0.19, 0.02, 0.02);
  };
  for (let row = 0; row < 4; row++) for (let i = 0; i < 3 - (row > 2 ? 1 : 0); i++) bag(-2.0 + i * 0.4 + (row % 2) * 0.18, 0.1 + row * 0.17, -1.95, (r() - 0.5) * 0.25, row % 2 ? sackD : sack);
  for (const x of [-2.08, 2.08]) for (let row = 0; row < 3; row++) for (let i = 0; i < 3; i++) bag(x, 0.1 + row * 0.17, 0.5 + i * 0.4 + (row % 2) * 0.16, Math.PI / 2 + (r() - 0.5) * 0.25, (row + i) % 2 ? sackD : sack);
  const jars: { g: THREE.Group; x: number; ph: number }[] = [];
  const jar = (x: number, y: number, z: number) => {
    const g = group(root, x, y, z), m = [ochre, terra, sage, toon("#804868")][Math.floor(r() * 4)], h = 0.13 + r() * 0.06;
    cyl(g, m, 0.062, 0.062, h, 0, h / 2, 0, 16); cyl(g, cream, 0.066, 0.066, 0.03, 0, h + 0.012, 0, 16); box(g, cream, 0.07, 0.05, 0.01, 0, h * 0.45, 0.061);
    jars.push({ g, x, ph: r() * 6.3 });
  };
  for (const y of [0.92, 2.0]) {
    box(root, wood, 1.45, 0.04, 0.22, -1.2, y, -2.08);
    for (const x of [-1.85, -0.55]) box(root, woodD, 0.04, 0.16, 0.18, x, y - 0.09, -2.1);
    for (let i = 0; i < 7; i++) jar(-1.8 + i * 0.2 + (r() - 0.5) * 0.03, y + 0.02, -2.06);
  }
  const crate = group(root, -0.4, 0, -1.8);
  for (const y of [0.07, 0.2, 0.33]) { for (const z of [-0.2, 0.2]) box(crate, woodL, 0.6, 0.09, 0.03, 0, y, z); for (const x of [-0.29, 0.29]) box(crate, wood, 0.03, 0.09, 0.4, x, y, 0); }
  for (let i = 0; i < 26; i++) ball(crate, toon(i % 2 ? "#b89060" : "#a47c54"), 0.055, (r() - 0.5) * 0.46, 0.32 + r() * 0.09, (r() - 0.5) * 0.3).scale.x = 1.3;
  contact(root, -0.4, 0.008, -1.8, 0.9, 0.7, 0.5, "24,8,30");
  mesh(root, new THREE.CylinderGeometry(0.17, 0.13, 0.3, 24, 1, true), tin, 0.3, 0.15, -1.85);
  const water = mesh(root, new THREE.CircleGeometry(0.152, 24).rotateX(-Math.PI / 2), toon("#8c88b0"), 0.3, 0.24, -1.85, false, true);
  mesh(root, new THREE.TorusGeometry(0.17, 0.012, 8, 32).rotateX(Math.PI / 2), tin, 0.3, 0.3, -1.85);
  mesh(root, new THREE.TorusGeometry(0.165, 0.008, 8, 24, Math.PI), iron, 0.3, 0.3, -1.85);
  const barrel = (x: number, z: number) => {
    const pts = [[0.001, 0], [0.22, 0], [0.27, 0.2], [0.285, 0.37], [0.27, 0.55], [0.22, 0.75], [0.001, 0.75]].map(([a, b]) => new THREE.Vector2(a, b));
    mesh(root, new THREE.LatheGeometry(pts, 24), wood, x, 0, z);
    for (const [y, rr] of [[0.08, 0.245], [0.25, 0.28], [0.5, 0.28], [0.68, 0.243]]) mesh(root, new THREE.TorusGeometry(rr, 0.014, 8, 36).rotateX(Math.PI / 2), iron, x, y, z);
    contact(root, x, 0.008, z, 0.8, 0.8, 0.5, "24,8,30");
  };
  barrel(-1.95, -1.4); barrel(2.0, -0.45); barrel(-1.98, 2.3);
  for (const s of [-1, 1]) {
    for (const z of [-0.2, 1.9, 3.6]) {
      box(root, wood, 0.24, 0.04, 0.9, s * 2.17, 1.45, z);
      for (let i = 0; i < 3; i++) { const m = [cream, sage, terra][(i + (s > 0 ? 1 : 0)) % 3]; cyl(root, m, 0.075, 0.075, 0.18, s * 2.17, 1.56, z - 0.28 + i * 0.28, 16); }
    }
    for (const [z, k] of [[2.9, 2], [3.9, 1]]) for (let i = 0; i < k; i++) { box(root, i % 2 ? wood : woodL, 0.45, 0.36, 0.55, s * 2.03, 0.18 + i * 0.37, z); box(root, woodD, 0.47, 0.04, 0.57, s * 2.03, 0.18 + i * 0.37, z); }
  }
  const web = canvasTex(256, 256, (g) => {
    g.strokeStyle = "rgba(235,225,245,0.65)"; g.lineWidth = 2.5;
    const n = 6, at = (i: number, d: number): [number, number] => [Math.cos((i / n) * 1.57) * d, Math.sin((i / n) * 1.57) * d];
    for (let i = 0; i <= n; i++) { g.beginPath(); g.moveTo(0, 0); g.lineTo(...at(i, 250)); g.stroke(); }
    for (let d = 45; d < 240; d += 38) for (let i = 0; i < n; i++) { const [a, b] = at(i, d), [c, e] = at(i + 1, d), [mx, my] = at(i + 0.5, d * 0.86); g.beginPath(); g.moveTo(a, b); g.quadraticCurveTo(mx, my, c, e); g.stroke(); }
  });
  const webM = flat("#ffffff", web, { transparent: true, depthWrite: false, side: THREE.DoubleSide });
  const w1 = noink(mesh(root, new THREE.PlaneGeometry(0.6, 0.6), webM, -1.86, 1.95, -2.17, false, false));
  noink(mesh(root, new THREE.PlaneGeometry(0.4, 0.4), webM, -2.28, 1.5, -1.95, false, false)).rotation.y = Math.PI / 2;
  return (T: number, shake: number) => {
    for (const j of jars) { j.g.position.x = j.x + shake * 0.007 * Math.sin(T * 41 + j.ph); j.g.rotation.z = shake * 0.035 * Math.sin(T * 33 + j.ph); }
    water.position.y = 0.24 + 0.004 * Math.sin(T * 2) + shake * 0.015 * Math.sin(T * 19);
    w1.rotation.z = 0.015 * Math.sin(T * 1.4) + shake * 0.04 * Math.sin(T * 13);
  };
};
