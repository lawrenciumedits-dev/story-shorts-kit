import * as THREE from "three";
import { rng } from "../../../../../engine/paint";
import { earthTex, nightTex } from "./barn-art";
import { Bag, Mats, P3, std, strands } from "./barn-kit";
export const WIN = { x0: -1.55, x1: -0.95, y0: 3.08, y1: 3.72 };
export const GAPS: { p: P3; w: number; k: number }[] = [];
const clump = (seed: number) => {
  const g = new THREE.IcosahedronGeometry(1, 3), p = g.attributes.position as THREE.BufferAttribute;
  for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), z = p.getZ(i), k = 1 + 0.22 * Math.sin(x * 5 + seed) * Math.sin(z * 7 - seed) + 0.14 * Math.sin(y * 11 + x * 9 + seed); p.setXYZ(i, x * k, y * k, z * k); }
  g.computeVertexNormals(); return g;
};
export const shell = (scene: THREE.Scene, M: Mats) => {
  GAPS.length = 0;
  const bag = new Bag(), r = rng(17);
  const earth = earthTex(); earth.repeat.set(12, 12);
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(40, 40).rotateX(-Math.PI / 2), std("#d8bfa4", earth, { bumpScale: 2, roughness: 1 }));
  floor.receiveShadow = true; scene.add(floor);
  strands(scene, M.strand, 6000, 23, (q, d) => {
    const x = -4.4 + q() * 9, z = -3.3 + q() * q() * 11, mid = x > -1.5 && x < 1.5 && z > -0.6 && z < 4.5;
    d.position.set(x, 0.004 + q() * (mid ? 0.008 : 0.035), z); d.rotation.set((q() - 0.5) * 0.12, q() * 6.3, (q() - 0.5) * (mid ? 0.08 : 0.3)); d.scale.x = 0.05 + q() * 0.16;
  });
  for (let i = 0; i < 26; i++) {
    const back = i < 12, x = back ? -2.5 + r() * 5.2 : (i % 2 ? -2.55 : 2.75) + (r() - 0.5) * 0.2, z = back ? -3.2 + r() * 0.2 : -3 + r() * 4;
    const dx = 0.2 + r() * 0.22, dy = 0.06 + r() * 0.08, dz = 0.15 + r() * 0.17;
    bag.add(M.straw, clump(i), [x, -0.02, z], [0, r() * 6, 0], [dx, dy, dz]);
    strands(scene, M.strand, 60, 500 + i, (q, d) => { const a = q() * 6.3, e = Math.sqrt(q()); d.position.set(x + Math.cos(a) * e * dx * 1.35, 0.008 + dy * Math.max(0, 1 - e * e) * q() * 1.3, z + Math.sin(a) * e * dz * 1.35); d.rotation.set((q() - 0.5) * 0.9, q() * 6.3, (q() - 0.5) * 0.9); d.scale.x = 0.07 + q() * 0.13; });
  }
  strands(scene, M.strand, 1400, 29, (q, d) => {
    const x = -2.7 + q() * 5.5, z = -3.3 + q() * q() * 0.9;
    d.position.set(x, q() * q() * 0.2, z); d.rotation.set((q() - 0.5), q() * 6.3, (q() - 0.5) * 1.4); d.scale.x = 0.08 + q() * 0.16;
  });
  let x = -3.0, n = 0;
  while (x < 3.2) {
    const w = 0.19 + r() * 0.13, wide = n % 4 === 2, gap = wide ? 0.03 + r() * 0.016 : 0.006 + r() * 0.01, cx = x + w / 2;
    const m = M.boards[Math.floor(r() * M.boards.length)], lean = (r() - 0.5) * 0.004;
    const part = (y0: number, y1: number) => bag.board(m, w, y1 - y0, 0.05, [cx, (y0 + y1) / 2, -3.388 + r() * 0.006], [0, 0, lean], n * 3 + y0 * 11);
    if (cx + w / 2 > WIN.x0 && cx - w / 2 < WIN.x1) {
      part(0, WIN.y0); part(WIN.y1, 6.2);
      if (cx - w / 2 < WIN.x0 - 0.04) bag.board(m, WIN.x0 - cx + w / 2, WIN.y1 - WIN.y0, 0.05, [(cx - w / 2 + WIN.x0) / 2, (WIN.y0 + WIN.y1) / 2, -3.388], [0, 0, 0], n);
      if (cx + w / 2 > WIN.x1 + 0.04) bag.board(m, cx + w / 2 - WIN.x1, WIN.y1 - WIN.y0, 0.05, [(cx + w / 2 + WIN.x1) / 2, (WIN.y0 + WIN.y1) / 2, -3.388], [0, 0, 0], n + 1);
    } else part(0, 6.2);
    for (const y of [0.35, 2.55, 4.3]) bag.cyl(M.iron, 0.009, 0.009, 0.012, [cx + (r() - 0.5) * 0.04, y, -3.355], [Math.PI / 2, 0, 0], 8);
    x += w + gap; n++;
    if (wide && Math.abs(x) < 2.6) GAPS.push({ p: [x - gap / 2, 2.6 + r() * 1.3, -3.38], w: gap, k: 0.5 + r() * 0.5 });
  }
  const wx = (WIN.x0 + WIN.x1) / 2, wy = (WIN.y0 + WIN.y1) / 2, ww = WIN.x1 - WIN.x0, wh = WIN.y1 - WIN.y0;
  for (const y of [WIN.y0, WIN.y1]) bag.box(M.timber, ww + 0.14, 0.07, 0.12, [wx, y, -3.35]);
  for (const xx of [WIN.x0, WIN.x1]) bag.box(M.timber, 0.07, wh, 0.12, [xx, wy, -3.35]);
  bag.box(M.timber, 0.03, wh, 0.04, [wx, wy, -3.37]); bag.box(M.timber, ww, 0.03, 0.04, [wx, wy, -3.37]);
  const side = (xx: number, z0: number, z1: number, seed: number) => {
    let z = z0, i = 0; const q = rng(seed);
    while (z < z1) {
      const w = Math.min(0.2 + q() * 0.13, z1 - z), gap = i % 4 === 1 ? 0.028 + q() * 0.015 : 0.006 + q() * 0.01;
      bag.board(M.boards[Math.floor(q() * M.boards.length)], 0.05, 5.0, w, [xx, 2.5, z + w / 2], [0, 0, 0], seed + i);
      z += w + gap; i++;
    }
  };
  side(-2.73, -3.4, 1.0, 201); side(2.93, -3.4, 1.0, 301); side(-4.63, 1.0, 11.5, 401); side(4.83, 1.0, 11.5, 501);
  for (const [a, b, seed] of [[-4.63, -2.73, 601], [2.93, 4.83, 701]]) { let xx = a, i = 0; const q = rng(seed); while (xx < b) { const w = Math.min(0.2 + q() * 0.12, b - xx); bag.board(M.boards[i % 5], w, 5.0, 0.05, [xx + w / 2, 2.5, 0.99], [0, 0, 0], seed + i); xx += w + 0.008; i++; } }
  for (const s of [[-2.66, 1.02], [2.86, 1.02], [-2.62, -3.28], [2.82, -3.28], [-4.55, 4.5], [4.75, 4.5], [-4.55, 8.5], [4.75, 8.5]]) bag.board(M.timber, 0.17, 4.6, 0.17, [s[0], 2.3, s[1]], [0, 0, 0], s[0] * 9);
  for (const xx of [-2.69, 2.89]) for (const y of [1.15, 3.1]) bag.board(M.timber, 0.06, 0.13, 4.4, [xx, y, -1.2], [0, 0, 0], y * 7);
  for (const z of [-3.22, -0.7, 2.0, 5.0, 8.0, 11.0]) {
    const half = z < 1 ? 2.8 : 4.7, c = z < 1 ? 0.1 : 0.1;
    bag.board(M.timber, half * 2 + 0.2, 0.18, 0.14, [c, 4.54, z], [0, 0, 0], z * 13);
    bag.board(M.timber, 0.13, 1.5, 0.11, [0.1, 5.3, z], [0, 0, 0], z * 5);
    for (const s of [-1, 1]) {
      bag.rod(M.timber, [0.1 + s * 4.8, 4.35, z], [0.1, 6.05, z], 0.07, 6);
      bag.rod(M.timber, [0.1 + s * (half - 0.05), 3.7, z], [0.1 + s * (half - 0.8), 4.5, z], 0.055, 6);
    }
  }
  const slope = Math.atan2(1.75, 4.9), len = Math.hypot(4.9, 1.75);
  for (const s of [-1, 1]) for (let i = 0; i < 20; i++) {
    const t = (i + 0.5) / 20;
    bag.board(M.boards[(i * 3 + 1) % 5], len / 20 - 0.016, 0.04, 15, [0.1 + s * (4.9 - t * 4.9), 4.42 + t * 1.75, 4.0], [0, 0, -s * slope], 800 + i + s);
  }
  for (let i = 0; i < 6; i++) bag.board(M.boards[i % 5], 0.245, 0.06, 0.92, [-2.58 + i * 0.255, 2.76, -2.94], [0, 0, 0], 900 + i);
  bag.board(M.timber, 1.64, 0.14, 0.1, [-1.9, 2.68, -2.5], [0, 0, 0], 911);
  bag.rod(M.timber, [-2.68, 2.05, -2.52], [-2.05, 2.66, -2.52], 0.05, 6);
  for (let i = 0; i < 13; i++) bag.add(M.straw, new THREE.IcosahedronGeometry(1, 2), [-2.55 + r() * 1.2, 2.84 + r() * 0.08, -2.62 - r() * 0.6], [r(), r() * 6, r()], [0.2 + r() * 0.18, 0.09 + r() * 0.13, 0.14 + r() * 0.14]);
  strands(scene, M.strand, 1100, 31, (q, d) => {
    const hang = q() < 0.6, xx = -2.65 + q() * 1.55, L = 0.07 + q() * q() * 0.3;
    d.scale.x = L;
    if (hang) { d.position.set(xx, 2.72 - L * 0.4, -2.45 + q() * 0.07); d.rotation.set(0, (q() - 0.5) * 1.5, Math.PI / 2 + (q() - 0.5) * 0.9); }
    else { d.position.set(xx, 2.85 + q() * 0.22, -2.6 - q() * 0.5); d.rotation.set(q() - 0.5, q() * 6, (q() - 0.5) * 1.6); }
  });
  bag.flush(scene);
  const out = new THREE.MeshBasicMaterial({ color: new THREE.Color(0.075, 0.16, 0.42), toneMapped: false, side: THREE.DoubleSide });
  const card = (w: number, h: number, pos: P3, ry: number, m: THREE.Material = out) => { const me = new THREE.Mesh(new THREE.PlaneGeometry(w, h), m); me.position.set(...pos); me.rotation.y = ry; scene.add(me); return me; };
  card(7, 6.6, [0.1, 3.3, -3.5], 0);
  card(4.4, 5, [-2.82, 2.5, -1.2], Math.PI / 2); card(4.4, 5, [3.02, 2.5, -1.2], Math.PI / 2);
  card(10.5, 5, [-4.72, 2.5, 6.25], Math.PI / 2); card(10.5, 5, [4.92, 2.5, 6.25], Math.PI / 2);
  for (const s of [-1, 1]) { const me = new THREE.Mesh(new THREE.PlaneGeometry(len + 0.3, 15.4).rotateX(-Math.PI / 2), out); me.position.set(0.1 + s * 2.47, 5.36, 4.0); me.rotation.z = -s * slope; scene.add(me); }
  card(ww + 0.04, wh + 0.04, [wx, wy, -3.42], 0, new THREE.MeshBasicMaterial({ map: nightTex(), color: new THREE.Color(1.5, 1.5, 1.6), toneMapped: false }));
};
