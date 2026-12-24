import * as THREE from "three";
import { G, canvasTex, rng, toon, mesh, box, cyl, tube, glow } from "../../../../../toon/kit";
import { TAU, noink, mat4, words, say, speck, wrapTex } from "./set-kit";
const brickTex = (base: string, seed: number) => canvasTex(512, 256, (g) => {
  const r = rng(seed); g.fillStyle = "#d8b294"; g.fillRect(0, 0, 512, 256);
  for (let y = 0; y < 8; y++) for (let x = -1; x < 8; x++) { g.fillStyle = base; g.fillRect(x * 68 + (y % 2) * 34 + 3, y * 32 + 3, 62, 26); g.fillStyle = r() < 0.5 ? `rgba(90,30,30,${r() * 0.3})` : `rgba(255,200,150,${r() * 0.28})`; g.fillRect(x * 68 + (y % 2) * 34 + 3, y * 32 + 3, 62, 26); }
});
const plankTex = (base: string, seed: number) => canvasTex(512, 256, (g) => {
  const r = rng(seed); g.fillStyle = base; g.fillRect(0, 0, 512, 256);
  for (let x = 0; x < 512; x += 48) { g.fillStyle = `rgba(${r() < 0.5 ? "60,26,30" : "255,196,140"},${r() * 0.2})`; g.fillRect(x, 0, 45, 256); g.fillStyle = "rgba(50,22,28,0.55)"; g.fillRect(x + 45, 0, 4, 256); }
  speck(g, r, 512, 256, 260, "rgba(60,30,30,0.25)", 3);
});
export type Stand = { g: THREE.Group; n: number; depth: number; top: (i: number) => number };
export const terrace = (root: THREE.Object3D, x: number, z: number, turn: number, width: number, n: number, depth: number, h0: number, rise: number, wall: number): Stand => {
  const g = new THREE.Group(); g.position.set(x, 0, z); g.rotation.y = turn; root.add(g);
  const top = (i: number) => h0 + i * rise;
  const rep = (t: THREE.Texture, u: number, v: number) => wrapTex(t, u, v);
  const riser = toon("#ffffff", rep(plankTex("#8d5d46", 2), width / 3, 1)), nose = toon("#d8a97c"), dark = toon("#5c3a38");
  box(g, toon("#ffffff", rep(brickTex("#b4604a", 3), width / 2.4, 1)), width, h0, depth, 0, h0 / 2, -depth / 2).castShadow = false;
  for (let i = 1; i < n; i++) box(g, i % 2 ? riser : toon("#e8d2c4", riser.map), width, rise, depth, 0, top(i) - rise / 2, -(i + 0.5) * depth).castShadow = false;
  for (let i = 0; i < n; i++) box(g, nose, width, 0.07, 0.1, 0, top(i) - 0.035, -i * depth).castShadow = false;
  const back = -n * depth, hb = top(n - 1) + wall;
  box(g, toon("#ffffff", rep(plankTex("#77493c", 6), width / 3, 1)), width, hb, 0.2, 0, hb / 2, back - 0.1).castShadow = false;
  box(g, nose, width + 0.1, 0.14, 0.34, 0, hb + 0.05, back - 0.1).castShadow = false;
  for (const i of [2, 5]) if (i < n) {
    for (let px = -width / 2 + 0.2; px <= width / 2; px += 2.4) cyl(g, dark, 0.035, 0.035, 0.62, px, top(i) + 0.31, -i * depth - 0.12, 8).castShadow = false;
    const bar = cyl(g, dark, 0.045, 0.045, width, 0, top(i) + 0.62, -i * depth - 0.12, 8); bar.rotation.z = Math.PI / 2; bar.castShadow = false;
  }
  return { g, n, depth, top };
};
export const fence = (root: THREE.Object3D) => {
  const white = toon("#f6ead2");
  const post = new THREE.BoxGeometry(0.1, 0.8, 0.035), cap = new THREE.ConeGeometry(0.07, 0.1, 4).rotateY(Math.PI / 4).scale(1, 1, 0.35);
  const n = 100, a = new THREE.InstancedMesh(post, white, n), b = new THREE.InstancedMesh(cap, white, n);
  for (let i = 0; i < n; i++) { const x = -12.4 + i * 0.25; a.setMatrixAt(i, mat4(x, 0.4, -2.8)); b.setMatrixAt(i, mat4(x, 0.845, -2.8)); }
  for (const im of [a, b]) { im.castShadow = im.receiveShadow = true; im.frustumCulled = false; root.add(im); }
  box(root, white, 25, 0.07, 0.06, 0, 0.72, -2.77); box(root, white, 25, 0.07, 0.06, 0, 0.28, -2.77);
};
export const leftThings = (root: THREE.Object3D) => {
  const g0 = new THREE.Group(); g0.visible = false; root.add(g0);
  const stripes = canvasTex(64, 512, (g) => { for (let i = 0; i < 12; i++) { g.fillStyle = i % 2 ? "#fbeed0" : "#d23a34"; g.fillRect(0, i * 42, 64, 43); } g.fillStyle = "#fbeed0"; for (let x = 4; x < 64; x += 12) g.fillRect(x, 494, 6, 18); });
  const wool = toon("#ffffff", stripes);
  const hang = (x: number, z: number, len: number, tilt: number) => { const m = box(g0, wool, 0.22, len, 0.045, x, 0.93 - len / 2, z); m.rotation.z = tilt; };
  hang(0.72, -2.71, 0.7, -0.05); hang(1.04, -2.72, 0.5, 0.09);
  const over = box(g0, toon("#d23a34"), 0.55, 0.09, 0.2, 0.88, 0.93, -2.77); over.rotation.z = -0.03;
  const wood = toon("#c98a4a"), dk = toon("#8a5432");
  const rat = new THREE.Group(); rat.position.set(-0.85, 0.99, -2.75); rat.rotation.z = 0.2; g0.add(rat);
  box(rat, wood, 0.46, 0.05, 0.09, 0, 0.07, 0); box(rat, wood, 0.46, 0.05, 0.09, 0, -0.07, 0); box(rat, dk, 0.06, 0.19, 0.1, 0.22, 0, 0); box(rat, dk, 0.2, 0.035, 0.07, 0.06, 0, 0);
  const cog = cyl(rat, dk, 0.085, 0.085, 0.07, -0.13, 0, 0, 9); cog.rotation.x = Math.PI / 2;
  cyl(rat, wood, 0.032, 0.026, 0.4, -0.13, -0.13, 0.05, 10);
  g0.traverse((o) => (o.castShadow = true));
  return (on?: boolean) => (g0.visible = !!on);
};
export const grandstand = (s: Stand, width: number) => {
  const g = s.g, back = -s.n * s.depth, iron = toon("#5b4050"), trim = toon("#fbeed4");
  for (let x = -width / 2 + 0.3; x <= width / 2; x += (width - 0.6) / 6) { cyl(g, iron, 0.08, 0.08, 5.0, x, 2.5, 0.1, 10).castShadow = false; cyl(g, iron, 0.08, 0.08, 5.1, x, 2.55, back, 10).castShadow = false; }
  const tiles = wrapTex(canvasTex(256, 256, (c) => { c.fillStyle = "#cc4a36"; c.fillRect(0, 0, 256, 256); for (let y = 0; y < 256; y += 32) for (let x = -32; x < 256; x += 32) { c.fillStyle = "#b23b2e"; c.beginPath(); c.arc(x + ((y / 32) % 2) * 16 + 16, y + 16, 15, 0, Math.PI); c.fill(); } }), width / 3, 1.4);
  const roof = toon("#ffffff", tiles), ridgeZ = back / 2;
  for (const [z0, y0, z1, y1] of [[0.5, 5.0, ridgeZ, 6.6], [ridgeZ, 6.6, back - 0.4, 5.1]]) {
    const L = Math.hypot(z1 - z0, y1 - y0), m = box(g, roof, width + 0.8, 0.14, L, 0, (y0 + y1) / 2, (z0 + z1) / 2); m.rotation.x = Math.atan2(y1 - y0, z0 - z1); m.castShadow = false;
  }
  box(g, trim, width + 0.8, 0.28, 0.08, 0, 4.92, 0.52).castShadow = false;
  for (let x = -width / 2; x <= width / 2; x += 0.55) { const t = mesh(g, new THREE.ConeGeometry(0.22, 0.34, 3), trim, x, 4.66, 0.52, false, false); t.rotation.z = Math.PI; }
  const flags: THREE.Mesh[] = [], cols = ["#f2b52c", "#3f7fd6", "#d8423a", "#3f9a58"];
  for (let i = 0; i < 7; i++) {
    const x = -width / 2 + 0.6 + (i * (width - 1.2)) / 6; cyl(g, trim, 0.035, 0.035, 1.3, x, 7.2, ridgeZ, 8).castShadow = false;
    const sh = new THREE.Shape(); sh.moveTo(0, 0); sh.lineTo(0.9, -0.24); sh.lineTo(0, -0.52); sh.closePath();
    flags.push(mesh(g, new THREE.ShapeGeometry(sh), toon(cols[i % 4], null, { side: THREE.DoubleSide }), x, 7.85, ridgeZ, false, false));
  }
  return (T: number) => flags.forEach((f, i) => (f.rotation.y = 0.45 * Math.sin(T * 2.1 + i * 1.7)));
};
export const scoreboard = (root: THREE.Object3D, redraw: (() => void)[]) => {
  const X = 5.5, Y = 8.55, Z = 36.2, W = 8.4, H = 4.8;
  let score: [number, number] = [1, 1];
  const draw = (g: G) => {
    g.fillStyle = "#7a4632"; g.fillRect(0, 0, 1024, 585);
    for (let y = 0; y < 585; y += 58) { g.fillStyle = "rgba(50,20,24,0.45)"; g.fillRect(0, y, 1024, 5); g.fillStyle = "rgba(255,190,130,0.12)"; g.fillRect(0, y + 6, 1024, 12); }
    g.strokeStyle = "#f7e4ba"; g.lineWidth = 18; g.strokeRect(20, 20, 984, 545);
    say(g, "HOME", 268, 112, 122, "#fff3d6", 420, "#2a1418"); say(g, "AWAY", 756, 112, 122, "#fff3d6", 420, "#2a1418");
    [268, 756].forEach((x, i) => { g.fillStyle = "#2b1c26"; g.beginPath(); g.roundRect(x - 190, 196, 380, 350, 30); g.fill(); say(g, String(score[i]), x, 388, 330, "#ffd23c", 350); });
    say(g, "-", 512, 370, 150, "#fff3d6", 90, "#2a1418");
  };
  const tex = words(1024, 585, draw, redraw);
  const face = mesh(root, new THREE.PlaneGeometry(W, H), new THREE.MeshBasicMaterial({ map: tex }), X, Y, Z, false, false); face.rotation.y = Math.PI;
  const wood = toon("#8a5238"), trim = toon("#f2dcae");
  box(root, wood, W + 0.3, H + 0.3, 0.2, X, Y, Z + 0.12).castShadow = false;
  for (const s of [-1, 1]) { box(root, wood, 0.3, 1.6, 0.3, X + s * 3.3, Y - H / 2 - 0.6, Z + 0.3); box(root, trim, 0.2, H + 0.5, 0.24, X + s * (W / 2 + 0.12), Y, Z); }
  for (const s of [-1, 1]) box(root, trim, W + 0.44, 0.2, 0.24, X, Y + s * (H / 2 + 0.12), Z);
  const wy = Y + H / 2 + 0.3;
  mesh(root, new THREE.TorusGeometry(0.62, 0.21, 12, 36), toon("#4f7a42"), X, wy, Z - 0.25, false, false);
  for (let i = 0; i < 12; i++) { const a = (i / 12) * TAU; mesh(root, new THREE.SphereGeometry(0.09, 10, 8), toon(i % 3 ? "#d8342e" : "#ffd23c"), X + Math.cos(a) * 0.62, wy + Math.sin(a) * 0.62, Z - 0.46, false, false); }
  for (const s of [-1, 1]) { const b = mesh(root, new THREE.ConeGeometry(0.24, 0.52, 4), toon("#d8342e"), X + s * 0.25, wy - 0.66, Z - 0.48, false, false); b.rotation.z = -s * Math.PI / 2; }
  const at = (t: number): [number, number, number] => [X - W / 2 + t * W, Y - H / 2 - 0.12 - Math.abs(Math.sin(t * 3 * Math.PI)) * 0.38, Z - 0.32];
  tube(root, toon("#3a2430"), Array.from({ length: 25 }, (_, i) => at(i / 24)), 0.022).castShadow = false;
  const lamps = Array.from({ length: 15 }, (_, i) => {
    const [x, y, z] = at((i + 0.5) / 15), col = ["#ff6a4a", "#ffd23c", "#7fcf72", "#6fb8f0"][i % 4];
    const m = mesh(root, new THREE.SphereGeometry(0.2, 14, 10), new THREE.MeshBasicMaterial({ color: col }), x, y - 0.26, z, false, false); m.scale.y = 1.25; return m;
  });
  return (s: [number, number] | undefined, T: number) => {
    const next = s ?? [1, 1];
    if (next[0] !== score[0] || next[1] !== score[1]) { score = [next[0], next[1]]; draw((tex.image as HTMLCanvasElement).getContext("2d")!); tex.needsUpdate = true; }
    lamps.forEach((l, i) => (l.rotation.z = 0.12 * Math.sin(T * 1.8 + i)));
  };
};
export const town = (root: THREE.Object3D) => {
  const r = rng(61);
  const walls = [["#b8634a", 11], ["#c4785a", 12], ["#a2564e", 13]].map(([c, s]) => toon("#ffffff", wrapTex(brickTex(c as string, s as number), 2, 3)));
  const roofs = ["#6c5070", "#8a4a48", "#57486a"].map((c) => toon(c)), pot = toon("#d8835a"), stack = toon("#9a4e42");
  const win = [new THREE.MeshBasicMaterial({ color: "#ffd27a" }), new THREE.MeshBasicMaterial({ color: "#7b6488" })];
  const smokes: { s: THREE.Sprite; x: number; y: number; z: number; ph: number }[] = [];
  const row = (cx: number, cz: number, turn: number, n: number, wallH: number) => {
    const g = new THREE.Group(); g.position.set(cx, 0, cz); g.rotation.y = turn; root.add(g);
    let x = -(n * 5.4) / 2;
    for (let i = 0; i < n; i++) {
      const w = 4.6 + r() * 1.4, h = wallH + r() * 1.6, k = Math.floor(r() * 3);
      box(g, walls[k], w, h, 5, x + w / 2, h / 2, 0).castShadow = false;
      const tri = new THREE.Shape(); tri.moveTo(-w / 2 - 0.2, 0); tri.lineTo(w / 2 + 0.2, 0); tri.lineTo(0, 2.3); tri.closePath();
      mesh(g, new THREE.ExtrudeGeometry(tri, { depth: 5.4, bevelEnabled: true, bevelSegments: 1, bevelSize: 0, bevelThickness: 0.001 }), roofs[(k + i) % 3], x + w / 2, h, -2.7, false, false);
      for (const dx of [-1.1, 1.1]) for (const dy of [1.3, 3.2]) box(g, win[r() < 0.45 ? 0 : 1], 0.8, 1.0, 0.06, x + w / 2 + dx, h - dy, 2.53).castShadow = false;
      const sx = x + w * (r() < 0.5 ? 0.22 : 0.78), sy = h + 2.0;
      box(g, stack, 0.8, 2.0, 0.8, sx, sy, 0).castShadow = false;
      for (const d of [-0.18, 0.18]) cyl(g, pot, 0.13, 0.16, 0.45, sx + d, sy + 1.2, 0, 8).castShadow = false;
      if (i % 2 === 0) {
        g.updateMatrixWorld(true);
        const p = g.localToWorld(new THREE.Vector3(sx, sy + 1.6, 0));
        for (let j = 0; j < 4; j++) { const s = noink(glow(root, p.x, p.y, p.z, 1, 1, "255,238,224", 0.7, -5)); s.material.blending = THREE.NormalBlending; smokes.push({ s, x: p.x, y: p.y, z: p.z, ph: j / 4 + r() * 0.1 }); }
      }
      x += w + 0.15;
    }
  };
  row(0, -27, 0, 10, 5.5); row(0, 58, Math.PI, 11, 8); row(-30, 14, Math.PI / 2, 11, 6); row(30, 14, -Math.PI / 2, 11, 6);
  return (T: number, fog: number) => {
    const k = Math.max(0, 1 - fog * 2);
    for (const o of smokes) {
      const a = (o.ph + T * 0.09) % 1;
      o.s.position.set(o.x + a * a * 2.6, o.y + a * 3.6, o.z); o.s.scale.setScalar(0.8 + a * 2.4);
      o.s.material.opacity = k * Math.sin(a * Math.PI) * 0.85;
    }
  };
};
