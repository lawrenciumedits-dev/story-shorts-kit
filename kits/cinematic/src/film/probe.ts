// Depth probe: finds cards that cut through each other or a set piece, and set surfaces lying on each other (the cause of flicker).
// Uses the real drawn shapes at 270x480. Run with scripts/overlap.mjs; the film itself never calls this.
import * as THREE from "three";
import { CARD_LAYER } from "../real/pipeline";
const w = 270, h = 480;
const V = `varying float vz; varying vec2 vu; uniform mat3 um; void main(){ vu = (um * vec3(uv, 1.0)).xy; vec3 transformed = position; vec4 p = vec4(transformed, 1.0);
#ifdef USE_INSTANCING
 p = instanceMatrix * p;
#endif
 p = modelViewMatrix * p; vz = -p.z; gl_Position = projectionMatrix * p; }`;
const F = `precision highp float; varying float vz; varying vec2 vu; uniform sampler2D map, first; uniform float hasMap, cut, count, off;
void main(){ if (hasMap > 0.5 && texture2D(map, vu).a < cut) discard; if (count < 0.5) { gl_FragColor = vec4(vz, 0.0, 0.0, 1.0); return; }
 float z = texture2D(first, gl_FragCoord.xy / vec2(${w}.0, ${h}.0)).x, eps = 4.0 * z * z / (0.05 * 16777216.0) + 4e-6 * z; gl_FragColor = abs(vz - z) < eps ? vec4(1.0 - off, off, 0.0, 1.0) : vec4(0.0); }`;
const mats = new Map<string, THREE.ShaderMaterial>();
const depthMat = (m: any, count: boolean, card: boolean) => { const map = m.alphaMap ?? m.map ?? null, key = m.uuid + count; let s = mats.get(key);
  if (!s) { mats.set(key, s = new THREE.ShaderMaterial({ vertexShader: V, fragmentShader: F, side: m.side, uniforms: { um: { value: new THREE.Matrix3() }, map: { value: null }, first: { value: null }, hasMap: { value: 0 }, cut: { value: 0 }, count: { value: count ? 1 : 0 }, off: { value: 0 } } }));
    if (count) { s.depthTest = false; s.depthWrite = false; s.transparent = true; s.blending = THREE.CustomBlending; s.blendEquation = THREE.AddEquation; s.blendSrc = THREE.OneFactor; s.blendDst = THREE.OneFactor; } }
  if (map) { map.updateMatrix?.(); s.uniforms.um.value.copy(map.matrix); } const cutAt = card ? 0.3 : m.alphaTest || (m.transparent ? 0.3 : 0);
  s.uniforms.map.value = map; s.uniforms.hasMap.value = map && cutAt > 0 ? 1 : 0; s.uniforms.cut.value = cutAt; s.uniforms.off.value = m.polygonOffset ? 1 : 0; return s; };
const make = (type: THREE.TextureDataType) => new THREE.WebGLRenderTarget(w, h, { type, minFilter: THREE.NearestFilter, magFilter: THREE.NearestFilter, depthBuffer: true });
let A: THREE.WebGLRenderTarget, B: THREE.WebGLRenderTarget, C: THREE.WebGLRenderTarget;
export const probe = (gl: THREE.WebGLRenderer, scene: THREE.Scene, cam: THREE.PerspectiveCamera, names: Map<THREE.Object3D, string>, surfaces: boolean) => {
  A ??= make(THREE.FloatType); B ??= make(THREE.FloatType); C ??= make(THREE.FloatType);
  gl.getContext().getExtension("EXT_float_blend");
  const bg = scene.background, sh = gl.shadowMap.enabled, layers = cam.layers.mask, col = new THREE.Color(), al = gl.getClearAlpha(); gl.getClearColor(col);
  scene.background = null; gl.shadowMap.enabled = false; gl.setClearColor(0, 0); scene.updateMatrixWorld(true); cam.updateMatrixWorld();
  const set: THREE.Mesh[] = [], cards: THREE.Mesh[] = [];
  scene.traverseVisible((o) => { const m = o as THREE.Mesh; if (!m.isMesh) { return; } (o.layers.isEnabled(CARD_LAYER) ? cards : set).push(m); });
  const old = new Map<THREE.Mesh, any>(); [...set, ...cards].forEach((m) => old.set(m, m.material));
  const others: THREE.Object3D[] = []; scene.traverseVisible((o) => { if ((o as any).isPoints || (o as any).isSprite || (o as any).isLine) others.push(o); }); others.forEach((o) => (o.visible = false));
  const read = (t: THREE.WebGLRenderTarget, n = 1) => { const b = new Float32Array(w * h * 4); gl.readRenderTargetPixels(t, 0, 0, w, h, b); const d = new Float32Array(w * h * n); for (let i = 0; i < w * h; i++) for (let k = 0; k < n; k++) d[i * n + k] = b[i * 4 + k]; return d; };
  const draw = (t: THREE.WebGLRenderTarget) => { gl.setRenderTarget(t); gl.clear(); gl.render(scene, cam); };
  const glass = (m: any) => m.transparent && !m.depthWrite; // glows and soft shadows do not write depth
  const use = (count: boolean) => set.forEach((m) => { const o = old.get(m), one = (x: any) => { const s = depthMat(x, count, false); s.visible = x.visible !== false && !(count ? x.blending === THREE.AdditiveBlending || x.opacity < 0.05 : glass(x)); if (count) s.uniforms.first.value = A.texture; return s; }; m.material = Array.isArray(o) ? o.map(one) : one(o); });
  cam.layers.set(0); use(false); draw(A); const all = read(A);
  const free = set.filter((m) => m.userData.noCut || scene.userData.noCut); free.forEach((m) => (m.visible = false)); draw(B); free.forEach((m) => (m.visible = true)); const ground = read(B); // what can cut into a card
  const out: any = { pairs: [], set: [], surf: [] };
  if (surfaces) { use(true); draw(C); const c = read(C, 2), hot = (i: number) => c[i * 2] >= 2, ray = new THREE.Raycaster(); let n = 0; const seen = new Map<string, { n: number; x: number; y: number }>();
    set.forEach((m) => (m.material = old.get(m)));
    for (let y = 2; y < h - 2; y += 1) for (let x = 2; x < w - 2; x += 1) { const i = y * w + x; if (!(hot(i) && hot(i - 1) && hot(i + 1) && hot(i - w) && hot(i + w))) continue; n++; if ((x % 6) || (y % 6)) continue;
      ray.setFromCamera(new THREE.Vector2(((x + 0.5) / w) * 2 - 1, ((y + 0.5) / h) * 2 - 1), cam); ray.layers.set(0);
      const z = all[i], hits = ray.intersectObjects(set, false).filter((q) => { const d = -q.point.clone().applyMatrix4(cam.matrixWorldInverse).z; return Math.abs(d - z) < 0.004 + z * 1e-4; });
      const name = [...new Set(hits.map((q) => { const m = (Array.isArray((q.object as any).material) ? (q.object as any).material[q.face?.materialIndex ?? 0] : (q.object as any).material) as any; return `${q.object.name || (q.object as any).geometry.type}#${q.object.id}/${m?.color?.getHexString?.() ?? "?"}${m?.map ? "+map" : ""}${m?.polygonOffset ? "+off" : ""}`; }))].sort().join(" | ");
      const e = seen.get(name) ?? { n: 0, x: Math.round(x * 4), y: Math.round((h - y) * 4) }; e.n++; seen.set(name, e); }
    out.surf = [...seen].map(([name, e]) => ({ name, ...e })); out.surfPx = n; }
  set.forEach((m) => { m.material = old.get(m); m.visible = m.visible; });
  // cards one by one
  cam.layers.set(CARD_LAYER); const Z = cards.map((m) => { cards.forEach((o) => (o.layers.mask = o === m ? 1 << CARD_LAYER : 0)); m.material = depthMat(old.get(m), false, true); draw(B); m.material = old.get(m); return read(B); }); cards.forEach((o) => o.layers.set(CARD_LAYER));
  const nm = cards.map((m) => names.get(m) ?? `prop${m.id}`), inv = cam.projectionMatrixInverse.elements, mw = cam.matrixWorld.elements;
  for (let a = 0; a < cards.length; a++) { let near = 0, sx = 0, sy = 0, hid = 0; for (let i = 0; i < w * h; i++) { const z = Z[a][i], g = ground[i]; if (!z || !g) continue; if (g < z) hid++; if (Math.abs(g - z) > 0.012) continue;
      const x = i % w, y = (i / w) | 0, vx = (((x + 0.5) / w) * 2 - 1) * inv[0] * z, vy = (((y + 0.5) / h) * 2 - 1) * inv[5] * z, wy = mw[1] * vx + mw[5] * vy - mw[9] * z + mw[13]; if (out.floor !== undefined ? false : wy < 0.1) continue; near++; sx += x; sy += h - y; }
    if (near) out.set.push([nm[a], near, Math.round((sx / near) * 4), Math.round((sy / near) * 4), hid]);
    for (let b = a + 1; b < cards.length; b++) { let n = 0, lo = 9, hi = -9, close = 0; for (let i = 0; i < w * h; i++) { const d = Z[a][i] && Z[b][i] ? Z[a][i] - Z[b][i] : NaN; if (d !== d) continue; n++; if (d < lo) lo = d; if (d > hi) hi = d; if (Math.abs(d) < 0.02) close++; }
      if (n && !(old.get(cards[a]).depthWrite === false && old.get(cards[b]).depthWrite === false)) { const flip = nm[a] > nm[b]; out.pairs.push([flip ? nm[b] : nm[a], flip ? nm[a] : nm[b], n, +(flip ? -hi : lo).toFixed(3), +(flip ? -lo : hi).toFixed(3), close]); } } }
  others.forEach((o) => (o.visible = true)); cam.layers.mask = layers; scene.background = bg; gl.shadowMap.enabled = sh; gl.setClearColor(col, al); gl.setRenderTarget(null);
  return out;
};
