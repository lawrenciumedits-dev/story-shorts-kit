import * as THREE from "three";
import { box, pbr, put } from "../../../../../real/scene";
import { makeWorld } from "../../anim/act";
import { doorLock } from "./door-lock";
import { flatWindow } from "./door-window";
import { paperTower } from "./door-towers";
import { backOfHouse, farTown } from "./door-town";
import { World } from "../../../../types";
import { buildScene } from "../../../../../real/scene";
import { Set3, basic, group, groundShadows, lightsOf, skyTint } from "./common";
export const WALL_X = (z: number) => 1.4 + 0.5774 * z;
const simpleHouse = (p: THREE.Object3D, lit: THREE.Material, x: number, z: number, side: 1 | -1, w: number, h: number, i: number) => {
  const g = group(p, x, 0, z);
  const wall = pbr(["#d8b48c", "#c99a80", "#e0c9a2", "#b9a6a0", "#cf9170", "#d9bd94"][i % 6], null, { roughness: 0.9 });
  box(g, wall, 2, h, w, [side, h / 2, 0]);
  const rise = 0.75, len = Math.hypot(1.2, rise), a = Math.atan2(rise, 1.2);
  const roof = pbr(["#8c4536", "#5f5660", "#9c5638"][i % 3], null, { roughness: 0.6 });
  for (const s of [-1, 1]) { box(g, roof, len, 0.1, w + 0.1, [side + s * 0.57, h + rise / 2, 0], { rz: -s * a }); for (let k = 0; k < 6; k++) { const t = (k + 0.5) / 6; box(g, roof, 0.07, 0.06, w + 0.12, [side + s * 1.14 * t, h + rise * (1 - t) + 0.07, 0], { rz: -s * a }); } }
  box(g, wall, 0.3, 0.7, 0.3, [side * 0.7, h + rise, w * 0.25]);
  for (let c = 0; c < 2; c++) for (let j = 0; 0.8 + j * 1.05 < h - 0.4; j++) {
    const wz = (c - 0.5) * w * 0.48, wy = 0.85 + j * 1.05;
    box(g, pbr("#e8dcc4", null), 0.05, 0.56, 0.46, [0, wy, wz]);
    box(g, (i + c + j) % 4 === 0 ? lit : pbr("#24304a", null, { metalness: 0.7, roughness: 0.1 }), 0.06, 0.48, 0.38, [-side * 0.005, wy, wz]);
    box(g, pbr("#e8dcc4", null), 0.08, 0.025, 0.4, [-side * 0.01, wy, wz]);
  }
};
export const doorSet = (gl: THREE.WebGLRenderer): Set3 => {
  const real = buildScene(gl), scene = real.scene;
  const life = makeWorld(scene, (real.water?.material as THREE.ShaderMaterial | undefined) ?? null);
  const sun = lightsOf(scene).find((l) => (l.o as THREE.DirectionalLight).isDirectionalLight)!.o as THREE.DirectionalLight;
  const c = sun.shadow.camera; c.left = -9; c.right = 9; c.top = 9; c.bottom = -7; c.far = 40; c.updateProjectionMatrix();
  scene.fog = new THREE.FogExp2("#000000", 0);
  (scene.fog as THREE.FogExp2).color.setRGB(0.022, 0.04, 0.115);
  const near = group(scene);
  const stone = pbr("#8a7466", null, { roughness: 0.75 });
  put(near, new THREE.PlaneGeometry(30, 46).rotateX(-Math.PI / 2), pbr("#6d5a4c", null, { roughness: 0.85 }), [0, -0.02, 24], { cast: false });
  const cob = new THREE.InstancedMesh(new THREE.SphereGeometry(0.5, 8, 5), stone, 9000), d = new THREE.Object3D();
  let n = 0;
  for (let row = 0, z = 2.3; z < 22 && n < 9000; row++, z += 0.17) for (let x = -3.6 + (row % 2) * 0.09; x < 2.9 && n < 9000; x += 0.19) { d.position.set(x, -0.012, z); d.scale.set(0.175, 0.06, 0.15); d.rotation.y = Math.sin(x * 9 + z * 5) * 0.3; d.updateMatrix(); cob.setMatrixAt(n, d.matrix); cob.setColorAt(n, new THREE.Color(["#b9a598", "#c6b09c", "#a89a97", "#b29b8c"][(n * 7 + row) % 4])); n++; }
  cob.count = n; cob.receiveShadow = true; near.add(cob);
  const nearR = group(near);
  const lit = basic("#ffb050", 1.6); lit.name = "warmwin";
  for (let i = 0; i < 9; i++) { simpleHouse(near, lit, -4.3 - (i % 3) * 0.15, 1.2 + i * 3.1, -1, 2.9, 2.4 + ((i * 7) % 4) * 0.35, i); simpleHouse(nearR, lit, 3.2 + (i % 2) * 0.2, 2.5 + i * 3.1, 1, 2.9, 2.5 + ((i * 5) % 4) * 0.3, i + 2); }
  for (let i = 0; i < 4; i++) simpleHouse(near, lit, -7.2, -2 + i * 7, -1, 4, 3.3, i + 1);
  const wall = group(scene, WALL_X(-2.35), 0, -2.35); wall.rotation.y = Math.atan2(-0.866, 0.5);
  const u = (z: number) => (z + 2.35) / 0.866;
  backOfHouse(wall); farTown(scene, lit);
  const win = flatWindow(wall, scene, u(-1.0), 2.78);
  const hinge = scene.getObjectByName("doorhinge")!, lock = doorLock(wall, scene.getObjectByName("doorleaf")!);
  const signPivot = scene.getObjectByName("signpivot")!;
  const post = scene.getObjectByName("post")!;
  post.position.set(-1.45, 0, -1.75);
  scene.updateMatrixWorld(true); const wp = new THREE.Vector3(); scene.traverse((o) => { if ((o as THREE.Mesh).isMesh && o.getWorldPosition(wp).z < -40) o.receiveShadow = false; });
  const warms = new Map<THREE.MeshBasicMaterial, THREE.Color>();
  scene.traverse((o) => { const m = (o as THREE.Mesh).material as THREE.MeshBasicMaterial | undefined; if (m && !Array.isArray(m) && m.name === "warmwin") warms.set(m, m.color.clone()); });
  const lamp = scene.getObjectByName("lamp") as THREE.PointLight, flame = (scene.getObjectByName("flame") as THREE.Mesh).material as THREE.MeshBasicMaterial;
  const halo = (scene.getObjectByName("halo") as THREE.Sprite).material as THREE.SpriteMaterial;
  const dust: THREE.Sprite[] = []; scene.traverse((o) => { if (o.name === "dust") dust.push(o as THREE.Sprite); });
  const towers = new Map<string, ReturnType<typeof paperTower>>();
  const shadows = groundShadows(true, -0.42, 0.62); real.shadows = shadows;
  const lights = lightsOf(scene), env = scene.environmentIntensity;
  let shadowKey = "";
  const apply = (w: World, T: number) => {
    const night = w.night ?? 0, mix = (a: number, b: number) => a + (b - a) * night;
    life(T);
    for (const o of dust) {
      const { p, a, v, o: op } = o.userData, ph = (((T * v * 0.12 + a / 6.28) % 1) + 1) % 1;
      o.position.set(p.x + (ph - 0.5) * 0.3 + 0.03 * Math.sin(T * v + a), p.y + (ph - 0.5) * 0.14 + 0.03 * Math.sin(T * 0.8 * v + a * 2), p.z);
      (o.material as THREE.SpriteMaterial).opacity = op * Math.sin(Math.PI * ph) * (0.75 + 0.25 * Math.sin(T * 2.2 * v + a)) * (1 - night);
    }
    for (const { o, i } of lights) {
      if (o === sun) { o.intensity = i * mix(1, 0.24); o.color.set("#ffb863").lerp(new THREE.Color("#86a6ff"), night); }
      else if ((o as THREE.HemisphereLight).isHemisphereLight) o.intensity = i * mix(1, 3.2);
      else if (o === lamp) o.intensity *= mix(1, 0.4);
      else if (!win.lights.includes(o)) o.intensity = i * mix(1, 0.5);
    }
    flame.color.multiplyScalar(mix(1, 0.22)); halo.opacity = mix(1, 0.35);
    warms.forEach((base, m) => m.color.copy(base).multiplyScalar(mix(1, 0.13)));
    scene.environmentIntensity = env * mix(1, 0.45);
    skyTint(scene, [mix(1, 0.13), mix(1, 0.19), mix(1, 0.45)]);
    scene.traverse((o) => { const un = ((o as THREE.Mesh).material as THREE.ShaderMaterial | undefined)?.uniforms?.uNight; if (un) un.value = night; });
    (scene.fog as THREE.FogExp2).density = 0.017 * night;
    real.exposure = mix(0.92, 1.0) * (w.exposure ?? 1); real.hazeAmt = mix(1, 0.1);
    win.set(w.flat, night);
    nearR.visible = night < 0.5;
    const rattle = w.rattle ?? 0;
    hinge.rotation.y = -0.0075 * rattle;
    lock.set(!!w.lock, rattle);
    signPivot.rotation.z = 0.05 * Math.sin(T * 2.6) + 0.022 * Math.sin(T * 6.1 + 1) + (w.sign ?? 0);
    post.visible = w.post !== false;
    towers.forEach((t) => (t.group.visible = false));
    for (const t of w.towers ?? []) {
      const key = `${t.h}|${t.x}|${t.z}`; let g = towers.get(key);
      if (!g) { g = paperTower(t.h, t.x, t.z); scene.add(g.group); towers.set(key, g); }
      g.group.visible = true; g.set(t.grow ?? 1);
    }
    const sk = JSON.stringify([night < 0.5, !!w.lock, post.visible, w.towers ?? 0]);
    if (sk !== shadowKey) { shadowKey = sk; gl.shadowMap.needsUpdate = true; }
  };
  return { real, apply, actors: new Map(), shade: shadows.draw };
};
