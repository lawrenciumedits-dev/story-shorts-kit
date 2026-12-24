import * as THREE from "three";
import { G, canvasTex, rng, setRamp, HARD, toon, flat, mesh, box, cyl, ball, ext, glow, contact } from "../../../../../toon/kit";
import { NIGHT } from "../night";
import { group, noink, words, say, wrapTex } from "./road-kit";
import { Set3 } from "./common";
const WZ = -0.95, DW = 0.48, DH = 2.14, X0 = -24, X1 = 28, TOP = 6.6;
const DOOR0 = -2.2;
export const hallSet = (): Set3 => {
  setRamp(HARD);
  const scene = new THREE.Scene(); scene.background = new THREE.Color("#140c34");
  const hall = group(scene), redraw: (() => void)[] = [], r = rng(63);
  const rect = (x0: number, x1: number, y0: number, y1: number) => { const g = new THREE.PlaneGeometry(x1 - x0, y1 - y0); g.translate((x0 + x1) / 2, (y0 + y1) / 2, 0); return g; };
  const skin = (x0: number, x1: number, y0: number, y1: number, z: number, m: THREE.Material, tw: number, th: number) => {
    const g = rect(x0, x1, y0, y1), pos = g.attributes.position, uv = g.attributes.uv;
    for (let i = 0; i < pos.count; i++) uv.setXY(i, pos.getX(i) / tw, pos.getY(i) / th);
    return mesh(hall, g, m, 0, 0, z, false, true);
  };
  const paint = (p: THREE.Object3D, w: number, h: number, m: THREE.Material, x: number, y: number, z: number) => noink(mesh(p, new THREE.PlaneGeometry(w, h), m, x, y, z, false, false));
  const stripes = wrapTex(canvasTex(512, 512, (g) => {
    g.fillStyle = "#6a58b8"; g.fillRect(0, 0, 512, 512);
    for (let i = 0; i < 4; i++) {
      const x = i * 128; g.fillStyle = "#514096"; g.fillRect(x, 0, 62, 512);
      g.fillStyle = "#c9a35c"; g.fillRect(x + 62, 0, 5, 512); g.fillRect(x + 123, 0, 5, 512);
      for (let j = 0; j < 4; j++) { g.fillStyle = "#8d7ad0"; g.save(); g.translate(x + 95, 64 + j * 128 + (i % 2) * 64); g.rotate(Math.PI / 4); g.fillRect(-11, -11, 22, 22); g.restore(); }
    }
  }));
  const paper = toon("#ffffff", stripes), high = toon("#8478b0", stripes);
  const panel = toon("#8a4a3c"), inset = toon("#a35c46"), rail = toon("#c47e52"), woodD = toon("#5c2c30");
  for (const [a, b] of [[X0, DOOR0 - DW], [DOOR0 + DW, X1]]) {
    skin(a, b, 0, 3.05, WZ, paper, 1.2, 1.2);
    box(hall, panel, b - a, 0.96, 0.03, (a + b) / 2, 0.48, WZ + 0.01);
    box(hall, rail, b - a, 0.075, 0.075, (a + b) / 2, 0.99, WZ + 0.035);
    box(hall, woodD, b - a, 0.13, 0.055, (a + b) / 2, 0.065, WZ + 0.025);
  }
  skin(DOOR0 - DW, DOOR0 + DW, DH, 3.05, WZ, paper, 1.2, 1.2);
  skin(X0, X1, 3.05, TOP, WZ, high, 1.2, 1.2);
  box(hall, rail, X1 - X0, 0.1, 0.09, (X0 + X1) / 2, 3.06, WZ + 0.04);
  box(hall, woodD, X1 - X0, 0.05, 0.11, (X0 + X1) / 2, 3.14, WZ + 0.05);
  const fields: THREE.Matrix4[] = [];
  for (let x = DOOR0 - 40 * 0.6; x < X1 - 0.3; x += 0.6) if (x > X0 + 0.3 && Math.abs(x - DOOR0) > DW + 0.3) fields.push(new THREE.Matrix4().makeTranslation(x, 0.53, WZ + 0.028));
  const im = new THREE.InstancedMesh(new THREE.BoxGeometry(0.42, 0.62, 0.02), inset, fields.length);
  fields.forEach((m, i) => im.setMatrixAt(i, m)); im.receiveShadow = true; im.frustumCulled = false; hall.add(im);
  const boards = wrapTex(canvasTex(512, 512, (g) => {
    const q = rng(5);
    for (let j = 0; j < 6; j++) {
      const y = (j * 512) / 6; g.fillStyle = ["#8c5444", "#7c4640", "#96604a"][j % 3]; g.fillRect(0, y, 512, 512 / 6);
      g.strokeStyle = "rgba(48,18,44,0.75)"; g.lineWidth = 4; g.beginPath(); g.moveTo(0, y); g.lineTo(512, y); g.stroke();
      const cut = q() * 470 + 20; g.beginPath(); g.moveTo(cut, y); g.lineTo(cut, y + 512 / 6); g.stroke();
      g.strokeStyle = "rgba(255,190,140,0.18)"; g.lineWidth = 3;
      for (let i = 0; i < 4; i++) { const a = q() * 380, b = y + 12 + q() * 60; g.beginPath(); g.moveTo(a, b); g.quadraticCurveTo(a + 60, b + (q() - 0.5) * 12, a + 130, b); g.stroke(); }
    }
  }), (X1 - X0) / 1.6, 12 / 1.2);
  mesh(hall, rect(X0, X1, -6, 6).rotateX(-Math.PI / 2), toon("#ffffff", boards), 0, 0, WZ + 6, false, true);
  const carpet = wrapTex(canvasTex(512, 512, (g) => {
    g.fillStyle = "#b8344e"; g.fillRect(0, 0, 512, 512);
    for (const y of [18, 456]) { g.fillStyle = "#f0b850"; g.fillRect(0, y, 512, 38); g.fillStyle = "#3a2470"; for (let x = 0; x < 512; x += 64) g.fillRect(x + 12, y + 10, 30, 18); }
    for (const x of [128, 384]) {
      for (const [s, c] of [[118, "#f0b850"], [96, "#3a2470"], [58, "#e0684e"], [26, "#ffe0a0"]] as const) { g.fillStyle = c; g.beginPath(); g.moveTo(x, 256 - s); g.lineTo(x + s, 256); g.lineTo(x, 256 + s); g.lineTo(x - s, 256); g.fill(); }
    }
  }), (X1 - X0) / 1.5, 1);
  mesh(hall, rect(X0, X1, -0.66, 0.66).rotateX(-Math.PI / 2), toon("#ffffff", carpet), 0, 0.005, 0.08, false, true);
  const drawSheep = (g: G, x: number, y: number, s: number, run = false) => {
    g.save(); g.translate(x, y); g.scale(s, s); g.lineCap = "round"; g.lineJoin = "round";
    g.strokeStyle = "#2a1838"; g.lineWidth = 16;
    for (const [dx, k] of [[-44, run ? -38 : 0], [-14, run ? 26 : 0], [22, run ? -26 : 0], [50, run ? 38 : 0]]) { g.beginPath(); g.moveTo(dx, 26); g.lineTo(dx + k, 92); g.stroke(); }
    const puffs = [[-58, 0, 36], [-30, -34, 38], [18, -38, 40], [52, -8, 36], [30, 28, 38], [-26, 30, 40], [0, -2, 56]];
    g.lineWidth = 14; for (const [a, b, c] of puffs) { g.beginPath(); g.arc(a, b, c, 0, 7); g.stroke(); }
    g.fillStyle = "#fff6e6"; for (const [a, b, c] of puffs) { g.beginPath(); g.arc(a, b, c, 0, 7); g.fill(); }
    g.fillStyle = "#4a3048"; g.beginPath(); g.ellipse(78, -22, 34, 42, 0.35, 0, 7); g.fill(); g.stroke();
    g.beginPath(); g.ellipse(46, -46, 22, 11, 0.5, 0, 7); g.fill();
    g.fillStyle = "#fff"; for (const ex of [72, 96]) { g.beginPath(); g.arc(ex, -30, 10, 0, 7); g.fill(); }
    g.fillStyle = "#1d1030"; for (const ex of [74, 98]) { g.beginPath(); g.arc(ex, -29, 5, 0, 7); g.fill(); }
    g.restore();
  };
  const art = [0, 1, 2, 3].map((v) => canvasTex(512, 400, (g) => {
    g.fillStyle = ["#8fd0e8", "#ffc98a", "#2e2a78", "#b8e0a0"][v]; g.fillRect(0, 0, 512, 400);
    g.fillStyle = ["#7cb86a", "#c8804a", "#232060", "#6a9a50"][v]; g.beginPath(); g.ellipse(256, 420, 420, 140, 0, 0, 7); g.fill();
    if (v === 2) { g.fillStyle = "#fff2b0"; g.beginPath(); g.arc(410, 90, 46, 0, 7); g.fill(); }
    if (v === 1) { drawSheep(g, 160, 250, 1.05); drawSheep(g, 370, 280, 0.7); }
    else drawSheep(g, 236, 232, 1.55, v === 3);
    if (v === 0) { g.fillStyle = "#ff4d6a"; g.beginPath(); g.arc(380, 290, 34, 0, 7); g.fill(); g.beginPath(); g.moveTo(370, 310); g.lineTo(350, 372); g.lineTo(385, 350); g.lineTo(410, 374); g.lineTo(392, 310); g.fill(); }
  }));
  const gilt = toon("#e8b044"), brown = toon("#8a4c30");
  const frame = (x: number, y: number, w: number, v: number, tilt: number) => {
    const h = w * 0.8, g = group(hall, x, y, WZ + 0.03); g.rotation.z = tilt;
    box(g, v % 2 ? brown : gilt, w + 0.11, h + 0.11, 0.045, 0, 0, 0);
    paint(g, w, h, flat("#b9a8d8", art[v], { fog: true }), 0, 0, 0.026);
  };
  const sky = canvasTex(384, 512, (g) => {
    const q = rng(12), gr = g.createLinearGradient(0, 0, 0, 512); gr.addColorStop(0, "#141458"); gr.addColorStop(1, "#4a3aa0"); g.fillStyle = gr; g.fillRect(0, 0, 384, 512);
    g.fillStyle = "#fff6d0"; for (let i = 0; i < 40; i++) { g.beginPath(); g.arc(q() * 384, q() * 360, 2 + q() * 3, 0, 7); g.fill(); }
    g.beginPath(); g.arc(270, 120, 54, 0, 7); g.fill(); g.fillStyle = "#20206a"; g.beginPath(); g.arc(246, 104, 46, 0, 7); g.fill();
    g.fillStyle = "#171048"; g.beginPath(); g.ellipse(90, 540, 260, 150, 0, 0, 7); g.ellipse(340, 540, 220, 110, 0, 0, 7); g.fill();
  });
  const curtain = toon("#d8505c"), white = toon("#e8e0ff");
  const window_ = (x: number) => {
    const g = group(hall, x, 1.85, WZ + 0.025);
    paint(g, 0.72, 0.96, flat("#ffffff", sky, { fog: true }), 0, 0, 0.004);
    for (const s of [-1, 1]) { box(g, white, 0.06, 1.08, 0.05, s * 0.39, 0, 0.01); box(g, white, 0.84, 0.06, 0.05, 0, s * 0.51, 0.01); }
    box(g, white, 0.03, 0.96, 0.02, 0, 0, 0.015); box(g, white, 0.72, 0.03, 0.02, 0, 0.05, 0.015);
    box(g, brown, 1.3, 0.035, 0.05, 0, 0.62, 0.05);
    for (const s of [-1, 1]) {
      const c = new THREE.Shape(); c.moveTo(0, 0.6); c.lineTo(s * 0.24, 0.6); c.quadraticCurveTo(s * 0.04, 0.1, s * 0.2, -0.56); c.lineTo(s * -0.02, -0.56); c.quadraticCurveTo(s * -0.02, 0.1, 0, 0.6);
      ext(g, curtain, c, 0.03, s * 0.36, 0, 0.03);
    }
  };
  const shadeM = flat("#ffcf7a"), shadeRim = toon("#e07848");
  const table = (x: number, extra: number) => {
    const g = group(hall, x, 0, -0.78), top = toon("#b06a44");
    box(g, top, 0.56, 0.05, 0.27, 0, 0.66, 0); box(g, woodD, 0.48, 0.11, 0.22, 0, 0.58, 0);
    ball(g, gilt, 0.018, 0, 0.58, 0.12);
    for (const sx of [-0.23, 0.23]) for (const sz of [-0.09, 0.09]) cyl(g, woodD, 0.022, 0.014, 0.6, sx, 0.3, sz, 8);
    const lx = extra % 2 ? 0.11 : -0.11;
    ball(g, toon("#3fb8c8"), 0.075, lx, 0.76, -0.02).scale.y = 1.1; cyl(g, gilt, 0.012, 0.012, 0.12, lx, 0.88, -0.02, 8);
    cyl(g, shadeM, 0.09, 0.17, 0.2, lx, 1.01, -0.02, 28).castShadow = false;
    mesh(g, new THREE.TorusGeometry(0.168, 0.012, 8, 32).rotateX(Math.PI / 2), shadeRim, lx, 0.912, -0.02, false);
    noink(glow(g, lx, 1.0, 0.05, 1.15, 1.15, "255,180,80", 0.5));
    if (extra % 3 === 0) { cyl(g, toon("#e8e0ff"), 0.045, 0.035, 0.11, -lx, 0.74, 0, 16); for (let i = 0; i < 3; i++) ball(g, toon(["#ff6a8a", "#ffd04a", "#ff9a5a"][i]), 0.038, -lx + (i - 1) * 0.04, 0.85 + (i % 2) * 0.04, 0); }
    else { box(g, toon("#e8545a"), 0.17, 0.035, 0.13, -lx, 0.705, 0); box(g, toon("#3fa878"), 0.15, 0.035, 0.12, -lx, 0.74, 0); }
    contact(hall, x, 0.012, -0.78, 0.8, 0.45, 0.55);
  };
  const hooks = (x: number) => {
    const g = group(hall, x, 0, WZ + 0.05);
    box(g, rail, 0.78, 0.11, 0.035, 0, 1.68, 0);
    for (const hx of [-0.27, 0, 0.27]) { cyl(g, gilt, 0.016, 0.016, 0.09, hx, 1.66, 0.045, 8).rotation.x = Math.PI / 2; ball(g, gilt, 0.026, hx, 1.66, 0.095); }
    const c = new THREE.Shape(); c.moveTo(-0.05, 1.66); c.quadraticCurveTo(-0.2, 1.62, -0.2, 1.45); c.lineTo(-0.25, 0.78); c.quadraticCurveTo(0, 0.72, 0.25, 0.78); c.lineTo(0.2, 1.45); c.quadraticCurveTo(0.2, 1.62, 0.05, 1.66); c.lineTo(-0.05, 1.66);
    ext(g, toon("#2f8a82"), c, 0.06, -0.27, 0, 0.02);
    box(g, toon("#1f6460"), 0.015, 0.7, 0.01, -0.27, 1.16, 0.085); for (const y of [1.34, 1.14, 0.94]) ball(g, gilt, 0.02, -0.23, y, 0.09);
    box(g, toon("#ffb02a"), 0.075, 0.55, 0.035, 0.0, 1.38, 0.07).rotation.z = 0.05; box(g, toon("#ffb02a"), 0.07, 0.4, 0.035, 0.065, 1.44, 0.06).rotation.z = 0.2;
    cyl(g, toon("#8a5230"), 0.19, 0.19, 0.025, 0.29, 1.6, 0.09, 30).rotation.x = Math.PI / 2 - 0.25;
    ball(g, toon("#8a5230"), 0.1, 0.29, 1.62, 0.1).scale.set(1, 0.95, 0.6);
    for (const k of [-1, 1]) { const s = group(hall, x + 0.17 + k * 0.085, 0, -0.76); s.rotation.y = k * 0.25; const b = ball(s, toon("#ff7aa0"), 0.07, 0, 0.045, 0.02); b.scale.set(0.85, 0.6, 1.5); ball(s, toon("#fff0e0"), 0.035, 0, 0.085, 0.07); }
  };
  const plant = (x: number) => {
    const g = group(hall, x, 0, -0.75);
    cyl(g, toon("#e07a4a"), 0.15, 0.11, 0.26, 0, 0.13, 0, 20); cyl(g, toon("#c05e3a"), 0.165, 0.165, 0.05, 0, 0.27, 0, 20);
    for (let i = 0; i < 7; i++) { const a = -1.1 + (i / 6) * 2.2, leaf = ball(g, toon(i % 2 ? "#3f9a6a" : "#58b478"), 0.1, Math.sin(a) * 0.19, 0.5 + Math.cos(a) * 0.17, (i % 3) * 0.04 - 0.04); leaf.scale.set(0.55, 1.6, 0.4); leaf.rotation.z = -a; }
    contact(hall, x, 0.012, -0.75, 0.55, 0.4, 0.55);
  };
  const at = (dx: number, f: (x: number) => void) => f(DOOR0 + dx);
  const picture = (y: number, w: number, v: number, tilt: number) => (x: number) => frame(x, y, w, v, tilt);
  at(0.98, picture(1.52, 0.44, 0, -0.11)); at(1.75, (x) => table(x, 0)); at(1.72, picture(1.78, 0.5, 2, 0.08));
  at(2.75, hooks); at(3.6, picture(1.62, 0.6, 1, -0.09)); at(3.72, plant); at(4.6, window_); at(5.65, (x) => table(x, 1)); at(5.62, picture(1.72, 0.46, 3, 0.13));
  at(-1.05, picture(1.58, 0.46, 3, 0.1)); at(-1.15, plant); at(-2.15, window_); at(-3.25, (x) => table(x, 2)); at(-3.3, picture(1.75, 0.55, 1, -0.12));
  const far = [(x: number) => frame(x, 1.62, 0.52, Math.floor(r() * 4), (r() - 0.5) * 0.28), hooks, (x: number) => table(x, Math.floor(r() * 6)), window_, (x: number) => frame(x, 1.75, 0.62, Math.floor(r() * 4), (r() - 0.5) * 0.28), plant];
  let i = 0;
  for (let x = DOOR0 + 6.75; x < X1 - 1; x += 1.15) far[i++ % far.length](x);
  for (let x = DOOR0 - 4.4; x > X0 + 1; x -= 1.15) far[i++ % far.length](x);
  for (let x = X0 + 1.3; x < X1 - 1; x += 2.15) frame(x + r() * 0.3, 2.72 + r() * 0.08, 0.36, Math.floor(r() * 4), (r() - 0.5) * 0.3);
  const room = group(hall, DOOR0, 0, WZ);
  const tiles = canvasTex(512, 1024, (g) => {
    const gr = g.createRadialGradient(256, 330, 40, 256, 500, 760); gr.addColorStop(0, "#ffe2a0"); gr.addColorStop(1, "#d88a48"); g.fillStyle = gr; g.fillRect(0, 0, 512, 1024);
    g.strokeStyle = "rgba(150,80,40,0.45)"; g.lineWidth = 5;
    for (let y = 560; y < 1024; y += 86) { g.beginPath(); g.moveTo(0, y); g.lineTo(512, y); g.stroke(); }
    for (let x = 0; x < 512; x += 86) { g.beginPath(); g.moveTo(x, 560); g.lineTo(x, 1024); g.stroke(); }
  });
  paint(room, 1.75, 3.6, flat("#ffffff", tiles), 0, 1.8, -1.75);
  for (const s of [-1, 1]) paint(room, 1.75, 3.6, flat("#b86a3c"), s * 0.74, 1.8, -0.875).rotation.y = -s * Math.PI / 2;
  mesh(room, new THREE.PlaneGeometry(1.5, 1.75).rotateX(-Math.PI / 2), flat("#c87a48"), 0, 0.004, -0.875, false, false);
  const porc = toon("#fffaf0", null, { emissive: new THREE.Color("#4a3a30") }), pot = group(room, 0.04, 0, -1.35);
  box(pot, porc, 0.44, 0.38, 0.17, 0, 0.72, -0.2); box(pot, porc, 0.48, 0.05, 0.2, 0, 0.93, -0.2); ball(pot, gilt, 0.03, 0.13, 0.82, -0.1);
  cyl(pot, porc, 0.11, 0.14, 0.32, 0, 0.16, 0, 24); cyl(pot, porc, 0.23, 0.13, 0.17, 0, 0.4, 0.03, 28); mesh(pot, new THREE.TorusGeometry(0.19, 0.045, 10, 32).rotateX(Math.PI / 2), porc, 0, 0.5, 0.03);
  cyl(room, toon("#fff6ea"), 0.07, 0.07, 0.12, -0.34, 0.82, -1.66, 24).rotation.z = Math.PI / 2; box(room, toon("#fff6ea"), 0.11, 0.2, 0.012, -0.34, 0.69, -1.59);
  const halo = noink(glow(room, 0, 0.75, -1.2, 1.3, 1.3, "255,210,120", 0.45));
  for (const s of [-1, 1]) box(hall, rail, 0.1, DH + 0.07, 0.085, DOOR0 + s * (DW + 0.04), (DH + 0.07) / 2, WZ + 0.02);
  box(hall, rail, DW * 2 + 0.24, 0.11, 0.095, DOOR0, DH + 0.07, WZ + 0.025);
  const hinge = group(hall, DOOR0 - DW + 0.01, 0, WZ - 0.02), W = DW * 2 - 0.02, wood = toon("#c8703c"), woodIn = toon("#a85432");
  box(hinge, wood, W, DH - 0.07, 0.05, W / 2, 0.05 + (DH - 0.07) / 2, 0);
  for (const [y, h] of [[0.6, 0.72], [1.2, 0.3], [1.95, 0.2]]) box(hinge, woodIn, W - 0.24, h, 0.016, W / 2, y, 0.03);
  ball(hinge, gilt, 0.045, W - 0.11, 1.05, 0.075); cyl(hinge, gilt, 0.02, 0.02, 0.05, W - 0.11, 1.05, 0.045, 12).rotation.x = Math.PI / 2;
  box(hinge, woodD, 0.74, 0.27, 0.025, W / 2, 1.6, 0.035);
  const sign = words(512, 176, (g) => {
    g.fillStyle = "#fff2d0"; g.fillRect(0, 0, 512, 176); g.strokeStyle = "#5c2c30"; g.lineWidth = 10; g.strokeRect(14, 14, 484, 148);
    say(g, "TOILET", 256, 94, 112, "#3a1c40", 440);
  }, redraw);
  paint(hinge, 0.7, 0.24, flat("#f0e4d8", sign), W / 2, 1.6, 0.049);
  const spill = (w: number, z1: number, narrow: number, a: number) => {
    const tex = canvasTex(256, 256, (g) => {
      g.filter = "blur(9px)"; const gr = g.createLinearGradient(0, 14, 0, 242); gr.addColorStop(0, `rgba(255,196,96,${a})`); gr.addColorStop(1, "rgba(255,160,60,0)"); g.fillStyle = gr;
      g.beginPath(); g.moveTo(128 - narrow, 14); g.lineTo(128 + narrow, 14); g.lineTo(240, 242); g.lineTo(16, 242); g.fill();
    });
    const geo = new THREE.PlaneGeometry(w, z1 - WZ).rotateX(-Math.PI / 2); geo.translate(DOOR0, 0, (WZ + z1) / 2);
    const m = noink(mesh(hall, geo, flat("#ffffff", tex, { transparent: true, depthWrite: false, blending: THREE.AdditiveBlending }), 0, 0.017, 0, false, false));
    m.renderOrder = 0.95; return m;
  };
  const under = spill(1.45, -0.25, 80, 0.85), open = spill(2.6, 1.7, 46, 0.75);
  const strip = noink(box(hall, flat("#ffd27a"), W, 0.038, 0.02, DOOR0, 0.025, WZ - 0.015));
  strip.castShadow = false;
  const from: [number, number, number] = [-4, 9, 6];
  scene.add(new THREE.HemisphereLight("#8c7cf0", "#4a2478", 0.5 * Math.PI));
  const key = new THREE.DirectionalLight("#b4a8ff", 0.42 * Math.PI);
  key.position.set(from[0] * 0.8, from[1] * 0.8, from[2] * 0.8); key.target.position.set(0, 0, 0);
  key.castShadow = true; key.shadow.mapSize.set(4096, 4096); key.shadow.bias = -0.0004; key.shadow.normalBias = 0.015; key.shadow.radius = 1.8;
  const c = key.shadow.camera; c.left = -8; c.right = 8; c.top = 8; c.bottom = -8; c.near = 1; c.far = 30; c.updateProjectionMatrix();
  scene.add(key, key.target);
  const doorLight = new THREE.PointLight("#ffb050", 0, 4.5, 1); scene.add(doorLight);
  for (const dx of [1.64, 5.76, -3.36]) { const l = new THREE.PointLight("#ffa850", 2.2, 2.6, 1); l.position.set(DOOR0 + dx, 1.0, -0.6); hall.add(l); }
  const floorP = { axis: "y" as const, at: 0.006, k: 0.55, soft: 2, col: "#150650", v: [WZ + 0.02, 9] as [number, number] };
  const panelP = { axis: "z" as const, at: WZ + 0.036, k: 0.42, soft: 3, col: "#150650", v: [0.13, 0.95] as [number, number] };
  const wallP = { axis: "z" as const, at: WZ, k: 0.42, soft: 3, col: "#150650", v: [1.02, 3] as [number, number] };
  let font = false;
  return {
    scene, actors: new Map(),
    look: { ...NIGHT, fog: ["#140c34", 9, 30] },
    lit: { from: -1, key: "#ffe0a4", shade: "#5a48c8", rim: "#ffb84a" },
    shadow: { light: from, planes: [floorP, panelP, wallP] },
    room: [-6, 6, 0.1, 2.9, -0.8, 9],
    apply: (w, T) => {
      if (!font && [...(document.fonts as unknown as Iterable<FontFace>)].some((x) => x.family.replace(/["']/g, "") === "Pop" && x.status === "loaded")) { font = true; redraw.forEach((f) => f()); }
      const scroll = w.stripedHallway?.scroll ?? 0, d = Math.max(0, Math.min(1, w.stripedHallway?.door ?? 0));
      hall.position.x = scroll;
      hinge.rotation.y = d * 1.75;
      const flick = 1 + 0.04 * Math.sin(T * 9) + 0.025 * Math.sin(T * 23);
      (under.material as THREE.MeshBasicMaterial).opacity = (1 - 0.6 * d) * flick;
      (open.material as THREE.MeshBasicMaterial).opacity = d * flick; open.visible = d > 0.001;
      strip.visible = d < 0.05;
      (halo.material as THREE.SpriteMaterial).opacity = d; halo.visible = d > 0.001;
      room.visible = d > 0.001;
      doorLight.position.set(DOOR0 + scroll, 0.55 + 0.6 * d, WZ + 0.3 + 0.2 * d); doorLight.intensity = (0.7 + 4 * d) * flick;
      wallP.k = panelP.k = 0.42 * (1 - d);
    },
  };
};
