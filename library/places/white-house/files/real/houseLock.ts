import * as THREE from "three";
import { put, cyl, rod } from "../../../../real/scene";
import { CARD_LAYER } from "../../../../real/pipeline";
import { drawHat } from "../film/hat";
import { K } from "../../../actor";
import { V3, tex, std, extrude, bake, clamp01 } from "./seaUtil";
import { slab, group, flat, clapboard, boards, speckle, plaster, windowUnit, flowers, crown, leafMats } from "./houseBits";
export const DW = 1.1, DH = 2.3, LOCK: V3 = [0.32, 1.05, 0], HOOK: V3 = [0, 1.75, -1.8];
export const paints = () => ({
  white: std("#f6f2e8", { roughness: 0.55 }),
  board: std("#ffffff", { map: clapboard("#f7f3e9", 51), roughness: 0.7 }),
  green: std("#2e8a52", { roughness: 0.42 }),
  greenDark: std("#1f6a3e", { roughness: 0.5 }),
  brass: std("#e0ac45", { metalness: 0.92, roughness: 0.26, emissive: "#2a1a03", envMapIntensity: 2 }),
});
export const greenDoor = (p: THREE.Object3D, P: ReturnType<typeof paints>, at: V3) => {
  const leaf = group(p, at[0] - DW / 2, at[1], at[2]); leaf.userData.live = true;
  const lx = DW / 2 + LOCK[0], mid = DW / 2;
  slab(leaf, P.green, DW - 0.008, DH - 0.008, 0.055, [mid, DH / 2, -0.028]);
  for (const [x, y, w, h] of [[-0.25, 1.76, 0.36, 0.76], [0.25, 1.76, 0.36, 0.76], [-0.25, 0.55, 0.36, 0.74], [0.25, 0.55, 0.36, 0.74]] as const) {
    for (const [ww, hh, dx, dy] of [[w, 0.04, 0, h / 2], [w, 0.04, 0, -h / 2], [0.04, h + 0.04, -w / 2, 0], [0.04, h + 0.04, w / 2, 0]] as const) slab(leaf, P.greenDark, ww, hh, 0.03, [mid + x + dx, y + dy, 0.006]);
    slab(leaf, P.green, w - 0.12, h - 0.12, 0.016, [mid + x, y, 0.006]);
  }
  const plate = new THREE.Shape(); plate.absarc(0, 0.13, 0.055, 0, Math.PI, false); plate.absarc(0, -0.035, 0.055, Math.PI, Math.PI * 2, false); plate.closePath();
  put(leaf, extrude(plate, 0.012, 24), P.brass, [lx, LOCK[1], -0.002]);
  cyl(leaf, P.brass, 0.014, 0.018, 0.05, [lx, LOCK[1] + 0.13, 0.03], { rx: Math.PI / 2 }, 14);
  put(leaf, new THREE.SphereGeometry(0.038, 24, 18), P.brass, [lx, LOCK[1] + 0.13, 0.07]);
  const black = flat("#120c06");
  put(leaf, new THREE.CircleGeometry(0.0125, 20), black, [lx, LOCK[1] + 0.006, 0.0108], { cast: false });
  slab(leaf, black, 0.01, 0.032, 0.002, [lx, LOCK[1] - 0.012, 0.0102], { cast: false });
  for (const y of [-0.06, 0.205]) put(leaf, new THREE.SphereGeometry(0.009, 10, 8), P.brass, [lx, LOCK[1] + y - 0.0, 0.012]);
  slab(leaf, P.brass, 0.34, 0.085, 0.014, [mid, 1.16, 0.006]); slab(leaf, black, 0.25, 0.022, 0.004, [mid, 1.16, 0.014]);
  bake(leaf);
  const key = group(leaf, lx, LOCK[1], 0); key.userData.live = true;
  cyl(key, P.brass, 0.0085, 0.0085, 0.15, [0, 0, 0.025], { rx: Math.PI / 2 }, 14);
  for (const z of [0.07, 0.09]) put(key, new THREE.TorusGeometry(0.011, 0.005, 8, 20), P.brass, [0, 0, z]);
  const bow = put(key, new THREE.TorusGeometry(0.031, 0.01, 10, 36), P.brass, [0, 0, 0.138], { ry: Math.PI / 2 }); bow.scale.set(1, 1.2, 1);
  for (const [z, h] of [[-0.035, 0.034], [-0.012, 0.024]] as const) slab(key, P.brass, 0.008, h, 0.014, [0, -h / 2, z]);
  const setKey = (v: number | undefined) => {
    const k = v ?? 0;
    key.visible = k > 0.001;
    key.position.z = (1 - clamp01(k)) * 0.17 + 0.0;
    key.rotation.z = -clamp01(k - 1) * Math.PI / 2;
  };
  setKey(0);
  return { leaf, setKey };
};
const hatOnHook = (p: THREE.Object3D) => {
  const [hx, hy, hz] = HOOK;
  const hat = group(p, hx, hy - 0.22, hz + 0.2); hat.userData.live = true;
  const PPU = 2, X0 = -250, Y0 = -170, BW = 500, BH = 250, TILT = 0.14;
  const paint = (shadow: boolean) => tex(BW * PPU, BH * PPU, (g) => {
    if (shadow) g.filter = "blur(14px)";
    g.setTransform(PPU, 0, 0, PPU, -X0 * PPU, -Y0 * PPU);
    drawHat(g, 0, 0);
    if (shadow) { g.setTransform(1, 0, 0, 1, 0, 0); g.filter = "none"; g.globalCompositeOperation = "source-in"; g.fillStyle = "#05020a"; g.fillRect(0, 0, BW * PPU, BH * PPU); }
  });
  const sheet = () => new THREE.PlaneGeometry(BW * K, BH * K).translate((X0 + BW / 2) * K, -(Y0 + BH / 2) * K, 0);
  const card = new THREE.Mesh(sheet(), new THREE.MeshBasicMaterial({ map: paint(false), transparent: true, alphaTest: 0.02 })); card.layers.set(CARD_LAYER); card.rotation.z = TILT; hat.add(card);
  const shade = new THREE.Mesh(sheet(), new THREE.MeshBasicMaterial({ map: paint(true), transparent: true, depthWrite: false, opacity: 0.45 }));
  shade.position.set(-0.05, -0.07, -0.17); shade.rotation.z = TILT; hat.add(shade);
  return hat;
};
export const buildLock = () => {
  const g = new THREE.Group(), P = paints(), W = DW / 2;
  const glow = std("#fff0c8", { emissive: "#ffc15a", emissiveIntensity: 0.85, roughness: 0.25 });
  const wall = (x0: number, x1: number, y0: number, y1: number) => slab(g, P.board, x1 - x0, y1 - y0, 0.1, [(x0 + x1) / 2, (y0 + y1) / 2, -0.07]);
  wall(-3.4, -W, 0, 3.05); wall(W, 3.4, 0, 3.05); wall(-W, W, DH, 3.05);
  for (const s of [-1, 1]) {
    slab(g, P.white, 0.11, DH + 0.1, 0.16, [s * (W + 0.055), (DH + 0.1) / 2, -0.05]);
    slab(g, glow, 0.16, 1.4, 0.02, [s * 0.76, 1.55, -0.015], { cast: false });
    for (const y of [0.85, 1.32, 1.78, 2.25]) slab(g, P.white, 0.2, 0.035, 0.05, [s * 0.76, y, 0]);
    for (const dx of [-0.09, 0.09]) slab(g, P.white, 0.035, 1.44, 0.05, [s * 0.76 + dx, 1.55, 0]);
    slab(g, P.white, 0.13, DH + 0.1, 0.1, [s * 0.95, (DH + 0.1) / 2, -0.01]);
  }
  slab(g, P.white, 2.16, 0.12, 0.18, [0, DH + 0.06, -0.01]);
  const fan = new THREE.Shape(); fan.moveTo(-0.62, 0); fan.absellipse(0, 0, 0.62, 0.36, Math.PI, 0, true); fan.closePath();
  put(g, extrude(fan, 0.015, 32), glow, [0, DH + 0.14, -0.03], { cast: false });
  put(g, new THREE.TorusGeometry(0.62, 0.035, 8, 48, Math.PI), P.white, [0, DH + 0.14, -0.005]).scale.y = 0.58;
  for (let i = 1; i < 6; i++) { const a = (i / 6) * Math.PI; rod(g, P.white, [0, DH + 0.14, 0], [Math.cos(a) * 0.62, DH + 0.14 + Math.sin(a) * 0.36, 0], 0.012); }
  for (const x of [-2.0, 2.0]) windowUnit(g, { glass: std("#7fa9cf", { roughness: 0.12, metalness: 0.4 }), frame: P.white, shutter: P.green }, x, 1.6, -0.02, 0.8, 1.35);
  const deck = std("#ffffff", { map: boards("#a9a7a2", 61, true), roughness: 0.6 });
  slab(g, deck, 6.8, 0.12, 2.6, [0, -0.06, 1.2]);
  slab(g, P.white, 6.8, 0.14, 0.1, [0, -0.11, 2.54]);
  for (let i = 1; i <= 2; i++) slab(g, deck, 2.4, 0.12, 0.34, [0, -0.06 - i * 0.12, 2.5 + i * 0.32]);
  slab(g, std("#e9f3f4", { roughness: 0.9 }), 7, 0.1, 1.9, [0, 3.1, 0.75], { cast: false });
  slab(g, P.white, 7, 0.22, 0.14, [0, 3.04, 0.5]);
  for (const s of [-1, 1]) {
    const x = s * 1.62;
    cyl(g, P.white, 0.085, 0.1, 2.85, [x, 1.46, 0.34], {}, 24);
    slab(g, P.white, 0.24, 0.1, 0.24, [x, 0.05, 0.34]); slab(g, P.white, 0.26, 0.1, 0.26, [x, 2.9, 0.34]);
    slab(g, P.white, 1.6, 0.06, 0.08, [s * 2.55, 0.82, 0.36]); slab(g, P.white, 1.6, 0.05, 0.05, [s * 2.55, 0.14, 0.36]);
    for (let bx = 1.82; bx < 3.35; bx += 0.14) cyl(g, P.white, 0.02, 0.02, 0.68, [s * bx, 0.48, 0.36], {}, 10);
  }
  slab(g, std("#ffffff", { map: speckle("#a8743f", "#6b4522", "#d9a96a", 8, 6000, 4), roughness: 1 }), 0.9, 0.015, 0.45, [0, 0.008, 0.32], {}, 0.8);
  const leaves = leafMats(["#3f8f45", "#67b04f"]), pot = std("#c8643c", { roughness: 0.8 });
  for (const s of [-1, 1]) {
    cyl(g, pot, 0.17, 0.12, 0.3, [s * 1.18, 0.15, 0.22], {}, 24); put(g, new THREE.TorusGeometry(0.17, 0.022, 8, 28), pot, [s * 1.18, 0.3, 0.22], { rx: Math.PI / 2 });
    crown(g, leaves, [s * 1.18, 0.46, 0.22], 0.17, s > 0 ? 5 : 2);
    flowers(g, leaves[1], s * 1.18 - 0.13, s * 1.18 + 0.13, 0.3, s > 0 ? 3 : 4, 0.36);
  }
  const lx = 1.22, ly = 1.95;
  rod(g, P.brass, [lx, ly + 0.2, -0.02], [lx, ly + 0.2, 0.12], 0.012);
  cyl(g, P.brass, 0.02, 0.09, 0.08, [lx, ly + 0.14, 0.12], {}, 6); cyl(g, P.brass, 0.065, 0.05, 0.03, [lx, ly - 0.1, 0.12], {}, 6);
  cyl(g, flat("#ffe2a0", 0.95), 0.052, 0.046, 0.19, [lx, ly + 0.005, 0.12], { cast: false }, 6);
  for (let i = 0; i < 6; i++) { const a = (i / 6) * Math.PI * 2; rod(g, P.brass, [lx + Math.cos(a) * 0.05, ly - 0.09, 0.12 + Math.sin(a) * 0.05], [lx + Math.cos(a) * 0.06, ly + 0.11, 0.12 + Math.sin(a) * 0.06], 0.005); }
  const hallWall = std("#ffffff", { map: plaster("#ffd994", 71), roughness: 0.95 });
  const wood = std("#ffffff", { map: boards("#b9804a", 72, true), roughness: 0.45 });
  const trim = std("#8a5630", { roughness: 0.55 });
  slab(g, wood, 2.1, 0.1, 1.8, [0, -0.047, -1.01], { cast: false });
  slab(g, hallWall, 2.1, 3, 0.1, [0, 1.5, HOOK[2] - 0.05], { cast: false }, 1.4);
  for (const s of [-1, 1]) { slab(g, hallWall, 0.1, 3, 1.75, [s * 1.0, 1.5, -0.98], { cast: false }, 1.4); slab(g, P.white, 0.04, 0.14, 1.75, [s * 0.93, 0.07, -0.98]); }
  slab(g, P.white, 2.1, 0.08, 1.8, [0, 2.8, -1.0], { cast: false });
  slab(g, P.white, 1.9, 0.14, 0.04, [0, 0.07, HOOK[2] + 0.02]);
  slab(g, std("#c7554a", { roughness: 1 }), 0.62, 0.012, 1.5, [0, 0.009, -1.02]); slab(g, std("#f0c56a", { roughness: 1 }), 0.46, 0.014, 1.36, [0, 0.01, -1.02]);
  slab(g, trim, 0.26, 0.04, 0.6, [0.82, 0.72, -1.3]); for (const z of [-1.55, -1.05]) slab(g, trim, 0.04, 0.72, 0.04, [0.74, 0.36, z]);
  cyl(g, std("#3d7fd6", { roughness: 0.3 }), 0.05, 0.07, 0.18, [0.8, 0.83, -1.3]); flowers(g, leaves[0], 0.74, 0.86, -1.3, 21, 0.9);
  slab(g, trim, 0.04, 0.56, 0.46, [0.935, 1.6, -1.25]); slab(g, std("#bfe0f2"), 0.042, 0.46, 0.36, [0.93, 1.6, -1.25]); crown(g, leaves, [0.9, 1.55, -1.25], 0.09, 7, false);
  const [hx, hy, hz] = HOOK;
  cyl(g, trim, 0.11, 0.11, 0.03, [hx, hy, hz + 0.02], { rx: Math.PI / 2 }, 28);
  cyl(g, P.brass, 0.05, 0.05, 0.025, [hx, hy, hz + 0.045], { rx: Math.PI / 2 }, 20);
  put(g, new THREE.TubeGeometry(new THREE.CatmullRomCurve3([new THREE.Vector3(hx, hy, hz + 0.04), new THREE.Vector3(hx, hy - 0.02, hz + 0.13), new THREE.Vector3(hx, hy + 0.01, hz + 0.18), new THREE.Vector3(hx, hy + 0.07, hz + 0.17)]), 20, 0.017, 10), P.brass, [0, 0, 0]);
  put(g, new THREE.SphereGeometry(0.027, 14, 10), P.brass, [hx, hy + 0.075, hz + 0.17]);
  const door = greenDoor(g, P, [0, 0, 0]);
  const hat = hatOnHook(g);
  bake(g);
  const apply = (open: number, key: number | undefined, hatHook: boolean) => {
    door.leaf.rotation.y = clamp01(open) * 1.75;
    door.setKey(key);
    hat.visible = hatHook;
  };
  return { g, apply };
};
