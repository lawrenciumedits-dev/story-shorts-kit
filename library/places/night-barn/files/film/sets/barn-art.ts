import * as THREE from "three";
import { rng } from "../../../../../engine/paint";
export const tex = (w: number, h: number, draw: (g: CanvasRenderingContext2D) => void, srgb = true) => {
  const c = document.createElement("canvas"); c.width = w; c.height = h; draw(c.getContext("2d")!);
  const t = new THREE.CanvasTexture(c); if (srgb) t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t;
};
export const boardTex = (seed: number, base: [number, number, number]) => {
  const t = tex(256, 1024, (g) => {
    const r = rng(seed), col = (k: number, a = 1) => `rgba(${base.map((v) => Math.round(Math.min(255, v * k))).join(",")},${a})`;
    g.fillStyle = col(1); g.fillRect(0, 0, 256, 1024);
    for (let i = 0; i < 40; i++) { g.fillStyle = col(0.7 + r() * 0.65, 0.35); g.fillRect(r() * 256, r() * 1024 - 200, 6 + r() * 40, 150 + r() * 600); }
    for (let i = 0; i < 260; i++) {
      let x = r() * 256, y = r() * 1100 - 100; const L = 40 + r() * 320;
      g.strokeStyle = col(r() < 0.6 ? 0.45 : 1.45, 0.25 + r() * 0.5); g.lineWidth = 0.8 + r() * r() * 4; g.beginPath(); g.moveTo(x, y);
      for (let k = 0; k < 5; k++) { x += (r() - 0.5) * 7; y += L / 5; g.lineTo(x, y); }
      g.stroke();
    }
    for (let i = 0; i < 4; i++) {
      const x = 30 + r() * 196, y = r() * 1024, a = 7 + r() * 14;
      for (let k = 4; k >= 0; k--) { g.fillStyle = col(k % 2 ? 0.8 : 0.35); g.beginPath(); g.ellipse(x, y, a * (0.3 + k * 0.2), a * (0.8 + k * 0.6), 0, 0, 7); g.fill(); }
    }
    for (let i = 0; i < 2500; i++) { g.fillStyle = col(r() < 0.5 ? 0.4 : 1.6, 0.35); g.fillRect(r() * 256, r() * 1024, 2, 2 + r() * 7); }
  });
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  return t;
};
export const earthTex = () => {
  const t = tex(1024, 1024, (g) => {
    const r = rng(41);
    g.fillStyle = "#5a402c"; g.fillRect(0, 0, 1024, 1024);
    for (let i = 0; i < 700; i++) { const x = r() * 1024, y = r() * 1024, s = 10 + r() * 60; const gr = g.createRadialGradient(x, y, 0, x, y, s); const c = r() < 0.5 ? "35,22,14" : "128,95,62"; gr.addColorStop(0, `rgba(${c},0.5)`); gr.addColorStop(1, `rgba(${c},0)`); g.fillStyle = gr; g.fillRect(x - s, y - s, s * 2, s * 2); }
    for (let i = 0; i < 9000; i++) { g.fillStyle = `rgba(${r() < 0.5 ? "20,12,8" : "170,140,100"},${0.3 + r() * 0.4})`; g.beginPath(); g.arc(r() * 1024, r() * 1024, 0.6 + r() * r() * 4, 0, 7); g.fill(); }
    for (let i = 0; i < 2600; i++) { const x = r() * 1024, y = r() * 1024, a = r() * 6.3, L = 8 + r() * 30; g.strokeStyle = `rgba(${r() < 0.5 ? "190,150,80" : "140,104,52"},0.7)`; g.lineWidth = 1 + r() * 1.6; g.beginPath(); g.moveTo(x, y); g.lineTo(x + Math.cos(a) * L, y + Math.sin(a) * L); g.stroke(); }
  });
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  return t;
};
export const strawTex = () => {
  const t = tex(512, 512, (g) => {
    const r = rng(52);
    g.fillStyle = "#7a5a26"; g.fillRect(0, 0, 512, 512);
    for (let i = 0; i < 3200; i++) { const x = r() * 512, y = r() * 512, a = (r() - 0.5) * 0.7, L = 14 + r() * 60; g.strokeStyle = ["#c9a455", "#e3c374", "#8f6b2c", "#b08b3e", "#4d3716"][Math.floor(r() * 5)]; g.lineWidth = 1 + r() * 2.2; g.beginPath(); g.moveTo(x, y); g.lineTo(x + Math.cos(a) * L, y + Math.sin(a) * L); g.stroke(); }
  });
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  return t;
};
export const paperTex = () => tex(1024, 1024, (g) => {
  const r = rng(63), k = 1024 / 0.95;
  g.fillStyle = "#eadbb2"; g.fillRect(0, 0, 1024, 1024);
  for (let i = 0; i < 2600; i++) { g.fillStyle = `rgba(${r() < 0.5 ? "120,90,50" : "255,248,225"},${0.05 + r() * 0.1})`; g.beginPath(); g.arc(r() * 1024, r() * 1024, 1 + r() * r() * 16, 0, 7); g.fill(); }
  g.strokeStyle = "#17100c";
  for (const [rad, w] of [[0.395, 0.034], [0.29, 0.028], [0.19, 0.028], [0.105, 0.026]]) { g.lineWidth = w * k; g.beginPath(); g.arc(512, 512, rad * k, 0, 7); g.stroke(); }
  g.fillStyle = "#c41f14"; g.beginPath(); g.arc(512, 512, 0.058 * k, 0, 7); g.fill();
  g.lineWidth = 5; for (const a of [0, 1, 2, 3]) { g.beginPath(); g.moveTo(512 + Math.cos(a * 1.5708) * 0.418 * k, 512 + Math.sin(a * 1.5708) * 0.418 * k); g.lineTo(512 + Math.cos(a * 1.5708) * 0.455 * k, 512 + Math.sin(a * 1.5708) * 0.455 * k); g.stroke(); }
  g.strokeStyle = "rgba(110,80,40,0.55)"; g.lineWidth = 14; g.strokeRect(7, 7, 1010, 1010);
});
export const holeTex = (kind: "wood" | "paper" | "lit" | "bull", seed = 3) => tex(256, 256, (g) => {
  const r = rng(seed);
  const star = (rad: number, spike: number, n: number, fill: string) => { g.fillStyle = fill; g.beginPath(); for (let i = 0; i < n; i++) { const a = (i / n) * 6.2832, d = rad + (i % 2 ? spike * r() : -rad * 0.12 * r()); g.lineTo(128 + Math.cos(a) * d, 128 + Math.sin(a) * d); } g.closePath(); g.fill(); };
  const slivers = (n: number, len: number, wide: number, fills: string[]) => { for (let i = 0; i < n; i++) {
    const a = r() < 0.55 ? (r() < 0.5 ? 1.5708 : -1.5708) + (r() - 0.5) * 0.8 : r() * 6.2832, L = 40 + r() * r() * len, w = wide * (0.5 + r());
    g.fillStyle = fills[i % fills.length]; g.beginPath(); g.moveTo(128 + Math.cos(a) * L, 128 + Math.sin(a) * L);
    g.lineTo(128 + Math.cos(a + 1.5708) * w, 128 + Math.sin(a + 1.5708) * w); g.lineTo(128 + Math.cos(a - 1.5708) * w, 128 + Math.sin(a - 1.5708) * w); g.fill(); } };
  if (kind === "wood" || kind === "lit") { slivers(9, 82, 26, ["#f0d29a", "#c89a5c", "#ffe6b4"]); star(56, 34, 13, "#d8b074"); star(40, 16, 15, "#1c0f06"); }
  if (kind === "paper") { slivers(8, 40, 14, ["#8a7450", "#5e4c32"]); star(52, 14, 19, "#2c2016"); }
  if (kind === "bull") { star(66, 10, 40, "#fff0cf"); }
  star(kind === "bull" ? 52 : 44, 8, 20, "#050302");
  if (kind === "lit") { const gr = g.createRadialGradient(128, 128, 0, 128, 128, 42); gr.addColorStop(0, "#eaf4ff"); gr.addColorStop(0.65, "#8fbcff"); gr.addColorStop(1, "rgba(60,100,200,0)"); g.fillStyle = gr; g.beginPath(); g.arc(128, 128, 42, 0, 7); g.fill(); }
});
export const posterTex = (year: string) => tex(620, 880, (g) => {
  const old = year === "No. 1", sky = old ? "#c2452c" : "#1f5a74", ray = old ? "#e58a3a" : "#3f8a94", sun = old ? "#f6c85a" : "#efd58a", ink = "#17203a", paper = "#efe2bd";
  g.fillStyle = paper; g.fillRect(0, 0, 620, 880);
  g.save(); g.beginPath(); g.rect(30, 140, 560, 530); g.clip();
  g.fillStyle = sky; g.fillRect(30, 140, 560, 530);
  g.fillStyle = ray; for (let i = 0; i < 24; i += 2) { g.beginPath(); g.moveTo(310, 540); g.arc(310, 540, 700, (i / 24) * 6.2832, ((i + 1) / 24) * 6.2832); g.fill(); }
  g.fillStyle = sun; g.beginPath(); g.arc(310, 540, 150, 0, 7); g.fill();
  g.fillStyle = ink; g.strokeStyle = ink; g.lineCap = "round"; g.lineJoin = "round";
  const limb = (w: number, ...p: number[][]) => { for (let i = 0; i < p.length - 1; i++) { g.lineWidth = w * (1 - i * 0.3); g.beginPath(); g.moveTo(p[i][0], p[i][1]); g.lineTo(p[i + 1][0], p[i + 1][1]); g.stroke(); } };
  limb(52, [296, 438], [398, 488], [382, 602]);
  limb(52, [290, 440], [230, 525], [118, 508]);
  g.beginPath(); g.moveTo(310, 290); g.lineTo(392, 312); g.lineTo(324, 455); g.lineTo(264, 432); g.closePath(); g.fill(); g.lineWidth = 24; g.stroke();
  limb(32, [352, 312], [430, 382], [478, 310]); limb(32, [330, 308], [236, 318], [196, 408]);
  g.beginPath(); g.arc(396, 244, 44, 0, 7); g.fill();
  g.fillRect(30, 626, 560, 50);
  g.restore();
  g.strokeStyle = ink; g.lineWidth = 8; g.strokeRect(30, 140, 560, 530);
  g.fillStyle = ink; g.textAlign = "center"; g.textBaseline = "middle";
  g.font = "900 78px Impact, 'Arial Black', sans-serif"; g.fillText("COUNTY FAIR", 310, 78, 556);
  g.font = "900 190px Impact, 'Arial Black', sans-serif"; g.fillText(year, 310, 778, 556);
  const r = rng(+year); for (let i = 0; i < 1400; i++) { g.fillStyle = `rgba(${r() < 0.5 ? "90,60,30" : "255,245,215"},${r() * 0.14})`; g.beginPath(); g.arc(r() * 620, r() * 880, r() * r() * 14, 0, 7); g.fill(); }
});
export const stampTex = () => tex(760, 240, (g) => {
  const red = "#d0140c";
  g.fillStyle = "rgba(245,232,200,0.82)"; g.fillRect(10, 10, 740, 220);
  g.strokeStyle = red; g.lineWidth = 20; g.strokeRect(20, 20, 720, 200); g.lineWidth = 6; g.strokeRect(46, 46, 668, 148);
  g.fillStyle = red; g.textAlign = "center"; g.textBaseline = "middle"; g.font = "900 128px Impact, 'Arial Black', sans-serif"; g.fillText("SOLD OUT", 380, 126, 640);
  const r = rng(8); g.globalCompositeOperation = "destination-out"; for (let i = 0; i < 700; i++) { g.fillStyle = `rgba(0,0,0,${0.3 + r() * 0.5})`; g.beginPath(); g.arc(r() * 760, r() * 240, r() * r() * 6, 0, 7); g.fill(); }
});
export const nightTex = () => tex(256, 256, (g) => {
  const r = rng(91), gr = g.createLinearGradient(0, 0, 0, 256);
  gr.addColorStop(0, "#14306e"); gr.addColorStop(1, "#5f8fd8"); g.fillStyle = gr; g.fillRect(0, 0, 256, 256);
  const m = g.createRadialGradient(100, 110, 0, 100, 110, 80); m.addColorStop(0, "#fff"); m.addColorStop(0.24, "#e8f2ff"); m.addColorStop(0.3, "rgba(180,210,255,0.6)"); m.addColorStop(1, "rgba(120,170,255,0)"); g.fillStyle = m; g.fillRect(0, 0, 256, 256);
  g.fillStyle = "#dfeaff"; for (let i = 0; i < 60; i++) g.fillRect(r() * 256, r() * 200, 2, 2);
});
