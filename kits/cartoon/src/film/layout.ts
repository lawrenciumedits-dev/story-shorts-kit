// Screen-space maths (1080x1920): where faces and feet are, where captions and callouts go, and the framing checks.
import * as THREE from "three";
import { ActorState, K, place } from "./actor";
import { headOf, hatOf, isThing } from "./cast";
import { Callout, Shot, V3 } from "./types";
import { FPS, secOf, shotTime } from "./timing";

export { FPS };
export const W = 1080, H = 1920;
export const frames = (s: Shot) => shotTime(s.id).to - shotTime(s.id).from;
export type Face = { id: string; x: number; y: number; r: number; front: boolean; hat?: number; w?: V3; rw?: number };
/** an arrow only shows while the thing it points at is on screen */
export const onScreen = (a: Face) => a.x > 70 && a.x < 1010 && a.y > 180 && a.y < 1650;
export const camera = (s: Shot, t: number, cam = new THREE.PerspectiveCamera(55, W / H, 0.05, 300)) => {
  const c = { ...s.cam(t) };
  const px = s.tilt?.(t) ?? 0; // a small tilt that keeps faces off the caption line (positive = picture moves up)
  if (px) { const d = Math.hypot(c.look[0] - c.pos[0], c.look[1] - c.pos[1], c.look[2] - c.pos[2]); c.look = [c.look[0], c.look[1] - (px * d) / (H / 2 / Math.tan((c.fov * Math.PI) / 360)), c.look[2]]; }
  cam.fov = c.fov; cam.position.set(...c.pos); cam.up.set(0, 1, 0); cam.lookAt(...c.look); cam.rotateZ((c.roll * Math.PI) / 180);
  cam.updateProjectionMatrix(); cam.updateMatrixWorld();
  return { cam, c };
};
const project = (cam: THREE.PerspectiveCamera, p: THREE.Vector3) => {
  const depth = -p.clone().applyMatrix4(cam.matrixWorldInverse).z, v = p.clone().project(cam);
  return { x: (v.x * 0.5 + 0.5) * W, y: (0.5 - v.y * 0.5) * H, depth, px: H / 2 / Math.tan((cam.fov * Math.PI) / 360) / Math.max(depth, 0.01) };
};
const obj = new THREE.Object3D();
export type Info = { faces: Face[]; keep: Face[]; feet: number[]; anchors: (Face | null)[]; heads3: { id: string; d: number }[] };
export const info = (s: Shot, f: number): Info => {
  const t = f / FPS, { cam } = camera(s, t), st = s.state(t), faces: Face[] = [], feet: number[] = [], heads3: Info["heads3"] = [];
  for (const a of st.actors as ActorState[]) {
    place(obj, a, cam.position);
    const h = headOf(a.pose), world = new THREE.Vector3(h.c[0] * K * (a.pose.mirror ? -1 : 1), -h.c[1] * K, 0).applyMatrix4(obj.matrix), p = project(cam, world);
    faces.push({ id: a.id, x: p.x, y: p.y, r: h.r * K * (a.s ?? 1) * p.px, front: p.depth > 0.1 && !a.pose.back && !a.noFace && !a.veil && !isThing(a.pose.kind), hat: hatOf(a.pose.kind), w: world.toArray() as V3, rw: h.r * K * (a.s ?? 1) });
    heads3.push({ id: a.id, d: world.distanceTo(cam.position) });
  }
  const anchors = (s.callouts ?? []).map((c: Callout) => {
    if (typeof c.at === "object" && "p" in c.at) { // a point on a character (figure units), so the label follows it
      const on = c.at, a = st.actors.find((x) => x.id === on.id); if (!a) return null;
      place(obj, a, cam.position);
      const v = new THREE.Vector3(on.p[0] * K * (a.pose.mirror ? -1 : 1), -on.p[1] * K, 0).applyMatrix4(obj.matrix), q = project(cam, v), rw = (c.r ?? 100) * K * (a.s ?? 1);
      return { id: "pt", x: q.x, y: q.y, r: rw * q.px, front: true, w: v.toArray() as V3, rw };
    }
    if (typeof c.at === "string") return faces.find((x) => x.id === c.at) ?? null;
    const p = project(cam, new THREE.Vector3(...c.at));
    return p.depth > 0.1 ? { id: "pt", x: p.x, y: p.y, r: (c.r ?? 0.2) * p.px, front: true, w: c.at as V3, rw: c.r ?? 0.2 } : null;
  });
  const keepAt: { at: V3; r: number }[] = s.keep?.(t) ?? []; // things a callout must not cover either
  const keep = keepAt.map(({ at, r }) => { const p = project(cam, new THREE.Vector3(...at)); return { id: "keep", x: p.x, y: p.y, r: r * p.px, front: p.depth > 0.1 }; });
  return { faces, keep, feet, anchors, heads3 };
};

export type Rect = { x: number; y: number; w: number; h: number };
const hit = (b: Rect, c: Face, m = 0) => Math.hypot(c.x - Math.max(b.x, Math.min(b.x + b.w, c.x)), c.y - Math.max(b.y, Math.min(b.y + b.h, c.y))) < c.r + m;
const cross = (a: Rect, b: Rect) => a.x < b.x + b.w && b.x < a.x + a.w && a.y < b.y + b.h && b.y < a.y + a.h;

export const CAP_TOP = 1342; // one caption line for the whole video: centred at y = 1400
export type Chunk = { text: string; from: number; to: number; top: number; bad: number };
/** what is written on screen: no quotation marks, commas or full stops; the spoken words stay in timing.json */
export const shown = (s: string) => s.replace(/[:;"\u201c\u201d,.]/g, "");
/** caption lines come straight from the word times: 1-3 words, never across a sentence end */
export const chunks = (s: Shot): Chunk[] => {
  const st = shotTime(s.id), n = frames(s), W = st.words, end = st.to / FPS;
  // best split of the words: a line on screen for under a third of a second costs most, then long lines and commas inside a line
  const best: { cost: number; cut: number }[] = [{ cost: 0, cut: 0 }];
  for (let j = 1; j <= W.length; j++) { let b = { cost: 1e9, cut: j - 1 };
    for (let i = j - 1; i >= Math.max(0, j - 3); i--) { const part = W.slice(i, j), len = shown(part.map((x) => x.w).join(" ")).length; if (part.length > 1 && (len > 16 || part.slice(0, -1).some((x) => /[.!?]"?$/.test(x.w)) || part.some((x, q) => q > 0 && x.a - part[q - 1].b >= 0.3))) continue;
      const up = (j < W.length ? Math.min(W[j].a, part[part.length - 1].b + 0.45) : Math.min(end, part[part.length - 1].b + 0.6)) - part[0].a;
      const cost = best[i].cost + 1 + Math.max(0, 0.34 - up) * 40 + Math.max(0, len - 14) * 0.4 + part.slice(0, -1).filter((x) => /,"?$/.test(x.w)).length * 1.2 + (j < W.length && /^(in|a|the|at|their|his|made|wins)$/.test(part[part.length - 1].w) ? 0.7 : 0); if (cost < b.cost) b = { cost, cut: i }; }
    best.push(b); }
  const out: { text: string; a: number; b: number }[] = [];
  for (let j = W.length; j > 0; j = best[j].cut) { const p = W.slice(best[j].cut, j); out.unshift({ text: p.map((x) => x.w).join(" "), a: p[0].a, b: p[p.length - 1].b }); }
  const at = (x: number) => Math.max(0, Math.min(n, Math.round(x * FPS) - st.from));
  return out.map((c, i) => ({ text: shown(c.text), from: i ? at(c.a) : Math.min(at(c.a), 2) && at(c.a), to: i < out.length - 1 ? Math.min(at(out[i + 1].a), at(c.b + 0.45)) : at(c.b + 0.6), top: CAP_TOP, bad: 0 }));
};
export const capRect = (c: { text: string; top: number }): Rect => { const w = Math.min(1040, c.text.length * 64 + 40); return { x: 540 - w / 2, y: c.top, w, h: 120 }; };

const capAt = (caps: Chunk[], f: number): Rect => { const c = caps.find((x) => f >= x.from && f < x.to); return c ? capRect(c) : { x: 100, y: CAP_TOP, w: 880, h: 120 }; };
export type Placed = { c: Callout; lines: string[]; ang: number; dist: number; bad: number; steady?: Steady };
export const sizeOf = (c: Callout) => (c.arrow === false ? Math.min(1.55, 850 / (Math.max(...c.text.split("\n").map(ems)) * 82 + 34)) : Math.max(...c.text.split("\n").map((l) => l.length)) > 13 ? 0.85 : 1);
/** width of a label in font sizes (Poppins Black capitals) */
const ems = (s: string) => [...s].reduce((a, c) => a + (c === "W" ? 1.12 : c === "M" ? 1.0 : c === "I" ? 0.36 : c === " " ? 0.27 : c === "1" ? 0.45 : "LEFTJ".includes(c) ? 0.66 : "OGQN".includes(c) ? 0.86 : 0.78), 0);
/** label box and arrow tip for one frame */
export const calloutAt = (p: Placed, an: Face) => {
  const d = [Math.cos(p.ang), Math.sin(p.ang)], z = sizeOf(p.c), w = (Math.max(...p.lines.map(ems)) * 82 + 34) * z, h = (p.lines.length * 94 + 14) * z;
  const gap = p.c.arrow === false ? 24 : 40 + an.r * (an.hat ?? 0) * Math.max(0, -d[1]); // the tip clears a party hat
  const tip = { x: an.x + d[0] * (an.r + gap), y: an.y + d[1] * (an.r + gap) };
  const reach = p.dist + Math.abs(d[0]) * w / 2 + Math.abs(d[1]) * h / 2, base = p.c.arrow === false ? { x: an.x + d[0] * an.r, y: an.y + d[1] * an.r } : tip;
  const cx = Math.max(70 + w / 2, Math.min(950 - w / 2, base.x + d[0] * reach)), cy = Math.max(220 + h / 2, Math.min(1500 - h / 2, base.y + d[1] * reach));
  return { tip, box: { x: cx - w / 2, y: cy - h / 2, w, h }, push: Math.hypot(cx - base.x - d[0] * reach, cy - base.y - d[1] * reach) };
};
// steady arrows: the target is calmed, then seen through the real camera
export type XY = { x: number; y: number };
/** One rigid piece: `at` = where its zero point (the arrow tip, or the label's centre without an arrow) is on each frame; box, curve and head size never change. */
export type Steady = { from: number; to: number; at: XY[]; box: Rect; curve: XY[]; head: number };
const clampTo = (v: number, a: number, b: number) => Math.max(a, Math.min(b, v)), median = (v: number[]) => [...v].sort((a, b) => a - b)[v.length >> 1];
/** slow average over about 2/3 s; the ends are mirrored so nothing drags there */
/** the straight-line travel is taken out first and put back after, so the label keeps up with somebody who drives past */
const calm = (v0: number[], sigma = 10) => { const N = v0.length, m = N > 1 ? (v0[N - 1] - v0[0]) / (N - 1) : 0; return calm0(v0.map((x, i) => x - m * i), sigma).map((x, i) => x + m * i); };
const calm0 = (v: number[], sigma = 10) => v.map((_, i) => { let s = 0, k = 0; for (let j = -3 * sigma; j <= 3 * sigma; j++) { let q = i + j; const n = v.length; if (n === 1) q = 0; else { q = ((q % (2 * n - 2)) + 2 * n - 2) % (2 * n - 2); if (q >= n) q = 2 * n - 2 - q; } const g = Math.exp(-(j * j) / (2 * sigma * sigma)); s += g * v[q]; k += g; } return s / k; });
/** Arrows must never jitter. The target is calmed in the WORLD (no breathing, nods or blinks), then seen through the real camera, so the piece only glides with the camera. */
const steady = (s: Shot, p: Placed, i: number, all: Info[], f0: number, f1: number): Steady | undefined => {
  const cams = all.map((_, f) => camera(s, f / FPS).c.pos), cut = (f: number) => { // a hard cut inside the shot
    if (f < 1) return true; const d = (a: V3, b: V3) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]), step = d(cams[f], cams[f - 1]), near = Math.max(f > 1 ? d(cams[f - 1], cams[f - 2]) : 0, f + 1 < cams.length ? d(cams[f + 1], cams[f]) : 0); return step > 0.05 && step > near * 4; };
  let best: [number, number] = [0, 0], a = -1; // the longest stretch without a cut and with the target on screen
  for (let f = f0; f <= f1; f++) { const an = f < f1 ? all[f].anchors[i] : null, ok = !!an && onScreen(an); if (a >= 0 && (!ok || cut(f))) { if (f - a > best[1] - best[0]) best = [a, f]; a = -1; } if (a < 0 && ok) a = f; }
  const [from, to] = best; if (to <= from) return undefined;
  const list = all.slice(from, to).map((x) => x.anchors[i]!), wx = [0, 1, 2].map((k) => calm(list.map((x) => x.w![k]))), rw = calm(list.map((x) => x.rw!)), arrow = p.c.arrow !== false;
  const seen = list.map((x, k) => { const q = project(camera(s, (from + k) / FPS).cam, new THREE.Vector3(wx[0][k], wx[1][k], wx[2][k])); return calloutAt(p, { ...x, x: q.x, y: q.y, r: rw[k] * q.px }); });
  const { w, h } = seen[0].box, c = seen.map((q) => ({ x: q.box.x + w / 2, y: q.box.y + h / 2 })), lo = { x: 70 + w / 2, y: 220 + h / 2 }, hi = { x: 950 - w / 2, y: 1500 - h / 2 };
  if (!arrow) { // a label alone: where the safe zone would push it about, it stands still instead
    const axis = (k: "x" | "y") => { const v = c.map((q) => q[k]), stuck = v.some((x) => x < lo[k] + 0.01 || x > hi[k] - 0.01), m = median(v); return stuck ? v.map(() => m) : v; }, x = axis("x"), y = axis("y");
    return { from, to, at: x.map((v, k) => ({ x: v, y: y[k] })), box: { x: -w / 2, y: -h / 2, w, h }, curve: [], head: 0 };
  }
  const tips = seen.map((q) => q.tip), off = (k: "x" | "y") => { const m = median(c.map((q, j) => q[k] - tips[j][k])), a = Math.max(...tips.map((q) => lo[k] - q[k])), b = Math.min(...tips.map((q) => hi[k] - q[k])); return a <= b ? clampTo(m, a, b) : (a + b) / 2; };
  const o = { x: off("x"), y: off("y") }, edge = Math.min(Math.abs(o.x) > 1 ? w / 2 / Math.abs(o.x) : 9, Math.abs(o.y) > 1 ? h / 2 / Math.abs(o.y) : 9, 0.8);
  const box = { x: o.x - w / 2, y: o.y - h / 2, w, h }, e = { x: o.x * (1 - edge), y: o.y * (1 - edge) }, el = Math.hypot(e.x, e.y) || 1, flat = Math.abs(Math.abs(e.x - o.x) - w / 2) < 1; // flat: the tail leaves the label's left or right end
  const make = (bend: number): Steady => { // decided ONCE for the whole life of the arrow
    const slide = flat ? 0 : bend * Math.min(w * 0.42, el * 0.28), st = { x: e.x + slide - (e.x / el) * 12, y: e.y - (e.y / el) * 12 }, L = Math.hypot(st.x, st.y);
    let n = { x: st.y / L, y: -st.x / L }; if ((Math.abs(n.x) > 0.3 ? n.x : -n.y) * bend < 0) n = { x: -n.x, y: -n.y };
    const on = (al: number, out: number) => ({ x: st.x * (1 - al) + n.x * out * L, y: st.y * (1 - al) + n.y * out * L });
    return { from, to, at: tips, box, curve: [st, on(0.2, 0.3), on(0.63, 0.19), { x: 0, y: 0 }], head: Math.max(0.6, Math.min(1, L / 250)) };
  };
  if (p.c.bend) return make(p.c.bend);
  const first = o.x > 1 ? -1 : 1, [q1, q2] = [make(first), make(-first)], bad = (q: Steady) => tips.reduce((sum, _, k) => sum + arrowHits(q, k, all[from + k]).length, 0);
  return bad(q2) < bad(q1) ? q2 : q1;
};
/** centre line of the arrow, label to tip, relative to the tip: 25 points at even spacing */
export const arrowPath = (q: Steady): XY[] => {
  if (!q.curve.length) return [];
  const [a, b, c, d] = q.curve, raw = Array.from({ length: 121 }, (_, i) => { const u = i / 120, v = 1 - u, m = [v * v * v, 3 * v * v * u, 3 * v * u * u, u * u * u]; return { x: m[0] * a.x + m[1] * b.x + m[2] * c.x + m[3] * d.x, y: m[0] * a.y + m[1] * b.y + m[2] * c.y + m[3] * d.y }; });
  const len = [0]; for (let i = 1; i < raw.length; i++) len.push(len[i - 1] + Math.hypot(raw[i].x - raw[i - 1].x, raw[i].y - raw[i - 1].y));
  return Array.from({ length: 25 }, (_, i) => cutAt(raw, len, (len[120] * i) / 24));
};
const cutAt = (line: XY[], len: number[], s: number): XY => { let i = 1; while (i < line.length - 1 && len[i] < s) i++; const k = clampTo((s - len[i - 1]) / (len[i] - len[i - 1] || 1), 0, 1); return { x: line[i - 1].x + (line[i].x - line[i - 1].x) * k, y: line[i - 1].y + (line[i].y - line[i - 1].y) * k }; };
/** The arrow style: solid head with a notch, smooth tail that thickens toward it. k = how much is drawn (0-1). Two closed shapes, relative to the tip. */
export const arrowShape = (q: Steady, k = 1): { tail: XY[]; head: XY[] } => {
  const line = arrowPath(q), len = [0]; for (let i = 1; i < line.length; i++) len.push(len[i - 1] + Math.hypot(line[i].x - line[i - 1].x, line[i].y - line[i - 1].y));
  const all = len[24], end = all * k, z = q.head * (0.55 + 0.45 * Math.min(1, k * 1.6)), H = 118 * z, B = 66 * z, t = cutAt(line, len, end), bk = cutAt(line, len, Math.max(0, end - H * 0.72));
  const d0 = end < H * 0.4 ? cutAt(line, len, all * 0.1) : t, b0 = end < H * 0.4 ? line[0] : bk, an = Math.atan2(d0.y - b0.y, d0.x - b0.x), c = Math.cos(an), s = Math.sin(an);
  const head = [t, { x: t.x - c * H - s * B, y: t.y - s * H + c * B }, { x: t.x - c * H * 0.72, y: t.y - s * H * 0.72 }, { x: t.x - c * H + s * B, y: t.y - s * H - c * B }];
  const stop = end - H * 0.55; if (stop <= 4) return { tail: [], head };
  const mid = Array.from({ length: 33 }, (_, i) => cutAt(line, len, (stop * i) / 32)), L: XY[] = [], R: XY[] = [], full = all - 118 * q.head * 0.55;
  mid.forEach((v, i) => { const a = mid[Math.max(0, i - 1)], b = mid[Math.min(32, i + 1)], d = Math.hypot(b.x - a.x, b.y - a.y) || 1, w = ((8 + 30 * Math.min(1, (stop * i) / 32 / full)) * (0.4 + 0.6 * q.head)) / 2, nx = (-(b.y - a.y) / d) * w, ny = ((b.x - a.x) / d) * w; L.push({ x: v.x + nx, y: v.y + ny }); R.push({ x: v.x - nx, y: v.y - ny }); });
  return { tail: [...L, ...R.reverse()], head };
};
/** what the finished arrow, dark edge included, touches on frame k of its life: faces, or a caption when one is given */
export const arrowHits = (q: Steady, k: number, inf: Info, cap?: Rect | null): string[] => {
  const { tail, head } = arrowShape(q), o = q.at[k], edge: XY[] = [...tail]; head.forEach((a, i) => { const b = head[(i + 1) % 4]; for (let u = 0; u < 1; u += 0.1) edge.push({ x: a.x + (b.x - a.x) * u, y: a.y + (b.y - a.y) * u }); });
  const out = inf.faces.filter((v) => v.front && edge.some((w) => Math.hypot(w.x + o.x - v.x, w.y + o.y - v.y) < v.r + 7)).map((v) => v.id);
  if (cap && edge.some((w) => w.x + o.x > cap.x - 9 && w.x + o.x < cap.x + cap.w + 9 && w.y + o.y > cap.y - 9 && w.y + o.y < cap.y + cap.h + 9)) out.push("caption");
  if (edge.some((w) => w.x > q.box.x + 4 && w.x < q.box.x + q.box.w - 4 && w.y > q.box.y + 4 && w.y < q.box.y + q.box.h - 4)) out.push("label");
  return out;
};
const calloutBad = (p: Placed, i: number, k: number, inf: Info, cap: Rect | null) => {
  const an = inf.anchors[i]; if (!an) return 50;
  const { tip, box, push } = calloutAt(p, an); let bad = Math.min(4, push / 40);
  for (const f of inf.keep) if (f.front && hit(box, f)) bad += 14;
  for (const f of inf.faces) if (f.front) { if (hit(box, f, 10)) bad += 20; if (p.c.arrow !== false) for (let u = 0; u <= 1; u += 0.1) { const x = tip.x + (box.x + box.w / 2 - tip.x) * u, y = tip.y + (box.y + box.h / 2 - tip.y) * u; if (Math.hypot(x - f.x, y - f.y) < f.r * 0.95 && !hit(box, { ...f, x, y, r: 1 })) { bad += 6; break; } } }
  if (p.c.arrow !== false && (tip.x < 70 || tip.x > 950 || tip.y < 220 || tip.y > 1500)) bad += 12;
  if (p.c.arrow !== false && Math.hypot(tip.x - Math.max(box.x, Math.min(box.x + box.w, tip.x)), tip.y - Math.max(box.y, Math.min(box.y + box.h, tip.y))) < 80) bad += 8;
  if (cap && cross(box, cap)) bad += 10;
  return bad;
};

const cutFaces = (s: Shot, all: Info[]) => {
  const n = frames(s), cut: string[] = []; let total = 0;
  for (const sub of s.subject ?? []) {
    let k = 0, first = -1;
    for (let f = Math.round((sub.from ?? 0) * FPS); f < Math.min(n, Math.round((sub.to ?? secOf(s.id)) * FPS)); f++) {
      const x = all[f].faces.find((q) => q.id === sub.id);
      if (!x || x.x - x.r * 0.85 < 0 || x.x + x.r * 0.85 > W || x.y - x.r * 0.85 < 0 || x.y + x.r * 0.85 > H) { k++; if (first < 0) first = f; }
    }
    total += k; if (k) cut.push(`${sub.id} face out/cut on ${k} frames from f${first}`);
  }
  return { cut, total };
};
const onLine = (caps: Chunk[], all: Info[]) => caps.reduce((a, c) => { for (let f = c.from; f < Math.min(c.to, all.length); f++) if (all[f].faces.some((x) => x.front && x.r > 46 && hit(capRect(c), x))) a++; return a; }, 0);
/** choose the smallest smooth tilt (up, down or none) that keeps every face off the caption line */
const clearLine = (s: Shot, caps: Chunk[]) => {
  const n = frames(s), R = 18, run = () => Array.from({ length: n }, (_, f) => info(s, f));
  const tried = [0, 1, -1].map((dir) => {
    const need = new Array(n).fill(0); let env: number[] = need.slice();
    s.tilt = undefined; let all = run();
    for (let pass = 0; dir && pass < 4; pass++) {
      for (const c of caps) for (let f = c.from; f < c.to; f++) {
        const r = capRect(c); let more = 0;
        for (const x of all[f].faces) if (x.front && x.r > 46 && hit(r, x, 14)) more = Math.max(more, dir > 0 ? x.y + x.r + 16 - r.y : r.y + r.h + 16 - (x.y - x.r));
        if (more > 0) need[f] = Math.abs(env[f]) + more;
      }
      for (let i = 0; i < n; i++) need[i] = Math.min(need[i], 340); // a move past far faces must not throw the camera about
      env = need.map((_, f) => { let m = 0; for (let g = Math.max(0, f - R); g <= Math.min(n - 1, f + R); g++) m = Math.max(m, need[g] * (0.5 + 0.5 * Math.cos((Math.PI * (g - f)) / (R + 1)))); return m * dir; });
      const e = env; s.tilt = (t: number) => e[Math.max(0, Math.min(n - 1, Math.round(t * FPS)))]; all = run();
    }
    const max = Math.max(0, ...env.map(Math.abs));
    return { tilt: s.tilt, all, max, score: onLine(caps, all) * 1000 + cutFaces(s, all).total * 100 + max };
  });
  const best = tried.reduce((a, b) => (b.score < a.score ? b : a));
  s.tilt = best.tilt;
  return best;
};

export const layout = (s: Shot) => {
  const n = frames(s), caps = chunks(s), { all, max } = clearLine(s, caps);
  const placed: Placed[] = (s.callouts ?? []).map((c, i) => {
    const lines = c.text.split("\n");
    const from = Math.max(0, Math.round(c.t0 * FPS)), to = Math.min(n, Math.round((c.t1 ?? secOf(s.id)) * FPS));
    let best: Placed = { c, lines, ang: ((c.ang ?? -90) * Math.PI) / 180, dist: c.tail ?? c.up ?? 90, bad: 1e9 }, score = 1e9;
    if (c.up !== undefined || c.ang !== undefined) { best.bad = 0; for (let f = from; f < to; f++) best.bad += calloutBad(best, i, f, all[f], capAt(caps, f)); return best; } // fixed: straight above its point
    for (let deg = -180; deg < 180; deg += 15) for (const dist of c.tail ? [c.tail] : [150, 220, 300, 400]) {
      const p: Placed = { c, lines, ang: (deg * Math.PI) / 180, dist, bad: 0 };
      for (let f = from; f < to; f++) p.bad += calloutBad(p, i, f, all[f], capAt(caps, f));
      const sc = p.bad + dist / 300 + Math.abs(deg + 90) / 400;
      if (sc < score) { score = sc; best = p; }
    }
    return best;
  });
  placed.forEach((p, i) => { p.steady = steady(s, p, i, all, Math.max(0, Math.ceil(p.c.t0 * FPS - 1e-6)), Math.min(n, p.c.t1 === undefined ? n : Math.floor(p.c.t1 * FPS + 1e-6) + 1)); });
  // ------------------------------------------------------------ checks
  const { cut } = cutFaces(s, all);
  const calloutChecks = placed.map((p, i) => {
    let faceHit = 0, keepHit = 0, out = 0, missing = 0, total = 0, onCap = 0;
    const q = p.steady; if (!q) return { text: p.c.text, frames: 0, labelOnFace: 0, labelOnBalloons: 0, tipOutsideSafe: 0, anchorMissing: 1, onCaptionOrOutside: 0 };
    for (let f = q.from; f < q.to; f++) {
      total++; if (!all[f].anchors[i]) { missing++; continue; }
      const tip = q.at[f - q.from], box = { ...q.box, x: q.box.x + tip.x, y: q.box.y + tip.y };
      if (all[f].faces.some((x) => x.front && hit(box, x))) faceHit++;
      if (all[f].keep.some((x) => x.front && hit(box, x))) keepHit++;
      if (cross(box, capAt(caps, f)) || box.y < 219 || box.y + box.h > 1501 || box.x < 69 || box.x + box.w > 951) onCap++;
      if (p.c.arrow !== false && (tip.x < 70 || tip.x > 950 || tip.y < 220 || tip.y > 1500)) out++;
    }
    return { text: p.c.text, frames: total, labelOnFace: faceHit, labelOnBalloons: keepHit, tipOutsideSafe: out, anchorMissing: missing, onCaptionOrOutside: onCap };
  });
  const capFace = onLine(caps, all);
  // anybody's face sliced by the side of the picture, wherever it stands
  const edges: Record<string, number[]> = {};
  all.forEach((x, f) => x.faces.forEach((q) => { if (q.front && q.r > 40 && q.y + q.r > 0 && q.y - q.r < H && ((q.x - q.r * 0.9 < 0 && q.x + q.r * 0.8 > 0) || (q.x + q.r * 0.9 > W && q.x - q.r * 0.8 < W))) (edges[q.id] ??= []).push(f); }));
  const edgeFaces = Object.entries(edges).map(([id, fr]) => `${id} ${fr.length} of ${n}: f${fr[0]}-${fr[fr.length - 1]}`);
  return { caps, placed, all, checks: { faceCut: cut, edgeFaces, captionOnFace: capFace, callouts: calloutChecks, captionCentreY: CAP_TOP + 58, tiltPx: Math.round(max) } };
};
/** camera inside a wall or a head */
export const inside = (pos: V3, room: [number, number, number, number, number, number], heads: Info["heads3"]) =>
  pos.some((v, i) => v < room[i * 2] || v > room[i * 2 + 1]) ? "wall" : heads.some((h) => h.d < 0.22) ? "character" : "";
