import * as THREE from "three";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
import { mesh, box, cyl, ball, ext, rng } from "../../../../../toon/kit";
import { Mats, group, noink, haloTex } from "./camp-kit";
export const rb = (p: THREE.Object3D, m: THREE.Material, w: number, h: number, d: number, x: number, y: number, z: number, r = 0.035) =>
  mesh(p, new RoundedBoxGeometry(w, h, d, 2, Math.min(r, w / 2.02, h / 2.02, d / 2.02)), m, x, y, z);
export type Ctx = { M: Mats; night: boolean; glows: THREE.Group };
export const halo = (p: THREE.Object3D, x: number, y: number, z: number, w: number, h: number, rgb: string, a: number) => {
  const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: haloTex(rgb, a), transparent: true, depthWrite: false, fog: false, blending: THREE.AdditiveBlending }));
  s.position.set(x, y, z); s.scale.set(w, h, 1); s.renderOrder = 5; noink(s); p.add(s); return s;
};
export const leafCols = (night: boolean) => (night ? ["#2f8a66", "#429e6c", "#256e62"] : ["#3fae3b", "#62c641", "#2f9438"]);
export const win = (p: THREE.Object3D, c: Ctx, x: number, y: number, z: number, w: number, h: number, trim: string, flowers = false, seed = 1) => {
  const { M, night } = c;
  rb(p, M.t(trim), w + 0.16, h + 0.14, 0.08, x, y, z + 0.03);
  box(p, night ? M.f("#ffd27a") : M.t("#2a86d8", "#0a3458"), w, h, 0.04, x, y, z + 0.065);
  box(p, M.t(trim), 0.04, h, 0.03, x, y, z + 0.095); box(p, M.t(trim), w, 0.04, 0.03, x, y + h * 0.16, z + 0.095);
  if (!night) box(p, M.t("#a8e0ff", "#1c4a66"), w * 0.13, h * 0.34, 0.012, x - w * 0.26, y - h * 0.18, z + 0.09).rotation.z = -0.55;
  rb(p, M.t(trim), w + 0.3, 0.08, 0.18, x, y - h / 2 - 0.08, z + 0.08);
  rb(p, M.t(trim), w + 0.24, 0.07, 0.13, x, y + h / 2 + 0.11, z + 0.06);
  if (flowers) {
    const r = rng(seed), L = leafCols(night);
    rb(p, M.t("#d4603a"), w + 0.14, 0.15, 0.18, x, y - h / 2 - 0.19, z + 0.17);
    for (let i = 0; i < 10; i++) { const bx = x - w / 2 + (w * i) / 9; ball(p, M.t(L[i % 3]), 0.065, bx, y - h / 2 - 0.09, z + 0.17); if (r() < 0.8) ball(p, M.t(["#ff3f6e", "#ffb020", "#ffd23c"][i % 3]), 0.045, bx + (r() - 0.5) * 0.05, y - h / 2 - 0.04, z + 0.23); }
  }
  if (night) halo(c.glows, x, y, z + 0.35, w * 2.4, h * 2.2, "255,170,70", 0.35);
};
export const tileRoof = (p: THREE.Object3D, c: Ctx, x: number, w: number, y0: number, z0: number, run: number, rise: number) => {
  const { M, night } = c, col = night ? "#b0405c" : "#dc4a30", rib = night ? "#c85468" : "#f46a42";
  const len = Math.hypot(run, rise), g = group(p, x, y0, z0); g.rotation.x = Math.atan2(rise, run);
  box(g, M.t(col), w, 0.09, len, 0, -0.02, -len / 2);
  const n = Math.max(2, Math.round(w / 0.23)), geo = new THREE.CylinderGeometry(0.055, 0.055, len, 7).rotateX(Math.PI / 2), cap = new THREE.SphereGeometry(0.068, 8, 6);
  for (let i = 0; i <= n; i++) { const u = -w / 2 + (w * i) / n; mesh(g, geo, M.t(rib), u, 0.035, -len / 2); mesh(g, cap, M.t(rib), u, 0.035, 0.015); }
  for (let z = 0.45; z < len - 0.2; z += 0.45) box(g, M.t(col), w, 0.035, 0.05, 0, 0.045, -z);
  rb(p, M.t(night ? "#8a2c4c" : "#a8341f"), w + 0.1, 0.17, 0.2, x, y0 + rise + 0.04, z0 - run, 0.07);
  const b = group(p, x, y0 + rise, z0 - run); b.rotation.x = -Math.atan2(rise, run); box(b, M.t(col), w, 0.09, len, 0, -0.02, -len / 2);
};
export const pot = (p: THREE.Object3D, m: THREE.Material, x: number, y: number, z: number, s: number) => {
  const pts = [[0, 0], [0.5, 0.02], [0.95, 0.35], [1, 0.62], [0.75, 0.92], [0.42, 1.08], [0.42, 1.2], [0.62, 1.32], [0.5, 1.34], [0, 1.3]].map(([a, b]) => new THREE.Vector2(a * s, b * s));
  return mesh(p, new THREE.LatheGeometry(pts, 24), m, x, y, z);
};
export const basket = (p: THREE.Object3D, c: Ctx, x: number, y: number, z: number, fruit: string, seed: number) => {
  const r = rng(seed);
  cyl(p, c.M.t("#c88a3c"), 0.27, 0.19, 0.2, x, y + 0.1, z, 18);
  mesh(p, new THREE.TorusGeometry(0.27, 0.035, 8, 24).rotateX(Math.PI / 2), c.M.t("#a86c28"), x, y + 0.2, z);
  for (let i = 0; i < 14; i++) { const a = i * 2.4, q = i < 9 ? 0.17 : 0.07; ball(p, c.M.t(fruit), 0.07, x + Math.cos(a) * q, y + (i < 9 ? 0.23 : 0.32) + r() * 0.02, z + Math.sin(a) * q); }
};
export const bicycle = (p: THREE.Object3D, c: Ctx, x: number, z: number, col: string) => {
  const { M } = c, g = group(p, x, 0, z), R = 0.33;
  const rod = (a: [number, number], b: [number, number], m: THREE.Material, r = 0.022, dz = 0) => { const dx = b[0] - a[0], dy = b[1] - a[1], o = cyl(g, m, r, r, Math.hypot(dx, dy), (a[0] + b[0]) / 2, (a[1] + b[1]) / 2, dz, 8); o.rotation.z = -Math.atan2(dx, dy); return o; };
  const black = M.t("#2a2438"), frame = M.t(col), steel = M.t("#cfd4e8");
  for (const wx of [-0.52, 0.52]) {
    mesh(g, new THREE.TorusGeometry(R, 0.04, 10, 32), black, wx, R + 0.04, 0);
    for (let i = 0; i < 4; i++) { const a = (i * Math.PI) / 4; rod([wx - Math.cos(a) * R, R + 0.04 - Math.sin(a) * R], [wx + Math.cos(a) * R, R + 0.04 + Math.sin(a) * R], steel, 0.006); }
    ball(g, steel, 0.05, wx, R + 0.04, 0);
  }
  const hubB: [number, number] = [-0.52, 0.37], hubF: [number, number] = [0.52, 0.37], bb: [number, number] = [-0.06, 0.34], seat: [number, number] = [-0.2, 0.8], head: [number, number] = [0.34, 0.8];
  for (const [a, b] of [[hubB, bb], [bb, seat], [seat, head], [bb, head], [hubB, seat], [head, hubF]] as const) rod(a, b, frame);
  rod(head, [0.3, 0.98], steel, 0.018); rod(seat, [-0.23, 0.9], steel, 0.018);
  rb(g, black, 0.22, 0.06, 0.1, -0.24, 0.92, 0); rod([0.2, 1.0], [0.38, 0.97], black, 0.025);
  mesh(g, new THREE.TorusGeometry(0.09, 0.018, 8, 18), steel, bb[0], bb[1], 0.04);
};
export const garland = (p: THREE.Object3D, c: Ctx, a: [number, number, number], b: [number, number, number], n: number, sag: number) => {
  for (let i = 0; i <= n; i++) { const t = i / n; ball(p, c.M.t(i % 4 === 3 ? "#ffd23c" : "#ff8a14", c.night ? "#5a2400" : "#4a1c00"), 0.042, a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t - sag * 4 * t * (1 - t), a[2]); }
};
export type ShopO = { x: number; w: number; h: number; z: number; wall: string; awn: string; trim: string; seed: number; roof: boolean };
export const shop = (p: THREE.Object3D, c: Ctx, o: ShopO) => {
  const { M, night } = c, g = group(p, o.x, 0, o.z), r = rng(o.seed), { w, h, wall, trim } = o;
  box(g, M.t(wall), w, h, 2.4, 0, h / 2, -1.2);
  for (const s of [-1, 1]) rb(g, M.t(trim), 0.13, h, 0.09, s * (w / 2 - 0.07), h / 2, 0.02);
  rb(g, M.t(trim), w, 0.14, 0.16, 0, h - 0.05, 0.03);
  for (let x = -w / 2 + 0.22; x < w / 2 - 0.15; x += 0.24) { box(g, M.t("#fff8ea"), 0.09, 0.09, 0.02, x, h - 0.26, 0.012).rotation.z = Math.PI / 4; }
  if (o.roof) tileRoof(p, c, o.x, w - 0.06, h, o.z + 0.2, 1.3, 0.75);
  else for (let x = -w / 2 + 0.2; x < w / 2; x += 0.4) { rb(g, M.t(wall), 0.24, 0.22, 0.14, x, h + 0.11, -0.07); rb(g, M.t(trim), 0.28, 0.06, 0.18, x, h + 0.25, -0.07); }
  const ow = w - 0.6;
  rb(g, M.t(trim), ow + 0.18, 2.14, 0.05, 0, 1.06, 0.005);
  box(g, night ? M.t("#ffc868", "#a86018") : M.t("#8a4c46", "#2a100c"), ow, 2.02, 0.02, 0, 1.02, 0.035);
  const goods = ["#e8412f", "#2fb0a8", "#ffd23c", "#8cc830", "#ff6a9a", "#fff4de", "#3a7ad8"], em = "#181008";
  for (const y of [0.95, 1.42]) { box(g, M.t("#c98a48"), ow - 0.1, 0.05, 0.2, 0, y, 0.14); for (let x = -ow / 2 + 0.16; x < ow / 2 - 0.12; x += 0.21) { const col = goods[Math.floor(r() * 7)]; if (r() < 0.5) ball(g, M.t(col, em), 0.08, x, y + 0.1, 0.15); else { cyl(g, M.t(col, em), 0.055, 0.07, 0.2 + r() * 0.1, x, y + 0.14, 0.15, 10); ball(g, M.t("#fff4de", em), 0.035, x, y + 0.27, 0.15); } } }
  rb(g, M.t("#b8733a"), ow * 0.9, 0.6, 0.34, 0, 0.3, 0.24); rb(g, M.t("#e0a050"), ow * 0.96, 0.07, 0.4, 0, 0.63, 0.25);
  for (let i = 0; i < 4; i++) { const x = -ow * 0.34 + (ow * 0.68 * i) / 3; if (i % 2) pot(g, M.t("#f2b42c", "#4a3000"), x, 0.66, 0.28, 0.13); else basket(g, c, x, 0.63, 0.28, goods[(o.seed + i) % 4], o.seed + i); }
  const a = group(g, 0, 2.42, 0.03); a.rotation.x = 0.4;
  const n = Math.max(3, Math.round(w / 0.25)), aw = w - 0.1;
  for (let i = 0; i < n; i++) { const m = M.t(i % 2 ? "#fff8e6" : o.awn), x = -aw / 2 + (aw / n) * (i + 0.5); box(a, m, aw / n, 0.035, 0.62, x, 0, 0.31); const s = mesh(a, new THREE.CircleGeometry(aw / n / 2, 12, Math.PI, Math.PI), m, x, -0.015, 0.625); s.rotation.x = -0.4; }
  const nw = w > 2.75 ? 2 : 1;
  if (h > 3.0) for (let i = 0; i < nw; i++) win(g, c, nw === 1 ? 0 : (i ? 1 : -1) * w * 0.24, Math.min(h - 0.62, 3.05), 0, 0.55, 0.52, trim, i === 0, o.seed);
  if (night) halo(c.glows, o.x, 1.2, o.z + 0.6, w * 1.3, 2.6, "255,160,60", 0.22);
};
export const tree = (p: THREE.Object3D, c: Ctx, x: number, z: number, s: number, seed: number) => {
  const r = rng(seed), L = leafCols(c.night);
  cyl(p, c.M.t(c.night ? "#7a4a50" : "#8a5636"), 0.13 * s, 0.24 * s, 3 * s, x, 1.5 * s, z, 8);
  for (const [dx, dy, rr] of [[0, 4.0, 1.35], [-1.0, 3.3, 0.95], [1.05, 3.4, 1.0], [0.1, 5.0, 0.9], [0.4, 3.2, 0.9], [-0.7, 4.4, 0.85]]) ball(p, c.M.t(L[Math.floor(r() * 3)]), rr * s, x + dx * s, dy * s, z + (r() - 0.5) * 0.6);
};
export const palm = (p: THREE.Object3D, c: Ctx, x: number, z: number, h: number, banana = false) => {
  const L = leafCols(c.night);
  const top = banana ? h * 0.7 : h;
  cyl(p, c.M.t(banana ? "#8ac23c" : c.night ? "#8a5a60" : "#a06c3c"), banana ? 0.08 : 0.11, banana ? 0.12 : 0.2, top, x, top / 2, z, 8);
  if (!banana) for (let y = 0.4; y < top; y += 0.45) mesh(p, new THREE.TorusGeometry(0.2 - (0.09 * y) / top, 0.025, 6, 16).rotateX(Math.PI / 2), c.M.t("#7c4a2a"), x, y, z);
  const n = banana ? 7 : 9, len = banana ? h * 0.42 : 1.5;
  for (let i = 0; i < n; i++) {
    const a = (i / n) * Math.PI * 2 + 0.3, g = group(p, x, top, z, -a);
    const s = new THREE.Shape(), wd = banana ? 0.36 : 0.36; s.moveTo(0, 0); s.quadraticCurveTo(len * 0.45, wd, len, 0); s.quadraticCurveTo(len * 0.45, -wd, 0, 0);
    const l = ext(g, c.M.t(L[i % 3]), s, 0.025, 0, 0, 0); l.rotation.x = -Math.PI / 2 + 0.55; l.rotation.z = banana ? 0.55 - (i % 3) * 0.3 : 0.05 - (i % 3) * 0.28; l.rotation.order = "ZXY";
  }
  if (!banana) for (let i = 0; i < 3; i++) ball(p, c.M.t("#b87a2c"), 0.12, x + (i - 1) * 0.14, top - 0.12, z + 0.12);
};
