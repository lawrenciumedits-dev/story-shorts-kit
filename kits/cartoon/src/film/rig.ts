// The acting rig: every part of the approved characters that can act is a number. Same units and drawing as cine/figures.ts:
// origin = floor between the feet, y negative = up, authored facing right (mirror flips the whole drawing).
import { G, P, INK, shoe, line, disc, ink, solid, inside, eye, bigSmile, softSmile } from "../cine/figures";

export type Face = {
  eyes?: "dot" | "sly" | "happy" | "tired" | "closed"; lid?: number; wide?: number; gaze?: number; gy?: number; // lid 0 open .. 1 shut
  turn?: number; brow?: number; sad?: number;       // turn 0 = three-quarter .. 1 = to us; sad 0..1 lifts the inner brows
  mouth?: "big" | "laugh" | "soft" | "smirk" | "flat" | "o" | "sad"; open?: number; talk?: number; // talk > 0 overrides the mouth
  mad?: number; sweat?: number; wink?: number; hat?: boolean; hair?: 0 | 1 | 2;
};
export type Hand = "fist" | "open" | "none" | "flat"; // flat: fingers together, seen from the side (clapping)
export type Foot = [number, number, number?]; // x, y, turn in degrees
export const R = Math.PI / 180;
/** elbow of a two-bone limb; `side` = which way it bends */
export const elbow = (s: P, h: P, a: number, b: number, side: 1 | -1): P => {
  const dx = h[0] - s[0], dy = h[1] - s[1], d = Math.max(Math.abs(a - b) + 1, Math.min(Math.hypot(dx, dy), a + b - 0.5));
  const k = Math.acos(Math.max(-1, Math.min(1, (a * a + d * d - b * b) / (2 * a * d)))), t = Math.atan2(dy, dx) + side * k;
  return [s[0] + Math.cos(t) * a, s[1] + Math.sin(t) * a];
};
/** a hand can never be further from the shoulder than the arm is long */
export const reach = (s: P, h: P, max: number): P => { const dx = h[0] - s[0], dy = h[1] - s[1], d = Math.hypot(dx, dy); return d <= max ? h : [s[0] + (dx / d) * max, s[1] + (dy / d) * max]; };
const rot = (p: P, c: P, a: number): P => { const x = p[0] - c[0], y = p[1] - c[1]; return [c[0] + x * Math.cos(a) - y * Math.sin(a), c[1] + x * Math.sin(a) + y * Math.cos(a)]; };
/** the upper body leans, breathes and shifts about the hip at (0, y0); feet stay where they are */
export const frame = (p: { lean?: number; breath?: number; hip?: P }, y0: number) => {
  const a = (p.lean ?? 0) * R, b = p.breath ?? 0, sx = 1 - b * 0.5, sy = 1 + b, [hx, hy] = p.hip ?? [0, 0];
  return {
    on: (g: G) => { g.translate(hx, hy + y0); g.rotate(a); g.scale(sx, sy); g.translate(0, -y0); },
    out: (q: P): P => { const r = rot([q[0] * sx, (q[1] - y0) * sy], [0, 0], a); return [r[0] + hx, r[1] + hy + y0]; },
    inv: (q: P): P => { const r = rot([q[0] - hx, q[1] - hy - y0], [0, 0], -a); return [r[0] / sx, r[1] / sy + y0]; },
  };
};
// ---------------------------------------------------------------- faces
export const oneEye = (g: G, x: number, y: number, rx: number, ry: number, p: Face) => {
  const e = p.eyes ?? "dot", lid = p.lid ?? 0;
  if (e !== "happy" && (lid >= 0.8 || e === "closed")) { line(g, [[x - rx - 4, y + 3], [x, y + 10], [x + rx + 4, y + 3]], 8); return; }
  if (e === "happy") { g.beginPath(); g.moveTo(x - rx - 4, y + 7); g.quadraticCurveTo(x, y - 17, x + rx + 4, y + 7); ink(g, 9); return; }
  if (e === "sly") {
    const X = rx * 1.62, Y = ry * 1.27, top = y - Y * (0.42 - lid * 0.7), path = () => { g.beginPath(); g.ellipse(x, y, X, Y, 0, 0, Math.PI * 2); };
    inside(g, () => { g.beginPath(); g.rect(x - 60, top, 120, 90); }, () => {
      path(); g.fillStyle = "#ffffff"; g.fill();
      inside(g, path, () => { const q = x + (p.gaze ?? 0) * X * 0.5; disc(g, q, y + 3 + (p.gy ?? 0) * 5, X * 0.56, INK, 0, Y * 0.62); disc(g, q - 3, y - 2 + (p.gy ?? 0) * 5, 3.2, "#ffffff"); });
      path(); ink(g, 6);
    });
    const half = X * Math.sqrt(Math.max(0, 1 - ((top - y) / Y) ** 2)); line(g, [[x - half - 4, top + 1], [x + half + 4, top + 1]], 9); return;
  }
  const gx = (p.gaze ?? 0) * 7, gy = (p.gy ?? 0) * 7;
  if (e === "tired" || lid > 0.25) { // upper lid half way down
    const cut = e === "tired" ? Math.max(0.42, lid) : lid;
    const top = y + gy - ry + 2 * ry * cut * 0.95;
    inside(g, () => { g.beginPath(); g.rect(x - 40, top, 80, 80); }, () => eye(g, x + gx, y + gy, rx, ry));
    line(g, [[x - rx - 8, top + 2], [x, top - 2], [x + rx + 8, top + 3]], 8);
    if (e === "tired") line(g, [[x - rx - 1, y + ry + 8], [x, y + ry + 14], [x + rx + 1, y + ry + 9]], 4, "#a79db4");
    return;
  }
  const k = 1 + 0.38 * (p.wide ?? 0);
  if ((p.wide ?? 0) > 0.55) { disc(g, x, y, rx * 1.75, "#ffffff", 6, ry * 1.55); disc(g, x + gx, y + gy, rx * 0.72, INK, 0, ry * 0.66); disc(g, x + gx - 3, y + gy - 4, 3.4, "#ffffff"); return; }
  eye(g, x + gx, y + gy, rx * k, ry * k);
};
export const mouth = (g: G, x: number, y: number, p: Face, big: number) => {
  const m = p.mouth ?? "soft", o = p.open ?? 1, t = p.talk ?? 0;
  if (t > 0) { const w = big * (0.62 + 0.3 * t), h = 16 + 40 * t; if (p.sad || p.mad || p.eyes === "tired") disc(g, x, y + 10, w * 0.6, "#4e1822", 8, h * 0.45); else bigSmile(g, x, y + 2, w, h); return; }
  if (m === "big" || m === "laugh") bigSmile(g, x, y, big * (0.9 + 0.1 * o), (m === "laugh" ? 50 : 42) * o);
  else if (m === "soft") softSmile(g, x, y + 4, big * 0.8 * o);
  else if (m === "smirk") { g.beginPath(); g.moveTo(x - 32, y + 6); g.bezierCurveTo(x - 12, y + 24, x + 18, y + 20, x + 40, y - 8); ink(g, 9); line(g, [[x + 33, y - 14], [x + 43, y - 10], [x + 47, y - 1]], 6); }
  else if (m === "flat") line(g, [[x - 24, y + 10], [x + 2, y + 8], [x + 26, y + 10]], 8);
  else if (m === "sad") { g.beginPath(); g.moveTo(x - 25, y + 17); g.quadraticCurveTo(x, y - 3, x + 25, y + 17); ink(g, 8); }
  else disc(g, x, y + 12, 17 * o, "#4e1822", 8, 20 * o);
};
export const sweat = (g: G, x: number, y: number, k: number) => { if (k <= 0) return; const yy = y + 46 * k; g.save(); g.globalAlpha *= Math.min(1, 4 * k, 4 * (1 - k) + 0.02); solid(g, () => { g.beginPath(); g.moveTo(x, yy - 24); g.quadraticCurveTo(x + 17, yy + 4, x, yy + 10); g.quadraticCurveTo(x - 17, yy + 4, x, yy - 24); g.closePath(); }, "#9fdcff", 7); g.restore(); };

export const legTo = (g: G, hip: P, ft: Foot, len: number, col: string, hi: string) => {
  const ank: P = [ft[0] - 4, ft[1] - 26]; line(g, [hip, elbow(hip, ank, len / 2 + 1, len / 2 + 1, -1), ank], 25);
  g.save(); g.translate(ft[0], ft[1]); g.rotate((ft[2] ?? 0) * R); shoe(g, 0, col, hi); g.restore();
};

