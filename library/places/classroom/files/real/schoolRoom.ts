import * as THREE from "three";
import { rng } from "../../../../engine/paint";
import { put, box, cyl, rod } from "../../../../real/scene";
import { V3, tex, std, extrude, bake } from "./seaUtil";
import { slab, group, flat, boards, plaster, crown, leafMats } from "./houseBits";
export const ROOM = { half: 4.3, back: -2.6, front: 9, top: 3.4 };
export const DOOR = { x0: 0.75, x1: 1.7, h: 2.1 };
export const STAND: V3 = [1.15, 0, -3.68];
const glassTex = (shape: boolean) => tex(512, 704, (g, r) => {
  const gr = g.createLinearGradient(0, 0, 512, 704); gr.addColorStop(0, "#f4fbff"); gr.addColorStop(0.55, "#cfe6ee"); gr.addColorStop(1, "#b7d3df");
  g.fillStyle = gr; g.fillRect(0, 0, 512, 704);
  if (shape) {
    const S = 800, X = (x: number) => 256 + x * S, Y = (y: number) => (1.98 - y) * S;
    const path = (pts: [number, number][]) => { g.beginPath(); pts.forEach(([x, y], i) => (i ? g.lineTo(X(x), Y(y)) : g.moveTo(X(x), Y(y)))); g.closePath(); g.fill(); };
    g.filter = "blur(7px)"; g.fillStyle = "rgba(48,32,30,0.93)";
    path([[-0.29, 1.0], [-0.27, 1.34], [-0.22, 1.47], [-0.09, 1.54], [-0.06, 1.6], [0.06, 1.6], [0.09, 1.54], [0.22, 1.47], [0.27, 1.34], [0.29, 1.0]]);
    g.beginPath(); g.ellipse(X(0), Y(1.66), 0.1 * S, 0.11 * S, 0, 0, Math.PI * 2); g.fill();
    g.beginPath(); g.ellipse(X(0), Y(1.755), 0.19 * S, 0.028 * S, 0, 0, Math.PI * 2); g.fill();
    g.beginPath(); g.ellipse(X(0), Y(1.765), 0.115 * S, 0.135 * S, 0, Math.PI, Math.PI * 2); g.fill();
    g.filter = "none";
  }
  for (let i = 0; i < 5200; i++) { g.fillStyle = r() < 0.5 ? `rgba(255,255,255,${shape ? 0.09 : 0.22})` : "rgba(120,160,180,0.12)"; g.beginPath(); g.arc(r() * 512, r() * 704, 1 + r() * 4, 0, 6.3); g.fill(); }
  const sh = g.createLinearGradient(0, 0, 512, 500); sh.addColorStop(0.2, "rgba(255,255,255,0)"); sh.addColorStop(0.3, "rgba(255,255,255,0.28)"); sh.addColorStop(0.4, "rgba(255,255,255,0)"); g.fillStyle = sh; g.fillRect(0, 0, 512, 704);
}, 7);
const chalk = () => tex(1024, 544, (g, r) => {
  g.fillStyle = "#24503f"; g.fillRect(0, 0, 1024, 544);
  for (let i = 0; i < 60; i++) { const x = r() * 1024, y = r() * 544, s = 40 + r() * 130, gr = g.createRadialGradient(x, y, 0, x, y, s); gr.addColorStop(0, "rgba(220,240,225,0.07)"); gr.addColorStop(1, "rgba(220,240,225,0)"); g.fillStyle = gr; g.fillRect(x - s, y - s, 2 * s, 2 * s); }
  g.lineWidth = 7; g.lineCap = "round"; g.lineJoin = "round";
  const pen = (c: string) => (g.strokeStyle = c), line = (pts: number[]) => { g.beginPath(); g.moveTo(pts[0], pts[1]); for (let i = 2; i < pts.length; i += 2) g.lineTo(pts[i] + (r() - 0.5) * 5, pts[i + 1] + (r() - 0.5) * 5); g.stroke(); };
  const circle = (x: number, y: number, rad: number) => { g.beginPath(); g.arc(x, y, rad, 0, 6.3); g.stroke(); };
  pen("#ffe07a"); circle(170, 135, 62); for (let i = 0; i < 12; i++) { const a = (i / 12) * 6.283; line([170 + Math.cos(a) * 82, 135 + Math.sin(a) * 82, 170 + Math.cos(a) * 122, 135 + Math.sin(a) * 122]); }
  pen("#f4f1e6"); line([420, 460, 420, 290, 640, 290, 640, 460, 420, 460]); line([500, 460, 500, 370, 560, 370, 560, 460]); line([438, 320, 482, 320, 482, 362, 438, 362, 438, 320]);
  pen("#ff9d8a"); line([396, 298, 530, 185, 664, 298]); line([590, 232, 590, 190, 624, 190, 624, 264]);
  pen("#a9e28c"); line([810, 460, 810, 350]); circle(810, 300, 62); circle(860, 335, 38); line([30, 470, 990, 470]);
  pen("#ffb3d9"); for (let i = 0; i < 6; i++) { const a = (i / 6) * 6.283; circle(190 + Math.cos(a) * 30, 385 + Math.sin(a) * 30, 18); } pen("#a9e28c"); line([190, 420, 190, 468]);
  pen("#bfe6ff"); line([760, 130, 790, 105, 830, 135, 860, 105, 892, 128]); line([870, 190, 895, 170, 925, 195, 950, 172, 978, 190]);
}, 3);
const art = (seed: number) => tex(256, 320, (g, r) => {
  g.fillStyle = "#fbf6ea"; g.fillRect(0, 0, 256, 320);
  g.fillStyle = ["#8fd0f5", "#ffd98a", "#c9b6ff", "#a8e6c1"][seed % 4]; g.fillRect(14, 14, 228, 292);
  g.fillStyle = "#6cbf5a"; g.beginPath(); g.ellipse(128, 320, 170, 90, 0, Math.PI, 0); g.fill();
  if (seed % 2) { g.fillStyle = "#ff6f61"; g.beginPath(); g.ellipse(128, 160, 62, 42, 0, 0, 6.3); g.fill(); g.beginPath(); g.moveTo(72, 160); g.lineTo(30, 125); g.lineTo(30, 195); g.fill(); g.fillStyle = "#222"; g.beginPath(); g.arc(160, 148, 8, 0, 6.3); g.fill(); }
  else { g.fillStyle = "#ffe14d"; g.beginPath(); g.arc(70, 75, 34, 0, 6.3); g.fill(); g.strokeStyle = "#8a5a33"; g.lineWidth = 14; g.beginPath(); g.moveTo(150, 270); g.lineTo(150, 160); g.stroke(); g.fillStyle = "#3f9e4a"; g.beginPath(); g.arc(150, 140, 58, 0, 6.3); g.fill(); g.fillStyle = "#e8483b"; for (let i = 0; i < 6; i++) { g.beginPath(); g.arc(110 + r() * 80, 100 + r() * 80, 9, 0, 6.3); g.fill(); } }
}, seed);
const view = () => tex(512, 512, (g, r) => {
  const gr = g.createLinearGradient(0, 0, 0, 512); gr.addColorStop(0, "#7cc4ff"); gr.addColorStop(0.65, "#d8f0ff"); gr.addColorStop(1, "#fff1cf"); g.fillStyle = gr; g.fillRect(0, 0, 512, 512);
  g.fillStyle = "rgba(255,255,255,0.9)"; for (const [x, y] of [[100, 90], [350, 160]]) for (let i = 0; i < 9; i++) { g.beginPath(); g.arc(x + i * 14, y + (r() - 0.5) * 26, 22 + r() * 18, 0, 6.3); g.fill(); }
  for (const [c, y, n] of [["#7fbf78", 380, 22], ["#4f9e58", 440, 20]] as const) for (let i = 0; i < n; i++) { g.fillStyle = c; g.beginPath(); g.arc((i / n) * 560 - 20, y + r() * 30, 34 + r() * 34, 0, 6.3); g.fill(); g.fillRect((i / n) * 560 - 45, y + 20, 80, 200); }
}, 9);
export const buildRoom = () => {
  const room = new THREE.Group(), r = rng(31), B = ROOM.back, H = ROOM.half;
  const wall = std("#ffffff", { map: plaster("#ffdf9c", 2), roughness: 0.95 });
  const dado = std("#ffffff", { map: boards("#5fb3a6", 5, true), roughness: 0.6 });
  const white = std("#fff6e6", { roughness: 0.6 }), wood = std("#ffffff", { map: boards("#c28a52", 8), roughness: 0.55 });
  const darkWood = std("#8a5630", { roughness: 0.6 }), brass = std("#d9a441", { metalness: 0.9, roughness: 0.3, envMapIntensity: 2 });
  const red = std("#e4584a", { roughness: 0.55 }), blue = std("#3d7fd6", { roughness: 0.55 }), yellow = std("#f7b731", { roughness: 0.55 });
  const iron = std("#7d8a9a", { metalness: 0.5, roughness: 0.4 });
  const span = ROOM.front - B, mid = (ROOM.front + B) / 2;
  slab(room, std("#ffffff", { map: boards("#d29a5e", 41), roughness: 0.55, envMapIntensity: 0.4 }), H * 2, 0.1, span, [0, -0.05, mid], { cast: false }, 1.1);
  slab(room, std("#fff3da", { roughness: 1 }), H * 2 + 0.3, 0.12, span, [0, ROOM.top + 0.06, mid]);
  for (let z = -1.4; z < ROOM.front; z += 1.8) slab(room, darkWood, H * 2, 0.14, 0.16, [0, ROOM.top - 0.07, z], { cast: false });
  const backPiece = (x0: number, x1: number, y0: number, y1: number) => slab(room, wall, x1 - x0, y1 - y0, 0.14, [(x0 + x1) / 2, (y0 + y1) / 2, B - 0.07], {}, 1.6);
  backPiece(-H, DOOR.x0, 0, ROOM.top); backPiece(DOOR.x1, H, 0, ROOM.top); backPiece(DOOR.x0, DOOR.x1, DOOR.h, ROOM.top);
  for (const [x0, x1] of [[-H, DOOR.x0 - 0.08], [DOOR.x1 + 0.08, H]]) {
    slab(room, dado, x1 - x0, 0.82, 0.04, [(x0 + x1) / 2, 0.41, B + 0.02]);
    slab(room, white, x1 - x0, 0.06, 0.08, [(x0 + x1) / 2, 0.85, B + 0.04]); slab(room, white, x1 - x0, 0.12, 0.07, [(x0 + x1) / 2, 0.06, B + 0.035]);
  }
  for (const x of [DOOR.x0 - 0.04, DOOR.x1 + 0.04]) slab(room, white, 0.09, DOOR.h + 0.04, 0.22, [x, (DOOR.h + 0.04) / 2, B - 0.03]);
  slab(room, white, DOOR.x1 - DOOR.x0 + 0.18, 0.1, 0.22, [(DOOR.x0 + DOOR.x1) / 2, DOOR.h + 0.05, B - 0.03]);
  const outside = new THREE.MeshBasicMaterial({ map: view(), toneMapped: false });
  const WIN = [-1.45, 0.75, 2.95, 5.15], W = 1.5, sill = 0.95, head = 2.75;
  for (const s of [-1, 1]) {
    const x = s * (H + 0.07);
    const piece = (z0: number, z1: number, y0: number, y1: number) => slab(room, wall, 0.14, y1 - y0, z1 - z0, [x, (y0 + y1) / 2, (z0 + z1) / 2], {}, 1.6);
    piece(B, ROOM.front, 0, sill); piece(B, ROOM.front, head, ROOM.top);
    let z = B;
    for (const c of WIN) { piece(z, c - W / 2, sill, head); z = c + W / 2; }
    piece(z, ROOM.front, sill, head);
    slab(room, dado, 0.04, 0.82, span, [s * (H - 0.02), 0.41, mid], { cast: false }); slab(room, white, 0.08, 0.06, span, [s * (H - 0.04), 0.85, mid], { cast: false });
    for (const c of WIN) {
      put(room, new THREE.PlaneGeometry(W + 0.5, head - sill + 0.5), outside, [s * (H + 0.3), (sill + head) / 2, c], { ry: -s * Math.PI / 2, cast: false });
      for (const dz of [-W / 2, 0, W / 2]) slab(room, white, 0.07, head - sill, dz ? 0.1 : 0.05, [s * H, (sill + head) / 2, c + dz]);
      for (const y of [sill, sill + 1.15, head]) slab(room, white, 0.07, y === sill + 1.15 ? 0.05 : 0.1, W + 0.08, [s * H, y, c]);
      slab(room, white, 0.24, 0.05, W + 0.2, [s * (H - 0.08), sill - 0.03, c]);
      for (const dz of [-1, 1]) for (let i = 0; i < 3; i++) cyl(room, i % 2 ? yellow : std("#f59e3a", { roughness: 0.9 }), 0.035, 0.07, head - sill + 0.2, [s * (H - 0.09), (sill + head) / 2 + 0.05, c + dz * (W / 2 + 0.03 + i * 0.07)], {}, 8);
      const pz = c + (s < 0 ? 0.35 : -0.3);
      cyl(room, red, 0.09, 0.065, 0.14, [s * (H - 0.12), sill + 0.07, pz], {}, 16);
      crown(room, leafMats(["#3f9e4a", "#62b851"]), [s * (H - 0.12), sill + 0.25, pz], 0.13, 3 + Math.round(c * 4 + 9), false);
    }
  }
  const bx = -0.62, by = 1.56;
  slab(room, wood, 2.38, 1.34, 0.05, [bx, by, B + 0.025]);
  put(room, new THREE.PlaneGeometry(2.22, 1.18), std("#ffffff", { map: chalk(), roughness: 0.92, envMapIntensity: 0.2 }), [bx, by, B + 0.056], { cast: false });
  slab(room, wood, 2.3, 0.04, 0.11, [bx, by - 0.66, B + 0.09]);
  for (let i = 0; i < 5; i++) cyl(room, [white, yellow, red, white, blue][i], 0.012, 0.012, 0.09, [bx - 0.6 + i * 0.13, by - 0.628, B + 0.1], { rz: Math.PI / 2 }, 8);
  slab(room, red, 0.18, 0.05, 0.08, [bx + 0.55, by - 0.615, B + 0.1]);
  const tri = new THREE.Shape(); tri.moveTo(-0.09, 0); tri.lineTo(0.09, 0); tri.lineTo(0, -0.2); tri.closePath();
  const flagG = extrude(tri, 0.008), flags = [red, yellow, blue, std("#5cb85c"), std("#ef8bc0")];
  const sag = (x: number) => 3.02 - 0.22 * (1 - Math.pow(((((x + 4.3) % 2.15) / 2.15) * 2 - 1), 2));
  for (let x = -4.2, i = 0; x < 4.2; x += 0.215, i++) { put(room, flagG, flags[i % 5], [x, sag(x), B + 0.09], { rz: (sag(x + 0.1) - sag(x - 0.1)) / 0.2 }); rod(room, white, [x - 0.11, sag(x - 0.11), B + 0.09], [x + 0.11, sag(x + 0.11), B + 0.09], 0.005); }
  const cx = (DOOR.x0 + DOOR.x1) / 2, cy = 2.42;
  cyl(room, red, 0.17, 0.17, 0.05, [cx, cy, B + 0.04], { rx: Math.PI / 2 }, 40);
  cyl(room, white, 0.14, 0.14, 0.02, [cx, cy, B + 0.065], { rx: Math.PI / 2 }, 40);
  for (let i = 0; i < 12; i++) { const a = (i / 12) * Math.PI * 2; slab(room, iron, 0.008, 0.03, 0.005, [cx + Math.sin(a) * 0.115, cy + Math.cos(a) * 0.115, B + 0.079], { rz: -a }); }
  rod(room, iron, [cx, cy, B + 0.082], [cx - 0.06, cy + 0.035, B + 0.082], 0.008); rod(room, iron, [cx, cy, B + 0.082], [cx + 0.01, cy + 0.1, B + 0.082], 0.006);
  ([[-3.62, 1.95], [-3.02, 1.72], [-2.34, 2.0], [-2.28, 1.33], [2.2, 1.98], [2.86, 1.72], [3.55, 2.0]] as const).forEach(([x, y], i) => {
    const a = (r() - 0.5) * 0.14;
    put(room, new THREE.PlaneGeometry(0.42, 0.52), std("#ffffff", { map: art(i + 1), roughness: 0.9 }), [x, y, B + 0.02 + i * 0.001], { rz: a, cast: false });
    put(room, new THREE.SphereGeometry(0.022, 10, 8), flags[i % 5], [x, y + 0.24, B + 0.035]);
  });
  const shelf = (x: number, w: number, top: number) => {
    slab(room, darkWood, w, top, 0.04, [x, top / 2, B + 0.03]);
    for (const s of [-1, 1]) slab(room, wood, 0.05, top, 0.32, [x + (s * w) / 2, top / 2, B + 0.18]);
    for (let y = 0.05; y <= top; y += (top - 0.06) / 2) {
      slab(room, wood, w, 0.04, 0.32, [x, y, B + 0.18]);
      if (y + 0.3 < top) for (let bx2 = x - w / 2 + 0.07; bx2 < x + w / 2 - 0.09; ) { const bw = 0.035 + r() * 0.04, bh = 0.22 + r() * 0.13; slab(room, flags[Math.floor(r() * 5)], bw, bh, 0.22, [bx2 + bw / 2, y + 0.02 + bh / 2, B + 0.19]); bx2 += bw + 0.006; }
    }
  };
  shelf(2.55, 1.15, 1.02); shelf(-2.95, 1.35, 1.02);
  cyl(room, darkWood, 0.09, 0.12, 0.05, [-3.2, 1.07, B + 0.22]); rod(room, brass, [-3.2, 1.09, B + 0.22], [-3.2, 1.2, B + 0.22], 0.012);
  const world = tex(512, 256, (g, rr) => { g.fillStyle = "#3d8fe0"; g.fillRect(0, 0, 512, 256); g.fillStyle = "#69b85c"; for (let i = 0; i < 8; i++) { const x = rr() * 512, y = 50 + rr() * 150; for (let k = 0; k < 9; k++) { g.beginPath(); g.arc(x + (rr() - 0.5) * 70, y + (rr() - 0.5) * 50, 8 + rr() * 22, 0, 6.3); g.fill(); } } }, 12);
  put(room, new THREE.SphereGeometry(0.17, 32, 20), std("#ffffff", { map: world, roughness: 0.4 }), [-3.2, 1.36, B + 0.22], { rz: 0.4 });
  put(room, new THREE.TorusGeometry(0.19, 0.01, 8, 40, Math.PI * 1.1), brass, [-3.2, 1.36, B + 0.22], { rz: -Math.PI / 2 + 0.4 });
  crown(room, leafMats(["#3f9e4a", "#7cc25a"]), [2.95, 1.3, B + 0.2], 0.17, 8); cyl(room, blue, 0.11, 0.08, 0.17, [2.95, 1.11, B + 0.2]);
  cyl(room, red, 0.075, 0.075, 0.18, [2.3, 1.11, B + 0.2]); for (let i = 0; i < 6; i++) rod(room, flags[i % 5], [2.3, 1.15, B + 0.2], [2.3 + (i - 2.5) * 0.035, 1.38 + (i % 2) * 0.03, B + 0.2 + (i % 3) * 0.02], 0.012);
  for (const x of [-1.5, 1.5]) for (const z of [-0.6, 3.0]) { rod(room, brass, [x, ROOM.top, z], [x, 3.02, z], 0.012); cyl(room, brass, 0.05, 0.1, 0.09, [x, 3.0, z]); put(room, new THREE.SphereGeometry(0.15, 24, 16), flat("#fff3cf", 0.95), [x, 2.86, z], { cast: false }); }
  const plane = (x: number, y: number, z: number, ry: number, m: THREE.Material) => {
    const g = new THREE.BufferGeometry(), a = [0, 0.012, 0.12], l = [-0.085, 0.04, -0.09], rr = [0.085, 0.04, -0.09], k = [0, -0.008, -0.08], n = [0, 0.012, -0.09];
    g.setAttribute("position", new THREE.Float32BufferAttribute([...a, ...n, ...l, ...a, ...rr, ...n, ...a, ...k, ...n, ...a, ...n, ...k], 3)); g.computeVertexNormals();
    put(room, g, m, [x, y, z], { ry });
  };
  const paper = std("#fdfbf3", { roughness: 0.8, side: THREE.DoubleSide });
  [-1.05, 0, 1.05].forEach((x, i) => {
    const seatM = [red, blue, yellow][i];
    slab(room, wood, 0.82, 0.05, 0.42, [x, 0.575, 0.35]);
    slab(room, darkWood, 0.74, 0.1, 0.34, [x, 0.5, 0.35]);
    for (const dx of [-0.36, 0.36]) for (const dz of [-0.16, 0.16]) cyl(room, iron, 0.022, 0.018, 0.55, [x + dx, 0.275, 0.35 + dz], {}, 10);
    box(room, seatM, 0.4, 0.05, 0.36, [x, 0.395, -0.2]);
    for (const dx of [-0.16, 0.16]) { for (const dz of [-0.15, 0.15]) cyl(room, iron, 0.018, 0.016, 0.38, [x + dx, 0.19, -0.2 + dz], {}, 8); rod(room, iron, [x + dx, 0.39, -0.37], [x + dx, 0.76, -0.425], 0.018); }
    box(room, seatM, 0.4, 0.16, 0.035, [x, 0.77, -0.39]);
  });
  const book = (x: number, z: number, ry: number, m: THREE.Material, y = 0.6) => { box(room, m, 0.19, 0.045, 0.25, [x, y + 0.022, z], { ry }); box(room, paper, 0.18, 0.03, 0.245, [x + 0.012, y + 0.022, z], { ry }); };
  book(-1.3, 0.34, 0.25, blue); book(-1.29, 0.34, -0.1, red, 0.645); plane(-0.88, 0.625, 0.36, 0.7, paper); book(0.22, 0.33, -0.3, yellow); plane(-0.18, 0.625, 0.38, -0.9, std("#ffd23f", { side: THREE.DoubleSide })); book(1.28, 0.35, 0.15, std("#5cb85c")); plane(0.9, 0.625, 0.34, 0.3, std("#9fd8ff", { side: THREE.DoubleSide }));
  plane(-2.4, 1.075, B + 0.22, 1.2, paper);
  cyl(room, std("#e8695a", { roughness: 1 }), 1.5, 1.5, 0.008, [0, 0.004, 2.1], {}, 64); cyl(room, std("#ffd98a", { roughness: 1 }), 1.2, 1.2, 0.01, [0, 0.005, 2.1], {}, 64); cyl(room, std("#5fb3a6", { roughness: 1 }), 0.8, 0.8, 0.012, [0, 0.006, 2.1], {}, 64);
  const hall = std("#ffffff", { map: plaster("#a9d0e4", 4), roughness: 0.95 });
  slab(room, std("#ffffff", { map: tex(256, 256, (g) => { for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) { g.fillStyle = (i + j) % 2 ? "#c9775a" : "#f0dcc0"; g.fillRect(i * 64, j * 64, 63, 63); } }, 1, true), roughness: 0.5 }), 4.6, 0.1, 2.4, [1.4, -0.052, B - 1.2], { cast: false }, 1.3);
  slab(room, hall, 4.6, ROOM.top, 0.1, [1.4, ROOM.top / 2, B - 2.45], { cast: false }, 1.6);
  for (const x of [-0.9, 3.7]) slab(room, hall, 0.1, ROOM.top, 2.3, [x, ROOM.top / 2, B - 1.3], { cast: false }, 1.6);
  slab(room, white, 4.6, 0.1, 2.3, [1.4, 2.9, B - 1.3], { cast: false });
  slab(room, dado, 4.5, 0.82, 0.04, [1.4, 0.41, B - 2.38]); slab(room, white, 4.5, 0.06, 0.07, [1.4, 0.85, B - 2.36]);
  for (const [x, c] of [[0.35, 2], [2.35, 5]] as const) { slab(room, wood, 0.56, 0.7, 0.04, [x, 1.6, B - 2.37]); put(room, new THREE.PlaneGeometry(0.48, 0.62), std("#ffffff", { map: art(c), roughness: 0.9 }), [x, 1.6, B - 2.345], { cast: false }); }
  const leaf = group(room, DOOR.x1 - 0.005, 0, B - 0.035); leaf.userData.live = true;
  const paint = std("#ffffff", { map: boards("#e9604c", 17, true), roughness: 0.45 }), edge = std("#c4432f", { roughness: 0.45 });
  const lw = DOOR.x1 - DOOR.x0 - 0.01, lc = -lw / 2;
  slab(leaf, paint, lw, 1.04, 0.055, [lc, 0.53, 0]);
  slab(leaf, paint, lw, 0.12, 0.055, [lc, 2.03, 0]);
  for (const s of [-1, 1]) slab(leaf, paint, 0.15, 0.94, 0.055, [lc + s * (lw / 2 - 0.075), 1.51, 0]);
  for (const [w, h, x, y] of [[0.66, 0.035, 0, 1.075], [0.66, 0.035, 0, 1.965], [0.035, 0.89, -0.32, 1.52], [0.035, 0.89, 0.32, 1.52]] as const) slab(leaf, white, w, h, 0.075, [lc + x, y, 0]);
  for (const [w, h, x, y] of [[0.64, 0.025, 0, 0.82], [0.64, 0.025, 0, 0.22], [0.025, 0.6, -0.32, 0.52], [0.025, 0.6, 0.32, 0.52]] as const) slab(leaf, edge, w, h, 0.075, [lc + x, y, 0]);
  const glassMaps = { plain: glassTex(false), coat: glassTex(true) };
  const glass = new THREE.MeshBasicMaterial({ map: glassMaps.plain });
  const pane = slab(leaf, glass, 0.62, 0.88, 0.02, [lc, 1.52, 0], { cast: false }); pane.geometry = new THREE.BoxGeometry(0.62, 0.88, 0.02); pane.userData.live = true;
  for (const s of [-1, 1]) {
    put(leaf, new THREE.SphereGeometry(0.04, 20, 14), brass, [-lw + 0.085, 1.02, s * 0.08]);
    cyl(leaf, brass, 0.014, 0.014, 0.05, [-lw + 0.085, 1.02, s * 0.045], { rx: Math.PI / 2 }, 10);
    cyl(leaf, brass, 0.042, 0.042, 0.008, [-lw + 0.085, 1.02, s * 0.031], { rx: Math.PI / 2 }, 20);
  }
  for (const y of [0.3, 1.05, 1.82]) cyl(room, brass, 0.016, 0.016, 0.12, [DOOR.x1 - 0.004, y, B + 0.0], {}, 10);
  bake(leaf);
  const stand = group(room, ...STAND); stand.userData.live = true;
  const coatM = std("#8a5530", { roughness: 0.9 }), coatD = std("#5e371f", { roughness: 0.9 }), hatM = std("#4a3022", { roughness: 0.55 });
  cyl(stand, darkWood, 0.028, 0.035, 1.78, [0, 0.89, 0], {}, 14);
  for (let i = 0; i < 4; i++) { const a = (i / 4) * Math.PI * 2 + 0.5; rod(stand, darkWood, [0, 0.22, 0], [Math.cos(a) * 0.27, 0.015, Math.sin(a) * 0.27], 0.022); rod(stand, darkWood, [0, 1.5, 0], [Math.cos(a) * 0.2, 1.62, Math.sin(a) * 0.2], 0.016); put(stand, new THREE.SphereGeometry(0.024, 10, 8), brass, [Math.cos(a) * 0.2, 1.62, Math.sin(a) * 0.2]); }
  const body = new THREE.Shape();
  body.moveTo(-0.28, 0.42); body.lineTo(-0.2, 1.0); body.lineTo(-0.23, 1.46); body.quadraticCurveTo(-0.1, 1.54, -0.045, 1.6); body.lineTo(0.045, 1.6); body.quadraticCurveTo(0.1, 1.54, 0.23, 1.46); body.lineTo(0.2, 1.0); body.lineTo(0.28, 0.42); body.quadraticCurveTo(0, 0.36, -0.28, 0.42);
  put(stand, extrude(body, 0.11), coatM, [0, 0, 0.02]);
  for (const s of [-1, 1]) {
    rod(stand, coatD, [s * 0.21, 1.43, 0.08], [s * 0.3, 0.78, 0.1], 0.062); put(stand, new THREE.SphereGeometry(0.066, 14, 10), coatD, [s * 0.21, 1.43, 0.08]);
    rod(stand, coatD, [s * 0.015, 1.14, 0.14], [s * 0.1, 1.55, 0.14], 0.026);
  }
  rod(stand, coatD, [0.012, 0.42, 0.135], [0.012, 1.14, 0.135], 0.006);
  for (const y of [0.78, 0.95, 1.11]) put(stand, new THREE.SphereGeometry(0.022, 10, 8), brass, [0.045, y, 0.138]);
  put(stand, new THREE.SphereGeometry(0.12, 28, 18, 0, Math.PI * 2, 0, Math.PI / 2), hatM, [0, 1.775, 0]).scale.y = 1.15;
  cyl(stand, hatM, 0.185, 0.185, 0.016, [0, 1.772, 0], {}, 40); put(stand, new THREE.TorusGeometry(0.185, 0.013, 8, 48), hatM, [0, 1.775, 0], { rx: Math.PI / 2 });
  cyl(stand, std("#1f140e"), 0.122, 0.123, 0.035, [0, 1.797, 0], {}, 32);
  stand.scale.setScalar(1.03);
  bake(stand);
  bake(room);
  const apply = (door: number, coat: "door" | "stand" | undefined) => {
    leaf.rotation.y = -Math.max(0, Math.min(1, door)) * 1.72;
    const m = coat === "door" || (coat === "stand" && door < 0.3) ? glassMaps.coat : glassMaps.plain;
    if (glass.map !== m) { glass.map = m; glass.needsUpdate = true; }
    stand.visible = coat === "stand";
  };
  return { room, apply };
};
