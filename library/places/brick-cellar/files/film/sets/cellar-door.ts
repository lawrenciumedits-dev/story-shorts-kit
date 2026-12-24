import * as THREE from "three";
import { rng, canvasTex, toon, flat, mesh, box, ball, cyl, glow } from "../../../../../toon/kit";
import { group, noink } from "./set-kit";
export const cellarDoor = (root: THREE.Object3D) => {
  const stone = toon("#a08c90"), stoneD = toon("#705c6c"), side = toon("#6c4c60", null, { side: THREE.DoubleSide });
  const wood = toon("#8c5434"), woodD = toon("#5c3428"), woodL = toon("#a46a40"), iron = toon("#3c2c38");
  for (let i = 0; i < 4; i++) {
    const h = 0.21 * (i + 1), z = -2.36 - i * 0.3;
    box(root, stoneD, 1.0, h - 0.035, 0.3, 1.15, (h - 0.035) / 2, z); box(root, stone, 1.0, 0.035, 0.34, 1.15, h - 0.0175, z + 0.02);
  }
  box(root, stone, 1.0, 0.84, 0.6, 1.15, 0.42, -3.71);
  for (const x of [0.64, 1.66]) mesh(root, new THREE.PlaneGeometry(1.85, 2.5).rotateY(Math.PI / 2), side, x, 1.25, -3.12, false, true);
  const sky = canvasTex(512, 768, (g) => {
    const gr = g.createLinearGradient(0, 0, 0, 768); gr.addColorStop(0, "#1c1c4c"); gr.addColorStop(0.65, "#404488"); gr.addColorStop(1, "#8c70a0"); g.fillStyle = gr; g.fillRect(0, 0, 512, 768);
    const q = rng(12); g.fillStyle = "#fff4d8"; for (let i = 0; i < 60; i++) { g.beginPath(); g.arc(q() * 512, q() * 420, 1.5 + q() * 3, 0, 7); g.fill(); }
    g.fillStyle = "#241c3c"; g.beginPath(); g.moveTo(0, 768); g.lineTo(0, 600); g.lineTo(90, 520); g.lineTo(180, 610); g.lineTo(250, 590); g.lineTo(340, 500); g.lineTo(420, 580); g.lineTo(512, 560); g.lineTo(512, 768); g.fill();
    g.fillRect(360, 470, 34, 80);
  });
  noink(mesh(root, new THREE.PlaneGeometry(2.0, 3.0), flat("#ffffff", sky), 1.15, 1.9, -4.05, false, false));
  noink(mesh(root, new THREE.PlaneGeometry(1.1, 1.9).rotateX(Math.PI / 2), flat("#1c1c4c", null, { side: THREE.DoubleSide }), 1.15, 2.5, -3.14, false, false));
  const beamTex = canvasTex(64, 512, (g) => {
    g.filter = "blur(6px)"; const gr = g.createLinearGradient(0, 512, 0, 0); gr.addColorStop(0, "rgba(220,226,255,0.8)"); gr.addColorStop(1, "rgba(200,210,255,0.1)"); g.fillStyle = gr;
    g.beginPath(); g.moveTo(27, 512); g.lineTo(8, 0); g.lineTo(56, 0); g.lineTo(37, 512); g.fill();
  });
  const beam = noink(mesh(root, new THREE.PlaneGeometry(0.34, 2.2).translate(0, 1.1, 0), flat("#ffffff", beamTex, { transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, opacity: 0.6 }), 1.25, 1.0, -4.02, false, false));
  for (const x of [0.6, 1.7]) box(root, woodD, 0.11, 2.04, 0.12, x, 1.02, -2.2);
  box(root, woodD, 1.22, 0.13, 0.13, 1.15, 2.065, -2.2);
  for (let i = -3; i <= 3; i++) box(root, i % 2 ? stone : stoneD, 0.17, 0.17, 0.07, 1.15 + i * 0.18, 2.23 - Math.abs(i) * 0.008, -2.18);
  const hinge = group(root, 1.65, 0, -2.13);
  for (let i = 0; i < 5; i++) box(hinge, i % 2 ? wood : woodL, 0.196, 1.98, 0.075, -0.1 - i * 0.199, 0.99, 0);
  for (const y of [0.35, 1.62]) {
    box(hinge, iron, 0.86, 0.085, 0.022, -0.44, y, 0.045);
    for (let i = 0; i < 5; i++) ball(hinge, iron, 0.02, -0.08 - i * 0.18, y, 0.062);
    cyl(hinge, iron, 0.03, 0.03, 0.16, -0.01, y, 0.045, 10);
  }
  mesh(hinge, new THREE.TorusGeometry(0.06, 0.014, 8, 24), iron, -0.82, 1.02, 0.06); ball(hinge, iron, 0.028, -0.82, 1.09, 0.05);
  const spillTex = canvasTex(256, 256, (g) => {
    g.filter = "blur(10px)"; const gr = g.createLinearGradient(0, 14, 0, 242); gr.addColorStop(0, "rgba(150,160,240,0.7)"); gr.addColorStop(1, "rgba(120,130,220,0)"); g.fillStyle = gr;
    g.beginPath(); g.moveTo(70, 14); g.lineTo(186, 14); g.lineTo(236, 242); g.lineTo(20, 242); g.fill();
  });
  const spill = noink(mesh(root, new THREE.PlaneGeometry(1.6, 1.7).rotateX(-Math.PI / 2), flat("#ffffff", spillTex, { transparent: true, depthWrite: false, blending: THREE.AdditiveBlending }), 1.15, 0.01, -1.35, false, false));
  spill.renderOrder = 0.7;
  const halo = noink(glow(root, 1.15, 1.2, -2.3, 1.4, 2.2, "130,140,230", 0.3, 1));
  const moon = new THREE.PointLight("#8c98ff", 0, 3.5, 1); moon.position.set(1.15, 1.6, -2.75); root.add(moon);
  return (open: number, T: number) => {
    hinge.rotation.y = open * 1.75;
    beam.rotation.z = 0.5 * Math.sin(T * 0.45);
    (spill.material as THREE.MeshBasicMaterial).opacity = open; (halo.material as THREE.SpriteMaterial).opacity = open;
    spill.visible = halo.visible = open > 0.001;
    moon.intensity = 3.2 * open;
  };
};
