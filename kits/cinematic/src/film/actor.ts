// One character card: repainted (and re-lit with the run-1 recipe) only when its pose changes.
import * as THREE from "three";
import { G } from "../cine/figures";
import { CARD_LAYER } from "../real/pipeline";
import { BOX, Pose, drawPose } from "./rig";
import { ActorState } from "./types";

export const K = 0.95 / 489.5;
const RES: Record<string, number> = { swing: 1.3, bike: 1.4 };
export type { ActorState };
export const QUALITY = { k: 1 }; // drawing sharpness, raised for the final
const step = (a: number, b: number, v: number) => { const t = Math.min(1, Math.max(0, (v - a) / (b - a))); return t * t * (3 - 2 * t); };

/** card transform, shared by drawing, callouts and checks */
export const place = (o: THREE.Object3D, a: ActorState, cam: THREE.Vector3) => {
  o.position.set(a.x, a.y ?? 0.022, a.z);
  o.rotation.set(a.pitch ?? 0, a.yaw ?? Math.atan2(cam.x - a.x, cam.z - a.z) * (a.bill ?? 0.9), a.rz ?? 0, "YXZ");
  o.scale.setScalar(a.s ?? 1); o.updateMatrix();
};

export class Actor {
  card: THREE.Mesh; canvas: HTMLCanvasElement; box: [number, number, number, number]; key = "";
  private g: G; private tex: THREE.DataTexture; private data: Uint8Array; private res: number;
  constructor(scene: THREE.Scene, public kind: Pose["kind"], public mirror: boolean) {
    const b = BOX[kind]; this.box = mirror ? [-b[2], b[1], -b[0], b[3]] : b;
    const res = this.res = (RES[kind] ?? 1.6) * QUALITY.k, box = this.box;
    this.canvas = document.createElement("canvas"); this.canvas.width = Math.round((box[2] - box[0]) * res); this.canvas.height = Math.round((box[3] - box[1]) * res);
    this.g = this.canvas.getContext("2d", { willReadFrequently: true })!;
    this.data = new Uint8Array(this.canvas.width * this.canvas.height * 4);
    const t = this.tex = new THREE.DataTexture(this.data, this.canvas.width, this.canvas.height, THREE.RGBAFormat);
    t.colorSpace = THREE.SRGBColorSpace; t.flipY = true; t.anisotropy = 8; t.generateMipmaps = true; t.minFilter = THREE.LinearMipmapLinearFilter; t.magFilter = THREE.LinearFilter;
    const geo = new THREE.PlaneGeometry((box[2] - box[0]) * K, (box[3] - box[1]) * K);
    geo.translate(((box[0] + box[2]) / 2) * K, (-(box[1] + box[3]) / 2) * K, 0);
    this.card = new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ map: t, transparent: true, alphaTest: 0.02, side: THREE.DoubleSide }));
    this.card.layers.set(CARD_LAYER); this.card.matrixAutoUpdate = false; scene.add(this.card);
  }
  paint(pose: Pose) {
    const key = JSON.stringify(pose, (_, v) => (typeof v === "number" ? Math.round(v * 100) / 100 : v));
    if (key === this.key) return;
    this.key = key;
    const g = this.g, res = this.res, box = this.box, { width: w, height: h } = this.canvas;
    g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, w, h); g.setTransform(res, 0, 0, res, -box[0] * res, -box[1] * res);
    g.save(); if (this.mirror) g.scale(-1, 1); drawPose(g, pose); g.restore();
    const s = g.getImageData(0, 0, w, h).data, d = this.data;
    d.fill(0);
    // a drawing that touches the edge of its card would be sliced flat there
    const hit = (o: number, st: number, c: number) => { let m = 0; for (let i = 0; i < c; i++) if (s[(o + i * st) * 4 + 3] > 40) m++; return m; };
    const sides = { top: hit(0, 1, w), left: hit(0, w, h), right: hit(w - 1, w, h), bottom: hit((h - 1) * w, 1, w) };
    for (const [side, m] of Object.entries(sides)) if (m) console.log(`CHK|{"sliced":"${pose.kind}${pose.hat ? "+hat" : ""}","side":"${side}","shot":"${(globalThis as unknown as { __shot?: string }).__shot ?? ""}"}`);
    const edge = Math.round(34 * res), rim = Math.round(25 * res), up = Math.round(4 * res);
    for (let x = 0; x < w; x++) {
      const u = x / res + box[0], side = step(-4, 54, u), warm = 1 - step(-102, -2, u), mid = true;
      for (let y = 0; y < h; y++) {
        const i = (y * w + x) * 4; if (!s[i + 3]) continue;
        d[i + 3] = s[i + 3];
        let r = s[i], gg = s[i + 1], b = s[i + 2]; const l = r * 0.3 + gg * 0.6 + b * 0.1;
        if (l < 52) { d[i] = 18; d[i + 1] = 12; d[i + 2] = 20; continue; }
        if (Math.max(r, gg, b) - Math.min(r, gg, b) > 40) { r = l + (r - l) * 1.16; gg = l + (gg - l) * 1.16; b = l + (b - l) * 1.16; }
        const yy = y - up, far = x + edge >= w || yy < 0 || s[(yy * w + x + edge) * 4 + 3] < 128 ? 1 : 0, sh = Math.max(mid ? side : 0, far), sun = (1 - sh) * (mid ? warm : 0.5);
        r = r * (1 - 0.33 * sh) + 22 * sun; gg = gg * (1 - 0.3 * sh) + 8 * sun; b = b * (1 - 0.12 * sh) - 12 * sun;
        const cord = s[i] > 90 && s[i] > 9 * s[i + 1]; // the thin red phone cord keeps its own colour
        if (!cord && (x - rim < 0 || yy < 0 || s[(yy * w + x - rim) * 4 + 3] < 128)) { r += (255 - r) * 0.75; gg += (196 - gg) * 0.75; b += (92 - b) * 0.75; }
        d[i] = Math.min(255, Math.max(0, r)); d[i + 1] = Math.min(255, Math.max(0, gg)); d[i + 2] = Math.min(255, Math.max(0, b));
      }
    }
    this.tex.needsUpdate = true;
  }
}
