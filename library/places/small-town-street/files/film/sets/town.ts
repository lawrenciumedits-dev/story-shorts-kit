import * as THREE from "three";
import { setRamp, HARD, sunRig, canvasTex, flat, mesh, box, cyl, ball, rng, softSprite, G } from "../../../../../toon/kit";
import { NIGHT, Look } from "../night";
import { Set3 } from "./common";
import { World } from "../../../../types";
import { mats, group, bake, noink } from "./camp-kit";
import { ROCK, stoneGeo } from "./rock-kit";
import { blocks } from "./gap-rock";
import { gapSky } from "./gap-sky";
import { Ctx, rb, win, tileRoof, pot, basket, bicycle, garland, shop, tree, palm, halo, leafCols } from "./town-parts";
const DAY: Look = {
  cInf: 6, fog: ["#bfe4ff", 36, 220], ink: { color: "#0b0712", widthNear: 3.8, widthFar: 2.0, depthLo: 0.006, depthHi: 0.012, distNear: 5, distFar: 40 }, bloom: [0.15, 0.98],
  grade: { contrast: 1.07, sat: 1.12, vig: 0.45, shadow: [-0.01, -0.005, 0.02], light: [0.01, 0.005, -0.01], vigTint: [0.75, 0.72, 0.86] },
};
const DUSK: Look = { ...NIGHT, fog: ["#3a2a94", 30, 200] };
const c01 = (v: number) => Math.max(0, Math.min(1, v));
const stethoscope = () => canvasTex(512, 512, (g: G) => {
  g.fillStyle = "#1ea6a0"; g.beginPath(); g.arc(256, 256, 256, 0, 7); g.fill(); g.fillStyle = "#fffdf4"; g.beginPath(); g.arc(256, 256, 222, 0, 7); g.fill();
  g.lineCap = "round"; g.lineJoin = "round"; g.strokeStyle = "#2a2458";
  g.lineWidth = 24; g.beginPath(); g.moveTo(150, 112); g.bezierCurveTo(92, 150, 108, 292, 200, 300); g.bezierCurveTo(292, 292, 308, 150, 250, 112); g.stroke();
  g.lineWidth = 30; g.beginPath(); g.moveTo(200, 300); g.bezierCurveTo(196, 420, 340, 432, 356, 312); g.stroke();
  g.fillStyle = "#2a2458"; for (const x of [156, 244]) { g.beginPath(); g.arc(x, 106, 24, 0, 7); g.fill(); }
  g.beginPath(); g.arc(358, 270, 56, 0, 7); g.fill(); g.fillStyle = "#b8c4e0"; g.beginPath(); g.arc(358, 270, 34, 0, 7); g.fill();
});
export const townSet = (mood: "day" | "night"): Set3 => {
  setRamp(HARD);
  const night = mood === "night", M = mats(), R = ROCK[mood];
  const scene = new THREE.Scene(); scene.background = new THREE.Color(night ? "#33249a" : "#2ea4f4");
  const root = new THREE.Group(); scene.add(root);
  const from: [number, number, number] = [-2.8, 4.6, 3.4];
  sunRig(root, night ? { from, color: "#a4b8ff", k: 0.5, sky: "#8c84f4", ground: "#44289a", amb: 0.6, at: [0, 1, -3], span: 14 } : { from, color: "#fff1d4", k: 0.72, sky: "#b4ccff", ground: "#d8a898", amb: 0.6, at: [0, 1, -3], span: 14 });
  const skies = gapSky(root, night, night
    ? [[-20, 40, 108, 24], [30, 30, 108, 26], [-48, 24, 110, 28], [55, 50, 100, 24], [-2, 75, 90, 20]]
    : [[-9, 30, 108, 20], [10, 45, 105, 22], [2, 68, 98, 22], [-30, 46, 105, 26], [30, 24, 110, 28], [-55, 22, 108, 28], [55, 38, 105, 26], [-4, 95, 80, 20], [20, 13, 125, 20]], [6, 44, 108, 10]);
  const still = group(root), glows = group(root), c: Ctx = { M, night, glows };
  const L = leafCols(night), trim = night ? "#3c8ab0" : "#14b4b0", white = night ? "#ccc4f0" : "#fff8ea", wallEm = night ? "#140c38" : undefined;
  mesh(still, new THREE.PlaneGeometry(90, 70).rotateX(-Math.PI / 2), M.t(night ? "#45987a" : "#7cc83a"), 0, -0.02, -6, false, true);
  const K = 70;
  const paving = canvasTex(34 * K, 24 * K, (g) => {
    const r = rng(8); g.setTransform(K, 0, 0, K, 17 * K, 3 * K);
    g.fillStyle = night ? "#8878b8" : "#d8a878"; g.fillRect(-17, -3, 34, 24);
    const cols = night ? ["#b4a4d4", "#a898cc", "#c0acd8"] : ["#ffe6bc", "#f9d9a8", "#ffedca", "#f6d2a4"];
    for (let z = -3; z < 21; z += 0.72) { let x = -17 - r(); while (x < 17) { const w = 0.7 + r() * 0.6; g.fillStyle = cols[Math.floor(r() * cols.length)]; g.beginPath(); g.roundRect(x + 0.016, z + 0.016, w - 0.032, 0.688, 0.09); g.fill(); x += w; } }
    for (let i = 0; i < 500; i++) { g.fillStyle = "rgba(150,90,60,0.18)"; g.beginPath(); g.ellipse(-17 + r() * 34, -3 + r() * 24, 0.02 + r() * 0.03, 0.015 + r() * 0.02, 0, 0, 7); g.fill(); }
    const gr = g.createLinearGradient(0, -1.6, 0, -0.7); gr.addColorStop(0, "rgba(70,30,100,0.35)"); gr.addColorStop(1, "rgba(70,30,100,0)"); g.fillStyle = gr; g.fillRect(-17, -1.6, 34, 0.9);
  });
  const pm = M.t("#ffffff").clone() as THREE.MeshToonMaterial; pm.map = paving;
  mesh(root, new THREE.PlaneGeometry(34, 24).rotateX(-Math.PI / 2), pm, 0, 0, 9, false, true);
  const wall = M.t(white, wallEm);
  for (const s of [-1, 1]) {
    box(still, wall, 1.725, 3.5, 0.2, s * 1.4375, 1.75, -1.7);
    box(still, wall, 0.2, 3.5, 2.6, s * 2.2, 1.75, -3.1);
    rb(still, M.t(trim), 0.17, 3.5, 0.1, s * 2.215, 1.75, -1.57);
    rb(still, M.t(trim), 1.62, 0.36, 0.06, s * 1.49, 0.18, -1.585);
    win(still, c, s * 1.66, 1.52, -1.6, 0.58, 0.82, trim, true, s + 5);
    win(still, c, s * 1.25, 2.93, -1.6, 0.5, 0.42, trim);
  }
  box(still, wall, 1.15, 1.23, 0.2, 0, 2.885, -1.7);
  box(still, wall, 4.6, 3.5, 0.2, 0, 1.75, -4.3);
  rb(still, M.t(trim), 4.66, 0.13, 0.14, 0, 2.52 + 0.98, -1.56);
  for (let x = -2.0; x <= 2.0; x += 0.25) if (Math.abs(x) > 0.1) box(still, M.t(trim), 0.075, 0.075, 0.02, x, 3.34, -1.59).rotation.z = Math.PI / 4;
  tileRoof(still, c, 0, 4.9, 3.56, -1.32, 1.5, 0.95);
  for (const s of [-1, 1]) rb(still, M.t(trim), 0.11, 2.2, 0.09, s * 0.63, 1.21, -1.575);
  rb(still, M.t(trim), 1.37, 0.12, 0.11, 0, 2.33, -1.57);
  rb(still, M.t(night ? "#9a8cc8" : "#f0cc94"), 1.7, 0.12, 0.4, 0, 0.06, -1.4, 0.02);
  const warm = (col: string) => M.t(col, night ? "#5a3208" : "#3a2404");
  box(root, warm("#d8905c"), 4.2, 0.12, 2.6, 0, 0.06, -2.9);
  box(root, warm("#ffd052"), 4.2, 2.8, 0.06, 0, 1.52, -3.62);
  for (const s of [-1, 1]) box(root, warm("#ffc444"), 0.06, 2.8, 1.82, s * 1.62, 1.52, -2.71);
  box(root, warm("#fff0cc"), 4.2, 0.08, 1.82, 0, 2.88, -2.71);
  box(still, warm("#e86a3c"), 3.2, 0.12, 0.03, 0, 0.95, -3.575);
  rb(still, warm("#8e5a2c"), 0.72, 1.05, 0.05, 0.36, 1.65, -3.57);
  const bottle = ["#e8412f", "#1565d8", "#2fae58", "#ff8ab0", "#8a4ad0", "#14b4b0"];
  [1.22, 1.6, 1.98].forEach((y, j) => { rb(still, warm("#c98a48"), 0.72, 0.045, 0.2, 0.36, y, -3.47, 0.01); for (let i = 0; i < 5; i++) { const x = 0.09 + i * 0.135, h = 0.16 + ((i + j) % 3) * 0.035, m = warm(bottle[(i + j * 2) % 6]); cyl(still, m, 0.048, 0.052, h, x, y + 0.022 + h / 2, -3.45, 12); cyl(still, warm("#fff8ea"), 0.022, 0.026, 0.055, x, y + 0.048 + h, -3.45, 10); } });
  const iron = warm("#fffdf6");
  for (const x of [-0.78, -0.12]) { cyl(still, iron, 0.028, 0.028, 0.92, x, 0.57, -3.05, 10); ball(still, iron, 0.045, x, 1.06, -3.05); }
  for (const y of [0.98, 0.62]) box(still, iron, 0.66, 0.04, 0.04, -0.45, y, -3.05);
  for (let x = -0.67; x < -0.2; x += 0.11) box(still, iron, 0.022, 0.36, 0.022, x, 0.8, -3.05);
  rb(still, warm("#fff8ee"), 0.66, 0.2, 0.52, -0.45, 0.52, -3.33, 0.07);
  rb(still, warm("#ff8a9a"), 0.68, 0.06, 0.3, -0.45, 0.63, -3.24, 0.025);
  rb(still, warm("#a86c38"), 0.42, 0.05, 0.32, 0.42, 0.62, -3.2); for (const x of [0.25, 0.59]) box(still, warm("#8e5a2c"), 0.04, 0.5, 0.04, x, 0.36, -3.2);
  pot(still, warm("#14b4b0"), 0.42, 0.645, -3.2, 0.09);
  cyl(still, M.f("#fff2b0"), 0.07, 0.16, 0.18, 0.42, 0.86, -3.2, 20);
  halo(glows, 0.42, 0.88, -3.05, 1.1, 1.1, "255,200,100", night ? 0.55 : 0.3);
  const door = group(root, -0.575, 0.12, -1.775);
  const red = M.t(night ? "#d83850" : "#e8301f", night ? "#2a0410" : "#300400"), red2 = M.t(night ? "#a82448" : "#b81c14"), brass = M.t("#ffc531", "#4a3000");
  rb(door, red, 1.14, 2.14, 0.06, 0.575, 1.075, 0, 0.012);
  for (const s of [-1, 1]) {
    for (const [y, h] of [[1.56, 0.82], [0.54, 0.74]]) for (const x of [0.32, 0.83]) { rb(door, red2, 0.38, h, 0.02, x, y, s * 0.032, 0.008); rb(door, red, 0.27, h - 0.12, 0.022, x, y, s * 0.042, 0.008); }
    ball(door, brass, 0.047, 1.02, 1.04, s * 0.075);
  }
  const iron2 = M.t("#3a3462");
  box(still, iron2, 0.05, 0.05, 0.26, 0, 2.86, -1.47);
  mesh(still, new THREE.ConeGeometry(0.17, 0.13, 20), iron2, 0, 2.8, -1.33);
  ball(still, night ? M.f("#fff0b0") : M.t("#fff4c8", "#5a4400"), 0.095, 0, 2.66, -1.33);
  cyl(still, iron2, 0.04, 0.025, 0.04, 0, 2.55, -1.33, 12);
  if (night) { halo(glows, 0, 2.66, -1.18, 1.0, 1.0, "255,220,140", 0.8); halo(glows, 0, 2.4, -1.15, 3.6, 3.2, "255,170,70", 0.4); }
  box(still, iron2, 0.04, 0.04, 0.2, 0.93, 2.34, -1.51); box(still, iron2, 0.04, 0.04, 0.05, 0.93, 2.34, -1.42);
  cyl(still, iron2, 0.012, 0.012, 0.1, 0.93, 2.29, -1.42, 8);
  cyl(still, M.t(trim), 0.26, 0.26, 0.04, 0.93, 1.99, -1.43, 40).rotation.x = Math.PI / 2;
  const signM = M.t("#ffffff").clone() as THREE.MeshToonMaterial; signM.map = stethoscope(); signM.emissive.set(night ? "#2a2440" : "#181818");
  mesh(root, new THREE.CircleGeometry(0.245, 40), signM, 0.93, 1.99, -1.407, false, false);
  garland(still, c, [-0.66, 2.43, -1.48], [0, 2.43, -1.48], 14, 0.13); garland(still, c, [0, 2.43, -1.48], [0.66, 2.43, -1.48], 14, 0.13);
  const wood = M.t("#c98a48"), wd = M.t("#8e5a2c");
  for (const x of [-2.08, -1.12]) { box(still, wd, 0.07, 0.42, 0.26, x, 0.21, -1.36); box(still, wd, 0.06, 0.4, 0.05, x, 0.64, -1.51); }
  for (const z of [-1.43, -1.29]) rb(still, wood, 1.12, 0.06, 0.13, -1.6, 0.45, z, 0.02);
  rb(still, wood, 1.12, 0.14, 0.045, -1.6, 0.76, -1.5, 0.02);
  const bush = (x: number, y: number, z: number, s: number, col: string, seed: number) => { const q = rng(seed); for (let i = 0; i < 9; i++) ball(still, M.t(L[i % 3]), s * (0.5 + q() * 0.4), x + (q() - 0.5) * s * 1.5, y + q() * s, z + (q() - 0.5) * s * 0.8); for (let i = 0; i < 6; i++) ball(still, M.t(col), s * 0.24, x + (q() - 0.5) * s * 2, y + s * (0.4 + q() * 0.8), z + s * 0.75); };
  [[1.02, 0.15, "#ff3f6e"], [1.45, 0.2, "#ffb020"], [1.98, 0.17, "#ff6ab0"]].forEach(([x, s, col], i) => { pot(still, M.t("#d4603a"), x as number, 0, -1.33, s as number); bush(x as number, (s as number) * 1.35, -1.33, (s as number) * 0.85, col as string, 30 + i); });
  const pink = night ? "#d880b0" : "#ff8fa8", yellow = night ? "#d0a878" : "#ffd04c", blue = night ? "#8a98e8" : "#6cc4f4", turq = night ? "#60a8b8" : "#4ed0bc", cream = night ? "#c8b8e8" : "#ffe6b4";
  const rows: [number, number, number, number, string, string, string, boolean][] = [
    [-3.66, 2.66, 3.2, -1.66, pink, "#14b4b0", white, false], [-6.42, 2.8, 3.9, -1.5, yellow, "#e8412f", white, true], [-9.36, 3.0, 3.3, -1.7, blue, "#ff8a22", white, false], [-12.5, 3.2, 4.1, -1.55, turq, "#e8412f", white, true], [-15.9, 3.5, 3.4, -1.7, cream, "#14b4b0", trim, false],
    [3.66, 2.66, 3.75, -1.66, blue, "#e8412f", white, false], [6.42, 2.8, 3.15, -1.5, pink, "#2f9a58", white, true], [9.36, 3.0, 4.0, -1.7, yellow, "#14b4b0", white, false], [12.5, 3.2, 3.4, -1.55, turq, "#ff8a22", white, true], [15.9, 3.5, 4.0, -1.7, cream, "#e8412f", trim, false],
  ];
  rows.forEach(([x, w, h, z, wc, awn, tr, roof], i) => shop(still, c, { x, w, h, z, wall: wc, awn, trim: tr, seed: 11 + i * 7, roof }));
  bicycle(still, c, -3.75, -0.85, night ? "#3858b0" : "#1565d8");
  basket(still, c, 3.25, 0, -0.95, "#ff8a22", 3); basket(still, c, 3.85, 0, -0.85, "#8cc830", 4); basket(still, c, 4.45, 0, -0.95, "#e8412f", 5);
  const bp = M.t("#f2b42c", "#4a3000"), clay = M.t("#d4703c");
  pot(still, bp, -2.62, 0, -1.2, 0.2); pot(still, bp, -2.62, 0.26, -1.2, 0.13); pot(still, clay, 2.62, 0, -1.22, 0.23); pot(still, clay, 5.4, 0, -1.0, 0.25); pot(still, bp, -5.5, 0, -0.9, 0.22); pot(still, clay, -6.0, 0, -0.95, 0.27);
  for (const s of [-1, 1]) { palm(still, c, s * 6.0, -0.55 + s * 0.05, 2.5, true); palm(still, c, s * 10.6, 0.2, 2.8, true); }
  const q = rng(41);
  for (let i = 0; i < 70; i++) { const s = i % 2 ? 1 : -1, x = s * (3.5 + q() * 12), z = -1.15 + q() * 0.15; ball(still, M.t(L[i % 3]), 0.04 + q() * 0.06, x, 0.02, z); }
  for (const s of [-1, 1]) for (let i = 0; i < 4; i++) { const g = group(still, s * (13.5 + i * 0.4), 0, 2.2 + i * 4.4, (-s * Math.PI) / 2); shop(g, { ...c, glows: group(g) }, { x: 0, w: 3.6, h: 3.2 + ((i + (s > 0 ? 1 : 0)) % 3) * 0.45, z: 0, wall: [pink, yellow, turq, blue][(i + (s > 0 ? 2 : 0)) % 4], awn: ["#e8412f", "#14b4b0"][i % 2], trim: white, seed: 60 + i, roof: i % 2 === 0 }); }
  const back: [number, number, number][] = [[-3.6, -7.5, 1.0], [2.9, -8, 1.1], [6.8, -7, 0.9], [11, -8.5, 1.15], [15.5, -7, 1.0], [-15, -7, 1.05], [0.6, -12, 1.2], [8.8, -13, 1.3], [-6, -10, 0.85], [20, -9, 1.3], [-20, -8, 1.2], [18, -3, 1.0], [-19, -2, 1.1], [18.5, 5, 1.2], [-18.5, 6, 1.0], [19, 12, 1.1], [-19, 13, 1.2]];
  back.forEach(([x, z, s], i) => tree(still, c, x, z, s, 70 + i));
  for (const [x, z, h] of [[-2.1, -6, 6.2], [4.6, -6.5, 6.8], [9.5, -5.5, 5.8], [-11.5, -6, 6.4], [13.8, -5, 6]]) palm(still, c, x, z, h);
  const dome = new THREE.SphereGeometry(1, 40, 14, 0, Math.PI * 2, 0, Math.PI / 2);
  const hc = night ? ["#2c5c86", "#356a8c", "#4a4c8c"] : ["#63b93c", "#8ccc44", "#4ba23a"];
  for (const [x, z, w, h, k] of [[6, -34, 13, 8, 0], [22, -30, 14, 11, 1], [-2, -48, 18, 12, 2], [36, -18, 14, 9, 2], [-36, -14, 14, 10, 0], [18, -55, 24, 17, 1], [-30, -46, 22, 14, 1], [40, -45, 24, 15, 0], [-42, 4, 14, 9, 2], [42, 6, 14, 9, 1]]) {
    const m = mesh(still, dome, M.t(hc[k]), x, -0.3, z, false, false); m.scale.set(w, h, w * 0.6);
  }
  const hill = group(still, -12, 0, -23, 0.22);
  const crest = (u: number) => 15.5 * Math.sqrt(Math.max(0, 1 - (u / 11.5) ** 2)) + 0.8 * Math.sin(u * 1.3) + 0.5 * Math.sin(u * 3.1);
  blocks(hill, { u0: -11.5, u1: 11.5, top: 17, size: 1.7, seed: 55, push: 0.55, depth: 2.4, crest, mat: (_u, v, k) => M.t((v < 2 ? R.inside : R.face)[Math.floor(k * (v < 2 ? 3 : 5))], night ? "#100830" : undefined) });
  for (let i = 0; i < 26; i++) { const u = -10 + q() * 20, v = crest(u) * (0.25 + q() * 0.7); ball(hill, M.t(L[i % 3]), 0.25 + q() * 0.4, u, v, 0.45).scale.y = 0.7; }
  for (let i = 0; i < 70; i++) { const u = -10.5 + q() * 21, top = i % 3 === 0, v = crest(u) * (top ? 0.96 : 0.12 + q() * 0.8), sz = 0.8 + q() * q() * 2.2, o = mesh(hill, stoneGeo(400 + i, 0.55, 0.3), M.t(R.face[i % 5], night ? "#100830" : undefined), u, v, top ? -0.7 : -0.15, false, true); o.scale.set(sz * (1 + q() * 0.6), sz * (0.6 + q() * 0.5), sz * 0.75); o.rotation.z = (q() - 0.5) * 0.7; }
  mesh(hill, stoneGeo(3, 0.5, 0.2), M.t(R.face[2]), 1.5, crest(1.5) - 0.2, -0.8).scale.set(2.6, 1.9, 2);
  bake(still);
  noink(glows);
  const spill = noink(mesh(root, new THREE.PlaneGeometry(2.2, 2.4).rotateX(-Math.PI / 2), flat("#ffffff", softSprite(night ? "255,180,80" : "255,214,130", 0.85), { transparent: true, depthWrite: false, blending: THREE.AdditiveBlending }), 0.15, 0.125, -1.0, false, false));
  spill.renderOrder = 0.8;
  const dir = new THREE.Vector3(...from).normalize();
  const set: Set3 = {
    scene, look: night ? DUSK : DAY, actors: new Map(),
    lit: night ? { from: -1, key: "#cfdcff", shade: "#6c5cd0", rim: "#8fd8ff" } : { from: -1, key: "#ffffff", shade: "#c9c3ea", rim: "rgba(255,190,92,0.95)" },
    shadow: { light: [dir.x * 60, dir.y * 60, dir.z * 60], planes: [{ axis: "y", at: 0.004, k: night ? 0.55 : 0.45, soft: 2, col: night ? "#12064a" : "#2e2070" }] },
    room: [-8, 8, 0.1, 9, -1.2, 16],
    apply: (w: World, T: number) => {
      const d = c01(w.smallTownStreet?.door ?? 0);
      skies(T);
      door.rotation.y = d * 1.45;
      (spill.material as THREE.MeshBasicMaterial).opacity = d * (night ? 0.75 : 0.3);
      spill.visible = d > 0.01;
    },
  };
  return set;
};
