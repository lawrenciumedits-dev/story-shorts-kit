// Sculpted hair: many curved, tapered locks laid over the head, joined into one shape. Our own styles.
import * as THREE from "three";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import { rng } from "./tex";
type P3 = [number, number, number];
const lock = (pts: P3[], w: number, th: number, tone: number, c0: THREE.Color, mid: THREE.Vector3) => {
  const curve = new THREE.CatmullRomCurve3(pts.map((p) => new THREE.Vector3(...p)), false, "centripetal"), N = 12, R = 8, pos: number[] = [], col: number[] = [], uv: number[] = [], idx: number[] = [];
  for (let i = 0; i <= N; i++) {
    const s = i / N, c = curve.getPoint(s), t = curve.getTangent(s), out = c.clone().sub(mid); out.addScaledVector(t, -out.dot(t)).normalize(); const side = new THREE.Vector3().crossVectors(t, out).normalize(), k = Math.min(1, 0.55 + s * 2) * Math.pow(Math.max(0, 1 - Math.pow(s, 2.4)), 0.75) + 0.01;
    for (let j = 0; j <= R; j++) { const a = (j / R) * Math.PI * 2, x = Math.cos(a), y = Math.sin(a), v = c.clone().addScaledVector(side, (x * w * k) / 2).addScaledVector(out, ((y * (1 - Math.abs(x) * 0.35) * th) / 2) * (0.4 + 0.6 * k)); pos.push(v.x, v.y, v.z); const b = tone * (0.62 + 0.5 * s) * (0.82 + 0.18 * y); col.push(c0.r * b, c0.g * b, c0.b * b); uv.push(j / R, s); }
  }
  for (let i = 0; i < N; i++) for (let j = 0; j < R; j++) { const a = i * (R + 1) + j, b = a + R + 1; idx.push(a, a + 1, b, b, a + 1, b + 1); }
  const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute("color", new THREE.Float32BufferAttribute(col, 3)); g.setAttribute("uv", new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(idx); g.computeVertexNormals(); return g;
};
let streak: THREE.CanvasTexture | undefined;
const streaks = () => { if (streak) return streak; const e = document.createElement("canvas"); e.width = 256; e.height = 64; const c = e.getContext("2d")!, r = rng(5); c.fillStyle = "#d8d8d8"; c.fillRect(0, 0, 256, 64); for (let i = 0; i < 150; i++) { const g = r() > 0.5 ? 255 : 90; c.fillStyle = `rgba(${g},${g},${g},${0.15 + r() * 0.4})`; c.fillRect(r() * 256, 0, 1 + r() * 4, 64); } streak = new THREE.CanvasTexture(e); streak.wrapS = streak.wrapT = THREE.RepeatWrapping; streak.anisotropy = 8; return streak; };
export type HairStyle = "messy" | "long" | "bun" | "short" | "curly";
/** R = head radius, H = head height; the head stands on y = 0 and looks at +z */
export const sculpt = (style: HairStyle, color: string, R: number, H: number, hat = false) => {
  const r = rng(style.length * 77 + 3), c0 = new THREE.Color(color), mid = new THREE.Vector3(0, H * 0.5, 0), G: THREE.BufferGeometry[] = [], j = (a: number) => (r() - 0.5) * 2 * a, S = Math.sin, C = Math.cos;
  // front = 1 at the face, 0 at the sides, -1 at the back
  const over = (a: number, turn: number, yEnd: number, lift: number, flick: number, w: number, th: number, from = 0) => { const e = a + turn, q = R + lift, cx = 0.03 * S(a), cz = -0.05 + 0.03 * C(a); G.push(lock([[cx + from * S(a), H + 0.035 + lift * 0.9, cz + from * C(a)], [S(a + turn * 0.3) * q * 0.62, H + 0.045 + lift * 0.9, C(a + turn * 0.3) * q * 0.62 - 0.02], [S(a + turn * 0.7) * (q + 0.012), H - 0.055 + lift * 0.4, C(a + turn * 0.7) * (q + 0.012)], [S(e) * (q + flick * 0.35), (H - 0.055 + yEnd) / 2, C(e) * (q + flick * 0.35)], [S(e + turn * 0.15) * (q + flick), yEnd, C(e + turn * 0.15) * (q + flick)]], w, th, 0.85 + r() * 0.3, c0, mid)); };
  const ends = (a: number, front: number, side: number, back: number) => { const f = C(a); return f > 0.62 ? front : f > -0.15 ? side : back; };
  const L = style === "long", M = style === "messy", B = style === "bun";
  const back = L ? -0.3 : B ? 0.16 : style === "short" ? 0.2 : 0.07, side = L ? -0.16 : B ? 0.2 : style === "short" ? 0.34 : 0.17, front = M ? H - 0.2 : L ? H - 0.17 : H - 0.13;
  for (let i = 0; i < 34; i++) { const a = (i / 34) * Math.PI * 2 + j(0.04); over(a, (C(a) > 0.5 ? 0.32 : 0.1) * (L ? (S(a) >= 0 ? 1 : -1) : 1) + j(0.05), ends(a, front, side, back) + j(0.03), 0.022, 0.012, 0.13, 0.06); }
  if (style !== "curly") for (let i = 0; i < 24; i++) { const a = (i / 24) * Math.PI * 2 + j(0.1); over(a, (C(a) > 0.4 ? 0.42 : 0.14) * (L ? (S(a) >= 0 ? 1 : -1) : 1) + j(0.12), ends(a, front + 0.05, side + 0.08, back + 0.1) + j(0.04), 0.05, M ? 0.05 : 0.018, 0.105, 0.06); }
  if (M && !hat) { for (let i = 0; i < 20; i++) { const a = (i / 20) * Math.PI * 2 + j(0.15), up = 0.07 + r() * 0.08, e = a + 0.4 + j(0.2), q = R * (0.65 + r() * 0.45); G.push(lock([[S(a) * 0.05, H + 0.03, C(a) * 0.05 - 0.04], [S(a) * 0.12, H + 0.1, C(a) * 0.12 - 0.04], [S(e) * q * 0.75, H + 0.07 + up, C(e) * q * 0.75], [S(e) * q * 1.18, H + up * 0.8, C(e) * q * 1.18]], 0.11, 0.065, 0.95 + r() * 0.3, c0, mid)); }
    for (let i = 0; i < 6; i++) { const x = -0.2 + i * 0.075; G.push(lock([[x * 0.5, H + 0.05, 0.05], [x, H + 0.11, R * 0.75], [x + 0.07, H + 0.02, R + 0.075], [x + 0.15 + j(0.02), H - 0.17 + j(0.03), R + 0.045 - Math.abs(x + 0.12) * 0.25]], 0.1, 0.055, 1.05 + r() * 0.25, c0, mid)); } }
  if (B && !hat) for (let i = 0; i < 18; i++) { const a = (i / 18) * Math.PI * 2, o = new THREE.Vector3(0, H + 0.14, -0.1), q = 0.14; G.push(lock([[o.x, o.y - 0.12, o.z], [o.x + S(a) * q, o.y - 0.05, o.z + C(a) * q], [o.x + S(a + 0.7) * q, o.y + 0.06, o.z + C(a + 0.7) * q], [o.x + S(a + 1.3) * 0.04, o.y + 0.14, o.z + C(a + 1.3) * 0.04]], 0.11, 0.08, 0.85 + r() * 0.35, c0, o)); }
  if (style === "curly") for (let i = 0; i < 150; i++) { const v = Math.acos(1 - r() * 1.25), a = r() * Math.PI * 2, q = R + 0.045 + r() * 0.03, y = H * 0.62 + C(v) * 0.29; if ((C(a) > 0.3 && y < H - 0.07) || (hat && y > H - 0.09)) continue; const p = new THREE.Vector3(S(v) * S(a) * q, y, S(v) * C(a) * q), s = r() * 6, k = 0.045; G.push(lock([0, 1, 2, 3, 4].map((n) => [p.x + S(s + n * 1.5) * k, p.y + C(s + n * 1.5) * k, p.z + S(s + n) * k] as P3), 0.055, 0.05, 0.8 + r() * 0.5, c0, mid)); }
  const cap = (g: THREE.BufferGeometry) => { const n = g.attributes.position.count, k = new Float32Array(n * 3); for (let i = 0; i < n; i++) k.set([c0.r * 0.45, c0.g * 0.45, c0.b * 0.45], i * 3); g.setAttribute("color", new THREE.BufferAttribute(k, 3)); G.push(g); };
  const dome = new THREE.SphereGeometry(R + 0.012, 28, 10, 0, Math.PI * 2, 0, Math.PI / 2); dome.scale(1, 0.4, 1); dome.translate(0, H - 0.085, 0); cap(dome);
  const low = L ? -0.1 : style === "short" ? 0.28 : 0.16, shell = new THREE.CylinderGeometry(R + 0.012, R + 0.012, H - 0.08 - low, 28, 1, true, Math.PI * 0.42, Math.PI * 1.16); shell.translate(0, (H - 0.08 + low) / 2, 0); cap(shell);
  const t = streaks(), m = new THREE.Mesh(mergeGeometries(G), new THREE.MeshStandardMaterial({ vertexColors: true, map: t, bumpMap: t, bumpScale: 1.2, roughness: 0.42, side: THREE.DoubleSide })); m.castShadow = m.receiveShadow = true; return m;
};
/** moustache or beard made of the same locks */
export const whiskers = (kind: "tache" | "beard", color: string, R: number, H: number) => {
  const r = rng(21), c0 = new THREE.Color(color), mid = new THREE.Vector3(0, H * 0.3, 0), G: THREE.BufferGeometry[] = [], at = (a: number, y: number, o: number): P3 => [Math.sin(a) * (R + o), y, Math.cos(a) * (R + o)];
  for (const s of [-1, 1]) for (let i = 0; i < 5; i++) G.push(lock([at(s * 0.02, H * 0.375 - i * 0.008, 0.012), at(s * 0.2, H * 0.4 - i * 0.012, 0.03), at(s * 0.42, H * 0.35 - i * 0.014, 0.028), at(s * (0.6 - i * 0.03), H * 0.36 - i * 0.012, 0.03)], 0.055, 0.04, 0.85 + r() * 0.35, c0, mid));
  if (kind === "beard") for (let i = 0; i < 30; i++) { const a = -1.5 + (i / 29) * 3, u = Math.abs(a), y = u > 0.55 ? H * (0.32 + (u - 0.55) * 0.34) : H * 0.13; G.push(lock([at(a, y, 0.004), at(a * 0.98, y - 0.05, 0.035), at(a * 0.9, y - 0.12, 0.03), at(a * 0.75, y - 0.2 + u * 0.03, -0.01)], 0.085, 0.055, 0.8 + r() * 0.4, c0, mid)); }
  const t = streaks(), m = new THREE.Mesh(mergeGeometries(G), new THREE.MeshStandardMaterial({ vertexColors: true, map: t, bumpMap: t, bumpScale: 1.2, roughness: 0.5, side: THREE.DoubleSide })); m.castShadow = m.receiveShadow = true; return m;
};
