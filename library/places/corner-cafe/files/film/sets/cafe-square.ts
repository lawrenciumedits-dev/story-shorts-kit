import * as THREE from "three";
import { flat, mesh, box, cyl, ball, ext, canvasTex, rng } from "../../../../../toon/kit";
import { NOINK } from "../night";
export const cafeSquare = (root: THREE.Object3D, M: (c: string) => THREE.Material) => {
  const g = new THREE.Group(); root.add(g);
  const r = rng(31);
  const sky = canvasTex(1024, 1024, (c) => {
    const gr = c.createLinearGradient(0, 0, 0, 1024); gr.addColorStop(0, "#1f86e8"); gr.addColorStop(0.5, "#6cc4f8"); gr.addColorStop(0.74, "#ffe8b8"); gr.addColorStop(1, "#ffd28a"); c.fillStyle = gr; c.fillRect(0, 0, 1024, 1024);
    for (const [x, y, s] of [[300, 330, 1], [560, 250, 0.7], [760, 420, 1.15], [120, 500, 0.6], [900, 180, 0.8], [440, 520, 0.6]] as const) {
      for (const [col, dy] of [["#d8d2f0", 9], ["#fffdf4", 0]] as const) { c.fillStyle = col; c.beginPath(); for (const [dx, ry, rr] of [[-46, 8, 26], [-12, -10, 40], [30, -2, 32], [58, 12, 20]] as const) { c.moveTo(x + dx * s + rr * s, y + (ry + dy) * s); c.arc(x + dx * s, y + (ry + dy) * s, rr * s, 0, 7); } c.rect(x - 60 * s, y + (8 + dy) * s, 130 * s, 26 * s); c.fill(); }
    }
  });
  const bk = mesh(g, new THREE.PlaneGeometry(52, 34), flat("#ffffff", sky), 0, 9, -26, false, false); bk.layers.set(NOINK);
  const cob = canvasTex(512, 512, (c) => {
    c.fillStyle = "#c99a72"; c.fillRect(0, 0, 512, 512);
    for (let j = 0; j < 12; j++) for (let i = 0; i < 12; i++) { const x = i * 43 + (j % 2) * 21, y = j * 43; c.fillStyle = ["#f0cc98", "#e6b886", "#f8d8a8"][Math.floor(r() * 3)]; c.beginPath(); c.roundRect(x, y, 37, 36, 13); c.fill(); }
  });
  cob.wrapS = cob.wrapT = THREE.RepeatWrapping; cob.repeat.set(12, 10);
  const gm = M("#ffffff").clone() as THREE.MeshToonMaterial; gm.map = cob;
  mesh(g, new THREE.PlaneGeometry(40, 25).rotateX(-Math.PI / 2), gm, 0, -0.015, -14.3, false);
  const gable = (w: number, h: number, peak: number) => { const s = new THREE.Shape(); s.moveTo(-w / 2, 0); s.lineTo(w / 2, 0); s.lineTo(w / 2, h); s.lineTo(0, h + peak); s.lineTo(-w / 2, h); s.lineTo(-w / 2, 0); return s; };
  const arch = (hw: number, h: number) => { const s = new THREE.Shape(); s.moveTo(-hw, 0); s.lineTo(hw, 0); s.lineTo(hw, h); s.absarc(0, h, hw, 0, Math.PI, false); s.lineTo(-hw, 0); return s; };
  const house = (x: number, z: number, w: number, h: number, wall: string, roof: string, sh: string) => {
    const p = new THREE.Group(); p.position.set(x, 0, z); p.rotation.y = -x * 0.04; g.add(p);
    const peak = w * 0.42, len = Math.hypot(w / 2, peak) + 0.2, ang = Math.atan2(peak, w / 2);
    ext(p, M(wall), gable(w, h, peak), 1, 0, 0, -1);
    for (const s of [-1, 1]) box(p, M(roof), len, 0.16, 1.3, s * (w / 4 + 0.05), h + peak / 2 + 0.06, -0.5).rotation.z = -s * ang;
    box(p, M("#a83428"), 0.18, 0.18, 1.34, 0, h + peak + 0.11, -0.5);
    box(p, M(wall), 0.24, 0.6, 0.24, w * 0.28, h + peak * 0.7, -0.5); box(p, M("#a83428"), 0.32, 0.09, 0.32, w * 0.28, h + peak * 0.7 + 0.32, -0.5);
    const win = (px: number, py: number) => { box(p, M("#fff8e8"), 0.4, 0.54, 0.06, px, py, 0.01); box(p, M("#2a7ad0"), 0.3, 0.44, 0.04, px, py, 0.05); box(p, M("#fff8e8"), 0.04, 0.44, 0.03, px, py, 0.075); for (const s of [-1, 1]) box(p, M(sh), 0.14, 0.52, 0.05, px + s * 0.28, py, 0.03); };
    for (let py = 1.55; py < h - 0.2; py += 0.85) for (const k of [-0.25, 0.25]) win(k * w, py);
    win(0, h + peak * 0.3);
    box(p, M("#7a4a34"), 0.46, 0.9, 0.06, -w * 0.2, 0.45, 0.02); win(w * 0.22, 0.6);
  };
  house(-6.3, -10.5, 2.8, 2.7, "#ffb892", "#e2523a", "#1565d8"); house(-3.2, -11.5, 2.6, 2.2, "#fff0c8", "#c93f30", "#2f9a58");
  house(1.6, -10.8, 2.5, 2.5, "#ffd878", "#ef6a3c", "#2f9a58"); house(4.3, -9.6, 2.4, 2.0, "#cfe0ff", "#e2523a", "#e8412f");
  house(7.2, -10.2, 2.8, 2.8, "#ffe0a0", "#c93f30", "#1565d8"); house(-9.4, -9.4, 2.8, 2.3, "#cfe0ff", "#ef6a3c", "#e8412f");
  const ch = new THREE.Group(); ch.position.set(-0.85, 0, -14); ch.scale.setScalar(0.4); g.add(ch);
  const stone = M("#fff0d0"), stone2 = M("#e4cca4"), slate = M("#5a62a8");
  box(ch, stone, 3.0, 8.6, 3.0, 0, 4.3, 0);
  for (const y of [3.0, 6.2, 8.6]) box(ch, stone2, 3.3, 0.24, 3.3, 0, y, 0);
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) { box(ch, stone2, 0.4, 8.6, 0.4, sx * 1.45, 4.3, sz * 1.45); mesh(ch, new THREE.ConeGeometry(0.3, 1.0, 8), slate, sx * 1.45, 9.2, sz * 1.45); }
  mesh(ch, new THREE.ConeGeometry(2.0, 5.4, 4), slate, 0, 11.4, 0).rotation.y = Math.PI / 4;
  cyl(ch, M("#3a3458"), 0.07, 0.07, 0.9, 0, 14.4, 0, 8); ball(ch, M("#ffc531"), 0.24, 0, 14.2, 0); box(ch, M("#ffc531"), 0.7, 0.36, 0.1, 0.18, 14.9, 0);
  mesh(ch, new THREE.CircleGeometry(0.78, 32), flat("#fffdf2"), 0, 7.4, 1.53, false, false); mesh(ch, new THREE.TorusGeometry(0.8, 0.13, 10, 32), M("#e8a838"), 0, 7.4, 1.53, false);
  box(ch, M("#2a2038"), 0.13, 0.6, 0.04, 0, 7.64, 1.58); box(ch, M("#2a2038"), 0.46, 0.13, 0.04, 0.18, 7.4, 1.58);
  ext(ch, stone2, arch(0.86, 1.7), 0.08, 0, 0, 1.5); ext(ch, M("#7a4a34"), arch(0.64, 1.6), 0.08, 0, 0, 1.55);
  ext(ch, M("#2a2a58"), arch(0.3, 0.8), 0.06, -0.62, 4.3, 1.5); ext(ch, M("#2a2a58"), arch(0.3, 0.8), 0.06, 0.62, 4.3, 1.5);
  for (const [x, z, s] of [[-4.7, -8.6, 0.75], [3.1, -8.4, 0.6], [6, -7.6, 0.85], [-7.8, -7.4, 0.9], [-2.2, -15, 1.1], [5.4, -15, 1.3], [-6.6, -15, 1.2], [10, -13, 1.2], [-11, -13, 1.3]] as const) {
    cyl(g, M("#8a5636"), 0.09 * s, 0.16 * s, 1.4 * s, x, 0.7 * s, z, 8);
    for (const [dx, dy, rr] of [[0, 1.8, 0.72], [-0.52, 1.5, 0.48], [0.55, 1.55, 0.5], [0.08, 2.4, 0.46]] as const) ball(g, M(rr > 0.6 ? "#3fae3b" : "#62c641"), rr * s, x + dx * s, dy * s, z);
  }
  cyl(g, M("#e4cca4"), 0.85, 0.95, 0.34, 0.75, 0.17, -7, 28); cyl(g, M("#58c0f0"), 0.74, 0.74, 0.06, 0.75, 0.36, -7, 28); cyl(g, M("#fff0d0"), 0.11, 0.16, 0.6, 0.75, 0.6, -7, 14); cyl(g, M("#e4cca4"), 0.32, 0.18, 0.12, 0.75, 0.93, -7, 20); ball(g, M("#ffc531"), 0.09, 0.75, 1.08, -7);
  for (const [x, w, h, c] of [[-13, 8, 3.6, "#77c040"], [-4, 7, 2.6, "#8ccc44"], [5, 8, 3.2, "#5cab3c"], [14, 8, 3.8, "#77c040"]] as const) { const m = mesh(g, new THREE.SphereGeometry(1, 36, 12, 0, Math.PI * 2, 0, Math.PI / 2), M(c), x, -0.2, -21, false, false); m.scale.set(w, h, 3); }
  g.traverse((o) => (o.castShadow = false));
};
