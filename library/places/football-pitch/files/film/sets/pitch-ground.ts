import * as THREE from "three";
import { G, canvasTex, rng, toon, mesh, box, cyl, tube, softSprite } from "../../../../../toon/kit";
import { TAU, noink, mat4, merge, speck, tiled, wrapTex } from "./set-kit";
const flatPlane = (w: number, d: number) => new THREE.PlaneGeometry(w, d).rotateX(-Math.PI / 2);
const decal = (map: THREE.Texture) => toon("#ffffff", map, { transparent: true, depthWrite: false });
export const grass = (root: THREE.Object3D) => {
  const tex = canvasTex(1024, 1024, (g) => {
    const r = rng(3);
    g.fillStyle = "#93a24c"; g.fillRect(0, 0, 1024, 512); g.fillStyle = "#788c40"; g.fillRect(0, 512, 1024, 512);
    const blot = (c: string, n: number, s: number) => { for (let i = 0; i < n; i++) { const x = r() * 1024, y = r() * 1024, R = s * (0.5 + r()); tiled(1024, 1024, x, y, (a, b) => { g.fillStyle = c; g.beginPath(); g.ellipse(a, b, R, R * 0.6, 0, 0, TAU); g.fill(); }); } };
    blot("rgba(196,176,80,0.22)", 70, 34); blot("rgba(92,104,52,0.20)", 60, 30); blot("rgba(160,112,66,0.22)", 26, 22);
    g.lineCap = "round";
    for (let i = 0; i < 2600; i++) { const x = r() * 1024, y = r() * 1024; g.strokeStyle = ["#c4bd62", "#677a38", "#aab258", "#d9c070"][i % 4]; g.lineWidth = 3; g.beginPath(); g.moveTo(x - 5, y); g.lineTo(x - 7 + r() * 4, y - 12 - r() * 8); g.moveTo(x + 2, y); g.lineTo(x + 6 + r() * 4, y - 10 - r() * 8); g.stroke(); }
  });
  mesh(root, flatPlane(240, 240), toon("#ffffff", wrapTex(tex, 30, 30)), 0, 0, 0, false, true);
  const blade = (dx: number, lean: number, h: number) => { const c = new THREE.ConeGeometry(0.012, h, 4); c.translate(0, h / 2, 0); c.rotateZ(lean); c.translate(dx, 0, 0); return c; };
  const geo = merge([blade(0, 0, 0.11), blade(-0.025, 0.45, 0.08), blade(0.025, -0.45, 0.085)]);
  const r = rng(17);
  for (const [col, n] of [["#a6ac50", 1100], ["#7c9040", 1100], ["#d2b45c", 500]] as const) {
    const im = new THREE.InstancedMesh(geo, toon(col), n); im.frustumCulled = false; im.receiveShadow = true;
    for (let i = 0; i < n; i++) {
      let x = 0, z = 0;
      do { x = r() * 24 - 12; z = i % 3 ? -2.6 + r() * 14 : -2.6 + r() * 36; } while (Math.abs(x) < 2.9 && z > -0.9 && z < 3.1);
      const s = 0.55 + r() * 0.8; im.setMatrixAt(i, mat4(x, 0, z, s, s, s, 0, r() * TAU));
    }
    root.add(noink(im));
  }
};
export const chalk = (root: THREE.Object3D) => {
  const r = rng(23), m = toon("#f7ecd2", null, { side: THREE.DoubleSide });
  const line = (pts: [number, number][], w = 0.11) => {
    const fine: [number, number][] = [];
    for (let i = 0; i + 1 < pts.length; i++) {
      const [ax, az] = pts[i], [bx, bz] = pts[i + 1], n = Math.max(1, Math.ceil(Math.hypot(bx - ax, bz - az) / 0.35));
      for (let k = i ? 1 : 0; k <= n; k++) fine.push([ax + ((bx - ax) * k) / n + (r() - 0.5) * 0.035, az + ((bz - az) * k) / n + (r() - 0.5) * 0.035]);
    }
    const pos: number[] = [], idx: number[] = [], nor: number[] = [];
    fine.forEach(([x, z], i) => {
      const a = fine[Math.max(0, i - 1)], b = fine[Math.min(fine.length - 1, i + 1)], dx = b[0] - a[0], dz = b[1] - a[1], L = Math.hypot(dx, dz) || 1, h = (w / 2) * (0.8 + r() * 0.4);
      pos.push(x - (dz / L) * h, 0.003, z + (dx / L) * h, x + (dz / L) * h, 0.003, z - (dx / L) * h); nor.push(0, 1, 0, 0, 1, 0);
      if (i) { const q = i * 2; idx.push(q - 2, q - 1, q, q - 1, q + 1, q); }
    });
    const geo = new THREE.BufferGeometry(); geo.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3)); geo.setAttribute("normal", new THREE.Float32BufferAttribute(nor, 3)); geo.setIndex(idx);
    noink(mesh(root, geo, m, 0, 0, 0, false, true));
  };
  line([[-11, 0], [11, 0]]); line([[-11, 34], [11, 34]]); line([[-11, 17], [11, 17]]);
  for (const x of [-11, 11]) line([[x, 0], [x, 34]]);
  for (const [z0, s] of [[0, 1], [34, -1]]) {
    for (const [w, d] of [[3.4, 2.2], [6.2, 7.5]]) line([[-w, z0], [-w, z0 + s * d], [w, z0 + s * d], [w, z0]]);
    const spot = mesh(root, new THREE.CircleGeometry(0.13, 16).rotateX(-Math.PI / 2), m, 0, 0.004, z0 + s * 5, false, true); noink(spot);
  }
  line(Array.from({ length: 41 }, (_, i): [number, number] => [Math.cos((i / 40) * TAU) * 3, 17 + Math.sin((i / 40) * TAU) * 3]));
};
export const mud = (root: THREE.Object3D) => {
  const X0 = -3.6, Z0 = -1.6, S = 160, W = 7.2, D = 5.8;
  const paint = (flip: boolean) => canvasTex(W * S, D * S, (g: G) => {
    const r = rng(flip ? 44 : 41), px = (x: number) => (x - X0) * S, pz = (z: number) => (z - Z0) * S;
    const blob = (x: number, z: number, rx: number, rz: number, rgb: string, a: number, hard = 0.45) => {
      g.save(); g.translate(px(x), pz(z)); g.scale(rx * S, rz * S);
      const gr = g.createRadialGradient(0, 0, 0, 0, 0, 1); gr.addColorStop(0, `rgba(${rgb},${a})`); gr.addColorStop(hard, `rgba(${rgb},${a})`); gr.addColorStop(1, `rgba(${rgb},0)`);
      g.fillStyle = gr; g.fillRect(-1, -1, 2, 2); g.restore();
    };
    for (let i = 0; i < 90; i++) { const a = r() * TAU, q = Math.sqrt(r()); blob(Math.cos(a) * q * 2.5, 1.05 + Math.sin(a) * q * 1.6, 0.45 + r() * 0.5, 0.35 + r() * 0.4, "146,98,62", 0.92); }
    for (let i = 0; i < 70; i++) blob(r() * 5 - 2.5, r() * 3 - 0.4, 0.14 + r() * 0.3, 0.1 + r() * 0.2, i % 2 ? "112,72,50" : "176,124,78", 0.6);
    g.save(); g.globalCompositeOperation = "source-atop";
    speck(g, r, W * S, D * S, 2600, "rgba(84,52,40,0.35)", 6); speck(g, r, W * S, D * S, 1500, "rgba(214,164,110,0.35)", 5);
    g.restore();
    g.lineCap = "round"; g.strokeStyle = "rgba(247,236,210,0.62)"; g.lineWidth = 0.09 * S;
    for (const z of flip ? [0] : [0, 2.2]) for (let x = X0 + 0.4; x < -X0 - 0.4; x += 0.34) if (r() > 0.28) { g.beginPath(); g.moveTo(px(x), pz(z + (r() - 0.5) * 0.04)); g.lineTo(px(x + 0.16 + r() * 0.2), pz(z + (r() - 0.5) * 0.04)); g.stroke(); }
    for (let i = 0; i < 46; i++) {
      g.save(); g.translate(px(r() * 4.6 - 2.3), pz(r() * 2.8 - 0.3)); g.rotate(r() * TAU);
      g.fillStyle = "rgba(92,56,42,0.4)"; g.beginPath(); g.ellipse(0, 0, 0.065 * S, 0.14 * S, 0, 0, TAU); g.fill();
      g.fillStyle = "rgba(66,38,32,0.75)"; for (const [x, y] of [[-0.03, -0.09], [0.03, -0.09], [-0.035, -0.02], [0.035, -0.02], [-0.02, 0.09], [0.02, 0.09]]) { g.beginPath(); g.arc(x * S, y * S, 0.017 * S, 0, TAU); g.fill(); }
      g.restore();
    }
    for (const [x, z, a, b] of [[-1.35, 0.75, 0.5, 0.27], [1.7, 0.45, 0.34, 0.2], [0.75, 2.45, 0.62, 0.3], [-2.0, 1.9, 0.3, 0.19], [0.15, -0.65, 0.34, 0.18]]) {
      const pts = Array.from({ length: 12 }, (_, i) => { const t = (i / 12) * TAU, k = 0.78 + r() * 0.42; return [px(x + Math.cos(t) * a * k), pz(z + Math.sin(t) * b * k)]; });
      const path = () => { g.beginPath(); pts.forEach((p, i) => { const q = pts[(i + 1) % 12], mx = (p[0] + q[0]) / 2, my = (p[1] + q[1]) / 2; if (!i) { const l = pts[11]; g.moveTo((l[0] + p[0]) / 2, (l[1] + p[1]) / 2); } g.quadraticCurveTo(p[0], p[1], mx, my); }); };
      path(); g.strokeStyle = "#6a4232"; g.lineWidth = 16; g.stroke();
      const gr = g.createLinearGradient(px(x), pz(z - b), px(x), pz(z + b)); gr.addColorStop(0, "#c99a86"); gr.addColorStop(1, "#8f7490"); path(); g.fillStyle = gr; g.fill();
      g.strokeStyle = "rgba(255,246,224,0.85)"; g.lineWidth = 8; g.beginPath(); g.moveTo(px(x - a * 0.45), pz(z - b * 0.2)); g.lineTo(px(x + a * 0.1), pz(z - b * 0.3)); g.stroke();
    }
  });
  const a = noink(mesh(root, flatPlane(W, D), decal(paint(false)), 0, 0.004, Z0 + D / 2, false, true)); a.renderOrder = 0.3;
  const b = noink(mesh(root, flatPlane(W, D), decal(paint(true)), 0, 0.004, 34 - (Z0 + D / 2), false, true)); b.rotation.y = Math.PI; b.renderOrder = 0.3;
};
export const footprints = (root: THREE.Object3D) => {
  const tex = canvasTex(128, 256, (g) => {
    g.fillStyle = "#6a3f2c"; g.beginPath(); g.ellipse(64, 80, 42, 66, 0, 0, TAU); g.fill(); g.beginPath(); g.ellipse(64, 196, 32, 40, 0, 0, TAU); g.fill();
    g.fillStyle = "#3f231c"; for (const [x, y] of [[42, 44], [86, 44], [38, 92], [90, 92], [48, 196], [80, 196]]) { g.beginPath(); g.arc(x, y, 11, 0, TAU); g.fill(); }
  });
  const m = decal(tex), geo = flatPlane(0.19, 0.36), N = 20;
  const list = Array.from({ length: N }, (_, i) => { const o = noink(mesh(root, geo, m, (i % 2 ? 0.14 : -0.14) + 0.12 * Math.sin(i * 0.45), 0.0065, 0.35 + i * 0.38, false, true)); o.rotation.y = Math.PI + (i % 2 ? -0.14 : 0.14); o.renderOrder = 0.4; o.visible = false; return o; });
  return (k?: number) => { const n = Math.round(Math.max(0, Math.min(1, k ?? 0)) * N); list.forEach((o, i) => (o.visible = i < n)); };
};
export const goal = (root: THREE.Object3D, z: number, turn: number) => {
  const g0 = new THREE.Group(), net0: THREE.Object3D[] = []; g0.position.z = z; g0.rotation.y = turn; root.add(g0);
  const wood = canvasTex(64, 512, (g) => { g.fillStyle = "#f2d9a6"; g.fillRect(0, 0, 64, 512); const r = rng(5); for (let i = 0; i < 40; i++) { g.strokeStyle = i % 3 ? "rgba(170,116,70,0.35)" : "rgba(255,246,220,0.6)"; g.lineWidth = 1 + r() * 3; const x = r() * 64, y = r() * 512; g.beginPath(); g.moveTo(x, y); g.lineTo(x + (r() - 0.5) * 6, y + 40 + r() * 100); g.stroke(); } g.fillStyle = "rgba(130,84,50,0.55)"; g.fillRect(0, 440, 64, 72); });
  const post = toon("#ffffff", wood), rope = toon("#d9b47c"), H = 2.35, W = 2.2, B = 1.3, BH = 1.75;
  for (const s of [-1, 1]) box(g0, post, 0.12, H + 0.06, 0.12, s * W, (H + 0.06) / 2, 0);
  box(g0, post, W * 2 + 0.12, 0.12, 0.121, 0, H, 0);
  for (const s of [-1, 1]) {
    tube(g0, rope, [[s * W, H, -0.05], [s * W, 2.05, -0.65], [s * W, BH, -B]], 0.016);
    tube(g0, rope, [[s * W, BH, -B], [s * (W + 0.02), 0.9, -B - 0.02], [s * W, 0.03, -B]], 0.016);
    tube(g0, rope, [[s * W, 0.03, -B], [s * W, 0.02, -0.06]], 0.016);
  }
  tube(g0, rope, [[-W, BH, -B], [0, BH - 0.07, -B - 0.03], [W, BH, -B]], 0.016);
  tube(g0, rope, [[-W, 0.03, -B], [W, 0.03, -B]], 0.018);
  const net = canvasTex(128, 128, (g) => {
    for (const [w, c] of [[15, "rgba(112,74,62,0.85)"], [9, "#fbeccb"]] as const) { g.strokeStyle = c; g.lineWidth = w; g.beginPath(); g.moveTo(0, 0); g.lineTo(128, 128); g.moveTo(128, 0); g.lineTo(0, 128); g.stroke(); }
    g.fillStyle = "#e8cf9e"; for (const [x, y] of [[64, 64], [0, 0], [128, 0], [0, 128], [128, 128]]) { g.beginPath(); g.arc(x, y, 9, 0, TAU); g.fill(); }
  });
  wrapTex(net);
  const mat = new THREE.MeshBasicMaterial({ map: net, color: "#fff2e0", transparent: true, depthWrite: false, side: THREE.DoubleSide });
  const sheet = (c: [number, number, number][], sag: [number, number, number]) => {
    const [a, b, d, e] = c.map((v) => new THREE.Vector3(...v)), n = 16, pos: number[] = [], uv: number[] = [], idx: number[] = [];
    const lu = a.distanceTo(b), lv = a.distanceTo(d);
    for (let j = 0; j <= n; j++) for (let i = 0; i <= n; i++) {
      const u = i / n, v = j / n, p = a.clone().lerp(b, u).lerp(d.clone().lerp(e, u), v), k = Math.sin(u * Math.PI) * Math.sin(v * Math.PI);
      pos.push(p.x + sag[0] * k, p.y + sag[1] * k, p.z + sag[2] * k); uv.push((u * lu) / 0.15, (v * lv) / 0.15);
      if (i < n && j < n) { const q = j * (n + 1) + i; idx.push(q, q + 1, q + n + 1, q + 1, q + n + 2, q + n + 1); }
    }
    const geo = new THREE.BufferGeometry(); geo.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3)); geo.setAttribute("uv", new THREE.Float32BufferAttribute(uv, 2)); geo.setIndex(idx); geo.computeVertexNormals();
    const m = noink(mesh(g0, geo, mat, 0, 0, 0, false, false)); m.renderOrder = 3; net0.push(m);
  };
  sheet([[-W, H, 0], [W, H, 0], [-W, BH, -B], [W, BH, -B]], [0, -0.17, 0]);
  sheet([[-W, BH, -B], [W, BH, -B], [-W, 0, -B], [W, 0, -B]], [0, -0.04, -0.14]);
  for (const s of [-1, 1]) sheet([[s * W, H, 0], [s * W, BH, -B], [s * W, 0, 0], [s * W, 0, -B]], [s * 0.07, -0.05, 0]);
  const ropes = g0.children.filter((o) => (o as THREE.Mesh).material === rope);
  return (on: boolean) => [...net0, ...ropes].forEach((o) => (o.visible = on));
};
export const cornerFlags = (root: THREE.Object3D) => {
  const pole = toon("#e9cf9c"), cloth = [toon("#d8423a", null, { side: THREE.DoubleSide }), toon("#f2b52c", null, { side: THREE.DoubleSide })];
  const flags: THREE.Mesh[] = [];
  [[-11, 0], [11, 0], [-11, 34], [11, 34]].forEach(([x, z], i) => {
    cyl(root, pole, 0.025, 0.03, 1.5, x, 0.75, z, 10);
    const s = new THREE.Shape(); s.moveTo(0, 0); s.lineTo(0.48, -0.15); s.lineTo(0, -0.32); s.closePath();
    flags.push(mesh(root, new THREE.ShapeGeometry(s), cloth[i % 2], x, 1.5, z));
  });
  return (T: number) => flags.forEach((f, i) => (f.rotation.y = 0.35 * Math.sin(T * 1.7 + i * 2) + (i % 2 ? Math.PI : 0)));
};
export const leatherBall = (root: THREE.Object3D) => {
  const tex = canvasTex(512, 256, (g) => {
    g.fillStyle = "#a5623a"; g.fillRect(0, 0, 512, 256);
    speck(g, rng(8), 512, 256, 700, "rgba(90,48,30,0.35)", 4);
    g.strokeStyle = "#5a2e20"; g.lineWidth = 7;
    for (let x = 0; x <= 512; x += 85.33) { g.beginPath(); g.moveTo(x, 0); g.quadraticCurveTo(x + 36, 128, x, 256); g.stroke(); }
    for (const y of [78, 178]) { g.beginPath(); g.moveTo(0, y); g.lineTo(512, y); g.stroke(); }
    for (const x0 of [96, 352]) { g.fillStyle = "#6a3422"; g.fillRect(x0 - 6, 112, 76, 32); g.strokeStyle = "#f7e3bc"; g.lineWidth = 8; for (let i = 0; i < 5; i++) { g.beginPath(); g.moveTo(x0 + i * 16, 110); g.lineTo(x0 + i * 16 + 4, 146); g.stroke(); } }
  });
  const g0 = new THREE.Group(); root.add(g0);
  const ball = mesh(g0, new THREE.SphereGeometry(0.13, 32, 20), toon("#ffffff", tex), 0, 0, 0);
  const sm = new THREE.MeshBasicMaterial({ map: softSprite("52,26,46", 0.8), transparent: true, depthWrite: false });
  const shade = noink(mesh(root, flatPlane(0.5, 0.42), sm, 0, 0.008, 0, false, false)); shade.renderOrder = 0.95;
  return (b?: { at: [number, number, number]; spin?: number; s?: number }) => {
    g0.visible = !!b; shade.visible = false; if (!b) return;
    const s = b.s ?? 1; g0.position.set(...b.at); g0.scale.setScalar(s); ball.rotation.set(b.spin ?? 0, 0.7, 0);
    const h = b.at[1] - 0.13 * s; shade.visible = h < 1.2; shade.position.set(b.at[0], 0.008, b.at[2]); shade.scale.setScalar(s * (1 + h * 0.5)); sm.opacity = Math.max(0, 1 - h / 1.2);
  };
};
