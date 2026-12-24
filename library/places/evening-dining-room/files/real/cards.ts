import * as THREE from "three";
import { G } from "../cine/figures";
import { CARD_LAYER } from "../../../../real/pipeline";
export const K = 0.95 / 489.5;
type Box = [number, number, number, number];
const RES = 1.15;
const canvas = (b: Box, draw: (g: G) => void) => {
  const c = document.createElement("canvas");
  c.width = Math.round((b[2] - b[0]) * RES); c.height = Math.round((b[3] - b[1]) * RES);
  const g = c.getContext("2d")!;
  g.setTransform(RES, 0, 0, RES, -b[0] * RES, -b[1] * RES); draw(g);
  g.setTransform(1, 0, 0, 1, 0, 0);
  return c;
};
const relight = (src: HTMLCanvasElement, f: Figure) => {
  const w = src.width, h = src.height, out = document.createElement("canvas");
  out.width = w; out.height = h;
  const s = src.getContext("2d")!.getImageData(0, 0, w, h).data, img = new ImageData(w, h), d = img.data;
  const alpha = (x: number, y: number) => (x < 0 || y < 0 || x >= w || y >= h ? 0 : s[(y * w + x) * 4 + 3]);
  const edge = Math.round(34 * RES), rim = Math.round(25 * RES), up = Math.round(4 * RES);
  const step = (a: number, b: number, v: number) => { const t = Math.min(1, Math.max(0, (v - a) / (b - a))); return t * t * (3 - 2 * t); };
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const i = (y * w + x) * 4;
    if (!s[i + 3]) continue;
    d[i + 3] = s[i + 3];
    let r = s[i], g = s[i + 1], b = s[i + 2];
    const l = r * 0.3 + g * 0.6 + b * 0.1;
    if (l < 52) { d[i] = 18; d[i + 1] = 12; d[i + 2] = 20; continue; }
    if (Math.max(r, g, b) - Math.min(r, g, b) > 40) { r = l + (r - l) * 1.16; g = l + (g - l) * 1.16; b = l + (b - l) * 1.16; }
    const dir = f.from ?? -1, mid = f.mid === undefined ? 0 : -dir * f.mid;
    const u = -dir * (x / RES + f.box[0]);
    const side = f.mid === undefined ? 0 : step(mid - 12, mid + 46, u);
    const far = alpha(x - dir * edge, y - up) < 128 ? 1 : 0;
    const shade = Math.max(side, far);
    const sun = (1 - shade) * (f.mid === undefined ? 0.5 : 1 - step(mid - 110, mid - 10, u));
    const w3 = f.warm ?? [22, 8, -12], k3 = f.cool ?? [0.33, 0.3, 0.12];
    r = r * (1 - k3[0] * shade) + w3[0] * sun; g = g * (1 - k3[1] * shade) + w3[1] * sun; b = b * (1 - k3[2] * shade) + w3[2] * sun;
    if (alpha(x + dir * rim, y - up) < 128) { r += (255 - r) * 0.75; g += (196 - g) * 0.75; b += (92 - b) * 0.75; }
    d[i] = r; d[i + 1] = g; d[i + 2] = b;
  }
  out.getContext("2d")!.putImageData(img, 0, 0);
  return out;
};
const texOf = (c: HTMLCanvasElement) => { const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 16; return t; };
const plane = (b: Box, mat: THREE.Material) => {
  const geo = new THREE.PlaneGeometry((b[2] - b[0]) * K, (b[3] - b[1]) * K);
  geo.translate(((b[0] + b[2]) / 2) * K, (-(b[1] + b[3]) / 2) * K, 0);
  return new THREE.Mesh(geo, mat);
};
export type Figure = {
  box: Box; draw: (g: G) => void; x: number; y?: number; z: number; scale: number; mid?: number;
  from?: 1 | -1;
  warm?: [number, number, number]; cool?: [number, number, number];
  shade?: { fall: number; lean: number; a: number; draw?: (g: G) => void; box?: Box; at?: [number, number] };
  feet: [number, number][];
};
export const addFigures = (scene: THREE.Scene, figures: Figure[], view: THREE.PerspectiveCamera) => {
  const W = 1080, H = 1920;
  const mask = document.createElement("canvas"); mask.width = W; mask.height = H;
  const m = mask.getContext("2d")!;
  m.fillStyle = "#000"; m.fillRect(0, 0, W, H);
  const px = (v: THREE.Vector3) => { const p = v.clone().project(view); return [(p.x * 0.5 + 0.5) * W, (0.5 - p.y * 0.5) * H]; };
  for (const f of figures) {
    const card = plane(f.box, new THREE.MeshBasicMaterial({ map: texOf(relight(canvas(f.box, f.draw), f)), transparent: true, alphaTest: 0.02, side: THREE.DoubleSide }));
    const ry = Math.atan2(view.position.x - f.x, view.position.z - f.z) * 0.6;
    card.position.set(f.x, f.y ?? 0.022, f.z); card.rotation.y = ry; card.scale.setScalar(f.scale);
    card.layers.set(CARD_LAYER);
    scene.add(card);
    const k = K * f.scale;
    if (!f.shade) continue;
    const at = (u: number, up: number) => px(new THREE.Vector3(f.x + u * k * Math.cos(ry), (f.y ?? 0.022) + up * k, f.z - u * k * Math.sin(ry)));
    const [fx, fy] = at(0, 0), [ux, uy] = at(100, 0);
    const ex = (ux - fx) / 100, ey = (uy - fy) / 100, ppu = Math.hypot(ex, ey);
    const box = f.shade.box ?? f.box, sil = canvas(box, f.shade.draw ?? f.draw), sg = sil.getContext("2d")!;
    sg.globalCompositeOperation = "source-in"; sg.fillStyle = "#fff"; sg.fillRect(0, 0, sil.width, sil.height);
    m.save();
    m.setTransform(ex, ey, -f.shade.lean * ppu, -f.shade.fall * ppu, ...(f.shade.at ?? [fx, fy]) as [number, number]);
    m.globalAlpha = f.shade.a; m.filter = "blur(3px)";
    m.drawImage(sil, box[0], box[1], box[2] - box[0], box[3] - box[1]);
    m.restore();
    for (const [u, width] of f.feet) {
      const [cx, cy] = at(u, 0), rx = (width / 2 / K) * ppu;
      m.save(); m.translate(cx, cy + 5); m.scale(1, 0.3);
      const gr = m.createRadialGradient(0, 0, 0, 0, 0, rx);
      gr.addColorStop(0, "rgba(255,255,255,1)"); gr.addColorStop(0.6, "rgba(255,255,255,0.95)"); gr.addColorStop(1, "rgba(255,255,255,0)");
      m.fillStyle = gr; m.fillRect(-rx, -rx, rx * 2, rx * 2); m.restore();
    }
  }
  return { map: new THREE.CanvasTexture(mask), viewProj: new THREE.Matrix4().multiplyMatrices(view.projectionMatrix, view.matrixWorldInverse) };
};
