import * as THREE from "three";
import { put } from "../../../../../real/scene";
type P = [number, number];
const R = 0.064, DEPTH = 0.06, SEAM = 0.007;
const curve = (...p: P[]): P[] => new THREE.CatmullRomCurve3(p.map(([x, y]) => new THREE.Vector3(x, y, 0)), false, "centripetal").getPoints(40).map((v) => [v.x, v.y]);
const line = (a: P, b: P): P[] => [a, b];
const ring = (cy: number, rx: number, ry: number, n = 2.3): P[] => Array.from({ length: 65 }, (_, i) => { const a = (i / 64) * Math.PI * 2, c = Math.cos(a), s = Math.sin(a); return [Math.sign(c) * rx * Math.abs(c) ** (2 / n), cy + Math.sign(s) * ry * Math.abs(s) ** (2 / n)]; });
const six = (): P[][] => [curve([0.072, 0.205], [-0.025, 0.18], [-0.082, 0.07], [-0.094, -0.07], [-0.065, -0.185], [0.01, -0.222], [0.078, -0.185], [0.096, -0.105], [0.062, -0.022], [-0.01, 0.002], [-0.08, -0.045])];
type Digit = { s: P[][] };
const DIGITS: Record<string, Digit> = {
  "0": { s: [ring(0, 0.092, 0.22, 2.5)] },
  "1": { s: [line([-0.075, 0.11], [0.018, 0.22]), line([0.018, 0.22], [0.018, -0.22])] },
  "2": { s: [curve([-0.088, 0.125], [-0.055, 0.2], [0.012, 0.224], [0.078, 0.185], [0.092, 0.105], [0.045, 0.01], [-0.09, -0.22]), line([-0.09, -0.22], [0.095, -0.22])] },
  "3": { s: [curve([-0.085, 0.175], [0, 0.224], [0.082, 0.172], [0.072, 0.065], [-0.015, 0.008]), curve([-0.015, 0.008], [0.078, -0.035], [0.095, -0.135], [0.015, -0.222], [-0.09, -0.175])] },
  "4": { s: [line([-0.058, 0.22], [-0.095, -0.05]), line([-0.095, -0.05], [0.098, -0.05]), line([0.052, 0.22], [0.052, -0.22])] },
  "5": { s: [line([0.085, 0.22], [-0.07, 0.22]), line([-0.07, 0.22], [-0.085, 0.035]), curve([-0.085, 0.035], [0.005, 0.066], [0.082, 0.015], [0.095, -0.095], [0.04, -0.202], [-0.088, -0.2])] },
  "6": { s: six() },
  "7": { s: [line([-0.095, 0.22], [0.095, 0.22]), line([0.095, 0.22], [-0.03, -0.22])] },
  "8": { s: [ring(0.118, 0.079, 0.106), ring(-0.108, 0.092, 0.115)] },
  "9": { s: six().map((s) => s.map(([x, y]) => [-x, -y] as P)) },
};
const pillow = (d: Digit) => {
  const segs: [P, P][] = []; for (const s of d.s) for (let i = 1; i < s.length; i++) segs.push([s[i - 1], s[i]]);
  const step = 0.0042, x0 = -0.17, y0 = -0.3, nx = Math.round(0.34 / step) + 1, ny = Math.round(0.6 / step) + 1;
  const pos: number[] = [], inside: boolean[] = [], H: number[] = [];
  for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) {
    let x = x0 + i * step, y = y0 + j * step, best = 1e9, bx = 0, by = 0;
    for (const [a, b] of segs) {
      const vx = b[0] - a[0], vy = b[1] - a[1], u = Math.max(0, Math.min(1, ((x - a[0]) * vx + (y - a[1]) * vy) / (vx * vx + vy * vy || 1))), cx = a[0] + vx * u, cy = a[1] + vy * u, q = Math.hypot(x - cx, y - cy);
      if (q < best) { best = q; bx = cx; by = cy; }
    }
    inside.push(best < R);
    if (best >= R) { x = bx + ((x - bx) * R) / best; y = by + ((y - by) * R) / best; best = R; }
    const u = Math.min(1, best / (R - SEAM));
    let h = DEPTH * Math.sqrt(Math.max(0, 1 - u ** 2.4));
    pos.push(x, y, 0); H.push(best >= R - SEAM ? 0.0015 : h + 0.0015);
  }
  const n = nx * ny, P3 = new Float32Array(n * 6), idx: number[] = [];
  for (let k = 0; k < n; k++) { P3.set([pos[k * 3], pos[k * 3 + 1], H[k]], k * 3); P3.set([pos[k * 3], pos[k * 3 + 1], -H[k]], (n + k) * 3); }
  for (let j = 0; j < ny - 1; j++) for (let i = 0; i < nx - 1; i++) {
    const a = j * nx + i, b = a + 1, c = a + nx, e = c + 1;
    for (const [p, q, r] of [[a, b, e], [a, e, c]]) if (inside[p] || inside[q] || inside[r]) { idx.push(p, q, r); idx.push(n + p, n + r, n + q); }
  }
  const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.BufferAttribute(P3, 3)); g.setIndex(idx); g.computeVertexNormals();
  return g;
};
export const PITCH = 0.33;
export const foilEnv = (gl: THREE.WebGLRenderer) => {
  const env = new THREE.Scene(); env.background = new THREE.Color(0.3, 0.18, 0.06);
  const panel = (r: number, g: number, b: number, x: number, y: number, z: number, w: number, h: number) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ color: new THREE.Color(r, g, b), side: THREE.DoubleSide })); m.position.set(x, y, z); m.lookAt(0, 0, 0); env.add(m); };
  panel(0.85, 0.66, 0.36, 0, 0.5, 5, 7, 4); panel(4, 3.6, 2.8, -2.6, 2, 3, 1.2, 3); panel(2.6, 2.3, 1.9, 3, 0.5, 3, 0.8, 3); panel(2.2, 1.7, 0.9, 0, 4, 1, 6, 2); panel(0.7, 0.42, 0.12, 0, -4, 2, 6, 3);
  const pm = new THREE.PMREMGenerator(gl), tex = pm.fromScene(env, 0.02, 0.1, 50).texture; pm.dispose(); return tex;
};
export const balloons = (num: string, env: THREE.Texture) => {
  const gold = new THREE.MeshPhysicalMaterial({ color: "#ffc03a", envMap: env, metalness: 1, roughness: 0.17, clearcoat: 0.7, clearcoatRoughness: 0.12, envMapIntensity: 0.95, emissive: "#2e1a00", side: THREE.DoubleSide });
  const cord = new THREE.MeshStandardMaterial({ color: "#f0e2c4", roughness: 0.6, emissive: "#4a3e2a" });
  const all = new THREE.Group();
  [...num].forEach((ch, i) => {
    const g = new THREE.Group(); all.add(g);
    g.position.set((i - (num.length - 1) / 2) * PITCH, i % 2 ? 0.014 : -0.008, i * 0.006); g.rotation.z = (i % 2 ? -1 : 1) * 0.045;
    put(g, pillow(DIGITS[ch]), gold, [0, 0, 0]);
    const low = DIGITS[ch].s.flat().reduce((a, b) => (b[1] < a[1] - 1e-4 || (Math.abs(b[1] - a[1]) < 1e-4 && Math.abs(b[0]) < Math.abs(a[0])) ? b : a));
    const x = DIGITS[ch].s.length && ch === "2" ? 0 : low[0], y = low[1] - R;
    put(g, new THREE.ConeGeometry(0.014, 0.028, 10), gold, [x, y - 0.008, 0]);
    const k = i % 2 ? -1 : 1;
    const path = new THREE.CatmullRomCurve3([[x, y - 0.02], [x + 0.018 * k, y - 0.09], [x - 0.016 * k, y - 0.17], [x + 0.014 * k, y - 0.25], [x, y - 0.32], [x + 0.02 * k, y - 0.36]].map(([a, b]) => new THREE.Vector3(a, b, -0.004)));
    put(g, new THREE.TubeGeometry(path, 40, 0.0036, 6), cord, [0, 0, 0], { cast: false });
  });
  return all;
};
