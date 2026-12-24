import * as THREE from "three";
import { pbr, put, softTex } from "../../../../../real/scene";
import { canvasTex } from "./common";
const W = 0.46, H = 0.135, D = 0.34;
const edges = () => canvasTex(256, 128, (g) => {
  g.fillStyle = "#e6dab4"; g.fillRect(0, 0, 256, 128);
  for (let y = 3; y < 128; y += 6) { g.fillStyle = ["#a7a878", "#bfae80", "#94a076"][(y / 3) % 3 | 0]; g.fillRect(0, y, 256, 2.4); }
  for (let i = 0; i < 90; i++) { g.fillStyle = "rgba(110,120,80,0.25)"; g.fillRect((i * 97) % 256, (i * 53) % 128, 26, 1.5); }
});
const label = (w: number, h: number, size: number) => canvasTex(w, h, (g) => {
  g.fillStyle = "#fff9ea"; g.fillRect(0, 0, w, h); g.fillStyle = "#d8a23c"; g.fillRect(0, 0, 9, h); g.fillRect(w - 9, 0, 9, h);
  g.translate(w / 2, h / 2); g.rotate(-0.05); g.strokeStyle = g.fillStyle = "#d40c0c"; g.lineWidth = size * 0.11; g.strokeRect(-w * 0.41, -size * 0.55, w * 0.82, size * 1.1);
  g.font = `900 ${size}px Arial Black, Arial`; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText("NEWS", 0, size * 0.05, w * 0.74);
});
const end = () => canvasTex(340, 130, (g) => {
  g.fillStyle = "#e6dab4"; g.fillRect(0, 0, 340, 130); g.fillStyle = "#a7a878"; for (let y = 3; y < 130; y += 9) g.fillRect(0, y, 340, 3);
  g.fillStyle = "#fff9ea"; g.fillRect(45, 8, 250, 114); g.strokeStyle = g.fillStyle = "#d40c0c"; g.lineWidth = 9; g.strokeRect(56, 17, 228, 96);
  g.font = "900 76px Arial Black, Arial"; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText("NEWS", 170, 69, 206);
});
const note = () => canvasTex(460, 340, (g) => {
  g.fillStyle = "#e3dbb6"; g.fillRect(0, 0, 460, 340); g.strokeStyle = "#76905f"; g.lineWidth = 13; g.strokeRect(20, 20, 420, 300); g.lineWidth = 4; g.strokeRect(44, 44, 372, 252);
  g.fillStyle = "#93a878"; for (const x of [85, 375]) { g.beginPath(); g.ellipse(x, 170, 34, 52, 0, 0, 7); g.fill(); }
});
let mats: { body: THREE.Material[]; band: THREE.Material[] } | null = null;
const faces = () => {
  if (mats) return mats;
  const m = (map: THREE.Texture, e = 0.15) => new THREE.MeshStandardMaterial({ map, emissiveMap: map, emissive: "#ffffff", emissiveIntensity: e, roughness: 0.85 });
  const edge = m(edges(), 0.1), lid = m(note(), 0.1), long = m(label(300, 150, 92)), short = m(label(380, 150, 98)), over = m(label(300, 380, 90), 0.12), cap = m(end(), 0.12), paper = pbr("#d9cda6", null);
  return (mats = { body: [cap, cap, lid, paper, edge, edge], band: [short, short, over, paper, long, long] });
};
export const paperTower = (h: number, x: number, z: number) => {
  const group = new THREE.Group(); group.position.set(x, 0.022, z);
  const n = Math.max(1, Math.round(h / H)), geo = new THREE.BoxGeometry(W, H - 0.012, D), bandGeo = new THREE.BoxGeometry(W * 0.6, H - 0.007, D + 0.008), core = new THREE.BoxGeometry(W * 0.9, 0.014, D * 0.86), dark = pbr("#8a7c58", null);
  const bundles = Array.from({ length: n }, (_, j) => {
    const b = new THREE.Group(); group.add(b);
    put(b, geo, dark, [0, 0, 0]).material = faces().body as unknown as THREE.Material;
    put(b, bandGeo, dark, [0.02 * Math.sin(j * 9.1 + x), 0, 0]).material = faces().band as unknown as THREE.Material;
    put(b, core, dark, [0, -H / 2 + 0.002, 0], { cast: false });
    b.userData = { x: 0.014 * Math.sin(j * 12.9 + x * 7), z: 0.012 * Math.sin(j * 7.7 + z * 5), r: 0.1 * Math.sin(j * 4.3 + x * 3) };
    return b;
  });
  const blob = put(group, new THREE.PlaneGeometry(W * 2.1, D * 2.3).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ map: softTex("rgba(0,0,0,0.85)", "rgba(0,0,0,0)"), transparent: true, depthWrite: false }), [0, 0.006, 0], { cast: false });
  return {
    group,
    set: (grow: number) => {
      const k = Math.max(0, Math.min(1, grow)) * n;
      blob.visible = k > 0; (blob.material as THREE.MeshBasicMaterial).opacity = Math.min(1, k);
      bundles.forEach((b, j) => {
        const a = Math.min(1, k - j), u = b.userData;
        b.visible = a > 0;
        const fall = Math.max(0, 1 - a / 0.7), squash = a > 0.7 && a < 1 ? 0.16 * Math.sin((Math.PI * (a - 0.7)) / 0.3) : 0;
        b.scale.set(1 + squash * 0.4, 1 - squash, 1 + squash * 0.4);
        b.position.set(u.x, j * H + (H / 2) * (1 - squash) + 0.5 * fall * fall, u.z); b.rotation.y = u.r + 0.3 * fall * (j % 2 ? 1 : -1);
      });
    },
  };
};
