import * as THREE from "three";
import { rng, mesh, box, cyl, ball, toon, canvasTex } from "../../../../../toon/kit";
import { Set3 } from "./common";
import { V3, World } from "../../../../types";
import { Look } from "../night";
import { PAL, mats, group, bake } from "./camp-kit";
import { sky } from "./camp-sky";
import { stage, rbox, paint, card, halo, spot, c01 } from "./desk-kit";
import { banana, bamboo, bush, tree } from "./yard-plants";
import { town } from "./yard-town";
export const BUSH: V3 = [-1.75, 0, 0.9];
export const DOOR: V3 = [1.9, 0, -1.55];
export const STUMP: V3 = [0.55, 0.42, 0.6];
const DAY: Look = {
  cInf: 6, fog: ["#bfe4ff", 34, 210], ink: { color: "#0b0712", widthNear: 3.8, widthFar: 2.0, depthLo: 0.006, depthHi: 0.012, distNear: 5, distFar: 40 }, bloom: [0.15, 0.98],
  grade: { contrast: 1.07, sat: 1.12, vig: 0.5, shadow: [-0.01, -0.005, 0.02], light: [0.01, 0.005, -0.01], vigTint: [0.72, 0.72, 0.86] },
};
const groundTex = () => canvasTex(3072, 3072, (g) => {
  const k = 128; g.setTransform(k, 0, 0, k, 12 * k, 12 * k); const r = rng(31);
  g.fillStyle = "#6fc436"; g.fillRect(-12, -12, 24, 24);
  for (let i = 0; i < 240; i++) { g.fillStyle = ["#62b82e", "#7ed040", "#8ad846"][i % 3]; g.globalAlpha = 0.6; g.beginPath(); g.ellipse(-12 + r() * 24, -12 + r() * 24, 0.3 + r() * 0.7, 0.15 + r() * 0.35, 0, 0, 7); g.fill(); }
  g.globalAlpha = 1;
  const path = (w: number, col: string) => {
    g.strokeStyle = col; g.lineWidth = w; g.lineCap = "round"; g.lineJoin = "round";
    g.beginPath(); g.moveTo(-13, 3.0); g.bezierCurveTo(-5, 0.6, -2, 2.0, 0.3, 1.4); g.bezierCurveTo(2.5, 0.8, 5, 2.8, 13, 2.0); g.stroke();
    g.beginPath(); g.moveTo(0.1, 1.4); g.bezierCurveTo(1.6, 0.7, 1.9, -0.3, 1.9, -1.6); g.stroke();
    g.beginPath(); g.moveTo(0.3, 1.5); g.bezierCurveTo(-0.6, 2.8, 0.4, 5, 0, 13); g.stroke();
  };
  path(1.75, "#c89858"); path(1.55, "#eec684");
  for (let i = 0; i < 90; i++) { const x = -3 + r() * 6, z = -0.6 + r() * 4; g.fillStyle = "rgba(255,232,170,0.35)"; g.beginPath(); g.ellipse(x, z, 0.08 + r() * 0.2, 0.04 + r() * 0.06, 0, 0, 7); g.fill(); }
  for (let i = 0; i < 700; i++) { const x = -5 + r() * 10, z = -3 + r() * 9, s = 0.012 + r() * 0.03; g.fillStyle = ["#d8a868", "#fbe0a8", "#b88c5c"][i % 3]; g.beginPath(); g.ellipse(x, z, s, s * 0.7, 0, 0, 7); g.fill(); }
  for (let i = 0; i < 2600; i++) { const x = -12 + r() * 24, z = -12 + r() * 24, s = 0.05 + r() * 0.07; if (g.getImageData((x + 12) * k, (z + 12) * k, 1, 1).data[0] > 180) continue; g.fillStyle = ["#4da428", "#8ad846", "#a3dc4e"][i % 3]; g.beginPath(); g.moveTo(x - s * 0.5, z); g.lineTo(x - s * 0.35, z - s); g.lineTo(x - s * 0.1, z - s * 0.3); g.lineTo(x, z - s * 1.3); g.lineTo(x + s * 0.12, z - s * 0.3); g.lineTo(x + s * 0.45, z - s * 0.9); g.lineTo(x + s * 0.5, z); g.fill(); }
  spot(g, 2.2, -2.4, 3.6, 2.6, 0.35); spot(g, BUSH[0], BUSH[2], 1.5, 0.9, 0.45); spot(g, STUMP[0], STUMP[2], 0.8, 0.7, 0.4);
});
export const yardSet = (): Set3 => {
  const { set, scene, root, sun } = stage("#2ea4f4", { sky: "#a9c4ff", ground: "#c9a0b0", amb: 0.58, k: 0.76 });
  const M = mats(), still = group(root), green = group(root);
  const bam = M.t("#e0b84c"), bam2 = M.t("#cca03c"), knot = M.t("#8a6424"), wood = M.t("#cc8a44"), wood2 = M.t("#b8763a"), dark = M.t("#7a4a24"), metal = M.t("#4a4460"), gold = M.t("#ffc02e", "#3a2400");
  const skies = sky(root, PAL.day);
  mesh(root, new THREE.PlaneGeometry(24, 24).rotateX(-Math.PI / 2), toon("#ffffff", groundTex()), 0, 0, 0, false, true);
  mesh(root, new THREE.PlaneGeometry(220, 200).rotateX(-Math.PI / 2), M.t("#6fc436"), 0, -0.01, -40, false, true);
  const post = (x: number, z: number, h: number, i: number) => {
    cyl(still, i % 2 ? bam : bam2, 0.05, 0.055, h, x, h / 2, z, 10);
    cyl(still, knot, 0.06, 0.06, 0.022, x, h * 0.36, z, 10); cyl(still, knot, 0.06, 0.06, 0.022, x, h * 0.72, z, 10); cyl(still, knot, 0.05, 0.05, 0.02, x, h, z, 10);
  };
  for (let i = 0, x = -7; x <= 7; x += 0.17, i++) post(x, -4.0, 0.98 + 0.09 * Math.sin(i * 1.9), i);
  for (const y of [0.45, 0.82]) cyl(still, bam2, 0.038, 0.038, 14.1, 0, y, -3.93, 8).rotation.z = Math.PI / 2;
  for (const s of [-1, 1]) {
    for (let i = 0, z = -4; z <= 9; z += 0.19, i++) post(s * 7, z, 0.98 + 0.09 * Math.sin(i * 1.9), i);
    for (const y of [0.45, 0.82]) cyl(still, bam2, 0.038, 0.038, 13, s * 6.93, y, 2.5, 8).rotation.x = Math.PI / 2;
  }
  const x0 = 0.9, x1 = 3.5, z0 = -3.2, z1 = -1.6, H = 2.25, cx = (x0 + x1) / 2, cz = (z0 + z1) / 2;
  const dw = 0.95, dh = 1.9, dl = DOOR[0] - dw / 2, dr = DOOR[0] + dw / 2;
  const plank = (x: number, y0: number, w: number, h: number, z: number, i: number) => rbox(still, i % 2 ? wood : wood2, w - 0.012, h, 0.07, x, y0 + h / 2, z, 0.015);
  const run = (a: number, b: number, y0: number, h: number) => { const n = Math.max(1, Math.round((b - a) / 0.2)), w = (b - a) / n; for (let i = 0; i < n; i++) plank(a + w * (i + 0.5), y0, w, h, z1 - 0.035, i); };
  run(x0, dl, 0, H); run(dr, x1, 0, H); run(dl, dr, dh, H - dh);
  for (let i = 0, x = x0 + 0.1; x < x1; x += 0.2, i++) rbox(still, i % 2 ? wood : wood2, 0.19, H, 0.07, x, H / 2, z0, 0.015);
  for (const x of [x0 + 0.035, x1 - 0.035]) for (let i = 0, z = z0 + 0.1; z < z1 - 0.05; z += 0.2, i++) rbox(still, i % 2 ? wood2 : wood, 0.07, H, 0.19, x, H / 2, z, 0.015);
  for (const x of [x0, x1]) for (const z of [z0, z1]) rbox(still, dark, 0.14, H + 0.06, 0.14, x, (H + 0.06) / 2, z, 0.03);
  for (const x of [dl - 0.04, dr + 0.04]) rbox(still, dark, 0.085, dh + 0.04, 0.11, x, (dh + 0.04) / 2, z1, 0.02);
  rbox(still, dark, dw + 0.22, 0.1, 0.12, DOOR[0], dh + 0.05, z1, 0.02); rbox(still, dark, dw + 0.1, 0.05, 0.2, DOOR[0], 0.025, z1 + 0.03, 0.015);
  card(root, dw + 0.3, dh + 0.1, DOOR[0], dh / 2, z1 - 0.55, (g) => {
    const w = g.canvas.width, h = g.canvas.height; const gr = g.createRadialGradient(w / 2, h * 0.25, 10, w / 2, h * 0.4, h * 0.75); gr.addColorStop(0, "#c8702c"); gr.addColorStop(1, "#3a1830"); g.fillStyle = gr; g.fillRect(0, 0, w, h);
    for (let j = 0; j < 3; j++) { const y = h * (0.38 + j * 0.2); g.fillStyle = "#8a4c24"; g.fillRect(0, y, w, 12); for (let i = 0; i < 3; i++) { const x = w * (0.1 + i * 0.29); g.strokeStyle = "#e8a050"; g.lineWidth = 4; g.strokeRect(x, y - 70, w * 0.22, 70); for (let k = 1; k < 4; k++) { g.beginPath(); g.moveTo(x + (k * w * 0.22) / 4, y - 70); g.lineTo(x + (k * w * 0.22) / 4, y); g.stroke(); } } }
  }, 320);
  const warm = halo(root, DOOR[0], 1.45, z1 - 0.3, 1.0, "255,170,70", 0.5);
  const roofY = H, peak = 0.75, over = 0.35, half = (z1 - z0) / 2 + 0.38;
  const tri = new THREE.Shape([new THREE.Vector2(-(z1 - z0) / 2, 0), new THREE.Vector2((z1 - z0) / 2, 0), new THREE.Vector2(0, peak - 0.08)]);
  for (const x of [x0, x1 - 0.07]) { const e = mesh(still, new THREE.ExtrudeGeometry(tri, { depth: 0.07, bevelEnabled: false }).rotateY(Math.PI / 2), wood2, x, roofY, cz); e.castShadow = true; }
  const r = rng(52), ang = Math.atan2(peak, half - 0.2), len = Math.hypot(half, peak);
  const leafC = ["#d8b446", "#c49a34", "#ecca58", "#b8a038"];
  for (const s of [-1, 1]) {
    const slab = box(still, M.t("#a88430"), x1 - x0 + over * 2, 0.08, len, cx, roofY + peak / 2 - 0.04, cz + (s * half) / 2); slab.rotation.x = s * Math.atan2(peak, half);
    for (let row = 0; row < 5; row++) {
      const t = (row + 0.45) / 5, y = roofY + peak * (1 - t) + 0.035, z = cz + s * half * t;
      for (let x = x0 - over + 0.06; x < x1 + over - 0.03; x += 0.1) {
        const l = new THREE.Shape([new THREE.Vector2(-0.065, 0.2), new THREE.Vector2(0.065, 0.2), new THREE.Vector2(0.055, -0.1), new THREE.Vector2(0, -0.22 - r() * 0.07), new THREE.Vector2(-0.055, -0.1)]);
        const m = mesh(still, new THREE.ExtrudeGeometry(l, { depth: 0.014, bevelEnabled: false }), M.t(leafC[Math.floor(r() * 4)]), x + r() * 0.03, y + r() * 0.012, z);
        m.rotation.set(s > 0 ? -Math.PI / 2 + ang : Math.PI / 2 - ang, 0, (r() - 0.5) * 0.14);
        if (s < 0) m.rotation.set(-Math.PI / 2 - ang, 0, (r() - 0.5) * 0.14);
      }
    }
  }
  cyl(still, bam, 0.085, 0.085, x1 - x0 + over * 2 + 0.1, cx, roofY + peak + 0.06, cz, 12).rotation.z = Math.PI / 2;
  for (let x = x0 - 0.1; x < x1 + 0.2; x += 0.55) mesh(still, new THREE.TorusGeometry(0.095, 0.02, 8, 24).rotateY(Math.PI / 2), knot, x, roofY + peak + 0.06, cz);
  const wx = 2.93;
  rbox(still, dark, 0.56, 0.56, 0.05, wx, 1.35, z1 + 0.01, 0.015); box(still, M.t("#ffd060", "#a86010"), 0.44, 0.44, 0.03, wx, 1.35, z1 + 0.03);
  for (const x of [-0.073, 0.073]) box(still, dark, 0.025, 0.44, 0.02, wx + x, 1.35, z1 + 0.055);
  rbox(still, M.t("#2f9a58"), 0.66, 0.1, 0.16, wx, 1.02, z1 + 0.07, 0.03);
  for (let i = 0; i < 9; i++) ball(still, M.t(i % 2 ? "#ff5a6a" : "#ffd23c"), 0.045, wx - 0.26 + i * 0.065, 1.09 + (i % 3) * 0.015, z1 + 0.11);
  const lx = 1.18; box(still, dark, 0.02, 0.02, 0.2, lx, 2.02, z1 + 0.09); cyl(still, dark, 0.006, 0.006, 0.12, lx, 1.95, z1 + 0.18, 6);
  const lan = ball(still, M.t("#ee4030", "#801808"), 0.12, lx, 1.78, z1 + 0.18); lan.scale.set(1, 1.1, 1); for (const y of [1.9, 1.66]) cyl(still, gold, 0.055, 0.055, 0.035, lx, y, z1 + 0.18, 12); cyl(still, gold, 0.015, 0.03, 0.12, lx, 1.58, z1 + 0.18, 8);
  const jar = ball(still, M.t("#c86838"), 0.26, 3.82, 0.27, -1.75); jar.scale.set(1, 1.05, 1); cyl(still, M.t("#a85028"), 0.15, 0.13, 0.09, 3.82, 0.56, -1.75); cyl(still, M.t("#3aa8e8"), 0.125, 0.125, 0.012, 3.82, 0.61, -1.75);
  const door = group(root, dl, 0, z1 + 0.02), slab = group(door);
  for (let i = 0; i < 5; i++) rbox(slab, i % 2 ? M.t("#2f9a58") : M.t("#38ac66"), dw / 5 - 0.008, dh - 0.07, 0.06, (dw / 5) * (i + 0.5), dh / 2 + 0.02, 0, 0.012);
  for (const y of [0.35, 1.55]) rbox(slab, M.t("#227a46"), dw - 0.06, 0.11, 0.035, dw / 2, y, 0.045, 0.012);
  const diag = rbox(slab, M.t("#227a46"), 1.4, 0.1, 0.03, dw / 2, 0.95, 0.043, 0.012); diag.rotation.z = 0.98;
  for (const y of [0.35, 1.55]) box(slab, metal, 0.3, 0.045, 0.012, 0.16, y, 0.068);
  ball(slab, gold, 0.04, dw - 0.11, 0.98, 0.08);
  const stump = group(still, STUMP[0], 0, STUMP[2]);
  cyl(stump, M.t("#8a5630"), 0.245, 0.29, STUMP[1] - 0.012, 0, (STUMP[1] - 0.012) / 2, 0, 28);
  const rings = paint(256, 256, (g) => { g.fillStyle = "#f0c480"; g.fillRect(0, 0, 256, 256); g.strokeStyle = "#b8823c"; g.lineWidth = 6; for (let q = 18; q < 120; q += 22) { g.beginPath(); g.ellipse(132, 124, q, q * 0.94, 0.3, 0, 7); g.stroke(); } g.beginPath(); g.moveTo(132, 124); g.lineTo(216, 176); g.stroke(); });
  mesh(stump, new THREE.CircleGeometry(0.247, 32).rotateX(-Math.PI / 2), rings, 0, STUMP[1], 0, false, true);
  for (let i = 0; i < 5; i++) { const a = (i / 5) * 6.28 + 0.5, t = ball(stump, M.t("#8a5630"), 0.09, Math.cos(a) * 0.27, 0.03, Math.sin(a) * 0.27); t.scale.set(1.3, 0.55, 0.9); t.rotation.y = -a; }
  bush(green, M, BUSH[0], BUSH[2], 1.0, 1.1, 0.44, 11, "#fff2f8");
  banana(green, M, -2.9, -2.7, 1.15, 4); banana(green, M, 4.4, -2.3, 1.2, 6); banana(green, M, -4.6, -0.4, 1.3, 9); banana(green, M, 5.0, 1.6, 1.0, 15); banana(green, M, 0.2, -4.7, 1.0, 17);
  bamboo(green, M, -4.2, -4.6, 11, 4.6, 3); bamboo(green, M, 4.3, -4.8, 12, 5.0, 8); bamboo(green, M, -6.0, -2.4, 8, 4.0, 13); bamboo(green, M, 6.2, -0.4, 8, 4.2, 18);
  bush(green, M, -5.6, 1.8, 1.4, 1.0, 0.9, 21, "#ff6a8a"); bush(green, M, 3.9, -3.5, 1.2, 0.8, 0.7, 22, "#ffd23c"); bush(green, M, -1.9, -3.6, 1.1, 0.7, 0.6, 23, "#ff6a8a"); bush(green, M, 6.0, 3.4, 1.4, 0.9, 0.9, 24);
  tree(green, M, -6.6, -6.2, 1.1, 31, true); tree(green, M, 7.2, -6.0, 1.0, 33);
  const bed = (x: number, z: number, w: number, d: number, seed: number) => {
    const q = rng(seed); rbox(still, M.t("#a0683c"), w, 0.12, d, x, 0.06, z, 0.05);
    for (const s of [-1, 1]) { rbox(still, bam2, w + 0.08, 0.14, 0.06, x, 0.07, z + (s * d) / 2, 0.025); rbox(still, bam2, 0.06, 0.14, d, x + (s * w) / 2, 0.07, z, 0.025); }
    let n = 0;
    for (let pz = z - d / 2 + 0.2; pz < z + d / 2 - 0.1; pz += 0.32, n++) for (let px = x - w / 2 + 0.18; px < x + w / 2 - 0.1; px += 0.27) {
      if (n % 3 === 1) { cyl(still, M.t("#ff7a14"), 0.04, 0.02, 0.06, px, 0.14, pz, 10); for (let i = -1; i <= 1; i++) { const l = ball(still, M.t("#4cb42c"), 0.035, px + i * 0.035, 0.24, pz); l.scale.set(0.6, 1.8, 0.5); l.rotation.z = -i * 0.5; } }
      else for (let i = 0; i < 5; i++) { const l = ball(still, M.t(n % 3 ? "#8cd83c" : "#4cb42c"), 0.06, px + (q() - 0.5) * 0.09, 0.15 + q() * 0.05, pz + (q() - 0.5) * 0.08); l.scale.set(0.9, 0.8 + q() * 0.5, 0.9); }
    }
  };
  bed(3.45, 0.7, 1.3, 1.6, 61); bed(-0.95, -3.0, 1.5, 0.8, 62); bed(-3.6, 1.7, 1.2, 1.4, 63);
  const px = -0.55, pz = -1.95;
  const water = paint(256, 256, (g) => { g.fillStyle = "#38b4e8"; g.fillRect(0, 0, 256, 256); g.strokeStyle = "#a8e8ff"; g.lineWidth = 5; g.lineCap = "round"; const q = rng(9); for (let i = 0; i < 16; i++) { const x = q() * 220, y = q() * 240; g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + 18, y - 8, x + 36, y); g.stroke(); } });
  const w0 = mesh(root, new THREE.CircleGeometry(1, 48).rotateX(-Math.PI / 2), water, px, 0.015, pz, false, true); w0.scale.set(0.85, 1, 0.55);
  const q = rng(65);
  for (let i = 0; i < 26; i++) { const a = (i / 26) * 6.28, s = ball(still, M.t(["#d8c8a8", "#c4b090", "#ece0c0"][i % 3]), 0.085 + q() * 0.045, px + Math.cos(a) * 0.9, 0.025, pz + Math.sin(a) * 0.59); s.scale.set(1.2, 0.6, 1); s.rotation.y = -a; }
  for (const [dx, dz, s] of [[-0.42, 0.05, 0.19], [0.1, 0.2, 0.15], [0.4, -0.12, 0.2], [-0.05, -0.22, 0.16]]) { const pad = mesh(still, new THREE.CircleGeometry(s, 28, 0.3, 5.7).rotateX(-Math.PI / 2), M.t("#3fae3b"), px + dx, 0.03, pz + dz, false, true); pad.rotation.y = q() * 6; }
  for (const [dx, dz, y] of [[-0.42, 0.05, 0.11], [0.4, -0.12, 0.3]]) {
    cyl(still, M.t("#4cb42c"), 0.012, 0.012, y, px + dx, y / 2, pz + dz, 6);
    for (let ring = 0; ring < 2; ring++) for (let i = 0; i < 7; i++) { const a = (i / 7) * 6.28 + ring * 0.45, t = group(still, px + dx, y, pz + dz, a), pet = ball(t, M.t(ring ? "#ffc4dc" : "#ff6aa8"), 0.05, 0.065 - ring * 0.03, 0.02 + ring * 0.03, 0); pet.scale.set(1.5, 0.5, 0.8); pet.rotation.z = 0.5 + ring * 0.6; }
    ball(still, gold, 0.03, px + dx, y + 0.05, pz + dz);
  }
  for (let i = 0; i < 420; i++) {
    const x = -6.5 + q() * 13, z = -3.8 + q() * 9.5;
    if ((Math.abs(x) < 2.7 && z > -0.8) || (x > 0.6 && x < 3.8 && z < -1.3)) continue;
    if (i % 4 === 0) { cyl(still, M.t("#3f8f30"), 0.008, 0.008, 0.12, x, 0.06, z, 5); ball(still, M.t(["#fff8ee", "#ffd42c", "#ff5a5a", "#ff8ac0"][i % 16 >> 2]), 0.035, x, 0.13, z).scale.y = 0.6; }
    else for (let j = -1; j <= 1; j++) { const t = mesh(still, new THREE.ConeGeometry(0.022, 0.16, 5), M.t(j ? "#55b82e" : "#8ad846"), x + j * 0.035, 0.07, z, false, true); t.rotation.z = -j * 0.45; }
  }
  town(root, M);
  still.updateMatrixWorld(true);
  bake(still); bake(green);
  const from = new THREE.Vector3(-3.6, 4.4, 2.8).normalize(), aim = new THREE.Vector3(0, 0, -2);
  sun.position.copy(aim).addScaledVector(from, 40); sun.target.position.copy(aim); sun.target.updateMatrixWorld();
  const c = sun.shadow.camera; c.left = -12; c.right = 12; c.top = 12; c.bottom = -12; c.near = 5; c.far = 90; c.updateProjectionMatrix();
  set.shadow = { light: [from.x * 60, from.y * 60, from.z * 60], planes: [{ axis: "y", at: 0.004, k: 0.45, soft: 2, col: "#2e2070" }] };
  set.look = DAY; set.room = [-6.5, 6.5, 0.05, 8, -3.8, 12];
  void scene;
  set.apply = (w: World, T: number) => {
    const k = c01(w.sandyBackYard?.door ?? 0);
    door.rotation.y = -k * 2.75;
    warm.material.opacity = 0.35 + 0.65 * k;
    skies.apply(T);
  };
  set.apply({}, 0);
  return set;
};
