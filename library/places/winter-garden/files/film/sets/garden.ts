import * as THREE from "three";
import { setRamp, SOFT, toon, flat, mesh, box, cyl, ball, tube, ext, glow, contact, canvasTex, rng } from "../../../../../toon/kit";
import { WARM } from "../night";
import { Lit } from "../../../../types";
import { Set3 } from "./common";
import { noink, mat4, wrapTex, merge, group, mod, TAU } from "./set-kit";
import { WW, WH, brickTex, tileTex, grassTex, barkTex, roomTex, familyTex } from "./garden-art";
import { gardenSky, keys3, smooth } from "./garden-sky";
type P3 = [number, number, number];
const DUSK_LIT: Lit = { from: -1, key: "#fff0dc", shade: "#a98cc8", rim: "rgba(255,190,92,0.95)" };
const NIGHT_LIT = { key: "#d9d2ff", shade: "#5a48b6", rim: "#ffc466" };
const WIN = { x: 0.45, y: 1.45, w: 2.0, h: 1.35, z: -4.5 };
const nightShift = (root: THREE.Object3D, u: { value: number }) => {
  const done = new Set<THREE.Material>();
  root.traverse((o) => {
    const m = (o as THREE.Mesh).material as THREE.MeshToonMaterial | undefined;
    if (!m || !m.isMeshToonMaterial || done.has(m)) return;
    done.add(m);
    m.onBeforeCompile = (s) => {
      s.uniforms.uDusk = u;
      s.fragmentShader = "uniform float uDusk;\n" + s.fragmentShader.replace("#include <color_fragment>",
        "#include <color_fragment>\n diffuseColor.rgb = mix(diffuseColor.rgb, vec3(dot(diffuseColor.rgb, vec3(0.2126, 0.7152, 0.0722))) * vec3(0.55, 0.7, 1.6), uDusk * 0.55);");
    };
    m.customProgramCacheKey = () => "gardendusk";
  });
};
export const gardenSet = (): Set3 => {
  setRamp(SOFT);
  const scene = new THREE.Scene(); scene.background = new THREE.Color("#ffdca6");
  const root = new THREE.Group(); scene.add(root);
  const r = rng(231);
  const hemi = new THREE.HemisphereLight("#b4a4e0", "#c49488", 0.58 * Math.PI);
  const sun = new THREE.DirectionalLight("#ffba68", 1.0 * Math.PI);
  sun.position.set(-9, 6, 6); sun.target.position.set(0, 0.5, -1); sun.castShadow = true; sun.shadow.mapSize.set(4096, 4096);
  { const c = sun.shadow.camera; c.left = -10; c.right = 10; c.top = 10; c.bottom = -10; c.near = 0.5; c.far = 40; c.updateProjectionMatrix(); }
  sun.shadow.bias = -0.0004; sun.shadow.normalBias = 0.02; sun.shadow.radius = 2;
  root.add(hemi, sun, sun.target);
  const sky = gardenSky(root);
  const white = toon("#fbf7f4"), cream = toon("#fbe6c4"), wood = toon("#96603e"), woodDark = toon("#6c4230"), red = toon("#d23c3e"), green = toon("#4f7a48"), greenDark = toon("#38603e"), stone = toon("#c4a89c"), stoneB = toon("#a98e94"), snow = toon("#fdf8fb");
  mesh(root, new THREE.PlaneGeometry(60, 60).rotateX(-Math.PI / 2), toon("#ffffff", wrapTex(grassTex(), 12, 12)), 0, 0, 0, false, true);
  const path: [number, number][] = [[2.0, -4.0], [1.85, -3.35], [1.55, -2.7], [1.2, -2.05], [0.95, -1.35], [0.85, -0.6], [0.7, 0.15], [0.45, 0.9], [0.4, 1.7], [0.55, 2.5], [0.4, 3.3], [0.15, 4.1], [0.2, 4.9], [0.45, 5.7], [0.3, 6.5]];
  path.forEach(([x, z], i) => { const s = cyl(root, i % 2 ? stone : stoneB, 0.27, 0.29, 0.035, x, 0.0, z, 9); s.scale.set(1 + r() * 0.3, 1, 0.8 + r() * 0.2); s.rotation.y = r() * 3; });
  const tuftGeo = merge([-1, 0, 1].map((k) => new THREE.ConeGeometry(0.018, 0.13 - Math.abs(k) * 0.03, 4).rotateZ(-k * 0.45).translate(k * 0.03, 0.05, 0)));
  const tufts = new THREE.InstancedMesh(tuftGeo, toon("#ffffff"), 520); tufts.receiveShadow = true; tufts.frustumCulled = false; root.add(noink(tufts));
  const tc = ["#a8a860", "#c4b470", "#d8dcd0", "#8a9a58"].map((c) => new THREE.Color(c));
  for (let i = 0; i < 520; i++) {
    let x = r() * 13 - 6.5, z = r() * 13 - 4.2;
    if (path.some(([px, pz]) => Math.hypot(px - x, pz - z) < 0.45)) x -= 1.3;
    tufts.setMatrixAt(i, mat4(x, 0, z, 0.6 + r() * 0.7, 0.5 + r() * 0.7, 1, 0, r() * 3)); tufts.setColorAt(i, tc[Math.floor(r() * 4)]);
  }
  for (let i = 0; i < 12; i++) { const x = r() * 12 - 6, z = i % 2 ? -3.9 + r() * 0.5 : 2 + r() * 5; if (Math.abs(x - 0.6) < 1) continue; const m = ball(root, snow, 0.2 + r() * 0.22, x, -0.02, z); m.scale.set(1.5, 0.22, 1); }
  const bark = toon("#ffffff", wrapTex(barkTex(), 2, 1)), limbMat = toon("#80523e");
  const TX = -0.75;
  const prof = [[0.52, 0], [0.43, 0.14], [0.36, 0.4], [0.335, 0.9], [0.35, 1.5], [0.33, 2.05], [0.37, 2.5], [0.2, 2.85], [0.0, 3.0]].map(([a, b]) => new THREE.Vector2(a, b));
  mesh(root, new THREE.LatheGeometry(prof, 28), bark, TX, 0, 0);
  const limb = (pts: P3[], r0: number, r1: number, capped = true) => {
    const c = new THREE.CatmullRomCurve3(pts.map((v) => new THREE.Vector3(...v))), n = 14, m = 8;
    const geo = new THREE.TubeGeometry(c, n, 1, m, false), pos = geo.attributes.position as THREE.BufferAttribute, v = new THREE.Vector3();
    for (let i = 0; i <= n; i++) { const at = c.getPointAt(i / n), k = r0 + (r1 - r0) * (i / n); for (let j = 0; j <= m; j++) { const q = i * (m + 1) + j; v.fromBufferAttribute(pos, q).sub(at).multiplyScalar(k).add(at); pos.setXYZ(q, v.x, v.y, v.z); } }
    mesh(root, geo, limbMat);
    ball(root, limbMat, r1, ...pts[pts.length - 1]);
    if (capped) tube(root, snow, c.getPoints(8).slice(2, 8).map((p, i) => [p.x, p.y + (r0 + (r1 - r0) * ((i + 2) / 8)) * 0.85, p.z + 0.01] as P3), r1 * 0.75);
  };
  for (const [dx, dz, len] of [[-1, 0.2, 0.95], [-0.5, 0.85, 0.75], [0.75, 0.6, 0.85], [1, -0.2, 0.9], [-0.3, -1, 0.8], [0.5, -0.85, 0.7]]) limb([[TX + dx * 0.22, 0.24, dz * 0.22], [TX + dx * 0.55, 0.06, dz * 0.55], [TX + dx * len, -0.03, dz * len]], 0.14, 0.035, false);
  const boughs: P3[][] = [
    [[TX - 0.1, 2.3, 0], [TX - 0.8, 2.95, 0.1], [TX - 1.7, 3.15, 0.15], [TX - 2.4, 3.65, 0.1]],
    [[TX + 0.05, 2.5, 0], [TX + 0.55, 3.15, -0.1], [TX + 1.3, 3.4, -0.15], [TX + 1.9, 3.95, -0.2]],
    [[TX, 2.6, 0], [TX - 0.25, 3.5, -0.1], [TX - 0.1, 4.3, -0.15], [TX - 0.45, 5.0, -0.2]],
    [[TX + 0.1, 2.6, -0.05], [TX + 0.3, 3.6, -0.35], [TX + 0.75, 4.4, -0.45]],
  ];
  boughs.forEach((b, i) => limb(b, i < 2 ? 0.17 : 0.2, 0.035));
  for (const [i, a] of [[0, [-0.55, 0.65]], [0, [0.1, 0.75]], [1, [0.15, 0.7]], [1, [0.7, 0.05]], [2, [-0.75, 0.45]], [2, [0.6, 0.55]], [3, [0.6, 0.35]]] as [number, [number, number]][]) {
    const c = new THREE.CatmullRomCurve3(boughs[i].map((v) => new THREE.Vector3(...v))).getPointAt(0.4 + r() * 0.3);
    limb([[c.x, c.y, c.z], [c.x + a[0] * 0.5, c.y + a[1] * 0.45, c.z + r() * 0.2 - 0.1], [c.x + a[0], c.y + a[1], c.z + r() * 0.3 - 0.15]], 0.065, 0.016);
  }
  { const k = ball(root, woodDark, 0.09, TX + 0.04, 1.62, 0.33); k.scale.set(0.85, 1.25, 0.4); ball(root, toon("#2e1a20"), 0.055, TX + 0.04, 1.62, 0.357).scale.set(0.85, 1.25, 0.35); }
  contact(root, TX, 0.012, 0, 1.9, 1.5, 0.5);
  const leafGeo = new THREE.IcosahedronGeometry(1, 1), berry = toon("#e8303c");
  const bush = (x: number, z: number, s: number) => {
    for (const [dx, dy, dz, k] of [[0, 0.3, 0, 0.4], [-0.32, 0.2, 0.05, 0.3], [0.32, 0.2, 0.02, 0.3], [0.08, 0.55, -0.05, 0.27]]) mesh(root, leafGeo, r() < 0.5 ? green : greenDark, x + dx * s, dy * s, z + dz * s).scale.setScalar(k * s);
    for (let i = 0; i < 16; i++) { const a = r() * 2.6 - 1.3, h = 0.12 + r() * 0.6, R = 0.42 * Math.sqrt(1 - Math.pow((h - 0.35) / 0.48, 2) || 0.2); noink(ball(root, berry, 0.032 * s, x + Math.sin(a) * R * s * 1.15, h * s, z + Math.cos(a) * R * s)); }
    mesh(root, leafGeo, snow, x + 0.05 * s, 0.77 * s, z).scale.set(0.2 * s, 0.07 * s, 0.2 * s);
  };
  for (const [x, z, s] of [[-1.55, -4.0, 0.95], [-4.4, -3.8, 1.2], [3.4, -4.05, 1.1], [4.5, -3.3, 1.3], [-5.7, -1.2, 1.4], [5.8, -0.4, 1.5], [-5.6, 3.2, 1.2], [5.6, 4.4, 1.1], [-2.9, -1.3, 0.75]]) bush(x, z, s);
  const wallTex = wrapTex(brickTex(), 4.6, 3), brick = toon("#ffffff", wallTex);
  const HX = 1.45, HW = 7.4;
  box(root, brick, HW, 4.4, 2.6, HX, 2.2, -5.8);
  const roof = box(root, toon("#ffffff", wrapTex(tileTex(), 5, 1.6)), HW + 0.5, 0.13, 2.5, HX, 5.16, -5.02); roof.rotation.x = 0.84;
  const back = box(root, toon("#8a5066"), HW + 0.5, 0.13, 2.5, HX, 5.16, -6.7); back.rotation.x = -0.84;
  for (const s of [-1, 1]) { const g = new THREE.Shape(); g.moveTo(-1.3, 0); g.lineTo(1.3, 0); g.lineTo(0, 1.6); g.closePath(); const m = ext(root, toon("#bd6350"), g, 0.14, HX + s * (HW / 2 - 0.07) - 0.07, 4.4, -5.8); m.rotation.y = Math.PI / 2; }
  tube(root, snow, [[HX - HW / 2 - 0.25, 4.28, -4.08], [HX, 4.25, -4.08], [HX + HW / 2 + 0.25, 4.28, -4.08]], 0.09);
  tube(root, snow, [[HX - HW / 2 - 0.25, 6.08, -5.86], [HX + HW / 2 + 0.25, 6.08, -5.86]], 0.11);
  box(root, brick, 0.6, 1.3, 0.5, -0.9, 6.1, -5.8); box(root, stone, 0.72, 0.14, 0.62, -0.9, 6.8, -5.8); cyl(root, toon("#d0744a"), 0.11, 0.14, 0.34, -0.9, 7.03, -5.8, 14);
  const puffs = Array.from({ length: 7 }, () => noink(glow(root, 0, 0, 0, 1, 1, "255,240,236", 0.75)));
  puffs.forEach((p) => (p.material.blending = THREE.NormalBlending));
  const pane = new THREE.PlaneGeometry(WIN.w, WIN.h);
  noink(mesh(root, pane, flat("#ffffff", roomTex()), WIN.x, WIN.y, WIN.z + 0.012, false, false));
  const famMat = flat("#ffffff", familyTex(), { transparent: true, opacity: 0, depthWrite: false });
  const fam = noink(mesh(root, new THREE.PlaneGeometry(WIN.w, (WH / WW) * WIN.w), famMat, WIN.x, WIN.y, WIN.z + 0.022, false, false)); fam.renderOrder = 1;
  const F = 0.09, fz = WIN.z + 0.06;
  for (const s of [-1, 1]) { box(root, cream, F, WIN.h + F * 2, 0.11, WIN.x + s * (WIN.w / 2 + F / 2), WIN.y, fz); box(root, cream, WIN.w, F, 0.11, WIN.x, WIN.y + s * (WIN.h / 2 + F / 2), fz); }
  box(root, cream, WIN.w, 0.035, 0.06, WIN.x, WIN.y + WIN.h / 2 - 0.13, WIN.z + 0.04);
  box(root, stone, WIN.w + 0.4, 0.1, 0.24, WIN.x, WIN.y - WIN.h / 2 - 0.14, WIN.z + 0.1);
  box(root, stoneB, WIN.w + 0.36, 0.17, 0.1, WIN.x, WIN.y + WIN.h / 2 + 0.18, WIN.z + 0.04);
  tube(root, snow, [[WIN.x - 1.15, WIN.y - 0.75, WIN.z + 0.18], [WIN.x, WIN.y - 0.765, WIN.z + 0.19], [WIN.x + 1.15, WIN.y - 0.75, WIN.z + 0.18]], 0.035);
  box(root, cream, 1.04, 2.16, 0.08, 2.05, 1.08, -4.49);
  box(root, toon("#3f7468"), 0.88, 2.06, 0.08, 2.05, 1.04, -4.45);
  for (const [x, y, h] of [[-0.2, 0.55, 0.65], [0.2, 0.55, 0.65]]) box(root, toon("#356458"), 0.28, h, 0.04, 2.05 + x, y, -4.4);
  ball(root, toon("#ffc83c"), 0.045, 1.73, 1.05, -4.36);
  box(root, stone, 1.3, 0.09, 0.45, 2.05, 0.045, -4.25);
  mesh(root, new THREE.TorusGeometry(0.2, 0.065, 10, 28), greenDark, 2.05, 1.6, -4.37);
  for (let i = 0; i < 9; i++) { const a = (i / 9) * TAU; noink(ball(root, berry, 0.028, 2.05 + Math.cos(a) * 0.2, 1.6 + Math.sin(a) * 0.2, -4.3)); }
  for (const s of [-1, 1]) { const t = box(root, red, 0.06, 0.17, 0.03, 2.05 + s * 0.045, 1.33, -4.3); t.rotation.z = s * 0.35; } ball(root, red, 0.04, 2.05, 1.4, -4.29);
  box(root, woodDark, 0.05, 0.05, 0.2, 2.72, 2.05, -4.42); box(root, woodDark, 0.2, 0.05, 0.2, 2.72, 2.02, -4.3);
  noink(mesh(root, new THREE.BoxGeometry(0.13, 0.19, 0.13), flat("#ffe690"), 2.72, 1.9, -4.3, false, false));
  const porch = noink(glow(root, 2.72, 1.9, -4.2, 0.9, 0.9, "255,200,100", 0.5));
  const dim = flat("#8a78b8"), lace = flat("#c8b4d8");
  for (const x of [-0.95, 1.15, 3.3]) {
    noink(mesh(root, new THREE.PlaneGeometry(0.75, 0.7), dim, x, 3.35, -4.485, false, false));
    for (const s of [-1, 1]) { noink(mesh(root, new THREE.PlaneGeometry(0.2, 0.68), lace, x + s * 0.26, 3.35, -4.48, false, false)); box(root, cream, 0.07, 0.84, 0.08, x + s * 0.41, 3.35, -4.46); box(root, cream, 0.75, 0.07, 0.08, x, 3.35 + s * 0.385, -4.46); }
    box(root, cream, 0.035, 0.7, 0.05, x, 3.35, -4.47);
    box(root, stone, 0.98, 0.08, 0.18, x, 2.92, -4.43); box(root, snow, 0.9, 0.05, 0.15, x, 2.98, -4.42);
  }
  cyl(root, toon("#4c5a70"), 0.05, 0.05, 4.3, 4.75, 2.15, -4.43, 10);
  for (let j = 0; j < 4; j++) for (let i = 0; i < 11; i++) {
    const x = -7.1 + i * 0.46 + (j % 2) * 0.23; if (x > -2.45) continue;
    box(root, r() < 0.5 ? stone : stoneB, 0.43, 0.2, 0.34 + r() * 0.05, x, 0.11 + j * 0.215, -4.45).rotation.z = r() * 0.04 - 0.02;
  }
  box(root, snow, 4.8, 0.08, 0.4, -4.8, 0.91, -4.45);
  { const bird = group(root, -2.75, 0.95, -4.3); ball(bird, toon("#8a5c44"), 0.09, 0, 0.09, 0).scale.set(1.15, 1, 0.9); ball(bird, red, 0.062, 0.035, 0.08, 0.045); ball(bird, toon("#8a5c44"), 0.058, 0.06, 0.17, 0); noink(ball(bird, toon("#20101a"), 0.013, 0.085, 0.185, 0.05)); box(bird, toon("#f0b030"), 0.05, 0.022, 0.022, 0.135, 0.165, 0.01); box(bird, woodDark, 0.12, 0.025, 0.05, -0.13, 0.12, 0).rotation.z = -0.4; }
  const plank = new THREE.BoxGeometry(0.06, 1, 0.19), fenceA = toon("#a8704c"), fenceB = toon("#946044");
  for (const side of [-1, 1]) for (let z = -4.3; z < 11; z += 0.22) { const h = 1.35 + r() * 0.08; const m = mesh(root, plank, r() < 0.5 ? fenceA : fenceB, side * 6.55, h / 2, z); m.scale.y = h; }
  for (const side of [-1, 1]) box(root, snow, 0.1, 0.05, 15.3, side * 6.55, 1.45, 3.35);
  for (let x = -6.4; x < 6.5; x += 0.22) { const h = 1.25 + r() * 0.08; const m = mesh(root, plank, fenceB, x, h / 2, 10.8); m.rotation.y = Math.PI / 2; m.scale.y = h; }
  const winGlow: THREE.MeshBasicMaterial = flat("#8a70a0"), walls = [toon("#c88a78"), toon("#b07480"), toon("#d8a080")], roofs = toon("#7c4a68");
  const house = (x: number, z: number, ry: number) => {
    const g = group(root, x, 0, z); g.rotation.y = ry; const h = 2.6 + r() * 1.2, w = 2.8 + r() * 1.4;
    box(g, walls[Math.floor(r() * 3)], w, h, 2.2, 0, h / 2, 0);
    const s = new THREE.Shape(); s.moveTo(-w / 2 - 0.2, 0); s.lineTo(w / 2 + 0.2, 0); s.lineTo(0, 1.4); s.closePath(); ext(g, roofs, s, 2.4, 0, h, -1.2);
    box(g, walls[1], 0.35, 1, 0.35, w * 0.28, h + 0.9, 0); box(g, snow, 0.45, 0.1, 0.45, w * 0.28, h + 1.43, 0);
    for (const dx of [-0.6, 0.6]) noink(mesh(g, new THREE.PlaneGeometry(0.55, 0.6), winGlow, dx, h - 0.8, 1.11, false, false));
  };
  for (const [x, z, ry] of [[-4.6, -12, 0.15], [-9.5, -14, 0.4], [-1.5, -17, 0], [-11, -6, 1.2], [-11.5, 3, 1.57], [11, -7, -1.2], [11.5, 3, -1.57], [8, -13, -0.4], [-6, 16, 3.14], [2, 17, 3.14], [9, 15, 2.8]]) house(x, z, ry);
  const bare = toon("#6e4a58");
  for (const [x, z] of [[-6.6, -8], [-3, -10.5], [-8.5, -1], [8.6, -1.5], [-8, 8], [8.4, 7], [6.5, -9]]) {
    const h = 2.4 + r() * 1.3; cyl(root, bare, 0.09, 0.19, h, x, h / 2, z, 8);
    for (let i = 0; i < 7; i++) { const a = (i / 6 - 0.5) * 2.3, l = 0.8 + r() * 0.8, y = h - 0.3 + r() * 0.3; tube(root, bare, [[x, y - 0.4, z], [x + Math.sin(a) * l * 0.5, y + Math.cos(a) * l * 0.5, z], [x + Math.sin(a) * l, y + Math.cos(a) * l * 1.1, z + r() * 0.3 - 0.15]], 0.035); }
  }
  for (const x of [-5.3, -2.0]) { cyl(root, wood, 0.045, 0.055, 2.05, x, 1.02, -2.7, 10); box(root, wood, 0.3, 0.06, 0.06, x, 1.98, -2.7); }
  const sag = (x: number) => 2.0 - 0.2 * Math.sin(((x + 5.3) / 3.3) * Math.PI);
  tube(root, cream, [0, 1, 2, 3, 4].map((i) => { const x = -5.3 + i * 0.825; return [x, sag(x), -2.7] as P3; }), 0.012);
  const washing: THREE.Object3D[] = [];
  const cloth = (x: number, col: string, pts: number[]) => {
    const g = group(root, x, sag(x), -2.7); washing.push(g);
    const s = new THREE.Shape(); s.moveTo(pts[0], pts[1]); for (let i = 2; i < pts.length; i += 2) s.lineTo(pts[i], pts[i + 1]); s.closePath();
    ext(g, toon(col), s, 0.03, 0, 0, -0.015); for (const dx of [-0.12, 0.12]) box(g, wood, 0.035, 0.09, 0.05, dx, 0, 0.01);
  };
  cloth(-4.6, "#fbf2ea", [-0.22, 0, 0.22, 0, 0.4, -0.24, 0.28, -0.34, 0.2, -0.22, 0.2, -0.66, -0.2, -0.66, -0.2, -0.22, -0.28, -0.34, -0.4, -0.24]);
  cloth(-3.85, "#d23c3e", [-0.14, 0, 0.14, 0, 0.14, -0.8, 0.07, -0.73, 0, -0.8, -0.07, -0.73, -0.14, -0.8]);
  cloth(-3.2, "#4f86c8", [-0.16, 0, 0.16, 0, 0.16, -0.34, 0.3, -0.42, 0.24, -0.53, -0.02, -0.46, -0.16, -0.34]);
  cloth(-2.55, "#e8b034", [-0.16, 0, 0.16, 0, 0.16, -0.34, 0.3, -0.42, 0.24, -0.53, -0.02, -0.46, -0.16, -0.34]);
  const sl = group(root, 1.75, 0, -1.5); sl.rotation.y = -0.5;
  for (const s of [-1, 1]) {
    tube(sl, red, [[-0.42, 0.025, s * 0.17], [0.2, 0.025, s * 0.17], [0.42, 0.07, s * 0.17], [0.5, 0.2, s * 0.17], [0.42, 0.29, s * 0.17]], 0.025);
    for (const x of [-0.26, 0.18]) box(sl, woodDark, 0.045, 0.18, 0.045, x, 0.12, s * 0.17);
  }
  for (let i = 0; i < 4; i++) box(sl, wood, 0.7, 0.035, 0.085, -0.05, 0.225, -0.15 + i * 0.1);
  tube(sl, cream, [[0.47, 0.24, 0.17], [0.72, 0.02, 0.05], [0.55, 0.02, -0.12], [0.47, 0.24, -0.17]], 0.01);
  contact(root, 1.75, 0.014, -1.5, 1.2, 0.8, 0.4);
  for (const [x, z] of [[1.2, -4.2], [2.92, -4.15]]) { cyl(root, toon("#cc6a3c"), 0.17, 0.12, 0.28, x, 0.14, z, 18); cyl(root, toon("#cc6a3c"), 0.19, 0.19, 0.06, x, 0.29, z, 18); mesh(root, leafGeo, greenDark, x, 0.43, z).scale.setScalar(0.17); for (let i = 0; i < 5; i++) noink(ball(root, berry, 0.028, x + r() * 0.24 - 0.12, 0.42 + r() * 0.13, z + 0.15)); }
  const logEnd = toon("#e0b080");
  for (let j = 0; j < 3; j++) for (let i = 0; i < 5 - j; i++) { const x = 4.4 + i * 0.26 + j * 0.13, y = 0.12 + j * 0.22; cyl(root, woodDark, 0.125, 0.125, 0.5, x, y, -4.2, 14).rotation.x = Math.PI / 2; cyl(root, logEnd, 0.09, 0.09, 0.02, x, y, -3.945, 14).rotation.x = Math.PI / 2; }
  const add = (tex: THREE.Texture) => flat("#ffffff", tex, { transparent: true, depthWrite: false, blending: THREE.AdditiveBlending });
  const spillMat = add(canvasTex(512, 512, (g) => {
    const gr = g.createLinearGradient(0, 0, 0, 512); gr.addColorStop(0, "rgba(255,196,90,0.85)"); gr.addColorStop(0.55, "rgba(255,170,70,0.42)"); gr.addColorStop(1, "rgba(255,150,60,0)");
    g.filter = "blur(14px)"; g.fillStyle = gr;
    for (const [a, b] of [[-1, -0.04], [0.04, 1]]) { g.beginPath(); g.moveTo(256 + a * 120, 6); g.lineTo(256 + b * 120, 6); g.lineTo(256 + b * 236, 500); g.lineTo(256 + a * 236, 500); g.fill(); }
  }));
  const spill = noink(mesh(root, new THREE.PlaneGeometry(4.6, 4.2).rotateX(-Math.PI / 2), spillMat, WIN.x, 0.045, -2.35, false, false)); spill.renderOrder = 0.7;
  const rimMat = add(canvasTex(512, 384, (g) => {
    g.filter = "blur(24px)"; g.fillStyle = "rgba(255,190,90,0.9)"; g.fillRect(70, 70, 372, 244);
    g.filter = "none"; g.globalCompositeOperation = "destination-out"; g.fillRect(100, 100, 312, 184);
  }));
  noink(mesh(root, new THREE.PlaneGeometry((WIN.w * 512) / 312, (WIN.h * 384) / 184), rimMat, WIN.x, WIN.y, WIN.z + 0.19, false, false)).renderOrder = 3;
  const lamp = new THREE.PointLight("#ffb050", 1, 7, 1.2); lamp.position.set(WIN.x, 1.4, -3.7); root.add(lamp);
  const u = { value: 0 }; nightShift(root, u);
  const fogK = keys3("#f3b596", "#8c66a0", "#2e2874"), sunK = keys3("#ffba68", "#ff7a70", "#8ea4ff"), skyK = keys3("#b4a4e0", "#9476cc", "#7672ee"), groundK = keys3("#c49488", "#80548c", "#362278"),
    shadeK = keys3("#43287a", "#2c1666", "#150650"), dimK = keys3("#8a70a0", "#e8a070", "#ffd070"), lace0 = keys3("#8a78b8", "#5c4c98", "#342c70"), lace1 = keys3("#c8b4d8", "#8a74b4", "#54489c");
  const set: Set3 = {
    scene, actors: new Map(),
    look: { ...WARM, fog: ["#f3b596", 14, 90] },
    lit: { ...DUSK_LIT },
    shadow: { light: [-20, 16, 22], planes: [{ axis: "y", at: 0.004, k: 0.45, soft: 2, col: "#43287a" }] },
    room: [-6, 6, 0.05, 8, -4, 9],
    apply: (w, T) => {
      const n = Math.max(0, Math.min(1, w.winterGarden?.night ?? 0)), family = Math.max(0, Math.min(1, w.winterGarden?.family ?? 0));
      sky(n, T);
      u.value = smooth(0.15, 1, n);
      sunK(n, sun.color); sun.intensity = (1.0 - 0.55 * n) * Math.PI;
      skyK(n, hemi.color); groundK(n, hemi.groundColor); hemi.intensity = 0.58 * Math.PI;
      const fog = scene.fog as THREE.Fog | null; if (fog) fogK(n, fog.color);
      const p = set.shadow.planes[0]; p.col = "#" + shadeK(n, new THREE.Color()).getHexString(); p.k = 0.45 + 0.08 * n;
      dimK(n, winGlow.color); lace0(n, dim.color); lace1(n, lace.color);
      const flick = 1 + 0.035 * Math.sin(T * 7.3) + 0.02 * Math.sin(T * 17);
      spillMat.opacity = (0.18 + 0.72 * n) * flick; lamp.intensity = (0.6 + 2.6 * n) * flick; rimMat.opacity = (0.15 + 0.6 * n) * flick;
      porch.material.opacity = (0.25 + 0.65 * n) * flick;
      famMat.opacity = family; fam.visible = family > 0;
      fam.position.y = WIN.y + 0.006 * Math.abs(Math.sin(T * 5)) * family;
      puffs.forEach((s, i) => { const k = mod(T * 0.13 + i / 7, 1); s.position.set(-0.9 + k * k * 1.3 + 0.08 * Math.sin(T + i * 2), 7.25 + k * 1.9, -5.8); s.scale.setScalar(0.3 + k * 0.9); s.material.opacity = (1 - k) * Math.min(1, k * 6) * (0.85 - 0.3 * n); });
      washing.forEach((g, i) => { g.rotation.x = 0.07 * Math.sin(T * 1.3 + i * 1.7); g.rotation.z = 0.025 * Math.sin(T * 0.9 + i); });
      const q = Math.round(n * 8) / 8, mix = (a: string, b: string) => "#" + new THREE.Color(a).lerp(new THREE.Color(b), q).getHexString();
      set.lit = q <= 0 ? { ...DUSK_LIT } : { from: -1, key: mix(DUSK_LIT.key, NIGHT_LIT.key), shade: mix(DUSK_LIT.shade, NIGHT_LIT.shade), rim: mix("#ffbe5c", NIGHT_LIT.rim) };
    },
  };
  return set;
};
