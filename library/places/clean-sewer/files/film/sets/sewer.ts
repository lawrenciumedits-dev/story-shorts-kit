import * as THREE from "three";
import { rng, toon, flat, canvasTex, cyl, ball, mesh } from "../../../../../toon/kit";
import { Set3 } from "./common";
import { V3, World } from "../../../../types";
import { mats, group, bake } from "./camp-kit";
import { stage, rbox, halo, noink, c01 } from "./desk-kit";
import { vaultTex, stoneTex, lantern, sack } from "./sewer-bits";
const R = 2.3, CY = 0.6, Z0 = 14, Z1 = -25, LX = 1.6, LZ = -3.5;
const wx = (y: number) => Math.sqrt(R * R - (y - CY) * (y - CY));
const PIPE_AT: [number, number, number][] = [[-1, 1.05, -1.1], [1, 0.62, -1.7], [-1, 1.55, -3.0], [1, 1.45, -2.5], [-1, 0.75, -5.0], [1, 0.9, -5.2], [-1, 1.3, -7.4], [1, 1.6, -7.0]];
export const PIPES: V3[] = PIPE_AT.map(([s, y, z]) => [s * (wx(y) - 0.3), y, z] as V3);
export const sewerSet = (): Set3 => {
  const { set, root } = stage("#e8663a", { sky: "#ffe8d0", ground: "#ffb890", k: 0.55, amb: 0.68 });
  set.room = [-1.7, 1.7, 0.1, 2.4, -3, 10];
  const M = mats(), still = group(root);
  const flush = <T extends THREE.Mesh>(o: T) => { o.castShadow = false; return o; };
  const vt = vaultTex(); vt.wrapS = THREE.RepeatWrapping;
  const N = 64, a0 = Math.asin((-CY - 0.05) / R), a1 = Math.PI - a0, pos: number[] = [], nor: number[] = [], uv: number[] = [], idx: number[] = [];
  for (let i = 0; i <= N; i++) {
    const a = a0 + (i / N) * (a1 - a0), c = Math.cos(a), s = Math.sin(a);
    for (const z of [Z0, Z1]) { pos.push(c * R, CY + s * R, z); nor.push(-c, -s, 0); uv.push((Z0 - z) / 3, i / N); }
    if (i < N) { const k = i * 2; idx.push(k, k + 2, k + 1, k + 1, k + 2, k + 3); }
  }
  const vg = new THREE.BufferGeometry(); vg.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3)); vg.setAttribute("normal", new THREE.Float32BufferAttribute(nor, 3)); vg.setAttribute("uv", new THREE.Float32BufferAttribute(uv, 2)); vg.setIndex(idx);
  const vault = toon("#ffffff", vt, { side: THREE.DoubleSide, emissive: new THREE.Color("#ffffff"), emissiveMap: vt, emissiveIntensity: 0.3 });
  mesh(root, vg, vault, 0, 0, 0, false, false);
  for (let z = 2.0; z > Z1; z -= 3) {
    const t = flush(mesh(still, new THREE.TorusGeometry(R - 0.02, 0.085, 10, 72, a1 - a0), M.t("#fff0c4", "#3a2c10"), 0, CY, z)); t.rotation.z = a0;
  }
  const st = stoneTex(); st.wrapS = st.wrapT = THREE.RepeatWrapping; st.repeat.set(1, (Z0 - Z1) / 6.4);
  const stone = toon("#ffffff", st);
  const L = Z0 - Z1, mz = (Z0 + Z1) / 2;
  for (const s of [-1, 1]) {
    mesh(root, new THREE.PlaneGeometry(1.7, L).rotateX(-Math.PI / 2), stone, s * 1.45, 0, mz, false, true);
    mesh(root, new THREE.PlaneGeometry(L, 0.4).rotateY((-s * Math.PI) / 2), M.t("#b09078", "#1c1008"), s * 0.62, -0.2, mz, false, true);
    for (let z = Z0 - 0.3, i = 0; z > Z1; z -= 0.6, i++) flush(rbox(still, M.t(i % 2 ? "#fff0d0" : "#f0d4a4"), 0.16, 0.09, 0.585, s * 0.68, -0.028, z, 0.025));
  }
  const wt = canvasTex(256, 2048, (g) => { g.fillStyle = "#22c4c8"; g.fillRect(0, 0, 256, 2048); const r = rng(5); g.fillStyle = "#149cb0"; for (let i = 0; i < 80; i++) { g.beginPath(); g.ellipse(r() * 256, r() * 2048, 20 + r() * 40, 7 + r() * 8, 0, 0, 7); g.fill(); } g.fillStyle = "#b8fff4"; for (let i = 0; i < 160; i++) { g.beginPath(); g.ellipse(r() * 256, r() * 2048, 8 + r() * 30, 3 + r() * 3, 0, 0, 7); g.fill(); } });
  wt.wrapT = THREE.RepeatWrapping; wt.repeat.set(1, L / 8);
  mesh(root, new THREE.PlaneGeometry(1.24, L).rotateX(-Math.PI / 2), flat("#ffffff", wt), 0, -0.12, mz, false, false);
  PIPE_AT.forEach(([s, y, z], i) => {
    const p = group(still, PIPES[i][0], y, z, -s * (Math.PI / 2 - 0.55));
    const col = ["#2fa8a0", "#2a78d0"][i % 2], m = M.t(col, "#082030");
    mesh(p, new THREE.CylinderGeometry(0.29, 0.29, 0.75, 36, 1, true).rotateX(Math.PI / 2), toon(col, null, { side: THREE.DoubleSide, emissive: new THREE.Color("#082030") }), 0, 0, -0.375, false, false);
    flush(mesh(p, new THREE.TorusGeometry(0.29, 0.06, 12, 48), m, 0, 0, 0));
    flush(mesh(p, new THREE.CircleGeometry(0.28, 40), M.f("#1a0c28"), 0, 0, -0.16));
    for (let k = 0; k < 8; k++) flush(ball(p, M.t("#ffd860", "#4a3400"), 0.022, Math.cos((k * Math.PI) / 4) * 0.29, Math.sin((k * Math.PI) / 4) * 0.29, 0.06));
  });
  const cols: [string, string][] = [["#ff4a30", "#901808"], ["#ffc21c", "#8a5c00"], ["#3cc870", "#0c5a28"], ["#ff7ab0", "#80204c"]];
  for (let i = 0, z = 1.4; z > Z1 + 1; z -= 2.1, i++) {
    const s = i % 2 ? 1 : -1, y = 1.82, x = s * (wx(y + 0.3) - 0.38), [c, e] = cols[i % 4];
    if (Math.abs(z - LZ) < 0.8 && s > 0) continue;
    lantern(still, M, x, y, z, s * wx(y + 0.3), c, e);
    halo(root, x, y, z, 1.0, "255,180,80", 0.34);
    const o = -s, ox = o * (wx(y + 0.3) - 0.38), [c2, e2] = cols[(i + 2) % 4];
    if (z < -7) { lantern(still, M, ox, y, z - 1.0, o * wx(y + 0.3), c2, e2); halo(root, ox, y, z - 1.0, 1.0, "255,180,80", 0.3); }
  }
  const top = CY + Math.sqrt(R * R - LX * LX);
  const iron = M.t("#4a4478", "#100c24");
  for (const d of [-0.22, 0.22]) flush(cyl(still, iron, 0.032, 0.032, top + 0.12, LX, (top + 0.12) / 2, LZ + d, 12));
  for (let y = 0.25; y < top; y += 0.27) { const r = flush(cyl(still, iron, 0.022, 0.022, 0.44, LX, y, LZ, 8)); r.rotation.x = Math.PI / 2; }
  const tilt = Math.atan2(LX, Math.sqrt(R * R - LX * LX)), hole = group(root, LX - Math.sin(tilt) * 0.04, top - Math.cos(tilt) * 0.04, LZ);
  hole.rotation.z = -tilt;
  const skyT = canvasTex(256, 256, (g) => { const gr = g.createRadialGradient(128, 128, 10, 128, 128, 128); gr.addColorStop(0, "#ffffff"); gr.addColorStop(0.45, "#c8f0ff"); gr.addColorStop(1, "#2ea4f4"); g.fillStyle = gr; g.fillRect(0, 0, 256, 256); });
  noink(mesh(hole, new THREE.CircleGeometry(0.46, 48).rotateX(Math.PI / 2), flat("#ffffff", skyT), 0, 0, 0, false, false));
  mesh(hole, new THREE.TorusGeometry(0.49, 0.075, 12, 56).rotateX(Math.PI / 2), M.t("#c4a890", "#2a1c10"), 0, 0, 0, false, false);
  for (let k = 0; k < 10; k++) ball(hole, iron, 0.03, Math.cos((k * Math.PI) / 5) * 0.49, -0.07, Math.sin((k * Math.PI) / 5) * 0.49).castShadow = false;
  const beamT = canvasTex(64, 256, (g) => { const gr = g.createLinearGradient(0, 0, 0, 256); gr.addColorStop(0, "rgba(255,248,205,0.55)"); gr.addColorStop(0.65, "rgba(255,240,180,0.22)"); gr.addColorStop(1, "rgba(255,235,160,0)"); g.fillStyle = gr; g.fillRect(0, 0, 64, 256); });
  const beam = (r0: number, r1: number, k: number) => {
    const g = new THREE.CylinderGeometry(r0, r1, top, 40, 1, true), p = g.attributes.position as THREE.BufferAttribute;
    for (let i = 0; i < p.count; i++) p.setX(i, p.getX(i) - (p.getY(i) < 0 ? 0.6 : 0));
    const m = noink(mesh(root, g, flat("#ffffff", beamT, { transparent: true, opacity: k, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide }), LX - 0.12, top / 2, LZ, false, false)); m.renderOrder = 4;
  };
  beam(0.3, 0.6, 0.42); beam(0.18, 0.38, 0.36);
  const pool = noink(mesh(root, new THREE.CircleGeometry(0.62, 48).rotateX(-Math.PI / 2), flat("#fff4b0", null, { transparent: true, opacity: 0.35, depthWrite: false, blending: THREE.AdditiveBlending }), LX - 0.7, 0.008, LZ, false, false)); pool.renderOrder = 1;
  noink(mesh(root, new THREE.CircleGeometry(R + 0.1, 48), flat("#fff6c8"), 0, CY, Z1 + 0.05, false, false));
  halo(root, 0, CY + 0.3, Z1 + 1, 6, "255,230,150", 0.7);
  const spots: [number, number, number, number][] = [
    [-1.75, 0, -3.8, 1.1], [-1.15, 0, -3.55, 1.0], [-1.8, 0, -3.15, 1.05], [-1.2, 0, -2.9, 1.1], [-1.72, 0, -2.45, 1.0], [-1.15, 0, -2.2, 1.0],
    [-1.55, 0.44, -3.5, 1.0], [-1.55, 0.44, -2.9, 1.05], [-1.45, 0.44, -2.4, 0.95], [-1.82, 0.44, -3.95, 0.9], [-1.1, 0.0, -1.65, 0.95],
    [-1.6, 0.84, -3.25, 0.95], [-1.58, 0.84, -2.68, 0.9], [-1.66, 0.0, -1.65, 1.05],
  ];
  const r = rng(41);
  const sacks = spots.map(([x, y, z, s]) => { const g = group(root); sack(g, M, x, y, z, s, (r() - 0.3) * 0.9, (r() - 0.5) * 0.22); return bake(g); });
  bake(still);
  set.apply = (w: World) => { const n = Math.round(c01(w.cleanSewer?.sacks ?? 0) * sacks.length); sacks.forEach((s, i) => (s.visible = i < n)); };
  set.apply({}, 0);
  return set;
};
