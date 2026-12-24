import * as THREE from "three";
import { RealScene } from "../../../../../real/pipeline";
import { seaSky, KEYS } from "../../real/seaSky";
import { buildFront, buildCabin } from "../../real/housePlaces";
import { buildLock } from "../../real/houseLock";
import { speckle, slab, roomEnv, sunLight, aimSun } from "../../real/houseBits";
import { std } from "../../real/seaUtil";
import { World, V3 } from "../../../../types";
import { Set3, groundShadows } from "./common";
const DAY = { ...KEYS[2], zen: [0.04, 0.17, 0.62], mid: [0.12, 0.38, 0.85], hor: [0.52, 0.72, 0.95], glow: [0.6, 0.76, 0.95], cloudLit: [1.25, 1.22, 1.2], cloudShade: [0.45, 0.58, 0.85], cover: 0.52, stars: 0, moon: 0, disc: [0, 0, 0], sun: new THREE.Vector3(0.3, 0.6, -0.74).normalize() };
const DUSK = { ...KEYS[2], zen: [0.012, 0.016, 0.085], mid: [0.055, 0.055, 0.23], hor: [0.3, 0.17, 0.36], glow: [0.75, 0.32, 0.27], cloudLit: [0.5, 0.24, 0.38], cloudShade: [0.05, 0.045, 0.16], cover: 0.4, stars: 0, moon: 0, disc: [0, 0, 0], sun: new THREE.Vector3(-0.6, 0.02, -0.8).normalize() };
export const houseSet = (gl: THREE.WebGLRenderer): Set3 => {
  const scene = new THREE.Scene();
  const sky = seaSky(); scene.add(sky.mesh);
  scene.environment = roomEnv(gl);
  const ground = std("#ffffff", { map: speckle("#86bf4a", "#4f8a2c", "#c4e56f", 90, 9000, 6), roughness: 1, envMapIntensity: 0.2 });
  slab(scene, ground, 120, 0.2, 90, [0, -0.106, -15], { cast: false }, 2.5);
  const front = buildFront(), cabin = buildCabin(), lock = buildLock();
  scene.add(front.g, cabin.g, lock.g);
  const sun = sunLight(scene);
  const fill = new THREE.DirectionalLight("#dbe8ff", 0.5); fill.position.set(-4, 3, 6);
  const hemi = new THREE.HemisphereLight("#ffffff", "#000000", 1);
  const hall = new THREE.PointLight("#ffd590", 0, 4, 1.4); hall.position.set(-0.25, 2.45, -0.75);
  scene.add(fill, hemi, hall);
  const shadows = groundShadows(true, 0.3, -0.3);
  const real: RealScene = {
    scene, water: null, waterY: 0, mirrorUniforms: null, hidden: [], sunDir: new THREE.Vector3(0.4, 0.7, 0.5), exposure: 1, shadows, hazeAmt: 0,
    shadeMul: new THREE.Vector3(0.52, 0.5, 0.62),
  };
  const apply = (w: World, T: number) => {
    const spot = w.spot ?? "front", dusk = spot === "cabin";
    front.g.visible = spot === "front"; cabin.g.visible = dusk; lock.g.visible = spot === "lock";
    ground.color.set(dusk ? "#8c9ac8" : "#ffffff");
    front.apply(w.door ?? 0);
    cabin.apply(w.candle ?? 1, T);
    lock.apply(w.door ?? 0, w.key, !!w.hatHook);
    sky.set(dusk ? DUSK : DAY, T);
    let dir: V3, lo: V3, hi: V3;
    if (dusk) {
      sun.color.set("#8f98ff"); sun.intensity = 1.15; dir = [0.35, 0.6, 0.72]; lo = [-6, 0, -9]; hi = [6, 6, 4];
      hemi.color.set("#7c76d0"); hemi.groundColor.set("#2e3550"); hemi.intensity = 1.15;
      fill.color.set("#e59ac0"); fill.intensity = 0.35; hall.intensity = 0; scene.environmentIntensity = 0.1; real.exposure = 1.08;
    } else {
      const close = spot === "lock";
      sun.color.set("#ffe4b8"); sun.intensity = close ? 2.1 : 2.7; dir = [0.42, 0.66, 0.62];
      lo = close ? [-3.6, -0.3, -2] : [-11, 0, -14]; hi = close ? [3.6, 3.3, 3.2] : [11, 8.5, 7];
      hemi.color.set("#cfe4ff"); hemi.groundColor.set("#8f9a5a"); hemi.intensity = close ? 0.95 : 1.05;
      fill.color.set("#dbe8ff"); fill.intensity = 0.45; hall.intensity = close ? 3.6 : 0; scene.environmentIntensity = close ? 0.3 : 0.22; real.exposure = 0.9;
    }
    aimSun(sun, dir, lo, hi);
    real.sunDir.set(...dir);
    real.exposure *= w.exposure ?? 1;
    gl.shadowMap.needsUpdate = true;
    scene.updateMatrixWorld();
  };
  apply({}, 0);
  return { real, apply, actors: new Map(), shade: shadows.draw };
};
