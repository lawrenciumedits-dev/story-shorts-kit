import * as THREE from "three";
import { G, canvasTex, rng } from "../../../../../toon/kit";
import { noink, TAU } from "./set-kit";
const CW = 256, CH = 340, INK = "#2a1620";
type Who = { coat: string; hat: "cap" | "trilby" | "cloche" | "bobble" | "bowler"; hc: string; scarf?: [string, string]; hair: string; tache?: boolean; specs?: boolean };
const FOLK: Who[] = [
  { coat: "#8a5136", hat: "cap", hc: "#6d7a4a", scarf: ["#d8423a", "#fff0d2"], hair: "#5a3424" },
  { coat: "#3f5f8f", hat: "trilby", hc: "#5a4038", hair: "#2a2130", tache: true },
  { coat: "#b8403c", hat: "cloche", hc: "#3f7f6a", hair: "#8a4a2a" },
  { coat: "#55704a", hat: "cap", hc: "#8a6a50", scarf: ["#e9a82c", "#3f4f8a"], hair: "#c9c4d4", specs: true },
  { coat: "#6a4a7a", hat: "bobble", hc: "#d8423a", scarf: ["#3f7fd6", "#fff0d2"], hair: "#d8862a" },
  { coat: "#4a4450", hat: "bowler", hc: "#2f2630", hair: "#5a3424", tache: true, scarf: ["#d8423a", "#d8423a"] },
  { coat: "#c97a34", hat: "cap", hc: "#44506a", hair: "#2a2130" },
  { coat: "#2f7a78", hat: "cloche", hc: "#b8403c", scarf: ["#fff0d2", "#e9a82c"], hair: "#f0b32c" },
  { coat: "#7a6a58", hat: "trilby", hc: "#8a7a64", scarf: ["#3f9a58", "#fff0d2"], hair: "#c9c4d4", specs: true },
  { coat: "#9a4a5a", hat: "cap", hc: "#7a3a30", scarf: ["#3f4f8a", "#e9a82c"], hair: "#6a3b24" },
];
const person = (g: G, f: Who, up: boolean) => {
  g.lineJoin = g.lineCap = "round";
  const fill = (col: string, w = 8) => { g.fillStyle = col; g.fill(); g.strokeStyle = INK; g.lineWidth = w; g.stroke(); };
  const oval = (x: number, y: number, rx: number, ry: number, col: string, w = 8) => { g.beginPath(); g.ellipse(x, y, rx, ry, 0, 0, TAU); fill(col, w); };
  const limb = (pts: number[], col: string) => { for (const [w, c] of [[40, INK], [25, col]] as const) { g.strokeStyle = c; g.lineWidth = w; g.beginPath(); g.moveTo(pts[0], pts[1]); g.quadraticCurveTo(pts[2], pts[3], pts[4], pts[5]); g.stroke(); } };
  if (up) for (const s of [-1, 1]) { limb([128 + s * 50, 232, 128 + s * 112, 200, 128 + s * 96, 108], f.coat); oval(128 + s * 96, 100, 18, 18, "#3a2430"); }
  g.beginPath(); g.moveTo(58, 345); g.quadraticCurveTo(58, 216, 128, 206); g.quadraticCurveTo(198, 216, 198, 345); g.closePath(); fill(f.coat);
  g.beginPath(); g.moveTo(102, 214); g.lineTo(128, 262); g.lineTo(154, 214); fill("#fff0d8", 6);
  if (!up) for (const s of [-1, 1]) { limb([128 + s * 56, 240, 128 + s * 84, 290, 128 + s * 26, 300], f.coat); oval(128 + s * 22, 300, 15, 15, "#3a2430", 6); }
  if (f.scarf) {
    g.beginPath(); g.roundRect(76, 198, 104, 32, 16); fill(f.scarf[0]);
    g.beginPath(); g.roundRect(146, 214, 34, 82, 8); fill(f.scarf[0]);
    g.fillStyle = f.scarf[1]; for (const y of [234, 262]) g.fillRect(150, y, 26, 14); for (const x of [92, 128]) g.fillRect(x, 202, 14, 24);
  }
  if (f.hat === "cloche") oval(128, 138, 80, 74, f.hair);
  oval(128, 140, 68, 66, "#fdf0dc");
  oval(60, 148, 13, 17, "#fdf0dc", 6);
  for (const x of [108, 152]) { g.fillStyle = INK; g.beginPath(); g.ellipse(x, 140, 7.5, 10.5, 0, 0, TAU); g.fill(); }
  if (f.specs) { g.strokeStyle = INK; g.lineWidth = 5; for (const x of [108, 152]) { g.beginPath(); g.arc(x, 141, 18, 0, TAU); g.stroke(); } g.beginPath(); g.moveTo(126, 141); g.lineTo(134, 141); g.stroke(); }
  g.fillStyle = "rgba(236,110,120,0.4)"; for (const x of [90, 172]) { g.beginPath(); g.ellipse(x, 164, 12, 8, 0, 0, TAU); g.fill(); }
  g.beginPath(); g.moveTo(108, 170); if (up) { g.quadraticCurveTo(132, 214, 156, 170); g.closePath(); fill("#8a2f3c", 6); } else { g.quadraticCurveTo(132, 190, 156, 170); g.strokeStyle = INK; g.lineWidth = 7; g.stroke(); }
  if (f.tache) { g.beginPath(); g.moveTo(132, 163); g.quadraticCurveTo(110, 184, 96, 168); g.quadraticCurveTo(116, 154, 132, 163); g.quadraticCurveTo(150, 154, 168, 168); g.quadraticCurveTo(154, 184, 132, 163); fill(f.hair, 5); }
  if (f.hat === "cap") { g.beginPath(); g.moveTo(58, 112); g.quadraticCurveTo(66, 48, 144, 56); g.quadraticCurveTo(200, 66, 196, 100); g.lineTo(222, 112); g.quadraticCurveTo(208, 126, 180, 114); g.quadraticCurveTo(120, 96, 58, 112); fill(f.hc); }
  else if (f.hat === "trilby" || f.hat === "bowler") {
    g.beginPath(); g.moveTo(74, 102); g.quadraticCurveTo(72, 34, 128, f.hat === "bowler" ? 38 : 52); g.quadraticCurveTo(184, 34, 182, 102); g.closePath(); fill(f.hc);
    g.fillStyle = "#c98f50"; g.fillRect(78, 80, 100, 14);
    oval(128, 104, 90, 13, f.hc);
  } else if (f.hat === "cloche") { g.beginPath(); g.moveTo(52, 128); g.quadraticCurveTo(48, 46, 128, 48); g.quadraticCurveTo(208, 46, 204, 128); g.quadraticCurveTo(128, 84, 52, 128); fill(f.hc); oval(178, 92, 16, 16, "#f6c24a", 6); }
  else { g.beginPath(); g.moveTo(60, 116); g.quadraticCurveTo(58, 46, 128, 46); g.quadraticCurveTo(198, 46, 196, 116); g.quadraticCurveTo(128, 90, 60, 116); fill(f.hc); oval(128, 42, 22, 22, "#fff0d8"); }
};
export const crowdOf = () => {
  const cols = FOLK.length, rows = 2;
  const tex = canvasTex(CW * cols, CH * rows, (g) => FOLK.forEach((f, i) => [false, true].forEach((up, j) => { g.save(); g.translate(i * CW, j * CH); g.beginPath(); g.rect(0, 0, CW, CH); g.clip(); person(g, f, up); g.restore(); })));
  const mat = new THREE.MeshBasicMaterial({ map: tex, color: "#fff4ea", alphaTest: 0.5 });
  mat.onBeforeCompile = (s) => {
    s.vertexShader = "attribute vec2 cell;\n" + s.vertexShader.replace("#include <uv_vertex>", `#include <uv_vertex>\n vMapUv = vec2((uv.x + cell.x) / ${cols}.0, (uv.y + ${rows - 1}.0 - cell.y) / ${rows}.0);`);
  };
  mat.customProgramCacheKey = () => "crowdatlas";
  const blocks: ((crowd: number | undefined, T: number) => void)[] = [];
  const add = (stand: THREE.Object3D, width: number, n: number, depth: number, top: (i: number) => number, yaw: number, seed: number) => {
    const r = rng(seed), list: { x: number; y: number; z: number; s: number; who: number; ph: number; v: number }[] = [];
    for (let row = 0; row < n; row++) for (let x = -width / 2 + 0.4 + (row % 2) * 0.3; x < width / 2 - 0.3; x += 0.6)
      list.push({ x: x + (r() - 0.5) * 0.12, y: top(row), z: -(row + 0.55) * depth, s: 0.92 + r() * 0.16, who: (Math.floor(r() * 3) + list.length * 3) % cols, ph: r(), v: 0.6 + r() * 0.7 });
    const geo = new THREE.PlaneGeometry(0.78, 1.04); geo.translate(0, 0.52, 0);
    const cell = new THREE.InstancedBufferAttribute(new Float32Array(list.length * 2), 2); geo.setAttribute("cell", cell);
    const im = new THREE.InstancedMesh(geo, mat, list.length); im.frustumCulled = false; im.visible = false; stand.add(noink(im));
    const m = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler(), p = new THREE.Vector3(), sc = new THREE.Vector3();
    blocks.push((crowd, T) => {
      im.visible = crowd !== undefined; if (crowd === undefined) return;
      const k = Math.max(0, Math.min(1, crowd));
      list.forEach((o, i) => {
        const rate = o.v * (0.6 + 1.8 * k), beat = T * rate + o.ph * 4;
        const up = k > 0.3 && (Math.floor(beat * 0.5) + i) % 5 < Math.round((k - 0.3) * 6);
        cell.setXY(i, o.who, up ? 1 : 0);
        p.set(o.x, o.y + Math.abs(Math.sin(beat * Math.PI)) * (0.015 + 0.12 * k), o.z);
        e.set(0, yaw, Math.sin(beat * TAU * 0.5) * (0.02 + 0.06 * k)); q.setFromEuler(e); sc.setScalar(o.s);
        im.setMatrixAt(i, m.compose(p, q, sc));
      });
      im.instanceMatrix.needsUpdate = true; cell.needsUpdate = true;
    });
  };
  return { add, apply: (crowd: number | undefined, T: number) => blocks.forEach((b) => b(crowd, T)) };
};
