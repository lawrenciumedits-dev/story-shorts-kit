import * as THREE from "three";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import { rng, mesh } from "../../../../../toon/kit";
import { stoneGeo } from "./rock-kit";
export type BlockOpts = {
  u0: number; u1: number; v0?: number; top: number; size: number; seed: number; push?: number; depth?: number;
    crest?: (u: number) => number;
  skip?: (u: number, v: number, w: number, h: number) => boolean;
    mat: (u: number, v: number, k: number) => THREE.Material;
};
export const blocks = (p: THREE.Object3D, o: BlockOpts) => {
  const r = rng(o.seed), S = o.size, D = o.depth ?? 1.2, P = o.push ?? 0.1, bins = new Map<THREE.Material, THREE.BufferGeometry[]>(), g = new THREE.Group(); p.add(g);
  const m4 = new THREE.Matrix4(), q = new THREE.Quaternion();
  for (let y = o.v0 ?? 0; y < o.top - 0.15; ) {
    const hh = S * (0.7 + 0.5 * r()); let x = o.u0;
    while (x < o.u1 - 0.01) {
      let ww = S * (0.8 + 1.0 * r()); if (o.u1 - (x + ww) < S * 0.6) ww = o.u1 - x;
      const cx = x + ww / 2, cy = y + hh / 2; x += ww;
      const seed = Math.floor(r() * 1e6), k = r(), push = (r() - 0.5) * 2 * P, tw = (r() - 0.5) * 0.09;
      if (o.crest && cy - hh * 0.2 > o.crest(cx)) continue;
      if (o.skip?.(cx, cy, ww, hh)) continue;
      const geo = stoneGeo(seed, 0.16, 0.11); q.setFromEuler(new THREE.Euler(0, tw * 0.25, tw * 0.7));
      geo.applyMatrix4(m4.compose(new THREE.Vector3(cx, cy, -D / 2 + push), q, new THREE.Vector3(ww * 1.09, hh * 1.12, D))); geo.computeVertexNormals();
      const m = o.mat(cx, cy, k); let b = bins.get(m); if (!b) bins.set(m, (b = [])); b.push(geo);
    }
    y += hh;
  }
  bins.forEach((b, m) => mesh(g, mergeGeometries(b, false), m, 0, 0, 0, false, true));
  return g;
};
