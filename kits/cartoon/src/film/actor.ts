// One character card in the night world: repainted only when pose or light changes; lit by direction and colour; throws real shadows on floor and wall.
import * as THREE from "three";
import { G, RIM } from "../cine/figures";
import { NOINK } from "../toon/engine/ink";
import { BOX, Pose, drawPose, headOf } from "./cast";
import { ActorState, Lit, V3, Veil } from "./types";
export const FOGCOL = "#f6e6cf";

export const K = 0.95 / 489.5;
export type { ActorState };
export const QUALITY = { k: 1 }; // drawing sharpness, raised for the final
/** card transform, shared by drawing, callouts and checks */
export const place = (o: THREE.Object3D, a: ActorState, cam: THREE.Vector3) => {
  o.position.set(a.x, a.y ?? 0.012, a.z);
  o.rotation.set(a.pitch ?? 0, a.yaw ?? Math.atan2(cam.x - a.x, cam.z - a.z) * (a.bill ?? 0.9), a.rz ?? 0, "YXZ");
  o.scale.setScalar(a.s ?? 1); o.updateMatrix();
};
/** a flat place that can catch a character's shadow: the floor (axis y) or a back wall (axis z), with an optional window of [min, max] for the other two axes */
export type Plane = { axis: "y" | "z"; at: number; k: number; col?: string; soft?: number; u?: [number, number]; v?: [number, number] };
export type ShadowRig = { light: V3; planes: Plane[] };
const SV = `varying vec2 vUv; varying vec4 vW; void main(){ vUv = uv; vec4 w = modelMatrix * vec4(position, 1.0); vW = w; gl_Position = projectionMatrix * viewMatrix * w; }`;
const SF = `uniform sampler2D map; uniform vec3 col; uniform float k; uniform vec2 texel; uniform float axisY; uniform vec4 lim; varying vec2 vUv; varying vec4 vW;
void main(){ if (vW.w <= 0.0) discard; vec3 p = vW.xyz / vW.w; vec2 q = axisY > 0.5 ? p.xz : p.xy; if (q.x < lim.x || q.x > lim.y || q.y < lim.z || q.y > lim.w) discard;
  float a = 0.0; for (int i = -2; i <= 2; i++) for (int j = -2; j <= 2; j++) a += texture2D(map, vUv + vec2(float(i), float(j)) * texel).a; a /= 25.0;
  if (a < 0.01) discard; gl_FragColor = vec4(col, a * k); }`;
const LIGHT0: Lit = { from: -1, key: "#fff2dc", shade: "#8a78d8", rim: "rgba(255,190,92,0.95)" };

export class Actor {
  card: THREE.Mesh; canvas: HTMLCanvasElement; box: [number, number, number, number]; key = ""; shadows: THREE.Mesh[] = [];
  private g: G; private a: HTMLCanvasElement; private ga: G; private c: HTMLCanvasElement; private gc: G; private tex: THREE.CanvasTexture; private res: number;
  constructor(private scene: THREE.Scene, public kind: Pose["kind"], public mirror: boolean, lo = 1) {
    const b = BOX[kind]; this.box = mirror ? [-b[2], b[1], -b[0], b[3]] : b;
    const res = this.res = 1.6 * QUALITY.k * lo, box = this.box, w = Math.round((box[2] - box[0]) * res), h = Math.round((box[3] - box[1]) * res);
    const mk = () => { const c = document.createElement("canvas"); c.width = w; c.height = h; return c; };
    this.canvas = mk(); this.a = mk(); this.c = mk();
    this.g = this.canvas.getContext("2d")!; this.ga = this.a.getContext("2d", { willReadFrequently: true })!; this.gc = this.c.getContext("2d")!;
    const t = this.tex = new THREE.CanvasTexture(this.canvas); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; t.generateMipmaps = true; t.minFilter = THREE.LinearMipmapLinearFilter;
    const geo = new THREE.PlaneGeometry((box[2] - box[0]) * K, (box[3] - box[1]) * K); geo.translate(((box[0] + box[2]) / 2) * K, (-(box[1] + box[3]) / 2) * K, 0);
    this.card = new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ map: t, transparent: true, alphaTest: 0.3, side: THREE.DoubleSide, fog: true }));
    this.card.layers.set(NOINK); this.card.matrixAutoUpdate = false; this.card.renderOrder = 2; scene.add(this.card);
  }
  show(on: boolean) { this.card.visible = on; if (!on) this.shadows.forEach((s) => (s.visible = false)); }
  /** the card seen from the lamp, laid onto each plane */
  cast(rig: ShadowRig, k: number) {
    rig.planes.forEach((p, i) => {
      let m = this.shadows[i];
      if (!m) { m = this.shadows[i] = new THREE.Mesh(this.card.geometry, new THREE.ShaderMaterial({ vertexShader: SV, fragmentShader: SF, transparent: true, depthWrite: false, side: THREE.DoubleSide,
        uniforms: { map: { value: this.tex }, col: { value: new THREE.Color() }, k: { value: 1 }, texel: { value: new THREE.Vector2() }, axisY: { value: 0 }, lim: { value: new THREE.Vector4() } } }));
        m.layers.set(NOINK); m.matrixAutoUpdate = false; m.frustumCulled = false; m.renderOrder = 0.9; this.scene.add(m); }
      m.visible = k > 0;
      const u = (m.material as THREE.ShaderMaterial).uniforms, L = rig.light, n = p.axis === "y" ? [0, 1, 0] : [0, 0, 1], d = -(p.at + 0.006), nl = n[0] * L[0] + n[1] * L[1] + n[2] * L[2] + d, N = [...n, d], l4 = [...L, 1];
      const e: number[] = []; for (let r = 0; r < 4; r++) for (let c = 0; c < 4; c++) e.push((r === c ? nl : 0) - l4[r] * N[c]);
      m.matrix.set(...(e as [number, number, number, number, number, number, number, number, number, number, number, number, number, number, number, number])).multiply(this.card.matrix); m.matrixWorldNeedsUpdate = true;
      (u.col.value as THREE.Color).set(p.col ?? "#0d0636"); u.k.value = p.k * k; u.axisY.value = p.axis === "y" ? 1 : 0; const s = (p.soft ?? 3) * this.res; (u.texel.value as THREE.Vector2).set(s / this.canvas.width, s / this.canvas.height);
      const U = p.u ?? [-99, 99], V = p.v ?? [-99, 99]; (u.lim.value as THREE.Vector4).set(U[0], U[1], V[0], V[1]);
    });
  }
  paint(pose: Pose, lit: Lit = LIGHT0, veil?: Veil) {
    (this.card.material as THREE.MeshBasicMaterial).alphaTest = veil?.blur || veil?.fade ? 0.02 : 0.3;
    const key = JSON.stringify([pose, lit, veil], (_, v) => (typeof v === "number" ? Math.round(v * 100) / 100 : v)); if (key === this.key) return; this.key = key;
    const { g, ga, gc, res, box } = this, { width: w, height: h } = this.canvas, side = lit.from >= 0 ? 1 : -1;
    // 1. the drawing itself, rim line on the side the light comes from
    RIM.col = lit.rim; RIM.x = -side * (this.mirror ? -1 : 1); RIM.y = 0.8;
    ga.setTransform(1, 0, 0, 1, 0, 0); ga.clearRect(0, 0, w, h); ga.setTransform(res, 0, 0, res, -box[0] * res, -box[1] * res);
    ga.save(); if (this.mirror) ga.scale(-1, 1); drawPose(ga, pose); ga.restore();
    // a drawing that touches the edge of its card would be sliced flat there
    const edge = (x: number, y: number, W: number, H: number) => { const d = ga.getImageData(x, y, W, H).data; let m = 0; for (let i = 3; i < d.length; i += 4) if (d[i] > 40) m++; return m; };
    for (const [n, m] of [["top", edge(0, 0, w, 1)], ["left", edge(0, 0, 1, h)], ["right", edge(w - 1, 0, 1, h)], ["bottom", edge(0, h - 1, w, 1)]] as const) if (m) console.log(`CHK|{"sliced":"${pose.kind}","side":"${n}","shot":"${(globalThis as unknown as { __shot?: string }).__shot ?? ""}"}`);
    // 2. one crisp shade shape on the side away from the light (multiplied, so ink stays ink)
    gc.setTransform(1, 0, 0, 1, 0, 0); gc.globalCompositeOperation = "copy"; gc.fillStyle = lit.shade; gc.fillRect(0, 0, w, h);
    gc.globalCompositeOperation = "destination-out"; gc.drawImage(this.a, side * 46 * res, 8 * res);
    // 3. together: coloured light across the body, shade shape, cut to the drawing
    g.setTransform(1, 0, 0, 1, 0, 0); g.globalCompositeOperation = "copy"; g.drawImage(this.a, 0, 0);
    // the half see-through edge pixels get the outline's own colour underneath first; "multiply" over nothing would leave them white, and a white edge sparkles where two people overlap
    g.globalCompositeOperation = "destination-over"; for (const [ex, ey] of [[2, 0], [-2, 0], [0, 2], [0, -2], [1.4, 1.4], [-1.4, 1.4], [1.4, -1.4], [-1.4, -1.4]]) g.drawImage(this.a, ex, ey);
    g.globalCompositeOperation = "multiply";
    const x0 = side > 0 ? w * 0.72 : w * 0.28, x1 = side > 0 ? w * 0.2 : w * 0.8, gr = g.createLinearGradient(x0, 0, x1, h * 0.12);
    gr.addColorStop(0, lit.key); gr.addColorStop(0.5, lit.tint ?? lit.key); gr.addColorStop(1, lit.shade); g.fillStyle = gr; g.fillRect(0, 0, w, h);
    g.globalAlpha = 0.8; g.drawImage(this.c, 0, 0); g.globalAlpha = 1;
    g.globalCompositeOperation = "destination-in"; g.drawImage(this.a, 0, 0); g.globalCompositeOperation = "source-over";
    if (veil) { // a dark shape in the fog: one flat colour that melts into the white toward the head
      const hd = headOf(pose), y1 = (hd.c[1] - box[1]) * res;
      if (veil.blur) { gc.setTransform(1, 0, 0, 1, 0, 0); gc.globalCompositeOperation = "copy"; gc.filter = `blur(${veil.blur * res}px)`; gc.drawImage(this.canvas, 0, 0); gc.filter = "none"; g.globalCompositeOperation = "copy"; g.drawImage(this.c, 0, 0); }
      g.globalCompositeOperation = "source-atop"; g.globalAlpha = veil.k; g.fillStyle = veil.col; g.fillRect(0, 0, w, h); g.globalAlpha = 1;
      if (veil.fade) { const m = g.createLinearGradient(0, y1 + 130 * res, 0, y1 + 520 * res); for (const [q, v] of [[0, 1], [0.12, 0.985], [0.3, 0.92], [0.5, 0.74], [0.7, 0.42], [0.86, 0.14], [1, 0]]) m.addColorStop(q, FOGCOL + Math.round(v * veil.fade * 255).toString(16).padStart(2, "0")); g.globalCompositeOperation = "destination-out"; g.fillStyle = m; g.fillRect(0, 0, w, h); }
      g.globalCompositeOperation = "source-over";
    }
    this.tex.needsUpdate = true;
  }
}
