import * as THREE from "three";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
import { setRamp, HARD, sunRig, canvasTex, toon, flat, mesh, rng, G } from "../../../../../toon/kit";
import { NOINK, Look } from "../night";
import { Set3 } from "./common";
export const c01 = (v: number) => Math.max(0, Math.min(1, v));
export const sm = (v: number) => { const k = c01(v); return k * k * (3 - 2 * k); };
const LOOK: Look = {
  cInf: 5, ink: { color: "#0b0712", widthNear: 3.8, widthFar: 2.4, depthLo: 0.006, depthHi: 0.012, distNear: 5, distFar: 30 }, bloom: [0.15, 0.98],
  grade: { contrast: 1.07, sat: 1.12, vig: 0.5, shadow: [-0.01, -0.005, 0.02], light: [0.01, 0.005, -0.01], vigTint: [0.72, 0.66, 0.82] },
};
export const stage = (bg: string, o: { sun?: string; k?: number; sky?: string; ground?: string; amb?: number } = {}) => {
  setRamp(HARD);
  const scene = new THREE.Scene(); scene.background = new THREE.Color(bg);
  const root = new THREE.Group(); scene.add(root);
  const from: [number, number, number] = [-2.6, 4.4, 3.6];
  sunRig(root, { from, color: o.sun ?? "#fff1d4", k: o.k ?? 0.66, sky: o.sky ?? "#c4d2ff", ground: o.ground ?? "#d0a890", amb: o.amb ?? 0.62, at: [0, 1, -0.8], span: 7 });
  const sun = root.children.find((x) => (x as THREE.DirectionalLight).isDirectionalLight) as THREE.DirectionalLight;
  const hemi = root.children.find((x) => (x as THREE.HemisphereLight).isHemisphereLight) as THREE.HemisphereLight;
  const d = new THREE.Vector3(...from).normalize();
  const set: Set3 = {
    scene, look: LOOK, actors: new Map(), apply: () => {},
    lit: { from: -1, key: "#ffffff", shade: "#c9c3ea", rim: "rgba(255,190,92,0.95)" },
    shadow: { light: [d.x * 60, d.y * 60, d.z * 60], planes: [{ axis: "y", at: 0.004, k: 0.45, soft: 2, col: "#2e2070" }] },
    room: [-5.6, 5.6, 0.1, 5.4, -2.4, 12],
  };
  return { set, scene, root, sun, hemi };
};
export const rbox = (p: THREE.Object3D, m: THREE.Material, w: number, h: number, d: number, x: number, y: number, z: number, r = 0.04) =>
  mesh(p, new RoundedBoxGeometry(w, h, d, 3, Math.min(r, w / 2.02, h / 2.02, d / 2.02)), m, x, y, z);
export const paint = (w: number, h: number, draw: (g: G) => void) => toon("#ffffff", canvasTex(w, h, draw));
export const card = (p: THREE.Object3D, w: number, h: number, x: number, y: number, z: number, draw: (g: G) => void, px = 256, alpha = false) => {
  const m = mesh(p, new THREE.PlaneGeometry(w, h), flat("#ffffff", canvasTex(px, Math.round((px * h) / w), draw), alpha ? { transparent: true, depthWrite: false } : {}), x, y, z, false, false);
  m.layers.set(NOINK); return m;
};
export const floor = (p: THREE.Object3D, draw: (g: G) => void, k = 190) => {
  const W = 18, D = 16, z0 = -3.5;
  const m = paint(W * k, D * k, (g) => { g.setTransform(k, 0, 0, k, (W / 2) * k, -z0 * k); draw(g); });
  return mesh(p, new THREE.PlaneGeometry(W, D).rotateX(-Math.PI / 2), m, 0, 0, z0 + D / 2, false, true);
};
export const planks = (g: G, cols: string[], line: string, w = 0.34, seed = 7) => {
  const r = rng(seed);
  for (let x = -9; x < 9; x += w) {
    let z = -3.5 - r() * 2;
    while (z < 12.5) { const l = 1.4 + r() * 2.2; g.fillStyle = cols[Math.floor(r() * cols.length)]; g.fillRect(x, z, w + 0.002, l); g.fillStyle = line; g.fillRect(x, z, w, 0.022); g.fillStyle = "rgba(255,240,205,0.16)"; g.fillRect(x + 0.05, z + 0.1, 0.035, l - 0.3); z += l; }
    g.fillStyle = line; g.fillRect(x, -3.5, 0.02, 16);
  }
};
export const spot = (g: G, x: number, z: number, w: number, d: number, a = 0.3) => {
  g.save(); g.translate(x, z); g.scale(w / 2, d / 2);
  const gr = g.createRadialGradient(0, 0, 0, 0, 0, 1); gr.addColorStop(0, `rgba(30,12,50,${a})`); gr.addColorStop(0.7, `rgba(30,12,50,${a * 0.8})`); gr.addColorStop(1, "rgba(30,12,50,0)");
  g.fillStyle = gr; g.fillRect(-1, -1, 2, 2); g.restore();
};
export const sides = (p: THREE.Object3D, m: THREE.Material, z0 = -3, z1 = 12.5, h = 9) => {
  for (const s of [-1, 1]) mesh(p, new THREE.PlaneGeometry(z1 - z0, h).rotateY((-s * Math.PI) / 2), m, s * 6, h / 2, (z0 + z1) / 2, false, true);
};
export const star = (r: number, r2 = r * 0.42) => {
  const s = new THREE.Shape();
  for (let i = 0; i <= 10; i++) { const a = Math.PI / 2 + (i * Math.PI) / 5, q = i % 2 ? r2 : r; if (i) s.lineTo(Math.cos(a) * q, Math.sin(a) * q); else s.moveTo(Math.cos(a) * q, Math.sin(a) * q); }
  return s;
};
