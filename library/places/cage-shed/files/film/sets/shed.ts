import * as THREE from "three";
import { flat, box, cyl, ball, mesh, rng, G } from "../../../../../toon/kit";
import { Set3 } from "./common";
import { World } from "../../../../types";
import { NOINK } from "../night";
import { mats, group, bake, noink } from "./camp-kit";
import { stage, rbox, paint, card, halo, floor, spot, c01 } from "./desk-kit";
const Z = -4, DW = 1.1, DH = 2.1;
const SLANT = Math.PI / 6, X0 = 1.95;
const LEVELS = [0.24, 0.92, 1.6, 2.28];
type Cage = { x: number; y: number; z: number; yaw: number };
const layout = (): Cage[] => {
  const list: Cage[] = [];
  for (const s of [-1, 1]) for (const x of [0.96, 1.62]) for (const y of LEVELS) list.push({ x: s * x, y, z: Z + 0.27, yaw: 0 });
  for (const s of [-1, 1]) for (let i = 0; i < 6; i++) {
    const u = 0.62 + i * 0.67, x = s * (X0 + Math.sin(SLANT) * u - Math.cos(SLANT) * 0.25), z = Z + Math.cos(SLANT) * u + Math.sin(SLANT) * 0.25;
    for (const y of LEVELS) list.push({ x, y, z, yaw: -s * (Math.PI / 2 - SLANT) });
  }
  for (const [x, y, z] of [[-1.25, 2.95, -2.4], [1.3, 3.05, -2.1], [-0.55, 3.2, -3.1], [0.65, 3.3, -3.0]]) list.push({ x, y, z, yaw: 0 });
  for (const [x, z, yaw] of [[1.45, -0.9, -0.4], [2.25, 0.05, -0.5], [1.55, 0.9, -0.35], [-1.9, -1.7, 0.45]]) list.push({ x, y: 0.05, z, yaw });
  return list;
};
const planksTex = (w: number, h: number, seed: number) => paint(w * 110, h * 110, (g) => {
  g.setTransform(110, 0, 0, 110, 0, h * 110); const r = rng(seed);
  for (let x = 0; x < w; x += 0.3) {
    g.fillStyle = ["#a86838", "#b87844", "#985c30", "#c08048"][Math.floor(r() * 4)]; g.fillRect(x, -h, 0.31, h);
    g.fillStyle = "#6e3c1c"; g.fillRect(x, -h, 0.022, h);
    g.fillStyle = "rgba(255,225,160,0.25)"; g.fillRect(x + 0.05, -h, 0.03, h);
    g.strokeStyle = "rgba(110,60,28,0.55)"; g.lineWidth = 0.012;
    for (let i = 0; i < 3; i++) { const y = -r() * h; g.beginPath(); g.ellipse(x + 0.16, y, 0.03, 0.08, 0, 0, 7); g.stroke(); }
    for (const y of [-0.15, -1.55, -3.0, -4.4]) { g.fillStyle = "#4a2a18"; g.beginPath(); g.arc(x + 0.16, y, 0.018, 0, 7); g.fill(); }
  }
});
const garden = (g: G) => {
  const w = g.canvas.width, h = g.canvas.height, r = rng(12);
  const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, "#3aa4f4"); gr.addColorStop(0.45, "#cdefff"); g.fillStyle = gr; g.fillRect(0, 0, w, h);
  g.fillStyle = "#fff"; for (const [a, b, c] of [[-40, 6, 28], [0, -10, 40], [44, 6, 28]]) { g.beginPath(); g.arc(w * 0.62 + a, h * 0.14 + b, c, 0, 7); g.fill(); }
  for (let i = 0; i < 14; i++) { g.fillStyle = ["#2f9438", "#3fae3b", "#62c641"][i % 3]; g.beginPath(); g.arc(r() * w, h * (0.5 + r() * 0.1), 50 + r() * 45, 0, 7); g.fill(); }
  g.fillStyle = "#a8dc3c"; g.fillRect(0, h * 0.6, w, h);
  g.fillStyle = "#ecc888"; g.beginPath(); g.moveTo(w * 0.44, h * 0.6); g.lineTo(w * 0.56, h * 0.6); g.lineTo(w * 0.82, h); g.lineTo(w * 0.18, h); g.fill();
  for (let i = 0; i < 60; i++) { const x = r() * w, y = h * (0.64 + r() * 0.34); if (Math.abs(x - w / 2) < w * 0.24) continue; g.fillStyle = ["#fff", "#ffd83c", "#ff6a7a"][i % 3]; g.beginPath(); g.arc(x, y, 7, 0, 7); g.fill(); }
  for (const s of [-1, 1]) for (const [dy, a] of [[0, 0.5], [70, 1.0]] as const) { g.save(); g.translate(w / 2 + s * w * 0.5, h * 0.52 + dy); g.rotate(-s * a); g.fillStyle = dy ? "#4ab83a" : "#2f9438"; g.beginPath(); g.ellipse(-s * 60, 0, 110, 34, 0, 0, 7); g.fill(); g.strokeStyle = "#9ad84a"; g.lineWidth = 6; g.beginPath(); g.moveTo(0, 0); g.lineTo(-s * 160, 0); g.stroke(); g.restore(); }
};
export const shedSet = (): Set3 => {
  const { set, root, sun, hemi } = stage("#a86a30", { sky: "#ffe6c0", ground: "#c88850", k: 0.5, amb: 0.7, sun: "#ffe4b4" });
  const M = mats(), still = group(root);
  const wood = M.t("#c07834"), wood2 = M.t("#d8964c"), dark = M.t("#7a4420"), straw = M.t("#f2c84c", "#3a2600"), gold = M.t("#ffc02e", "#3a2400");
  floor(root, (g) => {
    g.fillStyle = "#d8b058"; g.fillRect(-9, -3.5 - 1, 18, 18);
    const r = rng(8);
    for (let i = 0; i < 5200; i++) {
      const x = -6 + r() * 12, z = -3.5 + r() * 12, a = r() * 7, l = 0.07 + r() * 0.14;
      g.strokeStyle = ["#f8de7c", "#b88c38", "#ecc858", "#fff0ac", "#a87c34"][i % 5]; g.lineWidth = 0.014; g.beginPath(); g.moveTo(x, z); g.lineTo(x + Math.cos(a) * l, z + Math.sin(a) * l); g.stroke();
    }
    spot(g, 0, Z, 4.5, 1.0, 0.35); for (const s of [-1, 1]) for (let i = 0; i < 6; i++) spot(g, s * (X0 + 0.29 * i * 1.15 + 0.1), Z + 0.6 + i * 0.58, 1.0, 1.0, 0.3);
    spot(g, -1.55, 0.5, 1.5, 1.8, 0.35);
  });
  mesh(still, new THREE.PlaneGeometry(14, 0.7).rotateX(-Math.PI / 2), M.t("#c8a050"), 0, -0.002, Z + 0.25, false, true);
  const half = (2 * X0 + 0.3 - DW) / 2;
  for (const s of [-1, 1]) mesh(still, new THREE.PlaneGeometry(half, 6), planksTex(half, 6, 3 + s), s * (DW / 2 + half / 2), 3, Z, false, true);
  mesh(still, new THREE.PlaneGeometry(DW, 6 - DH), planksTex(DW, 6 - DH, 9), 0, DH + (6 - DH) / 2, Z, false, true);
  const L = 17;
  for (const s of [-1, 1]) mesh(still, new THREE.PlaneGeometry(L, 6).rotateY(-s * (Math.PI / 2 - SLANT)), planksTex(L, 6, 11 + s),
    s * (X0 + (Math.sin(SLANT) * L) / 2), 3, Z + (Math.cos(SLANT) * L) / 2, false, true);
  for (const x of [-X0, -DW / 2 - 0.08, DW / 2 + 0.08, X0]) rbox(still, dark, 0.14, x * x > 1 ? 6 : DH + 0.1, 0.14, x, (x * x > 1 ? 6 : DH + 0.1) / 2, Z + 0.07);
  for (const s of [-1, 1]) for (const u of [4.4, 8]) rbox(still, dark, 0.18, 6, 0.18, s * (X0 + Math.sin(SLANT) * u - 0.08), 3, Z + Math.cos(SLANT) * u);
  rbox(still, dark, DW + 0.36, 0.18, 0.2, 0, DH + 0.1, Z + 0.09);
  for (const [z, y] of [[-3.75, 3.75], [-1.9, 4.0], [0.2, 4.3], [2.4, 4.6]]) { const b = rbox(still, dark, 2 * (X0 + (z - Z) * Math.tan(SLANT)), 0.2, 0.2, 0, y, z); b.castShadow = false; }
  for (const x of [-1.5, 0, 1.5]) { const b = rbox(still, wood, 0.14, 0.14, 12, x, 5.3, 1, 0.03); b.castShadow = false; }
  const thatch = paint(1024, 1024, (g) => { const r = rng(17); g.fillStyle = "#b8842c"; g.fillRect(0, 0, 1024, 1024); for (let i = 0; i < 2600; i++) { const x = r() * 1024, y = r() * 1024; g.strokeStyle = ["#e8b84a", "#8a5c20", "#f8d468", "#c89434"][i % 4]; g.lineWidth = 7; g.beginPath(); g.moveTo(x, y); g.lineTo(x + (r() - 0.5) * 24, y + 40 + r() * 60); g.stroke(); } });
  mesh(root, new THREE.PlaneGeometry(22, 17).rotateX(Math.PI / 2), thatch, 0, 5.6, Z + 8.4, false, false);
  rbox(still, wood2, 3.7, 0.08, 0.35, 0, 3.05, Z + 0.2);
  const sackM = M.t("#f0dcaa"), tie = M.t("#a8642c");
  for (const [x, s] of [[-1.55, 1], [-1.15, 0.85], [1.2, 0.9], [1.6, 1.05]]) { const b = ball(still, sackM, 0.19 * s, x, 3.09 + 0.18 * s, Z + 0.22); b.scale.set(1, 1.05, 0.8); cyl(still, sackM, 0.08 * s, 0.05 * s, 0.11 * s, x, 3.09 + 0.4 * s, Z + 0.22); cyl(still, tie, 0.058 * s, 0.058 * s, 0.028, x, 3.09 + 0.36 * s, Z + 0.22); }
  card(root, 0.95, 0.7, 0, 4.55, Z + 0.015, (g) => { const w = g.canvas.width, h = g.canvas.height; g.fillStyle = "#6cc4f8"; g.fillRect(0, 0, w, h); for (let i = 0; i < 6; i++) { g.fillStyle = i % 2 ? "#3fae3b" : "#62c641"; g.beginPath(); g.arc((i / 5) * w, h * 1.02, 60, 0, 7); g.fill(); } }, 320);
  for (const x of [-0.52, 0, 0.52]) rbox(still, dark, 0.09, 0.8, 0.08, x, 4.55, Z + 0.05); for (const y of [4.17, 4.93]) rbox(still, dark, 1.14, 0.09, 0.1, 0, y, Z + 0.06);
  const corn = (x: number, y: number, z: number, n: number) => {
    cyl(still, tie, 0.012, 0.012, n * 0.13 + 0.2, x, y - (n * 0.13) / 2 + 0.1, z, 6);
    for (let i = 0; i < n; i++) for (const s of [-1, 1]) { const c = ball(still, gold, 0.055, x + s * 0.06, y - i * 0.13, z + 0.02); c.scale.set(0.75, 1.8, 0.75); c.rotation.z = s * 0.45; const l = ball(still, M.t("#8cc430"), 0.035, x + s * 0.02, y - i * 0.13 + 0.09, z); l.scale.set(0.7, 1.8, 0.5); l.rotation.z = -s * 0.5; }
  };
  corn(-0.95, 4.3, Z + 0.1, 5); corn(0.95, 4.3, Z + 0.1, 5); corn(-2.1, 4.6, -2.95, 4); corn(2.1, 4.6, -2.95, 4);
  for (const y of LEVELS) {
    for (const s of [-1, 1]) {
      rbox(still, wood2, 1.38, 0.05, 0.46, s * 1.29, y - 0.035, Z + 0.25, 0.012);
      const u = 0.62 + 2.5 * 0.67, x = s * (X0 + Math.sin(SLANT) * u - Math.cos(SLANT) * 0.25), z = Z + Math.cos(SLANT) * u + Math.sin(SLANT) * 0.25;
      rbox(still, wood2, 4.06, 0.05, 0.46, x, y - 0.035, z, 0.012).rotation.y = -s * (Math.PI / 2 - SLANT);
    }
  }
  const bar = flat("#4a3448"), frame = M.t("#5a3c50"), tray = M.t("#e8ac5c"), bowl = M.t("#2a8ad8"), r = rng(41);
  const FOOD = ["#fff8e8", "#ffc21c", "#ffdc4a", "#ff7a14"];
  const bars = group(root);
  const W = 0.6, H = 0.52, D = 0.4;
  layout().forEach((c, n) => {
    const g = group(still, c.x, c.y, c.z, c.yaw), b = group(bars, c.x, c.y, c.z, c.yaw);
    box(g, tray, W, 0.035, D, 0, 0.012, 0);
    for (const x of [-W / 2, W / 2]) for (const z of [-D / 2, D / 2]) box(g, frame, 0.022, H, 0.022, x, H / 2, z);
    for (const z of [-D / 2, D / 2]) box(g, frame, W + 0.022, 0.022, 0.022, 0, H, z);
    for (const x of [-W / 2, W / 2]) box(g, frame, 0.022, 0.022, D, x, H, 0);
    box(g, frame, W + 0.022, 0.03, 0.018, 0, 0.022, D / 2);
    for (let i = 1; i < 6; i++) box(b, bar, 0.009, H, 0.009, -W / 2 + (W * i) / 6, H / 2, D / 2);
    for (const x of [-W / 2, W / 2]) for (let i = 1; i < 3; i++) box(b, bar, 0.009, H, 0.009, x, H / 2, -D / 2 + (D * i) / 3);
    for (let i = 1; i < 4; i++) box(b, bar, 0.009, 0.009, D, -W / 2 + (W * i) / 4, H, 0);
    const kind = n % 4;
    cyl(g, bowl, 0.07, 0.05, 0.04, -0.18, 0.05, 0.11, 20);
    if (kind === 2) { const s = new THREE.Shape([new THREE.Vector2(-0.05, 0), new THREE.Vector2(0.05, 0), new THREE.Vector2(0.05, 0.065)]); mesh(g, new THREE.ExtrudeGeometry(s, { depth: 0.05, bevelEnabled: false }), M.t(FOOD[2]), -0.18, 0.065, 0.085); box(g, M.t(FOOD[2]), 0.1, 0.012, 0.05, -0.18, 0.072, 0.11); }
    else for (let i = 0; i < 7; i++) ball(g, M.t(FOOD[kind]), kind === 0 ? 0.018 : 0.022, -0.18 + (r() - 0.5) * 0.08, 0.075 + r() * 0.012, 0.11 + (r() - 0.5) * 0.06);
    cyl(g, M.t("#7fd4ff", "#0c3a50"), 0.035, 0.035, 0.14, W / 2 - 0.05, 0.29, D / 2 + 0.035, 12); cyl(g, M.t("#e8412f"), 0.038, 0.038, 0.03, W / 2 - 0.05, 0.37, D / 2 + 0.035, 12);
    cyl(g, frame, 0.01, 0.01, 0.07, W / 2 - 0.07, 0.19, D / 2 + 0.005, 6).rotation.x = -0.8;
    if (n % 5 === 2) { rbox(g, M.t(["#ff6a7a", "#4aa8f0", "#62c641"][n % 3]), 0.22, 0.04, 0.2, 0.12, 0.05, -0.07, 0.018); box(g, M.t("#fff8e8"), 0.04, 0.043, 0.202, 0.12, 0.05, -0.07); }
    if (n % 3 === 0) {
      const num = 1 + (n % 9);
      card(bars, 0.11, 0.08, 0, 0, 0, (q) => { const w = q.canvas.width, h = q.canvas.height; q.fillStyle = "#fff4d0"; q.fillRect(0, 0, w, h); q.strokeStyle = "#6a3818"; q.lineWidth = 8; q.strokeRect(0, 0, w, h); q.fillStyle = "#3a2030"; q.font = "bold 66px sans-serif"; q.textAlign = "center"; q.textBaseline = "middle"; q.fillText(String(num), w / 2, h / 2 + 4); }, 128)
        .position.set(c.x + Math.cos(c.yaw) * 0.08 + Math.sin(c.yaw) * (D / 2 + 0.016), c.y + H - 0.035, c.z - Math.sin(c.yaw) * 0.08 + Math.cos(c.yaw) * (D / 2 + 0.016));
      bars.children[bars.children.length - 1].rotation.y = c.yaw;
    }
    if (c.y > 2.9) { for (const x of [-0.26, 0.26]) { const top = 3.9 - c.y - H; cyl(b, bar, 0.009, 0.009, top, x, H + top / 2, 0, 6); } }
  });
  noink(bars); bake(bars);
  const tx = -1.55, tz = 0.45, th = 0.55;
  const table = group(still, tx, 0, tz, 0.32);
  rbox(table, wood2, 0.62, 0.07, 1.7, 0, th - 0.035, 0, 0.02);
  for (const x of [-0.24, 0.24]) for (const z of [-0.76, 0.76]) rbox(table, dark, 0.08, th - 0.07, 0.08, x, (th - 0.07) / 2, z, 0.015);
  for (let i = 0; i < 6; i++) {
    const z = -0.68 + i * 0.27;
    cyl(table, M.t("#fff8ea"), 0.11, 0.085, 0.022, i % 2 ? 0.06 : -0.06, th + 0.012, z, 28);
    for (let j = 0; j < 6; j++) ball(table, M.t(FOOD[i % 4]), 0.024, (i % 2 ? 0.06 : -0.06) + (r() - 0.5) * 0.09, th + 0.035, z + (r() - 0.5) * 0.09);
  }
  const heap = (x: number, z: number, s: number) => { const q = rng(Math.round(x * 100 + z * 10)); const b = ball(still, straw, 0.34 * s, x, 0.02, z); b.scale.set(1.3, 0.6, 1); for (let i = 0; i < 40; i++) { const a = q() * 7, d = q() * 0.42 * s; const t = box(still, M.t(i % 2 ? "#ffd86a" : "#d89c34"), 0.16 * s, 0.012, 0.012, x + Math.cos(a) * d, 0.1 * s + (0.42 * s - d) * 0.3 + q() * 0.06, z + Math.sin(a) * d * 0.8); t.rotation.set(q() - 0.5, q() * 3, q() - 0.5); } };
  heap(-0.95, -3.55, 0.8); heap(0.95, -3.55, 0.75); heap(-2.45, -0.6, 1.2); heap(2.85, 1.5, 1.1); heap(-2.7, 2.2, 1.3);
  for (const [x, z] of [[-2.35, 1.6], [2.7, 0.75]]) { const b = ball(still, sackM, 0.32, x, 0.3, z); b.scale.set(1, 1.1, 0.85); cyl(still, sackM, 0.13, 0.08, 0.18, x, 0.68, z); cyl(still, tie, 0.095, 0.095, 0.045, x, 0.61, z); }
  cyl(still, M.t("#2fb0a8"), 0.17, 0.13, 0.3, -0.98, 0.15, -3.45); mesh(still, new THREE.TorusGeometry(0.165, 0.014, 8, 32).rotateX(Math.PI / 2), gold, -0.98, 0.3, -3.45);
  const lamps: THREE.Object3D[] = [];
  for (const [x, y, z] of [[-0.82, 2.62, -3.55], [0.82, 2.62, -3.55], [0, 3.25, -1.2], [-1.9, 3.3, 0.3], [2.0, 3.4, 0.6]]) {
    const top = 4.4 - y;
    cyl(still, dark, 0.008, 0.008, top, x, y + 0.14 + top / 2, z, 6).castShadow = false;
    cyl(still, M.t("#e8412f"), 0.03, 0.16, 0.12, x, y + 0.12, z).castShadow = false;
    noink(ball(root, flat("#fff2a8"), 0.085, x, y, z)).castShadow = false;
    lamps.push(halo(root, x, y, z + 0.08, 1.15, "255,190,80", 0.38));
  }
  card(root, DW * 1.9, DH * 1.5, 0, DH / 2 + 0.15, Z - 1.3, garden, 768);
  mesh(still, new THREE.PlaneGeometry(DW + 0.6, 1.3).rotateX(-Math.PI / 2), M.t("#e8c078"), 0, -0.001, Z - 0.65, false, true);
  const beam = group(root);
  const beamT = paint(128, 256, (g) => { const gr = g.createLinearGradient(0, 0, 0, 256); gr.addColorStop(0, "rgba(255,248,200,0.5)"); gr.addColorStop(1, "rgba(255,236,160,0)"); g.fillStyle = gr; for (let i = 0; i < 14; i++) { g.globalAlpha = 0.16; g.beginPath(); g.moveTo(20 + i * 2, 0); g.lineTo(108 - i * 2, 0); g.lineTo(128 - i * 3, 256); g.lineTo(i * 3, 256); g.fill(); } });
  const bm = new THREE.MeshBasicMaterial({ map: beamT.map, transparent: true, depthWrite: false, fog: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide, opacity: 0.7 });
  const quad = (a: number[], b: number[], c: number[], d: number[]) => { const geo = new THREE.BufferGeometry(); geo.setAttribute("position", new THREE.Float32BufferAttribute([...a, ...b, ...c, ...d], 3)); geo.setAttribute("uv", new THREE.Float32BufferAttribute([0, 1, 1, 1, 0, 0, 1, 0], 2)); geo.setIndex([0, 2, 1, 2, 3, 1]); noink(mesh(beam, geo, bm, 0, 0, 0, false, false)).layers.set(NOINK); };
  quad([-0.5, 2.05, Z + 0.05], [0.5, 2.05, Z + 0.05], [-1.1, 0.01, -1.6], [1.1, 0.01, -1.6]);
  quad([-0.5, 0.012, Z + 0.05], [0.5, 0.012, Z + 0.05], [-1.0, 0.012, -1.5], [1.0, 0.012, -1.5]);
  const halo0 = halo(beam, 0, 1.4, Z + 0.2, 2.6, "255,240,180", 0.3);
  const door = group(root, -DW / 2, 0, Z + 0.03), slab = group(door);
  mesh(slab, new THREE.BoxGeometry(DW, DH, 0.07), planksTex(DW, DH, 27), DW / 2, DH / 2, 0);
  for (const y of [0.3, 1.75]) rbox(slab, dark, DW - 0.1, 0.13, 0.04, DW / 2, y, 0.05);
  const diag = rbox(slab, dark, 1.6, 0.11, 0.035, DW / 2, 1.02, 0.05); diag.rotation.z = 0.93;
  ball(slab, gold, 0.045, DW - 0.14, 1.05, 0.09);
  bake(still);
  set.apply = (w: World) => {
    const k = c01(w.cageShed?.door ?? 1);
    door.rotation.y = k * 1.3;
    door.position.z = Z + 0.03 - 0.09 * k;
    beam.visible = k > 0.05; bm.opacity = 0.7 * k; halo0.material.opacity = k;
    sun.intensity = (0.4 + 0.1 * k) * Math.PI; hemi.intensity = (0.66 + 0.06 * k) * Math.PI;
    lamps.forEach((l) => l.scale.setScalar(1.5 * (1.2 - 0.35 * k)));
  };
  set.shadow = { light: [-8, 55, 25], planes: [{ axis: "y", at: 0.004, k: 0.45, soft: 2, col: "#2e2070" }] };
  set.room = [-2.4, 2.4, 0.1, 4.4, -2.4, 9];
  set.apply({}, 0);
  return set;
};
