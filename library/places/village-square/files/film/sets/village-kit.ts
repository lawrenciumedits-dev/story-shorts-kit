import * as THREE from "three";
import { canvasTex, rng, toon, mesh, box, cyl, ball, ext, G } from "../../../../../toon/kit";
import { Mats } from "./camp-kit";
import { rb, arch, leafGeo, group } from "./land-kit";
export const WOOD = "#c4833e", WOODD = "#8a5228";
const borderTex = (bg: string, fg: string) => canvasTex(512, 96, (g: G) => {
  g.fillStyle = bg; g.fillRect(0, 0, 512, 96); g.fillStyle = fg; g.strokeStyle = fg;
  g.fillRect(0, 8, 512, 7); g.fillRect(0, 81, 512, 7);
  g.lineWidth = 7; g.lineJoin = "round"; g.beginPath(); for (let x = 0; x <= 512; x += 32) g.lineTo(x, (x / 32) % 2 ? 30 : 64); g.stroke();
  for (let x = 32; x < 512; x += 64) { g.beginPath(); g.arc(x, 62, 6, 0, 7); g.fill(); }
  for (let x = 0; x <= 512; x += 64) { g.beginPath(); g.arc(x, 32, 6, 0, 7); g.fill(); }
});
export const border = (p: THREE.Object3D, w: number, h: number, x: number, y: number, z: number, bg: string, fg = "#fff8ea") => {
  const t = borderTex(bg, fg); t.wrapS = THREE.RepeatWrapping; t.repeat.x = w / (h * (512 / 96));
  return mesh(p, new THREE.PlaneGeometry(w, h), toon("#ffffff", t), x, y, z, false, true);
};
const thatch = (p: THREE.Object3D, M: Mats, w: number, d: number, h: number, rise: number, seed: number) => {
  const r = rng(seed);
  const cone = (y: number, ww: number, dd: number, hh: number, top: number, col: string) => {
    const g = group(p, 0, y + hh / 2, 0); g.scale.set((ww / 2) * 1.414, hh, (dd / 2) * 1.414);
    const c = mesh(g, new THREE.CylinderGeometry(top, 1, 1, 4, 1), M.t(col), 0, 0, 0); c.rotation.y = Math.PI / 4;
  };
  cone(h - 0.04, w + 0.5, d + 0.5, rise * 0.55, 0.62, "#e8b446");
  cone(h + rise * 0.44, (w + 0.5) * 0.7, (d + 0.5) * 0.7, rise * 0.56, 0.12, "#f2c65a");
  const straw = (y: number, ww: number, z: number) => { for (let x = -ww / 2; x <= ww / 2; x += 0.07) { const l = 0.1 + r() * 0.12, s = mesh(p, new THREE.ConeGeometry(0.045, l, 4), M.t(r() < 0.5 ? "#d89a30" : "#f0c050"), x, y - l * 0.4, z, false, false); s.rotation.x = Math.PI; } };
  straw(h, w + 0.46, (d + 0.5) / 2 - 0.01); straw(h + rise * 0.47, (w + 0.5) * 0.68, (d + 0.5) * 0.35);
  rb(p, M.t("#c08028"), w * 0.16, 0.12, d * 0.18, 0, h + rise, 0, 0.05);
};
const tiles = (p: THREE.Object3D, M: Mats, w: number, d: number, h: number, rise: number) => {
  const run = d / 2 + 0.3, len = Math.hypot(run, rise), a = Math.atan2(rise, run);
  for (const s of [-1, 1]) {
    const g = group(p, 0, h + rise / 2, s * (run / 2)); g.rotation.x = s * a;
    box(g, M.t("#dc4a30"), w + 0.4, 0.08, len, 0, 0, 0);
    for (let x = -(w + 0.3) / 2; x <= (w + 0.31) / 2; x += 0.2) { cyl(g, M.t("#f56c40"), 0.045, 0.045, len, x, 0.05, 0, 7).rotation.x = Math.PI / 2; ball(g, M.t("#f56c40"), 0.055, x, 0.05, (s * len) / 2); }
  }
  const tri = new THREE.Shape(); tri.moveTo(-d / 2, 0); tri.lineTo(d / 2, 0); tri.lineTo(0, rise * (d / 2 / run) + 0.02); tri.lineTo(-d / 2, 0);
  for (const s of [-1, 1]) { const e = mesh(p, new THREE.ShapeGeometry(tri), M.t("#f8c860"), s * (w / 2 - 0.005), h, 0); e.rotation.y = (s * Math.PI) / 2; }
  rb(p, M.t("#a83020"), w + 0.46, 0.13, 0.16, 0, h + rise + 0.03, 0, 0.05);
};
export type HutO = { w: number; h: number; d?: number; wall: string; band: string; roof: "thatch" | "tile"; door?: number; doorCol?: string; windows?: number[]; seed: number };
export const hut = (p: THREE.Object3D, M: Mats, o: HutO) => {
  const d = o.d ?? 1.8, g = group(p, 0, 0, -d / 2), { w, h } = o, f = d / 2;
  rb(g, M.t(o.wall), w, h, d, 0, h / 2, 0, 0.16);
  rb(g, M.t(o.band), w + 0.035, 0.34, d + 0.035, 0, 0.17, 0, 0.05);
  border(g, w - 0.32, 0.2, 0, h - 0.19, f + 0.008, o.band);
  for (let x = -w / 2 + 0.2; x < w / 2 - 0.15; x += 0.2) { const t = mesh(g, new THREE.CircleGeometry(0.055, 3), M.t("#fff8ea"), x, 0.39, f + 0.006, false, false); t.rotation.z = Math.PI / 2; }
  const dx = o.door ?? 0, dc = o.doorCol ?? "#1f7ac0";
  ext(g, M.t("#fff8ea"), arch(0.46, 1.25), 0.06, dx, 0, f - 0.01);
  ext(g, M.t(dc), arch(0.37, 1.23), 0.05, dx, 0, f + 0.04);
  box(g, M.t("#24304a"), 0.02, 1.55, 0.01, dx, 0.77, f + 0.092);
  for (const s of [-1, 1]) { ball(g, M.f("#ffd23c"), 0.028, dx + s * 0.07, 0.8, f + 0.1); for (const y of [0.3, 1.2]) box(g, M.t("#fff8ea"), 0.24, 0.035, 0.012, dx + s * 0.19, y, f + 0.095); }
  rb(g, M.t("#e0b080"), 1.05, 0.09, 0.3, dx, 0.045, f + 0.14, 0.03);
  for (const wx of o.windows ?? []) {
    box(g, M.t("#fff8ea"), 0.52, 0.56, 0.06, wx, 1.18, f + 0.01); box(g, M.t("#2a3a78"), 0.4, 0.44, 0.04, wx, 1.18, f + 0.04);
    for (const i of [-0.1, 0, 0.1]) box(g, M.t("#e8a838"), 0.025, 0.44, 0.02, wx + i, 1.18, f + 0.065);
    for (const s of [-1, 1]) { rb(g, M.t(dc), 0.19, 0.52, 0.05, wx + s * 0.36, 1.18, f + 0.04, 0.02); box(g, M.t("#fff8ea"), 0.11, 0.03, 0.01, wx + s * 0.36, 1.18, f + 0.07); }
    rb(g, M.t(o.band), 0.66, 0.07, 0.14, wx, 0.87, f + 0.05, 0.02);
  }
  if (o.roof === "thatch") thatch(g, M, w, d, h, 0.95, o.seed); else tiles(g, M, w, d, h, 0.62);
  return g;
};
export const charpai = (p: THREE.Object3D, M: Mats, w: number, d: number) => {
  const wood = M.t("#d08a40"), dark = M.t("#8a4a22"), red = M.t("#d8402c");
  const legx = w / 2 - 0.05, legz = d / 2 - 0.05;
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) {
    const x = sx * legx, z = sz * legz;
    cyl(p, wood, 0.045, 0.035, 0.46, x, 0.23, z, 14);
    ball(p, red, 0.062, x, 0.1, z); ball(p, wood, 0.064, x, 0.27, z); ball(p, red, 0.054, x, 0.49, z);
    cyl(p, dark, 0.05, 0.05, 0.02, x, 0.01, z, 14);
  }
  for (const s of [-1, 1]) { cyl(p, wood, 0.034, 0.034, w - 0.1, 0, 0.42, s * legz, 12).rotation.z = Math.PI / 2; cyl(p, wood, 0.034, 0.034, d - 0.1, s * legx, 0.42, 0, 12).rotation.x = Math.PI / 2; }
  const weave = canvasTex(1024, Math.round((1024 * d) / w), (g) => {
    const H = g.canvas.height; g.fillStyle = "#e8c884"; g.fillRect(0, 0, 1024, H); g.lineWidth = 9;
    for (const [s, col] of [[1, "#b88844"], [-1, "#fbe6b0"]] as const) { g.strokeStyle = col; for (let x = -H; x < 1024 + H; x += 40) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x + s * H, H); g.stroke(); } }
    g.strokeStyle = "#d8503c"; g.lineWidth = 16; g.strokeRect(24, 24, 976, H - 48);
  });
  mesh(p, new THREE.BoxGeometry(w - 0.12, 0.03, d - 0.12), toon("#ffffff", weave), 0, 0.438, 0, true, true);
};
export const neem = (p: THREE.Object3D, M: Mats, x: number, z: number, seed: number) => {
  const r = rng(seed), g = group(p, x, 0, z), trunk = M.t("#8a5636");
  cyl(g, trunk, 0.17, 0.3, 2.3, 0, 1.15, 0, 12);
  for (const [a, l, bx] of [[0.75, 1.6, -0.52], [-0.65, 1.5, 0.45], [0.1, 1.7, -0.03]] as const) cyl(g, trunk, 0.06, 0.13, l, bx, 2.65, 0, 9).rotation.z = a;
  const cols = ["#3c9c30", "#56b838", "#2e8430", "#74c83c"];
  const clumps: [number, number, number, number][] = [[0, 4.2, 0, 1.05], [-1.2, 3.55, 0.1, 0.8], [1.15, 3.6, 0, 0.82], [-0.55, 3.5, 0.4, 0.62], [0.55, 3.45, 0.45, 0.6], [-0.7, 4.55, -0.2, 0.75], [0.8, 4.6, -0.2, 0.72], [0.05, 5.15, -0.1, 0.7]];
  const leaf = leafGeo(0.3, 0.11, 0.3, 0.35), ms = cols.map((c) => { const m = M.t(c, "#0a2408") as THREE.MeshToonMaterial; m.side = THREE.DoubleSide; return m; });
  clumps.forEach(([cx, cy, cz, s], i) => {
    ball(g, M.t(cols[i % 3]), s * 0.74, cx, cy, cz);
    for (let k = 0; k < 90; k++) {
      const a = r() * 6.28, e = -0.9 + r() * 2.3, q = s * (0.72 + r() * 0.22);
      const l = mesh(g, leaf, ms[Math.floor(r() * 4)], cx + Math.cos(a) * Math.cos(e) * q, cy + Math.sin(e) * q, cz + Math.abs(Math.sin(a)) * Math.cos(e) * q, false, false);
      l.rotation.set((r() - 0.5) * 1.2, r() * 6.28, -0.5 - r() * 0.8);
    }
  });
  cyl(g, M.t("#d8b08c"), 0.82, 0.88, 0.34, 0, 0.17, 0, 24); cyl(g, M.t("#f4dcb4"), 0.94, 0.94, 0.09, 0, 0.385, 0, 24);
  for (let i = 0; i < 18; i++) { const a = (i / 18) * 6.283; rb(g, M.t("#c89878"), 0.03, 0.28, 0.02, Math.cos(a) * 0.86, 0.17, Math.sin(a) * 0.86, 0.008).rotation.y = -a + Math.PI / 2; }
};
export const well = (p: THREE.Object3D, M: Mats, x: number, z: number) => {
  const g = group(p, x, 0, z);
  cyl(g, M.t("#d89a70"), 0.55, 0.6, 0.62, 0, 0.31, 0, 22);
  for (let row = 0; row < 3; row++) for (let i = 0; i < 14; i++) { const a = ((i + (row % 2) * 0.5) / 14) * 6.283, b = rb(g, M.t(["#eab088", "#d08a64", "#f4c49c"][(i + row) % 3]), 0.22, 0.17, 0.07, Math.sin(a) * 0.575, 0.11 + row * 0.19, Math.cos(a) * 0.575, 0.03); b.rotation.y = a; }
  cyl(g, M.t("#1c4a90"), 0.44, 0.44, 0.02, 0, 0.625, 0, 22);
  const rim = mesh(g, new THREE.TorusGeometry(0.52, 0.085, 10, 30), M.t("#fbe8c8"), 0, 0.64, 0); rim.rotation.x = Math.PI / 2;
  for (const s of [-1, 1]) rb(g, M.t(WOODD), 0.09, 1.3, 0.09, s * 0.58, 0.95, 0, 0.02);
  cyl(g, M.t(WOOD), 0.05, 0.05, 1.4, 0, 1.55, 0, 10).rotation.z = Math.PI / 2;
  cyl(g, M.t("#e8a838"), 0.09, 0.09, 0.09, 0, 1.55, 0, 14).rotation.z = Math.PI / 2;
  cyl(g, M.t("#e8d098"), 0.012, 0.012, 0.55, 0, 1.22, 0.07, 6);
  cyl(g, M.t("#e8b030"), 0.13, 0.1, 0.19, 0, 0.87, 0.07, 16); mesh(g, new THREE.TorusGeometry(0.11, 0.012, 6, 16, Math.PI), M.t("#c88820"), 0, 0.96, 0.07);
};
export const cart = (p: THREE.Object3D, M: Mats, x: number, z: number, yaw: number) => {
  const g = group(p, x, 0, z, yaw), wood = M.t(WOOD), dark = M.t(WOODD);
  rb(g, wood, 1.7, 0.1, 0.95, 0, 0.72, 0, 0.02);
  for (const s of [-1, 1]) {
    rb(g, M.t("#28a8a0"), 1.7, 0.07, 0.06, 0, 1.08, s * 0.45, 0.02);
    for (let i = 0; i < 6; i++) box(g, M.t("#ffc531"), 0.05, 0.3, 0.04, -0.75 + i * 0.3, 0.91, s * 0.45);
    const w = group(g, -0.1, 0.55, s * 0.6);
    mesh(w, new THREE.TorusGeometry(0.48, 0.07, 10, 36), dark, 0, 0, 0); mesh(w, new THREE.TorusGeometry(0.4, 0.03, 8, 32), M.t("#e8412f"), 0, 0, 0.02);
    for (let a = 0; a < 6; a++) rb(w, wood, 0.9, 0.05, 0.05, 0, 0, 0, 0.015).rotation.z = (a * Math.PI) / 6;
    cyl(w, M.t("#e8412f"), 0.12, 0.12, 0.14, 0, 0, 0, 14).rotation.x = Math.PI / 2;
  }
  cyl(g, dark, 0.04, 0.04, 1.2, -0.1, 0.55, 0, 8).rotation.x = Math.PI / 2;
  const a = Math.atan2(0.68 - 0.06, 1.15);
  rb(g, dark, 1.35, 0.08, 0.1, 1.42, 0.37, 0, 0.02).rotation.z = -a; rb(g, dark, 0.09, 0.08, 1.0, 2.02, 0.05, 0, 0.02);
  for (const [sx, sz, s] of [[-0.45, -0.1, 0.34], [0.05, 0.12, 0.3], [0.5, -0.08, 0.28]] as const) { const b = ball(g, M.t("#e8cc88"), s, sx, 0.76 + s * 0.6, sz); b.scale.y = 0.75; cyl(g, M.t("#c8a060"), 0.04, 0.09, 0.14, sx, 0.76 + s * 1.3, sz, 8); }
};
export const clothLine = (p: THREE.Object3D, M: Mats, a: [number, number, number], b: [number, number, number], seed: number) => {
  const r = rng(seed), sag = 0.16, at = (t: number) => new THREE.Vector3(a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t - sag * 4 * t * (1 - t), a[2] + (b[2] - a[2]) * t);
  mesh(p, new THREE.TubeGeometry(new THREE.CatmullRomCurve3(Array.from({ length: 9 }, (_, i) => at(i / 8))), 30, 0.012, 5), M.t("#7a4a3a"), 0, 0, 0, false, false);
  for (const v of [a, b]) cyl(p, M.t(WOODD), 0.035, 0.045, v[1] + 0.05, v[0], (v[1] + 0.05) / 2, v[2], 8);
  const len = Math.hypot(b[0] - a[0], b[2] - a[2]), yaw = Math.atan2(-(b[2] - a[2]), b[0] - a[0]);
  const cols = ["#ff3f7a", "#ffc41e", "#1aa8c8", "#fff4e4", "#ff7a22", "#7a5ae0"];
  const n = Math.max(2, Math.floor(len / 0.5));
  for (let i = 0; i < n; i++) {
    const t = (i + 0.5) / n, v = at(t), w = 0.3 + r() * 0.12, h = 0.45 + r() * 0.35, col = cols[(i + seed) % 6];
    const geo = new THREE.PlaneGeometry(w, h, 8, 4), pos = geo.attributes.position as THREE.BufferAttribute;
    for (let k = 0; k < pos.count; k++) pos.setZ(k, Math.sin((pos.getX(k) / w) * 12) * 0.025 * (0.5 - pos.getY(k) / h));
    geo.computeVertexNormals();
    const m = M.t(col, "#181008") as THREE.MeshToonMaterial; m.side = THREE.DoubleSide;
    const c = group(p, v.x, v.y - h / 2, v.z, yaw); mesh(c, geo, m, 0, 0, 0, true, false);
    const s = M.t(cols[(i + seed + 2) % 6]); box(c, s, w, 0.05, 0.07, 0, -h / 2 + 0.09, 0); box(c, M.t("#e8412f"), 0.03, 0.07, 0.05, -w * 0.3, h / 2, 0); box(c, M.t("#e8412f"), 0.03, 0.07, 0.05, w * 0.3, h / 2, 0);
  }
};
export { group };
