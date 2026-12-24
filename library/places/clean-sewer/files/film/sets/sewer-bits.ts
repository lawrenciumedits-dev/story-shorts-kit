import * as THREE from "three";
import { rng, canvasTex, cyl, ball, mesh } from "../../../../../toon/kit";
import { Mats, group } from "./camp-kit";
export const vaultTex = () => canvasTex(720, 2016, (g) => {
  g.fillStyle = "#ffd9a8"; g.fillRect(0, 0, 720, 2016); const r = rng(17);
  for (let j = 0; j < 36; j++) for (let i = -1; i < 7; i++) { g.fillStyle = ["#e8663a", "#d8522e", "#f07c44", "#e05c34"][Math.floor(r() * 4)]; g.beginPath(); g.roundRect(i * 120 + (j % 2) * 60 + 5, j * 56 + 5, 110, 46, 9); g.fill(); g.fillStyle = "rgba(255,230,190,0.28)"; g.fillRect(i * 120 + (j % 2) * 60 + 14, j * 56 + 10, 80, 7); }
  const band = (y: number) => { g.fillStyle = "#c89458"; g.fillRect(0, y - 6, 720, 124); for (let i = 0; i < 6; i++) { g.fillStyle = "#fff0c4"; g.beginPath(); g.roundRect(i * 120 + 4, y, 112, 112, 10); g.fill(); g.fillStyle = "#2fa8a0"; g.save(); g.translate(i * 120 + 60, y + 56); g.rotate(Math.PI / 4); g.fillRect(-22, -22, 44, 44); g.restore(); } };
  band(336); band(1568);
});
export const stoneTex = () => canvasTex(512, 2048, (g) => {
  g.fillStyle = "#a88a78"; g.fillRect(0, 0, 512, 2048); const r = rng(23);
  for (let y = 0; y < 2048; y += 128) { let x = -r() * 120; while (x < 512) { const w = 130 + r() * 120; g.fillStyle = ["#f4dcb0", "#e8c898", "#fce8c4", "#dcc0a0"][Math.floor(r() * 4)]; g.beginPath(); g.roundRect(x + 4, y + 4, w - 8, 120, 18); g.fill(); g.fillStyle = "rgba(255,255,255,0.3)"; g.fillRect(x + 22, y + 16, w * 0.5, 9); x += w; } }
});
export const lantern = (p: THREE.Object3D, M: Mats, x: number, y: number, z: number, wx: number, col: string, em: string) => {
  const iron = M.t("#3a3058");
  const arm = cyl(p, iron, 0.02, 0.02, Math.abs(wx - x), (x + wx) / 2, y + 0.3, z, 8); arm.rotation.z = Math.PI / 2; arm.castShadow = false;
  cyl(p, iron, 0.008, 0.008, 0.12, x, y + 0.24, z, 6).castShadow = false;
  const b = ball(p, M.t(col, em), 0.15, x, y, z); b.scale.y = 1.2; b.castShadow = false;
  for (const d of [-0.18, 0.18]) cyl(p, M.t("#ffc531", "#5a4000"), 0.075, 0.075, 0.045, x, y + d, z, 20).castShadow = false;
  for (const a of [0.55, 1.2, 1.94, 2.6]) { const t = mesh(p, new THREE.TorusGeometry(0.151, 0.006, 6, 30), M.t("#ffd860", "#6a4a00"), x, y, z, false, false); t.scale.y = 1.2; t.rotation.y = a; }
  cyl(p, M.t("#ffc531", "#5a4000"), 0.012, 0.03, 0.13, x, y - 0.26, z, 8).castShadow = false;
};
export const sack = (p: THREE.Object3D, M: Mats, x: number, y: number, z: number, s: number, turn: number, lean: number) => {
  const g = group(p, x, y, z, turn); g.rotation.z = lean; g.scale.setScalar(s);
  const cloth = M.t("#e0b468", "#2a1c08"), cloth2 = M.t("#c89850", "#201408"), rope = M.t("#8a4a28");
  const body = mesh(g, new THREE.LatheGeometry([[0.001, 0], [0.19, 0.01], [0.27, 0.08], [0.29, 0.19], [0.25, 0.31], [0.15, 0.41], [0.065, 0.47], [0.075, 0.5], [0.13, 0.57], [0.001, 0.54]].map(([a, b]) => new THREE.Vector2(a, b)), 28), cloth);
  body.scale.z = 0.86;
  mesh(g, new THREE.TorusGeometry(0.075, 0.022, 8, 24).rotateX(Math.PI / 2), rope, 0, 0.475, 0);
  for (const d of [-0.035, 0.04]) { const e = cyl(g, rope, 0.012, 0.012, 0.13, d * 1.4, 0.42, 0.11, 8); e.rotation.x = -0.85; e.rotation.z = d * 4; }
  const patch = mesh(g, new THREE.BoxGeometry(0.11, 0.11, 0.02), cloth2, 0.07, 0.18, 0.245); patch.rotation.set(0, 0.25, 0.3);
};
