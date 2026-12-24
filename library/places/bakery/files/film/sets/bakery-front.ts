import * as THREE from "three";
import { G, canvasTex, rng, toon, flat, mesh, box, cyl, ball } from "../../../../../toon/kit";
import { noink, group, words, say } from "./set-kit";
const FZ = 3.0, CEIL = 3.3;
export const front = (root: THREE.Object3D, wall: THREE.Material) => {
  const wood = toon("#9a5a34"), woodD = toon("#6a3c28"), cream = toon("#fff0d2"), sage = toon("#8a9a6a"), brass = toon("#e9b14a");
  const solid = (m: THREE.Material, w: number, h: number, d: number, x: number, y: number, z: number) => { const o = box(root, m, w, h, d, x, y, z); o.castShadow = false; return o; };
  const piece = (x0: number, x1: number, y0: number, y1: number) => solid(wall, x1 - x0, y1 - y0, 0.12, (x0 + x1) / 2, (y0 + y1) / 2, FZ + 0.06);
  piece(-2.4, -1.4, 0, CEIL); piece(-1.4, -0.4, 2.3, CEIL); piece(-0.4, 0.05, 0, CEIL); piece(0.05, 2.1, 0, 0.75); piece(0.05, 2.1, 2.5, CEIL); piece(2.1, 2.4, 0, CEIL);
  for (const [a, b] of [[-2.4, -1.4], [-0.4, 2.4]]) solid(sage, b - a, 0.72, 0.03, (a + b) / 2, 0.36, FZ - 0.01);
  for (const s of [-1, 1]) { solid(woodD, 0.08, 2.34, 0.16, -0.9 + s * 0.54, 1.17, FZ + 0.02); solid(wood, 0.14, 2.28, 0.06, -0.9 + s * 0.43, 1.14, FZ + 0.04); }
  solid(woodD, 1.16, 0.09, 0.16, -0.9, 2.34, FZ + 0.02);
  solid(wood, 0.72, 0.95, 0.06, -0.9, 0.475, FZ + 0.04); solid(cream, 0.54, 0.62, 0.02, -0.9, 0.48, FZ + 0.002);
  solid(wood, 0.72, 0.16, 0.06, -0.9, 2.2, FZ + 0.04); solid(wood, 0.72, 0.045, 0.05, -0.9, 1.55, FZ + 0.04);
  ball(root, brass, 0.04, -0.57, 1.05, FZ - 0.03);
  for (const x of [0.05, 0.73, 1.42, 2.1]) solid(wood, 0.07, 1.76, 0.1, x, 1.625, FZ + 0.03);
  for (const y of [0.76, 2.06, 2.49]) solid(wood, 2.12, 0.065, 0.1, 1.075, y, FZ + 0.03);
  solid(woodD, 2.22, 0.06, 0.3, 1.075, 0.72, FZ - 0.08);
  for (const [x, c] of [[0.4, "#c4813c"], [0.75, "#d29448"], [1.55, "#c4813c"], [1.86, "#dda452"]] as const) { const l = ball(root, toon(c), 0.13, x, 0.83, FZ - 0.11); l.scale.set(1, 0.65, 0.8); l.castShadow = false; }
  const glass = flat("#fff6dc", null, { transparent: true, opacity: 0.14, depthWrite: false });
  noink(mesh(root, new THREE.PlaneGeometry(2.05, 1.72), glass, 1.075, 1.625, FZ + 0.05, false, false)).rotation.y = Math.PI;
  for (const [x, y] of [[0.3, 1.8], [1.0, 1.55], [1.75, 2.25]]) noink(mesh(root, new THREE.PlaneGeometry(0.035, 0.42), flat("#ffffff", null, { transparent: true, opacity: 0.45, depthWrite: false }), x, y, FZ + 0.02, false, false)).rotation.set(0, Math.PI, -0.6);
  const street = canvasTex(1440, 820, (g) => {
    const r = rng(77), sky = g.createLinearGradient(0, 0, 0, 400); sky.addColorStop(0, "#ffd9a0"); sky.addColorStop(1, "#fff0cc"); g.fillStyle = sky; g.fillRect(0, 0, 1440, 820);
    g.lineWidth = 6; g.strokeStyle = "#5a3020";
    const cols = ["#f2d5a4", "#e3a878", "#cdbb8a", "#f6e2bc", "#dc9668"];
    for (let i = 0, x = -30; i < 7; i++) {
      const w = 200 + r() * 50, top = 190 + r() * 90;
      g.fillStyle = cols[i % 5]; g.fillRect(x, top, w, 640 - top); g.strokeRect(x, top, w, 640 - top);
      g.fillStyle = i % 2 ? "#b9603c" : "#a4553a"; g.beginPath(); g.moveTo(x - 14, top); g.lineTo(x + w / 2, top - 140); g.lineTo(x + w + 14, top); g.closePath(); g.fill(); g.stroke();
      for (let row = 0; row < 2; row++) for (let k = 0; k < 2; k++) {
        const wx = x + 34 + k * (w - 120), wy = top + 40 + row * 120; if (wy > 500) continue;
        g.fillStyle = "#8a6a58"; g.fillRect(wx, wy, 52, 68); g.strokeRect(wx, wy, 52, 68); g.fillStyle = "#fff0cc"; g.fillRect(wx + 23, wy, 6, 68);
        g.fillStyle = "#7f9a58"; g.fillRect(wx - 6, wy + 72, 64, 14);
      }
      g.fillStyle = "#7a4a30"; g.fillRect(x + w / 2 - 35, 520, 70, 120); g.strokeRect(x + w / 2 - 35, 520, 70, 120);
      x += w;
    }
    g.fillStyle = "#d9a273"; g.fillRect(0, 640, 1440, 180);
    g.lineWidth = 4; for (let row = 0; row < 5; row++) for (let x = -40; x < 1440; x += 74) { g.fillStyle = ["#e9b888", "#dca678", "#f0c494"][Math.floor(r() * 3)]; g.beginPath(); g.roundRect(x + (row % 2) * 37, 650 + row * 34, 66, 28, 12); g.fill(); g.stroke(); }
  });
  noink(mesh(root, new THREE.PlaneGeometry(7.2, 4.1), flat("#ffffff", street), 0, 1.75, 3.9, false, false)).rotation.y = Math.PI;
  const list: (() => void)[] = [];
  const face = (word: string, col: string) => words(950, 420, (g: G) => {
    g.fillStyle = "#fff0d2"; g.fillRect(0, 0, 950, 420); g.strokeStyle = col; g.lineWidth = 26; g.strokeRect(34, 34, 882, 352);
    say(g, word, 475, 222, word.length > 4 ? 200 : 250, col, 820);
  }, list);
  const sign = group(root, 0.95, 2.2, -0.75);
  box(sign, wood, 0.95, 0.42, 0.04, 0, 0, 0).castShadow = false;
  const open = noink(mesh(sign, new THREE.PlaneGeometry(0.89, 0.37), flat("#ffffff", face("OPEN", "#4a6a3a")), 0, 0, 0.022, false, false));
  const shut = noink(mesh(sign, new THREE.PlaneGeometry(0.89, 0.37), flat("#ffffff", face("CLOSED", "#d8392f")), 0, 0, -0.022, false, false));
  shut.rotation.x = Math.PI;
  const iron = toon("#4a3a3a"), link = new THREE.TorusGeometry(0.022, 0.006, 6, 12);
  for (const s of [-1, 1]) {
    cyl(sign, brass, 0.014, 0.014, 0.05, s * 0.497, 0, 0, 10).rotation.z = Math.PI / 2;
    for (let i = 0; i * 0.035 < CEIL - 2.2; i++) { const l = mesh(root, link, iron, 0.95 + s * 0.515, 2.2 + i * 0.035, -0.75, false, false); l.rotation.y = i % 2 ? Math.PI / 2 : 0; l.scale.y = 1.25; }
  }
  return {
    list,
    turn: (k: number) => { sign.rotation.x = k * Math.PI; open.visible = k < 0.5; shut.visible = k >= 0.5; },
  };
};
