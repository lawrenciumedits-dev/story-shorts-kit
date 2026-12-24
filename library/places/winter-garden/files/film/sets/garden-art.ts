import { G, canvasTex, rng } from "../../../../../toon/kit";
const INK = "#2a1420";
export const speck = (g: G, r: () => number, w: number, h: number, n: number, c: string, s: number) => {
  g.fillStyle = c; for (let i = 0; i < n; i++) { g.beginPath(); g.ellipse(r() * w, r() * h, s * (0.4 + r()), s * (0.3 + r() * 0.6), r() * 3, 0, 7); g.fill(); }
};
const disc = (g: G, x: number, y: number, rx: number, fill: string, ol = 0, ry = rx, rot = 0) => {
  g.beginPath(); g.ellipse(x, y, rx, ry, rot, 0, Math.PI * 2); g.fillStyle = fill; g.fill(); if (ol) { g.lineWidth = ol; g.strokeStyle = INK; g.stroke(); }
};
const shape = (g: G, pts: number[], fill: string, ol = 10) => {
  g.beginPath(); g.moveTo(pts[0], pts[1]); for (let i = 2; i < pts.length; i += 2) g.lineTo(pts[i], pts[i + 1]); g.closePath();
  g.lineJoin = "round"; g.fillStyle = fill; g.fill(); if (ol) { g.lineWidth = ol; g.strokeStyle = INK; g.stroke(); }
};
const stroke = (g: G, w: number, col: string, f: () => void) => { g.beginPath(); f(); g.lineCap = "round"; g.lineJoin = "round"; g.lineWidth = w; g.strokeStyle = col; g.stroke(); };
export const brickTex = () => canvasTex(512, 512, (g) => {
  const r = rng(3), cols = ["#c8694a", "#b85a44", "#d67a52", "#bd6350", "#cf7048"];
  g.fillStyle = "#e9bd98"; g.fillRect(0, 0, 512, 512);
  for (let j = 0; j < 12; j++) for (let i = -1; i < 6; i++) {
    const x = i * 102.4 + (j % 2) * 51.2, y = j * 42.67, c = cols[Math.floor(r() * cols.length)];
    for (const dx of [0, 512]) { g.fillStyle = c; g.beginPath(); g.roundRect(((x + 512) % 512) - dx + 3, y + 3, 96, 36, 5); g.fill(); g.fillStyle = "rgba(255,220,180,0.25)"; g.fillRect(((x + 512) % 512) - dx + 8, y + 6, 84, 5); }
  }
});
export const tileTex = () => canvasTex(512, 512, (g) => {
  const r = rng(4); g.fillStyle = "#7c4a62"; g.fillRect(0, 0, 512, 512);
  for (let j = 0; j < 9; j++) for (let i = 0; i <= 9; i++) {
    const x = i * 56.9 - (j % 2) * 28, y = j * 57;
    g.fillStyle = ["#9a5868", "#8a4e66", "#a8646a"][Math.floor(r() * 3)]; g.beginPath(); g.roundRect(x + 2, y, 53, 54, [2, 2, 20, 20]); g.fill();
  }
  speck(g, r, 512, 512, 90, "rgba(255,246,238,0.85)", 9);
});
export const grassTex = () => canvasTex(1024, 1024, (g) => {
  const r = rng(5); g.fillStyle = "#8e9a62"; g.fillRect(0, 0, 1024, 1024);
  speck(g, r, 1024, 1024, 240, "rgba(122,128,74,0.55)", 34); speck(g, r, 1024, 1024, 200, "rgba(186,172,104,0.45)", 28);
  speck(g, r, 1024, 1024, 130, "rgba(236,238,240,0.45)", 26);
  for (let i = 0; i < 2200; i++) { const x = r() * 1024, y = r() * 1024; stroke(g, 3, r() < 0.6 ? "rgba(248,246,240,0.8)" : "rgba(92,104,60,0.6)", () => { g.moveTo(x, y); g.lineTo(x + r() * 8 - 4, y - 6 - r() * 9); }); }
});
export const barkTex = () => canvasTex(512, 1024, (g) => {
  const r = rng(6); g.fillStyle = "#8a5a44"; g.fillRect(0, 0, 512, 1024);
  for (let i = 0; i < 90; i++) { const x = r() * 512, y = r() * 1024, l = 60 + r() * 200; stroke(g, 7 + r() * 9, r() < 0.55 ? "#6a402f" : "#a8745a", () => { g.moveTo(x, y); g.bezierCurveTo(x + 14, y + l * 0.3, x - 14, y + l * 0.7, x + r() * 12 - 6, y + l); }); }
});
export const WW = 1024, WH = 691;
export const roomTex = () => canvasTex(WW, WH, (g) => {
  const gr = g.createRadialGradient(512, 260, 60, 512, 330, 700); gr.addColorStop(0, "#fff0b0"); gr.addColorStop(0.55, "#ffd267"); gr.addColorStop(1, "#e8903c");
  g.fillStyle = gr; g.fillRect(0, 0, WW, WH);
  g.fillStyle = "rgba(232,140,60,0.22)"; for (let x = 20; x < WW; x += 90) g.fillRect(x, 0, 34, WH);
  stroke(g, 6, "#3f7a46", () => { g.moveTo(0, 30); for (let x = 0; x < WW; x += 256) g.quadraticCurveTo(x + 128, 140, x + 256, 30); });
  for (let i = 0; i < 22; i++) { const t = (i % 6) / 6, x = Math.floor(i / 6) * 256 + t * 256, y = 30 + 4 * 55 * t * (1 - t) + 4; disc(g, x, y + 14, 13, ["#e8404a", "#fff1d0", "#4f9ad8"][i % 3], 4); }
  for (const s of [0, 1]) {
    g.save(); if (s) { g.translate(WW, 0); g.scale(-1, 1); }
    g.beginPath(); g.moveTo(0, 0); g.lineTo(120, 0); g.quadraticCurveTo(70, 260, 34, 420); g.quadraticCurveTo(60, 540, 80, WH); g.lineTo(0, WH); g.closePath();
    g.fillStyle = "#c2404a"; g.fill(); g.lineWidth = 9; g.strokeStyle = INK; g.stroke(); stroke(g, 8, "#9a2c3e", () => { g.moveTo(46, 20); g.quadraticCurveTo(34, 260, 18, 400); });
    disc(g, 36, 420, 20, "#ffd23c", 7); g.restore();
  }
});
type Head = { x: number; y: number; r: number; who: "gran" | "dad" | "mum" | "girl"; crown: string; look: number };
const person = (g: G, h: Head) => {
  const { x, y, r, who } = h, body = { gran: "#7a5aa8", dad: "#3f7a5a", mum: "#d8485a", girl: "#4f86d0" }[who];
  shape(g, [x - r * 1.15, WH, x - r * 0.8, y + r * 1.05, x, y + r * 0.8, x + r * 0.8, y + r * 1.05, x + r * 1.15, WH], body, 14);
  const hair = { gran: "#e6e2ee", dad: "#4a2c24", mum: "#8a3c22", girl: "#e8a02c" }[who];
  if (who === "gran") disc(g, x, y - r * 1.02, r * 0.42, hair, 13);
  if (who === "mum") disc(g, x, y + r * 0.05, r * 1.18, hair, 13);
  if (who === "girl") for (const s of [-1, 1]) disc(g, x + s * r * 1.12, y + r * 0.2, r * 0.4, hair, 13);
  disc(g, x, y, r, "#fffdf6", 15);
  g.save(); g.beginPath(); g.arc(x, y, r - 7, 0, 7); g.clip();
  g.beginPath(); g.moveTo(x - r * 1.2, y - r * 1.2); g.lineTo(x + r * 1.2, y - r * 1.2); g.lineTo(x + r * 1.2, y - r * 0.2); g.quadraticCurveTo(x + h.look * r * 0.5, y - r * 0.95, x - r * 1.2, y - r * 0.2); g.fillStyle = hair; g.fill(); g.lineWidth = 9; g.strokeStyle = INK; g.stroke(); g.restore();
  const f = x + h.look * r * 0.18;
  for (const s of [-1, 1]) {
    const ex = f + s * r * 0.34, ey = y - r * 0.02;
    stroke(g, 11, INK, () => g.arc(ex, ey + r * 0.06, r * 0.13, Math.PI * 1.1, Math.PI * 1.9));
    disc(g, f + s * r * 0.58, y + r * 0.26, r * 0.17, "rgba(240,100,120,0.45)", 0, r * 0.11);
    if (who === "gran") stroke(g, 6, INK, () => g.arc(ex, ey, r * 0.25, 0, 7));
  }
  g.beginPath(); g.moveTo(f - r * 0.32, y + r * 0.28); g.quadraticCurveTo(f, y + r * 0.34, f + r * 0.32, y + r * 0.28); g.quadraticCurveTo(f + r * 0.2, y + r * 0.72, f, y + r * 0.72); g.quadraticCurveTo(f - r * 0.2, y + r * 0.72, f - r * 0.32, y + r * 0.28);
  g.fillStyle = "#7a1c30"; g.fill(); g.lineWidth = 9; g.strokeStyle = INK; g.stroke(); disc(g, f, y + r * 0.62, r * 0.15, "#ff8a8a", 0, r * 0.07);
  if (who === "dad") stroke(g, 15, hair, () => { g.moveTo(f - r * 0.36, y + r * 0.24); g.quadraticCurveTo(f, y + r * 0.08, f + r * 0.36, y + r * 0.24); });
  const t = y - r * 0.72;
  shape(g, [x - r * 0.82, t, x - r * 0.9, t - r * 0.66, x - r * 0.42, t - r * 0.36, x, t - r * 0.82, x + r * 0.42, t - r * 0.36, x + r * 0.9, t - r * 0.66, x + r * 0.82, t, x, t - r * 0.14], h.crown, 11);
};
export const familyTex = () => canvasTex(WW, WH, (g) => {
  person(g, { x: 137, y: 292, r: 92, who: "gran", crown: "#ffd23c", look: 1 });
  person(g, { x: 372, y: 232, r: 100, who: "dad", crown: "#e8404a", look: 0.7 });
  person(g, { x: 660, y: 250, r: 96, who: "mum", crown: "#4fb06a", look: -0.7 });
  person(g, { x: 888, y: 350, r: 84, who: "girl", crown: "#5aa8f0", look: -1 });
  shape(g, [20, 540, 1004, 540, 1040, WH + 20, -16, WH + 20], "#fff7e8", 14); shape(g, [20, 540, 1004, 540, 1012, 580, 12, 580], "#d8404a", 9);
  disc(g, 512, 548, 150, "#dfe8f4", 11, 36);
  disc(g, 510, 500, 112, "#b8621e", 13, 68); disc(g, 484, 476, 56, "#e39a3c", 0, 26, -0.25);
  for (const s of [-1, 1]) { disc(g, 510 + s * 92, 506, 42, "#c8762a", 11, 24, s * -0.6); disc(g, 510 + s * 130, 481, 15, "#fff7e8", 8); }
  for (const [x, y] of [[404, 552], [614, 554], [512, 574]]) disc(g, x, y, 22, "#4f9a4a", 7);
  for (const s of [-1, 0, 1]) stroke(g, 11, "rgba(255,255,255,0.8)", () => { const x = 510 + s * 48; g.moveTo(x, 424); g.bezierCurveTo(x - 24, 402, x + 24, 384, x, 356 - (s ? 0 : 18)); });
  for (const x of [262, 772]) {
    shape(g, [x - 13, 462, x + 13, 462, x + 13, 550, x - 13, 550], "#e8404a", 8); disc(g, x, 554, 32, "#ffd23c", 8, 12);
    disc(g, x, 432, 38, "rgba(255,240,150,0.55)"); disc(g, x, 434, 15, "#ffb02c", 7, 27); disc(g, x, 440, 7, "#fff6c0", 0, 13);
  }
  for (const [x, y] of [[150, 606], [875, 606]]) disc(g, x, y, 80, "#eef3fb", 9, 24);
});
