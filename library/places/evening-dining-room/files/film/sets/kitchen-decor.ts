import * as THREE from "three";
import { box, cyl, rod, pbr, put, softTex } from "../../../../../real/scene";
import { woodMaps } from "../../../../../real/textures";
import { rng } from "../../../../../engine/paint";
import { basic, canvasTex, group } from "./common";
type V = [number, number, number];
const v = (a: V) => new THREE.Vector3(...a);
const swag = (p: THREE.Object3D, m: THREE.Material, a: V, b: V, sag: number, r = 0.004) => {
  const c = new THREE.QuadraticBezierCurve3(v(a), v([(a[0] + b[0]) / 2, (a[1] + b[1]) / 2 - sag * 2, (a[2] + b[2]) / 2]), v(b));
  put(p, new THREE.TubeGeometry(c, 40, r, 6), m, [0, 0, 0], { cast: false });
  for (const e of [a, b]) put(p, new THREE.SphereGeometry(r * 2.6, 10, 8), m, e, { cast: false });
  return c;
};
export const walls = (scene: THREE.Scene) => {
  const stripes = canvasTex(256, 256, (c) => {
    c.fillStyle = "#857068"; c.fillRect(0, 0, 256, 256);
    for (let x = 0; x < 256; x += 64) { c.fillStyle = "#6e5a58"; c.fillRect(x, 0, 26, 256); c.fillStyle = "rgba(230,200,150,0.22)"; c.fillRect(x + 34, 0, 4, 256); c.fillRect(x + 56, 0, 2, 256); }
  });
  stripes.wrapS = stripes.wrapT = THREE.RepeatWrapping; stripes.repeat.set(12, 3);
  const paper = new THREE.MeshStandardMaterial({ map: stripes, roughness: 0.95 });
  const wm = woodMaps(181, [104, 70, 46], 512), wood = pbr("#ffffff", wm, { roughness: 0.6 }), rail = pbr("#8a5c3c", null, { roughness: 0.45 });
  const paint = pbr("#6e5d58", null, { roughness: 0.95 });
  for (const s of [-1, 1]) {
    box(scene, paint, 0.1, 6, 6.4, [s * 2.56, 3, 1.9]);
    put(scene, new THREE.PlaneGeometry(5.9, 2.9).rotateY((-s * Math.PI) / 2), paper, [s * 2.508, 2.4, 1.9], { cast: false });
    for (let i = 0; i < 19; i++) box(scene, wood, 0.035, 0.9, 0.29, [s * 2.49, 0.45, -0.8 + i * 0.305]);
    box(scene, rail, 0.07, 0.07, 5.9, [s * 2.48, 0.94, 1.9]); box(scene, rail, 0.06, 0.13, 5.9, [s * 2.48, 0.065, 1.9]);
  }
  put(scene, new THREE.PlaneGeometry(5.2, 6).rotateY(Math.PI), paint, [0, 3, 4.9], { cast: false });
  put(scene, new THREE.PlaneGeometry(8, 8), paint, [0, 3, -1.04], { cast: false });
  box(scene, rail, 5.1, 0.13, 0.04, [0, 0.065, -0.93]);
  box(scene, wood, 0.95, 2.05, 0.06, [-0.9, 1.02, 4.86]); box(scene, pbr("#d9a441", null, { metalness: 1, roughness: 0.3 }), 0.05, 0.05, 0.05, [-0.56, 1.0, 4.82]);
  box(scene, wood, 1.3, 0.06, 0.2, [0.9, 1.55, 4.8]); box(scene, wood, 1.3, 0.06, 0.2, [0.9, 1.15, 4.8]);
  for (let i = 0; i < 5; i++) cyl(scene, pbr(["#b5651d", "#3f6fb0", "#c0392b"][i % 3], null, { roughness: 0.4 }), 0.07, 0.08, 0.18 + (i % 2) * 0.06, [0.45 + i * 0.22, 1.7, 4.8], {}, 16);
  const gilt = pbr("#c99a48", null, { metalness: 0.9, roughness: 0.35 });
  const art = (kind: number) => canvasTex(256, 320, (c) => {
    c.fillStyle = "#e9dcc0"; c.fillRect(0, 0, 256, 320);
    if (kind === 0) { c.fillStyle = "#8fb6c9"; c.fillRect(20, 20, 216, 280); c.fillStyle = "#f6d88a"; c.beginPath(); c.arc(170, 100, 30, 0, 7); c.fill(); c.fillStyle = "#6e9a55"; c.beginPath(); c.moveTo(20, 230); c.quadraticCurveTo(90, 150, 236, 225); c.lineTo(236, 300); c.lineTo(20, 300); c.fill(); c.fillStyle = "#4f7a44"; c.beginPath(); c.moveTo(20, 270); c.quadraticCurveTo(170, 210, 236, 275); c.lineTo(236, 300); c.lineTo(20, 300); c.fill(); }
    else { c.fillStyle = "#b98d74"; c.fillRect(20, 20, 216, 280); c.fillStyle = "#5a3a34"; c.beginPath(); c.arc(128, 130, 52, 0, 7); c.fill(); c.beginPath(); c.arc(128, 76, 26, 0, 7); c.fill(); c.beginPath(); c.moveTo(48, 300); c.quadraticCurveTo(70, 190, 128, 190); c.quadraticCurveTo(188, 190, 208, 300); c.fill(); }
  });
  const frame = (x: number, y: number, z: number, ry: number, w: number, h: number, kind: number) => {
    const g = group(scene, x, y, z, ry);
    for (const [bw, bh, dx, dy] of [[w + 0.08, 0.045, 0, h / 2], [w + 0.08, 0.045, 0, -h / 2], [0.045, h, -w / 2, 0], [0.045, h, w / 2, 0]]) box(g, gilt, bw, bh, 0.045, [dx, dy, 0.02]);
    put(g, new THREE.PlaneGeometry(w, h), new THREE.MeshStandardMaterial({ map: art(kind), roughness: 0.8 }), [0, 0, 0.012], { cast: false });
  };
  frame(-1.9, 1.78, -0.945, 0, 0.34, 0.42, 0); frame(-1.82, 2.34, -0.945, 0, 0.26, 0.3, 1);
  for (const s of [-1, 1]) { frame(s * 2.505, 1.75, 0.5, (-s * Math.PI) / 2, 0.4, 0.5, s > 0 ? 0 : 1); frame(s * 2.505, 1.98, 1.35, (-s * Math.PI) / 2, 0.3, 0.36, s > 0 ? 1 : 0); }
  for (const s of [-1, 1]) {
    box(scene, wood, 0.22, 0.045, 1.0, [s * 2.4, 1.45, 2.5]);
    for (const z of [2.12, 2.88]) rod(scene, rail, [s * 2.5, 1.25, z], [s * 2.34, 1.43, z], 0.018);
    for (let i = 0; i < 4; i++) cyl(scene, pbr(["#b5651d", "#3f6fb0", "#c0392b", "#e0c48a"][i], null, { roughness: 0.3 }), 0.06, 0.07, 0.16 + (i % 2) * 0.07, [s * 2.4, 1.553 + (i % 2) * 0.035, 2.14 + i * 0.24]);
  }
  const face = canvasTex(256, 256, (c) => {
    c.fillStyle = "#f6efdc"; c.beginPath(); c.arc(128, 128, 128, 0, 7); c.fill(); c.fillStyle = "#2a1e1c";
    for (let i = 0; i < 12; i++) { const a = (i / 12) * Math.PI * 2; c.beginPath(); c.arc(128 + Math.sin(a) * 100, 128 - Math.cos(a) * 100, i % 3 ? 5 : 9, 0, 7); c.fill(); }
    c.strokeStyle = "#2a1e1c"; c.lineCap = "round"; c.lineWidth = 12; c.beginPath(); c.moveTo(128, 128); c.lineTo(86, 100); c.stroke(); c.lineWidth = 8; c.beginPath(); c.moveTo(128, 128); c.lineTo(152, 46); c.stroke();
  });
  const clock = group(scene, 1.9, 2.0, -0.94);
  cyl(clock, wood, 0.19, 0.19, 0.06, [0, 0, 0.02], { rx: Math.PI / 2 }, 40); put(clock, new THREE.TorusGeometry(0.155, 0.014, 10, 40), gilt, [0, 0, 0.055]);
  put(clock, new THREE.CircleGeometry(0.15, 40), new THREE.MeshStandardMaterial({ map: face, roughness: 0.6 }), [0, 0, 0.052], { cast: false });
  const braid = canvasTex(512, 512, (c) => {
    const cols = ["#8a4a40", "#b08a5c", "#bda585", "#76564a", "#9a5c48", "#57666a"];
    for (let i = 0; i < 16; i++) { c.fillStyle = cols[[0, 1, 0, 2, 3, 4, 1, 5, 0, 2, 4, 1, 3, 2, 0, 1][i]]; c.beginPath(); c.arc(256, 256, 256 - i * 16, 0, 7); c.fill(); c.strokeStyle = "rgba(60,30,20,0.35)"; c.lineWidth = 3; c.setLineDash([9, 7]); c.beginPath(); c.arc(256, 256, 248 - i * 16, 0, 7); c.stroke(); }
  });
  put(scene, new THREE.CircleGeometry(1, 72).rotateX(-Math.PI / 2), new THREE.MeshStandardMaterial({ map: braid, roughness: 0.95 }), [0, 0.004, 0.85], { cast: false }).scale.set(1.75, 1, 1.3);
  put(scene, new THREE.PlaneGeometry(6, 4).rotateX(-Math.PI / 2), pbr("#6a4a36", woodMaps(155, [96, 62, 42], 512), { roughness: 0.7 }), [0, -0.003, 4.4], { cast: false });
};
export const party = (scene: THREE.Scene) => {
  const all = group(scene), cord = pbr("#e9d9b8", null, { roughness: 0.7, emissive: "#2a2418" });
  const cols = ["#e8566a", "#f2b233", "#3d9fd6", "#62b35a", "#a86fd0", "#f3ead6"].map((c) => new THREE.MeshStandardMaterial({ color: c, roughness: 0.85, emissive: c, emissiveIntensity: 0.1, side: THREE.DoubleSide }));
  const flag = new THREE.BufferGeometry();
  flag.setAttribute("position", new THREE.Float32BufferAttribute([-0.052, 0, 0, 0, -0.125, 0.006, 0.052, 0, 0], 3)); flag.computeVertexNormals();
  let n = 0;
  for (const [a, b] of [[-2.45, -1.5], [-1.5, -0.55], [-0.55, 0.45], [0.45, 1.45], [1.45, 2.45]]) {
    const c = swag(all, cord, [a, 3.28, -0.91], [b, 3.28, -0.91], 0.12);
    for (let i = 1; i < 8; i++) { const p = c.getPoint(i / 8), t = c.getTangent(i / 8); put(all, flag, cols[n++ % 6], [p.x, p.y, p.z + 0.004], { rz: Math.atan2(t.y, t.x), cast: false }); }
  }
  const bunches: { g: THREE.Group; ph: number }[] = [];
  const skin = ["#e0485c", "#2f97d8", "#f0b020", "#55b04c", "#a666d6"].map((c) => new THREE.MeshPhysicalMaterial({ color: c, roughness: 0.28, clearcoat: 0.6, emissive: c, emissiveIntensity: 0.07 }));
  const ball = new THREE.SphereGeometry(0.105, 32, 24);
  const p = ball.attributes.position as THREE.BufferAttribute;
  for (let i = 0; i < p.count; i++) { const y = p.getY(i) / 0.105, k = y < 0 ? 1 + 0.22 * y : 1; p.setXYZ(i, p.getX(i) * k, p.getY(i) * 1.2, p.getZ(i) * k); }
  ball.computeVertexNormals();
  [[-1.58, 1.7, 0], [1.38, 1.62, 2]].forEach(([x, y, o], side) => {
    const g = group(all, x, y, -0.8);
    box(g, cord, 0.03, 0.03, 0.03, [0, 0, -0.1]); rod(g, cord, [0, 0, -0.14], [0, 0, 0], 0.006);
    [[-0.11, 0.4, 0], [0.11, 0.47, -0.02], [0.0, 0.64, 0.02]].forEach(([bx, by, bz], i) => {
      const m = skin[(i + o) % 5];
      put(g, ball, m, [bx, by, bz], { rz: -bx * 1.1, cast: false });
      put(g, new THREE.ConeGeometry(0.018, 0.03, 10), m, [bx - bx * 0.02, by - 0.138, bz], { cast: false });
      const c = new THREE.QuadraticBezierCurve3(v([0, 0, 0]), v([bx * 0.2, by * 0.45, bz]), v([bx, by - 0.15, bz]));
      put(g, new THREE.TubeGeometry(c, 20, 0.0028, 5), cord, [0, 0, 0], { cast: false });
    });
    bunches.push({ g, ph: side * 2.1 });
  });
  return { all, apply: (t: number) => bunches.forEach(({ g, ph }) => (g.rotation.z = 0.035 * Math.sin(t * 1.3 + ph))) };
};
export const bulbs = (scene: THREE.Scene) => {
  const all = group(scene), wire = pbr("#1d1a1c", null, { roughness: 0.5 });
  const glow = ["rgba(255,205,60,0.85)", "rgba(255,90,115,0.85)", "rgba(85,200,255,0.85)", "rgba(120,225,105,0.85)"].map((c) => new THREE.SpriteMaterial({ map: softTex(c, "rgba(0,0,0,0)"), blending: THREE.AdditiveBlending, depthWrite: false, transparent: true, opacity: 0.55 }));
  const mats = ["#ffd23c", "#ff5d73", "#55d0ff", "#7ce06c"].map((c) => basic(c, 1.7));
  const lamps: { s: THREE.Sprite; i: number }[] = [];
  let n = 0;
  for (const [a, b, sag, count] of [[[-2.45, 2.8, -0.78], [-0.74, 2.8, -0.78], 0.3, 8], [[-0.74, 2.8, -0.78], [0.96, 2.8, -0.78], 0.012, 8], [[0.96, 2.8, -0.78], [2.45, 2.8, -0.78], 0.28, 7]] as [V, V, number, number][]) {
    const c = swag(all, wire, a, b, sag);
    for (let i = 0; i < count; i++, n++) {
      const p = c.getPoint((i + 0.5) / count);
      cyl(all, wire, 0.011, 0.011, 0.024, [p.x, p.y - 0.012, p.z], { cast: false }, 8);
      put(all, new THREE.SphereGeometry(0.022, 12, 10), mats[n % 4], [p.x, p.y - 0.042, p.z], { cast: false }).scale.set(1, 1.3, 1);
      const s = new THREE.Sprite(glow[n % 4]); s.position.set(p.x, p.y - 0.042, p.z + 0.02); s.scale.setScalar(0.13); all.add(s); lamps.push({ s, i: n });
    }
  }
  return { all, apply: (t: number) => lamps.forEach(({ s, i }) => s.scale.setScalar(0.12 + 0.012 * Math.sin(t * 2.4 + i * 1.7))) };
};
export const christmas = (scene: THREE.Scene) => {
  const all = group(scene), r = rng(77);
  const wreath = group(all, -0.3, 1.86, -0.915);
  const greens = ["#356b3a", "#2a5530", "#4a8048"].map((c) => pbr(c, null, { roughness: 0.8, emissive: c, emissiveIntensity: 0.12 }));
  const leaf = new THREE.SphereGeometry(1, 8, 6);
  for (let i = 0; i < 230; i++) {
    const a = r() * Math.PI * 2, rr = 0.165 + (r() - 0.5) * 0.085;
    const m = put(wreath, leaf, greens[i % 3], [Math.cos(a) * rr, Math.sin(a) * rr, r() * 0.05], { rz: a + Math.PI / 2 + (r() - 0.5) * 1.3, cast: false }); m.scale.set(0.038, 0.012, 0.008);
  }
  const red = pbr("#c4231d", null, { roughness: 0.35, emissive: "#3a0604" });
  for (let i = 0; i < 14; i++) { const a = i * 2.4, rr = 0.14 + (i % 3) * 0.025; put(wreath, new THREE.SphereGeometry(0.016, 10, 8), red, [Math.cos(a) * rr, Math.sin(a) * rr, 0.06], { cast: false }); }
  for (const s of [-1, 1]) { put(wreath, new THREE.TorusGeometry(0.035, 0.013, 8, 20), red, [s * 0.04, -0.165, 0.065], { rz: -s * 0.35, cast: false }).scale.set(1.15, 0.7, 1); box(wreath, red, 0.028, 0.11, 0.01, [s * 0.028, -0.225, 0.062], { rz: s * 0.3, cast: false }); }
  put(wreath, new THREE.SphereGeometry(0.022, 10, 8), red, [0, -0.165, 0.075], { cast: false });
  const tree = group(all, 1.34, 0, -0.62), needle = pbr("#24502f", null, { roughness: 0.9, emissive: "#08180c" });
  cyl(tree, pbr("#8a4a2c", null), 0.12, 0.09, 0.2, [0, 0.1, 0]); cyl(tree, pbr("#4a3020", null), 0.035, 0.035, 0.2, [0, 0.27, 0]);
  const tiers = [[0.31, 0.46, 0.57], [0.26, 0.42, 0.83], [0.2, 0.38, 1.07], [0.14, 0.32, 1.29]];
  for (const [rad, h, y] of tiers) { const g = new THREE.ConeGeometry(rad, h, 40, 6); const p = g.attributes.position as THREE.BufferAttribute; for (let i = 0; i < p.count; i++) { const x = p.getX(i), z = p.getZ(i), k = 1 + 0.12 * Math.sin(Math.atan2(z, x) * 11 + p.getY(i) * 30); p.setXYZ(i, x * k, p.getY(i), z * k); } g.computeVertexNormals(); put(tree, g, needle, [0, y, 0]); }
  const warm = basic("#ffc56a", 1.9), halo = new THREE.SpriteMaterial({ map: softTex("rgba(255,180,90,0.75)", "rgba(255,150,60,0)"), blending: THREE.AdditiveBlending, depthWrite: false, transparent: true, opacity: 0.5 });
  const lamps: { s: THREE.Sprite; i: number }[] = [];
  const lamp = (p: THREE.Object3D, x: number, y: number, z: number, i: number) => {
    put(p, new THREE.SphereGeometry(0.014, 10, 8), warm, [x, y, z], { cast: false });
    const s = new THREE.Sprite(halo); s.position.set(x, y, z + 0.015); s.scale.setScalar(0.09); p.add(s); lamps.push({ s, i });
  };
  let n = 0;
  for (const [rad, h, y] of tiers) for (let i = 0; i < 6; i++) { const a = -1.4 + i * 0.56 + y, k = 0.45 + (i % 2) * 0.2, rr = rad * (1 - k) + 0.012; lamp(tree, Math.sin(a) * rr, y - h / 2 + h * k, Math.cos(a) * rr, n++); }
  put(tree, new THREE.OctahedronGeometry(0.05, 0), basic("#ffd86a", 1.5), [0, 1.49, 0], { cast: false });
  const wire = pbr("#1c241c", null, { roughness: 0.6 });
  for (const [a, b] of [[-2.45, -1.25], [-1.25, -0.05], [-0.05, 1.15], [1.15, 2.45]]) {
    const c = swag(all, wire, [a, 2.5, -0.9], [b, 2.5, -0.9], 0.11);
    for (let i = 0; i < 6; i++) { const p = c.getPoint((i + 0.5) / 6); lamp(all, p.x, p.y - 0.018, p.z, n++); }
  }
  const flakes: THREE.Mesh[] = [], white = basic("#eef4ff", 1.1), dot = new THREE.CircleGeometry(1, 8);
  for (let i = 0; i < 80; i++) { const m = put(all, dot, white, [0, 0, -0.928], { cast: false }); m.scale.setScalar(0.0035 + (i % 4) * 0.0016); flakes.push(m); }
  box(all, pbr("#e8eefc", null, { roughness: 0.8, emissive: "#3a4666" }), 0.55, 0.022, 0.012, [0.66, 1.372, -0.93]);
  return { all, apply: (t: number) => {
    flakes.forEach((f, i) => { f.position.x = 0.395 + ((i * 0.1379) % 0.51) + 0.012 * Math.sin(t * 1.6 + i); f.position.y = 2.03 - ((i * 0.0917 + t * (0.075 + (i % 5) * 0.018)) % 0.68); });
    lamps.forEach(({ s, i }) => s.scale.setScalar(0.09 + 0.007 * Math.sin(t * 1.1 + i * 2.3)));
  } };
};
