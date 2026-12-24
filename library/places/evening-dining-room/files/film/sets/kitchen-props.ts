import * as THREE from "three";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
import { box, cyl, rod, pbr, put } from "../../../../../real/scene";
import { woodMaps } from "../../../../../real/textures";
import { V3 } from "../../../../types";
import { basic, group } from "./common";
const round = (p: THREE.Object3D, m: THREE.Material, w: number, h: number, d: number, r: number, pos: V3, o: Parameters<typeof put>[4] = {}) => put(p, new RoundedBoxGeometry(w, h, d, 5, r), m, pos, o);
const tube = (p: THREE.Object3D, m: THREE.Material, pts: V3[], r: number, seg = 40) => put(p, new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts.map((q) => new THREE.Vector3(...q))), seg, r, 10), m, [0, 0, 0]);
export const SEAT_Y = 0.6;
export const chair = (scene: THREE.Scene) => {
  const root = group(scene, -0.8, 0, -0.56, -0.18), tip = group(root);
  const wm = woodMaps(183, [150, 92, 52]), timber = pbr("#ffffff", wm, { roughness: 0.45 }), dark = pbr("#b8845c", wm, { roughness: 0.5 });
  const D = 0.4, W = 0.36;
  for (const z of [-W / 2 + 0.025, W / 2 - 0.025]) {
    round(tip, timber, 0.045, 1.22, 0.045, 0.012, [0.0225, 0.61, z]);
    put(tip, new THREE.SphereGeometry(0.03, 16, 12), timber, [0.031, 1.22, z]);
    round(tip, timber, 0.045, SEAT_Y - 0.03, 0.045, 0.012, [D - 0.035, (SEAT_Y - 0.03) / 2, z]);
    round(tip, dark, D - 0.07, 0.03, 0.022, 0.008, [D / 2 - 0.005, 0.17, z]);
  }
  round(tip, dark, 0.022, 0.03, W - 0.06, 0.008, [D - 0.035, 0.25, 0]); round(tip, dark, 0.022, 0.03, W - 0.06, 0.008, [0.022, 0.3, 0]);
  round(tip, timber, D, 0.05, W + 0.02, 0.02, [D / 2 + 0.002, SEAT_Y - 0.01, 0]);
  round(tip, pbr("#a8402f", null, { roughness: 0.85 }), D - 0.08, 0.035, W - 0.05, 0.017, [D / 2 + 0.025, SEAT_Y + 0.022, 0]);
  for (const [y, h] of [[0.84, 0.06], [0.98, 0.06], [1.14, 0.11]]) round(tip, timber, 0.026, h, W - 0.04, 0.01, [0.022, y, 0]);
  return { root, set: (k: number) => (tip.rotation.z = (Math.PI / 2) * Math.max(0, Math.min(1, k))) };
};
const coil = (p: THREE.Object3D, m: THREE.Material, pts: V3[], turns: number, rad = 0.011) => {
  const base = new THREE.CatmullRomCurve3(pts.map((q) => new THREE.Vector3(...q))), n = turns * 12, f = base.computeFrenetFrames(n, false);
  const out = Array.from({ length: n + 1 }, (_, i) => { const u = i / n, a = u * turns * Math.PI * 2, k = rad * Math.min(1, u * 12, (1 - u) * 12); return base.getPointAt(u).addScaledVector(f.normals[i], Math.cos(a) * k).addScaledVector(f.binormals[i], Math.sin(a) * k).setY(Math.max(0.0045, base.getPointAt(u).y + f.normals[i].y * Math.cos(a) * k + f.binormals[i].y * Math.sin(a) * k)); });
  return put(p, new THREE.TubeGeometry(new THREE.CatmullRomCurve3(out), n * 2, 0.0042, 6), m, [0, 0, 0]);
};
export const phone = (scene: THREE.Scene) => {
  const g = group(scene), body = group(g);
  const red = new THREE.MeshPhysicalMaterial({ color: "#b3261e", roughness: 0.22, clearcoat: 0.8, clearcoatRoughness: 0.15 }), chrome = pbr("#d9dce2", null, { metalness: 1, roughness: 0.22 });
  const dark = pbr("#241a1c", null, { roughness: 0.35 }), ivory = pbr("#f4ecdc", null, { roughness: 0.35, emissive: "#2e2a22" });
  const s = new THREE.Shape(); s.moveTo(-0.085, 0.012); s.lineTo(0.092, 0.012); s.quadraticCurveTo(0.104, 0.014, 0.1, 0.032); s.lineTo(0.03, 0.11); s.quadraticCurveTo(0.018, 0.12, 0.0, 0.12); s.lineTo(-0.062, 0.12); s.quadraticCurveTo(-0.082, 0.118, -0.087, 0.096); s.lineTo(-0.094, 0.026); s.quadraticCurveTo(-0.096, 0.012, -0.085, 0.012);
  const base = new THREE.ExtrudeGeometry(s, { depth: 0.19, bevelEnabled: true, bevelThickness: 0.016, bevelSize: 0.012, bevelSegments: 5, curveSegments: 12 });
  base.translate(0, 0, -0.095); base.rotateY(-Math.PI / 2);
  put(body, base, red, [0, 0, 0]);
  for (const x of [-0.07, 0.07]) for (const z of [-0.06, 0.06]) cyl(body, dark, 0.012, 0.012, 0.008, [x, 0.004, z]);
  const slope = Math.atan2(0.078, 0.07), dial = group(body, 0, 0.082, 0.078); dial.rotation.x = slope;
  cyl(dial, chrome, 0.063, 0.066, 0.016, [0, 0.008, 0], {}, 48);
  cyl(dial, pbr("#f1e4c6", null, { roughness: 0.55 }), 0.057, 0.057, 0.006, [0, 0.019, 0], {}, 48);
  for (let i = 0; i < 10; i++) { const a = -0.55 + (i / 10) * Math.PI * 1.82, x = Math.cos(a) * 0.04, z = -Math.sin(a) * 0.04; cyl(dial, dark, 0.0092, 0.0092, 0.003, [x, 0.0228, z], { cast: false }, 16); put(dial, new THREE.TorusGeometry(0.0095, 0.0017, 6, 18), chrome, [x, 0.0232, z], { rx: Math.PI / 2, cast: false }); }
  cyl(dial, red, 0.02, 0.02, 0.008, [0, 0.025, 0], {}, 24); cyl(dial, chrome, 0.007, 0.007, 0.004, [0, 0.03, 0], {}, 12);
  box(dial, chrome, 0.007, 0.012, 0.028, [0.044, 0.026, 0.031], { ry: 0.9 });
  for (const x of [-0.072, 0.072]) {
    round(body, red, 0.034, 0.03, 0.07, 0.01, [x, 0.14, -0.028]);
    for (const z of [-0.062, 0.006]) round(body, red, 0.034, 0.044, 0.014, 0.006, [x, 0.168, z]);
    cyl(body, chrome, 0.006, 0.006, 0.016, [x * 0.62, 0.142, -0.028], {}, 12);
  }
  const hs = group(g, 0, 0.176, -0.028);
  tube(hs, red, [[-0.128, -0.002, 0], [-0.07, 0.03, 0], [0, 0.038, 0], [0.07, 0.03, 0], [0.128, -0.002, 0]], 0.022);
  for (const x of [-0.13, 0.13]) {
    put(hs, new THREE.SphereGeometry(0.036, 24, 16), red, [x, -0.006, 0]).scale.set(1, 0.85, 1);
    cyl(hs, red, 0.034, 0.042, 0.034, [x * 1.02, -0.03, 0], {}, 28); cyl(hs, dark, 0.026, 0.026, 0.004, [x * 1.02, -0.048, 0], {}, 24);
  }
  const cord = pbr("#9c1f19", null, { roughness: 0.35 });
  const on = group(g), off = group(g);
  coil(on, cord, [[-0.158, 0.165, -0.03], [-0.2, 0.08, -0.02], [-0.21, 0.014, 0.04], [-0.17, 0.014, 0.1], [-0.14, 0.016, 0.02], [-0.11, 0.03, -0.05]], 26);
  coil(off, cord, [[0.1, 0.035, -0.04], [0.18, 0.014, 0.0], [0.23, 0.02, -0.07], [0.22, 0.14, -0.15], [0.26, 0.38, -0.21]], 34);
  return { g, set: (at: V3, ring: number, onHook: boolean, t: number) => {
    g.position.set(...at); g.rotation.set(0, -0.2, 0.022 * ring * Math.sin(t * 71)); g.position.y += 0.004 * ring * Math.abs(Math.sin(t * 53));
    hs.visible = onHook; on.visible = onHook; off.visible = false;
    hs.position.set(0.006 * ring * Math.sin(t * 83), 0.176 + 0.013 * ring * Math.abs(Math.sin(t * 61)), -0.028); hs.rotation.set(0, 0, 0.055 * ring * Math.sin(t * 67));
  } };
};
export const tvCamera = (scene: THREE.Object3D, phase: number) => {
  const g = group(scene);
  const enamel = pbr("#8e9aa2", null, { metalness: 0.45, roughness: 0.34, emissive: "#20242a" }), trim = pbr("#5b646e", null, { metalness: 0.55, roughness: 0.34, emissive: "#14171c" });
  const black = pbr("#17161b", null, { metalness: 0.4, roughness: 0.4 }), chrome = pbr("#d6d9e0", null, { metalness: 1, roughness: 0.2 });
  const glass = pbr("#24456e", null, { metalness: 0.8, roughness: 0.04, emissive: "#0c2040" });
  round(g, enamel, 0.24, 0.21, 0.36, 0.055, [0, 0, 0]);
  for (const x of [-0.122, 0.122]) { round(g, trim, 0.008, 0.13, 0.24, 0.004, [x, -0.005, 0]); for (const z of [-0.09, 0.09]) cyl(g, chrome, 0.009, 0.009, 0.008, [x * 1.04, 0.04, z], { rz: Math.PI / 2 }, 10); }
  cyl(g, black, 0.066, 0.07, 0.14, [0, -0.008, -0.245], { rx: Math.PI / 2 }, 32);
  for (const z of [-0.2, -0.29]) put(g, new THREE.TorusGeometry(0.069, 0.008, 10, 32), chrome, [0, -0.008, z]);
  const hood = new THREE.CylinderGeometry(0.135, 0.088, 0.1, 4, 1, true); hood.rotateY(Math.PI / 4); hood.rotateX(-Math.PI / 2);
  const hm = black.clone(); hm.side = THREE.DoubleSide; put(g, hood, hm, [0, -0.008, -0.36]);
  cyl(g, glass, 0.062, 0.062, 0.01, [0, -0.008, -0.318], { rx: Math.PI / 2 }, 32);
  round(g, enamel, 0.15, 0.1, 0.22, 0.025, [0, 0.155, 0.0]);
  for (const [w, h, x, y] of [[0.15, 0.012, 0, 0.052], [0.15, 0.012, 0, -0.052], [0.012, 0.1, -0.072, 0], [0.012, 0.1, 0.072, 0]]) round(g, black, w, h, 0.075, 0.004, [x, 0.155 + y, 0.14]);
  put(g, new THREE.PlaneGeometry(0.128, 0.086), new THREE.MeshStandardMaterial({ color: "#20303a", roughness: 0.1, metalness: 0.5, emissive: "#3c6472", emissiveIntensity: 0.7 }), [0, 0.155, 0.115], { cast: false });
  round(g, trim, 0.18, 0.13, 0.012, 0.005, [0, -0.01, 0.182]);
  for (const x of [-0.05, 0.0, 0.05]) { cyl(g, black, 0.017, 0.019, 0.02, [x, -0.04, 0.198], { rx: Math.PI / 2 }, 16); box(g, chrome, 0.004, 0.014, 0.004, [x, -0.032, 0.21], { cast: false }); }
  for (let i = 0; i < 4; i++) box(g, black, 0.12, 0.007, 0.006, [0, 0.005 + i * 0.016, 0.19], { cast: false });
  const tally = basic("#ff2a22", 1), lamp = new THREE.MeshBasicMaterial({ color: tally.color.clone(), toneMapped: false });
  cyl(g, chrome, 0.022, 0.024, 0.014, [0, 0.212, -0.06]); put(g, new THREE.SphereGeometry(0.019, 16, 12), lamp, [0, 0.226, -0.06], { cast: false });
  cyl(g, black, 0.07, 0.085, 0.045, [0, -0.125, 0], {}, 24); cyl(g, chrome, 0.05, 0.05, 0.03, [0, -0.16, 0], {}, 24);
  for (const s of [-1, 1]) { rod(g, chrome, [s * 0.07, -0.12, 0.02], [s * 0.17, -0.18, 0.27], 0.011); rod(g, black, [s * 0.158, -0.173, 0.24], [s * 0.19, -0.192, 0.32], 0.019); }
  const legs = group(g), flex = group(g);
  let built = -1;
  const rebuild = (drop: number) => {
    if (Math.abs(drop - built) < 1e-4) return; built = drop;
    for (const q of [legs, flex]) while (q.children.length) { const m = q.children[0] as THREE.Mesh; m.geometry.dispose(); q.remove(m); }
    const floor = -drop;
    cyl(legs, chrome, 0.026, 0.026, 0.14, [0, -0.24, 0]);
    for (const [x, z] of [[-0.24, 0.17], [0.24, 0.17], [0, -0.27]]) {
      rod(legs, trim, [x * 0.12, -0.27, z * 0.12], [x, floor + 0.02, z], 0.019);
      rod(legs, chrome, [x * 0.55, -0.27 + (floor + 0.29) * 0.49, z * 0.55], [x, floor + 0.02, z], 0.012);
      cyl(legs, black, 0.03, 0.038, 0.024, [x, floor + 0.012, z]);
      rod(legs, black, [0, floor * 0.62, 0], [x * 0.63, floor * 0.62, z * 0.63], 0.007);
    }
    tube(flex, black, [[0.06, -0.07, 0.18], [0.14, -0.2, 0.25], [0.1, -drop * 0.6, 0.16], [0.2, floor + 0.05, 0.1], [0.36, floor + 0.01, 0.2], [0.55, floor + 0.01, 0.05]], 0.009, 60);
  };
  return { g, set: (x: number, y: number, z: number, k: number, yaw: number, t: number) => {
    g.position.set(x, y, z); g.scale.setScalar(k); g.rotation.y = yaw; rebuild(y / k);
    lamp.color.copy(tally.color).multiplyScalar(1.5 + 1.1 * Math.sin(t * 4.2 + phase));
  } };
};
const SEG = 26;
export const smoke = (parent: THREE.Object3D, wicks: THREE.Vector3[]) => {
  const mat = new THREE.MeshBasicMaterial({ vertexColors: true, transparent: true, depthWrite: false, side: THREE.DoubleSide, toneMapped: false });
  const wisps = wicks.map((w, i) => {
    const geo = new THREE.BufferGeometry();
    const pos = new THREE.BufferAttribute(new Float32Array((SEG + 1) * 9), 3), col = new THREE.BufferAttribute(new Float32Array((SEG + 1) * 12), 4);
    geo.setAttribute("position", pos); geo.setAttribute("color", col);
    const idx: number[] = []; for (let j = 0; j < SEG; j++) for (const e of [0, 1]) { const a = j * 3 + e, b = a + 3; idx.push(a, a + 1, b, a + 1, b + 1, b); }
    geo.setIndex(idx);
    const m = new THREE.Mesh(geo, mat); m.frustumCulled = false; parent.add(m);
    return { m, pos, col, w, i };
  });
  return (age: number, t: number, out: (i: number) => boolean) => wisps.forEach(({ m, pos, col, w, i }) => {
    m.visible = age > 0 && out(i); if (!m.visible) return;
    const rise = Math.min(1, age / 1.3), H = 0.05 + (0.22 + (i % 5) * 0.035) * rise, fade = Math.min(1, age / 0.12) * Math.max(0.3, 1 - age / 5);
    for (let j = 0; j <= SEG; j++) {
      const u = j / SEG, curl = 0.004 + 0.034 * u * u;
      const x = w.x + curl * Math.sin(u * 9 - t * 2.6 + i * 1.9) - 0.05 * u * u * rise, y = w.y + 0.004 + u * H, z = w.z + curl * 0.6 * Math.cos(u * 7 - t * 2.1 + i), half = 0.0022 + 0.011 * u;
      const a = 0.5 * fade * Math.sin(Math.PI * Math.min(0.97, u * 0.93 + 0.05)) * (1 - u * 0.45);
      for (let e = 0; e < 3; e++) { pos.setXYZ(j * 3 + e, x + (e - 1) * half, y, z); col.setXYZW(j * 3 + e, 0.62, 0.66, 0.74, e === 1 ? a : 0); }
    }
    pos.needsUpdate = true; col.needsUpdate = true;
  });
};
