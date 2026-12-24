// SAMPLE place: grass to the horizon, a stone wall behind on the right, a low sun. Copy this file for a new place.
// World: sky (tint), skyFill, exposure, night.
import * as THREE from "three";
import { grassHD, stoneHD, rep } from "../../engine/paint";
import { skyMesh, box } from "../../real/scene";
import { Set3, roomShadows, skyTint } from "./common";

const SUNDIR = new THREE.Vector3(-0.3, 0.17, -0.94).normalize();
export const sampleSet = (gl: THREE.WebGLRenderer): Set3 => {
  const scene = new THREE.Scene(); scene.background = new THREE.Color("#7fa4d8");
  const sky = skyMesh(SUNDIR); scene.add(sky);
  const std = (color: string, map: THREE.Texture | null = null) => new THREE.MeshStandardMaterial({ color, map, roughness: 0.95 });
  const ground = new THREE.Mesh(new THREE.CircleGeometry(70, 64), std("#b9c98a", rep(grassHD(), 70, 70)));
  ground.rotation.x = -Math.PI / 2; ground.receiveShadow = true; scene.add(ground);
  box(scene, std("#e8d6bc", rep(stoneHD(), 3, 1.2)), 4.4, 1.5, 0.3, [2.4, 0.75, -2.6]);
  box(scene, std("#a89478"), 4.5, 0.12, 0.4, [2.4, 1.55, -2.6]);
  // key from the low sun's side, turned forward enough to show on the faces of things
  const sun = new THREE.DirectionalLight("#ffc48a", 3.2); sun.position.set(-6, 3.2, 1.5);
  sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048); sun.shadow.bias = -0.0004; sun.shadow.normalBias = 0.02;
  const c = sun.shadow.camera; c.left = -9; c.right = 9; c.bottom = -9; c.top = 9; c.near = 0.5; c.far = 30; c.updateProjectionMatrix();
  const hemi = new THREE.HemisphereLight("#bcd0ff", "#6a5a3a", 1.5);
  scene.add(sun, hemi);
  const shadows = roomShadows(-0.9, 0.45);
  const real: Set3["real"] = { scene, water: null, waterY: 0, mirrorUniforms: null, hidden: [sky], shadows, sunDir: SUNDIR, exposure: 1.05, hazeAmt: 0 };
  const apply: Set3["apply"] = (w, T) => {
    real.exposure = 1.05 * (w.exposure ?? 1);
    const u = (sky.material as THREE.ShaderMaterial).uniforms;
    u.uTime.value = T; u.uFill.value = w.skyFill ?? 0; u.uNight.value = w.night ?? 0;
    skyTint(scene, w.sky ?? [1, 1, 1]);
    gl.shadowMap.needsUpdate = true;
  };
  return { real, apply, actors: new Map(), shade: shadows.draw };
};
