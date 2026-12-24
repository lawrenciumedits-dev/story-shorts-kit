// Reusable 3/4-view characters for the cinematic look, drawn on a plain 2D canvas.
// Local space: origin = floor point between the feet, y negative = up, 1 unit = 1 px of a 1080-wide frame at the
// action depth. Characters are authored FACING RIGHT; `face: -1` mirrors the whole drawing (never the props' text).
export type G = CanvasRenderingContext2D;
export type P = [number, number];
export const INK = "#17101c";
const FACE = "#fbfaf6", FACE_SH = "rgba(120,122,150,0.34)";
export const OL = 13, HEAD_OL = 17;

// ---------------------------------------------------------------- primitives
export const smooth = (g: G, pts: P[], close = true) => { // Catmull-Rom through the points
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
export const poly = (g: G, pts: P[], fill: string | null, ol = OL) => {
  g.beginPath(); pts.forEach((p, i) => (i ? g.lineTo(...p) : g.moveTo(...p))); g.closePath();
  if (fill) { g.fillStyle = fill; g.fill(); }
  if (ol) ink(g, ol);
};
export const disc = (g: G, x: number, y: number, rx: number, fill: string | null, ol = 0, ry = rx, rot = 0) => {
  g.beginPath(); g.ellipse(x, y, rx, ry, rot, 0, Math.PI * 2);
  if (fill) { g.fillStyle = fill; g.fill(); }
  if (ol) ink(g, ol);
};
export const inside = (g: G, path: () => void, fn: () => void) => { g.save(); path(); g.clip(); fn(); g.restore(); };
/** outline drawn BEHIND the fill: half of 2*ol shows, so shapes keep their size */
export const solid = (g: G, path: () => void, fill: string | CanvasGradient, ol = OL, paint?: () => void, rim = ol >= 10) => {
  path(); ink(g, ol * 1.6); path(); g.fillStyle = fill; g.fill();
  if (paint) inside(g, path, paint);
  if (rim) rimLight(g, path, ol);
  path(); ink(g, ol * 0.55);
};
/** the thin light line inside the outline: colour and side, set by the card before it draws. x 1 = light from the left of the drawing */
export const RIM = { col: "rgba(255,190,92,0.95)", x: 1, y: 1 };
/** thin rim INSIDE the outline on the upper-left edge: the shape's own path nudged down-right, clipped to itself */
const rimLight = (g: G, path: () => void, ol: number) => inside(g, path, () => {
  g.save(); g.translate(ol * 0.62 * RIM.x, ol * 0.46 * RIM.y); path(); ink(g, 5.5, RIM.col); g.restore();
});
export const grad = (g: G, x0: number, y0: number, x1: number, y1: number, stops: [number, string][]) => {
  const gr = g.createLinearGradient(x0, y0, x1, y1);
  for (const [o, c] of stops) gr.addColorStop(o, c);
  return gr;
};

/** one sleeve: a single continuous bent stroke (one outline, no seams) from shoulder through elbow to wrist.
 *  `melt` = near arm on the chest: no outline or end cap at the shoulder, the sleeve grows out of the body. */
export const arm = (g: G, s: P, e: P, h: P, col: string, hi: string, w = 34, melt = false) => {
  const k = 0.34, a: P = [e[0] + (s[0] - e[0]) * k, e[1] + (s[1] - e[1]) * k], b: P = [e[0] + (h[0] - e[0]) * k, e[1] + (h[1] - e[1]) * k];
  const q: P = [s[0] + (e[0] - s[0]) * 0.34, s[1] + (e[1] - s[1]) * 0.34];
  const from = (p: P) => () => { g.beginPath(); g.moveTo(...p); g.lineTo(...a); g.quadraticCurveTo(e[0], e[1], b[0], b[1]); g.lineTo(...h); };
  const path = from(melt ? q : s);
  path();
  if (melt) { // square-ended outline starting down the upper arm: no rounded stroke end sitting on the chest
    g.lineWidth = w + 17; g.strokeStyle = INK; g.lineJoin = "round"; g.lineCap = "butt"; g.stroke();
  } else ink(g, w + 17);
  if (melt) {
    const fade = g.createLinearGradient(s[0], s[1], q[0], q[1]);
    fade.addColorStop(0, col + "00"); fade.addColorStop(0.45, col);
    g.beginPath(); g.moveTo(...s); g.lineTo(...q); ink(g, w, fade as unknown as string);
  }
  path(); ink(g, w, col);
  g.save(); g.translate(-w * 0.14, -w * 0.18); path(); ink(g, w * 0.18, hi); g.restore();
};
/** closed round black fist, thumb toward `ang` */
export const fist = (g: G, x: number, y: number, ang: number, r = 27, shine = true) => {
  disc(g, x, y, r, INK);
  disc(g, x + Math.cos(ang) * r * 0.85, y + Math.sin(ang) * r * 0.85, r * 0.46, INK);
  if (shine) { g.beginPath(); g.arc(x - r * 0.15, y - r * 0.2, r * 0.55, Math.PI * 1.05, Math.PI * 1.6); ink(g, 4, "rgba(150,140,175,0.65)"); }
};
/** open happy hand: round palm, three fingers and a thumb, pointing toward `ang` */
export const openHand = (g: G, x: number, y: number, ang: number, r = 27) => {
  for (const [da, len] of [[-0.62, 1.5], [0, 1.66], [0.62, 1.5], [-1.75, 1.3]]) {
    const a = ang + da;
    line(g, [[x, y], [x + Math.cos(a) * r * len, y + Math.sin(a) * r * len]], r * 0.7);
  }
  disc(g, x, y, r, INK);
  g.beginPath(); g.arc(x, y, r * 0.55, ang + 2.2, ang + 3.6); ink(g, 4, "rgba(150,140,175,0.65)");
};
export const shoe = (g: G, x: number, col: string, hi: string) => { // heel at the left, toes right, sole flat on y = 0
  const path = () => { g.beginPath(); g.moveTo(x - 26, -6); g.bezierCurveTo(x - 30, -46, x + 6, -44, x + 16, -30); g.bezierCurveTo(x + 58, -32, x + 70, -6, x + 58, -5); g.lineTo(x - 22, -5); g.closePath(); };
  solid(g, path, col, 9);
  line(g, [[x - 18, -30], [x - 2, -36]], 6, hi); line(g, [[x + 30, -22], [x + 48, -18]], 5, hi);
};
export const leg = (g: G, hip: P, knee: P, x: number) => line(g, [hip, knee, [x - 4, -26]], 25);

// ---------------------------------------------------------------- heads
export const headPath = (g: G, cx: number, cy: number, r: number) => () => { // slightly wide bean head, chin pushed forward
  smooth(g, [[cx, cy - r], [cx + r * 0.74, cy - r * 0.73], [cx + r * 1.02, cy], [cx + r * 0.8, cy + r * 0.72], [cx + r * 0.12, cy + r * 0.97], [cx - r * 0.66, cy + r * 0.76], [cx - r * 1.01, cy + r * 0.04], [cx - r * 0.73, cy - r * 0.71]]);
};
export const head = (g: G, cx: number, cy: number, r: number) => {
  const path = headPath(g, cx, cy, r);
  solid(g, path, FACE, HEAD_OL, () => {
    // soft grey on the far side and the lower edge
    const gr = g.createRadialGradient(cx - r * 0.32, cy - r * 0.34, r * 0.6, cx - r * 0.2, cy - r * 0.22, r * 1.42);
    gr.addColorStop(0, "rgba(120,122,150,0)"); gr.addColorStop(0.55, "rgba(120,122,150,0.08)"); gr.addColorStop(1, FACE_SH);
    g.fillStyle = gr; g.fillRect(cx - r * 1.3, cy - r * 1.3, r * 2.6, r * 2.6);
  });
};
export const ear = (g: G, x: number, y: number, r: number) => {
  solid(g, () => { g.beginPath(); g.ellipse(x, y, r * 0.8, r, -0.15, 0, Math.PI * 2); }, "#f1eee9", 9);
  g.beginPath(); g.arc(x + 2, y, r * 0.42, 1.2, 4.6); ink(g, 4.5, "#8d879c");
};
/** open eye: black oval with a catch light */
export const eye = (g: G, x: number, y: number, rx: number, ry: number) => { disc(g, x, y, rx, INK, 0, ry); disc(g, x - rx * 0.28, y - ry * 0.38, rx * 0.3, "#ffffff"); };
export const bigSmile = (g: G, x: number, y: number, w: number, h: number) => {
  const path = () => { g.beginPath(); g.moveTo(x - w, y - 4); g.quadraticCurveTo(x, y + 8, x + w, y - 8); g.bezierCurveTo(x + w * 0.8, y + h, x - w * 0.55, y + h * 1.15, x - w, y - 4); g.closePath(); };
  path(); g.fillStyle = "#4e1822"; g.fill();
  inside(g, path, () => {
    g.fillStyle = "#ffffff"; g.beginPath(); g.moveTo(x - w - 5, y - 16); g.lineTo(x + w + 5, y - 20); g.lineTo(x + w, y + 1); g.quadraticCurveTo(x, y + 17, x - w, y + 5); g.fill();
    disc(g, x + 2, y + h * 0.92, w * 0.55, "#e96f78", 0, h * 0.36);
  });
  path(); ink(g, 8);
};

// ---------------------------------------------------------------- props
/** fan of banknotes: the lower corners meet at (x, y), where the fist closes */
export const banknotes = (g: G, x: number, y: number, len = 122, h = 62) => {
  [-122, -104, -86, -68, -51].forEach((deg, i) => {
    g.save(); g.translate(x, y); g.rotate((deg * Math.PI) / 180);
    const path = () => { g.beginPath(); g.roundRect(-14, -h / 2, len, h, 7); };
    solid(g, path, grad(g, 0, -h / 2, len, h / 2, [[0, "#6fbd6a"], [0.55, "#9bdc8c"], [1, "#7cc873"]]), 8, () => {
      g.strokeStyle = "#e4f7d6"; g.lineWidth = 4; g.strokeRect(-2, -h / 2 + 10, len - 24, h - 20);
      disc(g, len * 0.7, 0, h * 0.28, "#58a85a");
      g.fillStyle = "#eefbe0"; g.font = `900 ${Math.round(h * 0.4)}px Arial Black, Arial`; g.textAlign = "center"; g.textBaseline = "middle";
      if (i === 4) g.fillText("$", len * 0.7, 2);
    });
    g.restore();
  });
};
/** wall calendar, top-left corner at (x, y): red header, rings, days crossed out in red */
export const calendar = (g: G, x: number, y: number, w: number, h: number, ang = -0.05) => {
  g.save(); g.translate(x, y); g.rotate(ang);
  const page = () => { g.beginPath(); g.roundRect(0, 0, w, h, 12); };
  solid(g, page, grad(g, 0, 0, w, h, [[0, "#fffdf6"], [1, "#e9e2d8"]]), 11, () => {
    g.fillStyle = grad(g, 0, 0, 0, h * 0.24, [[0, "#ea4a3f"], [1, "#c22e2c"]]); g.fillRect(0, 0, w, h * 0.23);
    line(g, [[0, h * 0.23], [w, h * 0.23]], 6);
    const cols = 4, rows = 4, gx = w * 0.07, gy = h * 0.29, cw = (w - 2 * gx) / cols, ch = (h * 0.66) / rows;
    for (let j = 0; j < rows; j++) for (let i = 0; i < cols; i++) {
      const u = gx + i * cw, v = gy + j * ch;
      g.strokeStyle = "#b9aea0"; g.lineWidth = 3; g.strokeRect(u + 3, v + 3, cw - 6, ch - 6);
      if (j * cols + i < 13) { line(g, [[u + 10, v + 10], [u + cw - 10, v + ch - 10]], 9, "#d7221f"); line(g, [[u + cw - 10, v + 9], [u + 10, v + ch - 9]], 9, "#d7221f"); }
    }
  });
  for (let i = 0; i < 4; i++) { const u = w * (0.17 + i * 0.22); line(g, [[u, -14], [u, 16]], 17); line(g, [[u, -12], [u, 14]], 7, "#d9dde6"); }
  g.restore();
};

/** town bicycle in plain side view, front to the right. Local origin = floor under the person holding it; `bar` = where
 *  the hand grips. Two round, equal wheels on the line y = 0 (front hub x = BIKE_F, rear hub x = BIKE_R). */
export const BIKE_F = 280, BIKE_R = 14;
export const bicycleSide = (g: G, bar: P, spin = 0, crank = 1.04) => {
  const R = 116, F: P = [BIKE_F, -R - 8], B: P = [BIKE_R, -R - 8];
  const ring = (c: P, r: number, w: number, col: string) => { g.beginPath(); g.arc(c[0], c[1], r, 0, Math.PI * 2); ink(g, w, col); };
  const wheel = (c: P) => {
    ring(c, R - 4, 27, INK); ring(c, R - 4, 16, "#3a3542"); ring(c, R - 15, 8, "#d3d8e2");
    for (let i = 0; i < 12; i++) { const a = (i * Math.PI) / 6 + 0.26 + spin; line(g, [c, [c[0] + Math.cos(a) * (R - 18), c[1] + Math.sin(a) * (R - 18)]], 3, "#a9b0bd"); }
    { const a = spin + 0.9; disc(g, c[0] + Math.cos(a) * (R - 26), c[1] + Math.sin(a) * (R - 26), 6, "#ff8a2a", 4); } // a reflector, so the turning shows
    disc(g, c[0], c[1], 14, "#c9ced8", 8);
  };
  const guard = (c: P, a0: number, a1: number) => { for (const [w, col] of [[22, INK], [11, "#f2b52c"]] as const) { g.beginPath(); g.arc(c[0], c[1], R + 13, a0, a1); ink(g, w, col); } };
  const tube = (a: P, b: P, w = 15) => { line(g, [a, b], w + 12); line(g, [a, b], w, "#f0ac22"); line(g, [[a[0] - 2, a[1] - 3], [b[0] - 2, b[1] - 3]], w * 0.22, "#ffdc7a"); };
  const bb: P = [138, -114], seat: P = [98, -258], headT: P = [238, -282], headB: P = [250, -232];
  wheel(B); wheel(F);
  guard(B, Math.PI * 1.02, Math.PI * 1.72); guard(F, Math.PI * 1.3, Math.PI * 1.92);
  tube(B, bb, 10); tube(B, seat, 10);                 // rear triangle
  tube(seat, bb); tube(bb, headB); tube(seat, headT);  // the diamond
  tube(headB, F, 11);                                  // fork
  tube(headT, headB, 19);
  disc(g, bb[0], bb[1], 26, "#c9ced8", 9); { const q: P = [bb[0] + Math.cos(crank) * 38, bb[1] + Math.sin(crank) * 38]; line(g, [bb, q], 14); line(g, [[q[0] - 16, q[1] + 2], [q[0] + 18, q[1]]], 16); }
  line(g, [seat, [92, -292]], 17); line(g, [seat, [92, -290]], 7, "#c9ced8");
  solid(g, () => { g.beginPath(); g.moveTo(46, -302); g.bezierCurveTo(70, -322, 134, -320, 140, -296); g.bezierCurveTo(110, -282, 80, -290, 46, -302); }, "#7a4427", 9);
  // handlebar: stem up from the head tube, bar sweeping back to her hand
  const bars = () => { g.beginPath(); g.moveTo(...headT); g.lineTo(232, -340); g.bezierCurveTo(226, -374, 196, -358, bar[0] - 10, bar[1]); };
  bars(); ink(g, 21); bars(); ink(g, 9, "#d9dde6");
  line(g, [[bar[0] - 16, bar[1]], [bar[0] + 34, bar[1] + 4]], 27); line(g, [[bar[0] - 12, bar[1]], [bar[0] + 30, bar[1] + 4]], 15, "#6a3b24");
  // wicker basket on the front, with a baguette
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

export const softSmile = (g: G, x: number, y: number, w: number) => { g.beginPath(); g.moveTo(x - w, y - 4); g.quadraticCurveTo(x, y + w * 0.62, x + w, y - 7); ink(g, 8); };
// hair colours: dark, grey, white (and their highlights)
export const HAIR = ["#2a2130", "#a7a9b4", "#f3f0ea"], HAIR_HI = ["#6a5a7c", "#dcdee6", "#ffffff"];
