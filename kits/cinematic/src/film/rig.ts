// The acting rig: every part of the approved characters that can act is a number. Same units and drawing as cine/figures.ts:
// origin = floor between the feet, y negative = up, authored facing right (mirror flips the whole drawing).
import { G, P, INK, OL, arm, fist, openHand, shoe, line, disc, ink, poly, smooth, solid, inside, grad, head, ear, eye, bigSmile, softSmile,
  HAIR, HAIR_HI } from "../cine/figures";

export type Face = {
  eyes?: "dot" | "sly" | "happy" | "tired" | "closed"; lid?: number; wide?: number; gaze?: number; gy?: number; // lid 0 open .. 1 shut
  turn?: number; brow?: number; sad?: number;       // turn 0 = three-quarter .. 1 = to us; sad 0..1 lifts the inner brows
  mouth?: "big" | "laugh" | "soft" | "smirk" | "flat" | "o" | "sad" | "tongue"; open?: number; talk?: number; // talk > 0 overrides the mouth
  sweat?: number; hat?: boolean; hair?: 0 | 1 | 2;
};
export type Hold = "money" | "ticket" | "tape" | "phone" | "watch" | "gun" | "grenade" | "cup" | "book" | "icam" | "photo" | "lemon" | "bag" | "cash" | "remote" | "brush" | "paper" | "handset" | "keys" | "mug" | "ropegrip" | "slate" | "chalk";
export type PhotoKind = "blank" | "wall" | "last";
export type Hand = "fist" | "open";
export type Foot = [number, number, number?]; // x, y, turn in degrees
export type Pose = Face & {
  kind: "per"; mirror?: boolean; v?: number;
  lean?: number; tilt?: number; hx?: number; hy?: number; breath?: number; hip?: P; feet?: [Foot, Foot]; legs?: boolean;
  near?: P; far?: P; nearHand?: Hand; farHand?: Hand; nearAng?: number; farAng?: number; holdNear?: Hold; holdFar?: Hold; fingers?: number; fan?: number; cord?: P; rope?: P; // cord: where the phone cord ends; rope: from the seat up to the beam
  cal?: number; calTilt?: number;                   // calendar hidden behind the back: 0 .. 1 swung into view
  // shine 0..1 wet face, red 0..1 sore eyes, gone = head not there; camDir 1 = lens points away from him, -1 = at him; farBack = far hand behind the body
  shine?: number; red?: number; gone?: boolean; camDir?: 1 | -1; farBack?: boolean; pic?: PhotoKind;
  // LEFT and RIGHT are the character's OWN hands and stay so when the drawing is mirrored.
  medal?: 0 | 1 | 2; medalY?: number; hatUp?: number; hatHand?: number; // 1 gold, 2 silver; medalY > 0 = still coming down; hatHand 0..1 far hand goes to the brim, hatUp 0..1 the hat is tipped
  long?: number; longFar?: number; tag?: string; headset?: boolean; slate?: string; // name tag on her jacket; pilot headset; words on a board he holds
  who?: string; L?: P; R?: P; handL?: Hand | "point"; handR?: Hand | "point"; holdL?: Hold; holdR?: Hold; angL?: number; angR?: number; aim?: number; hurt?: "bandage" | "glove"; bendL?: 1 | -1; bendR?: 1 | -1;
  cane?: boolean; caneTip?: P; spin?: number; pedal?: number; kick?: number; back?: boolean; bend?: 1 | -1;
};
type Box = [number, number, number, number];
export const BOX: Record<Pose["kind"], Box> = { per: [-440, -1190, 560, 30] };
const R = Math.PI / 180;
/** elbow of a two-bone limb; `side` = which way it bends */
export const elbow = (s: P, h: P, a: number, b: number, side: 1 | -1): P => {
  const dx = h[0] - s[0], dy = h[1] - s[1], d = Math.max(Math.abs(a - b) + 1, Math.min(Math.hypot(dx, dy), a + b - 0.5));
  const k = Math.acos(Math.max(-1, Math.min(1, (a * a + d * d - b * b) / (2 * a * d)))), t = Math.atan2(dy, dx) + side * k;
  return [s[0] + Math.cos(t) * a, s[1] + Math.sin(t) * a];
};
/** a hand can never be further from the shoulder than the arm is long */
export const reach = (s: P, h: P, max: number): P => { const dx = h[0] - s[0], dy = h[1] - s[1], d = Math.hypot(dx, dy); return d <= max ? h : [s[0] + (dx / d) * max, s[1] + (dy / d) * max]; };
export const rot = (p: P, c: P, a: number): P => { const x = p[0] - c[0], y = p[1] - c[1]; return [c[0] + x * Math.cos(a) - y * Math.sin(a), c[1] + x * Math.sin(a) + y * Math.cos(a)]; };
/** the upper body leans, breathes and shifts about the hip at (0, y0); feet stay where they are */
export const frame = (p: Pose, y0: number) => {
  const a = (p.lean ?? 0) * R, b = p.breath ?? 0, sx = 1 - b * 0.5, sy = 1 + b, [hx, hy] = p.hip ?? [0, 0];
  return {
    on: (g: G) => { g.translate(hx, hy + y0); g.rotate(a); g.scale(sx, sy); g.translate(0, -y0); },
    out: (q: P): P => { const r = rot([q[0] * sx, (q[1] - y0) * sy], [0, 0], a); return [r[0] + hx, r[1] + hy + y0]; },
    inv: (q: P): P => { const r = rot([q[0] - hx, q[1] - hy - y0], [0, 0], -a); return [r[0] / sx, r[1] / sy + y0]; },
  };
};
/** where the head ends up, in unmirrored figure units, and its radius */
/** cast.ts plugs the new people in here */
export const EXT: { draw?: (g: G, p: Pose) => void; head?: (p: Pose) => { c: P; r: number } } = {};
export const headOf = (p: Pose): { c: P; r: number } => EXT.head!(p);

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
  if (t > 0) { const w = big * (0.62 + 0.3 * t), h = 16 + 40 * t; if (p.sad) disc(g, x, y + 10, w * 0.6, "#4e1822", 8, h * 0.45); else bigSmile(g, x, y + 2, w, h); return; }
  if (m === "big" || m === "laugh") bigSmile(g, x, y, big * (0.9 + 0.1 * o), (m === "laugh" ? 50 : 42) * o);
  else if (m === "soft") softSmile(g, x, y + 4, big * 0.8 * o);
  else if (m === "smirk") { g.beginPath(); g.moveTo(x - 32, y + 6); g.bezierCurveTo(x - 12, y + 24, x + 18, y + 20, x + 40, y - 8); ink(g, 9); line(g, [[x + 33, y - 14], [x + 43, y - 10], [x + 47, y - 1]], 6); }
  else if (m === "tongue") { disc(g, x + 18, y + 20, 14, "#f0788a", 7, 16); line(g, [[x - 24, y + 8], [x + 2, y + 7], [x + 36, y + 6]], 8); }
  else if (m === "flat") line(g, [[x - 24, y + 10], [x + 2, y + 8], [x + 26, y + 10]], 8);
  else if (m === "sad") { g.beginPath(); g.moveTo(x - 25, y + 17); g.quadraticCurveTo(x, y - 3, x + 25, y + 17); ink(g, 8); }
  else disc(g, x, y + 12, 17 * o, "#4e1822", 8, 20 * o);
};
export const sweat = (g: G, x: number, y: number, k: number) => { if (k <= 0) return; const yy = y + 46 * k; g.save(); g.globalAlpha *= Math.min(1, 4 * k, 4 * (1 - k) + 0.02); solid(g, () => { g.beginPath(); g.moveTo(x, yy - 24); g.quadraticCurveTo(x + 17, yy + 4, x, yy + 10); g.quadraticCurveTo(x - 17, yy + 4, x, yy - 24); g.closePath(); }, "#9fdcff", 7); g.restore(); };

const manFace = (g: G, p: Pose) => {
  const hair = p.hair ?? 0, hc = HAIR[hair], hh = HAIR_HI[hair], cx = 22, cy = -784, r = 128, u = p.turn ?? 0, f = cx - 30 * u, b = -9 * (p.brow ?? 0), wrinkle = "#8b7f92";
  head(g, cx, cy, r);
  oneEye(g, f + 32, cy + 6, 13, 18, p); oneEye(g, f + 92, cy + 4, 10.5 * (1 + 0.2 * u), 17, p);
  const sad = 11 * (p.sad ?? (p.mouth === "sad" ? 0.8 : 0)), sly = p.eyes === "sly" ? 8 : 0, bc = hair === 2 ? "#d9d5e0" : INK;
  for (const [w, c] of (hair === 2 ? [[15, INK], [8, bc]] : [[10, bc]]) as [number, string][]) {
    line(g, [[f + 10, cy - 34 + b + sly + sad * 0.8], [f + 32, cy - 44 + b + sly], [f + 54, cy - 35 + b + sly * 1.3 - sad]], w, c);
    line(g, [[f + 78, cy - 31 + b * 0.35 - sad], [f + 93, cy - 40 + b * 0.45], [f + 107, cy - 30 + b * 0.35 + sad * 0.5]], w * 0.95, c);
  }
  line(g, [[f + 72, cy + 20], [f + 86 - 3 * u, cy + 35], [f + 68, cy + 39]], 6, "#6d6578");
  if (hair === 2) {
    line(g, [[f + 16, cy + 46], [f + 8, cy + 66], [f + 12, cy + 86]], 4, wrinkle); line(g, [[f + 2, cy + 2], [f - 12, cy + 8]], 4, wrinkle); line(g, [[f + 1, cy + 11], [f - 10, cy + 18]], 4, wrinkle);
    for (const [dx, dy] of [[24, -58], [30, -68]]) line(g, [[cx + dx, cy + dy + b * 0.4], [cx + dx + 30, cy + dy - 5 + b * 0.4], [cx + dx + 58, cy + dy + b * 0.4]], 4, wrinkle);
  } else if (hair === 1) line(g, [[f + 2, cy + 4], [f - 9, cy + 9]], 4, wrinkle);
  mouth(g, f + 55, cy + 62, p, 36);
  disc(g, f + 14, cy + 48, 19, "rgba(236,120,120,0.28)", 0, 12);
  const hp = () => smooth(g, [[cx - 94, cy + 46], [cx - 130, cy - 20], [cx - 112, cy - 92], [cx - 52, cy - 140], [cx + 24, cy - 148], [cx + 90, cy - 122], [cx + 126, cy - 66],
    [cx + 108, cy - 58], [cx + 66, cy - 82], [cx + 10, cy - 76], [cx - 30, cy - 66], [cx - 40, cy - 30], [cx - 36, cy + 8], [cx - 50, cy - 14], [cx - 72, cy - 12], [cx - 78, cy + 30]]);
  solid(g, hp, grad(g, cx - 60, cy - 140, cx + 40, cy - 30, [[0, hh], [0.35, hc], [1, hc]]), OL);
  line(g, [[cx - 30, cy - 70], [cx - 40, cy - 106], [cx - 32, cy - 132]], 7);
  line(g, [[cx - 10, cy - 116], [cx + 42, cy - 122], [cx + 88, cy - 96]], 9, hh); line(g, [[cx - 100, cy - 48], [cx - 86, cy - 92], [cx - 58, cy - 112]], 8, hh);
  ear(g, cx - 64 - 6 * u, cy + 16, 24);
  sweat(g, cx - 14, cy - 40, p.sweat ?? 0);
};
const partyHat = (g: G) => {
  const hat = () => { g.beginPath(); g.moveTo(-6, -648); g.quadraticCurveTo(42, -622, 90, -626); g.lineTo(78, -748); g.closePath(); };
  hat(); ink(g, 18); hat(); g.fillStyle = "#2f8fe0"; g.fill();
  g.save(); hat(); g.clip(); for (let i = 0; i < 4; i++) line(g, [[-20, -640 - i * 36], [110, -610 - i * 36]], 14, "#ffd23c"); g.restore();
  hat(); ink(g, 8); disc(g, 79, -756, 19, "#ff5d73", 8); disc(g, 73, -762, 5, "#ffc2cb");
};
const jFace = (g: G, p: Pose) => {
  const cx = 12, cy = -532, r = 116, GH = "#ffffff", GD = "#cdc8d6", u = p.turn ?? 0, f = cx - 25 * u, b = -8 * (p.brow ?? 0);
  const bun = () => { solid(g, () => { g.beginPath(); g.ellipse(cx - 46, cy - 122, 52, 46, -0.2, 0, Math.PI * 2); }, grad(g, 0, cy - 165, 0, cy - 80, [[0, GH], [1, GD]]), 11); g.beginPath(); g.arc(cx - 46, cy - 120, 26, 3.6, 5.6); ink(g, 6, GD); };
  bun(); head(g, cx, cy, r);
  const ex = f + 26, fx = f + 86 + 3 * u;
  oneEye(g, ex, cy + 2, 12, 16, p); oneEye(g, fx - 2, cy, 10 + 2 * u, 15, p);
  const sad = 12 * (p.sad ?? 0);
  for (const [x0, x1, y, s] of [[f + 9, f + 43, cy - 46 + b, 1], [f + 74, f + 101 + 4 * u, cy - 47 + b, -1]]) { g.beginPath(); g.moveTo(x0, y + (s > 0 ? sad : -sad) * 0.6); g.quadraticCurveTo((x0 + x1) / 2, y - 17, x1, y - 1 + (s > 0 ? -sad : sad) * 0.6); ink(g, 8, "#9a95a6"); }
  for (const [x, rx] of [[ex, 33], [fx, 23 + 7 * u]] as const) { g.beginPath(); g.ellipse(x, cy + 2, rx, 33, 0, 0, Math.PI * 2); g.fillStyle = "rgba(190,225,255,0.13)"; g.fill(); ink(g, 8); g.beginPath(); g.arc(x, cy + 2, rx * 0.68, 3.5, 4.3); ink(g, 5, "#ffffff"); }
  line(g, [[f + 58, cy - 4], [f + 63, cy - 8]], 7); line(g, [[f - 7, cy - 2], [cx - 44, cy + 4]], 7);
  mouth(g, f + 51, cy + 61, p, 31);
  disc(g, f + 2, cy + 46, 22, "rgba(238,110,120,0.4)", 0, 14); disc(g, f + 96, cy + 42, 10 + 7 * u, "rgba(238,110,120,0.4)", 0, 12);
  solid(g, () => smooth(g, [[cx - 84, cy + 60], [cx - 118, cy], [cx - 104, cy - 76], [cx - 48, cy - 122], [cx + 28, cy - 126], [cx + 88, cy - 98], [cx + 114, cy - 44],
    [cx + 98, cy - 46], [cx + 58, cy - 76], [cx + 30, cy - 90], [cx + 12, cy - 62], [cx - 30, cy - 46], [cx - 46, cy - 8], [cx - 56, cy - 10], [cx - 72, cy + 12]]), grad(g, cx - 30, cy - 130, cx + 10, cy, [[0, GH], [1, GD]]), 11);
  line(g, [[cx - 14, cy - 104], [cx - 52, cy - 86], [cx - 82, cy - 40]], 7, GD); line(g, [[cx + 40, cy - 108], [cx + 76, cy - 90], [cx + 94, cy - 66]], 7, GD);
  ear(g, cx - 60 - 4 * u, cy + 20, 21); disc(g, cx - 60 - 4 * u, cy + 44, 8, "#f0c64e", 4);
  if (p.hat) partyHat(g);
};

// ---------------------------------------------------------------- hands and what they hold
/** fan of banknotes that flutters in the breeze; the corners meet in the fist */
const notes = (g: G, x: number, y: number, t: number, len = 122, h = 62) => {
  [-122, -104, -86, -68, -51].forEach((deg, i) => {
    const sway = Math.sin(t * 7.3 - i * 0.75) * 2.6 + Math.sin(t * 12.1 + i * 1.9) * 1.1, curl = Math.sin(t * 9.4 - i * 0.9) * 7 + Math.sin(t * 15 + i) * 2.5;
    g.save(); g.translate(x, y); g.rotate((deg + sway) * R);
    const path = () => { g.beginPath(); g.moveTo(-14, -h / 2); g.quadraticCurveTo(len * 0.5, -h / 2, len - 16, -h / 2 + curl); g.lineTo(len - 16, h / 2 + curl); g.quadraticCurveTo(len * 0.5, h / 2, -14, h / 2); g.closePath(); };
    solid(g, path, grad(g, 0, -h / 2, len, h / 2, [[0, "#6fbd6a"], [0.55, "#9bdc8c"], [1, "#7cc873"]]), 8, () => {
      g.strokeStyle = "#e4f7d6"; g.lineWidth = 4; g.beginPath(); g.moveTo(-2, -h / 2 + 10); g.quadraticCurveTo(len * 0.5, -h / 2 + 10, len - 27, -h / 2 + 10 + curl * 0.85); g.lineTo(len - 27, h / 2 - 10 + curl * 0.85); g.quadraticCurveTo(len * 0.5, h / 2 - 10, -2, h / 2 - 10); g.stroke();
      disc(g, len * 0.62, curl * 0.45, h * 0.28, "#58a85a"); g.fillStyle = "#eefbe0"; g.font = `900 ${Math.round(h * 0.4)}px Arial Black, Arial`; g.textAlign = "center"; g.textBaseline = "middle"; if (i === 4) g.fillText("F", len * 0.62, 2 + curl * 0.45);
    });
    g.restore();
  });
};
export const held = (g: G, h: Hold | undefined, x: number, y: number, p: Pose) => {
  if (h === "money") notes(g, x, y, p.fan ?? 0);
  else if (h === "ticket") {
    g.save(); g.translate(x + 82, y - 34); g.rotate(-0.16 + 0.03 * Math.sin((p.fan ?? 0) * 3));
    const t = () => { g.beginPath(); g.roundRect(-92, -52, 184, 104, 14); };
    t(); ink(g, 20); t(); g.fillStyle = "#ffb627"; g.fill(); ink(g, 6); g.strokeStyle = "#7a2d12"; g.lineWidth = 5; g.strokeRect(-70, -36, 140, 72);
    g.fillStyle = "#5c1f0a"; g.font = "900 32px Arial Black, Arial"; g.textAlign = "center"; g.textBaseline = "middle"; g.save(); if (p.mirror) g.scale(-1, 1); g.fillText("TICKET", 0, 2); g.restore(); g.restore();
  } else if (h === "phone") { // handset held round the middle: both ends point at the face (+x), the handle bows away from it; top end = ear, bottom end = mouth
    const a = p.fan ?? -0.7;
    if (p.cord) { // curly cord from the mouth end down to the telephone
      const m: P = [x + 30 * Math.cos(a) - 100 * Math.sin(a), y + 30 * Math.sin(a) + 100 * Math.cos(a)], c: P = [(m[0] + p.cord[0]) / 2 + 50, Math.max(m[1], p.cord[1]) + 20], pts: P[] = [];
      for (let i = 0; i <= 160; i++) { const u = i / 160, w = 11 * Math.min(1, 12 * u, 12 * (1 - u)); pts.push([(1 - u) ** 2 * m[0] + 2 * u * (1 - u) * c[0] + u * u * p.cord[0] + w * Math.cos(u * 82), (1 - u) ** 2 * m[1] + 2 * u * (1 - u) * c[1] + u * u * p.cord[1] + w * Math.sin(u * 82)]); }
      line(g, pts, 15); line(g, pts, 7, "#c8100c");
    }
    g.save(); g.translate(x, y); g.rotate(a);
    const hs = () => { g.beginPath(); g.moveTo(26, -84); g.bezierCurveTo(-13, -50, -13, 50, 26, 84); };
    hs(); ink(g, 42); hs(); ink(g, 25, "#b3261e"); g.save(); g.translate(-4, -2); hs(); ink(g, 5, "#e8685c"); g.restore();
    for (const s of [-1, 1]) { disc(g, 34, s * 86, 30, "#b3261e", 9, 22, -s * 0.5); disc(g, 41, s * 86, 10, "#7d1510", 0, 14, -s * 0.5); }
    g.restore();
  } else if (h === "grenade") { // an old stick grenade, drawn like a toy
    g.save(); g.translate(x, y); g.rotate(0.25); solid(g, () => { g.beginPath(); g.roundRect(-10, -66, 20, 96, 6); }, "#b9773c", 9);
    solid(g, () => { g.beginPath(); g.roundRect(-31, -150, 62, 88, 12); }, grad(g, -31, 0, 31, 0, [[0, "#8fa05c"], [0.4, "#66783c"], [1, "#424f26"]]), 11); line(g, [[-26, -132], [26, -132]], 6, "#424f26"); line(g, [[-26, -80], [26, -80]], 6, "#424f26");
    line(g, [[0, -62], [9, -100], [-6, -122]], 5, INK); const f = p.fan ?? 0; for (let i = 0; i < 6; i++) { const a = -1.57 + (i - 2.5) * 0.5 + Math.sin(f * 40 + i) * 0.2, L = 24 + 22 * Math.abs(Math.sin(f * 31 + i * 2)); for (const [w, c] of [[13, INK], [6, i % 2 ? "#ffd23c" : "#ff8a1e"]] as const) line(g, [[Math.cos(a) * 14, -156 + Math.sin(a) * 14], [Math.cos(a) * L, -156 + Math.sin(a) * L]], w, c); } g.restore();
  } else if (h === "cup") {
    g.save(); g.translate(x, y - 14); for (const s of [-1, 1]) { g.beginPath(); g.ellipse(s * 46, -76, 20, 26, 0, 0, 6.3); ink(g, 19); g.beginPath(); g.ellipse(s * 46, -76, 20, 26, 0, 0, 6.3); ink(g, 8, "#f0b93a"); }
    solid(g, () => smooth(g, [[-48, -122], [48, -122], [42, -62], [12, -30], [10, 0], [32, 14], [-32, 14], [-10, 0], [-12, -30], [-42, -62]]), grad(g, -48, 0, 48, 0, [[0, "#fff0a8"], [0.4, "#f5c13c"], [1, "#b57a10"]]), 11); disc(g, 0, -120, 47, "#a8720e", 8, 9); line(g, [[-28, -96], [-25, -66]], 7, "#fff8d8"); g.restore();
  } else if (h === "book") {
    g.save(); g.translate(x + 6, y - 30); for (const s of [-1, 1]) solid(g, () => poly(g, [[0, -40], [s * 78, -58], [s * 78, 30], [0, 46]], null, 0), s < 0 ? "#fffaf0" : "#efe6d2", 9, () => { for (let i = 0; i < 4; i++) line(g, [[s * 12, -24 + i * 16], [s * 64, -36 + i * 17]], 4, "#9a92a8"); }); g.restore();
  } else if (h === "watch") { // pocket watch on a chain
    line(g, [[x - 50, y + 46], [x - 30, y + 60], [x - 4, y + 10]], 9); line(g, [[x - 50, y + 46], [x - 30, y + 60], [x - 4, y + 10]], 4, "#f7d060");
    disc(g, x + 8, y - 42, 33, "#f7d060", 9); disc(g, x + 8, y - 42, 23, "#fffdf2", 4); const a = (p.fan ?? 0) * 6; line(g, [[x + 8, y - 42], [x + 8 + Math.sin(a) * 17, y - 42 - Math.cos(a) * 17]], 5); line(g, [[x + 8, y - 42], [x + 17, y - 38]], 5);
  }
};
export const hand = (g: G, at: P, ang: number, r: number, p: Pose, h?: Hold, kind: Hand = "fist", fingers = 0) => {
  held(g, h, at[0], at[1], p);
  if (fingers > 0) { // raised fingers of a black glove, edged so they read on anything
    const n = Math.ceil(fingers), pts: P[] = [];
    for (let i = 0; i < n; i++) { const grow = Math.min(1, fingers - i), a = -Math.PI / 2 + (i - (n - 1) / 2) * 0.5; pts.push([at[0] + Math.cos(a) * (22 + 66 * grow), at[1] + Math.sin(a) * (22 + 66 * grow)]); }
    for (const [w, c] of [[37, "#fbfaf6"], [26, INK]] as const) { for (const e of pts) line(g, [at, e], w, c); disc(g, at[0], at[1], r + (w - 26) / 2 + 2, c); }
    g.beginPath(); g.arc(at[0] - 4, at[1] - 4, r * 0.55, Math.PI * 1.05, Math.PI * 1.6); ink(g, 4, "rgba(150,140,175,0.65)"); return;
  }
  if (kind === "open") { openHand(g, at[0], at[1], ang, r * 0.95); return; }
  fist(g, at[0], at[1], ang, r);
  if (h) for (const k of [0, 1, 2]) disc(g, at[0] + 16 - k * 4, at[1] - 16 + k * 15, r * 0.37, INK); // fingers closed round it
};
export const legTo = (g: G, hip: P, ft: Foot, len: number, col: string, hi: string) => {
  const ank: P = [ft[0] - 4, ft[1] - 26]; line(g, [hip, elbow(hip, ank, len / 2 + 1, len / 2 + 1, -1), ank], 25);
  g.save(); g.translate(ft[0], ft[1]); g.rotate((ft[2] ?? 0) * R); shoe(g, 0, col, hi); g.restore();
};

export const drawPose = (g: G, p: Pose) => { EXT.draw!(g, p); };
