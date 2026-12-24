import * as THREE from "three";
import { flat, mesh, glow, canvasTex, rng } from "../../../../../toon/kit";
import { noink, mat4, mod, TAU } from "./set-kit";
export const smooth = (a: number, b: number, v: number) => { const t = Math.max(0, Math.min(1, (v - a) / (b - a))); return t * t * (3 - 2 * t); };
export const keys3 = (a: string, b: string, c: string) => {
  const k = [a, b, c].map((v) => new THREE.Color(v));
  return (d: number, out: THREE.Color) => (d < 0.5 ? out.copy(k[0]).lerp(k[1], d * 2) : out.copy(k[1]).lerp(k[2], d * 2 - 1));
};
export const gardenSky = (root: THREE.Object3D) => {
  const r = rng(12);
  const dome = new THREE.ShaderMaterial({
    side: THREE.BackSide, depthWrite: false, fog: false, uniforms: { a: { value: new THREE.Color() }, b: { value: new THREE.Color() }, c: { value: new THREE.Color() } },
    vertexShader: "varying vec3 vP; void main(){ vP = position; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }",
    fragmentShader: "uniform vec3 a; uniform vec3 b; uniform vec3 c; varying vec3 vP; void main(){ float t = normalize(vP).y; vec3 col = mix(a, b, smoothstep(0.04, 0.24, t)); col = mix(col, c, smoothstep(0.22, 0.6, t)); gl_FragColor = vec4(col, 1.0); }",
  });
  noink(mesh(root, new THREE.SphereGeometry(200, 40, 24), dome, 0, 0, 0, false, false)).renderOrder = -10;
  const A = keys3("#ffdca6", "#d88098", "#6454b0"), B = keys3("#f9ac8c", "#8458a8", "#2e2882"), C = keys3("#b98ab4", "#3c347c", "#141250");
  const stars = new THREE.InstancedMesh(new THREE.OctahedronGeometry(1, 0), flat("#fff6dc", null, { transparent: true }), 420);
  stars.frustumCulled = false; stars.renderOrder = -9; root.add(noink(stars));
  const st = Array.from({ length: 420 }, (_, i) => {
    const a = r() * TAU, e = 0.1 + Math.pow(r(), 1.4) * 1.3, p = [Math.sin(a) * Math.cos(e) * 180, Math.sin(e) * 180, -Math.cos(a) * Math.cos(e) * 180];
    return { p, s: i < 40 ? 0.45 + r() * 0.3 : 0.1 + r() * 0.16, ph: r() * TAU };
  });
  const d = new THREE.Vector3(-0.235, 0.36, -1).normalize().multiplyScalar(150);
  const moonTex = canvasTex(512, 512, (g) => {
    const disc = (x: number, y: number, rr: number, c: string) => { g.fillStyle = c; g.beginPath(); g.arc(x, y, rr, 0, 7); g.fill(); };
    disc(256, 256, 254, "#fff0b8"); for (const [x, y, s] of [[170, 150, 52], [330, 230, 74], [200, 360, 38], [368, 385, 28], [300, 105, 24]]) disc(x, y, s, "#efd690");
  });
  const moon = noink(mesh(root, new THREE.CircleGeometry(4.6, 64), flat("#ffffff", moonTex, { transparent: true }), d.x, d.y, d.z, false, false));
  moon.lookAt(0, 2, 0); moon.renderOrder = -8.5;
  const halo = noink(glow(root, d.x * 1.01, d.y * 1.01, d.z * 1.01, 34, 34, "255,222,160", 0.4, -8.7));
  const cloudTex = (seed: number) => canvasTex(1024, 384, (g) => {
    const q = rng(seed), path = () => { g.beginPath(); for (let i = 0; i < 8; i++) { const k = Math.sin(((i + 0.5) / 8) * Math.PI), x = 150 + i * 103, y = 270 - k * 90 - q() * 20, R = 50 + k * 55; g.moveTo(x + R, y); g.arc(x, y, R, 0, 7); } g.roundRect(100, 240, 830, 100, 50); };
    path(); g.fillStyle = "#fff0dc"; g.fill(); g.save(); path(); g.clip(); g.fillStyle = "#f4b4ac"; g.fillRect(0, 275, 1024, 110); g.restore();
  });
  const clouds = new THREE.Group(); root.add(clouds);
  const cm: THREE.MeshBasicMaterial[] = [], texs = [cloudTex(2), cloudTex(9)];
  for (let i = 0; i < 14; i++) {
    const a = (i / 14) * TAU + r() * 0.3, y = 30 + (i % 3) * 22 + r() * 10, w = 30 + r() * 26;
    const m = noink(mesh(clouds, new THREE.PlaneGeometry(w, w * 0.375), flat("#ffffff", texs[i % 2], { transparent: true, depthWrite: false }), Math.sin(a) * 165, y, -Math.cos(a) * 165, false, false));
    m.lookAt(0, 2, 0); m.renderOrder = -8; cm.push(m.material as THREE.MeshBasicMaterial);
  }
  const cloudCol = keys3("#ffffff", "#e79ab4", "#6a5cd0");
  const hills = [[70, 2.6, 2.4, "#c08aa0", "#7a5890", "#342e80"], [105, 8, 4, "#d8a0a4", "#8a68a4", "#40369a"]].map(([R, base, amp, a, b, c], i) => {
    const N = 240, pos: number[] = [], idx: number[] = [];
    for (let k = 0; k <= N; k++) {
      const t = (k / N) * TAU, h = (base as number) + (amp as number) * (0.6 * Math.sin(t * (7 + i * 3) + i) + 0.4 * Math.sin(t * (17 + i * 2)));
      pos.push(Math.sin(t) * (R as number), h, -Math.cos(t) * (R as number), Math.sin(t) * (R as number), -3, -Math.cos(t) * (R as number));
      if (k < N) idx.push(k * 2, k * 2 + 1, k * 2 + 2, k * 2 + 1, k * 2 + 3, k * 2 + 2);
    }
    const geo = new THREE.BufferGeometry(); geo.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3)); geo.setIndex(idx);
    const m = flat("#ffffff", null, { side: THREE.DoubleSide }); noink(mesh(root, geo, m, 0, 0, 0, false, false));
    return { m, k: keys3(a as string, b as string, c as string) };
  });
  const N = 90, snow = new THREE.InstancedMesh(new THREE.SphereGeometry(1, 8, 6), flat("#fffaf4", null, { transparent: true, opacity: 0.92 }), N);
  snow.frustumCulled = false; root.add(noink(snow));
  const fl = Array.from({ length: N }, () => ({ x: r() * 13 - 6.5, y: r() * 6, z: r() * 12 - 4, v: 0.17 + r() * 0.16, ph: r() * TAU, s: 0.009 + r() * 0.011 }));
  return (n: number, T: number) => {
    A(n, dome.uniforms.a.value); B(n, dome.uniforms.b.value); C(n, dome.uniforms.c.value);
    const k = smooth(0.3, 0.9, n);
    (stars.material as THREE.MeshBasicMaterial).opacity = k; stars.visible = k > 0;
    st.forEach((s, i) => stars.setMatrixAt(i, mat4(s.p[0], s.p[1], s.p[2], s.s * (0.8 + 0.3 * Math.sin(T * 2.2 + s.ph)))));
    stars.instanceMatrix.needsUpdate = true;
    const mk = smooth(0.1, 0.6, n); (moon.material as THREE.MeshBasicMaterial).opacity = mk; moon.visible = halo.visible = mk > 0; halo.material.opacity = mk;
    cm.forEach((m) => { cloudCol(n, m.color); m.opacity = 0.92 - 0.45 * n; });
    clouds.rotation.y = mod(-0.003 * T, TAU);
    hills.forEach((h) => h.k(n, h.m.color));
    fl.forEach((f, i) => snow.setMatrixAt(i, mat4(f.x + 0.22 * Math.sin(T * 0.6 + f.ph), mod(f.y - T * f.v, 6), f.z + 0.15 * Math.cos(T * 0.5 + f.ph), f.s)));
    snow.instanceMatrix.needsUpdate = true;
  };
};
