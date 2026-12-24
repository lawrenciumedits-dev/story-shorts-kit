import * as THREE from "three";
import { canvasTex, toon, mesh, cyl, ball } from "../../../../../toon/kit";
import { Mats } from "./camp-kit";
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
