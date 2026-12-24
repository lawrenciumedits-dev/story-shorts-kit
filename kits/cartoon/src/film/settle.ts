// Ends depth fights between surfaces of a place or a prop that lie in one plane (a board on a wall, a lid in a can).
// Run once after building. It finds every two overlapping faces that look the same way and lie closer than `tol` metres, and gives the
// upper one a tiny depth offset while it is drawn. Nothing moves; colours, ink lines and shadows are untouched.
// Upper = the one really in front; for an exact tie: see-through over solid, then higher renderOrder, then the one added later (details are added after what they sit on).
import * as THREE from "three";
type Patch = { m: THREE.Mesh; mat: THREE.Material; d: number; b: [number, number, number, number]; t: number[][] };
const STEP = 12; // depth-buffer steps per layer
const clip = (P: number[], Q: number[]) => { // area shared by two triangles (x0 y0 x1 y1 x2 y2)
  let p = P; const s = Math.sign((Q[2] - Q[0]) * (Q[5] - Q[1]) - (Q[3] - Q[1]) * (Q[4] - Q[0]));
  for (let e = 0; e < 3 && p.length; e++) {
    const ax = Q[e * 2], ay = Q[e * 2 + 1], bx = Q[((e + 1) % 3) * 2], by = Q[((e + 1) % 3) * 2 + 1], side = (x: number, y: number) => s * ((bx - ax) * (y - ay) - (by - ay) * (x - ax)), o: number[] = [];
    for (let i = 0; i < p.length; i += 2) { const x = p[i], y = p[i + 1], X = p[(i + 2) % p.length], Y = p[(i + 3) % p.length], u = side(x, y), v = side(X, Y); if (u >= 0) o.push(x, y); if (u * v < 0) { const k = u / (u - v); o.push(x + (X - x) * k, y + (Y - y) * k); } }
    p = o;
  }
  let a = 0; for (let i = 0; i < p.length; i += 2) a += p[i] * p[(i + 3) % p.length] - p[(i + 2) % p.length] * p[i + 1]; return Math.abs(a) / 2;
};
export const settle = (root: THREE.Object3D, tol = 0.0005) => {
  root.updateMatrixWorld(true);
  const planes = new Map<string, Patch[]>(), a = new THREE.Vector3(), b = new THREE.Vector3(), c = new THREE.Vector3(), n = new THREE.Vector3(), e1 = new THREE.Vector3(), e2 = new THREE.Vector3(), M = new THREE.Matrix4();
  root.traverse((o) => {
    const m = o as THREE.Mesh; if (!m.isMesh) return; const g = m.geometry, pos = g.attributes.position, idx = g.index, im = m as THREE.InstancedMesh, count = im.isInstancedMesh ? im.count : 1, N = idx ? idx.count : pos.count;
    const matAt = (k: number) => { if (!Array.isArray(m.material)) return m.material; const h = g.groups.find((q) => k >= q.start && k < q.start + q.count); return m.material[h?.materialIndex ?? 0]; };
    for (let i = 0; i < count; i++) {
      if (im.isInstancedMesh) { im.getMatrixAt(i, M); M.premultiply(m.matrixWorld); } else M.copy(m.matrixWorld);
      const mine = new Map<string, Patch>();
      for (let k = 0; k + 2 < N; k += 3) {
        const at = (v: THREE.Vector3, q: number) => v.fromBufferAttribute(pos, idx ? idx.getX(q) : q).applyMatrix4(M); at(a, k); at(b, k + 1); at(c, k + 2);
        n.crossVectors(e1.subVectors(b, a), e2.subVectors(c, a)); const l = n.length(); if (l < 4e-6) continue; n.divideScalar(l); const mt = matAt(k); if (!mt) continue;
        for (const f of mt.side === THREE.DoubleSide ? [1, -1] : mt.side === THREE.BackSide ? [-1] : [1]) {
          const nx = n.x * f, ny = n.y * f, nz = n.z * f, d = nx * a.x + ny * a.y + nz * a.z, key = [nx, ny, nz].map((v) => Math.round(v * 200) + 0).join(), mk = key + "|" + Math.round(d / 1e-4);
          const ax = Math.abs(n.x) > Math.abs(n.y) ? (Math.abs(n.x) > Math.abs(n.z) ? 0 : 2) : Math.abs(n.y) > Math.abs(n.z) ? 1 : 2, uv = (v: THREE.Vector3) => (ax === 0 ? [v.y, v.z] : ax === 1 ? [v.x, v.z] : [v.x, v.y]), t = [...uv(a), ...uv(b), ...uv(c)];
          let p = mine.get(mk); if (!p) { mine.set(mk, (p = { m, mat: mt, d, b: [1e9, 1e9, -1e9, -1e9], t: [] })); let L = planes.get(key); if (!L) planes.set(key, (L = [])); L.push(p); }
          p.t.push(t); for (let q = 0; q < 6; q += 2) { p.b[0] = Math.min(p.b[0], t[q]); p.b[1] = Math.min(p.b[1], t[q + 1]); p.b[2] = Math.max(p.b[2], t[q]); p.b[3] = Math.max(p.b[3], t[q + 1]); }
        }
      }
    }
  });
  const up = new Map<string, { hi: THREE.Mesh; lo: THREE.Mesh; k: number }>();
  planes.forEach((L) => { L.sort((p, q) => p.d - q.d);
    for (let i = 0; i < L.length; i++) for (let j = i + 1; j < L.length && L[j].d - L[i].d < tol; j++) {
      const p = L[i], q = L[j]; if (p.m === q.m || (p.mat === q.mat && !(p.mat as THREE.MeshBasicMaterial).map) || p.b[0] >= q.b[2] || q.b[0] >= p.b[2] || p.b[1] >= q.b[3] || q.b[1] >= p.b[3]) continue;
      let s = 0; for (const x of p.t) { for (const y of q.t) { s += clip(x, y); if (s > 0.05) break; } if (s > 0.05) break; } if (s < 4e-6) continue;
      const top = q.d - p.d > 5e-5 ? q : p.mat.transparent !== q.mat.transparent ? (p.mat.transparent ? p : q) : p.m.renderOrder !== q.m.renderOrder ? (p.m.renderOrder > q.m.renderOrder ? p : q) : p.m.id > q.m.id ? p : q, lo = top === p ? q : p;
      const key = Math.min(p.m.id, q.m.id) + "-" + Math.max(p.m.id, q.m.id), was = up.get(key), k = s * (was && was.hi !== top.m ? -1 : 1);
      if (!was) up.set(key, { hi: top.m, lo: lo.m, k }); else { was.k += k; if (was.k < 0) { [was.hi, was.lo] = [was.lo, was.hi]; was.k = -was.k; } }
    } });
  // strongest pairs first; a pair that would close a circle (A over B over A) is left out
  const under = new Map<THREE.Mesh, Set<THREE.Mesh>>(), reach = (x: THREE.Mesh, y: THREE.Mesh, seen = new Set<THREE.Mesh>()): boolean => x === y || (!seen.has(x) && !!seen.add(x) && [...(under.get(x) ?? [])].some((q) => reach(q, y, seen)));
  let circles = 0; [...up.entries()].sort((p, q) => q[1].k - p[1].k).forEach(([key, { hi, lo }]) => { if (reach(lo, hi)) { up.delete(key); circles++; return; } let u = under.get(hi); if (!u) under.set(hi, (u = new Set())); u.add(lo); });
  const rank = new Map<THREE.Mesh, number>(); for (let r = 0; r < 10; r++) { let moved = false; up.forEach(({ hi, lo }) => { const v = (rank.get(lo) ?? 0) + 1; if ((rank.get(hi) ?? 0) < v && v <= 10) { rank.set(hi, v); moved = true; } }); if (!moved) break; }
  rank.forEach((r, m) => {
    const before = m.onBeforeRender, after = m.onAfterRender;
    m.onBeforeRender = function (gl, sc, cam, geo, mat, grp) { before.call(this, gl, sc, cam, geo, mat, grp); if (!sc.overrideMaterial) { mat.polygonOffset = true; mat.polygonOffsetFactor = 0; mat.polygonOffsetUnits = -STEP * r; } };
    m.onAfterRender = function (gl, sc, cam, geo, mat, grp) { after.call(this, gl, sc, cam, geo, mat, grp); if (!sc.overrideMaterial) { mat.polygonOffset = false; mat.polygonOffsetUnits = 0; } };
  });
  return { pairs: up.size, circles, layers: Math.max(0, ...rank.values()) };
};
