import * as THREE from "three";
import { RealScene } from "../../../../../real/pipeline";
import { buildRoom } from "../../real/schoolRoom";
import { roomEnv, sunLight, aimSun } from "../../real/houseBits";
import { World } from "../../../../types";
import { Set3, groundShadows } from "./common";
export const schoolSet = (gl: THREE.WebGLRenderer): Set3 => {
  const scene = new THREE.Scene();
  scene.background = new THREE.Color("#ffe6b0");
  scene.environment = roomEnv(gl); scene.environmentIntensity = 0.34;
  const room = buildRoom(); scene.add(room.room);
  const sun = sunLight(scene); sun.color.set("#ffd79a"); sun.intensity = 3.4;
  aimSun(sun, [-0.82, 0.5, 0.27], [-4.6, 0, -4], [4.6, 3.6, 7]);
  const fill = new THREE.DirectionalLight("#e8f0ff", 0.75); fill.position.set(1.5, 2.6, 6);
  const hemi = new THREE.HemisphereLight("#fff4de", "#b98a62", 0.85);
  const hall = new THREE.PointLight("#fff1d0", 2.6, 6, 1.6); hall.position.set(0.5, 2.5, -3.5);
  const warm = new THREE.PointLight("#ffe3b0", 3, 9, 1.4); warm.position.set(0.6, 2.7, 0.8);
  scene.add(fill, hemi, hall, warm);
  const shadows = groundShadows(true, 0.35, -0.2);
  const real: RealScene = {
    scene, water: null, waterY: 0, mirrorUniforms: null, hidden: [], sunDir: new THREE.Vector3(-0.8, 0.5, 0.3), exposure: 0.95, shadows, hazeAmt: 0,
    shadeMul: new THREE.Vector3(0.55, 0.46, 0.52),
  };
  const apply = (w: World, _T: number) => {
    room.apply(w.door ?? 0, w.coat);
    real.exposure = 0.95 * (w.exposure ?? 1);
    gl.shadowMap.needsUpdate = true;
    scene.updateMatrixWorld();
  };
  apply({}, 0);
  return { real, apply, actors: new Map(), shade: shadows.draw };
};
