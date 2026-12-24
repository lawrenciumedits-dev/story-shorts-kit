import { G, smooth, solid, grad, line, ink } from "../../../../cine/figures";
export const HAT = { straw: "#e9c46a", hi: "#fbe6a4", dk: "#b98a3a", band: "#8c2f2b", rx: 218, ry: 44, top: -128 };
export const drawHat = (g: G, x: number, y: number, rot = 0, s = 1) => {
  const { straw, hi, dk, band, rx, ry } = HAT;
  g.save(); g.translate(x, y); g.rotate(rot); g.scale(s, s);
  solid(g, () => { g.beginPath(); g.ellipse(0, 0, rx, ry, 0, 0, Math.PI * 2); }, dk, 13, undefined, false);
  const brim = () => smooth(g, [[-rx, -4], [-150, -20], [-104, -32], [0, -40], [104, -32], [150, -20], [rx, -4], [168, 24], [90, 39], [0, 43], [-90, 39], [-168, 24]]);
  solid(g, brim, grad(g, 0, -40, 0, 46, [[0, dk], [0.35, straw], [1, "#d9ae52"]]), 13, () => {
    for (const k of [0.92, 0.78, 0.64]) { g.beginPath(); g.ellipse(0, 0, rx * k, ry * k, 0, 0, Math.PI * 2); g.lineWidth = 3.5; g.strokeStyle = "rgba(140,95,30,0.55)"; g.stroke(); }
    for (let i = 0; i < 40; i++) { const a = (i / 40) * Math.PI * 2; line(g, [[Math.cos(a) * rx * 0.6, Math.sin(a) * ry * 0.6], [Math.cos(a + 0.05) * rx, Math.sin(a + 0.05) * ry]], 2.2, "rgba(140,95,30,0.35)"); }
    line(g, [[-190, 8], [-100, 28], [0, 33], [100, 28], [190, 8]], 6, hi);
  });
  const crown = () => smooth(g, [[-104, 2], [-108, -44], [-92, -100], [-48, -126], [-6, -120], [44, -128], [90, -102], [108, -46], [104, 2], [50, 14], [-50, 14]]);
  solid(g, crown, grad(g, -100, -120, 90, 0, [[0, hi], [0.4, straw], [1, "#cf9f45"]]), 13, () => {
    for (let j = 0; j < 6; j++) { g.beginPath(); g.ellipse(0, -112 + j * 17, 118, 14, 0, 0.1, Math.PI - 0.1); g.lineWidth = 3; g.strokeStyle = "rgba(140,95,30,0.45)"; g.stroke(); }
    line(g, [[-24, -118], [-6, -100], [22, -116]], 5, "rgba(140,95,30,0.7)");
    g.beginPath(); g.moveTo(-120, -44); g.quadraticCurveTo(0, -18, 120, -46); g.lineTo(120, -8); g.quadraticCurveTo(0, 22, -120, -6); g.closePath(); g.fillStyle = band; g.fill(); ink(g, 6);
    line(g, [[-96, -34], [-40, -22], [20, -20]], 5, "#c4574c");
  });
  g.restore();
};
