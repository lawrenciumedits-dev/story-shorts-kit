import * as THREE from "three";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
import { setRamp, HARD, sunRig, canvasTex, flat, mesh, cyl, ball, rng } from "../../../../../toon/kit";
import { Look } from "../night";
import { Set3 } from "./common";
import { Mats, group, noink } from "./camp-kit";
import { stoneGeo } from "./rock-kit";
export type StageO = { look?: Partial<Look>; ink?: Partial<Look["ink"]>; aim?: [number, number, number]; span?: number; dist?: number; from?: [number, number, number]; sun?: string; k?: number; sky?: string; ground?: string; amb?: number };
export const stage = (bg: string, o: StageO = {}) => {
  setRamp(HARD);
  const scene = new THREE.Scene(); scene.background = new THREE.Color(bg);
  const root = new THREE.Group(); scene.add(root);
  const from = o.from ?? [-3.4, 4.6, 3.4], aim = new THREE.Vector3(...(o.aim ?? [0, 0.5, -3])), span = o.span ?? 16, dist = o.dist ?? 45;
  sunRig(root, { from, color: o.sun ?? "#fff1d4", k: o.k ?? 0.72, sky: o.sky ?? "#b4c8ff", ground: o.ground ?? "#d4a494", amb: o.amb ?? 0.58 });
  const sun = root.children.find((x) => (x as THREE.DirectionalLight).isDirectionalLight) as THREE.DirectionalLight;
  const d = new THREE.Vector3(...from).normalize();
  sun.position.copy(aim).addScaledVector(d, dist); sun.target.position.copy(aim);
  const c = sun.shadow.camera; c.left = -span; c.right = span; c.top = span; c.bottom = -span; c.near = 2; c.far = dist * 2; c.updateProjectionMatrix();
  sun.shadow.bias = -0.0004; sun.shadow.normalBias = 0.02; sun.shadow.radius = 1.8;
  const look: Look = {
    cInf: 5, bloom: [0.15, 0.98],
    ink: { color: "#0b0712", widthNear: 3.6, widthFar: 2.0, depthLo: 0.006, depthHi: 0.012, distNear: 5, distFar: 40, ...o.ink },
    grade: { contrast: 1.07, sat: 1.12, vig: 0.45, shadow: [-0.01, -0.005, 0.02], light: [0.01, 0.005, -0.01], vigTint: [0.74, 0.72, 0.86] },
    ...o.look,
  };
  const set: Set3 = {
    scene, look, actors: new Map(), apply: () => {},
    lit: { from: -1, key: "#ffffff", shade: "#c9c3ea", rim: "rgba(255,190,92,0.95)" },
    shadow: { light: [d.x * 60, d.y * 60, d.z * 60], planes: [{ axis: "y", at: 0.004, k: 0.45, soft: 2, col: "#2e2070" }] },
    room: [-6, 6, 0.1, 9, -2, 16],
  };
  return { set, scene, root };
};
const cloudTex = (seed: number) => canvasTex(1024, 640, (g) => {
  const r = rng(seed);
  const base: [number, number, number][] = [[210, 400, 118], [360, 310, 165], [560, 245, 195], [745, 330, 158], [855, 418, 102], [480, 400, 170], [655, 415, 150], [300, 420, 128]];
  const puffs = base.map(([x, y, R]) => [x + (r() - 0.5) * 50, y + (r() - 0.5) * 34, R * (0.86 + r() * 0.24)]);
  const path = () => { g.beginPath(); for (const [x, y, R] of puffs) { g.moveTo(x + R, y); g.arc(x, y, R, 0, 7); } g.rect(200, 400, 660, 122); };
  path(); g.strokeStyle = "#3a6ea8"; g.lineWidth = 15; g.stroke(); path(); g.fillStyle = "#ffffff"; g.fill();
  g.save(); path(); g.clip(); g.fillStyle = "#c4e2fb";
  g.beginPath(); g.moveTo(0, 450); for (let x = 0; x <= 1024; x += 128) g.quadraticCurveTo(x + 64, 376 + r() * 46, x + 128, 448 + r() * 28); g.lineTo(1024, 640); g.lineTo(0, 640); g.fill(); g.restore();
});
export const sky = (root: THREE.Object3D, extra: [number, number, number, number][] = []) => {
  const col = (c: string) => new THREE.Color(c);
  const m = new THREE.ShaderMaterial({
    side: THREE.BackSide, depthWrite: false, fog: false, uniforms: { a: { value: col("#a8e2ff") }, b: { value: col("#2ea4f4") }, c: { value: col("#0a62cf") } },
    vertexShader: "varying vec3 vP; void main(){ vP = (modelMatrix * vec4(position, 1.0)).xyz; gl_Position = projectionMatrix * viewMatrix * vec4(vP, 1.0); }",
    fragmentShader: "uniform vec3 a; uniform vec3 b; uniform vec3 c; varying vec3 vP; void main(){ float t = normalize(vP - cameraPosition).y; vec3 col = mix(a, b, smoothstep(0.0, 0.13, t)); col = mix(col, c, smoothstep(0.1, 0.45, t)); gl_FragColor = vec4(col, 1.0); }",
  });
  noink(mesh(root, new THREE.SphereGeometry(180, 48, 32), m, 0, 0, 0, false, false));
  const tex = [cloudTex(3), cloudTex(8), cloudTex(21), cloudTex(34)];
  const list: [number, number, number, number][] = [
    [-9, 27, 112, 22], [14, 38, 115, 20], [1, 62, 112, 24], [-27, 18, 118, 26], [29, 22, 116, 28], [-44, 36, 110, 26], [46, 42, 112, 24], [-62, 20, 114, 30], [64, 26, 114, 27],
    [-84, 36, 108, 28], [84, 32, 108, 26], [-106, 18, 114, 30], [106, 20, 114, 30], [-18, 76, 104, 22], [34, 72, 104, 24], [-135, 30, 108, 28], [135, 30, 108, 28], ...extra,
  ];
  const drift = list.map(([az, h, d, w], i) => {
    const a = (az * Math.PI) / 180;
    const c = noink(mesh(root, new THREE.PlaneGeometry(w, w * 0.625), flat("#ffffff", tex[i % 4], { transparent: true, alphaTest: 0.3 }), Math.sin(a) * d, h, -Math.cos(a) * d, false, false));
    c.lookAt(0, 2, 5);
    return { c, x: c.position.x, k: i };
  });
  return (T: number) => drift.forEach((d) => (d.c.position.x = d.x + 0.9 * Math.sin(T * 0.07 + d.k * 1.7)));
};
export const rb = (p: THREE.Object3D, m: THREE.Material, w: number, h: number, d: number, x: number, y: number, z: number, r = 0.04) =>
  mesh(p, new RoundedBoxGeometry(w, h, d, 3, Math.min(r, w / 2.02, h / 2.02, d / 2.02)), m, x, y, z);
export const arch = (hw: number, h: number) => { const s = new THREE.Shape(); s.moveTo(-hw, 0); s.lineTo(hw, 0); s.lineTo(hw, h); s.absarc(0, h, hw, 0, Math.PI, false); s.lineTo(-hw, 0); return s; };
export const leafGeo = (l: number, w: number, droop: number, cut = 0) => {
  const N = 14, pos: number[] = [], idx: number[] = [], uv: number[] = [];
  for (let i = 0; i <= N; i++) {
    const t = i / N, q = Math.sin(Math.PI * Math.min(1, t * 0.92 + 0.04)) * w * 0.5 * (cut && i % 2 ? 1 - cut : 1), x = l * t, y = l * droop * (t * t * -1 + t * 0.45);
    pos.push(x, y - q * 0.25, -q, x, y + 0.012, 0, x, y - q * 0.25, q); uv.push(t, 0, t, 0.5, t, 1);
  }
  for (let i = 0; i < N; i++) for (const k of [0, 1]) { const a = i * 3 + k; idx.push(a, a + 1, a + 3, a + 1, a + 4, a + 3); }
  const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute("uv", new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(idx); g.computeVertexNormals(); return g;
};
const leafMat = (M: Mats, col: string) => { const m = M.t(col, "#0a2a08") as THREE.MeshToonMaterial; m.side = THREE.DoubleSide; return m; };
export const palm = (p: THREE.Object3D, M: Mats, x: number, z: number, h: number, seed: number) => {
  const r = rng(seed), lean = (r() - 0.5) * h * 0.22, n = 10, s = h / 3.6;
  const at = (t: number) => x + lean * t * t;
  for (let i = 0; i < n; i++) { const t = i / n, c = cyl(p, M.t(i % 2 ? "#a86c3e" : "#c4864e"), (0.11 - 0.035 * t) * s, (0.14 - 0.035 * t) * s, h / n + 0.02 * s, at(t + 0.5 / n), h * (t + 0.5 / n), z, 9); c.rotation.z = -Math.atan((2 * lean * t) / h); }
  const tx = at(1);
  for (let i = 0; i < 9; i++) {
    const g = group(p, tx, h, z, (i / 9) * Math.PI * 2 + r()); g.rotation.z = 0.15 + r() * 0.45;
    mesh(g, leafGeo((1.4 + r() * 0.5) * s, 0.55 * s, 0.55 + r() * 0.3, 0.45), leafMat(M, i % 2 ? "#4cbc3e" : "#2f9a3a"));
  }
  for (let i = 0; i < 4; i++) ball(p, M.t("#c87a2c"), 0.11 * s, tx + Math.cos(i * 1.6) * 0.14 * s, h - 0.14 * s, z + Math.sin(i * 1.6) * 0.14 * s);
  ball(p, M.t("#2f9a3a"), 0.14 * s, tx, h + 0.03, z);
};
export const banana = (p: THREE.Object3D, M: Mats, x: number, z: number, s: number, seed: number) => {
  const r = rng(seed);
  cyl(p, M.t("#8cb83a"), 0.07 * s, 0.11 * s, 0.9 * s, x, 0.45 * s, z, 10);
  for (let i = 0; i < 8; i++) {
    const g = group(p, x, (0.6 + r() * 0.45) * s, z, (i / 8) * Math.PI * 2 + r() * 0.5); g.rotation.z = 0.6 + r() * 0.6;
    mesh(g, leafGeo((1.0 + r() * 0.5) * s, 0.5 * s, 0.5 + r() * 0.3), leafMat(M, ["#6ccc34", "#3fa832", "#8cd83a"][i % 3]));
  }
};
export const tree = (p: THREE.Object3D, M: Mats, x: number, z: number, s: number, seed: number, cols = ["#3fae3b", "#62c641", "#2f9438"]) => {
  const r = rng(seed);
  cyl(p, M.t("#8a5636"), 0.12 * s, 0.22 * s, 1.6 * s, x, 0.8 * s, z, 8);
  const c = Math.floor(r() * 3);
  for (const [dx, dy, rr, a] of [[0, 2.25, 0.95, 0], [-0.7, 1.85, 0.62, 1], [0.72, 1.9, 0.66, 1], [0.1, 2.95, 0.6, 1], [0.2, 1.9, 0.7, 2]] as const)
    ball(p, M.t(cols[(c + a) % 3]), rr * s, x + dx * s, dy * s, z + (r() - 0.5) * 0.4 * s + (a === 2 ? 0.35 * s : 0));
};
export const waterPot = (p: THREE.Object3D, M: Mats, x: number, y: number, z: number, s: number, col = "#d8673a", band = "#fff4de") => {
  const g = group(p, x, y, z); g.scale.setScalar(s);
  const pts = ([[0.001, 0], [0.09, 0.005], [0.16, 0.07], [0.19, 0.16], [0.165, 0.25], [0.085, 0.3], [0.075, 0.33], [0.11, 0.36], [0.085, 0.365], [0.001, 0.34]] as const).map(([a, b]) => new THREE.Vector2(a, b));
  mesh(g, new THREE.LatheGeometry(pts, 28), M.t(col), 0, 0, 0);
  const t = mesh(g, new THREE.TorusGeometry(0.188, 0.012, 6, 32), M.t(band), 0, 0.17, 0, false); t.rotation.x = Math.PI / 2;
  const t2 = mesh(g, new THREE.TorusGeometry(0.168, 0.008, 6, 32), M.t(band), 0, 0.235, 0, false); t2.rotation.x = Math.PI / 2;
  return g;
};
export const garland = (p: THREE.Object3D, M: Mats, a: [number, number, number], b: [number, number, number], sag: number, r0 = 0.04) => {
  const len = Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]), n = Math.round(len / (r0 * 1.6));
  const geo = new THREE.IcosahedronGeometry(r0, 1);
  for (let i = 0; i <= n; i++) { const t = i / n; mesh(p, geo, M.t(i % 5 === 4 ? "#3fae3b" : i % 2 ? "#ffa51e" : "#ffd21e", "#3a1c00"), a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t - sag * 4 * t * (1 - t), a[2] + (b[2] - a[2]) * t); }
};
export const tuft = (p: THREE.Object3D, M: Mats, x: number, z: number, s: number, seed: number, y = 0, col = "#7ab83a") => {
  const r = rng(seed);
  for (let i = 0; i < 7; i++) { const h = (0.1 + r() * 0.14) * s, c = mesh(p, new THREE.ConeGeometry(0.022 * s, h, 5), M.t(col), x + (r() - 0.5) * 0.18 * s, y + h * 0.45, z + (r() - 0.5) * 0.12 * s, false, false); c.rotation.z = (r() - 0.5) * 0.8; }
};
export const pebble = (p: THREE.Object3D, M: Mats, x: number, z: number, s: number, seed: number, col: string, y = 0) => {
  const o = mesh(p, stoneGeo(seed, 0.5, 0.22), M.t(col), x, y + s * 0.2, z); o.scale.set(s, s * 0.6, s * 0.8); o.rotation.y = seed; return o;
};
export { group, noink };
