import * as THREE from "three";
import { G, canvasTex } from "../../../../../toon/kit";
import { NOINK } from "../../../../../toon/engine/ink";
export const noink = <T extends THREE.Object3D>(o: T) => { o.layers.set(NOINK); return o; };
export const group = (p: THREE.Object3D, x = 0, y = 0, z = 0) => { const g = new THREE.Group(); g.position.set(x, y, z); p.add(g); return g; };
export const wrapTex = (t: THREE.Texture, x = 1, y = 1) => { t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(x, y); return t; };
export const FONT = '"Pop", "Arial Black", Arial';
export const say = (g: G, s: string, x: number, y: number, px: number, col: string, max: number, edge?: string) => {
  g.font = `900 ${px}px ${FONT}`; g.textAlign = "center"; g.textBaseline = "middle"; g.lineJoin = "round";
  if (edge) { g.strokeStyle = edge; g.lineWidth = px * 0.2; g.strokeText(s, x, y, max); }
  g.fillStyle = col; g.fillText(s, x, y, max);
};
export const words = (w: number, h: number, draw: (g: G) => void, list: (() => void)[]) => {
  const t = canvasTex(w, h, draw), c = t.image as HTMLCanvasElement;
  list.push(() => { const g = c.getContext("2d")!; g.clearRect(0, 0, w, h); draw(g); t.needsUpdate = true; });
  return t;
};
export const speck = (g: G, r: () => number, w: number, h: number, n: number, c: string, s: number) => {
  g.fillStyle = c; for (let i = 0; i < n; i++) { g.beginPath(); g.ellipse(r() * w, r() * h, s * (0.4 + r()), s * (0.3 + r() * 0.6), r() * 3, 0, 7); g.fill(); }
};
export const mat4 = (x: number, y: number, z: number, sx = 1, sy = sx, sz = sx, rx = 0, ry = 0, rz = 0) =>
  new THREE.Matrix4().compose(new THREE.Vector3(x, y, z), new THREE.Quaternion().setFromEuler(new THREE.Euler(rx, ry, rz, "YXZ")), new THREE.Vector3(sx, sy, sz));
export { canvasTex };
