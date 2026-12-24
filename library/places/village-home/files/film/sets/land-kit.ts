import * as THREE from "three";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
import { setRamp, HARD, sunRig, mesh } from "../../../../../toon/kit";
import { Look } from "../night";
import { Set3 } from "./common";
import { Mats, group, noink } from "./camp-kit";
export type StageO = { look?: Partial<Look>; ink?: Partial<Look["ink"]>; aim?: [number, number, number]; span?: number; dist?: number; from?: [number, number, number]; sun?: string; k?: number; sky?: string; ground?: string; amb?: number };
export const stage = (bg: string, o: StageO = {}) => {
  setRamp(HARD);
  const scene = new THREE.Scene(); scene.background = new THREE.Color(bg);
  const root = new THREE.Group(); scene.add(root);
  const from = o.from ?? [-3.4, 4.6, 3.4], aim = new THREE.Vector3(...(o.aim ?? [0, 0.5, -3])), span = o.span ?? 16, dist = o.dist ?? 45;
  sunRig(root, { from, color: o.sun ?? "#fff1d4", k: o.k ?? 0.72, sky: o.sky ?? "#b4c8ff", ground: o.ground ?? "#d4a494", amb: o.amb ?? 0.58 });
  const sun = root.children.find((x) => (x as THREE.DirectionalLight).isDirectionalLight) as THREE.DirectionalLight;
  const d = new THREE.Vector3(...from).normalize();
  sun.position.copy(aim).addScaledVector(d, dist); sun.target.position.copy(aim);
  const c = sun.shadow.camera; c.left = -span; c.right = span; c.top = span; c.bottom = -span; c.near = 2; c.far = dist * 2; c.updateProjectionMatrix();
  sun.shadow.bias = -0.0004; sun.shadow.normalBias = 0.02; sun.shadow.radius = 1.8;
  const look: Look = {
    cInf: 5, bloom: [0.15, 0.98],
    ink: { color: "#0b0712", widthNear: 3.6, widthFar: 2.0, depthLo: 0.006, depthHi: 0.012, distNear: 5, distFar: 40, ...o.ink },
    grade: { contrast: 1.07, sat: 1.12, vig: 0.45, shadow: [-0.01, -0.005, 0.02], light: [0.01, 0.005, -0.01], vigTint: [0.74, 0.72, 0.86] },
    ...o.look,
  };
  const set: Set3 = {
    scene, look, actors: new Map(), apply: () => {},
    lit: { from: -1, key: "#ffffff", shade: "#c9c3ea", rim: "rgba(255,190,92,0.95)" },
    shadow: { light: [d.x * 60, d.y * 60, d.z * 60], planes: [{ axis: "y", at: 0.004, k: 0.45, soft: 2, col: "#2e2070" }] },
    room: [-6, 6, 0.1, 9, -2, 16],
  };
  return { set, scene, root };
};
export const rb = (p: THREE.Object3D, m: THREE.Material, w: number, h: number, d: number, x: number, y: number, z: number, r = 0.04) =>
  mesh(p, new RoundedBoxGeometry(w, h, d, 3, Math.min(r, w / 2.02, h / 2.02, d / 2.02)), m, x, y, z);
export const waterPot = (p: THREE.Object3D, M: Mats, x: number, y: number, z: number, s: number, col = "#d8673a", band = "#fff4de") => {
  const g = group(p, x, y, z); g.scale.setScalar(s);
  const pts = ([[0.001, 0], [0.09, 0.005], [0.16, 0.07], [0.19, 0.16], [0.165, 0.25], [0.085, 0.3], [0.075, 0.33], [0.11, 0.36], [0.085, 0.365], [0.001, 0.34]] as const).map(([a, b]) => new THREE.Vector2(a, b));
  mesh(g, new THREE.LatheGeometry(pts, 28), M.t(col), 0, 0, 0);
  const t = mesh(g, new THREE.TorusGeometry(0.188, 0.012, 6, 32), M.t(band), 0, 0.17, 0, false); t.rotation.x = Math.PI / 2;
  const t2 = mesh(g, new THREE.TorusGeometry(0.168, 0.008, 6, 32), M.t(band), 0, 0.235, 0, false); t2.rotation.x = Math.PI / 2;
  return g;
};
export const garland = (p: THREE.Object3D, M: Mats, a: [number, number, number], b: [number, number, number], sag: number, r0 = 0.04) => {
  const len = Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]), n = Math.round(len / (r0 * 1.6));
  const geo = new THREE.IcosahedronGeometry(r0, 1);
  for (let i = 0; i <= n; i++) { const t = i / n; mesh(p, geo, M.t(i % 5 === 4 ? "#3fae3b" : i % 2 ? "#ffa51e" : "#ffd21e", "#3a1c00"), a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t - sag * 4 * t * (1 - t), a[2] + (b[2] - a[2]) * t); }
};
export { group, noink };
