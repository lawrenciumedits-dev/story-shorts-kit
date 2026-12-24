import * as THREE from "three";
import { n2, pbr, put, skyMesh, softTex, SUN, waterPlane } from "../../../../../real/scene";
import { rng } from "../../../../../engine/paint";
import { wetMaps } from "../../../../../real/textures";
import { World } from "../../../../types";
import { Set3, canvasTex, groundShadows, lightsOf, skyTint } from "./common";
import { earth, wetness } from "./contest-common";
import { buildStand } from "./contest-stand";
import { buildRange, BANK_Z } from "./contest-range";
import { buildFar } from "./contest-far";
const WATER_Y = 0.006;
const GX = 14, GZ0 = -22, GZ1 = 8;
const ground = (scene: THREE.Scene) => {
  const r = rng(23);
  const paint = canvasTex(1792, 1920, (g) => {
    const ppm = 64, img = g.createImageData(1792, 1920), d = img.data;
    const grass = [100, 112, 44], mown = [132, 132, 54], dirt = [122, 96, 76], damp = [82, 66, 52];
    for (let j = 0; j < 1920; j++) for (let i = 0; i < 1792; i++) {
      const x = i / ppm - GX, z = GZ0 + j / ppm;
      const range = x > 0.9 + z * -0.05 && x < 5.6 && z < -0.9 && z > BANK_Z + 1;
      const base = range ? (Math.floor((x + z * 0.08) / 0.55) & 1 ? mown : grass) : grass;
      const e = earth(x, z), big = n2(x * 0.8, z * 0.8), fine = n2(x * 17, z * 17), mid = n2(x * 4, z * 4);
      const patch = Math.min(1, Math.max(0, (n2(x * 0.55 + 9, z * 0.55) - 0.52) * 4)) * 0.2 * (1 - e);
      const k = 0.85 + big * 0.2 + fine * 0.11 + mid * 0.08 - patch;
      const w = Math.min(1, wetness(x, z) * 1.6);
      for (let c = 0; c < 3; c++) d[(j * 1792 + i) * 4 + c] = ((base[c] * (1 - e) + dirt[c] * e) * (1 - w) + damp[c] * w) * k;
      d[(j * 1792 + i) * 4 + 3] = 255;
    }
    g.putImageData(img, 0, 0);
    for (let i = 0; i < 9000; i++) {
      const x = -3.6 + r() * 6, z = -3 + r() * 5.5;
      if (earth(x, z) < 0.5) continue;
      g.fillStyle = ["rgba(64,48,36,0.55)", "rgba(172,150,120,0.55)", "rgba(184,162,104,0.45)"][i % 3];
      g.save(); g.translate((x + GX) * ppm, (z - GZ0) * ppm); g.rotate(r() * 3); g.fillRect(0, 0, 2 + r() * r() * 9, 1.5 + r() * 2); g.restore();
    }
  });
  const rough = wetMaps(401).normalMap; rough.repeat.set(26, 28);
  put(scene, new THREE.PlaneGeometry(GX * 2, GZ1 - GZ0).rotateX(-Math.PI / 2), pbr("#ffffff", null, { map: paint, normalMap: rough, normalScale: new THREE.Vector2(0.45, 0.45), roughness: 0.95, envMapIntensity: 0.5 }), [0, -0.004, (GZ0 + GZ1) / 2], { cast: false });
  put(scene, new THREE.PlaneGeometry(500, 500).rotateX(-Math.PI / 2), pbr("#646c2a", null, { roughness: 1, envMapIntensity: 0.5 }), [0, -0.04, 0], { cast: false });
  const blade = new THREE.ConeGeometry(0.0065, 1, 3); blade.translate(0, 0.5, 0);
  const N = 70000, inst = new THREE.InstancedMesh(blade, pbr("#ffffff", null, { roughness: 0.85, envMapIntensity: 0.35 }), N);
  inst.receiveShadow = true;
  const d = new THREE.Object3D(), greens = ["#7c8c30", "#96923a", "#64782a", "#a89c46"].map((c) => new THREE.Color(c));
  let n = 0;
  for (let t = 0; n < N && t < N * 3; t++) {
    const near = r() < 0.6;
    const x = near ? -4 + r() * 8 : -10 + r() * 20, z = near ? -3 + r() * 11 : -11 + r() * 19;
    const tuft = n2(x * 3.1, z * 3.1);
    if (wetness(x, z) > 0.1 || r() < earth(x, z) - (tuft > 0.72 ? 0.5 : 0.04)) continue;
    const box_ = Math.abs(x) < 1.6 && z > -0.7 && z < 4.6;
    const h = (0.016 + tuft * tuft * 0.09 * (0.4 + r())) * (box_ ? 0.5 : z > 4.6 || Math.abs(x) > 2.6 ? 1.5 : 1);
    d.position.set(x, -0.006, z); d.rotation.set((r() - 0.5) * 0.9, r() * 3, (r() - 0.5) * 0.9); d.scale.set(0.8 + r(), h, 0.8 + r()); d.updateMatrix();
    inst.setMatrixAt(n, d.matrix); inst.setColorAt(n, greens[Math.floor(r() * 4)].clone().multiplyScalar(0.75 + tuft * 0.6)); n++;
  }
  inst.count = n; scene.add(inst);
  const stone = new THREE.InstancedMesh(new THREE.IcosahedronGeometry(1, 1), pbr("#ffffff", null, { roughness: 0.6 }), 420);
  const bloom = new THREE.InstancedMesh(new THREE.IcosahedronGeometry(1, 0), pbr("#ffffff", null, { roughness: 0.7, emissive: "#241c10" }), 900);
  stone.castShadow = stone.receiveShadow = true; bloom.receiveShadow = true;
  for (let i = 0; i < 420; i++) {
    const x = -3 + r() * 5.6, z = -2 + r() * 5, s = 0.006 + r() * r() * 0.022;
    d.position.set(x, s * 0.25, z); d.rotation.set(r() * 3, r() * 3, 0); d.scale.set(s, s * 0.55, s); if (wetness(x, z) > 0.2) d.scale.setScalar(0); d.updateMatrix();
    stone.setMatrixAt(i, d.matrix); stone.setColorAt(i, new THREE.Color(["#8a6e58", "#b09478", "#6a5446"][i % 3]));
  }
  let m = 0;
  for (let t = 0; m < 900 && t < 9000; t++) {
    const x = -4.5 + r() * 10, z = -9 + r() * 17;
    if (earth(x, z) > 0.05 || n2(x * 1.9 + 5, z * 1.9) < 0.6 || wetness(x, z) > 0.05) continue;
    d.position.set(x, 0.035 + r() * 0.025, z); d.scale.set(0.014, 0.008, 0.014); d.updateMatrix();
    bloom.setMatrixAt(m, d.matrix); bloom.setColorAt(m++, new THREE.Color(["#f3ead2", "#f2c033", "#f3ead2", "#c8472f"][t % 4]));
  }
  bloom.count = m; scene.add(stone, bloom);
  const brass = new THREE.MeshStandardMaterial({ color: "#d6a24a", metalness: 1, roughness: 0.25, envMapIntensity: 2.2, emissive: "#261804" });
  const cases = new THREE.InstancedMesh(new THREE.CylinderGeometry(0.0115, 0.0125, 0.046, 12, 1, false), brass, 34);
  cases.count = 22; cases.castShadow = cases.receiveShadow = true;
  d.rotation.order = "YXZ";
  for (let i = 0; i < 34; i++) {
    const a = r() * 6.28, q = Math.pow(r(), 0.8) * 0.36;
    d.position.set(0.34 + Math.cos(a) * q, 0.0115, 0.05 + Math.sin(a) * q * 0.8); d.rotation.set(Math.PI / 2, r() * 6.28, 0); d.scale.setScalar(1); d.updateMatrix(); cases.setMatrixAt(i, d.matrix);
  }
  scene.add(cases);
  return waterPlane(scene, new THREE.Vector4(-3.2, -3, 6.4, 6), wetness, WATER_Y);
};
export const contestSet = (gl: THREE.WebGLRenderer): Set3 => {
  const scene = new THREE.Scene();
  const skyOnly = new THREE.Scene(); skyOnly.add(skyMesh(SUN));
  const pmrem = new THREE.PMREMGenerator(gl);
  scene.environment = pmrem.fromScene(skyOnly, 0, 0.1, 200).texture;
  scene.environmentIntensity = 0.4;
  scene.add(skyMesh(SUN));
  const sun = new THREE.DirectionalLight("#ffb456", 10);
  const focus = new THREE.Vector3(0, 0.6, -2.5);
  sun.position.copy(focus).addScaledVector(SUN, 16); sun.target.position.copy(focus);
  sun.castShadow = true; sun.shadow.mapSize.set(4096, 4096);
  const view = new THREE.Matrix4().lookAt(sun.position, focus, new THREE.Vector3(0, 1, 0)).setPosition(sun.position).invert();
  const b = new THREE.Box3();
  for (const x of [-5, 5.6]) for (const y of [0, 4.2]) for (const z of [-11, 4]) b.expandByPoint(new THREE.Vector3(x, y, z).applyMatrix4(view));
  const c = sun.shadow.camera;
  c.left = b.min.x; c.right = b.max.x; c.bottom = b.min.y; c.top = b.max.y; c.near = Math.max(0.5, -b.max.z - 4); c.far = -b.min.z + 2; c.updateProjectionMatrix();
  sun.shadow.bias = -0.00025; sun.shadow.normalBias = 0.012; sun.shadow.radius = 4;
  const fill = new THREE.DirectionalLight("#8aa6ff", 1.15); fill.position.set(2.5, 2.2, 4);
  scene.add(sun, sun.target, fill, new THREE.HemisphereLight("#7f9cff", "#6a4424", 0.65));
  const { water, uniforms } = ground(scene);
  const stand = buildStand(scene);
  const bunting = buildRange(scene);
  const smoke = buildFar(scene);
  const r = rng(9), mote = softTex("rgba(255,220,150,1)", "rgba(255,200,120,0)");
  const dust = Array.from({ length: 90 }, () => {
    const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: mote, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending }));
    s.scale.setScalar(0.007 + r() * r() * 0.02); s.userData = { p: new THREE.Vector3(-2.4 + r() * 4.8, 0.2 + r() * 2.6, -3 + r() * 3), a: r() * 6.28, v: 0.5 + r() }; scene.add(s); return s;
  });
  const shadows = groundShadows(true, 0.7, 0.75);
  const lights = lightsOf(scene), waterMat = water.material as THREE.ShaderMaterial;
  const real = { scene, water, waterY: WATER_Y, mirrorUniforms: uniforms, hidden: [] as THREE.Object3D[], sunDir: SUN, exposure: 0.95, shadows, focus: { near: 2.7, far: 5.5 } };
  const apply = (w: World, T: number) => {
    const show = !w.noStand;
    if (stand.group.visible !== show) { stand.group.visible = show; gl.shadowMap.needsUpdate = true; }
    stand.sway(T); bunting(T, w.tholes); smoke(T);
    scene.traverse((o) => { const u = ((o as THREE.Mesh).material as THREE.ShaderMaterial | undefined)?.uniforms; if (u?.uTime && o.name === "sky") { u.uTime.value = T * 0.6; u.uFill.value = w.skyFill ?? 0.55; u.uNight.value = w.night ?? 0; } });
    waterMat.uniforms.uTime.value = T;
    skyTint(scene, w.sky ?? [1, 1, 1]);
    const dim = 1 - 0.75 * Math.max(w.night ?? 0, w.dim ?? 0);
    for (const l of lights) l.o.intensity = l.i * dim;
    real.exposure = 0.95 * (w.exposure ?? 1);
    for (const s of dust) {
      const { p, a, v } = s.userData, ph = (((T * v * 0.1 + a / 6.28) % 1) + 1) % 1;
      s.position.set(p.x + (ph - 0.5) * 0.4 + 0.04 * Math.sin(T * v + a), p.y + (ph - 0.5) * 0.18 + 0.03 * Math.sin(T * 0.8 * v + a * 2), p.z);
      s.material.opacity = 0.65 * Math.sin(Math.PI * ph) * dim;
    }
  };
  return { real, apply, actors: new Map(), shade: shadows.draw };
};
