import * as THREE from "three";
import { mergeGeometries, mergeVertices } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import { toon, flat, rng } from "../../../../../toon/kit";
import { NOINK } from "../../../../../toon/engine/ink";
import { CornerCafeTankState, V3 } from "../../../../types";
export const POKE: V3 = [0.15, 0.8, 0.95];
export const GUN_START: V3 = [0.65, 1.28, 0];
export const GUN_LEN = 1.75;
export const GUN_R = 0.12;
const D = Math.PI / 180;
const clamp = (x: number, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const sm = (a: number, b: number, x: number) => { const t = clamp((x - a) / (b - a)); return t * t * (3 - 2 * t); };
const mix = (a: number, b: number, t: number) => a + (b - a) * t;
const GUN_STEPS = 80;
const curveCache = new Map<number, V3[]>();
const gunTable = (droop: number) => {
  const key = Math.round(clamp(droop) * 1000);
  let t = curveCache.get(key);
  if (!t) {
    t = [[...GUN_START]]; let x = GUN_START[0], y = GUN_START[1];
    const d = key / 1000, ds = (GUN_LEN * (1 + 0.18 * d)) / GUN_STEPS;
    for (let i = 0; i < GUN_STEPS; i++) {
      const u = (i + 0.5) / GUN_STEPS, a = -d * 104 * D * sm(0.44, 0.86, u) + d * 5 * D * (1 - sm(0, 0.3, u));
      x += Math.cos(a) * ds; y += Math.sin(a) * ds; t.push([x, y, 0]);
    }
    curveCache.set(key, t);
  }
  return t;
};
export const gunCurve = (droop: number, u: number): V3 => {
  const t = gunTable(droop), f = clamp(u) * GUN_STEPS, i = Math.min(GUN_STEPS - 1, Math.floor(f)), k = f - i;
  return [mix(t[i][0], t[i + 1][0], k), mix(t[i][1], t[i + 1][1], k), 0];
};
export type Pill = { c: V3; a: number; b: number; d: number; n: number; m: number };
const HULL: Pill = { c: [-0.04, 0.77, 0], a: 1.46, b: 0.31, d: 0.95, n: 0.55, m: 0.34 };
const TURRET: Pill = { c: [0.04, 1.3, 0], a: 0.74, b: 0.34, d: 0.66, n: 0.66, m: 0.66 };
const F = (p: Pill, x: number, y: number, z: number) =>
  Math.pow(Math.pow(Math.abs(x / p.a), 2 / p.m) + Math.pow(Math.abs(z / p.d), 2 / p.m), p.m / p.n) + Math.pow(Math.abs(y / p.b), 2 / p.n);
const nose = (x: number, y: number) => (y > 0.66 ? y - Math.max(0, x - 0.7) * 0.34 * sm(0.66, 0.9, y) : y);
const surfZ = (p: Pill, x: number, y: number) => {
  const X = (x - p.c[0]) / p.a, Y = Math.abs((y - p.c[1]) / p.b);
  const K = Math.pow(Math.max(0, 1 - Math.pow(Math.min(1, Y), 2 / p.n)), p.n / 2);
  if (K < 1e-4) return 0;
  return p.d * K * Math.pow(Math.max(0, 1 - Math.pow(Math.min(1, Math.abs(X) / K), 2 / p.m)), p.m / 2);
};
const HULL_SEAMS = [-1.04, 0.5];
const TURRET_SEAMS = [0.04];
const pinch = (x: number, list: number[]) => { let k = 1; for (const s of list) k -= 0.04 * Math.exp(-(((x - s) / 0.055) ** 2)); return k; };
const clean = (g: THREE.BufferGeometry) => { g.deleteAttribute("uv"); g.deleteAttribute("normal"); return g; };
export const pillow = (p: Pill, sx: number, sy: number, sz: number, seams: number[] = [], shape?: (x: number, y: number) => number) => {
  const g = new THREE.BoxGeometry(p.a * 2, p.b * 2, p.d * 2, sx, sy, sz), q = g.attributes.position as THREE.BufferAttribute;
  for (let i = 0; i < q.count; i++) {
    let x = q.getX(i), y = q.getY(i), z = q.getZ(i);
    const t = Math.pow(F(p, x, y, z), -p.n / 2), k = pinch(p.c[0] + x * t, seams);
    x = p.c[0] + x * t; y = p.c[1] + y * t * k; z = p.c[2] + z * t * k;
    q.setXYZ(i, x, shape ? shape(x, y) : y, z);
  }
  return mergeVertices(clean(g), 1e-4);
};
const ringPoint = (p: Pill, x0: number, phi: number, seams: number[], lift: number, shape?: (x: number, y: number) => number): V3 => {
  const cz = Math.cos(phi), sy = Math.sin(phi), X = x0 - p.c[0];
  let lo = 0, hi = 2;
  for (let i = 0; i < 28; i++) { const t = (lo + hi) / 2; if (F(p, X, sy * t, cz * t) > 1) hi = t; else lo = t; }
  const t = lo * pinch(x0, seams), y = p.c[1] + sy * t + sy * lift;
  return [x0, shape ? shape(x0, y) : y, cz * t + cz * lift];
};
const tubeGeo = (pts: V3[], r: number, seg = 5, closed = false) =>
  clean(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts.map((v) => new THREE.Vector3(...v)), closed), pts.length * 2, r, seg, closed));
const tri = (pos: number[]) => { const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3)); return mergeVertices(g, 1e-4); };
const decal = (outline: [number, number][], c: [number, number], z: (x: number, y: number) => number, levels = 3) => {
  const pos: number[] = [];
  const rec = (a: number[], b: number[], d: number[], l: number) => {
    if (!l) { for (const v of [a, b, d]) pos.push(v[0], v[1], z(v[0], v[1])); return; }
    const m = (p: number[], q: number[]) => [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2], ab = m(a, b), bd = m(b, d), da = m(d, a);
    rec(a, ab, da, l - 1); rec(ab, b, bd, l - 1); rec(da, bd, d, l - 1); rec(ab, bd, da, l - 1);
  };
  outline.forEach((a, i) => rec(c, a, outline[(i + 1) % outline.length], levels));
  return tri(pos);
};
const starPts = (cx: number, cy: number, r: number): [number, number][] =>
  Array.from({ length: 10 }, (_, i) => { const a = Math.PI / 2 + (i * Math.PI) / 5, R = i % 2 ? r * 0.45 : r; return [cx + Math.cos(a) * R, cy + Math.sin(a) * R]; });
const blob = (cx: number, cy: number, rx: number, ry: number, seed: number): [number, number][] => {
  const r = rng(seed);
  return Array.from({ length: 18 }, (_, i) => { const a = (i / 18) * Math.PI * 2, k = 0.65 + r() * 0.55; return [cx + Math.cos(a) * rx * k, cy + Math.sin(a) * ry * k]; });
};
const track = (z0: number, seg: number, ring: number) => {
  const L = 1.29, R = 0.2, cy = 0.31, T = 0.11, W = 0.22;
  const len = 4 * L + 2 * Math.PI * R, at = (s: number): [number, number, number, number] => {
    if (s < 2 * L) return [-L + s, cy - R, 0, -1];
    s -= 2 * L; if (s < Math.PI * R) { const a = -Math.PI / 2 + s / R; return [L + Math.cos(a) * R, cy + Math.sin(a) * R, Math.cos(a), Math.sin(a)]; }
    s -= Math.PI * R; if (s < 2 * L) return [L - s, cy + R, 0, 1];
    s -= 2 * L; const a = Math.PI / 2 + s / R; return [-L + Math.cos(a) * R, cy + Math.sin(a) * R, Math.cos(a), Math.sin(a)];
  };
  const pos: number[] = [], idx: number[] = [], pads = Math.round(len / 0.25);
  for (let i = 0; i < seg; i++) {
    const s = (i / seg) * len, [x, y, nx, ny] = at(s), puff = Math.pow(Math.abs(Math.sin((Math.PI * s * pads) / len)), 0.45);
    for (let j = 0; j < ring; j++) {
      const a = (j / ring) * Math.PI * 2, c = Math.cos(a), sn = Math.sin(a);
      const out = Math.sign(c) * Math.pow(Math.abs(c), 0.6) * T * (c > 0 ? 0.78 + 0.3 * puff : 1), side = Math.sign(sn) * Math.pow(Math.abs(sn), 0.6) * W * (0.93 + 0.07 * puff);
      pos.push(x + nx * out, y + ny * out, z0 + side);
    }
  }
  for (let i = 0; i < seg; i++) for (let j = 0; j < ring; j++) {
    const a = i * ring + j, b = ((i + 1) % seg) * ring + j, c = ((i + 1) % seg) * ring + ((j + 1) % ring), d = i * ring + ((j + 1) % ring);
    idx.push(a, b, d, b, c, d);
  }
  const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(idx);
  return g;
};
const disc = (x: number, y: number, z: number, r: number, t: number, seg = 24) => {
  const g = new THREE.SphereGeometry(r, seg, 10);
  const q = g.attributes.position as THREE.BufferAttribute;
  for (let i = 0; i < q.count; i++) { const Z = q.getZ(i) / r; q.setZ(i, Math.sign(Z) * Math.pow(Math.abs(Z), 0.45) * t); }
  g.translate(x, y, z);
  return mergeVertices(clean(g), 1e-4);
};
type Key = "body" | "trim" | "track" | "wheel" | "hub" | "rim" | "star" | "seam" | "gloss" | "lamp" | "rust" | "mud";
const COL: Record<Key, string> = { body: "#88a83c", trim: "#a0be4c", track: "#525f30", wheel: "#679434", hub: "#efe0a2", rim: "#456a22", star: "#fffaec", seam: "#3d611f", gloss: "#e2f89a", lamp: "#fff2b8", rust: "#c4672a", mud: "#8a5c34" };
const FINE: Key[] = ["seam", "gloss"];
const build = (low: boolean) => {
  const P: Partial<Record<Key, THREE.BufferGeometry[]>> = {};
  const add = (k: Key, g: THREE.BufferGeometry) => { (P[k] ??= []).push(g.index ? g : mergeVertices(g, 1e-4)); };
  const s = low ? 0.35 : 1, n = (v: number) => Math.max(2, Math.round(v * s));
  add("body", pillow(HULL, n(60), n(14), n(36), HULL_SEAMS, nose));
  add("track", pillow({ c: [-0.05, 0.37, 0], a: 1.3, b: 0.17, d: 0.6, n: 0.6, m: 0.4 }, n(24), n(6), n(16)));
  add("body", pillow(TURRET, n(36), n(18), n(32), TURRET_SEAMS));
  add("trim", pillow({ c: [0.74, 1.28, 0], a: 0.15, b: 0.2, d: 0.25, n: 0.7, m: 0.7 }, n(10), n(12), n(12)));
  add("trim", pillow({ c: [-0.18, 1.62, 0], a: 0.3, b: 0.09, d: 0.3, n: 0.7, m: 1 }, n(20), n(6), n(20)));
  add("wheel", pillow({ c: [-0.18, 1.71, 0], a: 0.17, b: 0.035, d: 0.17, n: 0.8, m: 1 }, n(12), n(4), n(12)));
  for (const sd of [1, -1]) {
    add("track", track(sd * 0.72, low ? 56 : 180, low ? 8 : 18));
    add("wheel", pillow({ c: [0, 0.31, sd * 0.76], a: 1.38, b: 0.17, d: 0.07, n: 0.6, m: 0.25 }, n(30), n(6), 2));
    for (let i = 0; i < 5; i++) {
      const x = -1.22 + i * 0.61;
      add("trim", disc(x, 0.31, sd * 0.86, 0.19, 0.055, low ? 10 : 28));
      add("rim", disc(x, 0.31, sd * 0.9, 0.115, 0.03, low ? 9 : 24));
      if (!low) add("hub", disc(x, 0.31, sd * 0.93, 0.065, 0.025, 16));
    }
    add("lamp", disc(0, 0, 0, 0.085, 0.07, low ? 8 : 20).rotateY(Math.PI / 2).translate(1.37, 0.77, sd * 0.55));
  }
  for (const sd of [1, -1]) for (const [p, cx, cy, r] of [[TURRET, -0.04, 1.31, 0.25], [HULL, -0.6, 0.775, 0.215]] as const) {
    const z = (lift: number) => (x: number, y: number) => sd * (surfZ(p, x, y) + lift);
    add("rim", decal(starPts(cx, cy, r * 1.24), [cx, cy], z(0.012), low ? 2 : 3));
    add("star", decal(starPts(cx, cy, r), [cx, cy], z(0.024), low ? 2 : 3));
  }
  if (!low) {
    const ring = (p: Pill, x0: number, seams: number[], a0: number, a1: number, shape?: (x: number, y: number) => number) => {
      const pts: V3[] = [];
      for (let i = 0; i <= 56; i++) pts.push(ringPoint(p, x0, mix(a0, a1, i / 56), seams, 0.004, shape));
      add("seam", tubeGeo(pts, 0.011));
      for (let i = 2; i < 55; i += 3) {
        const phi = mix(a0, a1, i / 56), at = (dx: number) => ringPoint(p, x0 + dx, phi, seams, 0.012, shape);
        add("seam", tubeGeo([at(-0.045), at(0), at(0.045)], 0.007, 4));
      }
    };
    for (const x of HULL_SEAMS) ring(HULL, x, HULL_SEAMS, -0.55, Math.PI + 0.55, nose);
    ring(TURRET, 0.34, TURRET_SEAMS, -0.6, Math.PI + 0.6);
    const ribbon = (p: Pill, x0: number, x1: number, y: (x: number) => number, w: number, sd: number) => {
      const pos: number[] = [], N = 48;
      const v = (i: number, k: number): V3 => { const x = mix(x0, x1, i / N), h = (w / 2) * Math.pow(Math.sin(Math.PI * clamp(i / N, 0.03, 0.97)), 0.5), Y = y(x) + k * h; return [x, Y, sd * (surfZ(p, x, Y) * pinch(x, p === HULL ? HULL_SEAMS : TURRET_SEAMS) + 0.014)]; };
      for (let i = 0; i < N; i++) pos.push(...v(i, -1), ...v(i + 1, -1), ...v(i + 1, 1), ...v(i, -1), ...v(i + 1, 1), ...v(i, 1));
      add("gloss", tri(pos));
    };
    for (const sd of [1, -1]) {
      ribbon(HULL, -1.3, -0.95, () => 0.965, 0.05, sd); ribbon(HULL, -0.28, 0.82, () => 0.95, 0.055, sd);
      ribbon(TURRET, -0.5, -0.02, (x) => 1.53 - (x + 0.25) ** 2 * 0.25, 0.06, sd); ribbon(TURRET, 0.08, 0.2, () => 1.53, 0.045, sd);
    }
    const onZ = (p: Pill, lift: number) => (x: number, y: number) => surfZ(p, x, y) + lift;
    for (const [p, cx, cy, rx, ry, seed] of [[HULL, 1.0, 0.76, 0.22, 0.13, 3], [HULL, -0.12, 0.66, 0.2, 0.08, 7], [HULL, -1.1, 0.86, 0.16, 0.1, 9], [TURRET, 0.4, 1.18, 0.17, 0.12, 5], [TURRET, -0.42, 1.45, 0.11, 0.08, 13]] as const) {
      const g = decal(blob(cx, cy, rx, ry, seed), [cx, cy], onZ(p, 0.032), 3); g.userData.c = [cx, cy]; add("rust", g);
    }
    for (const [cx, cy, rx, ry, seed] of [[0.55, 0.62, 0.3, 0.11, 21], [-0.7, 0.6, 0.26, 0.09, 23], [1.15, 0.64, 0.14, 0.1, 27], [-0.28, 0.82, 0.07, 0.06, 29]] as const) {
      const g = decal(blob(cx, cy, rx, ry, seed), [cx, cy], onZ(HULL, 0.036), 3); g.userData.c = [cx, cy]; add("mud", g);
    }
  }
  const out = {} as Record<Key, { geo: THREE.BufferGeometry; rest: Float32Array; grow?: Float32Array }>;
  for (const k of Object.keys(P) as Key[]) {
    const list = P[k]!, grow: number[] = [];
    if (k === "rust" || k === "mud") for (const g of list) { const [cx, cy] = g.userData.c; for (let i = 0; i < g.attributes.position.count; i++) grow.push(cx, cy); }
    const geo = mergeGeometries(list, false)!;
    geo.computeVertexNormals();
    out[k] = { geo, rest: new Float32Array(geo.attributes.position.array), grow: grow.length ? new Float32Array(grow) : undefined };
  }
  return out;
};
type Def = { air: number; poke: number; wob: number; T: number };
const height = (air: number) => (air >= 0.5 ? mix(0.8, 1, sm(0.5, 1, air)) : mix(0.055, 0.8, sm(0, 0.5, air)));
const warp = (d: Def) => {
  const s = 1 - d.air, k = height(d.air), sag = Math.sin(Math.PI * clamp(s)), out: V3 = [0, 0, 0];
  return (x: number, y: number, z: number): V3 => {
    if (d.poke > 0 && z > 0.45 && y > 0.45) {
      const dx = x - POKE[0], dy = y - POKE[1], r = Math.hypot(dx, dy * 1.25), w = Math.exp(-((r / 0.32) ** 2)) * sm(0.45, 0.62, y);
      z -= d.poke * 0.52 * w * sm(0.45, 0.8, z);
      z += d.poke * 0.05 * Math.sin(Math.atan2(dy, dx) * 9) * Math.exp(-(((r - 0.36) / 0.11) ** 2));
    }
    if (s > 0.001) {
      const up = sm(0.95, 1.25, y);
      const a = sag * 0.3 * up, ry = y - 0.98, c = Math.cos(a), sn = Math.sin(a);
      if (up > 0) { const ny = 0.98 + ry * c - z * sn, nz = ry * sn + z * c; y = ny + sag * 0.09 * up; z = nz; }
      const yk = Math.max(0, Math.min(y, 1.1));
      y -= sag * (0.2 * Math.exp(-((x + 0.45) ** 2) / 0.5) * sm(0.55, 1.05, y) + 0.2 * clamp(-x / 1.5) * yk);
      z += sag * 0.055 * Math.sin(y * 8.5 + x * 5) * yk;
      x += sag * 0.04 * Math.sin(y * 7 + z * 3) * yk;
      y = y * k + sag * 0.04 * Math.sin(x * 9 + z * 4) * yk;
      x *= 1 + 0.06 * s; z *= 1 + 0.13 * s;
      y = Math.max(y * mix(0.04, 1, sm(0.04, 0.3, d.air)), 0.002);
    }
    if (d.wob > 0) {
      const h = Math.max(0, y / 1.7), w = d.wob, t = d.T * Math.PI * 2;
      x += w * 0.075 * h * h * Math.sin(t * 4.3) + w * 0.012 * Math.sin(t * 6.1 + y * 6) * h;
      z += w * 0.045 * h * Math.sin(t * 3.7 + 1.1 + x);
      y *= 1 + w * 0.038 * Math.sin(t * 5.1 + x * 1.7);
    }
    out[0] = x; out[1] = y; out[2] = z;
    return out;
  };
};
const valvePose = (d: Def) => {
  const flatK = 1 - sm(0.02, 0.45, d.air), a = warp(d)(-1.36, 0.77, surfZ(HULL, -1.36, 0.77) - 0.02);
  const pos: V3 = [mix(a[0], -1.25, flatK), mix(a[1], 0.12, flatK), mix(a[2], 0.72, flatK)];
  const dir = new THREE.Vector3(-0.42, 0.1, 1).normalize().lerp(new THREE.Vector3(-0.1, 1, 0.45).normalize(), flatK).normalize();
  return { pos, dir };
};
const GN = 56, GM = 24;
const gunMesh = (low: boolean) => {
  const rows = low ? 20 : GN, seg = low ? 10 : GM;
  const make = (nr: number) => {
    const g = new THREE.BufferGeometry(), idx: number[] = [];
    g.setAttribute("position", new THREE.BufferAttribute(new Float32Array(nr * seg * 3), 3));
    for (let i = 0; i < nr - 1; i++) for (let j = 0; j < seg; j++) {
      const a = i * seg + j, b = (i + 1) * seg + j, c = (i + 1) * seg + ((j + 1) % seg), d = i * seg + ((j + 1) % seg);
      idx.push(a, d, b, b, d, c);
    }
    g.setIndex(idx); return g;
  };
  const MUZZLE: [number, number][] = [[-0.19, 0.09], [-0.17, 0.15], [-0.13, 0.185], [-0.06, 0.195], [0.0, 0.185], [0.04, 0.155], [0.05, 0.12], [0.04, 0.095], [-0.03, 0.08]];
  return { rows, seg, body: make(rows), muzzle: make(MUZZLE.length), bore: make(2), MUZZLE, seam: make(rows), ring: make(5) };
};
export const makeTank = (root: THREE.Object3D, o: { night: boolean; low?: boolean }) => {
  const low = !!o.low, g = new THREE.Group(); g.rotation.order = "YZX"; root.add(g);
  const mat = (k: Key) => (k === "gloss" ? flat(o.night ? "#a9d86e" : COL.gloss, null, { side: THREE.DoubleSide, fog: true })
    : k === "seam" ? flat(o.night ? "#2b4a1c" : COL.seam, null, { fog: true })
    : toon(COL[k], null, { side: THREE.DoubleSide, ...(k === "star" ? { emissive: new THREE.Color("#3a3830") } : k === "lamp" ? { emissive: new THREE.Color(o.night ? "#8a7a40" : "#4a4020") } : { emissive: new THREE.Color(COL[k]).multiplyScalar(o.night ? 0.06 : 0.02) }) }));
  const parts = build(low), meshes = {} as Record<Key, THREE.Mesh>;
  const put = (geo: THREE.BufferGeometry, m: THREE.Material, cast = true, ink = true) => {
    const x = new THREE.Mesh(geo, m); x.castShadow = cast; x.receiveShadow = !low; x.frustumCulled = false; if (!ink) x.layers.set(NOINK); g.add(x); return x;
  };
  for (const k of Object.keys(parts) as Key[]) {
    const thin = k === "seam" || k === "gloss" || k === "star" || k === "rim" || k === "rust" || k === "mud";
    meshes[k] = put(parts[k].geo, mat(k), !thin, !(k === "seam" || k === "gloss" || k === "rust" || k === "mud"));
    if (thin) meshes[k].receiveShadow = k === "star" || k === "rim";
  }
  const G = gunMesh(low), bm = mat("body"), tm = mat("trim");
  const gun = put(G.body, bm), muz = put(G.muzzle, tm), bore = put(G.bore, flat("#1f2c14", null, { side: THREE.DoubleSide, fog: true }), false, false);
  const gseam = low ? null : put(G.seam, mat("seam"), false, false), gring = low ? null : put(G.ring, mat("seam"), false, false);
  const valve = new THREE.Group(); g.add(valve);
  const red = toon("#ee2f22", null, { emissive: new THREE.Color("#3a0804") });
  const vm = (geo: THREE.BufferGeometry, y: number, m: THREE.Material = red) => { const x = new THREE.Mesh(geo, m); x.position.y = y; x.castShadow = true; valve.add(x); return x; };
  vm(new THREE.CylinderGeometry(0.14, 0.16, 0.04, 24), 0.0, mat("rim")); vm(new THREE.CylinderGeometry(0.065, 0.075, 0.13, 20), 0.07);
  vm(new THREE.CylinderGeometry(0.125, 0.125, 0.07, 10), 0.165); vm(new THREE.TorusGeometry(0.12, 0.028, 10, 30).rotateX(Math.PI / 2), 0.165);
  vm(new THREE.SphereGeometry(0.05, 16, 10), 0.2, toon("#ffd8c8"));
  const pud = new THREE.Group(); g.add(pud);
  {
    const NR = 16, NA = 96, pos: number[] = [], idx: number[] = [];
    const h = (x: number, z: number, r: number) => 0.006 + 0.085 * (1 - Math.pow(r, 6)) + (1 - r * r) * 0.028 * (Math.sin(x * 6.3 + z * 2.1) * Math.sin(z * 7.7 - x * 1.7)) + (r < 0.97 ? 0.012 * Math.abs(Math.sin(x * 3.1 + z * 5.3)) : 0);
    const edge = (a: number) => { const c = Math.cos(a), s = Math.sin(a), k = 1 + 0.07 * Math.sin(a * 5 + 1) + 0.05 * Math.sin(a * 9); return [Math.sign(c) * Math.pow(Math.abs(c), 0.6) * 1.82 * k, Math.sign(s) * Math.pow(Math.abs(s), 0.6) * 1.22 * k]; };
    for (let i = 0; i <= NR; i++) for (let j = 0; j < NA; j++) { const r = i / NR, [ex, ez] = edge((j / NA) * Math.PI * 2), x = ex * r, z = ez * r; pos.push(x, h(x, z, r), z); }
    for (let i = 0; i < NR; i++) for (let j = 0; j < NA; j++) { const a = i * NA + j, b = (i + 1) * NA + j, c = (i + 1) * NA + ((j + 1) % NA), d = i * NA + ((j + 1) % NA); idx.push(a, d, b, b, d, c); }
    const geo = new THREE.BufferGeometry(); geo.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3)); geo.setIndex(idx);
    const wm = mergeVertices(geo, 1e-4); wm.computeVertexNormals();
    const sheet = new THREE.Mesh(wm, toon("#5f912a", null, { side: THREE.DoubleSide, emissive: new THREE.Color(o.night ? "#0a1204" : "#050a02") })); sheet.castShadow = true; sheet.receiveShadow = !low; pud.add(sheet);
    const top = (x: number, z: number) => h(x, z, Math.min(1, Math.hypot(x / 1.82, z / 1.22)));
    const line = (a: [number, number], b: [number, number]) => {
      const pts: V3[] = Array.from({ length: 30 }, (_, i) => { const x = mix(a[0], b[0], i / 29), z = mix(a[1], b[1], i / 29) + Math.sin(i / 3) * 0.04; return [x, top(x, z) + 0.008, z]; });
      const m = new THREE.Mesh(tubeGeo(pts, 0.012), mat("seam")); m.layers.set(NOINK); pud.add(m);
    };
    line([-1.15, -1.0], [-1.0, 1.02]); line([0.85, -1.05], [0.95, 0.98]);
    for (const [a, b] of [[[0.35, 0.75], [1.45, 0.45]], [[-0.85, 0.55], [-0.45, 0.95]], [[0.3, -0.75], [1.35, -0.55]], [[-1.6, 0.15], [-1.15, 0.35]]] as [[number, number], [number, number]][]) line(a, b);
    const hem: V3[] = Array.from({ length: 96 }, (_, j) => { const [ex, ez] = edge((j / 96) * Math.PI * 2); return [ex * 0.985, 0.022, ez * 0.985]; });
    const rim = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(hem.map((v) => new THREE.Vector3(...v)), true), 192, 0.035, 8, true), mat("trim")); rim.castShadow = true; pud.add(rim);
    for (const [x0, x1, z] of [[-0.95, -0.55, -0.55], [0.35, 1.15, 0.2], [1.3, 1.5, 0.22]]) {
      const pts: V3[] = Array.from({ length: 12 }, (_, i) => { const x = mix(x0, x1, i / 11), zz = z + 0.07 * Math.sin(i / 3.5); return [x, top(x, zz) + 0.01, zz]; });
      const m = new THREE.Mesh(tubeGeo(pts, 0.022), mat("gloss")); m.layers.set(NOINK); pud.add(m);
    }
    for (const [r, m, lift] of [[0.52, mat("rim"), 0.016], [0.42, mat("star"), 0.026]] as const) {
      const d = decal(starPts(0, 0, r), [0, 0], () => 0, 3), q = d.attributes.position as THREE.BufferAttribute;
      for (let i = 0; i < q.count; i++) { const x = q.getX(i) - 0.15, z = -q.getY(i) * 1.15 + 0.1; q.setXYZ(i, x, top(x, z) + lift, z); }
      d.computeVertexNormals();
      const x = new THREE.Mesh(d, m); x.layers.set(NOINK); x.receiveShadow = true; pud.add(x);
    }
  }
  const frameAt = (p: V3[], i: number) => {
    const a = p[Math.max(0, i - 1)], b = p[Math.min(p.length - 1, i + 1)];
    const t = new THREE.Vector3(b[0] - a[0], b[1] - a[1], b[2] - a[2]).normalize();
    const s = new THREE.Vector3(0, 0, 1).addScaledVector(t, -t.z).normalize(), u = new THREE.Vector3().crossVectors(s, t);
    return { t, s, u };
  };
  const doGun = (d: Def, droop: number) => {
    const s = 1 - d.air, limp = 1 - (1 - droop) * (1 - sm(0.06, 0.62, s)), flatK = 1 - sm(0.02, 0.42, d.air);
    const w = warp(d), rows = G.rows, seg = G.seg;
    const line: V3[] = [];
    for (let i = 0; i < rows; i++) {
      const u = i / (rows - 1), c = gunCurve(limp, u), q = w(c[0], c[1], c[2]);
      const fx = 0.7 + u * 1.75, fy = 0.14 - 0.06 * u, fz = 0.22 * Math.sin(u * 4.2);
      line.push([mix(q[0], fx, flatK), mix(q[1], fy, flatK), mix(q[2], fz, flatK)]);
    }
    const radius = (u: number) => {
      let r = GUN_R * (1 - 0.1 * limp * sm(0.45, 1, u));
      r *= 1 + limp * 0.17 * Math.sin((u - 0.05) * Math.PI * 17) * Math.exp(-(((u - 0.2) / 0.13) ** 2));
      r *= 1 - 0.07 * Math.exp(-(((u - 0.34) / 0.02) ** 2)) - 0.07 * Math.exp(-(((u - 0.68) / 0.02) ** 2));
      return r * (1 - 0.25 * s * (1 - flatK));
    };
    const ring = (geo: THREE.BufferGeometry, row: number, p: V3, f: { s: THREE.Vector3; u: THREE.Vector3 }, r: number, n = seg) => {
      const q = geo.attributes.position as THREE.BufferAttribute;
      const squash = mix(1, 0.34, flatK), wide = mix(1, 1.35, flatK);
      for (let j = 0; j < n; j++) {
        const a = (j / n) * Math.PI * 2, cu = Math.cos(a) * r, cs = Math.sin(a) * r * wide;
        q.setXYZ(row * seg + j, p[0] + f.u.x * cu * squash + f.s.x * cs, p[1] + f.u.y * cu * squash + f.s.y * cs, p[2] + f.u.z * cu * squash + f.s.z * cs);
      }
    };
    for (let i = 0; i < rows; i++) ring(G.body, i, line[i], frameAt(line, i), radius(i / (rows - 1)));
    const end = line[rows - 1], f = frameAt(line, rows - 1), shrink = (1 - 0.1 * limp) * (1 - 0.2 * s * (1 - flatK));
    const off = (k: number): V3 => [end[0] + f.t.x * k, end[1] + f.t.y * k, end[2] + f.t.z * k];
    G.MUZZLE.forEach(([k, r], i) => ring(G.muzzle, i, off(k), f, r * shrink));
    ring(G.bore, 0, off(0.0), f, 0.102 * shrink); ring(G.bore, 1, off(0.002), f, 0.001);
    if (gseam && gring) {
      const q = G.seam.attributes.position as THREE.BufferAttribute;
      for (let i = 0; i < rows; i++) {
        const u = i / (rows - 1), fr = frameAt(line, i), r = radius(u) + 0.006;
        for (let j = 0; j < seg; j++) {
          const a = mix(1.02, 1.17, j / (seg - 1)), cu = Math.cos(a) * r * mix(1, 0.34, flatK), cs = Math.sin(a) * r * mix(1, 1.35, flatK), p = line[i];
          q.setXYZ(i * seg + j, p[0] + fr.u.x * cu + fr.s.x * cs, p[1] + fr.u.y * cu + fr.s.y * cs, p[2] + fr.u.z * cu + fr.s.z * cs);
        }
      }
      for (let i = 0; i < 5; i++) { const at = rows - 13 + Math.round(i * 0.5), u = at / (rows - 1); ring(G.ring, i, line[at], frameAt(line, at), radius(u) + (i === 0 || i === 4 ? 0.001 : 0.009)); }
    }
    for (const x of [G.body, G.muzzle, G.bore, G.seam, G.ring]) { x.attributes.position.needsUpdate = true; x.computeVertexNormals(); }
  };
  let last = "";
  const apply = (s: CornerCafeTankState | null, T: number) => {
    g.visible = !!s;
    if (!s) return;
    g.position.set(s.x, s.y ?? 0, s.z);
    g.rotation.set((s.roll ?? 0) * D, (s.yaw ?? 0) * D, (s.pitch ?? 0) * D, "YZX");
    const air = clamp(s.air ?? 1), droop = clamp(s.droop ?? 0), wob = clamp(s.wob ?? 0), rubber = clamp(s.rubber ?? 1), poke = clamp(s.poke ?? 0), rust = clamp(s.rust ?? 0);
    const key = [air, droop, wob, rubber, poke, rust, wob > 0 ? T : 0].join(",");
    if (key === last) return; last = key;
    const d: Def = { air, poke, wob, T }, w = warp(d), flatNow = air < 0.035;
    for (const k of Object.keys(parts) as Key[]) {
      const p = parts[k], m = meshes[k], grow = k === "rust" || k === "mud";
      m.visible = !flatNow && !(FINE.includes(k) && rubber < 0.05) && !(grow && rust < 0.01);
      if (!m.visible) continue;
      const q = p.geo.attributes.position as THREE.BufferAttribute, a = q.array as Float32Array, r = p.rest;
      const gk = grow ? Math.pow(rust, 0.7) : 1;
      for (let i = 0, v = 0; i < r.length; i += 3, v += 2) {
        let x = r[i], y = r[i + 1], z = r[i + 2];
        if (p.grow) { x = mix(p.grow[v], x, gk); y = mix(p.grow[v + 1], y, gk); z += (gk - 1) * 0.0005; }
        const o3 = w(x, y, z); a[i] = o3[0]; a[i + 1] = o3[1]; a[i + 2] = o3[2];
      }
      q.needsUpdate = true; p.geo.computeVertexNormals();
    }
    doGun(d, droop);
    gun.visible = muz.visible = true; bore.visible = air > 0.2;
    if (gseam && gring) gseam.visible = gring.visible = rubber >= 0.05 && !flatNow;
    const { pos, dir } = valvePose(d);
    valve.position.set(...pos);
    valve.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir);
    valve.visible = rubber >= 0.05; valve.scale.setScalar(Math.min(1, rubber * 1.3));
    const pk = 1 - sm(0.02, 0.34, air);
    pud.visible = pk > 0.001; pud.scale.set(0.55 + 0.45 * pk, pk, 0.55 + 0.45 * pk);
  };
  apply({ x: 0, z: 0 }, 0);
  return { g, apply };
};
