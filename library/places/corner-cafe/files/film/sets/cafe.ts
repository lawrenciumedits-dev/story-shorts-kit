import * as THREE from "three";
import { setRamp, HARD, sunRig, canvasTex, toon, flat, mesh, box, cyl, ball, ext, tube, glow, softSprite, rng, U, G } from "../../../../../toon/kit";
import { bicycleSide, BIKE } from "../../cine/figures";
import { Look, NOINK } from "../night";
import { Set3 } from "./common";
import { V3, World } from "../../../../types";
import { makeTank } from "./tank";
import { cafeSquare } from "./cafe-square";
export const TABLE: V3 = [0, 0.75, 0.1];
export const balloonPoint = (b: number): V3 => { const d = Math.max(0, Math.min(1, b)) - 0.5; return [5.8 * d + 10.4 * d * d * d, 2.56, -2.1]; };
const DAY: Look = {
  cInf: 6, fog: ["#ffe2b8", 34, 120], ink: { color: "#0b0712", widthNear: 3.8, widthFar: 2.0, depthLo: 0.006, depthHi: 0.012, distNear: 5, distFar: 30 }, bloom: [0.15, 0.98],
  grade: { contrast: 1.07, sat: 1.12, vig: 0.5, shadow: [-0.005, -0.008, 0.015], light: [0.02, 0.008, -0.015], vigTint: [0.76, 0.68, 0.78] },
};
const WZ = -1.6;
const clamp = (v: number) => Math.max(0, Math.min(1, v));
export const cafeSet = (): Set3 => {
  setRamp(HARD);
  const scene = new THREE.Scene(); scene.background = new THREE.Color("#7cc8f4");
  const root = new THREE.Group(); scene.add(root);
  const from: V3 = [-2.6, 4.4, 3.2];
  sunRig(root, { from, color: "#ffe2ac", k: 0.74, sky: "#c4c8ff", ground: "#d09a80", amb: 0.6 });
  const cache = new Map<string, THREE.Material>();
  const M = (c: string) => { let m = cache.get(c); if (!m) cache.set(c, (m = toon(c))); return m; };
  const noink = <T extends THREE.Object3D>(o: T) => { o.traverse((x) => x.layers.set(NOINK)); return o; };
  const card = (w: number, h: number, tex: THREE.Texture, x: number, y: number, z: number, o: { ink?: boolean; cast?: boolean; op?: number } = {}) => {
    const m = mesh(root, new THREE.PlaneGeometry(w, h), flat("#ffffff", tex, { transparent: true, alphaTest: o.op === undefined ? 0.35 : 0.01, opacity: o.op ?? 1, depthWrite: o.op === undefined, side: THREE.DoubleSide, shadowSide: THREE.DoubleSide }), x, y, z, o.cast ?? false, false);
    if (!o.ink) m.layers.set(NOINK);
    return m;
  };
  const still = <T extends THREE.Mesh>(m: T) => { m.castShadow = false; return m; };
  cafeSquare(root, M);
  const floorTex = canvasTex(1024, 1024, (g) => {
    const r = rng(5), n = 8, s = 1024 / n;
    for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) {
      g.fillStyle = (i + j) % 2 ? "#c8503a" : "#ffe9c0"; g.fillRect(i * s, j * s, s, s);
      g.fillStyle = (i + j) % 2 ? "rgba(255,180,120,0.22)" : "rgba(255,255,255,0.45)"; g.beginPath(); g.ellipse(i * s + s * (0.3 + r() * 0.4), j * s + s * (0.3 + r() * 0.4), s * 0.3, s * 0.1, -0.7, 0, 7); g.fill();
    }
    g.strokeStyle = "rgba(90,40,40,0.55)"; g.lineWidth = 4; for (let i = 0; i <= n; i++) { g.beginPath(); g.moveTo(i * s, 0); g.lineTo(i * s, 1024); g.moveTo(0, i * s); g.lineTo(1024, i * s); g.stroke(); }
  });
  floorTex.wrapS = floorTex.wrapT = THREE.RepeatWrapping; floorTex.repeat.set(3.4, 4.2);
  still(mesh(root, new THREE.PlaneGeometry(10.2, 13.6).rotateX(-Math.PI / 2), toon("#ffffff", floorTex), 0, 0, WZ + 6.8));
  const plaster = M("#ffc25c"), panel = M("#2e7d62"), panel2 = M("#3f9a78"), wood = M("#8a4a2a"), wood2 = M("#b06a36"), cream = M("#fff0cc"), brass = M("#ffc83c");
  const wall = (x0: number, x1: number, y0: number, y1: number) => still(box(root, plaster, x1 - x0, y1 - y0, 0.2, (x0 + x1) / 2, (y0 + y1) / 2, WZ - 0.1));
  wall(-5.2, -1.68, 0, 6.4); wall(-1.68, 1.68, 0, 0.76); wall(-1.68, 1.68, 3.05, 6.4); wall(1.68, 2.06, 0, 6.4); wall(2.06, 3.04, 2.55, 6.4); wall(3.04, 5.2, 0, 6.4);
  for (const s of [-1, 1]) still(box(root, plaster, 0.2, 6.4, 6, s * 5.1, 3.2, WZ + 3));
  const wainscot = (x0: number, x1: number, h: number) => {
    const w = x1 - x0, n = Math.max(1, Math.round(w / 0.5));
    still(box(root, panel, w, h, 0.06, (x0 + x1) / 2, h / 2, WZ + 0.03));
    for (let i = 0; i < n; i++) still(box(root, panel2, w / n - 0.14, h - 0.3, 0.04, x0 + (w / n) * (i + 0.5), h / 2 - 0.02, WZ + 0.07));
    still(box(root, wood2, w, 0.09, 0.12, (x0 + x1) / 2, h + 0.03, WZ + 0.06));
  };
  wainscot(-5, -1.66, 1.05); wainscot(-1.66, 1.66, 0.72); wainscot(3.1, 5, 1.05);
  for (const s of [-1, 1]) { still(box(root, panel, 0.06, 1.05, 6, s * 4.97, 0.52, WZ + 3)); still(box(root, wood2, 0.12, 0.09, 6, s * 4.95, 1.08, WZ + 3)); }
  for (const s of [-1, 1]) still(box(root, wood, 0.14, 2.4, 0.26, s * 1.68, 1.95, WZ - 0.02));
  still(box(root, wood, 3.5, 0.14, 0.26, 0, 3.09, WZ - 0.02)); still(box(root, wood2, 3.6, 0.1, 0.36, 0, 0.78, WZ + 0.03));
  for (let i = 0; i < 12; i++) {
    const x = -1.65 + 0.3 * i, m = M(i % 2 ? "#fff4e0" : "#e8362c");
    still(box(root, m, 0.3, 0.3, 0.05, x, 3.16, WZ - 0.34));
    const sc = still(mesh(root, new THREE.CylinderGeometry(0.15, 0.15, 0.05, 24, 1, false, -Math.PI / 2, Math.PI).rotateX(Math.PI / 2), m, x, 3.01, WZ - 0.34)); sc.scale.y = 0.62;
  }
  const glass = canvasTex(512, 384, (g) => {
    g.fillStyle = "rgba(255,255,255,0.4)";
    for (const [x, w] of [[60, 46], [126, 16], [400, 30]] as const) { g.beginPath(); g.moveTo(x + 120, 0); g.lineTo(x + 120 + w, 0); g.lineTo(x + w - 40, 384); g.lineTo(x - 40, 384); g.closePath(); g.fill(); }
  });
  card(3.22, 2.22, glass, 0, 1.92, WZ - 0.04, { op: 0.3 }).renderOrder = 1;
  const lace = canvasTex(1024, 192, (g) => {
    const W = 1024, step = W / 16;
    g.fillStyle = "rgba(255,252,240,0.9)"; g.fillRect(0, 8, W, 140);
    for (let i = 0; i < 16; i++) { g.beginPath(); g.arc(step * (i + 0.5), 146, step / 2, 0, Math.PI); g.fill(); }
    g.fillStyle = "rgba(226,208,190,0.65)"; for (let i = 0; i < 32; i++) g.fillRect(i * 32, 8, 9, 140);
    g.globalCompositeOperation = "destination-out"; g.fillStyle = "#000";
    for (let i = 0; i < 16; i++) { const x = step * (i + 0.5); g.beginPath(); g.arc(x, 84, 7, 0, 7); g.fill(); for (let k = 0; k < 6; k++) { const a = k * Math.PI / 3; g.beginPath(); g.ellipse(x + Math.cos(a) * 20, 84 + Math.sin(a) * 20, 9, 5, a, 0, 7); g.fill(); } g.beginPath(); g.arc(x, 150, 9, 0, 7); g.fill(); }
    for (let i = 0; i < 48; i++) { g.beginPath(); g.arc(i * 21.4 + 10, 32, 5, 0, 7); g.arc(i * 21.4 + 10, 130, 5, 0, 7); g.fill(); }
  });
  card(3.24, 0.56, lace, 0, 1.08, WZ + 0.0);
  still(cyl(root, brass, 0.022, 0.022, 3.3, 0, 1.37, WZ + 0.03, 10)).rotation.z = Math.PI / 2;
  for (const x of [-1.42, 1.42]) {
    cyl(root, M("#d86a3c"), 0.11, 0.08, 0.17, x, 0.92, WZ + 0.08, 16);
    for (const [dx, dy] of [[-0.08, 0.14], [0.07, 0.17], [0, 0.24]] as const) { ball(root, M("#3fae3b"), 0.08, x + dx, 0.92 + dy, WZ + 0.08); ball(root, M("#f0342c"), 0.045, x + dx * 1.3, 0.97 + dy, WZ + 0.15); }
  }
  for (const x of [2.04, 3.06]) still(box(root, wood, 0.12, 2.6, 0.28, x, 1.3, WZ - 0.04));
  still(box(root, wood, 1.14, 0.12, 0.28, 2.55, 2.6, WZ - 0.04));
  const leaf = new THREE.Group(); leaf.position.set(3.0, 0, WZ); leaf.rotation.y = 0.28; root.add(leaf);
  box(leaf, M("#d8432f"), 0.09, 2.45, 0.92, 0.02, 1.25, 0.46); box(leaf, cream, 0.11, 0.98, 0.62, 0.02, 1.77, 0.46); box(leaf, M("#8fd0f0"), 0.13, 0.84, 0.48, 0.02, 1.77, 0.46);
  box(leaf, M("#b02c24"), 0.11, 0.8, 0.62, 0.02, 0.66, 0.46); ball(leaf, brass, 0.05, -0.08, 1.12, 0.8);
  box(root, wood, 2.3, 0.98, 0.5, -2.75, 0.49, -1.08);
  for (let i = 0; i < 4; i++) box(root, wood2, 0.42, 0.66, 0.04, -3.6 + i * 0.565, 0.5, -0.81);
  box(root, cream, 2.42, 0.08, 0.62, -2.75, 1.02, -1.06); box(root, brass, 2.3, 0.04, 0.04, -2.75, 0.16, -0.76);
  const mc = new THREE.Group(); mc.position.set(-2.02, 1.06, -1.08); root.add(mc);
  box(mc, M("#e23a30"), 0.5, 0.4, 0.34, 0, 0.24, 0); box(mc, M("#e8edf6"), 0.56, 0.08, 0.4, 0, 0.47, 0); box(mc, M("#e8edf6"), 0.56, 0.06, 0.4, 0, 0.03, 0);
  for (const x of [-0.12, 0.12]) { cyl(mc, M("#c8cedc"), 0.045, 0.045, 0.1, x, 0.22, 0.22, 12); cyl(mc, cream, 0.05, 0.035, 0.08, x, 0.1, 0.24, 14); }
  cyl(mc, cream, 0.06, 0.045, 0.09, -0.14, 0.56, 0, 14); cyl(mc, cream, 0.06, 0.045, 0.09, 0.08, 0.56, 0, 14); ball(mc, brass, 0.05, 0.22, 0.54, 0.02);
  const bottle = (x: number, y: number, z: number, c: string, h: number) => {
    cyl(root, M(c), 0.065, 0.065, h, x, y + h / 2, z, 14); cyl(root, M(c), 0.024, 0.06, 0.08, x, y + h + 0.04, z, 14); cyl(root, M(c), 0.024, 0.024, 0.09, x, y + h + 0.12, z, 10);
    cyl(root, cream, 0.068, 0.068, h * 0.36, x, y + h * 0.45, z, 14); cyl(root, brass, 0.028, 0.028, 0.03, x, y + h + 0.175, z, 10);
  };
  const COLS = ["#2f9a58", "#d8602a", "#3a6ad8", "#a83468", "#e0a024", "#2a8a8a"];
  for (let i = 0; i < 4; i++) bottle(-3.55 + i * 0.3, 1.06, -1.15, COLS[i], 0.24 + (i % 2) * 0.08);
  for (const [y, k] of [[1.72, 0], [2.3, 3]] as const) { box(root, wood2, 1.75, 0.07, 0.24, -2.78, y, WZ + 0.12); for (let i = 0; i < 7; i++) bottle(-3.5 + i * 0.24, y + 0.035, WZ + 0.13, COLS[(i + k) % 6], 0.2 + ((i * 7) % 3) * 0.04); }
  const pic = (x: number, y: number, w: number, col: "r" | "y" | "b", bg: string) => {
    const t = canvasTex(512, 384, (g: G) => {
      g.fillStyle = bg; g.fillRect(0, 0, 512, 384); g.fillStyle = "#8ccc44"; g.fillRect(0, 300, 512, 84);
      Object.assign(BIKE, col === "r" ? { c: "#e8322c", h: "#ff9a84" } : col === "y" ? { c: "#f0ac22", h: "#ffdc7a" } : { c: "#2f74e0", h: "#86bcff" });
      g.save(); g.translate(147, 342); g.scale(0.74, 0.74); bicycleSide(g, [170, -388]); g.restore();
    });
    const h = w * 0.75;
    still(box(root, wood, w + 0.1, h + 0.1, 0.05, x, y, WZ + 0.025)); still(box(root, cream, w + 0.03, h + 0.03, 0.06, x, y, WZ + 0.045));
    card(w - 0.02, h - 0.02, t, x, y, WZ + 0.1);
  };
  pic(-2.45, 3.05, 0.7, "r", "#bfe8ff"); still(box(root, panel, 10.2, 1.2, 0.04, 0, 4.02, WZ + 0.02));
  pic(2.55, 3.15, 0.62, "y", "#d8f0c0"); pic(3.75, 2.35, 0.74, "r", "#ffe6b0"); pic(-3.7, 3.55, 0.7, "b", "#ffd8c8");
  const clk = new THREE.Group(); clk.position.set(2.6, 3.98, WZ + 0.06); root.add(clk);
  still(mesh(clk, new THREE.CylinderGeometry(0.34, 0.34, 0.08, 36).rotateX(Math.PI / 2), wood, 0, 0, 0)); still(mesh(clk, new THREE.CylinderGeometry(0.27, 0.27, 0.14, 36).rotateX(Math.PI / 2), M("#fffaee"), 0, 0, 0));
  still(box(clk, M("#2a2038"), 0.035, 0.19, 0.02, 0, 0.08, 0.095)); still(box(clk, M("#2a2038"), 0.14, 0.035, 0.02, 0.06, 0, 0.095));
  for (const y of [3.42, 4.62]) still(box(root, wood, 10.2, 0.17, 0.22, 0, y, WZ + 0.11));
  for (const x of [-3.4, -1.7, 0, 1.7, 3.4]) still(box(root, wood, 0.14, 1.8, 0.14, x + 0.85, 5.55, WZ + 0.07));
  for (let i = -8; i <= 8; i++) {
    const x = i * 0.56, y = 4.9;
    still(mesh(root, new THREE.CylinderGeometry(0.21, 0.21, 0.04, 28).rotateX(Math.PI / 2), M(i % 2 ? "#fffaee" : "#3a7ad8"), x, y, WZ + 0.06));
    still(mesh(root, new THREE.CylinderGeometry(0.11, 0.11, 0.06, 24).rotateX(Math.PI / 2), M(i % 2 ? "#e8412f" : "#fffaee"), x, y, WZ + 0.06));
  }
  still(box(root, wood, 10.2, 0.22, 0.26, 0, 5.46, -0.9));
  const FLAGS = ["#e8362c", "#fff4e0", "#2f74e0", "#3fae3b"];
  for (let i = -12; i <= 12; i++) {
    const x = i * 0.4, y = 5.36 - 0.08 * Math.abs(Math.sin((i * Math.PI) / 4));
    const s = new THREE.Shape(); s.moveTo(-0.13, 0); s.lineTo(0.13, 0); s.lineTo(0, -0.2); s.lineTo(-0.13, 0);
    still(ext(root, M(FLAGS[(i + 12) % 4]), s, 0.02, x, y, WZ + 0.12));
  }
  still(box(root, wood2, 10.2, 0.1, 0.3, 0, 5.68, WZ + 0.15));
  for (let i = -8; i <= 8; i++) {
    const x = i * 0.6, h = 0.2 + ((i + 8) % 3) * 0.08, m = M(["#e0803c", "#2e7d62", "#fff0cc"][(i + 9) % 3]);
    still(cyl(root, m, 0.15, 0.12, h, x, 5.73 + h / 2, WZ + 0.17, 20)); still(cyl(root, brass, 0.17, 0.17, 0.03, x, 5.74 + h, WZ + 0.17, 20));
  }
  const lamps = [-1.25, 1.25, -3.2].map((x) => {
    const g = new THREE.Group(); g.position.set(x, 5.4, -0.9); root.add(g);
    still(cyl(g, M("#3a2a30"), 0.012, 0.012, 1.9, 0, -0.95, 0, 6));
    still(mesh(g, new THREE.SphereGeometry(0.27, 28, 14, 0, Math.PI * 2, 0, Math.PI / 2), M("#2e7d62"), 0, -2.05, 0));
    still(mesh(g, new THREE.TorusGeometry(0.265, 0.025, 8, 32).rotateX(Math.PI / 2), brass, 0, -2.05, 0));
    noink(mesh(g, new THREE.SphereGeometry(0.13, 18, 12), flat("#fff2b0"), 0, -2.08, 0, false, false));
    noink(glow(g, 0, -2.14, 0.05, 0.95, 0.85, "255,190,90", 0.5));
    return g;
  });
  const [tx, ty, tz] = TABLE, iron = M("#4a3a50");
  cyl(root, wood2, 0.45, 0.45, 0.05, tx, ty - 0.025, tz, 48); mesh(root, new THREE.TorusGeometry(0.45, 0.022, 10, 56).rotateX(Math.PI / 2), brass, tx, ty - 0.02, tz);
  cyl(root, iron, 0.035, 0.05, ty - 0.07, tx, ty / 2 - 0.02, tz, 12); cyl(root, iron, 0.22, 0.26, 0.05, tx, 0.025, tz, 32); ball(root, iron, 0.07, tx, 0.12, tz);
  const cups: V3[] = [[-0.23, ty, 0.24], [0.2, ty, 0.27]];
  for (const [x, y, z] of cups) {
    cyl(root, cream, 0.115, 0.09, 0.016, x, y + 0.008, z, 28); cyl(root, M("#e8412f"), 0.07, 0.05, 0.1, x, y + 0.066, z, 24);
    cyl(root, M("#5a2c18"), 0.056, 0.056, 0.008, x, y + 0.119, z, 24); mesh(root, new THREE.TorusGeometry(0.07, 0.008, 8, 32).rotateX(Math.PI / 2), cream, x, y + 0.116, z);
    mesh(root, new THREE.TorusGeometry(0.032, 0.011, 8, 20), M("#e8412f"), x + Math.sign(x) * 0.09, y + 0.07, z);
  }
  cyl(root, M("#e8ac50"), 0.19, 0.14, 0.11, 0.02, ty + 0.055, -0.1, 28); mesh(root, new THREE.TorusGeometry(0.19, 0.022, 8, 36).rotateX(Math.PI / 2), M("#c4802c"), 0.02, ty + 0.11, -0.1);
  const bread = new THREE.Group(); bread.position.set(0.05, ty + 0.19, -0.1); bread.rotation.set(0, -0.2, 0.42); root.add(bread);
  mesh(bread, new THREE.CapsuleGeometry(0.06, 0.5, 8, 18).rotateZ(Math.PI / 2), M("#eca23e"), 0, 0, 0);
  for (let i = -2; i <= 2; i++) box(bread, M("#ffd88a"), 0.035, 0.02, 0.085, i * 0.1, 0.053, 0.012).rotation.y = 0.6;
  const chair = (x: number, z: number, yaw: number) => {
    const g = new THREE.Group(); g.position.set(x, 0, z); g.rotation.y = yaw; root.add(g);
    const m = M("#7a3a22");
    cyl(g, m, 0.21, 0.21, 0.05, 0, 0.47, 0, 28); cyl(g, M("#e8ac50"), 0.17, 0.17, 0.02, 0, 0.502, 0, 28);
    for (const sx of [-1, 1]) for (const sz of [-1, 1]) tube(g, m, [[sx * 0.12, 0.46, sz * 0.12], [sx * 0.17, 0.2, sz * 0.17], [sx * 0.19, 0.01, sz * 0.19]], 0.022);
    tube(g, m, [[-0.17, 0.48, -0.15], [-0.19, 0.82, -0.2], [-0.1, 0.99, -0.22], [0.1, 0.99, -0.22], [0.19, 0.82, -0.2], [0.17, 0.48, -0.15]], 0.025);
    tube(g, m, [[-0.07, 0.48, -0.17], [-0.09, 0.75, -0.21], [0, 0.86, -0.215], [0.09, 0.75, -0.21], [0.07, 0.48, -0.17]], 0.018);
  };
  chair(-0.66, -0.45, 0.6); chair(0.86, -0.35, -0.7);
  const bike = (x: number, z: number, red: boolean, yaw: number) => {
    const t = canvasTex(1040, 920, (g: G) => {
      Object.assign(BIKE, red ? { c: "#e8322c", h: "#ff9a84" } : { c: "#f0ac22", h: "#ffdc7a" });
      g.scale(2, 2); g.translate(115, 450); bicycleSide(g, [170, -388]);
    });
    const m = card(520 * U, 460 * U, t, x, 230 * U - 0.012, z, { cast: true }); m.rotation.y = yaw; m.layers.set(NOINK);
  };
  bike(2.95, -2.05, true, 0.12); bike(2.25, -2.75, false, -0.08);
  Object.assign(BIKE, { c: "#f0ac22", h: "#ffdc7a" });
  cyl(root, M("#d86a3c"), 0.24, 0.18, 0.42, 4.55, 0.21, -1.15, 24);
  for (const [dx, y, r] of [[0, 0.72, 0.3], [-0.2, 0.98, 0.22], [0.18, 1.04, 0.24], [0, 1.34, 0.2]] as const) ball(root, M(y > 1 ? "#62c641" : "#3fae3b"), r, 4.55 + dx, y, -1.15);
  const puff = softSprite("255,250,240", 0.95);
  const steam = cups.flatMap(([x, y, z], c) => [0, 1, 2, 3].map((i) => {
    const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: puff, transparent: true, depthWrite: false, fog: false }));
    s.layers.set(NOINK); s.renderOrder = 4; root.add(s); return { s, x, y: y + 0.13, z, k: i / 4 + c * 0.13 };
  }));
  const float = new THREE.Group(); float.scale.setScalar(0.33); root.add(float);
  const toy = makeTank(float, { night: false });
  const string = noink(new THREE.Group()); root.add(string);
  const sm = flat("#4a3040");
  const segs = Array.from({ length: 16 }, () => { const m = mesh(string, new THREE.CylinderGeometry(0.008, 0.008, 1, 6), sm, 0, 0, 0, false, false); m.layers.set(NOINK); return m; });
  const up = new THREE.Vector3(0, 1, 0), a = new THREE.Vector3(), b = new THREE.Vector3();
  const set: Set3 = {
    scene, look: DAY, actors: new Map(),
    lit: { from: -1, key: "#fffaf0", shade: "#cdbde4", rim: "rgba(255,190,92,0.95)" },
    shadow: { light: [from[0] * 9.6, from[1] * 9.6, from[2] * 9.6], planes: [{ axis: "y", at: 0.004, k: 0.45, soft: 2, col: "#3a1660" }] },
    room: [-4.6, 4.6, 0.1, 5, -0.7, 9],
    apply: (w: World, T: number) => {
      lamps.forEach((l, i) => (l.rotation.z = 0.012 * Math.sin(T * 1.1 + i * 2)));
      const hot = clamp(w.cornerCafe?.steam ?? 1);
      steam.forEach((p, i) => {
        const k = (p.k + T * 0.45) % 1;
        p.s.position.set(p.x + 0.035 * Math.sin(k * 7 + i) * k, p.y + 0.36 * k, p.z);
        p.s.scale.set(0.07 + 0.11 * k, 0.1 + 0.13 * k, 1); p.s.material.opacity = hot * 0.75 * Math.min(1, k * 5) * (1 - k); p.s.visible = hot > 0.01;
      });
      const u = w.cornerCafe?.balloon, on = u !== undefined && u > 0;
      string.visible = on;
      if (!on) { toy.apply(null, T); return; }
      const [x, y0, z] = balloonPoint(u), y = y0 + 0.035 * Math.sin(T * 2.3);
      float.position.set(x, y - 0.28, z);
      toy.apply({ x: 0, z: 0, air: 1, wob: 0.3, roll: 3 * Math.sin(T * 1.7), pitch: 4 + 2 * Math.sin(T * 2.3 + 1) }, T);
      const at = (i: number, v: THREE.Vector3) => { const k = i / segs.length; return v.set(x - 0.34 * k * k + 0.07 * k * Math.sin(k * 9 - T * 3), y - 0.27 - 1.3 * k, z + 0.02); };
      segs.forEach((m, i) => { at(i, a); at(i + 1, b); m.position.copy(a).add(b).multiplyScalar(0.5); b.sub(a); m.scale.y = b.length() * 1.05; m.quaternion.setFromUnitVectors(up, b.normalize()); });
    },
  };
  set.apply({}, 0);
  return set;
};
