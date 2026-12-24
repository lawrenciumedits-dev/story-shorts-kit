// Small toon kit: two-tone materials, painted textures, simple solids, upright character cards.
import * as THREE from "three";
import { NOINK, InkOptions } from "./engine/ink";

export type G = CanvasRenderingContext2D;
export type SetDef = {
  root: THREE.Group; cam: { pos: [number, number, number]; look: [number, number, number]; fov: number };
  sharp: [number, number]; cInf: number; fog?: [string, number, number]; ink: InkOptions; bloom: [number, number];
  grade: { contrast: number; sat: number; vig: number; shadow: [number, number, number]; light: [number, number, number]; vigTint: [number, number, number] };
};
export const rng = (seed: number) => () => { seed = (seed + 0x6d2b79f5) | 0; let t = Math.imul(seed ^ (seed >>> 15), 1 | seed); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };

export const canvasTex = (w: number, h: number, draw: (g: G) => void) => {
  const c = document.createElement("canvas"); c.width = Math.round(w); c.height = Math.round(h);
  draw(c.getContext("2d")!);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 16;
  return t;
};

/** shading ramp: index = dot(normal, light) mapped -1..1 */
const ramp = (steps: number[], smooth: boolean) => {
  const d = new Uint8Array(steps.length * 4);
  steps.forEach((v, i) => d.set([v, v, v, 255], i * 4));
  const t = new THREE.DataTexture(d, steps.length, 1);
  t.magFilter = t.minFilter = smooth ? THREE.LinearFilter : THREE.NearestFilter; t.needsUpdate = true;
  return t;
};
export const HARD = ramp([0, 0, 0, 0, 0, 0, 0, 0, 150, 255, 255, 255, 255, 255, 255, 255], false);
export const SOFT = ramp([0, 0, 0, 0, 0, 0, 0, 30, 110, 170, 205, 225, 240, 250, 255, 255], true);
let RAMP = HARD;
export const setRamp = (r: THREE.DataTexture) => { RAMP = r; };

export const toon = (color: string, map?: THREE.Texture | null, extra: Partial<THREE.MeshToonMaterialParameters> = {}) =>
  new THREE.MeshToonMaterial({ color, map: map ?? null, gradientMap: RAMP, ...extra });
export const flat = (color: string, map?: THREE.Texture | null, extra: Partial<THREE.MeshBasicMaterialParameters> = {}) =>
  new THREE.MeshBasicMaterial({ color, map: map ?? null, fog: false, ...extra });

export const mesh = (p: THREE.Object3D, geo: THREE.BufferGeometry, m: THREE.Material, x = 0, y = 0, z = 0, cast = true, recv = true) => {
  const o = new THREE.Mesh(geo, m); o.position.set(x, y, z); o.castShadow = cast; o.receiveShadow = recv; p.add(o); return o;
};
export const box = (p: THREE.Object3D, m: THREE.Material, w: number, h: number, d: number, x: number, y: number, z: number) => mesh(p, new THREE.BoxGeometry(w, h, d), m, x, y, z);
export const cyl = (p: THREE.Object3D, m: THREE.Material, r0: number, r1: number, h: number, x: number, y: number, z: number, seg = 40) => mesh(p, new THREE.CylinderGeometry(r0, r1, h, seg), m, x, y, z);
export const ball = (p: THREE.Object3D, m: THREE.Material, r: number, x: number, y: number, z: number) => mesh(p, new THREE.SphereGeometry(r, 28, 18), m, x, y, z);
// bevel stays ON (zero size): with bevelEnabled false this three build makes no front and back faces
export const ext = (p: THREE.Object3D, m: THREE.Material, shape: THREE.Shape, depth: number, x: number, y: number, z: number) =>
  mesh(p, new THREE.ExtrudeGeometry(shape, { depth, bevelEnabled: true, bevelSegments: 1, bevelSize: 0, bevelThickness: 0.0005, curveSegments: 40 }), m, x, y, z);
export const tube = (p: THREE.Object3D, m: THREE.Material, pts: [number, number, number][], r: number) =>
  mesh(p, new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts.map((v) => new THREE.Vector3(...v))), 60, r, 14, false), m);

export const softSprite = (rgb: string, a: number) => canvasTex(256, 256, (g) => {
  const gr = g.createRadialGradient(128, 128, 0, 128, 128, 128);
  gr.addColorStop(0, `rgba(${rgb},${a})`); gr.addColorStop(0.55, `rgba(${rgb},${a * 0.45})`); gr.addColorStop(1, `rgba(${rgb},0)`);
  g.fillStyle = gr; g.fillRect(0, 0, 256, 256);
});
/** contact darkening on a floor */
export const contact = (p: THREE.Object3D, x: number, y: number, z: number, w: number, d: number, a: number, rgb = "34,20,60") => {
  const m = mesh(p, new THREE.PlaneGeometry(w, d).rotateX(-Math.PI / 2), flat("#ffffff", softSprite(rgb, a), { transparent: true, depthWrite: false }), x, y, z, false, false);
  m.renderOrder = 1; return m;
};
export const glow = (p: THREE.Object3D, x: number, y: number, z: number, w: number, h: number, rgb: string, a: number, order = 5) => {
  const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: softSprite(rgb, a), transparent: true, depthWrite: false, fog: false, blending: THREE.AdditiveBlending }));
  s.position.set(x, y, z); s.scale.set(w, h, 1); s.renderOrder = order; p.add(s); return s;
};

/** metres per unit of the character drawings */
export const U = 0.00194;
/** an upright card turned to the camera. Drawing coordinates: origin = `foot`, y negative = up, 1 unit = U metres.
 *  Unlit so faces stay near-white; its silhouette casts a real shadow. `after` paints over the drawn pixels only. */
export const standee = (root: THREE.Object3D, camPos: [number, number, number], foot: [number, number, number], bounds: [number, number, number, number],
  draw: (g: G) => void, o: { face?: 1 | -1; cast?: boolean; order?: number; tint?: string; after?: (g: G, w: number, h: number) => void } = {}) => {
  const [x0, y0, x1, y1] = bounds, k = 2, face = o.face ?? 1;
  const tex = canvasTex((x1 - x0) * k, (y1 - y0) * k, (g) => {
    g.setTransform(k * face, 0, 0, k, -x0 * k, -y0 * k); draw(g);
    if (o.after) { g.setTransform(1, 0, 0, 1, 0, 0); g.globalCompositeOperation = "source-atop"; o.after(g, g.canvas.width, g.canvas.height); }
  });
  const grp = new THREE.Group(); grp.position.set(...foot);
  grp.rotation.y = Math.atan2(camPos[0] - foot[0], camPos[2] - foot[2]); root.add(grp);
  const m = mesh(grp, new THREE.PlaneGeometry((x1 - x0) * U, (y1 - y0) * U),
    flat(o.tint ?? "#ffffff", tex, { transparent: true, alphaTest: 0.35, shadowSide: THREE.DoubleSide }), ((x0 + x1) / 2) * U, -((y0 + y1) / 2) * U, 0, o.cast ?? true, false);
  m.renderOrder = o.order ?? 2; m.layers.set(NOINK);
  return grp;
};

/** crisp painted cast shadow on the floor from a card's own silhouette. Per metre of height it runs `kx` m toward screen
 *  right and `kz` m toward the camera (ground shadows of thin upright cards are otherwise slivers from a low camera). */
export const floorShadow = (root: THREE.Object3D, camPos: [number, number, number], foot: [number, number, number],
  bounds: [number, number, number, number], draw: (g: G) => void, kx: number, kz: number, color: string, alpha: number, face: 1 | -1 = 1) => {
  const [x0, y0, x1] = bounds, k = 1;
  const tex = canvasTex((x1 - x0) * k, -y0 * k, (g) => {
    g.setTransform(k * face, 0, 0, k, -x0 * k, -y0 * k); draw(g);
    g.setTransform(1, 0, 0, 1, 0, 0); g.globalCompositeOperation = "source-in"; g.fillStyle = color; g.fillRect(0, 0, g.canvas.width, g.canvas.height);
  });
  const a = Math.atan2(camPos[0] - foot[0], camPos[2] - foot[2]);
  const R = new THREE.Vector3(Math.cos(a), 0, -Math.sin(a)), F = new THREE.Vector3(Math.sin(a), 0, Math.cos(a));
  const H = -y0 * U, P = (lx: number, h: number) => new THREE.Vector3(foot[0], 0.008, foot[2]).addScaledVector(R, lx * U + kx * h).addScaledVector(F, kz * h);
  const geo = new THREE.BufferGeometry().setFromPoints([P(x0, H), P(x1, H), P(x0, 0), P(x1, 0)]);
  geo.setAttribute("uv", new THREE.Float32BufferAttribute([0, 1, 1, 1, 0, 0, 1, 0], 2));
  geo.setIndex([0, 2, 1, 2, 3, 1]);
  const m = mesh(root, geo, flat("#ffffff", tex, { transparent: true, opacity: alpha, depthWrite: false, side: THREE.DoubleSide }), 0, 0, 0, false, false);
  m.renderOrder = 0.9; m.layers.set(NOINK);
};

export type SunOpts = { from: [number, number, number]; color: string; k: number; sky: string; ground: string; amb: number; at?: [number, number, number]; span?: number };
/** sun with crisp shadows + coloured sky fill. k / amb are fractions of the albedo. */
export const sunRig = (root: THREE.Object3D, o: SunOpts) => {
  const at = o.at ?? [0, 0.5, -1], span = o.span ?? 7;
  const sun = new THREE.DirectionalLight(o.color, o.k * Math.PI);
  sun.position.set(at[0] + o.from[0] * 3, at[1] + o.from[1] * 3, at[2] + o.from[2] * 3); sun.target.position.set(...at);
  sun.castShadow = true; sun.shadow.mapSize.set(4096, 4096);
  const c = sun.shadow.camera; c.left = -span; c.right = span; c.top = span; c.bottom = -span; c.near = 0.5; c.far = 60; c.updateProjectionMatrix();
  sun.shadow.bias = -0.0003; sun.shadow.normalBias = 0.015; sun.shadow.radius = 1.6;
  root.add(sun, sun.target, new THREE.HemisphereLight(o.sky, o.ground, o.amb * Math.PI));
};
