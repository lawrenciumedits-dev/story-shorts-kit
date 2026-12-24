import * as THREE from "three";
import { put } from "../../../../real/scene";
import { tex, std, V3 } from "./seaUtil";
export const boards = (seed: number, base: [number, number, number], n = 8) => tex(1024, 1024, (g, r) => {
  const bh = 1024 / n;
  for (let j = 0; j < n; j++) {
    const k = 0.78 + r() * 0.4;
    g.fillStyle = `rgb(${base[0] * k | 0},${base[1] * k | 0},${base[2] * k | 0})`; g.fillRect(0, j * bh, 1024, bh);
    for (let i = 0; i < 90; i++) {
      g.strokeStyle = r() < 0.6 ? "rgba(25,12,4,0.22)" : "rgba(255,220,180,0.12)"; g.lineWidth = 0.8 + r() * 2;
      const x = r() * 1024, y = j * bh + 6 + r() * (bh - 12), l = 60 + r() * 300;
      g.beginPath(); g.moveTo(x, y); g.bezierCurveTo(x + l * 0.3, y + (r() - 0.5) * 8, x + l * 0.7, y + (r() - 0.5) * 8, x + l, y); g.stroke();
    }
    if (r() < 0.7) { g.fillStyle = "rgba(30,14,5,0.55)"; g.beginPath(); g.ellipse(r() * 1024, j * bh + bh * (0.25 + r() * 0.5), 9 + r() * 10, 5 + r() * 4, 0, 0, 7); g.fill(); }
    g.fillStyle = "rgba(12,6,2,0.75)"; g.fillRect(0, j * bh, 1024, 5); g.fillStyle = "rgba(255,225,190,0.22)"; g.fillRect(0, j * bh + 5, 1024, 3);
    const cut = r() * 1024; g.fillStyle = "rgba(12,6,2,0.7)"; g.fillRect(cut, j * bh, 4, bh);
    g.fillStyle = "rgba(20,14,12,0.8)"; for (const dx of [-14, 18]) for (const dy of [0.25, 0.75]) { g.beginPath(); g.arc(cut + dx, j * bh + bh * dy, 4, 0, 7); g.fill(); }
  }
}, seed, true);
export const wbox = (p: THREE.Object3D, m: THREE.Material, w: number, h: number, d: number, pos: V3, o: { tile?: number; turn?: boolean; ry?: number; rx?: number; rz?: number; cast?: boolean } = {}) => {
  const g = new THREE.BoxGeometry(w, h, d), uv = g.attributes.uv as THREE.BufferAttribute, t = o.tile ?? 1;
  const dims = [[d, h], [d, h], [w, d], [w, d], [w, h], [w, h]];
  for (let f = 0; f < 6; f++) for (let i = 0; i < 4; i++) {
    const k = f * 4 + i, u = (uv.getX(k) * dims[f][0]) / t, v = (uv.getY(k) * dims[f][1]) / t;
    if (o.turn) uv.setXY(k, v + pos[0] * 0.37, u); else uv.setXY(k, u + pos[0] * 0.13, v + pos[1] / t);
  }
  return put(p, g, m, pos, o);
};
export const barrel = (p: THREE.Object3D, wood: THREE.Material, iron: THREE.Material, x: number, y: number, z: number, s = 1) => {
  const g = new THREE.Group(); g.position.set(x, y, z); g.scale.setScalar(s); p.add(g);
  put(g, new THREE.LatheGeometry([[0.001, 0], [0.24, 0], [0.3, 0.2], [0.32, 0.4], [0.3, 0.6], [0.24, 0.8], [0.22, 0.77], [0.001, 0.77]].map(([a, b]) => new THREE.Vector2(a, b)), 24), wood, [0, 0, 0]);
  for (const [yy, rr] of [[0.1, 0.275], [0.25, 0.305], [0.58, 0.305], [0.7, 0.275]]) put(g, new THREE.TorusGeometry(rr, 0.014, 6, 32), iron, [0, yy, 0], { rx: Math.PI / 2 });
  return g;
};
export const coil = (p: THREE.Object3D, rope: THREE.Material, x: number, y: number, z: number, r: number) => {
  for (let i = 0; i < 4; i++) put(p, new THREE.TorusGeometry(r - (i % 2) * 0.02, 0.03, 8, 40), rope, [x, y + 0.03 + i * 0.05, z], { rx: Math.PI / 2 });
  put(p, new THREE.TorusGeometry(r * 0.62, 0.03, 8, 32), rope, [x, y + 0.03, z], { rx: Math.PI / 2 });
};
export const ropeMat = () => std("#a8895c", { roughness: 1 });
export const addBlend = (m: THREE.Material) => {
  m.transparent = true; m.depthWrite = false; m.blending = THREE.CustomBlending;
  m.blendSrc = THREE.SrcAlphaFactor; m.blendDst = THREE.OneFactor; m.blendSrcAlpha = THREE.ZeroFactor; m.blendDstAlpha = THREE.OneFactor;
  return m;
};
