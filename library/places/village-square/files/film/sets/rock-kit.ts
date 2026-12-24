import * as THREE from "three";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import { rng, toon, mesh } from "../../../../../toon/kit";
export type Mood = "day" | "rain" | "night";
export const ROCK: Record<Mood, { face: string[]; dark: string; inside: string[]; dust: string; path: string }> = {
  day: { face: ["#e8955a", "#dd8049", "#f2ab6c", "#cf6f42", "#e58a5e"], dark: "#8e4a4e", inside: ["#c26a48", "#b05c46", "#d07c52"], dust: "#f6cf96", path: "#f0c184" },
  rain: { face: ["#a87a78", "#9a6c70", "#b88a80", "#8c6068", "#a4767a"], dark: "#54405e", inside: ["#86606a", "#785460", "#946c70"], dust: "#b89a90", path: "#b8968a" },
  night: { face: ["#7a62b0", "#6c56a4", "#8a70bc", "#5e4a96", "#765eac"], dark: "#2c2268", inside: ["#584690", "#4c3c84", "#64509a"], dust: "#8a78c0", path: "#8878c0" },
};
export const stoneGeo = (seed: number, round = 0.35, rough = 0.16, seg = 2) => {
  const g = new THREE.BoxGeometry(1, 1, 1, seg, seg, seg), p = g.attributes.position as THREE.BufferAttribute, v = new THREE.Vector3(), r = rng(seed), seen = new Map<string, [number, number, number]>();
  for (let i = 0; i < p.count; i++) {
    v.fromBufferAttribute(p, i); const k = [v.x, v.y, v.z].map((q) => q.toFixed(2)).join();
    let j = seen.get(k); if (!j) seen.set(k, (j = [(r() - 0.5) * rough, (r() - 0.5) * rough, (r() - 0.5) * rough]));
    const s = v.clone().normalize().multiplyScalar(0.62); v.lerp(s, round); p.setXYZ(i, v.x + j[0], v.y + j[1], v.z + j[2]);
  }
  const f = g.toNonIndexed(); f.deleteAttribute("uv"); f.computeVertexNormals(); return f;
};
export type WallOpts = {
    w: number; h: number; d?: number;
    size?: number; seed?: number; mood?: Mood; cols?: string[];
    skip?: (x: number, y: number) => boolean;
    out?: (x: number, y: number) => number;
};
export const rockWall = (p: THREE.Object3D, o: WallOpts) => {
  const r = rng(o.seed ?? 5), S = o.size ?? 1.1, cols = o.cols ?? ROCK[o.mood ?? "day"].face, D = o.d ?? 1.4, bins = cols.map(() => [] as THREE.BufferGeometry[]), g = new THREE.Group(); p.add(g);
  const m4 = new THREE.Matrix4(), q = new THREE.Quaternion();
  for (let y = 0; y < o.h; ) { const hh = S * (0.7 + 0.6 * r()); let x = -o.w / 2 - r() * S;
    while (x < o.w / 2) { const ww = S * (0.8 + 1.1 * r()), cx = x + ww / 2, cy = y + hh / 2; x += ww;
      const seed = Math.floor(r() * 1e6), c = Math.floor(r() * cols.length), push = (r() - 0.5) * 0.5 * S, tw = (r() - 0.5) * 0.16;
      if (o.skip?.(cx, cy)) continue;
      const geo = stoneGeo(seed, 0.22, 0.2); q.setFromEuler(new THREE.Euler(tw * 0.5, tw, tw));
      geo.applyMatrix4(m4.compose(new THREE.Vector3(cx, cy, -D / 2 + push + (o.out?.(cx, cy) ?? 0)), q, new THREE.Vector3(ww * 1.16, hh * 1.18, D))); geo.computeVertexNormals(); bins[c].push(geo);
    } y += hh; }
  bins.forEach((b, i) => { if (b.length) mesh(g, mergeGeometries(b, false), toon(cols[i]), 0, 0, 0); });
  return g;
};
