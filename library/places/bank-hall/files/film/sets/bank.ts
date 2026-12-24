import * as THREE from "three";
import { World } from "../../../../types";
import { Set3, roomShadows } from "./common";
import { bankMats } from "./bank-kit";
import { shell } from "./bank-shell";
import { counter } from "./bank-counter";
import { decor } from "./bank-decor";
import { SUN, sunShafts, polish } from "./bank-light";
const LOOK = { 1: { wall: "#b2544a", inset: "#8e342f" }, 2: { wall: "#8f74ac", inset: "#62477c" } };
export const bankSet = (gl: THREE.WebGLRenderer): Set3 => {
  const scene = new THREE.Scene();
  scene.background = new THREE.Color("#2a1a18");
  const env = new THREE.Scene();
  env.add(new THREE.Mesh(new THREE.BoxGeometry(20, 12, 20), new THREE.MeshBasicMaterial({ color: new THREE.Color(0.22, 0.13, 0.11), side: THREE.BackSide })));
  const panel = (x: number, y: number, z: number, w: number, h: number, c: THREE.Color) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ color: c, side: THREE.DoubleSide })); m.position.set(x, y, z); m.lookAt(0, 0, 0); env.add(m); };
  for (const z of [-5, 0, 5]) panel(-9, 1, z, 2.6, 6, new THREE.Color(4, 3, 2.2));
  panel(0, 5.8, 0, 9, 9, new THREE.Color(0.6, 0.45, 0.35)); panel(4, 1, 9, 8, 6, new THREE.Color(0.35, 0.45, 0.85));
  scene.environment = new THREE.PMREMGenerator(gl).fromScene(env, 0.02, 0.1, 100).texture;
  scene.environmentIntensity = 0.55;
  const M = bankMats();
  shell(scene, M);
  const till = counter(scene, M), dress = decor(scene, M), shafts = sunShafts(scene), floor = polish(scene);
  const sun = new THREE.DirectionalLight("#ffbb7e", 4.6), focus = new THREE.Vector3(0, 1.5, 0);
  sun.position.copy(focus).addScaledVector(SUN, 14); sun.target.position.copy(focus);
  sun.castShadow = true; sun.shadow.mapSize.set(3072, 3072); sun.shadow.bias = -0.0004; sun.shadow.normalBias = 0.015; sun.shadow.radius = 2;
  const view = new THREE.Matrix4().lookAt(sun.position, focus, new THREE.Vector3(0, 1, 0)).setPosition(sun.position).invert(), box = new THREE.Box3();
  for (const x of [-5, 5]) for (const y of [0, 5.4]) for (const z of [-3.5, 7]) box.expandByPoint(new THREE.Vector3(x, y, z).applyMatrix4(view));
  const c = sun.shadow.camera; c.left = box.min.x; c.right = box.max.x; c.bottom = box.min.y; c.top = box.max.y; c.near = 0.5; c.far = -box.min.z + 2; c.updateProjectionMatrix();
  const cool = new THREE.DirectionalLight("#7f9cff", 0.8); cool.position.set(4, 3, 3);
  const hemi = new THREE.HemisphereLight("#b9c4ff", "#6a4030", 0.85);
  scene.add(sun, sun.target, cool, hemi);
  for (const [x, y, z, col, k, d] of [[-0.75, 2.9, -2.1, "#ffb070", 2.2, 5], [2.7, 2.85, -1.7, "#ffb070", 2.0, 5], [-1.75, 1.8, -2.9, "#ffd9c0", 2.5, 4], [0.5, 2.2, -1.5, "#ffc595", 0.9, 3], [1.7, 3.2, -2.3, "#a8c0ff", 2.2, 4], [0.1, 3.0, -2.4, "#ffd0b8", 3.0, 4], [0, 4.6, 1.0, "#ffc8a0", 4, 7]] as const) {
    const l = new THREE.PointLight(col, k, d, 2); l.position.set(x, y, z); scene.add(l);
  }
  const shadows = roomShadows(1.1, -0.6);
  const real: Set3["real"] = { scene, water: floor.water, waterY: 0, mirrorUniforms: floor.uniforms, hidden: [], shadows, sunDir: SUN, exposure: 1.08, hazeAmt: 0, shadeMul: new THREE.Vector3(0.42, 0.38, 0.55) };
  const apply = (w: World, T: number) => {
    const bank = w.bank ?? 1, look = LOOK[bank];
    M.wall.color.set(look.wall); M.side.color.set(look.wall); M.inset.color.set(look.inset);
    M.wall.emissive.copy(M.wall.color).multiplyScalar(0.13); M.side.emissive.copy(M.wall.emissive); M.inset.emissive.copy(M.inset.color).multiplyScalar(0.1);
    real.exposure = 1.08 * (w.exposure ?? 1) * (w.dim ? 0.55 : 1);
    till.cash.visible = !!w.cash;
    dress(bank, T); shafts(T);
    gl.shadowMap.needsUpdate = true;
  };
  return { real, apply, actors: new Map(), shade: shadows.draw };
};
