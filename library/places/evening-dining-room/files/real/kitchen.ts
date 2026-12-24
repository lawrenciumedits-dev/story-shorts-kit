import * as THREE from "three";
import { rng } from "../../../../engine/paint";
import { RealScene } from "../../../../real/pipeline";
import { stoneMaps, woodMaps } from "../../../../real/textures";
import { addFigures } from "./cards";
import { put, box, cyl, rod, pbr, softTex, chipped } from "../../../../real/scene";
const CAM = { pos: new THREE.Vector3(0.1, 1.16, 3.0), pitch: 0.045, roll: (-2.4 * Math.PI) / 180, fov: 42 };
const TOP = 0.69, WALL = -0.95, CZ = 0.42;
const cloth = (root: THREE.Object3D) => {
  const c = document.createElement("canvas"); c.width = c.height = 512;
  const g = c.getContext("2d")!;
  g.fillStyle = "#efe2c6"; g.fillRect(0, 0, 512, 512);
  g.fillStyle = "rgba(170,44,40,0.55)";
  for (let i = 0; i < 4; i += 2) { g.fillRect(i * 128, 0, 128, 512); g.fillRect(0, i * 128, 512, 128); }
  const r = rng(4);
  for (let i = 0; i < 5000; i++) { g.fillStyle = r() < 0.5 ? "rgba(255,255,255,0.16)" : "rgba(70,30,20,0.12)"; g.fillRect(r() * 512, r() * 512, 2 + r() * 5, 2); }
  const tex = new THREE.CanvasTexture(c); tex.colorSpace = THREE.SRGBColorSpace; tex.wrapS = tex.wrapT = THREE.RepeatWrapping; tex.anisotropy = 16;
  const wood = [woodMaps(131, [132, 82, 48], 512), woodMaps(137, [116, 70, 42], 512)];
  for (const [i, z] of [-0.08, 0.14, 0.36, 0.58].entries()) box(root, pbr("#ffffff", wood[i % 2], { roughness: 1, roughnessMap: wood[i % 2].roughnessMap, normalScale: new THREE.Vector2(1.6, 1.6) }), 2.1, 0.06, 0.212, [0, TOP - 0.033, z]);
  for (const x of [-0.95, 0.95]) for (const z of [-0.1, 0.55]) box(root, pbr("#6a3f28", wood[1]), 0.09, TOP - 0.06, 0.09, [x, (TOP - 0.06) / 2, z]);
  box(root, pbr("#7a4a2e", wood[1]), 2.0, 0.11, 0.05, [0, TOP - 0.12, 0.58]);
  const W = 0.92, FRONT = 0.69;
  const geo = new THREE.PlaneGeometry(W, 1.16, 120, 100);
  const p = geo.attributes.position as THREE.BufferAttribute, uv = geo.attributes.uv as THREE.BufferAttribute;
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i), s = 0.58 - p.getY(i), L = 0.86;
    uv.setXY(i, x / 0.34, s / 0.34);
    const over = Math.max(0, s - L);
    const fold = Math.sin(x * 26 + Math.sin(x * 9) * 1.6) * 0.03 * Math.min(1, over * 6);
    if (s <= L) p.setXYZ(i, x, TOP + 0.003 + Math.sin(x * 17 + s * 9) * 0.0016, FRONT - L + s);
    else p.setXYZ(i, x * (1 + over * 0.08), TOP + 0.003 - over + 0.012 * Math.exp(-over * 30), FRONT + fold + Math.min(over, 0.02));
  }
  geo.computeVertexNormals();
  put(root, geo, new THREE.MeshStandardMaterial({ map: tex, roughness: 0.92, side: THREE.DoubleSide }), [0.04, 0, 0]);
};
const cake = (root: THREE.Object3D) => {
  const R = 0.22, H = 0.15, y = TOP;
  const icing = pbr("#e8708c", null, { roughness: 0.3 }), cream = pbr("#fff8ea", null, { roughness: 0.45, emissive: "#6a5a48" });
  cyl(root, pbr("#e9e4da", null, { roughness: 0.12, metalness: 0.3 }), R + 0.06, R + 0.04, 0.022, [0, y + 0.012, CZ], {}, 72);
  cyl(root, cream, R, R, H, [0, y + 0.022 + H / 2, CZ], {}, 96);
  cyl(root, icing, R + 0.004, R + 0.004, 0.022, [0, y + 0.022 + H * 0.42, CZ], { cast: false }, 96);
  cyl(root, icing, R + 0.008, R + 0.008, 0.032, [0, y + 0.022 + H, CZ], { cast: false }, 96);
  const r = rng(8);
  for (let i = 0; i < 30; i++) {
    const a = (i / 30) * Math.PI * 2, c = Math.cos(a), s = Math.sin(a), d = r() * 0.045;
    put(root, new THREE.CapsuleGeometry(0.013, d, 6, 12), icing, [c * (R + 0.003), y + 0.022 + H - 0.012 - d / 2, CZ + s * (R + 0.003)], { cast: false });
    put(root, new THREE.SphereGeometry(0.019, 16, 12), cream, [c * (R + 0.008), y + 0.036, CZ + s * (R + 0.008)]);
  }
  const top = y + 0.022 + H + 0.016;
  const wax = ["#e0405c", "#2f97d8", "#f0b81e", "#55b04c", "#a666d6", "#f4ecdc"].map((c) => pbr(c, null, { roughness: 0.4, emissive: c, emissiveIntensity: 0.18 }));
  const drop = new THREE.LatheGeometry([[0, 0], [0.55, 0.12], [0.72, 0.3], [0.5, 0.6], [0.18, 0.85], [0, 1]].map(([a, b]) => new THREE.Vector2(a * 0.011, b * 0.036)), 10);
  const core = new THREE.MeshBasicMaterial({ color: new THREE.Color(2.2, 0.95, 0.16), toneMapped: false });
  let n = 0;
  for (const [rad, count] of [[0.195, 26], [0.152, 20], [0.108, 14], [0.063, 8], [0.02, 3]] as const)
    for (let i = 0; i < count; i++, n++) {
      const a = (i / count) * Math.PI * 2 + rad * 30, x = Math.cos(a) * rad, z = CZ + Math.sin(a) * rad, h = 0.028 + (0.21 - rad) * 0.2 + r() * 0.012;
      cyl(root, wax[n % 6], 0.0052, 0.0052, h, [x, top + h / 2, z], { cast: false }, 8);
      put(root, drop, core, [x, top + h + 0.004, z], { cast: false, rz: (r() - 0.5) * 0.2 }).name = "fl";
    }
  const halo = new THREE.Sprite(new THREE.SpriteMaterial({ map: softTex("rgba(255,170,60,0.4)", "rgba(255,120,20,0)"), blending: THREE.AdditiveBlending, depthWrite: false, transparent: true }));
  halo.name = "cakehalo"; halo.position.set(0, top + 0.11, CZ - 0.05); halo.scale.set(1.0, 0.55, 1); root.add(halo);
};
const room = (root: THREE.Object3D) => {
  const plaster = stoneMaps(151);
  plaster.normalMap.repeat.set(3, 3);
  put(root, new THREE.PlaneGeometry(7, 5), new THREE.MeshStandardMaterial({ color: "#76665e", roughness: 0.95, normalMap: plaster.normalMap, normalScale: new THREE.Vector2(0.08, 0.08) }), [0, 1.5, WALL], { cast: false }).receiveShadow = false;
  const floor = woodMaps(155, [96, 62, 42], 512);
  floor.map.repeat.set(4, 2);
  put(root, new THREE.PlaneGeometry(7, 4).rotateX(-Math.PI / 2), pbr("#ffffff", floor, { roughness: 0.6 }), [0, 0, 0.8], { cast: false });
  const wood = woodMaps(157, [88, 72, 62]), timber = pbr("#ffffff", wood, { roughness: 0.6 });
  box(root, timber, 5.2, 0.13, 0.14, [0, 2.88, WALL + 0.07]);
  const c = document.createElement("canvas"); c.width = 384; c.height = 512;
  const g = c.getContext("2d")!, r = rng(5);
  const sky = g.createLinearGradient(0, 0, 0, 512); sky.addColorStop(0, "#14275c"); sky.addColorStop(1, "#5f86c8"); g.fillStyle = sky; g.fillRect(0, 0, 384, 512);
  g.fillStyle = "#e8f0ff"; for (let i = 0; i < 40; i++) { g.beginPath(); g.arc(r() * 384, r() * 340, 1 + r() * 2.4, 0, 7); g.fill(); }
  g.fillStyle = "#f4f7ff"; g.beginPath(); g.arc(262, 118, 46, 0, 7); g.fill();
  g.fillStyle = "rgba(150,170,215,0.6)"; for (const [a, b, s] of [[248, 108, 12], [278, 134, 9], [268, 94, 6]]) { g.beginPath(); g.arc(a, b, s, 0, 7); g.fill(); }
  g.fillStyle = "#131c3c"; let x = 0;
  while (x < 384) { const w = 55 + r() * 60, h = 60 + r() * 100; g.fillRect(x, 512 - h, w, h); g.beginPath(); g.moveTo(x - 5, 512 - h); g.lineTo(x + w / 2, 472 - h); g.lineTo(x + w + 5, 512 - h); g.fill(); g.fillStyle = "#e8a84a"; g.fillRect(x + w * 0.3, 530 - h, 9, 13); g.fillStyle = "#131c3c"; x += w + 4; }
  const night = new THREE.CanvasTexture(c); night.colorSpace = THREE.SRGBColorSpace;
  const wx = 0.66, wy = 1.68, ww = 0.56, wh = 0.72, z = WALL + 0.01;
  put(root, new THREE.PlaneGeometry(ww, wh), new THREE.MeshBasicMaterial({ map: night, color: new THREE.Color(1.15, 1.2, 1.35), toneMapped: false }), [wx, wy, z], { cast: false });
  const frame = pbr("#d9c6a6", wood);
  for (const [bw, bh, x2, y2] of [[ww + 0.12, 0.07, wx, wy + wh / 2], [ww + 0.18, 0.08, wx, wy - wh / 2], [0.065, wh, wx - ww / 2, wy], [0.065, wh, wx + ww / 2, wy], [0.026, wh, wx, wy], [ww, 0.026, wx, wy]] as const) box(root, frame, bw, bh, 0.1, [x2, y2, z + 0.04]);
  const curtain = pbr("#8e2f2a", stoneMaps(159), { roughness: 0.9, normalScale: new THREE.Vector2(0.2, 0.2) });
  for (const s of [-1, 1]) for (let i = 0; i < 3; i++) put(root, new THREE.CapsuleGeometry(0.032, wh - 0.02, 8, 16), curtain, [wx + s * (ww / 2 + 0.05 + i * 0.045), wy - 0.01, z + 0.09 + (i % 2) * 0.025]);
  rod(root, pbr("#c9963a", null, { metalness: 1, roughness: 0.3 }), [wx - 0.46, wy + wh / 2 + 0.08, z + 0.11], [wx + 0.46, wy + wh / 2 + 0.08, z + 0.11], 0.012);
  const copper = new THREE.MeshPhysicalMaterial({ color: "#d27a45", metalness: 1, roughness: 0.24, envMapIntensity: 1.8 });
  const iron = pbr("#2a2224", null, { metalness: 0.8, roughness: 0.35 });
  box(root, timber, 0.8, 0.045, 0.22, [-0.82, 1.3, WALL + 0.11]);
  const kz = WALL + 0.13;
  put(root, new THREE.SphereGeometry(0.11, 40, 24), copper, [-0.66, 1.42, kz]).scale.set(1, 0.88, 1);
  cyl(root, copper, 0.085, 0.095, 0.03, [-0.66, 1.34, kz], {}, 32);
  put(root, new THREE.TorusGeometry(0.085, 0.011, 10, 32, Math.PI), iron, [-0.66, 1.5, kz]);
  rod(root, copper, [-0.57, 1.41, kz], [-0.49, 1.5, kz], 0.017);
  put(root, new THREE.SphereGeometry(0.018, 16, 12), iron, [-0.66, 1.53, kz]);
  cyl(root, copper, 0.09, 0.08, 0.11, [-0.88, 1.378, kz], {}, 40);
  put(root, new THREE.TorusGeometry(0.09, 0.008, 10, 40), copper, [-0.88, 1.433, kz], { rx: Math.PI / 2 });
  for (const [jx, col, jh] of [[-1.08, "#3f6f9c", 0.2]] as const) cyl(root, pbr(col, null, { roughness: 0.2 }), 0.06, 0.065, jh, [jx, 1.325 + jh / 2, kz]);
};
const herChair = (root: THREE.Object3D) => {
  const wood = woodMaps(163, [112, 70, 44]), timber = pbr("#ffffff", wood, { roughness: 0.55 });
  for (const x of [0.43, 0.83]) { box(root, timber, 0.05, 1.33, 0.05, [x, 0.665, -0.46]); put(root, new THREE.SphereGeometry(0.038, 20, 14), timber, [x, 1.36, -0.46]); }
  for (const y of [1.0, 1.16]) box(root, timber, 0.4, 0.07, 0.025, [0.63, y, -0.46]);
};
const things = (root: THREE.Object3D) => {
  const wood = woodMaps(163, [112, 70, 44]), timber = pbr("#ffffff", wood, { roughness: 0.55 });
  const cz = 1.2, cx = -0.4;
  for (const x of [cx - 0.15, cx + 0.12]) { box(root, timber, 0.05, 0.9, 0.05, [x, 0.45, cz], { rz: 0.04 }); put(root, new THREE.SphereGeometry(0.038, 20, 14), timber, [x - 0.02, 0.91, cz]); }
  for (const y of [0.66, 0.8]) box(root, timber, 0.27, 0.075, 0.03, [cx - 0.02, y, cz]);
  const blue = pbr("#2470b8", stoneMaps(167), { roughness: 0.4, normalScale: new THREE.Vector2(0.15, 0.15) }), gold = pbr("#f4bc34", null, { metalness: 0.9, roughness: 0.25 });
  const g = new THREE.Group(); g.position.set(-0.4, TOP, 0.34); g.rotation.y = 0.45; root.add(g);
  box(g, blue, 0.17, 0.14, 0.15, [0, 0.07, 0]); box(g, blue, 0.185, 0.035, 0.165, [0, 0.148, 0]); box(g, gold, 0.032, 0.172, 0.168, [0, 0.085, 0]);
  for (const s of [-1, 1]) put(g, new THREE.TorusGeometry(0.03, 0.01, 10, 24), gold, [s * 0.028, 0.188, 0.01], { rz: -s * 0.5 });
  const bx = 0.47, bz = 0.4;
  for (let i = 0; i < 8; i++) box(root, pbr(i % 2 ? "#f6efe0" : "#e4d8c2", null), 0.22, 0.008, 0.16, [bx + Math.sin(i * 7) * 0.006, TOP + 0.008 + i * 0.009, bz], { ry: Math.sin(i * 3) * 0.1 });
  const c = document.createElement("canvas"); c.width = 512; c.height = 360;
  const q = c.getContext("2d")!;
  q.fillStyle = "#fffaf0"; q.fillRect(0, 0, 512, 360);
  q.fillStyle = "#77798e"; for (let i = 0; i < 6; i++) q.fillRect(34, 34 + i * 54, i % 3 === 2 ? 250 : 440, 14);
  q.translate(256, 180); q.rotate(-0.18);
  q.fillStyle = "rgba(255,250,240,0.94)"; q.fillRect(-214, -96, 428, 192);
  q.strokeStyle = "#c81616"; q.lineWidth = 20; q.strokeRect(-214, -96, 428, 192);
  q.fillStyle = "#c81616"; q.font = "900 150px Arial Black, Arial"; q.textAlign = "center"; q.textBaseline = "middle"; q.fillText("NEWS", 0, 8);
  const tex = new THREE.CanvasTexture(c); tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 16;
  put(root, new THREE.PlaneGeometry(0.23, 0.162), new THREE.MeshStandardMaterial({ map: tex, roughness: 0.9, side: THREE.DoubleSide, emissive: "#ffffff", emissiveMap: tex, emissiveIntensity: 0.12 }), [bx, TOP + 0.11, bz + 0.03], { rx: -0.14, ry: -0.2 });
  const china = pbr("#eee6d8", null, { roughness: 0.15 });
  cyl(root, china, 0.1, 0.08, 0.014, [-0.3, TOP + 0.01, 0.6], {}, 40);
  cyl(root, china, 0.038, 0.03, 0.075, [0.36, TOP + 0.04, 0.16], {}, 24);
  put(root, new THREE.TorusGeometry(0.022, 0.006, 8, 20), china, [0.4, TOP + 0.042, 0.16]);
  for (let i = 0; i < 26; i++) { const r = rng(300 + i); box(root, pbr(["#e0405c", "#2f97d8", "#f0b81e", "#55b04c"][i % 4], null), 0.02, 0.004, 0.009, [-0.75 + r() * 1.5, TOP + 0.006, 0.02 + r() * 0.6], { ry: r() * 6, cast: false }); }
  put(root, chipped(0.16, 0.05, 0.11, 0.02, 0.004, 3), pbr("#c98a46", stoneMaps(171)), [-0.72, TOP + 0.03, 0.12]);
};
export const buildKitchen = (gl: THREE.WebGLRenderer): RealScene => {
  const scene = new THREE.Scene();
  scene.background = new THREE.Color("#120a0c");
  const env = new THREE.Scene();
  env.background = new THREE.Color("#2a1712");
  const panel = (col: THREE.Color, x: number, y: number, z: number, w: number, h: number) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ color: col, side: THREE.DoubleSide })); m.position.set(x, y, z); m.lookAt(0, 0, 0); env.add(m); };
  panel(new THREE.Color(7, 4, 1.4), 0, -1, 4, 3, 1.2); panel(new THREE.Color(1.2, 2, 4.5), 4, 2, 1, 1.5, 2); panel(new THREE.Color(0.75, 0.65, 0.6), -4, 1, 2, 2, 3); panel(new THREE.Color(0.36, 0.36, 0.44), 0, 4, 2, 6, 2);
  const pmrem = new THREE.PMREMGenerator(gl);
  scene.environment = pmrem.fromScene(env, 0.02, 0.1, 50).texture;
  scene.environmentIntensity = 0.45;
  const candles = new THREE.PointLight("#ffab55", 2.6, 8, 2);
  candles.position.set(0, TOP + 0.45, CZ + 0.06);
  candles.castShadow = true; candles.shadow.mapSize.set(2048, 2048); candles.shadow.radius = 9; candles.shadow.bias = -0.002; candles.shadow.camera.near = 0.05;
  const low = new THREE.PointLight("#ffa04a", 1.0, 2.6, 2); low.position.set(0, TOP + 0.34, CZ + 0.5);
  const moon = new THREE.DirectionalLight("#4f7dff", 3.0);
  moon.position.set(2.4, 2.6, 0.2); moon.target.position.set(-0.3, 0.8, 0);
  moon.castShadow = true; moon.shadow.mapSize.set(2048, 2048); moon.shadow.radius = 4; moon.shadow.bias = -0.0005;
  const c = moon.shadow.camera; c.left = -2; c.right = 2; c.top = 2; c.bottom = -2; c.near = 0.5; c.far = 7;
  const glow = new THREE.PointLight("#5f88ff", 3.6, 3.4, 2); glow.position.set(0.7, 1.75, WALL + 0.55);
  scene.add(candles, low, moon, moon.target, glow, new THREE.HemisphereLight("#4a62c0", "#201a20", 0.62));
  const grp = (n: string) => { const g = new THREE.Group(); g.name = n; scene.add(g); return g; };
  room(scene); cloth(scene); herChair(scene); cake(grp("cake")); things(grp("things"));
  candles.name = "candles"; low.name = "low"; moon.name = "moon"; glow.name = "glow";
  const still = new THREE.PerspectiveCamera(CAM.fov, 1080 / 1920, 0.1, 300);
  still.position.copy(CAM.pos); still.rotation.set(CAM.pitch, 0, CAM.roll, "YXZ"); still.updateMatrixWorld();
  const shadows = addFigures(scene, [], still);
  const r = rng(5), mote = softTex("rgba(255,205,140,1)", "rgba(255,190,110,0)");
  for (let i = 0; i < 40; i++) {
    const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: mote, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, opacity: 0.2 + r() * 0.3 }));
    s.position.set(-0.8 + r() * 1.6, 1.0 + r() * 1.0, -0.2 + r() * 0.5); s.scale.setScalar(0.005 + r() * r() * 0.014); scene.add(s);
  }
  return { scene, water: null, waterY: 0, mirrorUniforms: null, hidden: [], sunDir: new THREE.Vector3(1, 0, 0), exposure: 0.94, focus: { near: 2.3, far: 3.45 },
    shadows, recv: new THREE.Vector4(0, 0, 1, -(WALL + 0.06)), shadeMul: new THREE.Vector3(0.3, 0.24, 0.34), hazeAmt: 0, cam: CAM };
};
