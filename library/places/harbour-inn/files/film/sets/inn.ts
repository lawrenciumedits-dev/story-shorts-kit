import * as THREE from "three";
import { RealScene } from "../../../../../real/pipeline";
import { lightAt, seaSky, envMaps, MOON } from "../../real/seaSky";
import { seaWater } from "../../real/seaWater";
import { buildInn, INN, WATER_Y } from "../../real/innHouse";
import { World } from "../../../../types";
import { Set3, groundShadows } from "./common";
export { INN };
export const innSet = (gl: THREE.WebGLRenderer): Set3 => {
  const scene = new THREE.Scene();
  const k = lightAt(0);
  const sky = seaSky(); sky.set(k, 0); scene.add(sky.mesh);
  sky.mesh.onBeforeRender = (_r, _s, cam) => { const m = sky.mesh.material as THREE.ShaderMaterial; m.uniforms.moon.value = k.moon * (cam.position.y < WATER_Y ? 0.07 : 1); m.uniformsNeedUpdate = true; };
  scene.environment = envMaps(gl)(0); scene.environmentIntensity = 0.7;
  scene.fog = new THREE.Fog(new THREE.Color().setRGB(k.fog[0], k.fog[1], k.fog[2]), 40, 250);
  const water = seaWater(new THREE.Vector4(900, 901, 0.01, 900.5)); water.water.position.y = WATER_Y; scene.add(water.water);
  const u = water.uniforms;
  u.uWake.value = 0; u.sunDir.value.copy(MOON); u.spec.value.set(0.16, 0.24, 0.46); u.deep.value.fromArray(k.deep); u.fogCol.value.fromArray(k.fog); u.foamCol.value.fromArray(k.foam);
  const set = buildInn(); scene.add(set.root);
  const hemi = new THREE.HemisphereLight("#6d86d8", "#241c2c", 1.1);
  const moon = new THREE.DirectionalLight("#94b2ff", 1.7); moon.position.set(-9, 12, 14); moon.target.position.set(0, 1, -1);
  moon.castShadow = true; moon.shadow.mapSize.set(2048, 2048); moon.shadow.bias = -0.0004; moon.shadow.normalBias = 0.03; moon.shadow.radius = 3;
  Object.assign(moon.shadow.camera, { left: -14, right: 14, top: 12, bottom: -10, near: 2, far: 45 });
  const lamp = new THREE.PointLight("#ffa24a", 4, 6, 1.3); lamp.position.set(INN.lamp[0], INN.lamp[1] - 0.05, INN.lamp[2] + 0.05);
  lamp.castShadow = true; lamp.shadow.mapSize.set(1024, 1024); lamp.shadow.bias = -0.004; lamp.shadow.radius = 4;
  const roomFill = new THREE.PointLight("#ffb466", 1.6, 3.6, 1.2); roomFill.position.set(-0.5, 2.2, -1.25);
  const spill = new THREE.SpotLight("#ffa850", 14, 7, 0.75, 0.8, 1.2); spill.position.set(0, 2.1, -0.55); spill.target.position.set(0, 0, 1.5);
  const street = new THREE.PointLight("#ffa850", 1.2, 3, 1.5); street.position.set(2.78, 1.95, -0.2);
  scene.add(hemi, moon, moon.target, lamp, roomFill, spill, spill.target, street);
  const shadows = groundShadows(true, 0.15, -0.3);
  const real: RealScene = {
    scene, water: water.water, waterY: WATER_Y, mirrorUniforms: { tMirror: water.uniforms.tMirror, texMatrix: water.uniforms.texMatrix },
    hidden: [], sunDir: new THREE.Vector3(0, 0.3, -1), exposure: 1.15, shadows, hazeAmt: 0,
  };
  const apply = (w: World, T: number) => {
    const l = w.lantern ?? 1, flick = 1 + 0.035 * Math.sin(T * 8.7) + 0.025 * Math.sin(T * 21.3);
    sky.set(k, T); u.uTime.value = T;
    lamp.intensity = 4.2 * l * flick; roomFill.intensity = 1.6 * l; spill.intensity = 13 * l * flick;
    (set.flame.material as THREE.MeshBasicMaterial).color.set("#ffcf80").multiplyScalar(0.4 + 2.8 * l * flick);
    set.glows[0].material.opacity = 0.75 * l * flick; set.glows[1].material.opacity = 0.18 * l;
    set.streaks.forEach((m, i) => { m.position.x = 0.06 * Math.sin(T * (1.7 + i) + i * 2) ; m.position.z = 9.6 + 0.12 * Math.sin(T * (1.1 + 0.6 * i)); (m.material as THREE.MeshBasicMaterial).opacity = l * (i ? 0.16 : 0.24) * (1 + 0.15 * Math.sin(T * 3.1 + i * 3)); });
    real.exposure = 1.15 * (w.exposure ?? 1);
    gl.shadowMap.needsUpdate = true;
    scene.updateMatrixWorld();
  };
  apply({}, 0);
  return { real, apply, actors: new Map(), shade: (list) => shadows.draw(list) };
};
