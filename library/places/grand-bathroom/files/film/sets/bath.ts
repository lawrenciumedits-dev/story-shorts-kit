import * as THREE from "three";
import { toon, flat, cyl, ball, tube, mesh, rng } from "../../../../../toon/kit";
import { Set3 } from "./common";
import { World } from "../../../../types";
import { mats, group, bake } from "./camp-kit";
import { stage, rbox, paint, card, halo, noink, floor, spot, c01 } from "./desk-kit";
import { toilet } from "./bath-toilet";
import { palm, picture } from "./bath-props";
const STEP = 0.1;
const Z = -1.45;
const wall = (w: number) => paint(w * 160, 7 * 160, (g) => {
  g.setTransform(160, 0, 0, 160, 0, 7 * 160);
  g.fillStyle = "#ff7a62"; g.fillRect(0, -7, w, 7);
  for (let x = 0.1; x < w; x += 0.46) { g.fillStyle = "#ff8b72"; g.fillRect(x, -7, 0.2, 7); g.fillStyle = "#ffc640"; g.fillRect(x - 0.022, -7, 0.022, 7); g.fillRect(x + 0.2, -7, 0.022, 7); }
  g.fillStyle = "#ffd45c"; const r = rng(3);
  for (let y = 1.95; y < 6.6; y += 0.5) for (let x = (Math.round(y * 2) % 2) * 0.23 + 0.2; x < w; x += 0.46) { g.save(); g.translate(x, -y - r() * 0.01); g.rotate(Math.PI / 4); g.fillRect(-0.028, -0.028, 0.056, 0.056); g.restore(); }
  for (let i = 0; i * 0.25 < w; i++) for (let j = 0; j < 6; j++) {
    const x = i * 0.25, y = -(j + 1) * 0.25;
    g.fillStyle = "#e8f4e0"; g.fillRect(x, y, 0.251, 0.251); g.fillStyle = (i + j) % 2 ? "#f6fff2" : "#3cbc8c"; g.fillRect(x + 0.01, y + 0.01, 0.23, 0.23);
    g.fillStyle = "rgba(255,255,255,0.4)"; g.fillRect(x + 0.03, y + 0.03, 0.05, 0.14);
    if (!((i + j) % 2)) { g.fillStyle = "#8ae4bc"; g.beginPath(); g.arc(x + 0.125, y + 0.125, 0.035, 0, 7); g.fill(); }
  }
  g.fillStyle = "#1e8a6a"; g.fillRect(0, -1.62, w, 0.12); g.fillStyle = "#ffc640"; g.fillRect(0, -1.66, w, 0.05); g.fillRect(0, -1.5, w, 0.025);
});
export const bathSet = (): Set3 => {
  const { set, root } = stage("#ff7a62", { sky: "#e8f0ff", ground: "#f0b090", k: 0.6, amb: 0.64 });
  set.room = [-4.5, 4.5, 0.1, 4.6, -0.9, 10];
  const M = mats(), still = group(root);
  const white = M.t("#fff8ec"), gold = M.t("#f4bc30", "#4a3000"), wood = M.t("#c8702c"), green = M.t("#2aa078"), red = M.t("#e23c4a");
  floor(root, (g) => {
    for (let i = -18; i < 18; i++) for (let j = -7; j < 25; j++) { g.fillStyle = (i + j) % 2 ? "#fff2d4" : "#2f9c86"; g.fillRect(i * 0.5, j * 0.5, 0.505, 0.505); g.strokeStyle = "#c89440"; g.lineWidth = 0.016; g.strokeRect(i * 0.5, j * 0.5, 0.5, 0.5); }
    g.fillStyle = "#d8304a"; g.fillRect(0.3, -0.42, 2.0, 0.84); g.strokeStyle = "#ffc640"; g.lineWidth = 0.05; g.strokeRect(0.36, -0.35, 1.88, 0.7);
    g.fillStyle = "#ffc640"; for (let z = -0.4; z < 0.42; z += 0.08) g.fillRect(2.3, z, 0.1, 0.035);
    spot(g, 0, 0, 1.9, 1.3, 0.45); spot(g, 0, Z, 12, 1.0, 0.35); spot(g, -1.4, -1.1, 1.1, 0.7, 0.4); spot(g, 2.35, -0.95, 2.0, 1.0, 0.4);
  });
  const back = wall(12);
  mesh(still, new THREE.PlaneGeometry(12, 7), back, 0, 3.5, Z, false, true);
  for (const s of [-1, 1]) mesh(still, new THREE.PlaneGeometry(13.5, 7).rotateY((-s * Math.PI) / 2), wall(13.5), s * 5.2, 3.5, Z + 6.75, false, true);
  rbox(still, green, 12, 0.16, 0.1, 0, 0.08, Z + 0.05);
  rbox(still, gold, 12, 0.12, 0.14, 0, 3.72, Z + 0.06); rbox(still, white, 12, 0.07, 0.1, 0, 3.6, Z + 0.04);
  for (let x = -5.5; x < 5.6; x += 0.22) ball(still, gold, 0.045, x, 3.5, Z + 0.04);
  for (let x = -4.2; x < 4.5; x += 1.4) {
    card(root, 0.66, 0.66, x, 4.3, Z + 0.012, (g) => { const w = g.canvas.width; g.save(); g.beginPath(); g.arc(w / 2, w / 2, w / 2, 0, 7); g.clip(); const gr = g.createLinearGradient(0, 0, 0, w); gr.addColorStop(0, "#0a62cf"); gr.addColorStop(1, "#8ad4ff"); g.fillStyle = gr; g.fillRect(0, 0, w, w); g.fillStyle = "#fff"; for (const [a, b, c] of [[0.35, 0.7, 0.16], [0.53, 0.63, 0.22], [0.72, 0.72, 0.15]]) { g.beginPath(); g.arc(a * w, b * w, c * w, 0, 7); g.fill(); } g.restore(); }, 256, true);
    mesh(still, new THREE.TorusGeometry(0.34, 0.055, 10, 48), gold, x, 4.3, Z + 0.04);
    rbox(still, gold, 0.03, 0.66, 0.03, x, 4.3, Z + 0.03); rbox(still, gold, 0.66, 0.03, 0.03, x, 4.3, Z + 0.03);
  }
  rbox(still, gold, 12, 0.1, 0.12, 0, 4.95, Z + 0.05);
  const wx = 0.75, wy0 = 1.72, hw = 0.46, hh = 0.85;
  card(root, hw * 2, hh + hw, wx, wy0 + (hh + hw) / 2, Z + 0.012, (g) => {
    const w = g.canvas.width, h = g.canvas.height, R = w / 2;
    g.beginPath(); g.moveTo(0, h); g.lineTo(0, R); g.arc(R, R, R, Math.PI, 0); g.lineTo(w, h); g.closePath(); g.clip();
    const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, "#0a62cf"); gr.addColorStop(0.6, "#2ea4f4"); gr.addColorStop(1, "#b8e8ff"); g.fillStyle = gr; g.fillRect(0, 0, w, h);
    g.fillStyle = "#fff"; for (const [a, b, c] of [[0.2, 0.36, 0.1], [0.34, 0.31, 0.14], [0.5, 0.37, 0.1]]) { g.beginPath(); g.arc(a * w, b * h, c * w, 0, 7); g.fill(); }
    g.fillStyle = "#e2523a"; g.beginPath(); g.moveTo(0, h * 0.82); g.lineTo(w * 0.2, h * 0.72); g.lineTo(w * 0.42, h * 0.82); g.fill(); g.fillStyle = "#ffd878"; g.fillRect(w * 0.04, h * 0.82, w * 0.34, h);
    g.fillStyle = "#3fae3b"; for (let i = 0; i < 8; i++) { g.beginPath(); g.arc((i / 7) * w, h * (0.93 + (i % 2) * 0.03), w * 0.13, 0, 7); g.fill(); }
    const frond = (x: number, y: number, a: number, l: number, col: string) => { g.save(); g.translate(x, y); g.rotate(a); g.fillStyle = col; g.strokeStyle = "#14502a"; g.lineWidth = 4; g.beginPath(); g.moveTo(0, 0); for (let i = 1; i <= 9; i++) { const t = i / 9; g.lineTo(t * l, -Math.sin(t * Math.PI) * l * 0.2 + t * t * l * 0.25 - (i % 2) * l * 0.05); } for (let i = 8; i >= 0; i--) { const t = i / 9; g.lineTo(t * l, Math.sin(t * Math.PI) * l * 0.12 + t * t * l * 0.25 + (i % 2) * l * 0.05); } g.closePath(); g.fill(); g.stroke(); g.restore(); };
    for (const [a, c] of [[-0.3, "#3fae3b"], [0.5, "#62c641"], [1.25, "#2f9438"], [-1.2, "#62c641"]] as const) frond(w * 0.97, h * 0.3, Math.PI - a, w * 0.6, c);
    for (const [a, c] of [[-0.8, "#2f9438"], [-0.1, "#62c641"]] as const) frond(0, h * 0.62, a, w * 0.45, c);
  }, 640, true);
  for (const s of [-1, 1]) rbox(still, white, 0.09, hh, 0.11, wx + s * (hw + 0.025), wy0 + hh / 2, Z + 0.055);
  mesh(still, new THREE.TorusGeometry(hw + 0.025, 0.055, 10, 48, Math.PI), white, wx, wy0 + hh, Z + 0.05);
  mesh(still, new THREE.TorusGeometry(hw + 0.1, 0.03, 8, 48, Math.PI), gold, wx, wy0 + hh, Z + 0.035);
  rbox(still, white, 0.04, hh + hw, 0.05, wx, wy0 + (hh + hw) / 2, Z + 0.035); rbox(still, white, hw * 2, 0.04, 0.05, wx, wy0 + hh, Z + 0.035);
  rbox(still, white, hw * 2 + 0.26, 0.1, 0.24, wx, wy0 - 0.03, Z + 0.11);
  cyl(still, red, 0.07, 0.05, 0.13, wx - 0.27, wy0 + 0.085, Z + 0.14); for (let i = 0; i < 5; i++) ball(still, M.t(i % 2 ? "#ff6ab0" : "#ffd23c"), 0.035, wx - 0.33 + i * 0.03, wy0 + 0.19 + (i % 2) * 0.04, Z + 0.15);
  const disc = (r: number, h: number, y: number, m: THREE.Material) => { const c = cyl(still, m, r, r, h, 0, y, 0, 72); c.scale.z = 0.74; return c; };
  disc(0.66, STEP - 0.03, (STEP - 0.03) / 2, gold); disc(0.64, 0.03, STEP - 0.015, M.t("#fff0d8"));
  disc(0.53, 0.004, STEP + 0.001, gold); disc(0.49, 0.004, STEP + 0.003, red); disc(0.31, 0.004, STEP + 0.005, gold); disc(0.28, 0.004, STEP + 0.007, M.t("#c42c48"));
  const loo = toilet(still, root, M, { x: 0, y: 0, z: 0, wall: Z, s: 1 });
  const rx = -0.62, rz = -0.72;
  cyl(still, gold, 0.13, 0.15, 0.035, rx, 0.018, rz); cyl(still, gold, 0.018, 0.018, 0.78, rx, 0.41, rz, 12); ball(still, gold, 0.04, rx, 0.82, rz);
  const roll = cyl(still, white, 0.095, 0.095, 0.14, rx, 0.7, rz + 0.11, 32); roll.rotation.z = Math.PI / 2;
  for (const s of [-1, 1]) { const c = cyl(still, M.t("#c8a070"), 0.032, 0.032, 0.006, rx + s * 0.072, 0.7, rz + 0.11, 20); c.rotation.z = Math.PI / 2; }
  tube(still, gold, [[rx, 0.76, rz], [rx, 0.72, rz + 0.05], [rx, 0.7, rz + 0.11], [rx + 0.1, 0.7, rz + 0.11]], 0.012);
  rbox(still, white, 0.125, 0.19, 0.008, rx, 0.56, rz + 0.205, 0.002);
  const sx = -1.42;
  rbox(still, green, 0.74, 0.07, 0.46, sx, 0.8, Z + 0.25);
  rbox(still, white, 0.8, 0.045, 0.5, sx, 0.855, Z + 0.26);
  for (const a of [-0.31, 0.31]) for (const b of [0.08, 0.42]) { cyl(still, gold, 0.035, 0.022, 0.78, sx + a, 0.39, Z + b, 16); ball(still, gold, 0.042, sx + a, 0.62, Z + b); }
  rbox(still, wood, 0.66, 0.035, 0.38, sx, 0.3, Z + 0.25);
  const bm = toon("#fbfdff", null, { side: THREE.DoubleSide, emissive: new THREE.Color("#22222c") });
  mesh(still, new THREE.LatheGeometry([[0.001, 0], [0.1, 0.005], [0.19, 0.06], [0.22, 0.13]].map(([x, y]) => new THREE.Vector2(x, y)), 40), bm, sx - 0.08, 0.878, Z + 0.29);
  mesh(still, new THREE.TorusGeometry(0.22, 0.014, 8, 48).rotateX(Math.PI / 2), M.t("#2a74e0"), sx - 0.08, 1.008, Z + 0.29);
  const jug = ball(still, white, 0.1, sx + 0.25, 0.975, Z + 0.22); jug.scale.y = 1.15; cyl(still, white, 0.05, 0.065, 0.13, sx + 0.25, 1.11, Z + 0.22); mesh(still, new THREE.TorusGeometry(0.06, 0.016, 8, 20), M.t("#2a74e0"), sx + 0.36, 1.03, Z + 0.22);
  for (const [a, c] of [[-0.02, "#ffd23c"], [0.07, "#ff5a8a"]] as const) rbox(still, M.t(c), 0.24, 0.07, 0.22, sx + 0.02, 0.36 + (a + 0.02) * 0.8, Z + 0.27, 0.025);
  cyl(still, gold, 0.014, 0.014, 0.34, sx + 0.52, 1.12, Z + 0.1, 10).rotation.z = Math.PI / 2; rbox(still, gold, 0.04, 0.04, 0.1, sx + 0.68, 1.12, Z + 0.05);
  rbox(still, M.t("#ffd23c"), 0.2, 0.52, 0.05, sx + 0.55, 0.88, Z + 0.105, 0.02); for (const y of [0.72, 0.68]) rbox(still, red, 0.205, 0.022, 0.054, sx + 0.55, y, Z + 0.105, 0.008);
  const mr = mesh(root, new THREE.CircleGeometry(0.34, 48), paint(256, 256, (g) => { const gr = g.createLinearGradient(0, 0, 256, 256); gr.addColorStop(0, "#e8fbff"); gr.addColorStop(1, "#8ac8f0"); g.fillStyle = gr; g.fillRect(0, 0, 256, 256); g.fillStyle = "rgba(255,255,255,0.85)"; g.save(); g.translate(128, 128); g.rotate(0.7); g.fillRect(-60, -130, 26, 260); g.fillRect(-20, -130, 10, 260); g.restore(); }), sx, 1.75, Z + 0.02, false, false); mr.scale.y = 1.3;
  const fr = mesh(still, new THREE.TorusGeometry(0.36, 0.055, 12, 64), gold, sx, 1.75, Z + 0.05); fr.scale.y = 1.3;
  for (let i = 0; i < 20; i++) { const a = (i / 20) * Math.PI * 2; ball(still, gold, i % 5 ? 0.035 : 0.065, sx + Math.cos(a) * 0.42, 1.75 + Math.sin(a) * 0.54, Z + 0.04); }
  picture(root, still, gold, -1.42, 2.82, Z, 0.78, 0.56, "boat");
  picture(root, still, gold, 2.05, 2.55, Z, 0.7, 0.52, "duck");
  picture(root, still, gold, -2.75, 2.3, Z, 0.6, 0.75, "flower");
  const tx = 2.35, tz = Z + 0.52;
  const tub = toon("#fbfdff", null, { side: THREE.DoubleSide, emissive: new THREE.Color("#22222c") });
  const lt = mesh(still, new THREE.LatheGeometry([[0.001, 0.2], [0.34, 0.21], [0.45, 0.32], [0.5, 0.56], [0.52, 0.72]].map(([x, y]) => new THREE.Vector2(x, y)), 56), tub, tx, 0, tz); lt.scale.set(1.6, 1, 0.82);
  const rim = mesh(still, new THREE.TorusGeometry(0.52, 0.042, 10, 72).rotateX(Math.PI / 2), gold, tx, 0.72, tz); rim.scale.set(1.6, 1, 0.82);
  for (const a of [-0.55, 0.55]) for (const b of [-0.24, 0.27]) { ball(still, gold, 0.085, tx + a, 0.19, tz + b); cyl(still, gold, 0.05, 0.075, 0.12, tx + a, 0.1, tz + b, 16); for (let t = -1; t <= 1; t++) ball(still, gold, 0.036, tx + a + t * 0.055, 0.036, tz + b + 0.07); }
  const rr = rng(9); for (let i = 0; i < 34; i++) ball(still, white, 0.06 + rr() * 0.07, tx + (rr() - 0.5) * 1.3, 0.7 + rr() * 0.09, tz + (rr() - 0.5) * 0.45).castShadow = false;
  const duck = M.t("#ffd21c", "#4a3400"); const d0 = ball(still, duck, 0.1, tx - 0.35, 0.86, tz + 0.15); d0.scale.set(1.3, 0.8, 1); ball(still, duck, 0.068, tx - 0.43, 0.97, tz + 0.15); cyl(still, M.t("#ff8a20"), 0.006, 0.028, 0.07, tx - 0.52, 0.96, tz + 0.15, 12).rotation.z = Math.PI / 2; ball(still, M.f("#20142c"), 0.012, tx - 0.45, 0.99, tz + 0.213);
  tube(still, gold, [[tx + 0.7, 0.7, Z + 0.05], [tx + 0.7, 1.02, Z + 0.06], [tx + 0.62, 1.1, Z + 0.2], [tx + 0.5, 1.02, Z + 0.32]], 0.03);
  palm(still, M, 1.42, -1.05, 1.0, 5);
  palm(still, M, -2.45, -0.9, 1.15, 12);
  palm(still, M, 3.7, -0.3, 1.2, 8); palm(still, M, -3.9, 0.2, 1.1, 2);
  const lamp = group(root, 0.38, 3.05, -0.55);
  cyl(lamp, gold, 0.012, 0.012, 3.0, 0, 1.6, 0, 8).castShadow = false;
  cyl(lamp, gold, 0.05, 0.12, 0.09, 0, 0.17, 0, 24).castShadow = false;
  mesh(lamp, new THREE.SphereGeometry(0.17, 32, 24), flat("#fff2a8"), 0, 0, 0, false, false);
  for (let i = 0; i < 8; i++) { const t = mesh(lamp, new THREE.TorusGeometry(0.172, 0.008, 6, 40), gold, 0, 0, 0, false, false); t.rotation.y = (i * Math.PI) / 8; }
  cyl(lamp, gold, 0.07, 0.02, 0.07, 0, -0.2, 0, 24).castShadow = false; ball(lamp, gold, 0.025, 0, -0.26, 0).castShadow = false;
  noink(halo(lamp, 0, 0, 0, 1.1, "255,220,130", 0.4));
  bake(still);
  set.apply = (w: World) => { loo.apply(c01(w.grandBathroom?.lid ?? 0)); };
  set.apply({}, 0);
  return set;
};
