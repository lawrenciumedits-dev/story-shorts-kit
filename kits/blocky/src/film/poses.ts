// Ready poses. Every one is a function of time t (seconds), so nobody is ever frozen. Mix: { ...walk(t), eyes: "angry" }
import { Pose } from "./types";
import { ease, lerp, clamp } from "./cam";
const S = Math.sin, TAU = Math.PI * 2;
export const blink = (t: number, seed = 0): Pose["eyes"] => ((t + seed * 1.37) % 3.1 < 0.12 ? "shut" : "open");
export const stand = (t: number, seed = 0): Pose => ({ armL: [2 + S(t * 1.7 + seed) * 2, 2, 1], armR: [2 + S(t * 1.7 + seed + 0.6) * 2, 2, 1], lean: S(t * 1.7 + seed) * 0.7, nod: S(t * 1.3 + seed) * 1.6, look: S(t * 0.5 + seed * 2) * 5, eyes: blink(t, seed), mouth: "smile" });
/** walking: metres per second must match how fast you move x or z (default 1.3) */
export const walk = (t: number, speed = 1.3, seed = 0): Pose => { const p = t * speed * 0.78 * TAU + seed * 2.1, a = S(p), k = Math.min(1.25, 0.65 + speed * 0.27); return { legL: [a * 29 * k, 0, Math.max(0, S(p + 1.9)) * 38 * k], legR: [-a * 29 * k, 0, Math.max(0, S(p + 1.9 + Math.PI)) * 38 * k], armL: [-a * 28 * k, 3, 10], armR: [a * 28 * k, 3, 10], lean: 2, twist: a * 4, nod: S(p * 2) * 1.5, eyes: blink(t, seed), mouth: "smile" }; };
export const run = (t: number, speed = 3.6, seed = 0): Pose => { const p = t * speed * 0.52 * TAU + seed, a = S(p); return { legL: [a * 52, 0, Math.max(8, S(p + 1.8) * 88)], legR: [-a * 52, 0, Math.max(8, S(p + 1.8 + Math.PI) * 88)], armL: [-a * 55, 6, 82], armR: [a * 55, 6, 82], lean: 13, twist: a * 7, nod: -8, eyes: "wide", mouth: "open" }; };
/** sits on something: seat = its height in metres (a chair is 0.48) */
export const sit = (t: number, seat = 0.48, seed = 0): Pose => ({ hip: seat + 0.06, legL: [86, 5, 84], legR: [86, 5, 84], armL: [38, 4, 34], armR: [38, 4, 34], lean: S(t * 1.6 + seed) * 0.8, nod: S(t * 1.1 + seed) * 2, look: S(t * 0.6 + seed) * 7, eyes: blink(t, seed), mouth: "smile" });
export const point = (t: number, up = 0): Pose => ({ ...stand(t), armR: [84 + up, 0, 4 + S(t * 3) * 2], lean: 4 });
export const wave = (t: number): Pose => ({ ...stand(t), armR: [168, 16 + S(t * 11) * 13, 14], mouth: "teeth", eyes: "happy" });
export const cheer = (t: number, seed = 0): Pose => { const j = Math.abs(S(t * 6 + seed)); return { armL: [172, 14 + j * 10, 6], armR: [172, 14 + j * 10, 6], legL: [0, 5, 0], legR: [0, 5, 0], nod: -10, eyes: "happy", mouth: "open" }; };
/** holds a thing in front with both hands: use with hold: "crate" and so on */
export const carry = (t: number, speed = 1.3, seed = 0): Pose => ({ ...walk(t, speed, seed), armL: [28, -10, 48], armR: [28, -10, 48] });
/** a chair (hold: "chairUp") carried on the shoulder side while walking */
export const carryHigh = (t: number, speed = 1.3, seed = 0): Pose => ({ ...walk(t, speed, seed), armR: [150 + S(t * 6 + seed) * 2, 4, 18] });
/** stiff, unhappy standing */
export const stiff = (t: number, seed = 0): Pose => ({ ...stand(t, seed), armL: [0, 3, 0], armR: [0, 3, 0], look: S(t * 0.7 + seed) * 4, eyes: (t + seed) % 2.3 < 0.12 ? "shut" : "flat", mouth: "flat" });
export const shock = (t: number, at = 0): Pose => { const k = ease(at, at + 0.16, t); return { ...stand(t), armL: [lerp(4, 24, k), lerp(7, 40, k), lerp(8, 96, k)], armR: [lerp(4, 24, k), lerp(7, 40, k), lerp(8, 96, k)], lean: -5 * k, nod: -5 * k + S(t * 34) * 0.7 * k, eyes: k > 0.4 ? "wide" : blink(t), mouth: k > 0.4 ? "open" : "smile" }; };
export const angry = (t: number): Pose => ({ ...stand(t), armL: [-12, 26, 78], armR: [-12, 26, 78], lean: 9, nod: 2 + S(t * 9) * 1.5, eyes: "angry", mouth: "flat" });
export const sad = (t: number): Pose => ({ ...stand(t), lean: 7, nod: 19, armL: [7, 2, 4], armR: [7, 2, 4], eyes: "sad", mouth: "sad" });
export const think = (t: number): Pose => ({ ...stand(t), armR: [58, -22, 122], armL: [36, -26, 72], tilt: 8 + S(t * 1.3) * 3, look: 12, nod: -6, eyes: "open", mouth: "flat" });
export const sneak = (t: number, speed = 0.7): Pose => { const p = t * speed * 1.1 * TAU, a = S(p); return { legL: [22 + a * 30, 0, 52 + Math.max(0, S(p + 1.7)) * 30], legR: [22 - a * 30, 0, 52 + Math.max(0, S(p + 4.8)) * 30], armL: [54, 6, 78], armR: [54, 6, 78], lean: 24, nod: -16, look: S(t * 2.4) * 24, eyes: "wide", mouth: "flat" }; };
/** on hands and knees, back flat: a person others can sit on */
export const table = (t: number): Pose => ({ hip: 0.36, legL: [0, 6, 90], legR: [0, 6, 90], lean: 84, armL: [84, 4, 0], armR: [84, 4, 0], nod: -58 + S(t * 8) * 1.5, look: S(t * 1.5) * 8, eyes: "wide", mouth: "flat" });
export const lie = (t: number): Pose => ({ hip: 0.2, legL: [0, 4, 4], legR: [0, 4, 4], armL: [4, 8, 6], armR: [4, 8, 6], nod: S(t * 1.4) * 1.2, eyes: "shut", mouth: "flat" }); // use with pitch: -90 on the actor
/** talking hands while speaking: v = talk(shot, actorId, t) */
export const speak = (p: Pose, v: number, t: number): Pose => (v > 0.02 ? { ...p, talk: clamp(v), nod: (p.nod ?? 0) + S(t * 9) * 2.5 } : p);
/** slides from one pose into another between a and b seconds */
export const blend = (p: Pose, q: Pose, a: number, b: number, t: number): Pose => { const k = ease(a, b, t); if (k <= 0) return p; if (k >= 1) return q; const out: Record<string, unknown> = { ...(k < 0.5 ? p : q) }; for (const n of ["armL", "armR", "legL", "legR"] as const) { const x = p[n] ?? [0, 0, 0], y = q[n] ?? [0, 0, 0]; out[n] = x.map((v, i) => lerp(v, y[i], k)); } for (const n of ["lean", "side", "twist", "nod", "look", "tilt"] as const) out[n] = lerp(p[n] ?? 0, q[n] ?? 0, k); if (p.hip !== undefined && q.hip !== undefined) out.hip = lerp(p.hip, q.hip, k); return out as Pose; };
