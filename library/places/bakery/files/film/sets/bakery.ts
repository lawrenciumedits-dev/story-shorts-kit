import * as THREE from "three";
import { canvasTex, rng, setRamp, SOFT, toon, flat, mesh, box, ball, ext, glow, contact } from "../../../../../toon/kit";
import { WARM } from "../night";
import { group, noink, wrapTex, mat4, speck } from "./set-kit";
import { Set3 } from "./common";
import { goods, RED } from "./bakery-goods";
import { front } from "./bakery-front";
const BACK = -2.3, FRONT = 3.0, SIDE = 2.4, CEIL = 3.3;
export const bakerySet = (): Set3 => {
  setRamp(SOFT);
  const scene = new THREE.Scene(); scene.background = new THREE.Color("#8a5a3a");
  const root = group(scene), r = rng(52);
  const wallTex = wrapTex(canvasTex(512, 512, (g) => {
    g.fillStyle = "#f4d9a6"; g.fillRect(0, 0, 512, 512);
    speck(g, rng(3), 512, 512, 90, "rgba(214,158,92,0.14)", 22); speck(g, rng(4), 512, 512, 60, "rgba(255,240,205,0.22)", 26);
  }), 2, 2);
  const wall = toon("#ffffff", wallTex), wood = toon("#9a5a34"), woodD = toon("#6a3c28"), woodL = toon("#c98e56"), cream = toon("#fff0d2"), red = toon(RED), sage = toon("#8a9a6a");
  const flatWall = (w: number, x: number, y: number, z: number, turn: number) => mesh(root, new THREE.PlaneGeometry(w, CEIL).rotateY(turn), wall, x, y, z, false, true);
  flatWall(SIDE * 2, 0, CEIL / 2, BACK, 0);
  const len = FRONT - BACK, mid = (FRONT + BACK) / 2;
  for (const s of [-1, 1]) {
    flatWall(len, s * SIDE, CEIL / 2, mid, -s * Math.PI / 2);
    box(root, sage, 0.04, 0.9, len, s * (SIDE - 0.02), 0.45, mid).castShadow = false;
    box(root, woodD, 0.07, 0.06, len, s * (SIDE - 0.035), 0.93, mid).castShadow = false;
    for (let z = BACK + 0.3; z < FRONT; z += 0.36) box(root, toon("#76875a"), 0.012, 0.74, 0.025, s * (SIDE - 0.045), 0.44, z).castShadow = false;
    for (const z of [-0.9, 0.9]) {
      box(root, wood, 0.2, 0.04, 1.0, s * (SIDE - 0.1), 1.62, z).castShadow = false;
      for (let i = 0; i < 4; i++) { const c = ["#d9a352", "#b9603c", "#e8d2a6", "#8a9a6a"][(i + (z > 0 ? 1 : 0)) % 4]; const j = ball(root, toon(c), 0.085, s * (SIDE - 0.11), 1.73, z - 0.36 + i * 0.24); j.scale.set(1, 1.15, 1); ball(root, woodD, 0.035, s * (SIDE - 0.11), 1.84, z - 0.36 + i * 0.24); }
      box(root, woodL, 0.04, 0.5, 0.4, s * (SIDE - 0.02), 2.3, z + 0.1).castShadow = false;
      box(root, cream, 0.012, 0.4, 0.3, s * (SIDE - 0.045), 2.3, z + 0.1).castShadow = false;
      for (let i = -2; i <= 2; i++) { const e = ball(root, toon("#d9a02e"), 0.03, s * (SIDE - 0.055), 2.36 - Math.abs(i) * 0.03, z + 0.1 + i * 0.045); e.scale.set(0.3, 1.9, 0.7); e.rotation.x = i * 0.25; box(root, toon("#a8802e"), 0.008, 0.18, 0.008, s * (SIDE - 0.055), 2.22, z + 0.1 + i * 0.025).rotation.x = i * 0.13; }
    }
    for (const y of [0.45, 1.05]) { box(root, wood, 0.34, 0.04, 0.8, s * (SIDE - 0.17), y, 2.25); for (let i = 0; i < 3; i++) { const l = ball(root, toon(i % 2 ? "#d29448" : "#c4813c"), 0.14, s * (SIDE - 0.18), y + 0.1, 2.0 + i * 0.25); l.scale.set(1, 0.65, 0.8); } }
    for (const z of [1.86, 2.64]) box(root, woodD, 0.05, 1.3, 0.05, s * (SIDE - 0.33), 0.65, z);
  }
  mesh(root, new THREE.PlaneGeometry(SIDE * 2, len).rotateX(Math.PI / 2), toon("#e8c08a", null, { emissive: new THREE.Color("#3a2010") }), 0, CEIL, mid, false, false);
  for (const z of [-2.15, -1.2, 0, 1.2, 2.4]) box(root, woodD, SIDE * 2, 0.12, 0.16, 0, CEIL - 0.06, z).castShadow = false;
  const floor = wrapTex(canvasTex(1024, 1024, (g) => {
    const q = rng(6);
    for (let i = 0; i < 2; i++) for (let j = 0; j < 2; j++) {
      g.fillStyle = (i + j) % 2 ? "#d79a48" : "#f7e3b4"; g.fillRect(i * 512, j * 512, 512, 512);
      g.strokeStyle = "rgba(255,248,225,0.6)"; g.lineWidth = 12; g.lineCap = "round"; g.beginPath(); g.moveTo(i * 512 + 40, j * 512 + 120); g.lineTo(i * 512 + 40, j * 512 + 40); g.lineTo(i * 512 + 170, j * 512 + 40); g.stroke();
    }
    speck(g, q, 1024, 1024, 260, "rgba(120,70,40,0.14)", 7);
    g.strokeStyle = "#8a5a38"; g.lineWidth = 8; for (const v of [0, 512, 1024]) { g.beginPath(); g.moveTo(v, 0); g.lineTo(v, 1024); g.moveTo(0, v); g.lineTo(1024, v); g.stroke(); }
  }), (SIDE * 2) / 0.8, len / 0.8);
  mesh(root, new THREE.PlaneGeometry(SIDE * 2, len).rotateX(-Math.PI / 2), toon("#ffffff", floor), 0, 0, mid, false, true);
  for (let i = 0; i < 40; i++) { const c = ball(root, toon("#e9bc74"), 0.006 + r() * 0.008, -1.5 + r() * 3, 0.004, -0.55 + r() * 0.5); c.castShadow = false; }
  box(root, woodL, 3.0, 0.92, 0.36, 0, 0.46, -0.83);
  box(root, woodD, 3.04, 0.1, 0.42, 0, 0.05, -0.83);
  box(root, wood, 3.1, 0.07, 0.54, 0, 0.965, -0.9);
  box(root, woodL, 3.12, 0.022, 0.03, 0, 0.955, -0.625);
  for (let i = 0; i < 6; i++) {
    const x = -1.25 + i * 0.5, m = i % 2 ? red : cream;
    box(root, m, 0.43, 0.72, 0.022, x, 0.52, -0.643);
    box(root, m, 0.31, 0.58, 0.018, x, 0.52, -0.628);
  }
  contact(root, 0, 0.006, -0.62, 3.4, 0.5, 0.5, "70,30,20");
  const bake = goods(root), shop = front(root, wall);
  const tri = new THREE.Shape(); tri.moveTo(-0.075, 0); tri.lineTo(0.075, 0); tri.lineTo(0, -0.17); tri.closePath();
  const flags: { o: THREE.Object3D; i: number }[] = [], twine = toon("#7a4a30");
  const string = (x0: number, x1: number, z: number, y: number, sag: number, turn = 0) => {
    const n = Math.round(Math.abs(x1 - x0) / 0.19);
    for (let i = 0; i < n; i++) {
      const k = (i + 0.5) / n, a = x0 + (x1 - x0) * k, p = y - sag * 4 * k * (1 - k);
      const g = group(root, turn ? z : a, p, turn ? a : z); g.rotation.y = turn;
      const f = ext(g, red, tri, 0.006, 0, 0, 0); f.castShadow = false;
      box(g, twine, 0.19, 0.008, 0.008, 0, 0.004, 0).rotation.z = Math.atan(-sag * 4 * (1 - 2 * k) / (x1 - x0));
      flags.push({ o: f, i: flags.length });
    }
  };
  for (const [a, b] of [[-SIDE, 0], [0, SIDE]]) { string(a, b, BACK + 0.08, 3.12, 0.16); string(a, b, FRONT - 0.08, 3.1, 0.18); }
  for (const s of [-1, 1]) string(BACK, FRONT, s * (SIDE - 0.07), 3.05, 0.22, -Math.PI / 2);
  const lamp = group(root, -0.62, CEIL, -0.1);
  box(lamp, woodD, 0.014, 0.6, 0.014, 0, -0.3, 0).castShadow = false;
  const prof = [[0.05, 0.14], [0.1, 0.11], [0.18, 0.05], [0.26, -0.06]].map(([a, b]) => new THREE.Vector2(a, b));
  mesh(lamp, new THREE.LatheGeometry(prof, 32), toon(RED, null, { side: THREE.DoubleSide }), 0, -0.7, 0, false, false);
  noink(ball(lamp, flat("#fff2b8"), 0.08, 0, -0.74, 0)).castShadow = false;
  noink(glow(lamp, 0, -0.78, 0.05, 1.1, 0.9, "255,208,130", 0.5));
  const N = 70, motes = new THREE.InstancedMesh(new THREE.SphereGeometry(1, 6, 4), flat("#fff6d0", null, { transparent: true, opacity: 0.75 }), N);
  motes.frustumCulled = false; root.add(noink(motes));
  const md = Array.from({ length: N }, () => ({ x: r() * 3.2 - 1.2, y: r() * 2.4 + 0.15, z: r() * 3.4 - 0.5, p: r() * 6.3, s: 0.003 + r() * 0.004 }));
  const from: [number, number, number] = [-1.6, 4.4, 2.6];
  scene.add(new THREE.HemisphereLight("#ffe8c4", "#a8684a", 0.6 * Math.PI));
  const key = new THREE.DirectionalLight("#ffd29a", 0.55 * Math.PI);
  key.position.set(...from); key.target.position.set(0, 0.7, -0.6); key.castShadow = true; key.shadow.mapSize.set(4096, 4096);
  const c = key.shadow.camera; c.left = -4; c.right = 4; c.top = 4; c.bottom = -4; c.near = 0.5; c.far = 14; c.updateProjectionMatrix();
  key.shadow.bias = -0.0003; key.shadow.normalBias = 0.015; key.shadow.radius = 1.8;
  scene.add(key, key.target);
  const oven = new THREE.PointLight("#ff8a3a", 1.8, 3.2, 1); oven.position.set(-1.6, 1.1, -1.75);
  const bulb = new THREE.PointLight("#ffbc66", 1.6, 5, 1); bulb.position.set(-0.62, 2.4, -0.05);
  scene.add(oven, bulb);
  let font = false;
  return {
    scene, actors: new Map(),
    look: { ...WARM, fog: undefined },
    lit: { from: -1, key: "#fff0d4", shade: "#b4829c", rim: "rgba(255,180,86,0.95)" },
    shadow: {
      light: from,
      planes: [
        { axis: "y", at: 0.004, k: 0.4, soft: 3, col: "#4a1c28", u: [-SIDE, SIDE], v: [-0.6, FRONT] },
        { axis: "z", at: -0.62, k: 0.28, soft: 3, col: "#4a1c28", u: [-1.5, 1.5], v: [0, 0.84] },
      ],
    },
    room: [-2.1, 2.1, 0.2, 3.0, -1.95, 2.8],
    apply: (w, T) => {
      if (!font && [...(document.fonts as unknown as Iterable<FontFace>)].some((x) => x.family.replace(/["']/g, "") === "Pop" && x.status === "loaded")) { font = true; shop.list.forEach((f) => f()); }
      shop.turn(Math.max(0, Math.min(1, w.bakery?.sign ?? 0)));
      bake(T);
      oven.intensity = 1.8 * (1 + 0.08 * Math.sin(T * 9) + 0.05 * Math.sin(T * 23));
      flags.forEach((f) => (f.o.rotation.x = 0.12 * Math.sin(T * 1.6 + f.i * 0.7)));
      md.forEach((m, i) => motes.setMatrixAt(i, mat4(m.x + 0.1 * Math.sin(T * 0.4 + m.p), m.y + 0.08 * Math.sin(T * 0.3 + m.p * 2), m.z + 0.1 * Math.cos(T * 0.35 + m.p), m.s)));
      motes.instanceMatrix.needsUpdate = true;
    },
  };
};
