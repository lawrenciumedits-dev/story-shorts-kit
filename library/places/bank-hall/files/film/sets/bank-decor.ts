import * as THREE from "three";
import { rng } from "../../../../../engine/paint";
import { softTex } from "../../../../../real/scene";
import { Bag, std } from "./barn-kit";
import { canvasTex, group } from "./common";
import { BankMats } from "./bank-kit";
import { securityCamera } from "./bank-camera";
const PI = Math.PI;
const vault = (scene: THREE.Scene, M: BankMats) => {
  const bag = new Bag(), x = 1.7, y = 1.6, z = -3.34;
  const disc = (m: THREE.Material, r: number, d: number, dz: number) => bag.cyl(m, r, r, d, [x, y, z + dz], [PI / 2, 0, 0], 48);
  bag.add(M.stone, new THREE.TorusGeometry(1.04, 0.12, 12, 60), [x, y, z]);
  disc(M.steelDark, 1.0, 0.1, 0); disc(M.steel, 0.86, 0.08, 0.07); disc(M.steelDark, 0.6, 0.05, 0.12); disc(M.steel, 0.52, 0.05, 0.14);
  for (const [r, t] of [[0.93, 0.025], [0.73, 0.018], [0.4, 0.014]]) bag.add(M.steel, new THREE.TorusGeometry(r, t, 8, 60), [x, y, z + (r > 0.9 ? 0.06 : r > 0.6 ? 0.12 : 0.17)]);
  for (let i = 0; i < 20; i++) { const a = (i / 20) * PI * 2; bag.add(M.steel, new THREE.SphereGeometry(0.034, 12, 8), [x + Math.cos(a) * 0.81, y + Math.sin(a) * 0.81, z + 0.12]); }
  for (let i = 0; i < 6; i++) { const a = (i / 6) * PI * 2 + 0.3, tip: [number, number, number] = [x + Math.cos(a) * 0.36, y + Math.sin(a) * 0.36, z + 0.27]; bag.rod(M.brass, [x, y, z + 0.27], tip, 0.022); bag.add(M.brass, new THREE.SphereGeometry(0.048, 14, 10), tip); }
  bag.add(M.brass, new THREE.TorusGeometry(0.27, 0.022, 10, 48), [x, y, z + 0.27]);
  bag.cyl(M.brass, 0.085, 0.1, 0.16, [x, y, z + 0.22], [PI / 2, 0, 0], 24);
  for (const dy of [0.5, -0.5]) { bag.box(M.steelDark, 0.55, 0.13, 0.1, [x + 0.9, y + dy, z + 0.12]); bag.cyl(M.steel, 0.07, 0.07, 0.24, [x + 1.15, y + dy, z + 0.12]); }
  bag.flush(scene);
};
const clock = (scene: THREE.Scene, M: BankMats) => {
  const g = group(scene, 0.05, 3.38, -3.32);
  const face = canvasTex(256, 256, (c) => {
    c.fillStyle = "#f4eee4"; c.beginPath(); c.arc(128, 128, 126, 0, 7); c.fill(); c.fillStyle = "#1d1718"; c.translate(128, 128);
    for (let i = 0; i < 60; i++) { c.rotate(PI / 30); c.fillRect(-(i % 5 === 4 ? 4 : 1), -118, i % 5 === 4 ? 8 : 2, i % 5 === 4 ? 24 : 9); }
    c.font = "700 34px Georgia"; c.textAlign = "center"; c.textBaseline = "middle"; c.fillText("12", 0, -74); c.fillText("3", 76, 0); c.fillText("6", 0, 76); c.fillText("9", -76, 0);
  });
  const d = new THREE.Mesh(new THREE.CircleGeometry(0.29, 48), new THREE.MeshStandardMaterial({ map: face, roughness: 0.6 })); d.position.z = 0.03; g.add(d);
  g.add(new THREE.Mesh(new THREE.TorusGeometry(0.31, 0.04, 12, 48), M.brass));
  const hand = (len: number, w: number, dz: number, m: THREE.Material) => { const h = new THREE.Mesh(new THREE.BoxGeometry(w, len, 0.008).translate(0, len * 0.38, 0), m); h.position.z = dz; g.add(h); return h; };
  const h = hand(0.19, 0.028, 0.045, M.iron), m = hand(0.27, 0.018, 0.055, M.iron), s = hand(0.29, 0.008, 0.065, std("#b02a24"));
  return (T: number) => { h.rotation.z = -((10 + T / 3600) / 12) * PI * 2; m.rotation.z = -((12 + T / 60) / 60) * PI * 2; s.rotation.z = -(Math.floor(T) / 60) * PI * 2; };
};
const plate = (name: string) => canvasTex(1024, 224, (g) => {
  g.fillStyle = "#2a1712"; g.fillRect(0, 0, 1024, 224); g.strokeStyle = "#d9a45c"; g.lineWidth = 12; g.strokeRect(12, 12, 1000, 200); g.lineWidth = 3; g.strokeRect(30, 30, 964, 164);
  g.fillStyle = "#f0cd95"; g.textAlign = "center"; g.textBaseline = "middle"; g.font = "700 108px Georgia"; g.fillText(name, 512, 118, 900);
});
const pendants = (scene: THREE.Scene, M: BankMats) => {
  const bag = new Bag(), glow = new THREE.MeshBasicMaterial({ color: new THREE.Color(1.9, 1.15, 0.7), toneMapped: false }), tex = softTex("rgba(255,170,90,0.55)", "rgba(255,140,60,0)");
  for (const [x, y, z] of [[-0.75, 3.02, -2.3], [2.85, 3.0, -1.9], [-3.3, 3.2, -0.6], [3.4, 3.3, 1.6], [-0.6, 4.1, 2.6]] as const) {
    bag.cyl(M.brass, 0.012, 0.012, 5.4 - y - 0.2, [x, (5.4 + y + 0.2) / 2, z], [0, 0, 0], 8);
    bag.cyl(M.brass, 0.05, 0.13, 0.11, [x, y + 0.17, z]); bag.add(M.brass, new THREE.TorusGeometry(0.155, 0.012, 8, 30), [x, y, z], [PI / 2, 0, 0]);
    bag.add(glow, new THREE.SphereGeometry(0.15, 24, 18), [x, y, z]);
    if (z < -2) for (const sx of [-0.66, 0.9]) { bag.box(M.brass, 0.07, 0.2, 0.05, [sx, 3.12, -3.33]); bag.cyl(M.brass, 0.01, 0.01, 0.13, [sx, 3.14, -3.27], [PI / 2, 0, 0], 8); bag.add(glow, new THREE.CylinderGeometry(0.045, 0.065, 0.13, 16), [sx, 3.23, -3.21]); }
    const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, opacity: 0.7 })); s.scale.setScalar(0.85); s.position.set(x, y, z); scene.add(s);
  }
  bag.flush(scene, false);
};
const SPOTS = [[-2.85, -2.85, 1.15], [-0.62, -3.02, 0.85], [3.2, -2.5, 1.2], [3.15, 0.4, 1.0], [-3.7, 1.4, 1.1], [-0.78, -0.82, 0.55], [2.35, -0.84, 0.5]] as const;
const plants = (parent: THREE.Object3D, M: BankMats) => {
  const leaf = std("#3f7a34", null, { roughness: 0.6, side: THREE.DoubleSide }), leaf2 = std("#5c9440", null, { roughness: 0.6, side: THREE.DoubleSide }), r = rng(9);
  const shape = new THREE.Shape(); shape.moveTo(0, 0); shape.quadraticCurveTo(0.1, 0.14, 0, 0.42); shape.quadraticCurveTo(-0.1, 0.14, 0, 0);
  const crowns = SPOTS.map(([x, z, s]) => {
    const base = z === -0.82 || z === -0.84 ? 1.08 : 0, pot = new Bag(); pot.cyl(M.brass, 0.2 * s, 0.14 * s, 0.42 * s, [x, base + 0.21 * s, z]); pot.add(M.brass, new THREE.TorusGeometry(0.2 * s, 0.022 * s, 8, 30), [x, base + 0.42 * s, z], [PI / 2, 0, 0]); pot.flush(parent);
    const g = group(parent, x, base + 0.4 * s, z), b = new Bag();
    for (let i = 0; i < 70; i++) {
      const a = r() * PI * 2, up = r(), rad = (0.04 + r() * 0.2) * s, y = (0.05 + up * 0.95) * s;
      b.add(i % 3 ? leaf : leaf2, new THREE.ShapeGeometry(shape, 6), [Math.sin(a) * rad, y, Math.cos(a) * rad], [0.35 + r() * 1.1, a, (r() - 0.5) * 0.7], [s * (0.6 + r() * 0.5), s * (0.6 + r() * 0.5), 1]);
    }
    b.cyl(std("#4c3420"), 0.012, 0.025, s, [0, 0.45 * s, 0]); b.flush(g); return g;
  });
  return (T: number) => crowns.forEach((g, i) => { g.rotation.z = 0.02 * Math.sin(T * 1.1 + i * 2); g.rotation.x = 0.015 * Math.sin(T * 0.8 + i); });
};
const banners = (parent: THREE.Object3D, M: BankMats) => {
  const cloth = canvasTex(256, 640, (g) => {
    g.fillStyle = "#8d2430"; g.fillRect(0, 0, 256, 640); g.strokeStyle = "#e9ddd0"; g.lineWidth = 10; g.strokeRect(20, 20, 216, 600);
    g.fillStyle = "#e9ddd0"; for (const [y, s] of [[320, 68], [170, 24], [470, 24]]) { g.beginPath(); g.moveTo(128, y - s * 1.4); g.lineTo(128 + s, y); g.lineTo(128, y + s * 1.4); g.lineTo(128 - s, y); g.fill(); }
  });
  const m = new THREE.MeshStandardMaterial({ map: cloth, roughness: 0.85, side: THREE.DoubleSide });
  const list = ([[-3.05, 2.5, -3.05], [-0.9, 2.0, -3.1], [3.25, 2.5, -2.6]] as const).map(([x, y, z]) => {
    const rail = new Bag(); rail.cyl(M.brass, 0.018, 0.018, 0.56, [x, y + 0.66, z], [0, 0, PI / 2]); rail.flush(parent);
    const g = new THREE.PlaneGeometry(0.46, 1.3, 10, 24).translate(0, -0.65, 0), me = new THREE.Mesh(g, m); me.position.set(x, y + 0.65, z); me.castShadow = true; parent.add(me);
    return { g, base: Float32Array.from((g.attributes.position as THREE.BufferAttribute).array) };
  });
  return (T: number) => list.forEach(({ g, base }, k) => { const p = g.attributes.position as THREE.BufferAttribute; for (let i = 0; i < p.count; i++) { const x = base[i * 3], y = base[i * 3 + 1]; p.setZ(i, -y * (0.022 * Math.sin(x * 16 + T * 1.7 + k + y * 3)) ); } p.needsUpdate = true; g.computeVertexNormals(); });
};
export const decor = (scene: THREE.Scene, M: BankMats) => {
  vault(scene, M); pendants(scene, M);
  const tick = clock(scene, M), cam = securityCamera(scene, M);
  const sign = new THREE.MeshStandardMaterial({ roughness: 0.4, map: plate("FIRST BANK"), emissiveMap: plate("FIRST BANK"), emissive: "#444444" });
  const names = [sign.map!, plate("SECOND BANK")];
  const p = new THREE.Mesh(new THREE.PlaneGeometry(1.5, 0.33), sign); p.position.set(0.02, 2.9, -3.3); scene.add(p);
  const one = group(scene), two = group(scene);
  const a = new Bag(), b = new Bag(), rose = std("#c98a7c", M.stone.map, { bumpScale: 0, roughness: 0.3 });
  for (const [x, z] of [[-3.3, -2.9], [-0.9, -3.28], [3.5, -2.9], [-3.9, 1.8]]) {
    const r = x === -0.9 ? 0.13 : 0.24;
    a.cyl(M.stone, r * 0.9, r, 3.5, [x, 1.82, z], [0, 0, 0], 28);
    for (let i = 0; i < 16; i++) { const t = (i / 16) * PI * 2; a.cyl(M.stone, 0.012, 0.014, 3.2, [x + Math.cos(t) * r * 0.95, 1.82, z + Math.sin(t) * r * 0.95], [0, 0, 0], 6); }
    for (const [y, k, h] of [[0.06, 1.45, 0.12], [0.16, 1.2, 0.09], [3.55, 1.2, 0.09], [3.64, 1.5, 0.1]]) a.cyl(M.stone, r * k, r * k, h, [x, y, z], [0, 0, 0], 28);
    b.box(rose, r * 1.8, 3.5, r * 1.8, [x, 1.82, z]);
    for (const [y, k, h] of [[0.09, 2.4, 0.18], [3.6, 2.4, 0.2]]) b.box(M.black, r * k, h, r * k, [x, y, z]);
    for (const y of [0.55, 3.2]) b.box(M.brass, r * 1.9, 0.07, r * 1.9, [x, y, z]);
  }
  a.flush(one); b.flush(two);
  const sway = plants(one, M), flap = banners(two, M);
  return (bank: 1 | 2, T: number) => {
    one.visible = bank === 1; two.visible = bank === 2; sign.map = sign.emissiveMap = names[bank - 1];
    tick(T); cam(T); sway(T); flap(T);
  };
};
