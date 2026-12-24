export type G = CanvasRenderingContext2D;
export type P = [number, number];
export const INK = "#17101c";
export const OL = 13, HEAD_OL = 17;
export const smooth = (g: G, pts: P[], close = true) => {
  const n = pts.length, at = (i: number) => pts[close ? (i + n) % n : Math.max(0, Math.min(n - 1, i))];
  g.beginPath(); g.moveTo(...pts[0]);
  for (let i = 0; i < (close ? n : n - 1); i++) {
    const a = at(i - 1), b = at(i), c = at(i + 1), d = at(i + 2);
    g.bezierCurveTo(b[0] + (c[0] - a[0]) / 6, b[1] + (c[1] - a[1]) / 6, c[0] - (d[0] - b[0]) / 6, c[1] - (d[1] - b[1]) / 6, c[0], c[1]);
  }
  if (close) g.closePath();
};
export const ink = (g: G, w: number, col = INK) => { g.lineWidth = w; g.strokeStyle = col; g.lineJoin = "round"; g.lineCap = "round"; g.stroke(); };
export const line = (g: G, pts: P[], w: number, col = INK) => { smooth(g, pts, false); ink(g, w, col); };
export const disc = (g: G, x: number, y: number, rx: number, fill: string | null, ol = 0, ry = rx, rot = 0) => {
  g.beginPath(); g.ellipse(x, y, rx, ry, rot, 0, Math.PI * 2);
  if (fill) { g.fillStyle = fill; g.fill(); }
  if (ol) ink(g, ol);
};
export const inside = (g: G, path: () => void, fn: () => void) => { g.save(); path(); g.clip(); fn(); g.restore(); };
export const solid = (g: G, path: () => void, fill: string | CanvasGradient, ol = OL, paint?: () => void, rim = ol >= 10) => {
  path(); ink(g, ol * 1.6); path(); g.fillStyle = fill; g.fill();
  if (paint) inside(g, path, paint);
  if (rim) rimLight(g, path, ol);
  path(); ink(g, ol * 0.55);
};
export const RIM = { col: "rgba(255,190,92,0.95)", x: 1, y: 1 };
const rimLight = (g: G, path: () => void, ol: number) => inside(g, path, () => {
  g.save(); g.translate(ol * 0.62 * RIM.x, ol * 0.46 * RIM.y); path(); ink(g, 5.5, RIM.col); g.restore();
});
export const grad = (g: G, x0: number, y0: number, x1: number, y1: number, stops: [number, string][]) => {
  const gr = g.createLinearGradient(x0, y0, x1, y1);
  for (const [o, c] of stops) gr.addColorStop(o, c);
  return gr;
};
export const BIKE_F = 280, BIKE_R = 14, BIKE = { c: "#f0ac22", h: "#ffdc7a" };
export const bicycleSide = (g: G, bar: P, spin = 0, crank = 1.04) => {
  const R = 116, F: P = [BIKE_F, -R - 8], B: P = [BIKE_R, -R - 8];
  const ring = (c: P, r: number, w: number, col: string) => { g.beginPath(); g.arc(c[0], c[1], r, 0, Math.PI * 2); ink(g, w, col); };
  const wheel = (c: P) => {
    ring(c, R - 4, 27, INK); ring(c, R - 4, 16, "#3a3542"); ring(c, R - 15, 8, "#d3d8e2");
    for (let i = 0; i < 12; i++) { const a = (i * Math.PI) / 6 + 0.26 + spin; line(g, [c, [c[0] + Math.cos(a) * (R - 18), c[1] + Math.sin(a) * (R - 18)]], 3, "#a9b0bd"); }
    { const a = spin + 0.9; disc(g, c[0] + Math.cos(a) * (R - 26), c[1] + Math.sin(a) * (R - 26), 6, "#ff8a2a", 4); }
    disc(g, c[0], c[1], 14, "#c9ced8", 8);
  };
  const guard = (c: P, a0: number, a1: number) => { for (const [w, col] of [[22, INK], [11, BIKE.c]] as const) { g.beginPath(); g.arc(c[0], c[1], R + 13, a0, a1); ink(g, w, col); } };
  const tube = (a: P, b: P, w = 15) => { line(g, [a, b], w + 12); line(g, [a, b], w, BIKE.c); line(g, [[a[0] - 2, a[1] - 3], [b[0] - 2, b[1] - 3]], w * 0.22, BIKE.h); };
  const bb: P = [138, -114], seat: P = [98, -258], headT: P = [238, -282], headB: P = [250, -232];
  wheel(B); wheel(F);
  guard(B, Math.PI * 1.02, Math.PI * 1.72); guard(F, Math.PI * 1.3, Math.PI * 1.92);
  tube(B, bb, 10); tube(B, seat, 10);
  tube(seat, bb); tube(bb, headB); tube(seat, headT);
  tube(headB, F, 11);
  tube(headT, headB, 19);
  disc(g, bb[0], bb[1], 26, "#c9ced8", 9); { const q: P = [bb[0] + Math.cos(crank) * 38, bb[1] + Math.sin(crank) * 38]; line(g, [bb, q], 14); line(g, [[q[0] - 16, q[1] + 2], [q[0] + 18, q[1]]], 16); }
  line(g, [seat, [92, -292]], 17); line(g, [seat, [92, -290]], 7, "#c9ced8");
  solid(g, () => { g.beginPath(); g.moveTo(46, -302); g.bezierCurveTo(70, -322, 134, -320, 140, -296); g.bezierCurveTo(110, -282, 80, -290, 46, -302); }, "#7a4427", 9);
  const bars = () => { g.beginPath(); g.moveTo(...headT); g.lineTo(232, -340); g.bezierCurveTo(226, -374, 196, -358, bar[0] - 10, bar[1]); };
  bars(); ink(g, 21); bars(); ink(g, 9, "#d9dde6");
  line(g, [[bar[0] - 16, bar[1]], [bar[0] + 34, bar[1] + 4]], 27); line(g, [[bar[0] - 12, bar[1]], [bar[0] + 30, bar[1] + 4]], 15, "#6a3b24");
  line(g, [headT, [292, -292]], 17);
  line(g, [[322, -322], [362, -404]], 46); line(g, [[322, -322], [361, -402]], 30, "#e8a94f");
  for (let i = 0; i < 2; i++) line(g, [[336 + i * 12, -374 - i * 24], [353 + i * 12, -368 - i * 24]], 7, "#f9d89a");
  const bask = () => { g.beginPath(); g.moveTo(280, -338); g.lineTo(380, -338); g.lineTo(366, -262); g.lineTo(294, -262); g.closePath(); };
  solid(g, bask, grad(g, 280, 0, 380, 0, [[0, "#e0ae62"], [1, "#a8743a"]]), 10, () => {
    for (let i = 0; i < 8; i++) line(g, [[278 + i * 14, -340], [288 + i * 12, -260]], 4, "#8a5a2a");
    for (let j = 0; j < 3; j++) line(g, [[278, -320 + j * 20], [382, -320 + j * 20]], 5, "#f0c986");
  });
  line(g, [[276, -340], [384, -340]], 22); line(g, [[278, -340], [382, -340]], 11, "#c98f4a");
};
