import * as THREE from "three";
import { chipped, n2, pbr, put, skyMesh, softTex } from "../../../../../real/scene";
import { rng } from "../../../../../engine/paint";
import { stoneMaps, wetMaps } from "../../../../../real/textures";
import { World } from "../../../../types";
import { Set3, groundShadows, lightsOf, skyTint } from "./common";
import { town } from "./street-house";
import { farTown } from "./street-town";
const SUN = new THREE.Vector3(-0.66, 0.5, 0.42).normalize();
const ground = (scene: THREE.Scene) => {
  const r = rng(23);
  const base = wetMaps(93);
  base.map.repeat.set(70, 70); base.normalMap.repeat.set(70, 70);
  put(scene, new THREE.PlaneGeometry(120, 120).rotateX(-Math.PI / 2), pbr("#8a6e58", base, { roughness: 0.8, envMapIntensity: 0.4 }), [0, -0.012, -20], { cast: false });
  const tints = ["#b9a291", "#c6ae97", "#a89994", "#bfa999", "#b29983"].map((c) => new THREE.Color(c));
  const d = new THREE.Object3D(), S = 0.16;
  const stone = pbr("#ffffff", wetMaps(81), { roughness: 0.85, envMapIntensity: 0.4, normalScale: new THREE.Vector2(0.16, 0.16) });
  const stones = (geo: THREE.BufferGeometry, cap: number) => { const i = new THREE.InstancedMesh(geo, stone, cap); i.receiveShadow = true; i.count = 0; scene.add(i); return i; };
  const close = [0, 1, 2].map((v) => stones(chipped(1, 0.7, 1, 0.3, 0.025, v * 31, 3), 2400));
  const far = stones(new THREE.SphereGeometry(0.6, 10, 6), 34000);
  for (let row = 0, z = -9; z < 19; row++, z += S * 0.86) for (let x = -12 + (row % 2) * S * 0.5; x < 12; x += S * (1 + (r() - 0.5) * 0.14)) {
    const near = x > -4.6 && x < 4.6 && z > -4 && z < 4.6;
    const v = Math.floor(r() * 3), m = near && close[v].count < 2400 ? close[v] : far;
    if (m.count >= (m === far ? 34000 : 2400)) continue;
    const sx = S * (0.82 + r() * r() * 0.34), sz = S * (0.72 + r() * 0.2), hh = 0.036 + r() * 0.006;
    d.position.set(x + (r() - 0.5) * 0.018, 0.009 + r() * 0.002 - (m === far ? 0.006 : 0), z + (r() - 0.5) * 0.018);
    d.rotation.set((r() - 0.5) * 0.09, (r() - 0.5) * 0.9, (r() - 0.5) * 0.09);
    d.scale.set(sx, hh, sz); d.updateMatrix();
    m.setMatrixAt(m.count, d.matrix);
    m.setColorAt(m.count, tints[Math.floor(r() * 5)].clone().multiplyScalar(0.84 + r() * 0.22 + (n2(x * 0.7, z * 0.7) - 0.5) * 0.3));
    m.count++;
  }
  const blade = new THREE.ConeGeometry(0.008, 1, 4); blade.translate(0, 0.5, 0);
  const greens = ["#667a2c", "#8a9a3c", "#56702a"].map((c) => pbr(c, null, { roughness: 0.6 }));
  const spots: [number, number][] = [[-4.7, -5.9], [-3.3, -6.1], [-0.6, -6.3], [2.2, -6.3], [-5.5, -1.9], [-5.6, 0.9], [2.4, -1.9], [3.55, 1.0], [-2.75, -2.6], [2.1, -0.36]];
  for (const [x, z] of spots) for (let i = 0; i < 14; i++) {
    const b = put(scene, blade, greens[i % 3], [x + (r() - 0.5) * 0.16, 0, z + (r() - 0.5) * 0.12], { rz: (r() - 0.5) * 1.1, rx: (r() - 0.5) * 0.8 });
    b.scale.y = 0.05 + r() * 0.1;
  }
  const pebble = new THREE.IcosahedronGeometry(1, 1), grit = ["#6a5548", "#a58c74", "#4e4440"].map((c) => pbr(c, null, { roughness: 0.7 }));
  for (let i = 0; i < 120; i++) {
    const p = put(scene, pebble, grit[i % 3], [-2.8 + r() * 5.6, 0.03, -2.5 + r() * 5.5]);
    p.scale.setScalar(0.006 + r() * r() * 0.016); p.scale.y *= 0.6;
  }
  const flat = stoneMaps(97);
  for (const t of [flat.map, flat.normalMap]) t.repeat.set(20, 20);
  put(scene, new THREE.PlaneGeometry(40, 30).rotateX(-Math.PI / 2), pbr("#9c8470", flat, { roughness: 0.8 }), [0, -0.008, -24], { cast: false });
};
export const streetSet = (gl: THREE.WebGLRenderer): Set3 => {
  const scene = new THREE.Scene();
  const skyOnly = new THREE.Scene(); skyOnly.add(skyMesh(SUN));
  const pmrem = new THREE.PMREMGenerator(gl);
  scene.environment = pmrem.fromScene(skyOnly, 0, 0.1, 200).texture;
  scene.environmentIntensity = 0.35;
  scene.add(skyMesh(SUN));
  const sun = new THREE.DirectionalLight("#ffbe6a", 5.4);
  const focus = new THREE.Vector3(0, 0.8, -3);
  sun.position.copy(focus).addScaledVector(SUN, 18); sun.target.position.copy(focus);
  sun.castShadow = true; sun.shadow.mapSize.set(4096, 4096);
  const view = new THREE.Matrix4().lookAt(sun.position, focus, new THREE.Vector3(0, 1, 0)).setPosition(sun.position).invert();
  const b = new THREE.Box3();
  for (const x of [-7.5, 7]) for (const y of [0, 4.5]) for (const z of [-9, 4]) b.expandByPoint(new THREE.Vector3(x, y, z).applyMatrix4(view));
  const c = sun.shadow.camera;
  c.left = b.min.x; c.right = b.max.x; c.bottom = b.min.y; c.top = b.max.y; c.near = Math.max(0.5, -b.max.z - 4); c.far = -b.min.z + 2; c.updateProjectionMatrix();
  sun.shadow.bias = -0.00025; sun.shadow.normalBias = 0.012; sun.shadow.radius = 4;
  const fill = new THREE.DirectionalLight("#a8c0ff", 0.8); fill.position.set(2.5, 2.2, 4);
  scene.add(sun, sun.target, fill, new THREE.HemisphereLight("#9ab4ff", "#7a5436", 0.75));
  ground(scene);
  const houses = town(scene);
  farTown(scene, houses.lit);
  const r = rng(9), mote = softTex("rgba(255,220,150,1)", "rgba(255,200,120,0)");
  const dust = Array.from({ length: 70 }, () => {
    const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: mote, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending }));
    s.scale.setScalar(0.006 + r() * r() * 0.018); s.userData = { p: new THREE.Vector3(-2.2 + r() * 4.4, 0.2 + r() * 2.4, -3 + r() * 3), a: r() * 6.28, v: 0.5 + r() }; scene.add(s); return s;
  });
  const shadows = groundShadows(true, 0.7, -0.45);
  const lights = lightsOf(scene), lit = houses.lit as THREE.MeshBasicMaterial, warm = lit.color.clone();
  const real = { scene, water: null, waterY: 0, mirrorUniforms: null, hidden: [] as THREE.Object3D[], sunDir: new THREE.Vector3(0, 0.3, 1).normalize(), exposure: 0.95, shadows, hazeAmt: 0.45, focus: { near: 2.7, far: 5.5 } };
  const apply = (w: World, T: number) => {
    houses.sway(T);
    scene.traverse((o) => { const u = ((o as THREE.Mesh).material as THREE.ShaderMaterial | undefined)?.uniforms; if (u?.uTime && o.name === "sky") { u.uTime.value = T * 0.6; u.uFill.value = w.skyFill ?? 0.45; u.uNight.value = w.night ?? 0; } });
    skyTint(scene, w.sky ?? [1.05, 1.02, 1]);
    const dim = 1 - 0.75 * Math.max(w.night ?? 0, w.dim ?? 0);
    for (const l of lights) l.o.intensity = l.i * dim;
    lit.color.copy(warm).multiplyScalar(1 - 0.7 * (w.night ?? 0));
    real.exposure = 0.95 * (w.exposure ?? 1);
    for (const s of dust) {
      const { p, a, v } = s.userData, ph = (((T * v * 0.1 + a / 6.28) % 1) + 1) % 1;
      s.position.set(p.x + (ph - 0.5) * 0.4 + 0.04 * Math.sin(T * v + a), p.y + (ph - 0.5) * 0.18, p.z);
      s.material.opacity = 0.55 * Math.sin(Math.PI * ph) * dim;
    }
  };
  apply({}, 0);
  return { real, apply, actors: new Map(), shade: shadows.draw };
};
