// The place "sample": ground, sky, one house front, a bench. The smallest complete place: copy this file for a new one.
// Metres. People stand near z = 0.5, the house front is at z = -1.2. It never knows about cameras, voices or captions.
import * as THREE from "three";
import { box, cyl, mesh, toon, flat, contact, sunRig, setRamp, HARD, SOFT } from "../../toon/kit";
import { MOOD, MOODS } from "../mood";
import type { Set3 } from "./common";

export const sampleSet = (): Set3 => {
  const M = MOODS[MOOD];
  setRamp(M.hard ? HARD : SOFT);
  const scene = new THREE.Scene(); scene.background = new THREE.Color(M.sky);
  const root = new THREE.Group(); scene.add(root);
  sunRig(root, { from: M.sun.from, color: M.sun.color, k: M.sun.k, sky: M.hemi[0], ground: M.hemi[1], amb: M.hemi[2], span: 9 });

  // ground and path
  mesh(root, new THREE.PlaneGeometry(120, 120).rotateX(-Math.PI / 2), toon("#86b25a"), 0, 0, 0, false);
  mesh(root, new THREE.PlaneGeometry(1.1, 6).rotateX(-Math.PI / 2), toon("#d9b98c"), 0.0, 0.004, 1.8, false);
  // house front
  const Z = -1.2;
  box(root, toon("#f4dcb0"), 3.4, 2.5, 0.3, 0, 1.25, Z - 0.15);
  const roof = new THREE.Shape(); roof.moveTo(-1.98, 0); roof.lineTo(0, 1.25); roof.lineTo(1.98, 0); roof.closePath();
  const gable = mesh(root, new THREE.ExtrudeGeometry(roof, { depth: 0.55, bevelEnabled: true, bevelSegments: 1, bevelSize: 0, bevelThickness: 0.0005 }), toon("#c4563a"), 0, 2.48, Z - 0.42);
  gable.castShadow = true;
  box(root, toon("#a8a0a8"), 0.3, 0.7, 0.3, 1.05, 3.25, Z - 0.3);                              // chimney
  box(root, toon("#fff6e4"), 0.92, 1.72, 0.06, 0, 0.86, Z + 0.02);                             // door frame
  box(root, flat("#3a2030"), 0.76, 1.6, 0.02, 0, 0.8, Z + 0.055);                              // the dark inside
  const door = new THREE.Group(); door.position.set(-0.38, 0, Z + 0.09); root.add(door);        // hinge on the left
  box(door, toon("#4f7fc0"), 0.76, 1.6, 0.05, 0.38, 0.8, 0); cyl(door, toon("#ffd23c"), 0.035, 0.035, 0.09, 0.66, 0.78, 0.04).rotation.x = Math.PI / 2;
  const glass = [-1.12, 1.12].map((x) => {
    box(root, toon("#fff6e4"), 0.72, 0.72, 0.06, x, 1.4, Z + 0.02);
    const g = flat("#8fb8e8"); box(root, g, 0.58, 0.58, 0.02, x, 1.4, Z + 0.055);
    box(root, toon("#fff6e4"), 0.05, 0.6, 0.02, x, 1.4, Z + 0.07); box(root, toon("#fff6e4"), 0.6, 0.05, 0.02, x, 1.4, Z + 0.07);
    return g;
  });
  // a bench for the sit pose: seat top about 0.34 m
  box(root, toon("#a8723c"), 0.8, 0.07, 0.32, -0.85, 0.31, 0.12);
  for (const x of [-1.18, -0.52]) box(root, toon("#7a4e2a"), 0.07, 0.28, 0.28, x, 0.14, 0.12);
  contact(root, 0, 0.008, Z + 0.2, 3.8, 0.8, 0.35);

  const day = new THREE.Color("#8fb8e8"), lit = new THREE.Color("#ffd070");
  return {
    scene, actors: new Map(), look: M.look, lit: M.lit,
    shadow: { light: M.sun.from, planes: [{ axis: "y", at: 0.006, k: 0.36, soft: 3, col: M.shade }, { axis: "z", at: Z + 0.04, k: 0.16, soft: 4, col: M.shade, u: [-1.7, 1.7], v: [0, 2.5] }] },
    room: [-12, 12, 0.07, 14, Z + 0.15, 22], // free air for the camera: x, y, z
    apply: (w) => {
      door.rotation.y = -1.75 * (w.sample?.door ?? 0); // swings out toward us
      glass.forEach((g) => g.color.copy(day).lerp(lit, w.sample?.lamp ?? 0));
    },
  };
};
