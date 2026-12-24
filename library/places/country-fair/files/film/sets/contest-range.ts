import * as THREE from "three";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
import { box, cyl, n2, pbr, put, rod } from "../../../../../real/scene";
import { rng } from "../../../../../engine/paint";
import { stoneMaps, woodMaps } from "../../../../../real/textures";
import { canvasTex } from "./common";
import { plank, timberMats } from "./contest-common";
export const TARGETS = [1.6, 2.48, 3.36, 4.24];
export const BANK_Z = -9.9;
export const crest = (x: number) => {
  const end = Math.min(1, Math.max(0, (x - 0.2) / 1.3)) * Math.min(1, Math.max(0, (8 - x) / 1.6));
  return end * (1.55 + (n2(x * 0.9, 3) - 0.5) * 0.6);
};
const rail = (root: THREE.Object3D) => {
  const { plank: wood, frame } = timberMats(), r = rng(52);
  const x0 = 0.75, x1 = 2.4, z = -0.75, cx = (x0 + x1) / 2;
  plank(root, wood[2], x1 - x0, 0.075, 0.16, cx, 0.85, z + 0.082);
  plank(root, wood[0], x1 - x0, 0.075, 0.16, cx, 0.848, z - 0.082);
  for (const x of [x0 + 0.07, cx, x1 - 0.07]) {
    for (const s of [-1, 1]) rod(root, frame, [x, 0.78, z + s * 0.1], [x, 0, z + s * 0.19], 0.037);
    rod(root, frame, [x, 0.34, z - 0.14], [x, 0.34, z + 0.14], 0.025);
  }
  plank(root, frame, x1 - x0 - 0.1, 0.06, 0.05, cx, 0.4, z + 0.14);
  plank(root, frame, x1 - x0 - 0.06, 0.09, 0.03, cx, 0.775, z + 0.15);
  const box_ = pbr("#ffffff", woodMaps(331, [86, 104, 66]), { roughness: 0.6 }), brass = new THREE.MeshStandardMaterial({ color: "#e2ae4c", metalness: 1, roughness: 0.28, envMapIntensity: 2.6, emissive: "#2c1a04" });
  const iron = pbr("#35302e", null, { metalness: 0.8, roughness: 0.4 });
  const bx = 1.14, bz = z + 0.02;
  box(root, box_, 0.3, 0.035, 0.19, [bx, 0.868, bz]);
  for (const s of [-1, 1]) { box(root, box_, 0.3, 0.1, 0.022, [bx, 0.915, bz + s * 0.085]); box(root, box_, 0.022, 0.1, 0.19, [bx + s * 0.14, 0.915, bz]); box(root, iron, 0.026, 0.02, 0.2, [bx + s * 0.14, 0.955, bz]); }
  box(root, box_, 0.3, 0.17, 0.02, [bx, 1.04, bz - 0.12], { rx: -0.3 });
  for (let i = 0; i < 6; i++) for (let j = 0; j < 3; j++) {
    cyl(root, brass, 0.014, 0.014, 0.1, [bx - 0.1 + i * 0.04, 0.93, bz - 0.045 + j * 0.045], {}, 10);
    cyl(root, iron, 0.004, 0.013, 0.025, [bx - 0.1 + i * 0.04, 0.992, bz - 0.045 + j * 0.045], {}, 10);
  }
  for (let i = 0; i < 7; i++) cyl(root, brass, 0.012, 0.012, 0.055, [1.36 + r() * 0.16, 0.862, z + 0.02 + r() * 0.1], { rz: Math.PI / 2, ry: r() * 3 }, 10);
  const linen = pbr("#d9cdb2", stoneMaps(333), { roughness: 1, normalScale: new THREE.Vector2(0.3, 0.3) }), band = pbr("#8e3a30", null, { roughness: 1 });
  for (let i = 0; i < 3; i++) put(root, new RoundedBoxGeometry(0.3 - i * 0.03, 0.028, 0.22 - i * 0.02, 3, 0.012), linen, [1.72 + i * 0.01, 0.865 + i * 0.026, z + 0.02], { ry: 0.12 - i * 0.07 });
  box(root, band, 0.035, 0.006, 0.19, [1.66, 0.932, z + 0.02], { ry: -0.02 });
  box(root, linen, 0.17, 0.22, 0.012, [1.76, 0.76, z + 0.175], { rz: 0.06 });
  box(root, pbr("#ffffff", woodMaps(335, [150, 100, 58])), 0.24, 0.13, 0.17, [2.18, 0.915, z]);
  for (const x of [2.1, 2.26]) box(root, iron, 0.02, 0.14, 0.18, [x, 0.916, z]);
};
const paper = () => canvasTex(512, 512, (g) => {
  g.fillStyle = "#f4e8c8"; g.fillRect(0, 0, 512, 512);
  g.strokeStyle = "#1a1416"; g.fillStyle = "#1a1416";
  for (const [rad, w] of [[236, 20], [180, 17], [126, 16]] as const) { g.lineWidth = w; g.beginPath(); g.arc(256, 256, rad, 0, 7); g.stroke(); }
  g.beginPath(); g.arc(256, 256, 70, 0, 7); g.fill();
  g.fillStyle = "#f4e8c8"; g.beginPath(); g.arc(256, 256, 16, 0, 7); g.fill();
});
const targets = (root: THREE.Object3D) => {
  const { frame } = timberMats(), tex = paper();
  const face = new THREE.MeshStandardMaterial({ map: tex, emissiveMap: tex, emissive: "#ffffff", emissiveIntensity: 0.42, roughness: 0.95 });
  const back = pbr("#8a6a44", null);
  TARGETS.forEach((x, i) => {
    const y = 1.32 + (i % 2) * 0.03, z = -8;
    for (const s of [-1, 1]) rod(root, frame, [x + s * 0.17, 0, z - 0.06], [x + s * 0.17, y + 0.1, z - 0.06], 0.035);
    box(root, frame, 0.5, 0.07, 0.05, [x, 0.72, z - 0.04]);
    cyl(root, back, 0.385, 0.385, 0.04, [x, y, z - 0.02], { rx: Math.PI / 2 }, 48);
    put(root, new THREE.CircleGeometry(0.375, 64), face, [x, y, z + 0.006]);
  });
  const rim = new THREE.MeshBasicMaterial({ color: new THREE.Color("#fff6d8").multiplyScalar(1.5), toneMapped: false });
  const dark = new THREE.MeshBasicMaterial({ color: "#0b0708" }), r = rng(71);
  const torn = (rad: number) => {
    const s = new THREE.Shape();
    for (let k = 0; k < 16; k++) { const a = (k / 16) * Math.PI * 2, q = rad * (k % 2 ? 0.86 : 1 + r() * 0.14); s[k ? "lineTo" : "moveTo"](Math.cos(a) * q, Math.sin(a) * q); }
    return new THREE.ShapeGeometry(s);
  };
  const holes = TARGETS.map((x, i) => [[-0.03, 0.078], [0.04, 0.002], [-0.025, -0.07]].map(([u, v]) => {
    const g = new THREE.Group(); g.position.set(x + u, 1.32 + (i % 2) * 0.03 + v, -8 + 0.009); g.visible = false; root.add(g);
    put(g, torn(0.058), rim, [0, 0, 0], { cast: false }); put(g, torn(0.042), dark, [0, 0, 0.002], { cast: false });
    return g;
  }));
  return (n?: number[]) => holes.forEach((list, i) => list.forEach((h, j) => (h.visible = j < (n?.[i] ?? 0))));
};
const bank = (root: THREE.Object3D) => {
  const r = rng(61), W = 8.4, D = 2.6;
  const geo = new THREE.PlaneGeometry(W, D, 140, 36).rotateX(-Math.PI / 2);
  const p = geo.attributes.position as THREE.BufferAttribute, col: number[] = [];
  const c1 = new THREE.Color("#66482f"), c2 = new THREE.Color("#66742c");
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i) + 4.2, z = p.getZ(i), u = z / D + 0.5;
    const h = crest(x) * Math.pow(Math.max(0, Math.sin(u * Math.PI)), 0.75) + (n2(x * 5, z * 5) - 0.5) * 0.13 * Math.sin(u * Math.PI);
    p.setXYZ(i, x, Math.max(-0.02, h), z + BANK_Z);
    const c = c1.clone().lerp(c2, Math.min(1, Math.max(0, (h / Math.max(0.1, crest(x)) - 0.55) * 3 + (n2(x * 3, z * 3) - 0.5) * 2))).multiplyScalar(0.8 + n2(x * 9, z * 9) * 0.45);
    col.push(c.r, c.g, c.b);
  }
  geo.setAttribute("color", new THREE.Float32BufferAttribute(col, 3)); geo.computeVertexNormals();
  put(root, geo, pbr("#ffffff", null, { vertexColors: true, roughness: 1 }), [0, 0, 0]);
  const blade = new THREE.ConeGeometry(0.012, 1, 3); blade.translate(0, 0.5, 0);
  const inst = new THREE.InstancedMesh(blade, pbr("#ffffff", null, { roughness: 0.8 }), 1100), d = new THREE.Object3D();
  for (let i = 0; i < 1100; i++) {
    const x = 0.5 + r() * 7.2, u = 0.38 + r() * 0.22;
    d.position.set(x, crest(x) * Math.pow(Math.sin(u * Math.PI), 0.75) - 0.04, BANK_Z + (u - 0.5) * D);
    d.rotation.set((r() - 0.5) * 1.1, 0, (r() - 0.5) * 1.1); d.scale.set(1, 0.08 + r() * 0.16, 1); d.updateMatrix();
    inst.setMatrixAt(i, d.matrix); inst.setColorAt(i, new THREE.Color(["#8a9436", "#a89a40", "#667a2c"][i % 3]));
  }
  root.add(inst);
  const sack = [pbr("#d8bc86", null, { roughness: 1 }), pbr("#c2a470", null, { roughness: 1 })];
  const bag = new THREE.SphereGeometry(1, 28, 18);
  { const q = bag.attributes.position as THREE.BufferAttribute;
    const sq = (v: number, k: number) => Math.sign(v) * Math.pow(Math.abs(v), k);
    for (let i = 0; i < q.count; i++) { const x = q.getX(i), y = q.getY(i), z = q.getZ(i); q.setXYZ(i, sq(x, 0.6) * 0.235, sq(y, 0.75) * 0.1 * (1 - 0.45 * x * x * x * x), sq(z, 0.75) * 0.145 * (1 - 0.3 * x * x * x * x)); }
    bag.computeVertexNormals(); }
  for (let row = 0; row < 3; row++) for (let i = 0; i < 12; i++) {
    const x = 0.85 + i * 0.44 + (row % 2) * 0.23;
    if (row === 2 && x > 1.4 && x < 4.6) continue;
    put(root, bag, sack[(i + row) % 2], [x, 0.085 + row * 0.165, BANK_Z + 1.33 - row * 0.06], { ry: (r() - 0.5) * 0.18, rz: (r() - 0.5) * 0.08 });
  }
};
const COLORS = ["#c4262c", "#f1ebdc", "#2e7a44"];
const bunting = (root: THREE.Object3D) => {
  const { frame } = timberMats(), rope = pbr("#5a4632", null);
  const mats = COLORS.map((c) => pbr(c, null, { side: THREE.DoubleSide, roughness: 0.85, emissive: c, emissiveIntensity: 0.22 }));
  const tri = new THREE.BufferGeometry();
  tri.setAttribute("position", new THREE.Float32BufferAttribute([-0.1, 0, 0, 0.1, 0, 0, 0, -0.25, 0], 3)); tri.computeVertexNormals();
  const flags: THREE.Mesh[] = [];
  const hang = (a: [number, number, number], b: [number, number, number], dip: number) => {
    const va = new THREE.Vector3(...a), vb = new THREE.Vector3(...b), mid = va.clone().add(vb).multiplyScalar(0.5); mid.y -= dip * 2;
    const curve = new THREE.QuadraticBezierCurve3(va, mid, vb), n = Math.floor(va.distanceTo(vb) / 0.27);
    put(root, new THREE.TubeGeometry(curve, 60, 0.009, 5), rope, [0, 0, 0], { cast: false });
    for (let i = 1; i < n; i++) {
      const u = i / n, at = curve.getPointAt(u), tan = curve.getTangentAt(u);
      const f = put(root, tri, mats[i % 3], [at.x, at.y, at.z], { cast: false });
      f.rotation.order = "YZX"; f.userData = { ry: Math.atan2(-tan.z, tan.x), rz: Math.asin(tan.y), i: flags.length }; flags.push(f);
    }
  };
  const pole = (x: number, z: number, h: number) => { rod(root, frame, [x, 0, z], [x, h, z], 0.04); put(root, new THREE.SphereGeometry(0.06, 14, 10), frame, [x, h + 0.04, z]); };
  pole(-3.75, -1.2, 3.75); pole(2.45, -1.3, 3.75); pole(-4.6, -5.6, 3.7); pole(6.2, -6.6, 3.75);
  hang([-3.75, 3.72, -1.2], [2.45, 3.72, -1.3], 0.42);
  hang([2.45, 3.68, -1.3], [6.2, 3.7, -6.6], 0.4);
  hang([-4.6, 3.65, -5.6], [6.2, 3.55, -6.6], 0.62);
  const sway = (T: number) => flags.forEach((f) => {
    const { ry, rz, i } = f.userData;
    f.rotation.set(Math.sin(T * 2.4 + i * 0.55) * 0.3 + Math.sin(T * 4.1 + i * 1.3) * 0.1 + 0.12, ry, rz + Math.sin(T * 1.8 + i * 0.8) * 0.06);
  });
  sway(0);
  return sway;
};
export const buildRange = (root: THREE.Object3D) => {
  rail(root); const holes = targets(root); bank(root);
  const sway = bunting(root);
  return (T: number, tholes?: number[]) => { sway(T); holes(tholes); };
};
