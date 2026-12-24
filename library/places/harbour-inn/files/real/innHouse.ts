import * as THREE from "three";
import { put, box, cyl, rod, softTex } from "../../../../real/scene";
import { woodMaps, stoneMaps } from "../../../../real/textures";
import { tex, std, bake, masonry, glowMat, V3 } from "./seaUtil";
import { boards, wbox, barrel, coil, ropeMat } from "./belowKit";
export const INN = {
  window: [0, 1.52, -0.6] as V3, man: [0, 0, -1.1] as V3, door: [1.95, 1.1, -0.6] as V3, lamp: [0.72, 1.98, -1.9] as V3, table: [-0.72, 0.78, -1.95] as V3,
  bottle: [-0.62, 0.95, -1.9] as V3, shelf: [0.55, 1.62, -3.1] as V3, post: [-1.9, 0.5, 2.45] as V3, roof: [0, 7.3, -1.5] as V3, water: [0, -0.75, 8] as V3,
};
export const WATER_Y = -0.75, QUAY_EDGE = 3.0;
const F = -0.6, T = 0.24;
export const buildInn = () => {
  const root = new THREE.Group();
  const grain = woodMaps(911, [220, 200, 175], 512), stone = stoneMaps(77, 512);
  const brickT = masonry(41, [176, 82, 58], "#8d7b72", 6, 16), brick2T = masonry(43, [130, 84, 74], "#6d6468", 6, 16), brick3T = masonry(47, [104, 92, 100], "#57525e", 6, 16);
  const brick = std("#ffffff", { map: brickT, bumpMap: brickT, bumpScale: 1.5, roughness: 0.9 });
  const brickL = std("#c8bcc0", { map: brick2T, bumpMap: brick2T, bumpScale: 1.5, roughness: 0.9 });
  const brickR = std("#c0c0d0", { map: brick3T, bumpMap: brick3T, bumpScale: 1.5, roughness: 0.9 });
  const sill = std("#a8a2a4", { map: stone.map, normalMap: stone.normalMap, roughness: 0.85 });
  const wood = std("#8a5c3c", { map: grain.map, normalMap: grain.normalMap, roughness: 0.65 });
  const woodD = std("#4e3224", { map: grain.map, normalMap: grain.normalMap, roughness: 0.65 });
  const paint = std("#2f6a66", { map: grain.map, normalMap: grain.normalMap, roughness: 0.55 });
  const trim = std("#d8cdb6", { map: grain.map, roughness: 0.6 });
  const iron = std("#26262e", { metalness: 0.7, roughness: 0.45 });
  const brass = std("#d9a441", { metalness: 0.9, roughness: 0.3, emissive: "#2a1a03" });
  const glass = std("#1a2a4c", { metalness: 0.6, roughness: 0.12, emissive: "#0a1430" });
  const slate = std("#4a5068", { map: masonry(51, [120, 128, 150], "#2a2c3a", 9, 12), roughness: 0.7 });
  const rope = ropeMat();
  const facade = (m: THREE.Material, x0: number, x1: number, y0: number, y1: number, z: number, holes: [number, number, number, number][]) => {
    const xs = [x0, x1, ...holes.flatMap((h) => [h[0], h[1]])].sort((a, b) => a - b), ys = [y0, y1, ...holes.flatMap((h) => [h[2], h[3]])].sort((a, b) => a - b);
    for (let i = 0; i < xs.length - 1; i++) for (let j = 0; j < ys.length - 1; j++) {
      const w = xs[i + 1] - xs[i], h = ys[j + 1] - ys[j], cx = xs[i] + w / 2, cy = ys[j] + h / 2;
      if (w < 0.001 || h < 0.001 || holes.some((o) => cx > o[0] && cx < o[1] && cy > o[2] && cy < o[3])) continue;
      wbox(root, m, w, h, T, [cx, cy, z - T / 2], { tile: 1.3 });
    }
  };
  const darkWindow = (x: number, y: number, w: number, h: number, z: number, shut = true) => {
    put(root, new THREE.PlaneGeometry(w, h), glass, [x, y, z - 0.14], { cast: false });
    for (const [bw, bh, dx, dy] of [[w, 0.07, 0, h / 2 - 0.03], [w, 0.07, 0, -h / 2 + 0.03], [0.07, h, -w / 2 + 0.03, 0], [0.07, h, w / 2 - 0.03, 0], [0.04, h, 0, 0], [w, 0.04, 0, 0.1]]) box(root, trim, bw, bh, 0.06, [x + dx, y + dy, z - 0.1]);
    wbox(root, sill, w + 0.2, 0.1, 0.16, [x, y - h / 2 - 0.05, z + 0.03]); wbox(root, sill, w + 0.24, 0.17, 0.1, [x, y + h / 2 + 0.08, z + 0.01]);
    if (shut) for (const s of [-1, 1]) {
      wbox(root, paint, w * 0.45, h, 0.05, [x + s * (w * 0.73), y, z + 0.03], { tile: 0.6, turn: true });
      for (const dy of [-h * 0.33, h * 0.33]) box(root, iron, w * 0.42, 0.04, 0.02, [x + s * (w * 0.73), y + dy, z + 0.065]);
    }
  };
  const upper: [number, number, number, number][] = [[-2.45, -1.65, 3.45, 4.75], [-0.45, 0.45, 3.45, 4.75], [1.65, 2.45, 3.45, 4.75]];
  facade(brick, -3.2, 3.2, 0, 5.5, F, [[-0.75, 0.75, 0.75, 2.3], [1.5, 2.4, 0, 2.3], [-2.55, -1.65, 0.85, 2.15], ...upper]);
  for (const s of [-3.11, 3.11]) wbox(root, brick, 0.18, 5.5, 3.0, [s, 2.75, -2.34], { tile: 1.3 });
  wbox(root, sill, 6.5, 0.2, 0.14, [0, 2.9, F + 0.03]); wbox(root, sill, 6.6, 0.18, 0.2, [0, 5.5, F + 0.05]);
  for (const x of [-3.16, 3.16]) for (let y = 0.2; y < 5.4; y += 0.4) wbox(root, sill, (y / 0.4) % 2 < 1 ? 0.34 : 0.24, 0.34, 0.07, [x - Math.sign(x) * 0.08, y, F + 0.02]);
  for (const u of upper) darkWindow((u[0] + u[1]) / 2, (u[2] + u[3]) / 2, u[1] - u[0], u[3] - u[2], F);
  darkWindow(-2.1, 1.5, 0.9, 1.3, F, false);
  const gable = new THREE.Shape(); gable.moveTo(-3.3, 0); gable.lineTo(0, 1.9); gable.lineTo(3.3, 0); gable.lineTo(-3.3, 0);
  const gg = new THREE.ExtrudeGeometry(gable, { depth: 0.2, bevelEnabled: true, bevelSegments: 1, bevelSize: 0, bevelThickness: 0 });
  { const u = gg.attributes.uv as THREE.BufferAttribute; for (let i = 0; i < u.count; i++) u.setXY(i, u.getX(i) / 1.3, u.getY(i) / 1.3); }
  put(root, gg, brick, [0, 5.55, F - 0.2]);
  const ang = Math.atan2(1.9, 3.3), rl = Math.hypot(3.3, 1.9) + 0.25;
  for (const s of [-1, 1]) {
    wbox(root, slate, rl, 0.14, 3.6, [s * 1.62, 6.58, -2.25], { rz: -s * ang, tile: 1.6 });
    wbox(root, trim, rl, 0.16, 0.12, [s * 1.62, 6.56, F + 0.02], { rz: -s * ang, tile: 0.8 });
    wbox(root, brickL, 0.46, 1.6, 0.46, [s * 2.2, 6.9, -2.4]); wbox(root, sill, 0.56, 0.12, 0.56, [s * 2.2, 7.72, -2.4]);
    for (const d of [-0.11, 0.11]) cyl(root, std("#8a4a35"), 0.07, 0.09, 0.26, [s * 2.2 + d, 7.9, -2.4]);
  }
  put(root, new THREE.CircleGeometry(0.34, 32), glass, [0, 6.3, F + 0.011], { cast: false }); put(root, new THREE.TorusGeometry(0.36, 0.055, 10, 40), trim, [0, 6.3, F + 0.02]);
  box(root, trim, 0.04, 0.7, 0.04, [0, 6.3, F + 0.03]); box(root, trim, 0.7, 0.04, 0.04, [0, 6.3, F + 0.03]);
  wbox(root, paint, 0.9, 2.28, 0.08, [1.95, 1.14, F - 0.1], { tile: 0.8, turn: true });
  for (const [y, h] of [[0.55, 0.72], [1.6, 0.9]]) for (const [w, hh, dx, dy] of [[0.62, 0.05, 0, h / 2], [0.62, 0.05, 0, -h / 2], [0.05, h, -0.31, 0], [0.05, h, 0.31, 0]]) box(root, woodD, w, hh, 0.04, [1.95 + dx, y + dy, F - 0.055]);
  for (const x of [1.47, 2.43]) wbox(root, sill, 0.14, 2.36, 0.16, [x, 1.18, F]); wbox(root, sill, 1.24, 0.2, 0.18, [1.95, 2.42, F + 0.01]); wbox(root, sill, 1.1, 0.06, 0.34, [1.95, 0.03, F + 0.08]);
  for (const y of [0.4, 1.85]) { box(root, iron, 0.34, 0.06, 0.02, [1.68, y, F - 0.05]); cyl(root, iron, 0.025, 0.025, 0.14, [1.52, y, F - 0.04]); }
  put(root, new THREE.SphereGeometry(0.045, 16, 12), brass, [2.26, 1.05, F - 0.01]);
  const sign = tex(256, 256, (g) => {
    g.fillStyle = "#1d3f55"; g.fillRect(0, 0, 256, 256); g.strokeStyle = "#e8bf63"; g.lineWidth = 10; g.strokeRect(12, 12, 232, 232); g.lineWidth = 16; g.lineCap = "round";
    g.beginPath(); g.arc(128, 62, 18, 0, 7); g.moveTo(128, 80); g.lineTo(128, 204); g.moveTo(88, 104); g.lineTo(168, 104); g.moveTo(62, 148); g.quadraticCurveTo(66, 204, 128, 208); g.quadraticCurveTo(190, 204, 194, 148); g.stroke();
  });
  rod(root, iron, [1.15, 2.78, F], [1.15, 2.78, -0.05], 0.018); rod(root, iron, [1.15, 2.5, F], [1.15, 2.76, -0.25], 0.012);
  for (const x of [0.99, 1.31]) rod(root, iron, [x, 2.78, -0.2], [x, 2.66, -0.2], 0.006);
  box(root, std("#ffffff", { map: sign, roughness: 0.6 }), 0.44, 0.4, 0.04, [1.15, 2.47, -0.2]); rod(root, iron, [0.95, 2.78, -0.2], [1.35, 2.78, -0.2], 0.012);
  wbox(root, sill, 1.8, 0.12, 0.26, [0, 0.69, F + 0.04]); wbox(root, sill, 1.84, 0.22, 0.14, [0, 2.41, F + 0.02]);
  for (const [w, h, x, y] of [[1.5, 0.07, 0, 2.265], [1.5, 0.07, 0, 0.785], [0.07, 1.55, -0.715, 1.525], [0.07, 1.55, 0.715, 1.525]]) box(root, woodD, w, h, 0.16, [x, y, F - 0.08]);
  for (const x of [-0.41, 0.41]) box(root, woodD, 0.028, 1.45, 0.04, [x, 1.525, F - 0.08]);
  box(root, woodD, 1.42, 0.028, 0.04, [0, 1.98, F - 0.08]);
  for (const s of [-1, 1]) { wbox(root, paint, 0.36, 1.55, 0.05, [s * 1.02, 1.52, F + 0.03], { tile: 0.6, turn: true }); for (const y of [1.0, 2.05]) box(root, iron, 0.32, 0.045, 0.02, [s * 1.02, y, F + 0.065]); }
  const plaster = tex(512, 512, (g, r) => {
    g.fillStyle = "#c98f55"; g.fillRect(0, 0, 512, 512);
    for (let i = 0; i < 2600; i++) { g.fillStyle = r() < 0.5 ? "rgba(90,45,10,0.07)" : "rgba(255,230,180,0.08)"; g.beginPath(); g.arc(r() * 512, r() * 512, 2 + r() * 12, 0, 7); g.fill(); }
  }, 8, true);
  const wallM = std("#ffffff", { map: plaster, roughness: 0.95 });
  const BZ = -3.25;
  wbox(root, std("#ffffff", { map: boards(63, [156, 104, 66], 7), roughness: 0.6 }), 4.0, 0.05, 2.45, [0, -0.02, (BZ + F - T) / 2], { tile: 1.8 });
  wbox(root, wallM, 4.0, 2.85, 0.1, [0, 1.42, BZ - 0.05], { tile: 1.6 });
  for (const s of [-1, 1]) wbox(root, wallM, 0.1, 2.85, 2.45, [s * 1.9, 1.42, (BZ + F - T) / 2], { tile: 1.6 });
  wbox(root, woodD, 4.0, 0.1, 2.45, [0, 2.84, (BZ + F - T) / 2]);
  for (const z of [-1.5, -2.55]) wbox(root, woodD, 4.0, 0.16, 0.14, [0, 2.72, z]);
  wbox(root, wood, 3.8, 0.95, 0.04, [0, 0.475, BZ + 0.02], { tile: 0.9, turn: true }); wbox(root, woodD, 3.8, 0.07, 0.08, [0, 0.97, BZ + 0.04]);
  const red = std("#a2342c", { roughness: 0.9, side: THREE.DoubleSide });
  for (const s of [-1, 1]) {
    const g = new THREE.PlaneGeometry(0.3, 1.6, 24, 30), p = g.attributes.position as THREE.BufferAttribute;
    for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), k = 1 - 0.55 * Math.exp(-(((y + 0.25) / 0.28) ** 2)); p.setXYZ(i, (x + s * 0.15) * k - s * 0.15, y, 0.035 * Math.sin(x * 62)); }
    g.computeVertexNormals(); put(root, g, red, [s * 0.83, 1.55, F - T - 0.06]);
    box(root, brass, 0.14, 0.05, 0.06, [s * 0.75, 1.3, F - T - 0.05]);
  }
  rod(root, brass, [-1.05, 2.38, F - T - 0.06], [1.05, 2.38, F - T - 0.06], 0.015);
  const [tx, ty, tz] = INN.table;
  cyl(root, wood, 0.48, 0.48, 0.06, [tx, ty, tz], {}, 40); cyl(root, woodD, 0.06, 0.08, ty, [tx, ty / 2, tz]); cyl(root, woodD, 0.24, 0.28, 0.06, [tx, 0.03, tz]);
  const bottle = [[0.001, 0], [0.075, 0], [0.08, 0.03], [0.08, 0.19], [0.06, 0.24], [0.027, 0.29], [0.025, 0.37], [0.032, 0.385], [0.001, 0.39]].map(([a, b]) => new THREE.Vector2(a, b));
  put(root, new THREE.LatheGeometry(bottle, 28), std("#2e8a52", { roughness: 0.08, metalness: 0.3, emissive: "#0c2a16" }), [INN.bottle[0], ty + 0.03, INN.bottle[2]]);
  cyl(root, std("#8f949c", { metalness: 0.8, roughness: 0.35 }), 0.055, 0.05, 0.13, [tx - 0.17, ty + 0.095, tz + 0.12]); put(root, new THREE.TorusGeometry(0.04, 0.011, 8, 20), iron, [tx - 0.235, ty + 0.095, tz + 0.12]);
  cyl(root, std("#e8e0cc", { roughness: 0.4 }), 0.12, 0.1, 0.02, [tx + 0.14, ty + 0.04, tz + 0.2]); put(root, new THREE.SphereGeometry(0.07, 16, 10), std("#c58a40"), [tx + 0.14, ty + 0.07, tz + 0.2]).scale.set(1.2, 0.6, 0.9);
  const chair = new THREE.Group(); chair.position.set(-1.45, 0, -2.0); chair.rotation.y = Math.PI / 2; root.add(chair);
  box(chair, wood, 0.44, 0.05, 0.42, [0, 0.46, 0]); for (const x of [-0.18, 0.18]) for (const z of [-0.17, 0.17]) box(chair, woodD, 0.05, 0.46, 0.05, [x, 0.23, z]);
  for (const x of [-0.18, 0.18]) box(chair, woodD, 0.05, 0.56, 0.05, [x, 0.76, -0.17]); for (const y of [0.74, 0.96]) box(chair, wood, 0.4, 0.09, 0.03, [0, y, -0.17]);
  for (const y of [1.42, 1.94]) {
    wbox(root, woodD, 1.5, 0.05, 0.24, [0.7, y, BZ + 0.13]);
    for (const x of [0.05, 1.35]) rod(root, iron, [x, y - 0.2, BZ + 0.01], [x, y - 0.02, BZ + 0.2], 0.012);
  }
  const rimM = std("#3d6b98", { roughness: 0.35 });
  for (const x of [0.2, 0.55, 0.9]) put(root, new THREE.TorusGeometry(0.135, 0.014, 8, 32), rimM, [x, 2.12, BZ + 0.07], { rx: -0.1 });
  const crock = std("#b9ab8e", { roughness: 0.35 }), blue = std("#3d6b98", { roughness: 0.35 }), amber = std("#a8641e", { roughness: 0.1, metalness: 0.3 }), green = std("#2f7a4c", { roughness: 0.1, metalness: 0.3 });
  [crock, blue, amber, green, crock, amber].forEach((m, i) => put(root, new THREE.LatheGeometry(bottle, 20), m, [0.1 + i * 0.1 + (i > 2 ? 0.5 : 0), 1.445, BZ + 0.12]).scale.setScalar(0.75 + (i % 3) * 0.1));
  for (const x of [0.2, 0.55, 0.9]) put(root, new THREE.CircleGeometry(0.15, 32), x === 0.55 ? blue : crock, [x, 2.12, BZ + 0.05], { rx: -0.1 });
  for (const x of [1.15, 1.32]) cyl(root, blue, 0.055, 0.05, 0.14, [x, 2.035, BZ + 0.13]);
  barrel(root, wood, iron, 1.45, 0, -2.75, 1.1);
  const pic = tex(256, 192, (g) => { g.fillStyle = "#e7c98f"; g.fillRect(0, 0, 256, 192); g.fillStyle = "#2f5a80"; g.fillRect(0, 125, 256, 67); g.fillStyle = "#4a2a1c"; g.beginPath(); g.moveTo(60, 122); g.lineTo(200, 122); g.lineTo(178, 148); g.lineTo(80, 148); g.fill(); g.fillStyle = "#fff6e0"; for (const x of [95, 140]) { g.beginPath(); g.moveTo(x, 36); g.quadraticCurveTo(x + 46, 72, x, 114); g.fill(); g.fillStyle = "#4a2a1c"; g.fillRect(x - 3, 30, 4, 94); g.fillStyle = "#fff6e0"; } });
  box(root, brass, 0.72, 0.55, 0.04, [-0.85, 1.7, BZ + 0.03]); put(root, new THREE.PlaneGeometry(0.64, 0.47), std("#ffffff", { map: pic, roughness: 0.6 }), [-0.85, 1.7, BZ + 0.055]);
  const [lx, ly, lz] = INN.lamp;
  rod(root, iron, [lx, 2.8, lz], [lx, ly + 0.14, lz], 0.008);
  cyl(root, brass, 0.04, 0.16, 0.1, [lx, ly + 0.1, lz], { cast: false }, 24); cyl(root, brass, 0.08, 0.06, 0.06, [lx, ly - 0.14, lz], { cast: false });
  const flame = put(root, new THREE.SphereGeometry(0.075, 18, 14), glowMat("#ffcf80", 3), [lx, ly - 0.03, lz], { cast: false }); flame.scale.y = 1.3; flame.userData.live = true;
  const setts = masonry(61, [138, 130, 140], "#33303c", 9, 9);
  const quayM = std("#ffffff", { map: setts, bumpMap: setts, bumpScale: 2.5, roughness: 0.7 });
  wbox(root, quayM, 40, 0.3, QUAY_EDGE - F + 0.02, [0, -0.16, (QUAY_EDGE + F) / 2 - 0.01], { tile: 2.0 });
  for (const s of [-1, 1]) wbox(root, quayM, 18, 0.3, 3.6, [s * 11, -0.165, -2.4], { tile: 2.0 });
  const blocks = masonry(65, [128, 122, 128], "#24222c", 3, 6);
  wbox(root, std("#ffffff", { map: blocks, bumpMap: blocks, bumpScale: 3, roughness: 0.75 }), 40, 1.6, 0.25, [0, -1.08, QUAY_EDGE - 0.14], { tile: 1.8 });
  for (let x = -19; x < 20; x += 1.25) wbox(root, sill, 1.22, 0.1, 0.34, [x, -0.04, QUAY_EDGE - 0.14], { tile: 1 });
  for (const x of [2.5, 5.6, 8.8]) for (const s of [-1, 1]) cyl(root, woodD, 0.13, 0.15, 1.5, [s * x, -0.75, QUAY_EDGE + 0.1]);
  for (const [x, z] of [[INN.post[0], INN.post[2]], [3.3, 2.5]]) {
    cyl(root, woodD, 0.13, 0.16, 0.62, [x, 0.31, z]); cyl(root, iron, 0.17, 0.15, 0.1, [x, 0.65, z]);
    for (const y of [0.3, 0.36, 0.42]) put(root, new THREE.TorusGeometry(0.165, 0.03, 8, 28), rope, [x, y, z], { rx: Math.PI / 2 });
  }
  coil(root, rope, -2.4, 0, 2.1, 0.24);
  barrel(root, wood, iron, -2.85, 0, -0.2, 1.1); barrel(root, wood, iron, -3.45, 0, 0.05, 0.95); barrel(root, wood, iron, 3.75, 0, -0.15, 1.05);
  for (const [x, y, s] of [[3.05, 0, 0.55], [3.1, 0.55, 0.36]]) { wbox(root, wood, s, s, s, [x, y + s / 2, -0.3], { tile: 0.7 }); for (const dx of [-s / 2 + 0.03, s / 2 - 0.03]) box(root, woodD, 0.06, s + 0.02, s + 0.02, [x + dx, y + s / 2, -0.3]); }
  rod(root, iron, [2.78, 2.1, F], [2.78, 2.1, F + 0.22], 0.015);
  cyl(root, iron, 0.02, 0.1, 0.07, [2.78, 2.07, F + 0.22], {}, 6); box(root, glowMat("#ffb45a", 0.9), 0.1, 0.15, 0.1, [2.78, 1.95, F + 0.22]); cyl(root, iron, 0.07, 0.05, 0.04, [2.78, 1.86, F + 0.22], {}, 6);
  const house = (x: number, w: number, h: number, z: number, m: THREE.Material, pitch: number) => {
    wbox(root, m, w, h, 3, [x, h / 2, z - 1.5], { tile: 1.5 });
    const a = Math.atan2(pitch, w / 2), l = Math.hypot(w / 2, pitch) + 0.2;
    for (const s of [-1, 1]) wbox(root, slate, l, 0.14, 3.3, [x + (s * w) / 4, h + pitch / 2 - 0.02, z - 1.5], { rz: -s * a, tile: 1.6 });
    const sh = new THREE.Shape(); sh.moveTo(-w / 2, 0); sh.lineTo(0, pitch); sh.lineTo(w / 2, 0); sh.lineTo(-w / 2, 0);
    put(root, new THREE.ExtrudeGeometry(sh, { depth: 0.1, bevelEnabled: true, bevelSegments: 1, bevelSize: 0, bevelThickness: 0 }), m, [x, h, z - 0.12]);
    for (let y = 1.4; y < h - 0.6; y += 1.7) for (let dx = -w / 2 + 0.8; dx < w / 2 - 0.4; dx += 1.3) darkWindow(x + dx, y, 0.6, 0.95, z, false);
  };
  house(-5.6, 4.4, 4.2, -0.95, brickR, 1.3); house(5.5, 4.2, 4.8, -0.9, brickL, 1.5); house(-10.6, 5.2, 5.6, -1.4, brickL, 1.7); house(10.4, 5.0, 3.8, -1.3, brickR, 1.4);
  house(-16, 5, 4, -1.0, brickR, 1.2); house(15.8, 5, 5.2, -1.2, brickL, 1.6);
  const hill = std("#1a2447", { roughness: 1 });
  for (const [x, y, z, sx, sy] of [[-30, -1, -55, 34, 11], [22, -1, -65, 40, 15], [75, -1, -40, 40, 9], [-80, -1, -30, 38, 12]]) { const m = put(root, new THREE.SphereGeometry(1, 32, 20), hill, [x, y, z], { cast: false }); m.scale.set(sx, sy, 8); }
  for (let i = 0; i < 26; i++) { const x = -26 + i * 2.1 + Math.sin(i * 7.3), h = 2.5 + 2.4 * Math.abs(Math.sin(i * 3.7)); wbox(root, hill, 1.7, h, 1.5, [x, h / 2, -13 - (i % 3) * 2], { cast: false }); const r = put(root, new THREE.ConeGeometry(1.3, 1.1, 4), hill, [x, h + 0.5, -13 - (i % 3) * 2], { ry: Math.PI / 4, cast: false }); r.receiveShadow = false; }
  bake(root);
  const glowT = softTex("rgba(255,175,80,0.55)", "rgba(255,120,30,0)");
  const glow = (x: number, y: number, z: number, s: number, o: number) => { const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowT, blending: THREE.AdditiveBlending, depthWrite: false, transparent: true, opacity: o })); sp.position.set(x, y, z); sp.scale.setScalar(s); root.add(sp); return sp; };
  const glows = [glow(lx, ly, lz + 0.05, 1.0, 0.8), glow(0, 1.5, F + 0.2, 3.0, 0.2), glow(2.78, 1.95, F + 0.32, 0.6, 0.7)];
  const streakT = tex(256, 1024, (g, r) => {
    for (let i = 0; i < 230; i++) {
      const v = r(), w = (14 + r() * 62) * (1 - v * 0.55), x = 128 + (r() - 0.5) * (110 + v * 110) - w / 2;
      const gr = g.createLinearGradient(x, 0, x + w, 0); gr.addColorStop(0, "rgba(255,170,70,0)"); gr.addColorStop(0.5, `rgba(255,${160 + r() * 60 | 0},80,${(0.2 + r() * 0.8) * (1 - v * 0.8)})`); gr.addColorStop(1, "rgba(255,170,70,0)");
      g.fillStyle = gr; g.beginPath(); g.ellipse(x + w / 2, v * 1020, w / 2, 1.5 + r() * 2.5, 0, 0, 7); g.fill();
    }
  }, 17);
  const streakM = new THREE.MeshBasicMaterial({ map: streakT, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, toneMapped: false });
  const streaks = [0, 1].map((i) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(2.4, 13).rotateX(-Math.PI / 2), i ? streakM.clone() : streakM); m.position.set(0, WATER_Y + 0.12 + i * 0.01, QUAY_EDGE + 6.6); m.renderOrder = 3; root.add(m); return m; });
  return { root, flame, glows, streaks };
};
