// Drawn things that are not on a character's card. Units like the figures (K metres each), origin in the middle, y negative = up.
// A new prop = one entry in KINDS; a shot uses it with props: [{ kind, x, y, z, k }].
import * as THREE from "three";
import { G, INK, disc, line, smooth, solid } from "../cine/figures";
import { CARD_LAYER } from "../real/pipeline";
import { K } from "./actor";
import { Prop } from "./types";
const rnd = (n: number) => { const x = Math.sin(n * 127.1 + 11.7) * 43758.5; return x - Math.floor(x); };
const E = (x: number) => 1 - (1 - Math.min(1, Math.max(0, x))) ** 3;
const puffs = (g: G, k: number, seed: number, r: number, c: string, h: string, n = 7) => { // a cloud of round puffs, k = age 0..1
  const at = Array.from({ length: n }, (_, i) => { const q = (i / n) * 6.28 + rnd(seed) * 6, d = r * E(k * 1.4) * (0.55 + 0.5 * rnd(seed + i)); return [Math.cos(q) * d, Math.sin(q) * d * 0.8 - r * 0.3 * k, r * (0.34 + 0.3 * rnd(seed + i * 3)) * (0.5 + 0.7 * E(k * 1.6))]; }).concat([[0, -r * 0.3 * k, r * 0.55]]);
  for (const [x, y, s] of at) disc(g, x, y, s + 6, INK); for (const [x, y, s] of at) disc(g, x, y, s, c); for (const [x, y, s] of at) disc(g, x - s * 0.22, y - s * 0.25, s * 0.55, h);
};
type Spec = { box: [number, number]; res?: number; draw: (g: G, p: Prop) => void };
export const KINDS: Record<string, Spec> = {
  /** soft see-through sand dust, k = age 0..1 */
  dust: { box: [300, 220], draw: (g, p) => { const k = p.k ?? 0, sd = p.seed ?? 1; for (let i = 0; i < 15; i++) { const q = rnd(sd + i) * 6.28, d = 170 * E(k * 1.4) * (0.4 + 0.6 * rnd(sd + i * 3)), x = Math.cos(q) * d, y = -Math.abs(Math.sin(q)) * d * 0.75 + 40, r = 34 + 60 * rnd(sd + i * 5) * (0.5 + k), f = g.createRadialGradient(x, y, 0, x, y, r); f.addColorStop(0, `rgba(240,214,164,${0.5 * (1 - k * 0.6)})`); f.addColorStop(1, "rgba(240,214,164,0)"); g.fillStyle = f; g.fillRect(x - r, y - r, 2 * r, 2 * r); }
    for (let i = 0; i < 22; i++) { const q = 3.3 + rnd(sd + i * 7) * 2.8, d = 220 * E(k * 1.6) * (0.3 + 0.7 * rnd(sd + i * 11)); disc(g, Math.cos(q) * d, Math.sin(q) * d * 0.8 + 50, 3 + 5 * rnd(sd + i), "#d9b272", 0); } } },
  /** a full sandbag to sit on */
  sack: { box: [230, 110], draw: (g) => { const p = () => smooth(g, [[-186, 40], [-196, -20], [-120, -56], [0, -48], [120, -58], [194, -22], [188, 42], [100, 58], [-100, 58]]); solid(g, p, "#c9a468", 12, () => { for (let i = -10; i < 11; i++) { line(g, [[i * 22, -70], [i * 22 + 10, 70]], 3, "rgba(90,60,30,0.3)"); } for (let i = -3; i < 4; i++) line(g, [[-210, i * 18], [210, i * 18 + 6]], 3, "rgba(90,60,30,0.3)"); }); line(g, [[-150, -34], [-60, -40], [40, -34]], 9, "#ecd09a"); } },
  /** k = age 0..1 */
  smoke: { box: [230, 230], draw: (g, p) => puffs(g, p.k ?? 0, p.seed ?? 1, 110, "#e9e4ee", "#ffffff") },
};
class Card {
  mesh: THREE.Mesh; private c = document.createElement("canvas"); private tex: THREE.CanvasTexture; private key = "";
  constructor(scene: THREE.Scene, private spec: Spec, q: number) {
    const [w, h] = spec.box, r = (spec.res ?? 1.4) * q; this.c.width = 2 * w * r; this.c.height = 2 * h * r;
    this.tex = new THREE.CanvasTexture(this.c); this.tex.colorSpace = THREE.SRGBColorSpace; this.tex.anisotropy = 8;
    this.mesh = new THREE.Mesh(new THREE.PlaneGeometry(2 * w * K, 2 * h * K), new THREE.MeshBasicMaterial({ map: this.tex, transparent: true, alphaTest: 0.02, side: THREE.DoubleSide }));
    if (spec === KINDS.dust) (this.mesh.material as THREE.Material).depthWrite = false; // soft clouds never cut each other; showProps gives them one fixed order
    this.mesh.layers.set(CARD_LAYER); scene.add(this.mesh);
  }
  set(p: Prop, cam: THREE.Vector3) {
    const { w, h } = { w: this.c.width, h: this.c.height }, [bw] = this.spec.box, key = `${(p.k ?? 0).toFixed(3)}|${p.seed}`;
    if (key !== this.key) { this.key = key; const g = this.c.getContext("2d")!, r = w / 2 / bw; g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = 1; g.clearRect(0, 0, w, h); g.setTransform(r, 0, 0, r, w / 2, h / 2); g.save(); this.spec.draw(g, p); g.restore(); this.tex.needsUpdate = true; }
    const m = this.mesh, s = p.s ?? 1;
    m.position.set(p.x, p.y, p.z); m.rotation.set(0, p.yaw ?? Math.atan2(cam.x - p.x, cam.z - p.z), p.rz ?? 0, "YXZ"); m.scale.setScalar(s);
    (m.material as THREE.MeshBasicMaterial).opacity = (p.a ?? 1) * (/smoke/.test(p.kind) ? Math.max(0, 1 - Math.max(0, ((p.k ?? 0) - 0.45) / 0.55)) : 1); m.visible = true;
  }
}
const pools = new WeakMap<THREE.Scene, Map<string, Card>>();
export const showProps = (scene: THREE.Scene, list: Prop[], cam: THREE.Vector3, q: number) => {
  let pool = pools.get(scene); if (!pool) pools.set(scene, (pool = new Map())); pool.forEach((c) => (c.mesh.visible = false));
  list.forEach((p, i) => { const key = `${p.kind}:${p.id ?? i}`; let c = pool!.get(key); if (!c) { if (!KINDS[p.kind]) throw new Error("no prop kind " + p.kind); pool!.set(key, (c = new Card(scene, KINDS[p.kind], q))); } c.set(p, cam); if (p.kind === "dust") c.mesh.renderOrder = 10 + i; });
};
