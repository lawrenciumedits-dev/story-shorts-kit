// Finds depth faults by geometry (used by scripts/depth-check.mjs, never by the film). For one finished frame it reports:
//  pairs: every two things (cards, props, the set) that overlap on screen: visible overlap pixels, how many show A in front, how many lie within 2 cm, and which card is painted last
//  fight: pixels that change when ONLY the near plane changes. Picture geometry is the same, so each such pixel is two surfaces fighting for one depth
import * as THREE from "three";
import { NOINK } from "../toon/engine/ink";
import { Set3 } from "./sets/common";
type Ent = { n: string; o: THREE.Object3D; card?: boolean };
const W = 360, H = 640, FW = 1080, FH = 1920, NEARS = [1, 1.062, 1.174, 0.934];
const mat = (side: THREE.Side, map: THREE.Texture | null, cut: number) => new THREE.ShaderMaterial({ side, uniforms: { map: { value: map }, cut: { value: map ? cut : 0 } },
  vertexShader: `#include <common>\nvarying vec2 vU; varying float vZ; varying float vY;\nvoid main(){ vU = uv; vec3 objectNormal = vec3(0.0); #include <begin_vertex>\n #include <project_vertex>\n vZ = -mvPosition.z; vec4 q = vec4(transformed, 1.0);\n #ifdef USE_INSTANCING\n q = instanceMatrix * q;\n #endif\n vY = (modelMatrix * q).y; }`.replace("vec3(0.0); #inc", "vec3(0.0);\n#inc"),
  fragmentShader: `uniform sampler2D map; uniform float cut; varying vec2 vU; varying float vZ; varying float vY; void main(){ if (cut > 0.0 && texture2D(map, vU).a < cut) discard; gl_FragColor = vec4(vZ, vY, 0.0, 1.0); }` });
const mats = new WeakMap<THREE.Material, THREE.Material>();
const swapOf = (m: THREE.Material) => { let s = mats.get(m); const k = m as THREE.MeshBasicMaterial; if (!s) mats.set(m, (s = mat(m.side, k.alphaTest > 0 ? k.map ?? null : null, k.alphaTest))); (s as THREE.ShaderMaterial).side = m.side; return s; };
const small = new THREE.WebGLRenderTarget(W, H, { type: THREE.FloatType, minFilter: THREE.NearestFilter, magFilter: THREE.NearestFilter });
const big = new THREE.WebGLRenderTarget(FW, FH, { samples: 4 });
const depthOf = (gl: THREE.WebGLRenderer, cam: THREE.Camera, root: THREE.Object3D) => {
  const back: [THREE.Mesh, THREE.Material | THREE.Material[], boolean][] = [];
  root.traverse((o) => { const m = o as THREE.Mesh; if (!m.isMesh) return; const one = Array.isArray(m.material) ? m.material[0] : m.material; back.push([m, m.material, m.visible]); if (!one.depthWrite || !one.depthTest) m.visible = false; else m.material = Array.isArray(m.material) ? m.material.map(swapOf) : swapOf(m.material); });
  const sc = root as THREE.Scene, bg = sc.background, out = new Float32Array(W * H * 4); if (sc.isScene) sc.background = null;
  gl.setRenderTarget(small); gl.setClearColor(0, 0); gl.clear(); gl.render(sc, cam); gl.readRenderTargetPixels(small, 0, 0, W, H, out);
  for (const [m, a, v] of back) { m.material = a; m.visible = v; } if (sc.isScene) sc.background = bg; return out;
};
const label = (o: THREE.Object3D | null): string => { const m = o as THREE.Mesh, g = m.geometry, c = (Array.isArray(m.material) ? m.material[0] : m.material) as THREE.MeshBasicMaterial; g.boundingBox ?? g.computeBoundingBox(); const s = g.boundingBox!.getSize(new THREE.Vector3()); return `${m.name || g.type}#${m.id} ${[s.x, s.y, s.z].map((v) => v.toFixed(3)).join("x")} #${c.color?.getHexString() ?? "-"}${c.map ? " map" : ""}${c.transparent ? " tr" : ""}${c.depthWrite ? "" : " nowrite"}${c.polygonOffset ? " po" : ""}`; };
const told = new Map<string, number>();
export const probe = (gl: THREE.WebGLRenderer, set: Set3, props: unknown, cam: THREE.PerspectiveCamera, id: string, gf: number) => {
  const alpha = gl.getClearAlpha(), col = gl.getClearColor(new THREE.Color()); cam.layers.set(0); cam.layers.enable(NOINK);
  // ---- fights
  const near0 = cam.near, px: Uint8Array[] = [];
  for (const n of NEARS) { cam.near = near0 * n; cam.updateProjectionMatrix(); const b = new Uint8Array(FW * FH * 4); gl.setRenderTarget(big); gl.setClearColor(0, 1); gl.clear(); gl.render(set.scene, cam); gl.readRenderTargetPixels(big, 0, 0, FW, FH, b); px.push(b); }
  cam.near = near0; cam.updateProjectionMatrix();
  const cell = new Map<number, number[]>(); let bad = 0;
  for (let i = 0; i < FW * FH; i++) { let d = 0; for (let c = 0; c < 3; c++) { const a = px[0][i * 4 + c]; for (let k = 1; k < px.length; k++) d = Math.max(d, Math.abs(px[k][i * 4 + c] - a)); }
    if (d > 20) { bad++; const x = i % FW, y = Math.floor(i / FW), q = Math.floor(y / 24) * 100 + Math.floor(x / 24), l = cell.get(q); l ? l.push(i) : cell.set(q, [i]); } }
  const spots: Record<string, unknown>[] = [], ray = new THREE.Raycaster(); ray.layers.mask = cam.layers.mask;
  for (const l of [...cell.values()].filter((v) => v.length >= 4).sort((a, b) => b.length - a.length).slice(0, 40)) {
    const i = l[l.length >> 1], x = i % FW, y = Math.floor(i / FW); ray.setFromCamera(new THREE.Vector2(((x + 0.5) / FW) * 2 - 1, ((y + 0.5) / FH) * 2 - 1), cam);
    const hit = ray.intersectObjects(set.scene.children, true).filter((h) => { let o: THREE.Object3D | null = h.object; while (o) { if (!o.visible) return false; o = o.parent; } return (h.object as THREE.Mesh).isMesh; }).slice(0, 60);
    let best: [number, number] = [0, 0], g = 9; for (let k = 0; k + 1 < Math.min(hit.length, 12); k++) { const e = hit[k + 1].distance - hit[k].distance; if (e < g - 1e-5 && hit[k].object !== hit[k + 1].object) { g = e; best = [k, k + 1]; } }
    if (!hit.length) continue; const A = hit[best[0]], B = hit[best[1]], key = id + [A.object.id, B.object.id].sort().join("-"), c = told.get(key) ?? 0; told.set(key, c + 1);
    spots.push({ px: l.length, x, y: FH - y, z: +A.distance.toFixed(2), gap: +g.toFixed(5), k: key, ...(c ? {} : { A: label(A.object), B: label(B.object), at: A.point.toArray().map((v) => +v.toFixed(3)) }) });
  }
  // ---- pairs
  const ents: Ent[] = []; set.actors.forEach((a, k) => { if (a.card.visible) ents.push({ n: k.split(":")[0], o: a.card, card: true }); });
  (props as { pool: Map<string, { root: THREE.Object3D }[]> } | undefined)?.pool.forEach((v, k) => v.forEach((o, i) => { if (o.root.visible) ents.push({ n: `${k.replace("|", "")}.${i}`, o: o.root }); }));
  const dep = ents.map((e) => depthOf(gl, cam, e.o)); ents.forEach((e) => (e.o.visible = false)); const setD = depthOf(gl, cam, set.scene); ents.forEach((e) => (e.o.visible = true));
  const all = [...ents, { n: "SET", o: set.scene } as Ent], D = [...dep, setD], N = W * H, near = new Float32Array(N).fill(1e9);
  for (const d of D) for (let i = 0; i < N; i++) if (d[i * 4 + 3] > 0 && d[i * 4] < near[i]) near[i] = d[i * 4];
  const pairs: unknown[] = [], v = new THREE.Vector3(), sz = (o: THREE.Object3D) => v.setFromMatrixPosition(o.matrixWorld).project(cam).z;
  for (let a = 0; a < all.length; a++) for (let b = a + 1; b < all.length; b++) {
    if (!all[a].card && !all[b].card) continue; const A = D[a], B = D[b]; let n = 0, f = 0, c2 = 0, tie = 0, lo = 9, hi = -9;
    for (let i = 0; i < N; i++) { if (!(A[i * 4 + 3] > 0 && B[i * 4 + 3] > 0) || Math.min(A[i * 4], B[i * 4]) > near[i] + 1e-6) continue; if (all[b].n === "SET" && A[i * 4 + 1] < 0.12) continue; // feet on the floor
      const g = B[i * 4] - A[i * 4]; n++; if (g > 0) f++; if (Math.abs(g) < 0.02) c2++; if (Math.abs(g) < 0.002) tie++; if (g < lo) lo = g; if (g > hi) hi = g; }
    if (!n) continue; const last = all[a].card && all[b].card ? (all[a].o.renderOrder !== all[b].o.renderOrder ? (all[a].o.renderOrder > all[b].o.renderOrder ? 1 : 0) : sz(all[a].o) < sz(all[b].o) ? 1 : 0) : -1;
    pairs.push([all[a].n, all[b].n, n, f, c2, tie, +lo.toFixed(3), +hi.toFixed(3), last]);
  }
  gl.setRenderTarget(null); gl.setClearColor(col, alpha);
  console.log("DEP|" + JSON.stringify({ g: gf, id, bad, spots, pairs }));
};
