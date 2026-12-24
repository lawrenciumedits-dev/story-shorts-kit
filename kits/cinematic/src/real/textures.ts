// Procedural albedo / normal / roughness maps, built in plain canvases from a tiling value noise.
import * as THREE from "three";
import { rng } from "../engine/paint";

const lattice = (seed: number) => { const r = rng(seed), a = new Float32Array(256 * 256); for (let i = 0; i < a.length; i++) a[i] = r(); return a; };
/** tiling value noise, u/v in 0..1, `f` cells across */
const vnoise = (L: Float32Array, u: number, v: number, f: number, fv = f) => {
  const x = u * f, y = v * fv, x0 = Math.floor(x), y0 = Math.floor(y), tx = x - x0, ty = y - y0;
  const at = (i: number, j: number) => L[((j % fv + fv) % fv) * 256 + ((i % f + f) % f)];
  const s = (t: number) => t * t * (3 - 2 * t), a = at(x0, y0), b = at(x0 + 1, y0), c = at(x0, y0 + 1), d = at(x0 + 1, y0 + 1);
  return a + (b - a) * s(tx) + (c - a) * s(ty) + (a - b - c + d) * s(tx) * s(ty);
};

export type Maps = { map: THREE.Texture; normalMap: THREE.Texture; roughnessMap: THREE.Texture };
type Sample = { h: number; c: [number, number, number]; r: number };
const tex = (size: number, data: Uint8ClampedArray, srgb: boolean) => {
  const cv = document.createElement("canvas"); cv.width = cv.height = size;
  cv.getContext("2d")!.putImageData(new ImageData(data as Uint8ClampedArray<ArrayBuffer>, size, size), 0, 0);
  const t = new THREE.CanvasTexture(cv);
  t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = 16;
  if (srgb) t.colorSpace = THREE.SRGBColorSpace;
  return t;
};
const build = (size: number, strength: number, f: (u: number, v: number) => Sample): Maps => {
  const H = new Float32Array(size * size), C = new Uint8ClampedArray(size * size * 4), R = new Uint8ClampedArray(size * size * 4), N = new Uint8ClampedArray(size * size * 4);
  for (let y = 0; y < size; y++) for (let x = 0; x < size; x++) {
    const s = f(x / size, y / size), i = y * size + x;
    H[i] = s.h;
    C.set([s.c[0], s.c[1], s.c[2], 255], i * 4);
    const rr = s.r * 255; R.set([rr, rr, rr, 255], i * 4);
  }
  for (let y = 0; y < size; y++) for (let x = 0; x < size; x++) {
    const h = (i: number, j: number) => H[((j + size) % size) * size + ((i + size) % size)];
    const dx = (h(x + 1, y) - h(x - 1, y)) * strength, dy = (h(x, y + 1) - h(x, y - 1)) * strength, l = Math.hypot(dx, dy, 1);
    N.set([(-dx / l) * 127 + 128, (dy / l) * 127 + 128, (1 / l) * 127 + 128, 255], (y * size + x) * 4);
  }
  return { map: tex(size, C, true), normalMap: tex(size, N, false), roughnessMap: tex(size, R, false) };
};

/** weathered stone: broad mottling, grain, pits and a few cracks; near-white so the material colour tints it */
export const stoneMaps = (seed: number, size = 384) => {
  const L = lattice(seed), M = lattice(seed + 1);
  return build(size, 26, (u, v) => {
    const big = vnoise(L, u, v, 4), mid = vnoise(M, u, v, 13), fine = vnoise(L, u, v, 64), pit = Math.max(0, vnoise(M, u, v, 40) - 0.72) * 2.6;
    const crack = Math.max(0, 1 - Math.abs(vnoise(M, u + big * 0.12, v, 6) - 0.5) * 38) * Math.max(0, mid - 0.45) * 2;
    const h = big * 0.55 + mid * 0.32 + fine * 0.1 - pit * 0.22 - crack * 0.25;
    const k = 172 + big * 60 + mid * 34 - 30 + fine * 22 - pit * 70 - crack * 90;
    return { h, c: [k + 6 * mid, k, k - 8 * big], r: 0.72 + fine * 0.2 };
  });
};
/** painted timber: grain running up, worn patches where the bare wood shows */
export const woodMaps = (seed: number, paint: [number, number, number], size = 384) => {
  const L = lattice(seed), M = lattice(seed + 1);
  return build(size, 5, (u, v) => {
    const wav = vnoise(L, u, v, 3, 4) * 0.06, grain = vnoise(M, u + wav, v, 10, 3), fine = vnoise(L, u + wav, v, 48, 9);
    const ridge = Math.abs(grain - 0.5) * 2, wear = vnoise(L, u, v, 9) * 0.6 + vnoise(M, u, v, 30, 14) * 0.4;
    const bare = Math.min(1, Math.max(0, (wear - 0.76) * 9));
    const s = 0.94 + grain * 0.07 + fine * 0.04;
    const c: [number, number, number] = [0, 1, 2].map((i) => paint[i] * s * (1 - bare) + [124, 98, 80][i] * (0.6 + grain * 0.7) * bare) as [number, number, number];
    return { h: ridge * 0.3 + fine * 0.15 - bare * 0.18, c, r: 0.6 + bare * 0.25 + fine * 0.08 };
  });
};
/** fine grain for cobbles and ground: wet, so roughness varies from glossy to matte */
export const wetMaps = (seed: number, size = 256) => {
  const L = lattice(seed), M = lattice(seed + 1);
  return build(size, 12, (u, v) => {
    const big = vnoise(L, u, v, 3), mid = vnoise(M, u, v, 11), fine = vnoise(L, u, v, 48);
    const k = 176 + big * 50 + mid * 40 - 24 + fine * 10 - 5;
    return { h: mid * 0.3 + fine * 0.05, c: [k, k, k], r: Math.min(0.8, Math.max(0.3, (big - 0.2) * 0.95 + fine * 0.06)) };
  });
};
