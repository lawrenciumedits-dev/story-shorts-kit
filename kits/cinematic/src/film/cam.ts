// Camera moves as keys: a look-at point T, the visible width w at T (metres), azimuth/elevation (degrees), roll, fov.
import { V3, Cam } from "./types";
export type { V3, Cam };
export type CamKey = { t?: number; T: V3; w?: number; p?: V3; az?: number; el?: number; roll?: number; fov?: number };
const D = Math.PI / 180, ASPECT = 9 / 16;
export const clamp = (x: number, a = 0, b = 1) => Math.min(b, Math.max(a, x));
export const ease = (a: number, b: number, t: number) => { const x = clamp((t - a) / (b - a)); return x * x * x * (x * (6 * x - 15) + 10); };
export const lerp = (a: number, b: number, k: number) => a + (b - a) * k;
type Full = { t: number; T: V3; w: number; az: number; el: number; roll: number; fov: number };
const full = (k: CamKey): Full => {
  const fov = k.fov ?? 55, per = 2 * Math.tan((fov / 2) * D) * ASPECT;
  let w = k.w ?? 2, az = k.az ?? 0, el = k.el ?? 0;
  if (k.p) { const d = [k.p[0] - k.T[0], k.p[1] - k.T[1], k.p[2] - k.T[2]], L = Math.hypot(...(d as V3)); w = L * per; az = Math.atan2(d[0], d[2]) / D; el = Math.asin(d[1] / L) / D; }
  return { t: k.t ?? 0, T: k.T, w, az, el, roll: k.roll ?? 0, fov };
};
/** ease through the keys; a slow creep over the whole shot keeps the camera alive on every frame */
export const move = (keys: CamKey[], dur: number, creep = 0.045, drift = 1.6, glide = 0.22) => (t: number): Cam => {
  const ks = keys.map(full);
  let i = 0; while (i < ks.length - 2 && t > ks[i + 1].t) i++;
  const a = ks[i], b = ks[Math.min(i + 1, ks.length - 1)], k = a === b ? 0 : lerp(ease(a.t, b.t, t), clamp((t - a.t) / (b.t - a.t)), glide); // glide: the camera never comes to rest at a key or a cut
  const u = t / dur, T = [0, 1, 2].map((j) => lerp(a.T[j], b.T[j], k)) as V3, fov = lerp(a.fov, b.fov, k);
  const w = Math.exp(lerp(Math.log(a.w), Math.log(b.w), k)) * (1 - creep * u);
  const az = (lerp(a.az, b.az, k) + drift * u) * D, el = lerp(a.el, b.el, k) * D;
  const L = w / (2 * Math.tan((fov / 2) * D) * ASPECT);
  return { pos: [T[0] + L * Math.sin(az) * Math.cos(el), Math.max(0.07, T[1] + L * Math.sin(el)), T[2] + L * Math.cos(az) * Math.cos(el)], look: T, roll: lerp(a.roll, b.roll, k), fov };
};
