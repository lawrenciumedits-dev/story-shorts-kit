// The people. Our own designs, no likeness of anyone real. ONE entry in LOOKS per character; pick it with pose.who.
// HANDS: L and R are the character's OWN left and right hand. Drawn facing right (viewer's right) the nearest hand is the RIGHT one; mirrored it is the LEFT one.
import { HOLD } from "./things";
import { G, P, INK, OL, arm, fist, openHand, line, disc, ink, poly, smooth, solid, grad, head, ear, HAIR } from "../cine/figures";
import { Pose, Hand, Hold, EXT, elbow, frame, held, legTo, mouth, oneEye, reach, rot, sweat } from "./rig";
void HAIR;
const R = Math.PI / 180, HIP = -320;
type Look = {
  col: string; hi: string; dk: string; sleeve?: [string, string, string]; // shirt colour, light, dark
  k: number; belly?: number;                 // body width, extra belly
  trousers?: string; shoe?: [string, string]; head?: number; brow?: string; browW?: number; mouthY?: number; // mouthY 82 under a moustache
  coat?: (g: G, p: Pose) => void;            // painted inside the torso outline
  over?: (g: G, p: Pose) => void;            // on top of the torso: collar, scarf, name tag
  hair?: (g: G, cx: number, cy: number, p: Pose) => void; front?: (g: G, cx: number, cy: number, f: number, p: Pose) => void; // front = moustache, glasses (over the face)
  back?: (g: G, cx: number, cy: number, p: Pose) => void; ear?: boolean; blush?: string;
};
const CX = 22, CY = -784;

// ------------------------------------------------------------------ shared hair and clothes
const shortHair = (g: G, cx: number, cy: number, c: string, h: string) => {
  solid(g, () => smooth(g, [[cx - 92, cy + 44], [cx - 130, cy - 20], [cx - 112, cy - 92], [cx - 52, cy - 138], [cx + 24, cy - 146], [cx + 90, cy - 120], [cx + 124, cy - 66],
    [cx + 106, cy - 62], [cx + 60, cy - 84], [cx + 6, cy - 78], [cx - 32, cy - 62], [cx - 42, cy - 26], [cx - 40, cy + 8], [cx - 54, cy - 12], [cx - 74, cy - 10], [cx - 80, cy + 30]]), grad(g, cx - 60, cy - 140, cx + 40, cy - 30, [[0, h], [0.35, c], [1, c]]), OL);
};
const buttons = (g: G, x: number, ys: number[], c = "#f0c64e", r = 10) => { for (const y of ys) { disc(g, x, y, r, c, 5); disc(g, x - 3, y - 3, 3, "#fff3bf"); } };

// ------------------------------------------------------------------ the people
/** woman: straight black bob with a heavy fringe */
const bobBack = (g: G, cx: number, cy: number) => solid(g, () => smooth(g, [[cx - 20, cy - 110], [cx - 116, cy - 74], [cx - 146, cy + 10], [cx - 140, cy + 92], [cx - 104, cy + 112], [cx - 40, cy + 104], [cx - 10, cy + 40]]), "#1d1826", OL);
const bob = (g: G, cx: number, cy: number) => {
  solid(g, () => smooth(g, [[cx - 58, cy + 92], [cx - 104, cy + 104], [cx - 138, cy + 60], [cx - 140, cy - 24], [cx - 112, cy - 100], [cx - 48, cy - 144], [cx + 30, cy - 148], [cx + 98, cy - 116], [cx + 134, cy - 50], [cx + 130, cy - 26], [cx + 70, cy - 38], [cx + 10, cy - 38], [cx - 40, cy - 28], [cx - 48, cy + 30]]), grad(g, cx - 60, cy - 150, cx + 40, cy + 60, [[0, "#5d5478"], [0.3, "#2a2338"], [1, "#1a1522"]]), OL);
  for (const l of [[[-112, 50], [-112, -30], [-74, -100]], [[-30, -112], [24, -124], [80, -100]], [[-84, 60], [-86, 0], [-66, -40]]] as P[][]) line(g, l.map(([x, y]) => [cx + x, cy + y] as P), 7, "#8478a8");
};
const crop = (g: G, cx: number, cy: number) => { solid(g, () => smooth(g, [[cx - 84, cy + 34], [cx - 124, cy - 14], [cx - 112, cy - 84], [cx - 54, cy - 130], [cx + 24, cy - 138], [cx + 88, cy - 112], [cx + 116, cy - 62], [cx + 92, cy - 74], [cx + 60, cy - 92], [cx + 36, cy - 78], [cx - 20, cy - 76], [cx - 46, cy - 44], [cx - 50, cy + 4], [cx - 66, cy - 6]]), grad(g, cx, cy - 140, cx, cy, [[0, "#6a5548"], [0.5, "#3a2a24"], [1, "#2a1d1a"]]), OL); };
const placket = (g: G) => { line(g, [[54, -650], [66, -460], [60, -296]], 6); buttons(g, 40, [-520, -450, -380], "#ffffff", 7); line(g, [[-150, -312], [150, -312]], 30, "#2b2633"); };
const collar = (c: string) => (g: G) => { solid(g, () => smooth(g, [[-52, -650], [6, -668], [70, -652], [84, -604], [54, -590], [44, -612], [-10, -600], [-54, -608]]), c, 11); };
export const LOOKS: Record<string, Look> = {
  man: { col: "#4f8fd0", hi: "#a8d0f5", dk: "#2f5f96", k: 1.04, brow: "#2a1d1a", browW: 1.6, shoe: ["#4a4450", "#8d88a0"], coat: placket, over: collar("#e8f1fb"), hair: crop },
  woman: { col: "#d9604c", hi: "#ffa68c", dk: "#a23a2e", k: 0.9, brow: "#1d1826", blush: "rgba(238,110,120,0.45)", ear: false, shoe: ["#2f5d55", "#5f9c90"], over: collar("#fbf2e4"), back: bobBack, hair: bob },
};

/** nobody there: only a dashed line where the head would be */
const gone = (g: G) => { g.save(); g.setLineDash([26, 20]); for (const [w, c] of [[17, INK], [8, "#ffffff"]] as const) { g.beginPath(); g.ellipse(CX, CY, 130, 126, 0, 0, Math.PI * 2); ink(g, w, c); } g.restore(); };
const point = (g: G, x: number, y: number, a: number, r: number) => { line(g, [[x, y], [x + Math.cos(a) * r * 2.7, y + Math.sin(a) * r * 2.7]], r * 0.72); fist(g, x, y, a - 1.5, r); };

const face = (g: G, p: Pose, w: Look) => {
  if (p.gone) { gone(g); return; }
  const cx = CX, cy = CY, r = w.head ?? 128, u = p.turn ?? 0, f = cx - 30 * u, b = -9 * (p.brow ?? 0);
  w.back?.(g, cx, cy, p);
  head(g, cx, cy, r);
  oneEye(g, f + 32, cy + 6, 13, 18, p); oneEye(g, f + 92, cy + 4, 10.5 * (1 + 0.2 * u), 17, p);
  const sad = 11 * (p.sad ?? (p.mouth === "sad" ? 0.8 : 0)), sly = p.eyes === "sly" ? 8 : 0, k = (w.browW ?? 1) * 10, bc = w.brow ?? INK;
  for (const [t, c] of (bc === INK ? [[k, INK]] : [[k + 8, INK], [k, bc]]) as [number, string][]) {
    line(g, [[f + 8, cy - 38 + b + sly + sad * 0.8], [f + 32, cy - 48 + b + sly], [f + 55, cy - 38 + b + sly * 1.3 - sad]], t, c);
    line(g, [[f + 78, cy - 35 + b * 0.8 - sad + sly * 0.6], [f + 93, cy - 44 + b * 0.8], [f + 108, cy - 34 + b * 0.8 + sad * 0.5]], t * 0.95, c);
  }
  line(g, [[f + 72, cy + 18], [f + 86 - 3 * u, cy + 32], [f + 68, cy + 36]], 6, "#6d6578");
  disc(g, f + 8, cy + 48, 19, w.blush ?? "rgba(236,120,120,0.28)", 0, 12);
  mouth(g, f + 55, cy + (w.mouthY ?? 64), p, 36);
  w.front?.(g, cx, cy, f, p);
  w.hair?.(g, cx, cy, p);
  if (w.ear !== false) ear(g, cx - 64 - 6 * u, cy + 16, 24);
  sweat(g, cx - 14, cy - 40, p.sweat ?? 0);
};
const torso = (w: Look) => (g: G) => { const k = w.k, m = (w.belly ?? 0); smooth(g, [[-30 * k, -642], [34 * k, -646], [74 * k, -612], [84 * k + m * 0.5, -520], [78 * k + m * 1.6, -420], [82 * k + m * 0.6, -316], [40, -300], [-40, -298], [-92 * k - m * 0.6, -312], [-90 * k - m, -400], [-82 * k - m * 0.4, -500], [-74 * k, -598]]); };

const person = (g: G, p: Pose) => {
  const w = LOOKS[p.who ?? "man"], F = frame(p, HIP), [fa, fb] = p.feet ?? [[-34, 0], [50, 0]], sh = w.shoe ?? ["#4a2c22", "#8a5b46"], [sc, si, sd] = w.sleeve ?? [w.col, w.hi, w.dk];
  if (p.legs !== false) { legTo(g, F.out([-28, -330]), fa, 304, sh[0], sh[1]); legTo(g, F.out([34, -330]), fb, 304, sh[0], sh[1]); }
  // which hand is nearest to us: his right one, or his left one when he faces left
  const nearIs = p.mirror ? "L" : "R", side = (near: boolean) => { const own = near === (nearIs === "R") ? "R" : "L";
    return own === "R" ? { at: p.R, kind: p.handR, hold: p.holdR, ang: p.angR, bend: p.bendR } : { at: p.L, kind: p.handL, hold: p.holdL, ang: p.angL, bend: p.bendL }; };
  const N = side(true), Q = side(false);
  const sN: P = [-24 * w.k, -596], sF: P = [54 * w.k, -598];
  const hF = reach(sF, F.inv(Q.at ?? [128 * w.k, -376]), 268 * (p.longFar ?? p.long ?? 1)), long = p.long ?? 1, lf = p.longFar ?? long;
  const hN = reach(sN, F.inv(N.at ?? [-104 * w.k, -372]), 272 * long);
  const eN = elbow(sN, hN, 146 * long, 129 * long, N.bend ?? 1), eF = elbow(sF, hF, 136 * lf, 135 * lf, Q.bend ?? 1);
  const drawHand = (h: P, e: P, s: ReturnType<typeof side>, dflt: number) => {
    const own = HOLD[s.hold ?? ""]; if (own) own(g, h[0], h[1], p); else held(g, s.hold as Hold | undefined, h[0], h[1], p);
    if (s.kind === "point") point(g, h[0], h[1], s.ang ?? 0, 26); else if (s.kind === ("open" as Hand)) openHand(g, h[0], h[1], s.ang ?? -0.5, 26); else fist(g, h[0], h[1], s.ang ?? dflt, 27);
    if (s.hold) for (const k of [0, 1, 2]) disc(g, h[0] + 16 - k * 4, h[1] - 16 + k * 15, 10, INK);
  };
  g.save(); F.on(g);
  const hx = p.hx ?? 0, hy = p.hy ?? 0, headUp = () => { g.save(); g.translate(8 + hx, -668 + hy); g.rotate((p.tilt ?? 0) * R); g.translate(-8, 668); face(g, p, w); g.restore(); };
  arm(g, sF, eF, hF, sd, sc); if (p.farBack) drawHand(hF, eF, Q, -0.5);
  g.save(); g.translate(hx * 0.4, hy * 0.4); line(g, [[8, -665], [6, -625]], 52); line(g, [[8, -668], [6, -628]], 34, "#e9e6e6"); g.restore();
  const T = torso(w);
  solid(g, () => T(g), grad(g, -95 * w.k, 0, 90 * w.k, 0, [[0, w.dk], [0.25, w.col], [0.5, w.col], [1, w.dk]]), OL, () => w.coat?.(g, p));
  w.over?.(g, p);
  headUp();
  arm(g, sN, eN, hN, sc, si, 34, true);
  drawHand(hN, eN, N, 0.9); if (!p.farBack) drawHand(hF, eF, Q, -0.5);
  g.restore();
};
EXT.draw = person;
EXT.head = (p) => { const hx = p.hx ?? 0, hy = p.hy ?? 0, w = LOOKS[p.who ?? "man"]; return { c: frame(p, HIP).out(rot([CX + hx, CY + hy], [8, -668], (p.tilt ?? 0) * R)), r: (w.head ?? 128) + 14 }; };
