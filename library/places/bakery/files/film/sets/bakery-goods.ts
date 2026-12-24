import * as THREE from "three";
import { rng, toon, flat, mesh, box, cyl, ball, ext, glow } from "../../../../../toon/kit";
import { noink, group, mat4 } from "./set-kit";
export const RED = "#d8392f";
export const bread = (root: THREE.Object3D) => {
  const r = rng(61);
  const lists: Record<"round" | "long" | "roll" | "pretzel" | "score", THREE.Matrix4[]> = { round: [], long: [], roll: [], pretzel: [], score: [] };
  return {
    round(x: number, y: number, z: number, s = 1) {
      lists.round.push(mat4(x, y + 0.07 * s, z, 0.13 * s, 0.085 * s, 0.11 * s, 0, r() - 0.5));
      for (const k of [-1, 0, 1]) lists.score.push(mat4(x + k * 0.042 * s, y + (0.152 - Math.abs(k) * 0.01) * s, z + 0.012 * s, 0.01 * s, 0.008 * s, 0.055 * s, 0, 0.5));
    },
    long(x: number, y: number, z: number, s = 1, rz = 0) {
      const c = Math.cos(rz), n = Math.sin(rz), up = Math.abs(n) > 0.7, cy = y + 0.055 * s + Math.abs(n) * 0.17 * s;
      lists.long.push(mat4(x, cy, z, 0.2 * s, 0.065 * s, 0.07 * s, 0, 0, rz));
      for (const k of [-1, 0, 1]) {
        const a = k * 0.08 * s, b = up ? 0 : (0.063 - Math.abs(k) * 0.012) * s;
        lists.score.push(mat4(x + a * c - b * n, cy + a * n + b * c, z + (up ? 0.068 : 0.02) * s, 0.012 * s, 0.008 * s, (up ? 0.012 : 0.045) * s, 0, up ? 0 : 0.7, rz + (up ? 0.7 : 0)));
      }
    },
    roll(x: number, y: number, z: number, s = 1) { lists.roll.push(mat4(x, y + 0.042 * s, z, 0.065 * s, 0.05 * s, 0.06 * s, 0, r() * 3)); },
    pretzel(x: number, y: number, z: number, s = 1, rz = 0) { lists.pretzel.push(mat4(x, y, z, s, s, s, 0, 0, rz)); },
    build() {
      const ball1 = new THREE.SphereGeometry(1, 20, 14);
      const inner = new THREE.CatmullRomCurve3([[0.05, -0.062, 0], [0, 0.02, 0], [-0.03, 0.07, 0], [-0.075, 0.075, 0], [-0.105, 0.02, 0], [-0.07, -0.05, 0], [0, -0.078, 0], [0.07, -0.05, 0], [0.105, 0.02, 0], [0.075, 0.075, 0], [0.03, 0.07, 0], [0, 0.02, 0.012], [-0.05, -0.062, 0.012]].map((v) => new THREE.Vector3(...v)));
      const geos = {
        round: [ball1, "#c4813c"], long: [ball1, "#d29448"], roll: [ball1, "#dda452"], score: [ball1, "#f6d79a"],
        pretzel: [new THREE.TubeGeometry(inner, 60, 0.016, 8, false), "#a95f2c"],
      } as const;
      const put = (geo: THREE.BufferGeometry, col: string, ms: THREE.Matrix4[]) => {
        const im = new THREE.InstancedMesh(geo, toon(col), ms.length);
        ms.forEach((m, i) => im.setMatrixAt(i, m)); im.frustumCulled = false; im.receiveShadow = true; im.castShadow = true; root.add(im);
      };
      (Object.keys(lists) as (keyof typeof lists)[]).forEach((k) => put(geos[k][0], geos[k][1], lists[k]));
    },
  };
};
export const goods = (root: THREE.Object3D) => {
  const r = rng(9), B = bread(root);
  const wood = toon("#a2663a"), woodD = toon("#6a3c28"), woodL = toon("#c98e56"), cream = toon("#fff0d2"), brass = toon("#e9b14a"), ochre = toon("#d9a352");
  const plank = (x0: number, x1: number, y: number) => {
    box(root, wood, x1 - x0, 0.045, 0.24, (x0 + x1) / 2, y - 0.022, -2.17);
    for (const x of [x0 + 0.06, x1 - 0.06]) box(root, woodD, 0.04, 0.14, 0.16, x, y - 0.11, -2.22);
  };
  const basket = (x: number, y: number, z: number, w: number) => {
    box(root, ochre, w, 0.1, 0.2, x, y + 0.05, z); box(root, woodL, w + 0.03, 0.025, 0.22, x, y + 0.11, z);
    for (let i = 0; i < 3; i++) B.roll(x - w * 0.3 + i * w * 0.3, y + 0.09, z + 0.02, 1.1);
  };
  for (const y of [2.13, 2.6]) plank(-0.98, 2.36, y);
  for (let x = -0.78; x < 2.3; x += 0.3) { if (r() < 0.6) B.round(x, 2.13, -2.15, 1.05); else for (let i = 0; i < 3; i++) B.long(x, 2.13 + i * 0.085, -2.16, 0.7); }
  for (let x = -0.82; x < 2.3; x += 0.24) { B.long(x, 2.6, -2.17, 0.95, 1.35); }
  for (const [a, b] of [[0.62, 2.36], [-0.98, -0.62]] as const) for (const y of [1.3, 1.72]) plank(a, b, y);
  for (let x = 0.82; x < 2.3; x += 0.3) { B.round(x, 1.72, -2.15); }
  basket(0.95, 1.3, -2.16, 0.46); basket(1.5, 1.3, -2.16, 0.46); basket(2.05, 1.3, -2.16, 0.46);
  B.round(-0.8, 1.72, -2.15); B.long(-0.8, 1.3, -2.15, 0.75); B.long(-0.8, 1.4, -2.16, 0.7);
  box(root, brass, 1.6, 0.022, 0.022, 1.45, 2.02, -2.04);
  for (let x = 0.75; x < 2.2; x += 0.23) B.pretzel(x, 1.92, -2.03, 0.95);
  box(root, woodL, 3.4, 0.8, 0.26, 0.68, 0.4, -2.16); box(root, woodD, 3.46, 0.05, 0.3, 0.68, 0.825, -2.14);
  for (let i = 0; i < 6; i++) { const x = -0.75 + i * 0.57; box(root, cream, 0.46, 0.56, 0.02, x, 0.42, -2.02); ball(root, brass, 0.022, x, 0.5, -2.0); }
  for (const [x, s] of [[1.95, 1], [-1.85, 0.9]] as const) {
    ball(root, toon("#e8d2a6"), 0.2 * s, x, 0.2 * s, -1.78).scale.set(1, 1.25, 0.85); cyl(root, toon("#d9bd8c"), 0.06 * s, 0.1 * s, 0.1, x, 0.46 * s, -1.78, 12);
  }
  const OX = -1.66, OZ = -2.24, brick = [toon("#c4664a"), toon("#b25a44"), toon("#cf7652")];
  box(root, toon("#c9805c"), 1.3, 1.5, 0.08, OX, 0.75, OZ - 0.01);
  for (let i = 0; i <= 10; i++) { const a = (i / 10) * Math.PI, b = box(root, brick[i % 3], 0.14, 0.2, 0.1, OX + Math.cos(a) * 0.52, 1.18 + Math.sin(a) * 0.52, OZ + 0.05); b.rotation.z = a - Math.PI / 2; }
  for (const s of [-1, 1]) for (let j = 0; j < 3; j++) box(root, brick[(j + 1) % 3], 0.2, 0.13, 0.1, OX + s * 0.52, 0.8 + j * 0.14, OZ + 0.05);
  const arch = new THREE.Shape(); arch.moveTo(-0.42, 0); arch.lineTo(0.42, 0); arch.lineTo(0.42, 0.42); arch.absarc(0, 0.42, 0.42, 0, Math.PI, false); arch.lineTo(-0.42, 0);
  ext(root, toon("#4a2018"), arch, 0.04, OX, 0.76, OZ);
  const mouth = noink(ext(root, flat("#ff9a34"), arch, 0.01, OX, 0.8, OZ + 0.04)); mouth.scale.set(0.82, 0.78, 1);
  const flames = [-0.18, -0.06, 0.07, 0.19].map((x) => noink(mesh(root, new THREE.ConeGeometry(0.07, 0.28, 10), flat("#ffd860"), OX + x, 0.95, OZ + 0.07, false, false)));
  box(root, woodD, 1.3, 0.07, 0.3, OX, 0.73, -2.14);
  B.round(OX - 0.2, 0.765, -2.08, 1.1); B.round(OX + 0.22, 0.765, -2.08);
  const heat = noink(glow(root, OX, 1.1, -2.0, 1.5, 1.4, "255,150,60", 0.55));
  const jar = group(root, -1.25, 1.0, -0.88);
  for (let i = 0; i < 9; i++) B.roll(-1.25 + (r() - 0.5) * 0.13, 1.0 + (i % 3) * 0.06, -0.88 + (r() - 0.5) * 0.09, 0.8);
  noink(mesh(jar, new THREE.CylinderGeometry(0.13, 0.13, 0.28, 24, 1, true), flat("#dff2ee", null, { transparent: true, opacity: 0.28, depthWrite: false }), 0, 0.15, 0, false, false));
  noink(box(jar, flat("#ffffff", null, { transparent: true, opacity: 0.7 }), 0.018, 0.18, 0.004, -0.07, 0.16, 0.12));
  cyl(jar, brass, 0.14, 0.14, 0.035, 0, 0.3, 0, 24); ball(jar, brass, 0.032, 0, 0.34, 0);
  cyl(root, woodD, 0.11, 0.13, 0.03, -0.82, 1.015, -0.92, 20); cyl(root, woodL, 0.016, 0.016, 0.42, -0.82, 1.23, -0.92, 10); ball(root, woodL, 0.03, -0.82, 1.45, -0.92);
  for (const [y, w] of [[1.38, 0.1], [1.19, 0.14]] as const) { box(root, woodL, w * 2 + 0.04, 0.018, 0.018, -0.82, y + 0.075, -0.92); for (const s of [-1, 1]) B.pretzel(-0.82 + s * w, y, -0.9, 0.9, s * 0.1); }
  const sc = group(root, 1.14, 1.0, -0.9), enamel = toon("#f4e4c4");
  box(sc, enamel, 0.26, 0.09, 0.18, 0, 0.045, 0); cyl(sc, enamel, 0.03, 0.05, 0.14, 0, 0.15, 0, 12);
  cyl(sc, brass, 0.15, 0.1, 0.045, 0, 0.24, 0, 24); cyl(sc, enamel, 0.085, 0.085, 0.04, 0, 0.11, 0.095, 24).rotation.x = Math.PI / 2;
  box(sc, woodD, 0.008, 0.06, 0.005, 0.014, 0.13, 0.119).rotation.z = -0.5;
  B.round(1.14, 1.25, -0.9, 0.8);
  for (let i = 0; i < 3; i++) B.roll(0.74 + i * 0.09, 1.0, -0.86, 1);
  for (const y of [0.34, 0.66]) { box(root, woodL, 2.9, 0.035, 0.12, 0, y, -1.16); for (let x = -1.25; x < 1.3; x += 0.36) B.round(x, y + 0.015, -1.16, 0.8); }
  B.build();
  const crumbs = [ball(root, cream, 0.012, 0.66, 1.006, -0.74), ball(root, cream, 0.008, 0.71, 1.004, -0.8)];
  crumbs.forEach((c) => (c.castShadow = false));
  return (T: number) => {
    const f = 1 + 0.08 * Math.sin(T * 9) + 0.05 * Math.sin(T * 23);
    heat.material.opacity = 0.85 * f;
    flames.forEach((m, i) => { m.scale.set(1, 0.75 + 0.35 * Math.abs(Math.sin(T * 5 + i * 1.9)), 0.3); });
  };
};
