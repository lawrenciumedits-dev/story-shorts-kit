// Realistic surfaces, all drawn in code: brick, stone, wood, plaster, asphalt, grass, leaves. Each one is a colour picture plus a matching bump picture.
import * as THREE from "three";
export const rng = (seed: number) => () => { seed = (seed + 0x6d2b79f5) | 0; let t = Math.imul(seed ^ (seed >>> 15), 1 | seed); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
const smooth = (a: number, b: number, x: number) => { const k = Math.min(1, Math.max(0, (x - a) / (b - a))); return k * k * (3 - 2 * k); };
const mod = (a: number, n: number) => ((a % n) + n) % n;
type RGB = [number, number, number];
const rgb = (c: string): RGB => { const v = parseInt(c.slice(1), 16); return [v >> 16, (v >> 8) & 255, v & 255]; };
/** soft noise that repeats without a seam; px, py = how many bumps fit in one tile */
export const noise = (seed: number, px: number, py = px, oct = 4) => {
  const L = Array.from({ length: oct }, (_, o) => { const w = px << o, h = py << o, r = rng(seed + o * 101), d = new Float32Array(w * h); for (let i = 0; i < d.length; i++) d[i] = r(); return { w, h, d }; });
  return (u: number, v: number) => { let s = 0, a = 0.5, n = 0; for (const { w, h, d } of L) { const x = mod(u, 1) * w, y = mod(v, 1) * h, i = Math.floor(x), j = Math.floor(y), fx = x - i, fy = y - j, sx = fx * fx * (3 - 2 * fx), sy = fy * fy * (3 - 2 * fy), i1 = (i + 1) % w, j1 = (j + 1) % h, p = d[j * w + i], q = d[j * w + i1], r = d[j1 * w + i], t = d[j1 * w + i1]; s += a * (p + (q - p) * sx + (r - p) * sy + (p - q - r + t) * sx * sy); n += a; a *= 0.5; } return s / n; };
};
type Px = (u: number, v: number) => [number, number, number, number]; // r g b height(0..1)
const bake = (n: number, f: Px, bump: number, rough: number, extra: THREE.MeshStandardMaterialParameters = {}) => {
  const a = document.createElement("canvas"), b = document.createElement("canvas"); a.width = a.height = b.width = b.height = n; const ca = a.getContext("2d")!, cb = b.getContext("2d")!, ia = ca.createImageData(n, n), ib = cb.createImageData(n, n), H = new Float32Array(n * n);
  for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) { const k = y * n + x, p = f(x / n, y / n); ia.data.set([p[0], p[1], p[2], 255], k * 4); H[k] = p[3]; }
  for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) { const k = y * n + x, dx = (H[y * n + ((x + 1) % n)] - H[y * n + ((x + n - 1) % n)]) * bump, dy = (H[((y + 1) % n) * n + x] - H[((y + n - 1) % n) * n + x]) * bump, l = 1 / Math.hypot(dx, dy, 1); ib.data.set([(-dx * l * 0.5 + 0.5) * 255, (dy * l * 0.5 + 0.5) * 255, (l * 0.5 + 0.5) * 255, 255], k * 4); }
  ca.putImageData(ia, 0, 0); cb.putImageData(ib, 0, 0);
  const t = (e: HTMLCanvasElement, srgb: boolean) => { const q = new THREE.CanvasTexture(e); q.wrapS = q.wrapT = THREE.RepeatWrapping; q.anisotropy = 16; if (srgb) q.colorSpace = THREE.SRGBColorSpace; return q; };
  return new THREE.MeshStandardMaterial({ map: t(a, true), normalMap: t(b, false), roughness: rough, ...extra });
};
type Wall = { cols: number; rows: number; w: number; h: number; gap: number; round: number; tones: string[]; joint: string; jit?: number; shade?: number; seed?: number; bump?: number; rough?: number; half?: number; slope?: number };
/** laid stones: bricks, paving, roof slates. w and h = size of the whole tile in metres */
const laid = (o: Wall) => {
  const s = o.seed ?? 1, r = rng(s), cell = Array.from({ length: o.rows * (o.cols + 1) }, () => [r(), r(), r()]), T = o.tones.map(rgb), J = rgb(o.joint), big = noise(s + 1, 5, 5, 4), fine = noise(s + 2, 64, 64, 3), edge = noise(s + 3, 28, 28, 3), cw = o.w / o.cols, ch = o.h / o.rows, jit = o.jit ?? 0;
  return bake(1024, (u, v) => {
    const row = Math.floor(v * o.rows), fy = v * o.rows - row, x = mod(u * o.cols + (row % 2) * (o.half ?? 0.5), o.cols), E = (i: number) => i + (cell[row * (o.cols + 1) + mod(i, o.cols)][0] - 0.5) * jit; let i = Math.floor(x); if (x < E(i)) i--; else if (x >= E(i + 1)) i++;
    const c = cell[row * (o.cols + 1) + mod(i, o.cols)], e = (edge(u, v) - 0.5) * o.round * 1.5, d = Math.min((x - E(i)) * cw, (E(i + 1) - x) * cw, fy * ch, (1 - fy) * ch) + e, k = smooth(o.gap / 2, o.gap / 2 + o.round, d), f = fine(u, v), b = big(u + c[1], v + c[2]), tone = T[Math.floor(c[1] * T.length) % T.length], m = 0.72 + c[2] * 0.2 + (b - 0.5) * (o.shade ?? 0.5) + (f - 0.5) * 0.36, jm = 0.75 + f * 0.4 - (1 - smooth(0, o.gap / 2, d + 0.004)) * 0.12, ao = 0.72 + 0.28 * smooth(0, o.round * 3, d);
    return [0, 1, 2].map((q) => Math.min(255, J[q] * jm * (1 - k) + tone[q] * m * ao * k)).concat(k * 0.75 + f * 0.17 * k + b * 0.12 + (o.slope ?? 0) * fy) as [number, number, number, number];
  }, o.bump ?? 5, o.rough ?? 0.9);
};
const flat = (tones: [string, string], px: number, bump: number, rough: number, seed: number, grain = 0.25, py = px) => { const A = rgb(tones[0]), B = rgb(tones[1]), n = noise(seed, px, py, 6), f = noise(seed + 9, 128, 128, 2); return bake(1024, (u, v) => { const k = smooth(0.25, 0.75, n(u, v)), g = 1 + (f(u, v) - 0.5) * grain * 2; return [0, 1, 2].map((q) => Math.min(255, (A[q] + (B[q] - A[q]) * k) * g)).concat(n(u, v) * 0.6 + f(u, v) * 0.4) as [number, number, number, number]; }, bump, rough); };
const planks = (tones: [string, string], n: number, seed: number) => {
  const A = rgb(tones[0]), B = rgb(tones[1]), r = rng(seed), P = Array.from({ length: n }, () => [r(), r()]), g = noise(seed + 1, 3, 48, 4), wob = noise(seed + 2, 4, 6, 3), f = noise(seed + 3, 10, 200, 2);
  return bake(1024, (u, v) => { const i = Math.floor(v * n), fy = v * n - i, q = P[i], w = wob(u + q[0], v), ring = 0.5 + 0.5 * Math.sin((g(u + q[0], v + q[1]) * 2.2 + w * 3 + fy * 1.4) * 21), k = ring * 0.55 + f(u + q[1], v) * 0.45, gap = smooth(0, 0.035, Math.min(fy, 1 - fy)), m = (0.8 + q[1] * 0.3) * (0.4 + 0.6 * gap); return [0, 1, 2].map((z) => Math.min(255, (A[z] + (B[z] - A[z]) * k) * m)).concat(gap * 0.8 + k * 0.2) as [number, number, number, number]; }, 4, 0.7);
};
const woven = () => { const f = noise(151, 96, 96, 2), b = noise(152, 5, 5, 3); return bake(512, (u, v) => { const x = Math.sin(u * Math.PI * 2 * 64), y = Math.sin(v * Math.PI * 2 * 64), k = 0.5 + 0.25 * x * y + (f(u, v) - 0.5) * 0.5, m = 205 + k * 40 + (b(u, v) - 0.5) * 30; return [m, m, m, k]; }, 2.5, 1); };
const made = new Map<string, THREE.MeshStandardMaterial>();
const MAKE: Record<string, () => THREE.MeshStandardMaterial> = {
  brick: () => laid({ cols: 6, rows: 16, w: 1.68, h: 1.6, gap: 0.012, round: 0.012, tones: ["#a94a35", "#b85a40", "#933c2c", "#a8513c", "#bf6a4c", "#82382c"], joint: "#c9bba6", seed: 3, bump: 7 }),
  tan: () => laid({ cols: 6, rows: 16, w: 1.68, h: 1.6, gap: 0.012, round: 0.012, tones: ["#d3b083", "#c79f70", "#dcbd92", "#bd9566"], joint: "#e4d8c2", seed: 13, bump: 7 }),
  paving: () => laid({ cols: 5, rows: 7, w: 2.6, h: 2.6, gap: 0.022, round: 0.03, tones: ["#a39f98", "#8f8c88", "#b4aea3", "#989088", "#aaa7a4", "#83817f"], joint: "#5f5a52", jit: 0.55, seed: 21, bump: 9, shade: 0.7 }),
  herring: () => laid({ cols: 7, rows: 14, w: 2, h: 2, gap: 0.01, round: 0.014, tones: ["#b0614a", "#a35540", "#bf755a", "#97503f"], joint: "#86705d", seed: 27, bump: 6 }),
  slate: () => laid({ cols: 8, rows: 10, w: 2.4, h: 2.4, gap: 0.012, round: 0.01, tones: ["#4a5468", "#3f485b", "#566076", "#454e60"], joint: "#20242e", seed: 31, bump: 7, slope: 0.5 }),
  asphalt: () => flat(["#4d4f55", "#5f6167"], 6, 2.5, 0.95, 41, 0.22),
  plaster: () => flat(["#e2cfa6", "#d2bb8c"], 5, 2.2, 0.92, 51, 0.1),
  stone: () => flat(["#ddd5c6", "#c4baa8"], 7, 3, 0.85, 61, 0.16),
  grass: () => flat(["#4f8f35", "#75b548"], 18, 6, 1, 71, 0.6),
  leaf: () => flat(["#2a5c28", "#5b9440"], 22, 14, 0.95, 81, 0.45),
  bark: () => flat(["#5b3d28", "#8a6243"], 14, 9, 0.95, 91, 0.3, 3),
  wood: () => planks(["#8a5a30", "#c4915a"], 5, 101),
  darkwood: () => planks(["#3a2114", "#6b4026"], 5, 111),
  paint: () => flat(["#f4f1ea", "#e6e1d6"], 5, 1.6, 0.9, 131, 0.07),   // near white: made to be tinted
  fabric: () => woven(),
  fur: () => flat(["#ffffff", "#c9c2b8"], 26, 7, 1, 141, 0.3, 8),
  pale: () => planks(["#cdb58c", "#e9d8b4"], 5, 121),
};
const METRES: Record<string, [number, number]> = { brick: [1.68, 1.6], tan: [1.68, 1.6], paving: [2.6, 2.6], herring: [2, 2], slate: [2.4, 2.4], asphalt: [3, 3], plaster: [4, 4], stone: [2, 2], grass: [3, 3], leaf: [1.6, 1.6], bark: [1, 1], wood: [1.5, 1], darkwood: [1.5, 1], pale: [1.5, 1], paint: [4, 4], fabric: [0.8, 0.8], fur: [0.7, 0.7] };
export const surface = (k: string) => { let m = made.get(k); if (!m) { if (!MAKE[k]) throw new Error(`no surface called "${k}"`); made.set(k, (m = MAKE[k]())); } return m; };
/** the same surface in another colour, best on paint, fabric, fur and pale */
export const tint = (k: string, color: string) => { const id = k + color; let m = made.get(id); if (!m) { m = surface(k).clone(); m.color = new THREE.Color(color); made.set(id, m); } return m; };
/** a solid block covered in a surface, laid at its true size in metres. turn = run the pattern upright */
export const solid = (k: string, w: number, h: number, d: number, x = 0, y = 0, z = 0, turn = false) => {
  const g = new THREE.BoxGeometry(w, h, d), uv = g.attributes.uv, [mw, mh] = METRES[k], S: [number, number][] = [[d, h], [d, h], [w, d], [w, d], [w, h], [w, h]], ox = Math.abs(x * 0.37 + z * 0.61) % 1, oy = 0;
  for (let i = 0; i < 24; i++) { const [a, b] = S[Math.floor(i / 4)], p = uv.getX(i) * a, q = uv.getY(i) * b; uv.setXY(i, (turn ? q : p) / mw + ox, (turn ? p : q) / mh + oy); }
  const m = new THREE.Mesh(g, surface(k)); m.position.set(x, y, z); m.castShadow = m.receiveShadow = true; return m;
};
