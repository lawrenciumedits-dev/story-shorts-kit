// The cast. Invented cartoons only, no likeness of any real person. Units as in rig.ts: origin = floor between the feet, y negative = up, drawn facing right (mirror flips the whole drawing).
// ADD A CHARACTER: its name in `Who` and one line in `STYLE`. Poses in poses.ts work for every character.
import { G, P, INK, OL, HEAD_OL, arm, headPath, line, disc, ink, poly, smooth, solid, grad } from "../cine/figures";
import { Face, Foot, Hand, R, elbow, frame, mouth, oneEye, reach, sweat } from "./rig";
import { HAIR, HR, apronOn, chefHat, drawItem, feltHat, flatCap, glasses, hand, headscarf, Item, shoeOn, ShoeCol, SHOE, tache } from "./cast-things";
export type { Item, ShoeCol };

// ======== ADD A CHARACTER: name here ... ========
export type Who = "man" | "woman";
/** cards that are not people (no face, no arrows round a head). ADD ONE: name here, a BOX below, a case in drawPose */
export type Thing = "shoe";
export type Pose = Face & {
  kind: Who | Thing; mirror?: boolean;
  lean?: number; tilt?: number; hx?: number; hy?: number; breath?: number; hip?: P; feet?: [Foot, Foot]; legs?: boolean;
  near?: P; far?: P; nearHand?: Hand; farHand?: Hand; nearAng?: number; farAng?: number; bend?: 1 | -1; farBend?: 1 | -1; farFront?: boolean; // farFront: the far arm is drawn over the body
  nearItem?: Item; farItem?: Item; nearItemAng?: number; farItemAng?: number; itemCol?: ShoeCol; // the thing in the hand; itemCol = colour of a held shoe
  side?: boolean; wideLegs?: boolean; // side: legs seen from the side; wideLegs: knees point outward
  shoes?: ShoeCol; accent?: "blue" | "red"; old?: boolean; dust?: number; // accent = a neckerchief or tie
  back?: boolean; fan?: number; k?: number; text?: string;
};
type Look = "jacket" | "dress" | "white" | "boy" | "singlet";
type Style = { hip: number; w: number; r: number; th?: number; belly?: number; col: [string, string, string]; low: [string, string]; brow: string; browW?: number; look: Look; skin?: [string, string]; hair: keyof typeof HAIR; tache?: [string, string]; waxed?: boolean; glasses?: boolean; apron?: boolean; hat?: "cap" | "chef" | "felt" | "scarf"; tall?: number };
const PALE: [string, string] = ["#fbfaf6", "#f1eee9"];
// ======== ... and one line here. hip = leg length (negative), w = width, r = head size, col = [dark, main, light] of the top, low = [dark, main] of the legs ========
const STYLE: Record<Who, Style> = {
  man: { hip: -352, w: 1.04, r: 126, belly: 4, col: ["#1d6a63", "#2b968a", "#8fd8cb"], low: ["#2f3550", "#47507a"], brow: "#4a2a20", browW: 14, look: "jacket", hair: "brown" },
  woman: { hip: -322, w: 0.92, r: 122, col: ["#a8392c", "#e2574a", "#ffab98"], low: ["#d8c8b0", "#efe2cc"], brow: "#6a3820", look: "dress", hair: "bun" },
};
type Box = [number, number, number, number];
const FOLK: Box = [-600, -1180, 600, 170], THINGS: Record<Thing, Box> = { shoe: [-260, -220, 260, 120] };
export const BOX = Object.fromEntries([...Object.keys(STYLE).map((k) => [k, FOLK]), ...Object.entries(THINGS)]) as Record<Pose["kind"], Box>;
export const isThing = (k: Pose["kind"]): k is Thing => k in THINGS;
/** how far a hat sticks out over the head, in head sizes: arrows keep clear of it */
export const hatOf = (k: Pose["kind"]) => (isThing(k) ? 0 : STYLE[k].tall ?? (STYLE[k].hat ? 0.35 : 0.1));
const TH = (S: Style) => S.th ?? 1, headAt = (S: Style): P => [22 * TH(S), S.hip - 336 * TH(S) - S.r + (S.th ? 14 : 0)];
export const headOf = (p: Pose): { c: P; r: number } => {
  if (isThing(p.kind)) return { c: [0, 0], r: 1 };
  const S = STYLE[p.kind], [cx, cy] = headAt(S), F = frame(p, S.hip), a = (p.tilt ?? 0) * R, x = cx - 8, y = S.r, ox = 8 + (p.hx ?? 0), oy = cy + y + (p.hy ?? 0);
  return { c: F.out([ox + x * Math.cos(a) + y * Math.sin(a), oy + x * Math.sin(a) - y * Math.cos(a)]), r: S.r * 1.1 };
};
export const hipOf = (k: Who) => STYLE[k].hip;
/** the shoulder line in figure units */
export const shOf = (k: Who) => STYLE[k].hip - 278 * TH(STYLE[k]);

// ------------------------------------------------------------ face
const skull = (g: G, [c, e]: [string, string]) => { const path = headPath(g, 0, 0, HR); solid(g, path, c, HEAD_OL, () => { const gr = g.createRadialGradient(-41, -43, HR * 0.6, -26, -28, HR * 1.42); gr.addColorStop(0, "rgba(120,122,150,0)"); gr.addColorStop(0.55, "rgba(120,122,150,0.08)"); gr.addColorStop(1, "rgba(120,122,150,0.34)"); g.fillStyle = gr; g.fillRect(-170, -170, 340, 340); }); void e; };
const lug = (g: G, x: number, y: number, r: number, c: string) => { solid(g, () => { g.beginPath(); g.ellipse(x, y, r * 0.8, r, -0.15, 0, 7); }, c, 9); g.beginPath(); g.arc(x + 2, y, r * 0.42, 1.2, 4.6); ink(g, 4.5, "#8d879c"); };
const face = (g: G, p: Pose, S: Style) => {
  const k = p.kind, u = p.turn ?? 0, f = -30 * u, b = -9 * (p.brow ?? 0), sad = 11 * (p.sad ?? (p.mouth === "sad" ? 0.8 : 0)), sly = p.eyes === "sly" ? 8 : 0, mad = p.mad ?? 0, skin = S.skin ?? PALE, H = HAIR[S.hair], old = !!p.old;
  const lid = (back: boolean) => { if (S.hat === "cap") flatCap(g, back, S.look === "boy"); if (S.hat === "chef") chefHat(g, back); if (S.hat === "felt") feltHat(g, back); if (S.hat === "scarf") headscarf(g, back); };
  if (p.back) { skull(g, skin); H(g, "nape", old); lug(g, -118, 22, 22, skin[1]); lug(g, 118, 22, 22, skin[1]); lid(true); return; }
  H(g, "back", old); skull(g, skin);
  oneEye(g, f + 32, 6, 13, 18, p); oneEye(g, f + 92, 4, 10.5 * (1 + 0.2 * u), 17, (p.wink ?? 0) > 0.5 ? { ...p, eyes: "happy" } : p);
  const y1 = S.hat && S.hat !== "scarf" ? 10 : 0, bw = S.browW ?? 10, bc = old ? "#9a94a4" : S.brow;
  const b1: P[] = [[f + 8, -34 + y1 + b + sly + sad * 0.8 - mad * 6], [f + 32, -43 + y1 + b + sly + mad * 3], [f + 55, -35 + y1 + b + sly * 1.3 - sad + mad * 13]];
  const b2: P[] = [[f + 77, -32 + y1 + b * 0.5 - sad + mad * 11], [f + 93, -40 + y1 + b * 0.6 + mad * 3], [f + 109, -31 + y1 + b * 0.5 + sad * 0.5 - mad * 6]];
  if (S.browW) for (const q of [b1, b2]) line(g, q, bw + 9); for (const q of [b1, b2]) line(g, q, bw, bc);
  const blush = "236,96,116"; disc(g, f + 12, 50, 21, `rgba(${blush},0.32)`, 0, 13); disc(g, f + 106, 46, 10, `rgba(${blush},0.25)`, 0, 11);
  const my = S.tache ? 82 : 66;
  mouth(g, f + 55, my, p, 36); if (S.tache) tache(g, f, S.tache, S.waxed);
  line(g, [[f + 72, 20], [f + 87 - 3 * u, 35], [f + 68, 39]], 6, "#6d6578");
  if (S.glasses) glasses(g, f);
  H(g, "front", old); lug(g, -64 - 6 * u, 18, 23, skin[1]);
  lid(false);
  if ((p.dust ?? 0) > 0) for (const [x, y, r] of [[-60, -96, 15], [10, -120, 12], [70, -92, 10], [-20, 84, 8]]) disc(g, x, y, r * p.dust!, "rgba(214,196,170,0.95)");
  const s = p.sweat ?? 0; if (s > 0) { sweat(g, f - 14, 10, s % 1); sweat(g, f + 118, 24, (s + 0.5) % 1); }
};

// ------------------------------------------------------------ clothes
const torso = (g: G, S: Style, p: Pose) => {
  const [dk, col, hi] = S.col, w = S.w, B = S.belly ?? 0, th = TH(S), y = (v: number) => S.hip + (v + 320) * th, X = (x: number) => x * w, q = (x: number, v: number): P => [X(x), y(v)], bk = !!p.back, L = S.look, acc = p.accent ? SHOE[p.accent] : null;
  const long = L === "white" ? 70 : L === "dress" ? (sitting(S, p) ? 14 : 150) : L === "jacket" || L === "boy" ? 26 : 0, fl = L === "dress" ? 0.34 : 0.16;
  const body = () => smooth(g, [q(-30, -642), q(34, -646), q(74, -612), [X(86) + B * 0.5, y(-520)], [X(80) + B, y(-410)], [X(84) + B * 0.5 + long * fl, y(-316 + long)], q(40, -300 + long), q(-40, -298 + long), [X(-94) - B * 0.3 - long * fl, y(-312 + long)], [X(-90) - B * 0.4, y(-400)], q(-84, -500), q(-74, -598)]);
  const side = (a: string, c: string) => grad(g, X(-95), 0, X(90), 0, [[0, a], [0.24, c], [0.66, c], [1, a]]);
  solid(g, body, side(dk, col), OL, () => {
    if (L === "singlet") { const [sk] = S.skin!; for (const m of [-1, 1]) { g.beginPath(); g.ellipse(X(6 + m * 84), y(-600), X(34), 78 * th, 0, 0, 7); g.fillStyle = sk; g.fill(); ink(g, 7); } if (!bk) { g.beginPath(); g.ellipse(X(24), y(-660), X(40), 62, 0, 0, 7); g.fillStyle = sk; g.fill(); ink(g, 7); }
      g.beginPath(); g.moveTo(...q(-130, -384)); g.quadraticCurveTo(0, y(-366), ...q(130, -384)); g.lineTo(...q(130, -260)); g.lineTo(...q(-130, -260)); g.closePath(); g.fillStyle = side(S.low[0], S.low[1]); g.fill(); ink(g, 8); }
    else if (L === "white") { if (!bk) { if (S.apron) apronOn(g, X, y, "#fffdf6", "#ffffff", "#cbbfb0"); else { line(g, [q(40, -640), q(42, -230)], 6); for (const v of [-560, -500, -440, -380]) disc(g, X(24), y(v), 8, "#cbbfb0", 4); poly(g, [q(-70, -440), q(-20, -444), q(-22, -376), q(-66, -372)], "#fff8ea", 6); line(g, [q(-54, -430), q(-50, -476)], 9, "#4a4450"); line(g, [q(-36, -430), q(-32, -470)], 9, "#c98a54"); } } }
    else if (L === "dress") { line(g, [q(-120, -404), q(0, -390), q(120, -404)], 16, dk); if (!bk) { for (const v of [-560, -500, -440]) disc(g, X(34), y(v), 7, "#fff8ea", 4); } if (!sitting(S, p)) for (const x of [-70, -20, 36, 84]) line(g, [q(x * 0.8, -370), q(x * 1.2, -150)], 5, dk); }
    else { if (!bk) { poly(g, [q(0, -660), q(78, -660), q(44, -520)], "#fff8ea", 7); line(g, [q(-12, -648), q(8, -570), q(42, -500)], 22, hi); line(g, [q(80, -648), q(70, -570), q(48, -500)], 18, hi); line(g, [q(44, -500), q(42, -250)], 6); for (const v of [-450, -390]) disc(g, X(28), y(v), 8, "#4a3a2c", 4); } line(g, [q(-74, -400), q(-24, -406)], 8, dk); }
    line(g, [q(-68, -580), [X(-78), y(-500)]], 9, hi);
  });
  if (acc && !bk) { solid(g, () => smooth(g, [q(-36, -662), q(30, -640), q(86, -664), q(84, -632), q(44, -604), q(-26, -628)]), acc[1], 9); solid(g, () => poly(g, [q(30, -628), q(66, -628), q(76, -540), q(34, -556)], null, 0), acc[1], 9, () => line(g, [q(44, -610), q(50, -560)], 5, acc[2])); }
  if (acc && bk) solid(g, () => smooth(g, [q(-60, -660), q(0, -640), q(70, -662), q(20, -560)]), acc[1], 9);
};

/** sitting in a dress: the skirt stops at the seat and lies over the thighs */
const sitting = (S: Style, p: Pose) => S.look === "dress" && !!p.side && (p.hip?.[1] ?? 0) > 90;
const lap = (g: G, S: Style, hip: P, ft: Foot, len: number, far: boolean, inv: (q: P) => P) => { // hip and ft in floor space; inv brings them onto the leaning body
  const a = (ft[2] ?? 0) * R, ank: P = [ft[0] - 6 + 34 * Math.sin(a), ft[1] - 38 * Math.cos(a)], kn = elbow(hip, ank, len / 2 + 3, len / 2 + 3, -1);
  const hem: P = [kn[0] + (ank[0] - kn[0]) * 0.4, kn[1] + (ank[1] - kn[1]) * 0.4], col = far ? S.col[0] : S.col[1];
  const pts = [hip, kn, hem].map(inv); line(g, pts, 98); line(g, pts, 82, col);
};

// ------------------------------------------------------------ legs
const legs = (g: G, S: Style, p: Pose, hip: P, ft: Foot, len: number, far: boolean, out: 1 | -1) => {
  const a = (ft[2] ?? 0) * R, ank: P = [ft[0] - 6 + 34 * Math.sin(a), ft[1] - 38 * Math.cos(a)], kn = elbow(hip, ank, len / 2 + 3, len / 2 + 3, out), m = (u: P, v: P, k: number): P => [u[0] + (v[0] - u[0]) * k, u[1] + (v[1] - u[1]) * k], [ld, lc] = S.low, sm = TH(S) < 1 ? 0.86 : 1;
  const shoeNow = () => { g.save(); g.translate(ft[0], ft[1]); g.rotate(a); g.scale(sm, sm); shoeOn(g, p.shoes ?? "brown", far); g.restore(); };
  if (S.look === "singlet" || S.look === "dress" || S.look === "boy") {
    const sk = S.skin?.[0] ?? (S.look === "dress" ? "#e8d4b8" : "#fbfaf6"), skd = S.skin && S.skin !== PALE ? S.skin[1] : "#ddd2cc";
    line(g, [hip, kn, ank], 48 * sm); line(g, [hip, kn, ank], 32 * sm, far ? skd : sk); shoeNow();
    const top = m(kn, ank, S.look === "boy" ? 0.3 : 0.66); line(g, [top, ank], 50 * sm); line(g, [top, ank], 33 * sm, S.look === "dress" ? (far ? skd : sk) : far ? "#d8ccc0" : "#fff8ea");
    if (S.look !== "dress") { const mid = m(hip, kn, S.look === "boy" ? 0.8 : 0.5); g.lineCap = "butt"; for (const [w, c] of [[88 * sm, INK], [72 * sm, far ? ld : lc]] as const) { g.beginPath(); g.moveTo(...hip); g.lineTo(...(w > 80 * sm ? mid : m(hip, mid, 0.9))); g.lineWidth = w; g.strokeStyle = c; g.stroke(); } g.lineCap = "round"; }
    return;
  }
  shoeNow(); const e = m(kn, ank, 0.86); line(g, [ank, e], 40); line(g, [ank, e], 25, "#e8dccc");
  line(g, [hip, kn, e], 70); line(g, [hip, kn, e], 54, far ? ld : lc); if (!far) line(g, [[hip[0] - 14, hip[1] + 14], [kn[0] - 14, kn[1]], [e[0] - 12, e[1]]], 5, "rgba(255,240,214,0.35)");
};

// ------------------------------------------------------------ the whole figure
const folk = (g: G, p: Pose, S: Style) => {
  const F = frame(p, S.hip), len = -S.hip - 16, w = p.side ? 0.35 : 1, th = TH(S), bare = S.look === "singlet";
  const [col, hi, dk] = bare ? [S.skin![0], S.skin === PALE ? "#ffffff" : "#c99068", S.skin === PALE ? "#ddd2cc" : S.skin![1]] : [S.col[1], S.col[2], S.col[0]];
  const [fa, fb] = p.feet ?? [[-36 * S.w, 0], [50 * S.w, 0]] as [Foot, Foot];
  if (p.legs !== false) { const hb = F.out([36 * S.w * w, S.hip - 8]), ha = F.out([-34 * S.w * w, S.hip - 8]), o: 1 | -1 = p.wideLegs ? 1 : -1; legs(g, S, p, hb, fb, len, true, -1); legs(g, S, p, ha, fa, len, false, o); }
  const sh = S.hip - 278 * th, sN: P = [-24 * S.w, sh], sF: P = [54 * S.w, sh - 2], L = th < 1 ? 0.7 : 1, hN = reach(sN, F.inv(p.near ?? [-116 * S.w, sh + 228 * L]), 272 * L), hF = reach(sF, F.inv(p.far ?? [150 * S.w, sh + 208 * L]), 258 * L);
  const lean = -(p.lean ?? 0) * R; // a held thing keeps its own angle to the floor
  const grip = (h: P, ang: number, kind: Hand | undefined, it: Item | undefined, ia: number | undefined) => { if (it) drawItem(g, it, h, lean + (ia ?? 0) * R, p.itemCol ?? "brown"); if (kind !== "none") hand(g, h, ang, it ? "fist" : kind ?? "fist", bare ? col : null); };
  g.save(); F.on(g);
  const near = () => { const e = elbow(sN, hN, 150 * L, 125 * L, p.bend ?? 1); arm(g, sN, e, hN, col, hi, bare ? 32 : 40, true); grip(hN, p.nearAng ?? 0.9, p.nearHand, p.nearItem, p.nearItemAng); };
  const far = () => { const e = elbow(sF, hF, 130 * L, 130 * L, p.farBend ?? 1); arm(g, sF, e, hF, p.farFront ? col : dk, p.farFront ? hi : col, bare ? 32 : 40, !!p.farFront); grip(hF, p.farAng ?? -0.5, p.farHand, p.farItem, p.farItemAng); };
  if (!p.farFront) far();
  const hx = p.hx ?? 0, hy = p.hy ?? 0, [cx, cy] = headAt(S), nk = S.skin?.[1] ?? "#e9e6e6";
  g.save(); g.translate(hx * 0.4, hy * 0.4); line(g, [[8, sh - 67 * th], [6, sh - 27]], 52); line(g, [[8, sh - 70 * th], [6, sh - 30]], 34, nk); g.restore();
  torso(g, S, p);
  if (p.legs !== false && sitting(S, p)) { lap(g, S, F.out([36 * S.w * w, S.hip - 8]), fb, len, true, F.inv); lap(g, S, F.out([-34 * S.w * w, S.hip - 8]), fa, len, false, F.inv); }
  g.save(); g.translate(8 + hx, cy + S.r + hy); g.rotate((p.tilt ?? 0) * R); g.translate(cx - 8, -S.r); g.scale(S.r / HR, S.r / HR); face(g, p, S); g.restore();
  if (p.farFront) far(); near();
  g.restore();
};
export const drawPose = (g: G, p: Pose) => {
  switch (p.kind) {
    case "shoe": g.save(); g.scale(2.6, 2.6); shoeOn(g, p.shoes ?? "blue", false); g.restore(); return;
    default: return folk(g, p, STYLE[p.kind]);
  }
};
