import * as THREE from "three";
import { box, cyl, rod, pbr, put, softTex, chipped } from "../../../../../real/scene";
import { rng } from "../../../../../engine/paint";
import { stoneMaps, woodMaps } from "../../../../../real/textures";
import { basic, group } from "./common";
export const WALL = { far: [2.4, -2.0] as const, dir: [0.34, 0.94] as const, len: 2.9, eave: 3.25 };
export const stoneHouse = (root: THREE.Object3D) => {
  const [dx, dz] = WALL.dir, L = WALL.len, EAVE = WALL.eave;
  const w = group(root, WALL.far[0], 0, WALL.far[1], Math.atan2(-dz, dx));
  const r = rng(11);
  const stone = [stoneMaps(3), stoneMaps(8), stoneMaps(13)];
  const tints = ["#c9b79d", "#b9a58c", "#d3c2a6", "#a8957f", "#c2a98b"];
  const mats = tints.flatMap((c) => stone.map((s) => pbr(c, s, { normalScale: new THREE.Vector2(1.3, 1.3), roughness: 0.86 })));
  const du0 = 0.4, du1 = 1.36, DH = 2.16, dw = du1 - du0, cu = (du0 + du1) / 2;
  const mortar = pbr("#6e5f55", stoneMaps(21), { roughness: 1 });
  box(w, mortar, du0 - 0.12, EAVE, 0.3, [(du0 - 0.12) / 2, EAVE / 2, -0.22]);
  box(w, mortar, L - du1 - 0.12, EAVE, 0.3, [du1 + 0.12 + (L - du1 - 0.12) / 2, EAVE / 2, -0.22]);
  box(w, mortar, dw + 0.3, EAVE - DH, 0.3, [cu, DH + (EAVE - DH) / 2, -0.22]);
  let y = 0;
  for (let j = 0; y < EAVE - 0.05; j++) {
    const ch = Math.min(0.24 + r() * 0.08, EAVE - y);
    let u = 0, first = true;
    while (u < L - 0.02) {
      let len = first && j % 2 ? 0.22 : 0.34 + r() * 0.34;
      first = false; len = Math.min(len, L - u);
      const a = u, b = u + len; u = b;
      const parts: [number, number][] = [];
      const f0 = du0 - 0.16, f1 = du1 + 0.16;
      if (y < DH + 0.2 && a < f1 && b > f0) { if (f0 - a > 0.08) parts.push([a, f0]); if (b - f1 > 0.08) parts.push([f1, b]); }
      else parts.push([a, b]);
      for (const [p, q] of parts) {
        const depth = 0.16 + r() * 0.035;
        put(w, chipped(q - p - 0.022, ch - 0.022, depth, 0.028, 0.009, r() * 99, 4), mats[Math.floor(r() * mats.length)], [(p + q) / 2, y + ch / 2, -0.08 + (depth - 0.16) / 2]);
      }
    }
    y += ch;
  }
  const dressed = pbr("#dccbae", stoneMaps(31), { roughness: 0.78, normalScale: new THREE.Vector2(0.8, 0.8) });
  for (const u of [du0 - 0.085, du1 + 0.085]) for (let i = 0; i < 5; i++) put(w, chipped(0.17, DH / 5 - 0.012, 0.27, 0.02, 0.006, i + u * 7, 4), dressed, [u, (i + 0.5) * (DH / 5), -0.05]);
  put(w, chipped(dw + 0.5, 0.21, 0.3, 0.025, 0.007, 5), dressed, [cu, DH + 0.105, -0.035]);
  put(w, chipped(dw + 0.56, 0.11, 0.5, 0.035, 0.008, 9, 8), dressed, [cu, 0.05, 0.08]);
  const paint = woodMaps(41, [62, 122, 92]), deep = woodMaps(47, [42, 90, 68]);
  const leaf = pbr("#ffffff", paint, { roughness: 0.8, envMapIntensity: 0.35, normalScale: new THREE.Vector2(0.3, 0.3) });
  const sunk = pbr("#ffffff", deep, { roughness: 0.8 });
  const y0 = 0.1, dh = DH - y0;
  box(w, pbr("#0e1420", null), dw + 0.02, dh, 0.02, [cu, y0 + dh / 2, -0.2]);
  for (let i = 0; i < 5; i++) box(w, leaf, dw / 5 - 0.006, dh - 0.01, 0.05, [du0 + (i + 0.5) * (dw / 5), y0 + dh / 2, -0.165]);
  for (const i of [0, 1]) for (const [py, ph] of [[y0 + 0.41, 0.54], [y0 + 1.47, 0.98]] as const) {
    const px = cu + (i - 0.5) * (dw / 2 - 0.03), pw = dw / 2 - 0.14;
    box(w, sunk, pw, ph, 0.02, [px, py, -0.137]);
    for (const s of [-1, 1]) { box(w, leaf, pw + 0.07, 0.045, 0.05, [px, py + (s * ph) / 2, -0.12]); box(w, leaf, 0.045, ph + 0.02, 0.05, [px + (s * pw) / 2, py, -0.12]); }
  }
  const brass = new THREE.MeshStandardMaterial({ color: "#d9a441", metalness: 1, roughness: 0.25, envMapIntensity: 2.4, emissive: "#3a2204" });
  put(w, new THREE.SphereGeometry(0.043, 24, 16), brass, [du1 - 0.13, 1.0, -0.09]);
  const tile = [pbr("#a8503a", stoneMaps(51), { roughness: 0.62 }), pbr("#8f3f30", stoneMaps(52), { roughness: 0.7 }), pbr("#b96544", stoneMaps(53), { roughness: 0.6 })];
  const timber = pbr("#6b4a34", woodMaps(57, [150, 110, 80]));
  box(w, timber, L + 0.2, 0.09, 0.3, [L / 2, EAVE + 0.02, 0.02]);
  const tg = new THREE.CylinderGeometry(0.075, 0.085, 0.42, 14);
  for (let row = 0; row < 3; row++) for (let i = 0; i < L / 0.15 + 1; i++)
    put(w, tg, tile[(i * 2 + row) % 3], [i * 0.15, EAVE + 0.11 + row * 0.19, 0.17 - row * 0.3], { rx: 1.02 });
  const body = pbr("#b7a38b", stoneMaps(61), { roughness: 0.95, normalScale: new THREE.Vector2(0.8, 0.8) }), roof = pbr("#94452f", null, { roughness: 0.65 }), ridge = pbr("#a8553a", null, { roughness: 0.6 });
  box(w, body, L, 3.2, 1.9, [L / 2, 1.6, -1.32]);
  const slope = (v0: number, a0: number, v1: number, a1: number) => {
    const len = Math.hypot(v1 - v0, a1 - a0), a = Math.atan2(a1 - a0, v0 - v1);
    box(w, roof, L + 0.3, 0.09, len, [L / 2, (a0 + a1) / 2, (v0 + v1) / 2], { rx: a });
    for (let i = 0; i < L / 0.16; i++) box(w, ridge, 0.075, 0.05, len, [0.03 + i * 0.16, (a0 + a1) / 2 + 0.06, (v0 + v1) / 2], { rx: a });
  };
  slope(-0.42, 3.56, -1.35, 4.15); slope(-2.35, 3.25, -1.35, 4.15);
  box(w, ridge, L + 0.35, 0.12, 0.14, [L / 2, 4.2, -1.35]);
  box(w, pbr("#8a5a48", null), 0.34, 0.8, 0.34, [0.9, 4.2, -1.6]);
  const g = new THREE.Shape();
  [[0.08, 3.18], [0.08, 3.28], [-0.45, 3.6], [-1.35, 4.15], [-2.3, 3.27], [-2.3, 3.18]].forEach(([v, a], i) => g[i ? "lineTo" : "moveTo"](v, a));
  const gable = new THREE.ShapeGeometry(g); gable.rotateY(-Math.PI / 2);
  const both = body.clone(); both.side = THREE.DoubleSide;
  for (const u of [0.02, L]) put(w, gable, both, [u, 0, 0]);
  for (let j = 0; j < 11; j++) put(w, chipped(j % 2 ? 0.34 : 0.22, 0.27, 0.34, 0.035, 0.01, j, 4), mats[(j * 4) % mats.length], [L - (j % 2 ? 0.14 : 0.08), 0.15 + j * 0.29, -0.14]);
  const glass = pbr("#1a2438", null, { roughness: 0.08, metalness: 0.6, envMapIntensity: 1.6 }), shut = pbr("#ffffff", woodMaps(71, [176, 82, 58])), iron = pbr("#1c1a1c", null, { metalness: 0.8, roughness: 0.4 });
  const wu = 2.3;
  box(w, glass, 0.42, 0.6, 0.02, [wu, 1.48, 0.012]);
  for (const [bw, bh, x, yy] of [[0.52, 0.06, wu, 1.81], [0.56, 0.08, wu, 1.14], [0.05, 0.62, wu - 0.23, 1.48], [0.05, 0.62, wu + 0.23, 1.48], [0.025, 0.6, wu, 1.48], [0.42, 0.025, wu, 1.52]] as const) box(w, dressed, bw, bh, 0.07, [x, yy, 0.025]);
  for (const s of [-1, 1]) {
    const x = wu + s * 0.342;
    box(w, shut, 0.112, 0.62, 0.018, [x, 1.48, 0.036]);
    for (const e of [-1, 1]) { box(w, shut, 0.02, 0.62, 0.04, [x + e * 0.046, 1.48, 0.052]); box(w, shut, 0.112, 0.035, 0.04, [x, 1.48 + e * 0.292, 0.052]); }
    for (let i = 0; i < 9; i++) box(w, shut, 0.076, 0.034, 0.016, [x, 1.25 + i * 0.0575, 0.052], { rx: 0.6 });
  }
  box(w, timber, 0.56, 0.11, 0.13, [wu, 1.05, 0.08]);
  for (let i = 0; i < 70; i++) put(w, new THREE.IcosahedronGeometry(0.022 + r() * 0.02, 0), pbr(["#4e6b2c", "#6c8a36", "#c3402f", "#e0a03a"][i % 4], null), [wu - 0.26 + r() * 0.52, 1.12 + r() * 0.09, 0.09 + r() * 0.07]);
  for (const yy of [1.1, 2.45]) { box(w, dressed, 0.06, 0.62, 0.52, [L + 0.01, yy, -1.2]); box(w, glass, 0.07, 0.5, 0.4, [L + 0.015, yy, -1.2]); box(w, dressed, 0.09, 0.03, 0.42, [L + 0.015, yy, -1.2]); }
  const lu = 0.14, ly = 1.9;
  rod(w, iron, [lu, ly + 0.12, 0.02], [lu, ly + 0.2, 0.19], 0.012);
  cyl(w, iron, 0.02, 0.09, 0.07, [lu, ly + 0.14, 0.19]); cyl(w, iron, 0.055, 0.04, 0.03, [lu, ly - 0.09, 0.19]);
  cyl(w, basic("#ffc878", 1.1), 0.052, 0.04, 0.17, [lu, ly + 0.02, 0.19], { cast: false }, 6);
  const leafGeo = new THREE.IcosahedronGeometry(1, 0), leaves = ["#3f5a26", "#5a7a30", "#728c38"].map((c) => pbr(c, null, { roughness: 0.6 }));
  for (let i = 0; i < 260; i++) {
    const h = r() * 2.9, u = r() * r() * (0.1 + h * 0.06);
    const l = put(w, leafGeo, leaves[i % 3], [u - 0.02, h, 0.015 + r() * 0.06], { rx: r() * 3, ry: r() * 3, rz: r() * 3 });
    l.scale.set(0.028 + r() * 0.022, 0.008, 0.024 + r() * 0.02);
  }
};
const house = (root: THREE.Object3D, lit: THREE.Material, x: number, z: number, ry: number, w: number, h: number, i: number) => {
  const g = group(root, x, 0, z, ry), r = rng(300 + i);
  const rough = stoneMaps(101), depth = 1.9;
  const walls = ["#e3b88a", "#cf9170", "#e6cfa4", "#c3a9a4", "#d99a6c", "#ddc392"];
  const wall = pbr(walls[i % 6], rough, { normalScale: new THREE.Vector2(0.6, 0.6) });
  box(g, wall, w, h, depth, [0, h / 2, -depth / 2]);
  const rise = 0.75, half = depth / 2 + 0.18, len = Math.hypot(half, rise), a = Math.atan2(rise, half);
  const roof = pbr(["#a84e3a", "#6a5f68", "#b0603c"][i % 3], rough, { roughness: 0.6 });
  for (const s of [-1, 1]) {
    box(g, roof, w + 0.2, 0.09, len, [0, h + rise / 2, -depth / 2 + (s * half) / 2], { rx: s * a });
    for (let k = 0; k < 7; k++) { const t = (k + 0.5) / 7; box(g, roof, w + 0.22, 0.04, 0.06, [0, h + rise * (1 - t) + 0.055, -depth / 2 + s * half * t], { rx: s * a }); }
  }
  const gable = new THREE.Shape(); gable.moveTo(-depth / 2, 0); gable.lineTo(depth / 2, 0); gable.lineTo(0, rise * 0.94); gable.closePath();
  for (const s of [-1, 1]) put(g, new THREE.ShapeGeometry(gable), pbr(walls[i % 6], null, { side: THREE.DoubleSide }), [(s * w) / 2, h, -depth / 2], { ry: Math.PI / 2 });
  box(g, pbr("#8a5a48", rough), 0.3, 0.75, 0.3, [w * 0.27, h + rise * 0.8, -depth / 2 - 0.1]);
  cyl(g, pbr("#a85a40", null), 0.07, 0.08, 0.2, [w * 0.27, h + rise * 0.8 + 0.46, -depth / 2 - 0.1]);
  const cols = Math.max(2, Math.floor(w / 0.85)), shutter = pbr(["#3f6f62", "#8c4a3e", "#46668c"][i % 3], null), trim = pbr("#f0e4cc", null);
  const glass = pbr("#24304a", null, { roughness: 0.06, metalness: 0.7, envMapIntensity: 1.8 });
  for (let j = 0; 0.55 + j * 0.95 < h - 0.45; j++) for (let c = 0; c < cols; c++) {
    const wx = (c + 0.5) * (w / cols) - w / 2, wy = 0.75 + j * 0.95;
    if (j === 0 && c === i % cols) { box(g, trim, 0.56, 1.1, 0.05, [wx, 0.55, 0]); box(g, pbr("#6a4430", woodMaps(115, [180, 130, 90])), 0.46, 1.02, 0.06, [wx, 0.51, 0.012]); continue; }
    box(g, trim, 0.4, 0.52, 0.05, [wx, wy, 0.01]);
    box(g, r() < 0.12 ? lit : glass, 0.32, 0.44, 0.05, [wx, wy, 0.025]);
    box(g, trim, 0.02, 0.44, 0.02, [wx, wy, 0.06]); box(g, trim, 0.32, 0.02, 0.02, [wx, wy, 0.06]);
    box(g, trim, 0.46, 0.05, 0.11, [wx, wy - 0.29, 0.03]);
    for (const s of [-1, 1]) box(g, shutter, 0.15, 0.5, 0.035, [wx + s * 0.29, wy, 0.03]);
    if ((c + j + i) % 3 === 0) for (let k = 0; k < 24; k++) put(g, new THREE.IcosahedronGeometry(0.03, 0), pbr(["#4e6b2c", "#6c8a36", "#c3402f"][k % 3], null), [wx - 0.2 + r() * 0.4, wy - 0.24 + r() * 0.07, 0.08 + r() * 0.05]);
  }
};
const post = (root: THREE.Object3D, x: number, z: number) => {
  const iron = pbr("#1d2026", null, { metalness: 0.7, roughness: 0.32 });
  const gilt = new THREE.MeshStandardMaterial({ color: "#d9a441", metalness: 1, roughness: 0.25, envMapIntensity: 2.5, emissive: "#4a2a06" });
  cyl(root, iron, 0.075, 0.1, 0.14, [x, 0.07, z]); cyl(root, iron, 0.045, 0.06, 0.3, [x, 0.29, z]); cyl(root, iron, 0.027, 0.04, 1.6, [x, 1.2, z]);
  for (const y of [0.44, 0.9, 1.96]) put(root, new THREE.TorusGeometry(0.04, 0.012, 10, 24), gilt, [x, y, z], { rx: Math.PI / 2 });
  cyl(root, iron, 0.085, 0.035, 0.06, [x, 2.02, z]);
  cyl(root, pbr("#f2c67a", null, { roughness: 0.1, metalness: 0.2, emissive: "#8a4a10", envMapIntensity: 1.6 }), 0.12, 0.078, 0.22, [x, 2.16, z], {}, 6);
  cyl(root, iron, 0.02, 0.17, 0.12, [x, 2.33, z], {}, 6); put(root, new THREE.SphereGeometry(0.028, 16, 12), iron, [x, 2.42, z]);
};
const board = (root: THREE.Object3D) => {
  const wood = pbr("#ffffff", woodMaps(341, [168, 118, 72]), { roughness: 0.75 }), dark = pbr("#ffffff", woodMaps(343, [112, 76, 46]), { roughness: 0.75 });
  box(root, dark, 0.09, 1.74, 0.09, [2.1, 0.87, -0.34]);
  box(root, wood, 0.46, 0.5, 0.04, [2.08, 1.43, -0.27]);
  for (const y of [1.19, 1.68]) box(root, dark, 0.5, 0.035, 0.055, [2.08, y, -0.265]);
  box(root, dark, 0.58, 0.04, 0.14, [2.08, 1.73, -0.29]);
};
export const town = (scene: THREE.Scene) => {
  const lit = basic("#ffb050", 1.3);
  stoneHouse(scene); board(scene);
  house(scene, lit, -4.75, -6.2, 0.08, 3.1, 2.9, 0);
  house(scene, lit, 0.75, -6.5, 0, 2.7, 2.5, 1);
  house(scene, lit, 3.55, -6.1, -0.05, 2.8, 3.3, 2);
  house(scene, lit, 6.45, -5.6, -0.25, 2.9, 2.6, 3);
  house(scene, lit, -5.7, -3.4, Math.PI / 2, 2.7, 2.7, 4);
  house(scene, lit, -5.9, -0.6, Math.PI / 2, 2.8, 2.3, 5);
  house(scene, lit, -6.4, 2.3, Math.PI / 2 - 0.1, 2.8, 2.8, 6);
  house(scene, lit, 7.2, -2.4, -Math.PI / 2 + 0.3, 2.8, 2.9, 7);
  house(scene, lit, 8.2, 0.6, -Math.PI / 2, 2.8, 2.4, 8);
  house(scene, lit, -8.6, 5.4, Math.PI / 2, 3, 2.7, 9);
  house(scene, lit, 9.0, 4.0, -Math.PI / 2, 3, 3.0, 10);
  house(scene, lit, -4.3, -10.5, 0.9, 3.0, 3.1, 11);
  house(scene, lit, 0.4, -11.5, -0.9, 3.0, 2.7, 12);
  const r = rng(77), rough = stoneMaps(101), trim = pbr("#e8dcc4", null);
  const tower = group(scene, -2.6, 0, -19, 0.3);
  const ts = pbr("#d4b38c", rough, { normalScale: new THREE.Vector2(1.5, 1.5) });
  box(tower, ts, 2.0, 6.6, 2.0, [0, 3.3, 0]);
  for (const y of [2.6, 4.7, 6.6]) box(tower, trim, 2.2, 0.18, 2.2, [0, y, 0]);
  for (const x of [-0.4, 0.4]) { box(tower, pbr("#241c20", null), 0.36, 0.9, 0.1, [x, 5.55, 1.0]); cyl(tower, pbr("#241c20", null), 0.18, 0.18, 0.1, [x, 6.0, 1.0], { rx: Math.PI / 2 }); }
  cyl(tower, trim, 0.56, 0.56, 0.1, [0, 3.7, 1.02], { rx: Math.PI / 2 }); cyl(tower, pbr("#2a2024", null), 0.46, 0.46, 0.06, [0, 3.7, 1.07], { rx: Math.PI / 2 });
  put(tower, new THREE.ConeGeometry(1.48, 3.4, 4), pbr("#5a5562", rough, { roughness: 0.45 }), [0, 8.4, 0], { ry: Math.PI / 4 });
  rod(tower, pbr("#d9a441", null, { metalness: 1, roughness: 0.25 }), [0, 10.0, 0], [0, 10.8, 0], 0.04);
  const line = new THREE.QuadraticBezierCurve3(new THREE.Vector3(-3.3, 2.75, -6.2), new THREE.Vector3(-1.9, 2.15, -6.1), new THREE.Vector3(-0.6, 2.5, -6.3));
  put(scene, new THREE.TubeGeometry(line, 40, 0.01, 6), pbr("#4a3a30", null), [0, 0, 0]);
  const cloths: THREE.Mesh[] = [];
  ["#e8e2d6", "#b8463a", "#4a6c9c", "#e0b04a", "#e8e2d6"].forEach((c, i) => {
    const p = line.getPoint(0.12 + i * 0.19), w = 0.32 + r() * 0.14, h = 0.4 + r() * 0.3;
    const geo = new THREE.PlaneGeometry(w, h, 10, 6), pos = geo.attributes.position as THREE.BufferAttribute;
    for (let k = 0; k < pos.count; k++) { const v = 0.5 - pos.getY(k) / h; pos.setZ(k, Math.sin(pos.getX(k) * 22 + i) * 0.035 * v + v * 0.08); }
    geo.computeVertexNormals(); geo.translate(0, -h / 2, 0);
    cloths.push(put(scene, geo, pbr(c, null, { side: THREE.DoubleSide, roughness: 0.8 }), [p.x, p.y, p.z]));
  });
  const oak = pbr("#8a6040", woodMaps(111, [200, 160, 120])), hoop = pbr("#2a2426", null, { metalness: 0.7, roughness: 0.4 });
  for (const [x, z] of [[-3.45, -5.7], [-3.0, -5.95], [2.55, -3.3], [-4.6, 0.6]] as const) {
    cyl(scene, oak, 0.2, 0.2, 0.55, [x, 0.28, z]);
    for (const y of [0.1, 0.46]) cyl(scene, hoop, 0.208, 0.208, 0.04, [x, y, z]);
  }
  for (const [x, z] of [[-4.55, -0.2], [-4.5, -2.0], [4.0, 1.1], [1.9, -5.2], [-0.4, -5.3]] as const) {
    cyl(scene, pbr("#a85a40", null), 0.17, 0.12, 0.26, [x, 0.13, z]);
    for (let i = 0; i < 30; i++) put(scene, new THREE.IcosahedronGeometry(0.05, 0), pbr(["#4e6b2c", "#6c8a36", "#c3402f", "#4e6b2c"][i % 4], null), [x - 0.14 + r() * 0.28, 0.28 + r() * 0.2, z - 0.14 + r() * 0.28]);
  }
  post(scene, -2.75, -2.6);
  const leafy = new THREE.IcosahedronGeometry(1, 2);
  for (const [x, z, s] of [[-9, -13, 1.6], [-7.6, -20, 2.2], [3.8, -16, 1.8], [-5.6, -28, 2.4], [8.5, -11, 1.5], [-11, -6, 1.3], [12, -4, 1.4]] as const) {
    cyl(scene, oak, 0.1 * s, 0.16 * s, 1.9 * s, [x, 0.95 * s, z]);
    for (let i = 0; i < 26; i++) { const b = put(scene, leafy, pbr(["#66762e", "#8a8a34", "#4e622a"][i % 3], rough), [x + (r() - 0.5) * 1.5 * s, (1.7 + r() * 1.1) * s, z + (r() - 0.5) * s]); b.scale.setScalar((0.2 + r() * 0.24) * s); }
  }
  const hill = pbr("#5a6070", null, { roughness: 1 });
  for (const [x, s] of [[-26, 9], [-10, 7], [6, 8], [22, 10]] as const) { const m = put(scene, new THREE.SphereGeometry(1, 40, 20), hill, [x, -1.5, -53], { cast: false }); m.scale.set(s * 1.8, s * 0.55, 3); }
  const puff = softTex("rgba(190,170,180,0.8)", "rgba(190,170,180,0)");
  const smoke: THREE.Sprite[] = [];
  for (const [x, y, z] of [[1.48, 3.9, -7.55], [-3.9, 4.3, -7.3]] as const) for (let i = 0; i < 8; i++) {
    const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: puff, transparent: true, depthWrite: false }));
    s.userData = { x, y, z, i }; scene.add(s); smoke.push(s);
  }
  return {
    lit,
    sway: (t: number) => {
      cloths.forEach((o, i) => { o.rotation.x = 0.1 + 0.13 * Math.sin(t * 2.1 + i * 1.3); o.rotation.z = 0.02 * Math.sin(t * 1.6 + i); });
      for (const o of smoke) {
        const { x, y, z, i } = o.userData, u = (i + t * 0.55) % 8;
        o.position.set(x + u * u * 0.02 + u * 0.07 + 0.05 * Math.sin(t * 1.1 + i), y + u * 0.3, z); o.scale.setScalar(0.3 + u * 0.16);
        o.material.opacity = (0.8 - u * 0.09) * Math.min(1, u * 2);
      }
    },
  };
};
