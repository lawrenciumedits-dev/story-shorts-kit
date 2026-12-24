import * as THREE from "three";
import { canvasTex, rng, flat, mesh } from "../../../../../toon/kit";
import { PAL, noink, haloTex } from "./camp-kit";
const cloudTex = (cols: readonly string[], seed: number) => canvasTex(1024, 640, (g) => {
  const r = rng(seed);
  const base = [[210, 400, 118], [360, 310, 165], [560, 245, 195], [745, 330, 158], [855, 418, 102], [480, 400, 170], [655, 415, 150], [300, 420, 128]];
  const puffs = base.map(([x, y, R]) => [x + (r() - 0.5) * 50, y + (r() - 0.5) * 34, R * (0.86 + r() * 0.24)]);
  const path = () => { g.beginPath(); for (const [x, y, R] of puffs) { g.moveTo(x + R, y); g.arc(x, y, R, 0, 7); } g.rect(200, 400, 660, 122); };
  path(); g.strokeStyle = cols[2]; g.lineWidth = 15; g.stroke(); path(); g.fillStyle = cols[0]; g.fill();
  g.save(); path(); g.clip(); g.fillStyle = cols[1];
  g.beginPath(); g.moveTo(0, 450); for (let x = 0; x <= 1024; x += 128) g.quadraticCurveTo(x + 64, 376 + r() * 46, x + 128, 448 + r() * 28); g.lineTo(1024, 640); g.lineTo(0, 640); g.fill(); g.restore();
});
const moonTex = () => canvasTex(512, 512, (g) => {
  g.fillStyle = "#fff2bc"; g.beginPath(); g.arc(256, 256, 252, 0, 7); g.fill();
  for (const [x, y, R] of [[170, 180, 46], [312, 140, 26], [340, 300, 62], [198, 350, 30], [270, 244, 18], [400, 204, 24]]) { g.fillStyle = "#ffd488"; g.beginPath(); g.arc(x, y, R, 0, 7); g.fill(); }
});
const at = (az: number, h: number, d: number) => new THREE.Vector3(Math.sin((az * Math.PI) / 180) * d, h, -Math.cos((az * Math.PI) / 180) * d);
export const gapSky = (root: THREE.Object3D, night: boolean, clouds: [number, number, number, number][], moon: [number, number, number, number]) => {
  const P = PAL[night ? "night" : "day"], col = (c: string) => new THREE.Color(c);
  const m = new THREE.ShaderMaterial({
    side: THREE.BackSide, depthWrite: false, fog: false, uniforms: { a: { value: col(P.sky[0]) }, b: { value: col(P.sky[1]) }, c: { value: col(P.sky[2]) } },
    vertexShader: "varying vec3 vP; void main(){ vP = (modelMatrix * vec4(position, 1.0)).xyz; gl_Position = projectionMatrix * viewMatrix * vec4(vP, 1.0); }",
    fragmentShader: "uniform vec3 a; uniform vec3 b; uniform vec3 c; varying vec3 vP; void main(){ float t = normalize(vP - cameraPosition).y; vec3 col = mix(a, b, smoothstep(0.0, 0.13, t)); col = mix(col, c, smoothstep(0.1, 0.4, t)); gl_FragColor = vec4(col, 1.0); }",
  });
  noink(mesh(root, new THREE.SphereGeometry(180, 48, 32), m, 0, 0, 0, false, false));
  const card = (tex: THREE.Texture, w: number, h: number, pos: THREE.Vector3, o: Partial<THREE.MeshBasicMaterialParameters> = {}) => {
    const c = noink(mesh(root, new THREE.PlaneGeometry(w, h), flat("#ffffff", tex, { transparent: true, alphaTest: o.blending ? 0 : 0.3, ...o }), pos.x, pos.y, pos.z, false, false)); c.lookAt(0, 2, 5); return c;
  };
  const tex = [cloudTex(P.cloud, 3), cloudTex(P.cloud, 8), cloudTex(P.cloud, 21), cloudTex(P.cloud, 34)];
  const drift = clouds.map(([az, h, d, w], i) => { const c = card(tex[i % 4], w, w * (night ? 0.42 : 0.625), at(az, h, d), night ? { opacity: 0.8, depthWrite: false, alphaTest: 0.02 } : {}); return { c, x: c.position.x }; });
  if (night) {
    const [az, h, d, w] = moon, p = at(az, h, d);
    card(haloTex("255,226,170", 0.6), w * 3.6, w * 3.6, p.clone().multiplyScalar(1.005), { blending: THREE.AdditiveBlending, depthWrite: false }).renderOrder = 0.1;
    card(moonTex(), w, w, p, { color: col("#efe6d2") });
    const r = rng(5), dot = new THREE.OctahedronGeometry(1, 0), white = flat("#eef2ff"), warm = flat("#ffdf9a");
    for (let i = 0; i < 520; i++) {
      const q = at(-150 + r() * 300, 0, 1), up = 0.04 + r() * r() * 0.85, far = 170; q.multiplyScalar(Math.sqrt(1 - up * up) * far).setY(up * far);
      noink(mesh(root, dot, r() < 0.75 ? white : warm, q.x, q.y, q.z, false, false)).scale.setScalar(0.12 + r() * r() * 0.34);
    }
  }
  return (T: number) => drift.forEach((d, i) => (d.c.position.x = d.x + 0.9 * Math.sin(T * 0.07 + i * 1.7)));
};
