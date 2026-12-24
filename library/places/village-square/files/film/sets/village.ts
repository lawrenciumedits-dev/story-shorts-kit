import * as THREE from "three";
import { canvasTex, rng, toon, mesh, contact, G } from "../../../../../toon/kit";
import { Set3 } from "./common";
import { World } from "../../../../types";
import { mats, bake } from "./camp-kit";
import { rockWall, stoneGeo, ROCK } from "./rock-kit";
import { stage, sky, palm, banana, tree, waterPot, garland, tuft, pebble, group, rb } from "./land-kit";
import { hut, charpai, neem, well, cart, clothLine, HutO } from "./village-kit";
import { stall } from "./village-stall";
const groundTex = () => canvasTex(4096, 4096, (g: G) => {
  const k = 4096 / 36, r = rng(13);
  g.setTransform(k, 0, 0, k, 18 * k, 18 * k);
  g.fillStyle = "#eeae66"; g.fillRect(-18, -18, 36, 36);
  for (let i = 0; i < 230; i++) { g.fillStyle = i % 2 ? "rgba(255,214,150,0.4)" : "rgba(210,128,66,0.25)"; g.beginPath(); g.ellipse(-16 + r() * 32, -14 + r() * 30, 0.3 + r() * 1.3, 0.14 + r() * 0.5, 0, 0, 7); g.fill(); }
  for (let i = 0; i < 2600; i++) { const x = -12 + r() * 24, z = -9 + r() * 22, s = 0.012 + r() * 0.028; g.fillStyle = "rgba(130,66,40,0.3)"; g.beginPath(); g.ellipse(x + s * 0.3, z + s * 0.3, s, s * 0.7, 0, 0, 7); g.fill(); g.fillStyle = ["#ffe4b8", "#d89458", "#f8c88c"][i % 3]; g.beginPath(); g.ellipse(x, z, s, s * 0.7, 0, 0, 7); g.fill(); }
  g.save(); g.translate(0, 0.9); g.strokeStyle = g.fillStyle = "#fff8ea";
  const ring = (R: number, w: number) => { g.lineWidth = w; g.beginPath(); g.arc(0, 0, R, 0, 7); g.stroke(); };
  ring(1.45, 0.05); ring(1.34, 0.022); ring(0.62, 0.04); ring(0.2, 0.035);
  for (let i = 0; i < 16; i++) { const a = (i / 16) * 6.283; g.save(); g.rotate(a); g.lineWidth = 0.03; g.beginPath(); g.moveTo(0.66, 0); g.quadraticCurveTo(0.95, -0.2, 1.25, 0); g.quadraticCurveTo(0.95, 0.2, 0.66, 0); g.stroke(); g.beginPath(); g.arc(0.96, 0, 0.045, 0, 7); g.fill(); g.restore(); }
  for (let i = 0; i < 48; i++) { const a = (i / 48) * 6.283; g.beginPath(); g.arc(Math.cos(a) * 1.57, Math.sin(a) * 1.57, 0.038, 0, 7); g.fill(); }
  for (let i = 0; i < 8; i++) { g.save(); g.rotate((i / 8) * 6.283); g.beginPath(); g.moveTo(0.22, 0); g.quadraticCurveTo(0.38, -0.13, 0.56, 0); g.quadraticCurveTo(0.38, 0.13, 0.22, 0); g.fill(); g.restore(); }
  g.beginPath(); g.arc(0, 0, 0.09, 0, 7); g.fill(); g.restore();
  for (let i = 0; i < 120; i++) { const x = -10 + r() * 20, z = -8 + r() * 16; if (Math.abs(x) < 3 && z > -0.8 && z < 4.2) continue; g.fillStyle = "#8cb83c"; for (let j = 0; j < 9; j++) { g.beginPath(); g.ellipse(x + (r() - 0.5) * 0.24, z + (r() - 0.5) * 0.14, 0.018, 0.045, (r() - 0.5) * 2, 0, 7); g.fill(); } }
});
const skyline = (x: number) => 12.2 + 1.1 * Math.sin(x * 0.23 + 1.2) + 0.7 * Math.sin(x * 0.61) - (Math.abs(x) > 13 ? (Math.abs(x) - 13) * 0.12 : 0);
export const villageSet = (): Set3 => {
  const M = mats();
  const { set, root } = stage("#2ea4f4", { aim: [0, 2, -5], span: 18, dist: 45, from: [-2.8, 4.6, 3.8], ink: { distFar: 34 }, look: { fog: ["#cfe4ff", 40, 260] } });
  const drift = sky(root, [[-10, 68, 100, 17], [12, 54, 112, 14], [-30, 56, 108, 20]]);
  mesh(root, new THREE.PlaneGeometry(36, 36).rotateX(-Math.PI / 2), toon("#ffffff", groundTex()), 0, 0, 0, false, true);
  mesh(root, new THREE.PlaneGeometry(200, 200).rotateX(-Math.PI / 2), toon("#e4a862"), 0, -0.01, 0, false, true);
  const all = group(root), r = rng(31);
  const hillG = group(all);
  const wall = (x: number, z: number, w: number, h: (x: number) => number, size: number, seed: number, yaw = 0, cols?: string[]) => {
    const g = group(hillG, x, 0, z, yaw);
    rockWall(g, { w, h: 16, d: size * 1.7, size, seed, cols, skip: (u, y) => y > h(u + x) - size * 0.4, out: (u, y) => -y * 0.2 + 0.55 * Math.sin(u * 0.55 + seed) * Math.sin(y * 0.6 + 1) });
  };
  wall(0, -15, 48, skyline, 1.45, 4);
  wall(-3, -13.4, 14, (x) => 4.6 + 1.6 * Math.sin(x * 0.5), 1.15, 12);
  wall(10, -13.2, 12, (x) => 5.2 + 1.4 * Math.sin(x * 0.7 + 1), 1.15, 27);
  wall(-25, -8, 24, (x) => 8 + Math.sin(x * 0.4), 1.6, 33, 0.8);
  wall(25, -8, 24, (x) => 8 + Math.sin(x * 0.5), 1.6, 44, -0.8);
  for (let x = -20; x < 20; x += 1.1) { const u = x + r() * 0.7, h = skyline(u); if (r() < 0.65) for (let i = 0; i < 3; i++) mesh(hillG, new THREE.SphereGeometry(0.28 + r() * 0.3, 10, 8), M.t(["#5cac34", "#74bc3c", "#4c9830"][i]), u + (r() - 0.5), h - 0.7 + r() * 0.3, -14.6 - (h - 0.7) * 0.2); }
  for (let i = 0; i < 44; i++) { const x = -20 + r() * 40, y = 2 + r() * 8; const z = -14.3 - y * 0.2; tuft(hillG, M, x, z + 0.3, 3.5, i, y, i % 2 ? "#a8b840" : "#6cac34"); }
  for (let x = -19; x <= 19; x += 1.7) { tree(all, M, x + (r() - 0.5), -10.4 - r() * 1.6, 0.75 + r() * 0.45, Math.round(x * 3 + 200)); const s = 0.5 + r() * 0.8, o = mesh(all, stoneGeo(Math.floor(r() * 1e6), 0.4, 0.2), M.t(ROCK.day.face[Math.floor(r() * 5)]), x + 0.9, s * 0.3, -9.4); o.scale.set(s, s * 0.8, s); }
  const house = (x: number, z: number, yaw: number, o: HutO) => hut(group(all, x, 0, z, yaw), M, o);
  house(-3.9, -4.4, 0.16, { w: 2.3, h: 2.0, wall: "#fff2d8", band: "#d8583a", roof: "thatch", door: -0.3, windows: [0.66], seed: 3 });
  house(-0.95, -5.0, 0.02, { w: 2.2, h: 2.15, wall: "#f8b83c", band: "#b83c54", roof: "tile", door: 0.35, windows: [-0.56], doorCol: "#1f8a6a", seed: 5 });
  house(1.7, -4.3, -0.05, { w: 2.1, h: 1.95, wall: "#3cc4bc", band: "#1f6a9a", roof: "thatch", door: -0.3, windows: [0.62], doorCol: "#d8502c", seed: 7 });
  house(4.5, -4.8, -0.2, { w: 2.4, h: 2.25, wall: "#ff94aa", band: "#9a3a78", roof: "tile", door: 0.2, windows: [-0.68, 0.84], seed: 9 });
  house(-7.0, -2.4, 0.75, { w: 2.6, h: 2.1, wall: "#ff94aa", band: "#9a3a78", roof: "tile", door: 0, windows: [-0.82, 0.82], seed: 11 });
  house(-7.6, 1.8, 1.3, { w: 2.5, h: 2.0, wall: "#3cc4bc", band: "#1f6a9a", roof: "thatch", door: 0.3, windows: [-0.7], seed: 13 });
  house(-8.0, 6.0, 1.6, { w: 2.6, h: 2.15, wall: "#f8b83c", band: "#b83c54", roof: "tile", door: -0.2, windows: [0.8], seed: 14 });
  house(7.2, -2.4, -0.75, { w: 2.6, h: 2.1, wall: "#fff2d8", band: "#1f8a8a", roof: "thatch", door: 0, windows: [-0.82, 0.82], seed: 15 });
  house(7.8, 2.0, -1.35, { w: 2.5, h: 2.0, wall: "#f8b83c", band: "#c8502c", roof: "tile", door: -0.3, windows: [0.7], seed: 17 });
  house(8.2, 6.4, -1.6, { w: 2.5, h: 2.1, wall: "#3cc4bc", band: "#1f6a9a", roof: "thatch", door: 0.3, windows: [-0.7], seed: 18 });
  house(-6.6, -7.2, 0.2, { w: 2.6, h: 2.5, wall: "#3cc4bc", band: "#1f6a9a", roof: "tile", windows: [-0.8, 0.8], seed: 19 });
  house(0.6, -7.8, 0, { w: 2.6, h: 2.5, wall: "#fff2d8", band: "#d8583a", roof: "thatch", windows: [-0.8, 0.8], seed: 21 });
  house(6.8, -7.4, -0.2, { w: 2.6, h: 2.6, wall: "#f8b83c", band: "#b83c54", roof: "tile", windows: [-0.8, 0.8], seed: 23 });
  garland(all, M, [-4.9, 1.93, -4.0], [-2.9, 1.93, -4.35], 0.24); garland(all, M, [-2.0, 2.1, -4.9], [0.1, 2.1, -4.93], 0.3); garland(all, M, [0.7, 1.9, -4.22], [2.7, 1.9, -4.28], 0.24);
  neem(all, M, -2.95, -2.3, 5);
  well(all, M, -1.15, -2.7);
  const bed = group(all, -3.55, 0, 0.0, 1.1); charpai(bed, M, 1.6, 0.8); rb(bed, M.t("#ff4a8a"), 0.42, 0.09, 0.66, 0.45, 0.5, 0, 0.04); rb(bed, M.t("#fff4de"), 0.3, 0.1, 0.55, -0.55, 0.5, 0, 0.05);
  for (const [x, z, s, c] of [[-2.55, -3.9, 1.3, "#d8673a"], [-2.2, -3.8, 0.9, "#c8582e"], [0.45, -4.55, 1.25, "#d8673a"], [2.75, -4.0, 1.1, "#c8582e"], [3.05, -4.1, 0.8, "#f0b830"], [-4.7, -1.4, 1.3, "#d8673a"], [-5.0, -1.0, 0.95, "#f0b830"], [4.9, 0.2, 1.3, "#c8582e"]] as const) waterPot(all, M, x, 0, z, s, c);
  waterPot(all, M, -1.55, 0, -1.95, 1.0); waterPot(all, M, -2.35, 0.43, -1.75, 0.8, "#f0b830", "#fff0a0");
  cart(all, M, 3.95, -2.35, -0.45);
  clothLine(all, M, [2.55, 1.85, -3.2], [5.3, 1.85, -2.4], 1);
  clothLine(all, M, [-6.0, 1.8, -0.2], [-4.9, 1.8, -2.6], 3);
  clothLine(all, M, [5.6, 1.85, 0.4], [5.9, 1.85, 3.4], 4);
  for (const [x, z, h, s] of [[-5.3, -6.0, 4.4, 2], [3.1, -6.8, 4.8, 3], [5.6, -3.4, 3.9, 5], [-9.6, -0.4, 4.2, 7], [9.8, -0.6, 4.6, 9], [-2.6, -8.6, 5.0, 11], [10.4, 4.6, 4.0, 4], [-10.2, 4.2, 4.3, 6]] as const) palm(all, M, x, z, h, s);
  for (const [x, z, s] of [[5.5, -1.3, 1.1], [-5.6, -3.3, 1.0], [3.0, -5.6, 1.2], [-9.4, 2.6, 1.1], [9.6, 2.8, 1.0]] as const) banana(all, M, x, z, s, Math.round(x * 3 + 70));
  for (let x = -14; x <= 14; x += 2.3) tree(all, M, x + r(), -9.0 - r() * 0.6, 0.7 + r() * 0.3, Math.round(x + 500));
  for (const s of [-1, 1]) for (let z = -6; z < 12; z += 2.2) { tree(all, M, s * (11.6 + r()), z, 1.0 + r() * 0.4, Math.round(z * 5 + s * 40 + 600)); }
  for (let i = 0; i < 46; i++) { const x = (i % 2 ? 1 : -1) * (3.1 + r() * 3), z = -0.8 + r() * 6; if (i % 3) pebble(all, M, x, z, 0.06 + r() * 0.12, i, "#dca070"); else tuft(all, M, x, z, 1.1, i); }
  for (let i = 0; i < 26; i++) pebble(all, M, -4 + r() * 8, -1.5 - r() * 2, 0.05 + r() * 0.08, i + 70, "#d89868");
  bake(all);
  stall(root, M);
  for (const [x, z, w] of [[-2.95, -2.3, 2.6], [-1.15, -2.7, 1.7], [-3.55, 0, 1.5], [3.95, -2.35, 2.6]] as const) contact(root, x, 0.007, z, w, w * 0.8, 0.35);
  set.room = [-6, 6, 0.1, 9, -1.4, 16];
  set.apply = (_w: World, T: number) => drift(T);
  return set;
};
