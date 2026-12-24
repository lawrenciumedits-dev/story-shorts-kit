import * as THREE from "three";
import { canvasTex, rng, toon, flat, mesh, box, cyl, ball, tube, G } from "../../../../../toon/kit";
import { NOINK } from "../night";
type R = () => number;
export const noink = <T extends THREE.Object3D>(o: T) => { o.traverse((x) => x.layers.set(NOINK)); return o; };
const wrap = (w: number, h: number, x: number, y: number, pad: number, f: (x: number, y: number) => void) => {
  for (const dx of [0, x < pad ? w : x > w - pad ? -w : 0]) for (const dy of [0, y < pad ? h : y > h - pad ? -h : 0]) f(x + dx, y + dy);
};
const repeat = (t: THREE.CanvasTexture) => { t.wrapS = t.wrapT = THREE.RepeatWrapping; return t; };
export const grassTex = () => repeat(canvasTex(1024, 1024, (g) => {
  const r = rng(23), S = 1024;
  g.fillStyle = "#72c23c"; g.fillRect(0, 0, S, S);
  for (let i = 0; i < 34; i++) { const x = r() * S, y = r() * S, rx = 50 + r() * 100; g.globalAlpha = 0.3; wrap(S, S, x, y, 200, (X, Y) => { g.fillStyle = i % 2 ? "#58aa30" : "#98da4c"; g.beginPath(); g.ellipse(X, Y, rx, rx * 0.55, 0, 0, 7); g.fill(); }); }
  g.globalAlpha = 1;
  for (let i = 0; i < 700; i++) { const x = r() * S, y = r() * S, s = 11 + r() * 18, c = ["#4a9c28", "#90d646", "#5cae30", "#aade52"][i % 4]; wrap(S, S, x, y, 40, (X, Y) => { g.fillStyle = c; g.beginPath(); g.moveTo(X - s * 0.6, Y); g.quadraticCurveTo(X - s * 0.3, Y - s * 0.4, X - s * 0.45, Y - s); g.quadraticCurveTo(X - s * 0.1, Y - s * 0.5, X, Y - s * 1.3); g.quadraticCurveTo(X + s * 0.1, Y - s * 0.5, X + s * 0.5, Y - s * 0.9); g.quadraticCurveTo(X + s * 0.3, Y - s * 0.4, X + s * 0.6, Y); g.fill(); }); }
  for (let i = 0; i < 50; i++) { const x = r() * S, y = r() * S; wrap(S, S, x, y, 20, (X, Y) => { g.fillStyle = i % 3 ? "#fffaf0" : "#ffd83c"; for (let p = 0; p < 5; p++) { g.beginPath(); g.arc(X + Math.cos(p * 1.257) * 6, Y + Math.sin(p * 1.257) * 5, 4.6, 0, 7); g.fill(); } g.fillStyle = "#f09a20"; g.beginPath(); g.arc(X, Y, 3.6, 0, 7); g.fill(); }); }
}));
export const mudTex = () => repeat(canvasTex(1024, 256, (g) => {
  const r = rng(61);
  g.fillStyle = "#c09058"; g.fillRect(0, 0, 1024, 256);
  for (let i = 0; i < 70; i++) { const x = r() * 1024, y = r() * 256, rx = 20 + r() * 80; g.globalAlpha = 0.5; wrap(1024, 256, x, y, 120, (X, Y) => { g.fillStyle = i % 2 ? "#a4743f" : "#dcb074"; g.beginPath(); g.ellipse(X, Y, rx, rx * 0.25, 0, 0, 7); g.fill(); }); }
  g.globalAlpha = 1;
  for (let i = 0; i < 130; i++) { const x = r() * 1024, y = r() * 256, s = 3 + r() * 9; wrap(1024, 256, x, y, 20, (X, Y) => { g.fillStyle = "#7c5434"; g.beginPath(); g.ellipse(X + 3, Y + 3, s, s * 0.65, 0, 0, 7); g.fill(); g.fillStyle = ["#e8cc9c", "#b8966c", "#d0aa78"][i % 3]; g.beginPath(); g.ellipse(X, Y, s, s * 0.65, 0, 0, 7); g.fill(); }); }
}));
export const waterTex = () => repeat(canvasTex(1024, 1024, (g) => {
  const r = rng(5), S = 1024;
  g.fillStyle = "#2f93dc"; g.fillRect(0, 0, S, S);
  for (let i = 0; i < 90; i++) { const x = r() * S, y = r() * S, rx = 50 + r() * 140; wrap(S, S, x, y, 200, (X, Y) => { g.fillStyle = i % 3 ? "#2783d0" : "#48aceb"; g.beginPath(); g.moveTo(X - rx, Y); g.quadraticCurveTo(X, Y - rx * 0.16, X + rx, Y); g.quadraticCurveTo(X, Y + rx * 0.16, X - rx, Y); g.fill(); }); }
}));
export const rippleTex = (seed: number, n: number, col: string) => repeat(canvasTex(1024, 1024, (g) => {
  const r = rng(seed);
  g.lineCap = "round"; g.strokeStyle = col;
  for (let i = 0; i < n; i++) { const x = r() * 1024, y = r() * 1024, w = 24 + r() * 54; g.lineWidth = 7 + r() * 6; wrap(1024, 1024, x, y, 100, (X, Y) => { g.beginPath(); g.moveTo(X - w, Y); g.quadraticCurveTo(X - w / 2, Y - 12, X, Y); g.quadraticCurveTo(X + w / 2, Y + 12, X + w, Y); g.stroke(); }); }
}));
export const reflectTex = () => canvasTex(2048, 512, (g) => {
  const r = rng(17);
  const gr = g.createLinearGradient(0, 0, 0, 512); gr.addColorStop(0, "rgba(46,110,74,0.85)"); gr.addColorStop(0.45, "rgba(46,110,110,0.35)"); gr.addColorStop(1, "rgba(46,110,110,0)");
  g.fillStyle = gr; g.fillRect(0, 0, 2048, 512);
  for (let i = 0; i < 520; i++) {
    const x = r() * 2048, len = 40 + r() * r() * 380, w = 8 + r() * 26, col = ["31,92,60", "80,140,64", "40,104,80", "96,150,96", "255,222,160", "150,200,240"][Math.floor(r() * 6)];
    for (let y = 0; y < len; y += 26) { g.fillStyle = `rgba(${col},${0.6 * (1 - y / len)})`; g.beginPath(); g.ellipse(x + Math.sin(y * 0.09 + i) * 9, y + 10, w * (1 - (y / len) * 0.5), 8, 0, 0, 7); g.fill(); }
  }
});
export const glitterTex = () => canvasTex(512, 1024, (g) => {
  const r = rng(27);
  for (let i = 0; i < 170; i++) { const v = r(), y = v * 1000, x = 256 + (r() - 0.5) * (110 + v * 360), w = 10 + r() * 34; g.fillStyle = `rgba(255,${226 + Math.floor(r() * 26)},150,${0.9 * (1 - v * 0.7)})`; g.beginPath(); g.ellipse(x, y + 10, w, 4 + r() * 4, 0, 0, 7); g.fill(); }
});
export const fogTex = (seed: number) => canvasTex(2048, 256, (g) => {
  const r = rng(seed);
  for (let i = 0; i < 90; i++) {
    const x = (i / 90) * 2048 + r() * 40, y = 160 + (r() - 0.5) * 70, rx = 70 + r() * 150, ry = 26 + r() * 46;
    for (const X of [x, x - 2048, x + 2048]) { g.save(); g.translate(X, y); g.scale(rx, ry); const gr = g.createRadialGradient(0, 0, 0, 0, 0, 1); gr.addColorStop(0, "rgba(246,246,255,0.62)"); gr.addColorStop(0.55, "rgba(240,244,255,0.34)"); gr.addColorStop(1, "rgba(236,242,255,0)"); g.fillStyle = gr; g.beginPath(); g.arc(0, 0, 1, 0, 7); g.fill(); g.restore(); }
  }
});
export const cloudTex = (seed: number) => canvasTex(1024, 640, (g) => {
  const r = rng(seed);
  const puffs = [[210, 400, 118], [360, 310, 165], [560, 245, 195], [745, 330, 158], [855, 418, 102], [480, 400, 170], [655, 415, 150], [300, 420, 128]].map(([x, y, R]) => [x + (r() - 0.5) * 50, y + (r() - 0.5) * 34, R * (0.86 + r() * 0.24)]);
  const path = () => { g.beginPath(); for (const [x, y, R] of puffs) { g.moveTo(x + R, y); g.arc(x, y, R, 0, 7); } g.rect(200, 400, 660, 122); };
  path(); g.strokeStyle = "#8a86b8"; g.lineWidth = 13; g.stroke(); path(); g.fillStyle = "#fffaf0"; g.fill();
  g.save(); path(); g.clip(); g.fillStyle = "#ffd9b4"; g.beginPath(); g.moveTo(0, 450); for (let x = 0; x <= 1024; x += 128) g.quadraticCurveTo(x + 64, 376 + r() * 46, x + 128, 448 + r() * 28); g.lineTo(1024, 640); g.lineTo(0, 640); g.fill(); g.restore();
});
export const strip = (p: THREE.Object3D, m: THREE.Material, prof: [number, number][], tile: number, W = 180) => {
  const pos: number[] = [], uv: number[] = [], idx: number[] = []; let v = 0;
  prof.forEach(([z, y], i) => { if (i) v += Math.hypot(z - prof[i - 1][0], y - prof[i - 1][1]); pos.push(-W / 2, y, z, W / 2, y, z); uv.push(-W / 2 / tile, v / tile, W / 2 / tile, v / tile); });
  for (let i = 0; i + 1 < prof.length; i++) { const a = i * 2; idx.push(a, a + 1, a + 2, a + 1, a + 3, a + 2); }
  const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute("uv", new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(idx); g.computeVertexNormals();
  return mesh(p, g, m, 0, 0, 0, false, true);
};
export const tree = (p: THREE.Object3D, trunk: THREE.Material, buds: THREE.Material[], x: number, y: number, z: number, s: number, r: R) => {
  const g = new THREE.Group(); g.position.set(x, y, z); g.scale.setScalar(s); p.add(g);
  cyl(g, trunk, 0.17, 0.34, 1.9, 0, 0.95, 0, 12);
  cyl(g, trunk, 0.1, 0.17, 1.3, 0, 2.5, 0, 10);
  const limb = (a: [number, number, number], b: [number, number, number], rad: number) => {
    const mid: [number, number, number] = [a[0] * 0.4 + b[0] * 0.6, a[1] * 0.6 + b[1] * 0.4, (a[2] + b[2]) / 2];
    tube(g, trunk, [a, mid, b], rad); ball(g, trunk, rad * 1.02, b[0], b[1], b[2]);
  };
  for (const [ex, ey, ez, from] of [[-1.35, 2.75, 0.1, 1.6], [1.4, 2.9, -0.1, 1.75], [-0.95, 3.75, -0.2, 2.45], [0.95, 3.85, 0.2, 2.6], [-0.15, 4.35, 0, 3.0]] as const) {
    const end: [number, number, number] = [ex + (r() - 0.5) * 0.3, ey + (r() - 0.5) * 0.3, ez];
    limb([0, from, 0], end, 0.09);
    for (const d of [-1, 1]) {
      const tip: [number, number, number] = [end[0] + d * 0.3 + Math.sign(end[0]) * 0.15 * r(), end[1] + 0.3 + r() * 0.35, end[2] + (r() - 0.5) * 0.4];
      limb([end[0] * 0.7, from * 0.3 + end[1] * 0.7, end[2] * 0.7], tip, 0.045);
      for (let k = 0; k < 4; k++) ball(g, buds[Math.floor(r() * buds.length)], 0.06 + r() * 0.05, tip[0] + (r() - 0.5) * 0.45, tip[1] + (r() - 0.3) * 0.35, tip[2] + (r() - 0.5) * 0.3);
    }
  }
};
export const bush = (p: THREE.Object3D, mats: THREE.Material[], x: number, y: number, z: number, s: number, r: R) => {
  for (const [dx, dy, k] of [[0, 0.34, 0.52], [-0.45, 0.24, 0.36], [0.46, 0.26, 0.38], [0.1, 0.66, 0.34], [-0.25, 0.55, 0.3]] as const) ball(p, mats[Math.floor(r() * mats.length)], k * s, x + dx * s, y + dy * s, z + (r() - 0.5) * 0.3 * s);
};
export const reeds = (p: THREE.Object3D, leaf: THREE.Material[], head: THREE.Material, x: number, y: number, z: number, s: number, r: R) => {
  for (let i = 0; i < 11; i++) {
    const h = (0.45 + r() * 0.55) * s, lean = (r() - 0.5) * 0.7, c = mesh(p, new THREE.ConeGeometry(0.035 * s, h, 4).translate(0, h / 2, 0), leaf[i % leaf.length], x + (r() - 0.5) * 0.55 * s, y, z + (r() - 0.5) * 0.3 * s);
    c.rotation.z = lean; c.scale.z = 0.5;
  }
  for (let i = 0; i < 3; i++) {
    const h = (0.8 + r() * 0.35) * s, cx = x + (r() - 0.5) * 0.45 * s, cz = z + (r() - 0.5) * 0.2;
    cyl(p, leaf[0], 0.013 * s, 0.018 * s, h, cx, y + h / 2, cz, 6);
    mesh(p, new THREE.CapsuleGeometry(0.038 * s, 0.14 * s, 4, 10), head, cx, y + h, cz); cyl(p, head, 0.006, 0.008, 0.1 * s, cx, y + h + 0.16 * s, cz, 5);
  }
};
export const sandbags = (p: THREE.Object3D, mats: THREE.Material[], tie: THREE.Material, x0: number, x1: number, y: number, z: number, r: R) => {
  const geo = new THREE.SphereGeometry(1, 28, 18), a = geo.attributes.position, pw = (v: number, e: number) => Math.sign(v) * Math.pow(Math.abs(v), e);
  for (let i = 0; i < a.count; i++) {
    const X = pw(a.getX(i), 0.62), Y = pw(a.getY(i), 0.75), Z = pw(a.getZ(i), 0.7), end = 1 - 0.3 * Math.pow(Math.abs(X), 4);
    a.setXYZ(i, X * 0.47, Y * 0.18 * end - (Y > 0 ? 0.03 * Math.max(0, 1 - X * X * 2) : 0), Z * 0.25 * end);
  }
  geo.computeVertexNormals();
  for (let row = 0; row < 4; row++) {
    const inset = row * 0.1 + (row % 2) * 0.4;
    for (let x = x0 + inset + 0.45; x <= x1 - inset - 0.42; x += 0.88) {
      const b = mesh(p, geo, mats[Math.floor(r() * mats.length)], x + (r() - 0.5) * 0.06, y + 0.16 + row * 0.27, z + (r() - 0.5) * 0.12 - row * 0.015);
      b.rotation.set(0, (r() - 0.5) * 0.24, (r() - 0.5) * 0.14);
      const s = r() < 0.5 ? -1 : 1, knot = mesh(b, new THREE.ConeGeometry(0.075, 0.13, 8), mats[0], s * 0.5, 0.02, 0); knot.rotation.z = s * Math.PI / 2;
      cyl(b, tie, 0.035, 0.035, 0.05, s * 0.46, 0.02, 0, 10).rotation.z = Math.PI / 2;
      box(b, tie, 0.5, 0.014, 0.02, 0, -0.02, 0.25);
    }
  }
};
export const chair = (p: THREE.Object3D, wood: THREE.Material, cloth: THREE.Material, x: number, y: number, z: number, yaw: number) => {
  const g = new THREE.Group(); g.position.set(x, y, z); g.rotation.y = yaw; p.add(g);
  for (const s of [-0.29, 0.29]) {
    const bar = (a: [number, number], b: [number, number]) => { const L = Math.hypot(b[0] - a[0], b[1] - a[1]), m = box(g, wood, 0.055, L, 0.055, s, (a[1] + b[1]) / 2, (a[0] + b[0]) / 2); m.rotation.x = Math.atan2(b[0] - a[0], b[1] - a[1]); };
    bar([0.27, 0], [-0.25, 0.55]); bar([-0.3, 0], [0.24, 0.55]); bar([-0.2, 0.45], [-0.33, 1.08]);
  }
  box(g, cloth, 0.64, 0.055, 0.5, 0, 0.55, 0.01);
  const back = box(g, cloth, 0.66, 0.3, 0.05, 0, 0.93, -0.3); back.rotation.x = -0.2;
  for (const [zz, yy] of [[0.27, 0.05], [-0.28, 0.07]] as const) box(g, wood, 0.58, 0.04, 0.04, 0, yy, zz);
};
export const stool = (p: THREE.Object3D, wood: THREE.Material, dark: THREE.Material, x: number, y: number, z: number) => {
  cyl(p, wood, 0.24, 0.24, 0.08, x, y + 0.46, z, 28);
  for (let i = 0; i < 3; i++) { const a = i * 2.094 + 0.5, leg = cyl(p, dark, 0.032, 0.04, 0.47, x + Math.cos(a) * 0.15, y + 0.22, z + Math.sin(a) * 0.15, 10); leg.rotation.set(-Math.sin(a) * 0.17, 0, Math.cos(a) * 0.17); }
};
export const boatHull = (p: THREE.Object3D) => {
  const g = new THREE.Group(); p.add(g);
  const olive = toon("#7d9a3c", null, { side: THREE.DoubleSide }), rim = toon("#b4c862"), wood = toon("#e2a458"), woodD = toon("#a86a34"), inside = toon("#98a94c", null, { side: THREE.DoubleSide }), floor = toon("#c8a46a", null, { side: THREE.DoubleSide });
  const ST: [number, number, number, number][] = [[-2.1, 0.6, 0.46, -0.04], [-1.75, 0.72, 0.6, -0.14], [-0.9, 0.75, 0.63, -0.16], [0.6, 0.75, 0.62, -0.16], [1.35, 0.68, 0.52, -0.14], [1.8, 0.48, 0.32, -0.08], [2.1, 0.2, 0.12, 0.06]];
  const loft = (m: THREE.Material, a: (s: [number, number, number, number]) => [number, number, number], b: (s: [number, number, number, number]) => [number, number, number]) => {
    const pos: number[] = [];
    for (let i = 0; i + 1 < ST.length; i++) { const p0 = a(ST[i]), p1 = a(ST[i + 1]), q0 = b(ST[i]), q1 = b(ST[i + 1]); pos.push(...p0, ...p1, ...q0, ...p1, ...q1, ...q0); }
    const geo = new THREE.BufferGeometry(); geo.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3)); geo.computeVertexNormals();
    return mesh(g, geo, m, 0, 0, 0);
  };
  for (const s of [-1, 1]) {
    loft(olive, (t) => [t[0], t[3], s * t[2]], (t) => [t[0], 0.6, s * t[1]]);
    loft(inside, (t) => [t[0], 0.1, s * Math.max(0.04, t[1] - 0.14)], (t) => [t[0], 0.6, s * (t[1] - 0.07)]);
    loft(rim, (t) => [t[0], 0.6, s * (t[1] - 0.08)], (t) => [t[0], 0.6, s * (t[1] + 0.02)]);
    tube(g, rim, ST.map((t) => [t[0], 0.59, s * (t[1] + 0.01)] as [number, number, number]), 0.045);
    tube(g, woodD, ST.map((t) => [t[0], 0.33, s * (t[2] + (t[1] - t[2]) * ((0.33 - t[3]) / (0.6 - t[3])) + 0.012)] as [number, number, number]), 0.028);
  }
  loft(floor, (t) => [t[0], 0.1, -Math.max(0.04, t[1] - 0.14)], (t) => [t[0], 0.1, Math.max(0.04, t[1] - 0.14)]);
  loft(olive, (t) => [t[0], t[3], -t[2]], (t) => [t[0], t[3], t[2]]);
  for (const t of [ST[0], ST[ST.length - 1]]) {
    const sh = new THREE.Shape(); sh.moveTo(-t[2], t[3]); sh.lineTo(t[2], t[3]); sh.lineTo(t[1], 0.6); sh.lineTo(-t[1], 0.6); sh.closePath();
    mesh(g, new THREE.ShapeGeometry(sh).rotateY(Math.PI / 2), olive, t[0], 0, 0);
    box(g, rim, 0.09, 0.08, t[1] * 2 + 0.06, t[0], 0.6, 0);
  }
  for (const x of [-0.9, 0, 0.9]) box(g, wood, 0.26, 0.06, 1.32, x, 0.36, 0);
  for (const s of [-1, 1]) {
    const z = s * 0.4;
    const sh = cyl(g, woodD, 0.028, 0.028, 2.1, -0.2, 0.42, z, 10); sh.rotation.z = Math.PI / 2;
    box(g, wood, 0.5, 0.035, 0.17, 1.02, 0.425, z); box(g, woodD, 0.07, 0.07, 0.13, -1.26, 0.42, z);
  }
  return g;
};
export const wakeTex = () => canvasTex(512, 512, (g: G) => {
  g.strokeStyle = "#e4f6ff"; g.lineCap = "round";
  for (let i = 0; i < 4; i++) { const x = 440 - i * 118, h = 90 + i * 45; g.lineWidth = 20 - i * 3; g.globalAlpha = 1 - i * 0.2; g.beginPath(); g.moveTo(x - 44, 256 - h); g.quadraticCurveTo(x + 40, 256, x - 44, 256 + h); g.stroke(); }
});
export const foamTex = () => repeat(canvasTex(1024, 64, (g) => {
  const r = rng(2); g.fillStyle = "#eaf8ff";
  for (let i = 0; i < 60; i++) { g.beginPath(); g.ellipse((i / 60) * 1024 + r() * 10, 30 + (r() - 0.5) * 16, 8 + r() * 16, 3 + r() * 5, 0, 0, 7); g.fill(); }
}));
export const flatCard = (p: THREE.Object3D, tex: THREE.Texture, w: number, h: number, x: number, y: number, z: number, o: Partial<THREE.MeshBasicMaterialParameters> = {}, order = 1) => {
  const m = noink(mesh(p, new THREE.PlaneGeometry(w, h), flat("#ffffff", tex, { transparent: true, depthWrite: false, ...o }), x, y, z, false, false)); m.renderOrder = order; return m;
};
