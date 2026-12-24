import * as THREE from "three";
import { canvasTex, rng, toon, flat, mesh, box, cyl, ball, contact, G } from "../../../../../toon/kit";
import { Set3 } from "./common";
import { World, V3 } from "../../../../types";
import { mats, bake } from "./camp-kit";
import { stage, rb, group, waterPot, garland, noink } from "./land-kit";
import { charpai } from "./village-kit";
import { wallPiece, wallTex, brassPot, shelf, folded, lamp, duskTex, soft } from "./home-kit";
export const BED: V3 = [-0.1, 0, -0.7];
const floorTex = () => canvasTex(2048, 2048, (g: G) => {
  const k = 2048 / 12, r = rng(19);
  g.setTransform(k, 0, 0, k, 6 * k, 3 * k);
  g.fillStyle = "#b8705c"; g.fillRect(-6, -3, 12, 12);
  for (let i = 0; i < 900; i++) { g.fillStyle = i % 2 ? "rgba(240,160,120,0.14)" : "rgba(96,44,68,0.13)"; g.beginPath(); g.ellipse(-6 + r() * 12, -3 + r() * 12, 0.08 + r() * 0.4, 0.05 + r() * 0.18, r() * 3, 0, 7); g.fill(); }
  g.strokeStyle = "rgba(240,180,140,0.2)"; g.lineWidth = 0.02;
  g.strokeStyle = g.fillStyle = "rgba(250,232,226,0.75)";
  for (const [R, w] of [[0.62, 0.028], [0.52, 0.012], [0.18, 0.02]] as const) { g.lineWidth = w; g.beginPath(); g.arc(-0.1, 1.55, R, 0, 7); g.stroke(); }
  for (let i = 0; i < 12; i++) { g.save(); g.translate(-0.1, 1.55); g.rotate((i / 12) * 6.283); g.lineWidth = 0.014; g.beginPath(); g.moveTo(0.2, 0); g.quadraticCurveTo(0.34, -0.09, 0.49, 0); g.quadraticCurveTo(0.34, 0.09, 0.2, 0); g.stroke(); g.beginPath(); g.arc(0.7, 0, 0.022, 0, 7); g.fill(); g.restore(); }
  g.strokeStyle = "rgba(240,180,140,0.2)"; g.lineWidth = 0.02;
  for (let i = 0; i < 260; i++) { const x = -5 + r() * 10, z = -2.4 + r() * 9; g.beginPath(); g.arc(x, z, 0.14 + r() * 0.2, 3.4, 5.6); g.stroke(); }
});
const matTex = () => canvasTex(1024, 512, (g) => {
  g.fillStyle = "#7a5aa8"; g.fillRect(0, 0, 1024, 512);
  for (const [i, c] of [[24, "#f2d8b0"], [44, "#c84878"], [86, "#e8a860"], [104, "#5a4090"]] as const) { g.fillStyle = c; g.fillRect(i, i, 1024 - 2 * i, 512 - 2 * i); }
  const dia = (x: number, y: number, w: number, h: number, c: string) => { g.fillStyle = c; g.beginPath(); g.moveTo(x - w, y); g.lineTo(x, y - h); g.lineTo(x + w, y); g.lineTo(x, y + h); g.fill(); };
  for (let x = 190; x < 900; x += 160) { dia(x, 256, 76, 110, "#f2d8b0"); dia(x, 256, 56, 82, "#c84878"); dia(x, 256, 26, 38, "#e8a860"); dia(x + 80, 160, 22, 30, "#e8a860"); dia(x + 80, 352, 22, 30, "#e8a860"); }
  g.strokeStyle = "rgba(255,240,220,0.16)"; g.lineWidth = 3; for (let y = 8; y < 512; y += 9) { g.beginPath(); g.moveTo(0, y); g.lineTo(1024, y); g.stroke(); }
});
export const homeSet = (): Set3 => {
  const M = mats();
  const { set, root } = stage("#241c4c", { aim: [0, 0.8, -0.8], span: 5, dist: 14, from: [-2.4, 4.2, 3.6], sun: "#e8d4ff", k: 0.58, sky: "#a898f0", ground: "#a06880", amb: 0.6,
    ink: { distFar: 16, color: "#140a1e" }, look: { grade: { contrast: 1.06, sat: 1.08, vig: 0.75, shadow: [-0.012, -0.012, 0.035], light: [0.01, 0.002, -0.006], vigTint: [0.56, 0.48, 0.8] } } });
  set.lit = { from: -1, key: "#f0e4ff", shade: "#8f84cc", rim: "rgba(255,190,140,0.9)" };
  mesh(root, new THREE.PlaneGeometry(12, 12).rotateX(-Math.PI / 2), toon("#ffffff", floorTex()), 0, 0, 3, false, true);
  const all = group(root);
  const Z = -2.4, H = 8;
  const win = { x0: -1.62, x1: -0.88, y0: 1.12, y1: 1.98 }, door = { x0: 1.2, x1: 2.2, y1: 2.0 };
  wallPiece(root, -4, win.x0, 0, H, Z); wallPiece(root, win.x0, win.x1, 0, win.y0, Z); wallPiece(root, win.x0, win.x1, win.y1, H, Z);
  wallPiece(root, win.x1, door.x0, 0, H, Z); wallPiece(root, door.x0, door.x1, door.y1, H, Z); wallPiece(root, door.x1, 4, 0, H, Z);
  const wx = (win.x0 + win.x1) / 2, wy = (win.y0 + win.y1) / 2, ww = win.x1 - win.x0, wh = win.y1 - win.y0, wood = M.t("#7a4638"), sh = M.t("#2e7a8a");
  noink(mesh(root, new THREE.PlaneGeometry(ww + 0.5, wh + 0.5), flat("#ffffff", duskTex(4)), wx, wy, Z - 0.22, false, false));
  for (const s of [-1, 1]) { box(all, M.t("#b86c62"), 0.04, wh, 0.2, wx + s * (ww / 2 + 0.01), wy, Z - 0.1); box(all, wood, 0.07, wh + 0.1, 0.07, wx + s * (ww / 2), wy, Z + 0.02);
    const g = group(all, wx + s * (ww / 2 + 0.04), wy, Z + 0.03, s * 0.12); rb(g, sh, 0.3, wh + 0.06, 0.045, s * 0.15, 0, 0, 0.012); for (const y of [-0.2, 0.2]) rb(g, M.t("#48a0a8"), 0.2, 0.28, 0.02, s * 0.15, y, 0.028, 0.008); }
  box(all, wood, ww + 0.1, 0.07, 0.07, wx, win.y1, Z + 0.02); rb(all, M.t("#f0d4c8"), ww + 0.2, 0.08, 0.3, wx, win.y0 - 0.02, Z - 0.02, 0.02);
  for (const i of [-1, 0, 1]) cyl(all, M.t("#3a2a48"), 0.014, 0.014, wh, wx + i * 0.19, wy, Z - 0.03, 8);
  box(all, M.t("#3a2a48"), ww, 0.025, 0.02, wx, wy, Z - 0.03);
  brassPot(all, M, wx + 0.22, win.y0 + 0.02, Z + 0.05, 0.45);
  const dx = (door.x0 + door.x1) / 2;
  noink(mesh(root, new THREE.PlaneGeometry(1.6, 2.5), flat("#ffffff", duskTex(9)), dx, 1.2, Z - 0.3, false, false));
  for (const s of [-1, 1]) { box(all, M.t("#b86c62"), 0.04, door.y1, 0.3, dx + s * 0.51, 1.0, Z - 0.15); rb(all, wood, 0.1, door.y1 + 0.08, 0.12, dx + s * 0.54, 1.04, Z + 0.02, 0.025); }
  rb(all, wood, 1.3, 0.13, 0.14, dx, door.y1 + 0.07, Z + 0.02, 0.03); rb(all, M.t("#c88a70"), 1.14, 0.07, 0.34, dx, 0.03, Z - 0.02, 0.02);
  garland(all, M, [door.x0 - 0.04, 2.02, Z + 0.11], [door.x1 + 0.04, 2.02, Z + 0.11], 0.14, 0.03);
  for (const s of [-1, 1]) { const m = mesh(root, new THREE.PlaneGeometry(11.4, H), toon("#ffffff", wallTex(11.4, H, -5.7, 0)), s * 3.0, H / 2, Z + 5.7, false, true); m.rotation.y = (-s * Math.PI) / 2; }
  for (const y of [3.05]) { rb(all, M.t("#6a3830"), 6.2, 0.18, 0.2, 0, y, Z + 0.1, 0.03); for (let x = -2.7; x <= 2.8; x += 0.6) rb(all, M.t("#8a4c3c"), 0.13, 0.13, 0.36, x, y + 0.14, Z + 0.18, 0.025); }
  const ring = group(all, 0.15, 3.85, Z + 0.015);
  mesh(ring, new THREE.TorusGeometry(0.3, 0.02, 6, 40), M.t("#fbeee6"), 0, 0, 0, false, false);
  for (let i = 0; i < 8; i++) { const a = (i / 8) * 6.283, pet = ball(ring, M.t("#fbeee6"), 0.085, Math.cos(a) * 0.15, Math.sin(a) * 0.15, 0); pet.scale.set(1.25, 0.55, 0.12); pet.rotation.z = a; }
  ball(ring, M.t("#e8a040"), 0.06, 0, 0, 0).scale.z = 0.3;
  shelf(all, M, 0.16, 1.6, Z, 1.5);
  brassPot(all, M, -0.4, 1.6, Z + 0.13, 0.75); brassPot(all, M, -0.1, 1.6, Z + 0.13, 0.55);
  for (const x of [0.12, 0.24]) { cyl(all, M.t("#e0a838"), 0.05, 0.035, 0.11, x, 1.66, Z + 0.14, 14); }
  folded(all, M, 0.62, 1.6, Z + 0.13, ["#c83c78", "#e89838", "#38889a"]);
  shelf(all, M, 0.16, 2.12, Z, 1.0);
  for (const [x, s] of [[-0.16, 0.5], [0.16, 0.65], [0.48, 0.45]] as const) waterPot(all, M, x, 2.12, Z + 0.13, s, "#c8643c");
  shelf(all, M, -2.15, 1.45, Z, 0.45); lamp(all, M, -2.15, 1.45, Z + 0.14);
  const st = group(all, -1.85, 0, -1.85);
  for (const x of [-0.27, 0.27]) for (const z of [-0.17, 0.17]) rb(st, M.t("#7a4232"), 0.06, 0.5, 0.06, x, 0.25, z, 0.015);
  for (const y of [0.22, 0.48]) rb(st, M.t("#9a5840"), 0.66, 0.05, 0.44, 0, y, 0, 0.015);
  waterPot(st, M, 0, 0.5, 0, 1.45, "#c8643c"); cyl(st, M.t("#e0a838"), 0.09, 0.1, 0.04, 0, 1.04, 0, 16); cyl(st, M.t("#e0a838"), 0.05, 0.035, 0.09, 0.2, 0.55, 0.1, 12);
  waterPot(st, M, -0.1, 0.245, 0.02, 0.6, "#b85838"); waterPot(st, M, 0.17, 0.245, 0, 0.5, "#c8643c");
  const tr = group(all, 2.55, 0, -1.6, -0.3);
  rb(tr, M.t("#3a7a80"), 0.7, 0.36, 0.45, 0, 0.18, 0, 0.04); rb(tr, M.t("#48909a"), 0.72, 0.09, 0.47, 0, 0.39, 0, 0.03); for (const x of [-0.24, 0.24]) box(tr, M.t("#d8a848"), 0.05, 0.46, 0.475, x, 0.22, 0); box(tr, M.t("#d8a848"), 0.08, 0.1, 0.02, 0, 0.32, 0.235);
  folded(tr, M, 0, 0.435, 0, ["#e89838", "#f6dcae"], 0.4);
  cyl(all, M.t("#6a3830"), 0.022, 0.022, 0.62, 2.55, 1.95, Z + 0.1, 8).rotation.z = Math.PI / 2;
  for (const [x, c, h] of [[2.42, "#c83c78", 0.7], [2.68, "#e8a040", 0.55]] as const) { rb(all, M.t(c), 0.22, h, 0.05, x, 1.96 - h / 2, Z + 0.11, 0.02); box(all, M.t("#f6dcae"), 0.222, 0.05, 0.055, x, 1.96 - h + 0.1, Z + 0.11); }
  const bed = group(all, BED[0], 0, BED[2]);
  charpai(bed, M, 1.9, 0.85);
  rb(bed, M.t("#e8d8f0"), 1.66, 0.035, 0.7, 0, 0.468, 0, 0.015);
  for (let i = 0; i < 3; i++) rb(bed, M.t(["#d82c80", "#ec3c94", "#f656a8"][i]), 0.6 - i * 0.02, 0.055, 0.73 - i * 0.015, 0.47, 0.51 + i * 0.052, 0, 0.026);
  for (const x of [0.28, 0.66]) rb(bed, M.t("#ffc858"), 0.05, 0.17, 0.722, x, 0.563, 0, 0.012);
  rb(bed, M.t("#fff0dc"), 0.42, 0.12, 0.6, -0.57, 0.535, 0, 0.058); box(bed, M.t("#38889a"), 0.035, 0.124, 0.605, -0.42, 0.535, 0);
  bake(all);
  mesh(root, new THREE.PlaneGeometry(2.5, 1.2).rotateX(-Math.PI / 2), toon("#ffffff", matTex()), BED[0], 0.003, BED[2] - 0.05, false, true);
  contact(root, BED[0], 0.006, BED[2], 2.3, 1.1, 0.4); contact(root, -1.85, 0.006, -1.85, 1.0, 0.7, 0.45); contact(root, 2.55, 0.006, -1.6, 1.0, 0.8, 0.4);
  soft(root, [[win.x0, win.y1, Z + 0.04], [win.x1, win.y1, Z + 0.04], [-1.2, 0.02, -0.35], [-0.2, 0.02, -0.35]], "150,160,255", 0.26, 0.02);
  const pool = contact(root, -0.8, 0.012, -0.2, 1.5, 1.1, 0.22, "150,150,255"); (pool.material as THREE.MeshBasicMaterial).blending = THREE.AdditiveBlending; noink(pool);
  set.room = [-3, 3, 0.1, 4, -2, 8];
  set.apply = (_w: World, _T: number) => {};
  return set;
};
