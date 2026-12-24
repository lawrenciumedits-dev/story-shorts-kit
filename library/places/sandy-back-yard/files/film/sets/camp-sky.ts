import * as THREE from "three";
import { canvasTex, rng, flat, mesh } from "../../../../../toon/kit";
import { Pal, noink, group, haloTex } from "./camp-kit";
const FRONT = new THREE.Vector3(0, 2, 5);
const cloudTex = (P: Pal, seed: number) => canvasTex(1024, 640, (g) => {
  const r = rng(seed);
  const base: [number, number, number][] = [[210, 400, 118], [360, 310, 165], [560, 245, 195], [745, 330, 158], [855, 418, 102], [480, 400, 170], [655, 415, 150], [300, 420, 128]];
  const puffs = base.map(([x, y, R]) => [x + (r() - 0.5) * 50, y + (r() - 0.5) * 34, R * (0.86 + r() * 0.24)]);
  const path = () => { g.beginPath(); for (const [x, y, R] of puffs) { g.moveTo(x + R, y); g.arc(x, y, R, 0, 7); } g.rect(200, 400, 660, 122); };
  path(); g.strokeStyle = P.cloud[2]; g.lineWidth = 15; g.stroke(); path(); g.fillStyle = P.cloud[0]; g.fill();
  g.save(); path(); g.clip(); g.fillStyle = P.cloud[1];
  g.beginPath(); g.moveTo(0, 450); for (let x = 0; x <= 1024; x += 128) g.quadraticCurveTo(x + 64, 376 + r() * 46, x + 128, 448 + r() * 28); g.lineTo(1024, 640); g.lineTo(0, 640); g.fill(); g.restore();
});
const moonTex = () => canvasTex(512, 512, (g) => {
  g.fillStyle = "#fff2bc"; g.beginPath(); g.arc(256, 256, 252, 0, 7); g.fill();
  g.save(); g.clip(); g.fillStyle = "#ffdc92"; g.beginPath(); g.arc(256, 256, 252, 0, 7); g.arc(208, 214, 262, 0, 7, true); g.fill();
  for (const [x, y, R] of [[170, 180, 46], [312, 140, 26], [340, 300, 62], [198, 350, 30], [270, 244, 18], [116, 270, 22], [400, 204, 24]]) { g.fillStyle = "#ffd488"; g.beginPath(); g.arc(x, y, R, 0, 7); g.fill(); g.fillStyle = "#f2bc74"; g.beginPath(); g.arc(x, y, R, 3.4, 6.0); g.arc(x, y + R * 0.3, R * 0.92, 6.0, 3.4, true); g.fill(); }
  g.restore();
});
export const sky = (root: THREE.Object3D, P: Pal) => {
  const col = (c: string) => new THREE.Color(c);
  const m = new THREE.ShaderMaterial({
    side: THREE.BackSide, depthWrite: false, fog: false, uniforms: { a: { value: col(P.sky[0]) }, b: { value: col(P.sky[1]) }, c: { value: col(P.sky[2]) } },
    vertexShader: "varying vec3 vP; void main(){ vP = (modelMatrix * vec4(position, 1.0)).xyz; gl_Position = projectionMatrix * viewMatrix * vec4(vP, 1.0); }",
    fragmentShader: "uniform vec3 a; uniform vec3 b; uniform vec3 c; varying vec3 vP; void main(){ float t = normalize(vP - cameraPosition).y; vec3 col = mix(a, b, smoothstep(0.0, 0.13, t)); col = mix(col, c, smoothstep(0.1, 0.4, t)); gl_FragColor = vec4(col, 1.0); }",
  });
  noink(mesh(root, new THREE.SphereGeometry(180, 48, 32), m, 0, 0, 0, false, false));
  const card = (tex: THREE.Texture, w: number, h: number, pos: THREE.Vector3, o: Partial<THREE.MeshBasicMaterialParameters> = {}) => {
    const c = noink(mesh(root, new THREE.PlaneGeometry(w, h), flat("#ffffff", tex, { transparent: true, alphaTest: o.blending ? 0 : 0.3, ...o }), pos.x, pos.y, pos.z, false, false)); c.lookAt(FRONT); return c;
  };
  const at = (az: number, h: number, d: number) => new THREE.Vector3(Math.sin((az * Math.PI) / 180) * d, h, -Math.cos((az * Math.PI) / 180) * d);
  const drift: { c: THREE.Object3D; x: number; k: number }[] = [];
  const clouds = [cloudTex(P, 3), cloudTex(P, 8), cloudTex(P, 21), cloudTex(P, 34)];
  if (!P.night) {
    const list: [number, number, number, number][] = [
      [-9, 21, 105, 25], [13, 31, 110, 21], [1, 52, 110, 24], [-27, 13, 115, 27], [30, 15, 112, 29], [-44, 30, 105, 26], [46, 36, 108, 24], [-62, 17, 110, 30], [64, 20, 110, 27],
      [-82, 34, 105, 28], [84, 30, 105, 26], [-105, 16, 110, 30], [105, 18, 110, 30], [-20, 66, 100, 22], [34, 62, 100, 24], [-130, 28, 105, 28], [130, 28, 105, 28], [5, 9.5, 125, 17],
    ];
    list.forEach(([az, h, d, w], i) => drift.push({ c: card(clouds[i % 4], w, w * 0.625, at(az, h, d)), x: 0, k: i }));
  } else {
    const moon = at(-7.5, 24, 112);
    card(haloTex("255,214,150", 0.55), 48, 48, moon.clone().multiplyScalar(1.01), { blending: THREE.AdditiveBlending, depthWrite: false }).renderOrder = 0.1;
    card(haloTex("255,238,190", 0.55), 26, 26, moon.clone().multiplyScalar(0.995), { blending: THREE.AdditiveBlending, depthWrite: false }).renderOrder = 0.2;
    card(moonTex(), 12.5, 12.5, moon, { color: new THREE.Color("#e6dccc") });
    const list: [number, number, number, number, number][] = [[-13, 19, 108, 22, 0.85], [16, 32, 110, 20, 0.7], [34, 14, 112, 28, 0.8], [-42, 30, 110, 26, 0.75], [62, 24, 110, 28, 0.75], [-70, 16, 110, 30, 0.75], [-105, 30, 108, 28, 0.7], [100, 36, 108, 28, 0.7], [2, 58, 105, 24, 0.55]];
    list.forEach(([az, h, d, w, a], i) => drift.push({ c: card(clouds[i % 4], w, w * 0.4, at(az, h, d), { opacity: a, depthWrite: false, alphaTest: 0.02 }), x: 0, k: i }));
  }
  drift.forEach((d) => (d.x = d.c.position.x));
  const stars: THREE.Group[] = [];
  if (P.night) {
    const r = rng(5), dot = new THREE.OctahedronGeometry(1, 0), white = flat("#eef2ff"), warm = flat("#ffdf9a");
    for (let k = 0; k < 3; k++) stars.push(group(root));
    for (let i = 0; i < 520; i++) {
      const p = at(-150 + r() * 300, 0, 1), up = 0.04 + r() * r() * 0.8, d = 160; p.multiplyScalar(Math.sqrt(1 - up * up) * d).setY(up * d);
      const s = 0.12 + r() * r() * 0.34; noink(mesh(stars[i % 3], dot, r() < 0.75 ? white : warm, p.x, p.y, p.z, false, false)).scale.setScalar(s);
    }
  }
  return {
    apply: (T: number) => {
      drift.forEach((d) => (d.c.position.x = d.x + 0.9 * Math.sin(T * 0.07 + d.k * 1.7)));
      stars.forEach((s, k) => s.children.forEach((c, i) => { if ((i & 3) === 0) c.visible = Math.sin(T * 2.4 + i + k * 2.1) > -0.55; }));
    },
  };
};
