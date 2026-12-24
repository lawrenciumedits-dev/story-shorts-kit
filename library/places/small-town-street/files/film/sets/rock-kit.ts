import * as THREE from "three";
import { rng } from "../../../../../toon/kit";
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
