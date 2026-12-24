import * as THREE from "three";
import { toon, box, cyl, ball, tube, ext, mesh, rng, canvasTex, G } from "../../../../../toon/kit";
import { NOINK } from "../night";
import { Set3 } from "./common";
import { V3, World } from "../../../../types";
import { mats, group, bake } from "./camp-kit";
import { stage, rbox, paint, card, floor, planks, spot, sides, star, c01, sm } from "./desk-kit";
const Z = -2.8, WY = 2.75, WR = 0.62;
const SEASON = [
  { sky: ["#3fa0f0", "#d0eeff"], leaf: ["#ff9ac0", "#ffc4dc", "#ff78a8"], ground: "#8ad04a", dot: "#fff0f6", beam: "#ffe0d0", sun: "#ffe8d8", shade: "#c9c3ea", key: "#ffffff" },
  { sky: ["#0a72e0", "#a8e2ff"], leaf: ["#2f9438", "#62c641", "#3fae3b"], ground: "#6fc436", dot: "", beam: "#fff0b0", sun: "#fff1d4", shade: "#c9c3ea", key: "#ffffff" },
  { sky: ["#5a90d0", "#ffd8a0"], leaf: ["#ff8a20", "#ffc030", "#d84a20"], ground: "#c8a030", dot: "#ff9a20", beam: "#ffbe60", sun: "#ffd09a", shade: "#d0b4d8", key: "#fff2e0" },
  { sky: ["#8aa8d8", "#e8f0ff"], leaf: ["#ffffff", "#e0eaff", "#c8d8f8"], ground: "#f4f8ff", dot: "#ffffff", beam: "#d8e8ff", sun: "#e0eaff", shade: "#b4bcec", key: "#f4f8ff" },
  { sky: ["#0e0a48", "#3a2a94"], leaf: ["#1c4a60", "#28607a", "#143a50"], ground: "#24486a", dot: "#ffe890", beam: "#8ab0ff", sun: "#a4b8ff", shade: "#8c84d8", key: "#e4ecff" },
];
const view = (i: number) => (g: G) => {
  const s = SEASON[i], w = g.canvas.width, r = rng(21);
  g.beginPath(); g.arc(w / 2, w / 2, w / 2, 0, 7); g.clip();
  const gr = g.createLinearGradient(0, 0, 0, w); gr.addColorStop(0, s.sky[0]); gr.addColorStop(0.75, s.sky[1]); g.fillStyle = gr; g.fillRect(0, 0, w, w);
  if (i === 4) { g.fillStyle = "#ffe9a0"; g.beginPath(); g.arc(w * 0.68, w * 0.3, w * 0.12, 0, 7); g.fill(); g.fillStyle = "#fff"; for (let j = 0; j < 30; j++) g.fillRect(r() * w, r() * w * 0.6, 4, 4); }
  g.fillStyle = s.ground; g.beginPath(); g.ellipse(w * 0.6, w * 1.02, w * 0.8, w * 0.27, 0, 0, 7); g.fill();
  g.strokeStyle = "#5a3424"; g.lineWidth = w * 0.06; g.lineCap = "round";
  for (const [a, b, c, d] of [[0.2, 0.98, 0.28, 0.55], [0.26, 0.68, 0.46, 0.45], [0.28, 0.58, 0.12, 0.4]]) { g.beginPath(); g.moveTo(a * w, b * w); g.lineTo(c * w, d * w); g.stroke(); }
  for (let j = 0; j < 26; j++) { const a = r() * 7, q = Math.sqrt(r()); if (i === 3 && j > 9) break; g.fillStyle = s.leaf[j % 3]; g.beginPath(); g.arc(w * (0.27 + Math.cos(a) * q * 0.27), w * (0.4 + Math.sin(a) * q * 0.19), w * (i === 3 ? 0.04 : 0.075), 0, 7); g.fill(); }
  if (s.dot && i !== 4) for (let j = 0; j < 34; j++) { g.fillStyle = s.dot; g.beginPath(); g.arc(r() * w, r() * w, w * 0.016, 0, 7); g.fill(); }
};
const boards = (w: number, h: number, seed: number) => paint(w * 120, h * 120, (g) => {
  g.setTransform(120, 0, 0, 120, 0, 0); const r = rng(seed);
  for (let x = 0; x < w; x += 0.42) { g.fillStyle = ["#b87038", "#c47c40", "#aa6632"][Math.floor(r() * 3)]; g.fillRect(x, 0, 0.43, h); g.fillStyle = "#6a3818"; g.fillRect(x, 0, 0.03, h); g.fillStyle = "rgba(255,220,160,0.18)"; g.fillRect(x + 0.08, r() * h, 0.04, 1 + r() * 2); g.fillStyle = "#7a4422"; for (let i = 0; i < 2; i++) { g.beginPath(); g.ellipse(x + 0.22, r() * h, 0.04, 0.07, 0, 0, 7); g.fill(); } }
});
const web = (g: G) => {
  const w = g.canvas.width; g.strokeStyle = "rgba(245,242,255,0.92)"; g.lineWidth = w * 0.008;
  const ang = [0, 0.24, 0.52, 0.82, 1.1, 1.36, Math.PI / 2];
  for (const a of ang) { g.beginPath(); g.moveTo(0, 0); g.lineTo(Math.cos(a) * w, Math.sin(a) * w); g.stroke(); }
  for (let q = 0.2; q < 1; q += 0.16) { g.beginPath(); g.moveTo(q * w, 0); for (let i = 1; i < ang.length; i++) { const m = (ang[i] + ang[i - 1]) / 2; g.quadraticCurveTo(Math.cos(m) * q * w * 0.82, Math.sin(m) * q * w * 0.82, Math.cos(ang[i]) * q * w, Math.sin(ang[i]) * q * w); } g.stroke(); }
};
export const atticSet = (): Set3 => {
  const { set, root, sun } = stage("#7a4826", { sky: "#e0d0ff", ground: "#d09068", k: 0.62, amb: 0.6 });
  const M = mats(), still = group(root);
  const beam = M.t("#8a4e28"), wood = M.t("#d89650"), brass = M.t("#ffc23c"), strap = M.t("#6a3420"), olive = M.t("#6f9a3a"), olive2 = M.t("#83ae44"), red = M.t("#e8322c"), iron = M.t("#4a4460"), cloth = M.t("#e4dcf4");
  const dusty: [THREE.MeshToonMaterial, THREE.Color][] = [];
  const dm = (col: string) => { const m = toon(col); dusty.push([m, new THREE.Color(col)]); return m; };
  const lidM = dm("#2f7a80"), lidStrap = dm("#6a3420"), lidBrass = dm("#ffc23c"), card1 = dm("#d2a466"), card2 = dm("#bc8a52"), dCloth = dm("#e4dcf4");
  floor(root, (g) => {
    planks(g, ["#c88444", "#b8763a", "#d49050"], "#6a3818", 0.36, 17);
    spot(g, 0, 0.05, 2.5, 1.7, 0.45); spot(g, 0, Z, 12, 1.4, 0.45); spot(g, -2.0, -1.6, 1.6, 1.0); spot(g, 2.0, -1.7, 1.6, 1.0);
    g.fillStyle = "#a83c48"; g.beginPath(); g.ellipse(0, 0.25, 1.9, 1.35, 0, 0, 7); g.fill(); g.strokeStyle = "#ffc860"; g.lineWidth = 0.08; g.beginPath(); g.ellipse(0, 0.25, 1.68, 1.16, 0, 0, 7); g.stroke(); g.strokeStyle = "#3a8a8a"; g.beginPath(); g.ellipse(0, 0.25, 1.45, 0.96, 0, 0, 7); g.stroke();
    spot(g, 0, 0.05, 2.3, 1.5, 0.45);
  });
  mesh(still, new THREE.PlaneGeometry(12, 9), boards(12, 9, 2), 0, 4.5, Z, false, true);
  sides(still, boards(15.3, 9, 5), Z);
  const bar = (x0: number, y0: number, x1: number, y1: number, t: number, m: THREE.Material, z: number) => { const l = Math.hypot(x1 - x0, y1 - y0), b = rbox(still, m, l, t, 0.22, (x0 + x1) / 2, (y0 + y1) / 2, z, 0.06); b.rotation.z = Math.atan2(y1 - y0, x1 - x0); b.castShadow = false; return b; };
  for (const s of [-1, 1]) {
    const roof = new THREE.Shape([new THREE.Vector2(0, 5.3), new THREE.Vector2(s * 4.3, 1.1), new THREE.Vector2(s * 6, 1.1), new THREE.Vector2(s * 6, 9), new THREE.Vector2(0, 9)]);
    mesh(still, new THREE.ShapeGeometry(roof), M.t("#7a4022"), 0, 0, Z + 0.02, false, true);
    for (let i = 1; i < 7; i++) bar(0, 5.3 + i * 0.55, s * 6, 5.3 + i * 0.55 - 5.86, 0.035, M.t("#5a2c18"), Z - 0.06);
    bar(0, 5.3, s * 4.5, 0.9, 0.3, beam, Z + 0.14);
    bar(s * 2.05, 0, s * 2.05, 3.3, 0.2, beam, Z + 0.1);
    bar(s * 4.3, 0, s * 4.3, 1.2, 0.3, beam, Z + 0.16);
    bar(s * 2.0, 3.0, s * 1.4, 3.85, 0.13, beam, Z + 0.12);
  }
  bar(-2.4, 3.9, 2.4, 3.9, 0.24, beam, Z + 0.2); bar(0, 3.9, 0, 5.3, 0.2, beam, Z + 0.1);
  for (const [y, z] of [[5.7, -1.4], [6.6, 0.6]]) rbox(still, beam, 12, 0.3, 0.3, 0, y, z, 0.07).castShadow = false;
  const r = rng(8);
  for (const [x, y] of [[-1.6, 3.45], [-1.25, 3.5], [1.45, 3.48]]) { cyl(still, iron, 0.007, 0.007, 0.35, x, y + 0.12, Z + 0.3, 6).castShadow = false; for (let i = 0; i < 7; i++) { const l = ball(still, M.t(i % 2 ? "#9ab040" : "#c8a040"), 0.07, x + (r() - 0.5) * 0.18, y - 0.1 - r() * 0.2, Z + 0.3); l.scale.y = 1.6; l.castShadow = false; } }
  for (const [x, y, c] of [[-2.9, 4.4, "#e8503c"], [3.0, 4.7, "#3a9aa0"], [1.2, 5.0, "#ffc23c"]] as const) { cyl(still, iron, 0.008, 0.008, 5.8 - y, x, (5.8 + y) / 2, -1.4, 6).castShadow = false; const l = ball(still, M.t(c), 0.26, x, y, -1.4); l.scale.y = 1.15; l.castShadow = false; cyl(still, iron, 0.1, 0.1, 0.06, x, y + 0.3, -1.4).castShadow = false; cyl(still, iron, 0.1, 0.1, 0.06, x, y - 0.3, -1.4).castShadow = false; }
  const panes = SEASON.map((_, i) => { const m = card(root, WR * 2, WR * 2, 0, WY, Z + 0.03 + i * 0.001, view(i), 512, true); m.renderOrder = 0.1 + i * 0.01; return m.material as THREE.MeshBasicMaterial; });
  mesh(still, new THREE.TorusGeometry(WR, 0.09, 14, 64), wood, 0, WY, Z + 0.08, false, true);
  rbox(still, wood, 0.055, WR * 2, 0.05, 0, WY, Z + 0.07); rbox(still, wood, WR * 2, 0.055, 0.05, 0, WY, Z + 0.07);
  const beamTex = canvasTex(256, 512, (g) => {
    const gr = g.createLinearGradient(0, 0, 0, 512); gr.addColorStop(0, "rgba(255,255,255,0.85)"); gr.addColorStop(0.75, "rgba(255,255,255,0.35)"); gr.addColorStop(1, "rgba(255,255,255,0)");
    g.filter = "blur(7px)"; g.fillStyle = gr; g.beginPath(); g.moveTo(92, 0); g.lineTo(164, 0); g.lineTo(244, 512); g.lineTo(12, 512); g.fill();
  });
  const beamM = new THREE.MeshBasicMaterial({ map: beamTex, transparent: true, opacity: 0.4, depthWrite: false, blending: THREE.AdditiveBlending, fog: false, side: THREE.DoubleSide });
  const shaft = (() => {
    const top: V3 = [0, WY + 0.2, Z + 0.12], end: V3 = [0.15, 0.3, -0.1], w0 = 1.5, w1 = 2.1;
    const geo = new THREE.BufferGeometry();
    geo.setAttribute("position", new THREE.Float32BufferAttribute([top[0] - w0 / 2, top[1], top[2], top[0] + w0 / 2, top[1], top[2], end[0] - w1 / 2, end[1], end[2], end[0] + w1 / 2, end[1], end[2]], 3));
    geo.setAttribute("uv", new THREE.Float32BufferAttribute([0, 1, 1, 1, 0, 0, 1, 0], 2)); geo.setIndex([0, 2, 1, 2, 3, 1]);
    const m = mesh(root, geo, beamM, 0, 0, 0, false, false); m.layers.set(NOINK); m.renderOrder = 1.5; return m;
  })();
  shaft.frustumCulled = false;
  const body = M.t("#3a9096"), inner = M.t("#f0d8a8");
  const trunk = group(still);
  rbox(trunk, body, 1.7, 0.1, 0.9, 0, 0.09, 0, 0.03);
  for (const z of [-0.415, 0.415]) rbox(trunk, body, 1.7, 0.54, 0.07, 0, 0.33, z, 0.025);
  for (const x of [-0.815, 0.815]) rbox(trunk, body, 0.07, 0.54, 0.9, x, 0.33, 0, 0.025);
  rbox(trunk, inner, 1.56, 0.03, 0.76, 0, 0.155, 0, 0.008);
  for (const x of [-0.5, 0.5]) { rbox(trunk, strap, 0.13, 0.55, 0.025, x, 0.32, 0.46, 0.008); rbox(trunk, brass, 0.17, 0.11, 0.035, x, 0.47, 0.47, 0.015); }
  for (const x of [-0.82, 0.82]) for (const z of [-0.42, 0.42]) for (const y of [0.11, 0.55]) rbox(trunk, brass, 0.13, 0.13, 0.13, x, y, z, 0.035);
  rbox(trunk, brass, 0.18, 0.18, 0.04, 0, 0.47, 0.465, 0.025); ball(trunk, strap, 0.025, 0, 0.45, 0.49);
  for (const s of [-1, 1]) mesh(trunk, new THREE.TorusGeometry(0.1, 0.024, 8, 24, Math.PI).rotateZ(Math.PI).rotateY(Math.PI / 2), strap, s * 0.87, 0.4, 0);
  const lid = group(root, 0, 0.605, -0.45);
  rbox(lid, lidM, 1.72, 0.05, 0.92, 0, 0.13, 0.46, 0.022);
  for (const z of [0.03, 0.89]) rbox(lid, lidM, 1.72, 0.14, 0.06, 0, 0.07, z, 0.025);
  for (const x of [-0.83, 0.83]) rbox(lid, lidM, 0.06, 0.14, 0.92, x, 0.07, 0.46, 0.025);
  mesh(lid, new THREE.PlaneGeometry(1.6, 0.8).rotateX(Math.PI / 2), paint(512, 256, (g) => { g.fillStyle = "#f0d8a8"; g.fillRect(0, 0, 512, 256); g.fillStyle = "#d8a860"; for (let x = 0; x < 512; x += 64) g.fillRect(x, 0, 26, 256); g.strokeStyle = "#8a5a34"; g.lineWidth = 12; g.strokeRect(10, 10, 492, 236); }), 0, 0.103, 0.46, false, false);
  for (const x of [-0.5, 0.5]) { rbox(lid, lidStrap, 0.13, 0.03, 0.94, x, 0.158, 0.46, 0.008); rbox(lid, lidStrap, 0.13, 0.16, 0.025, x, 0.075, 0.925, 0.008); }
  for (const x of [-0.82, 0.82]) for (const z of [0.05, 0.87]) rbox(lid, lidBrass, 0.14, 0.11, 0.14, x, 0.11, z, 0.035);
  rbox(lid, lidBrass, 0.14, 0.1, 0.035, 0, 0.04, 0.94, 0.015);
  const fold = group(still, 0, 0.17, 0); fold.scale.y = 0.84;
  rbox(fold, olive, 1.5, 0.17, 0.7, 0, 0.085, 0, 0.08);
  rbox(fold, olive2, 1.44, 0.14, 0.66, 0.02, 0.225, 0.01, 0.068);
  rbox(fold, olive, 1.38, 0.13, 0.6, -0.02, 0.345, -0.01, 0.064);
  for (const [x, y, w, m] of [[-0.46, 0.43, 0.4, olive], [-0.07, 0.445, 0.4, olive2], [0.31, 0.42, 0.38, olive]] as const) { const f = rbox(fold, m, w, 0.13, 0.62, x, y, 0, 0.065); f.rotation.y = (x + 0.1) * 0.09; }
  tube(fold, olive2, [[0.3, 0.47, -0.24], [0.56, 0.5, -0.14], [0.62, 0.48, 0.1], [0.44, 0.5, 0.26], [0.16, 0.51, 0.24]], 0.062);
  mesh(fold, new THREE.TorusGeometry(0.065, 0.024, 8, 24).rotateY(Math.PI / 2), olive, 0.16, 0.51, 0.24);
  const starG = group(fold, -0.25, 0.518, 0.02); starG.rotation.x = -Math.PI / 2 + 0.22; starG.rotation.z = 0.1;
  ext(starG, M.t("#fffaf0"), star(0.18), 0.012, 0, 0, 0);
  const valve = group(fold, 0.52, 0.43, 0.0); valve.rotation.x = 0.35;
  cyl(valve, red, 0.075, 0.085, 0.07, 0, 0.02, 0); cyl(valve, red, 0.05, 0.05, 0.1, 0, 0.07, 0); cyl(valve, M.t("#ff6048"), 0.095, 0.095, 0.045, 0, 0.13, 0); ball(valve, brass, 0.03, 0, 0.165, 0);
  const cbox = (x: number, z: number, w: number, h: number, yaw: number, m: THREE.Material, y = 0) => { const g = group(still, x, y, z, yaw); rbox(g, m, w, h, w * 0.85, 0, h / 2, 0, 0.03); rbox(g, M.t("#e8d8a0"), 0.1, h + 0.008, w * 0.85 + 0.008, 0, h / 2, 0, 0.008); };
  cbox(-1.75, -2.0, 0.75, 0.6, 0.2, card1); cbox(-1.72, -2.02, 0.52, 0.42, -0.3, card2, 0.6); cbox(-3.2, -1.7, 0.9, 0.7, -0.25, card2); cbox(3.5, -1.9, 0.9, 0.65, 0.3, card1); cbox(3.45, -1.95, 0.6, 0.45, -0.1, card2, 0.65); cbox(-4.6, -0.6, 0.8, 0.55, 0.4, card1); cbox(4.8, -0.2, 0.85, 0.7, -0.5, card2);
  const ol = group(still, -1.72, 1.02, -2.0);
  cyl(ol, brass, 0.13, 0.17, 0.05, 0, 0.025, 0); cyl(ol, brass, 0.028, 0.04, 0.42, 0, 0.25, 0); ball(ol, brass, 0.06, 0, 0.14, 0);
  cyl(ol, M.t("#ff8a4a"), 0.14, 0.3, 0.32, 0, 0.6, 0); cyl(ol, M.t("#ffd23c"), 0.31, 0.31, 0.035, 0, 0.45, 0);
  const horse = group(still, -2.75, 0, -0.95, 0.35), hm = M.t("#f2ead8"), mane = M.t("#c8582c");
  for (const z of [-0.2, 0.2]) { mesh(horse, new THREE.TorusGeometry(0.85, 0.04, 8, 40, 1.35).rotateZ(-Math.PI / 2 - 0.675), red, 0, 0.9, z); for (const x of [-0.27, 0.27]) { const l = cyl(horse, hm, 0.05, 0.045, 0.52, x, 0.34, z * 0.75); l.rotation.z = x > 0 ? 0.25 : -0.25; } }
  rbox(horse, hm, 0.75, 0.3, 0.32, 0, 0.68, 0, 0.15); const neck = rbox(horse, hm, 0.22, 0.5, 0.22, 0.34, 0.92, 0, 0.1); neck.rotation.z = -0.45;
  rbox(horse, hm, 0.4, 0.22, 0.22, 0.56, 1.14, 0, 0.1).rotation.z = -0.3;
  for (const z of [-0.07, 0.07]) { const e = cyl(horse, hm, 0.001, 0.05, 0.14, 0.44, 1.32, z, 10); e.rotation.z = 0.2; }
  ball(horse, iron, 0.028, 0.58, 1.18, 0.115);
  for (let i = 0; i < 6; i++) ball(horse, mane, 0.075, 0.4 - i * 0.055, 1.24 - i * 0.085, 0);
  tube(horse, mane, [[-0.36, 0.75, 0], [-0.52, 0.7, 0], [-0.56, 0.46, 0]], 0.06);
  rbox(horse, M.t("#3a8a8a"), 0.3, 0.1, 0.36, -0.04, 0.82, 0, 0.045);
  const ch = group(still, 2.25, 0, -1.7, -0.35);
  rbox(ch, dCloth, 0.85, 0.62, 0.7, 0, 0.33, 0, 0.14); rbox(ch, dCloth, 0.8, 0.95, 0.28, 0, 0.86, -0.22, 0.14);
  for (const x of [-0.36, 0.36]) rbox(ch, dCloth, 0.2, 0.3, 0.62, x, 0.7, 0.03, 0.09);
  for (let i = 0; i < 6; i++) { const f = cyl(ch, dCloth, 0.02, 0.09, 0.4, -0.36 + i * 0.145, 0.2, 0.35, 10); f.scale.z = 0.5; }
  const hx = 1.45, hz = Z + 0.22;
  rbox(still, wood, 0.95, 0.11, 0.07, hx + 0.1, 2.0, hz - 0.02);
  for (const x of [hx - 0.18, hx + 0.4]) ball(still, brass, 0.04, x, 1.98, hz + 0.05);
  const coatM = M.t("#5a6ab0");
  const coat = new THREE.Shape([[-0.14, 0], [0.14, 0], [0.27, -0.1], [0.36, -0.62], [0.26, -0.66], [0.21, -0.34], [0.29, -1.02], [-0.29, -1.02], [-0.21, -0.34], [-0.26, -0.66], [-0.36, -0.62], [-0.27, -0.1]].map(([x, y]) => new THREE.Vector2(x, y)));
  ext(still, coatM, coat, 0.09, hx - 0.18, 1.96, hz - 0.02);
  for (let i = 0; i < 11; i++) { const s = ball(still, M.t(["#ffd23c", "#e8412f", "#8cc830", "#ff8ac0"][i % 4]), 0.025 + r() * 0.03, hx - 0.18 + (r() - 0.5) * 0.4, 1.05 + r() * 0.7, hz + 0.07); s.scale.z = 0.25; }
  box(still, strap, 0.012, 0.95, 0.01, hx - 0.18, 1.4, hz + 0.08);
  const beret = ball(still, red, 0.2, hx + 0.4, 1.98, hz + 0.1); beret.scale.set(1.15, 0.5, 0.8); beret.rotation.z = -0.3;
  cyl(still, red, 0.014, 0.022, 0.07, hx + 0.43, 2.09, hz + 0.1, 8).rotation.z = -0.3;
  for (const [x, y, w, h, c] of [[-1.35, 1.75, 0.45, 0.55, "#c8a0e0"], [3.1, 1.9, 0.6, 0.45, "#8ad0e8"]] as const) { rbox(still, brass, w + 0.1, h + 0.1, 0.05, x, y, Z + 0.06, 0.02); rbox(still, M.t(c), w, h, 0.02, x, y, Z + 0.095, 0.006); rbox(still, M.t("#6fc436"), w, h * 0.35, 0.02, x, y - h * 0.32, Z + 0.1, 0.006); ball(still, M.t("#ffd23c"), 0.07, x + w * 0.22, y + h * 0.2, Z + 0.1).scale.z = 0.2; }
  rbox(still, M.t("#c8582c"), 0.8, 0.28, 0.4, 1.65, 0.14, -2.2, 0.09); rbox(still, M.t("#e0a040"), 0.62, 0.22, 0.36, 1.68, 0.4, -2.22, 0.08);
  const film = canvasTex(512, 256, (g) => { const q = rng(31); for (let i = 0; i < 900; i++) { g.fillStyle = `rgba(214,206,196,${0.25 + q() * 0.35})`; g.beginPath(); g.ellipse(q() * 512, q() * 256, 4 + q() * 26, 3 + q() * 12, q() * 3, 0, 7); g.fill(); } });
  const filmM = new THREE.MeshBasicMaterial({ map: film, transparent: true, opacity: 0, depthWrite: false, fog: false, color: "#d8d0c8" });
  const coatD = mesh(lid, new THREE.PlaneGeometry(1.64, 0.84).rotateX(-Math.PI / 2), filmM, 0, 0.178, 0.46, false, false); coatD.layers.set(NOINK);
  const webs: { m: THREE.Mesh; s: number }[] = [];
  const addWeb = (x: number, y: number, z: number, s: number, rz: number) => {
    const g = group(root, x, y, z); g.rotation.z = rz;
    const m = card(g, s, s, s / 2, -s / 2, 0, web, 512, true); webs.push({ m, s }); (m.userData.g = g);
  };
  addWeb(-1.36, 3.8, Z + 0.34, 0.9, 0); addWeb(1.36, 3.8, Z + 0.34, 0.9, -Math.PI / 2); addWeb(-2.14, 1.75, -1.55, 0.55, 0); addWeb(2.7, 1.35, -1.35, 0.55, -Math.PI / 2); addWeb(-0.86, 0.6, 0.48, 0.3, -Math.PI / 2 - 0.1);
  const speck = canvasTex(64, 64, (g) => { const gr = g.createRadialGradient(32, 32, 0, 32, 32, 32); gr.addColorStop(0, "rgba(255,250,235,1)"); gr.addColorStop(0.5, "rgba(255,240,215,0.7)"); gr.addColorStop(1, "rgba(255,240,215,0)"); g.fillStyle = gr; g.fillRect(0, 0, 64, 64); });
  const speckM = new THREE.SpriteMaterial({ map: speck, transparent: true, depthWrite: false, fog: false });
  const specks = Array.from({ length: 70 }, () => { const s = new THREE.Sprite(speckM); s.layers.set(NOINK); s.renderOrder = 4; root.add(s); return { s, x: (r() - 0.5) * 3.4, y: 0.4 + r() * 2.7, z: -2.2 + r() * 3.0, p: r() * 7, k: 0.012 + r() * 0.022 }; });
  bake(still);
  const grey = new THREE.Color("#b4aca4"), ca = new THREE.Color(), cb = new THREE.Color();
  const mix = (a: string, b: string, k: number) => "#" + ca.set(a).lerp(cb.set(b), k).getHexString();
  set.apply = (w: World, T: number) => {
    const a = w.woodenAttic ?? {};
    lid.rotation.x = -1.9 * sm(a.lid ?? 0);
    const d = c01(a.dust ?? 0);
    dusty.forEach(([m, c]) => m.color.copy(c).lerp(grey, d * 0.6));
    filmM.opacity = d * 0.9; coatD.visible = d > 0;
    webs.forEach(({ m, s }, i) => { const k = sm(d * 1.4 - i * 0.08); m.visible = k > 0; m.scale.setScalar(Math.max(0.001, k)); m.position.set((s * k) / 2, (-s * k) / 2, 0); });
    speckM.opacity = d * 0.85;
    specks.forEach((p) => { p.s.visible = d > 0; p.s.position.set(p.x + 0.12 * Math.sin(T * 0.35 + p.p), p.y + 0.1 * Math.sin(T * 0.27 + p.p * 2), p.z + 0.08 * Math.cos(T * 0.31 + p.p)); p.s.scale.setScalar(p.k); });
    const u = c01(a.year ?? 0) * 4, i = Math.min(3, Math.floor(u)), k = sm((u - i - 0.25) / 0.5), p = SEASON[i], q = SEASON[i + 1];
    panes.forEach((m, j) => { m.opacity = j === i ? 1 : j === i + 1 ? k : 0; m.visible = m.opacity > 0; });
    beamM.color.set(mix(p.beam, q.beam, k)); beamM.opacity = 0.42 * (1 - 0.3 * d);
    sun.color.set(mix(p.sun, q.sun, k));
    set.lit = { from: -1, key: mix(p.key, q.key, k), shade: mix(p.shade, q.shade, k), rim: "rgba(255,190,92,0.95)" };
  };
  set.apply({}, 0);
  return set;
};
