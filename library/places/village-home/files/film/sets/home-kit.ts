import * as THREE from "three";
import { canvasTex, rng, toon, flat, mesh, box, cyl, ball, G } from "../../../../../toon/kit";
import { Mats } from "./camp-kit";
import { rb, group, waterPot, noink } from "./land-kit";
export const wallTex = (w: number, h: number, x0: number, y0: number) => canvasTex(Math.round(w * 220), Math.round(h * 220), (g: G) => {
  const r = rng(Math.round(x0 * 31 + y0 * 17 + w * 5) + 900);
  g.setTransform(220, 0, 0, -220, -x0 * 220, (y0 + h) * 220);
  g.fillStyle = "#d88a68"; g.fillRect(x0, y0, w, h);
  for (let i = 0; i < w * h * 9; i++) { g.fillStyle = i % 2 ? "rgba(255,190,150,0.12)" : "rgba(130,60,80,0.10)"; g.beginPath(); g.ellipse(x0 + r() * w, y0 + r() * h, 0.1 + r() * 0.35, 0.05 + r() * 0.18, r() * 3, 0, 7); g.fill(); }
  g.fillStyle = "#a8566a"; g.fillRect(x0, 0, w, 0.5);
  g.strokeStyle = g.fillStyle = "#fbeee6"; g.lineJoin = g.lineCap = "round";
  const line = (y: number, t: number) => { g.lineWidth = t; g.beginPath(); for (let x = x0; x <= x0 + w + 0.2; x += 0.2) g.lineTo(x, y + Math.sin(x * 7) * 0.004); g.stroke(); };
  line(0.56, 0.028); line(0.5, 0.014);
  for (let x = Math.floor(x0 / 0.18) * 0.18; x < x0 + w; x += 0.18) { g.lineWidth = 0.018; g.beginPath(); g.arc(x + 0.09, 0.58, 0.075, 0, Math.PI); g.stroke(); g.beginPath(); g.arc(x + 0.09, 0.6, 0.018, 0, 7); g.fill(); }
  for (let x = Math.floor(x0 / 0.62) * 0.62 + 0.3; x < x0 + w; x += 0.62) {
    const y = 1.02; for (let i = 0; i < 6; i++) { const a = (i / 6) * 6.283; g.beginPath(); g.ellipse(x + Math.cos(a) * 0.05, y + Math.sin(a) * 0.05, 0.036, 0.018, a, 0, 7); g.fill(); }
    g.fillStyle = "#f0b060"; g.beginPath(); g.arc(x, y, 0.022, 0, 7); g.fill(); g.fillStyle = "#fbeee6";
    for (const s of [-1, 1]) { g.beginPath(); g.ellipse(x + s * 0.07, y - 0.12, 0.05, 0.018, s * 0.6, 0, 7); g.fill(); }
  }
  line(2.42, 0.022); line(2.64, 0.022);
  for (let x = Math.floor(x0 / 0.24) * 0.24; x < x0 + w; x += 0.24) { g.beginPath(); g.moveTo(x + 0.12, 2.46); g.lineTo(x + 0.19, 2.53); g.lineTo(x + 0.12, 2.6); g.lineTo(x + 0.05, 2.53); g.fill(); g.beginPath(); g.arc(x, 2.53, 0.018, 0, 7); g.fill(); }
});
export const wallPiece = (p: THREE.Object3D, x0: number, x1: number, y0: number, y1: number, z: number) =>
  mesh(p, new THREE.PlaneGeometry(x1 - x0, y1 - y0), toon("#ffffff", wallTex(x1 - x0, y1 - y0, x0, y0)), (x0 + x1) / 2, (y0 + y1) / 2, z, false, true);
export const brassPot = (p: THREE.Object3D, M: Mats, x: number, y: number, z: number, s: number) => waterPot(p, M, x, y, z, s, "#e0a838", "#ffe89a");
export const shelf = (p: THREE.Object3D, M: Mats, x: number, y: number, z: number, w: number) => {
  rb(p, M.t("#8a4e38"), w, 0.06, 0.26, x, y - 0.03, z + 0.13, 0.015);
  for (const s of [-1, 1]) { const b = box(p, M.t("#70382c"), 0.05, 0.2, 0.04, x + s * (w / 2 - 0.12), y - 0.14, z + 0.05); b.rotation.x = 0; const d = box(p, M.t("#70382c"), 0.05, 0.04, 0.2, x + s * (w / 2 - 0.12), y - 0.08, z + 0.11); d.rotation.x = 0; }
};
export const folded = (p: THREE.Object3D, M: Mats, x: number, y: number, z: number, cols: string[], w = 0.34) => cols.forEach((c, i) => {
  rb(p, M.t(c), w - i * 0.025, 0.065, 0.2, x, y + 0.033 + i * 0.066, z, 0.028); rb(p, M.t("#f6dcae"), 0.035, 0.069, 0.205, x + w * 0.24 - i * 0.012, y + 0.033 + i * 0.066, z, 0.01);
});
export const lamp = (p: THREE.Object3D, M: Mats, x: number, y: number, z: number) => {
  const g = group(p, x, y, z), tin = M.t("#3c7a86"), brass = M.t("#d09838");
  cyl(g, tin, 0.085, 0.1, 0.08, 0, 0.04, 0, 16); cyl(g, brass, 0.06, 0.075, 0.035, 0, 0.097, 0, 14);
  const gl = mesh(g, new THREE.SphereGeometry(0.075, 18, 12), new THREE.MeshToonMaterial({ color: "#d8e4ff", transparent: true, opacity: 0.45, depthWrite: false }), 0, 0.18, 0, false, false); gl.scale.y = 1.25; noink(gl);
  cyl(g, M.t("#403050"), 0.008, 0.008, 0.06, 0, 0.14, 0, 6);
  cyl(g, tin, 0.035, 0.055, 0.04, 0, 0.285, 0, 12); ball(g, brass, 0.024, 0, 0.315, 0);
  for (const s of [-1, 1]) cyl(g, tin, 0.008, 0.008, 0.21, s * 0.09, 0.18, 0, 6);
  mesh(g, new THREE.TorusGeometry(0.092, 0.007, 6, 20, Math.PI), tin, 0, 0.29, 0);
};
export const duskTex = (seed: number) => canvasTex(512, 1024, (g) => {
  const r = rng(seed), gr = g.createLinearGradient(0, 0, 0, 1024); gr.addColorStop(0, "#38308c"); gr.addColorStop(0.45, "#7a62c0"); gr.addColorStop(0.68, "#f09a9c"); gr.addColorStop(1, "#ffc890"); g.fillStyle = gr; g.fillRect(0, 0, 512, 1024);
  for (let i = 0; i < 40; i++) { g.fillStyle = "#fff6e0"; g.beginPath(); g.arc(r() * 512, r() * 450, 1.5 + r() * 2.5, 0, 7); g.fill(); }
  const hill = (y: number, a: number, col: string, k: number) => { g.fillStyle = col; g.beginPath(); g.moveTo(0, 1024); for (let x = 0; x <= 512; x += 16) g.lineTo(x, y + Math.sin(x * 0.012 + k) * a + Math.sin(x * 0.033 + k * 2) * a * 0.4); g.lineTo(512, 1024); g.fill(); };
  hill(640, 45, "#6a4a9a", 1); hill(720, 30, "#4a3a80", 3);
  for (let x = 40; x < 512; x += 90 + r() * 60) { g.fillStyle = "#32245c"; g.fillRect(x, 640 + r() * 40, 10, 180); for (let i = 0; i < 7; i++) { g.save(); g.translate(x + 5, 650); g.rotate(-Math.PI / 2 + (i - 3) * 0.55); g.beginPath(); g.ellipse(38, 0, 42, 9, 0, 0, 7); g.fill(); g.restore(); } }
  g.fillStyle = "#2c2054"; g.fillRect(0, 830, 512, 200);
});
export const soft = (p: THREE.Object3D, pts: [number, number, number][], rgb: string, a0: number, a1: number) => {
  const t = canvasTex(256, 256, (g) => {
    const gr = g.createLinearGradient(0, 0, 0, 256); gr.addColorStop(0, `rgba(${rgb},${a0})`); gr.addColorStop(1, `rgba(${rgb},${a1})`); g.fillStyle = gr;
    g.filter = "blur(14px)"; g.fillRect(28, 0, 200, 256);
  });
  const geo = new THREE.BufferGeometry().setFromPoints(pts.map((v) => new THREE.Vector3(...v)));
  geo.setAttribute("uv", new THREE.Float32BufferAttribute([0, 1, 1, 1, 0, 0, 1, 0], 2)); geo.setIndex([0, 2, 1, 2, 3, 1]);
  const m = mesh(p, geo, flat("#ffffff", t, { transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide }), 0, 0, 0, false, false);
  m.renderOrder = 4; return noink(m);
};
