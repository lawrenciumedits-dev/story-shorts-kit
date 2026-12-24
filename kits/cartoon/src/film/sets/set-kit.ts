// Shared by the road files: palette, textures with words, instanced repeats.
import * as THREE from "three";
import { G, canvasTex, rng } from "../../toon/kit";
import { NOINK } from "../../toon/engine/ink";

export type Kind = "day" | "night";
/** everything beside the road repeats with this period; the big landmarks with three times it */
export const P = 30, BIG = 90;
export const mod = (a: number, m: number) => ((a % m) + m) % m;
export const TAU = Math.PI * 2;

const DAY = {
  sky: ["#ffd9a0", "#fbb98a", "#e59a9c"], fog: ["#f8c193", 14, 110] as [string, number, number],
  road: "#a98285", roadLight: "rgba(255,226,200,0.20)", roadDark: "rgba(84,50,90,0.22)", paint: "rgba(255,240,210,0.78)",
  dirt: "#cf9468", verge: "#dca54e", vergeA: "rgba(255,220,120,0.55)", vergeB: "rgba(178,116,52,0.40)", vergeC: "rgba(140,148,64,0.40)",
  paddock: ["#d9a84c", "#c99a44", "#e6bd62", "#a9a454", "#c47f4a", "#e0b255"], furrow: "rgba(120,74,42,0.30)",
  tuft: ["#f2bf52", "#d9993e", "#b9a24a", "#f7d477"], bush: ["#8a9a45", "#a8ab50", "#6f853d"],
  petals: ["#ff5a6e", "#fff1d8", "#b77bff", "#ffd23a"], stone: ["#cfae98", "#a88a86", "#e4c8a8"],
  trunk: "#f1dcc2", branch: "#dcc0a6", crown: ["#8a9a45", "#a3a84d", "#6c8440", "#7f9a58"], wattle: "#f2b52e", redgum: "#c9583a",
  post: "#8a5a40", postTop: "#b98259", wire: "#6a4a50", pole: "#7a4e3a", cross: "#8f6047", insul: "#7fd0c8",
  hay: "#f0bd48", hayDark: "#c98f30",
  wall: "#f6e3c2", roof: "#c4563a", roofDark: "#a14330", trim: "#fff6e4", door: "#4f7fc0", window: "#8fb8e8", tank: "#8fb0bd", tankDark: "#66838f", metal: "#d8d2cc",
  hill: ["#b07f86", "#b58c9a", "#c09aa4"], hillLow: ["#dfa184", "#eab08c", "#f4bd92"],
  cloud: ["#fff0d2", "#f2ac9c", "#b2708a"],
};
export type Pal = typeof DAY;
const NIGHTP: Pal = {
  sky: ["#4a37a8", "#24209a", "#0b0c48"], fog: ["#3f309e", 16, 112],
  road: "#534a9e", roadLight: "rgba(160,170,255,0.20)", roadDark: "rgba(22,8,70,0.30)", paint: "rgba(214,222,255,0.80)",
  dirt: "#6b4c96", verge: "#3d5592", vergeA: "rgba(90,170,190,0.45)", vergeB: "rgba(80,40,140,0.45)", vergeC: "rgba(40,110,130,0.45)",
  paddock: ["#3a5290", "#46489a", "#2f6288", "#54438e", "#365a98", "#424c96"], furrow: "rgba(20,8,70,0.35)",
  tuft: ["#59a0b4", "#6a70c8", "#43849c", "#8a86dc"], bush: ["#2f7a80", "#3b8a8c", "#3a5c94"],
  petals: ["#ff7ab0", "#cfe4ff", "#c494ff", "#ffd86a"], stone: ["#8a80c4", "#685ca8", "#a49ad8"],
  trunk: "#c2bcf0", branch: "#9c94d4", crown: ["#2e6e88", "#38819a", "#2b5c86", "#44749c"], wattle: "#b99a54", redgum: "#8e4484",
  post: "#6c4a84", postTop: "#9a70a8", wire: "#8c84cc", pole: "#5a4084", cross: "#6e509a", insul: "#8fe8e0",
  hay: "#b08a78", hayDark: "#80607c",
  wall: "#8c7ed0", roof: "#92408a", roofDark: "#722f78", trim: "#c6c0f4", door: "#3f4aa8", window: "#ffd070", tank: "#5c7cb4", tankDark: "#425a94", metal: "#a8acdc",
  hill: ["#2c2680", "#342e94", "#4038a8"], hillLow: ["#40309a", "#46349e", "#4c38a4"],
  cloud: ["#7260c4", "#4c40a4", "#362c8c"],
};
export const PAL: Record<Kind, Pal> = { day: DAY, night: NIGHTP };

export const noink = <T extends THREE.Object3D>(o: T) => { o.layers.set(NOINK); return o; };
export const group = (p: THREE.Object3D, x = 0, y = 0, z = 0) => { const g = new THREE.Group(); g.position.set(x, y, z); p.add(g); return g; };
export const wrapTex = (t: THREE.Texture, x = 1, y = 1) => { t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(x, y); return t; };

export const FONT = '"Pop", "Arial Black", Arial';
export const say = (g: G, s: string, x: number, y: number, px: number, col: string, max: number, edge?: string) => {
  g.font = `900 ${px}px ${FONT}`; g.textAlign = "center"; g.textBaseline = "middle"; g.lineJoin = "round";
  if (edge) { g.strokeStyle = edge; g.lineWidth = px * 0.2; g.strokeText(s, x, y, max); }
  g.fillStyle = col; g.fillText(s, x, y, max);
};
/** a canvas texture that is painted again once the font is there */
export const words = (w: number, h: number, draw: (g: G) => void, list: (() => void)[]) => {
  const t = canvasTex(w, h, draw), c = t.image as HTMLCanvasElement;
  list.push(() => { const g = c.getContext("2d")!; g.clearRect(0, 0, w, h); draw(g); t.needsUpdate = true; });
  return t;
};
export const speck = (g: G, r: () => number, w: number, h: number, n: number, c: string, s: number) => {
  g.fillStyle = c; for (let i = 0; i < n; i++) { g.beginPath(); g.ellipse(r() * w, r() * h, s * (0.4 + r()), s * (0.3 + r() * 0.6), r() * 3, 0, 7); g.fill(); }
};
/** draw something again one texture width to each side, so it tiles */
export const tiled = (w: number, h: number, x: number, y: number, draw: (x: number, y: number) => void) => { for (const dx of [-w, 0, w]) for (const dy of [-h, 0, h]) draw(x + dx, y + dy); };

export const mat4 = (x: number, y: number, z: number, sx = 1, sy = sx, sz = sx, rx = 0, ry = 0, rz = 0) =>
  new THREE.Matrix4().compose(new THREE.Vector3(x, y, z), new THREE.Quaternion().setFromEuler(new THREE.Euler(rx, ry, rz, "YXZ")), new THREE.Vector3(sx, sy, sz));

/** several small geometries as one (positions and normals only) */
export const merge = (list: THREE.BufferGeometry[]) => {
  const pos: number[] = [], nor: number[] = [];
  for (const g0 of list) { const g = g0.index ? g0.toNonIndexed() : g0; pos.push(...(g.attributes.position.array as Float32Array)); nor.push(...(g.attributes.normal.array as Float32Array)); }
  const out = new THREE.BufferGeometry();
  out.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3)); out.setAttribute("normal", new THREE.Float32BufferAttribute(nor, 3));
  return out;
};

/** hide: "solid" goes only for the camp; "plant" also makes room for seats and signs */
type Opt = { ink?: boolean; cast?: boolean; recv?: boolean; hide?: "solid" | "plant" | false };
/** a range of world x to empty; plants = only the plants in front of z -2.35, otherwise everything marked */
export type Span = { x0: number; x1: number; plants?: boolean };
type Item = { geo: THREE.BufferGeometry; mat: THREE.Material; o: Opt; ms: THREE.Matrix4[] };
/** collect one period of things, then build them as instanced meshes repeated along x */
export class Repeat {
  private items = new Map<string, Item>();
  private hidden: { mesh: THREE.InstancedMesh; ms: THREE.Matrix4[]; plant: boolean }[] = [];
  private copies = [-5, -4, -3, -2, -1, 0, 1, 2, 3]; // at least 120 m each way at every offset
  constructor(public root: THREE.Group) {}
  add(geo: THREE.BufferGeometry, mat: THREE.Material, m: THREE.Matrix4, o: Opt = {}) {
    const key = `${geo.uuid}|${mat.uuid}|${o.ink ?? true}|${o.cast ?? true}|${o.recv ?? true}|${o.hide || ""}`;
    let it = this.items.get(key); if (!it) this.items.set(key, (it = { geo, mat, o, ms: [] }));
    it.ms.push(m);
  }
  build() {
    this.items.forEach(({ geo, mat, o, ms }) => {
      const all = this.copies.flatMap((c) => ms.map((m) => m.clone().premultiply(new THREE.Matrix4().makeTranslation(c * P, 0, 0))));
      const im = new THREE.InstancedMesh(geo, mat, all.length);
      all.forEach((m, i) => im.setMatrixAt(i, m));
      im.castShadow = o.cast ?? true; im.receiveShadow = o.recv ?? true; im.frustumCulled = false;
      if (o.ink === false) noink(im);
      this.root.add(im);
      if (o.hide) this.hidden.push({ mesh: im, ms: all, plant: o.hide === "plant" });
    });
  }
  /** things marked `hide` vanish inside these ranges */
  clear(spans: Span[], off: number) {
    const zero = new THREE.Matrix4().makeScale(0, 0, 0);
    for (const h of this.hidden) {
      h.ms.forEach((m, i) => {
        const x = m.elements[12] + off, z = m.elements[14];
        h.mesh.setMatrixAt(i, spans.some((q) => x > q.x0 && x < q.x1 && (!q.plants || (h.plant && z > -2.35))) ? zero : m);
      });
      h.mesh.instanceMatrix.needsUpdate = true;
    }
  }
}
export { rng, canvasTex };
