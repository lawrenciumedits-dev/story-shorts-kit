import * as THREE from "three";
import { canvasTex, rng, setRamp, SOFT, toon, flat, mesh, box, cyl, ball, ext, tube, glow, contact, softSprite } from "../../../../../toon/kit";
import { WARM } from "../night";
import { group, noink, wrapTex, mat4 } from "./set-kit";
import { Set3 } from "./common";
const BACK = -1.6, LEFT = -4.6, RIGHT = 5.2, CEIL = 3.1, FRONT = 9, TILE = 1.3;
const DX = -3.4, DW = 0.5, DH = 2.1;
const sat = (v: number) => Math.max(0, Math.min(1, v));
const frac = (v: number) => v - Math.floor(v);
export const roomSet = (): Set3 => {
  setRamp(SOFT);
  const scene = new THREE.Scene(); scene.background = new THREE.Color("#4a2a28");
  const root = group(scene), r = rng(37);
  const V = (x: number, y: number, z: number) => [x, y, z] as [number, number, number];
  const skin = (a: number, b: number, y0: number, y1: number, m: THREE.Material, tw: number, th: number, turn = 0, x = 0, z = BACK) => {
    const g = new THREE.PlaneGeometry(b - a, y1 - y0); g.translate((a + b) / 2, (y0 + y1) / 2, 0);
    const p = g.attributes.position, uv = g.attributes.uv;
    for (let i = 0; i < p.count; i++) uv.setXY(i, p.getX(i) / tw, p.getY(i) / th);
    g.rotateY(turn);
    return mesh(root, g, m, x, 0, z, false, true);
  };
  const stick = (p: THREE.Object3D, m: THREE.Material, a: [number, number, number], b: [number, number, number], rad: number) => tube(p, m, [a, b], rad);
  const woodL = toon("#c0804a"), wood = toon("#9a5a36"), woodD = toon("#5e3226"), brass = toon("#f0b840"), iron = toon("#4a3c46");
  const creamM = toon("#fff0d2"), greenM = toon("#2f7a5a"), greenL = toon("#46996e"), redM = toon("#d83a34"), redD = toon("#a82a30"), white = toon("#fff6e8");
  const tileTex = wrapTex(canvasTex(400, 520, (g) => {
    const q = rng(4);
    g.fillStyle = "#a89078"; g.fillRect(0, 0, 400, 520);
    for (let row = 0; row < 7; row++) {
      const y = 520 - (row + 1) * 80;
      for (let i = -1; i < 4; i++) {
        const x = i * 133.33 + (row % 2) * 66.66;
        g.fillStyle = row < 2 ? ["#2f7a5a", "#35845f", "#2a7052"][Math.floor(q() * 3)] : row === 5 ? "#23644a" : ["#f6e6c0", "#f2dfb4", "#f9ebca"][Math.floor(q() * 3)];
        g.fillRect(x + 3, y + 3, 127, 74);
        g.strokeStyle = "rgba(255,255,255,0.45)"; g.lineWidth = 7; g.lineCap = "round"; g.beginPath(); g.moveTo(x + 16, y + 38); g.lineTo(x + 16, y + 18); g.lineTo(x + 56, y + 18); g.stroke();
      }
    }
  }));
  const plasterTex = wrapTex(canvasTex(512, 512, (g) => {
    const q = rng(8); g.fillStyle = "#e6b976"; g.fillRect(0, 0, 512, 512);
    for (let i = 0; i < 70; i++) {
      const x = q() * 512, y = q() * 512, s = 20 + q() * 60, c = i % 2 ? "rgba(255,226,170,0.20)" : "rgba(186,120,70,0.14)";
      for (const dx of [-512, 0, 512]) for (const dy of [-512, 0, 512]) { g.fillStyle = c; g.beginPath(); g.ellipse(x + dx, y + dy, s, s * 0.55, 0.3, 0, 7); g.fill(); }
    }
  }));
  const tiles = toon("#ffffff", tileTex), plaster = toon("#ffffff", plasterTex);
  for (const [a, b] of [[LEFT, DX - DW], [DX + DW, RIGHT]]) {
    skin(a, b, 0, TILE, tiles, 1, TILE);
    skin(a, b, TILE, CEIL, plaster, 1.6, 1.6);
    box(root, woodD, b - a, 0.07, 0.06, (a + b) / 2, TILE + 0.03, BACK + 0.02);
  }
  skin(DX - DW, DX + DW, DH, CEIL, plaster, 1.6, 1.6);
  for (const [x, turn] of [[LEFT, Math.PI / 2], [RIGHT, -Math.PI / 2]]) {
    const len = FRONT - BACK, mid = (FRONT + BACK) / 2;
    skin(-len / 2, len / 2, 0, TILE, tiles, 1, TILE, turn, x, mid);
    skin(-len / 2, len / 2, TILE, CEIL, plaster, 1.6, 1.6, turn, x, mid);
    box(root, woodD, 0.06, 0.07, len, x + (x < 0 ? 0.02 : -0.02), TILE + 0.03, mid);
  }
  const ceilM = toon("#c99866", null, { emissive: new THREE.Color("#2a140c") });
  mesh(root, new THREE.PlaneGeometry(RIGHT - LEFT, FRONT - BACK).rotateX(Math.PI / 2), ceilM, (LEFT + RIGHT) / 2, CEIL, (FRONT + BACK) / 2, false, false);
  for (const z of [-1.52, 0.6, 2.6, 4.6, 6.6]) box(root, woodD, RIGHT - LEFT, 0.11, 0.15, (LEFT + RIGHT) / 2, CEIL - 0.055, z).castShadow = false;
  const boards = wrapTex(canvasTex(512, 512, (g) => {
    const q = rng(5);
    for (let j = 0; j < 4; j++) {
      const x = j * 128; g.fillStyle = ["#a5653f", "#94583a", "#b37449", "#9c5f3c"][j]; g.fillRect(x, 0, 128, 512);
      g.strokeStyle = "rgba(60,24,20,0.75)"; g.lineWidth = 5; g.beginPath(); g.moveTo(x, 0); g.lineTo(x, 512); g.stroke();
      const cut = 30 + q() * 450; g.beginPath(); g.moveTo(x, cut); g.lineTo(x + 128, cut); g.stroke();
      g.strokeStyle = "rgba(255,206,150,0.22)"; g.lineWidth = 4;
      for (let i = 0; i < 4; i++) { const a = x + 14 + q() * 100, b = q() * 360; g.beginPath(); g.moveTo(a, b); g.quadraticCurveTo(a + (q() - 0.5) * 16, b + 60, a, b + 130); g.stroke(); }
      g.fillStyle = "rgba(70,30,22,0.6)"; for (const yy of [cut + 14, cut - 14]) for (const xx of [x + 20, x + 108]) { g.beginPath(); g.arc(xx, yy, 4, 0, 7); g.fill(); }
    }
  }), (RIGHT - LEFT) / 0.9, (FRONT - BACK) / 1.8);
  mesh(root, new THREE.PlaneGeometry(RIGHT - LEFT, FRONT - BACK).rotateX(-Math.PI / 2), toon("#ffffff", boards), (LEFT + RIGHT) / 2, 0, (FRONT + BACK) / 2, false, true);
  const puddle = canvasTex(256, 256, (g) => {
    g.fillStyle = "rgba(200,190,200,0.55)";
    for (const [x, y, a, b] of [[120, 130, 95, 62], [178, 108, 52, 42], [78, 158, 50, 38]]) { g.beginPath(); g.ellipse(x, y, a, b, 0, 0, 7); g.fill(); }
    g.strokeStyle = "rgba(255,244,220,0.95)"; g.lineWidth = 8; g.lineCap = "round"; g.beginPath(); g.ellipse(126, 130, 62, 36, 0, 3.5, 4.6); g.stroke(); g.beginPath(); g.ellipse(126, 130, 62, 36, 0, 0.5, 0.9); g.stroke();
  });
  for (const [x, z, s] of [[2.2, 0.35, 1], [3.6, 0.45, 0.8], [-2.7, -0.4, 0.75], [0.9, 2.1, 0.55]]) {
    const m = noink(mesh(root, new THREE.PlaneGeometry(s, s * 0.8).rotateX(-Math.PI / 2), flat("#ffffff", puddle, { transparent: true, depthWrite: false }), x, 0.004, z, false, false));
    m.renderOrder = 0.6;
  }
  const bx0 = -2.6, bx1 = 2.0, bmid = (bx0 + bx1) / 2, blen = bx1 - bx0;
  for (const z of [-1.28, -1.15, -1.02]) box(root, woodL, blen, 0.055, 0.12, bmid, 0.4325, z);
  for (let i = 0; i < 5; i++) {
    const x = bx0 + 0.12 + (i * (blen - 0.24)) / 4;
    for (const z of [-1.29, -1.02]) box(root, woodD, 0.07, 0.41, 0.07, x, 0.205, z);
    box(root, woodD, 0.06, 0.06, 0.3, x, 0.12, -1.155);
  }
  contact(root, bmid, 0.006, -1.2, blen + 0.3, 0.7, 0.5, "60,24,20");
  const leather = toon("#5a3428"), sole = toon("#c89860");
  const boots = (x: number, z: number, turn: number) => {
    for (const s of [-1, 1]) {
      const g = group(root, x + s * 0.075, 0, z); g.rotation.y = turn + s * 0.12;
      box(g, sole, 0.12, 0.035, 0.27, 0, 0.018, 0.02);
      ball(g, leather, 0.065, 0, 0.075, 0.08).scale.set(0.95, 0.75, 1.3);
      cyl(g, leather, 0.058, 0.064, 0.17, 0, 0.13, -0.045, 14);
      cyl(g, white, 0.062, 0.062, 0.018, 0, 0.205, -0.045, 14);
    }
  };
  for (const [x, t] of [[-2.2, 0.1], [-1.35, -0.2], [-0.45, 0.05], [0.5, 0.25], [1.45, -0.1]]) boots(x, -0.93, t);
  const towel = (x: number, y: number, z: number, m: THREE.Material) => {
    box(root, m, 0.34, 0.06, 0.26, x, y + 0.03, z); box(root, m, 0.32, 0.055, 0.24, x + 0.01, y + 0.087, z);
    box(root, redM, 0.345, 0.063, 0.035, x, y + 0.03, z + 0.06);
  };
  towel(-2.3, 0.46, -1.15, white); towel(1.7, 0.46, -1.15, creamM);
  box(root, wood, blen + 0.1, 0.13, 0.04, bmid, 1.72, BACK + 0.02);
  const hook = (x: number) => { stick(root, brass, V(x, 1.72, BACK + 0.04), V(x, 1.69, BACK + 0.13), 0.014); ball(root, brass, 0.028, x, 1.69, BACK + 0.135); };
  const coat = (x: number, m: THREE.Material, dark: THREE.Material) => {
    const c = new THREE.Shape(); c.moveTo(-0.05, 1.68); c.quadraticCurveTo(-0.22, 1.64, -0.22, 1.45); c.lineTo(-0.27, 0.8); c.quadraticCurveTo(0, 0.72, 0.27, 0.8); c.lineTo(0.22, 1.45); c.quadraticCurveTo(0.22, 1.64, 0.05, 1.68); c.lineTo(-0.05, 1.68);
    ext(root, m, c, 0.07, x, 0, BACK + 0.04);
    box(root, dark, 0.016, 0.66, 0.012, x, 1.13, BACK + 0.117);
    for (const s of [-1, 1]) box(root, dark, 0.06, 0.26, 0.015, x + s * 0.06, 1.5, BACK + 0.12).rotation.z = s * 0.42;
    for (const y of [1.28, 1.08, 0.9]) ball(root, brass, 0.022, x + 0.045, y, BACK + 0.12);
  };
  const cap = (x: number, m: THREE.Material) => {
    ball(root, m, 0.13, x, 1.79, BACK + 0.14).scale.set(1.1, 0.55, 0.9);
    ball(root, m, 0.085, x + 0.06, 1.755, BACK + 0.19).scale.set(1.1, 0.22, 0.9);
    ball(root, m, 0.02, x, 1.865, BACK + 0.14);
  };
  const stripe = (a: string, b: string) => toon("#ffffff", canvasTex(64, 512, (g) => {
    for (let i = 0; i < 8; i++) { g.fillStyle = i % 2 ? a : b; g.fillRect(0, i * 64, 64, 64); }
  }));
  const scarf = (x: number, m: THREE.Material, s: number) => {
    box(root, m, 0.095, 0.66, 0.04, x, 1.38, BACK + 0.15).rotation.z = s * 0.05;
    box(root, m, 0.095, 0.5, 0.035, x + s * 0.1, 1.46, BACK + 0.13).rotation.z = s * 0.2;
    for (let i = -1; i <= 1; i++) box(root, creamM, 0.016, 0.08, 0.02, x + i * 0.034 + s * 0.016, 1.01, BACK + 0.15);
  };
  const shirt = (x: number, tilt: number) => {
    const g = group(root, x, 1.66, BACK + 0.09); g.rotation.z = tilt;
    const s = new THREE.Shape();
    s.moveTo(-0.09, 0); s.lineTo(-0.23, -0.04); s.lineTo(-0.36, -0.34); s.lineTo(-0.25, -0.39); s.lineTo(-0.18, -0.24); s.lineTo(-0.2, -0.72); s.quadraticCurveTo(0, -0.77, 0.2, -0.72);
    s.lineTo(0.18, -0.24); s.lineTo(0.25, -0.39); s.lineTo(0.36, -0.34); s.lineTo(0.23, -0.04); s.lineTo(0.09, 0); s.quadraticCurveTo(0, -0.1, -0.09, 0);
    ext(g, redM, s, 0.05, 0, 0, 0);
    for (const k of [-1, 1]) {
      box(g, white, 0.13, 0.045, 0.02, k * 0.055, -0.055, 0.06).rotation.z = k * 0.55;
      box(g, white, 0.12, 0.045, 0.02, k * 0.3, -0.35, 0.055).rotation.z = k * 0.42;
    }
    box(g, redD, 0.02, 0.2, 0.012, 0, -0.18, 0.055);
    for (const y of [-0.13, -0.21]) ball(g, white, 0.014, 0, y, 0.065);
  };
  for (const x of [-2.35, -1.75, -1.15, -0.55, 0.05, 0.65, 1.25, 1.8]) hook(x);
  coat(-2.3, toon("#7a5642"), woodD); cap(-2.35, toon("#8a7a5a"));
  scarf(-1.75, stripe("#d83a34", "#fff0d2"), 1); cap(-1.75, toon("#5a6a78"));
  shirt(-1.0, 0.04); shirt(-0.2, -0.05);
  coat(0.55, toon("#3f6a7a"), toon("#2c4a5a")); cap(0.62, toon("#8a5a3a"));
  scarf(1.22, stripe("#2f7a5a", "#f0b840"), -1);
  coat(1.75, toon("#8a7040"), toon("#5e4a2c")); cap(1.75, toon("#6a4030"));
  for (const [x, y] of [[-1.12, 0.84], [-0.9, 0.8], [-0.28, 0.83], [-0.08, 0.79]]) noink(ball(root, toon("#cfeaf0"), 0.016, x, y, BACK + 0.12)).scale.y = 1.6;
  const chalk = canvasTex(768, 460, (g) => {
    const q = rng(6); g.fillStyle = "#2c4a40"; g.fillRect(0, 0, 768, 460);
    g.lineCap = "round"; g.lineJoin = "round"; g.strokeStyle = "rgba(245,244,230,0.55)"; g.lineWidth = 6;
    g.strokeRect(30, 30, 708, 400); g.beginPath(); g.moveTo(384, 30); g.lineTo(384, 430); g.stroke(); g.beginPath(); g.arc(384, 230, 62, 0, 7); g.stroke(); g.strokeRect(30, 130, 100, 200); g.strokeRect(638, 130, 100, 200);
    g.strokeStyle = "#fffdf0"; g.lineWidth = 12;
    for (const [x, y] of [[180, 110], [250, 230], [170, 350], [330, 380]]) { g.beginPath(); g.moveTo(x - 22, y - 22); g.lineTo(x + 22, y + 22); g.moveTo(x + 22, y - 22); g.lineTo(x - 22, y + 22); g.stroke(); }
    g.strokeStyle = "#ffd86a"; for (const [x, y] of [[500, 100], [590, 250], [480, 340]]) { g.beginPath(); g.arc(x, y, 26, 0, 7); g.stroke(); }
    for (const [x0, y0, cx, cy, x1, y1] of [[205, 105, 340, 50, 445, 150], [280, 235, 420, 300, 550, 195], [355, 375, 520, 440, 650, 330]]) {
      g.strokeStyle = "#ff9a80"; g.beginPath(); g.moveTo(x0, y0); g.quadraticCurveTo(cx, cy, x1, y1); g.stroke();
      const a = Math.atan2(y1 - cy, x1 - cx); g.beginPath(); for (const s of [-1, 1]) { g.moveTo(x1, y1); g.lineTo(x1 - 34 * Math.cos(a + s * 0.6), y1 - 34 * Math.sin(a + s * 0.6)); } g.stroke();
    }
    g.fillStyle = "rgba(255,255,255,0.07)"; for (let i = 0; i < 40; i++) { g.beginPath(); g.ellipse(q() * 768, q() * 460, 20 + q() * 40, 8 + q() * 16, 0.4, 0, 7); g.fill(); }
  });
  const board = group(root, -0.75, 2.37, BACK + 0.03);
  box(board, woodL, 1.22, 0.76, 0.05, 0, 0, 0);
  noink(mesh(board, new THREE.PlaneGeometry(1.1, 0.64), toon("#ffffff", chalk), 0, 0, 0.028, false, true));
  box(board, woodL, 0.8, 0.035, 0.08, 0, -0.39, 0.04); cyl(board, white, 0.012, 0.012, 0.1, 0.2, -0.36, 0.06, 8).rotation.z = Math.PI / 2;
  const leafGeo = () => {
    const s = new THREE.Shape(); s.moveTo(0, 0);
    s.quadraticCurveTo(0.05, 0.01, 0.06, 0.07); s.quadraticCurveTo(0.07, 0.09, 0.11, 0.08); s.quadraticCurveTo(0.12, 0.04, 0.19, 0);
    s.quadraticCurveTo(0.12, -0.04, 0.11, -0.08); s.quadraticCurveTo(0.07, -0.09, 0.06, -0.07); s.quadraticCurveTo(0.05, -0.01, 0, 0);
    return s;
  };
  const leaf = leafGeo(), holly = (x: number, y: number) => {
    const g = group(root, x, y, BACK + 0.07);
    for (const [a, k] of [[0.15, 0], [2.95, 1], [1.3, 2], [-0.6, 1], [3.7, 0]]) ext(g, k % 2 ? greenL : greenM, leaf, 0.02, 0, 0, k * 0.008).rotation.z = a;
    for (const [a, b] of [[-0.03, -0.02], [0.035, -0.015], [0, 0.035]]) ball(g, redM, 0.033, a, b, 0.05);
  };
  holly(-0.75, 2.8); holly(DX, 2.34); holly(2.3, 2.6);
  const link = new THREE.TorusGeometry(0.055, 0.017, 8, 18), chainCols = ["#e84a44", "#f4c040", "#3f9a6a", "#4a7ab8", "#fff0d2"].map((c) => toon(c, null, { emissive: new THREE.Color(c).multiplyScalar(0.18) }));
  const links: THREE.Matrix4[][] = chainCols.map(() => []);
  let n = 0;
  const chain = (a: [number, number, number], b: [number, number, number], sag: number) => {
    const A = new THREE.Vector3(...a), B = new THREE.Vector3(...b), count = Math.round(A.distanceTo(B) / 0.085), turn = -Math.atan2(B.z - A.z, B.x - A.x);
    for (let i = 0; i <= count; i++) {
      const k = i / count, p = A.clone().lerp(B, k); p.y -= sag * 4 * k * (1 - k);
      const slope = Math.atan2((B.y - A.y) - sag * 4 * (1 - 2 * k), Math.hypot(B.x - A.x, B.z - A.z));
      links[n++ % chainCols.length].push(mat4(p.x, p.y, p.z, 1, 1, 1, i % 2 ? Math.PI / 2 : 0, turn, slope));
    }
  };
  for (const [a, b] of [[LEFT, -2.4], [-2.4, 0.2], [0.2, 2.8], [2.8, RIGHT]]) chain(V(a, 3.0, BACK + 0.1), V(b, 3.0, BACK + 0.1), 0.2);
  chain(V(LEFT + 0.05, 2.98, -1.4), V(0.2, 2.99, 0.6), 0.22); chain(V(RIGHT - 0.05, 2.98, -1.4), V(0.2, 2.99, 0.6), 0.22);
  chain(V(LEFT + 0.05, 2.98, 2.6), V(RIGHT - 0.05, 2.98, 2.6), 0.3);
  links.forEach((ms, c) => {
    const im = new THREE.InstancedMesh(link, chainCols[c], ms.length);
    ms.forEach((m, i) => im.setMatrixAt(i, m)); im.castShadow = false; im.frustumCulled = false; root.add(noink(im));
  });
  const lamp = group(root, 0.2, 2.6, 0.6);
  stick(lamp, iron, V(0, 0.1, 0), V(0, CEIL - 2.6, 0), 0.012).castShadow = false;
  const prof = [[0.05, 0.13], [0.09, 0.11], [0.16, 0.07], [0.25, 0.0], [0.3, -0.05]].map(([x, y]) => new THREE.Vector2(x, y));
  mesh(lamp, new THREE.LatheGeometry(prof, 36), toon("#2f8a62", null, { side: THREE.DoubleSide }), 0, 0, 0, false, false);
  mesh(lamp, new THREE.TorusGeometry(0.3, 0.014, 8, 40).rotateX(Math.PI / 2), creamM, 0, -0.05, 0, false, false);
  cyl(lamp, brass, 0.05, 0.06, 0.07, 0, 0.15, 0, 16).castShadow = false;
  noink(ball(lamp, flat("#fff2b8"), 0.085, 0, -0.04, 0)).castShadow = false;
  noink(glow(lamp, 0, -0.08, 0.05, 1.1, 0.85, "255,206,120", 0.55));
  const st = group(root, 2.3, 0, -1.3);
  cyl(st, iron, 0.2, 0.2, 0.52, 0, 0.36, 0, 24); cyl(st, iron, 0.24, 0.24, 0.05, 0, 0.645, 0, 24); cyl(st, iron, 0.23, 0.23, 0.05, 0, 0.1, 0, 24);
  for (const x of [-0.13, 0.13]) cyl(st, iron, 0.025, 0.035, 0.09, x, 0.045, 0.1, 8);
  box(st, iron, 0.22, 0.19, 0.03, 0, 0.34, 0.2);
  const fire = [-0.055, 0, 0.055].map((x) => noink(box(st, flat("#ffa030"), 0.032, 0.12, 0.012, x, 0.34, 0.222)));
  cyl(st, iron, 0.065, 0.065, CEIL - 0.66, 0, (CEIL + 0.66) / 2, -0.07, 14);
  for (const y of [1.25, 2.3]) cyl(st, woodD, 0.078, 0.078, 0.05, 0, y, -0.07, 14);
  const ember = noink(glow(st, 0, 0.34, 0.3, 0.7, 0.55, "255,140,50", 0.5));
  ball(st, toon("#b8c0c8"), 0.1, -0.02, 0.76, 0.03).scale.y = 0.85; cyl(st, iron, 0.02, 0.02, 0.04, -0.02, 0.86, 0.03, 8);
  stick(st, toon("#b8c0c8"), V(0.05, 0.75, 0.04), V(0.17, 0.84, 0.05), 0.017);
  const rounded = (w: number, d: number, rad: number, path: THREE.Shape | THREE.Path) => {
    const x = -w / 2, y = -d / 2;
    path.moveTo(x + rad, y); path.lineTo(x + w - rad, y); path.quadraticCurveTo(x + w, y, x + w, y + rad); path.lineTo(x + w, y + d - rad); path.quadraticCurveTo(x + w, y + d, x + w - rad, y + d);
    path.lineTo(x + rad, y + d); path.quadraticCurveTo(x, y + d, x, y + d - rad); path.lineTo(x, y + rad); path.quadraticCurveTo(x, y, x + rad, y);
    return path;
  };
  const ring = (w: number, d: number, rad: number, t: number) => { const s = rounded(w, d, rad, new THREE.Shape()) as THREE.Shape; s.holes.push(rounded(w - 2 * t, d - 2 * t, Math.max(0.05, rad - t), new THREE.Path())); return s; };
  const BX = 3.55, BZ = -0.85;
  const bathTex = wrapTex(canvasTex(256, 256, (g) => {
    g.fillStyle = "#e8dcc0"; g.fillRect(0, 0, 256, 256);
    for (let i = 0; i < 2; i++) for (let j = 0; j < 2; j++) { g.fillStyle = (i + j) % 2 ? "#fbf0d4" : "#3f9a74"; g.fillRect(i * 128 + 4, j * 128 + 4, 120, 120); }
  }), 2.5, 2.5);
  ext(root, toon("#ffffff", bathTex), ring(1.9, 1.3, 0.32, 0.13), 0.58, BX, 0, BZ).rotation.x = -Math.PI / 2;
  ext(root, creamM, ring(1.98, 1.38, 0.36, 0.2), 0.09, BX, 0.58, BZ).rotation.x = -Math.PI / 2;
  mesh(root, new THREE.PlaneGeometry(1.66, 1.06).rotateX(-Math.PI / 2), toon("#8fd0c8"), BX, 0.54, BZ, false, true);
  contact(root, BX, 0.008, BZ, 2.4, 1.8, 0.5, "60,24,20");
  const foam = toon("#fffaf0", null, { emissive: new THREE.Color("#4a4038") });
  const puffs: { m: THREE.Mesh; y: number; ph: number }[] = [];
  const froth = (x: number, y: number, z: number, s: number) => puffs.push({ m: ball(root, foam, s, x, y, z), y, ph: r() * 6.3 });
  for (const [cx, cz, big] of [[2.95, -1.2, 1.25], [4.1, -1.15, 1.1], [3.5, -1.25, 0.8], [4.15, -0.55, 0.85], [2.9, -0.55, 0.65], [3.55, -0.75, 0.55]]) {
    froth(cx, 0.6, cz, 0.13 * big);
    for (let i = 0; i < 4; i++) { const a = i * 1.7 + r(); froth(cx + Math.cos(a) * 0.14 * big, 0.57 + r() * 0.03, cz + Math.sin(a) * 0.1 * big, (0.05 + r() * 0.04) * big); }
  }
  const tap = toon("#f0b840");
  tube(root, tap, [V(4.62, 0.3, -1.45), V(4.55, 0.95, -1.45), V(4.35, 1.02, -1.4), V(4.22, 0.88, -1.37)], 0.04);
  ball(root, tap, 0.055, 4.55, 1.0, -1.45); box(root, tap, 0.17, 0.028, 0.028, 4.55, 1.07, -1.45);
  stick(root, tap, V(3.3, 0.9, BACK + 0.06), V(3.3, 2.2, BACK + 0.06), 0.022); stick(root, tap, V(3.3, 2.2, BACK + 0.06), V(3.3, 2.18, BACK + 0.32), 0.022);
  cyl(root, tap, 0.03, 0.11, 0.08, 3.3, 2.14, BACK + 0.32, 20);
  box(root, redM, 0.15, 0.06, 0.09, 2.72, 0.7, -0.4).rotation.y = 0.5; box(root, woodL, 0.2, 0.06, 0.09, 4.35, 0.7, -0.35).rotation.y = -0.4;
  const tin = toon("#98a6b4", null, { side: THREE.DoubleSide });
  const bk = group(root, 2.38, 0, -0.55);
  mesh(bk, new THREE.CylinderGeometry(0.17, 0.13, 0.28, 24, 1, true), tin, 0, 0.14, 0);
  noink(mesh(bk, new THREE.CircleGeometry(0.15, 24).rotateX(-Math.PI / 2), toon("#a8d8d8"), 0, 0.23, 0, false, true));
  mesh(bk, new THREE.TorusGeometry(0.17, 0.012, 8, 32).rotateX(Math.PI / 2), tin, 0, 0.28, 0);
  mesh(bk, new THREE.TorusGeometry(0.165, 0.009, 8, 24, Math.PI), iron, 0, 0.27, 0).rotation.y = 0.5;
  contact(root, 2.38, 0.01, -0.55, 0.5, 0.45, 0.5, "60,24,20");
  const winTex = canvasTex(384, 256, (g) => {
    const gr = g.createLinearGradient(0, 0, 0, 256); gr.addColorStop(0, "#fff2d0"); gr.addColorStop(1, "#ffd29a"); g.fillStyle = gr; g.fillRect(0, 0, 384, 256);
    g.fillStyle = "rgba(255,255,255,0.6)"; g.beginPath(); g.ellipse(110, 250, 180, 80, 0, 0, 7); g.fill();
    g.fillStyle = "#6a3c28"; for (const x of [0, 124, 248, 372]) g.fillRect(x, 0, 12, 256); for (const y of [0, 122, 244]) g.fillRect(0, y, 384, 12);
  });
  for (const [x, s] of [[LEFT, 1], [RIGHT, -1]]) {
    for (const z of [0.2, 2.4, 4.6]) {
      box(root, woodL, 0.06, 0.72, 1.06, x + s * 0.03, 2.22, z);
      noink(mesh(root, new THREE.PlaneGeometry(0.94, 0.6), flat("#ffffff", winTex), x + s * 0.065, 2.22, z, false, false)).rotation.y = s * Math.PI / 2;
    }
    box(root, wood, 0.04, 0.12, 2.6, x + s * 0.03, 1.66, 1.3);
    for (let i = 0; i < 5; i++) {
      const z = 0.25 + i * 0.52;
      ball(root, brass, 0.03, x + s * 0.1, 1.64, z);
      if (i % 2 === 0) { box(root, i % 4 ? creamM : white, 0.06, 0.66, 0.3, x + s * 0.11, 1.3, z); box(root, redM, 0.065, 0.06, 0.305, x + s * 0.11, 1.08, z); }
    }
    box(root, woodL, 0.38, 0.06, 2.6, x + s * 0.21, 0.43, 1.3);
    for (const z of [0.15, 1.3, 2.45]) box(root, woodD, 0.3, 0.4, 0.08, x + s * 0.21, 0.2, z);
  }
  boots(LEFT + 0.3, 0.55, Math.PI / 2); boots(LEFT + 0.3, 1.9, Math.PI / 2); boots(RIGHT - 0.3, 1.4, -Math.PI / 2);
  const football = toon("#b8743c");
  const oldBall = (x: number, y: number, z: number) => {
    ball(root, football, 0.13, x, y, z);
    for (const rx of [0, Math.PI / 2]) mesh(root, new THREE.TorusGeometry(0.131, 0.005, 6, 36), woodD, x, y, z, false, false).rotation.set(rx, 0.5, 0);
  };
  oldBall(RIGHT - 0.25, 0.59, 2.1); oldBall(RIGHT - 0.24, 0.59, 2.4); oldBall(-4.2, 0.13, -1.1);
  for (const s of [-1, 1]) box(root, creamM, 0.1, DH + 0.06, 0.09, DX + s * (DW + 0.04), (DH + 0.06) / 2, BACK + 0.02);
  box(root, creamM, DW * 2 + 0.26, 0.11, 0.1, DX, DH + 0.07, BACK + 0.025);
  const fogTex = canvasTex(256, 512, (g) => {
    const gr = g.createLinearGradient(0, 0, 0, 512); gr.addColorStop(0, "#f8e6cc"); gr.addColorStop(0.55, "#fff6e4"); gr.addColorStop(1, "#f4dcc4"); g.fillStyle = gr; g.fillRect(0, 0, 256, 512);
    const q = rng(3); for (let i = 0; i < 26; i++) { const x = q() * 256, y = q() * 512, s = 30 + q() * 60, f = g.createRadialGradient(x, y, 0, x, y, s); f.addColorStop(0, "rgba(255,253,244,0.55)"); f.addColorStop(1, "rgba(255,253,244,0)"); g.fillStyle = f; g.fillRect(x - s, y - s, s * 2, s * 2); }
  });
  const out = group(root, DX, 0, BACK), fogM = flat("#ffffff", fogTex, { side: THREE.DoubleSide });
  const pane = (w: number, h: number, x: number, y: number, z: number) => noink(mesh(out, new THREE.PlaneGeometry(w, h), fogM, x, y, z, false, false));
  pane(2.2, 2.7, 0, 1.3, -1.3);
  for (const s of [-1, 1]) pane(1.3, 2.7, s * 0.85, 1.3, -0.66).rotation.y = -s * Math.PI / 2;
  pane(1.7, 1.3, 0, 0.001, -0.65).rotation.x = -Math.PI / 2;
  pane(1.7, 1.3, 0, 2.55, -0.65).rotation.x = Math.PI / 2;
  const hinge = group(root, DX - DW + 0.01, 0, BACK - 0.03), W = DW * 2 - 0.02;
  box(hinge, greenM, W, DH - 0.03, 0.05, W / 2, 0.015 + (DH - 0.03) / 2, 0);
  for (const [y, h] of [[0.55, 0.7], [1.55, 0.78]]) { box(hinge, greenL, W - 0.24, h, 0.02, W / 2, y, 0.03); box(hinge, greenM, W - 0.36, h - 0.12, 0.02, W / 2, y, 0.04); }
  ball(hinge, brass, 0.045, W - 0.1, 1.05, 0.085); stick(hinge, brass, V(W - 0.1, 1.05, 0.02), V(W - 0.1, 1.05, 0.08), 0.018);
  const spillTex = canvasTex(256, 256, (g) => {
    g.filter = "blur(10px)"; const gr = g.createLinearGradient(0, 14, 0, 242); gr.addColorStop(0, "rgba(255,240,205,0.85)"); gr.addColorStop(1, "rgba(255,230,190,0)"); g.fillStyle = gr;
    g.beginPath(); g.moveTo(80, 14); g.lineTo(176, 14); g.lineTo(242, 242); g.lineTo(14, 242); g.fill();
  });
  const spill = noink(mesh(root, new THREE.PlaneGeometry(2.0, 2.2).rotateX(-Math.PI / 2), flat("#ffffff", spillTex, { transparent: true, depthWrite: false, blending: THREE.AdditiveBlending }), DX, 0.012, BACK + 1.1, false, false));
  spill.renderOrder = 0.7;
  const halo = noink(glow(root, DX, 1.1, BACK + 0.1, 2.1, 2.9, "255,238,205", 0.4));
  const puffTex = softSprite("255,246,232", 0.9);
  const sprite = (order = 6) => {
    const s = noink(new THREE.Sprite(new THREE.SpriteMaterial({ map: puffTex, transparent: true, depthWrite: false, fog: false, opacity: 0 })));
    s.renderOrder = order; root.add(s); return s;
  };
  const steam = Array.from({ length: 34 }, (_, i) => {
    const bath = i < 24;
    return {
      s: sprite(), x: bath ? 2.75 + r() * 1.6 : -2.5 + r() * 5, z: bath ? -1.35 + r() * 1.0 : -1.1 + r() * 1.6, y: bath ? 0.62 : 0.15 + r() * 1.6,
      up: bath ? 1.9 : 0.6, size: bath ? 0.32 + r() * 0.2 : 0.8 + r() * 0.5, a: bath ? 0.45 : 0.09, v: 0.07 + r() * 0.07, ph: r(),
    };
  });
  const creep = Array.from({ length: 9 }, () => ({ s: sprite(5), x: DX + (r() - 0.5) * 0.7, y: 0.15 + r() * 1.5, size: 0.5 + r() * 0.5, v: 0.08 + r() * 0.07, ph: r() }));
  const from: [number, number, number] = [0.6, 5.5, 3.8];
  scene.add(new THREE.HemisphereLight("#ffe6c4", "#9a6254", 0.6 * Math.PI));
  const key = new THREE.DirectionalLight("#ffd29a", 0.55 * Math.PI);
  key.position.set(from[0], from[1] + 0.5, from[2]); key.target.position.set(0.2, 0.6, -0.3);
  key.castShadow = true; key.shadow.mapSize.set(4096, 4096); key.shadow.bias = -0.0003; key.shadow.normalBias = 0.015; key.shadow.radius = 1.8;
  const c = key.shadow.camera; c.left = -6.5; c.right = 6.5; c.top = 6.5; c.bottom = -6.5; c.near = 0.5; c.far = 20; c.updateProjectionMatrix();
  scene.add(key, key.target);
  const bulb = new THREE.PointLight("#ffbc66", 2.4, 6.5, 1); bulb.position.set(0.2, 2.42, 0.6); scene.add(bulb);
  const stoveLight = new THREE.PointLight("#ff8a3a", 0.8, 2, 1); stoveLight.position.set(2.3, 0.4, -0.95); scene.add(stoveLight);
  const doorLight = new THREE.PointLight("#fff0d4", 0, 4.5, 1); doorLight.position.set(DX, 1.2, BACK + 0.25); scene.add(doorLight);
  return {
    scene, actors: new Map(),
    look: { ...WARM, fog: undefined },
    lit: { from: -1, key: "#fff0d6", shade: "#b184ac", rim: "rgba(255,186,88,0.95)" },
    shadow: {
      light: from,
      planes: [
        { axis: "y", at: 0.005, k: 0.42, soft: 3, col: "#3c1630", u: [LEFT, RIGHT], v: [BACK, FRONT] },
        { axis: "z", at: BACK + 0.005, k: 0.3, soft: 3, col: "#3c1630", u: [DX + DW + 0.15, RIGHT], v: [0.5, CEIL] },
      ],
    },
    room: [-4.4, 5, 0.05, 3, -1.4, 7],
    apply: (w, T) => {
      const door = sat(w.dressingRoom?.door ?? 0), st01 = sat(w.dressingRoom?.steam ?? 0.4);
      hinge.rotation.y = door * 1.75;
      out.visible = spill.visible = halo.visible = door > 0.001;
      (spill.material as THREE.MeshBasicMaterial).opacity = door;
      (halo.material as THREE.SpriteMaterial).opacity = door;
      doorLight.intensity = 3 * door;
      const flick = 1 + 0.07 * Math.sin(T * 11) + 0.05 * Math.sin(T * 27);
      (ember.material as THREE.SpriteMaterial).opacity = 0.8 * flick;
      stoveLight.intensity = 0.8 * flick;
      fire.forEach((f, i) => (f.scale.y = 0.85 + 0.15 * Math.sin(T * 9 + i * 2)));
      puffs.forEach((p) => (p.m.position.y = p.y + 0.008 * Math.sin(T * 1.3 + p.ph)));
      for (const p of steam) {
        const k = frac(T * p.v + p.ph);
        p.s.position.set(p.x + 0.14 * Math.sin(T * 0.6 + p.ph * 9) - 0.25 * k, p.y + k * p.up, p.z);
        p.s.scale.setScalar(p.size * (0.7 + 1.3 * k));
        p.s.material.opacity = st01 * p.a * Math.sin(Math.PI * k);
        p.s.visible = st01 > 0.001;
      }
      for (const p of creep) {
        const k = frac(T * p.v + p.ph);
        p.s.position.set(p.x + 0.5 * k * Math.sin(p.ph * 20), p.y * (1 - 0.4 * k), BACK + 0.05 + 1.1 * k);
        p.s.scale.set(p.size * (0.8 + k), p.size * (0.6 + 0.6 * k), 1);
        p.s.material.opacity = door * 0.42 * Math.sin(Math.PI * k);
        p.s.visible = door > 0.001;
      }
    },
  };
};
