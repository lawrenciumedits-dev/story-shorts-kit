import * as THREE from "three";
import { setRamp, HARD, sunRig, canvasTex, rng, toon, flat, mesh, box, cyl, ball, contact } from "../../../../../toon/kit";
import { Look } from "../night";
import { Set3 } from "./common";
import { WideRiverBoatState, V3, World } from "../../../../types";
import { bake } from "./camp-kit";
import * as P from "./river-parts";
export const WATER = -0.25;
const FARY = 0.7;
export const GUARD: V3 = [-1.2, FARY, -18.2];
export const boatPoint = (s: WideRiverBoatState, local: V3): V3 => {
  const v = new THREE.Vector3(...local).applyAxisAngle(new THREE.Vector3(0, 1, 0), ((s.yaw ?? 0) * Math.PI) / 180);
  return [v.x + s.x, v.y + WATER + (s.bob ?? 0), v.z + s.z];
};
const clamp = (v: number) => Math.max(0, Math.min(1, v));
const LOOK: Look = {
  cInf: 5, fog: ["#e6e6f4", 18, 150], ink: { color: "#0b0712", widthNear: 3.7, widthFar: 1.8, depthLo: 0.006, depthHi: 0.012, distNear: 5, distFar: 30, farOpacity: 0.7, fadeNear: 14, fadeFar: 75 }, bloom: [0.18, 0.97],
  grade: { contrast: 1.06, sat: 1.1, vig: 0.45, shadow: [-0.008, -0.004, 0.02], light: [0.014, 0.006, -0.012], vigTint: [0.76, 0.74, 0.88] },
};
export const riverSet = (): Set3 => {
  setRamp(HARD);
  const scene = new THREE.Scene(); scene.background = new THREE.Color("#ffe2ac");
  const root = new THREE.Group(); scene.add(root);
  const from: V3 = [-3.2, 4.4, 3.0];
  sunRig(root, { from, color: "#ffeed2", k: 0.72, sky: "#bcd4ff", ground: "#c8a0a8", amb: 0.56 });
  const sun = root.children.find((o) => (o as THREE.DirectionalLight).isDirectionalLight) as THREE.DirectionalLight;
  const dir = new THREE.Vector3(...from).normalize(), aim = new THREE.Vector3(0, 0, -9);
  sun.position.copy(aim).addScaledVector(dir, 45); sun.target.position.copy(aim);
  const c = sun.shadow.camera; c.left = -18; c.right = 18; c.top = 18; c.bottom = -18; c.near = 5; c.far = 90; c.updateProjectionMatrix();
  sun.shadow.bias = -0.0004; sun.shadow.normalBias = 0.02; sun.shadow.radius = 2;
  const sm = new THREE.ShaderMaterial({
    side: THREE.BackSide, depthWrite: false, fog: false, uniforms: { a: { value: new THREE.Color("#ffdc9a") }, b: { value: new THREE.Color("#b4def6") }, c: { value: new THREE.Color("#3f92e4") } },
    vertexShader: "varying vec3 vP; void main(){ vP = (modelMatrix * vec4(position, 1.0)).xyz; gl_Position = projectionMatrix * viewMatrix * vec4(vP, 1.0); }",
    fragmentShader: "uniform vec3 a; uniform vec3 b; uniform vec3 c; varying vec3 vP; void main(){ float t = normalize(vP - cameraPosition).y; vec3 col = mix(a, b, smoothstep(0.02, 0.2, t)); col = mix(col, c, smoothstep(0.18, 0.6, t)); gl_FragColor = vec4(col, 1.0); }",
  });
  P.noink(mesh(root, new THREE.SphereGeometry(180, 48, 32), sm, 0, 0, 0, false, false));
  const at = (az: number, h: number, d: number) => new THREE.Vector3(Math.sin((az * Math.PI) / 180) * d, h, -Math.cos((az * Math.PI) / 180) * d);
  const card = (tex: THREE.Texture, w: number, h: number, pos: THREE.Vector3, o: Partial<THREE.MeshBasicMaterialParameters> = {}, order = 0.1) => { const m = P.flatCard(root, tex, w, h, pos.x, pos.y, pos.z, o, order); m.lookAt(0, 2, 5); return m; };
  const halo = canvasTex(256, 256, (g) => { const gr = g.createRadialGradient(128, 128, 0, 128, 128, 128); for (let i = 0; i <= 10; i++) { const t = i / 10; gr.addColorStop(t, `rgba(255,226,150,${0.95 * Math.pow(1 - t, 2)})`); } g.fillStyle = gr; g.fillRect(0, 0, 256, 256); });
  card(halo, 70, 70, at(11, 14, 131), {}, 0.1);
  card(canvasTex(256, 256, (g) => { g.fillStyle = "#fff6cc"; g.beginPath(); g.arc(128, 128, 120, 0, 7); g.fill(); }), 10, 10, at(11, 14, 128), {}, 0.2);
  const clouds = [P.cloudTex(4), P.cloudTex(9), P.cloudTex(22)];
  const drift = ([[-10, 30, 112, 27], [22, 36, 110, 22], [-1, 57, 105, 25], [-30, 16, 115, 26], [34, 17, 112, 29], [-50, 34, 105, 27], [55, 40, 108, 25], [-70, 20, 110, 30], [74, 22, 110, 28], [-100, 26, 105, 28], [100, 30, 105, 26], [-18, 72, 100, 24], [30, 68, 100, 24], [-135, 26, 105, 28], [135, 26, 105, 28]] as const).map(([az, h, d, w], i) => { const m = card(clouds[i % 3], w, w * 0.625, at(az, h, d), { alphaTest: 0.02, opacity: 0.95 }, 0.3); return { m, x: m.position.x, k: i }; });
  const grass = toon("#ffffff", P.grassTex()), mud = toon("#ffffff", (() => { const t = P.mudTex(); t.repeat.y = 4; return t; })()), bed = toon("#7c6444");
  P.strip(root, grass, [[60, 0], [-1.45, 0]], 5);
  P.noink(P.strip(root, mud, [[-1.45, 0.001], [-1.9, -0.09], [-2.25, WATER - 0.01], [-2.8, -0.75]], 5));
  P.noink(P.strip(root, mud, [[-16.5, -0.75], [-17.0, WATER - 0.01], [-17.3, 0.16]], 5));
  P.strip(root, grass, [[-17.3, 0.16], [-17.62, 0.6], [-17.95, FARY], [-150, FARY]], 5);
  P.noink(P.strip(root, bed, [[-2.8, -0.75], [-16.5, -0.75]], 5));
  const wt = P.waterTex(); wt.repeat.set(20, 14.6 / 9);
  P.noink(mesh(root, new THREE.PlaneGeometry(180, 14.9).rotateX(-Math.PI / 2), flat("#ffffff", wt, { fog: true }), 0, WATER, -9.6, false, false));
  const layer = (tex: THREE.Texture, w: number, d: number, x: number, y: number, z: number, o: Partial<THREE.MeshBasicMaterialParameters>, order: number) => {
    const m = P.noink(mesh(root, new THREE.PlaneGeometry(w, d).rotateX(-Math.PI / 2), flat("#ffffff", tex, { transparent: true, depthWrite: false, fog: true, polygonOffset: true, polygonOffsetFactor: -2, ...o }), x, y, z, false, false)); m.renderOrder = order; return m;
  };
  const r1 = P.rippleTex(3, 70, "#8fd6fa"), r2 = P.rippleTex(8, 44, "#d8f4ff");
  r1.repeat.set(20, 14.4 / 9); r2.repeat.set(15, 14.4 / 12);
  layer(r1, 180, 14.4, 0, WATER + 0.008, -9.6, { opacity: 0.85 }, 0.4);
  layer(r2, 180, 14.4, 0, WATER + 0.014, -9.6, { opacity: 0.6 }, 0.5);
  const refl = P.reflectTex(); refl.wrapS = THREE.RepeatWrapping; refl.repeat.set(5, 1);
  layer(refl, 180, 4.2, 0, WATER + 0.02, -14.95, { opacity: 0.55 }, 0.6);
  const glit = layer(P.glitterTex(), 4.2, 13, 2.2, WATER + 0.026, -10.2, { opacity: 0.6 }, 0.7);
  const foam = P.foamTex(); foam.repeat.set(36, 1);
  const foams = [layer(foam, 180, 0.2, 0, WATER + 0.012, -2.32, {}, 0.8), layer(foam, 180, 0.2, 0, WATER + 0.012, -16.93, { opacity: 0.8 }, 0.8)];
  const r = rng(64), still = new THREE.Group(); root.add(still);
  const trunk = toon("#9a6440"), buds = [toon("#c6e85a"), toon("#ffd0dc"), toon("#9ad24c"), toon("#fff2e8")];
  const leaves = [toon("#3fa838"), toon("#5cc040"), toon("#2f8f3a")], reed = [toon("#5a9a30"), toon("#8cbc3c"), toon("#c8b850")], cat = toon("#8a4a24");
  for (const [x, z, s] of [[-7.6, -21.5, 1.0], [-4.3, -25.5, 0.9], [3.6, -23.5, 1.25], [9.4, -20.4, 0.8], [-11.6, -20, 1.1], [12.5, -23, 1.2], [0.6, -31, 0.95], [-10, -30, 1.3], [9, -32, 1.0], [-15, -26, 1.3], [17, -27, 1.3], [-20, -21, 1.2], [21, -20, 1.15], [-26, -30, 1.4], [27, -32, 1.4], [-2.5, -38, 1.3], [14, -40, 1.4], [-18, -40, 1.5]] as const) P.tree(still, trunk, buds, x, FARY, z, s, r);
  for (const [x, z, s] of [[-9.6, -0.6, 0.95], [10.4, -0.2, 1.0], [-13, 5, 1.1], [13.5, 6, 1.05], [-17, -0.5, 1.2], [18, 1, 1.15]] as const) P.tree(still, trunk, buds, x, 0, z, s, r);
  for (const [x, z, s] of [[-4.6, -0.9, 1.0], [-5.6, -0.2, 0.8], [4.9, -0.8, 1.05], [5.9, 0.4, 0.75], [-7.2, 2.2, 1.0], [7.6, 2.6, 1.1], [-5.8, 4.4, 0.8], [6.2, 5.2, 0.85], [-10.5, 8, 1.2], [11, 9, 1.2]] as const) P.bush(still, leaves, x, 0, z, s, r);
  for (let x = -30; x <= 30; x += 2.3 + r() * 1.6) P.bush(still, leaves, x, FARY, -25.5 - r() * 2.5, 0.8 + r() * 0.8, r);
  for (const x of [-7.5, -6.3, 6.4, 7.8, -12, 13]) P.bush(still, leaves, x, FARY, -18.6 - r(), 0.9 + r() * 0.3, r);
  for (const x of [-12, -9.4, -7, -5.4, -4.1, -3.2, 3.1, 4.3, 5.8, 7.6, 10, 13]) P.reeds(still, reed, cat, x + (r() - 0.5) * 0.5, -0.14, -1.85 - r() * 0.35, 0.95 + r() * 0.35, r);
  for (const x of [-14, -10.5, -8.6, -6.6, -5.9, 5.9, 6.8, 9, 11.5, 15]) P.reeds(still, reed, cat, x + (r() - 0.5) * 0.6, -0.18, -17.08, 0.9 + r() * 0.3, r);
  const tuftM = [toon("#4fa42c"), toon("#7cca3a"), toon("#9cda48")], fl = [toon("#fffaf0"), toon("#ffd42c"), toon("#ff8ab0")];
  const tuft = (x: number, y: number, z: number, s: number) => { const m = tuftM[Math.floor(r() * 3)]; for (const [dx, a, h] of [[0, 0, 1], [-0.5, 0.45, 0.75], [0.5, -0.45, 0.7]] as const) { const t = mesh(still, new THREE.ConeGeometry(0.22 * s, h * s * 2, 4).translate(0, h * s, 0), m, x + dx * s * 0.5, y, z, false, true); t.rotation.z = a; P.noink(t); } };
  const flower = (x: number, y: number, z: number) => { const h = 0.08 + r() * 0.08, m = fl[Math.floor(r() * 3)]; P.noink(cyl(still, tuftM[0], 0.008, 0.008, h, x, y + h / 2, z, 5)); const f = ball(still, m, 0.045, x, y + h, z); f.scale.y = 0.45; f.castShadow = false; };
  for (let i = 0; i < 260; i++) { const x = -14 + r() * 28, z = -1.4 + r() * 11; if (Math.abs(x) < 3 && z < 1.2 && r() < 0.85) continue; tuft(x, 0, z, 0.05 + r() * 0.07); }
  for (let i = 0; i < 150; i++) { const x = -11 + r() * 22, z = -1.3 + r() * 8; if (Math.abs(x) < 2.8 && z < 1.2) continue; flower(x, 0, z); }
  for (let i = 0; i < 260; i++) { const x = -15 + r() * 30, z = -18 - r() * 9; if (Math.abs(x) < 3.2 && z > -19.2) continue; tuft(x, FARY, z, 0.06 + r() * 0.1); }
  for (let i = 0; i < 110; i++) { const x = -10 + r() * 20, z = -18 - r() * 7; if (Math.abs(x) < 3 && z > -19) continue; flower(x, FARY, z); }
  const dome = new THREE.SphereGeometry(1, 40, 14, 0, Math.PI * 2, 0, Math.PI / 2);
  const hill = (x: number, z: number, w: number, h: number, col: string) => { const m = mesh(still, dome, toon(col), x, FARY - 0.3, z, false, false); m.scale.set(w, h, w * 0.6); };
  for (const [x, z, w, h, col] of [[-30, -52, 17, 6, "#6cbc44"], [-4, -60, 19, 5, "#8cd04c"], [24, -54, 18, 7, "#58ac40"], [48, -50, 17, 8, "#7cc444"], [-55, -48, 18, 8, "#4ea43e"], [70, -30, 20, 9, "#6cbc44"], [-74, -26, 20, 9, "#8cd04c"], [-44, -92, 34, 15, "#7ab8b0"], [6, -105, 36, 12, "#90c2c8"], [50, -90, 34, 17, "#6aaab0"], [96, -60, 34, 17, "#7ab8b0"], [-96, -60, 34, 16, "#6aaab0"], [-80, 20, 26, 9, "#6cbc44"], [80, 20, 26, 9, "#58ac40"]] as const) hill(x, z, w, h, col);
  const farTree = [toon("#3f9a48"), toon("#5cb04c"), toon("#c8a070")];
  for (let i = 0; i < 60; i++) {
    const x = -44 + r() * 88, z = -34 - r() * 13, h = 0.5 + r() * 0.55, m = farTree[i % 3];
    cyl(still, trunk, 0.1, 0.14, h * 1.4, x, FARY + h * 0.7, z, 8);
    for (const [dx, dy, k] of [[0, 1.75, 1], [-0.7, 1.35, 0.65], [0.72, 1.4, 0.68], [0.1, 2.45, 0.62]] as const) ball(still, m, h * k, x + dx * h, FARY + dy * h, z + dy * 0.1).castShadow = false;
  }
  bake(still);
  const bagM = [toon("#d8b878"), toon("#c8a464"), toon("#e4c890")], tie = toon("#8a6a3c");
  const sides = new THREE.Group(), whole = new THREE.Group(); root.add(sides, whole);
  const core = toon("#b89258");
  const pile = (g: THREE.Group, x0: number, x1: number, seed: number) => {
    P.sandbags(g, bagM, tie, x0, x1, FARY, -18, rng(seed));
    box(g, core, x1 - x0 - 0.9, 0.55, 0.22, (x0 + x1) / 2, FARY + 0.275, -18.03);
    box(g, core, x1 - x0 - 1.7, 0.4, 0.2, (x0 + x1) / 2, FARY + 0.72, -18.05);
  };
  pile(sides, -5, -2.5, 3); pile(sides, 2.5, 5, 4); pile(whole, -5, 5, 5);
  bake(sides); bake(whole);
  const post = new THREE.Group(); root.add(post);
  const wood = toon("#c8823c"), woodD = toon("#8a5228"), cloth = toon("#8a9a4c"), metal = toon("#3c3a50");
  P.chair(post, wood, cloth, GUARD[0], FARY, GUARD[2], 0.3);
  P.stool(post, wood, woodD, GUARD[0] + 1.2, FARY, GUARD[2] + 0.05);
  const lx = GUARD[0] + 0.62, lz = GUARD[2] + 0.35;
  cyl(post, metal, 0.13, 0.15, 0.07, lx, FARY + 0.035, lz, 20); cyl(post, flat("#ffe07a"), 0.095, 0.095, 0.2, lx, FARY + 0.17, lz, 16);
  for (const a of [0.5, 2.6, 4.7]) cyl(post, metal, 0.012, 0.012, 0.22, lx + Math.cos(a) * 0.105, FARY + 0.18, lz + Math.sin(a) * 0.105, 6);
  cyl(post, metal, 0.05, 0.13, 0.09, lx, FARY + 0.32, lz, 20); mesh(post, new THREE.TorusGeometry(0.075, 0.012, 8, 20), metal, lx, FARY + 0.4, lz);
  const lampGlow = new THREE.Sprite(new THREE.SpriteMaterial({ map: halo, transparent: true, depthWrite: false, fog: false, opacity: 0.7, blending: THREE.AdditiveBlending }));
  lampGlow.position.set(lx, FARY + 0.18, lz + 0.12); lampGlow.scale.set(0.85, 0.85, 1); lampGlow.layers.set(3); lampGlow.renderOrder = 5; post.add(lampGlow);
  for (const [x, z, w, d] of [[GUARD[0], GUARD[2], 1.0, 0.8], [GUARD[0] + 1.2, GUARD[2] + 0.05, 0.7, 0.6], [lx, lz, 0.5, 0.4]] as const) P.noink(contact(post, x, FARY + 0.006, z, w, d, 0.4));
  const wk = P.wakeTex();
  const boats = Array.from({ length: 5 }, () => {
    const g = new THREE.Group(); root.add(g);
    P.boatHull(g);
    const wake = P.noink(mesh(g, new THREE.PlaneGeometry(2.6, 2.6).rotateX(-Math.PI / 2), flat("#ffffff", wk, { transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -4 }), -3.2, 0.03, 0, false, false));
    const ring = P.noink(mesh(g, new THREE.RingGeometry(0.93, 1.02, 48).rotateX(-Math.PI / 2), flat("#c8ecff", null, { transparent: true, opacity: 0.8, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -4 }), 0, 0.022, 0, false, false));
    wake.renderOrder = ring.renderOrder = 0.9; g.visible = false;
    return { g, wake, ring };
  });
  const mist: { m: THREE.Mesh; k: number; x: number; i: number }[] = [];
  const fogs = [P.fogTex(11), P.fogTex(29), P.fogTex(43)];
  ([[-6, 120, 1.0, 0.08, 0.45], [-10.5, 130, 1.4, 0.22, 0.6], [-14.5, 140, 1.5, 0.15, 0.55], [-16.4, 150, 1.0, -0.05, 0.25], [-27.5, 170, 3.6, 1.6, 0.75], [-46, 230, 7, 3.4, 0.9]] as const).forEach(([z, w, h, y, k], i) => {
    const t = fogs[i % 3]; t.wrapS = THREE.RepeatWrapping;
    const own = t.clone(); own.needsUpdate = true; own.wrapS = THREE.RepeatWrapping; own.repeat.set(w / (h * 14), 1);
    const m = P.flatCard(root, own, w, h, 0, y, z, { fog: false }, 1.2 + i * -0.01);
    const mm = m.material as THREE.MeshBasicMaterial;
    m.onBeforeRender = (_g, _s, cam) => { const d = Math.abs(cam.position.z - z), n = clamp((d - 0.4) / 3.5); mm.opacity = (m.userData.k as number) * n; };
    mist.push({ m, k, x: own.offset.x, i });
  });
  const set: Set3 = {
    scene, look: LOOK, actors: new Map(),
    lit: { from: -1, key: "#ffffff", shade: "#c9c3ea", rim: "rgba(255,190,92,0.95)" },
    shadow: { light: [dir.x * 60, dir.y * 60, dir.z * 60], planes: [
      { axis: "y", at: 0.004, k: 0.45, soft: 2, col: "#2e2070", v: [-1.45, 40] },
      { axis: "y", at: FARY + 0.004, k: 0.45, soft: 2, col: "#2e2070", v: [-60, -17.9] },
    ] },
    room: [-14, 14, 0.2, 10, -24, 14],
    apply: (w: World, T: number) => {
      const s = w.wideRiver ?? {}, fog = clamp(s.fog ?? 0.6), guard = (s.guard ?? 0) >= 0.5;
      mist.forEach((f) => { f.m.userData.k = clamp(f.k * fog * 1.45); f.m.visible = fog > 0.01; (f.m.material as THREE.MeshBasicMaterial).map!.offset.x = ((T * (0.006 + f.i * 0.0016) * (f.i % 2 ? -1 : 1)) % 1) + f.i * 0.31; });
      whole.visible = !guard; sides.visible = post.visible = guard;
      wt.offset.set((T * 0.006) % 1, 0);
      r1.offset.set((T * 0.018) % 1, 0.02 * Math.sin(T * 0.6));
      r2.offset.set((-T * 0.013) % 1, 0.03 * Math.sin(T * 0.47 + 2));
      refl.offset.x = 0.004 * Math.sin(T * 1.3);
      glit.scale.x = 1 + 0.09 * Math.sin(T * 2.2); glit.position.x = 2.2 + 0.08 * Math.sin(T * 1.4);
      foams.forEach((f, i) => (f.position.x = 0.12 * Math.sin(T * 0.9 + i * 2)));
      drift.forEach((d) => (d.m.position.x = d.x + 0.9 * Math.sin(T * 0.06 + d.k * 1.7)));
      boats.forEach((b, i) => {
        const st = s.boats?.[i];
        b.g.visible = !!st; if (!st) return;
        b.g.position.set(...boatPoint(st, [0, 0, 0])); b.g.rotation.y = ((st.yaw ?? 0) * Math.PI) / 180;
        const bob = st.bob ?? 0, push = clamp(st.push ?? 0);
        b.ring.position.y = 0.022 - bob; b.wake.position.y = 0.03 - bob;
        const p = 1 + 0.03 * Math.sin(T * 2.1 + i * 2); b.ring.scale.set(2.3 * p, 1, 0.9 * p);
        b.wake.visible = push > 0.01; (b.wake.material as THREE.MeshBasicMaterial).opacity = push;
        const q = 0.5 + 0.5 * Math.sin(T * 5 + i); b.wake.position.x = -3.1 - 0.22 * q; b.wake.scale.set(1 + 0.1 * q, 1, (0.6 + 0.4 * push) * (1 + 0.08 * q));
      });
    },
  };
  return set;
};
