import * as THREE from "three";
import { rng } from "../../../../../engine/paint";
import { softTex } from "../../../../../real/scene";
import { posterTex, stampTex } from "./barn-art";
import { Bag, Mats, P3, strands } from "./barn-kit";
import { bale, tufts } from "./barn-target";
const PIVOT_Y = 4.45, DROP = 2.0;
export const lantern = (scene: THREE.Scene, M: Mats) => {
  const pivot = new THREE.Group(); pivot.position.set(0.15, PIVOT_Y, -0.7); scene.add(pivot);
  const bag = new Bag();
  for (let i = 0, y = -0.05; y > -DROP + 0.27; i++, y -= 0.062) bag.add(M.iron, new THREE.TorusGeometry(0.028, 0.0075, 6, 14), [0, y, 0], [0, i % 2 ? Math.PI / 2 : 0, 0], [0.75, 1.3, 1]);
  const g = new THREE.Group(); g.position.y = -DROP; pivot.add(g);
  bag.flush(pivot, false);
  bag.add(M.iron, new THREE.TorusGeometry(0.085, 0.007, 8, 24, Math.PI), [0, 0.17, 0]);
  bag.cyl(M.iron, 0.045, 0.13, 0.08, [0, 0.165, 0], [0, 0, 0], 24); bag.cyl(M.brass, 0.038, 0.038, 0.05, [0, 0.225, 0]);
  bag.cyl(M.iron, 0.11, 0.09, 0.03, [0, -0.135, 0], [0, 0, 0], 24); bag.cyl(M.brass, 0.085, 0.1, 0.075, [0, -0.185, 0], [0, 0, 0], 24); bag.cyl(M.iron, 0.105, 0.105, 0.02, [0, -0.23, 0], [0, 0, 0], 24);
  for (let i = 0; i < 4; i++) { const a = (i / 4) * Math.PI * 2 + 0.5, p = (k: number, y: number): P3 => [Math.cos(a) * k, y, Math.sin(a) * k]; bag.rod(M.iron, p(0.095, -0.12), p(0.118, 0.015), 0.006); bag.rod(M.iron, p(0.118, 0.015), p(0.085, 0.14), 0.006); }
  bag.flush(g, false);
  const glass = new THREE.Mesh(new THREE.SphereGeometry(0.095, 24, 16), new THREE.MeshBasicMaterial({ color: new THREE.Color(1.5, 0.66, 0.16), transparent: true, opacity: 0.5, depthWrite: false, toneMapped: false }));
  glass.scale.y = 1.4; g.add(glass);
  const flame = new THREE.Mesh(new THREE.SphereGeometry(0.03, 16, 12), new THREE.MeshBasicMaterial({ color: new THREE.Color(7, 4.2, 1.5), toneMapped: false }));
  flame.scale.y = 2.0; flame.position.y = -0.04; g.add(flame);
  const light = new THREE.PointLight("#ffa448", 11, 16, 2); light.castShadow = true;
  light.shadow.mapSize.set(1024, 1024); light.shadow.bias = -0.003; light.shadow.normalBias = 0.02; light.shadow.camera.near = 0.06; light.shadow.camera.far = 14; g.add(light);
  const halo = (size: number, a: number) => { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: softTex(`rgba(255,170,70,${a})`, "rgba(255,120,30,0)"), blending: THREE.AdditiveBlending, depthWrite: false, transparent: true })); s.scale.setScalar(size); g.add(s); return s; };
  const h1 = halo(0.62, 0.75), h2 = halo(1.7, 0.22);
  return (T: number, extra: number, k: number) => {
    pivot.rotation.z = 0.028 * Math.sin(T * 2.1) + extra;
    pivot.rotation.x = 0.014 * Math.sin(T * 1.55 + 1) + extra * 0.3;
    const f = 1 + 0.05 * Math.sin(T * 11.7) + 0.035 * Math.sin(T * 23.3 + 1.3) + 0.02 * Math.sin(T * 5.9);
    light.intensity = 11 * f * k; flame.scale.set(1, 2.0 * f, 1);
    h1.material.opacity = f * k; h2.material.opacity = f * k;
  };
};
export const posters = (scene: THREE.Scene, M: Mats) => {
  const stamp = stampTex();
  const list = (["No. 1", "No. 2"] as const).map((year, i) => {
    const g = new THREE.Group(); g.position.set(i ? -0.65 : -1.4, 1.75, -3.325); scene.add(g);
    const map = posterTex(year);
    const art = new THREE.Mesh(new THREE.PlaneGeometry(0.62, 0.88), new THREE.MeshStandardMaterial({ map, color: "#cfcabd", roughness: 1, emissive: "#ffffff", emissiveMap: map, emissiveIntensity: 0.09 }));
    art.receiveShadow = true; g.add(art);
    const bag = new Bag(); for (const [x, y] of [[-0.27, 0.4], [0.27, 0.4], [-0.27, -0.4], [0.27, -0.4]]) bag.cyl(M.steel, 0.014, 0.014, 0.02, [x, y, 0.008], [Math.PI / 2, 0, 0], 10); bag.flush(g, false);
    const st = new THREE.Mesh(new THREE.PlaneGeometry(0.6, 0.19), new THREE.MeshBasicMaterial({ map: stamp, alphaTest: 0.4, color: "#d8cfc4" }));
    st.position.set(0, -0.02, 0.022); g.add(st);
    return { g, st, tilt: i ? 0.025 : -0.035, z: (i ? 0.34 : 0.44) };
  });
  return (v40: number, v44: number) => [v40, v44].forEach((v, i) => {
    const { g, st, tilt, z } = list[i], up = Math.max(0, Math.min(1, v)), k = Math.max(0, Math.min(1, v - 1));
    g.visible = up > 0; g.scale.setScalar(0.8 + 0.2 * up); g.rotation.z = tilt + 0.25 * (1 - up); g.position.z = -3.325 + 0.06 * (1 - up);
    st.visible = k > 0; st.scale.setScalar(1 + 0.9 * (1 - k)); st.rotation.z = z - 0.02 + 0.3 * (1 - k);
  });
};
export const clutter = (scene: THREE.Scene, M: Mats) => {
  const bag = new Bag(), r = rng(55);
  const bales: [number, number, number, P3, number][] = [
    [0.95, 0.4, 0.55, [-2.0, 0.2, -2.75], 0.12], [0.9, 0.4, 0.55, [-2.15, 0.2, -2.05], 0.55], [0.85, 0.38, 0.52, [-2.1, 0.59, -2.7], -0.1],
    [0.9, 0.4, 0.55, [2.45, 0.2, -0.75], 1.45], [0.9, 0.4, 0.55, [2.45, 0.6, -0.95], 1.65], [0.9, 0.4, 0.55, [2.4, 0.2, 0.2], 1.62],
    [1.0, 0.42, 0.58, [-3.6, 0.21, 2.2], 0.3], [1.0, 0.42, 0.58, [-3.8, 0.63, 2.2], 0.1], [1.0, 0.42, 0.58, [3.7, 0.21, 3.1], -0.4],
  ];
  bales.forEach(([w, h, d, p, ry], i) => { bale(bag, M, w, h, d, p, ry); tufts(scene, M, w, h, d, p, ry, 80 + i); });
  const prof = [[0, 0], [0.17, 0], [0.185, 0.04], [0.18, 0.4], [0.165, 0.46], [0.09, 0.55], [0.085, 0.63], [0.12, 0.66], [0.12, 0.69], [0.1, 0.71], [0.035, 0.73], [0, 0.73]].map(([a, b]) => new THREE.Vector2(a, b));
  const churn: P3 = [-1.55, 0, -1.6];
  bag.add(M.steel, new THREE.LatheGeometry(prof, 32), churn);
  for (const y of [0.06, 0.4]) bag.add(M.iron, new THREE.TorusGeometry(0.184, 0.012, 8, 32), [churn[0], y, churn[2]], [Math.PI / 2, 0, 0]);
  for (const s of [-1, 1]) bag.add(M.iron, new THREE.TorusGeometry(0.055, 0.011, 8, 16, Math.PI), [churn[0] + s * 0.15, 0.52, churn[2]], [0, 0, -s * Math.PI / 2]);
  const c: P3 = [0.92, 0, -1.55], ry = -0.3, TOP = 0.4;
  const at = (x: number, y: number, z: number): P3 => [c[0] + x * Math.cos(ry) + z * Math.sin(ry), y, c[2] - x * Math.sin(ry) + z * Math.cos(ry)];
  for (let i = 0; i < 4; i++) { bag.board(M.crate, 0.5, 0.082, 0.022, at(0, 0.05 + i * 0.095, 0.18), [0, ry, 0], i); bag.board(M.crate, 0.022, 0.082, 0.36, at(0.25, 0.05 + i * 0.095, 0), [0, ry, 0], i + 4); bag.board(M.crate, 0.022, 0.082, 0.36, at(-0.25, 0.05 + i * 0.095, 0), [0, ry, 0], i + 8); }
  for (let i = 0; i < 4; i++) bag.board(M.crate, 0.125, 0.025, 0.4, at(-0.195 + i * 0.13, TOP, 0), [0, ry, 0], i + 12);
  for (const x of [-0.235, 0.235]) bag.board(M.timber, 0.045, 0.4, 0.035, at(x, 0.2, 0.195), [0, ry, 0], x * 9);
  const wax = new THREE.MeshStandardMaterial({ color: "#efe0bd", roughness: 0.5, emissive: "#5a3a10" });
  const cp = at(0.15, TOP + 0.05, -0.02);
  bag.cyl(wax, 0.028, 0.032, 0.085, cp); bag.cyl(wax, 0.05, 0.058, 0.012, [cp[0], TOP + 0.018, cp[2]]);
  bag.cyl(M.iron, 0.003, 0.003, 0.018, [cp[0], TOP + 0.1, cp[2]]);
  for (let i = 0; i < 34; i++) {
    const on = i < 14, p = on ? at(-0.2 + r() * 0.27, TOP + 0.026, -0.14 + r() * 0.3) : at(-0.55 + r() * 0.9, 0.02, 0.22 + r() * 0.35);
    if (on && i % 4 === 0) bag.cyl(M.brass, 0.012, 0.012, 0.056, [p[0], TOP + 0.04, p[2]], [0, 0, 0], 10);
    else bag.cyl(M.brass, 0.012, 0.012, 0.056, p, [0, r() * 6, Math.PI / 2], 10);
  }
  const foot: P3 = [-2.35, 0.02, -2.25], head: P3 = [-2.62, 1.75, -2.5];
  bag.rod(M.timber, foot, head, 0.022);
  bag.rod(M.iron, [head[0], head[1], head[2] - 0.12], [head[0], head[1], head[2] + 0.12], 0.012);
  for (const k of [-0.11, 0, 0.11]) bag.rod(M.steel, [head[0], head[1], head[2] + k], [head[0] - 0.05, head[1] + 0.3, head[2] + k], 0.008);
  const col: P3 = [-2.15, 1.82, -3.28];
  bag.add(M.leather, new THREE.TorusGeometry(0.19, 0.062, 14, 36), col, [0, 0, 0], [0.82, 1.3, 1]);
  bag.add(M.brass, new THREE.TorusGeometry(0.19, 0.012, 8, 36), [col[0], col[1], col[2] + 0.062], [0, 0, 0], [0.82, 1.3, 1]);
  for (const s of [-1, 1]) bag.add(M.brass, new THREE.SphereGeometry(0.03, 12, 8), [col[0] + s * 0.09, col[1] + 0.28, col[2] + 0.04]);
  bag.rod(M.iron, [col[0], col[1] + 0.24, -3.36], [col[0], col[1] + 0.3, -3.22], 0.016);
  const coil = (x: number, y: number, z: number, yaw: number) => { for (let i = 0; i < 6; i++) bag.add(M.rope, new THREE.TorusGeometry(0.16 + r() * 0.025, 0.014, 8, 36), [x + (r() - 0.5) * 0.02, y - r() * 0.03, z + i * 0.009], [0, yaw, r()], [0.85, 1.12, 1]); bag.rod(M.rope, [x, y + 0.16, z + 0.03], [x, y + 0.28, z], 0.014); };
  coil(2.55, 2.55, -3.31, 0); coil(-2.65, 2.0, -1.0, Math.PI / 2);
  bag.flush(scene);
  strands(scene, M.strand, 200, 93, (q, d) => { d.position.set(c[0] - 0.45 + q() * 0.9, 0.012 + q() * 0.03, c[2] + 0.2 + q() * 0.4); d.rotation.set(0, q() * 6, (q() - 0.5) * 0.3); d.scale.x = 0.05 + q() * 0.1; });
  const flame = new THREE.Mesh(new THREE.SphereGeometry(0.014, 12, 10), new THREE.MeshBasicMaterial({ color: new THREE.Color(6, 3.2, 0.9), toneMapped: false }));
  flame.position.set(cp[0], TOP + 0.13, cp[2]); flame.scale.y = 2.1; scene.add(flame);
  const glow = new THREE.Sprite(new THREE.SpriteMaterial({ map: softTex("rgba(255,180,80,0.7)", "rgba(255,120,30,0)"), blending: THREE.AdditiveBlending, depthWrite: false, transparent: true }));
  glow.position.copy(flame.position); glow.scale.setScalar(0.28); scene.add(glow);
  const light = new THREE.PointLight("#ff9038", 0.35, 1.8, 2); light.position.set(cp[0], TOP + 0.17, cp[2] + 0.04); scene.add(light);
  return (T: number, k: number) => {
    const f = 1 + 0.12 * Math.sin(T * 13.3) + 0.08 * Math.sin(T * 27.1 + 2);
    flame.scale.set(1, 2.1 * f, 1); flame.rotation.z = 0.12 * Math.sin(T * 7.7); light.intensity = 0.35 * f * k; glow.material.opacity = 0.8 * f * k;
  };
};
