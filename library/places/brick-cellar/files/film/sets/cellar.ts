import * as THREE from "three";
import { canvasTex, rng, setRamp, SOFT, toon, flat, mesh, box, cyl, ball, glow, softSprite } from "../../../../../toon/kit";
import { WARM } from "../night";
import { group, noink, wrapTex } from "./set-kit";
import { Set3 } from "./common";
import { cellarProps } from "./cellar-props";
import { cellarDoor } from "./cellar-door";
const BACK = -2.2, FRONT = 7, SIDE = 2.3, SPRING = 1.7, TOP = 2.9;
const frac = (v: number) => v - Math.floor(v);
const sat = (v: number) => Math.max(0, Math.min(1, v));
const vaultY = (x: number) => SPRING + (TOP - SPRING) * Math.sqrt(Math.max(0, 1 - (x / SIDE) ** 2));
export const cellarSet = (): Set3 => {
  setRamp(SOFT);
  const scene = new THREE.Scene(); scene.background = new THREE.Color("#24142c");
  const root = group(scene), r = rng(43);
  const brickTex = (seed: number, base: string[], mortar: string) => wrapTex(canvasTex(512, 512, (g) => {
    const q = rng(seed); g.fillStyle = mortar; g.fillRect(0, 0, 512, 512);
    for (let j = 0; j < 8; j++) for (let i = -1; i < 4; i++) {
      const x = i * 128 + (j % 2) * 64, y = j * 64, c = base[Math.floor(q() * base.length)];
      g.fillStyle = c; g.fillRect(x + 5, y + 5, 118, 54); g.fillStyle = "rgba(255,220,180,0.18)"; g.fillRect(x + 10, y + 9, 90, 8);
    }
  }));
  const wallTex = brickTex(3, ["#b8705a", "#a8604e", "#c27c5e", "#9c5a50"], "#7c5a58"); wallTex.repeat.set(1 / 1.1, 1 / 0.8);
  const vaultTex = wallTex.clone(); vaultTex.needsUpdate = true;
  const wallM = toon("#ffffff", wallTex), vaultM = toon("#ffffff", vaultTex, { side: THREE.DoubleSide });
  const sh = new THREE.Shape();
  sh.moveTo(-SIDE, 0); sh.lineTo(0.65, 0); sh.lineTo(0.65, 2.0); sh.lineTo(1.65, 2.0); sh.lineTo(1.65, 0); sh.lineTo(SIDE, 0); sh.lineTo(SIDE, SPRING);
  for (let i = 1; i <= 30; i++) { const x = SIDE - (i / 30) * SIDE * 2; sh.lineTo(x, vaultY(x)); }
  sh.lineTo(-SIDE, 0);
  mesh(root, new THREE.ShapeGeometry(sh), wallM, 0, 0, BACK, false, true);
  const prof: [number, number][] = [[-SIDE, 0], [-SIDE, SPRING]];
  for (let i = 1; i < 36; i++) { const a = Math.PI - (i / 36) * Math.PI; prof.push([SIDE * Math.cos(a), SPRING + (TOP - SPRING) * Math.sin(a)]); }
  prof.push([SIDE, SPRING], [SIDE, 0]);
  const pos: number[] = [], uv: number[] = [], idx: number[] = []; let s = 0;
  prof.forEach(([x, y], i) => {
    if (i) s += Math.hypot(x - prof[i - 1][0], y - prof[i - 1][1]);
    pos.push(x, y, BACK, x, y, FRONT); uv.push(0, s, FRONT - BACK, s);
    if (i) { const k = i * 2; idx.push(k - 2, k, k - 1, k - 1, k, k + 1); }
  });
  const vg = new THREE.BufferGeometry(); vg.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3)); vg.setAttribute("uv", new THREE.Float32BufferAttribute(uv, 2)); vg.setIndex(idx); vg.computeVertexNormals();
  mesh(root, vg, vaultM, 0, 0, 0, false, true);
  const ribM = toon("#8c5048");
  for (const z of [BACK + 0.08, -0.95, 1.0, 3.0, 5.0]) for (let i = 1; i < prof.length; i++) {
    const [x0, y0] = prof[i - 1], [x1, y1] = prof[i];
    const o = box(root, ribM, Math.hypot(x1 - x0, y1 - y0) + 0.01, 0.07, 0.2, (x0 + x1) / 2, (y0 + y1) / 2, z); o.rotation.z = Math.atan2(y1 - y0, x1 - x0); o.castShadow = false;
  }
  const floorTex = wrapTex(canvasTex(512, 512, (g) => {
    const q = rng(9); g.fillStyle = "#4c3844"; g.fillRect(0, 0, 512, 512);
    for (let j = 0; j < 4; j++) for (let i = -1; i < 3; i++) {
      g.fillStyle = ["#9c7c6c", "#8c6e66", "#a8866e", "#94766a"][Math.floor(q() * 4)];
      g.beginPath(); g.roundRect(i * 170 + (j % 2) * 85 + 6, j * 128 + 6, 158, 116, 22); g.fill();
      g.fillStyle = "rgba(255,222,180,0.2)"; g.beginPath(); g.ellipse(i * 170 + (j % 2) * 85 + 60 + q() * 40, j * 128 + 40 + q() * 30, 30, 12, q(), 0, 7); g.fill();
    }
  }), (SIDE * 2) / 1.3, (FRONT - BACK) / 1.3);
  mesh(root, new THREE.PlaneGeometry(SIDE * 2, FRONT - BACK).rotateX(-Math.PI / 2), toon("#ffffff", floorTex), 0, 0, (FRONT + BACK) / 2, false, true);
  const tremble = cellarProps(root), door = cellarDoor(root);
  const lamp = group(root, 0.1, TOP, -0.5);
  const brass = toon("#d8a044", null, { emissive: new THREE.Color("#4a2808") }), iron = toon("#3c2c38");
  const hung = (o: THREE.Mesh) => { o.castShadow = false; return o; };
  hung(cyl(lamp, iron, 0.008, 0.008, 0.55, 0, -0.275, 0, 8));
  hung(cyl(lamp, brass, 0.04, 0.19, 0.11, 0, -0.6, 0, 28));
  hung(ball(lamp, brass, 0.11, 0, -0.93, 0)).scale.y = 0.65; hung(cyl(lamp, brass, 0.05, 0.075, 0.05, 0, -1.02, 0, 16)); hung(cyl(lamp, brass, 0.045, 0.055, 0.04, 0, -0.85, 0, 16));
  for (const x of [-0.13, 0.13]) hung(cyl(lamp, iron, 0.008, 0.008, 0.32, x, -0.78, 0, 8));
  noink(mesh(lamp, new THREE.CylinderGeometry(0.045, 0.065, 0.19, 20, 1, true), flat("#ffe0a0", null, { transparent: true, opacity: 0.35, depthWrite: false }), 0, -0.73, 0, false, false));
  const flame = noink(mesh(lamp, new THREE.SphereGeometry(0.032, 16, 12), flat("#fff2b0"), 0, -0.75, 0, false, false));
  const halo = noink(glow(lamp, 0, -0.75, 0.02, 1.1, 1.0, "255,176,80", 0.6));
  const spot = new THREE.SpotLight("#ffbe6c", 5.5, 9, 1.38, 0.75, 0.7); spot.position.set(0, -0.76, 0);
  spot.castShadow = true; spot.shadow.mapSize.set(2048, 2048); spot.shadow.bias = -0.0005; spot.shadow.normalBias = 0.02; spot.shadow.camera.near = 0.15; spot.shadow.camera.far = 9;
  const aim = new THREE.Object3D(); aim.position.set(0, -3, 0); spot.target = aim; lamp.add(spot, aim);
  const fill = new THREE.PointLight("#ffa858", 1.7, 4.5, 1); fill.position.set(0, -0.76, 0.15); lamp.add(fill);
  scene.add(new THREE.HemisphereLight("#8a68a8", "#3c2038", 0.55 * Math.PI));
  const poolTex = softSprite("255,170,80", 0.55);
  const pool = noink(mesh(root, new THREE.PlaneGeometry(2.8, 2.4).rotateX(-Math.PI / 2), flat("#ffffff", poolTex, { transparent: true, depthWrite: false, blending: THREE.AdditiveBlending }), 0.1, 0.006, -0.3, false, false));
  pool.renderOrder = 0.6;
  const crumbM = toon("#c89a80");
  const crumbs = Array.from({ length: 70 }, () => { const x = -1.9 + r() * 3.8; return { m: hung(ball(root, crumbM, 0.008 + r() * 0.016, x, 0, 0)), x, z: -1.8 + r() * 3, v: 0.5 + r() * 0.5, ph: r() }; });
  const puffTex = softSprite("220,184,160", 0.9);
  const sprite = () => { const o = noink(new THREE.Sprite(new THREE.SpriteMaterial({ map: puffTex, transparent: true, depthWrite: false, fog: false, opacity: 0 }))); o.renderOrder = 1; root.add(o); return o; };
  const puffs = Array.from({ length: 12 }, () => { const x = -1.7 + r() * 3.4; return { s: sprite(), x, z: -1.8 + r() * 1.4, v: 0.3 + r() * 0.2, ph: r() }; });
  const motes = Array.from({ length: 24 }, () => ({ s: sprite(), x: -0.8 + r() * 1.8, y: 0.8 + r() * 1.2, z: -1.2 + r() * 1.0, ph: r() * 6.3 }));
  const rig: [number, number, number] = [0.1, 4.2, -1.0];
  return {
    scene, actors: new Map(), look: { ...WARM, fog: undefined },
    lit: { from: 1, key: "#ffe2b0", shade: "#80588c", rim: "rgba(255,176,80,0.95)" },
    shadow: { light: rig, planes: [{ axis: "y", at: 0.004, k: 0.5, soft: 3, col: "#1c0a24", u: [-SIDE, SIDE], v: [BACK, FRONT] }] },
    room: [-2.1, 2.1, 0.2, 2.35, -0.4, 5],
    apply: (w, T) => {
      const shake = sat(w.brickCellar?.shake ?? 0);
      const sw = shake * 0.24 * Math.sin(T * 3.3) + 0.012 * Math.sin(T * 1.2), fw = shake * 0.11 * Math.sin(T * 2.5 + 1);
      lamp.rotation.set(fw, 0, sw); pool.position.set(0.1 + sw * 2.2, 0.006, -0.3 - fw * 2.2);
      rig[0] = 0.1 + sw * 2; rig[2] = -1.0 - fw * 2;
      const f = 1 + 0.05 * Math.sin(T * 11) + 0.035 * Math.sin(T * 27) - shake * 0.12 * Math.max(0, Math.sin(T * 17));
      spot.intensity = 5.5 * f; fill.intensity = 1.7 * f; flame.scale.set(1, 1.5 * f, 1);
      (halo.material as THREE.SpriteMaterial).opacity = 0.9 * f; (pool.material as THREE.MeshBasicMaterial).opacity = 0.55 * f;
      for (const c of crumbs) {
        const k = frac(T * c.v + c.ph), top = vaultY(c.x) - 0.08;
        c.m.visible = shake > 0.001 && c.ph < shake; c.m.position.set(c.x, top * (1 - k * k), c.z); c.m.rotation.set(T * 3 + c.ph, T * 2, 0);
      }
      for (const p of puffs) {
        const k = frac(T * p.v + p.ph);
        p.s.position.set(p.x, vaultY(p.x) - 0.1 - k * 0.8, p.z); p.s.scale.set(0.14 + 0.35 * k, 0.2 + 0.4 * k, 1); p.s.material.opacity = shake * 0.5 * Math.sin(Math.PI * k); p.s.visible = shake > 0.001;
      }
      for (const m of motes) { m.s.position.set(m.x + 0.08 * Math.sin(T * 0.35 + m.ph), m.y + 0.1 * Math.sin(T * 0.22 + m.ph * 3), m.z); m.s.scale.setScalar(0.016); m.s.material.opacity = 0.7; }
      tremble(T, shake); door(sat(w.brickCellar?.door ?? 0), T);
    },
  };
};
