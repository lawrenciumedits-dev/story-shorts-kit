import * as THREE from "three";
import { rng } from "../../../../../engine/paint";
import { Bag, std } from "./barn-kit";
import { canvasTex } from "./common";
import { BankMats } from "./bank-kit";
export const counter = (scene: THREE.Scene, M: BankMats) => {
  const bag = new Bag(), x0 = -0.9, x1 = 3.0, cx = (x0 + x1) / 2, W = x1 - x0;
  bag.box(M.walnut, W - 0.06, 1.0, 0.42, [cx, 0.5, -0.8]);
  bag.box(M.black, W, 0.11, 0.48, [cx, 0.055, -0.8]);
  bag.box(M.white, W + 0.05, 0.065, 0.54, [cx, 1.047, -0.8], [0, 0, 0], 0.015);
  bag.box(M.brass, W, 0.022, 0.03, [cx, 0.975, -0.565]);
  for (let i = 0; i < 5; i++) {
    const w = W / 5, x = x0 + w * (i + 0.5);
    bag.box(M.oak, w - 0.14, 0.68, 0.03, [x, 0.55, -0.585]);
    bag.box(M.red, w - 0.28, 0.52, 0.02, [x, 0.55, -0.562]);
    bag.box(M.brass, 0.07, 0.07, 0.02, [x, 0.55, -0.548], [0, 0, Math.PI / 4]);
  }
  for (let i = 0; i <= 5; i++) bag.box(M.oak, 0.075, 0.86, 0.06, [x0 + (W / 5) * i, 0.54, -0.575]);
  bag.cyl(M.brass, 0.022, 0.022, W, [cx, 0.17, -0.47], [0, 0, Math.PI / 2]);
  for (let x = x0 + 0.2; x < x1; x += 0.72) bag.box(M.brass, 0.03, 0.03, 0.11, [x, 0.17, -0.52]);
  const Z = -0.62;
  for (const x of [x0 + 0.03, -0.55, 1.65, 2.35, x1 - 0.03]) { bag.cyl(M.brass, 0.022, 0.022, 0.87, [x, 1.515, Z]); bag.add(M.brass, new THREE.SphereGeometry(0.038, 14, 10), [x, 2.0, Z]); }
  bag.box(M.brass, W, 0.05, 0.055, [cx, 1.95, Z]);
  bag.box(M.brass, W, 0.018, 0.03, [cx, 1.885, Z]);
  for (let x = x0 + 0.1; x < x1; x += 0.13) bag.add(M.brass, new THREE.TorusGeometry(0.032, 0.006, 6, 16), [x, 1.917, Z]);
  for (const [a, b] of [[x0, 0.2], [0.7, x1]]) bag.box(M.brass, b - a, 0.028, 0.035, [(a + b) / 2, 1.095, Z]);
  for (const x of [0.2, 0.7]) bag.box(M.brass, 0.024, 0.17, 0.035, [x, 1.165, Z]);
  bag.add(M.brass, new THREE.TorusGeometry(0.25, 0.012, 8, 28, Math.PI), [0.45, 1.19, Z], [0, 0, 0], [1, 0.3, 1]);
  bag.box(M.black, 0.26, 0.02, 0.2, [0.45, 1.09, -0.66]);
  for (const x of [-0.6, 2.05]) { bag.cyl(M.brass, 0.07, 0.08, 0.025, [x, 1.095, -0.78]); bag.rod(M.brass, [x, 1.1, -0.78], [x, 1.36, -0.8], 0.012); }
  bag.box(M.walnut, 0.28, 0.035, 0.2, [1.45, 1.1, -0.78]); bag.box(M.white, 0.24, 0.02, 0.17, [1.45, 1.126, -0.78]);
  bag.cyl(M.iron, 0.035, 0.045, 0.06, [1.72, 1.11, -0.7]); bag.rod(M.iron, [1.72, 1.12, -0.7], [1.79, 1.29, -0.72], 0.006);
  bag.flush(scene);
  const shade = std("#1f6b4a", null, { roughness: 0.25, metalness: 0.2, emissive: "#0c3a26", side: THREE.DoubleSide });
  const glow = new THREE.MeshBasicMaterial({ color: new THREE.Color(2.4, 1.3, 0.7), toneMapped: false });
  for (const x of [-0.6, 2.05]) {
    const s = new THREE.Mesh(new THREE.CylinderGeometry(0.075, 0.075, 0.28, 20, 1, true, 0, Math.PI), shade); s.position.set(x, 1.37, -0.8); s.rotation.z = Math.PI / 2; s.rotation.x = -Math.PI / 2; scene.add(s);
    const b = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.02, 0.22, 10), glow); b.position.set(x, 1.37, -0.79); b.rotation.z = Math.PI / 2; scene.add(b);
  }
  const shine = canvasTex(512, 256, (g) => {
    g.fillStyle = "rgba(190,215,255,0.07)"; g.fillRect(0, 0, 512, 256);
    for (const [x, w, a] of [[30, 34, 0.34], [80, 10, 0.28], [380, 56, 0.2], [455, 14, 0.34]]) { g.fillStyle = `rgba(255,245,235,${a})`; g.beginPath(); g.moveTo(x, 256); g.lineTo(x + 90, 0); g.lineTo(x + 90 + w, 0); g.lineTo(x + w, 256); g.fill(); }
  });
  const gm = new THREE.MeshBasicMaterial({ map: shine, transparent: true, depthWrite: false, toneMapped: false, side: THREE.DoubleSide });
  const s = new THREE.Shape(); s.moveTo(x0, 1.1); s.lineTo(0.2, 1.1); s.lineTo(0.2, 1.25); s.quadraticCurveTo(0.45, 1.34, 0.7, 1.25); s.lineTo(0.7, 1.1); s.lineTo(x1, 1.1); s.lineTo(x1, 1.93); s.lineTo(x0, 1.93); s.closePath();
  const gg = new THREE.ShapeGeometry(s, 16), p = gg.attributes.position as THREE.BufferAttribute, uv = gg.attributes.uv as THREE.BufferAttribute;
  for (let i = 0; i < p.count; i++) uv.setXY(i, (p.getX(i) - x0) / W, (p.getY(i) - 1.1) / 0.83);
  const glass = new THREE.Mesh(gg, gm); glass.position.z = Z; scene.add(glass);
  const posts = new Bag(), rope = std("#8c1c28", null, { roughness: 0.8 });
  for (const run of [[[1.78, -0.1], [2.15, 0.85], [2.45, 1.9]], [[-2.75, -1.6], [-2.85, -0.3], [-2.95, 1.1]]]) {
    run.forEach(([x, z], i) => {
      posts.cyl(M.brass, 0.14, 0.16, 0.04, [x, 0.02, z]); posts.cyl(M.brass, 0.028, 0.028, 0.92, [x, 0.48, z]); posts.add(M.brass, new THREE.SphereGeometry(0.052, 16, 12), [x, 0.98, z]);
      if (!i) return;
      const [px, pz] = run[i - 1];
      const c = new THREE.CatmullRomCurve3([new THREE.Vector3(px, 0.9, pz), new THREE.Vector3((px + x) / 2, 0.7, (pz + z) / 2), new THREE.Vector3(x, 0.9, z)]);
      posts.add(rope, new THREE.TubeGeometry(c, 20, 0.028, 8));
    });
  }
  posts.flush(scene);
  const note = canvasTex(256, 128, (g) => {
    g.fillStyle = "#3f8f52"; g.fillRect(0, 0, 256, 128); g.strokeStyle = "#1c4f30"; g.lineWidth = 9; g.strokeRect(12, 12, 232, 104);
    g.lineWidth = 4; g.beginPath(); g.ellipse(128, 64, 34, 40, 0, 0, 7); g.stroke(); g.fillStyle = "#1c4f30"; for (const x of [42, 214]) { g.beginPath(); g.arc(x, 64, 15, 0, 7); g.fill(); }
  });
  const top = std("#ffffff", note, { bumpScale: 0, roughness: 0.8 }), edge = std("#5fa668"), band = std("#efe6da");
  const cash = new THREE.Group(), r = rng(4), mats = [edge, edge, top, edge, edge, edge];
  [[0.33, -0.64, 6], [0.47, -0.67, 8], [0.61, -0.63, 5]].forEach(([x, z, n]) => {
    for (let i = 0; i < n; i++) { const m = new THREE.Mesh(new THREE.BoxGeometry(0.125, 0.012, 0.2), mats); m.position.set(x + (r() - 0.5) * 0.008, 1.108 + i * 0.013, z); m.rotation.y = (r() - 0.5) * 0.09; m.castShadow = true; cash.add(m); }
    const b = new THREE.Mesh(new THREE.BoxGeometry(0.135, n * 0.013 + 0.006, 0.045), band); b.position.set(x, 1.102 + (n * 0.013) / 2, z); cash.add(b);
  });
  scene.add(cash);
  return { cash };
};
