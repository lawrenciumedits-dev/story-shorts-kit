import * as THREE from "three";
import { mesh, box, cyl, ball, contact } from "../../../../../toon/kit";
import { Mats } from "./camp-kit";
import { rb, group, waterPot, garland } from "./land-kit";
import { WOOD, WOODD, border } from "./village-kit";
import { V3 } from "../../../../types";
export const STALL: V3 = [1.35, 0, -0.25];
export const POST: V3 = [-2.1, 0, 0.6];
const IRON = "#6a6a96", IRONL = "#c8d0f0";
const hammer = (p: THREE.Object3D, M: Mats, x: number, y: number, z: number, rz: number) => {
  const g = group(p, x, y, z); g.rotation.z = rz;
  cyl(g, M.t("#e0a050"), 0.018, 0.022, 0.26, 0, -0.13, 0, 8); rb(g, M.t(IRON), 0.15, 0.07, 0.065, 0, 0.01, 0, 0.012); rb(g, M.t(IRONL), 0.02, 0.078, 0.072, 0.075, 0.01, 0, 0.006);
};
const sickle = (p: THREE.Object3D, M: Mats, x: number, y: number, z: number) => {
  cyl(p, M.t("#d8402c"), 0.022, 0.022, 0.12, x, y - 0.06, z, 8);
  mesh(p, new THREE.TorusGeometry(0.11, 0.016, 6, 24, Math.PI * 1.35), M.t(IRONL), x + 0.085, y - 0.19, z).rotation.z = Math.PI * 0.82;
};
const coil = (p: THREE.Object3D, M: Mats, x: number, y: number, z: number) => { for (let i = 0; i < 4; i++) mesh(p, new THREE.TorusGeometry(0.11 - i * 0.006, 0.016, 6, 24), M.t(i % 2 ? "#e8c070" : "#d0a050"), x + i * 0.004, y - i * 0.012, z + i * 0.012); };
const brass = (p: THREE.Object3D, M: Mats, x: number, y: number, z: number, s: number) => waterPot(p, M, x, y, z, s, "#f0b830", "#fff0a0");
export const stall = (p: THREE.Object3D, M: Mats) => {
  const [sx, , sz] = STALL, g = group(p, sx, 0, sz), wood = M.t(WOOD), dark = M.t(WOODD);
  rb(g, M.t("#e8a85c"), 1.5, 0.07, 0.55, 0, 0.815, 0, 0.02);
  for (const x of [-0.69, 0.69]) for (const z of [-0.22, 0.22]) rb(g, dark, 0.09, 0.79, 0.09, x, 0.395, z, 0.02);
  for (let i = 0; i < 9; i++) rb(g, M.t(i % 2 ? "#28b0a8" : "#1f98a0"), 0.146, 0.62, 0.035, -0.6 + i * 0.15, 0.43, 0.215, 0.012);
  border(g, 1.36, 0.17, 0, 0.66, 0.236, "#e8412f", "#ffe89a");
  rb(g, wood, 1.4, 0.05, 0.46, 0, 0.14, -0.02, 0.015);
  for (const x of [-0.8, 0.8]) { rb(g, dark, 0.07, 2.42, 0.07, x, 1.21, 0.2, 0.02); rb(g, dark, 0.07, 2.85, 0.07, x, 1.425, -0.82, 0.02); }
  const run = 1.22, rise = 0.4, a = Math.atan2(rise, run), len = Math.hypot(run, rise);
  const aw = group(g, 0, 2.47, 0.3); aw.rotation.x = a;
  for (let i = 0; i < 8; i++) {
    const m = M.t(i % 2 ? "#fff4de" : "#ff5a36"), x = -0.84 + i * 0.24;
    box(aw, m, 0.241, 0.035, len, x, 0, -len / 2);
    box(g, m, 0.24, 0.06, 0.02, x, 2.45, 0.31);
    const s = mesh(g, new THREE.CircleGeometry(0.12, 20, Math.PI, Math.PI), m, x, 2.42, 0.322, true, false); (s.material as THREE.MeshToonMaterial).side = THREE.DoubleSide;
  }
  garland(g, M, [-0.8, 2.42, 0.36], [0, 2.42, 0.36], 0.09, 0.028); garland(g, M, [0, 2.42, 0.36], [0.8, 2.42, 0.36], 0.09, 0.028);
  cyl(g, wood, 0.028, 0.028, 1.66, 0, 2.02, -0.82, 8).rotation.z = Math.PI / 2;
  const hang = (x: number, f: (y: number) => void) => { cyl(g, M.t("#7a4a3a"), 0.006, 0.006, 0.09, x, 1.97, -0.79, 5); f(1.93); };
  hang(-0.68, (y) => hammer(g, M, -0.68, y - 0.24, -0.77, Math.PI)); hang(-0.48, (y) => sickle(g, M, -0.48, y, -0.77));
  hang(-0.18, (y) => coil(g, M, -0.18, y - 0.1, -0.79)); hang(0.12, (y) => hammer(g, M, 0.12, y - 0.25, -0.77, Math.PI));
  hang(0.36, (y) => brass(g, M, 0.36, y - 0.3, -0.77, 0.7)); hang(0.62, (y) => sickle(g, M, 0.6, y, -0.77));
  const top = 0.85;
  const sc = group(g, -0.45, top, -0.03);
  cyl(sc, dark, 0.09, 0.11, 0.035, 0, 0.018, 0, 16); cyl(sc, M.t("#e8b030"), 0.016, 0.02, 0.34, 0, 0.19, 0, 8); rb(sc, M.t("#e8b030"), 0.42, 0.02, 0.025, 0, 0.36, 0, 0.008); ball(sc, M.t("#ffd860"), 0.028, 0, 0.38, 0);
  for (const s of [-1, 1]) { for (const t of [-1, 1]) cyl(sc, M.t("#8a5a20"), 0.004, 0.004, 0.2, s * 0.2 + t * 0.035, 0.265, 0, 5).rotation.z = t * 0.36; cyl(sc, M.t("#f0b830"), 0.085, 0.05, 0.03, s * 0.2, 0.165, 0, 18); }
  waterPot(g, M, 0.55, top, -0.08, 0.75); brass(g, M, 0.32, top, -0.12, 0.55); brass(g, M, 0.63, top, 0.14, 0.42);
  hammer(g, M, 0.06, top + 0.04, 0.08, Math.PI / 2 - 0.02); hammer(g, M, 0.0, top + 0.04, -0.07, -Math.PI / 2);
  for (let i = 0; i < 3; i++) { const t = mesh(g, new THREE.TorusGeometry(0.085 - i * 0.01, 0.018, 6, 22), M.t(i % 2 ? "#e8c070" : "#d0a050"), -0.17, top + 0.02 + i * 0.026, -0.1); t.rotation.x = Math.PI / 2; }
  waterPot(g, M, 0.9, 0, 0.0, 1.15); waterPot(g, M, 0.98, 0, -0.45, 1.4, "#c8582e"); brass(g, M, -0.45, 0.165, 0.0, 0.7);
  for (const x of [0.0, 0.3]) { const s = ball(g, M.t("#e8cc88"), 0.15, x, 0.27, -0.05); s.scale.y = 0.85; }
  const po = group(p, POST[0], 0, POST[2]);
  cyl(po, wood, 0.06, 0.075, 0.76, 0, 0.38, 0, 14); ball(po, M.t("#e8412f"), 0.075, 0, 0.77, 0);
  for (let i = 0; i < 3; i++) { const t = mesh(po, new THREE.TorusGeometry(0.075, 0.016, 6, 24), M.t("#e8c878"), 0, 0.58 + i * 0.028, 0); t.rotation.x = Math.PI / 2; }
  contact(p, POST[0], 0.006, POST[2], 0.45, 0.45, 0.45); contact(p, sx, 0.006, sz, 2.2, 0.9, 0.35);
};
