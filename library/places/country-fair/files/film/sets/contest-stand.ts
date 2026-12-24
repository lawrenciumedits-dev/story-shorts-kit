import * as THREE from "three";
import { box, put, rod } from "../../../../../real/scene";
import { rng } from "../../../../../engine/paint";
import { canvasTex } from "./common";
import { plank, timberMats } from "./contest-common";
const X0 = -3.2, X1 = 0.55;
const STEPS: [number, number][] = [[0.4, -1.7], [0.85, -2.5], [1.3, -3.3]];
export const buildStand = (root: THREE.Object3D) => {
  const g = new THREE.Group(); root.add(g);
  const { plank: wood, frame } = timberMats(), r = rng(41);
  const L = X1 - X0, cx = (X0 + X1) / 2, posts = [X0 + 0.05, -2.27, -1.33, -0.4, X1 - 0.05];
  STEPS.forEach(([y, z], s) => {
    for (let i = 0; i < 3; i++) plank(g, wood[(i + s) % 3], L + 0.04 * r(), 0.065, 0.222, cx, y - r() * 0.004, z - 0.234 + i * 0.234);
    plank(g, frame, L, 0.1, 0.05, cx, y - 0.066, z + 0.3);
    plank(g, frame, L, 0.09, 0.06, cx, y - 0.066, z - 0.3);
    for (const x of posts) for (const dz of [0.29, -0.29]) box(g, frame, 0.085, y - 0.07, 0.085, [x, (y - 0.07) / 2, z + dz]);
    for (const x of posts) rod(g, frame, [x, y - 0.12, z + 0.29], [x, y - 0.12, z - 0.29], 0.03);
    for (let i = 0; i < posts.length - 1; i += s === 0 ? 1 : 2) rod(g, frame, [posts[i], 0.04, z + 0.3], [posts[i + 1], y - 0.13, z + 0.3], 0.022);
    for (const x of posts) for (const d of [-0.03, 0.03]) put(g, new THREE.SphereGeometry(0.009, 8, 6), frame, [x + d, y - 0.11, z + 0.33]);
  });
  for (const x of [X0 - 0.02, X1 + 0.02]) {
    rod(g, frame, [x, 0.02, -1.3], [x, 1.22, -3.62], 0.05);
    rod(g, frame, [x, 0.05, -3.62], [x, 1.2, -2.5], 0.03);
  }
  for (const x of posts) box(g, frame, 0.07, 0.95, 0.07, [x, 1.75, -3.66]);
  plank(g, wood[1], L + 0.1, 0.09, 0.05, cx, 2.22, -3.66);
  const AX0 = -3.4, AX1 = 0.75, BZ = -3.82, FZ = -1.75, BY = 3.98, FY = 3.58;
  for (const x of [AX0 + 0.05, -1.35, AX1 - 0.05]) {
    rod(g, frame, [x, 0, BZ], [x, BY + 0.14, BZ], 0.042);
    rod(g, frame, [x, BY - 0.02, BZ], [x, FY - 0.02, FZ], 0.026);
    rod(g, frame, [x, 2.95, BZ], [x, 3.68, -2.7], 0.02);
    put(g, new THREE.SphereGeometry(0.065, 16, 12), frame, [x, BY + 0.2, BZ]);
  }
  rod(g, frame, [AX0, FY - 0.02, FZ], [AX1, FY - 0.02, FZ], 0.022);
  rod(g, frame, [AX0, BY - 0.02, BZ], [AX1, BY - 0.02, BZ], 0.028);
  const stripes = canvasTex(1024, 256, (c) => {
    for (let i = 0; i < 14; i++) { c.fillStyle = i % 2 ? "#ead9b4" : "#b02a22"; c.fillRect((i * 1024) / 14, 0, 1024 / 14 + 1, 256); }
    for (let i = 0; i < 5000; i++) { c.fillStyle = `rgba(${r() < 0.5 ? "0,0,0" : "255,255,255"},0.06)`; c.fillRect(r() * 1024, r() * 256, 2 + r() * 3, 1); }
  });
  const cloth = new THREE.MeshStandardMaterial({ map: stripes, emissiveMap: stripes, emissive: "#ffffff", emissiveIntensity: 0.22, roughness: 0.9, side: THREE.DoubleSide });
  const top = new THREE.PlaneGeometry(1, 1, 70, 12), val = new THREE.PlaneGeometry(1, 1, 168, 2);
  const uvT = Array.from({ length: top.attributes.uv.count }, (_, i) => [top.attributes.uv.getX(i), top.attributes.uv.getY(i)]);
  const uvV = Array.from({ length: val.attributes.uv.count }, (_, i) => [val.attributes.uv.getX(i), val.attributes.uv.getY(i)]);
  for (const geo of [top, val]) { const m = put(g, geo, cloth, [0, 0, 0], { cast: false }); m.frustumCulled = false; }
  const wind = (u: number, T: number) => Math.sin(u * 11 - T * 2.3) * 0.025 + Math.sin(u * 27 - T * 3.7) * 0.01;
  const sway = (T: number) => {
    const p = top.attributes.position as THREE.BufferAttribute;
    uvT.forEach(([u, v], i) => {
      const sag = Math.abs(Math.sin(u * Math.PI * 2)) * 0.07 * Math.sin(v * Math.PI);
      p.setXYZ(i, AX0 + (AX1 - AX0) * u, FY + (BY - FY) * v - sag + wind(u, T) * (1 - v) + Math.sin(v * 5 + u * 6 - T * 1.7) * 0.018 * Math.sin(v * Math.PI), FZ + (BZ - FZ) * v);
    });
    p.needsUpdate = true; top.computeVertexNormals();
    const q = val.attributes.position as THREE.BufferAttribute;
    uvV.forEach(([u, v], i) => {
      const drop = (1 - v) * (0.13 + 0.09 * Math.abs(Math.sin(u * Math.PI * 14)));
      q.setXYZ(i, AX0 + (AX1 - AX0) * u, FY + wind(u, T) - drop, FZ + 0.02 + Math.sin(u * 19 - T * 2.6) * 0.035 * (1 - v));
    });
    q.needsUpdate = true; val.computeVertexNormals();
  };
  sway(0);
  return { group: g, sway };
};
