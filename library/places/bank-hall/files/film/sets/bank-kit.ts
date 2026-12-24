import * as THREE from "three";
import { rng } from "../../../../../engine/paint";
import { woodMaps, stoneMaps } from "../../../../../real/textures";
import { canvasTex } from "./common";
import { std } from "./barn-kit";
export const marble = (seed: number, base: string, vein: string, size = 512) => canvasTex(size, size, (g) => {
  const r = rng(seed);
  g.fillStyle = base; g.fillRect(0, 0, size, size);
  for (let i = 0; i < 90; i++) {
    const x = r() * size, y = r() * size, rr = 20 + r() * 90, gr = g.createRadialGradient(x, y, 0, x, y, rr);
    gr.addColorStop(0, r() < 0.5 ? "rgba(255,240,230,0.14)" : "rgba(40,20,15,0.14)"); gr.addColorStop(1, "rgba(0,0,0,0)");
    g.fillStyle = gr; g.fillRect(x - rr, y - rr, 2 * rr, 2 * rr);
  }
  g.strokeStyle = vein;
  for (let i = 0; i < 16; i++) {
    let x = r() * size, y = r() * size, a = r() * 6.3;
    g.lineWidth = 0.6 + r() * r() * 3; g.globalAlpha = 0.18 + r() * 0.45; g.beginPath(); g.moveTo(x, y);
    for (let k = 0; k < 30; k++) { a += (r() - 0.5) * 0.9; x += Math.cos(a) * 11; y += Math.sin(a) * 11; g.lineTo(x, y); }
    g.stroke();
  }
});
const rep = (t: THREE.Texture, u: number, v = u) => { t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(u, v); return t; };
export const bankMats = () => {
  const wood = woodMaps(61, [92, 50, 32]), wood2 = woodMaps(67, [118, 66, 40]), plaster = stoneMaps(71);
  rep(plaster.map, 0.55); rep(plaster.normalMap, 0.55);
  const soft = new THREE.Vector2(0.25, 0.25);
  const wall = (c: string) => new THREE.MeshStandardMaterial({ color: c, map: plaster.map, normalMap: plaster.normalMap, normalScale: soft, roughness: 0.92 });
  const gloss = (map: THREE.Texture, c = "#ffffff") => std(c, map, { bumpScale: 0, roughness: 0.22 });
  return {
    wall: wall("#8a3c34"), inset: wall("#76302c"), side: wall("#8a3c34"),
    stone: std("#e0cdb4", rep(marble(3, "#d8c6ae", "#8d6f58"), 1), { bumpScale: 0, roughness: 0.4 }),
    walnut: std("#ffffff", wood.map, { roughness: 0.5 }),
    oak: std("#ffffff", wood2.map, { roughness: 0.42 }),
    red: gloss(marble(8, "#6c2a26", "#e8c8b8")),
    white: gloss(marble(9, "#d9cbbb", "#7a6458")),
    black: gloss(marble(10, "#2b2224", "#a89088")),
    brass: std("#d79a48", null, { metalness: 0.9, roughness: 0.26, emissive: "#2a1602" }),
    steel: std("#aeb4bd", null, { metalness: 0.85, roughness: 0.34 }),
    steelDark: std("#666c78", null, { metalness: 0.8, roughness: 0.42 }),
    iron: std("#1f1b1f", null, { metalness: 0.6, roughness: 0.45 }),
    ceil: std("#b79a84", plaster.map, { bumpScale: 0 }),
  };
};
export type BankMats = ReturnType<typeof bankMats>;
export const holed = (x0: number, x1: number, y1: number, holes: THREE.Path[]) => {
  const s = new THREE.Shape(); s.moveTo(x0, -0.05); s.lineTo(x1, -0.05); s.lineTo(x1, y1); s.lineTo(x0, y1); s.closePath();
  s.holes = holes;
  return new THREE.ShapeGeometry(s, 28);
};
export const archPath = (cx: number, w: number, y0: number, spring: number) => {
  const p = new THREE.Path(); p.moveTo(cx - w / 2, y0); p.lineTo(cx + w / 2, y0); p.lineTo(cx + w / 2, spring);
  p.absarc(cx, spring, w / 2, 0, Math.PI, false); p.closePath(); return p;
};
