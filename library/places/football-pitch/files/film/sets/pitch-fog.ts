import * as THREE from "three";
import { G, canvasTex, rng, glow, mesh, flat } from "../../../../../toon/kit";
import { TAU, noink } from "./set-kit";
export const clamp01 = (v: number) => Math.max(0, Math.min(1, v));
export const ease = (a: number, b: number, v: number) => { const t = clamp01((v - a) / (b - a)); return t * t * (3 - 2 * t); };
export const mix = (a: string, b: string, k: number, out = new THREE.Color()) => out.set(a).lerp(new THREE.Color(b), k);
export const GLOW = { uGlow: { value: new THREE.Color("#ffd9a8") }, uGlowK: { value: 0.3 } };
const GLOW_FN = `uniform vec3 uGlow; uniform float uGlowK;
vec3 glowFog(vec3 base, float dy){ float q = (dy + 0.02) / 0.17; return mix(base, uGlow, uGlowK * exp(-q * q)); }`;
export const fogPatch = (root: THREE.Object3D) => {
  const done = new Set<THREE.Material>();
  root.traverse((o) => {
    const mm = (o as THREE.Mesh).material as THREE.Material | THREE.Material[] | undefined;
    if (!mm || (o as THREE.Sprite).isSprite) return;
    for (const m of Array.isArray(mm) ? mm : [mm]) {
      if (done.has(m) || (m as THREE.ShaderMaterial).isShaderMaterial || !(m as THREE.MeshBasicMaterial).fog) continue;
      done.add(m);
      const own = Object.prototype.hasOwnProperty.call(m, "onBeforeCompile") ? m.onBeforeCompile : null;
      const key = "pitchfog" + (own ? m.customProgramCacheKey() : "");
      m.onBeforeCompile = (s, r) => {
        own?.call(m, s, r);
        Object.assign(s.uniforms, GLOW);
        s.vertexShader = "varying vec3 vFogView;\n" + s.vertexShader.replace("#include <fog_vertex>", "#include <fog_vertex>\n vFogView = mvPosition.xyz;");
        s.fragmentShader = "varying vec3 vFogView;\n" + GLOW_FN + "\n" + s.fragmentShader.replace("#include <fog_fragment>",
          `float fogF = smoothstep(fogNear, fogFar, vFogDepth);
           gl_FragColor.rgb = mix(gl_FragColor.rgb, glowFog(fogColor, normalize((vec4(vFogView, 0.0) * viewMatrix).xyz).y), fogF);`);
      };
      m.customProgramCacheKey = () => key;
    }
  });
};
const cloudTex = (seed: number) => canvasTex(1024, 448, (g: G) => {
  const r = rng(seed), puffs: [number, number, number][] = [];
  for (let i = 0; i < 8; i++) { const s = Math.sin(((i + 0.5) / 8) * Math.PI); puffs.push([150 + i * 103 + r() * 40, 300 - s * (80 + r() * 90), 58 + s * (50 + r() * 40)]); }
  const path = () => { g.beginPath(); for (const [x, y, R] of puffs) { g.moveTo(x + R, y); g.arc(x, y, R, 0, 7); } g.roundRect(100, 270, 830, 100, 50); };
  g.lineWidth = 12; g.strokeStyle = "#c98a86"; path(); g.stroke(); path(); g.fillStyle = "#fff0d2"; g.fill();
  g.save(); path(); g.clip(); g.fillStyle = "#f6b7a2"; g.beginPath(); g.moveTo(0, 320); for (let x = 0; x <= 1024; x += 128) g.quadraticCurveTo(x + 64, 260 + r() * 40, x + 128, 320 + r() * 20); g.lineTo(1024, 448); g.lineTo(0, 448); g.fill(); g.restore();
});
export const skyOf = (root: THREE.Object3D) => {
  const sunDir = new THREE.Vector3(-0.23, 0.17, 1).normalize();
  const dome = new THREE.ShaderMaterial({
    side: THREE.BackSide, depthWrite: false, fog: false,
    uniforms: { ...GLOW, fogCol: { value: new THREE.Color() }, amt: { value: 0 }, sunDir: { value: sunDir },
      a: { value: new THREE.Color("#ffd59a") }, b: { value: new THREE.Color("#f7b894") }, c: { value: new THREE.Color("#b79ac6") } },
    vertexShader: "varying vec3 vP; void main(){ vP = position; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }",
    fragmentShader: `uniform vec3 fogCol; uniform float amt; uniform vec3 sunDir; uniform vec3 a; uniform vec3 b; uniform vec3 c; varying vec3 vP; ${GLOW_FN}
      void main(){ vec3 d = normalize(vP); float t = d.y;
        vec3 col = mix(a, b, smoothstep(0.03, 0.22, t)); col = mix(col, c, smoothstep(0.2, 0.62, t));
        float s = max(dot(d, sunDir), 0.0); col = mix(col, vec3(1.0, 0.78, 0.36), pow(s, 9.0) * 0.8);
        float k = smoothstep(0.0, 1.0, clamp(amt * 2.4 - max(t, 0.0) * 1.4 * (1.0 - amt), 0.0, 1.0));
        gl_FragColor = vec4(mix(col, glowFog(fogCol, t), k), 1.0); }`,
  });
  const s = noink(mesh(root, new THREE.SphereGeometry(230, 48, 32), dome, 0, 0, 0, false, false)); s.renderOrder = -10;
  const fades: [THREE.Material, number][] = [];
  const r = rng(12), texs = [cloudTex(3), cloudTex(7), cloudTex(12)];
  const clouds = new THREE.Group(); root.add(clouds);
  for (let i = 0; i < 24; i++) {
    const a = (i / 24) * TAU + r() * 0.2, R = 196 + r() * 8, y = 30 + (i % 3) * 20 + r() * 12, w = 30 + r() * 34;
    const m = noink(mesh(clouds, new THREE.PlaneGeometry(w, w * 0.4375), flat("#ffffff", texs[i % 3], { transparent: true, depthWrite: false, opacity: 0.95 }), Math.sin(a) * R, y, -Math.cos(a) * R, false, false));
    m.lookAt(0, 2, 0); m.renderOrder = -8; fades.push([m.material as THREE.Material, 0.95]);
  }
  const d = sunDir.clone().multiplyScalar(205);
  const sun = noink(mesh(root, new THREE.CircleGeometry(7, 64), flat("#fff4cc", null, { transparent: true, depthWrite: false }), d.x, d.y, d.z, false, false)); sun.lookAt(0, 2, 0); sun.renderOrder = -9;
  fades.push([sun.material as THREE.Material, 1]);
  for (const [w, rgb, a] of [[90, "255,170,90", 0.5], [34, "255,225,150", 0.55]] as const) { const h = noink(glow(root, d.x, d.y, d.z, w, w, rgb, a, -7)); fades.push([h.material, h.material.opacity]); }
  return (fog: number, fogCol: THREE.Color, T: number) => {
    dome.uniforms.fogCol.value.copy(fogCol); dome.uniforms.amt.value = fog;
    const k = 1 - ease(0.05, 0.6, fog); fades.forEach(([m, a]) => { m.opacity = a * k; m.visible = k > 0.002; });
    clouds.rotation.y = -0.0025 * T;
  };
};
const wispTex = (seed: number) => canvasTex(512, 256, (g) => {
  const r = rng(seed);
  for (let i = 0; i < 16; i++) {
    const x = 130 + r() * 252, y = 100 + r() * 56, R = 45 + r() * 50;
    const gr = g.createRadialGradient(x, y, 0, x, y, R); gr.addColorStop(0, "rgba(255,255,255,0.28)"); gr.addColorStop(0.5, "rgba(255,255,255,0.13)"); gr.addColorStop(1, "rgba(255,255,255,0)");
    g.fillStyle = gr; g.fillRect(x - R, y - R, R * 2, R * 2);
  }
});
export const wisps = (root: THREE.Object3D) => {
  const r = rng(31), texs = [wispTex(1), wispTex(2), wispTex(3)];
  const list = Array.from({ length: 46 }, (_, i) => {
    const m = new THREE.SpriteMaterial({ map: texs[i % 3], transparent: true, depthWrite: false, fog: false });
    const s = new THREE.Sprite(m); s.renderOrder = 4; root.add(noink(s));
    const low = i < 28;
    const h = low ? 0.7 + r() * 0.6 : 1.6 + r() * 1.6, w = h * (2.6 + r() * 1.2);
    s.scale.set(w, h, 1);
    return { s, m, low, x: r() * 18 - 9, y: h * (low ? 0.42 : 0.55 + r() * 0.4), z: low ? -0.8 + r() * 11 : 2.5 + r() * 14, v: (0.08 + r() * 0.16) * (i % 2 ? 1 : -1), ph: r() * TAU, a: low ? 0.5 + r() * 0.35 : 0.35 + r() * 0.3 };
  });
  const run = (fog: number, col: THREE.Color, T: number) => {
    const k = ease(0.12, 0.9, fog);
    for (const w of list) {
      const x = ((w.x + w.v * T + 9) % 18 + 18) % 18 - 9, edge = ease(9, 6.5, Math.abs(x));
      w.s.position.set(x, w.y + 0.05 * Math.sin(T * 0.5 + w.ph), w.z + 0.35 * Math.sin(T * 0.23 + w.ph));
      w.m.color.copy(col).lerp(new THREE.Color("#fff6e4"), w.low ? 0.6 : 0.2);
      w.m.opacity = k * w.a * edge; w.s.visible = w.m.opacity > 0.004;
    }
  };
  const soften = (cam: THREE.Vector3, bodies: THREE.Vector3[]) => { for (const w of list) if (w.s.visible) { w.m.opacity *= ease(0.5, 2, Math.hypot(w.s.position.x - cam.x, w.s.position.z - cam.z)); for (const b of bodies) {
    const dx = b.x - cam.x, dz = b.z - cam.z, L = Math.hypot(dx, dz) || 1, wx = w.s.position.x - cam.x, wz = w.s.position.z - cam.z, along = (wx * dx + wz * dz) / L - L, side = Math.abs(wx * dz - wz * dx) / L;
    if (side < w.s.scale.x / 2 + 0.7) w.m.opacity *= ease(0.35, 1.1, along < 0 ? -along : along * 1.6) * (along < 0 ? (w.low ? 0.5 : 0.1) : 1);
  } } };
  return Object.assign(run, { soften });
};
const puffTex = (seed: number) => canvasTex(512, 512, (g) => {
  const r = rng(seed), lobes: [number, number, number][] = [[256, 270, 150]];
  for (let i = 0; i < 9; i++) { const a = (i / 9) * TAU + r() * 0.4, R = 62 + r() * 34; lobes.push([256 + Math.cos(a) * 138, 262 + Math.sin(a) * 118, R]); }
  const path = (grow: number) => { g.beginPath(); for (const [x, y, R] of lobes) { g.moveTo(x + R + grow, y); g.arc(x, y, R + grow, 0, 7); } };
  path(4); g.fillStyle = "rgba(244,214,190,0.95)"; g.fill();
  g.save(); path(0); g.clip();
  const gr = g.createLinearGradient(0, 70, 0, 470); gr.addColorStop(0, "#fff8ea"); gr.addColorStop(0.45, "#fbebd4"); gr.addColorStop(0.72, "#f8e2cb"); gr.addColorStop(1, "#f3d3bb");
  g.fillStyle = gr; g.fillRect(0, 0, 512, 512);
  for (const [x, y, R] of lobes.slice(1)) {
    const h = g.createRadialGradient(x - R * 0.2, y - R * 0.35, 0, x - R * 0.2, y - R * 0.35, R * 0.9);
    h.addColorStop(0, "rgba(255,252,242,0.75)"); h.addColorStop(1, "rgba(255,252,242,0)"); g.fillStyle = h; g.fillRect(x - R * 1.4, y - R * 1.5, R * 2.6, R * 2.6);
    if (y < 330) { g.strokeStyle = "rgba(236,196,172,0.22)"; g.lineWidth = 9; g.lineCap = "round"; g.beginPath(); g.arc(x, y, R * 0.72, 0.35, 2.3); g.stroke(); }
  }
  g.restore();
});
export const fogBank = (root: THREE.Object3D) => {
  const group = new THREE.Group(); group.visible = false; root.add(group);
  const back = canvasTex(8, 512, (g) => { const gr = g.createLinearGradient(0, 0, 0, 512); gr.addColorStop(0, "#fdf0da"); gr.addColorStop(0.7, "#f8e1c8"); gr.addColorStop(1, "#edc6b0"); g.fillStyle = gr; g.fillRect(0, 0, 8, 512); });
  const wall = noink(mesh(group, new THREE.PlaneGeometry(64, 8.6).rotateY(Math.PI), new THREE.MeshBasicMaterial({ map: back }), 0, 4.0, 1.5, false, false)); wall.renderOrder = 1.2;
  const texs = [puffTex(5), puffTex(9), puffTex(14), puffTex(22)];
  const mats = texs.map((t) => new THREE.MeshBasicMaterial({ map: t, transparent: true, alphaTest: 0.5 }));
  const r = rng(77), geo = new THREE.PlaneGeometry(1, 1).rotateY(Math.PI);
  type Puff = { m: THREE.Mesh; x: number; y: number; z: number; s: number; ph: number; v: number; roll: number };
  const puffs: Puff[] = [];
  const row = (y: number, z: number, s: number, step: number, roll: number) => {
    for (let x = -22 + r() * step; x <= 22; x += step * (0.85 + r() * 0.3)) {
      const m = new THREE.Mesh(geo, mats[puffs.length % 4]); m.renderOrder = 1.5; group.add(noink(m));
      puffs.push({ m, x, y: y + (r() - 0.5) * 0.5, z: z + (r() - 0.5) * 0.35, s: s * (0.85 + r() * 0.35), ph: r() * TAU, v: 0.55 + r() * 0.45, roll });
    }
  };
  row(7.7, 1.25, 5.4, 2.9, 0.22);
  row(5.6, 0.95, 5.2, 3.1, 0.2);
  row(3.6, 0.7, 4.6, 2.9, 0.24);
  row(1.9, 0.45, 3.6, 2.4, 0.26);
  row(0.5, 0.15, 2.4, 1.6, 0.3);
  row(0.15, -0.45, 1.15, 1.5, 0.22);
  const breath = Array.from({ length: 30 }, (_, i) => {
    const mt = new THREE.SpriteMaterial({ map: wispTex(40 + (i % 3)), color: "#fdecd6", transparent: true, depthWrite: false, opacity: 0.95 });
    const s = new THREE.Sprite(mt); s.renderOrder = 1.8; group.add(noink(s)); const h = 0.8 + r() * 0.7; s.scale.set(h * 3.4, h, 1);
    return { s, x: -16 + i * 1.1 + r(), y: h * 0.3, z: -0.4 - r() * 1.4, ph: r() * TAU };
  });
  return (z: number | undefined, T: number) => {
    group.visible = z !== undefined; if (z === undefined) return;
    group.position.z = z;
    for (const p of puffs) {
      const a = T * p.v * 1.3 + p.ph, k = 1 + 0.07 * Math.sin(a * 1.4 + p.ph);
      p.m.position.set(p.x + 0.18 * Math.sin(a * 0.6), p.y + p.roll * Math.sin(a), p.z - p.roll * Math.cos(a));
      p.m.scale.set(p.s * k, p.s / Math.sqrt(k), 1);
      p.m.rotation.z = 0.22 * Math.sin(a * 0.7 + p.ph);
    }
    for (const b of breath) b.s.position.set(b.x + 0.4 * Math.sin(T * 0.4 + b.ph), b.y, b.z + 0.25 * Math.sin(T * 0.7 + b.ph));
  };
};
