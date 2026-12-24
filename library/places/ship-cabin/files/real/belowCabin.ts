import * as THREE from "three";
import { put, box, cyl, rod, softTex } from "../../../../real/scene";
import { woodMaps } from "../../../../real/textures";
import { CARD_LAYER } from "../../../../real/pipeline";
import { tex, std, bake, extrude, V3 } from "./seaUtil";
import { boards, wbox, barrel, coil, ropeMat, addBlend } from "./belowKit";
export const BELOW = {
  lamp: [0, 2.0, -0.5] as V3, porthole: [-0.5, 1.5, -2.3] as V3, hatch: [1.15, 2.5, -1.12] as V3, stairFoot: [1.15, 0, -0.55] as V3,
  bunk: [-1.7, 0.6, -1.2] as V3, chest: [-0.65, 0.45, -1.8] as V3, barrels: [0.2, 0.8, -1.95] as V3, rope: [-1.0, 0.1, -0.85] as V3,
};
const HOLE = { x0: 0.65, x1: 1.65, z0: -1.62, z1: -0.62 }, CEIL = 2.5, BACK = -2.3, FRONT = 7;
const smooth = (a: number, b: number, x: number) => { const t = Math.max(0, Math.min(1, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
const wall = (y: number, z: number) => (2.1 + 1.7 * smooth(0.4, 5.5, z)) * (1 + 0.17 * Math.sin((Math.min(1, y / CEIL) * Math.PI) / 2));
const backZ = (x: number) => BACK - 0.22 * Math.max(0, 1 - (x / 2.5) ** 2);
const grid = (nu: number, nv: number, f: (u: number, v: number) => [V3, [number, number]], flip = false) => {
  const pos: number[] = [], uv: number[] = [], idx: number[] = [];
  for (let j = 0; j <= nv; j++) for (let i = 0; i <= nu; i++) { const [p, t] = f(i / nu, j / nv); pos.push(...p); uv.push(...t); }
  for (let j = 0; j < nv; j++) for (let i = 0; i < nu; i++) {
    const a = j * (nu + 1) + i, b = a + 1, c = a + nu + 1, d = c + 1;
    if (flip) idx.push(a, c, b, b, c, d); else idx.push(a, b, c, b, d, c);
  }
  const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute("uv", new THREE.Float32BufferAttribute(uv, 2));
  g.setIndex(idx); g.computeVertexNormals(); return g;
};
export const buildCabin = () => {
  const root = new THREE.Group();
  const grain = woodMaps(901, [220, 200, 175], 512);
  const wallTex = boards(31, [150, 100, 62], 10), floorTex = boards(57, [158, 118, 80], 7), deckTex = boards(73, [120, 80, 52], 6);
  const wallM = std("#ffffff", { map: wallTex, bumpMap: wallTex, bumpScale: 1.2, roughness: 0.75 });
  const backM = std("#d9cbbd", { map: wallTex, bumpMap: wallTex, bumpScale: 1.2, roughness: 0.8 });
  const floorM = std("#ffffff", { map: floorTex, bumpMap: floorTex, bumpScale: 1.2, roughness: 0.62 });
  const deckM = std("#b8a290", { map: deckTex, bumpMap: deckTex, bumpScale: 1, roughness: 0.85, emissive: "#2a1a16", emissiveMap: deckTex });
  const rib = std("#80533a", { map: grain.map, normalMap: grain.normalMap, roughness: 0.65, emissive: "#180d0a", emissiveMap: grain.map });
  const dark = std("#5b3824", { map: grain.map, normalMap: grain.normalMap, roughness: 0.6 });
  const pale = std("#b98c5e", { map: grain.map, normalMap: grain.normalMap, roughness: 0.6 });
  const iron = std("#2b2b33", { metalness: 0.7, roughness: 0.42 });
  const brass = std("#d9a441", { metalness: 0.9, roughness: 0.3, emissive: "#2a1a03" });
  const rope = ropeMat();
  put(root, grid(2, 2, (u, v) => { const x = -4.6 + 9.2 * u, z = BACK - 0.3 + (FRONT - BACK + 0.3) * v; return [[x, 0, z], [z / 2.6, x / 1.25]]; }, true), floorM, [0, 0, 0], { cast: false });
  for (const s of [-1, 1]) put(root, grid(60, 14, (u, v) => {
    const z = BACK - 0.35 + (FRONT - BACK + 0.35) * u, y = v * (CEIL + 0.02);
    return [[s * wall(y, z), y, z], [z / 2.4, y / 2.1]];
  }, s > 0), wallM, [0, 0, 0], { cast: false });
  put(root, grid(30, 4, (u, v) => { const x = -2.75 + 5.5 * u, y = v * (CEIL + 0.02); return [[x, y, backZ(x)], [x / 2.3 + 0.4, y / 2.05]]; }), backM, [0, 0, 0], { cast: false });
  for (const z of [-1.75, -0.35, 1.15, 2.7, 4.3]) for (const s of [-1, 1]) for (let i = 0; i < 7; i++) {
    const y0 = (i / 7) * CEIL, y1 = ((i + 1) / 7) * CEIL, a = new THREE.Vector2(s * (wall(y0, z) - 0.05), y0), b = new THREE.Vector2(s * (wall(y1, z) - 0.05), y1), d = b.clone().sub(a);
    wbox(root, rib, 0.13, d.length() + 0.03, 0.13, [(a.x + b.x) / 2, (a.y + b.y) / 2, z], { rz: -Math.atan2(d.x, d.y), tile: 0.7 });
  }
  for (const x of [-1.55, 0.55, 1.75]) wbox(root, rib, 0.11, CEIL, 0.09, [x, CEIL / 2, backZ(x) + 0.04], { tile: 0.7 });
  wbox(root, dark, 5.2, 0.12, 0.1, [0, 0.06, BACK - 0.14], { tile: 0.8 });
  const deck = (x0: number, x1: number, z0: number, z1: number) => wbox(root, deckM, x1 - x0, 0.09, z1 - z0, [(x0 + x1) / 2, CEIL + 0.045, (z0 + z1) / 2], { tile: 1.3, cast: false });
  deck(-4.7, HOLE.x0, BACK - 0.4, FRONT); deck(HOLE.x1, 4.7, BACK - 0.4, FRONT); deck(HOLE.x0, HOLE.x1, BACK - 0.4, HOLE.z0); deck(HOLE.x0, HOLE.x1, HOLE.z1, FRONT);
  for (const z of [-1.93, -0.52, 0.85, 2.3, 3.75, 5.2]) wbox(root, rib, 2 * wall(CEIL, z), 0.16, 0.14, [0, CEIL - 0.07, z], { tile: 0.9 });
  const mx = (HOLE.x0 + HOLE.x1) / 2, mz = (HOLE.z0 + HOLE.z1) / 2;
  for (const [w, d, x, z] of [[1.16, 0.08, mx, HOLE.z0 - 0.04], [1.16, 0.08, mx, HOLE.z1 + 0.04], [0.08, 1.0, HOLE.x0 - 0.04, mz], [0.08, 1.0, HOLE.x1 + 0.04, mz]] as const) wbox(root, pale, w, 0.3, d, [x, CEIL + 0.13, z], { tile: 0.7 });
  const lid = new THREE.Group(); lid.position.set(mx, CEIL + 0.3, HOLE.z0 - 0.07); lid.rotation.x = -2.0; root.add(lid);
  for (let i = 0; i < 5; i++) wbox(lid, dark, 1.14, 0.06, 0.19, [0, 0, 0.1 + i * 0.197], { tile: 0.7 });
  for (const x of [-0.36, 0.36]) box(lid, iron, 0.07, 0.08, 0.95, [x, -0.01, 0.49]);
  const n = 9, sx0 = HOLE.x0 + 0.1, sx1 = HOLE.x1 - 0.1, foot = -0.52, top = HOLE.z0 + 0.02;
  for (let i = 1; i <= n; i++) { const k = i / n; wbox(root, pale, sx1 - sx0, 0.055, 0.19, [mx, k * CEIL - 0.03, foot + (top - foot) * (k - 0.06)], { tile: 0.7 }); }
  const len = Math.hypot(CEIL + 0.1, foot - top), tilt = -Math.atan2(foot - top, CEIL + 0.1);
  for (const x of [sx0 - 0.02, sx1 + 0.02]) wbox(root, dark, 0.07, len, 0.2, [x, (CEIL + 0.1) / 2 - 0.05, (foot + top) / 2 + 0.03], { rx: tilt, tile: 0.7 });
  for (const x of [sx0 - 0.02, sx1 + 0.02]) rod(root, rope, [x, 0.75, foot - 0.02], [x, 2.62, top + 0.06], 0.017);
  for (const x of [-2.12, -1.38]) for (const z of [-2.08, -0.25]) { wbox(root, dark, 0.09, 1.0, 0.09, [x, 0.5, z], { tile: 0.5 }); put(root, new THREE.SphereGeometry(0.06, 14, 10), brass, [x, 1.03, z]); }
  wbox(root, pale, 0.07, 0.26, 1.85, [-1.38, 0.34, -1.165], { tile: 0.7 }); wbox(root, dark, 0.74, 0.08, 1.85, [-1.75, 0.28, -1.165], { tile: 0.7 });
  box(root, std("#d9cdae", { roughness: 1 }), 0.72, 0.14, 1.8, [-1.75, 0.39, -1.165]);
  const stripes = tex(256, 256, (g, r) => {
    g.fillStyle = "#9b3b32"; g.fillRect(0, 0, 256, 256);
    for (const [y, h, c] of [[30, 26, "#d9b36a"], [66, 8, "#2f5a6b"], [182, 8, "#2f5a6b"], [200, 26, "#d9b36a"]] as const) { g.fillStyle = c; g.fillRect(0, y, 256, h); }
    for (let i = 0; i < 2600; i++) { g.fillStyle = r() < 0.5 ? "rgba(0,0,0,0.14)" : "rgba(255,230,200,0.12)"; g.fillRect(r() * 256, r() * 256, 2, 2); }
  }, 5);
  const wool = std("#ffffff", { map: stripes, roughness: 1 });
  put(root, grid(24, 14, (u, v) => {
    const z = -1.5 + 1.2 * v, fold = 0.025 * Math.sin(v * 21 + u * 5) + 0.014 * Math.sin(v * 47);
    const x = u < 0.65 ? -2.12 + (u / 0.65) * 0.79 : -1.33 + fold * 0.8, y = u < 0.65 ? 0.485 + fold * 0.6 + 0.02 * Math.sin(u * 9) : 0.485 - ((u - 0.65) / 0.35) * (0.3 + 0.03 * Math.sin(v * 13));
    return [[x, y, z], [v, u]];
  }), std("#ffffff", { map: stripes, roughness: 1, side: THREE.DoubleSide }), [0, 0, 0]);
  wbox(root, wool, 0.7, 0.07, 0.22, [-1.75, 0.5, -0.36], { tile: 0.7 });
  const pillow = put(root, new THREE.SphereGeometry(1, 24, 16), std("#eee6d2", { roughness: 1 }), [-1.75, 0.54, -1.8]); pillow.scale.set(0.3, 0.11, 0.22);
  wbox(root, pale, 0.3, 0.05, 1.0, [-2.16, 1.42, -1.25], { tile: 0.6 });
  for (const z of [-1.65, -0.85]) rod(root, iron, [-2.3, 1.18, z], [-2.05, 1.4, z], 0.012);
  cyl(root, std("#7b8c8f", { metalness: 0.6, roughness: 0.4 }), 0.06, 0.055, 0.13, [-2.12, 1.51, -0.95]);
  for (const [z, c, h] of [[-1.55, "#2f5a6b", 0.24], [-1.46, "#8c2f2b", 0.21], [-1.36, "#4d6b3a", 0.23]] as const) box(root, std(c), 0.18, h, 0.07, [-2.14, 1.445 + h / 2, z]);
  const chest = new THREE.Group(); chest.position.set(BELOW.chest[0], 0, BELOW.chest[2]); chest.rotation.y = 0.12; root.add(chest);
  const teal = std("#2f6a66", { map: grain.map, normalMap: grain.normalMap, roughness: 0.55 });
  wbox(chest, teal, 0.82, 0.4, 0.44, [0, 0.2, 0], { tile: 0.6 });
  const lidShape = new THREE.Shape(); lidShape.moveTo(-0.22, 0); lidShape.quadraticCurveTo(-0.21, 0.17, 0, 0.17); lidShape.quadraticCurveTo(0.21, 0.17, 0.22, 0); lidShape.lineTo(-0.22, 0);
  const lg = extrude(lidShape, 0.82); lg.translate(0, 0, -0.41); lg.rotateY(Math.PI / 2); put(chest, lg, teal, [0, 0.4, 0]);
  for (const x of [-0.3, 0.3]) { box(chest, iron, 0.055, 0.42, 0.46, [x, 0.21, 0]); const b = extrude(lidShape, 0.055); b.scale(1.05, 1.07, 1); b.translate(0, 0, -0.0275); b.rotateY(Math.PI / 2); put(chest, b, iron, [x, 0.4, 0]); }
  box(chest, brass, 0.11, 0.13, 0.03, [0, 0.38, 0.23]); box(chest, iron, 0.02, 0.04, 0.02, [0, 0.36, 0.248]);
  barrel(root, pale, iron, 0.02, 0, -2.0); barrel(root, pale, iron, 0.55, 0, -2.05, 1.12); barrel(root, pale, iron, 2.05, 0, -0.95, 1.05); barrel(root, pale, iron, 1.95, 0, -1.75);
  barrel(root, pale, iron, 2.2, 0, -0.2, 0.8);
  cyl(root, std("#9aa0a6", { metalness: 0.7, roughness: 0.4 }), 0.09, 0.1, 0.2, [0.02, 0.87, -2.0]);
  const sack = std("#b79a6a", { roughness: 1 });
  for (const [x, y, z, sx, sy, sz] of [[-2.05, 0.19, 0.15, 0.24, 0.24, 0.22], [1.6, 0.2, -2.05, 0.26, 0.25, 0.22]] as const) { const m = put(root, new THREE.SphereGeometry(1, 20, 14), sack, [x, y, z]); m.scale.set(sx, sy, sz); put(root, new THREE.ConeGeometry(0.08, 0.12, 12), sack, [x, y + sy + 0.02, z]); }
  coil(root, rope, BELOW.rope[0], 0, BELOW.rope[2], 0.24);
  for (let i = 0; i < 3; i++) put(root, new THREE.TorusGeometry(0.2 - i * 0.012, 0.024, 8, 36), rope, [0.2 + i * 0.012, 1.5 - i * 0.015, backZ(0.2) + 0.08 + i * 0.022]);
  cyl(root, dark, 0.025, 0.025, 0.14, [0.2, 1.7, backZ(0.2) + 0.08], { rx: Math.PI / 2 }, 10);
  const sea = tex(256, 256, (g, r) => {
    const sky = g.createLinearGradient(0, 0, 0, 140); sky.addColorStop(0, "#0c1e55"); sky.addColorStop(1, "#4f74b8"); g.fillStyle = sky; g.fillRect(0, 0, 256, 140);
    g.fillStyle = "#e9f0ff"; g.beginPath(); g.arc(168, 68, 19, 0, 7); g.fill();
    for (let i = 0; i < 30; i++) g.fillRect(r() * 256, r() * 110, 2, 2);
    const w = g.createLinearGradient(0, 140, 0, 256); w.addColorStop(0, "#27477f"); w.addColorStop(1, "#07122f"); g.fillStyle = w; g.fillRect(0, 140, 256, 116);
    for (let i = 0; i < 220; i++) { const y = 143 + r() * 110, near = r() < 0.55; g.fillStyle = near ? "rgba(215,230,255,0.75)" : "rgba(120,160,220,0.35)"; const x = near ? 168 + (r() - 0.5) * (18 + (y - 140) * 0.8) : r() * 256; g.fillRect(x - 8, y, 6 + r() * 14, 2); }
  }, 9);
  const [px, py] = BELOW.porthole, pz = backZ(px) + 0.03;
  put(root, new THREE.CircleGeometry(0.19, 40), new THREE.MeshBasicMaterial({ map: sea, toneMapped: false }), [px, py, pz], { cast: false });
  put(root, new THREE.TorusGeometry(0.205, 0.045, 12, 44), brass, [px, py, pz + 0.01]);
  for (let i = 0; i < 8; i++) { const a = (i / 8) * Math.PI * 2; put(root, new THREE.SphereGeometry(0.014, 8, 6), iron, [px + Math.cos(a) * 0.205, py + Math.sin(a) * 0.205, pz + 0.055]); }
  const skyT = tex(256, 256, (g, r) => {
    const gr = g.createRadialGradient(100, 150, 10, 128, 128, 200); gr.addColorStop(0, "#6f93d6"); gr.addColorStop(1, "#122766"); g.fillStyle = gr; g.fillRect(0, 0, 256, 256);
    g.fillStyle = "#fff"; for (let i = 0; i < 60; i++) { g.beginPath(); g.arc(r() * 256, r() * 256, 0.6 + r() * 1.4, 0, 7); g.fill(); }
  }, 12);
  const skyM = new THREE.MeshBasicMaterial({ map: skyT, toneMapped: false });
  put(root, new THREE.PlaneGeometry(2.6, 2.6).rotateX(Math.PI / 2), skyM, [mx, CEIL + 0.95, mz], { cast: false }).receiveShadow = false;
  bake(root);
  const HOOK = CEIL - 0.15, lamp = new THREE.Group(); lamp.position.set(BELOW.lamp[0], HOOK, BELOW.lamp[2]); root.add(lamp);
  const ly = BELOW.lamp[1] - HOOK;
  put(lamp, new THREE.TorusGeometry(0.028, 0.007, 8, 20), iron, [0, -0.02, 0]);
  rod(lamp, iron, [0, -0.04, 0], [0, ly + 0.2, 0], 0.007);
  cyl(lamp, brass, 0.03, 0.12, 0.08, [0, ly + 0.17, 0], { cast: false }, 8); cyl(lamp, brass, 0.095, 0.075, 0.05, [0, ly - 0.15, 0], { cast: false }, 8);
  const flame = put(lamp, new THREE.SphereGeometry(0.052, 16, 14), new THREE.MeshBasicMaterial({ toneMapped: false }), [0, ly - 0.02, 0], { cast: false }); flame.scale.set(1, 1.7, 1);
  for (let i = 0; i < 6; i++) { const a = (i / 6) * Math.PI * 2; rod(lamp, iron, [Math.cos(a) * 0.075, ly - 0.14, Math.sin(a) * 0.075], [Math.cos(a) * 0.092, ly + 0.14, Math.sin(a) * 0.092], 0.006).castShadow = false; }
  const halo = new THREE.Sprite(new THREE.SpriteMaterial({ map: softTex("rgba(255,170,70,0.6)", "rgba(255,120,30,0)"), blending: THREE.AdditiveBlending, depthWrite: false, transparent: true }));
  halo.position.set(0, ly, 0.05); halo.scale.setScalar(0.95); lamp.add(halo);
  const light = new THREE.PointLight("#ffa042", 6, 12, 1.4); light.position.set(0, ly - 0.04, 0.02); lamp.add(light);
  light.castShadow = true; light.shadow.mapSize.set(1024, 1024); light.shadow.bias = -0.004; light.shadow.radius = 4; light.shadow.camera.near = 0.14;
  const beamMat = (over: boolean) => addBlend(new THREE.ShaderMaterial({
    uniforms: { k: { value: 0 } }, side: THREE.DoubleSide, toneMapped: false,
    vertexShader: "varying vec2 vUv; varying vec3 vW; void main(){ vUv = uv; vec4 w = modelMatrix * vec4(position, 1.0); vW = w.xyz; gl_Position = projectionMatrix * viewMatrix * w; }",
    fragmentShader: over
      ? "uniform float k; varying vec2 vUv; varying vec3 vW; void main(){ float y = vW.y - 0.05 * (vW.x - 0.2); float a = smoothstep(0.9, 1.12, y) * (1.0 - smoothstep(1.56, 1.8, y)) * smoothstep(0.02, 0.36, vUv.x) * (1.0 - smoothstep(0.68, 0.98, vUv.x)) * (0.82 + 0.18 * sin(y * 31.0 + vW.x * 2.3) * sin(y * 13.0 - vW.x)); float flat_ = 1.0 - smoothstep(0.35, 0.7, abs(normalize(cameraPosition - vW).y)); gl_FragColor = vec4(0.16, 0.30, 0.66, a * flat_ * k); }"
      : "uniform float k; varying vec2 vUv; void main(){ float a = smoothstep(0.0, 0.3, vUv.x) * (1.0 - smoothstep(0.7, 1.0, vUv.x)) * (1.0 - 0.6 * vUv.y); gl_FragColor = vec4(0.30, 0.45, 0.80, a * k); }",
  })) as THREE.ShaderMaterial;
  const shaftM = beamMat(false), stripM = beamMat(true);
  const sheet = (a: V3, b: V3, c: V3, d: V3) => grid(1, 1, (u, v) => { const p = v === 0 ? (u === 0 ? a : b) : u === 0 ? c : d; return [p, [u, v]]; });
  for (const [z, y] of [[-0.66, 1.0], [-1.1, 1.7]] as const) put(root, sheet([HOLE.x0, CEIL, z], [HOLE.x1, CEIL, z], [-1.3, y, -0.02], [0.45, y, -0.02]), shaftM, [0, 0, 0], { cast: false });
  const strip = put(root, new THREE.PlaneGeometry(3.6, 0.9), stripM, [0, 1.35, 0.06], { cast: false });
  strip.layers.set(CARD_LAYER); strip.renderOrder = 20;
  return { root, lamp, light, flame, halo, shaftM, stripM, skyM };
};
