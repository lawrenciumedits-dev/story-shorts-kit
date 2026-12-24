import * as THREE from "three";
import { toon, flat, box, cyl, ball, tube, mesh, rng, G } from "../../../../../toon/kit";
import { Set3 } from "./common";
import { V3, World } from "../../../../types";
import { mats, group, bake } from "./camp-kit";
import { dirtyPlates } from "./kitchen-plates";
import { stage, rbox, paint, card, halo, noink, floor, spot, sides, c01 } from "./desk-kit";
export const TOP = 0.62;
export const JAR: V3 = [0.45, TOP, 0.2];
const Z = -2.8;
const wallTex = (w: number, h: number, stripes: boolean) => paint(w * 120, h * 120, (g) => {
  g.setTransform(120, 0, 0, 120, 0, h * 120);
  g.fillStyle = "#ffc93e"; g.fillRect(0, -h, w, h);
  if (stripes) { g.fillStyle = "#ffd45c"; for (let x = 0; x < w; x += 0.5) g.fillRect(x, -h, 0.24, h); }
  g.fillStyle = "#fff0a8"; const r = rng(4);
  for (let y = 1.9; y < h; y += 0.62) for (let x = (Math.round(y / 0.62) % 2) * 0.4; x < w; x += 0.8) { g.beginPath(); g.arc(x + r() * 0.04, -y, 0.04, 0, 7); g.fill(); }
  const cols = ["#ff8a3a", "#fff6e0", "#36b8b0", "#fff6e0"];
  for (let i = 0; i < w / 0.26; i++) for (let j = 0; j < 6; j++) {
    const x = i * 0.26, y = -(j + 1) * 0.26;
    g.fillStyle = "#c9a070"; g.fillRect(x, y, 0.26, 0.26); g.fillStyle = cols[(i + j * 2) % 4]; g.fillRect(x + 0.012, y + 0.012, 0.236, 0.236);
    g.fillStyle = (i + j) % 2 ? "#ffd23c" : "#ff7040"; g.save(); g.translate(x + 0.13, y + 0.13); g.rotate(Math.PI / 4); g.fillRect(-0.045, -0.045, 0.09, 0.09); g.restore();
  }
  g.fillStyle = "#e8642c"; g.fillRect(0, -1.62, w, 0.08);
});
const garden = (g: G) => {
  const w = g.canvas.width, h = g.canvas.height, r = rng(12);
  const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, "#1b86e8"); gr.addColorStop(0.7, "#a8e2ff"); g.fillStyle = gr; g.fillRect(0, 0, w, h);
  g.fillStyle = "#fff"; for (const [x, y, s] of [[0.24, 0.2, 1], [0.72, 0.32, 0.8]]) for (const [a, b, c] of [[-40, 6, 26], [0, -8, 36], [40, 6, 24]]) { g.beginPath(); g.arc(x * w + a * s, y * h + b * s, c * s, 0, 7); g.fill(); }
  g.fillStyle = "#6fc436"; g.fillRect(0, h * 0.72, w, h);
  for (let i = 0; i < 9; i++) { g.fillStyle = ["#2f9438", "#3fae3b", "#62c641"][i % 3]; g.beginPath(); g.arc((i / 8) * w, h * (0.7 + 0.05 * r()), 40 + r() * 36, 0, 7); g.fill(); }
  g.fillStyle = "#fff8e8"; for (let x = 4; x < w; x += 46) { g.beginPath(); g.roundRect(x, h * 0.73, 24, h * 0.3, 10); g.fill(); } g.fillRect(0, h * 0.82, w, 16);
};
const drawing = (kind: number) => (g: G) => {
  const w = g.canvas.width, h = g.canvas.height; g.fillStyle = "#fffdf4"; g.fillRect(0, 0, w, h);
  g.lineWidth = 9; g.lineCap = "round"; g.lineJoin = "round";
  const line = (col: string, pts: number[]) => { g.strokeStyle = col; g.beginPath(); g.moveTo(pts[0] * w, pts[1] * h); for (let i = 2; i < pts.length; i += 2) g.lineTo(pts[i] * w, pts[i + 1] * h); g.stroke(); };
  const dot = (col: string, x: number, y: number, r: number) => { g.fillStyle = col; g.beginPath(); g.arc(x * w, y * h, r * w, 0, 7); g.fill(); };
  line("#4cae3a", [0.05, 0.86, 0.95, 0.84]);
  if (kind === 0) { dot("#ffc400", 0.78, 0.2, 0.12); line("#e8412f", [0.15, 0.55, 0.4, 0.3, 0.65, 0.55, 0.15, 0.55]); line("#2a6ad8", [0.2, 0.55, 0.2, 0.84, 0.6, 0.84, 0.6, 0.55]); line("#8a5636", [0.35, 0.84, 0.35, 0.68, 0.46, 0.68, 0.46, 0.84]); }
  else if (kind === 1) for (const [x, col] of [[0.3, "#e8412f"], [0.68, "#2a6ad8"]] as const) { g.strokeStyle = col; g.beginPath(); g.arc(x * w, 0.32 * h, 0.12 * w, 0, 7); g.stroke(); line(col, [x, 0.42, x, 0.66, x - 0.12, 0.84]); line(col, [x, 0.66, x + 0.12, 0.84]); line(col, [x - 0.18, 0.5, x, 0.54, x + 0.18, 0.46]); }
  else { dot("#2a8ad8", 0.5, 0.58, 0.24); dot("#2a8ad8", 0.5, 0.32, 0.17); line("#2a8ad8", [0.36, 0.26, 0.36, 0.1, 0.46, 0.2]); line("#2a8ad8", [0.64, 0.26, 0.64, 0.1, 0.54, 0.2]); dot("#fff", 0.44, 0.3, 0.035); dot("#fff", 0.57, 0.3, 0.035); }
};
export const kitchenSet = (): Set3 => {
  const { set, root } = stage("#ffc93e", { sky: "#ffe6c0", ground: "#e8a070", k: 0.62 });
  const M = mats(), still = group(root);
  const white = M.t("#fff4de"), wood = M.t("#d0874a"), dark = M.t("#9a5a2c"), orange = M.t("#ff8a32"), teal = M.t("#2fb0a8"), red = M.t("#e8412f"), metal = M.t("#c4c8d8"), knob = M.t("#6a5a78");
  floor(root, (g) => {
    for (let i = -18; i < 18; i++) for (let j = -7; j < 25; j++) { g.fillStyle = (i + j) % 2 ? "#ffe9c0" : "#f08a48"; g.fillRect(i * 0.5, j * 0.5, 0.505, 0.505); g.strokeStyle = "#b86a3a"; g.lineWidth = 0.012; g.strokeRect(i * 0.5, j * 0.5, 0.5, 0.5); }
    g.fillStyle = "#2fa8a0"; g.beginPath(); g.arc(0, 0, 1.45, 0, 7); g.fill(); g.strokeStyle = "#fff0c8"; g.lineWidth = 0.09; g.beginPath(); g.arc(0, 0, 1.28, 0, 7); g.stroke(); g.strokeStyle = "#ffd23c"; g.beginPath(); g.arc(0, 0, 0.98, 0, 7); g.stroke();
    spot(g, 0, 0.05, 2.1, 1.9, 0.42); spot(g, 0, Z, 12, 1.4, 0.4);
  });
  mesh(still, new THREE.PlaneGeometry(12, 9), wallTex(12, 9, true), 0, 4.5, Z, false, true);
  sides(still, wallTex(15.3, 9, false), Z);
  const wy = 2.15;
  card(root, 1.7, 1.35, 0, wy, Z + 0.01, garden, 640);
  for (const x of [-0.87, 0, 0.87]) rbox(still, white, x ? 0.11 : 0.06, 1.46, 0.09, x, wy, Z + 0.05);
  rbox(still, white, 1.86, 0.11, 0.1, 0, wy + 0.7, Z + 0.05); rbox(still, white, 1.7, 0.05, 0.08, 0, wy + 0.15, Z + 0.04);
  rbox(still, white, 2.0, 0.1, 0.3, 0, wy - 0.72, Z + 0.14);
  cyl(still, dark, 0.03, 0.03, 2.5, 0, wy + 0.88, Z + 0.17, 12).rotation.z = Math.PI / 2;
  for (const s of [-1, 1]) {
    for (let i = 0; i < 4; i++) { const c = cyl(still, i % 2 ? red : M.t("#ff6448"), 0.07, 0.1, 0.78, s * (0.82 + i * 0.11), wy + 0.46, Z + 0.17 + (i % 2) * 0.03, 14); c.rotation.z = -s * 0.04 * (3 - i); }
    for (let i = 0; i < 3; i++) cyl(still, i % 2 ? M.t("#ff6448") : red, 0.07, 0.11, 0.66, s * (1.0 + i * 0.11), wy - 0.28, Z + 0.17 + (i % 2) * 0.03, 14);
    rbox(still, M.t("#ffd23c"), 0.4, 0.1, 0.24, s * 1.08, wy + 0.07, Z + 0.17);
    ball(still, dark, 0.06, s * 1.28, wy + 0.88, Z + 0.17);
  }
  for (let i = 0; i < 9; i++) { const s = ball(still, i % 2 ? red : white, 0.1, -0.8 + i * 0.2, wy + 0.77, Z + 0.17); s.scale.set(1, 0.9, 0.5); }
  const plant = (x: number, y: number, z: number, s: number, seed: number, flower?: string) => {
    const r = rng(seed); cyl(still, orange, 0.14 * s, 0.1 * s, 0.2 * s, x, y + 0.1 * s, z); cyl(still, M.t("#ffa850"), 0.155 * s, 0.155 * s, 0.045 * s, x, y + 0.2 * s, z);
    for (let i = 0; i < 9; i++) { const a = r() * 7, h = 0.24 + r() * 0.22, l = ball(still, M.t(i % 2 ? "#3fae3b" : "#2f9438"), 0.1 * s, x + Math.cos(a) * r() * 0.12 * s, y + h * s, z + Math.sin(a) * r() * 0.08 * s); l.scale.set(0.8, 1.2, 0.6); }
    if (flower) for (let i = 0; i < 4; i++) ball(still, M.t(flower), 0.045 * s, x + (r() - 0.5) * 0.24 * s, y + (0.4 + r() * 0.12) * s, z + 0.08 * s);
  };
  plant(-0.52, wy - 0.67, Z + 0.17, 0.62, 2, "#ff5a8a"); plant(0.5, wy - 0.67, Z + 0.17, 0.55, 3);
  const counter = (x0: number, x1: number) => {
    const w = x1 - x0, x = (x0 + x1) / 2, n = Math.round(w / 0.62);
    rbox(still, teal, w, 0.82, 0.6, x, 0.45, Z + 0.3); rbox(still, wood, w + 0.06, 0.09, 0.7, x, 0.9, Z + 0.34);
    for (let i = 0; i < n; i++) { const cx = x0 + (w / n) * (i + 0.5); rbox(still, M.t("#48c8bc"), w / n - 0.08, 0.6, 0.04, cx, 0.4, Z + 0.61); ball(still, white, 0.035, cx + w / n / 2 - 0.12, 0.55, Z + 0.65); }
  };
  counter(-4.9, 1.2); counter(2.35, 4.9);
  const kettle = ball(still, red, 0.2, -1.55, 1.12, Z + 0.35); kettle.scale.y = 0.9; mesh(still, new THREE.TorusGeometry(0.13, 0.025, 8, 24, Math.PI), knob, -1.55, 1.28, Z + 0.35); ball(still, knob, 0.04, -1.55, 1.32, Z + 0.35);
  tube(still, red, [[-1.4, 1.1, Z + 0.35], [-1.3, 1.18, Z + 0.35], [-1.24, 1.3, Z + 0.35]], 0.035);
  rbox(still, orange, 0.55, 0.32, 0.36, -2.4, 1.1, Z + 0.3, 0.14); rbox(still, white, 0.16, 0.04, 0.02, -2.4, 1.14, Z + 0.49);
  const fb = ball(still, white, 0.22, 0.75, 1.02, Z + 0.36); fb.scale.y = 0.45;
  for (const [x, y, c] of [[0.66, 1.12, "#ff9a20"], [0.83, 1.12, "#e8412f"], [0.75, 1.2, "#8cc830"]] as const) ball(still, M.t(c), 0.09, x, y, Z + 0.36);
  const fx = 1.76;
  rbox(still, M.t("#9fe8d8"), 1.0, 2.25, 0.62, fx, 1.16, Z + 0.34, 0.14);
  rbox(still, knob, 0.98, 0.03, 0.02, fx, 1.58, Z + 0.655, 0.008);
  for (const [y, h] of [[1.9, 0.34], [1.2, 0.46]]) rbox(still, metal, 0.06, h, 0.07, fx - 0.38, y, Z + 0.69, 0.025);
  for (const [k, x, y, w, rz] of [[0, 0.02, 1.2, 0.4, -0.07], [1, 0.27, 0.74, 0.34, 0.09], [2, 0.14, 1.95, 0.36, 0.05]] as const) {
    const d = card(root, w, w * 1.1, fx + x, y, Z + 0.662, drawing(k)); d.rotation.z = rz;
    ball(still, M.t(["#e8412f", "#ffd23c", "#2a6ad8"][k]), 0.035, fx + x, y + w * 0.5, Z + 0.67);
  }
  const cx = -1.72, cy = 2.75;
  cyl(still, red, 0.36, 0.36, 0.1, cx, cy, Z + 0.06).rotation.x = Math.PI / 2;
  const face = mesh(root, new THREE.CircleGeometry(0.29, 40), flat("#fffdf2"), cx, cy, Z + 0.115, false, false);
  for (let i = 0; i < 12; i++) ball(still, knob, i % 3 ? 0.012 : 0.022, cx + Math.cos((i * Math.PI) / 6) * 0.23, cy + Math.sin((i * Math.PI) / 6) * 0.23, Z + 0.12);
  const hand = (l: number, wdt: number, m: THREE.Material) => { const g = group(root, cx, cy, Z + 0.14); box(g, m, wdt, l, 0.012, 0, l / 2 - 0.02, 0); return g; };
  hand(0.15, 0.032, flat("#2a2040")).rotation.z = -1.9; hand(0.23, 0.022, flat("#2a2040")); face.renderOrder = 0;
  ball(still, red, 0.03, cx, cy, Z + 0.15);
  const cup = (x: number, y: number, w: number, h: number, m: THREE.Material, m2: THREE.Material) => {
    rbox(still, m, w, h, 0.36, x, y, Z + 0.18, 0.05);
    for (const s of [-1, 1]) { rbox(still, m2, w / 2 - 0.1, h - 0.14, 0.04, x + (s * w) / 4, y, Z + 0.37); ball(still, white, 0.032, x + s * 0.07, y - h / 4, Z + 0.41); }
  };
  cup(-2.95, 2.55, 1.2, 0.9, orange, M.t("#ffa44a")); cup(3.3, 2.55, 1.3, 0.9, orange, M.t("#ffa44a")); cup(-1.55, 4.1, 1.3, 0.85, teal, M.t("#48c8bc")); cup(1.55, 4.1, 1.3, 0.85, teal, M.t("#48c8bc")); cup(-3.7, 4.1, 1.3, 0.85, orange, M.t("#ffa44a")); cup(3.7, 4.1, 1.3, 0.85, orange, M.t("#ffa44a"));
  const shelf = (x: number, y: number, w: number) => rbox(still, wood, w, 0.08, 0.3, x, y, Z + 0.15);
  shelf(0, 3.3, 2.3);
  [["#e8412f", -0.9], ["#2a8ad8", -0.55], ["#fff4de", -0.2], ["#8cc830", 0.15]].forEach(([c, x]) => { cyl(still, M.t(c as string), 0.1, 0.09, 0.19, x as number, 3.44, Z + 0.17); mesh(still, new THREE.TorusGeometry(0.06, 0.017, 8, 20), M.t(c as string), (x as number) + 0.12, 3.44, Z + 0.17); });
  plant(0.72, 3.34, Z + 0.17, 0.9, 11, "#fff4de");
  shelf(0, 4.75, 2.6);
  for (let i = 0; i < 5; i++) { const p = cyl(still, i % 2 ? white : M.t("#ffd860"), 0.2, 0.2, 0.04, -0.96 + i * 0.48, 4.99, Z + 0.1); p.rotation.x = Math.PI / 2 - 0.1; const q = cyl(still, i % 2 ? red : teal, 0.11, 0.11, 0.045, -0.96 + i * 0.48, 4.99, Z + 0.115); q.rotation.x = Math.PI / 2 - 0.1; }
  cyl(still, dark, 0.025, 0.025, 1.5, -2.95, 1.93, Z + 0.1, 10).rotation.z = Math.PI / 2;
  [-3.4, -2.95, -2.5].forEach((x, i) => { box(still, knob, 0.03, 0.22, 0.03, x, 1.82, Z + 0.12); const p = cyl(still, i === 1 ? red : metal, 0.17 - i * 0.015, 0.17 - i * 0.015, 0.07, x, 1.56, Z + 0.12); p.rotation.x = Math.PI / 2; });
  const r = rng(6);
  for (let x = -4.6; x < 5; x += 0.38) { const s = new THREE.Shape([new THREE.Vector2(-0.14, 0), new THREE.Vector2(0.14, 0), new THREE.Vector2(0, -0.28)]); const y = 5.75 - 0.18 * Math.sin((((x + 4.6) % 2.28) / 2.28) * Math.PI); mesh(still, new THREE.ShapeGeometry(s), M.t(["#e8412f", "#2fb0a8", "#ff8a32", "#fff4de"][Math.floor(r() * 4)]), x, y, Z + 0.08, false, false); box(still, dark, 0.4, 0.025, 0.02, x, y + 0.012, Z + 0.07); }
  plant(-4.2, 1.0, Z + 0.35, 1.7, 14); plant(3.5, 0.94, Z + 0.35, 1.4, 15, "#ffd23c");
  for (const s of [-1, 1]) {
    const g = group(still, s * 1.65, 0, -0.75, -s * 0.5);
    rbox(g, red, 0.5, 0.08, 0.48, 0, 0.44, 0); for (const x of [-0.2, 0.2]) { rbox(g, red, 0.07, 0.44, 0.07, x, 0.22, 0.18); rbox(g, red, 0.07, 1.0, 0.07, x, 0.5, -0.2); }
    for (const y of [0.74, 0.94]) rbox(g, red, 0.46, 0.11, 0.05, 0, y, -0.2);
  }
  cyl(still, white, 0.85, 0.85, 0.06, 0, 0.59, 0, 64); cyl(still, orange, 0.855, 0.855, 0.035, 0, 0.562, 0, 64);
  cyl(still, dark, 0.09, 0.12, 0.52, 0, 0.29, 0); cyl(still, dark, 0.4, 0.45, 0.07, 0, 0.035, 0);
  for (const [q, c] of [[0.74, teal], [0.67, orange]] as const) mesh(still, new THREE.RingGeometry(q - 0.022, q, 80).rotateX(-Math.PI / 2), c, 0, 0.622, 0, false, true);
  cyl(still, M.t("#ff9a20"), 0.065, 0.055, 0.16, -0.16, 0.7, 0.42); cyl(still, white, 0.072, 0.066, 0.035, -0.16, 0.795, 0.42); box(still, red, 0.016, 0.16, 0.016, -0.13, 0.87, 0.42).rotation.z = -0.3;
  const sx = 2.85, sz = Z + 0.34, sy = 0.945;
  rbox(still, metal, 0.95, 0.07, 0.6, sx, sy + 0.035, sz, 0.03); rbox(still, M.t("#8890b0"), 0.82, 0.02, 0.48, sx, sy + 0.075, sz, 0.01);
  tube(still, metal, [[sx, sy, sz - 0.27], [sx, sy + 0.5, sz - 0.27], [sx, sy + 0.62, sz - 0.14], [sx, sy + 0.5, sz - 0.02]], 0.035);
  for (const x of [-0.16, 0.16]) { cyl(still, metal, 0.025, 0.03, 0.1, sx + x, sy + 0.11, sz - 0.26, 10); ball(still, x < 0 ? red : teal, 0.045, sx + x, sy + 0.18, sz - 0.26); }
  const foam = M.t("#ffffff", "#505878"), q = rng(33);
  for (let i = 0; i < 90; i++) { const x = (q() - 0.5) * 0.84, z = (q() - 0.5) * 0.5; ball(still, foam, 0.035 + q() * 0.07, sx + x, sy + 0.08 + q() * 0.16 * (1 - Math.abs(x) * 1.6), sz + z); }
  for (const [x, y, k] of [[-0.3, -0.02, 0.07], [-0.24, -0.11, 0.045], [0.33, -0.05, 0.055]]) ball(still, foam, k, sx + x, sy + y, sz + 0.31);
  for (const [x, a] of [[-0.22, 0.35], [0.2, -0.3]]) { const d = cyl(still, white, 0.16, 0.14, 0.025, sx + x, sy + 0.27, sz - 0.08, 32); d.rotation.set(Math.PI / 2 - 0.2, 0, a, "ZXY"); ball(still, M.t("#d8481c"), 0.045, sx + x + 0.03, sy + 0.31, sz - 0.06).scale.set(1.3, 0.8, 0.3); }
  for (const [x, y, k] of [[-0.35, 0.55, 0.035], [0.3, 0.75, 0.025], [0.12, 0.45, 0.02], [-0.1, 0.9, 0.028]]) noink(ball(root, flat("#e4f6ff"), k, sx + x, sy + y, sz));
  const dishes = dirtyPlates(root, M, Z);
  const jar = group(root, ...JAR), gold = group(jar), coinA = M.t("#ffc42e", "#4a2c00"), coinB = M.t("#e89c12", "#2a1400"), levels: THREE.Group[] = [];
  for (let l = 0; l < 4; l++) {
    const g = group(gold);
    for (let i = 0; i < 34; i++) { const a = q() * 7, d = Math.sqrt(q()) * 0.09, c = cyl(g, i % 2 ? coinA : coinB, 0.038, 0.038, 0.012, Math.cos(a) * d, 0.015 + l * 0.055 + q() * 0.055, Math.sin(a) * d, 18); c.rotation.set((q() - 0.5) * 0.9, 0, (q() - 0.5) * 0.9); }
    bake(g); levels.push(g);
  }
  const glass = new THREE.MeshBasicMaterial({ color: "#d4f0ff", transparent: true, opacity: 0.2, depthWrite: false, side: THREE.DoubleSide, fog: false });
  noink(mesh(jar, new THREE.LatheGeometry([[0.001, 0.004], [0.12, 0.004], [0.14, 0.03], [0.14, 0.25], [0.095, 0.3], [0.095, 0.33]].map(([a, b]) => new THREE.Vector2(a, b)), 40), glass, 0, 0, 0, false, false)).renderOrder = 3;
  const lineM = flat("#3a5a8a"), shine = flat("#ffffff");
  for (const [rr, y] of [[0.14, 0.03], [0.14, 0.25], [0.097, 0.3], [0.099, 0.33]]) noink(mesh(jar, new THREE.TorusGeometry(rr, 0.0045, 6, 48).rotateX(Math.PI / 2), y > 0.32 ? shine : lineM, 0, y, 0, false, false));
  for (const x of [-0.141, 0.141]) noink(box(jar, lineM, 0.006, 0.22, 0.006, x, 0.14, 0));
  noink(box(jar, shine, 0.018, 0.17, 0.004, -0.085, 0.15, 0.115));
  for (const [x, z, n] of [[0.21, 0.04, 3], [0.19, -0.11, 1], [0.1, 0.18, 2]]) for (let i = 0; i < n; i++) cyl(jar, i % 2 ? coinA : coinB, 0.04, 0.04, 0.012, x, 0.008 + i * 0.013, z, 18);
  const lamp = group(root, 0, 5.8, -0.5);
  cyl(lamp, knob, 0.012, 0.012, 3.1, 0, -1.55, 0, 8).castShadow = false;
  const dome = mesh(lamp, new THREE.SphereGeometry(0.34, 32, 12, 0, Math.PI * 2, 0, Math.PI / 2), toon("#e8412f", null, { side: THREE.DoubleSide }), 0, -3.25, 0, false, false); dome.scale.y = 0.85;
  ball(lamp, knob, 0.05, 0, -2.95, 0).castShadow = false; mesh(lamp, new THREE.TorusGeometry(0.34, 0.022, 8, 48).rotateX(Math.PI / 2), white, 0, -3.25, 0, false, false);
  ball(lamp, flat("#fff6b8"), 0.1, 0, -3.27, 0).castShadow = false;
  noink(halo(lamp, 0, -3.32, 0, 1.0, "255,220,130", 0.45));
  bake(still);
  set.apply = (w: World) => {
    const k = w.tiledKitchen ?? {}, coins = c01(k.coins ?? 0);
    dishes(c01(k.plates ?? 0));
    jar.visible = coins > 0; levels.forEach((g, i) => (g.visible = i < Math.ceil(coins * levels.length)));
  };
  set.apply({}, 0);
  return set;
};
