import * as THREE from "three";
import { toon, canvasTex, mesh, box, cyl, ball, tube, G } from "../../../../../toon/kit";
import { Mats, group } from "./camp-kit";
export const RIM_Y = 0.56;
export const HINGE_X = -0.27;
export const LID_LEN = 0.55;
export const OPEN = (100 * Math.PI) / 180;
const OV = 0.8;
const flowers = () => canvasTex(2048, 512, (g: G) => {
  g.fillStyle = "#fbfdff"; g.fillRect(0, 0, 2048, 512);
  const band = (y: number, h: number) => { g.fillStyle = "#1f62d6"; g.fillRect(0, y, 2048, h); };
  band(52, 16); band(266, 10); band(456, 22);
  for (let i = 0; i <= 8; i++) {
    const x = i * 256, y = 166;
    g.fillStyle = "#2a74e0"; for (let k = 0; k < 6; k++) { const a = (k * Math.PI) / 3; g.beginPath(); g.ellipse(x + Math.cos(a) * 40, y + Math.sin(a) * 40, 34, 21, a, 0, 7); g.fill(); }
    g.fillStyle = "#ffd23c"; g.beginPath(); g.arc(x, y, 23, 0, 7); g.fill();
    g.strokeStyle = "#1f62d6"; g.lineWidth = 9; g.lineCap = "round"; g.beginPath(); g.moveTo(x + 76, y + 14); g.quadraticCurveTo(x + 128, y - 44, x + 180, y + 14); g.stroke();
    g.fillStyle = "#2a9a70"; for (const s of [-1, 1]) { g.beginPath(); g.ellipse(x + 128 + s * 26, y - 6, 26, 12, -s * 0.6, 0, 7); g.fill(); }
    g.fillStyle = "#2a74e0"; g.beginPath(); g.arc(x + 128, 380, 14, 0, 7); g.fill();
  }
});
const oval = (rx: number, hole?: number) => {
  const s = new THREE.Shape(); s.absellipse(0, 0, rx, rx * OV, 0, Math.PI * 2, false, 0);
  if (hole) { const h = new THREE.Path(); h.absellipse(0, 0, hole, hole * 0.76, 0, Math.PI * 2, true, 0); s.holes.push(h); }
  return s;
};
const slab = (p: THREE.Object3D, m: THREE.Material, s: THREE.Shape, h: number, x: number, y: number, z: number) =>
  mesh(p, new THREE.ExtrudeGeometry(s, { depth: h - 0.012, bevelEnabled: true, bevelThickness: 0.006, bevelSize: 0.006, bevelOffset: -0.006, bevelSegments: 2, curveSegments: 40 }).rotateX(-Math.PI / 2).translate(0, 0.006, 0), m, x, y, z);
export type Loo = { lid: THREE.Group; apply: (k: number) => void };
export const toilet = (still: THREE.Object3D, live: THREE.Object3D, M: Mats, o: { x: number; y: number; z: number; s?: number; wall: number; tank?: number }): Loo => {
  const s = o.s ?? 1, g = group(still, o.x, o.y, o.z); g.scale.setScalar(s);
  const wz = (o.wall - o.z) / s, tankY = o.tank ?? 2.4;
  const china = toon("#ffffff", flowers(), { emissive: new THREE.Color("#2a2a34") }), white = M.t("#fbfdff", "#2a2a34"), inside = M.t("#245a86"), water = M.t("#2f9ad0", "#0e3a5c");
  const wood = M.t("#c8702c"), woodHi = M.t("#e08c3c"), gold = M.t("#f4bc30", "#4a3000"), copper = M.t("#e8a040", "#3a2000");
  const lathe = (pts: number[][], m: THREE.Material) => { const l = mesh(g, new THREE.LatheGeometry(pts.map(([x, y]) => new THREE.Vector2(x, y)), 56), m); l.scale.z = OV; return l; };
  lathe([[0.001, 0], [0.185, 0], [0.19, 0.035], [0.14, 0.075], [0.11, 0.14], [0.12, 0.21], [0.19, 0.27], [0.25, 0.35], [0.268, 0.44], [0.262, 0.49], [0.285, 0.505], [0.285, 0.525]], china);
  slab(g, white, oval(0.285, 0.215), 0.024, 0, 0.506, 0);
  const inner = mesh(g, new THREE.LatheGeometry([[0.001, 0.36], [0.11, 0.37], [0.18, 0.43], [0.215, 0.527]].map(([x, y]) => new THREE.Vector2(x, y)), 56), toon("#1c466c", null, { side: THREE.BackSide, emissive: new THREE.Color("#06182c") }), 0, 0, 0, false, false);
  inner.scale.z = 0.76; void inside;
  const w = mesh(g, new THREE.CircleGeometry(0.19, 48).rotateX(-Math.PI / 2), water, 0, 0.44, 0, false, false); w.scale.z = 0.76;
  slab(g, wood, oval(0.278, 0.21), 0.035, 0, RIM_Y - 0.035, 0);
  box(g, white, 0.11, 0.07, 0.3, HINGE_X - 0.045, 0.495, 0);
  for (const z of [-0.09, 0.09]) cyl(g, gold, 0.024, 0.024, 0.055, HINGE_X - 0.012, RIM_Y, z, 16).rotation.x = Math.PI / 2;
  const pz = wz + 0.075, px = HINGE_X - 0.17;
  tube(g, copper, [[HINGE_X + 0.05, 0.43, 0], [px + 0.07, 0.43, 0], [px, 0.46, -0.07], [px, 0.5, -0.2], [px, 0.52, pz + 0.2], [px, 0.56, pz + 0.04], [px, 0.72, pz], [px, 1.3, pz], [px, tankY + 0.02, pz]], 0.038);
  for (const y of [0.9, 1.5, tankY - 0.05]) { cyl(g, gold, 0.052, 0.052, 0.05, px, y, pz, 20); box(g, gold, 0.05, 0.035, pz - wz, px, y, (pz + wz) / 2); }
  const tz = wz + 0.14;
  box(g, white, 0.52, 0.3, 0.26, px, tankY + 0.17, tz);
  box(g, gold, 0.58, 0.045, 0.3, px, tankY + 0.34, tz + 0.01); box(g, gold, 0.55, 0.03, 0.28, px, tankY + 0.025, tz);
  for (const x of [-0.13, 0, 0.13]) { const d = cyl(g, M.t("#2a74e0"), x ? 0.035 : 0.065, x ? 0.035 : 0.065, 0.02, px + x, tankY + 0.18, tz + 0.135, 24); d.rotation.x = Math.PI / 2; }
  cyl(g, M.t("#ffd23c"), 0.028, 0.028, 0.025, px, tankY + 0.18, tz + 0.145, 20).rotation.x = Math.PI / 2;
  for (const x of [-0.2, 0.2]) { box(g, gold, 0.035, 0.2, 0.035, px + x, tankY - 0.08, wz + 0.02); box(g, gold, 0.035, 0.035, 0.22, px + x, tankY - 0.01, wz + 0.11); }
  const cx = px + 0.36;
  box(g, gold, 0.16, 0.03, 0.035, px + 0.31, tankY + 0.27, tz + 0.02);
  for (let y = tankY + 0.24, i = 0; y > tankY - 0.72; y -= 0.047, i++) { const l = mesh(g, new THREE.TorusGeometry(0.022, 0.007, 8, 16), gold, cx, y, tz + 0.02, false, false); l.scale.y = 1.35; l.rotation.y = i % 2 ? Math.PI / 2 : 0; }
  cyl(g, woodHi, 0.035, 0.028, 0.13, cx, tankY - 0.79, tz + 0.02, 16); ball(g, woodHi, 0.038, cx, tankY - 0.87, tz + 0.02);
  const lid = group(live, o.x + HINGE_X * s, o.y + RIM_Y * s, o.z); lid.scale.setScalar(s);
  const leaf = group(lid);
  const r = LID_LEN / 2;
  slab(leaf, wood, oval(r), 0.038, r, 0.002, 0);
  slab(leaf, woodHi, oval(r - 0.045), 0.02, r, 0.036, 0);
  slab(leaf, woodHi, oval(r - 0.05), 0.012, r, -0.006, 0);
  ball(leaf, gold, 0.03, LID_LEN - 0.08, 0.07, 0);
  const apply = (k: number) => { lid.rotation.z = k * OPEN; leaf.rotation.x = -0.62 * k; };
  apply(0);
  return { lid, apply };
};
