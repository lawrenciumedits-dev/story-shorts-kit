import * as THREE from "three";
import { cyl, ball, box, tube, mesh, rng, G } from "../../../../../toon/kit";
import { Mats } from "./camp-kit";
import { rbox, card } from "./desk-kit";
export const frondGeo = (len: number, w: number, droop: number) => {
  const N = 14, pos: number[] = [], idx: number[] = [], uv: number[] = [];
  for (let i = 0; i <= N; i++) {
    const t = i / N, x = t * len, y = Math.sin(t * 2.3) * len * 0.3 - droop * t * t * len, half = w * Math.sin(Math.PI * Math.min(1, t * 0.9 + 0.07)) * (i % 2 ? 1 : 0.7);
    pos.push(x, y - half * 0.35, half, x, y, 0, x, y - half * 0.35, -half); uv.push(t, 0, t, 0.5, t, 1);
    if (i < N) { const a = i * 3; idx.push(a, a + 3, a + 1, a + 1, a + 3, a + 4, a + 1, a + 4, a + 2, a + 2, a + 4, a + 5); }
  }
  const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute("uv", new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(idx); g.computeVertexNormals(); return g;
};
export const palm = (p: THREE.Object3D, M: Mats, x: number, z: number, s: number, seed: number) => {
  const r = rng(seed);
  cyl(p, M.t("#2a68c8"), 0.19 * s, 0.13 * s, 0.38 * s, x, 0.19 * s, z); cyl(p, M.t("#f4bc30"), 0.21 * s, 0.21 * s, 0.055 * s, x, 0.39 * s, z);
  cyl(p, M.t("#f4bc30"), 0.16 * s, 0.16 * s, 0.035 * s, x, 0.2 * s, z);
  tube(p, M.t("#a86a38"), [[x, 0.35 * s, z], [x + 0.03, 0.8 * s, z], [x, 1.25 * s, z]], 0.035 * s);
  for (let i = 0; i < 6; i++) cyl(p, M.t("#8a5230"), 0.048 * s, 0.038 * s, 0.035 * s, x + 0.02, (0.5 + i * 0.13) * s, z, 12);
  const leaf = [M.t("#3fae3b", "#0a2a08"), M.t("#62c641", "#123008"), M.t("#2f9438", "#081e08")];
  for (const m of leaf) (m as THREE.MeshToonMaterial).side = THREE.DoubleSide;
  for (let i = 0; i < 11; i++) {
    const l = mesh(p, frondGeo((0.5 + r() * 0.24) * s, 0.09 * s, 0.35 + r() * 0.4), leaf[i % 3], x, (1.22 + (i % 3) * 0.05) * s, z);
    l.rotation.order = "YZX"; l.rotation.y = (i / 11) * Math.PI * 2 + r() * 0.3; l.rotation.z = (i % 3) * 0.32 - 0.05;
  }
  ball(p, M.t("#62c641"), 0.06 * s, x, 1.26 * s, z);
};
const art = (kind: "boat" | "duck" | "flower") => (g: G) => {
  const w = g.canvas.width, h = g.canvas.height;
  const sky = g.createLinearGradient(0, 0, 0, h); sky.addColorStop(0, "#2ea4f4"); sky.addColorStop(1, "#c8ecff"); g.fillStyle = sky; g.fillRect(0, 0, w, h);
  const dot = (c: string, x: number, y: number, r: number) => { g.fillStyle = c; g.beginPath(); g.arc(x * w, y * h, r * w, 0, 7); g.fill(); };
  const poly = (c: string, pts: number[]) => { g.fillStyle = c; g.strokeStyle = "#1a1030"; g.lineWidth = w * 0.012; g.beginPath(); g.moveTo(pts[0] * w, pts[1] * h); for (let i = 2; i < pts.length; i += 2) g.lineTo(pts[i] * w, pts[i + 1] * h); g.closePath(); g.fill(); g.stroke(); };
  const sea = (y: number) => { g.fillStyle = "#1668c0"; g.fillRect(0, y * h, w, h); g.fillStyle = "#3a90e0"; for (let x = 0; x < 1.05; x += 0.14) dot("#3a90e0", x, y + 0.02, 0.07); g.fillRect(0, (y + 0.08) * h, w, h); };
  if (kind === "boat") {
    dot("#ffd23c", 0.82, 0.22, 0.09); dot("#fff", 0.16, 0.28, 0.07); dot("#fff", 0.24, 0.25, 0.09);
    sea(0.72);
    poly("#fff8ee", [0.49, 0.1, 0.49, 0.64, 0.2, 0.64]); poly("#e8412f", [0.52, 0.2, 0.52, 0.64, 0.74, 0.64]);
    poly("#8a5030", [0.14, 0.68, 0.84, 0.68, 0.72, 0.84, 0.26, 0.84]); poly("#ffd23c", [0.49, 0.08, 0.62, 0.11, 0.49, 0.15]);
  } else if (kind === "duck") {
    sea(0.66); dot("#ffd21c", 0.52, 0.66, 0.2); dot("#ffd21c", 0.34, 0.42, 0.13); poly("#ff8a20", [0.25, 0.4, 0.08, 0.47, 0.25, 0.52]); dot("#20142c", 0.32, 0.38, 0.022); poly("#ffb810", [0.48, 0.6, 0.76, 0.54, 0.64, 0.74]);
  } else {
    g.fillStyle = "#fff0c8"; g.fillRect(0, 0, w, h);
    for (const [x, y, c] of [[0.3, 0.32, "#e8412f"], [0.68, 0.24, "#ff6ab0"], [0.52, 0.45, "#ff8a20"]] as const) { g.strokeStyle = "#2f9438"; g.lineWidth = w * 0.035; g.beginPath(); g.moveTo(x * w, y * h); g.lineTo(0.5 * w, 0.75 * h); g.stroke(); for (let k = 0; k < 6; k++) dot(c, x + Math.cos(k) * 0.1, y + Math.sin(k) * 0.08, 0.08); dot("#ffd23c", x, y, 0.06); }
    poly("#2a68c8", [0.32, 0.66, 0.68, 0.66, 0.6, 0.92, 0.4, 0.92]);
  }
};
export const picture = (root: THREE.Object3D, still: THREE.Object3D, frame: THREE.Material, x: number, y: number, wall: number, w: number, h: number, kind: "boat" | "duck" | "flower") => {
  card(root, w, h, x, y, wall + 0.03, art(kind), 384);
  for (const s of [-1, 1]) { rbox(still, frame, 0.07, h + 0.12, 0.07, x + s * (w / 2 + 0.025), y, wall + 0.035, 0.02); rbox(still, frame, w + 0.12, 0.07, 0.07, x, y + s * (h / 2 + 0.025), wall + 0.035, 0.02); }
  for (const a of [-1, 1]) for (const b of [-1, 1]) ball(still, frame, 0.055, x + a * (w / 2 + 0.03), y + b * (h / 2 + 0.03), wall + 0.05);
  box(still, frame, 0.008, 0.22, 0.008, x, y + h / 2 + 0.14, wall + 0.02); ball(still, frame, 0.03, x, y + h / 2 + 0.26, wall + 0.03);
};
