import * as THREE from "three";
import { box, cyl, n2, pbr, put, rod, softTex } from "../../../../../real/scene";
import { rng } from "../../../../../engine/paint";
export const land = (x: number, z: number) => {
  const d = -z;
  const rise = (a: number, b: number) => Math.min(1, Math.max(0, (d - a) / (b - a)));
  const side = Math.min(1, Math.max(0, (Math.abs(x) - 14) / 16));
  const roll = n2(x * 0.075 + 3, z * 0.09) * 0.75 + n2(x * 0.2, z * 0.22 + 7) * 0.25;
  return rise(17, 34) * (0.3 + roll * 2.4) + rise(38, 58) * (0.6 + n2(x * 0.055, 9) * 6.5) + rise(58, 70) * n2(x * 0.09 + 20, 2) * 5 + side * rise(6, 30) * roll * 2.5;
};
const hills = (root: THREE.Object3D) => {
  const geo = new THREE.PlaneGeometry(260, 84, 420, 150).rotateX(-Math.PI / 2);
  const p = geo.attributes.position as THREE.BufferAttribute, col: number[] = [];
  const fields = ["#66742c", "#8a8432", "#b0923e", "#566a2a", "#9a7a36", "#72682c"].map((c) => new THREE.Color(c));
  const far = new THREE.Color("#565a70");
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i), z = p.getZ(i) - 49;
    const y = land(x, z);
    p.setXYZ(i, x, y - 0.03, z);
    const k = Math.floor(n2((x + z * 0.35) * 0.16, z * 0.11) * 17) % 6;
    const c = fields[k].clone().multiplyScalar(0.85 + n2(x * 0.9, z * 0.9) * 0.3).lerp(far, Math.min(0.85, Math.max(0, (-z - 36) / 34)));
    col.push(c.r, c.g, c.b);
  }
  geo.setAttribute("color", new THREE.Float32BufferAttribute(col, 3)); geo.computeVertexNormals();
  const m = put(root, geo, pbr("#ffffff", null, { vertexColors: true, roughness: 1, envMapIntensity: 0.6 }), [0, 0, 0], { cast: false });
  m.receiveShadow = false;
};
const trees = (root: THREE.Object3D) => {
  const r = rng(71), N = 20000;
  const leaf = new THREE.InstancedMesh(new THREE.IcosahedronGeometry(1, 0), pbr("#ffffff", null, { roughness: 1, flatShading: true, envMapIntensity: 0.5 }), N);
  const trunk = new THREE.InstancedMesh(new THREE.CylinderGeometry(0.5, 0.8, 1, 6), pbr("#4a3426", null), 90);
  leaf.count = 0; trunk.count = 0;
  const d = new THREE.Object3D(), c = new THREE.Color();
  const greens = ["#4a5a24", "#66702a", "#7e7228", "#3c4a20"];
  const stem = (x: number, y: number, z: number, h: number, w: number) => { d.rotation.set(0, 0, 0); d.position.set(x, y + h / 2, z); d.scale.set(w, h, w); d.updateMatrix(); trunk.setMatrixAt(trunk.count++, d.matrix); };
  const clump = (x: number, y: number, z: number, s: number, sy: number) => {
    if (leaf.count >= N) return;
    d.position.set(x, y, z); d.rotation.set(r() * 3, r() * 3, r() * 3); d.scale.set(s, s * sy, s); d.updateMatrix();
    leaf.setMatrixAt(leaf.count, d.matrix); leaf.setColorAt(leaf.count++, c.set(greens[Math.floor(r() * 4)]));
  };
  const poplar = (x: number, z: number, h: number) => {
    const y = land(x, z);
    stem(x, y, z, h * 0.25, h * 0.04);
    for (let i = 0; i < 520; i++) {
      const u = r(), rad = h * 0.095 * Math.pow(Math.sin(Math.min(1, u * 0.85 + 0.1) * Math.PI), 0.7), a = r() * 6.28, q = Math.sqrt(r());
      clump(x + Math.cos(a) * rad * q, y + h * (0.14 + u * 0.86), z + Math.sin(a) * rad * q, h * 0.019 * (1.15 - u * 0.5), 1.9);
    }
  };
  const oak = (x: number, z: number, s: number) => {
    const y = land(x, z);
    stem(x, y, z, 1.4 * s, 0.28 * s);
    for (let i = 0; i < 420; i++) {
      const a = r() * 6.28, b = Math.acos(2 * r() - 1), q = 0.5 + r() * 0.5;
      clump(x + Math.sin(b) * Math.cos(a) * 1.3 * s * q, y + (1.9 + Math.cos(b) * 0.95 * q) * s, z + Math.sin(b) * Math.sin(a) * s * q, 0.13 * s, 0.8);
    }
  };
  for (const [x, z, h] of [[-9.5, -22, 8.5], [-7.9, -23, 7.2], [-6.4, -24.5, 6.4], [-12, -21, 7], [9.5, -22, 8], [11.2, -23.5, 9], [13, -25, 7.5], [-2.4, -40, 6], [-0.9, -41, 6.8], [15, -36, 7], [-19, -30, 8], [-21, -31, 7], [22, -28, 8], [8, -44, 5]] as const) poplar(x, z, h);
  for (const [x, z, s] of [[-6.2, -11, 1.25], [-8.6, -13.5, 1.6], [-4.8, -16, 1.1], [-11, -9, 1.3], [9.5, -12, 1.2], [12, -15, 1.6], [-14, -15, 1.9], [15, -8, 1.3], [-10, -3, 1.2], [11, -2, 1.1]] as const) oak(x, z, s);
  for (let i = 0; i < 12; i++) oak(-34 + r() * 68, -30 - r() * 22, 0.7 + r() * 0.7);
  root.add(leaf, trunk);
};
const village = (root: THREE.Object3D) => {
  const r = rng(91);
  const white = pbr("#f1ead9", null, { roughness: 0.85, emissive: "#3a3026" }), dark = pbr("#2a2430", null, { roughness: 0.3, metalness: 0.4 });
  const roofs = ["#a2432e", "#8e3a2c", "#b35636"].map((c) => pbr(c, null, { roughness: 0.75 }));
  const tri = new THREE.Shape(); tri.moveTo(-0.6, 0); tri.lineTo(0.6, 0); tri.lineTo(0, 1); tri.closePath();
  const prism = new THREE.ExtrudeGeometry(tri, { depth: 1.1, bevelEnabled: false }); prism.translate(0, 0, -0.55);
  const house = (x: number, z: number, ry: number, w: number, h: number, dp: number) => {
    const g = new THREE.Group(); g.position.set(x, land(x, z) - 0.25, z); g.rotation.y = ry; root.add(g);
    box(g, white, w, h + 0.25, dp, [0, (h + 0.25) / 2, 0], { cast: false });
    put(g, prism, roofs[Math.floor(r() * 3)], [0, h + 0.24, 0], { cast: false }).scale.set(w, h * 0.55 + 0.2, dp);
    for (let k = -1; k <= 1; k++) box(g, dark, 0.22, 0.32, 0.05, [k * w * 0.3, h * 0.65, dp / 2], { cast: false });
    box(g, pbr("#7a5044", null), 0.2, 0.5, 0.2, [w * 0.25, h * 1.55, 0], { cast: false });
  };
  for (let i = 0; i < 34; i++) {
    const x = -7 + r() * 22, z = -26 - r() * 13;
    if (Math.abs(x - 2.6) < 2.6 && z < -28 && z > -36) continue;
    house(x, z, (r() - 0.5) * 1.2 + (r() < 0.3 ? 1.57 : 0), 1.3 + r() * 1.2, 0.9 + r() * 0.7, 1.2 + r() * 0.5);
  }
  const cx = 2.5, cz = -32, t = new THREE.Group(); t.position.set(cx, land(cx, cz) - 0.3, cz); t.rotation.y = -0.2; root.add(t);
  box(t, white, 1.7, 6.2, 1.7, [0, 3.1, 0], { cast: false });
  for (const y of [4.1, 6.2]) box(t, pbr("#d8c9ae", null), 1.95, 0.18, 1.95, [0, y, 0], { cast: false });
  cyl(t, dark, 0.34, 0.34, 0.06, [0, 4.8, 0.87], { rx: Math.PI / 2 }, 32);
  cyl(t, white, 0.27, 0.27, 0.08, [0, 4.8, 0.88], { rx: Math.PI / 2 }, 32);
  for (const x of [-0.33, 0.33]) { box(t, dark, 0.3, 0.75, 0.06, [x, 5.55, 0.85], { cast: false }); cyl(t, dark, 0.15, 0.15, 0.06, [x, 5.92, 0.85], { rx: Math.PI / 2 }, 16); }
  const spire = pbr("#7a3428", null, { roughness: 0.45, metalness: 0.25 });
  put(t, new THREE.ConeGeometry(1.3, 1.1, 4), spire, [0, 6.85, 0], { ry: Math.PI / 4, cast: false });
  put(t, new THREE.SphereGeometry(0.46, 20, 14), spire, [0, 7.5, 0], { cast: false }).scale.set(1, 1.15, 1);
  put(t, new THREE.ConeGeometry(0.3, 2.0, 8), spire, [0, 8.8, 0], { cast: false });
  const gold = pbr("#e0b040", null, { metalness: 1, roughness: 0.25, emissive: "#3a2400" });
  rod(t, gold, [0, 9.6, 0], [0, 10.4, 0], 0.05); rod(t, gold, [-0.22, 10.15, 0], [0.22, 10.15, 0], 0.045);
  house(cx + 2.4, cz - 1, -0.1, 3.4, 2.4, 2);
};
const meadow = (root: THREE.Object3D) => {
  const r = rng(95), wood = pbr("#7a583a", null, { roughness: 0.9 });
  const run = (x0: number, z0: number, x1: number, z1: number) => {
    const n = Math.round(Math.hypot(x1 - x0, z1 - z0) / 1.1);
    for (let i = 0; i <= n; i++) { const x = x0 + ((x1 - x0) * i) / n, z = z0 + ((z1 - z0) * i) / n; box(root, wood, 0.09, 0.85, 0.09, [x, land(x, z) + 0.42, z], { ry: r() }); }
    for (const y of [0.45, 0.72]) rod(root, wood, [x0, y, z0], [x1, y, z1], 0.028);
  };
  run(-4.9, 1.5, -5.4, -9); run(6.4, -2, 7.4, -13); run(-5.4, -13, 7.4, -13.5);
  const straw = pbr("#c99a3e", null, { roughness: 1 });
  for (const [x, z, s] of [[-7.4, -6, 1], [-7, -18.5, 1.1], [8.6, -7.5, 0.9], [-2.6, -17.5, 0.9], [5, -17, 1]] as const) {
    const g = new THREE.ConeGeometry(0.85 * s, 1.5 * s, 18, 6);
    const p = g.attributes.position as THREE.BufferAttribute;
    for (let i = 0; i < p.count; i++) { const k = 1 + (n2(p.getX(i) * 9, p.getY(i) * 9 + p.getZ(i) * 7) - 0.5) * 0.4 + Math.sin((p.getY(i) / (1.5 * s) + 0.5) * Math.PI) * 0.22; p.setX(i, p.getX(i) * k); p.setZ(i, p.getZ(i) * k); }
    g.computeVertexNormals();
    put(root, g, straw, [x, 0.73 * s, z]);
  }
};
export const buildFar = (root: THREE.Object3D) => {
  hills(root); trees(root); village(root); meadow(root);
  const puff = softTex("rgba(190,160,160,0.75)", "rgba(190,160,160,0)"), smoke: THREE.Sprite[] = [];
  for (const [x, z] of [[-4.5, -28], [7.5, -30], [11, -34]] as const) for (let i = 0; i < 8; i++) {
    const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: puff, transparent: true, depthWrite: false }));
    s.userData = { x, y: land(x, z) + 2.1, i }; s.position.set(x, 3, z); root.add(s); smoke.push(s);
  }
  return (T: number) => smoke.forEach((o) => {
    const { x, y, i } = o.userData, u = (((i + T * 0.55) % 8) + 8) % 8;
    o.position.x = x + u * u * 0.06 + u * 0.12; o.position.y = y + u * 0.42; o.scale.setScalar(0.5 + u * 0.27);
    o.material.opacity = (0.8 - u * 0.09) * Math.min(1, u * 2);
  });
};
