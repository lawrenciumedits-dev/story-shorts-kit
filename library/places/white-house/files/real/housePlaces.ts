import * as THREE from "three";
import { rng } from "../../../../engine/paint";
import { put, cyl, rod, softTex } from "../../../../real/scene";
import { V3, std, bake, extrude, clamp01 } from "./seaUtil";
import { slab, group, flat, boards, speckle, plaster, crown, tree, leafMats, flowers, tufts, picket, windowUnit } from "./houseBits";
import { paints, greenDoor, DW, DH } from "./houseLock";
const prism = (p: THREE.Object3D, m: THREE.Material, pts: [number, number][], depth: number, pos: V3, ry = 0) => {
  const s = new THREE.Shape(); pts.forEach(([x, y], i) => (i ? s.lineTo(x, y) : s.moveTo(x, y))); s.closePath();
  return put(p, extrude(s, depth), m, pos, { ry });
};
const roofTex = (base: string, seed: number) => std("#ffffff", { map: boards(base, seed), roughness: 0.75 });
const slope = (p: THREE.Object3D, m: THREE.Material, x0: number, x1: number, y0: number, z0: number, y1: number, z1: number) => {
  const len = Math.hypot(y1 - y0, z1 - z0);
  slab(p, m, x1 - x0, len, 0.09, [(x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2], { rx: Math.atan2(z1 - z0, y1 - y0) });
};
export const buildFront = () => {
  const g = new THREE.Group(), P = paints();
  const glass = std("#6f9cc6", { roughness: 0.1, metalness: 0.45 }), roof = roofTex("#5a6b80", 81), leaves = leafMats(["#3f8f45", "#59a84a", "#86bf55"]), bark = std("#6b4a32");
  const stone = std("#ffffff", { map: speckle("#b9b2a6", "#8a8278", "#ddd6ca", 82), roughness: 0.95 });
  const F = -9, Y = 0.36;
  for (const s of [-1, 1]) slab(g, P.board, 3.9 - DW / 2, 5.9, 3.2, [s * (DW / 2 + (3.9 - DW / 2) / 2), 2.95, F - 1.62]);
  slab(g, P.board, DW, 5.9 - Y - DH, 3.2, [0, (5.9 + Y + DH) / 2, F - 1.62]);
  slab(g, P.board, DW, Y - 0.02, 3.2, [0, (Y - 0.02) / 2, F - 1.62]);
  const hall = std("#ffd994", { map: plaster("#ffd994", 89), emissive: "#8a5a20", emissiveIntensity: 0.25 });
  slab(g, hall, DW, DH, 0.05, [0, Y + DH / 2, F - 1.5], { cast: false });
  for (const s of [-1, 1]) slab(g, hall, 0.02, DH, 1.5, [s * (DW / 2 - 0.012), Y + DH / 2, F - 0.77], { cast: false });
  slab(g, std("#b9804a", { emissive: "#3a2008" }), DW, 0.03, 1.5, [0, Y - 0.005, F - 0.77], { cast: false });
  slab(g, std("#8a5630"), 0.32, 0.05, 0.04, [0, Y + 1.7, F - 1.45]);
  for (const x of [-3.9, 3.9]) slab(g, P.white, 0.16, 5.9, 0.16, [x, 2.95, F]);
  slab(g, P.white, 8.0, 0.24, 0.16, [0, 5.82, F + 0.02]);
  slope(g, roof, -4.25, 4.25, 5.85, F + 0.45, 7.75, F - 1.65);
  slope(g, roof, -4.25, 4.25, 7.75, F - 1.65, 5.85, F - 3.7);
  for (const s of [-1, 1]) prism(g, P.board, [[-1.6, 0], [1.6, 0], [0, 1.75]], 0.08, [s * 3.86 - 0.04, 5.9, F - 1.62], Math.PI / 2);
  prism(g, P.board, [[-1.5, 0], [1.5, 0], [0, 1.25]], 0.1, [0, 5.9, F + 0.3]);
  for (const s of [-1, 1]) { const a = Math.atan2(1.25, 1.5); slab(g, roof, Math.hypot(1.5, 1.25) + 0.25, 0.09, 1.7, [s * 0.77, 6.56, F - 0.35], { rz: -s * a }); slab(g, P.white, Math.hypot(1.5, 1.25) + 0.2, 0.14, 0.12, [s * 0.75, 6.52, F + 0.46], { rz: -s * a }); }
  cyl(g, P.white, 0.34, 0.34, 0.06, [0, 6.42, F + 0.42], { rx: Math.PI / 2 }, 32); cyl(g, glass, 0.26, 0.26, 0.07, [0, 6.42, F + 0.43], { rx: Math.PI / 2 }, 32);
  for (const x of [-2.7, 2.9]) { slab(g, std("#a8503c", { roughness: 0.9 }), 0.55, 1.6, 0.55, [x, 7.4, F - 1.9]); slab(g, stone, 0.68, 0.14, 0.68, [x, 8.25, F - 1.9]); }
  for (const x of [-2.45, 0, 2.45]) windowUnit(g, { glass, frame: P.white, shutter: P.green }, x, 4.45, F, 0.74, 1.3);
  for (const x of [-2.45, 2.45]) windowUnit(g, { glass, frame: P.white, shutter: P.green }, x, 1.75, F, 0.74, 1.45);
  const deck = std("#ffffff", { map: boards("#a9a7a2", 83, true), roughness: 0.6 });
  slab(g, stone, 8.4, Y - 0.08, 1.55, [0, (Y - 0.08) / 2, F + 0.77]); slab(g, deck, 8.6, 0.09, 1.65, [0, Y - 0.045, F + 0.82]);
  for (let i = 1; i <= 2; i++) slab(g, deck, 2.3, Y - i * 0.12, 0.32, [0, (Y - i * 0.12) / 2, F + 1.62 + (i - 1) * 0.3]);
  for (const x of [-4.05, -1.4, 1.4, 4.05]) { cyl(g, P.white, 0.095, 0.115, 2.75, [x, Y + 1.37, F + 1.45], {}, 24); slab(g, P.white, 0.28, 0.12, 0.28, [x, Y + 0.06, F + 1.45]); slab(g, P.white, 0.3, 0.12, 0.3, [x, Y + 2.7, F + 1.45]); }
  for (const [a, b] of [[-4.0, -1.45], [1.45, 4.0]]) { slab(g, P.white, b - a, 0.07, 0.09, [(a + b) / 2, Y + 0.78, F + 1.45]); for (let x = a + 0.14; x < b - 0.05; x += 0.16) cyl(g, P.white, 0.022, 0.022, 0.74, [x, Y + 0.39, F + 1.45], {}, 8); }
  slab(g, P.white, 8.7, 0.24, 1.75, [0, Y + 2.88, F + 0.82]);
  slope(g, roof, -4.5, 4.5, Y + 3.0, F + 1.85, Y + 3.42, F);
  for (const s of [-1, 1]) slab(g, P.white, 0.13, DH + 0.12, 0.2, [s * (DW / 2 + 0.065), Y + DH / 2 + 0.06, F + 0.05]);
  slab(g, P.white, DW + 0.4, 0.14, 0.24, [0, Y + DH + 0.08, F + 0.07]);
  const door = greenDoor(g, P, [0, Y, F + 0.005]);
  slab(g, std("#ffffff", { map: speckle("#d9c39a", "#a98f66", "#f3e3c0", 84, 9000, 3), roughness: 1 }), 1.5, 0.02, 14.6 + 3, [0, 0.008, -7.0 + 8.8], { cast: false }, 1.2);
  const R = rng(85);
  for (let z = -6.9; z < 9; z += 0.34) for (const s of [-1, 1]) put(g, new THREE.IcosahedronGeometry(0.075, 1), stone, [s * (0.8 + R() * 0.03), 0.02, z + R() * 0.1], { ry: R() * 6 }).scale.set(1, 0.7, 1.4);
  for (const s of [-1, 1]) { picket(g, P.white, [s * 1.25, -4.6], [s * 7.2, -4.6]); picket(g, P.white, [s * 7.2, -4.6], [s * 7.2, 8]); flowers(g, leaves[0], s < 0 ? -5.4 : 1.4, s < 0 ? -1.4 : 5.4, -4.3, 86 + s); }
  for (const s of [-1, 1]) {
    for (let i = 0; i < 4; i++) crown(g, leaves, [s * (1.75 + i * 0.75), 0.3, F + 2.05], 0.34, 87 + i + (s > 0 ? 4 : 0));
    flowers(g, leaves[1], s < 0 ? -4.4 : 1.35, s < 0 ? -1.35 : 4.4, F + 2.5, 95 + s);
    tree(g, leaves, bark, s * 6.3, -7.5, 4.2, 1.7, 100 + s);
    tree(g, leaves, bark, s * 7.4, -12.5, 6.2, 2.4, 103 + s);
    tree(g, leaves, bark, s * 9, -1.5, 4.6, 1.9, 106 + s);
    for (let i = 0; i < 4; i++) crown(g, leaves, [s * (7.9 + R() * 0.5), 0.55, -3.2 + i * 2.9], 0.75, 110 + i);
  }
  for (let x = -26; x <= 26; x += 3.1) tree(g, leaves, bark, x + R() * 1.4, -17 - R() * 5, 4.5 + R() * 3, 2.2 + R(), 120 + Math.round(x + 26));
  tufts(g, "#6fae3e", 2600, -7, 7, -6.8, 9, 88, (x) => Math.abs(x) < 0.92);
  bake(g);
  return { g, apply: (open: number) => { door.leaf.rotation.y = clamp01(open) * 1.75; } };
};
export const buildCabin = () => {
  const g = new THREE.Group(), P = paints(), R = rng(131);
  const glass = std("#3b4f86", { roughness: 0.15, metalness: 0.45 }), roof = roofTex("#4a4a63", 132), leaves = leafMats(["#2f6b4a", "#3f7d4c", "#2a5a46"]), bark = std("#4c3a34");
  slab(g, P.board, 6.4, 5.9, 5, [-4.8, 2.95, -3.5]);
  slab(g, P.white, 0.17, 5.9, 0.17, [-1.6, 2.95, -1.0]); slab(g, P.white, 6.6, 0.24, 0.16, [-4.75, 5.8, -0.98]);
  slope(g, roof, -8.2, -1.3, 5.9, -0.6, 7.8, -3.5); slope(g, roof, -8.2, -1.3, 7.8, -3.5, 5.9, -6.4);
  slab(g, std("#8d877f", { roughness: 1 }), 6.5, 0.3, 5.1, [-4.8, 0.15, -3.5]);
  for (const [x, y] of [[-2.55, 1.6], [-4.4, 1.6], [-2.55, 4.3], [-4.4, 4.3]] as const) windowUnit(g, { glass, frame: P.white, shutter: P.green }, x, y, -1.0, 0.68, 1.2);
  rod(g, P.white, [-1.66, 5.7, -0.9], [-1.66, 0.1, -0.9], 0.04);
  const rough = std("#ffffff", { map: boards("#8a6a4c", 133, true), roughness: 1 }), roughD = std("#5c4230", { roughness: 1 });
  const front = (x0: number, x1: number, y0: number, y1: number) => slab(g, rough, x1 - x0, y1 - y0, 0.1, [(x0 + x1) / 2, (y0 + y1) / 2, -3.05]);
  front(-0.45, 0.02, 0, 2.15); front(0.02, 0.52, 0, 0.92); front(0.02, 0.52, 1.44, 2.15); front(0.52, 0.9, 0, 2.15); front(0.9, 1.6, 1.78, 2.15); front(1.6, 2.45, 0, 2.15);
  for (const x of [-0.42, 2.42]) slab(g, rough, 0.1, 2.15, 1.75, [x, 1.075, -3.95]);
  slab(g, rough, 2.9, 2.15, 0.1, [1.0, 1.075, -4.82]);
  slab(g, roughD, 2.8, 0.06, 1.75, [1.0, 0.0, -3.95]);
  for (const x of [-0.45, 0.9, 1.6, 2.45]) slab(g, roughD, 0.09, x === 0.9 || x === 1.6 ? 1.84 : 2.2, 0.06, [x, x === 0.9 || x === 1.6 ? 0.92 : 1.1, -2.98]);
  slab(g, roughD, 0.82, 0.1, 0.08, [1.25, 1.83, -2.98]);
  slope(g, roof, -0.75, 2.75, 2.12, -2.68, 2.95, -3.93); slope(g, roof, -0.75, 2.75, 2.95, -3.93, 2.12, -5.18);
  for (const x of [-0.45, 2.41]) prism(g, rough, [[-0.95, 0], [0.95, 0], [0, 0.66]], 0.08, [x, 2.13, -3.93], Math.PI / 2);
  slab(g, std("#77685f", { roughness: 1 }), 0.3, 0.8, 0.3, [1.95, 2.9, -4.3]);
  const leaf = group(g, 1.6, 0, -3.08); leaf.rotation.y = -1.85;
  slab(leaf, rough, 0.68, 1.74, 0.05, [-0.34, 0.88, 0]); for (const y of [0.35, 1.4]) slab(leaf, roughD, 0.66, 0.09, 0.07, [-0.34, y, 0]);
  put(leaf, new THREE.TorusGeometry(0.035, 0.009, 8, 20), std("#2c2c33", { metalness: 0.7 }), [-0.6, 0.9, 0.04]);
  for (const [w, h, x, y] of [[0.6, 0.06, 0.27, 0.9], [0.6, 0.06, 0.27, 1.46], [0.05, 0.6, 0.0, 1.18], [0.05, 0.6, 0.54, 1.18], [0.025, 0.52, 0.38, 1.18], [0.52, 0.025, 0.27, 1.28]] as const) slab(g, roughD, w, h, 0.07, [x, y, -2.98]);
  slab(g, roughD, 0.66, 0.05, 0.2, [0.27, 0.9, -3.0]);
  cyl(g, std("#f4e6c4", { emissive: "#7a5a28" }), 0.022, 0.024, 0.13, [0.18, 0.99, -2.98], {}, 12);
  const flame = put(g, new THREE.SphereGeometry(0.022, 14, 10), flat("#ffd27a", 3), [0.18, 1.09, -2.98], { cast: false }); flame.userData.live = true;
  const haloT = softTex("rgba(255,180,80,0.7)", "rgba(255,120,30,0)");
  const halo = new THREE.Sprite(new THREE.SpriteMaterial({ map: haloT, blending: THREE.AdditiveBlending, depthWrite: false, transparent: true })); halo.position.set(0.18, 1.09, -2.9); halo.scale.setScalar(0.5); g.add(halo);
  const candle = new THREE.PointLight("#ff9a3c", 2, 4.5, 1.5); candle.position.set(0.3, 1.15, -3.25); g.add(candle);
  const spill = new THREE.PointLight("#ff9a3c", 0.7, 3.5, 1.6); spill.position.set(0.3, 1.2, -2.6); g.add(spill);
  const inside = new THREE.PointLight("#e88a50", 1.6, 2.6, 1.4); inside.position.set(1.5, 1.6, -4.1); g.add(inside);
  cyl(g, roughD, 0.16, 0.16, 0.05, [0.5, 0.42, -4.3]); for (const x of [0.4, 0.6]) cyl(g, roughD, 0.02, 0.02, 0.42, [x, 0.21, -4.3]);
  slab(g, std("#8a4a52", { roughness: 1 }), 0.9, 0.24, 0.5, [1.85, 0.25, -4.45]); slab(g, roughD, 0.95, 0.14, 0.55, [1.85, 0.07, -4.45]);
  const stone = std("#77726a", { roughness: 1 });
  for (let i = 0; i < 6; i++) put(g, new THREE.CylinderGeometry(0.2, 0.22, 0.04, 10), stone, [1.25 - i * 0.18 + (i % 2) * 0.12, 0.015, -2.55 + i * 0.5], { ry: i });
  put(g, new THREE.LatheGeometry([[0.001, 0], [0.24, 0], [0.3, 0.3], [0.24, 0.65], [0.001, 0.65]].map(([a, b]) => new THREE.Vector2(a, b)), 24), std("#6e5038"), [2.75, 0, -2.85]);
  for (let i = 0; i < 9; i++) cyl(g, bark, 0.085, 0.085, 0.7, [3.45 + (i % 4) * 0.17 + Math.floor(i / 4) * 0.085, 0.09 + Math.floor(i / 4) * 0.15, -3.4], { rx: Math.PI / 2 }, 12);
  picket(g, std("#b9b3c4", { roughness: 0.8 }), [2.9, -5.5], [9, -5.5]); picket(g, std("#b9b3c4", { roughness: 0.8 }), [4.6, -5.5], [4.6, 7]);
  for (let i = 0; i < 4; i++) crown(g, leaves, [-1.25 + i * 0.05, 0.2, -1.55 - i * 0.75], 0.26, 140 + i);
  tree(g, leaves, bark, 4.6, -6.6, 3.6, 1.3, 141); tree(g, leaves, bark, 6.2, -1.0, 3.6, 1.4, 142); tree(g, leaves, bark, -2.4, -11, 3.8, 1.4, 143);
  for (let x = -24; x <= 26; x += 2.7) tree(g, leaves, bark, x + R() * 1.2, -15 - R() * 7, 1.9 + R() * 1.8, 1.3 + R() * 0.8, 150 + Math.round(x + 24));
  flowers(g, leaves[1], -0.4, 0.75, -2.8, 144);
  tufts(g, "#4f8a52", 3200, -1.5, 5, -6, 7, 145, (x, z) => (z < -2.9 && x > -0.5 && x < 2.5) || (Math.abs(x - (1.25 - (z + 2.55) * 0.36)) < 0.28 && z > -2.8 && z < 0.5));
  bake(g);
  const star = new THREE.Sprite(new THREE.SpriteMaterial({ map: softTex("rgba(255,255,255,1)", "rgba(190,210,255,0)"), blending: THREE.AdditiveBlending, depthWrite: false, transparent: true, fog: false, toneMapped: false }));
  star.material.color.setScalar(4); star.position.set(13, 31, -90); star.scale.setScalar(1.5); g.add(star);
  const apply = (v: number, T: number) => {
    const k = clamp01(v), flick = 1 + 0.08 * Math.sin(T * 9.7) + 0.05 * Math.sin(T * 23.1);
    flame.visible = k > 0.01; flame.scale.set(1, 1.8 * flick, 1); halo.material.opacity = Math.min(1, k * flick * 0.85);
    candle.intensity = 2.6 * k * flick; spill.intensity = 0.9 * k * flick;
  };
  return { g, apply };
};
