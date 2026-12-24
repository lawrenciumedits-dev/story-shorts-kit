import * as THREE from "three";
import { canvasTex } from "./common";
import { Bag } from "./barn-kit";
import { BankMats, holed, archPath } from "./bank-kit";
import { rng } from "../../../../../engine/paint";
export const WINZ = [-1.7, 0.55, 2.8, 5.05], WIN = { w: 1.35, y0: 1.0, spring: 3.55 };
const street = () => canvasTex(512, 1024, (g) => {
  const sky = g.createLinearGradient(0, 0, 0, 560); sky.addColorStop(0, "#8fc4f4"); sky.addColorStop(1, "#ffe6d6"); g.fillStyle = sky; g.fillRect(0, 0, 512, 1024);
  const r = rng(12), cols = ["#e7a184", "#d8846c", "#f0c9b2", "#c99aa4"];
  for (let i = 0; i < 4; i++) {
    const x = i * 135 - 20, top = 230 + r() * 180; g.fillStyle = cols[i]; g.fillRect(x, top, 130, 800 - top);
    g.fillStyle = "#8a5348"; g.fillRect(x - 4, top - 14, 138, 18);
    for (let y = top + 30; y < 640; y += 90) for (const dx of [18, 76]) { g.fillStyle = "#fff3e8"; g.fillRect(x + dx - 4, y - 4, 44, 62); g.fillStyle = "#6f8fc0"; g.fillRect(x + dx, y, 36, 54); }
    g.fillStyle = i % 2 ? "#a8413a" : "#7a4a68"; g.fillRect(x + 8, 690, 114, 34);
  }
  g.fillStyle = "#d9bfae"; g.fillRect(0, 790, 512, 90); g.fillStyle = "#a9938e"; g.fillRect(0, 870, 512, 154);
  g.fillStyle = "#3c4a2c"; g.fillRect(392, 610, 12, 220); g.fillStyle = "#6f9a48"; for (let i = 0; i < 90; i++) { g.beginPath(); g.arc(398 + (r() - 0.5) * 120, 560 + (r() - 0.5) * 130, 16 + r() * 16, 0, 7); g.fill(); }
});
export const shell = (scene: THREE.Scene, M: BankMats) => {
  const bag = new Bag(), PI = Math.PI;
  const solid = (geo: THREE.BufferGeometry, m: THREE.Material, pos: [number, number, number], ry = 0, cast = false) => { const me = new THREE.Mesh(geo, m); me.position.set(...pos); me.rotation.y = ry; me.castShadow = cast; me.receiveShadow = true; scene.add(me); return me; };
  const tile = 0.62;
  for (let i = -8; i < 9; i++) for (let j = -6; j < 14; j++) {
    const g = new THREE.PlaneGeometry(tile - 0.008, tile - 0.008).rotateX(-PI / 2);
    const uv = g.attributes.uv as THREE.BufferAttribute, du = ((i * 37 + j * 11) % 10) / 10, dv = ((i * 13 + j * 29) % 10) / 10;
    for (let k = 0; k < uv.count; k++) uv.setXY(k, uv.getX(k) * 0.55 + du * 0.45, uv.getY(k) * 0.55 + dv * 0.45);
    bag.add((i + j) & 1 ? M.red : M.white, g, [i * tile + 0.1, 0, j * tile]);
  }
  bag.add(M.black, new THREE.PlaneGeometry(14, 14).rotateX(-PI / 2), [0, -0.004, 2]);
  solid(holed(-4.9, 5.1, 5.6, [archPath(-1.75, 1.3, -0.04, 2.55)]), M.wall, [0, 0, -3.4]);
  solid(holed(-3.6, 8, 5.6, WINZ.map((z) => archPath(z, WIN.w, WIN.y0, WIN.spring))), M.side, [-4.8, 0, 0], -PI / 2, true);
  solid(new THREE.BoxGeometry(0.1, 5.6, 11.6), M.side, [5.05, 2.8, 2.3]);
  solid(new THREE.BoxGeometry(10.2, 5.6, 0.1), M.side, [0.1, 2.8, 8]);
  for (const z of WINZ) {
    const x = -4.86, top = WIN.spring;
    for (const dz of [-WIN.w / 6, WIN.w / 6]) bag.box(M.iron, 0.04, top - WIN.y0 + 0.55, 0.035, [x, (WIN.y0 + top + 0.55) / 2, z + dz]);
    for (let y = WIN.y0 + 0.62; y <= top + 0.02; y += 0.63) bag.box(M.iron, 0.04, 0.035, WIN.w, [x, y, z]);
    bag.add(M.stone, new THREE.TorusGeometry(WIN.w / 2 + 0.07, 0.08, 8, 30, PI), [-4.79, top, z], [0, PI / 2, 0]);
    for (const s of [-1, 1]) bag.box(M.stone, 0.14, top - WIN.y0, 0.14, [-4.79, (top + WIN.y0) / 2, z + s * (WIN.w / 2 + 0.07)]);
    bag.box(M.stone, 0.34, 0.1, WIN.w + 0.36, [-4.72, WIN.y0 - 0.05, z]);
  }
  const bright = new THREE.MeshBasicMaterial({ color: new THREE.Color(1.5, 1.5, 1.75), toneMapped: false });
  solid(new THREE.PlaneGeometry(13, 6), bright, [-5.5, 2.8, 2], PI / 2);
  solid(new THREE.PlaneGeometry(2.1, 3.9), new THREE.MeshBasicMaterial({ map: street(), color: new THREE.Color(1.0, 0.97, 0.95), toneMapped: false }), [-1.75, 1.85, -3.82]);
  for (const x of [-2.37, -1.77, -1.73, -1.13]) bag.box(M.brass, 0.06, 2.55, 0.07, [x, 1.275, -3.45]);
  for (const y of [0.05, 0.3, 2.52]) bag.box(M.brass, 1.3, y === 2.52 ? 0.11 : 0.07, 0.08, [-1.75, y, -3.45]);
  for (const x of [-1.86, -1.64]) { bag.cyl(M.brass, 0.018, 0.018, 0.5, [x, 1.15, -3.36]); for (const y of [0.93, 1.37]) bag.box(M.brass, 0.03, 0.03, 0.1, [x, y, -3.4]); }
  for (let i = 1; i < 6; i++) { const a = (i / 6) * PI; bag.rod(M.brass, [-1.75, 2.55, -3.45], [-1.75 + Math.cos(a) * 0.65, 2.55 + Math.sin(a) * 0.65, -3.45], 0.016); }
  bag.add(M.brass, new THREE.TorusGeometry(0.28, 0.018, 8, 24, PI), [-1.75, 2.55, -3.45]);
  bag.add(M.stone, new THREE.TorusGeometry(0.75, 0.11, 10, 40, PI), [-1.75, 2.55, -3.37]);
  for (const s of [-1, 1]) { bag.box(M.stone, 0.2, 2.55, 0.14, [-1.75 + s * 0.75, 1.275, -3.37]); bag.box(M.stone, 0.27, 0.12, 0.18, [-1.75 + s * 0.75, 2.55, -3.36]); }
  for (const [x0, x1] of [[-4.8, -2.6], [-0.9, 5]]) {
    bag.box(M.walnut, x1 - x0, 1.15, 0.07, [(x0 + x1) / 2, 0.575, -3.37]);
    bag.box(M.oak, x1 - x0, 0.09, 0.11, [(x0 + x1) / 2, 1.19, -3.36]);
    bag.box(M.black, x1 - x0, 0.14, 0.1, [(x0 + x1) / 2, 0.07, -3.35]);
  }
  const frame = (x: number, y: number, w: number, h: number, z = -3.385) => {
    bag.box(M.inset, w, h, 0.02, [x, y, z]);
    for (const s of [-1, 1]) { bag.box(M.stone, w + 0.05, 0.04, 0.05, [x, y + (s * h) / 2, z + 0.02]); bag.box(M.stone, 0.04, h, 0.05, [x + (s * w) / 2, y, z + 0.02]); }
  };
  for (const x of [-3.7, -0.12, 0.75, 3.75]) frame(x, 1.95, x < -1 || x > 3 ? 1.1 : 0.66, 1.05);
  frame(1.75, 3.18, 1.5, 0.56); bag.add(M.brass, new THREE.TorusGeometry(0.14, 0.022, 8, 30), [1.75, 3.18, -3.35]); bag.box(M.brass, 0.11, 0.11, 0.04, [1.75, 3.18, -3.35], [0, 0, PI / 4]);
  for (const x of [1.2, 2.3]) bag.box(M.brass, 0.3, 0.025, 0.03, [x, 3.18, -3.35]);
  for (const [y, h, d] of [[3.72, 0.1, 0.16], [3.83, 0.13, 0.26], [3.95, 0.06, 0.32], [5.1, 0.2, 0.2]]) bag.box(M.stone, 10, h, d, [0.1, y, -3.4 + d / 2]);
  for (let x = -4.7; x < 5; x += 0.19) bag.box(M.stone, 0.09, 0.09, 0.08, [x, 3.63, -3.34]);
  for (let x = -4.2; x < 5; x += 1.18) { frame(x, 4.52, 0.84, 0.74); bag.box(M.stone, 0.13, 1.1, 0.1, [x + 0.59, 4.5, -3.36]); }
  for (let x = -4.7; x < 5; x += 0.13) bag.cyl(M.brass, 0.012, 0.012, 0.28, [x, 4.12, -3.12], [0, 0, 0], 8);
  bag.box(M.brass, 10, 0.035, 0.05, [0.1, 4.27, -3.12]);
  for (const [x, s] of [[-4.76, 1], [4.96, -1]]) {
    bag.box(M.walnut, 0.08, 0.9, 11.4, [x, 0.45, 2.3]); bag.box(M.oak, 0.12, 0.08, 11.4, [x, 0.93, 2.3]);
    bag.box(M.stone, 0.24, 0.26, 11.4, [x + s * 0.04, 4.62, 2.3]);
    for (const z of [-3.1, -0.57, 1.68, 3.93, 6.2]) { bag.box(M.stone, 0.18, 4.5, 0.34, [x + s * 0.03, 2.25, z]); bag.box(M.stone, 0.28, 0.2, 0.46, [x + s * 0.06, 4.42, z]); }
  }
  for (const z of [0.55, 2.8]) { bag.box(M.brass, 0.05, 1.25, 1.55, [4.96, 2.1, z]); bag.box(M.black, 0.06, 1.13, 1.43, [4.95, 2.1, z]); }
  solid(new THREE.PlaneGeometry(10.4, 11.8).rotateX(PI / 2), M.ceil, [0.1, 5.42, 2.3]);
  for (let z = -2.2; z < 8; z += 1.5) bag.box(M.walnut, 10.2, 0.2, 0.2, [0.1, 5.3, z]);
  for (let x = -3.6; x < 5; x += 1.5) bag.box(M.walnut, 0.16, 0.17, 11.6, [x, 5.34, 2.3]);
  bag.box(M.walnut, 10.1, 0.2, 0.16, [0.1, 3.12, -0.34]);
  for (let x = -4.4; x < 5; x += 1.1) bag.box(M.brass, 0.05, 0.23, 0.18, [x, 3.12, -0.34]);
  bag.flush(scene, false);
  const bars = new Bag();
  for (const z of WINZ) {
    for (const dz of [-WIN.w / 6, WIN.w / 6]) bars.box(M.iron, 0.04, WIN.spring - WIN.y0 + 0.55, 0.05, [-4.9, (WIN.y0 + WIN.spring + 0.55) / 2, z + dz]);
    for (let y = WIN.y0 + 0.62; y <= WIN.spring + 0.02; y += 0.63) bars.box(M.iron, 0.04, 0.05, WIN.w, [-4.9, y, z]);
  }
  bars.flush(scene, true);
};
