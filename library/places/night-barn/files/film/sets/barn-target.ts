import * as THREE from "three";
import { rng } from "../../../../../engine/paint";
import { holeTex, paperTex } from "./barn-art";
import { Bag, Mats, P3, strands } from "./barn-kit";
export const TARGET = { pos: [1.15, 1.45, -2.3] as P3, ry: -0.436 };
export const bale = (bag: Bag, M: Mats, w: number, h: number, d: number, pos: P3, ry: number) => {
  bag.box(M.straw, w, h, d, pos, [0, ry, 0], 0.07);
  for (const k of [-0.27, 0.27]) bag.box(M.twine, 0.018, h + 0.008, d + 0.008, [pos[0] + Math.cos(ry) * w * k, pos[1], pos[2] - Math.sin(ry) * w * k], [0, ry, 0]);
};
export const tufts = (parent: THREE.Object3D, M: Mats, w: number, h: number, d: number, pos: P3, ry: number, seed: number) => {
  const c = Math.cos(ry), s = Math.sin(ry);
  strands(parent, M.strand, 260, seed, (q, o) => {
    const f = Math.floor(q() * 3), u = q() - 0.5, v = q() - 0.5;
    const l = f === 0 ? [u * w, h / 2, v * d] : f === 1 ? [u * w, v * h, d / 2] : [(u < 0 ? -0.5 : 0.5) * w, v * h, (q() - 0.5) * d];
    o.position.set(pos[0] + l[0] * c + l[2] * s, pos[1] + l[1], pos[2] - l[0] * s + l[2] * c);
    o.rotation.set((q() - 0.5) * 2, q() * 6.3, (q() - 0.5) * 1.6); o.scale.x = 0.04 + q() * 0.08;
  });
};
type Spot = { p: THREE.Vector3; q: THREE.Quaternion; s: number };
export const target = (scene: THREE.Scene, M: Mats) => {
  const g = new THREE.Group(); g.position.set(...TARGET.pos); g.rotation.y = TARGET.ry; scene.add(g);
  const bag = new Bag();
  for (let i = 0; i < 6; i++) bag.board(M.boards[(i + 2) % 5], 0.21, 1.4, 0.08, [-0.54 + i * 0.216, (i % 2) * 0.012, -0.052], [0, 0, 0], 40 + i);
  for (const y of [-0.58, 0.58]) bag.board(M.timber, 1.34, 0.09, 0.05, [0, y, -0.11], [0, 0, 0], y * 9);
  for (const sx of [-1, 1]) for (const sy of [-1, 1]) bag.cyl(M.steel, 0.016, 0.016, 0.02, [sx * 0.44, sy * 0.44, 0.012], [Math.PI / 2, 0, 0], 12);
  bag.flush(g);
  const bales: [number, number, number, P3, number][] = [
    [0.95, 0.37, 0.55, [0.7, 0.185, -2.27], -0.42], [0.8, 0.37, 0.55, [1.66, 0.185, -2.1], -0.55], [1.25, 0.37, 0.5, [1.17, 0.56, -2.34], -0.436],
    [0.85, 0.38, 0.55, [2.3, 0.19, -2.9], 0.1],
  ];
  bales.forEach(([w, h, d, p, ry], i) => { bale(bag, M, w, h, d, p, ry); tufts(scene, M, w, h, d, p, ry, 60 + i); });
  bag.flush(scene);
  const paperMap = paperTex();
  const paper = new THREE.Mesh(new THREE.PlaneGeometry(0.95, 0.95), new THREE.MeshStandardMaterial({ map: paperMap, color: "#d9d4c8", roughness: 1, emissive: "#ffffff", emissiveMap: paperMap, emissiveIntensity: 0.1 }));
  paper.receiveShadow = true; g.add(paper);
  g.updateMatrixWorld(true);
  const r = rng(77), N = 46, kinds = ["paper", "wood", "wallWood", "lit"] as const;
  const mats = { paper: holeTex("paper"), wood: holeTex("wood", 5), wallWood: holeTex("wood", 9), lit: holeTex("lit", 12) };
  const order: (typeof kinds[number])[] = [];
  const spots: Record<string, Spot[]> = { paper: [], wood: [], wallWood: [], lit: [] };
  const used: THREE.Vector3[] = [];
  const free = (p: THREE.Vector3, d: number) => used.every((u) => u.distanceTo(p) > d);
  const push = (k: typeof kinds[number], local: P3 | null, world: P3 | null, s: number) => {
    const p = local ? g.localToWorld(new THREE.Vector3(...local)) : new THREE.Vector3(...world!);
    if (!free(p, 0.085)) return false;
    used.push(p);
    const q = new THREE.Quaternion().setFromEuler(new THREE.Euler(0, local ? TARGET.ry : 0, 0)).multiply(new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 0, 1), r() * 6.3));
    spots[k].push({ p, q, s }); order.push(k); return true;
  };
  for (let i = 0; i < N; i++) {
    const roll = [2, 1, 2, 0, 2, 1, 2, 1, 0, 2][i % 10];
    for (let tries = 0; tries < 200; tries++) {
      if (i === 17 || i === 33) { const a = i === 17 ? 2.5 : -0.6; if (push("paper", [Math.cos(a) * 0.345, Math.sin(a) * 0.345, 0.004], null, 0.095)) break; }
      if (roll === 0) {
        const x = (r() - 0.5) * 0.9, y = (r() - 0.5) * 0.9;
        if (Math.hypot(x, y) > 0.445 && push("paper", [x, y, 0.004], null, 0.09 + r() * 0.025)) break;
      } else if (roll === 1) {
        const x = (r() - 0.5) * 1.22, y = (r() - 0.5) * 1.32;
        if ((Math.abs(x) > 0.52 || Math.abs(y) > 0.52) && push("wood", [x, y, -0.008], null, 0.12 + r() * 0.035)) break;
      } else {
        const zone = Math.floor(r() * 4), x = zone === 0 ? 1.98 + r() * 0.7 : zone === 1 ? 0.0 + r() * 0.45 : 0.1 + r() * 2.3;
        const y = zone < 2 ? 0.95 + r() * 1.3 : 2.27 + r() * r() * 0.75;
        if (push(r() < 0.4 ? "lit" : "wallWood", null, [x, y, -3.352], 0.14 + r() * 0.05)) break;
      }
    }
  }
  const geo = new THREE.PlaneGeometry(1, 1), o = new THREE.Object3D();
  const meshes = kinds.map((k) => {
    const lit = k === "lit";
    const m = lit ? new THREE.MeshBasicMaterial({ map: mats[k], alphaTest: 0.35, color: new THREE.Color(1.5, 1.5, 1.6), toneMapped: false })
      : new THREE.MeshStandardMaterial({ map: mats[k], alphaTest: 0.35, roughness: 1, emissive: "#ffffff", emissiveMap: mats[k], emissiveIntensity: k === "paper" ? 0 : 0.14 });
    const me = new THREE.InstancedMesh(geo, m, Math.max(1, spots[k].length));
    spots[k].forEach((s, i) => { o.position.copy(s.p); o.quaternion.copy(s.q); o.scale.setScalar(s.s); o.updateMatrix(); me.setMatrixAt(i, o.matrix); });
    me.frustumCulled = false; scene.add(me);
    return me;
  });
  const bull = new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ map: holeTex("bull", 4), alphaTest: 0.5, color: "#f4e8d0" }));
  bull.position.z = 0.006; bull.scale.setScalar(0.1); g.add(bull);
  const glint = new THREE.Sprite(new THREE.SpriteMaterial({ map: glintTex(), transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, toneMapped: false }));
  glint.position.set(0.032, 0.036, 0.02); g.add(glint);
  return (holes: number, hit: boolean, T: number) => {
    const n = Math.round(Math.max(0, Math.min(1, holes)) * order.length), c: Record<string, number> = { paper: 0, wood: 0, wallWood: 0, lit: 0 };
    for (let i = 0; i < n; i++) c[order[i]]++;
    kinds.forEach((k, i) => { meshes[i].count = c[k]; meshes[i].visible = c[k] > 0; });
    bull.visible = glint.visible = hit;
    glint.scale.setScalar(0.115 + 0.03 * Math.sin(T * 5.3) + 0.012 * Math.sin(T * 13.1));
    glint.material.rotation = 0.25 * Math.sin(T * 1.3);
  };
};
const glintTex = () => {
  const c = document.createElement("canvas"); c.width = c.height = 128; const g = c.getContext("2d")!;
  const gr = g.createRadialGradient(64, 64, 0, 64, 64, 20); gr.addColorStop(0, "#fff"); gr.addColorStop(1, "rgba(255,220,150,0)"); g.fillStyle = gr; g.fillRect(0, 0, 128, 128);
  g.fillStyle = "#fff6da"; for (const [a, b] of [[62, 3], [3, 62]]) { g.beginPath(); g.moveTo(64 - a, 64); g.lineTo(64, 64 - b); g.lineTo(64 + a, 64); g.lineTo(64, 64 + b); g.fill(); }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
};
