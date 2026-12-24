import * as THREE from "three";
import { box, cyl, pbr, put } from "../../../../../real/scene";
import { basic, group } from "./common";
export const doorLock = (wall: THREE.Object3D, leaf: THREE.Object3D) => {
  const brass = pbr("#e0ac45", null, { metalness: 1, roughness: 0.28, emissive: "#3a2404" });
  const bright = pbr("#f3c865", null, { metalness: 1, roughness: 0.2, emissive: "#4a3004" });
  const steel = pbr("#d5dbe6", null, { metalness: 1, roughness: 0.22, emissive: "#14161c" });
  const iron = pbr("#3a363c", null, { metalness: 0.85, roughness: 0.38 });
  const black = basic("#050302");
  const screw = (p: THREE.Object3D, x: number, y: number, z: number, r = 0.0075) => { cyl(p, iron, r, r, 0.006, [x, y, z], { rx: Math.PI / 2 }, 12); box(p, black, r * 1.5, r * 0.3, 0.002, [x, y, z + 0.0035], { rz: x * 37 + y * 11 }); };
  const hole = group(leaf, 2.0, 0.875, -0.133);
  const disc = (m: THREE.Material, r: number, t: number, y: number, z: number) => cyl(hole, m, r, r, t, [0, y, z], { rx: Math.PI / 2 }, 40);
  disc(brass, 0.038, 0.014, 0.014, 0); disc(brass, 0.038, 0.014, -0.022, 0); box(hole, brass, 0.076, 0.036, 0.014, [0, -0.004, 0]);
  put(hole, new THREE.TorusGeometry(0.026, 0.004, 10, 40), bright, [0, 0.002, 0.007]);
  disc(black, 0.0135, 0.004, 0.009, 0.0075);
  const slot = new THREE.Shape(); slot.moveTo(-0.0065, 0.006); slot.lineTo(0.0065, 0.006); slot.lineTo(0.011, -0.027); slot.lineTo(-0.011, -0.027); slot.closePath();
  put(hole, new THREE.ShapeGeometry(slot), black, [0, 0, 0.0096], { cast: false });
  screw(hole, 0, 0.041, 0.008, 0.006); screw(hole, 0, -0.049, 0.008, 0.006);
  const hasp = group(leaf);
  box(hasp, iron, 0.17, 0.052, 0.02, [1.975, 1.275, -0.098]);
  cyl(hasp, iron, 0.014, 0.014, 0.075, [1.887, 1.275, -0.095], {}, 16);
  screw(hasp, 1.915, 1.275, -0.086); screw(hasp, 1.96, 1.275, -0.086);
  put(hasp, new THREE.TorusGeometry(0.017, 0.0065, 10, 24), steel, [2.052, 1.275, -0.078], { ry: Math.PI / 2 });
  const pad = group(leaf, 2.052, 1.277, -0.07);
  pad.scale.setScalar(1.12);
  put(pad, new THREE.TorusGeometry(0.036, 0.0115, 14, 32, Math.PI), steel, [0, -0.036, 0]);
  for (const x of [-0.036, 0.036]) cyl(pad, steel, 0.0115, 0.0115, 0.04, [x, -0.055, 0], {}, 16);
  box(pad, brass, 0.118, 0.1, 0.044, [0, -0.12, 0]);
  for (const y of [-0.076, -0.164]) box(pad, bright, 0.124, 0.014, 0.05, [0, y, 0]);
  cyl(pad, bright, 0.027, 0.027, 0.006, [0, -0.118, 0.023], { rx: Math.PI / 2 }, 32);
  cyl(pad, black, 0.009, 0.009, 0.004, [0, -0.111, 0.027], { rx: Math.PI / 2 }, 16); box(pad, black, 0.008, 0.024, 0.002, [0, -0.125, 0.0275]);
  return {
    set: (on: boolean, rattle: number) => { hole.visible = hasp.visible = pad.visible = on; pad.rotation.set(-0.06 * Math.abs(rattle), 0, 0.14 * rattle); },
  };
};
